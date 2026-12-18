// Run from the repository: python3 -m http.server 8766 --bind 127.0.0.1
// Then run this file with Node.js and Playwright. All Supabase requests are mocked.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const BASE='http://127.0.0.1:8766/'; // Test-only origin; never use a live website here.
let publication={revision:2,content:{version:1,edits:{},assets:{},newProducts:[]}};
let mode='normal',patches=0;
const cors={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'GET,POST,PATCH,OPTIONS'};
async function wire(ctx,editor=false){
 await ctx.route('**/aebwgrzsqijqhwcvuxta.supabase.co/**',async route=>{
  const req=route.request(),url=new URL(req.url()),p=url.pathname;
  const send=(body,status=200)=>route.fulfill({status,headers:cors,contentType:'application/json',body:JSON.stringify(body)});
  if(req.method()==='OPTIONS')return route.fulfill({status:204,headers:cors});
  if(p.endsWith('/website_editors'))return send([{user_id:'test-editor'}]);
  if(p.endsWith('/website_publication')){
   if(req.method()==='PATCH'){
    patches++;if(mode==='offline')return route.abort();
    const v=req.postDataJSON();
    if(url.searchParams.get('revision')!=='eq.'+publication.revision)return send([]);
    publication={revision:v.revision,content:v.content};
    if(mode==='lost-response')return route.abort();
    return send([{revision:publication.revision}]);
   }
   return send([publication]);
  }
  return send([]);
 });
 await ctx.route('https://**/*', route=>route.request().url().includes('supabase.co')?route.fallback():route.abort());
 if(editor)await ctx.addInitScript(()=>{if(window.top!==window)return;if(!sessionStorage.getItem('bk-website-session-v1'))sessionStorage.setItem('bk-website-session-v1',JSON.stringify({access_token:'fake',refresh_token:'fake',expires_at:Date.now()/1000+86400,user:{id:'test-editor'}}))});
}
async function pageFor(ctx,hash='sayfa-giris'){
 const p=await ctx.newPage();p.on('dialog',d=>d.accept());p.on('pageerror',e=>console.log('PAGEERROR',e.message.slice(0,200)));await p.goto(BASE+'#'+hash);await p.waitForFunction(()=>typeof BK_CLOUD!=='undefined'&&typeof bkEnsureAll==='function');return p;
}
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
 const ctx=await b.newContext({serviceWorkers:'block'});await wire(ctx,true);
 const p=await pageFor(ctx);await p.waitForFunction(()=>document.body.classList.contains('bk-tools'),{},{timeout:20000});
 const ids=await p.evaluate(()=>[...document.querySelectorAll('.screen')].map(e=>e.id));
 console.log('ADMIN READY',ids.length);
 const failed=[],successful=[];
 for(const [i,id] of ids.entries()){
  const val='BKTEST '+(i+1)+' '+id;
  try{
   const result=await p.evaluate(async({id,val})=>{
    if(location.hash!=='#'+id){await new Promise(resolve=>{window.addEventListener('hashchange',()=>setTimeout(resolve,0),{once:true});location.hash=id})}
    const page=document.getElementById(id),h=page.querySelector('main h1');
    if(!h)return {ok:false,why:'no h1'};
    const shadow=[...document.querySelectorAll('div')].find(e=>e.shadowRoot?.querySelector('#publish'))?.shadowRoot;
    if(!shadow)return {ok:false,why:'no editor'};
    const dialog=shadow.querySelector('dialog');if(dialog.open)dialog.close();
    h.click();
    if(!dialog.open)return {ok:false,why:'click did not open'};
    const t=shadow.querySelector('#textValue')||shadow.querySelector('[data-part]');
    if(!t){dialog.close();return {ok:false,why:'text input missing'}}
    t.value=val;t.dispatchEvent(new Event('input',{bubbles:true}));
    shadow.querySelector('form').requestSubmit();
    await new Promise(r=>setTimeout(r,0));
    if(dialog.open){const error=shadow.querySelector('output').textContent;dialog.close();return {ok:false,why:'save rejected '+error}}
    return {ok:h.textContent.includes(val),why:h.textContent.slice(0,100)}
   },{id,val});
   if(!result.ok)failed.push([id,result.why]);else successful.push([id,val]);
  }catch(e){failed.push([id,String(e).slice(0,150)])}
  if((i+1)%25===0)console.log('EDIT',i+1,'ok',successful.length,'fail',failed.length);
 }
 console.log('EDIT END',successful.length,failed.length,JSON.stringify(failed));
 await p.locator('#publish').click();await p.locator('#publish-confirm button[value=publish]').click();
 await p.waitForFunction(()=>Array.from(document.querySelectorAll('div')).map(e=>e.shadowRoot?.querySelector('#editor-notice-text')?.textContent||'').some(t=>t.includes('Yayınlandı')),{},{timeout:25000});
 console.log('PUBLICATION',publication.revision,Object.keys(publication.content.edits).length,Object.keys(publication.content.visual).length,patches);
 const guest=await b.newContext({serviceWorkers:'block'});await wire(guest,false);const g=await pageFor(guest);
 await g.waitForFunction(()=>document.querySelector('#sayfa-giris main h1')?.textContent.includes('BKTEST'),{},{timeout:20000});
 const bad=[],good=[];
 for(const [i,[id,val]] of successful.entries()){
  try{
   await g.evaluate(id=>location.hash=id,id);
   await g.waitForFunction(({id,val})=>document.getElementById(id)?.querySelector('main h1')?.textContent.includes(val),{id,val},{timeout:2500});
   good.push(id)
  }catch{bad.push([id,await g.evaluate(id=>document.getElementById(id)?.querySelector('main h1')?.textContent,id)])}
  if((i+1)%25===0)console.log('GUEST',i+1,'ok',good.length,'fail',bad.length);
 }
 console.log('GUEST END',good.length,bad.length,JSON.stringify(bad));
 await p.reload();await p.waitForFunction(()=>document.body.classList.contains('bk-tools'),{},{timeout:20000});
 const after=[];
 for(const [id,val] of successful){
  const actual=await p.evaluate(async id=>{if(location.hash!=='#'+id)await new Promise(resolve=>{window.addEventListener('hashchange',()=>setTimeout(resolve,0),{once:true});location.hash=id});return document.getElementById(id).querySelector('main h1')?.textContent},id);
  if(!actual?.includes(val))after.push([id,actual]);
 }
 console.log('EDITOR REOPEN',successful.length-after.length,after.length,JSON.stringify(after)); 
 if(failed.length||bad.length||after.length)process.exitCode=1;
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
