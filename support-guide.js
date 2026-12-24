/* Phase 1: local-only catalogue guide and deterministic FAQ. No model, storage,
   telemetry, third-party requests, or visitor data submission. */
(()=>{
'use strict';
const LANGS=['tr','en','ar'],WA='https://wa.me/905424204906';
const C={
 poultry:{tr:['Kanatlı Yem Katkıları','/urunler/kanatli-yem-katkilari/','sayfa-category--kanatli-yem-katki'],en:['Poultry Feed Additives','/en/products/poultry-feed-additives/','sayfa-en--category--poultry-feed-additives'],ar:['إضافات أعلاف الدواجن','/ar/products/poultry-feed-additives/','sayfa-ar--category--poultry-feed-additives'],image:'category-journey-poultry-card-v1.webp'},
 fish:{tr:['Balık Yem Katkıları','/urunler/balik-yem-katkilari/','sayfa-category--balik-yem-katki'],en:['Fish Feed Additives','/en/products/fish-feed-additives/','sayfa-en--category--fish-feed-additives'],ar:['إضافات أعلاف الأسماك','/ar/products/fish-feed-additives/','sayfa-ar--category--fish-feed-additives'],image:'category-journey-fish-card-v1.webp'},
 ruminant:{tr:['Büyükbaş – Küçükbaş Yem Katkıları','/urunler/buyukbas-kucukbas-yem-katkilari/','sayfa-category--buyukbas-kucukbas-yem-katki'],en:['Ruminant Feed Additives','/en/products/ruminant-feed-additives/','sayfa-en--category--ruminant-feed-additives'],ar:['إضافات أعلاف المجترات','/ar/products/ruminant-feed-additives/','sayfa-ar--category--ruminant-feed-additives'],image:'category-journey-ruminant-card-v1.webp'},
 liquid:{tr:['Sıvı Ürünler','/urunler/sivi-urunler/','sayfa-category--liquid'],en:['Liquid Feed Additives','/en/products/liquid-feed-additives/','sayfa-en--category--liquid'],ar:['إضافات الأعلاف السائلة','/ar/products/liquid-feed-additives/','sayfa-ar--category--liquid'],image:'category-journey-liquid-card-v1.webp'},
 other:{tr:['Diğer Yem Katkıları','/urunler/diger-yem-katkilari/','sayfa-category--diger-yem-katki'],en:['Other Feed Additives','/en/products/other-feed-additives/','sayfa-en--category--other-feed-additives'],ar:['إضافات الأعلاف الأخرى','/ar/products/other-feed-additives/','sayfa-ar--category--other-feed-additives'],image:'category-card-other-v1.webp'},
 raw:{tr:['Hammaddeler','/urunler/hammaddeler/','sayfa-category--ham-maddeler'],en:['Feed Raw Materials','/en/products/raw-materials/','sayfa-en--category--raw-materials'],ar:['المواد الخام للأعلاف','/ar/products/raw-materials/','sayfa-ar--category--raw-materials'],image:'category-journey-raw-card-v1.webp'}
};
const ROUTES={
 catalogue:{tr:['/katalog/','sayfa-katalog'],en:['/en/catalog/','sayfa-en--katalog'],ar:['/ar/catalog/','sayfa-ar--katalog']},
 contact:{tr:['/iletisim/','sayfa-iletisim'],en:['/en/contact/','sayfa-en--iletisim'],ar:['/ar/contact/','sayfa-ar--iletisim']}
};
const STAGES={poultry:['broiler','layer','breeder','general'],cattle:['beef','dairy','general'],small:['production','general'],fish:['production','general']};
const SPECIES={poultry:'poultry',cattle:'ruminant',small:'ruminant',fish:'fish'};
const GOALS=['premix','liquid','other','raw'];
const TEXT={
 tr:{
  title:'Birsen Destek',guide:'Ürün rehberi',chat:'Otomatik destek',human:'Teknik ekibe ulaşın',back:'Destek seçenekleri',close:'Kapat',intro:'Ürün gruplarını keşfedin veya teknik ekibe ulaşın.',
  guideDesc:'Hayvan türü, üretim dönemi ve ürün grubuna göre katalogda yol gösterir.',chatDesc:'Mevcut katalog ve sık sorulan konular için otomatik rehber.',humanDesc:'WhatsApp üzerinden şirket ekibine kendiniz yazabilirsiniz.',
  animal:'1. Hayvan türü',stage:'2. Üretim dönemi',goal:'3. Aradığınız ürün grubu',selectAll:'Sonucu görmek için üç seçimi tamamlayın.',result:'İlgili katalog grubu',view:'Ürün grubunu incele',technical:'Teknik ekibe danış',
  careful:'Bu rehber yalnızca mevcut katalog kategorilerini gösterir. Kullanım, doz ve teknik uygunluk için uzmanınıza danışın.',catalogue:'Kataloğu aç',contact:'Genel iletişim sayfası',
  greeting:'Merhaba! Ürün gruplarını bulmanıza, kataloğa veya şirket ekibine ulaşmanıza yardımcı olabilirim.',placeholder:'Ürün grubu veya sorunuzu yazın…',noPII:'Kişisel bilgi yazmayın. Mesajınız bu sayfadan gönderilmez veya kaydedilmez.',send:'Soruyu göster',
  technicalAnswer:'Kullanım miktarı, özel koşullar ve teknik uygunluk için teknik ekibimize danışmanız gerekir. Bu otomatik rehber doz, teşhis veya reçete önermez.',
  catalogAnswer:'Geçerli ürün grupları ve ürün bilgileri için sitedeki kataloğu inceleyebilirsiniz.',contactAnswer:'Teklif ve iletişim için mevcut şirket iletişim kanallarını kullanabilirsiniz.',
  ambiguous:'Bu soruyla güvenilir bir ürün grubu belirleyemedim. Ürün rehberinden seçim yapabilir veya teknik ekibe danışabilirsiniz.',categoryAnswer:'İlgili olabilecek mevcut katalog kategorisi:',quickCatalog:'Katalog nerede?',quickTechnical:'Teknik bir sorum var',
  humanText:'Gerçek teknik ekiple görüşmek için teknik destek WhatsApp hattını açın. Mesajı siz gönderirsiniz; canlı temsilci durumu veya yanıt süresi garanti edilmez.',
  wa:'WhatsApp’ta teknik ekibe yaz',callback:'Geri arama isteği',callbackText:'Geri arama hakkında bilgi almak için WhatsApp’ta hazır bir mesaj açılır. Numaranızı veya kişisel bilgilerinizi bu site toplamaz, mesajı göndermek sizin seçiminizdir.',
  callbackAction:'WhatsApp’ta geri arama isteğini aç',callbackMessage:'Merhaba, teknik ekibinizle görüşmek için geri arama talebi hakkında bilgi almak istiyorum.',
  animals:{poultry:'Kanatlı',cattle:'Büyükbaş',small:'Küçükbaş',fish:'Balık'},
  stages:{broiler:'Etlik piliç',layer:'Yumurtacı tavuk',breeder:'Damızlık',beef:'Besi',dairy:'Süt',production:'Yetiştiricilik',general:'Genel / emin değilim'},
  goals:{premix:'Premiksler',liquid:'Sıvı ürünler',other:'Diğer katkılar',raw:'Hammaddeler'},
  groups:{broiler:'Etlik Piliç Premiksleri',layer:'Yumurtacı Tavuk Premiksleri',breeder:'Damızlık Premiksleri'}
 },
 en:{
  title:'Birsen Support',guide:'Product guide',chat:'Automated support',human:'Contact the technical team',back:'Support options',close:'Close',intro:'Explore product categories or reach the technical team.',
  guideDesc:'Browse the catalogue by animal type, production stage and product group.',chatDesc:'Automated guidance for catalogue categories and common questions.',humanDesc:'Write to the company team yourself via WhatsApp.',
  animal:'1. Animal type',stage:'2. Production stage',goal:'3. Product group of interest',selectAll:'Complete all three selections to see a result.',result:'Relevant catalogue category',view:'Explore the product group',technical:'Consult the technical team',
  careful:'This guide shows existing catalogue categories only. Consult a specialist for use, dosage and technical suitability.',catalogue:'Open catalogue',contact:'General contact page',
  greeting:'Hello! I can help you find catalogue categories or contact the company team.',placeholder:'Type a product group or question…',noPII:'Do not enter personal information. Your message is not sent or stored by this page.',send:'Show question',
  technicalAnswer:'Contact our technical team for dosage, specific conditions and technical suitability. This automated guide does not provide dosage, diagnoses or prescriptions.',
  catalogAnswer:'View current product groups and product information in the site catalogue.',contactAnswer:'Use the existing company contact channels for quotations and enquiries.',
  ambiguous:'I could not identify a reliable catalogue category from this question. Use the product guide or consult the technical team.',categoryAnswer:'A potentially relevant existing catalogue category:',quickCatalog:'Where is the catalogue?',quickTechnical:'I have a technical question',
  humanText:'Open the technical team’s WhatsApp contact to reach the team. You send the message yourself; agent availability and response times are not guaranteed.',
  wa:'Write to the technical team on WhatsApp',callback:'Callback enquiry',callbackText:'Open a prepared WhatsApp message to ask about a callback. This site does not collect your number or personal details; you decide whether to send the message.',
  callbackAction:'Open callback enquiry in WhatsApp',callbackMessage:'Hello, I would like to ask about a callback to speak with your technical team.',
  animals:{poultry:'Poultry',cattle:'Cattle',small:'Small ruminants',fish:'Fish'},
  stages:{broiler:'Broiler',layer:'Layer',breeder:'Breeder',beef:'Beef',dairy:'Dairy',production:'Production',general:'General / not sure'},
  goals:{premix:'Premixes',liquid:'Liquid products',other:'Other additives',raw:'Raw materials'},
  groups:{broiler:'Broiler premixes',layer:'Layer premixes',breeder:'Breeder premixes'}
 },
 ar:{
  title:'دعم بيرسن',guide:'دليل المنتجات',chat:'الدعم الآلي',human:'التواصل مع الفريق الفني',back:'خيارات الدعم',close:'إغلاق',intro:'استكشف مجموعات المنتجات أو تواصل مع الفريق الفني.',
  guideDesc:'تصفح الكتالوج حسب نوع الحيوان ومرحلة الإنتاج ومجموعة المنتجات.',chatDesc:'إرشاد آلي لفئات الكتالوج والأسئلة الشائعة.',humanDesc:'يمكنك مراسلة فريق الشركة بنفسك عبر واتساب.',
  animal:'١. نوع الحيوان',stage:'٢. مرحلة الإنتاج',goal:'٣. مجموعة المنتجات المطلوبة',selectAll:'أكمل الخيارات الثلاثة لعرض النتيجة.',result:'فئة الكتالوج ذات الصلة',view:'استكشف مجموعة المنتجات',technical:'استشر الفريق الفني',
  careful:'يعرض هذا الدليل فئات الكتالوج الحالية فقط. استشر مختصًا بشأن الاستخدام والجرعة والملاءمة الفنية.',catalogue:'افتح الكتالوج',contact:'صفحة التواصل العامة',
  greeting:'مرحبًا! يمكنني مساعدتك في العثور على فئات الكتالوج أو التواصل مع فريق الشركة.',placeholder:'اكتب مجموعة المنتجات أو سؤالك…',noPII:'لا تدخل معلومات شخصية. لا ترسل هذه الصفحة رسالتك ولا تخزنها.',send:'اعرض السؤال',
  technicalAnswer:'تواصل مع الفريق الفني بشأن الجرعات والظروف الخاصة والملاءمة الفنية. لا يقدم هذا الدليل الآلي تشخيصًا أو جرعات أو وصفات.',
  catalogAnswer:'استعرض مجموعات المنتجات ومعلوماتها الحالية في كتالوج الموقع.',contactAnswer:'استخدم قنوات التواصل الحالية مع الشركة لطلب عرض السعر والاستفسارات.',
  ambiguous:'لم أتمكن من تحديد فئة كتالوج موثوقة من هذا السؤال. استخدم دليل المنتجات أو استشر الفريق الفني.',categoryAnswer:'فئة موجودة في الكتالوج قد تكون ذات صلة:',quickCatalog:'أين الكتالوج؟',quickTechnical:'لدي سؤال فني',
  humanText:'افتح جهة اتصال الدعم الفني على واتساب للتواصل مع الفريق الفني. أنت ترسل الرسالة بنفسك؛ لا نضمن توفر ممثل أو مدة الرد.',
  wa:'راسل الفريق الفني عبر واتساب',callback:'استفسار عن معاودة الاتصال',callbackText:'افتح رسالة واتساب جاهزة للاستفسار عن معاودة الاتصال. لا يجمع هذا الموقع رقمك أو بياناتك الشخصية؛ أنت تقرر متابعة الإرسال.',
  callbackAction:'افتح استفسار معاودة الاتصال في واتساب',callbackMessage:'مرحبًا، أود الاستفسار عن إمكانية معاودة الاتصال للتحدث مع فريقكم الفني.',
  animals:{poultry:'الدواجن',cattle:'الأبقار',small:'المجترات الصغيرة',fish:'الأسماك'},
  stages:{broiler:'دجاج التسمين',layer:'الدجاج البياض',breeder:'الأمهات',beef:'التسمين',dairy:'إنتاج الحليب',production:'التربية',general:'عام / لست متأكدًا'},
  goals:{premix:'البريميكس',liquid:'المنتجات السائلة',other:'إضافات أخرى',raw:'المواد الخام'},
  groups:{broiler:'بريميكس دجاج التسمين',layer:'بريميكس الدجاج البياض',breeder:'بريميكس الأمهات'}
 }
};
const normalized=value=>String(value||'').normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f]/g,'').toLowerCase().replace(/ı/g,'i').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').trim();
const words={
 technical:['doz','dose','dosage','formul','recete','prescription','treatment','tedavi','hastalik','disease','diagnos','teknik','technical','guvenli','safety','جرعة','جرعات','علاج','تشخيص','وصفة','مرض','فني','استخدام','use rate'],
 contact:['teklif','fiyat','quote','price','contact','iletisim','whatsapp','اتصال','تواصل','عرض سعر','سعر','واتساب'],
 catalogue:['katalog','catalog','كتالوج','دليل المنتجات'],
 raw:['hammadde','raw material','raw materials','المواد الخام','مواد خام'],
 liquid:['sivi','liquid','سائل','سائلة'],
 other:['diger katki','diger yem katkilari','other additives','other feed additives','اضافات اخرى','اضافات الاعلاف الاخرى'],
 poultry:['kanatli','etlik','pilic','tavuk','yumurtaci','broiler','layer','breeder','poultry','chicken','دواجن','دجاج','بياض','امهات'],
 ruminant:['buyukbas','kucukbas','besi','sut','inek','cattle','dairy','beef','ruminant','sheep','goat','مجترات','ابقار','ابقار','حليب','اغنام','ماعز'],
 fish:['balik','fish','aquaculture','اسماك','سمك']
};
const contains=(value,list)=>list.some(word=>value.includes(normalized(word)));
// Weight/rate or application queries must reach a person, not a catalogue recommendation.
function dosageIntent(value){
 const asks=/(?:how much|how many|\bkac\b|ne kadar|كم|هل\s*اضيف)/u.test(value);
 const unit=/(?:\b(?:kg|g|mg|ml|litre|liter|ton|tonne|kilogram|gram)s?\b|كغ|كجم|كيلوغرام|كيلو|غرام|جرام|مل|لتر|طن)/u.test(value);
 const rate=/(?:\/\s*(?:ton|tonne|kg|l\b|1000|طن|كغ|كجم|لتر)|\bper\s|\beach\s|لكل|في كل|basina)/u.test(value);
 const apply=/(?:\b(?:add|mix|include|apply|kullan\w*|ekle\w*|karistir\w*)\b|اضيف|اضف|خلط|استخدم)/u.test(value);
 const numeric=/[0-9\u0660-\u0669\u06f0-\u06f9]/u.test(value);
 const price=contains(value,['price','cost','quote','fiyat','ucret','tutar','سعر','تكلفة']);
 if(price&&!apply)return false;
 return (asks&&(rate||unit||apply))||(apply&&(unit||rate))||(numeric&&unit&&rate);
}
function classify(query){
 const value=normalized(query);
 if(!value)return {kind:'unknown'};
 // Technical/medical questions never receive a product or dose recommendation.
 if(contains(value,words.technical)||dosageIntent(value))return {kind:'technical'};
 if(contains(value,words.contact))return {kind:'contact'};
 if(contains(value,words.catalogue))return {kind:'catalogue'};
 const kinds=['raw','liquid','other'].filter(k=>contains(value,words[k]));
 if(kinds.length===1)return {kind:'category',key:kinds[0]};
 if(kinds.length>1)return {kind:'unknown'};
 const animals=['poultry','ruminant','fish'].filter(k=>contains(value,words[k]));
 return animals.length===1?{kind:'category',key:animals[0]}:{kind:'unknown'};
}
function guideKey(selection){
 const {animal,stage,goal}=selection;
 if(!Object.prototype.hasOwnProperty.call(SPECIES,animal)||!STAGES[animal].includes(stage)||!GOALS.includes(goal))return null;
 return goal==='premix'?SPECIES[animal]:goal;
}
const element=(tag,cls='',text='')=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
let dialog,opener,lang='tr',mode='menu',selection={animal:null,stage:null,goal:null},question='',answer=null;
const label=()=>TEXT[lang];
function button(text,cls,fn){const b=element('button',cls,text);b.type='button';b.addEventListener('click',fn);return b}
function publicLink(text,route,cls='bk-sg-primary'){
 const a=element('a',cls,text);a.href=route[0];a.dataset.bkPublicRoute=route[1];a.addEventListener('click',e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey)closeGuide()});return a;
}
function whatsapp(text,callback=false){
 const a=element('a','bk-sg-whatsapp',text);
 // User-authorized technical team contact; callback text is fixed, never visitor input.
 a.href=WA+(callback?'?text='+encodeURIComponent(label().callbackMessage):'');a.target='_blank';a.rel='noopener noreferrer';return a;
}
function render(){
 if(!dialog)return;
 const t=label();dialog.lang=lang;dialog.dir=lang==='ar'?'rtl':'ltr';dialog.dataset.mode=mode;
 const shell=element('div','bk-sg-shell'),head=element('header','bk-sg-head'),title=element('h2','bk-sg-title',mode==='menu'?t.title:mode==='guide'?t.guide:mode==='chat'?t.chat:t.human);title.id='bk-support-title';
 const x=button('×','bk-sg-close',closeGuide);x.setAttribute('aria-label',t.close);head.append(title,x);shell.append(head);
 if(mode!=='menu'){const back=button(t.back,'bk-sg-back',()=>{mode='menu';render();focusHeading()});shell.append(back)}
 const content=element('div','bk-sg-body');
 if(mode==='menu'){
  content.append(element('p','bk-sg-lead',t.intro));
  for(const [id,name,desc] of [['guide',t.guide,t.guideDesc],['chat',t.chat,t.chatDesc],['human',t.human,t.humanDesc]]){
   const card=button('','bk-sg-option',()=>{mode=id;render();focusHeading()});card.append(element('strong','',name),element('span','',desc));content.append(card);
  }
 }else if(mode==='guide'){
  const layout=element('div','bk-sg-guide'),choices=element('div','bk-sg-choices');
  function group(title,key,options){
   const field=element('fieldset','bk-sg-field'),legend=element('legend','',title),chips=element('div','bk-sg-chips');field.append(legend,chips);
   for(const [value,name] of options){
    const b=button(name,'bk-sg-chip',()=>{if(key==='animal'&&selection.animal!==value)selection.stage=null;selection[key]=value;render();dialog.querySelector('[data-choice="'+key+'-'+value+'"]')?.focus()});
    b.dataset.choice=key+'-'+value;b.setAttribute('aria-pressed',String(selection[key]===value));chips.append(b)
   }
   choices.append(field);
  }
  group(t.animal,'animal',Object.entries(t.animals));
  group(t.stage,'stage',(STAGES[selection.animal]||[]).map(k=>[k,t.stages[k]]));
  group(t.goal,'goal',GOALS.map(k=>[k,t.goals[k]]));
  choices.append(element('p','bk-sg-note',t.careful));
  const result=element('section','bk-sg-result');result.setAttribute('aria-live','polite');const key=guideKey(selection);
  if(key){
   const category=C[key][lang],pic=element('img','bk-sg-photo');pic.src=new URL('assets/'+C[key].image,document.baseURI).href;pic.alt='';pic.loading='lazy';pic.decoding='async';result.append(pic,element('p','bk-sg-eyebrow',t.result),element('h3','',category[0]));
   if(key==='poultry'&&selection.goal==='premix'&&t.groups[selection.stage])result.append(element('p','bk-sg-subtitle',t.groups[selection.stage]));
   result.append(publicLink(t.view,[category[1],category[2]]),button(t.technical,'bk-sg-secondary',()=>{mode='human';render();focusHeading()}));
  }else result.append(element('p','bk-sg-lead',t.selectAll));
  layout.append(choices,result);content.append(layout);
 }else if(mode==='chat'){
  content.append(element('p','bk-sg-bubble',t.greeting));
  const quick=element('div','bk-sg-chips');
  const answerQuick=(q,a)=>{question=q;answer=a;render();dialog.querySelector('#bk-support-question')?.focus()};
  quick.append(button(t.quickCatalog,'bk-sg-chip',()=>answerQuick(t.quickCatalog,{kind:'catalogue'})),button(t.quickTechnical,'bk-sg-chip',()=>answerQuick(t.quickTechnical,{kind:'technical'})),button(t.guide,'bk-sg-chip',()=>{mode='guide';render();focusHeading()}));content.append(quick);
  const thread=element('div','bk-sg-thread');thread.setAttribute('aria-live','polite');
  if(question){
   // Visitor text is displayed only as text, never markup, logs, URLs, or network payload.
   thread.append(element('p','bk-sg-bubble bk-sg-user',question));
   const a=answer||{kind:'unknown'};
   if(a.kind==='category'){
    const category=C[a.key][lang];thread.append(element('p','bk-sg-bubble',t.categoryAnswer+' '+category[0]),publicLink(t.view,[category[1],category[2]]));
   }else{
    const message={technical:t.technicalAnswer,catalogue:t.catalogAnswer,contact:t.contactAnswer,unknown:t.ambiguous}[a.kind]||t.ambiguous;thread.append(element('p','bk-sg-bubble',message));
    if(a.kind==='catalogue')thread.append(publicLink(t.catalogue,ROUTES.catalogue[lang]));
    if(a.kind==='contact')thread.append(publicLink(t.contact,ROUTES.contact[lang]));
   }
  }
  content.append(thread);
  const form=element('form','bk-sg-input-row');const input=element('input','bk-sg-input');input.id='bk-support-question';input.type='text';input.maxLength=160;input.autocomplete='off';input.placeholder=t.placeholder;input.setAttribute('aria-label',t.placeholder);
  const send=element('button','bk-sg-send',t.send);send.type='submit';form.append(input,send);form.addEventListener('submit',e=>{e.preventDefault();const q=input.value.trim().slice(0,160);if(!q)return;question=q;answer=classify(q);render();dialog.querySelector('#bk-support-question')?.focus()});content.append(form,element('p','bk-sg-note',t.noPII),button(t.technical,'bk-sg-secondary',()=>{mode='human';render();focusHeading()}));
 }else{
  content.append(element('p','bk-sg-lead',t.humanText),whatsapp(t.wa),publicLink(t.contact,ROUTES.contact[lang],'bk-sg-secondary'),element('h3','bk-sg-section-title',t.callback),element('p','bk-sg-lead',t.callbackText),whatsapp(t.callbackAction,true));
 }
 shell.append(content);dialog.replaceChildren(shell);
}
function focusHeading(){const h=dialog?.querySelector('#bk-support-title');if(h){h.tabIndex=-1;h.focus()}}
function allowed(){return !['bk-admin-mode','bk-tools','bk-pick'].some(c=>document.body.classList.contains(c))&&location.hash!=='#site-yonetim'}
function ensureDialog(){
 if(dialog)return;
 dialog=element('dialog','bk-support-dialog');dialog.id='bk-support-dialog';dialog.setAttribute('aria-labelledby','bk-support-title');
 dialog.addEventListener('click',e=>{if(e.target===dialog)closeGuide()});
 dialog.addEventListener('close',()=>{
  // Abandon local typed text and choices when the visitor closes or navigates away.
  question='';answer=null;selection={animal:null,stage:null,goal:null};mode='menu';dialog.replaceChildren();
  if(opener?.isConnected){opener.setAttribute('aria-expanded','false');if(allowed())opener.focus()}
  opener=null;
 });
 document.body.append(dialog);
}
function openGuide(trigger,locale){
 if(!allowed())return;
 ensureDialog();if(dialog.open)return;opener=trigger;lang=LANGS.includes(locale)?locale:'tr';mode='menu';selection={animal:null,stage:null,goal:null};question='';answer=null;
 render();dialog.showModal();trigger?.setAttribute('aria-expanded','true');trigger?.setAttribute('aria-controls','bk-support-dialog');focusHeading();
}
function closeGuide(){if(dialog?.open)dialog.close()}
window.BK_SUPPORT=Object.freeze({open:openGuide,close:closeGuide});
})();
