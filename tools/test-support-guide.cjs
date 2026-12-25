const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const guide=fs.readFileSync('support-guide.js','utf8'),css=fs.readFileSync('support-guide.css','utf8'),motion=fs.readFileSync('motion.js','utf8'),motionCSS=fs.readFileSync('motion.css','utf8');
const source=guide.replace('window.BK_SUPPORT=Object.freeze({open:openGuide,close:closeGuide});','window.BK_SUPPORT=Object.freeze({open:openGuide,close:closeGuide});this.fixture={TEXT,C,ROUTES,STAGES,GOALS,guideKey,classify,WA,menus,ui,fields,paths,GUIDE_PRODUCTS};');
let document;
class Node{
 constructor(tag='',cls='',text=''){Object.assign(this,{tag,className:cls,textContent:text,children:[],attrs:{},dataset:{},events:{},isConnected:true,open:false,value:'',hidden:false});this.classList={contains:()=>false}}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
 setAttribute(k,v){this.attrs[k]=String(v)}
 getAttribute(k){return this.attrs[k]||null}
 removeAttribute(k){delete this.attrs[k]}
 addEventListener(k,fn){(this.events[k]??=[]).push(fn)}
 dispatch(k,ev={}){for(const fn of this.events[k]||[])fn({target:this,preventDefault(){ev.prevented=true},...ev})}
 click(){this.dispatch('click')}
 focus(){document.focused=this}
 showModal(){this.open=true}
 close(){this.open=false;this.dispatch('close')}
 querySelectorAll(sel){if(sel==="a[data-sg-callback]")return walk(this).filter(n=>n.tag==="a"&&n.dataset.sgCallback!==undefined);return []}
 querySelector(sel){if(sel.startsWith('#'))return walk(this).find(n=>n.id===sel.slice(1));let m=sel.match(/^\[data-choice="([^"]+)"\]$/);if(m)return walk(this).find(n=>n.dataset.choice===m[1]);return undefined}
}
const walk=n=>[n,...n.children.flatMap(walk)];
document={baseURI:'https://birsenkimya.com/',body:new Node('body'),focused:null,createElement:tag=>new Node(tag)};
let fetches=0,stores=0;const context=vm.createContext({document,window:{},location:{hash:'#sayfa-giris'},URL,console,fetch(){fetches++;throw Error('Unexpected network')},localStorage:{setItem(){stores++;throw Error('Unexpected storage')}}});
vm.runInContext(fs.readFileSync("liquid-catalogue.js","utf8"),context);vm.runInContext(source,context);const api=context.window.BK_SUPPORT,f=context.fixture;
const opener=new Node('button');const clickText=(d,text)=>{const n=walk(d).find(n=>n.tag==='button'&&(n.textContent===text||walk(n).some(c=>c.textContent===text)));assert(n,text);n.click()};
function anchor(d,href){return walk(d).find(n=>n.tag==='a'&&n.href===href)}
for(const lang of ['tr','en','ar']){
 const t=f.TEXT[lang];
 for(const [animal,stages] of Object.entries(f.STAGES))for(const stage of stages)for(const goal of f.GOALS){
  let key=f.guideKey({animal,stage,goal});assert.equal(key,goal==='premix'?{poultry:'poultry',cattle:'ruminant',small:'ruminant',fish:'fish'}[animal]:['liquid','other','raw'].includes(goal)?goal:null)
 }
 api.open(opener,lang);let d=document.body.children.at(-1);
 assert.equal(d.lang,lang);assert.equal(d.dir,lang==='ar'?'rtl':'ltr');assert.equal(d.attrs['aria-labelledby'],'bk-support-title');assert.equal(opener.attrs['aria-expanded'],'true');
 // Exactly four visible menu entries, correct handoff and no stale answers.
 d=document.body.children.at(-1);
 const menu=(id)=>{const b=walk(d).find(n=>n.dataset.menuChoice===id);assert(b,id);b.click()};
 assert.deepEqual(walk(d).filter(n=>n.dataset.menuChoice).map(n=>n.dataset.menuChoice),['quote','distributor','order','technical']);
 const act=(k,id)=>{const b=walk(d).find(n=>n.dataset.flowChoice===k+'-'+id);assert(b,k+'-'+id);b.click()};
 function select(k,id){const ctl=walk(d).find(n=>n.dataset.flowSelect===k);assert(ctl,k);ctl.value=id;clickText(d,f.ui.next[lang])}
 function textStep(value){const ctl=walk(d).find(n=>n.tag==='input');assert(ctl);ctl.value=value;clickText(d,f.ui.next[lang])}
 function verifyFlow(id,data){
  const input=d.querySelector('#bk-support-question');assert(input,id);input.value='Sample question 123';input.dispatch('input');
  const a=walk(d).find(n=>n.tag==='a'&&n.href.startsWith(f.WA));assert(a,id);const msg=decodeURIComponent(a.href.split('?text=')[1]);
  for(const str of [f.menus[id][lang],'Sample question 123',...data])assert(msg.includes(str),id+' '+str);
  assert.equal(d.querySelector('#bk-sg-draft').textContent,msg);
  clickText(d,f.ui.home[lang]);
 }
 menu('quote');select('country','TR');act('group','fish');select('product','0');act('amount','1');verifyFlow('quote',[f.C.fish[lang][0],f.GUIDE_PRODUCTS[lang].fish[0]]);
 menu('distributor');select('country','NG');act('business','0');act('group','poultry');verifyFlow('distributor',[f.C.poultry[lang][0]]);
 menu('order');select('country','NG');act('orderTopic','3');
 const op=d.querySelector('#bk-sg-order-product'),ref=d.querySelector('#bk-sg-order-ref');assert(op&&ref);op.value=f.GUIDE_PRODUCTS[lang].fish[0];op.dispatch('change');ref.value='BSF-TEST';ref.dispatch('input');
 verifyFlow('order',[f.GUIDE_PRODUCTS[lang].fish[0],'BSF-TEST',f.ui.feedback[lang]]);
 menu('order');select('country','TR');act('orderTopic','4');assert.equal(d.querySelector('#bk-sg-order-product').value,'');assert.equal(d.querySelector('#bk-sg-order-ref').value,'');verifyFlow('order',[f.ui.feedback[lang]]);

 menu('technical');select('country','NG');act('animal','poultry');act('need','0');
 const tp=d.querySelector('#bk-sg-order-product');assert(tp);assert(!d.querySelector('#bk-sg-order-ref'));tp.value=f.GUIDE_PRODUCTS[lang].poultry[0];tp.dispatch('change');
 verifyFlow('technical',[new Intl.DisplayNames([lang],{type:'region'}).of('NG'),t.animals.poultry,f.GUIDE_PRODUCTS[lang].poultry[0]]);
 menu('technical');select('country','TR');act('animal','fish');act('need','3');assert.equal(d.querySelector('#bk-sg-order-product').value,'');
 const cp=d.querySelector('#bk-sg-custom-product');assert(cp);cp.value='Non-catalogue product / 123';cp.dispatch('input');verifyFlow('technical',[t.animals.fish,'Non-catalogue product / 123']);
 menu('technical');select('country','TR');act('animal','fish');act('need','3');assert.equal(d.querySelector('#bk-sg-custom-product').value,'');verifyFlow('technical',[t.animals.fish]);
 d.close();

}
assert.equal(fetches,0);assert.equal(stores,0);
// Validate every real generated route identifier/canonical, not only the internal mapping.
const metadata=JSON.parse(fs.readFileSync('index.html','utf8').match(/<script id="bk-primary-meta" type="application\/json">([\s\S]*?)<\/script>/)[1]);
for(const lang of ['tr','en','ar']){
 for(const category of Object.values(f.C)){const [,href,rid]=category[lang];assert.equal(metadata[rid].canonical,'https://birsenkimya.com'+href);assert(fs.existsSync(href.slice(1)+'index.html'))}
 for(const group of Object.values(f.ROUTES)){const [href,rid]=group[lang];assert.equal(metadata[rid].canonical,'https://birsenkimya.com'+href);assert(fs.existsSync(href.slice(1)+'index.html'))}
}
document.body.classList.contains=k=>k==='bk-admin-mode';
api.open(opener,'tr');assert.equal(document.body.children.at(-1).open,false);document.body.classList.contains=()=>false;

assert.equal(f.WA,'https://wa.me/905424204906');assert(motion.includes("wa.href='https://wa.me/905424204906'"));assert(!guide.includes('905396110188'));assert(motion.includes('8000'));
for(const [q,kind,key] of [['fish feed','category','fish'],['Balık yem katkısı','category','fish'],['أعلاف الأسماك','category','fish'],['Süt premiksi','category','ruminant'],['liquid products','category','liquid'],['hammadde','category','raw'],['مواد خام','category','raw'],['other additives','category','other'],['dose for cattle','technical',null],['How much fish premix per tonne?','technical',null],['Balık premiksi kaç kg/ton?','technical',null],['هل أضيف ٢ كغ من بريميكس الأسماك لكل طن؟','technical',null],['2 kg/ton fish premix','technical',null],['price per tonne fish premix','contact',null],['balık premiksi kg fiyatı','contact',null],['سعر بريميكس الأسماك لكل طن','contact',null],['fiyat','contact',null],['catalogue','catalogue',null],['something unknown','unknown',null],['raw materials liquid','unknown',null]]){
 const a=f.classify(q);assert.equal(a.kind,kind,q);if(key)assert.equal(a.key,key,q)
}
assert.match(css,/\.bk-sg-back\{[^}]*text-decoration:none!important/);assert.match(css,/@media\(max-width:640px\)/);assert.match(css,/grid-template-columns:minmax\(0,1fr\)/);assert.match(css,/max-height:calc\(100dvh - 14px\)/);assert.match(css,/prefers-reduced-motion:reduce/);
assert.match(css,/min-height:44px/);assert.match(css,/focus-visible/);assert.match(css,/inset-inline-end/);assert.match(motionCSS,/body a\.bk-chat\[hidden\]/);
assert.match(motion,/support-guide\.js\?v=10/);assert.match(motion,/support-guide\.css\?v=9/);
assert.match(motion,/wa\.hidden=false;wa\.classList\.add\('bk-support-general'\)/);assert(!motionCSS.includes('.bk-support-launcher:before'));assert.match(motionCSS,/bottom:calc\(max\(20px,env\(safe-area-inset-bottom\)\) \+ 68px\)/);assert.match(motionCSS,/bottom:calc\(max\(12px,env\(safe-area-inset-bottom\)\) \+ 62px\)/);assert.match(motion,/supportLauncher\.hidden=true;wa\.hidden=false/);
assert.match(motion,/window\.BK_SUPPORT\?\.close\(\)/);assert(!guide.includes('fetch(')&&!guide.includes('localStorage')&&!guide.includes('BK_CLOUD'));
console.log('PASS all TR/EN/AR species/stage/goal mappings, exact category anchors, selected options & reset, local FAQ and technical/unknown fallback, safe text, explicit WhatsApp drafts with current question and selection, modal close/focus/RTL, responsive/reduced-motion CSS, no network or storage.');
