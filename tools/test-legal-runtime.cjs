const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const source=fs.readFileSync('motion.js','utf8'),translated=JSON.parse(fs.readFileSync('legal-translations.json','utf8'));
const tr=JSON.parse(fs.readFileSync('legal.js','utf8').replace(/^const bkLegal=/,''));
const extract=source.slice(source.indexOf('let legalTranslations;'),source.indexOf('function warmVideoConnection()'));
assert(extract.includes('async function openLegal'));
class Node{
 constructor(tag='',className='',text=''){Object.assign(this,{tag,className,textContent:text,attrs:{},children:[],href:'',open:false})}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
 setAttribute(k,v){this.attrs[k]=v}
 removeAttribute(k){delete this.attrs[k]}
 showModal(){this.open=true}
}
const content=new Node('content'),dialog=new Node('dialog'),close=new Node('button');let fetches=0,scripts=0,fail=false,pending;
const doc={baseURI:'https://birsenkimya.com/',head:{append(s){scripts++;s.onload()}}};
const context=vm.createContext({URL,document:doc,content,dialog,close,activePage:()=>({lang:'tr'}),bkLegal:tr,console,Error,el:(...args)=>new Node(...args),
  fetch:async()=>{fetches++;if(fail)throw Error('offline');if(pending)await pending;return{ok:true,json:async()=>translated}}});
vm.runInContext('let legal,mediaTicket=0;\n'+extract+'\nthis.api={legalSlug,legalHref,legalLanguage,localizeLegalLinks,legalDocument,openLegal,legalSlugs,legalTrTitles,reset:()=>{legalTranslations=null},advance:()=>{mediaTicket++;}}',context);
const api=context.api;
const a=(lang,slug)=>({href:'https://birsenkimya.com/'+slug+'/',closest:()=>({lang})});
(async()=>{
 for(const lang of ['tr','en','ar']){
  const anchors=api.legalSlugs.map(slug=>a(lang,slug));
  const outsider={href:'https://example.org/kvkk/'},unknown={href:'https://birsenkimya.com/kvkk-unknown/'};
  api.localizeLegalLinks({lang,querySelectorAll:()=>[...anchors,outsider,unknown]});
  assert.equal(outsider.href,'https://example.org/kvkk/');assert.equal(unknown.href,'https://birsenkimya.com/kvkk-unknown/');
  for(let i=0;i<anchors.length;i++){
   const s=api.legalSlugs[i],item=anchors[i];assert.equal(item.href,api.legalHref(lang,s));
   dialog.open=false;await api.openLegal(item,s);
   const n=content.children[0],heading=n.children[0],body=n.children[lang==='tr'?1:2],orig=n.children.at(-1);
   assert.equal(heading.textContent,lang==='tr'?api.legalTrTitles[s]:translated[lang][s].title);
   assert.equal(body.innerHTML,lang==='tr'?tr[s]:translated[lang][s].body);
   assert.equal(dialog.lang,lang);assert.equal(dialog.dir,lang==='ar'?'rtl':'ltr');assert.equal(dialog.attrs['aria-labelledby'],heading.id);
   assert.equal(close.ariaLabel,{tr:'Kapat',en:'Close',ar:'إغلاق'}[lang]);assert.equal(orig.href,api.legalHref(lang,s));assert.equal(orig.target,'_blank');
  }
 }
 assert.equal(scripts,1);assert.equal(fetches,1,'Translations are fetched once on demand, Turkish remains separate.');
 api.reset();fail=true;dialog.open=false;await api.openLegal(a('ar','kvkk'),'kvkk');
 let n=content.children[0],body=n.children[2];assert.equal(body.textContent,'تعذر تحميل المستند.');assert.equal(body.innerHTML,undefined);assert.equal(n.children.at(-1).href,'https://birsenkimya.com/ar/kvkk/');
 fail=false;api.reset();let release;pending=new Promise(ok=>release=ok);dialog.open=false;
 const delayed=api.openLegal(a('en','kvkk'),'kvkk');const stale=content.children[0];api.advance();dialog.open=false;release();await delayed;
 assert.equal(stale.children[2].innerHTML,undefined,'Closed stale modal cannot populate a later one');
 assert.equal(api.legalSlug({href:'https://birsenkimya.com/ar/not-a-document/'}),null);
 assert.equal(api.legalSlug({href:'https://example.org/ar/kvkk/'}),null);
 assert(source.includes('localizeLegalLinks(page)'));assert(!source.includes('Legal documents open in the original Turkish.'));
 console.log('PASS: 3 locales x6 legal links, title/body/lang/RTL, localized close/loading/error/direct URL, lazy one-time loading, failed request and stale close, no Turkish fallback.');
})().catch(e=>{console.error(e);process.exitCode=1});
