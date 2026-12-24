const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
process.chdir(require('path').join(__dirname,'..'));
const read=p=>fs.readFileSync(p,'utf8');
function extract(x,start,end){let i=x.indexOf(start);assert(i>=0,start);let j=x.indexOf(end,i);assert(j>i,end);return x.slice(i,j)}
let html=read('index.html'),loader=read('route-loader.js');
const matches=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
for(const x of matches)new vm.Script(x[1]);
console.log('PASS HTML inline scripts syntax ('+matches.length+')');
const preload=extract(html,'if(/^#sayfa-[a-z0-9-]+$/.test(location.hash)&&location.hash!=="#sayfa-giris"){','</script>');
const loadExpression=loader.match(/fetch\(new URL\(('routes-v19\/'\+id\+'\.json'\+\(.*?\)),bkRoot\)/)[1];
for(const id of ['sayfa-en--home','sayfa-ar--home','sayfa-katalog','sayfa-en--katalog','sayfa-category--ham-maddeler','sayfa-ar--category--raw-materials','sayfa-category--diger-yem-katki','sayfa-en--category--other-feed-additives','sayfa-en--ham-maddeler--bakir-sulfat']){
 let result;vm.runInNewContext(preload,{location:{hash:'#'+id},document:{createElement:()=>({}),head:{append:p=>result=p.href}}});assert.equal(result,vm.runInNewContext(loadExpression,{id}),id)}
assert(html.includes('--bk-factory-first:url("assets/factory-fast-mobile.webp")'));
assert(html.includes('background-image:var(--bk-factory-first,url(assets/factory-fast-desktop.webp))'));
assert(!html.includes('style="background-image:url(assets/factory-fast-desktop.webp)"'));
console.log('PASS route preload matches fetch URLs in three locales; responsive initial hero');
for(const [name,code] of [['current',read('script-06.js')]]){
 const piece=extract(code,'async function cloudInit(){',"admin.addEventListener('submit'");
 async function sim(authorized){
  const events=[];const c={cloudMode:true,cloudAuthorized:false,location:{hash:'#sayfa-giris'},lastPage:'#sayfa-giris',fresh:()=>({}),shortcut:{style:{}},state:null,showRoute:()=>events.push('route'),loadPublication:async()=>events.push('publication'),BK_CLOUD:{restore:async()=>authorized},bkEnsureAll:async()=>events.push('all'),recoverDraft:async()=>events.push('draft'),applyAll:()=>events.push('apply'),bkDecodeFirstPublishedImages:async()=>events.push('decode'),window:{bkFinishPublication:()=>events.push('release')},console};vm.createContext(c);vm.runInContext(piece+'\nthis.run=cloudInit',c);await c.run();assert(events.indexOf('publication')<events.indexOf('release'));assert.equal(events.at(-1),'release');if(authorized)assert(events.includes('draft')&&events.includes('decode'));else assert.equal(events.includes('decode'),false); return events.join(' → ');
 }
 (async()=>{console.log(name,'visitor',await sim(false));console.log(name,'editor',await sim(true));})().catch(e=>{console.error(e);process.exitCode=1})
}
const hero=extract(read('script-03.js'),'  if(!bkFactoryHd)bkFactoryHd=new Promise(resolve=>{','\n  bkFactoryHd.then');
let queue=[],images=[],idle=[];class Image{constructor(){images.push(this);this.naturalWidth=0}set src(v){this.url=v;queue.push(v)}}
const cx=vm.createContext({Image,bkFactoryHd:null,src:'full.webp',fast:'preview.webp',requestIdleCallback:f=>idle.push(f),setTimeout,Promise});vm.runInContext(hero,cx);assert.deepEqual(queue,['preview.webp']);images[0].naturalWidth=1680;images[0].onload();assert.deepEqual(queue,['preview.webp']);idle[0]();assert.deepEqual(queue,['preview.webp','full.webp']);assert.equal(images[1].fetchPriority,'low');images[1].naturalWidth=2400;images[1].onload();
cx.bkFactoryHd.then(result=>{assert.equal(result,'full.webp');console.log('PASS desktop full image only requested after preview & idle; original size kept');}).catch(e=>{console.error(e);process.exitCode=1});
