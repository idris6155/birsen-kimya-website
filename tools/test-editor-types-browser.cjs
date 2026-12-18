// Run from the repository: python3 -m http.server 8767 --bind 127.0.0.1
// Then run this file with Node.js and Playwright. All Supabase requests are mocked.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const BASE='http://127.0.0.1:8767/'; // Test-only origin; never use a live website here.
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
 const ctx=await b.newContext({serviceWorkers:'block'});await wire(ctx,true);const p=await pageFor(ctx);await p.waitForFunction(()=>document.body.classList.contains('bk-tools'));
 const shadow=p.locator('#publish');
 const edit=async(selector,fn)=>{await p.locator(selector).first().evaluate(e=>e.click());await p.locator('button.save').waitFor();await fn();await p.locator('button.save').click();await p.waitForFunction(()=>!Array.from(document.querySelectorAll('div')).some(e=>e.shadowRoot?.querySelector('dialog')?.open));};
 await edit('#sayfa-giris .bk-stat strong',async()=>{await p.locator('#textValue').fill('30 +');await p.locator('#size').fill('40');});
 await edit('#sayfa-giris .bk-contact .corp-form input[name=name]',async()=>{await p.locator('#controlText').fill('TEST NAME');});
 await edit('#sayfa-giris .bk-contact .corp-form button',async()=>{await p.locator('#textValue').fill('TEST SUBMIT');});
 await edit('#sayfa-giris .bk-intro-copy a.corp-btn',async()=>{await p.locator('#textValue').fill('TEST BUTTON');await p.locator('#href').fill('https://example.com/');});
 await edit('#sayfa-giris .bk-stat-icon img',async()=>{await p.locator('#file').setInputFiles({name:'test.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aS1sAAAAASUVORK5CYII=','base64')});await p.waitForFunction(()=>Array.from(document.querySelectorAll('div')).some(e=>e.shadowRoot?.querySelector('button.save')&&!e.shadowRoot.querySelector('button.save').disabled));});
 await p.locator('#sayfa-giris .bk-motto').evaluate(e=>e.click());await p.locator('#bk-choice input[value="1"]').check();await p.locator('#bk-choice button:last-child').click();
 // Visual notices and publish approval: test without touching the live DB.
 const notice=p.locator('#editor-notice'),confirm=p.locator('#publish-confirm');
 await p.emulateMedia({reducedMotion:'reduce'});
 assert.equal(await notice.isVisible(),true);
 assert.equal(await notice.getAttribute('data-type'),'info');
 await p.locator('#editor-notice-close').click();
 assert.equal(await notice.isVisible(),false);
 await shadow.click();await confirm.waitFor({state:'visible'});
 const desktop=await confirm.boundingBox();
 assert.ok(Math.abs(desktop.x+desktop.width/2-640)<3&&Math.abs(desktop.y+desktop.height/2-360)<3);
 assert.equal(patches,0);
 await confirm.locator('button[value=cancel]').click();
 await shadow.waitFor({state:'visible'});
 assert.equal(publication.revision,2);
 await p.setViewportSize({width:390,height:844});
 await shadow.click();await confirm.waitFor({state:'visible'});
 const mobile=await confirm.boundingBox();
 assert.ok(mobile.width<=358.1&&Math.abs(mobile.x+mobile.width/2-195)<3&&Math.abs(mobile.y+mobile.height/2-422)<3);
 if(process.env.BK_TEST_SCREENSHOTS)await p.screenshot({path:process.env.BK_TEST_SCREENSHOTS+'/bk-editor-confirm-mobile.png'});
 await p.keyboard.press('Escape');
 await confirm.waitFor({state:'hidden'});
 assert.equal(patches,0);
 await p.setViewportSize({width:1280,height:720});
 await shadow.click();await confirm.waitFor({state:'visible'});
 if(process.env.BK_TEST_SCREENSHOTS)await p.screenshot({path:process.env.BK_TEST_SCREENSHOTS+'/bk-editor-confirm-desktop.png'});
 await confirm.locator('button[value=publish]').click();await p.waitForFunction(()=>Array.from(document.querySelectorAll('div')).map(e=>e.shadowRoot?.querySelector('#editor-notice-text')?.textContent||'').some(t=>t.includes('Yayınlandı')),{},{timeout:15000});
 assert.equal(await notice.getAttribute('data-type'),'success');
 assert.equal(await notice.isVisible(),true);
 const noticeRect=await notice.boundingBox();
 assert.ok(Math.abs(noticeRect.x+noticeRect.width/2-640)<3);
 if(process.env.BK_TEST_SCREENSHOTS)await p.screenshot({path:process.env.BK_TEST_SCREENSHOTS+'/bk-editor-success-desktop.png'});
 console.log('NOTIFICATION, DESKTOP/MOBILE CONFIRM, CANCEL, ESCAPE AND VERIFIED PUBLICATION PASSED');
 console.log('PUBLISHED',Object.keys(publication.content.visual).length,Object.keys(publication.content.assets),publication.content.slogan);
 const guest=await b.newContext({serviceWorkers:'block'});await wire(guest,false);const g=await pageFor(guest);await g.waitForFunction(()=>document.querySelector('#sayfa-giris .bk-stat strong').textContent==='30 +');
 const result=await g.evaluate(()=>{const p=document.getElementById('sayfa-giris');return {stat:p.querySelector('.bk-stat strong').textContent,size:p.querySelector('.bk-stat strong').style.fontSize,placeholder:p.querySelector('.bk-contact input[name=name]').placeholder,submit:p.querySelector('.bk-contact button').textContent,button:p.querySelector('.bk-intro-copy .corp-btn').textContent,href:p.querySelector('.bk-intro-copy .corp-btn').href,image:p.querySelector('.bk-stat-icon img').getAttribute('src').slice(0,25),slogan:p.querySelector('.bk-motto').textContent}});
 console.log('RESULT',JSON.stringify(result));assert.equal(result.stat,'30 +');assert.equal(result.size,'40px');assert.equal(result.placeholder,'TEST NAME');assert.equal(result.submit,'TEST SUBMIT');assert.equal(result.button,'TEST BUTTON');assert.equal(result.href,'https://example.com/');assert.ok(result.image.startsWith('data:image/png;base64'));assert.match(result.slogan,/Hassasiyet/);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
