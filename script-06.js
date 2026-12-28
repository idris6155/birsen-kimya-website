(()=>{
'use strict';
const $=(q,r=document)=>r.querySelector(q), $$=(q,r=document)=>Array.from(r.querySelectorAll(q));
const admin=$('#bk-admin'), view=$('#ad-content'), side=$('#ad-side'), shortcut=$('#bk-admin-open'), storageKey='birsen-website-v4-preview-v1';
const tr=x=>String(x??''), esc=x=>tr(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lnames={tr:'Türkçe',en:'English',ar:'العربية'}, home={tr:'sayfa-giris',en:'sayfa-en--home',ar:'sayfa-ar--home'}, products={tr:'sayfa-urunler',en:'sayfa-en--products',ar:'sayfa-ar--products'};
const categories=[
 {name:'Kanatlı yem katkıları',tr:'sayfa-category--kanatli-yem-katki',en:'sayfa-en--category--poultry-feed-additives',ar:'sayfa-ar--category--poultry-feed-additives',c:'#0e61a4'},
 {name:'Balık yem katkıları',tr:'sayfa-category--balik-yem-katki',en:'sayfa-en--category--fish-feed-additives',ar:'sayfa-ar--category--fish-feed-additives',c:'#119cab'},
 {name:'Büyükbaş ve küçükbaş',tr:'sayfa-category--buyukbas-kucukbas-yem-katki',en:'sayfa-en--category--ruminant-feed-additives',ar:'sayfa-ar--category--ruminant-feed-additives',c:'#37916c'},
 {name:'Sıvı ürünler',tr:'sayfa-category--liquid',en:'sayfa-en--category--liquid',ar:'sayfa-ar--category--liquid',c:'#7d68b6'},
 {name:'Diğer yem katkıları',tr:'sayfa-category--diger-yem-katki',en:'sayfa-en--category--other-feed-additives',ar:'sayfa-ar--category--other-feed-additives',c:'#bd903e'},
 {name:'Hammaddeler',tr:'sayfa-category--ham-maddeler',en:'sayfa-en--category--raw-materials',ar:'sayfa-ar--category--raw-materials',c:'#70879a'}];
const icons={dashboard:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',products:'<path d="m3 7 9-4 9 4v10l-9 4-9-4V7zm0 0 9 4 9-4M12 11v10M8 5l9 4"/>',pages:'<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6M9 16h6"/>',media:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.5"/><path d="m3 17 5-5 4 4 4-6 5 7"/>',book:'<path d="M12 5C8 2 4 3 2 4v16c4-2 7-1 10 1 3-2 6-3 10-1V4c-2-1-6-2-10 1zm0 0v16"/>',inbox:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',history:'<path d="M3 4v6h6M3.5 10a9 9 0 1 1 1.9 8M12 7v5l4 2"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="m10 3-1 3-3 1-3 3 2 2-1 4 4 1 2 4h4l1-3 3-1 3-3-2-2 1-4-4-1-2-4z"/>',external:'<path d="M13 5h6v6m0-6-9 9M10 5H5v14h14v-5"/>',edit:'<path d="m4 16 12-12 4 4L8 20H4v-4zm10-10 4 4"/>',globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 7h14M5 17h14"/>',check:'<path d="m5 12 4 4 10-10"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 15v5h16v-5"/>',back:'<path d="m14 6-6 6 6 6"/>'};
const icon=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${icons[n]||icons.pages}</svg>`;
const fresh=()=>({version:1,edits:{},assets:{},newProducts:[],logs:[]});
let state=fresh(), durable=true;try{const raw=location.protocol==='file:'?localStorage.getItem(storageKey):null;if(raw){const x=JSON.parse(raw);if(x.version===1&&x.edits&&x.assets&&Array.isArray(x.newProducts)&&Array.isArray(x.logs))state=x;}}catch(e){durable=false;}
let tab='dashboard', listLang='tr', listCat='all', search='', pageNo=1, mediaMode='all', selected=null, pendingImage=null, toastTimer=0;
const pageId=id=>document.getElementById(id), basePages=$$('.screen'), originalAssets=typeof corpAssets==='object'?{...corpAssets}:{};
const byLangCategory=(el)=>bkCategoryMap[el.id]??categories.findIndex(c=>[c.tr,c.en,c.ar].some(id=>!!$(`.crumb a[href="#${id}"]`,el)));
function getTitle(el){return $('h1',el)?.textContent.trim()||el.id;}
function getFields(el){const main=$('main',el);if(!main)return [];const product=!!$('.detail',el);let list=product?$$('.detail .copy h3,.detail .copy h4,.detail .copy p',el):$$('main h1,main h2,main h3,main p',el).filter(x=>!x.closest('.corp-form,.corp-book,.corp-note,.form-status,.consent,.bk-catalog-qr,.bk-search-box')&&!x.querySelector('a,button,input,select')&&x.textContent.trim());return list.filter(x=>!x.querySelector('a,button,input,select')&&x.textContent.trim());}
function allRecords(){return $$('.screen').filter(x=>$('.detail',x)).map(el=>({id:el.id,el,lang:el.lang,cat:byLangCategory(el),title:getTitle(el),hidden:bkRetiredProduct(el.id)||!!state.edits[el.id]?.hidden}));}
function corporateRecords(){return $$('.screen').filter(x=>$('.corp-main',x)).map(el=>({id:el.id,el,lang:el.lang,title:getTitle(el)}));}
function toast(text,type='info'){
 const e=U('#editor-notice'),detail=U('#editor-notice-text');
 const meta={success:['✓','İşlem başarılı'],info:['i','Bilgilendirme'],warning:['!','Dikkat'],error:['!','İşlem tamamlanamadı']}[type];
 e.dataset.type=type;U('#editor-notice-icon').textContent=meta[0];U('#editor-notice-title').textContent=meta[1];detail.textContent=String(text);
 clearTimeout(toastTimer);e.hidden=false;e.classList.remove('show');void e.offsetWidth;e.classList.add('show');
 if(type!=='error'&&type!=='warning')toastTimer=setTimeout(dismissNotice,5500);
}
function dismissNotice(){clearTimeout(toastTimer);const e=U('#editor-notice');e.classList.remove('show');e.hidden=true;}
function persist(){if(cloudMode){if(location.hash==='#site-yonetim')undoList=[];dirty=true;saveDraft();cloudStatus();return true;}try{localStorage.setItem(storageKey,JSON.stringify(state));durable=true;}catch(e){durable=false;}cloudStatus();return durable;}
function log(text){state.logs.unshift({text:tr(text).slice(0,250),at:new Date().toISOString()});state.logs=state.logs.slice(0,30);}
function validDataImage(s){return typeof s==='string'&&/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s)&&s.length<2800000;}
function validStaticImage(s){return typeof s==='string'&&/^assets\/published\/[a-f0-9]{64}\.(?:png|jpg|webp)$/.test(s)}
function validImage(s){return validDataImage(s)||validStaticImage(s)}
function validNew(x){return x&&/^bk-[a-z0-9-]{5,70}$/.test(x.key)&&Number.isInteger(x.cat)&&categories[x.cat]&&['tr','en','ar'].every(l=>typeof x.names?.[l]==='string'&&x.names[l].trim()&&x.names[l].length<=200&&typeof x.descs?.[l]==='string'&&x.descs[l].length<=12000);}
function imageUrl(img){if(!img)return '';const c=getComputedStyle(img).content;const match=c?.match(/^url\(["']?(.*?)["']?\)$/);if(match&&match[1].startsWith('data:image/'))return match[1];const key=img.dataset.img;return (key&&typeof restoredPackageImages==='object'&&restoredPackageImages[key])||img.getAttribute('src')||'';}
function productImage(el){const im=$('.pack .frame img',el);return state.edits[el.id]?.image||imageUrl(im);}
function updateImage(img,src){if(!img||!validImage(src))return;img.loading='lazy';img.decoding='async';img.src=src;img.removeAttribute('data-img');img.style.setProperty('content','normal','important');img.style.objectFit='contain';}
function matchingCards(id){return $$('.card').filter(c=>cardIdentifier(c)===id);}
function applyEdit(id){const el=pageId(id), rec=state.edits[id];if(!el||!rec)return;if(!el.querySelector('main')){for(const card of matchingCards(id)){card.classList.toggle('v3-archived',!!rec.hidden);const a=$('h3 a,h2 a',card);if(a&&rec.title)a.textContent=rec.title;const im=$('.pic img',card);if(im&&validImage(rec.image))updateImage(im,rec.image)}return;}const isProduct=!!$('.detail',el);if(isProduct&&typeof rec.title==='string'&&rec.title.trim()){const title=rec.title.trim();const crumb=$('.crumb',el)?.lastChild;if(crumb?.nodeType===3&&crumb.textContent.includes('›'))crumb.replaceWith(crumb.textContent.slice(0,crumb.textContent.lastIndexOf('›')+1)+' '+title);[$('h1',el),$('.pack h2',el),$('.copy h2',el)].forEach(t=>{if(t)t.textContent=title});for(const card of matchingCards(id)){const a=$('h3 a,h2 a',card);if(a)a.textContent=title;const im=$('.pic img',card);if(im)im.alt=title;}const im=$('.pack .frame img',el);if(im)im.alt=title;const offer=$('.offer',el);if(offer?.href?.startsWith('mailto:'))offer.href='mailto:info@birsenkimya.com?subject='+encodeURIComponent(title);}
const fields=getFields(el);for(const [key,val] of Object.entries(rec.fields||{})){const x=fields[Number(key)];if(x&&typeof val==='string'&&val.trim())x.textContent=val;}
if(isProduct){for(const card of matchingCards(id))card.classList.toggle('v3-archived',!!rec.hidden);if(validImage(rec.image)){let im=$('.pack .frame img',el);if(!im&&$('.pack .frame',el)){im=document.createElement('img');$('.pack .frame',el).replaceChildren(im)}updateImage(im,rec.image);for(const card of matchingCards(id)){let img=$('.pic img',card);if(!img){if(!$('.pic',card)){const pic=document.createElement('div'),link=document.createElement('a');pic.className='pic';link.href='#'+id;pic.append(link);card.prepend(pic)}const a=$('.pic a',card);if(a){img=document.createElement('img');a.replaceChildren(img);card.classList.remove('noimg')}}updateImage(img,rec.image);}}}
}
function buildNew(x){if(!validNew(x))return;for(const lang of ['tr','en','ar']){const id=`sayfa-local-${x.key}--${lang}`;if(pageId(id))continue;const category=pageId(categories[x.cat][lang]);const template=basePages.find(p=>p.lang===lang&&$('.detail',p));if(!category||!template)continue;const el=template.cloneNode(true);el.id=id;el.dataset.theme=category.dataset.theme||'bird';el.dataset.v4Scene=category.dataset.v4Scene||'bird';el.querySelectorAll('[id]').forEach(n=>{const old=n.id;n.id=id+'-'+old;el.querySelectorAll('[aria-controls]').forEach(a=>{if(a.getAttribute('aria-controls')===old)a.setAttribute('aria-controls',n.id)})});const h1=document.createElement('h1');h1.textContent=x.names[lang];const main=document.createElement('main');const hero=document.createElement('section');hero.className='hero';hero.append(h1);main.append(hero);const crumb=document.createElement('nav');crumb.className='crumb';const catA=document.createElement('a');catA.href='#'+category.id;catA.textContent=getTitle(category);crumb.append(catA,document.createTextNode(' › '+x.names[lang]));main.append(crumb);const detail=document.createElement('div');detail.className='detail wrap';const pack=document.createElement('section');pack.className='pack';const h2=document.createElement('h2');h2.textContent=x.names[lang];const frame=document.createElement('div');frame.className='frame';if(validImage(x.image)){const img=document.createElement('img');img.alt=x.names[lang];img.src=x.image;frame.append(img)}else{const msg=document.createElement('span');msg.style.color='#6a7d8e';msg.textContent={tr:'Görsel eklenmedi',en:'No image uploaded',ar:'لم تتم إضافة صورة'}[lang];frame.append(msg)}const offer=document.createElement('button');offer.type='button';offer.className='btn offer';offer.setAttribute('aria-haspopup','dialog');offer.setAttribute('aria-controls','bk-quote-dialog');offer.textContent={tr:'Teklif Al',en:'Request a Quote',ar:'طلب عرض سعر'}[lang];pack.append(h2,frame,offer);const copy=document.createElement('section');copy.className='copy';const title=document.createElement('h2');title.textContent=x.names[lang];const h3=document.createElement('h3');h3.textContent={tr:'ÜRÜN AÇIKLAMASI',en:'PRODUCT DESCRIPTION',ar:'وصف المنتج'}[lang];const p=document.createElement('p');p.textContent=x.descs[lang]||'—';copy.append(title,h3,p);detail.append(pack,copy);main.append(detail);$('main',el).replaceWith(main);$$('.langs a',el).forEach((a,i)=>a.href='#sayfa-local-'+x.key+'--'+['tr','en','ar'][i]);document.body.insertBefore(el,pageId(home.tr)||admin);const card=document.createElement('article');card.className='card';card.dataset.theme=el.dataset.theme;const pic=document.createElement('div');pic.className='pic';const pa=document.createElement('a');pa.href='#'+id;if(validImage(x.image)){const im=document.createElement('img');im.alt=x.names[lang];im.src=x.image;im.className='photo';pa.append(im)}else{pa.textContent={tr:'Görsel eklenmedi',en:'No image',ar:'لا توجد صورة'}[lang];pa.style.color='#6a7d8e'}pic.append(pa);const content=document.createElement('div');const ch=document.createElement('h3');const ca=document.createElement('a');ca.href='#'+id;ca.textContent=x.names[lang];ch.append(ca);const btn=document.createElement('a');btn.className='btn';btn.href='#'+id;btn.textContent={tr:'Ürünü İncele',en:'View Product',ar:'عرض المنتج'}[lang];content.append(ch,btn);card.append(pic,content);let g=$('.seo-group:last-of-type .cards',category)||$('.cards',category);if(!g){g=document.createElement('div');g.className='cards';$('main',category).append(g)}g.append(card);}}
function applyAll(){if(state.newProducts.length)bkAll();for(const x of state.newProducts)buildNew(x);for(const k of Object.keys(state.assets)){if(Object.hasOwn(originalAssets,k)&&validImage(state.assets[k]))corpAssets[k]=state.assets[k];}for(const id of Object.keys(state.edits))applyEdit(id);refreshVisibleAssets();}
function refreshVisibleAssets(){const p=document.querySelector('.screen:target')||pageId(home.tr);if(!p)return;for(const im of $$('[data-corp-asset]',p)){const src=state.assets[im.dataset.corpAsset];if(validImage(src))im.src=src;}for(const el of $$('[data-corp-bg]',p)){const src=state.assets[el.dataset.corpBg];if(validImage(src))el.style.backgroundImage=`url("${src}")`;}}
const labels={tr:{find:'Ürün ara',placeholder:'Ürün adı ile ara…',count:'ürün',empty:'Sonuç bulunamadı'},en:{find:'Find a product',placeholder:'Search product names…',count:'products',empty:'No results'},ar:{find:'البحث عن منتج',placeholder:'ابحث باسم المنتج…',count:'منتج',empty:'لا توجد نتائج'}};
function enhancePage(p){if(!p)return;const lg=p.lang||'tr';$$('.langs a',p).forEach((a,i)=>{const l=['tr','en','ar'][i];let s=a.querySelector('.v3-lang-text');if(!s){s=document.createElement('span');s.className='v3-lang-text';a.append(s)}s.textContent=['TR','EN','عربي'][i];if(l==='ar'){s.lang='ar';s.dir='rtl';a.setAttribute('aria-label','العربية');a.lang='ar'}a.setAttribute('aria-current',lg===l?'page':'false');if([products.tr,products.en,products.ar].includes(p.id))a.href='#'+products[l];});if(categories.some(c=>c[lg]===p.id)&&!p.classList.contains('bk-raw-photo-only')&&!$('.v3-filter',p)){const hero=$('main>.hero',p);const box=document.createElement('div');box.className='v3-filter';const label=document.createElement('label');label.textContent=labels[lg].find;const input=document.createElement('input');input.type='search';input.placeholder=labels[lg].placeholder;input.id='find-'+p.id;label.htmlFor=input.id;const output=document.createElement('output');box.append(label,input,output);hero?.after(box);const run=()=>{const q=input.value.trim().toLocaleLowerCase(lg==='tr'?'tr':'en');let n=0;for(const c of $$('.card',p)){const yes=!q||c.textContent.toLocaleLowerCase(lg==='tr'?'tr':'en').includes(q);c.classList.toggle('v3-filter-hide',!yes);if(yes&&!c.classList.contains('v3-archived'))n++}for(const g of $$('.seo-group',p))g.classList.toggle('v3-filter-hide',!$$('.card',g).some(c=>!c.classList.contains('v3-filter-hide')&&!c.classList.contains('v3-archived')));output.textContent=n?`${n} ${labels[lg].count}`:labels[lg].empty;};input.addEventListener('input',run);box._run=run;run();}else $('.v3-filter',p)?._run?.();}
// A route transition is cosmetic only: never hide the initial page, wait for it,
 // or replay when a publication, search, filter or editor refresh arrives.
let bkLastMotionRoute='',bkRouteMotion=null;
const bkRouteMotionPreference=matchMedia('(prefers-reduced-motion: reduce)');
bkRouteMotionPreference.addEventListener?.('change',()=>{if(bkRouteMotionPreference.matches){bkRouteMotion?.cancel();bkRouteMotion=null}});
function animatePage(p){
 $$('.screen.v3-enter').forEach(el=>el.classList.remove('v3-enter'));
 if(!p){bkRouteMotion?.cancel();bkRouteMotion=null;bkLastMotionRoute='';return}
 const target=p.querySelector('main'),id=p.id,actual=location.hash.slice(1)||home.tr;
 if(!target||!id.startsWith('sayfa-')||actual!==id||p.classList.contains('bk-route-hold'))return;
 const previous=bkLastMotionRoute;bkLastMotionRoute=id;
 if(!previous||previous===id)return;
 bkRouteMotion?.cancel();bkRouteMotion=null;
 if(window.bkLanguageScrollActive?.(p))return;
 if(document.body.classList.contains('bk-admin-mode')||document.body.classList.contains('bk-tools')||document.body.classList.contains('bk-pick')||bkRouteMotionPreference.matches||typeof target.animate!=='function')return;
 // Visible content remains present throughout; no fade from zero, filling, or layout animation.
 if(target.contains(document.activeElement)&&document.activeElement?.matches(':focus-visible'))return;
 try{bkRouteMotion=target.animate([{opacity:.96,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:270,easing:'cubic-bezier(.22,.72,.3,1)'})}catch{}
}

const navs=[['dashboard','Genel Bakış','dashboard'],['products','Ürün Yönetimi','products'],['pages','Kurumsal Sayfalar','pages'],['media','Görsel ve Belgeler','media'],['catalog','Katalog Yönetimi','book'],['inbox','Gelen Mesajlar','inbox'],['history','Sürüm Geçmişi','history'],['settings','Ayarlar ve Yedek','settings']];
$('#ad-navs').innerHTML=navs.map(([k,n,i])=>`<button class="ad-nav" data-tab="${k}">${icon(i)}<span>${n}</span></button>`).join('');
function header(title,sub,actions=''){return `<div class="ad-heading"><div><h1>${esc(title)}</h1><p class="ad-muted">${esc(sub)}</p></div><div class="ad-quick">${actions}</div></div>`;}
function kpi(name,num,sub,c,i){return `<article class="ad-kpi" style="--accent:${c}"><div class="ad-kpi-label"><span>${esc(name)}</span><span class="ad-icon">${icon(i)}</span></div><strong data-count="${num}">${num}</strong><small>${esc(sub)}</small></article>`;}
function card(title,body,extra=''){return `<section class="ad-card"><div class="ad-card-head"><h2>${esc(title)}</h2>${extra}</div><div class="ad-card-body">${body}</div></section>`;}
function btn(text,attr='',cls=''){return `<button class="ad-btn ${cls}" ${attr}>${text}</button>`;}
function formatDate(s){try{return new Intl.DateTimeFormat('tr-TR',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}).format(new Date(s))}catch{return ''}}
function overview(){const recs=allRecords(), visible=recs.filter(r=>!r.hidden), by=c=>visible.filter(r=>r.cat===c&&r.lang==='tr').length, langs=['tr','en','ar'].map(l=>visible.filter(r=>r.lang===l).length), sum=langs.reduce((a,b)=>a+b,0), counts=categories.map((_,i)=>by(i)), max=Math.max(1,...counts);let cum=0;const cols=['#1264a3','#14a0aa','#b89d68'];const stops=langs.map((v,i)=>{const a=cum;cum+=sum?v/sum*100:0;return `${cols[i]} ${a}% ${cum}%`}).join(',');const chart=`<div class="ad-chart">${categories.map((c,i)=>`<div class="ad-bar-row"><span title="${esc(c.name)}">${esc(c.name)}</span><div class="ad-track"><div class="ad-bar" style="width:${counts[i]/max*100}%;--c:${c.c}"></div></div><strong>${counts[i]}</strong></div>`).join('')}</div>`;const donut=`<div class="ad-lang-chart"><div class="ad-donut" style="background:conic-gradient(${sum?stops:'#e5ebef 0 100%'})"><div><strong>${sum}</strong><small>Ürün sayfası</small></div></div><div class="ad-legend">${['Türkçe','English','العربية'].map((l,i)=>`<div><i style="background:${cols[i]}"></i><span>${l}</span><b>${langs[i]}</b></div>`).join('')}</div></div>`;const corp=corporateRecords();const logs=state.logs.length?`<div class="ad-loglist">${state.logs.slice(0,5).map(x=>`<div class="ad-logitem"><span class="ad-icon">${icon('clock')}</span><span>${esc(x.text)}</span><time>${esc(formatDate(x.at))}</time></div>`).join('')}</div>`:'<p class="ad-muted">Henüz düzenleme yapılmadı. Yaptığın yerel değişiklikler burada görüntülenir.</p>';const modRows=[['Ürün sayfaları',visible.length,'products'],['Kurumsal sayfalar',corp.length,'pages'],['Kurumsal görsel ve belgeler',Object.keys(originalAssets).filter(k=>!corpPages.includes(k)).length,'media'],['Katalog sayfaları',corpPages.length,'catalog']];view.innerHTML=header('Genel Bakış','Birsen Kimya · Kurumsal site içerik yönetimi',btn('Sayfada düzenle','data-visit="'+lastPage+'"','primary'))+`<div class="ad-kpis">${kpi('Türkçe ürün kaydı',langs[0],'Listede görünen kayıt','#1264a3','products')}${kpi('Ürün kategorisi',categories.length,'Mevcut katalog yapısı','#119cab','pages')}${kpi('Site sayfası',$$('.screen').length,'Üç dilde, yerel içerik','#7c65a8','globe')}${kpi('Katalog sayfası',corpPages.length,'2023 arşiv kataloğu','#bc9148','book')}</div><div class="ad-grid">${card('Kategoriye göre ürünler',chart,'<span class="ad-muted">Türkçe · kayıt sayısı</span>')}${card('Dillere göre ürün sayfaları',donut)}</div><div class="ad-grid">${card('İçerik modülleri',`<div class="ad-table-wrap"><table style="min-width:300px"><thead><tr><th>Modül</th><th>Kayıt</th><th></th></tr></thead><tbody>${modRows.map(([n,v,t])=>`<tr><td>${n}</td><td>${v}</td><td>${btn('Yönet',`data-tab="${t}"`)}</td></tr>`).join('')}</tbody></table></div>`)}${card('Son düzenlemeler',logs)}</div><div class="ad-notice"><strong>Sayfada düzenle</strong> ile siteyi aç. Metne veya görsele tıkla ve taslağa uygula. Bağlantıları takip etmek için Gezin moduna geç.</div>`;animateCounts();}
function animateCounts(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;$$('[data-count]',view).forEach(el=>{const end=Number(el.dataset.count), start=performance.now();function tick(t){if(!el.isConnected)return;const p=Math.min(1,(t-start)/500);el.textContent=Math.round(end*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(tick)}requestAnimationFrame(tick)});}
function filters(isProd){return `<div class="ad-filter"><input class="ad-search" id="ad-search" type="search" placeholder="${isProd?'Ürün adı ile ara…':'Sayfa adı ile ara…'}" value="${esc(search)}"><select id="ad-lang" aria-label="Dil">${Object.entries(lnames).map(([l,n])=>`<option value="${l}" ${l===listLang?'selected':''}>${esc(n)}</option>`).join('')}<option value="all" ${listLang==='all'?'selected':''}>Tüm diller</option></select>${isProd?`<select id="ad-cat" aria-label="Kategori"><option value="all">Tüm kategoriler</option>${categories.map((c,i)=>`<option value="${i}" ${String(i)===listCat?'selected':''}>${esc(c.name)}</option>`).join('')}</select>`:''}</div>`;}
function renderList(isProd){view.innerHTML=header(isProd?'Ürün Yönetimi':'Kurumsal Sayfalar',isProd?'Üç dilde katalog kayıtlarını düzenle ve ön izle.':'Mevcut kurumsal metinleri dil bazında düzenle.',isProd?btn('+ Yeni ürün','data-action="new"','primary'):'')+filters(isProd)+`<section class="ad-card" id="ad-list"></section>`;updateList(isProd);}
function updateList(isProd){const q=search.trim().toLocaleLowerCase('tr'), all=isProd?allRecords():corporateRecords(), filtered=all.filter(r=>(listLang==='all'||r.lang===listLang)&&(!isProd||listCat==='all'||r.cat===Number(listCat))&&(!q||r.title.toLocaleLowerCase('tr').includes(q))).sort((a,b)=>a.title.localeCompare(b.title,'tr'));const size=15, pages=Math.max(1,Math.ceil(filtered.length/size));pageNo=Math.min(pageNo,pages);const list=filtered.slice((pageNo-1)*size,pageNo*size);$('#ad-list').innerHTML=`<div class="ad-card-head"><h2>${filtered.length} kayıt</h2><span class="ad-muted">Sayfa ${pageNo} / ${pages}</span></div><div class="ad-table-wrap"><table><thead><tr><th>${isProd?'Ürün':'Sayfa'}</th><th>Dil</th>${isProd?'<th>Kategori</th>':''}<th>Durum</th><th style="width:140px">İşlem</th></tr></thead><tbody>${list.map(r=>`<tr><td>${esc(r.title)}</td><td>${esc(lnames[r.lang]||r.lang)}</td>${isProd?`<td>${esc(categories[r.cat]?.name||'Diğer')}</td>`:''}<td><span class="ad-pill ${r.hidden||state.edits[r.id]?'local':''}">${r.hidden?'Listeden gizli':state.edits[r.id]?'Yerel düzenleme':'Mevcut'}</span></td><td><div class="ad-quick">${btn('Düzenle',`data-edit="${esc(r.id)}"`)}${btn('Aç',`data-visit="${esc(r.id)}"`)}</div></td></tr>`).join('')||`<tr><td colspan="${isProd?5:4}" class="ad-empty">Kayıt bulunamadı.</td></tr>`}</tbody></table></div><div class="ad-pager">${btn('‹ Önceki',`data-action="prev-list" ${pageNo===1?'disabled':''}`)}<span class="ad-muted">${filtered.length} sonuç</span>${btn('Sonraki ›',`data-action="next-list" ${pageNo===pages?'disabled':''}`)}</div>`;}
function editor(id){selected=id;pendingImage=null;const el=pageId(id);if(!el){render();return;}const isProd=!!$('.detail',el), fields=getFields(el), title=getTitle(el);const rows=fields.map((x,i)=>{const val=x.textContent.trim();const tag=x.tagName;let label=tag==='H1'?'Sayfa başlığı':tag==='H2'?'Bölüm başlığı':tag==='H3'||tag==='H4'?'Alt başlık':'Metin '+(i+1);if(tag==='P'&&x.previousElementSibling?.matches('h3,h4'))label=x.previousElementSibling.textContent.trim();return `<label>${esc(label)}${tag==='P'?`<textarea data-field="${i}" dir="auto" maxlength="12000" rows="${Math.min(7,Math.max(2,Math.ceil(val.length/95)))}">${esc(val)}</textarea>`:`<input data-field="${i}" dir="auto" maxlength="300" value="${esc(val)}">`}</label>`;}).join('');const img=isProd?productImage(el):'';view.innerHTML=header('İçerik Düzenle',`${lnames[el.lang]} · ${title}`,btn('‹ Listeye dön','data-action="back-list"')+btn('Sayfayı aç',`data-visit="${esc(id)}"`))+`<form id="ad-edit-form"><div class="ad-edit-grid">${card(isProd?'Ürün bilgileri':'Sayfa içeriği',`<div class="ad-fields">${isProd?`<label>Ürün adı<input id="ad-title" dir="auto" required maxlength="200" value="${esc(title)}"></label>`:''}${rows||'<p class="ad-muted">Bu sayfanın metni sabit. Görselleri ilgili modülden düzenleyebilirsin.</p>'}</div>`)}<div>${card('Kayıt bilgisi',`<div class="ad-fields"><label>Dil<input value="${esc(lnames[el.lang])}" readonly></label>${isProd?`<label>Kategori<input value="${esc(categories[byLangCategory(el)]?.name||'Diğer')}" readonly></label><label class="ad-check"><input id="ad-hidden" type="checkbox" ${state.edits[id]?.hidden?'checked':''}> Ürün listesinden gizle</label><p class="ad-muted">Gizleme sadece ön izleme listelerini etkiler. Doğrudan sayfa adresi açık kalır.</p>`:''}</div>`)}${isProd?`<div style="height:12px"></div>${card('Ürün görseli',`${img?`<img class="ad-preview-img" id="ad-image-preview" src="${esc(img)}" alt="Ambalaj ön izlemesi">`:'<img class="ad-preview-img" id="ad-image-preview" alt="Görsel yok">'}<label class="ad-upload">Yeni görsel seç<input id="ad-edit-image" type="file" accept="image/png,image/jpeg,image/webp"></label><p class="ad-muted">PNG, JPEG veya WebP. En fazla 3 MB. Orijinal görsel oranı korunur.</p>`)}`:''}</div></div><div class="ad-form-actions">${btn('Vazgeç','type="button" data-action="back-list"')}<button class="ad-btn primary" type="submit">Değişiklikleri kaydet</button></div></form><p class="ad-notice">Metin değişiklikleri yalnızca seçili dildeki sayfaya uygulanır. Mevcut teknik iddiaları ve sertifika bilgilerini yayımlamadan önce doğrula.</p>`;}
function newForm(){selected='new';pendingImage=null;view.innerHTML=header('Yeni Ürün Ekle','Yeni bir ürünü üç dilde yerel kataloğa ekle.',btn('‹ Listeye dön','data-action="back-list"'))+`<form id="ad-new-form">${card('Ürün bilgileri',`<div class="ad-fields"><label>Kategori<select id="ad-new-cat">${categories.map((c,i)=>`<option value="${i}">${esc(c.name)}</option>`).join('')}</select></label>${['tr','en','ar'].map(l=>`<div class="ad-lang-edit"><h3>${lnames[l]}</h3><label>Ürün adı<input name="name-${l}" required maxlength="200" dir="auto"></label><label>Ürün açıklaması<textarea name="desc-${l}" rows="3" maxlength="12000" dir="auto" required></textarea></label></div>`).join('')}<label>Ürün görseli (isteğe bağlı)<input id="ad-edit-image" type="file" accept="image/png,image/jpeg,image/webp"><img id="ad-image-preview" class="ad-preview-img" alt="Ön izleme" hidden></label></div>`)}<div class="ad-form-actions">${btn('Vazgeç','type="button" data-action="back-list"')}<button class="ad-btn primary" type="submit">Yerel kataloğa ekle</button></div></form><p class="ad-notice">Yeni kayıtlar üç dilde ayrı ürün sayfası olarak oluşturulur. Canlı siteye gönderilmez.</p>`;}
const assetNames={'policy-security':'Bilgi güvenliği','policy-work':'İş sağlığı ve güvenliği','policy-quality':'Kalite politikası','cert-gmp':'GMP+ belgesi','cert-9001':'ISO 9001:2015','cert-22000':'ISO 22000:2018','cert-45001':'ISO 45001:2018','cert-birtox':'BIRTOX belgesi','cert-birmix':'BİRMİX belgesi','press-factory':'Tesis tanıtımı','press-interview':'VIV 2023 röportaj','press-group':'Grup tanıtımı','press-expo':'Fuar görseli','phone':'İletişim görseli','contact-team':'İletişim ekibi'};
 // Only optional, individually selectable editorial gallery cards can be hidden.
 const galleryKeyValid=k=>typeof k==='string'&&/^all:gallery\.[a-z0-9-]{1,80}$/.test(k);
 const gallerySelect='.bk-fair-archive.fa-editorial .fa-grid > a.fa-photo';
 function galleryKey(card){
  try{const u=new URL(card.getAttribute('href'),document.baseURI),base=new URL(document.baseURI);if(u.origin!==base.origin)return '';
   const m=u.pathname.match(/\/assets\/fair-archive\/([a-z0-9-]{1,80})\.webp$/);return m?'all:gallery.'+m[1]:'';}catch{return ''}
 }
 function galleryEntries(){
  const p=pageId('sayfa-basinda-biz');if(!p)return [];
  const found=new Map();
  for(const card of $$(gallerySelect,p)){const key=galleryKey(card);if(!key||found.has(key))continue;
   found.set(key,{key,src:card.getAttribute('href'),title:card.querySelector('span')?.textContent.trim()||card.querySelector('img')?.alt||key.split('.').pop()});
  }
  return [...found.values()];
 }
 function applyGalleryVisibility(page){
  if(!page||page.dataset.corpPage!=='press')return;
  for(const card of $$(gallerySelect,page)){
   const key=galleryKey(card);if(!key)continue;
   const hidden=state.visual?.[key]?.hidden===true,wasHidden=card.classList.contains('bk-gallery-hidden');
   card.classList.toggle('bk-gallery-hidden',hidden);
   if(hidden)card.setAttribute('hidden','');else if(wasHidden)card.removeAttribute('hidden');
  }
 }
 const galleryStyle=document.createElement('style');
 galleryStyle.textContent='html body .screen[data-corp-page="press"] .bk-fair-archive.fa-editorial .fa-grid>a.fa-photo.bk-gallery-hidden{display:none!important}';
 document.head.append(galleryStyle);
 window.BK_GALLERY_VISIBILITY=applyGalleryVisibility;
 function galleryMedia(){
  const rows=galleryEntries(),visible=rows.filter(r=>!state.visual?.[r.key]?.hidden).length;
  if(!rows.length)return card('Etkinlik fotoğrafları','<p class="ad-muted">Güncel etkinlik arşivi yüklenmedi; bu durumda kaldırma kapalı.</p>');
  return card('Etkinlik fotoğrafları · Alt galeri','<p class="ad-muted">Tek bir fotoğrafı üç dilde yayından kaldırabilir veya geri gösterebilirsin. Film şeridi, videolar ve orijinal dosyalar korunur. İşlem ancak taslağı yayınladığında ziyaretçilere yansır.</p><p class="ad-muted">'+visible+' / '+rows.length+' fotoğraf görünür</p><div class="ad-media-grid">'+rows.map(r=>{
   const hidden=state.visual?.[r.key]?.hidden===true;
   return `<article><img src="${esc(r.src)}" loading="lazy" alt="${esc(r.title)}"><h3>${esc(r.title)}</h3><span class="ad-pill ${hidden?'local':''}">${hidden?'Yayından kaldırılacak / gizli':'Görünür'}</span><div class="ad-quick">${btn(hidden?'Geri göster':'Yayından kaldır','type="button" data-gallery-key="'+esc(r.key)+'" '+(!hidden&&visible<=1?'disabled':''),hidden?'':'danger')}</div></article>`;
  }).join('')+'</div>');
 }
 function toggleGalleryPhoto(k){
  if(cloudMode&&(!cloudAuthorized||cloudBusy))return;
  const rows=galleryEntries(),r=rows.find(x=>x.key===k);
  if(!galleryKeyValid(k)||!r)return;
  const hidden=state.visual?.[k]?.hidden===true;
  if(!hidden&&rows.filter(x=>!state.visual?.[x.key]?.hidden).length<=1){toast('Son fotoğrafı kaldırmak için galeri düzeni ayrı değerlendirilmelidir.','warning');return;}
  if(!confirm((hidden?'Bu fotoğraf üç dilde yeniden gösterilsin mi?':'Bu fotoğraf alt galeriden üç dilde kaldırılsın mı? Orijinal dosya, üst şerit ve videolar korunur.')+'\n'+r.title+'\nDeğişiklik yayınlanana kadar taslaktır.'))return;
  state.visual??={};if(hidden)delete state.visual[k];else state.visual[k]={hidden:true};
  for(const page of $$('.screen[data-corp-page="press"]'))applyGalleryVisibility(page);
  log((hidden?'Etkinlik fotoğrafı geri gösterildi: ':'Etkinlik fotoğrafı kaldırıldı: ')+r.title);const ok=persist();render();toast(ok?'Taslak hazır; canlıya almak için Yayınla.':'Depolama alanı dolu; JSON yedeği al.',ok?'success':'warning');
 }
 const mediaUploads=new Map();
 function restoreSharedAsset(k){
  if(cloudMode&&(!cloudAuthorized||cloudBusy)||!Object.hasOwn(originalAssets,k)||!Object.hasOwn(state.assets,k))return;
  if(!confirm('Yeni yüklenen görsel kaldırılsın ve orijinal görsel geri getirilsin mi?\n'+(assetNames[k]||k)+'\nYayınla düğmesine kadar değişiklik taslaktır.'))return;
  mediaUploads.delete(k);delete state.assets[k];corpAssets[k]=originalAssets[k];
  for(const im of $$('[data-corp-asset]'))if(im.dataset.corpAsset===k)im.src=originalAssets[k];
  for(const el of $$('[data-corp-bg]'))if(el.dataset.corpBg===k)el.style.backgroundImage='url("'+originalAssets[k]+'")';
  log('Görsel orijinale döndürüldü: '+(assetNames[k]||k));const ok=persist();render();toast(ok?'Orijinal taslağa geri getirildi. Yayınlamak için Yayınla.':'Depolama alanı dolu; JSON yedeği al.',ok?'success':'warning');
 }
function media(catalog=false){const keys=catalog?Array.from(corpPages):Object.keys(originalAssets).filter(k=>!corpPages.includes(k));view.innerHTML=header(catalog?'Katalog Yönetimi':'Görsel ve Belgeler',catalog?'20 sayfalık arşiv kataloğu · PDF yerine sayfa görselleriyle ön izleme.':'Orijinal görselleri yeni dosyalarla değiştir. Ortak görseller üç dilde güncellenir.',catalog?btn('Kataloğu aç','data-visit="sayfa-katalog"','primary'):'')+`<div class="ad-notice" style="margin:0 0 12px">${catalog?'Bu sürümde katalog okuyucusunun mevcut sayfaları değiştirilebilir. Yeni PDF’yi otomatik sayfalara dönüştürme, sunucuya bağlandığımızda eklenecek.':'Sertifikaların orijinallerini, geçerlilik tarihlerini ve yasal bilgileri kontrol et. Görselin içeriği otomatik değiştirilmez.'} Dosya sınırı: 3 MB.</div><div class="ad-media-grid">${keys.map((k,i)=>`<article><img src="${esc(corpAssets[k])}" loading="lazy" alt="${esc(catalog?'Sayfa '+(i+1):assetNames[k]||k)}"><h3>${esc(catalog?'Sayfa '+(i+1):assetNames[k]||k.replace(/[-_]/g,' '))}</h3><label class="ad-upload">${state.assets[k]?'Yerel görsel · değiştir':'Görseli değiştir'}<input type="file" accept="image/png,image/jpeg,image/webp" data-asset="${esc(k)}"></label>${state.assets[k]?btn('Orijinale döndür','type="button" data-restore-asset="'+esc(k)+'"'):''}</article>`).join('')}</div>`+(catalog?'':galleryMedia());}
function settings(){view.innerHTML=header('Ayarlar ve Yedek','Yerel ön izleme verilerini yönet.')+`<div class="ad-grid">${card('Yedek ve aktarım',`<p class="ad-muted">Ürün düzenlemelerini, eklenen kayıtları ve değiştirilen görselleri JSON olarak dışa aktar. Aynı sürümde yeniden içe aktarabilirsin.</p><div class="ad-quick" style="margin-top:12px">${btn('JSON yedeği indir','data-action="export"','primary')+btn('Cihazdaki kurtarma taslakları','data-action="drafts"')}</div><label class="ad-upload">JSON yedeğini geri yükle<input id="ad-import" type="file" accept="application/json,.json"></label>`)}${card('Bağlantı durumu',`<div class="ad-fields"><label>Kaynak kodu<input value="V4 · GitHub kaynak deposu" readonly></label><label>Veritabanı<input value="Supabase · siteye özel yayın veritabanı" readonly></label><label>Kimlik doğrulama<input value="HTTPS ortamında yetkili Supabase girişi" readonly></label><label>Form iletimi<input value="Supabase · Form kayıtları ve Gelen Mesajlar" readonly></label></div>`)}${card('Ön izlemeyi sıfırla',`<p class="ad-muted">Sadece açık düzenleme taslağı temizlenir; diğer kurtarma taslakları ve yayındaki içerik değişmez.</p><div class="ad-quick" style="margin-top:12px">${btn('Yerel değişiklikleri sıfırla','data-action="reset"','danger')}</div>`)}</div><p class="ad-notice">Güncel sertifikalar, gerçek sayfa adresleri ve form altyapısı yayından önce doğrulanmalıdır.</p>`;}
async function inbox(offset=0){
 view.innerHTML=header('Gelen Mesajlar','İletişim, kariyer ve e-bülten talepleri');
 const box=document.createElement('section');view.append(box);box.textContent='Yükleniyor…';
 try{
 const rows=await BK_CLOUD.inbox(offset);box.textContent=rows.length?'':'Kayıt yok.';
 for(const row of rows){
 const item=document.createElement('details'),title=document.createElement('summary'),body=document.createElement('p');
 item.style='background:white;padding:16px;margin-bottom:10px;overflow-wrap:anywhere;cursor:pointer';
 title.textContent=({newsletter:'Bülten',career:'Kariyer',contact:'İletişim'})[row.kind]+' · '+row.email+' · '+new Date(row.created_at).toLocaleString('tr-TR');
 body.style.whiteSpace='pre-wrap';body.textContent=Object.entries(row.fields).map(([k,v])=>({first:'Ad',last:'Soyad',name:'Ad soyad',phone:'Telefon',subject:'Konu',message:'Mesaj',lang:'Dil',address:'Adres',position:'Pozisyon',consent:'Onay'})[k]+' — '+v).join('\n');
 item.append(title,body);box.append(item)}
 for(const step of [-50,50])if(step<0?offset:rows.length===50){const b=document.createElement('button');b.textContent=step<0?'Önceki':'Sonraki';b.onclick=()=>inbox(offset+step);box.append(b)}
 }catch{box.textContent='Mesajlar alınamadı. Oturumunuzu kontrol edin.'}
}
async function versionHistory(offset=0){
 view.innerHTML=header('Sürüm Geçmişi','Önceki yayınlanan içerikleri geri yükleyebilirsin. Her geri yükleme yeni bir sürüm olarak kaydedilir.');
 const panel=document.createElement('section');panel.className='ad-card';view.append(panel);panel.textContent='Yükleniyor…';
 try{
  const rows=await BK_CLOUD.versions(offset);
  panel.textContent='';
  const note=document.createElement('p');note.className='ad-muted';note.textContent='Yayındaki sürüm: '+cloudRevision;panel.append(note);
  if(!rows.some(r=>r.revision<cloudRevision)&&offset===0){const empty=document.createElement('p');empty.textContent='Henüz daha eski bir yayın yok. Sonraki yayınlarından itibaren burada görünecek.';panel.append(empty);}
  for(const row of rows){
   const line=document.createElement('div');line.style='display:flex;gap:12px;justify-content:space-between;align-items:center;padding:14px 0;border-bottom:1px solid #e0e8f1;flex-wrap:wrap';
   const title=document.createElement('span');title.textContent='Sürüm '+row.revision+' · '+new Date(row.archived_at).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul'});
   const button=document.createElement('button');button.className='ad-btn';button.textContent=row.revision===cloudRevision?'Yayında':'Geri yükle';button.disabled=row.revision>=cloudRevision;
   button.onclick=async()=>{
    if(cloudBusy||!cloudAuthorized||!confirm('Sürüm '+row.revision+' yeniden yayınlansın mı? Mevcut yayın arşivde kalacak.'+(dirty?' Kaydedilmemiş taslak değişikliklerin kaybolacak.':'')))return;
    cloudBusy=true;panel.inert=true;
    try{if(dirty&&!confirm('Yayınlanmamış taslak silinsin ve eski sürüm yüklensin mi?'))return;await BK_CLOUD.syncStatic(cloudRevision,true);const restored=await BK_CLOUD.restoreVersion(row.revision,cloudRevision);cloudRevision=Number(restored.revision);await clearDraft();await loadPublication();await finishStaticPublication();try{sessionStorage.setItem('bk-draft-skip-recovery','1')}catch{}location.reload()}
    catch(e){toast(e.message||'Geri yükleme yapılamadı.','error')}finally{panel.inert=false;cloudBusy=false;syncBar()}
   };
   line.append(title,button);panel.append(line);
  }
  for(const [enabled,delta,label] of [[offset>0,-50,'Önceki'],[rows.length===50,50,'Sonraki']])if(enabled){const b=document.createElement('button');b.className='ad-btn';b.textContent=label;b.onclick=()=>versionHistory(offset+delta);panel.append(b)}
 }catch(e){panel.textContent='Sürüm geçmişi alınamadı. '+(e.message||'Oturumunu kontrol et.')}
}
function render(){if(cloudMode&&!cloudAuthorized){cloudGate();return;}selected=null;pendingImage=null;$$('.ad-nav',admin).forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));if(tab==='dashboard')overview();else if(tab==='products')renderList(true);else if(tab==='pages')renderList(false);else if(tab==='media')media();else if(tab==='catalog')media(true);else if(tab==='inbox')inbox();else if(tab==='history')versionHistory();else settings();cloudActions();window.scrollTo(0,0);}
function openTab(t){if(cloudMode&&!cloudAuthorized)return;if(!navs.some(n=>n[0]===t))return;tab=t;search='';pageNo=1;listLang='tr';listCat='all';side.classList.remove('open');render();}
function showRoute(){const adminMode=location.hash==='#site-yonetim';document.body.classList.toggle('bk-admin-mode',adminMode);if(adminMode){animatePage(null);document.documentElement.dir='ltr';document.documentElement.lang='tr';document.title='Site Yönetimi | Birsen Kimya';render();}else{const p=document.querySelector('.screen:target')||pageId(home.tr);if(p){if(cloudReady)applyAll();document.documentElement.dir=p.lang==='ar'?'rtl':'ltr';document.documentElement.lang=p.lang;document.title=typeof bkPublicPageTitle==='function'?bkPublicPageTitle(p):getTitle(p)+' | Birsen Kimya';enhancePage(p);refreshVisibleAssets();window.bkLanguageScrollRestore?.(p);animatePage(p);}}syncBar(true);if(!adminMode)window.bkPrioritizeImages?.();}
const IMAGE_UPLOAD_LIMIT=3*1024*1024, IMAGE_TARGET_BYTES=320*1024;
function readImage(file){
 return new Promise((resolve,reject)=>{
  if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)){reject(new Error('PNG, JPEG veya WebP biçiminde bir görsel seç.'));return}
  if(file.size>IMAGE_UPLOAD_LIMIT){reject(new Error('Görsel 3 MB sınırını aşıyor.'));return}
  const fr=new FileReader();
  fr.onerror=()=>reject(new Error('Dosya okunamadı.'));
  fr.onload=()=>{
   const raw=fr.result,img=new Image();
   img.onerror=()=>reject(new Error('Görsel açılamadı.'));
   img.onload=()=>{
    try{
     if(file.size<=IMAGE_TARGET_BYTES&&validDataImage(raw)){resolve(raw);return}
     const width=img.naturalWidth,height=img.naturalHeight;
     if(!width||!height||width*height>50000000)throw Error('Görselin piksel sayısı tarayıcı için çok büyük. Daha küçük dosya seç.');
     const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
     const ctx=canvas.getContext('2d');if(!ctx)throw Error('Görsel optimize edilemedi.');
     ctx.drawImage(img,0,0,width,height);
     const target=Math.ceil(IMAGE_TARGET_BYTES/3)*4+24;
     let best=validDataImage(raw)?raw:null;
     for(const q of [.94,.90,.86,.82,.78,.74]){
      const optimized=canvas.toDataURL('image/webp',q);
      if(!optimized.startsWith('data:image/webp;')||!validDataImage(optimized))continue;
      if(!best||optimized.length<best.length)best=optimized;
      if(best.length<=target)break;
     }
     // Keep full pixel dimensions, even when the target size cannot be reached.
     if(!best)throw Error('Görsel çözünürlüğü korunarak yayın sınırına indirilemedi. Daha iyi sıkıştırılmış bir dosya seç.');
     resolve(best);
    }catch(err){reject(err)}
   };
   img.src=raw;
  };
  fr.readAsDataURL(file);
 });
}
shortcut.addEventListener('click',()=>location.hash='site-yonetim');$('#ad-mobile-menu').addEventListener('click',()=>side.classList.toggle('open'));
admin.addEventListener('click',async e=>{if(cloudMode&&!cloudAuthorized)return;const b=e.target.closest('button');if(!b)return;if(b.dataset.galleryKey){toggleGalleryPhoto(b.dataset.galleryKey);return;}if(b.dataset.restoreAsset){restoreSharedAsset(b.dataset.restoreAsset);return;}if(b.dataset.tab){openTab(b.dataset.tab);return;}if(b.dataset.visit){picking=true;location.hash=b.dataset.visit;return;}if(b.dataset.edit){editor(b.dataset.edit);window.scrollTo(0,0);return;}const a=b.dataset.action;if(a==='new'){newForm();window.scrollTo(0,0)}else if(a==='back-list'){render()}else if(a==='prev-list'){pageNo--;updateList(tab==='products')}else if(a==='next-list'){pageNo++;updateList(tab==='products')}else if(a==='drafts'){downloadDeviceDrafts()}else if(a==='export'){const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Birsen_Kimya_V4_Taslak_Yedek.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),500);toast('Yedek dosyası hazırlandı.');}else if(a==='reset'){if(cloudMode&&cloudBusy)return;if(!confirm('Bu cihazın açık düzenleme taslağı sıfırlansın mı? Yayındaki içerik ve diğer taslaklar etkilenmez.'))return;if(cloudMode){await clearDraft();dirty=false;try{sessionStorage.setItem('bk-draft-skip-recovery','1')}catch{}}else try{localStorage.removeItem(storageKey)}catch{}location.reload();}});
admin.addEventListener('input',e=>{if(e.target.id==='ad-search'){search=e.target.value;pageNo=1;updateList(tab==='products')}});
admin.addEventListener('change',async e=>{const t=e.target;if(t.id==='ad-lang'||t.id==='ad-cat'){if(t.id==='ad-lang')listLang=t.value;else listCat=t.value;pageNo=1;updateList(tab==='products');return;}if(t.id==='ad-edit-image'){const activeSelected=selected;try{const data=await readImage(t.files[0]);if(activeSelected!==selected||!t.isConnected)return;pendingImage=data;const im=$('#ad-image-preview');if(im){im.src=pendingImage;im.hidden=false;}toast('Görsel hazır. Kaydettiğinde uygulanacak.');}catch(err){toast(err.message,'error');t.value='';}return;}if(t.dataset.asset){const k=t.dataset.asset,file=t.files[0];if(!Object.hasOwn(originalAssets,k)||!file)return;const token={};mediaUploads.set(k,token);const current=()=>mediaUploads.get(k)===token&&t.isConnected&&t.files[0]===file&&!cloudBusy&&(!cloudMode||cloudAuthorized);try{const data=await readImage(file);if(!current())return;state.assets[k]=data;corpAssets[k]=data;log('Görsel değiştirildi: '+(assetNames[k]||k));const ok=persist();render();toast(ok?'Görsel taslağa kaydedildi. Yayınlamak için Yayınla.':'Bellek dolu; oturumda uygulandı. JSON yedeğini indir.');}catch(err){if(current()){toast(err.message,'error');t.value='';}}finally{if(mediaUploads.get(k)===token)mediaUploads.delete(k);}return;}if(t.id==='ad-import'){try{const file=t.files[0];if(!file||file.size>12*1024*1024)throw Error('Yedek çok büyük veya geçersiz.');let obj=JSON.parse(await file.text());if(Array.isArray(obj)){if(obj.length!==1)throw Error('Kurtarma dosyasında birden fazla taslak var. İçinden geri yüklemek istediğin content kaydını ayrı JSON olarak kaydet.');obj=obj[0]?.content}if(obj?.version!==1||!obj.edits||!obj.assets||!Array.isArray(obj.newProducts)||obj.newProducts.length>400||!obj.newProducts.every(validNew))throw Error('Geçerli bir site yedeği değil.');const next=cleanCloud(obj);next.logs=(Array.isArray(obj.logs)?obj.logs:[]).filter(x=>x&&typeof x.text==='string'&&typeof x.at==='string').slice(0,30).map(x=>({text:x.text.slice(0,250),at:x.at.slice(0,40)}));if(!confirm('Mevcut yerel değişiklikler bu yedekle değiştirilsin mi?'))return;const old=state;state=next;log('JSON yedeği içe aktarıldı');if(persist()){await draftQueue;location.reload()}else{state=old;throw Error('Tarayıcı depolama alanı yeterli değil. Yedek yüklenmedi.');}}catch(err){toast(err.message||'Yedek okunamadı.','error');}finally{t.value='';}}});
admin.addEventListener('submit',e=>{if(cloudMode&&!cloudAuthorized)return;if(e.target.id==='ad-edit-form'){e.preventDefault();const el=pageId(selected), old=state.edits[selected]||{}, fields=getFields(el), next={...old,fields:{...old.fields}};for(const inp of $$('[data-field]',e.target)){const i=Number(inp.dataset.field), val=inp.value.trim();if(!val&&fields[i]?.textContent.trim()){toast('Bu metin boş bırakılamaz. Değişiklikler henüz kaydedilmedi.','warning');return;}if(val!==fields[i]?.textContent.trim())next.fields[i]=val;}const title=$('#ad-title');if(title)next.title=title.value.trim();if($('#ad-hidden'))next.hidden=$('#ad-hidden').checked;if(pendingImage)next.image=pendingImage;state.edits[selected]=next;applyEdit(selected);log('Düzenlendi: '+getTitle(el)+' · '+el.lang.toUpperCase());const ok=persist();render();toast(ok?'Taslak kaydedildi. Yayınlamak için Yayınla butonunu kullan.':'Bellek dolu; oturumda uygulandı. JSON yedeğini indir.');}else if(e.target.id==='ad-new-form'){e.preventDefault();const fd=new FormData(e.target), key='bk-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7), x={key,cat:Number($('#ad-new-cat').value),names:{},descs:{},image:pendingImage};for(const l of ['tr','en','ar']){x.names[l]=tr(fd.get('name-'+l)).trim();x.descs[l]=tr(fd.get('desc-'+l)).trim();}if(!validNew(x)){toast('Üç dilde geçerli ürün adı ve açıklaması gir.');return;}state.newProducts.push(x);buildNew(x);log('Yeni ürün eklendi: '+x.names.tr);const ok=persist();render();toast(ok?'Yeni ürün üç dilde taslağa eklendi.':'Oturumda eklendi. JSON yedeğini indir.');}});
/* V4 publication integration inside the existing editor's closure. */
const cloudMode=location.protocol==='https:'||location.protocol==='http:';
let cloudReady=false, cloudAuthorized=false, cloudRevision=0, cloudBusy=false, dirty=false, staticRevision=-1, staticPending=false, adminLoadError='';
// Each editor's unpublished work is backed up locally, not exposed to visitors.
let draftQueue=Promise.resolve(),draftDB=null,draftUser=null;
let draftTab;try{draftTab=sessionStorage.getItem('bk-site-draft-tab')||crypto.randomUUID();sessionStorage.setItem('bk-site-draft-tab',draftTab)}catch{draftTab=Date.now()+'-'+Math.random()}
const draftKey=()=>{draftUser=BK_CLOUD.userId()||draftUser;return draftUser?'bk-site-draft-v1:'+draftUser+':'+draftTab:null};
function openDraftDB(){if(!draftDB)draftDB=new Promise((resolve,reject)=>{const r=indexedDB.open('bk-site-drafts',1);r.onupgradeneeded=()=>r.result.createObjectStore('drafts');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Taslak veritabanı kullanılamıyor.'))});return draftDB}
async function draftIO(mode,key,value){const db=await openDraftDB();return new Promise((resolve,reject)=>{const tx=db.transaction('drafts',mode==='get'?'readonly':'readwrite'),store=tx.objectStore('drafts'),r=mode==='get'?store.get(key):mode==='put'?store.put(value,key):store.delete(key);tx.oncomplete=()=>resolve(r.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})}
function saveDraft(){const k=draftKey();if(!k)return;const record={revision:cloudRevision,at:Date.now(),content:cleanCloud(state)};let local=false;try{localStorage.setItem(k,JSON.stringify(record));local=true}catch{}draftQueue=draftQueue.catch(()=>{}).then(()=>draftIO('put',k,record)).catch(()=>{if(!local){inform('Taslak cihazda saklanamadı. Yayınlamadan önce JSON yedeği indir.','warning')}});}
async function clearDraft(){const k=draftKey();if(!k)return;try{localStorage.removeItem(k)}catch{}await draftQueue.catch(()=>{});try{await draftIO('delete',k)}catch{}}
function comparable(x){return Array.isArray(x)?'['+x.map(comparable).join(',')+']':x&&typeof x==='object'?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+comparable(x[k])).join(',')+'}':JSON.stringify(x)}
function rotateDraftKey(){try{draftTab=crypto.randomUUID()}catch{draftTab=Date.now()+'-'+Math.random()}try{sessionStorage.setItem('bk-site-draft-tab',draftTab)}catch{}}
async function archiveDraft(){if(dirty){saveDraft();await draftQueue;}rotateDraftKey();try{sessionStorage.setItem('bk-draft-skip-recovery','1')}catch{}}
async function getDeviceDrafts(){
 const own=draftKey();if(!own)return [];const prefix='bk-site-draft-v1:'+draftUser;const records=new Map();
 const add=(k,v)=>{if((k===prefix||k.startsWith(prefix+':'))&&v?.content&&Number.isInteger(v.revision)&&(!records.has(k)||v.at>records.get(k).at))records.set(k,{...v,key:k})};
 try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k===prefix||k?.startsWith(prefix+':'))try{add(k,JSON.parse(localStorage.getItem(k)))}catch{}}}catch{}
 try{const db=await openDraftDB();await new Promise((ok,fail)=>{const tx=db.transaction('drafts','readonly'),r=tx.objectStore('drafts').openCursor();r.onsuccess=()=>{const c=r.result;if(c){add(String(c.key),c.value);c.continue()}};tx.oncomplete=ok;tx.onerror=()=>fail(tx.error)})}catch{}
 return Array.from(records.values()).sort((a,b)=>b.at-a.at)
}
function downloadDeviceDrafts(){getDeviceDrafts().then(rows=>{if(!rows.length){toast('Bu cihazda kayıtlı taslak yok.');return}const blob=new Blob([JSON.stringify(rows.map(({revision,at,content})=>({revision,at,content})),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Birsen_Kimya_Kurtarma_Taslaklari.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast(rows.length+' kurtarma taslağı indirildi.')})}
async function recoverDraft(){
 const k=draftKey();if(!k)return;const rows=await getDeviceDrafts(),current=comparable(cleanCloud(state)),own=rows.find(x=>x.key===k);let skip=false;try{skip=sessionStorage.getItem('bk-draft-skip-recovery')==='1';sessionStorage.removeItem('bk-draft-skip-recovery')}catch{}if(skip)return;const saved=own||rows.find(x=>x.revision===cloudRevision&&comparable(cleanCloud(x.content))!==current);
 if(!saved){if(rows.some(x=>comparable(cleanCloud(x.content))!==current))inform('Cihazda eski kurtarma taslakları var. Ayarlar ve Yedek bölümünden indirebilirsin.');return}const next=cleanCloud(saved.content);if(comparable(next)===current){if(own)await clearDraft();return}
 if(saved.revision!==cloudRevision){
  if(own)rotateDraftKey();
  inform('Eski taslak kurtarma yedeğinde korundu. Düzenleme ekranı güncel yayın sürümünden açıldı.');return;
 }
 state=next;dirty=true;saveDraft();applyAll();cloudStatus();
 inform('Önceki yayınlanmamış taslak geri yüklendi.')
}

function cleanCloud(raw,allowStatic=true){const acceptImage=allowStatic?validImage:validDataImage;const next=fresh();if(!raw||raw.version!==1||!Array.isArray(raw.newProducts)||!raw.edits||!raw.assets)return next;next.slogan=Number.isInteger(raw.slogan)&&slogans[raw.slogan]?raw.slogan:0;next.visual=cleanVisual(raw.visual,allowStatic);const seen=new Set();for(const x of raw.newProducts){if(validNew(x)&&!seen.has(x.key)&&next.newProducts.length<400){seen.add(x.key);next.newProducts.push({key:x.key,cat:x.cat,names:Object.fromEntries(['tr','en','ar'].map(l=>[l,x.names[l]])),descs:Object.fromEntries(['tr','en','ar'].map(l=>[l,x.descs[l]])),image:acceptImage(x.image)?x.image:null})}}const ids=new Set([...basePages.map(p=>p.id),...next.newProducts.flatMap(x=>['tr','en','ar'].map(l=>`sayfa-local-${x.key}--${l}`))]);for(const [id,e] of Object.entries(raw.edits)){if(!ids.has(id)||!e||typeof e!=='object')continue;const f={};for(const [i,v] of Object.entries(e.fields||{}))if(/^\d{1,4}$/.test(i)&&typeof v==='string'&&v.length<=12000&&v.trim())f[i]=v;next.edits[id]={fields:f,hidden:!!e.hidden,image:acceptImage(e.image)?e.image:null};if(typeof e.title==='string')next.edits[id].title=e.title.slice(0,200)}for(const [k,v] of Object.entries(raw.assets))if(Object.hasOwn(originalAssets,k)&&acceptImage(v))next.assets[k]=v;return next;}
function cloudStatus(){const n=$('#ad-store-status');if(!n)return;n.textContent=cloudMode?(cloudReady?(cloudAuthorized?(dirty?'Yayınlanmamış taslak':staticPending?'GitHub aktarımı bekliyor · Sürüm '+cloudRevision:'Statik yayın · Sürüm '+cloudRevision):'Statik yayın'):'Bağlantı bekleniyor'):(durable?'Yerel ön izleme':'Oturum belleği');}
function cloudGate(){admin.classList.add('v4-cloud-off');view.innerHTML=`<section class="v4-auth"><div class="ad-brand" style="color:#103564;background:transparent;padding:0"><div class="ad-logo">B</div><div><strong>BİRSEN KİMYA</strong><small>Yetkili içerik yönetimi</small></div></div><h1 style="margin:22px 0 6px;font-size:24px">Site yönetimine giriş</h1><p>Yalnızca yetkilendirilmiş şirket hesabıyla giriş yapabilirsin. Değişiklikler onaylanarak yayınlanır.</p><form id="v4-login"><label>Kurumsal e-posta<input type="email" name="email" autocomplete="username" required></label><label>Parola<input type="password" name="password" autocomplete="current-password" required></label><button type="submit" class="ad-btn primary" ${cloudReady?'':'disabled'}>Giriş yap</button><p style="margin:12px 0"><a href="sifre-yenile.html" style="color:#164a85;font-weight:600">Şifremi unuttum</a></p><output role="status">${esc(adminLoadError||(cloudReady?'':'Veritabanı bağlantısı kurulamadı. Sayfayı yenile.'))}</output></form></section>`;cloudStatus();}
function cloudActions(){if(!cloudMode||!cloudAuthorized)return;admin.classList.remove('v4-cloud-off');if(view.querySelector('.v4-cloud-actions'))return;const n=document.createElement('div');n.className='v4-cloud-actions';n.innerHTML=`<button class="ad-btn primary" data-cloud="publish">${dirty?'Taslağı yayınla':staticPending?'Yayını tamamla':'Yayınla'}</button><button class="ad-btn" data-cloud="reload">Yayındaki sürümü yükle</button><button class="ad-btn" data-cloud="test">Yayın bağlantısını test et</button><button class="ad-btn" data-cloud="logout">Çıkış yap</button><span class="ad-muted">${dirty?'Taslak bu cihazda saklanır; ziyaretçilere görünmesi için yayınla.':'Yayınlanan içerik tüm ziyaretçilere görünür.'}</span>`;view.prepend(n);cloudStatus();}
async function loadPublication(initial=false){const early=await bkInitialPublication;if(early?.row)staticRevision=Number(early.row.revision);if(initial&&early?.error)throw early.error;const row=initial?early.row:await BK_CLOUD.read();cloudRevision=Number(row.revision);state=cleanCloud(!initial&&early?.row&&Number(early.row.revision)===cloudRevision?early.row.content:row.content,true);staticPending=!initial&&cloudRevision>staticRevision;if(state.newProducts.length)await bkEnsureAll();cloudReady=true;dirty=false;applyAll();cloudStatus();}
async function finishStaticPublication(){staticPending=true;cloudStatus();try{
 let live=await bkReadStaticPublication(true).catch(()=>null);
 if(Number(live?.revision)!==cloudRevision){await BK_CLOUD.syncStatic(cloudRevision);inform('GitHub aktarımı tamamlandı. Canlı dağıtım doğrulanıyor…');for(let i=0;i<18;i++){await new Promise(r=>setTimeout(r,4000));live=await bkReadStaticPublication(true).catch(()=>null);if(Number(live?.revision)===cloudRevision)break}}
 if(Number(live?.revision)!==cloudRevision)throw Error('Dağıtım devam ediyor. Yayını tamamla ile yeniden kontrol et.');
 const finalized=await BK_CLOUD.syncStatic(cloudRevision,false,true);state=cleanCloud(finalized.content,true);staticRevision=cloudRevision;staticPending=false;applyAll();paint(activePage());cloudStatus();return true
 }catch(e){throw Error('İçerik kaydedildi ancak yayın doğrulaması bekliyor. '+e.message)}}
// Decode only changed images in the initial viewport before revealing the published page.
async function bkDecodeFirstPublishedImages(){
 const p=activePage();if(!p||location.hash==='#site-yonetim')return;
 const jobs=[],seen=new Set(),height=innerHeight||800;
 const add=src=>{if(!validImage(src)||seen.has(src))return;seen.add(src);const im=new Image();im.src=src;jobs.push(im.decode?im.decode().catch(()=>{}):Promise.resolve())};
 for(const el of p.querySelectorAll('img,[style*="data:image/"],[style*="assets/published/"]')){
  const rect=el.getBoundingClientRect();if(!rect.width||!rect.height||rect.top>height+120||rect.bottom<0)continue;
  if(el.matches('img'))add(el.getAttribute('src'));
  const bg=el.style.backgroundImage.match(/^url\(["']?([^"']+)["']?\)$/);if(bg)add(bg[1]);
 }
 if(jobs.length)await Promise.race([Promise.allSettled(jobs),new Promise(r=>setTimeout(r,1200))]);
}
async function cloudInit(){
 if(!cloudMode){try{await bkEnsureAll();applyAll();persist();showRoute()}finally{window.bkFinishPublication?.()}return}
 state=fresh();shortcut.hidden=true;shortcut.style.display='none';showRoute();
 try{
  await loadPublication(true);
  cloudAuthorized=await BK_CLOUD.restore();
  if(cloudAuthorized){await loadPublication();await bkEnsureAll();await recoverDraft();applyAll()}
 }catch(e){cloudAuthorized=false;adminLoadError='Güncel site verisi alınamadı. Sayfayı yenileyerek tekrar dene: '+e.message;console.warn('Website publication unavailable:',e.message)}
 finally{
  if(cloudAuthorized&&location.hash==='#site-yonetim')location.hash=lastPage;
  // Publication is applied and visible images are prioritized in showRoute.
  // Ordinary visitors need not wait for an extra off-DOM image decode before seeing it.
  try{showRoute();if(cloudAuthorized)await bkDecodeFirstPublishedImages()}finally{window.bkFinishPublication?.()}
 }
}
admin.addEventListener('submit',async e=>{if(e.target.id!=='v4-login')return;e.preventDefault();e.stopImmediatePropagation();if(!cloudReady||cloudBusy)return;cloudBusy=true;const fd=new FormData(e.target),out=e.target.querySelector('output'),button=e.target.querySelector('button');button.disabled=true;out.textContent='Giriş kontrol ediliyor…';try{await BK_CLOUD.login(String(fd.get('email')).trim().toLowerCase(),String(fd.get('password')));await loadPublication();await bkEnsureAll();applyAll();adminLoadError='';cloudAuthorized=true;await recoverDraft();admin.classList.remove('v4-cloud-off');e.target.reset();render();cloudStatus();location.hash=lastPage}catch(err){out.textContent=/invalid login credentials/i.test(err.message)?'E-posta veya şifre hatalı. Şifreni unuttuysan yenileme bağlantısını kullan.':err.message;button.disabled=false}finally{cloudBusy=false}},true);
admin.addEventListener('click',async e=>{const b=e.target.closest('[data-cloud]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();await cloudAction(b)},true);
async function cloudAction(b){if(cloudBusy||!cloudAuthorized)return;cloudBusy=true;b.disabled=true;syncBar();admin.inert=true;try{if(b.dataset.cloud==='logout'){if(dirty&&!confirm('Yayınlanmamış taslak bu cihazda kalacak. Çıkış yapılsın mı?'))return;await draftQueue;await BK_CLOUD.logout();location.reload()}else if(b.dataset.cloud==='reload'){if(!dirty||confirm('Taslak kurtarma yedeğinde saklanıp güncel yayın açılsın mı?')){await archiveDraft();location.reload()}}else if(b.dataset.cloud==='test'){await BK_CLOUD.syncStatic(cloudRevision,true);inform('GitHub yayın bağlantısı ve yazma yetkisi doğrulandı. İçerik değişmedi.','success')}else if(b.dataset.cloud==='publish'){if(dirty){if(!await confirmPublication())return;await BK_CLOUD.syncStatic(cloudRevision,true);const payload=cleanCloud(state);delete payload.logs;const row=await BK_CLOUD.publish(payload,cloudRevision);cloudRevision=Number(row.revision);state=cleanCloud(row.content);dirty=false;await clearDraft();undoList=[];applyAll();paint(activePage());renderMotto(activePage());}else if(!staticPending)return;await finishStaticPublication();if(location.hash==='#site-yonetim')render();inform('Canlı yayın doğrulandı · Sürüm '+cloudRevision+' · Eski yedekler temizlendi.','success')}}catch(err){inform(err.message||'İşlem tamamlanamadı.','error')}finally{cloudBusy=false;admin.inert=false;b.disabled=false;syncBar()}}

// Page editor. Only plain values cross the publication boundary.
const visualUI=document.createElement('div');
visualUI.dir='ltr';
document.body.append(visualUI);
const ui=visualUI.attachShadow({mode:'open'});
ui.innerHTML=`<style>
:host{all:initial;direction:ltr;font:14px/1.45 system-ui,sans-serif;color:#123354}
*{box-sizing:border-box} [hidden]{display:none!important}
nav,dialog{box-shadow:0 8px 36px #051d3940;border:1px solid #ffffff38;border-radius:16px}
nav{position:fixed;z-index:2147483600;bottom:max(14px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:5px;padding:7px;background:#102f52;color:white;max-width:96vw;width:max-content;flex-wrap:wrap;justify-content:center}
button,select,input,textarea{font:inherit;color:inherit;border-radius:9px;padding:10px;border:1px solid #c7d5e2;background:white}
button{font-weight:600;cursor:pointer;white-space:nowrap}nav button,nav select{background:#244768;color:white;border:none}
nav span{padding:0 8px;font-size:12px}button:hover{filter:brightness(.93)}button:disabled{opacity:.55;cursor:default}
button.on{background:#e6f4ff;color:#103564}button.go{background:#f4d28c;color:#172f49}button.save{background:#104c86;color:white}
dialog.languages{width:min(1080px,96vw);margin:auto}
.lang-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.lang-grid label{min-width:0;color:#123461}.lang-grid textarea{line-height:1.5;min-height:84px}
@media(max-width:720px){.lang-grid{grid-template-columns:1fr;gap:0}.lang-grid label{margin:4px 0}.lang-grid textarea{min-height:52px}}
dialog{color:inherit;width:min(410px,94vw);max-height:85dvh;padding:20px;border:0;margin:auto 3vw auto auto}
dialog::backdrop{background:#102f5214}h2{font-size:19px;margin:0}p{color:#516b81;margin:6px 0 14px}
label{display:block;font-size:13px;font-weight:600;margin:10px 0}.pair{display:grid;grid-template-columns:1fr 1fr;gap:10px}.hint{font-size:12px;color:#657b90}label>*{display:block;margin-top:5px;width:100%;font-weight:400;font-size:16px}
textarea{resize:vertical}img{width:100%;height:155px;object-fit:contain;background:#f3f6fa;border-radius:10px}
footer{display:flex;justify-content:end;gap:8px;margin-top:16px}output{display:block;color:#ab3422}nav select{max-width:170px}#language{max-width:74px}label select{max-width:none}
@media(max-width:690px){nav{font-size:12px;padding:5px;gap:4px}nav button,nav select{padding:9px 7px}nav select{max-width:120px}dialog{margin:auto auto 8px}nav span{max-width:90vw}}
#editor-notice{position:fixed;z-index:2147483610;top:max(24px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:min(480px,calc(100vw - 32px));background:#fff;color:#153b61;border:1px solid #d7e4ef;border-radius:18px;box-shadow:0 14px 45px #102f5230;overflow:hidden;padding:16px;display:grid;grid-template-columns:42px minmax(0,1fr) auto;gap:12px;align-items:center;border-top:4px solid #174d81;text-align:left}
#editor-notice.show{animation:bkNoticeIn .24s ease-out both}
#editor-notice-icon,.publish-mark{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:#eaf2f9;color:#174d81;font-size:23px;font-weight:750;line-height:1}
#editor-notice[data-type="success"] #editor-notice-icon{background:#e5f5ec;color:#237549}
#editor-notice[data-type="error"] #editor-notice-icon{background:#fce7e7;color:#ac2c32}
#editor-notice[data-type="warning"] #editor-notice-icon{background:#fcf1db;color:#946016}
#editor-notice-title{font-size:14px;font-weight:750;line-height:1.35;display:block;margin-bottom:3px}
#editor-notice-text{font-size:13px;line-height:1.5;color:#44617b;display:block;overflow-wrap:anywhere}
#editor-notice-close{padding:8px 12px;color:#174d81;border:1px solid #d7e4ef;font-size:12px;border-radius:9px;background:#f6f9fc}
@keyframes bkNoticeIn{from{opacity:0;transform:translate(-50%,-10px)}to{opacity:1;transform:translate(-50%,0)}}
#publish-confirm{width:min(440px,calc(100vw - 32px));margin:auto;padding:26px;border:1px solid #dbe5ed;border-radius:22px;background:#fff;color:#153b61;box-shadow:0 22px 75px #091e4860;text-align:left}
#publish-confirm::backdrop{background:#0e294c66;backdrop-filter:blur(3px)}
#publish-confirm[open]{animation:bkConfirmIn .2s ease-out both}
#publish-confirm .publish-mark{width:52px;height:52px;font-size:26px;margin-bottom:17px}
#publish-confirm h2{font-size:22px;line-height:1.3;margin:0 0 8px}
#publish-confirm p{margin:0;color:#48637d;font-size:14px;line-height:1.6}
#publish-confirm footer{margin-top:23px;display:grid;grid-template-columns:1fr 1fr;gap:10px}
#publish-confirm button{padding:12px 16px;border-radius:11px;font-size:14px}
#publish-confirm button[value="cancel"]{background:#f3f7fb;border-color:#dce6ef}
#publish-confirm button[value="publish"]{background:#174d81;border-color:#174d81;color:white}
#publish-confirm button:focus-visible,#editor-notice-close:focus-visible{outline:2px solid #2672aa;outline-offset:3px}
@keyframes bkConfirmIn{from{opacity:0;transform:translateY(9px) scale(.98)}to{opacity:1;transform:none}}
@media(max-width:480px){#editor-notice{padding:12px;gap:9px;grid-template-columns:36px minmax(0,1fr) auto;top:max(12px,env(safe-area-inset-top))}#editor-notice-icon{width:36px;height:36px;font-size:20px}#editor-notice-close{padding:8px}#publish-confirm{padding:21px}}
@media(prefers-reduced-motion:reduce){#editor-notice.show,#publish-confirm[open]{animation:none}}
</style>
<nav hidden><button id="edit" title="Metne, butona veya görsele tıklayarak düzenle">Düzenle</button><button id="mode" title="Bağlantıları ve site işlevlerini normal kullan">Gezin</button><select id="language" aria-label="Site dili"><option value="tr">TR</option><option value="en">EN</option><option value="ar" lang="ar" dir="rtl" aria-label="العربية">عربي</option></select><select id="pages" aria-label="Sayfaya git"></select><button id="undo">Geri al</button><button id="panel">Panel</button><button class="go" data-cloud="publish" id="publish">Yayınla</button><span role="status"></span></nav>
<dialog><form><h2></h2><p></p><div></div><output role="alert"></output><footer><button type="button" id="cancel">Vazgeç</button><button class="save" type="submit">Taslağa uygula</button></footer></form></dialog>
<section id="editor-notice" hidden><span id="editor-notice-icon" aria-hidden="true"></span><div role="status" aria-live="polite" aria-atomic="true"><strong id="editor-notice-title"></strong><span id="editor-notice-text"></span></div><button type="button" id="editor-notice-close" aria-label="Bildirimi kapat">Tamam</button></section>
<dialog id="publish-confirm" aria-labelledby="publish-confirm-title" aria-describedby="publish-confirm-copy"><form method="dialog"><span class="publish-mark" aria-hidden="true">↑</span><h2 id="publish-confirm-title">Değişiklikler yayınlansın mı?</h2><p id="publish-confirm-copy">Taslağındaki onaylanan değişiklikler herkese açık sitede yayınlanacak.</p><footer><button value="cancel" autofocus>Vazgeç</button><button value="publish">Yayınla</button></footer></form></dialog>`;
const U=q=>ui.querySelector(q),bar=U('nav'),box=U('dialog'),area=U('dialog div');
U('#editor-notice-close').onclick=dismissNotice;
function confirmPublication(){
 const dialog=U('#publish-confirm');
 dismissNotice();
 // Reset returnValue so Escape and Cancel never re-use a previous approval.
 dialog.returnValue='cancel';
 return new Promise((resolve,reject)=>{
  const closed=()=>resolve(dialog.returnValue==='publish');
  dialog.addEventListener('close',closed,{once:true});
  try{dialog.showModal()}catch(err){dialog.removeEventListener('close',closed);reject(err)}
 });
}
const focusStyle=document.createElement('style');
focusStyle.textContent='.bk-pick [data-bk-hover],.bk-pick [data-bk-selected]{outline:2px solid #009cce!important;outline-offset:3px!important;cursor:pointer!important}.bk-pick .screen .book-page{pointer-events:auto!important}body.bk-tools{padding-bottom:115px!important}';
document.head.append(focusStyle);
let picking=true,hovered,undoList=[],lastPage=home.tr;
function safeLink(v){
 if(typeof v!=='string'||v.length>1500||/[\s\\\u0000-\u001f]/.test(v))return false;
 if(/^#sayfa-[\w-]+$/.test(v))return true;
 if(/^tel:\+?[0-9()-]+$|^mailto:[^?@]+@[^?@]+(\?.*)?$/i.test(v))return !/%0[ad]/i.test(v);
 try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password}catch{return false}
}
function visualKeyValid(k){
 return typeof k==='string'&&k.length<=300&&(/^(sayfa-[\w-]+|tr|en|ar|all):(main|head|top|news|footer)x?(?:\.\d+)*$/.test(k)||/^sayfa-[\w-]+:card\.sayfa-[\w-]+(?:\.\d+)*$/.test(k)||/^(?:tr|en|ar|all):mega\.(?:poultry|fish|ruminant|liquid|raw|other)\.(?:photo|title|link|all|sub\.\d+(?:\.photo)?)$/.test(k));
}
// Retire only the two known old liquid-card overrides; the new default supplies the new card. Leave the category hero and all other
// published content unchanged. This works for static and editor state without changing a remote
// publication revision or discarding future custom images on either key.
const bkJourneyLiquidCardLegacy={
 'all:mega.liquid.photo':'assets/published/04b8e39a10f16eef08447d8cc3c89fac1e6f8c19c4ad3ef1fc1a66617b4a360e.webp',
 'sayfa-urunler:main.2.0.3.0.0':'assets/published/5a80082ca2bc1a86fc2b2427b1ee763de1b43a47c323030e8287323d41a8739c.webp'
};
function bkJourneyVisualImage(key,image,allowStatic){
 return allowStatic&&Object.hasOwn(bkJourneyLiquidCardLegacy,key)&&image===bkJourneyLiquidCardLegacy[key]?null:image;
}
function cleanVisual(raw,allowStatic=false){const acceptImage=allowStatic?validImage:validDataImage;
 const out={};
 for(const [k,v] of Object.entries(raw||{})){
  if(galleryKeyValid(k)){if(v?.hidden===true)out[k]={hidden:true};continue;}
  if(!visualKeyValid(k)||!v||typeof v!=='object')continue;
  const x={};
  if(typeof v.text==='string'&&v.text.trim()&&v.text.length<=12000)x.text=v.text;
  const parts={};let length=0;
  for(const [i,t] of Object.entries(v.parts||{}))if(/^\d{1,3}$/.test(i)&&typeof t==='string'&&t.trim()&&t.length<=12000&&length+t.length<=12000){parts[i]=t;length+=t.length}
  if(Object.keys(parts).length)x.parts=parts;
  if(safeLink(v.href))x.href=v.href;
  const image=bkJourneyVisualImage(k,v.image,allowStatic);if(acceptImage(image))x.image=image;
  if(typeof v.alt==='string'&&v.alt.length<=1000)x.alt=v.alt;
  if(typeof v.placeholder==='string'&&v.placeholder.length<=500)x.placeholder=v.placeholder;
  if(typeof v.label==='string'&&v.label.trim()&&v.label.length<=200)x.label=v.label;
  if(/^#[0-9a-f]{6}$/i.test(v.color))x.color=v.color;
  if(/^#[0-9a-f]{6}$/i.test(v.background))x.background=v.background;
  if(Number.isInteger(v.size)&&v.size>=10&&v.size<=100)x.size=v.size;
  if(['400','500','600','700','800'].includes(v.weight))x.weight=v.weight;
  if(['start','center','end'].includes(v.align))x.align=v.align;
  if(['contain','cover','scale-down'].includes(v.fit))x.fit=v.fit;
  if(Object.keys(x).length)out[k]=x;
 }
 return out;
}
function pathKids(el,legacy=false){return Array.from(el.children).filter(n=>!n.matches(legacy?'.v3-filter,.pic':'.v3-filter'))}
function pathFrom(el,root,legacy=false){
 const path=[];
 while(el!==root){const parent=el.parentElement;if(!parent)return null;const i=pathKids(parent,legacy).indexOf(el);if(i<0)return null;path.unshift(i);el=parent}
 return path;
}
function cardIdentifier(card){
 const a=$('.pic a[href^="#sayfa-"],h3 a[href^="#sayfa-"],h2 a[href^="#sayfa-"]',card)||$('a[href^="#sayfa-"]',card);
 const h=a?.getAttribute('href')||'';return /^#sayfa-[\w-]+$/.test(h)?h.slice(1):'';
}
function rootInfo(el,page){
 const sticky=el.closest('.bk-sticky-header');if(sticky&&sticky.parentElement===page){const root=el.closest('.head,.top');if(root&&root.parentElement===sticky)return {root,name:root.matches('.head')?'head':'top'}}
 let root=el;
 while(root?.parentElement&&root.parentElement!==page)root=root.parentElement;
 if(!root||root.parentElement!==page)return null;
 const name=root.matches('main')?'main':root.matches('.top')?'top':root.matches('.head')?'head':root.matches('.news')?'news':root.matches('footer')?'footer':'';
 return name?{root,name}:null;
}
function keyFor(el){
 const page=el?.closest?.('.screen');if(!page||el===page)return '';
 const semantic=el.dataset.bkEditKey;if(semantic&&visualKeyValid(semantic))return semantic;
 const r=rootInfo(el,page);if(!r)return '';
 const legacyPath=pathFrom(el,r.root,true);
 const scope=r.name==='main'?page.id:page.lang;
 const legacy=legacyPath?scope+':'+[r.name,...legacyPath].join('.'):'';
 if(legacy&&Object.hasOwn(state.visual||{},legacy))return legacy;
 const card=el.closest('.card'),id=card&&cardIdentifier(card);
 if(id){const path=pathFrom(el,card);if(path)return page.id+':'+['card',id,...path].join('.')}
 if(el.matches('img')&&el.closest('.brand')){const path=pathFrom(el,r.root);return path?'all:'+['headx',...path].join('.'):''}
 if(legacy)return legacy;
 const path=pathFrom(el,r.root);return path?scope+':'+[r.name+'x',...path].join('.'):'';
}
function resolveKey(page,key){
 if(!page||!visualKeyValid(key))return;
 const [scope,path]=key.split(':');
 if(scope!==page.id&&scope!==page.lang&&scope!=='all')return;
 if(path.startsWith('mega.'))return page.querySelector('[data-bk-edit-key="'+key+'"]');
 let [root,...indices]=path.split('.'),el,legacy=true;
 if(root==='card'){
  if(scope!==page.id)return;
  const id=indices.shift();el=$$('.card',page).find(c=>cardIdentifier(c)===id);legacy=false;
 }else{
  if(root.endsWith('x')){root=root.slice(0,-1);legacy=false}
  if(!['head','top','main','news','footer'].includes(root))return;
  el=$(':scope > '+(['head','top','news'].includes(root)?'.':'')+root,page);if(!el&&['head','top'].includes(root))el=$(':scope > .bk-sticky-header > .'+root,page);
 }
 for(const i of indices){if(!el)return;el=pathKids(el,legacy)[Number(i)]}
 return el;
}
function textNodes(el){return Array.from(el.childNodes).filter(n=>n.nodeType===3)}
function partsFor(el){return textNodes(el).map((node,i)=>({node,i,value:node.data.trim()})).filter(s=>s.value)}
function partValue(node,value){
 const original=node.data,lead=original.match(/^\s*/)[0],trail=original.trim()?original.match(/\s*$/)[0]:'';
 node.data=lead+value+trail;
}
function isControl(el){return el.matches('input[placeholder],textarea[placeholder],input[type="submit"],input[type="button"]')}
function hasPhotoBackground(el){return el.matches('div,section,article,figure,aside')&&/url\(/i.test(getComputedStyle(el).backgroundImage||'')}
function isPhoto(el){return el.matches('img,.pic,.frame,.corp-category,.cat,.corp-home-hero,.hero,.brand,[data-corp-bg]')||hasPhotoBackground(el)}
function put(el,v){
 if(!el||!v)return;
 if(v.text&&el.childElementCount===0)el.textContent=v.text;
 if(v.parts){const nodes=textNodes(el);for(const [i,t] of Object.entries(v.parts))if(nodes[Number(i)])partValue(nodes[Number(i)],t)}
 if(v.href&&el.matches('a')&&safeLink(v.href))el.setAttribute('href',v.href);
 if(typeof v.placeholder==='string'&&el.matches('input,textarea'))el.setAttribute('placeholder',v.placeholder);
 if(v.label&&el.matches('input[type="submit"],input[type="button"]'))el.setAttribute('value',v.label);
 if(v.color)el.style.setProperty('color',v.color,'important');
 if(v.background)el.style.setProperty('background-color',v.background,'important');
 if(v.size)el.style.setProperty('font-size',v.size+'px','important');
 if(v.weight)el.style.setProperty('font-weight',v.weight,'important');
 if(v.align)el.style.setProperty('text-align',v.align,'important');
 if(validImage(v.image)){
  if(el.matches('img')){const previousFit=el.style.objectFit;el.removeAttribute('data-shared-src');updateImage(el,v.image);if(el.closest('.bk-mega-right,.bk-photo-card')){if(previousFit)el.style.objectFit=previousFit;else el.style.removeProperty('object-fit')}}
  else if(el.matches('[data-corp-bg]'))el.style.setProperty('background-image','url("'+v.image+'")','important');
  else if(el.matches('.corp-home-hero')){const bg=$('[data-corp-bg]',el);if(bg)bg.style.backgroundImage='url("'+v.image+'")'}
  else if(el.matches('.hero,.corp-category,.cat')){const url='url("'+v.image+'")';el.style.setProperty('--v4-photo',url,'important');if(el.matches('.hero')){el.style.setProperty('--bk-category-photo',url,'important');el.style.setProperty('background-image',url,'important')}}else if(el.matches('.pic,.frame,.brand')){el.style.setProperty('background-image','url("'+v.image+'")','important');el.style.setProperty('background-size','contain','important');el.style.setProperty('background-position','center','important');el.style.setProperty('background-repeat','no-repeat','important')}else if(hasPhotoBackground(el)){el.style.setProperty('background-image','url("'+v.image+'")','important')}
 }
 if(typeof v.alt==='string'&&el.matches('img'))el.setAttribute('alt',v.alt);
 if(v.fit&&el.matches('img'))el.style.setProperty('object-fit',v.fit,'important');
}
function snapshotNode(n){
 const attrs=Array.from(n.attributes,a=>[a.name,a.value]),children=Array.from(n.childNodes),texts=children.filter(c=>c.nodeType===3).map(c=>[c,c.data]);
 return ()=>{for(const a of Array.from(n.attributes))n.removeAttribute(a.name);for(const [k,v] of attrs)n.setAttribute(k,v);n.replaceChildren(...children);for(const [c,t] of texts)c.data=t};
}
function paint(page){
 if(!page)return;
 for(const [k,v] of Object.entries(state.visual||{}))put(resolveKey(page,k),v);
 applyGalleryVisibility(page);
 $('.v3-filter',page)?._run?.();
}
document.addEventListener('bk:menu-rendered',e=>{const page=e.detail?.page;if(page&&cloudReady)paint(page)});
function clearHover(){hovered?.removeAttribute('data-bk-hover');hovered=null}
function editing(){return (!cloudMode||cloudAuthorized)&&location.hash!=='#site-yonetim'&&!cloudBusy}
function syncBar(route=false){if(!cloudMode||cloudAuthorized)bkAll();
 const page=activePage(),visible=(!cloudMode||cloudAuthorized)&&location.hash!=='#site-yonetim';
 if(route){clearHover();box.close();paint(page);renderMotto(page);if(visible)lastPage=page.id}
 bar.hidden=!visible;
 document.body.classList.toggle('bk-tools',visible);
 document.body.classList.toggle('bk-pick',visible&&picking);
 if(!visible)return;
 const menu=U('#pages');U('#language').value=page.lang;
 if(route||!menu.options.length){
  menu.replaceChildren(new Option('Sayfaya git · '+page.lang.toUpperCase(),''));
  for(const p of $$('.screen').filter(x=>x.lang===page.lang).sort((a,b)=>getTitle(a).localeCompare(getTitle(b),page.lang)))menu.add(new Option(getTitle(p),p.id));
 }
 U('#edit').classList.toggle('on',picking);
 U('#edit').setAttribute('aria-pressed',String(picking));
 U('#mode').classList.toggle('on',!picking);
 U('#mode').setAttribute('aria-pressed',String(!picking));
 U('#undo').disabled=!undoList.length||cloudBusy;
 U('#publish').hidden=!cloudMode;U('#publish').disabled=(!dirty&&!staticPending)||cloudBusy;U('#publish').textContent=staticPending&&!dirty?'Yayını tamamla':'Yayınla';
 U('nav span').textContent=cloudBusy?'İşlem devam ediyor…':dirty?'Yayınlanmamış taslak':staticPending?'GitHub aktarımı bekliyor':picking?'Yayın sürümü '+cloudRevision+' · Düzenlemek için tıkla · Alt+tık: gezin':'Yayın sürümü '+cloudRevision+' · Ön izleme';
}
function inform(msg,type='info'){syncBar();toast(msg,type)}
U('#pages').onchange=e=>{if(e.target.value)location.hash=e.target.value;e.target.selectedIndex=0};
U('#language').onchange=e=>{const l=e.target.value,p=activePage(),i=['tr','en','ar'].indexOf(l);const hash=$$('.langs a',p)[i]?.getAttribute('href');location.hash=hash?.startsWith('#sayfa-')&&pageId(hash.slice(1))?hash:home[l]};
U('#panel').onclick=()=>location.hash='site-yonetim';
U('#edit').onclick=U('#mode').onclick=e=>{picking=e.target.id==='edit';clearHover();dismissNotice();syncBar()};
U('#cancel').onclick=()=>box.close();
U('#publish').onclick=()=>{if(editing()&&(dirty||staticPending))cloudAction(U('#publish'))};
U('#undo').onclick=()=>{if(!editing())return;const undo=undoList.pop();if(undo){const wasDirty=undo();persist();dirty=wasDirty;if(!dirty)clearDraft();else saveDraft();cloudStatus();paint(activePage());inform('Son değişiklik geri alındı')}};
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
function pick(t){
 if(!t?.closest)return null;
 const page=t.closest('.screen');
 if(!page||t.closest('.mob,.book-controls,.v3-filter,.form-status,.notice,.bk-catalog-qr,.bk-search-box,.bk-auto,.bk-pause,video,.bk-foot-arrow,.bk-mega-row > button'))return null;
 const disclosure=t.closest('.bk-disclosure-button');if(disclosure&&(!partsFor(disclosure).length||disclosure.closest('[data-bk-menu-host]')?.dataset.bkOpen!=='1'))return null;
 if(t.closest('svg')){t=t.closest('a,button');if(!t)return null}
 if(t.matches('input,textarea,select'))return isControl(t)&&keyFor(t)?t:null;
 const frame=t.closest('.pic,.frame');if(frame){const image=$('img',frame)||frame;return keyFor(image)?image:null}
 if(t.matches('img')&&keyFor(t))return t;
 const cat=t.closest('.cat');if(cat&&t.closest('.cat>a:first-child')){const image=$('img',cat);return keyFor(image||cat)?image||cat:null}
 const hero=t.closest('.corp-home-hero');
 for(let n=t;n&&n!==page;n=n.parentElement){
  if(n.matches('[data-corp-bg]')&&keyFor(n))return n;
  if(n.matches('h1,h2,h3,h4,h5,h6,p,li,span,strong,small,b,em,a,button,summary,td,th,label,address,div,nav,dt,dd,figcaption,blockquote,legend')&&partsFor(n).length&&keyFor(n))return n;
  if(n.matches('.bk-slide')){const bg=$('[data-corp-bg]',n);return bg&&keyFor(bg)?bg:null}
  if(n.matches('.bk-category')){const img=$('img[data-corp-asset]',n);return img&&keyFor(img)?img:null}
  if(hasPhotoBackground(n)&&keyFor(n)&&!n.matches('.corp-home-hero,.corp-category,.cat,.hero'))return n;
  if(n.matches('.corp-category,.cat,.hero')){if(n.matches('.corp-home-hero')){const bg=$('.bk-slide:not([hidden]) [data-corp-bg]',n)||$('[data-corp-bg]',n)||n;return keyFor(bg)?bg:null}return keyFor(n)?n:null}
  if(n.matches('a,button')&&keyFor(n)){const children=$('span,strong,small,b,em',n).filter(c=>partsFor(c).length&&keyFor(c));if(children.length===1)return children[0];if(n.matches('a')&&n.hasAttribute('href'))return n}
 }
 if(hero){const bg=$('.bk-slide:not([hidden]) [data-corp-bg]',hero)||$('[data-corp-bg]',hero)||hero;return keyFor(bg)?bg:null}
 return null;
}
window.addEventListener('pointerover',e=>{
 if(!picking||!editing()||box.open)return;
 const el=pick(e.target);if(el===hovered)return;clearHover();if(el){hovered=el;el.dataset.bkHover=''}
});
window.addEventListener('click',e=>{
 if(!picking||!editing()||box.open||e.target===visualUI||e.altKey)return;
 if(e.target.closest('.bk-motto')){e.preventDefault();e.stopImmediatePropagation();clearHover();choice.querySelectorAll('input')[state.slogan??0].checked=true;choice.showModal();return}
 const el=pick(e.target);if(!el)return;
 e.preventDefault();e.stopImmediatePropagation();clearHover();openVisual(el);
},true);
function rgbHex(value,fallback='#103564'){
 const rgb=String(value||'').match(/\d+/g);
 return rgb?.length>=3?'#'+rgb.slice(0,3).map(n=>Math.max(0,Math.min(255,Number(n))).toString(16).padStart(2,'0')).join(''):fallback;
}
function openVisual(el){
 const page=el.closest('.screen'),key=keyFor(el);if(!key||!page)return;
 const card=el.closest('.card'),product=card?pageId(cardIdentifier(card)):$('.detail',page)?page:null;
 const photo=isPhoto(el),control=!photo&&isControl(el),mixed=!photo&&!control&&el.childElementCount>0;
 const parts=mixed?partsFor(el):[];
 const productPhoto=photo&&product&&!!el.closest('.pic,.frame');
 const title=product&&!photo&&!control&&!mixed&&el.matches('h1,.pack h2,.copy h2,.card h3 a,.card h2 a');
 const field=!photo&&!mixed&&!control?getFields(page).indexOf(el):-1;
 const prev=state.visual?.[key]||{};
 const linkEl=!photo&&!control&&!title?el.closest('a:not(.offer)'):null;
 const linkKey=linkEl?keyFor(linkEl):'';
 const oldLink=linkKey?state.visual?.[linkKey]:null;
 const asset=photo?(el.dataset.corpAsset||el.dataset.corpBg||$('[data-corp-bg]',el)?.dataset.corpBg||(el.matches('.book-page')?corpPages[Number(el.closest('[data-book]')?.dataset.index)+Array.from(el.parentElement.children).indexOf(el)]:null)):null;
 const shared=asset&&Object.hasOwn(originalAssets,asset);
 const categoryBanner=photo&&el.matches('main > .hero')?categories.find(c=>c[page.lang]===page.id):null;
 const categoryPeers=categoryBanner?['tr','en','ar'].filter(l=>l!==page.lang).map(l=>pageId(categoryBanner[l])).map(p=>p&&$('main > .hero',p)).filter(n=>n&&keyFor(n)):[];
 const desc=shared?'Bu görseli kullanan bütün sayfalar güncellenir.':productPhoto||title?'Ürün kartı ve detay sayfası birlikte güncellenir.':key.startsWith('all:')?'Tüm dillerdeki ortak alan güncellenir.':key.startsWith(page.lang+':')?'Bu dildeki tüm sayfalarda değişir.':categoryPeers.length===2?'Bu sayfayı veya üç dildeki kategori görselini değiştirebilirsin.':'Yalnızca bu sayfa değişir.';
 U('h2').textContent=photo?'Görseli düzenle':title?'Ürün adını düzenle':control?'Form alanını düzenle':mixed?'Metin parçalarını düzenle':el.closest('button,a.btn,a.corp-btn')?'Butonu düzenle':'Metni düzenle';
 U('dialog p').textContent=lnames[page.lang]+' · '+desc;
 U('output').textContent='';U('.save').disabled=false;
 const originalText=el.textContent.trim(),originalHref=linkEl?.getAttribute('href')||'',originalAlt=el.getAttribute('alt')||'';
 let data=null,previewActive=true;
 const restoreOriginal=snapshotNode(el);
 const inputButton=control&&el.matches('input[type="submit"],input[type="button"]');
 const buttonStyle=!photo&&(inputButton||el.matches('button,.btn,.corp-btn,.offer'));
 const styleFields='<div class="pair"><label>Yazı boyutu (px)<input id="size" type="number" min="10" max="100" placeholder="Otomatik"></label><label>Yazı rengi<input id="color" type="color" style="height:42px;padding:3px"></label></div><div class="pair"><label>Yazı kalınlığı<select id="weight"><option value="">Otomatik</option><option value="400">Normal</option><option value="500">Orta</option><option value="600">Yarı kalın</option><option value="700">Kalın</option><option value="800">Çok kalın</option></select></label><label>Hizalama<select id="align"><option value="">Otomatik</option><option value="start">Başlangıç</option><option value="center">Orta</option><option value="end">Son</option></select></label></div>';
 if(photo){
  const imageMeta=el.matches('img')&&!el.matches('.book-page');
  area.innerHTML='<img alt="Görsel ön izleme"><label>PNG, JPEG veya WebP · En fazla 3 MB<input id="file" type="file" accept="image/png,image/jpeg,image/webp"></label><p class="hint">Görseller piksel çözünürlüğü korunarak otomatik sıkıştırılır.</p>'+(categoryPeers.length===2?'<label style="display:flex;align-items:center;gap:8px"><input id="allImageLanguages" type="checkbox" checked style="display:inline-block;width:auto;margin:0;accent-color:#104c86">Üç dile birden uygula (TR / EN / AR)</label>':'')+(imageMeta?'<label>Görsel açıklaması<input id="imageAlt" maxlength="1000"></label><label>Görsel yerleşimi<select id="fit"><option value="">Otomatik</option><option value="contain">Tamamı görünsün</option><option value="cover">Alanı doldursun</option><option value="scale-down">Küçült ve sığdır</option></select></label>':'');
  const preview=U('img'),file=U('#file'),cs=getComputedStyle(el),v=cs.getPropertyValue('--v4-photo').trim();
  const bg=cs.backgroundImage&&cs.backgroundImage!=='none'?cs.backgroundImage:v;
  const src=shared?corpAssets[asset]:el.matches('img')?imageUrl(el):(bg||'').replace(/^url\(["']?|["']?\)$/g,'');
  if(src&&src!=='none'&&!src.startsWith('linear-gradient'))preview.src=src;else preview.hidden=true;
  if(U('#imageAlt'))U('#imageAlt').value=el.getAttribute('alt')||'';
  if(U('#fit'))U('#fit').value=prev.fit||'';
  file.onchange=async()=>{
   data=null;U('output').textContent='';const f=file.files[0];if(!f){U('.save').disabled=false;live();return}
   U('.save').disabled=true;
   try{const value=await readImage(f);if(!file.isConnected||f!==file.files[0])return;data=value;preview.hidden=false;preview.src=data;live();U('.save').disabled=false}catch(err){if(file.isConnected&&f===file.files[0]){U('output').textContent=err.message;live();U('.save').disabled=true}}
  };
 }else{
  const editor=control?'<label>'+(inputButton?'Buton metni':'Yer tutucu metin')+'<input id="controlText" maxlength="'+(inputButton?200:500)+'"></label>':mixed?parts.map((p,i)=>'<label>Metin parçası '+(i+1)+'<textarea data-part="'+p.i+'" dir="auto" required maxlength="12000"></textarea></label>').join('')+'<p class="hint">İç bağlantılar ve kalın yazılar korunur. Ayrı bir parçayı değiştirmek için sayfada doğrudan ona tıkla.</p>':'<label>Metin<textarea id="textValue" dir="auto" required></textarea></label>';
  area.innerHTML=editor+(linkKey?'<label>Bağlantı<input id="href" maxlength="1500"></label>':'')+styleFields+(buttonStyle?'<label>Buton arka plan rengi<input id="background" type="color" style="height:42px;padding:3px"></label>':'');
  if(control)U('#controlText').value=inputButton?(el.getAttribute('value')||el.value||''):el.getAttribute('placeholder')||'';
  else if(mixed){for(const part of parts){const ta=U('[data-part="'+part.i+'"]');ta.value=part.value;ta.rows=Math.min(6,Math.max(2,Math.ceil(part.value.length/50)))}}
  else{const ta=U('#textValue');ta.value=originalText;ta.maxLength=title?200:12000;ta.rows=Math.min(8,Math.max(2,Math.ceil(ta.value.length/40)))}
  if(U('#href'))U('#href').value=originalHref;
  U('#size').value=prev.size||'';U('#weight').value=prev.weight||'';U('#align').value=prev.align||'';
  const cs=getComputedStyle(el);U('#color').value=prev.color||rgbHex(cs.color);
  U('#color').oninput=e=>{e.target.dataset.changed='1'};
  if(U('#background')){U('#background').value=prev.background||rgbHex(cs.backgroundColor);U('#background').oninput=e=>{e.target.dataset.changed='1'}}
 }
 const peerEdits=[]
 box.classList.remove('languages')
 if(!photo){
  const labels={tr:'Türkçe',en:'English',ar:'العربية'}
  const keys=Object.keys(labels),targets=$$('.langs a',page).map(a=>pageId(a.hash.slice(1)))
  const counterpart=p=>{
   if(!p)return
   let [scope,path]=key.split(':')
   if(path.startsWith('card.')){
    const segments=path.split('.'),productPage=pageId(segments[1])
    if(!productPage)return
    const a=$$('.langs a',productPage)[keys.indexOf(p.lang)]
    if(!a)return
    segments[1]=a.hash.slice(1);path=segments.join('.')
   }
   let node=resolveKey(p,(scope===page.id?p.id:p.lang)+':'+path)
   if(!node&&path.startsWith('mega.')){p._bkSelectMega?.(path.split('.')[1]);node=resolveKey(p,p.lang+':'+path)}
   if(node?.tagName===el.tagName&&node.childElementCount===el.childElementCount)return node
  }
  for(const source of Array.from(area.querySelectorAll('#textValue,#controlText,[data-part]'))){
   const row=document.createElement('div'),parent=source.closest('label')
   parent.before(row);row.className='lang-grid'
   for(const lang of keys){
    const lab=document.createElement('label');lab.textContent=labels[lang];row.append(lab)
    if(lang===page.lang){parent.replaceWith();source.dir=lang==='ar'?'rtl':'ltr';lab.append(source);continue}
    const p=targets.find(x=>x?.lang===lang),node=counterpart(p)
    if(!node||!keyFor(node)){lab.append(' · Eşleşme bulunamadı');continue}
    const k=keyFor(node),part=mixed?source.dataset.part:null
    const current=control?(inputButton?node.value:node.placeholder):mixed?textNodes(node)[part]?.data?.trim():node.textContent.trim()
    if(current==null){lab.append(' · Eşleşme bulunamadı');continue}
    const input=document.createElement('textarea');input.rows=Math.max(2,Math.min(10,Math.ceil(current.length/31)))
    input.dir=lang==='ar'?'rtl':'ltr';input.lang=lang;input.value=current;input.maxLength=source.maxLength>0?source.maxLength:12000;input.required=!!current
    lab.append(input);peerEdits.push({input,current,node,k,p,part})
   }
  }
  box.classList.toggle('languages',peerEdits.length>0)
 }
 function valuePatch(){
  const next={...prev};
  if(photo){
   if(data)next.image=data;
   if(U('#imageAlt')&&U('#imageAlt').value!==originalAlt)next.alt=U('#imageAlt').value;
   if(U('#fit')){if(U('#fit').value)next.fit=U('#fit').value;else delete next.fit}
  }else{
   if(control){const value=U('#controlText').value;if(inputButton)next.label=value.trim();else next.placeholder=value}
   else if(mixed){next.parts={...(prev.parts||{})};for(const part of parts){const value=U('[data-part="'+part.i+'"]').value.trim();if(value!==part.value&&value)next.parts[part.i]=value}if(!Object.keys(next.parts).length)delete next.parts}
   else next.text=U('#textValue').value.trim();
   const size=U('#size').value;if(size)next.size=Number(size);else delete next.size;
   const weight=U('#weight').value;if(weight)next.weight=weight;else delete next.weight;
   const align=U('#align').value;if(align)next.align=align;else delete next.align;
   if(U('#color').dataset.changed)next.color=U('#color').value;
   if(U('#background')?.dataset.changed)next.background=U('#background').value;
  }
  return next;
 }
 function resetRemoved(before,after){for(const [k,prop] of [['size','font-size'],['weight','font-weight'],['align','text-align'],['fit','object-fit']])if(before[k]&&!after[k])el.style.removeProperty(prop)}
 function live(){
  if(!previewActive)return;
  restoreOriginal();const patch=valuePatch();
  if(patch.size&&(!Number.isInteger(patch.size)||patch.size<10||patch.size>100))delete patch.size;
  resetRemoved(prev,patch);put(el,patch);el.setAttribute('data-bk-selected','');
 }
 area.oninput=e=>{if(e.target.id!=='file'&&e.target.id!=='href')live()};
 area.onchange=e=>{if(e.target.id!=='file'&&e.target.id!=='href')live()};
 el.setAttribute('data-bk-selected','');
 box.onclose=()=>{if(previewActive)restoreOriginal();previewActive=false;el.removeAttribute('data-bk-selected')};
 box.showModal();
 const first=U('#textValue')||U('[data-part]')||U('#controlText');if(first){first.focus();first.select()}
 U('form').onsubmit=e=>{
  e.preventDefault();if(!editing())return;
  const next=valuePatch(),link=U('#href')?.value.trim();
  if(!photo&&!control&&!mixed&&!next.text){U('output').textContent='Metin boş olamaz.';return}
  if(!photo&&mixed&&parts.some(p=>!U('[data-part="'+p.i+'"]').value.trim())){U('output').textContent='Metin parçaları boş olamaz.';return}
  if(inputButton&&!next.label){U('output').textContent='Buton metni boş olamaz.';return}
  if(next.size&&(!Number.isInteger(next.size)||next.size<10||next.size>100)){U('output').textContent='Yazı boyutu 10–100 px olmalı.';return}
  if(link!==undefined&&link!==originalHref&&(!safeLink(link)||(link.startsWith('#')&&!pageId(link.slice(1))))){U('output').textContent='Geçerli bir https://, tel:, mailto: veya #sayfa- bağlantısı gir.';return}
  if(photo&&U('#file')?.files.length&&!data){U('output').textContent='Önce geçerli bir görsel seç.';return}
  if(photo&&!data&&!el.matches('img')&&!prev.image){U('output').textContent='Bir görsel seç.';return}
  restoreOriginal();previewActive=false;el.removeAttribute('data-bk-selected');
  const record=title||productPhoto?product:page,old=state.edits[record.id],rec={...old};
  const wasDirty=dirty,oldVisual=state.visual?.[key],oldAsset=state.assets[asset],oldLinkVisual=linkKey&&linkKey!==key?state.visual?.[linkKey]:null,changes=[],captured=new Set();
  function remember(n){if(!n||captured.has(n))return;captured.add(n);changes.push(snapshotNode(n))}
  function rememberScope(k){if(!k)return;const scope=k.split(':')[0];if(['all','tr','en','ar'].includes(scope))for(const p of $$('.screen'))remember(resolveKey(p,k));}
  remember(el);rememberScope(key);
  let recordChanged=false;
  if(photo&&data){
   if(shared){state.assets[asset]=corpAssets[asset]=data;delete next.image;refreshVisibleAssets();if(el.matches('.book-page'))el.src=data}
   else if(productPhoto){rec.image=data;delete next.image;recordChanged=true}
   else next.image=data;
  }else if(!photo&&!mixed&&!control){
   const value=next.text;
   if(title&&value!==originalText){rec.title=value;recordChanged=true;delete next.text}
   else if(field>=0&&value!==originalText){rec.fields={...rec.fields,[field]:value};recordChanged=true;delete next.text}
   else if(title||field>=0){if(!prev.text)delete next.text}
  }
  if(recordChanged){
   for(const n of $$('h1,.pack h2,.copy h2,.offer,.frame,.frame img,.crumb,.detail .copy h3,.detail .copy h4,.detail .copy p',record))remember(n);
   if(field>=0)remember(getFields(record)[field]);
   if(title||productPhoto)for(const c of matchingCards(record.id)){remember(c);for(const n of $$('h3 a,h2 a,.pic,.pic a,img',c))remember(n)}
   state.edits[record.id]=rec;applyEdit(record.id);
  }
  state.visual??={};
  if(link!==undefined&&link!==originalHref){
   remember(linkEl);rememberScope(linkKey);
   if(linkKey===key)next.href=link;else state.visual[linkKey]={...(oldLink||{}),href:link};
   put(linkEl,{href:link});
  }
  resetRemoved(prev,next);
  if(Object.keys(next).length){state.visual[key]=next;put(el,next)}else delete state.visual[key];
  const peerUndo=[]
  if(photo&&data&&U('#allImageLanguages')?.checked){
   for(const node of categoryPeers){
    const k=keyFor(node),oldV=state.visual[k],patch={...oldV,image:data};
    remember(node);state.visual[k]=patch;put(node,patch);
    peerUndo.push(()=>{if(oldV)state.visual[k]=oldV;else delete state.visual[k]});
   }
  }
  for(const {input,current,node,k,p,part} of peerEdits){
   const value=input.value.trim();if(value===current||!value)continue
   const oldV=state.visual[k],patch={...oldV}
   remember(node);rememberScope(k)
   if(control)patch[inputButton?'label':'placeholder']=value
   else if(mixed)patch.parts={...patch.parts,[part]:value}
   else if(title){
    const card=node.closest('.card'),prod=card?pageId(cardIdentifier(card)):p
    if(!prod)continue
    const prior=state.edits[prod.id]
    for(const n of $$('h1,.pack h2,.copy h2,.crumb,.offer,.frame img',prod))remember(n)
    for(const c of matchingCards(prod.id))for(const n of $$('h3 a,h2 a,img',c))remember(n)
    state.edits[prod.id]={...prior,title:value};applyEdit(prod.id)
    peerUndo.push(()=>{if(prior)state.edits[prod.id]=prior;else delete state.edits[prod.id]})
    delete patch.text
   }else{
    const index=getFields(p).indexOf(node)
    if(index>=0){
     const prior=state.edits[p.id]
     state.edits[p.id]={...prior,fields:{...prior?.fields,[index]:value}}
     peerUndo.push(()=>{if(prior)state.edits[p.id]=prior;else delete state.edits[p.id]})
     node.textContent=value;delete patch.text
    }else patch.text=value
   }
   if(Object.keys(patch).length)state.visual[k]=patch;else delete state.visual[k]
   put(node,patch);peerUndo.push(()=>{if(oldV)state.visual[k]=oldV;else delete state.visual[k]})
  }
  undoList.push(()=>{
   for(const fn of peerUndo.reverse())fn();
   for(const restore of changes.reverse())restore();
   if(old)state.edits[record.id]=old;else delete state.edits[record.id];
   if(oldVisual)state.visual[key]=oldVisual;else delete state.visual[key];
   if(linkKey&&linkKey!==key){if(oldLinkVisual)state.visual[linkKey]=oldLinkVisual;else delete state.visual[linkKey]}
   if(shared&&data){
    if(oldAsset)state.assets[asset]=oldAsset;else delete state.assets[asset];
    corpAssets[asset]=oldAsset||originalAssets[asset];for(const n of $$('[data-corp-asset]'))if(n.dataset.corpAsset===asset)n.src=corpAssets[asset];
    for(const n of $$('[data-corp-bg]'))if(n.dataset.corpBg===asset)n.style.backgroundImage='url("'+corpAssets[asset]+'")';
   }
   state.logs.shift();return wasDirty;
  });
  if(undoList.length>15)undoList.shift();
  log('Sayfada düzenlendi · '+getTitle(page));const ok=persist();box.close();paint(page);inform(ok?'Taslağa uygulandı. Yayınlamak için Yayınla butonunu kullan.':'Depolama alanı dolu. Taslak yalnızca oturumda uygulandı.',ok?'info':'warning');
 };
}

const slogans=[
 ['Her Formülde Uzmanlık','Expertise in Every Formula','خبرة في كل تركيبة'],
 ['Her Gramda Hassasiyet','Precision in Every Gram','دقة في كل غرام'],
 ['Performansın Arkasındaki Bilim','Science Behind Performance','العلم وراء الأداء'],
 ['Daha İyi Beslenme. Daha İyi Sonuçlar.','Better Nutrition. Better Results.','تغذية أفضل. نتائج أفضل.'],
 ['Performans İçin Formüle Edildi','Formulated for Performance','تركيبة مصممة للأداء'],
 ['Beslenmeyi Biliyoruz','We Know Nutrition','نحن نفهم التغذية'],
 ['Beslenmenin Bilimi','The Science of Nutrition','علم التغذية'],
 ['Sadece Biz Yaparız','Only We Do It','نحن وحدنا نفعلها']
];
const brandStyle=document.createElement('style');
brandStyle.textContent=`
html body .screen .head .brand.bk-wordmark{display:grid!important;grid-template-columns:minmax(0,1fr);grid-template-rows:max-content;align-content:center!important;justify-items:center}
.bk-wordmark>img{grid-area:1/1;clip-path:inset(0 0 28% 0)}
html body .screen .head .bk-wordmark>.bk-motto{grid-area:1/1;align-self:end;display:flex;align-items:center;justify-content:center;height:28%;width:100%;position:relative;white-space:nowrap;color:#545563!important;font:500 clamp(9px,.81vw,13px)/1 Arial,sans-serif!important;letter-spacing:.02em;text-transform:uppercase}
.bk-wordmark>.bk-motto:lang(ar){font-size:13px!important;letter-spacing:0}
body.bk-pick .bk-wordmark>.bk-motto:hover{outline:2px dashed #b99d68;cursor:pointer}
#bk-choice{margin:auto;border:0;border-radius:14px;padding:22px;width:min(450px,94vw);max-height:90dvh;color:#143665;background:white;font:15px/1.4 Arial,sans-serif}
#bk-choice::backdrop{background:#0a2047a6}
#bk-choice label{display:flex;align-items:center;gap:12px;border:1px solid #dae1ea;border-radius:8px;margin:6px 0;padding:8px;cursor:pointer}
#bk-choice label:has(:checked){background:#edf5ff;border-color:#18569b}
#bk-choice small{display:block;color:#526781}
#bk-choice input{accent-color:#17447e}
#bk-choice button{cursor:pointer;border:none;border-radius:6px;padding:10px 15px;color:#143665;background:#eef3f9}
#bk-choice button:last-child{background:#143665;color:white}
#bk-choice div{display:flex;justify-content:flex-end;gap:10px;margin-top:15px}
`;
document.head.append(brandStyle);
const choice=document.createElement('dialog');choice.id='bk-choice';choice.setAttribute('aria-label','Slogan seç');
choice.innerHTML='<h2>Slogan seç</h2><p>Seçim üç dilde tüm sayfalara uygulanır.</p>'+slogans.map(([tr,en],i)=>'<label><input type="radio" name="motto" value="'+i+'"><span>'+tr+'<small>'+en+'</small></span></label>').join('')+'<div><button>Vazgeç</button><button>Taslağa uygula</button></div>';
document.body.append(choice);
function fitMotto(tag){
 const text=tag.firstChild;if(!text||!tag.clientWidth)return;
 text.style.transform='scale('+Math.min(1,tag.clientWidth/text.scrollWidth,tag.clientHeight/text.scrollHeight)+')';
}
const brandObserver=new ResizeObserver(entries=>entries.forEach(e=>fitMotto(e.target)));
function renderMotto(page){
 const brand=page?.querySelector('.head .brand');if(!brand)return;
 let tag=brand.querySelector('.bk-motto');
 if(!tag){
 brand.classList.add('bk-wordmark');tag=document.createElement('span');tag.className='bk-motto';tag.append(document.createElement('span'));brand.append(tag);brandObserver.observe(tag)
 }
 tag.firstChild.textContent=slogans[state.slogan??0][({tr:0,en:1,ar:2})[page.lang]??0];
 tag.title=editing()?'Slogan seç':tag.firstChild.textContent;
 fitMotto(tag)
}
choice.querySelector('button').onclick=()=>choice.close();
choice.querySelector('button:last-child').onclick=()=>{
 if(!editing())return;
 const before=state.slogan??0,after=Number(choice.querySelector('input:checked').value),wasDirty=dirty;
 choice.close();if(before===after)return;
 undoList.push(()=>{state.slogan=before;renderMotto(activePage());return wasDirty});
 state.slogan=after;renderMotto(activePage());persist();inform('Slogan taslağa eklendi. Kaydetmek için yayınla.')
};

let revisionCheckPending=false, lastRevisionCheck=0, newerRevisionNotice=0;
async function checkPublishedRevision(force=false){
 if(!cloudMode||!cloudReady||!cloudAuthorized||cloudBusy||revisionCheckPending||document.hidden)return;
 if(!force&&Date.now()-lastRevisionCheck<5000)return;
 revisionCheckPending=true;lastRevisionCheck=Date.now();
 try{
  const latest=await BK_CLOUD.revision();
  if(!Number.isFinite(latest)||latest<=cloudRevision)return;
  if(dirty||cloudBusy||box.open||choice.open){
   if(newerRevisionNotice!==latest){newerRevisionNotice=latest;inform('Yeni yayın bulundu. Taslağın korunuyor; güncel sürümü Panel → Yayındaki sürümü yükle ile açabilirsin.','warning');}
   return;
  }
  // Reload the base DOM, so removed/replaced styles and images are also reset.
  // A stale draft is never auto-applied on top of this newer publication.
  try{sessionStorage.setItem('bk-draft-skip-recovery','1')}catch{}
  location.reload();
 }catch(e){console.warn('Yayın sürümü kontrol edilemedi:',e.message)}finally{revisionCheckPending=false;}
}
window.addEventListener('focus',()=>checkPublishedRevision(true));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkPublishedRevision(true)});
window.addEventListener('hashchange',()=>checkPublishedRevision());

window.addEventListener('hashchange',showRoute);cloudInit();
})();
