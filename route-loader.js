// Public, independently loaded route data. The legacy whole-catalogue data is used only when editing.
const bkPages=Object.create(null),bkRouteRequests=new Map();
let bkFullPromise=null;
const bkRoot=new URL('./',document.baseURI);
// News & Events videos are always opened by the in-site player, even if a visitor
// clicks before the deferred motion script becomes ready. Only these exact existing
// video destinations are accepted; never redirect a cover click to another site.
let bkPendingPressVideo=null,bkPressWaitTimer=0;
function bkClearPressVideo(){clearTimeout(bkPressWaitTimer);bkPendingPressVideo?.closest('.corp-press-card')?.removeAttribute('aria-busy');bkPendingPressVideo=null}
function bkOpenPendingPressVideo(){
 const a=bkPendingPressVideo;if(!a||!window.BK_PRESS_VIDEO?.open)return;bkClearPressVideo();
 if(a.isConnected&&!a.closest('.screen')?.hidden)window.BK_PRESS_VIDEO.open(a);
}
document.addEventListener('bk:press-video-ready',bkOpenPendingPressVideo);
document.addEventListener('click',e=>{
 const target=e.target;if(target.closest?.('.screen[data-corp-page="press"] .fa-top .fa-film-card')){e.preventDefault();e.stopImmediatePropagation();return;}
 const card=target.closest?.('.screen[data-corp-page="press"] .corp-press-grid>.corp-press-card');
 if(!card||document.body.classList.contains('bk-pick')||e.defaultPrevented||e.button!==0)return;
 const a=card.querySelector('a.corp-btn');if(!a)return;
 const u=new URL(a.href,document.baseURI),id=u.searchParams.get('v');
 const youtube=u.origin==='https://www.youtube.com'&&u.pathname==='/watch'&&['5-WKWprksSY','afjIefGtAMY','HWduPRK5S4M','IghaqtoGWaU'].includes(id);
 const local=a.hasAttribute('data-bk-local-video')&&['assets/fuar-8.mp4','assets/fuar-11-a.mp4','assets/fuar-11-b.mp4'].some(path=>u.href===new URL(path,document.baseURI).href);
 if(!youtube&&!local)return;
 e.preventDefault();e.stopImmediatePropagation();bkClearPressVideo();
 if(window.BK_PRESS_VIDEO?.open){window.BK_PRESS_VIDEO.open(a);return;}
 bkPendingPressVideo=a;card.setAttribute('aria-busy','true');
 bkPressWaitTimer=setTimeout(()=>{
  if(bkPendingPressVideo!==a)return;bkClearPressVideo();
  const lang=card.closest('.screen')?.lang||'tr',label={tr:'Video yüklenemedi. Sayfayı yenileyip tekrar deneyin.',en:'The video could not load. Refresh the page and try again.',ar:'تعذر تحميل الفيديو. حدّث الصفحة وحاول مجدداً.'}[lang];
  if(!card.isConnected)return;
  const status=document.createElement('span');status.setAttribute('role','alert');status.className='bk-press-load-error';status.textContent=label||'Video yüklenemedi.';card.append(status);setTimeout(()=>status.remove(),5000);
 },8000);
},true);
window.addEventListener('hashchange',bkClearPressVideo);

// V7 shared map is needed only for a mounted home. Root locale entries include the
// assets; direct catalogue entries fetch them when navigating back to a home screen.
function bkPrepareGlobalReach(){
 const page=document.getElementById(bkTarget());
 if(!page||page.dataset.corpPage!=='home'||!page.querySelector('main'))return;
 // A stale home fragment is isolated from the obsolete map-video selector until V7 hydrates it.
 const legacy=page.querySelector('.corp-main > .bk-global:not(.gr-v7)');
 if(legacy){legacy.classList.remove('bk-global');legacy.classList.add('bk-global-v7-legacy');legacy.removeAttribute('data-corp-bg');}
 if(!document.getElementById('bk-global-reach-v7-style')){
  const css=document.createElement('link');css.id='bk-global-reach-v7-style';css.rel='stylesheet';css.href=new URL('global-reach-v7.css?v=20261228loop2',bkRoot).href;css.onerror=()=>css.remove();document.head.append(css);
 }
 if(window.BK_GLOBAL_REACH_V7){window.BK_GLOBAL_REACH_V7.refresh();return;}
 if(!document.getElementById('bk-global-reach-v7-script')){
  const script=document.createElement('script');script.id='bk-global-reach-v7-script';script.src=new URL('global-reach-v7.js?v=20261228loop2',bkRoot).href;script.async=false;script.onerror=()=>script.remove();document.head.append(script);
 }
}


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
ar:{name:'الاسم الكامل',company:'الشركة',country:'الدولة',phone:'الهاتف',email:'البريد الإلكتروني',message:'سؤالك / تعليقك',subject:'استفسار من الموقع',show:'عرض الفئات الفرعية',all:'عرض جميع المنتجات',groups:['دجاج التسمين','الدجاج البياض','الأمهات','منتجات الدواجن الأخرى'],ruminants:['بريميكس المجترات','إضافات أعلاف المجترات الأخرى']}
};
const bkCardPhoto={bird:'poultry',fish:'fish',cow:'ruminant',drop:'liquid',mineral:'raw',molecule:'other'};
function bkCategoryPhoto(id){
 return /kanatli|poultry/.test(id)?'poultry':/balik|fish/.test(id)?'fish':/buyukbas|ruminant/.test(id)?'ruminant':/liquid/.test(id)?'liquid':/ham-maddeler|raw-materials/.test(id)?'raw':'other';
}

/* Country selector with ISO region names and international calling prefixes.
   Prefixes are country-level codes; NANP members use +1. */
const bkCallingGroups={
'1':'US CA AG AI AS BB BM BS DM DO GD GU JM KN KY LC MP MS PR SX TC TT VC VG VI',
'7':'KZ RU','20':'EG','27':'ZA','30':'GR','31':'NL','32':'BE','33':'FR','34':'ES','36':'HU','39':'IT VA','40':'RO','41':'CH','43':'AT','44':'GB GG IM JE','45':'DK','46':'SE','47':'NO SJ','48':'PL','49':'DE',
'51':'PE','52':'MX','53':'CU','54':'AR','55':'BR','56':'CL','57':'CO','58':'VE','60':'MY','61':'AU CC CX','62':'ID','63':'PH','64':'NZ PN','65':'SG','66':'TH','81':'JP','82':'KR','84':'VN','86':'CN','90':'TR','91':'IN','92':'PK','93':'AF','94':'LK','95':'MM','98':'IR',
'211':'SS','212':'MA EH','213':'DZ','216':'TN','218':'LY','220':'GM','221':'SN','222':'MR','223':'ML','224':'GN','225':'CI','226':'BF','227':'NE','228':'TG','229':'BJ','230':'MU','231':'LR','232':'SL','233':'GH','234':'NG','235':'TD','236':'CF','237':'CM','238':'CV','239':'ST','240':'GQ','241':'GA','242':'CG','243':'CD','244':'AO','245':'GW','246':'IO','247':'AC','248':'SC','249':'SD','250':'RW','251':'ET','252':'SO','253':'DJ','254':'KE','255':'TZ','256':'UG','257':'BI','258':'MZ','260':'ZM','261':'MG','262':'RE YT TF','263':'ZW','264':'NA','265':'MW','266':'LS','267':'BW','268':'SZ','269':'KM','290':'SH TA','291':'ER','297':'AW','298':'FO','299':'GL',
'350':'GI','351':'PT','352':'LU','353':'IE','354':'IS','355':'AL','356':'MT','357':'CY','358':'FI AX','359':'BG','370':'LT','371':'LV','372':'EE','373':'MD','374':'AM','375':'BY','376':'AD','377':'MC','378':'SM','380':'UA','381':'RS','382':'ME','383':'XK','385':'HR','386':'SI','387':'BA','389':'MK','420':'CZ','421':'SK','423':'LI',
'500':'FK GS','501':'BZ','502':'GT','503':'SV','504':'HN','505':'NI','506':'CR','507':'PA','508':'PM','509':'HT','590':'GP BL MF','591':'BO','592':'GY','593':'EC','594':'GF','595':'PY','596':'MQ','597':'SR','598':'UY','599':'BQ CW',
'670':'TL','672':'NF AQ','673':'BN','674':'NR','675':'PG','676':'TO','677':'SB','678':'VU','679':'FJ','680':'PW','681':'WF','682':'CK','683':'NU','685':'WS','686':'KI','687':'NC','688':'TV','689':'PF','690':'TK','691':'FM','692':'MH',
'850':'KP','852':'HK','853':'MO','855':'KH','856':'LA','880':'BD','886':'TW','960':'MV','961':'LB','962':'JO','963':'SY','964':'IQ','965':'KW','966':'SA','967':'YE','968':'OM','970':'PS','971':'AE','972':'IL','973':'BH','974':'QA','975':'BT','976':'MN','977':'NP','992':'TJ','993':'TM','994':'AZ','995':'GE','996':'KG','998':'UZ'
};
const bkDialByRegion=Object.fromEntries(Object.entries(bkCallingGroups).flatMap(([code,regions])=>regions.split(' ').map(region=>[region,'+'+code])));
const bkInternationalText={
 tr:{choose:'Ülke seçiniz',code:'Ülke telefon kodu',phone:'Telefon numaranız',email:'ad@firma.com',invalid:'Geçerli bir telefon numarası giriniz.',emailInvalid:'Geçerli bir e-posta adresi giriniz.',optional:'İsteğe bağlı'},
 en:{choose:'Select country',code:'Country calling code',phone:'Phone number',email:'name@company.com',invalid:'Enter a valid phone number.',emailInvalid:'Enter a valid email address.',optional:'Optional'},
 ar:{choose:'اختر الدولة',code:'رمز الاتصال الدولي',phone:'رقم الهاتف',email:'name@company.com',invalid:'أدخل رقم هاتف صالحًا.',emailInvalid:'أدخل بريدًا إلكترونيًا صالحًا.',optional:'اختياري'}
};
function bkInternationalFields(form,country,phone,email,message,lang){
 if(!country||!phone||!email||form.dataset.bkIntl)return;
 form.dataset.bkIntl='1';const t=bkInternationalText[lang]||bkInternationalText.tr;
 const labels=new Intl.DisplayNames([lang],{type:'region'});
 const list=Object.entries(bkDialByRegion).map(([id,dial])=>({id,dial,name:labels.of(id)})).sort((a,b)=>a.name.localeCompare(b.name,lang));
 const option=(value,label)=>{const o=document.createElement('option');o.value=value;o.textContent=label;return o};
 const select=document.createElement('select');select.name='country';select.required=true;select.autocomplete='country-name';select.className='bk-country-select';select.append(option('',t.choose));
 const dial=document.createElement('select');dial.required=true;dial.className='bk-dial-select';dial.dir='ltr';dial.setAttribute('aria-label',t.code);dial.append(option('',t.code));
 for(const c of list){const o=option(c.name,c.name);o.dataset.region=c.id;select.append(o);dial.append(option(c.id,c.name+' ('+c.dial+')'));}
 country.replaceWith(select);
 const group=document.createElement('span');group.className='bk-phone-field';const full=document.createElement('input');full.type='hidden';full.name='phone';
 phone.removeAttribute('name');phone.required=true;phone.autocomplete='tel-national';phone.inputMode='tel';phone.placeholder='555 123 4567';phone.maxLength=30;phone.before(group);group.append(dial,phone,full);
 const sync=()=>{
  const prefix=bkDialByRegion[dial.value]||'',raw=phone.value.trim(),rawDigits=raw.replace(/\D/g,'');let digits=rawDigits;
  if(raw.startsWith('+')&&prefix&&rawDigits.startsWith(prefix.slice(1)))digits=rawDigits.slice(prefix.length-1);
  if(digits[0]==='0'&&!['IT','VA','SM'].includes(dial.value))digits=digits.slice(1);
  const good=prefix&&digits.length>=5&&prefix.length-1+digits.length<=15&&/^[+\d\s().-]+$/.test(raw)&&(!raw.startsWith('+')||rawDigits.startsWith(prefix.slice(1)));
  phone.setCustomValidity(raw&&!good?t.invalid:'');full.value=good?prefix+digits:'';
 };
 select.addEventListener('change',()=>{dial.value=select.selectedOptions[0]?.dataset.region||'';sync()});
 dial.addEventListener('change',sync);phone.addEventListener('input',sync);
 form.addEventListener('submit',e=>{sync();if(!full.value){e.preventDefault();e.stopImmediatePropagation();phone.setCustomValidity(t.invalid);form.reportValidity();phone.focus();}},true);
 form.addEventListener('reset',()=>queueMicrotask(()=>{dial.value='';sync();email.setCustomValidity('')}));
 email.required=true;email.placeholder=t.email;email.autocomplete='email';
 email.addEventListener('input',()=>email.setCustomValidity(email.value&&!/^[^\s@]+@[^\s@]+\.[^\s@.]+$/.test(email.value.trim())?t.emailInvalid:''));
 if(message){message.required=false;message.placeholder=t.optional;}
 return {country:select,phone,fullPhone:full,email,message};
}


