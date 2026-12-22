// Public, independently loaded route data. The legacy whole-catalogue data is used only when editing.
const bkPages=Object.create(null),bkRouteRequests=new Map();
let bkFullPromise=null;
const bkRoot=new URL('./',document.baseURI);

const bkProductOverview={tr:'sayfa-urunler',en:'sayfa-en--products',ar:'sayfa-ar--products'};
const bkLangPrefix=lang=>'sayfa-'+(lang==='tr'?'':lang+'--');
const bkLiquidId=lang=>bkLangPrefix(lang)+'category--liquid';
const bkRawId=lang=>bkLangPrefix(lang)+'category--'+(lang==='tr'?'ham-maddeler':'raw-materials');
const bkRawKeep=bkRawAtlasSlugs.slice();
const bkRawProduct=id=>/^sayfa-(?:(?:en|ar)--)?ham-maddeler--[a-z0-9-]+$/.test(id||'');
const bkRetiredRaw=id=>bkRawProduct(id)&&!bkRawKeep.includes(id.split('--').at(-1));
const bkRetiredProduct=id=>/--(?:birtox-3|birvit-amino-4)$/.test(id||'')||/diger-yem-katki--st-bir$/.test(id||'')||bkRetiredRaw(id);
const bkBirvitProduct=id=>/--birvit-[a-z0-9-]+$/.test(id||'');
const bkCanonicalProduct=id=>bkRetiredRaw(id)?bkRawId(id.startsWith('sayfa-en--')?'en':id.startsWith('sayfa-ar--')?'ar':'tr'):id.replace(/--birtox-3$/,'--birtox').replace(/diger-yem-katki--st-bir$/,'sivi-yeni--stbir').replace(/diger-yem-katki--birvit-amino-4$/,'sivi-yeni--birvit-amino-5');
const bkAminoPhoto='assets/97c783381acd7df671b5.webp';
function bkExperience(node){
 for(const icon of node.querySelectorAll('[data-corp-asset="stat-experience"]')){
  const value=icon.closest('.bk-stat')?.querySelector('strong');if(value)value.textContent='30';
 }
}
function bkRevPhoto(img,src,alt){if(!img)return;img.src=src;img.alt=alt;img.removeAttribute('data-img');img.classList.remove('bottle-placeholder');img.style.setProperty('content','normal','important');}

/* Shared header disclosure, independent of native details/summary hover behaviour.
   The pointer target is checked on every move, including lateral and diagonal entry. */
const bkDesktopNav=()=>matchMedia('(min-width:1041px) and (hover:hover) and (pointer:fine)').matches;
let bkPointerHost=null,bkEscapeHost=null;
function bkDisclosureFor(host){return host?.matches('.bk-disclosure')?host:host?.querySelector(':scope > .bk-disclosure')}
function bkSetDisclosure(host,open){
 if(!host||host.dataset.bkOpen===(open?'1':'0'))return;
 const panel=bkDisclosureFor(host);if(!panel)return;
 const button=panel.querySelector(':scope > button'),drop=panel.querySelector(':scope > .drop');
 if(!button||!drop)return;
 if(open)for(const other of host.closest('.menu').querySelectorAll('[data-bk-menu-host][data-bk-open="1"]'))if(other!==host)bkSetDisclosure(other,false);
 host.dataset.bkOpen=open?'1':'0';button.setAttribute('aria-expanded',String(open));drop.hidden=!open;
}
function bkCloseDisclosures(){
 document.querySelectorAll('[data-bk-menu-host][data-bk-open="1"]').forEach(host=>bkSetDisclosure(host,false));
 bkPointerHost=null;bkEscapeHost=null;
}
function bkMenuPointer(e){
 if(!bkDesktopNav()||e.pointerType==='touch')return;
 const host=e.target.closest?.('[data-bk-menu-host]')||null;
 if(bkEscapeHost&&host!==bkEscapeHost)bkEscapeHost=null;
 if(bkPointerHost&&bkPointerHost!==host)bkSetDisclosure(bkPointerHost,false);
 bkPointerHost=host;
 // The actual event target, not :hover or persistent focus, is authoritative.
 if(host&&host!==bkEscapeHost)bkSetDisclosure(host,true);
}
document.addEventListener('pointerover',bkMenuPointer,{passive:true});
document.addEventListener('pointermove',bkMenuPointer,{passive:true});
document.addEventListener('pointerout',e=>{
 if(!bkDesktopNav()||e.pointerType==='touch')return;
 const next=e.relatedTarget?.closest?.('[data-bk-menu-host]')||null;
 if(bkPointerHost&&bkPointerHost!==next){bkSetDisclosure(bkPointerHost,false);bkPointerHost=null;bkEscapeHost=null}
},{passive:true});
document.addEventListener('click',e=>{
 const target=e.target;
 if(target.closest?.('a,.mob')||!target.closest?.('[data-bk-menu-host]'))bkCloseDisclosures();
});
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return;
 const host=bkPointerHost||document.activeElement?.closest?.('[data-bk-menu-host]');
 if(host&&host.dataset.bkOpen==='1'){bkSetDisclosure(host,false);bkEscapeHost=host;
  if(host.querySelector('.drop')?.contains(document.activeElement))bkDisclosureFor(host)?.querySelector('button')?.focus();
 }
 document.querySelectorAll('[data-bk-menu-host][data-bk-open="1"]').forEach(h=>bkSetDisclosure(h,false));
});
window.addEventListener('blur',bkCloseDisclosures);
window.addEventListener('hashchange',bkCloseDisclosures);
window.addEventListener('resize',bkCloseDisclosures,{passive:true});
function bkBindHoverDisclosure(host,details){
 if(!host||!details)return;
 const summary=details.querySelector(':scope > summary'),drop=details.querySelector(':scope > .drop');
 if(!summary||!drop)return;
 const panel=document.createElement('div');panel.className='bk-disclosure';
 const button=document.createElement('button');button.type='button';
 for(const attr of summary.attributes)if(attr.name!=='role')button.setAttribute(attr.name,attr.value);
 button.classList.add('bk-disclosure-button');button.append(...summary.childNodes);
 drop.id ||= details.closest('.screen').id+'-corporate-menu';
 button.setAttribute('aria-controls',drop.id);button.setAttribute('aria-expanded','false');
 drop.hidden=true;panel.append(button,drop);details.replaceWith(panel);
 if(host===details)host=panel;
 host.dataset.bkMenuHost='1';host.dataset.bkOpen='0';
 button.addEventListener('click',e=>{
  if(bkDesktopNav()&&e.detail>0&&bkPointerHost===host){bkEscapeHost=null;bkSetDisclosure(host,true)}
  else bkSetDisclosure(host,host.dataset.bkOpen!=='1');
 });
 host.addEventListener('focusout',e=>{
  if(!host.contains(e.relatedTarget)&&bkPointerHost!==host)bkSetDisclosure(host,false);
 });
}


