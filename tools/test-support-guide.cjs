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
 clickText(d,t.guide);assert.equal(d.dataset.mode,'guide');
 assert.equal(walk(d).filter(n=>n.tag==='a').length,0);
 const choose=(k,v)=>{const n=d.querySelector('[data-choice="'+k+'-'+v+'"]');assert(n,k+'-'+v);n.click()};
 assert(!d.querySelector('[data-choice="stage-broiler"]'));choose('animal','poultry');
 assert(!d.querySelector('[data-choice="goal-premix"]'));choose('stage','broiler');choose('goal','premix');
 let [name,href,rid]=f.C.poultry[lang],link=anchor(d,href);assert(link);assert.equal(link.dataset.bkPublicRoute,rid);assert(walk(d).some(n=>n.textContent===name));assert(walk(d).some(n=>n.textContent===t.groups.broiler));
 clickText(d,t.technical);assert.equal(d.dataset.mode,'human');let input=d.querySelector('#bk-support-question');
 input.value={tr:'Premiks hakkında bilgi istiyorum',en:'I need premix information',ar:'أريد معلومات عن البريميكس'}[lang];input.dispatch('input');
 let wa=walk(d).filter(n=>n.tag==='a'&&n.href.startsWith(f.WA));assert.equal(wa.length,2);let message=decodeURIComponent(wa[0].href.split('?text=')[1]);
 for(const label of [t.animals.poultry,t.stages.broiler,t.goals.premix,input.value])assert(message.includes(label),label);
 assert(decodeURIComponent(wa[1].href).includes(t.callbackMessage));
 assert(wa.every(n=>n.target==='_blank'&&n.rel==='noopener noreferrer'));
 clickText(d,f.ui.home[lang]);clickText(d,t.guide);choose('animal','fish');assert(!d.querySelector('[data-choice="stage-general"]'));choose('goal','premix');assert(anchor(d,f.C.fish[lang][1]));
 clickText(d,t.restart);choose('animal','cattle');choose('stage','beef');choose('goal','docs');assert(anchor(d,f.ROUTES.catalogue[lang][0]));assert(!anchor(d,f.C.poultry[lang][1]));
 clickText(d,f.ui.home[lang]);clickText(d,t.chat);assert.equal(d.dataset.mode,'chat');
 input=d.querySelector('#bk-support-question');assert.equal(input.maxLength,600);
 input.value={tr:'Etlik piliç premiksi',en:'Broiler premix',ar:'بريميكس دجاج التسمين'}[lang];walk(d).find(n=>n.tag==='form').dispatch('submit');assert(anchor(d,f.C.poultry[lang][1]));
 let nxt=d.querySelector('#bk-support-question');nxt.value={tr:'doz kaç ml',en:'what dose?',ar:'ما الجرعة؟'}[lang];walk(d).find(n=>n.tag==='form').dispatch('submit');assert(!anchor(d,f.C.poultry[lang][1]));assert(walk(d).some(n=>n.textContent===t.technicalAnswer));
 nxt=d.querySelector('#bk-support-question');nxt.value='<img src=x onerror=alert(1)>';nxt.dispatch('input');wa=walk(d).filter(n=>n.tag==='a'&&n.href.startsWith(f.WA));assert(decodeURIComponent(wa[0].href).includes(nxt.value));assert(!wa[0].href.includes('<img'));
 walk(d).find(n=>n.tag==='form').dispatch('submit');assert(walk(d).some(n=>n.textContent===nxt.value));assert(!walk(d).some(n=>n.innerHTML));
 clickText(d,t.technical);assert.equal(d.dataset.mode,'human');
 wa=walk(d).filter(n=>n.tag==='a'&&n.href.startsWith(f.WA));assert.equal(wa.length,2);
 message=decodeURIComponent(wa[0].href.split('?text=')[1]);assert(message.includes(nxt.value));assert(!message.includes(t.animals.poultry));assert(!message.includes(t.animals.cattle));assert(anchor(d,f.ROUTES.contact[lang][0]));
 d.close();assert.equal(opener.attrs['aria-expanded'],'false');assert.equal(document.focused,opener);assert.equal(d.children.length,0);

 // All 12 menu entries, nine request paths, correct handoff & no stale answers.
 api.open(opener,lang);d=document.body.children.at(-1);
 const menu=(id)=>{const b=walk(d).find(n=>n.dataset.menuChoice===id);assert(b,id);b.click()};
 assert.equal(walk(d).filter(n=>n.dataset.menuChoice).length,12);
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
 menu('quote');act('group','fish');select('product','0');select('country','TR');act('amount','1');verifyFlow('quote',[f.C.fish[lang][0],f.GUIDE_PRODUCTS[lang].fish[0]]);
 menu('distributor');select('country','NG');act('business','0');act('group','poultry');verifyFlow('distributor',[f.C.poultry[lang][0]]);
 menu('private');act('form','0');act('pack','0');select('country','TR');verifyFlow('private',[]);
 menu('export');select('country','TR');act('exportTopic','0');verifyFlow('export',[]);
 menu('order');act('orderTopic','0');textStep('BSF-TEST');verifyFlow('order',['BSF-TEST']);
 menu('technical');act('animal','poultry');act('need','0');verifyFlow('technical',[t.animals.poultry]);
 menu('docs');act('group','liquid');select('product','0');act('doc','1');verifyFlow('docs',[f.GUIDE_PRODUCTS[lang].liquid[0],'COA']);
 menu('lot');act('group','liquid');select('product','0');textStep('LOT-TEST-001');verifyFlow('lot',['LOT-TEST-001']);
 menu('callback');act('callbackTopic','0');verifyFlow('callback',[t.callbackMessage]);
 menu('compare');let one=d.querySelector('#bk-sg-cmp-first'),two=d.querySelector('#bk-sg-cmp-second');assert(one&&two);assert.equal(one.children.length,19);one.value='biracidplus';two.value='bircid';two.dispatch('change');const compareLinks=walk(d).filter(n=>n.tag==='a');assert.equal(compareLinks.length,2);assert(compareLinks.every(a=>a.href.includes('bir-acid-plus/')||a.href.includes('bircid/')));assert(compareLinks.every(a=>fs.existsSync(a.href.slice(1)+'index.html')));
 clickText(d,f.ui.home[lang]);
 menu('chat');const typed=d.querySelector('#bk-support-question');typed.value='Buyer exact question';typed.dispatch('input');clickText(d,t.quickTechnical);assert.equal(d.querySelector('#bk-support-question').value,'Buyer exact question');clickText(d,t.quickDocs);assert.equal(d.querySelector('#bk-support-question').value,'Buyer exact question');clickText(d,t.technical);
 for(const a of walk(d).filter(n=>n.tag==='a'&&n.href.startsWith(f.WA))){const msg=decodeURIComponent(a.href.split('?text=')[1]);assert(msg.includes('Buyer exact question'));assert(msg.includes(t.quickDocs));}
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
assert.match(motion,/support-guide\.js\?v=5/);assert.match(motion,/support-guide\.css\?v=5/);
assert.match(motion,/wa\.hidden=false;wa\.classList\.add\('bk-support-general'\)/);assert(!motionCSS.includes('.bk-support-launcher:before'));assert.match(motionCSS,/bottom:calc\(max\(20px,env\(safe-area-inset-bottom\)\) \+ 68px\)/);assert.match(motionCSS,/bottom:calc\(max\(12px,env\(safe-area-inset-bottom\)\) \+ 62px\)/);assert.match(motion,/supportLauncher\.hidden=true;wa\.hidden=false/);
assert.match(motion,/window\.BK_SUPPORT\?\.close\(\)/);assert(!guide.includes('fetch(')&&!guide.includes('localStorage')&&!guide.includes('BK_CLOUD'));
console.log('PASS all TR/EN/AR species/stage/goal mappings, exact category anchors, selected options & reset, local FAQ and technical/unknown fallback, safe text, explicit WhatsApp drafts with current question and selection, modal close/focus/RTL, responsive/reduced-motion CSS, no network or storage.');
