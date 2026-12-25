const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const code=fs.readFileSync(process.argv[2]||__dirname+'/../public-analytics.js','utf8');
const key='bk-statistics-choice-v3',pending='bk-statistics-accept-pending-v3',dayKey='bk-statistics-unique-day-v1';
let seq=0;
const defer=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return {resolve,reject,promise}};
async function drain(){for(let i=0;i<8;i++)await Promise.resolve()}
function setup(initial={}){
 const stored=new Map(Object.entries(initial)),tabs=[],events=[];
 function tab(name){let banner, page={id:'sayfa-giris',lang:'tr',dataset:{},querySelector:()=>null}, listeners={},timers=new Map(), timer=0,calls=[],uniques=[];
 const n=(tag,text,cls)=>({tag,text,cls,children:[],style:{},dataset:{},append(...a){this.children.push(...a)},remove(){if(this===banner)banner=undefined},setAttribute(){},querySelector(){return null}});
 const document={getElementById:()=>null,body:{classList:{contains:()=>false},append(n){banner=n}},querySelector(s){return s==='.bk-consent'?banner:null}};
 const localStorage={getItem:k=>stored.get(k)||null,setItem(k,v){const old=stored.get(k)||null;stored.set(k,v);if(old!==v)events.push([name,k,old,v])},removeItem(k){const old=stored.get(k)||null;stored.delete(k);if(old!==null)events.push([name,k,old,null])}};
 const ctx={document,location:{hash:'#sayfa-giris'},window:{addEventListener(k,v){listeners[k]=v}},localStorage,activePage:()=>page,bkCopy:{tr:{privacy:'Gizlilik'}},bkNode:n,navigator:{language:'en-US',userAgent:'Mozilla Desktop'},crypto:{randomUUID:()=>`464df7d8-0000-4444-8888-${String(++seq).padStart(12,'0')}`},BK_CLOUD:{recordView:v=>{const d=defer();calls.push({payload:v,...d});return d.promise},recordUniqueVisit:(token,device)=>{const d=defer();uniques.push({token,device,...d});return d.promise}},setTimeout:fn=>{timers.set(++timer,fn);return timer},clearTimeout:id=>timers.delete(id),console,Date,Intl,MutationObserver:function(){}};
 vm.runInNewContext(code,ctx);
 const find=(root,tag)=>root.tag===tag?[root]:root.children.flatMap(n=>find(n,tag));
 const obj={name, localStorage,calls,uniques,get banner(){return banner},tick(){for(const [id,fn] of [...timers]){timers.delete(id);fn()}},go(id){page.id=id;listeners.hashchange();this.tick()},choose(v){assert(banner,'expected banner');find(banner,'button')[v==='yes'?0:1].onclick()},deliver(k,oldValue,newValue){listeners.storage?.({key:k,oldValue,newValue,storageArea:localStorage})}};tabs.push(obj);obj.tick();return obj;
 }
 return {stored,tab,deliver(){while(events.length){const [source,k,o,v]=events.shift();for(const t of tabs)if(t.name!==source)t.deliver(k,o,v)}},total(){return tabs.reduce((s,t)=>s+t.calls.length+t.uniques.length,0)}}
}
(async()=>{
 const race=setup(),x=race.tab('x'),y=race.tab('y');x.choose('yes');y.choose('no');const decline=race.stored.get(key);
 x.uniques[0].resolve(true);x.calls[1].resolve();await drain();assert.equal(race.stored.get(key),decline,'delayed unique acknowledgment overwrote cross-tab reject before storage event');assert(!race.stored.has(pending));assert(!race.stored.has(dayKey));
 const s=setup(),a=s.tab('a'),b=s.tab('b');assert(a.banner&&b.banner);a.choose('yes');assert.equal(a.calls.length,2);assert.equal(a.uniques.length,1);
 // B had consent banner open before A accepted. A is still waiting on unique/accept responses.
 b.choose('no');const rejected=s.stored.get(key);assert.equal(JSON.parse(rejected).choice,'no');
 const before=s.total();a.go('sayfa-katalog');assert.equal(s.total(),before,'stale accepted tab tracked after cross-tab decline before storage event delivery');
 // Deferred first-visit acknowledgement must never overwrite authoritative decline.
 a.uniques[0].resolve(true);a.calls[1].resolve();await drain();assert.equal(s.stored.get(key),rejected,'delayed response restored stale consent');assert(!s.stored.has(pending));assert(!s.stored.has(dayKey));
 s.deliver();a.go('sayfa-urunler');b.go('sayfa-katalog');assert.equal(s.total(),before);
 // Consent restored explicitly; another tab adopts it, but both reject again and stale response must not erase new state.
 const s2=setup(),c=s2.tab('c'),d=s2.tab('d');c.choose('yes');const oldNonce=s2.stored.get(pending);d.choose('yes');assert.equal(s2.stored.get(pending),oldNonce,'cross-tab accept minted duplicate token/nonce');
 c.uniques[0].resolve(true);c.calls[1].resolve();await drain();s2.deliver();const oldCount=c.uniques.length;c.go('sayfa-katalog');assert.equal(c.uniques.length,oldCount,'same-day unique duplicated');
 const z=s2.tab('z');assert.equal(z.uniques.length,0,'same-day marker not shared');assert.equal(JSON.parse(s2.stored.get(key)).choice,'yes');
 // A later reject cannot be undone; clearing storage also disables measurement immediately.
 z.localStorage.setItem(key,JSON.stringify({choice:'no',at:Date.now()}));const n=s2.total();d.go('sayfa-iletisim');assert.equal(s2.total(),n);s2.deliver();c.go('sayfa-iletisim');assert.equal(s2.total(),n);
 console.log('PASS: stale tabs, delayed acknowledgments, cross-tab consent adoption, shared day marker, no network after decline');
})().catch(e=>{console.error(e);process.exitCode=1});