const bkFieldLabels={
tr:{name:'Ad Soyad',company:'Şirket',country:'Ülke',phone:'Telefon',email:'E-posta',message:'Sorunuz / Yorumunuz',subject:'Web iletişim talebi',show:'Alt kategorileri göster',all:'Tüm ürünleri incele',groups:['Etlik Piliç','Yumurtacı Tavuk','Damızlık Kanatlı','Diğer Kanatlı Ürünleri'],ruminants:['Ruminant Premiksleri','Diğer Ruminant Yem Katkıları']},
en:{name:'Full name',company:'Company',country:'Country',phone:'Phone',email:'Email',message:'Your question / comment',subject:'Website enquiry',show:'Show subcategories',all:'View all products',groups:['Broilers','Layers','Breeders','Other poultry products'],ruminants:['Ruminant premixes','Other ruminant feed additives']},
ar:{name:'الاسم الكامل',company:'الشركة',country:'الدولة',phone:'الهاتف',email:'البريد الإلكتروني',message:'سؤالك / تعليقك',subject:'استفسار من الموقع',show:'عرض الفئات الفرعية',all:'عرض جميع المنتجات',groups:['دجاج التسمين','الدجاج البياض','الأمهات','منتجات الدواجن الأخرى'],ruminants:['خلطات المجترات','إضافات أعلاف المجترات الأخرى']}
};
const bkCardPhoto={bird:'poultry',fish:'fish',cow:'ruminant',drop:'liquid',mineral:'raw',molecule:'other'};
function bkCategoryPhoto(id){
 return /kanatli|poultry/.test(id)?'poultry':/balik|fish/.test(id)?'fish':/buyukbas|ruminant/.test(id)?'ruminant':/liquid/.test(id)?'liquid':/ham-maddeler|raw-materials/.test(id)?'raw':'other';
}
function bkModernForms(node){
 const lang=node.lang||'tr',t=bkFieldLabels[lang];
 for(const f of node.querySelectorAll('form[data-preview-form]')){
  if(f.elements.position||f.dataset.bkModernForm)continue;
  if(!f.querySelector('[name=message]')||!f.querySelector('[type=email]'))continue;
  f.dataset.bkModernForm='1';f.classList.add('bk-modern-form');
  const title=f.querySelector('h2'),consent=f.querySelector('.consent'),submit=f.querySelector('button[type=submit]'),status=f.querySelector('.form-status');
  const formFields=[];
  for(const [key,type,auto,max] of [['name','text','name',180],['company','text','organization',180],['country','text','country-name',120],['phone','tel','tel',80],['email','email','email',254],['message','textarea','off',3000]]){
   const label=document.createElement('label');label.textContent=t[key];const input=document.createElement(type==='textarea'?'textarea':'input');
   input.name=key;input.required=true;input.maxLength=max;input.autocomplete=auto;if(type!=='textarea')input.type=type;else{input.rows=4;label.className='full'}
   if(type==='tel'||type==='email')input.dir='ltr';label.append(input);formFields.push(label);
  }
  const subj=document.createElement('input');subj.type='hidden';subj.name='subject';subj.value=t.subject;
  f.replaceChildren(...[title,...formFields,subj,consent,submit,status].filter(Boolean));if(submit)submit.classList.add('full');if(status)status.classList.add('full');
 }
}
let bkGroupIntent=null;
function bkScrollSubgroup(){
 if(!bkGroupIntent||location.hash.slice(1)!==bkGroupIntent.id)return;
 const page=document.getElementById(bkGroupIntent.id),group=page?.querySelectorAll('main .seo-group')[bkGroupIntent.index];
 if(!group)return;
 bkGroupIntent=null;requestAnimationFrame(()=>requestAnimationFrame(()=>group.scrollIntoView({block:'start',behavior:'instant'})));
}
document.addEventListener('click',e=>{
 const a=e.target.closest?.('a[data-bk-subgroup]');if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey)return;
 bkGroupIntent={id:a.hash.slice(1),index:Number(a.dataset.bkSubgroup)};if(location.hash===a.hash)bkScrollSubgroup();
},true);
window.addEventListener('hashchange',()=>requestAnimationFrame(bkScrollSubgroup));
function bkModernHeader(node,menu,top){
 const lang=node.lang||'tr',t=bkFieldLabels[lang],head=menu.closest('.head');
 const product=menu.querySelector('.bk-product-menu'),corporate=menu.querySelector(':scope > [data-bk-menu-host]:not(.bk-product-menu)');
 const home=menu.querySelector('[data-bk-nav=home]');
 if(product&&corporate)menu.insertBefore(product,corporate);
 if(home&&product)menu.insertBefore(home,product);
 const langs=menu.querySelector('.langs');
 if(langs&&top){
  langs.classList.add('bk-top-languages');
  [...langs.querySelectorAll('a')].forEach((a,i)=>{a.setAttribute('aria-current',lang===['tr','en','ar'][i]?'page':'false');if(!a.querySelector('.v3-lang-text')){const label=document.createElement('span');label.className='v3-lang-text';label.textContent=['TR','EN','AR'][i];a.append(label)}});
  top.append(langs);
 }
 if(top&&head){const wrapper=document.createElement('div');wrapper.className='bk-sticky-header';top.before(wrapper);wrapper.append(top,head)}
 const corpButton=corporate?.querySelector('.bk-disclosure-button');if(corpButton){for(const n of [...corpButton.childNodes])if(n.nodeType===3)n.textContent=n.textContent.replace(/[▾▼⌄]/g,'').trim();const caret=document.createElement('i');caret.className='bk-product-caret';caret.setAttribute('aria-hidden','true');corpButton.append(caret)}
 const drop=product?.querySelector('.drop');
 if(!drop)return;
 const links=[...drop.querySelectorAll(':scope>a')];
 if(!links.length)return;
 const mega=document.createElement('div');mega.className='bk-mega';const left=document.createElement('div');left.className='bk-mega-left';const right=document.createElement('div');right.className='bk-mega-right';
 const makeSub=(href,label,i)=>{const a=document.createElement('a');a.href=href;a.textContent=label;a.dataset.bkSubgroup=i;return a};
 let selected=-1;
 const select=(index)=>{
  if(selected===index)return;selected=index;
  const a=links[index],key=bkCategoryPhoto(a.hash);
  for(const [i,row] of [...left.children].entries())row.classList.toggle('bk-mega-active',i===index);
  const img=document.createElement('img');img.loading='lazy';img.src='assets/category-card-'+key+'-v1.webp';img.alt='';img.decoding='async';
  const title=document.createElement('h3');title.textContent=a.textContent.trim();
  const all=document.createElement('a');all.href=a.getAttribute('href');all.textContent=t.all+' →';all.className='bk-mega-all';
  const list=document.createElement('div');list.className='bk-mega-subs';
  const names=key==='poultry'?t.groups:key==='ruminant'?t.ruminants:[];
  names.forEach((name,i)=>list.append(makeSub(a.getAttribute('href'),name,i)));
  right.replaceChildren(img,title,list,all);
 };
 links.forEach((a,i)=>{const row=document.createElement('div');row.className='bk-mega-row';const button=document.createElement('button');button.type='button';button.textContent='›';button.setAttribute('aria-label',t.show+': '+a.textContent.trim());button.addEventListener('click',()=>select(i));row.append(a,button);row.addEventListener('pointerenter',()=>{if(bkDesktopNav())select(i)});row.addEventListener('focusin',()=>select(i));left.append(row)});
 mega.append(left,right);drop.replaceChildren(mega);drop.classList.add('bk-mega-drop');select(0);
 // Keep product links available in the footer quick menu with no duplicate route.
 const footer=[...node.querySelectorAll('footer .foot a')].find(a=>a.hash.slice(1)===bkProductOverview[lang]);
 if(footer){const details=document.createElement('details');details.className='bk-footer-products';const summary=document.createElement('summary');summary.textContent=t.show;details.append(summary);
 for(const a of links){const item=a.cloneNode(true);details.append(item);if(bkCategoryPhoto(a.hash)==='poultry'){const nested=document.createElement('details'),s=document.createElement('summary');s.textContent=t.show;nested.append(s);t.groups.forEach((g,i)=>nested.append(makeSub(a.getAttribute('href'),g,i)));details.append(nested)}}
 footer.after(details)}
}
function bkModernCategoryCards(node){
 const lang=node.lang||'tr';if(node.id!==bkProductOverview[lang])return;
 for(const card of node.querySelectorAll('.homegrid .cat')){
  const key=bkCardPhoto[card.dataset.v4Scene];if(!key)continue;
  const a=card.querySelector(':scope>a'),img=a?.querySelector('img');if(!img)continue;
  img.src='assets/category-card-'+key+'-v1.webp';img.removeAttribute('data-img');img.removeAttribute('data-shared-src');img.loading='lazy';img.decoding='async';img.style.setProperty('content','normal','important');card.classList.add('bk-photo-card');
 }
}