const bkDetailText={
 tr:{info:'Ürün Bilgileri',usage:'Kullanım',pack:'Ambalaj',zoom:'Görseli büyüt',close:'Kapat',packNote:'Ambalaj seçenekleri ve güncel ürün bilgileri için teklif talebinde bulunabilirsiniz.'},
 en:{info:'Product Information',usage:'Usage',pack:'Packaging',zoom:'Enlarge image',close:'Close',packNote:'Request a quote for packaging options and current product information.'},
 ar:{info:'معلومات المنتج',usage:'الاستخدام',pack:'التعبئة',zoom:'تكبير الصورة',close:'إغلاق',packNote:'اطلب عرض سعر لمعرفة خيارات التعبئة ومعلومات المنتج الحالية.'}
};
const bkPoultryImages=['broiler','layer','breeder'];
// Related but intentionally distinct overview, category hero and product-detail photographs.
const bkJourneyCardKeys=new Set(['poultry','fish','ruminant','liquid','other','raw']);
const bkJourneyDetailKeys=new Set(['broiler','fish','ruminant','liquid','other','raw']);
const bkCategoryCardPhoto=key=>bkJourneyCardKeys.has(key)?'assets/category-journey-'+key+'-card-v1.webp'+(key==='liquid'?'':'?v=20261225team1'):'assets/category-card-'+key+'-v1.webp';
const bkCategoryDetailPhoto=kind=>bkJourneyDetailKeys.has(kind)?'assets/category-journey-'+kind+'-detail-v1.webp':kind==='layer'||kind==='breeder'?'assets/category-professional-'+kind+'-v1.webp':'assets/category-'+kind+'-detail-v2.webp';


