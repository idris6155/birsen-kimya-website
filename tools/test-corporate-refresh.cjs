const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const motion=read('motion.js'),css=read('modern-header.css'),shell=read('index.html');
const part=motion.slice(motion.indexOf('const bkCorporateBannerCopy='),motion.indexOf('\nfunction setup(){'));
assert(part.includes('refreshPressPreview')&&part.includes('refreshCorporateBanner'));
class Element{
 constructor(tag,cls='',text=''){this.tag=tag;this._class=new Set(cls?cls.split(/\s+/):[]);this.textContent=text;this.children=[];this.attrs={};this.dataset={};this._href='';this.onclick=()=>{};this.classList={contains:x=>this._class.has(x),add:x=>this._class.add(x)}}
 set href(v){this._href=new URL(v,'https://birsenkimya.com/').href}get href(){return this._href}
 setAttribute(k,v){this.attrs[k]=v}getAttribute(k){return this.attrs[k]??null}removeAttribute(k){delete this.attrs[k]}hasAttribute(k){return Object.hasOwn(this.attrs,k)}
 append(...nodes){for(const n of nodes){n.parentElement=this;this.children.push(n)}}replaceChildren(...nodes){this.children=[];this.append(...nodes)}
 before(n){n.parentElement=this.parentElement;this.parentElement.children.splice(this.parentElement.children.indexOf(this),0,n)}
 get previousElementSibling(){const p=this.parentElement;return p?.children[p.children.indexOf(this)-1]||null}
 querySelector(s){return this.querySelectorAll(s)[0]||null}
 querySelectorAll(s){const direct=s.startsWith(':scope > ');if(direct)s=s.slice(9);const all=[];function visit(n){for(const x of n.children){const [tag,cls]=s.startsWith('.')?['',s.slice(1)]:s.split('.');if((!tag||x.tag===tag)&&(!cls||x._class.has(cls)))all.push(x);if(!direct)visit(x)}}visit(this);return all}
}
const ctx={URL,films:{factory:'5-WKWprksSY',interview:'afjIefGtAMY',group:'HWduPRK5S4M',expo:'Ad0k8LsGUws',economy:'IghaqtoGWaU'},url:id=>'https://www.youtube.com/watch?v='+id,el:(...args)=>new Element(...args),trLabel:(p,v)=>v[{tr:0,en:1,ar:2}[p.lang]]};
vm.runInNewContext(part+'\nthis.banner=refreshCorporateBanner;this.press=refreshPressPreview;',ctx);
const topics=['policies','certificates','press','catalogue','legal','contact'];
const routes=['polit p','sertifikalar','basinda-biz','katalog','yasal-bilgiler','iletisim'];routes[0]='politikalar';
for(const lang of ['tr','en','ar']){
 for(let j=0;j<topics.length;j++){
  const page=new Element('section','screen');page.lang=lang;page.dataset.corpPage=topics[j];
  const d=JSON.parse(read('routes-v19/sayfa-'+(lang==='tr'?'':lang+'--')+routes[j]+'.json'));
  const heading=(d[2].match(/<section class="hero corp-hero"><h1>(.*?)<\/h1>/)||[])[1];assert(heading,lang+' '+topics[j]);
  const hero=new Element('section','corp-hero'),h1=new Element('h1','',heading),body=new Element('div','corp-block','Original body / policy text');
  hero.append(h1);page.append(hero,body);ctx.banner(page);ctx.banner(page);
  assert.equal(hero.children.length,3);assert.equal(hero.children[0],h1);assert.equal(h1.textContent,heading);
  assert.equal(page.children[1],body);assert(hero.classList.contains('bk-corp-banner-refresh'));
  assert.equal(hero.children[1].querySelector('a').href,'https://birsenkimya.com/#'+({tr:'sayfa-giris',en:'sayfa-en--home',ar:'sayfa-ar--home'}[lang]));
  assert.equal(hero.children[1].children.at(-1).getAttribute('aria-current'),'page');assert(hero.children[2].textContent);assert.equal(hero.children[2].tag,'div');
 }
 const press=new Element('section','screen');press.lang=lang;press.dataset.corpPage='press';
 const grid=new Element('div','corp-press-grid');press.append(grid);
 const items=[
 ['press-factory','https://www.youtube.com/@BirsenKimya-xm4ch','https://www.youtube.com/watch?v=5-WKWprksSY'],
 ['press-interview','https://www.youtube.com/@BirsenKimya-xm4ch','https://www.youtube.com/watch?v=afjIefGtAMY'],
 ['press-group','https://www.youtube.com/@BirsenKimya-xm4ch','https://www.youtube.com/watch?v=HWduPRK5S4M'],
 ['', 'assets/fuar-8.mp4','https://birsenkimya.com/assets/fuar-8.mp4',true],
 ['', 'assets/fuar-11-a.mp4','https://birsenkimya.com/assets/fuar-11-a.mp4',true],
 ['', 'assets/fuar-11-b.mp4','https://birsenkimya.com/assets/fuar-11-b.mp4',true],
 ['', 'https://www.youtube.com/watch?v=IghaqtoGWaU','https://www.youtube.com/watch?v=IghaqtoGWaU']
 ];
 for(const [asset,href,expected,local] of items){
  const card=new Element('article','corp-press-card'),img=new Element('img'),info=new Element('div'),title=new Element('h2','','Existing translated title'),desc=new Element('p','','Existing description'),a=new Element('a','corp-btn','Existing watch text');
  if(asset)img.dataset.corpAsset=asset;img.alt=title.textContent;img.loading='lazy';a.href=href;a.setAttribute('target','_blank');a.setAttribute('rel','noopener noreferrer');if(local)a.setAttribute('data-bk-local-video','1');
  info.append(title,desc,a);card.append(img,info);grid.append(card);
 }
 ctx.press(press);ctx.press(press);assert.equal(press.children.length,1);assert(grid.children.at(-1).classList.contains('bk-press-heading'));assert.equal(grid.children.at(-1).tag,'div');assert.equal(grid.children.length,8);
 grid.children.slice(0,7).forEach((card,i)=>{
  const img=card.children[0],info=card.children[1],a=info.children[2];assert.equal(img.tag,'img');assert.equal(img.loading,'lazy');assert.equal(img.onclick,null);
  assert.equal(info.children[0].textContent,'Existing translated title');assert.equal(info.children[1].textContent,'Existing description');
  assert.equal(a.href,items[i][2]);assert.equal(a.getAttribute('aria-haspopup'),'dialog');assert(a.getAttribute('aria-label').includes('Existing translated title'));
  assert.equal(a.getAttribute('target'),'_blank');assert.equal(a.getAttribute('rel'),'noopener noreferrer');assert(a.classList.contains('bk-press-preview'));
  assert.equal(a.children[0]._class.has('bk-press-play'),true);assert.equal(a.children.length,i===0?3:1);
  if(i===0){assert.equal(a.children[2].textContent,'HYGIENE AND NUTRITION');assert.equal(a.children[2].lang,'en')}
 });
}
for(const pageType of ['home','about','careers','products','']){const p=new Element('section');p.dataset.corpPage=pageType;p.lang='tr';const hero=new Element('div','corp-hero');hero.append(new Element('h1','','Unchanged'));p.append(hero);ctx.banner(p);ctx.press(p);assert.equal(hero.children.length,1)}
for(const token of ['grid-template-columns:repeat(3,minmax(0,1fr))','grid-template-columns:repeat(2,minmax(0,1fr))','grid-template-columns:minmax(0,1fr)','[dir=rtl]','prefers-reduced-motion','a.bk-press-preview:focus-visible','body.bk-pick .corp-press-card .bk-press-preview','aspect-ratio:16/9','border-inline-start:7px solid'])assert(css.includes(token),token);
assert(Number(shell.match(/motion\.js\?v=(\d+)/)?.[1])>=33);assert(Number(shell.match(/modern-header\.css\?v=(\d+)/)?.[1])>=14);
console.log('PASS 18 localized corporate banners, original body/H1 preserved, 21 press cards exact video URLs incl 3 local MP4 + 4 known YouTube per locale, existing img/caption DOM, accessible keyboard link, idempotent, responsive 3/2/1 CSS, RTL and reduced motion.');