function bkDecorateHeader(node){
 const menu=node.querySelector('.head .menu');
 if(!menu||menu.dataset.bkHeaderIcons)return;
 menu.dataset.bkHeaderIcons='1';
 const lang=node.lang||'tr',prefix=bkLangPrefix(lang),local=node.id.slice(prefix.length);
 const make=(name)=>{const icon=document.createElement('i');icon.className='bk-header-icon bk-icon-'+name;icon.setAttribute('aria-hidden','true');return icon};
 const decorate=(el,name,active=false)=>{
  if(!el)return;
  el.dataset.bkNav=name;
  if(active)el.dataset.bkActive='1';
  if(name==='home')el.replaceChildren();
  el.prepend(make(name));
  if(el.tagName==='A'&&el.hash.slice(1)===node.id)el.setAttribute('aria-current','page');
 };
 const links=[...menu.querySelectorAll(':scope > a, :scope > .bk-product-menu > a')];
 const home=links.find(a=>a.hasAttribute('aria-label'));
 decorate(home,'home',home?.hash.slice(1)===node.id);
 const corporate=menu.querySelector(':scope > details > summary');
 decorate(corporate,'corporate',!!corporate?.parentElement.querySelector('a[href="#'+node.id+'"]'));

 if(corporate)bkBindHoverDisclosure(corporate.parentElement,corporate.parentElement);
 const products=links.find(a=>a.hash.slice(1)===bkProductOverview[lang]);
 decorate(products,'products',node.id===bkProductOverview[lang]||/^(category--|sivi-yeni--|kanatli-yem-katki--|balik-yem-katki--|buyukbas-kucukbas-yem-katki--|diger-yem-katki--|ham-maddeler--|raw-materials--)/.test(local));
 const rest=links.filter(a=>a!==home&&a!==products);
 ['press','career','contact'].forEach((name,i)=>decorate(rest[i],name,rest[i]?.hash.slice(1)===node.id));
 // The header address is a map link; the messaging number matches the existing WhatsApp widget.
 const top=node.querySelector('.top'),address=top?.querySelector(':scope > span'),phone=top?.querySelector(':scope > a[href^="tel:"]');
 const topLocale={tr:{location:'Konum',map:'Google Haritalar’da aç'},en:{location:'Location',map:'Open in Google Maps'},ar:{location:'الموقع',map:'افتح في خرائط Google'}}[lang];
 if(address){
  const value=address.textContent.replace(/^\s*⚲\s*/,'').trim(),a=document.createElement('a');
  a.className='bk-top-address';a.href='https://www.google.com/maps/place/Birsen+Kimya/@40.217356,32.6982307,17z/data=!3m1!4b1!4m6!3m5!1s0x40827031ba296f69:0x3a3c50f2fa92f071!8m2!3d40.217356!4d32.700811!16s%2Fg%2F11bwl3l1y4?entry=ttu';
  a.target='_blank';a.rel='noopener noreferrer';a.title=topLocale.map;a.setAttribute('aria-label',value+' — '+topLocale.map);
  const full=document.createElement('span'),short=document.createElement('span');full.className='bk-top-address-full';full.textContent=value;short.className='bk-top-address-short';short.textContent=topLocale.location;short.setAttribute('aria-hidden','true');
  a.append(make('pin'),full,short);address.replaceWith(a);
 }
 if(phone){
  phone.classList.add('bk-top-whatsapp');phone.href='https://wa.me/905396110188';phone.target='_blank';phone.rel='noopener noreferrer';phone.title='WhatsApp +90 539 611 01 88';phone.setAttribute('aria-label',phone.title);
  phone.replaceChildren(make('phone'),document.createTextNode('WhatsApp +90 539 611 01 88'));
 }
 bkModernHeader(node,menu,top);
}


