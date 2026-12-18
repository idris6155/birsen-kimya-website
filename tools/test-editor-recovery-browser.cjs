// Run from the repository: python3 -m http.server 8765 --bind 127.0.0.1
// Then run this file with Node.js and Playwright. All Supabase requests are mocked.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const BASE='http://127.0.0.1:8765/'; // Test-only origin; never use a live website here.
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
 console.log('ADMIN READY',await p.locator('.screen main').count());
 const edit=async (selector,value)=>{await p.locator(selector).first().click({force:true});await p.locator('#textValue').waitFor();await p.locator('#textValue').fill(value);await p.locator('button.save').click();await p.waitForFunction(()=>!Array.from(document.querySelectorAll('dialog')).some(d=>d.open));};
 const marker='PUBLISH TEST '+Date.now();
 await edit('#sayfa-giris .bk-stat strong:first-of-type',marker);
 console.log('DRAFT',await p.locator('#sayfa-giris .bk-stat strong').first().textContent());
 assert.equal(await p.locator('#publish').isEnabled(),true);
 mode='offline';await p.locator('#publish').click();await p.locator('#publish-confirm button[value=publish]').click();
 await p.waitForFunction(()=>Array.from(document.querySelectorAll('div')).map(e=>e.shadowRoot?.querySelector('#editor-notice-text')?.textContent||'').some(t=>/Taslak korunuyor|Failed to fetch|Bağlantı/.test(t)));
 assert.equal(await p.locator('#editor-notice').getAttribute('data-type'),'error');
 assert.equal(await p.locator('#editor-notice').isVisible(),true);
 assert.equal(publication.revision,2);
 console.log('STORAGE',await p.evaluate(()=>Object.keys(localStorage).map(k=>[k,localStorage.getItem(k).length]))); await p.reload();await p.waitForFunction(()=>document.body.classList.contains('bk-tools'));await p.waitForFunction(m=>document.querySelector('#sayfa-giris .bk-stat strong').textContent===m,marker,{timeout:10000});
 assert.equal(await p.locator('#sayfa-giris .bk-stat strong').first().textContent(),marker);
 console.log('RECOVERY PASSED');
 mode='lost-response';await p.locator('#publish').click();await p.locator('#publish-confirm button[value=publish]').click();
 await p.waitForFunction(()=>Array.from(document.querySelectorAll('div')).map(e=>e.shadowRoot?.querySelector('#editor-notice-text')?.textContent||'').some(t=>t.includes('Yayınlandı')));
 assert.equal(publication.revision,3);
 assert.ok(JSON.stringify(publication.content).includes(marker));
 console.log('LOST RESPONSE VERIFIED',patches);
 const guest=await b.newContext({serviceWorkers:'block'});await wire(guest,false);const g=await pageFor(guest);await g.waitForFunction(m=>document.querySelector('#sayfa-giris .bk-stat strong').textContent===m,marker);console.log('GUEST VERIFIED');
 const pages=await p.evaluate(()=>Array.from(document.querySelectorAll('.screen')).map(e=>({id:e.id,lang:e.lang,main:!!e.querySelector('main'),field:(e.querySelector('.detail')?Array.from(e.querySelectorAll('.detail .copy h3,.detail .copy h4,.detail .copy p')):Array.from(e.querySelectorAll('main h1,main h2,main h3,main p')).filter(x=>!x.closest('.corp-form,.corp-book,.corp-note,.form-status,.consent'))).filter(x=>!x.querySelector('a,button,input,select')&&x.textContent.trim())[0]?.textContent.trim()})));
 console.log('PAGE COUNTS',pages.length,pages.filter(x=>x.main).length,pages.filter(x=>x.field).length);
 for(const x of pages.filter(x=>x.field)){publication.content.edits[x.id]={fields:{0:'CHECK '+x.id},hidden:false,image:null}}
 publication.revision++;
 await g.reload();await g.waitForFunction(()=>document.querySelector('#sayfa-giris main h1').textContent.includes('CHECK'),{},{timeout:15000});
 const bad=[];let n=0;
 for(const x of pages.filter(x=>x.field)){
  await g.evaluate(id=>location.hash=id,x.id);
  try{await g.waitForFunction(id=>document.getElementById(id)?.querySelector('main')?.textContent.includes('CHECK '+id),x.id,{timeout:2500});n++}catch{bad.push(x.id)}
 }
 console.log('ROUTE RESULTS',n,bad.length,JSON.stringify(bad));
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
