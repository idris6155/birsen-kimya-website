process.chdir(require('path').join(__dirname,'..'));
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),crypto=require('crypto');
const source=fs.readFileSync('script-05.js','utf8'),admin=fs.readFileSync('script-06.js','utf8');
const makeStorage=()=>{const m=new Map();return {get length(){return m.size},key:i=>Array.from(m.keys())[i]??null,getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}};
const sessionStorage=makeStorage();sessionStorage.setItem('bk-website-session-v1',JSON.stringify({access_token:'fake',refresh_token:'fake',expires_at:Date.now()/1000+9999,user:{id:'editor'}}));
let published={revision:2,content:{version:1,edits:{},assets:{},newProducts:[]}},mode='normal';
const fetch=async(url,o)=>{const u=new URL(url);if(u.pathname.endsWith('website_editors')){if(mode==='auth-offline')throw Error('offline');return new Response(JSON.stringify([{user_id:'editor'}]))}
 if(u.pathname.endsWith('website_publication')){
 if(o.method==='PATCH'){if(mode==='offline')throw Error('offline');if(u.searchParams.get('revision')!=='eq.'+published.revision)return new Response('[]');const d=JSON.parse(o.body);published={revision:d.revision,content:d.content};if(mode==='lost-response')throw Error('response lost');if(mode==='changed')published.content={...d.content,slogan:5};return new Response(JSON.stringify([{revision:d.revision}]))}
 return new Response(JSON.stringify([published]));
 }return new Response('[]')};
const cx=vm.createContext({sessionStorage,fetch,URL,TextEncoder,AbortSignal,Date,JSON,console,Error});vm.runInContext(source+'\nglobalThis.cloud=BK_CLOUD;',cx);
const content={version:1,edits:{'sayfa-giris':{fields:{0:'test'}}},assets:{},newProducts:[],slogan:1,visual:{'sayfa-giris:main.0':{text:'test'}}};
(async()=>{
 mode='auth-offline';await assert.rejects(cx.cloud.publish(content,2),/taslak korunuyor/);assert.equal(cx.cloud.userId(),'editor');assert.ok(sessionStorage.getItem('bk-website-session-v1'));
 mode='offline';await assert.rejects(cx.cloud.publish(content,2),/offline/);assert.equal(published.revision,2);
 mode='lost-response';const r=await cx.cloud.publish(content,2);assert.equal(r.revision,3);assert.equal(published.content.visual['sayfa-giris:main.0'].text,'test');
 mode='normal';await assert.rejects(cx.cloud.publish({...content,slogan:2},2),/Yayın sürümü/);assert.equal(published.revision,3);assert.equal(published.content.slogan,1);
 mode='changed';await assert.rejects(cx.cloud.publish({...content,slogan:3},3),/doğrulanamadı/);assert.equal(published.revision,4);
 console.log('PASS: authentication offline, network offline, dropped response, revision conflict, read-back mismatch');
 const ids=[...fs.readFileSync('index.html','utf8').matchAll(/<section[^>]*class="screen[^"]*"[^>]*id="([^"]+)"/g)].map(x=>x[1]);
 const extract=(a,b)=>admin.slice(admin.indexOf(a),admin.indexOf(b,admin.indexOf(a)));
 const clean=extract('function cleanCloud(raw)','function cloudStatus()');
 const helpers=extract('function safeLink(v)','function pathKids(');
 const valid=extract('function validImage(s)','function imageUrl(');
 const draft=extract('let draftQueue=','function cleanCloud(raw)');
 const ls=makeStorage(), ss=makeStorage();const dctx=vm.createContext({localStorage:ls,sessionStorage:ss,crypto:crypto.webcrypto,URL,Date,Math,Map,Promise,JSON,console,Error,Blob,basePages:ids.map(id=>({id})),originalAssets:{factory:'asset'},categories:[{}],slogans:[[],[]],BK_CLOUD:{userId:()=> 'editor'},fresh:()=>({version:1,edits:{},assets:{},newProducts:[],logs:[]}),cloudRevision:2,dirty:false,state:content,applyAll(){},cloudStatus(){},inform(){},toast(){}});
 vm.runInContext(valid+helpers+clean+draft+'\nglobalThis.api={cleanCloud,saveDraft,clearDraft,getDeviceDrafts,recoverDraft,draftKey};',dctx);
 const bulk={...content,edits:Object.fromEntries(ids.map(id=>[id,{fields:{0:'test-'+id}}])),visual:Object.fromEntries(ids.map(id=>[id+':main.0',{text:'test-'+id}]))};
 const normalized=dctx.api.cleanCloud(bulk);assert.equal(Object.keys(normalized.edits).length,ids.length);assert.equal(Object.keys(normalized.visual).length,ids.length);assert.equal(normalized.slogan,1);
 dctx.state=bulk;dctx.api.saveDraft();assert.ok(ls.getItem(dctx.api.draftKey()));dctx.state=content;await dctx.api.recoverDraft();assert.equal(Object.keys(dctx.state.edits).length,ids.length);assert.equal(dctx.dirty,true);assert.equal((await dctx.api.getDeviceDrafts()).length,1);
 await dctx.api.clearDraft();assert.equal(ls.length,0);
 // An old draft must remain an archive, not replace the published editor view.
 dctx.cloudRevision=2;dctx.state={...content,visual:{'sayfa-giris:main.6.0.0.1':{text:'11 +'}}};dctx.api.saveDraft();const oldKey=dctx.api.draftKey();
 dctx.cloudRevision=3;dctx.dirty=false;dctx.state={...content,visual:{'sayfa-giris:main.6.0.0.1':{text:'30 +'}}};
 await dctx.api.recoverDraft();assert.equal(dctx.state.visual['sayfa-giris:main.6.0.0.1'].text,'30 +');assert.equal(dctx.dirty,false);assert.ok(ls.getItem(oldKey));assert.notEqual(oldKey,dctx.api.draftKey());
 console.log('PASS: older 11+ draft archived; current published 30+ remains visible');
 const sync=extract('let revisionCheckPending=',"window.addEventListener('focus'");
 let reloads=0,alerts=0;const sx=vm.createContext({cloudMode:true,cloudReady:true,cloudAuthorized:true,cloudBusy:false,cloudRevision:2,dirty:false,document:{hidden:false},box:{open:false},choice:{open:false},BK_CLOUD:{read:async()=>({revision:3})},Date,Number,sessionStorage:ss,location:{reload(){reloads++}},inform(){alerts++},console});
 vm.runInContext(sync+'\nglobalThis.check=checkPublishedRevision;',sx);
 sx.dirty=true;await sx.check(true);assert.equal(reloads,0);assert.equal(alerts,1);
 sx.dirty=false;sx.box.open=true;await sx.check(true);assert.equal(reloads,0);
 sx.box.open=false;await sx.check(true);assert.equal(reloads,1);
 console.log('PASS: stale idle editor refreshes; dirty or open editors do not reload');
 const raw=fs.readFileSync('pages-data.js','utf8'),prefix='const [bkShared,bkPages]=';const [,records]=JSON.parse(raw.slice(prefix.length,raw.indexOf(';\n\nfunction bkMount')));for(const id of ids.filter(x=>x!=='sayfa-giris')){assert.deepEqual(JSON.parse(fs.readFileSync('routes-v19/'+id+'.json','utf8')),records[id]);}console.log('PASS: '+ids.length+' page records and visual edits, matching route manifests, local draft backup/recovery, slogan preserved');
})().catch(e=>{console.error(e);process.exit(1)});