function bkCurrentQualityCertificates(node){
 if(node.dataset.corpPage!=='certificates')return;
 const locale={"tr":{"issue":"Düzenlenme","expiry":"Geçerlilik sonu"},"en":{"issue":"Issued","expiry":"Expires"},"ar":{"issue":"تاريخ الإصدار","expiry":"انتهاء الصلاحية"}}[node.lang||'tr'];
 node.querySelectorAll('[data-photo-zoom="cert-gmp"]').forEach(el=>el.remove());
 node.querySelector('.corp-note')?.remove();
 const dates={"9001":"12.06.2027","22000":"12.06.2027","45001":"11.05.2027"};
 for(const [key,expiry] of Object.entries(dates)){
  const card=node.querySelector('[data-photo-zoom="cert-'+key+'"]');if(!card)continue;
  const img=card.querySelector('img');if(img)img.src='assets/corporate-cert-'+key+'.webp?v=20260612';
  let date=card.querySelector('.bk-cert-dates');if(!date){date=document.createElement('small');date.className='bk-cert-dates';card.append(date)}
  date.textContent=locale.issue+': 12.06.2026\n'+locale.expiry+': '+expiry;
 }
}

function bkRevisePage(node){
 if(!node?.querySelector('main')||node.dataset.bkRevisionApplied==='1')return;
 node.dataset.bkRevisionApplied='1';
 const lang=node.lang||'tr',prefix=bkLangPrefix(lang),liquid=bkLiquidId(lang),isLiquid=node.id===liquid,raw=node.id===bkRawId(lang);
 // Split the catalogue link and category disclosure; no redundant catalogue item in the list.
 const all=node.querySelector('.menu .all-products-link'),group=all?.closest('.group'),details=all?.closest('details');
 if(all&&group&&details){
  const a=all.cloneNode(true);a.removeAttribute('class');a.href='#'+bkProductOverview[lang];all.remove();
  group.classList.add('bk-product-menu');group.prepend(a);
  const summary=details.querySelector('summary'),drop=details.querySelector('.drop');
  if(summary&&drop){
   const toggleLabel={tr:'Ürün kategorilerini aç veya kapat',en:'Toggle product categories',ar:'فتح أو إغلاق فئات المنتجات'}[lang];
   summary.replaceChildren();summary.setAttribute('aria-label',toggleLabel);summary.setAttribute('title',toggleLabel);
   const caret=document.createElement('i');caret.className='bk-product-caret';caret.setAttribute('aria-hidden','true');summary.append(caret);
   drop.id=node.id+'-product-categories';summary.setAttribute('aria-controls',drop.id);
   bkBindHoverDisclosure(group,details);
  }
 }
 bkDecorateHeader(node);
 bkModernForms(node);
 bkModernCategoryCards(node);
 bkExperience(node);
 // Keep the main Birtox pack and the one canonical liquid Birvit Amino record.
 for(const card of node.querySelectorAll('main .card')){
  const id=card.querySelector('a[href^="#sayfa-"]')?.hash.slice(1);
  if(bkRetiredProduct(id)||(!isLiquid&&bkBirvitProduct(id))){card.remove();continue;}
  if(id?.endsWith('--birvit-amino-5'))bkRevPhoto(card.querySelector('.pic img'),bkAminoPhoto,'BİRVİT AMINO');
  if(id?.endsWith('--salcatch'))bkRevPhoto(card.querySelector('.pic img'),'assets/9ec943bf670ca9b789e2.webp','SALCATCH');
  const rawIndex=bkRawAtlasIndex(id);
  if(rawIndex>=0){let pic=card.querySelector('.pic');if(!pic){pic=document.createElement('div');pic.className='pic';card.prepend(pic);}let link=pic.querySelector('a');if(!link){link=document.createElement('a');link.href='#'+id;pic.append(link);}link.replaceChildren(bkRawSwatch(rawIndex,card.querySelector('h3')?.textContent.trim()||''));card.classList.remove('noimg');}
 }
 if(isLiquid){
  node.classList.add('bk-liquid-list');
  const adek=prefix+'diger-yem-katki--birvit-adek-2',list=node.querySelector('.seo-group .cards');
  if(list&&!list.querySelector('a[href="#'+adek+'"]')){
   const card=document.createElement('article');card.className='card liquid-card';card.dataset.theme='molecule';
   const pic=document.createElement('div');pic.className='pic';const a=document.createElement('a');a.href='#'+adek;
   const placeholder=list.querySelector('.bottle-placeholder');if(placeholder){const im=placeholder.cloneNode(true);im.alt='BİRVİT ADEK';a.append(im);}
   pic.append(a);const info=document.createElement('div'),h=document.createElement('h3'),btn=document.createElement('a');
   h.textContent='BİRVİT ADEK';btn.className='btn';btn.href='#'+adek;btn.textContent={tr:'Ürünü İncele',en:'View Product',ar:'عرض المنتج'}[lang];info.append(h,btn);card.append(pic,info);
   const anchor=list.querySelector('a[href="#'+prefix+'sivi-yeni--birvit-ad3e"]')?.closest('.card');if(anchor)anchor.after(card);else list.append(card);
  }
 }
 if((bkBirvitProduct(node.id)||bkLiquidRecord(node.id))&&node.querySelector('.detail')){
  const label={tr:'Sıvı Ürünler',en:'Liquid Products',ar:'المنتجات السائلة'}[lang];
  const crumb=node.querySelector('.crumb a:last-of-type');if(crumb){crumb.href='#'+liquid;crumb.textContent=label;}
  for(const h of node.querySelectorAll('.copy a[href*="category--"]')){if(h.hash.slice(1)!==liquid){h.href='#'+liquid;h.textContent=label;}}
  if(node.id.endsWith('--birvit-amino-5'))bkRevPhoto(node.querySelector('.pack .frame img'),bkAminoPhoto,'BİRVİT AMINO');
  if(node.id.endsWith('--birvit-adek-2')&&!node.querySelector('.pack .frame')){const f=document.createElement('div');f.className='frame';node.querySelector('.pack .offer')?.before(f);}
  node.querySelector('.detail').classList.add('liquid-detail');
 }
 if(node.id.endsWith('--salcatch'))bkRevPhoto(node.querySelector('.pack .frame img'),'assets/9ec943bf670ca9b789e2.webp','SALCATCH');
 const rawIndex=bkRawAtlasIndex(node.id),rawPack=node.querySelector('.pack');
 if(rawIndex>=0&&rawPack&&bkRawProduct(node.id)){let rawFrame=rawPack.querySelector('.frame');if(!rawFrame){rawFrame=document.createElement('div');rawFrame.className='frame';const offer=rawPack.querySelector('.offer');if(offer)offer.before(rawFrame);else rawPack.append(rawFrame);}rawFrame.replaceChildren(bkRawSwatch(rawIndex,rawPack.querySelector('h2')?.textContent.trim()||''));}
 // Original raw materials, using the same card components as the rest of the catalogue.
 if(raw){
  node.classList.add('bk-raw-cards');
  const groups=[...node.querySelectorAll('main .seo-group')],section=groups[0],list=section?.querySelector('.cards');
  if(list){
   const cards=new Map(groups.flatMap(g=>[...g.querySelectorAll('.card')]).map(card=>[card.querySelector('a[href^="#sayfa-"]')?.hash.split('--').at(-1),card]));
   list.replaceChildren(...bkRawKeep.map(slug=>cards.get(slug)).filter(Boolean));
   section.querySelector('h2')?.remove();
   groups.slice(1).forEach(g=>g.remove());
   const note=document.createElement('p');note.className='bk-raw-pending';
   note.textContent={tr:'Görseller temsilîdir; hammaddenin görünümü ürün tipine ve saflığına göre değişebilir.',en:'Illustrative images; actual material appearance may vary by grade and purity.',ar:'صور توضيحية؛ قد يختلف المظهر الفعلي للمادة باختلاف الدرجة والنقاء.'}[lang];
   section.after(note);
  }
 }
 for(const section of node.querySelectorAll('.seo-group'))if(!section.querySelector('.card'))section.hidden=true;
 bkApplyLiquidCatalogue(node);
 // Quote triggers open an in-page dialog; a native button avoids launching an e-mail client.
 for(const link of node.querySelectorAll('.pack a.offer')){
  const button=document.createElement('button');button.type='button';
  for(const attr of link.attributes){if(!['href','target','rel','role'].includes(attr.name))button.setAttribute(attr.name,attr.value)}
  button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls','bk-quote-dialog');button.append(...link.childNodes);link.replaceWith(button);
 }
 bkProductCertificates(node);
 bkCurrentQualityCertificates(node);
 const related=node.querySelector('.related');if(related&&!related.querySelector('.card'))related.hidden=true;
}