function bkModernDetail(node){
 const detail=node.querySelector('.detail.wrap'),copy=detail?.querySelector('.copy'),pack=detail?.querySelector('.pack'),hero=node.querySelector('main>.hero');
 if(!copy||!pack||!hero||detail.dataset.bkDetail)return;
 detail.dataset.bkDetail='1';node.classList.add('bk-product-detail');const lang=node.lang||'tr',t=bkDetailText[lang];
 const id=node.id,theme=node.dataset.theme||pack.dataset.theme;
 const kind=detail.classList.contains('liquid-detail')?'liquid':theme==='fish'||/balik-yem-katki|fish-feed-additives/.test(id)?'fish':/breeder/.test(id)||theme==='breeder'?'breeder':/layer/.test(id)||theme==='egg'?'layer':/kanatli/.test(id)?'broiler':null;
 const scene=kind||(/diger-yem-katki--/.test(id)?'other':/buyukbas-(?:kucukbas-yem-katki|yem-katki-yeni)--/.test(id)?'ruminant':/ham-maddeler--/.test(id)?'raw':null);
 if(scene)node.style.setProperty('--bk-detail-photo','url("'+bkCategoryDetailPhoto(scene)+'")');
 const mk=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt)el.textContent=txt;return el};
 const title=copy.querySelector(':scope>h2')||mk('h2','',hero.querySelector('h1')?.textContent||'');
 const intro=copy.querySelector(':scope>.word-description');
 const groupHeading=[...copy.children].find(el=>el.matches('h3,h4')&&/ürün grubu|product group|مجموعة المنتج/i.test(el.textContent.trim()));
 const groupName=groupHeading?.nextElementSibling?.textContent.trim()||node.querySelector('.crumb a:last-of-type')?.textContent.trim()||'';
 if(groupName){const sub=mk('p','bk-detail-subtitle',groupName);hero.append(sub)}
 const productMeta=groupName?mk('p','bk-detail-group',groupName):null;
 const actions=mk('div','bk-detail-actions'),offer=pack.querySelector('.offer');
 if(offer)actions.append(offer);
 const brochureKey=kind==='liquid'?bkLiquidSlug(id):null;
 const brochureKeys=['biracidplus','birboost','bircid','birheat','birliv','birment','birment-plus','birsamin','birvit-ad3e','birvit-adek-2','birvit-b-complex','birvit-c','birvit-e-sel','broment','electro-super','garlibir','megacholine','stbir'];
 if(offer&&brochureKeys.includes(brochureKey)){
  const labels={tr:['Broşürü indir (PDF)','İngilizce ürün broşürünü indir'],en:['Download brochure (PDF)','Download the English product brochure'],ar:['تنزيل الكتيب (PDF)','تنزيل كتيب المنتج باللغة الإنجليزية']};
  const [label,description]=labels[lang]||labels.tr;
  const brochure=pack.querySelector('.bk-liquid-brochure')||mk('a','btn bk-detail-more bk-liquid-brochure',label);
  brochure.href='/assets/brochures/liquid-'+brochureKey+'-en.pdf';brochure.download='Birsen-Kimya-'+brochureKey+'-brochure-en.pdf';
  brochure.title=description;brochure.setAttribute('aria-label',description+' (PDF)');actions.append(brochure);
 }

 // English product brochures use the exact visible route allowlist; aliases share identical product information.
 const productBrochureMap={"kanatli-yem-katki--birmix-102":"nonliquid-kanatli-yem-katki--birmix-102-en.pdf","kanatli-yem-katki-yeni--broiler1":"nonliquid-kanatli-yem-katki--birmix-102-en.pdf","kanatli-yem-katki--birmix-201-202":"nonliquid-kanatli-yem-katki--birmix-201-202-en.pdf","kanatli-yem-katki-yeni--broiler2":"nonliquid-kanatli-yem-katki--birmix-201-202-en.pdf","kanatli-yem-katki--birmix-103":"nonliquid-kanatli-yem-katki--birmix-103-en.pdf","kanatli-yem-katki-yeni--broiler3":"nonliquid-kanatli-yem-katki--birmix-103-en.pdf","kanatli-yem-katki-yeni--birmix-layer-baslatma-premiks":"nonliquid-kanatli-yem-katki-yeni--birmix-layer-baslatma-premiks-en.pdf","kanatli-yem-katki-yeni--birmix-layer-buyutme-premiksi":"nonliquid-kanatli-yem-katki-yeni--birmix-layer-buyutme-premiksi-en.pdf","kanatli-yem-katki-yeni--birmix-layer-bitirme-premiks":"nonliquid-kanatli-yem-katki-yeni--birmix-layer-bitirme-premiks-en.pdf","kanatli-yem-katki-yeni--broilerbreeder":"nonliquid-kanatli-yem-katki-yeni--broilerbreeder-en.pdf","kanatli-yem-katki-yeni--layerbreeder":"nonliquid-kanatli-yem-katki-yeni--layerbreeder-en.pdf","balik-yem-katki--birmix-301":"nonliquid-balik-yem-katki--birmix-301-en.pdf","buyukbas-yem-katki-yeni--besi":"nonliquid-buyukbas-yem-katki-yeni--besi-en.pdf","buyukbas-kucukbas-yem-katki--birmix-sut-premiks":"nonliquid-buyukbas-kucukbas-yem-katki--birmix-sut-premiks-en.pdf","diger-yem-katki--birtox":"nonliquid-diger-yem-katki--birtox-en.pdf","diger-yem-katki--marshall-tox":"nonliquid-diger-yem-katki--marshall-tox-en.pdf","diger-yem-katki--salcatch":"nonliquid-diger-yem-katki--salcatch-en.pdf","diger-yem-katki--birbind-2":"nonliquid-diger-yem-katki--birbind-2-en.pdf","diger-yem-katki--probir":"nonliquid-diger-yem-katki--probir-en.pdf","diger-yem-katki--liver-tonic":"nonliquid-diger-yem-katki--liver-tonic-en.pdf","diger-yem-katki--birzim-phos-5000-2":"nonliquid-diger-yem-katki--birzim-phos-5000-2-en.pdf","diger-yem-katki--birzim-phos-500-2":"nonliquid-diger-yem-katki--birzim-phos-500-2-en.pdf","diger-yem-katki--birzim-multi-1000-2":"nonliquid-diger-yem-katki--birzim-multi-1000-2-en.pdf","diger-yem-katki--birzim-multi-1000":"nonliquid-diger-yem-katki--birzim-multi-1000-en.pdf","ham-maddeler--vitamin-a":"nonliquid-ham-maddeler--vitamin-a-en.pdf","ham-maddeler--vitamin-d":"nonliquid-ham-maddeler--vitamin-d-en.pdf","ham-maddeler--vitamin-e":"nonliquid-ham-maddeler--vitamin-e-en.pdf","ham-maddeler--vitamin-k":"nonliquid-ham-maddeler--vitamin-k-en.pdf","ham-maddeler--vitamin-b1-thiamin":"nonliquid-ham-maddeler--vitamin-b1-thiamin-en.pdf","ham-maddeler--vitamin-b2-riboflavin":"nonliquid-ham-maddeler--vitamin-b2-riboflavin-en.pdf","ham-maddeler--niasin":"nonliquid-ham-maddeler--niasin-en.pdf","ham-maddeler--pantotenik-asit":"nonliquid-ham-maddeler--pantotenik-asit-en.pdf","ham-maddeler--vitamin-b6":"nonliquid-ham-maddeler--vitamin-b6-en.pdf","ham-maddeler--biotin":"nonliquid-ham-maddeler--biotin-en.pdf","ham-maddeler--folik-asit":"nonliquid-ham-maddeler--folik-asit-en.pdf","ham-maddeler--vitamin-b12":"nonliquid-ham-maddeler--vitamin-b12-en.pdf","ham-maddeler--vitamin-c":"nonliquid-ham-maddeler--vitamin-c-en.pdf","ham-maddeler--bakir-sulfat":"nonliquid-ham-maddeler--bakir-sulfat-en.pdf","ham-maddeler--cinko-oksit":"nonliquid-ham-maddeler--cinko-oksit-en.pdf","ham-maddeler--demir-oksit":"nonliquid-ham-maddeler--demir-oksit-en.pdf","ham-maddeler--demir-sulfat":"nonliquid-ham-maddeler--demir-sulfat-en.pdf","ham-maddeler--iyot":"nonliquid-ham-maddeler--iyot-en.pdf","ham-maddeler--magnezyum-oksit":"nonliquid-ham-maddeler--magnezyum-oksit-en.pdf","ham-maddeler--mangan-oksit":"nonliquid-ham-maddeler--mangan-oksit-en.pdf","ham-maddeler--mangan-sulfat":"nonliquid-ham-maddeler--mangan-sulfat-en.pdf","ham-maddeler--selenyum":"nonliquid-ham-maddeler--selenyum-en.pdf"};
 const productBrochureKey=id.replace(/^sayfa-(?:(?:en|ar)--)?/,'');
 if(offer&&kind!=='liquid'&&Object.hasOwn(productBrochureMap,productBrochureKey)){
  const labels={tr:['Broşürü indir (PDF)','İngilizce ürün broşürünü indir'],en:['Download brochure (PDF)','Download the English product brochure'],ar:['تنزيل الكتيب (PDF)','تنزيل كتيب المنتج باللغة الإنجليزية']};
  const [label,description]=labels[lang]||labels.tr;
  const brochure=pack.querySelector('.bk-product-brochure')||mk('a','btn bk-detail-more bk-product-brochure',label);
  const file=productBrochureMap[productBrochureKey];brochure.href='/assets/brochures/'+file+'?v=20261225b2';brochure.download='Birsen-Kimya-'+file.replace(/^nonliquid-/,'');
  brochure.title=description;brochure.setAttribute('aria-label',description+' (PDF)');actions.append(brochure);
 }
 const tabs=mk('div','bk-detail-tabs'),bar=mk('div','bk-detail-tabbar');bar.setAttribute('role','tablist');bar.setAttribute('aria-label',t.info);
 const panels=[t.info,t.usage,t.pack].map((text,i)=>{const pane=mk('div','bk-detail-pane');pane.id=node.id+'-tab-'+i;pane.setAttribute('role','tabpanel');pane.setAttribute('aria-labelledby',pane.id+'-label');return pane});
 let paneIndex=0;
 for(const child of [...copy.children]){
  if(child===title||child===intro)continue;
  if(child.matches('h3,h4')){
   const label=child.textContent.trim().toLocaleLowerCase(lang);
   paneIndex=/ambalaj|packaging|packing|التعبئة|العبوة|التغليف/i.test(label)?2:/kullanım|usage|dosage|directions|application|warning|storage|uyarı|saklama|الاستخدام|الاستعمال|جرعة|الجرعات|تحذير|التخزين/i.test(label)?1:0;
  }else if(child.matches('.seo-copy'))paneIndex=0;
  panels[paneIndex].append(child);
 }
 if(!panels[0].children.length&&intro)panels[0].append(intro.cloneNode(true));
 if(!panels[1].children.length){const usage=panels[0].querySelector('h3,h4');if(!usage){const note=mk('p','',{tr:'Kullanım bilgileri için teklif talep edebilirsiniz.',en:'Request a quote for usage information.',ar:'اطلب عرض سعر لمعرفة معلومات الاستخدام.'}[lang]);panels[1].append(note)}else{const use=[...panels[0].querySelectorAll('h3,h4')].find(el=>/kullanım|usage|dosage|الاستخدام|جرعة/i.test(el.textContent.toLocaleLowerCase(lang)));if(use){panels[1].append(use.cloneNode(true));for(let el=use.nextElementSibling;el&&!el.matches('h3,h4');el=el.nextElementSibling)panels[1].append(el.cloneNode(true));}else panels[1].append(mk('p','',{tr:'Kullanım bilgileri için teklif talep edebilirsiniz.',en:'Request a quote for usage information.',ar:'اطلب عرض سعر لمعرفة معلومات الاستخدام.'}[lang]));}}
 if(!panels[2].children.length)panels[2].append(mk('p','',t.packNote));
 const buttons=[t.info,t.usage,t.pack].map((name,i)=>{const b=mk('button','',name);b.type='button';b.id=panels[i].id+'-label';b.setAttribute('role','tab');b.setAttribute('aria-controls',panels[i].id);b.addEventListener('click',()=>select(i));bar.append(b);return b});
 function select(i,focus=false){buttons.forEach((b,j)=>{b.setAttribute('aria-selected',String(i===j));b.tabIndex=i===j?0:-1;panels[j].hidden=i!==j});if(focus)buttons[i].focus()}
 bar.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;const cur=buttons.indexOf(document.activeElement);if(cur<0)return;e.preventDefault();const step=(e.key==='ArrowRight'?1:-1)*(lang==='ar'?-1:1);select(e.key==='Home'?0:e.key==='End'?2:(cur+step+3)%3,true)});
 tabs.append(bar,...panels);select(0);
 copy.replaceChildren(...[title,productMeta,intro,actions,tabs].filter(Boolean));
 const frame=pack.querySelector('.frame');if(!frame)return;
 const img=frame.querySelector('img'),raw=frame.querySelector('.bk-raw-swatch');if(!img&&!raw)return;
 const zoom=mk('button','bk-detail-zoom');zoom.type='button';zoom.title=t.zoom;zoom.setAttribute('aria-label',t.zoom);zoom.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M16 16l5 5M10.5 7.5v6M7.5 10.5h6"/></svg>';frame.append(zoom);
 zoom.addEventListener('click',()=>{
  if(document.querySelector('.bk-pack-zoom[open]'))return;
  const dialog=mk('dialog','bk-pack-zoom'),close=mk('button','bk-pack-zoom-close','×');close.type='button';close.setAttribute('aria-label',t.close);dialog.setAttribute('aria-label',title.textContent);dialog.lang=lang;dialog.dir=lang==='ar'?'rtl':'ltr';close.addEventListener('click',()=>dialog.close());
  let media;if(raw)media=raw.cloneNode(true);else{media=mk('img');const c=getComputedStyle(img).content,m=c?.match(/^url\(["']?(.*?)["']?\)$/);media.src=m?.[1]||img.currentSrc||img.src;media.alt=img.alt||title.textContent}
  dialog.append(close,media);document.body.append(dialog);dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('close',()=>{dialog.remove();zoom.focus()});dialog.showModal();
 });
}
function bkMoveHeaderContacts(node,top){
 if(!top)return;
 const addr=top.querySelector('.bk-top-address'),wa=top.querySelector('.bk-top-whatsapp'),mail=node.querySelector('footer .foot a[href^="mailto:"]'),column=mail?.closest('section');
 if(!column)return;
 if(addr){const heading=column.querySelector('h3'),textNodes=[...column.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim());if(textNodes.length)textNodes[0].replaceWith(addr);else heading?.after(addr);addr.className='bk-footer-map';}
 const whatsapp=wa||column.querySelector('a[href*="wa.me/"]')||document.createElement('a');
 whatsapp.className='bk-footer-whatsapp';whatsapp.href='https://wa.me/905424204906';whatsapp.target='_blank';whatsapp.rel='noopener noreferrer';whatsapp.setAttribute('aria-label','WhatsApp +90 542 420 49 06');
 const label=document.createElement('span'),number=document.createElement('strong');label.textContent='WhatsApp:';number.textContent='+90 542 420 49 06';number.dir='ltr';whatsapp.replaceChildren(label,number);mail.after(whatsapp);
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
   const label=document.createElement('label');label.textContent=t[key]+(key==='message'?'':' *');const input=document.createElement(type==='textarea'?'textarea':'input');
   input.name=key;input.required=key!=='message';input.maxLength=max;input.autocomplete=auto;if(type!=='textarea')input.type=type;else{input.rows=4;label.className='full'}
   if(type==='tel'||type==='email')input.dir='ltr';if(type==='email')label.classList.add('full');label.append(input);formFields.push(label);
  }
  const subj=document.createElement('input');subj.type='hidden';subj.name='subject';subj.value=t.subject;
  f.replaceChildren(...[title,...formFields,subj,consent,submit,status].filter(Boolean));if(submit)submit.classList.add('full');if(status)status.classList.add('full');
  bkInternationalFields(f,f.elements.country,f.elements.phone,f.elements.email,f.elements.message,lang);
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

function bkCloseFooterMenus(){document.querySelectorAll('[data-bk-foot-open="1"]').forEach(w=>{w.dataset.bkFootOpen='0';w.querySelector(':scope > button')?.setAttribute('aria-expanded','false');const d=w.querySelector(':scope > .bk-foot-flyout');if(d)d.hidden=true})}
document.addEventListener('click',e=>{if(!e.target.closest?.('.bk-foot-nav')||e.target.closest?.('.bk-foot-nav a'))bkCloseFooterMenus()});
window.addEventListener('hashchange',bkCloseFooterMenus);window.addEventListener('blur',bkCloseFooterMenus);window.addEventListener('resize',bkCloseFooterMenus,{passive:true});
function bkModernHeader(node,menu,top){
 const lang=node.lang||'tr',t=bkFieldLabels[lang],head=menu.closest('.head');
 const product=menu.querySelector('.bk-product-menu'),corporate=menu.querySelector(':scope > [data-bk-menu-host]:not(.bk-product-menu)');
 const home=menu.querySelector('[data-bk-nav=home]');
 menu.querySelector('[data-bk-nav=career]')?.remove();
 if(product&&corporate)menu.insertBefore(product,corporate);
 if(home&&product)menu.insertBefore(home,product);
 const langs=menu.querySelector('.langs');
 if(langs&&top){
  langs.classList.add('bk-top-languages');
  [...langs.querySelectorAll('a')].forEach((a,i)=>{a.setAttribute('aria-current',lang===['tr','en','ar'][i]?'page':'false');let label=a.querySelector('.v3-lang-text');if(!label){label=document.createElement('span');label.className='v3-lang-text';a.append(label)}label.textContent=['TR','EN','عربي'][i];if(i===2){label.lang='ar';label.dir='rtl';a.setAttribute('aria-label','العربية');a.lang='ar'}});
  top.append(langs);
 }
 if(top&&head){const wrapper=document.createElement('div');wrapper.className='bk-sticky-header';top.before(wrapper);wrapper.append(top,head);bkMoveHeaderContacts(node,top)}
 const corpButton=corporate?.querySelector('.bk-disclosure-button');if(corpButton){for(const n of [...corpButton.childNodes])if(n.nodeType===3)n.textContent=n.textContent.replace(/[▾▼⌄]/g,'').trim();const caret=document.createElement('i');caret.className='bk-product-caret';caret.setAttribute('aria-hidden','true');corpButton.append(caret)}
 const drop=product?.querySelector('.drop');
 if(!drop)return;
 const links=[...drop.querySelectorAll(':scope>a')];
 if(!links.length)return;
 const categoryKeys=links.map(a=>bkCategoryPhoto(a.hash));
 const mega=document.createElement('div');mega.className='bk-mega';const left=document.createElement('div');left.className='bk-mega-left';const right=document.createElement('div');right.className='bk-mega-right';
 const makeSub=(href,label,i)=>{const a=document.createElement('a');a.href=href;a.textContent=label;a.dataset.bkSubgroup=i;return a};
 const menuKey=(el,key,role,shared=false)=>{el.dataset.bkEditKey=(shared?'all':lang)+':mega.'+key+'.'+role;return el};
 const notifyMenu=()=>document.dispatchEvent(new CustomEvent('bk:menu-rendered',{detail:{page:node}}));
 let selected=-1;
 const select=(index)=>{
  if(index<0||index>=links.length||selected===index)return;selected=index;
  const a=links[index],key=categoryKeys[index];
  for(const [i,row] of [...left.children].entries())row.classList.toggle('bk-mega-active',i===index);
  const img=document.createElement('img');img.loading='lazy';img.src=bkCategoryCardPhoto(key);img.alt='';img.decoding='async';menuKey(img,key,'photo',true);
  let imageRole='photo';const showPhoto=(role,src)=>{if(imageRole===role)return;imageRole=role;menuKey(img,key,role,true);img.style.removeProperty('object-fit');img.alt='';img.src=src;notifyMenu()};
  const title=menuKey(document.createElement('h3'),key,'title');title.textContent=a.textContent.trim();
  const all=menuKey(document.createElement('a'),key,'all');all.href=a.getAttribute('href');all.textContent=t.all+' →';all.className='bk-mega-all';
  const list=document.createElement('div');list.className='bk-mega-subs';
  const names=key==='poultry'?t.groups:key==='ruminant'?t.ruminants:[];
  names.forEach((name,i)=>{const sub=menuKey(makeSub(a.getAttribute('href'),name,i),key,'sub.'+i);if(key==='poultry'&&bkPoultryImages[i]){const set=()=>showPhoto('sub.'+i+'.photo',bkCategoryDetailPhoto(bkPoultryImages[i]));const reset=()=>{if(!document.body.classList.contains('bk-pick'))showPhoto('photo',bkCategoryCardPhoto(key))};sub.addEventListener('pointerenter',set);sub.addEventListener('focus',set);sub.addEventListener('pointerleave',reset);sub.addEventListener('blur',reset)}list.append(sub)});
  right.replaceChildren(img,title,list,all);notifyMenu();
 };
 links.forEach((a,i)=>{const key=categoryKeys[i];menuKey(a,key,'link');const row=document.createElement('div');row.className='bk-mega-row';const button=document.createElement('button');button.type='button';button.textContent='›';button.setAttribute('aria-label',t.show+': '+a.textContent.trim());button.addEventListener('click',()=>{if(selected===i&&document.body.classList.contains('bk-pick'))selected=-1;select(i)});row.append(a,button);row.addEventListener('pointerenter',()=>{if(bkDesktopNav())select(i)});row.addEventListener('focusin',()=>select(i));left.append(row)});
 node._bkSelectMega=key=>select(categoryKeys.indexOf(key));
 mega.append(left,right);drop.replaceChildren(mega);drop.classList.add('bk-mega-drop');select(0);
 // Footer flyouts: the text navigates, the arrow also supports touch and keyboard.
 const footer=[...node.querySelectorAll('footer .foot a')].find(a=>a.hash.slice(1)===bkProductOverview[lang]);
 if(footer){
  const host=document.createElement('div');host.className='bk-foot-nav';
  const panel=document.createElement('div');panel.className='bk-foot-flyout';panel.id=node.id+'-foot-products';
  const toggle=(wrapper,anchor,drop)=>{
   const button=document.createElement('button');button.type='button';button.className='bk-foot-arrow';button.textContent='›';
   button.setAttribute('aria-label',t.show+': '+anchor.textContent.trim());button.setAttribute('aria-controls',drop.id);button.setAttribute('aria-expanded','false');
   wrapper.dataset.bkFootOpen='0';drop.hidden=true;
   const set=open=>{wrapper.dataset.bkFootOpen=open?'1':'0';button.setAttribute('aria-expanded',String(open));drop.hidden=!open;if(!open)drop.querySelectorAll('[data-bk-foot-open="1"]').forEach(w=>{w.dataset.bkFootOpen='0';w.querySelector(':scope > button')?.setAttribute('aria-expanded','false');const d=w.querySelector(':scope > .bk-foot-flyout');if(d)d.hidden=true})};
   const hover=e=>bkDesktopNav()&&e.pointerType!=='touch';
   wrapper.addEventListener('pointerenter',e=>{if(hover(e))set(true)});
   wrapper.addEventListener('pointerleave',e=>{if(hover(e))set(false)});
   wrapper.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))set(true)});
   wrapper.addEventListener('focusout',e=>{if(!wrapper.contains(e.relatedTarget)&&!wrapper.matches(':hover'))set(false)});
   button.addEventListener('click',e=>{if(bkDesktopNav()&&e.detail>0)set(true);else set(wrapper.dataset.bkFootOpen!=='1')});
   wrapper.addEventListener('keydown',e=>{if(e.key==='Escape'&&wrapper.dataset.bkFootOpen==='1'){e.stopPropagation();set(false);button.focus()}});
   wrapper.append(anchor,button,drop);
  };
  footer.before(host);
  for(const [i,a] of links.entries()){
   const item=a.cloneNode(true);item.removeAttribute('data-bk-edit-key');const key=categoryKeys[i],names=key==='poultry'?t.groups:key==='ruminant'?t.ruminants:[];
   if(!names.length){panel.append(item);continue}
   const row=document.createElement('div');row.className='bk-foot-row';const nested=document.createElement('div');nested.className='bk-foot-flyout bk-foot-nested';nested.id=node.id+'-foot-sub-'+i;
   names.forEach((g,j)=>nested.append(makeSub(a.getAttribute('href'),g,j)));
   toggle(row,item,nested);panel.append(row)
  }
  toggle(host,footer,panel)
 }
}
function bkModernCategoryCards(node){
 const lang=node.lang||'tr';if(node.id!==bkProductOverview[lang])return;
 for(const card of node.querySelectorAll('.homegrid .cat')){
  const key=bkCardPhoto[card.dataset.v4Scene];if(!key)continue;
  const a=card.querySelector(':scope>a'),img=a?.querySelector('img');if(!img)continue;
  img.src=bkCategoryCardPhoto(key);img.removeAttribute('data-img');img.removeAttribute('data-shared-src');img.loading='lazy';img.decoding='async';img.style.setProperty('content','normal','important');card.classList.add('bk-photo-card');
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
  phone.classList.add('bk-top-whatsapp');phone.href='https://wa.me/905424204906';phone.target='_blank';phone.rel='noopener noreferrer';phone.title='WhatsApp +90 542 420 49 06';phone.setAttribute('aria-label',phone.title);
  phone.replaceChildren(make('phone'),document.createTextNode('WhatsApp +90 542 420 49 06'));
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

function bkPromoteCategoryLinks(node){
 const lang=node.lang||'tr';if(node.id!==(location.hash.slice(1)||'sayfa-giris')||node.id!==bkProductOverview[lang]&&!['sayfa-giris','sayfa-en--home','sayfa-ar--home'].includes(node.id))return;
 let meta={};try{meta=JSON.parse(document.getElementById('bk-primary-meta')?.textContent||'{}')}catch{}
 for(const a of node.querySelectorAll('main a[href^="#sayfa-"]')){const id=a.hash.slice(1),entry=meta[id];if(!id.includes('category--')||!entry?.canonical)continue;a.dataset.bkPublicRoute=id;a.href=new URL(entry.canonical).pathname;}
}

// Public liquid product CTAs have real HTTP destinations. Keep each image anchor
// as the original hash identity used by the catalogue renderer and visual editor.
function bkPromoteLiquidLinks(node){
 if(node.id!==(location.hash.slice(1)||'sayfa-giris'))return;
 const lang=node.lang||'tr',isLiquidList=node.id===bkLiquidId(lang),isLiquidDetail=!!bkLiquidRecord(node.id)&&!!node.querySelector('.detail');
 if(!isLiquidList&&!isLiquidDetail)return;
 let meta={};try{meta=JSON.parse(document.getElementById('bk-primary-meta')?.textContent||'{}')}catch{}
 for(const a of node.querySelectorAll('main .card a.btn[href^="#sayfa-"]')){
  const id=a.hash.slice(1),entry=meta[id];if(!bkLiquidRecord(id)||!entry?.canonical)continue;
  a.dataset.bkPublicRoute=id;a.href=new URL(entry.canonical).pathname;
 }
 if(isLiquidDetail&&meta[node.id]){
  for(const a of node.querySelectorAll('main .crumb a[href^="#sayfa-"]')){
   const id=a.hash.slice(1),entry=meta[id];if(!entry?.canonical||id!==bkProductOverview[lang]&&id!==bkLiquidId(lang))continue;
   a.dataset.bkPublicRoute=id;a.href=new URL(entry.canonical).pathname;
  }
 }
}


function bkRevisePage(node){
 if(!node?.querySelector('main')||node.dataset.bkRevisionApplied==='1')return;
 node.dataset.bkRevisionApplied='1';
 const lang=node.lang||'tr',prefix=bkLangPrefix(lang),liquid=bkLiquidId(lang),isLiquid=node.id===liquid,raw=node.id===bkRawId(lang);
 if(node.id==='sayfa-hakkimizda'){const a=node.querySelector('.corp-actions > a.corp-btn[href="#sayfa-katalog"]');if(a?.textContent.trim()==='KATALOG')a.textContent='Katalog';}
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
 bkPromoteCategoryLinks(node);
 bkExperience(node);
 // Keep the main Birtox pack and the one canonical liquid Birvit Amino record.
 for(const card of node.querySelectorAll('main .card')){
  const id=card.querySelector('a[href^="#sayfa-"]')?.hash.slice(1);
  if(bkRetiredProduct(id)||(!isLiquid&&bkBirvitProduct(id))){card.remove();continue;}
  if(id?.endsWith('--birvit-amino-5'))bkRevPhoto(card.querySelector('.pic img'),bkAminoPhoto,'BİRVİT AMINO');
  if(id?.endsWith('--salcatch'))bkRevPhoto(card.querySelector('.pic img'),'assets/9ec943bf670ca9b789e2.webp',lang==='ar'?'بيرميكس سالكاتش':'BIRMIX Salcatch');
  const rawIndex=bkRawAtlasIndex(id);
  if(rawIndex>=0){let pic=card.querySelector('.pic');if(!pic){pic=document.createElement('div');pic.className='pic';card.prepend(pic);}let link=pic.querySelector('a');if(!link){link=document.createElement('a');link.href='#'+id;pic.append(link);}link.replaceChildren(bkRawSwatch(rawIndex,card.querySelector('h3')?.textContent.trim()||''));card.classList.remove('noimg');}
 }
 if(isLiquid){
  node.classList.add('bk-liquid-list');
  const adek=prefix+'diger-yem-katki--birvit-adek-2',list=node.querySelector('.seo-group .cards');
  if(list&&!list.querySelector('a[href="#'+adek+'"]')){
   const card=document.createElement('article');card.className='card liquid-card';card.dataset.theme='molecule';
   const pic=document.createElement('div');pic.className='pic';const a=document.createElement('a');a.href='#'+adek;
   const placeholder=list.querySelector('.bottle-placeholder');if(placeholder){const im=placeholder.cloneNode(true);im.alt=bkLiquidName(bkLiquidRecord(adek),lang);a.append(im);}
   pic.append(a);const info=document.createElement('div'),h=document.createElement('h3'),btn=document.createElement('a');
   h.textContent=bkLiquidName(bkLiquidRecord(adek),lang);btn.className='btn';btn.href='#'+adek;btn.textContent={tr:'Ürünü İncele',en:'View Product',ar:'عرض المنتج'}[lang];info.append(h,btn);card.append(pic,info);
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
 if(node.id.endsWith('--salcatch'))bkRevPhoto(node.querySelector('.pack .frame img'),'assets/9ec943bf670ca9b789e2.webp',lang==='ar'?'بيرميكس سالكاتش':'BIRMIX Salcatch');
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
 bkModernDetail(node);
 bkPromoteLiquidLinks(node);
 const related=node.querySelector('.related');if(related&&!related.querySelector('.card'))related.hidden=true;
}

// Prioritize only the current viewport; do not fetch every hidden route or card at once.
function bkPrioritizeImages(){
 const page=document.getElementById(bkTarget());if(!page||!page.querySelector('main'))return;
 let high=0;const height=innerHeight||800,width=innerWidth||1200;
 for(const img of page.querySelectorAll('header img, main img')){
  const rect=img.getBoundingClientRect(),near=rect.width>0&&rect.height>0&&rect.bottom>0&&rect.top<height+200&&rect.right>0&&rect.left<width;
  img.decoding='async';
  if(near){img.loading='eager';if(high<4&&rect.width*rect.height>3000){img.fetchPriority='high';high++}}
  else if(!img.complete)img.loading='lazy';
 }
}
window.bkPrioritizeImages=bkPrioritizeImages;
let bkImagePriorityFrame=0;
function bkScheduleImagePriority(){if(bkImagePriorityFrame)return;bkImagePriorityFrame=requestAnimationFrame(()=>{bkImagePriorityFrame=0;bkPrioritizeImages()})}
window.addEventListener('hashchange',bkScheduleImagePriority);
document.addEventListener('bk:menu-rendered',bkScheduleImagePriority);
function bkMount(id){
 const node=document.getElementById(id),row=bkPages[id];
 if(!node||!row)return;
 if(node.querySelector('main')){bkRevisePage(node);bkPrepareGlobalReach();return;}
 const [h,links,body,f]=row;let i=0;
 node.innerHTML=bkShared[h].replaceAll('BKID-nav',id+'-nav').replace(/#BKLANG/g,()=>'#'+links[i++])+body+bkShared[f];
 bkRevisePage(node);
 bkPrepareGlobalReach();
 if(node.dataset.corpPage==='press'){
  const grid=node.querySelector('.corp-press-grid'),copy={
   tr:['8. Tavukçuluk ve Teknolojileri İhtisas Fuarı','Birsen Kimya fuar görüntüleri.'],
   en:['8th Poultry and Technologies Exhibition','Birsen Kimya at the exhibition.'],
   ar:['المعرض الثامن للدواجن وتقنياتها','لقطات من مشاركة بيرسن كيميا في المعرض.']
  }[node.lang];
  if(grid&&copy&&!grid.querySelector('.bk-fair-video')){
   const article=grid.querySelector('[data-corp-asset="press-expo"]')?.closest('.corp-press-card')||document.createElement('article');article.classList.add('corp-press-card','bk-fair-video');
   article.replaceChildren();
   const poster=document.createElement('img');poster.src='assets/fuar-8.webp?v=20261228cover1';poster.alt=copy[0];poster.loading='lazy';poster.decoding='async';
   const info=document.createElement('div'),title=document.createElement('h2'),desc=document.createElement('p'),btn=document.createElement('a');
   title.textContent=copy[0];desc.textContent=copy[1];btn.className='corp-btn';btn.href='assets/fuar-8.mp4';btn.dataset.bkLocalVideo='1';btn.dataset.videoTitle=copy[0];btn.textContent={tr:'Videoyu izle',en:'Watch video',ar:'شاهد الفيديو'}[node.lang]||'Videoyu izle';btn.setAttribute('aria-haspopup','dialog');btn.target='_blank';btn.rel='noopener noreferrer';
   info.append(title,desc,btn);article.append(poster,info);if(!article.isConnected)grid.append(article);
  }
  // Additional company press recordings; load only the covers until play is requested.
  if(grid&&!grid.querySelector('[data-bk-press-additions]')){
   const lang=node.lang||'tr';
   const labels={
    tr:['11. Tavukçuluk Fuarı – 1. Video','11. Tavukçuluk Fuarı – 2. Video','Birsen Kimya – Ekonomi Sahnesi','11. Tavukçuluk Fuarı görüntüleri.','Ekonomi Sahnesi video kaydı.','Videoyu izle'],
    en:['11th Poultry Exhibition – Video 1','11th Poultry Exhibition – Video 2','Birsen Kimya – Ekonomi Sahnesi','Footage from the 11th Poultry Exhibition.','Ekonomi Sahnesi video recording.','Watch video'],
    ar:['المعرض الحادي عشر للدواجن – الفيديو الأول','المعرض الحادي عشر للدواجن – الفيديو الثاني','بيرسن كيميا – المشهد الاقتصادي','لقطات من المعرض الحادي عشر للدواجن.','تسجيل فيديو لبرنامج المشهد الاقتصادي.','شاهد الفيديو']
   }[lang];
   const entries=[
    {title:labels[0],description:labels[3],poster:'assets/fuar-11-a.webp',url:'assets/fuar-11-a.mp4',local:true},
    {title:labels[1],description:labels[3],poster:'assets/fuar-11-b.webp',url:'assets/fuar-11-b.mp4',local:true},
    {title:labels[2],description:labels[4],poster:'assets/film-economy-cover.webp?v=20261228cover1',url:'https://www.youtube.com/watch?v=IghaqtoGWaU',local:false}
   ];
   for(const item of entries){
    const card=document.createElement('article');card.className='corp-press-card';card.dataset.bkPressAdditions='1';
    const image=document.createElement('img');image.src=item.poster;image.alt=item.title;image.loading='lazy';image.decoding='async';if(!item.local)image.onerror=()=>{image.onerror=null;image.src='assets/film-interview.webp'};
    const info=document.createElement('div'),heading=document.createElement('h2'),description=document.createElement('p'),link=document.createElement('a');
    heading.textContent=item.title;description.textContent=item.description;link.className='corp-btn';link.href=item.url;link.target='_blank';link.rel='noopener noreferrer';link.textContent=labels[5];link.dataset.videoTitle=item.title;link.setAttribute('aria-haspopup','dialog');
    if(item.local){link.dataset.bkLocalVideo='1';link.dataset.videoPoster=item.poster}
    info.append(heading,description,link);card.append(image,info);grid.append(card);
   }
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
  const p=fetch(new URL('routes-v19/'+id+'.json'+(["sayfa-hakkimizda","sayfa-en--hakkimizda","sayfa-ar--hakkimizda"].includes(id)?"?v=20261228about4":["sayfa-giris","sayfa-en--home","sayfa-ar--home"].includes(id)?"?v=20261227gr7pin":["sayfa-basinda-biz","sayfa-en--basinda-biz","sayfa-ar--basinda-biz"].includes(id)?"?v=20261228nigeria26":id==="sayfa-en--home"?"?v=20261225case1":["sayfa-ar--balik-yem-katki--birmix-301","sayfa-ar--buyukbas-kucukbas-yem-katki--birmix-sut-premiks","sayfa-ar--buyukbas-yem-katki-yeni--besi","sayfa-ar--category--fish-feed-additives","sayfa-ar--category--liquid","sayfa-ar--category--other-feed-additives","sayfa-ar--category--poultry-feed-additives","sayfa-ar--category--raw-materials","sayfa-ar--category--ruminant-feed-additives","sayfa-ar--diger-yem-katki--birbind-2","sayfa-ar--diger-yem-katki--birtox","sayfa-ar--diger-yem-katki--birvit-adek-2","sayfa-ar--diger-yem-katki--birvit-amino-4","sayfa-ar--diger-yem-katki--birzim-multi-1000","sayfa-ar--diger-yem-katki--birzim-multi-1000-2","sayfa-ar--diger-yem-katki--birzim-phos-500-2","sayfa-ar--diger-yem-katki--birzim-phos-5000-2","sayfa-ar--diger-yem-katki--liver-tonic","sayfa-ar--diger-yem-katki--marshall-tox","sayfa-ar--diger-yem-katki--probir","sayfa-ar--diger-yem-katki--salcatch","sayfa-ar--diger-yem-katki--st-bir","sayfa-ar--hakkimizda","sayfa-ar--ham-maddeler--bakir-sulfat","sayfa-ar--ham-maddeler--biotin","sayfa-ar--ham-maddeler--cinko-oksit","sayfa-ar--ham-maddeler--demir-oksit","sayfa-ar--ham-maddeler--demir-sulfat","sayfa-ar--ham-maddeler--folik-asit","sayfa-ar--ham-maddeler--iyot","sayfa-ar--ham-maddeler--magnezyum-oksit","sayfa-ar--ham-maddeler--mangan-oksit","sayfa-ar--ham-maddeler--mangan-sulfat","sayfa-ar--ham-maddeler--niasin","sayfa-ar--ham-maddeler--pantotenik-asit","sayfa-ar--ham-maddeler--selenyum","sayfa-ar--ham-maddeler--vitamin-a","sayfa-ar--ham-maddeler--vitamin-b1-thiamin","sayfa-ar--ham-maddeler--vitamin-b12","sayfa-ar--ham-maddeler--vitamin-b2-riboflavin","sayfa-ar--ham-maddeler--vitamin-b6","sayfa-ar--ham-maddeler--vitamin-c","sayfa-ar--ham-maddeler--vitamin-d","sayfa-ar--ham-maddeler--vitamin-e","sayfa-ar--ham-maddeler--vitamin-k","sayfa-ar--home","sayfa-ar--iletisim","sayfa-ar--kanatli-yem-katki--birmix-102","sayfa-ar--kanatli-yem-katki--birmix-103","sayfa-ar--kanatli-yem-katki--birmix-201-202","sayfa-ar--kanatli-yem-katki-yeni--birmix-layer-baslatma-premiks","sayfa-ar--kanatli-yem-katki-yeni--birmix-layer-bitirme-premiks","sayfa-ar--kanatli-yem-katki-yeni--birmix-layer-buyutme-premiksi","sayfa-ar--kanatli-yem-katki-yeni--broiler1","sayfa-ar--kanatli-yem-katki-yeni--broiler2","sayfa-ar--kanatli-yem-katki-yeni--broiler3","sayfa-ar--kanatli-yem-katki-yeni--broilerbreeder","sayfa-ar--kanatli-yem-katki-yeni--layerbreeder","sayfa-ar--politikalar","sayfa-ar--products","sayfa-ar--sivi-yeni--biracidplus","sayfa-ar--sivi-yeni--birboost","sayfa-ar--sivi-yeni--bircid","sayfa-ar--sivi-yeni--birheat","sayfa-ar--sivi-yeni--birliv","sayfa-ar--sivi-yeni--birment","sayfa-ar--sivi-yeni--birment-plus","sayfa-ar--sivi-yeni--birsamin","sayfa-ar--sivi-yeni--birvit-ad3e","sayfa-ar--sivi-yeni--birvit-amino-5","sayfa-ar--sivi-yeni--birvit-b-complex","sayfa-ar--sivi-yeni--birvit-c","sayfa-ar--sivi-yeni--birvit-e-sel","sayfa-ar--sivi-yeni--broment","sayfa-ar--sivi-yeni--electro-super","sayfa-ar--sivi-yeni--garlibir","sayfa-ar--sivi-yeni--megacholine","sayfa-ar--sivi-yeni--probir-2","sayfa-ar--sivi-yeni--stbir","sayfa-balik-yem-katki--birmix-301","sayfa-buyukbas-kucukbas-yem-katki--birmix-sut-premiks","sayfa-buyukbas-yem-katki-yeni--besi","sayfa-category--balik-yem-katki","sayfa-category--buyukbas-kucukbas-yem-katki","sayfa-category--diger-yem-katki","sayfa-category--ham-maddeler","sayfa-category--kanatli-yem-katki","sayfa-category--liquid","sayfa-diger-yem-katki--birbind-2","sayfa-diger-yem-katki--birtox","sayfa-diger-yem-katki--birvit-adek-2","sayfa-diger-yem-katki--birvit-amino-4","sayfa-diger-yem-katki--birzim-multi-1000","sayfa-diger-yem-katki--birzim-multi-1000-2","sayfa-diger-yem-katki--birzim-phos-500-2","sayfa-diger-yem-katki--birzim-phos-5000-2","sayfa-diger-yem-katki--liver-tonic","sayfa-diger-yem-katki--marshall-tox","sayfa-diger-yem-katki--probir","sayfa-diger-yem-katki--salcatch","sayfa-diger-yem-katki--st-bir","sayfa-en--balik-yem-katki--birmix-301","sayfa-en--buyukbas-kucukbas-yem-katki--birmix-sut-premiks","sayfa-en--buyukbas-yem-katki-yeni--besi","sayfa-en--category--fish-feed-additives","sayfa-en--category--liquid","sayfa-en--category--other-feed-additives","sayfa-en--category--poultry-feed-additives","sayfa-en--category--raw-materials","sayfa-en--category--ruminant-feed-additives","sayfa-en--diger-yem-katki--birbind-2","sayfa-en--diger-yem-katki--birtox","sayfa-en--diger-yem-katki--birvit-adek-2","sayfa-en--diger-yem-katki--birvit-amino-4","sayfa-en--diger-yem-katki--birzim-multi-1000","sayfa-en--diger-yem-katki--birzim-multi-1000-2","sayfa-en--diger-yem-katki--birzim-phos-500-2","sayfa-en--diger-yem-katki--birzim-phos-5000-2","sayfa-en--diger-yem-katki--liver-tonic","sayfa-en--diger-yem-katki--marshall-tox","sayfa-en--diger-yem-katki--probir","sayfa-en--diger-yem-katki--salcatch","sayfa-en--diger-yem-katki--st-bir","sayfa-en--hakkimizda","sayfa-en--ham-maddeler--bakir-sulfat","sayfa-en--ham-maddeler--biotin","sayfa-en--ham-maddeler--cinko-oksit","sayfa-en--ham-maddeler--demir-oksit","sayfa-en--ham-maddeler--demir-sulfat","sayfa-en--ham-maddeler--folik-asit","sayfa-en--ham-maddeler--iyot","sayfa-en--ham-maddeler--magnezyum-oksit","sayfa-en--ham-maddeler--mangan-oksit","sayfa-en--ham-maddeler--mangan-sulfat","sayfa-en--ham-maddeler--niasin","sayfa-en--ham-maddeler--pantotenik-asit","sayfa-en--ham-maddeler--selenyum","sayfa-en--ham-maddeler--vitamin-a","sayfa-en--ham-maddeler--vitamin-b1-thiamin","sayfa-en--ham-maddeler--vitamin-b12","sayfa-en--ham-maddeler--vitamin-b2-riboflavin","sayfa-en--ham-maddeler--vitamin-b6","sayfa-en--ham-maddeler--vitamin-c","sayfa-en--ham-maddeler--vitamin-d","sayfa-en--ham-maddeler--vitamin-e","sayfa-en--ham-maddeler--vitamin-k","sayfa-en--home","sayfa-en--iletisim","sayfa-en--kanatli-yem-katki--birmix-102","sayfa-en--kanatli-yem-katki--birmix-103","sayfa-en--kanatli-yem-katki--birmix-201-202","sayfa-en--kanatli-yem-katki-yeni--birmix-layer-baslatma-premiks","sayfa-en--kanatli-yem-katki-yeni--birmix-layer-bitirme-premiks","sayfa-en--kanatli-yem-katki-yeni--birmix-layer-buyutme-premiksi","sayfa-en--kanatli-yem-katki-yeni--broiler1","sayfa-en--kanatli-yem-katki-yeni--broiler2","sayfa-en--kanatli-yem-katki-yeni--broiler3","sayfa-en--kanatli-yem-katki-yeni--broilerbreeder","sayfa-en--kanatli-yem-katki-yeni--layerbreeder","sayfa-en--politikalar","sayfa-en--sivi-yeni--biracidplus","sayfa-en--sivi-yeni--birboost","sayfa-en--sivi-yeni--bircid","sayfa-en--sivi-yeni--birheat","sayfa-en--sivi-yeni--birliv","sayfa-en--sivi-yeni--birment","sayfa-en--sivi-yeni--birment-plus","sayfa-en--sivi-yeni--birsamin","sayfa-en--sivi-yeni--birvit-ad3e","sayfa-en--sivi-yeni--birvit-amino-5","sayfa-en--sivi-yeni--birvit-b-complex","sayfa-en--sivi-yeni--birvit-c","sayfa-en--sivi-yeni--birvit-e-sel","sayfa-en--sivi-yeni--broment","sayfa-en--sivi-yeni--electro-super","sayfa-en--sivi-yeni--garlibir","sayfa-en--sivi-yeni--megacholine","sayfa-en--sivi-yeni--probir-2","sayfa-en--sivi-yeni--stbir","sayfa-hakkimizda","sayfa-kanatli-yem-katki--birmix-102","sayfa-kanatli-yem-katki--birmix-103","sayfa-kanatli-yem-katki--birmix-201-202","sayfa-kanatli-yem-katki-yeni--birmix-layer-baslatma-premiks","sayfa-kanatli-yem-katki-yeni--birmix-layer-bitirme-premiks","sayfa-kanatli-yem-katki-yeni--birmix-layer-buyutme-premiksi","sayfa-kanatli-yem-katki-yeni--broiler1","sayfa-kanatli-yem-katki-yeni--broiler2","sayfa-kanatli-yem-katki-yeni--broiler3","sayfa-kanatli-yem-katki-yeni--broilerbreeder","sayfa-kanatli-yem-katki-yeni--layerbreeder","sayfa-politikalar","sayfa-sivi-yeni--biracidplus","sayfa-sivi-yeni--birboost","sayfa-sivi-yeni--bircid","sayfa-sivi-yeni--birheat","sayfa-sivi-yeni--birliv","sayfa-sivi-yeni--birment","sayfa-sivi-yeni--birment-plus","sayfa-sivi-yeni--birsamin","sayfa-sivi-yeni--birvit-ad3e","sayfa-sivi-yeni--birvit-amino-5","sayfa-sivi-yeni--birvit-b-complex","sayfa-sivi-yeni--birvit-c","sayfa-sivi-yeni--birvit-e-sel","sayfa-sivi-yeni--broment","sayfa-sivi-yeni--electro-super","sayfa-sivi-yeni--garlibir","sayfa-sivi-yeni--megacholine","sayfa-sivi-yeni--probir-2","sayfa-sivi-yeni--stbir","sayfa-urunler"].includes(id)?'?v=20261224r8':/--home$/.test(id)?'?v=20261223a':/--katalog$|^sayfa-katalog$/.test(id)?'?v=20261221e':/category--(?:diger-yem-katki|other-feed-additives)$/.test(id)?'?v=20261221f':/category--(?:ham-maddeler|raw-materials)$/.test(id)?'?v=20261221h':''),bkRoot),{signal:AbortSignal.timeout(15000)}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()}).then(row=>{if(!Array.isArray(row)||row.length<4||row.length>5)throw Error('Invalid page');bkPages[id]=row.slice(0,4);if(row.length===5&&id===bkRawId(document.getElementById(id)?.lang||'tr'))for(const [key,record] of Object.entries(row[4]||{})){if(bkRawProduct(key)&&Array.isArray(record)&&record.length===4&&document.getElementById(key)&&!bkPages[key])bkPages[key]=record;}}).finally(()=>bkRouteRequests.delete(id));
  bkRouteRequests.set(id,p)
 }
 return bkRouteRequests.get(id);
}
async function bkEnsure(id){await bkLoad(id);bkMount(id)}
// Core corporate pages are independently versioned. The bulk catalogue can lag
// behind direct routes, so mounting bulk HTML must never replace current routes.
// Turkish home is embedded in index.html and has no standalone route JSON.
const bkCanonicalCorporateRoutes=Object.freeze([
 'sayfa-basinda-biz','sayfa-en--basinda-biz','sayfa-ar--basinda-biz',
 'sayfa-hakkimizda','sayfa-en--hakkimizda','sayfa-ar--hakkimizda',
 'sayfa-en--home','sayfa-ar--home',
 'sayfa-urunler','sayfa-en--products','sayfa-ar--products',
 'sayfa-iletisim','sayfa-en--iletisim','sayfa-ar--iletisim',
 'sayfa-kariyer','sayfa-en--kariyer','sayfa-ar--kariyer',
 'sayfa-katalog','sayfa-en--katalog','sayfa-ar--katalog',
 'sayfa-sertifikalar','sayfa-en--sertifikalar','sayfa-ar--sertifikalar',
 'sayfa-politikalar','sayfa-en--politikalar','sayfa-ar--politikalar',
 'sayfa-yasal-bilgiler','sayfa-en--yasal-bilgiler','sayfa-ar--yasal-bilgiler'
]);
async function bkEnsureAll(){
 // Parse the public bulk catalogue as JSON; never execute downloaded code.
 bkFullPromise??=fetch(new URL('pages-data.js?v=20261227gr7pin-ribbon1',bkRoot),{signal:AbortSignal.timeout(25000)}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.text()}).then(async text=>{
  const prefix='const [bkShared,bkPages]=',end=text.indexOf(';\n\nfunction bkMount');
  if(!text.startsWith(prefix)||end<0)throw Error('Invalid catalogue data');
  const [,records]=JSON.parse(text.slice(prefix.length,end));
  if(!records||typeof records!=='object'||Array.isArray(records))throw Error('Invalid catalogue records');
  const currentIds=bkCanonicalCorporateRoutes.filter(id=>document.getElementById(id));
  const canonicalIds=new Set(currentIds);
  const mounted=id=>!!document.getElementById(id)?.querySelector('main');
  const validRow=row=>Array.isArray(row)&&row.length===4&&Number.isInteger(row[0])&&Array.isArray(row[1])&&typeof row[2]==='string'&&Number.isInteger(row[3]);
  const pending=currentIds.filter(id=>!mounted(id)&&!validRow(bkPages[id]));
  // A malformed previous direct response must be retried, not treated as ready.
  for(const id of pending)if(Object.hasOwn(bkPages,id))delete bkPages[id];
  const failed=[];
  // Reuse the normal per-route loader (including cache keys and in-flight
  // requests), bounded to six concurrent requests. Only runs on bulk hydration.
  for(let n=0;n<pending.length;n+=6){
   const batch=pending.slice(n,n+6);
   const outcomes=await Promise.allSettled(batch.map(id=>bkLoad(id)));
   outcomes.forEach((out,i)=>{
    const id=batch[i],row=bkPages[id];
    if(out.status==='rejected'||(!mounted(id)&&!validRow(row))){
     if(!mounted(id)&&!validRow(row))delete bkPages[id];
     failed.push(id);
    }
   });
  }
  // Fail visibly and retryably: never substitute an old corporate record when
  // its current direct route could not be loaded.
  if(failed.length)throw Error('Güncel kurumsal sayfalar yüklenemedi: '+failed.join(', ')+'. Yeniden deneyin.');
  if(document.getElementById('sayfa-giris')&&!document.getElementById('sayfa-giris').querySelector('main'))throw Error('Güncel Türkçe ana sayfa yüklenemedi. Yeniden deneyin.');
  for(const [id,row] of Object.entries(records)){
   if(Object.hasOwn(bkPages,id))continue; // already fetched direct route wins
   if(canonicalIds.has(id))continue; // already mounted current core; do not use bulk
   bkPages[id]=row;
  }
  bkAll();
 }).catch(e=>{bkFullPromise=null;throw e});
 await bkFullPromise;
}
function bkRouteLocale(id=bkTarget()){
 const detected=document.getElementById(id)?.lang||(/^sayfa-en--/.test(id)?'en':/^sayfa-ar--/.test(id)?'ar':'tr');
 const lang=['tr','en','ar'].includes(detected)?detected:'tr';
 return {lang,...{
  tr:{loading:'Yükleniyor…',error:'Sayfa yüklenemedi. Lütfen tekrar deneyin.'},
  en:{loading:'Loading…',error:'Page unavailable. Please retry.'},
  ar:{loading:'جارٍ التحميل…',error:'تعذر تحميل الصفحة. يرجى المحاولة مرة أخرى.'}
 }[lang]};
}
function bkRouteError(id){alert(bkRouteLocale(id).error)}
function bkLoading(show,hold=false,id=bkTarget()){
 let el=document.getElementById('bk-route-loading');
 if(show&&!el){el=document.createElement('div');el.id='bk-route-loading';el.role='status';document.body.append(el)}
 if(el){if(show){const t=bkRouteLocale(id);el.lang=t.lang;el.dir=t.lang==='ar'?'rtl':'ltr';el.textContent=t.loading}el.hidden=!show;el.classList.toggle('bk-route-progress',hold)}
}
function bkReleaseRoute(){document.querySelectorAll('.bk-route-hold').forEach(n=>n.classList.remove('bk-route-hold'));bkLoading(false)}
let bkNavigation=0,bkLastPage='sayfa-giris',bkBooted=false,bkPendingHash='',bkClickTicket=0;
document.addEventListener('click',e=>{
 const a=e.target.closest?.('a[href^="#sayfa-"],a[data-bk-public-route]');if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.target==='_blank'||document.body.classList.contains('bk-pick'))return;
 const id=bkCanonicalProduct(a.dataset.bkPublicRoute||a.hash.slice(1)),ticket=++bkClickTicket;
 // Entry pages use clean public paths; normal SPA navigation resumes at the root without reload.
 if(location.pathname!==bkRoot.pathname){
  if(id===bkTarget()){e.preventDefault();return}
  history.replaceState(history.state,'',bkRoot.pathname+location.search+location.hash);
 }

 if(!bkBooted){e.preventDefault();e.stopImmediatePropagation();bkPendingHash='#'+id;bkLoad(id).catch(()=>{});return}
 const node=document.getElementById(id);if(!node)return;
 if(node.querySelector('main')){bkReleaseRoute();if(a.dataset.bkPublicRoute){e.preventDefault();location.hash=id}return}
 if(bkPages[id]){bkMount(id);bkReleaseRoute();if(a.dataset.bkPublicRoute){e.preventDefault();location.hash=id}return;}
 e.preventDefault();
 // Keep the current page interactive until the new route is ready.
 bkLoading(true,true,id);
 bkEnsure(id).then(()=>{if(ticket!==bkClickTicket)return;bkReleaseRoute();if(location.hash!=='#'+id)location.hash=id})
 .catch(()=>{if(ticket===bkClickTicket){bkReleaseRoute();bkRouteError(bkLastPage||id)}});
},true);
window.addEventListener('hashchange',e=>{
 ++bkClickTicket;
 document.querySelectorAll('.screen .menu details[open]').forEach(d=>{d.open=false});
 const id=bkTarget(),canonical=bkCanonicalProduct(id);if(canonical!==id){e.stopImmediatePropagation();location.replace('#'+canonical);return;}
 const node=document.getElementById(id),ticket=++bkNavigation;
 if(!node||node.querySelector('main')||!id.startsWith('sayfa-')){if(node?.querySelector('main')){bkLastPage=id;bkPromoteCategoryLinks(node);bkPromoteLiquidLinks(node);bkPrepareGlobalReach()}bkReleaseRoute();return}
 if(bkPages[id]){bkMount(id);bkLastPage=id;bkReleaseRoute();return}
 e.stopImmediatePropagation();
 const previous=document.getElementById(bkLastPage);if(bkBooted&&previous?.querySelector('main'))previous.classList.add('bk-route-hold');
 bkLoading(true,!!previous?.classList.contains('bk-route-hold'));
 bkEnsure(id).then(()=>{if(ticket===bkNavigation&&bkTarget()===id){bkLastPage=id;bkReleaseRoute();if(bkBooted)window.dispatchEvent(new HashChangeEvent('hashchange'))}}).catch(()=>{if(ticket===bkNavigation){bkReleaseRoute();location.hash=bkLastPage;bkRouteError(bkLastPage||id)}})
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
 const scripts=[['script-00.js?v=17f'],['script-01.js?v=17b'],['language-scroll.js?v=2'],['script-02.js?v=17b'],['script-03.js?v=20261225newshero4-cover1','birsen-corporate-functionality'],['script-04.js?v=17b','birsen-shared-images'],['script-06.js?v=20261228admin1','birsen-v3-admin'],['motion.js?v=20261228namereview1'],['public-enhance.js?v=40'],['public-site-check.js?v=20261228backdrop1'],['public-analytics.js?v=20261228backdrop1']];
 if(bkTarget()!=='sayfa-giris'&&bkTarget()!=='site-yonetim')bkLoading(true);
 try{await bkEnsure(bkTarget());if(bkTarget().startsWith('sayfa-'))await bkEnsure(bkTarget())}catch{location.hash='sayfa-giris'}
 bkLoading(false);bkLastPage=bkTarget().startsWith('sayfa-')?bkTarget():'sayfa-giris';
 const reqs=scripts.map(([src,id])=>new Promise((ok,fail)=>{const s=document.createElement('script');s.async=false;s.src=src;if(id)s.id=id;s.onload=ok;s.onerror=fail;document.head.append(s)}));
 try{await Promise.all(reqs.slice(0,2));bkBooted=true;if(bkPendingHash&&location.hash!==bkPendingHash)location.hash=bkPendingHash;else bkWarmNav();}catch(e){console.warn('Website core initialization incomplete',e)}
 Promise.allSettled(reqs).then(results=>{if(results.some(r=>r.status==='rejected'))console.warn('Some optional website features did not initialize');if(results[scripts.findIndex(([src])=>src.startsWith('script-06.js'))]?.status==='rejected')window.bkFinishPublication?.();});
})();