function bkMount(id){
 const node=document.getElementById(id),row=bkPages[id];
 if(!node||!row)return;
 if(node.querySelector('main')){bkRevisePage(node);return;}
 const [h,links,body,f]=row;let i=0;
 node.innerHTML=bkShared[h].replaceAll('BKID-nav',id+'-nav').replace(/#BKLANG/g,()=>'#'+links[i++])+body+bkShared[f];
 bkRevisePage(node);
 if(node.dataset.corpPage==='press'){
  const grid=node.querySelector('.corp-press-grid'),copy={
   tr:['8. Tavukçuluk ve Teknolojileri İhtisas Fuarı','Birsen Kimya fuar görüntüleri.'],
   en:['8th Poultry and Technologies Exhibition','Birsen Kimya at the exhibition.'],
   ar:['المعرض الثامن للدواجن وتقنياتها','لقطات من مشاركة بيرسن كيميا في المعرض.']
  }[node.lang];
  if(grid&&copy&&!grid.querySelector('.bk-fair-video')){
   const article=grid.querySelector('[data-corp-asset="press-expo"]')?.closest('.corp-press-card')||document.createElement('article');article.classList.add('corp-press-card','bk-fair-video');
   article.replaceChildren();
   const poster=document.createElement('img');poster.src='assets/fuar-8.webp';poster.alt=copy[0];poster.loading='lazy';poster.decoding='async';
   const info=document.createElement('div'),title=document.createElement('h2'),desc=document.createElement('p'),btn=document.createElement('a');
   title.textContent=copy[0];desc.textContent=copy[1];btn.className='corp-btn';btn.href='assets/fuar-8.mp4';btn.dataset.bkLocalVideo='1';btn.dataset.videoTitle=copy[0];btn.textContent={tr:'Videoyu izle',en:'Watch video',ar:'شاهد الفيديو'}[node.lang]||'Videoyu izle';btn.setAttribute('aria-haspopup','dialog');btn.target='_blank';btn.rel='noopener noreferrer';
   info.append(title,desc,btn);article.append(poster,info);if(!article.isConnected)grid.append(article);
  }
 }
 // Retain raw text for public search, but don't create hidden page DOM until needed.
}
function bkAll(){Object.keys(bkPages).forEach(bkMount)}
function bkTarget(){return location.hash.slice(1)||'sayfa-giris'}
function bkLoad(id){
 if(!/^sayfa-[a-z0-9-]+$/.test(id)||!document.getElementById(id))return Promise.resolve();
 if(bkPages[id]||document.getElementById(id)?.querySelector('main'))return Promise.resolve();
 if(!bkRouteRequests.has(id)){
  const p=fetch(new URL('routes-v19/'+id+'.json'+(/--katalog$|^sayfa-katalog$/.test(id)?'?v=20261221e':/category--(?:diger-yem-katki|other-feed-additives)$/.test(id)?'?v=20261221f':/category--(?:ham-maddeler|raw-materials)$/.test(id)?'?v=20261221h':''),bkRoot),{signal:AbortSignal.timeout(15000)}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()}).then(row=>{if(!Array.isArray(row)||row.length<4||row.length>5)throw Error('Invalid page');bkPages[id]=row.slice(0,4);if(row.length===5&&id===bkRawId(document.getElementById(id)?.lang||'tr'))for(const [key,record] of Object.entries(row[4]||{})){if(bkRawProduct(key)&&Array.isArray(record)&&record.length===4&&document.getElementById(key)&&!bkPages[key])bkPages[key]=record;}}).finally(()=>bkRouteRequests.delete(id));
  bkRouteRequests.set(id,p)
 }
 return bkRouteRequests.get(id);
}
async function bkEnsure(id){await bkLoad(id);bkMount(id)}
async function bkEnsureAll(){
 // Parse the previously published public data as JSON; never execute downloaded code.
 bkFullPromise??=fetch(new URL('pages-data.js?v=27',bkRoot),{signal:AbortSignal.timeout(25000)}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.text()}).then(text=>{
  const prefix='const [bkShared,bkPages]=',end=text.indexOf(';\n\nfunction bkMount');
  if(!text.startsWith(prefix)||end<0)throw Error('Invalid catalogue data');
  const [,records]=JSON.parse(text.slice(prefix.length,end));
  Object.assign(bkPages,records);bkAll();
 }).catch(e=>{bkFullPromise=null;throw e});
 await bkFullPromise;
}
function bkLoading(show,hold=false){
 let el=document.getElementById('bk-route-loading');
 if(show&&!el){el=document.createElement('div');el.id='bk-route-loading';el.role='status';el.textContent='Yükleniyor · Loading · جار التحميل';document.body.append(el)}
 if(el){el.hidden=!show;el.classList.toggle('bk-route-progress',hold)}
}
function bkReleaseRoute(){document.querySelectorAll('.bk-route-hold').forEach(n=>n.classList.remove('bk-route-hold'));bkLoading(false)}
let bkNavigation=0,bkLastPage='sayfa-giris',bkBooted=false,bkPendingHash='',bkClickTicket=0;
document.addEventListener('click',e=>{
 const a=e.target.closest?.('a[href^="#sayfa-"]');if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.target==='_blank'||document.body.classList.contains('bk-pick'))return;
 const id=bkCanonicalProduct(a.hash.slice(1)),ticket=++bkClickTicket;
 if(!bkBooted){e.preventDefault();e.stopImmediatePropagation();bkPendingHash='#'+id;bkLoad(id).catch(()=>{});return}
 const node=document.getElementById(id);if(!node)return;
 if(node.querySelector('main')){bkReleaseRoute();return}
 if(bkPages[id]){bkMount(id);bkReleaseRoute();return;}
 e.preventDefault();
 // Keep the current page interactive until the new route is ready.
 bkLoading(true,true);
 bkEnsure(id).then(()=>{if(ticket!==bkClickTicket)return;bkReleaseRoute();if(location.hash!=='#'+id)location.hash=id})
 .catch(()=>{if(ticket===bkClickTicket){bkReleaseRoute();alert('Sayfa yüklenemedi. Lütfen tekrar deneyin. / Page unavailable. Please retry.')}});
},true);
window.addEventListener('hashchange',e=>{
 ++bkClickTicket;
 document.querySelectorAll('.screen .menu details[open]').forEach(d=>{d.open=false});
 const id=bkTarget(),canonical=bkCanonicalProduct(id);if(canonical!==id){e.stopImmediatePropagation();location.replace('#'+canonical);return;}
 const node=document.getElementById(id),ticket=++bkNavigation;
 if(!node||node.querySelector('main')||!id.startsWith('sayfa-')){if(node?.querySelector('main'))bkLastPage=id;bkReleaseRoute();return}
 if(bkPages[id]){bkMount(id);bkLastPage=id;bkReleaseRoute();return}
 e.stopImmediatePropagation();
 const previous=document.getElementById(bkLastPage);if(bkBooted&&previous?.querySelector('main'))previous.classList.add('bk-route-hold');
 bkLoading(true,!!previous?.classList.contains('bk-route-hold'));
 bkEnsure(id).then(()=>{if(ticket===bkNavigation&&bkTarget()===id){bkLastPage=id;bkReleaseRoute();if(bkBooted)window.dispatchEvent(new HashChangeEvent('hashchange'))}}).catch(()=>{if(ticket===bkNavigation){bkReleaseRoute();location.hash=bkLastPage;alert('Sayfa yüklenemedi. Lütfen tekrar deneyin. / Page unavailable. Please retry.')}})
},true);
// Warm only nearby/likely routes. Never fetch the entire catalogue in advance.
let bkIntent;
const bkCanWarm=()=>!navigator.connection?.saveData&&!/^(slow-2g|2g)$/.test(navigator.connection?.effectiveType||'');
document.addEventListener('pointerover',e=>{
 const a=e.target.closest?.('a[href^="#sayfa-"]');if(!a||!bkCanWarm())return;
 clearTimeout(bkIntent);const id=bkCanonicalProduct(a.hash.slice(1));bkIntent=setTimeout(()=>bkLoad(id).catch(()=>{}),55)
},{passive:true});
document.addEventListener('pointerout',()=>clearTimeout(bkIntent),{passive:true});
document.addEventListener('focusin',e=>{const a=e.target.closest?.('a[href^="#sayfa-"]');if(a&&bkCanWarm())bkLoad(bkCanonicalProduct(a.hash.slice(1))).catch(()=>{})});
let warmGeneration=0;
function bkWarmNav(){
 const gen=++warmGeneration;if(!bkCanWarm())return;
 const page=document.getElementById(bkTarget());if(!page)return;
 const links=[...page.querySelectorAll('.menu a[href^="#sayfa-"]')].map(a=>bkCanonicalProduct(a.hash.slice(1))).filter(id=>id!==page.id&&!bkPages[id]&&!document.getElementById(id)?.querySelector('main')&&document.getElementById(id)?.lang===page.lang);
 const candidates=[...new Set(links)].sort((a,b)=>Number(!/urunler$|products$|basinda-biz$|katalog$|iletisim$/.test(a))-Number(!/urunler$|products$|basinda-biz$|katalog$|iletisim$/.test(b))).slice(0,5);
 const idle=f=>window.requestIdleCallback?window.requestIdleCallback(f):setTimeout(f,300);
 const next=()=>{if(gen!==warmGeneration||!candidates.length||document.hidden)return;const id=candidates.shift();bkLoad(id).catch(()=>{}).finally(()=>idle(next))};idle(next);
}
window.addEventListener('hashchange',()=>bkWarmNav());
(async()=>{
 const canonical=bkCanonicalProduct(bkTarget());if(canonical!==bkTarget())location.replace('#'+canonical);
 for(const node of document.querySelectorAll('.screen'))if(node.querySelector('main'))bkRevisePage(node);
 const scripts=[['script-00.js?v=17c'],['script-01.js?v=17b'],['script-02.js?v=17b'],['script-03.js?v=20261221e','birsen-corporate-functionality'],['script-04.js?v=17b','birsen-shared-images'],['script-05.js?v=21','birsen-v4-cloud'],['script-06.js?v=27','birsen-v3-admin'],['motion.js?v=29'],['public-enhance.js?v=31'],['public-site-check.js?v=18p'],['public-analytics.js?v=24']];
 if(bkTarget()!=='sayfa-giris'&&bkTarget()!=='site-yonetim')bkLoading(true);
 try{await bkEnsure(bkTarget());if(bkTarget().startsWith('sayfa-'))await bkEnsure(bkTarget())}catch{location.hash='sayfa-giris'}
 bkLoading(false);bkLastPage=bkTarget().startsWith('sayfa-')?bkTarget():'sayfa-giris';
 const reqs=scripts.map(([src,id])=>new Promise((ok,fail)=>{const s=document.createElement('script');s.async=false;s.src=src;if(id)s.id=id;s.onload=ok;s.onerror=fail;document.head.append(s)}));
 try{await Promise.all(reqs.slice(0,2));bkBooted=true;if(bkPendingHash&&location.hash!==bkPendingHash)location.hash=bkPendingHash;else bkWarmNav();}catch(e){console.warn('Website core initialization incomplete',e)}
 Promise.allSettled(reqs).then(results=>{if(results.some(r=>r.status==='rejected'))console.warn('Some optional website features did not initialize');});
})();
