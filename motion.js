// Public Turnstile sitekey. The secret is stored only on the server.
const BK_TURNSTILE_SITEKEY='0x4AAAAAAHFxsSTTIQXq0J9U';
let bkTurnstileApiPromise;
const bkSubmissionIds=new WeakMap();
function bkTurnstileApi(){
 if(window.turnstile)return Promise.resolve(window.turnstile);
 if(!bkTurnstileApiPromise)bkTurnstileApiPromise=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  script.async=true;const fail=()=>{clearTimeout(timer);script.remove();reject(Error('verification unavailable'))};
  const timer=setTimeout(fail,15000);script.onerror=fail;
  script.onload=()=>{clearTimeout(timer);if(window.turnstile)resolve(window.turnstile);else fail()};
  document.head.append(script);
 }).catch(error=>{bkTurnstileApiPromise=null;throw error});
 return bkTurnstileApiPromise;
}
const bkCaptchaWords={
 tr:{wait:'Güvenlik doğrulaması yapılıyor…',retry:'Güvenlik doğrulaması tamamlanamadı. Lütfen yeniden gönderin.',cancel:'İptal'},
 en:{wait:'Performing security verification…',retry:'Security verification could not be completed. Please send again.',cancel:'Cancel'},
 ar:{wait:'جارٍ إجراء التحقق الأمني…',retry:'تعذر إكمال التحقق الأمني. يرجى الإرسال مرة أخرى.',cancel:'إلغاء'}
};
function bkCaptchaText(lang){return bkCaptchaWords[lang]||bkCaptchaWords.en}
async function bkVerifiedSubmit(form,out,data){
 const words=bkCaptchaText(data.fields.lang);out.textContent=words.wait;
 if(BK_TURNSTILE_SITEKEY.startsWith('REPLACE_'))throw Error('verification unavailable');
 const snapshot=JSON.stringify(Array.from(new FormData(form)));
 const signature=JSON.stringify(data);let submission=bkSubmissionIds.get(form);
 if(!submission||submission.signature!==signature){submission={signature,id:crypto.randomUUID()};bkSubmissionIds.set(form,submission)}
 const api=await bkTurnstileApi();
 if(!form.isConnected)throw Error('verification failed');
 const host=document.createElement('div');host.style.cssText='grid-column:1/-1;width:100%;max-width:100%;min-width:0;';
 const widget=document.createElement('div');widget.style.cssText='width:100%;max-width:100%;min-width:0;';
 const cancel=document.createElement('button');cancel.type='button';cancel.textContent='× '+words.cancel;
 cancel.style.cssText='display:none;align-items:center;justify-content:center;gap:6px;width:auto;min-width:100px;min-height:38px;margin:8px 0 0;padding:8px 15px;border:1px solid #c7dbe7;border-radius:8px;background:#f2f7fb;color:#234b68;box-shadow:none;font-family:inherit;font-size:13px;font-weight:600;line-height:1.25;letter-spacing:0;text-transform:none;cursor:pointer;';
 const revealCancel=setTimeout(()=>{cancel.style.display='inline-flex'},650);
 host.append(widget,cancel);out.before(host);
 let id,timer,settled=false;
 try{
  const token=await new Promise((resolve,reject)=>{
   const finish=(error,value)=>{if(settled)return;settled=true;clearTimeout(timer);error?reject(Error(error)):resolve(value)};
   timer=setTimeout(()=>finish('verification failed'),90000);
   cancel.addEventListener('click',()=>finish('verification failed'),{once:true});
   id=api.render(widget,{sitekey:BK_TURNSTILE_SITEKEY,action:data.kind,language:data.fields.lang||'auto',size:'flexible',appearance:'interaction-only','response-field':false,callback:token=>finish(null,token),'error-callback':()=>{finish('verification failed');return true},'expired-callback':()=>finish('verification failed'),'timeout-callback':()=>finish('verification failed')});
   if(!id)finish('verification unavailable');
  });
  clearTimeout(revealCancel);cancel.style.display='none';
  if(!form.isConnected||snapshot!==JSON.stringify(Array.from(new FormData(form))))throw Error('verification failed');
  out.textContent=({tr:'Gönderiliyor…',en:'Sending…',ar:'جارٍ الإرسال…'})[data.fields.lang]||'Sending…';
  const res=await fetch('https://aebwgrzsqijqhwcvuxta.supabase.co/functions/v1/website-submit-verified',{method:'POST',headers:{apikey:'sb_publishable_tEaodDKPbLR9-R1Q_r4L2A_0bkbMzrG','Content-Type':'application/json'},body:JSON.stringify({...data,token,request_id:submission.id}),signal:AbortSignal.timeout(20000)});
  const result=await res.json().catch(()=>null);if(!res.ok||result?.message!=='received')throw Error(result?.message||'submission unavailable');bkSubmissionIds.delete(form);return result;
 }finally{clearTimeout(timer);clearTimeout(revealCancel);if(id)try{api.remove(id)}catch{}host.remove()}
}
// A name is not an identity test. Only clear format errors block; a rare
// mixed-case ASCII pattern receives a one-time, dismissible review prompt.
const bkNameReview=new WeakMap();
function bkNameConcern(value,required=false){
 const raw=String(value??''),name=raw.trim();
 if(/\p{Cc}/u.test(raw))return 'invalid';
 if(!name)return required?'invalid':'';
 if(Array.from(name).length>180||!/\p{L}/u.test(name))return 'invalid';
 if(!/^[A-Za-z]{18,}$/.test(name))return '';
 const upper=(name.match(/[A-Z]/g)||[]).length,lower=name.length-upper;
 let changes=0;for(let i=1;i<name.length;i++)if(/[A-Z]/.test(name[i])!==/[A-Z]/.test(name[i-1]))changes++;
 return upper>=6&&lower>=6&&changes>=Math.ceil((name.length-1)*.48)?'review':'';
}
function bkCheckPublicNames(form,lang,out,inputs=Array.from(form.elements).filter(el=>el.matches('input:not([type=hidden])')&&['name','first','last'].includes(el.name))){
 const words={
  tr:{invalid:'Lütfen adınızı kontrol edin. Adınız en az bir harf içermeli ve 180 karakteri geçmemelidir.',review:'Lütfen adınızı kontrol edin. Doğruysa yeniden gönder düğmesine basabilirsiniz.'},
  en:{invalid:'Please check your name. It must contain at least one letter and no more than 180 characters.',review:'Please check your name. If it is correct, press Send again.'},
  ar:{invalid:'يرجى التحقق من اسمك. يجب أن يحتوي على حرف واحد على الأقل وألا يتجاوز 180 حرفًا.',review:'يرجى التحقق من اسمك. إذا كان صحيحًا، اضغط على إرسال مرة أخرى.'}
 }[lang]||{invalid:'Please check your name.',review:'Please check your name. If it is correct, press Send again.'};
 const checked=inputs.map(input=>({input,concern:bkNameConcern(input.value,input.required)}));
 const signature=JSON.stringify(inputs.map(input=>[input.name,input.value]));
 const invalid=checked.find(x=>x.concern==='invalid'),review=checked.find(x=>x.concern==='review');
 if(!invalid&&!review){bkNameReview.delete(form);return true}
 if(!invalid&&bkNameReview.get(form)===signature)return true;
 if(invalid)bkNameReview.delete(form);else bkNameReview.set(form,signature);
 const concern=invalid||review;
 out.hidden=false;out.style.setProperty('display','block','important');out.setAttribute('role','status');
 out.dataset.error=invalid?'true':'false';out.textContent=words[concern.concern];concern.input.focus();
 return false;
}
(()=>{
const films={factory:'5-WKWprksSY',interview:'afjIefGtAMY',group:'HWduPRK5S4M',expo:'Ad0k8LsGUws',economy:'IghaqtoGWaU'}
const url=id=>'https://www.youtube.com/watch?v='+id
const el=(tag,cls='',label='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=label;return e}
const dialog=el('dialog','bk-media'),close=el('button','bk-close','×'),content=el('div','bk-content')
close.type='button';close.onclick=()=>dialog.close();dialog.append(close,content);document.body.append(dialog)
dialog.onclose=()=>{++mediaTicket;const local=content.querySelector('video.bk-local-film');if(local){local.pause();local.removeAttribute('src');local.load()}content.replaceChildren();const opener=pressVideoOpener;pressVideoOpener=null;if(opener?.isConnected&&!opener.closest('.screen')?.hidden)opener.focus({preventScroll:true})}
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
const wa=el('a','bk-chat');wa.href='https://wa.me/905424204906';wa.target='_blank';wa.rel='noopener noreferrer';wa.title=wa.ariaLabel='WhatsApp +90 542 420 49 06';document.body.append(wa)
// Separate general WhatsApp and lazy product support; restore original placement if loading fails.
const supportLauncher=el('button','bk-support-launcher');supportLauncher.type='button';supportLauncher.setAttribute('aria-haspopup','dialog');supportLauncher.setAttribute('aria-expanded','false');
const supportNames={tr:['Birsen Destek','Yükleniyor…'],en:['Birsen Support','Loading…'],ar:['دعم بيرسن','جارٍ التحميل…']};
let supportLoad=null,supportLoading=false;
function supportLanguage(){const lang=activePage()?.lang;return Object.prototype.hasOwnProperty.call(supportNames,lang)?lang:'tr'}
function updateSupportLauncher(){
 const lang=supportLanguage();supportLauncher.lang=lang;supportLauncher.dir=lang==='ar'?'rtl':'ltr';
 wa.lang=lang;wa.dir=supportLauncher.dir;wa.title=wa.ariaLabel=({tr:'Genel WhatsApp',en:'General WhatsApp',ar:'واتساب العام'})[lang]+' +90 542 420 49 06';
 const text=supportNames[lang][supportLoading?1:0];supportLauncher.textContent=text;supportLauncher.setAttribute('aria-label',text);
}
function loadSupportGuide(){
 if(window.BK_SUPPORT)return Promise.resolve(window.BK_SUPPORT);
 if(supportLoad)return supportLoad;
 let css,script,deadline;
 const assets=Promise.all([
  new Promise((ok,fail)=>{css=el('link');css.rel='stylesheet';css.href='support-guide.css?v=9';css.onload=ok;css.onerror=fail;document.head.append(css)}),
  new Promise((ok,fail)=>{script=el('script');script.src='support-guide.js?v=10';script.onload=()=>window.BK_SUPPORT?ok(window.BK_SUPPORT):fail(Error('Support unavailable'));script.onerror=fail;document.head.append(script)})
 ]);
 supportLoad=Promise.race([assets,new Promise((_,fail)=>{deadline=setTimeout(()=>fail(Error('Support unavailable')),8000)})]).then(()=>window.BK_SUPPORT).catch(error=>{css?.remove();script?.remove();supportLoad=null;throw error}).finally(()=>clearTimeout(deadline));
 return supportLoad;
}
function supportAllowed(){return !['bk-admin-mode','bk-tools','bk-pick'].some(c=>document.body.classList.contains(c))&&location.hash!=='#site-yonetim'}
supportLauncher.addEventListener('click',async()=>{
 if(supportLoading||!supportAllowed())return;
 supportLoading=true;supportLauncher.setAttribute('aria-busy','true');updateSupportLauncher();
 try{const guide=await loadSupportGuide();if(supportAllowed())guide.open(supportLauncher,supportLanguage())}
 catch{
  // Fail closed: restore the original explicit WhatsApp link; do not open it automatically.
  supportLauncher.hidden=true;wa.hidden=false;wa.classList.remove('bk-support-general');if(supportAllowed())wa.focus();
 }finally{supportLoading=false;supportLauncher.removeAttribute('aria-busy');updateSupportLauncher()}
});
wa.hidden=false;wa.classList.add('bk-support-general');document.body.append(supportLauncher);updateSupportLauncher();

let legal,warmMedia=null,mediaTicket=0,videoConnectionReady=false;
let legalTranslations;
const legalSlugs=['kvkk','calisan-adayi-acik-riza-metni','calisan-adayi-aydinlatma-metni','gizlilik-ve-guvenlik','kullanim-sartlari-2','cerez-politikasi'];
const legalTrTitles={'kvkk':'KVKK Aydınlatma Metni','calisan-adayi-acik-riza-metni':'Çalışan Adayı Açık Rıza Metni','calisan-adayi-aydinlatma-metni':'Çalışan Adayı Aydınlatma Metni','gizlilik-ve-guvenlik':'Gizlilik ve Güvenlik','kullanim-sartlari-2':'Kullanım Sözleşmesi','cerez-politikasi':'Çerez Politikası'};
const legalCopy={
 tr:{title:'Yasal belge',loading:'Metin yükleniyor…',error:'Metin yüklenemedi.',open:'Belgeyi aç',close:'Kapat'},
 en:{title:'Legal document',loading:'Loading document…',error:'Unable to load document.',open:'Open document',close:'Close',note:'Translations are provided for reference. See the original Turkish text for the official wording.'},
 ar:{title:'المستند القانوني',loading:'جارٍ تحميل المستند…',error:'تعذر تحميل المستند.',open:'فتح المستند',close:'إغلاق',note:'الترجمات للاطلاع فقط. يرجى الرجوع إلى النص التركي الأصلي للصيغة الرسمية.'}
};
const legalLanguage=lang=>Object.prototype.hasOwnProperty.call(legalCopy,lang)?lang:'tr';
function legalSlug(a){
 let u;try{u=new URL(a.href,document.baseURI)}catch{return null}
 if(!['birsenkimya.com','www.birsenkimya.com'].includes(u.hostname))return null;
 const hit=/^\/(?:en\/|ar\/)?([a-z0-9-]+)\/$/.exec(u.pathname);
 return hit&&legalSlugs.includes(hit[1])?hit[1]:null;
}
function legalHref(lang,slug){return 'https://birsenkimya.com/'+(lang==='tr'?'':lang+'/')+slug+'/'}
function localizeLegalLinks(page){
 const lang=legalLanguage(page.lang);
 for(const a of page.querySelectorAll('a[href]')){const slug=legalSlug(a);if(slug)a.href=legalHref(lang,slug)}
}
async function legalDocument(lang,slug){
 if(lang==='tr'){
  legal??=new Promise((ok,fail)=>{const s=el('script');s.src='legal.js?v=20261224-entity';s.onload=ok;s.onerror=fail;document.head.append(s)}).catch(error=>{legal=null;throw error});
  await legal;
  const body=bkLegal[slug];if(typeof body!=='string')throw Error('Missing legal document');
  return {title:legalTrTitles[slug],body};
 }
 legalTranslations??=fetch('legal-translations.json?v=2').then(r=>{if(!r.ok)throw Error('Legal document unavailable');return r.json()}).catch(error=>{legalTranslations=null;throw error});
 const doc=(await legalTranslations)?.[lang]?.[slug];
 if(typeof doc?.body!=='string'||typeof doc?.title!=='string')throw Error('Missing legal translation');
 return doc;
}
async function openLegal(a,slug){
 const lang=legalLanguage(a.closest('.screen')?.lang||activePage()?.lang),copy=legalCopy[lang],ticket=++mediaTicket;
 const article=el('article'),body=el('div'),heading=el('h2','',lang==='tr'?legalTrTitles[slug]:copy.title),orig=el('a','bk-out',copy.open);
 orig.href=legalHref(lang,slug);orig.target='_blank';orig.rel='noopener';
 heading.id='bk-legal-title';body.textContent=copy.loading;body.setAttribute('aria-busy','true');
 article.append(heading);
 if(copy.note)article.append(el('p','bk-legal-reference',copy.note));
 article.append(body,orig);
 dialog.lang=lang;dialog.dir=lang==='ar'?'rtl':'ltr';dialog.removeAttribute('aria-label');dialog.setAttribute('aria-labelledby',heading.id);close.ariaLabel=copy.close;
 content.replaceChildren(article);if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
 try{
  const doc=await legalDocument(lang,slug);
  if(ticket!==mediaTicket||!dialog.open)return;
  heading.textContent=doc.title;body.innerHTML=doc.body;body.removeAttribute('aria-busy');
 }catch{
  if(ticket!==mediaTicket||!dialog.open)return;
  body.textContent=copy.error;body.removeAttribute('aria-busy');
 }
}

function warmVideoConnection(){
 if(videoConnectionReady||navigator.connection?.saveData)return;videoConnectionReady=true;
 for(const host of ['https://www.youtube-nocookie.com','https://www.youtube.com','https://i.ytimg.com','https://www.googlevideo.com']){
  const link=el('link');link.rel='preconnect';link.href=host;link.crossOrigin='anonymous';document.head.append(link);
 }
}
function warmLocalVideo(a){
 if(navigator.connection?.saveData||warmMedia)return;
 const v=el('video','bk-local-film');v.preload='metadata';v.playsInline=true;v.src=a.href;warmMedia=v;
}
function videoIntent(e){
 const a=e.target.closest?.('.screen .corp-press-card a,.screen a.bk-film,.screen .corp-press-card img')?.closest('.corp-press-card')?.querySelector('a.corp-btn')||e.target.closest?.('.screen a.bk-film,.screen a[data-bk-local-video]');
 if(!a)return;
 if(a.hasAttribute('data-bk-local-video'))warmLocalVideo(a);else if(Object.values(films).includes(new URL(a.href).searchParams.get('v')))warmVideoConnection();
}
document.addEventListener('pointerover',videoIntent,{passive:true});
document.addEventListener('focusin',videoIntent);
let pressVideoOpener=null;
function openSiteVideo(a,press=false){
 if(!a)return false;
 const id=new URL(a.href).searchParams.get('v');
 const local=a.hasAttribute('data-bk-local-video')&&['assets/fuar-8.mp4','assets/fuar-11-a.mp4','assets/fuar-11-b.mp4'].some(path=>a.href===new URL(path,document.baseURI).href);
 if(!local&&!Object.values(films).includes(id))return false;
 if(press){pressVideoOpener=a;a.focus({preventScroll:true})}else pressVideoOpener=null;
 if(local){
 const v=warmMedia&&warmMedia.src===a.href?warmMedia:el('video','bk-local-film');if(warmMedia&&warmMedia!==v){warmMedia.removeAttribute('src');warmMedia.load()}warmMedia=null;v.controls=true;v.playsInline=true;v.preload='auto';v.poster=a.dataset.videoPoster||a.closest('.corp-press-card')?.querySelector('img')?.src||'assets/fuar-8.webp';if(v.src!==a.href)v.src=a.href;const page=a.closest('.screen')||activePage(),title=mediaVideoTitle(page,a);localizeMediaDialog(page,title);v.setAttribute('aria-label',title);content.replaceChildren(v);if(!dialog.open)dialog.showModal();v.play().catch(()=>{})
 }else{
 warmVideoConnection();
 const page=a.closest('.screen')||activePage(),photo=a.closest('.corp-press-card')?.querySelector('img'),title=mediaVideoTitle(page,a,photo);
 localizeMediaDialog(page,title);
 const ticket=++mediaTicket,stage=el('div','bk-video-stage'),v=el('iframe'),cover=el('div','bk-video-cover'),poster=el('img'),message=el('span','bk-video-wait');
 const label=trLabel(page,['Video yükleniyor…','Loading video…','جارٍ تحميل الفيديو…']);
 poster.src=photo?.currentSrc||photo?.src||'assets/film-factory-cover.webp';poster.alt='';cover.setAttribute('role','status');message.textContent=label;cover.append(poster,message);
 v.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';v.allowFullscreen=true;v.loading='eager';v.title=title;v.referrerPolicy='strict-origin-when-cross-origin';
 v.addEventListener('load',()=>{if(ticket===mediaTicket)cover.remove()},{once:true});
 const embed=new URL('https://www.youtube-nocookie.com/embed/'+id);embed.searchParams.set('autoplay','1');embed.searchParams.set('playsinline','1');embed.searchParams.set('rel','0');embed.searchParams.set('origin',location.origin);
 v.src=embed.href;stage.append(v,cover);
 // The News & Events cards play in the site modal; no explicit off-site button.
 if(press)content.replaceChildren(stage);
 else{const link=el('a','bk-out',trLabel(page,['YouTube’da aç ↗','Open on YouTube ↗','افتح على يوتيوب ↗']));link.href=a.href;link.target='_blank';link.rel='noopener';content.replaceChildren(stage,link)}
 if(!dialog.open)dialog.showModal();
 }
 return true;
}
window.BK_PRESS_VIDEO={open:a=>openSiteVideo(a,true)};
queueMicrotask(()=>document.dispatchEvent(new Event('bk:press-video-ready')));
document.addEventListener('click',async e=>{
 if(document.body.classList.contains('bk-pick')||e.defaultPrevented||e.ctrlKey||e.metaKey)return
 const card=e.target.closest('.screen[data-corp-page="press"] .corp-press-grid>.corp-press-card'),a=card?.querySelector('a.corp-btn')||e.target.closest('.screen a')
 if(!a)return
 if(card){if(openSiteVideo(a,true))e.preventDefault();return}
 if(openSiteVideo(a,false)){e.preventDefault();return}
 if(legalSlug(a)){e.preventDefault();await openLegal(a,legalSlug(a))}
})
document.addEventListener('submit',async e=>{
 const f=e.target;if(!f.matches('.screen form[data-preview-form],.screen .news form'))return
 e.preventDefault();if(f.dataset.sending||document.body.classList.contains('bk-pick'))return
 const fields=Object.fromEntries(new FormData(f)),email=f.querySelector('[type=email]').value.trim(),kind=f.closest('.news')?'newsletter':f.elements.position?'career':'contact'
 delete fields.email;fields.lang=f.closest('.screen').lang
 if(kind==='contact'&&(f.dataset.bkModernForm||Object.hasOwn(fields,'company')||Object.hasOwn(fields,'country'))){const labels={tr:['Şirket','Ülke','Telefon'],en:['Company','Country','Phone'],ar:['الشركة','الدولة','الهاتف']}[fields.lang];fields.message=labels.map((label,i)=>label+': '+String(fields[['company','country','phone'][i]]||'').trim()).join('\n')+'\n\n'+String(fields.message||'');delete fields.company;delete fields.country;}
 if(kind==='newsletter'){fields.subject={tr:'E-bülten abonelik talebi',en:'Newsletter subscription request',ar:'طلب الاشتراك في النشرة البريدية'}[fields.lang];fields.message={tr:'Web sitesinden e-bülten abonelik talebi iletildi.',en:'A newsletter subscription request was submitted through the website.',ar:'تم إرسال طلب الاشتراك في النشرة البريدية عبر الموقع الإلكتروني.'}[fields.lang];}
 if(f.querySelector('[type=checkbox]:checked'))fields.consent=true;else delete fields.consent
 const allowedFields=new Set(['first','last','name','phone','address','position','subject','message','consent','lang']);for(const key of Object.keys(fields))if(!allowedFields.has(key))delete fields[key];
 const b=f.querySelector('button'),out=f.querySelector('.form-status')||f.closest('.news').querySelector('.notice')
 if(!bkCheckPublicNames(f,fields.lang,out))return
 const tr=(t,en,ar)=>({tr:t,en,ar})[fields.lang]
 out.hidden=false;out.style.setProperty('display','block','important');out.setAttribute('role','status');out.textContent=tr('Gönderiliyor…','Sending…','جارٍ الإرسال…');b.disabled=true;f.dataset.sending='1'
 try{await bkVerifiedSubmit(f,out,{fields,email,kind});out.textContent=kind==='newsletter'?tr('Abonelik talebiniz kaydedildi.','Your subscription request was received.','تم تسجيل طلب الاشتراك.'):tr('Talebiniz kaydedildi.','Request received.','تم تسجيل طلبك.');f.reset();bkNameReview.delete(f)}
 catch(error){const reason=String(error?.message||'');out.textContent=reason.startsWith('verification ')?bkCaptchaText(fields.lang).retry:reason==='slow down'?tr('Çok sık talep gönderildi. Lütfen birkaç dakika sonra yeniden deneyin.','Too many requests. Please retry in a few minutes.','تم إرسال طلبات كثيرة. أعد المحاولة بعد بضع دقائق.'):reason==='invalid'?tr('Form doğrulanamadı. Sayfayı yenileyip bilgilerinizi kontrol edin.','The form could not be validated. Refresh the page and check your details.','تعذر التحقق من النموذج. حدّث الصفحة وتحقق من بياناتك.'):tr('Kayıt doğrulanamadı. Bağlantınızı kontrol edin.','Could not confirm receipt. Check your connection.','تعذر تأكيد الطلب. تحقق من اتصالك.')}
 finally{delete f.dataset.sending;b.disabled=false}
})
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let observer,video
const trLabel=(p,values)=>values[{tr:0,en:1,ar:2}[p.lang]??0]
function localizeMediaDialog(page,title=''){
 const lang=page?.lang||'tr';
 dialog.lang=lang;dialog.dir=lang==='ar'?'rtl':'ltr';
 close.ariaLabel=trLabel({lang},['Kapat','Close','إغلاق']);
 // A legal article may previously have used an aria-labelledby target; a video must not inherit it.
 if(title){dialog.removeAttribute('aria-labelledby');dialog.setAttribute('aria-label',title)}
}
function mediaVideoTitle(page,a,photo=null){
 const title=(a.dataset.videoTitle||photo?.alt||a.textContent||'').trim();
 return title||trLabel(page,['Video','Video','فيديو']);
}
function updateMapPause(page,pause,paused){
 pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-pressed',String(paused));
 pause.ariaLabel=trLabel(page,paused?['Harita animasyonunu oynat','Play map animation','تشغيل حركة الخريطة']:['Harita animasyonunu duraklat','Pause map animation','إيقاف حركة الخريطة مؤقتًا']);
}

const mapURL='https://www.google.com/maps/place/Birsen+Kimya/@40.217356,32.6982307,17z/data=!3m1!4b1!4m6!3m5!1s0x40827031ba296f69:0x3a3c50f2fa92f071!8m2!3d40.217356!4d32.700811!16s%2Fg%2F11bwl3l1y4?entry=ttu'
let cycle,heroObserver,heroAutoCleanup
function extras(page){
 const top=page.querySelector('.contact-top')
 if(top&&!top.parentElement.querySelector('.bk-location')){
 const photo=top.querySelector('img[data-corp-asset="phone"]')
 if(photo&&photo.src.endsWith('corporate-factory.webp'))photo.alt=trLabel(page,['Birsen Kimya üretim tesisi','Birsen Kimya production facility','منشأة إنتاج بيرسن كيميا'])
 
 const a=top.querySelector('a.corp-btn')
 if(a?.href.includes('/maps/search/'))a.href=mapURL
 const map=el('iframe','bk-location')
 map.title=trLabel(page,['Birsen Kimya fabrika konumu','Birsen Kimya factory location','موقع مصنع بيرسن كيميا'])
 map.loading='lazy';map.referrerPolicy='strict-origin-when-cross-origin';map.allowFullscreen=true
 map.src='https://www.google.com/maps?q=40.217356,32.700811&z=17&output=embed'
 top.parentElement.append(map)
 }
 const hero=page.querySelector('[data-bk-carousel]')
 if(!hero)return
 const slides=[...hero.querySelectorAll('[data-bk-slide]')]
 if(slides.length<2)return
 let visible=false,active=true
 const show=(step)=>{
 if(step!==1&&step!==-1)return
 const prev=slides.findIndex(x=>!x.hidden),next=slides[(prev+step+slides.length)%slides.length]
 slides.forEach(s=>s.hidden=s!==next)
 if(!reduced.matches)next.animate?.([{opacity:.2},{opacity:1}],{duration:540,easing:'ease-out'})
 }
 let pause=hero.querySelector('.bk-auto')
 const fresh=!pause
 if(fresh){pause=el('button','bk-auto','Ⅱ');pause.type='button';hero.append(pause)}
 const toggle=paused=>{pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-pressed',String(paused));pause.ariaLabel=trLabel(page,paused?['Slaytları oynat','Play slides','تشغيل الشرائح']:['Slaytları duraklat','Pause slides','إيقاف الشرائح'])}
 const blocked=()=>!visible||document.hidden||document.body.classList.contains('bk-tools')||pause.getAttribute('aria-pressed')==='true'||hero.matches(':has(:focus-visible)')
 const restart=()=>{
 if(!active)return
 clearInterval(cycle)
 if(blocked())return
 cycle=setInterval(()=>{if(blocked())return;show(1)},2000)
 }
 toggle(reduced.matches||(!fresh&&pause.getAttribute('aria-pressed')==='true'))
 pause.onclick=()=>{toggle(pause.getAttribute('aria-pressed')!=='true');restart()}
 const handles=[]
 const listen=(target,event,fn,options)=>{target.addEventListener(event,fn,options);handles.push(()=>target.removeEventListener(event,fn,options))}
 listen(hero,'click',e=>{
 const step=e.target.closest('[data-bk-step]');if(!step)return
 e.stopPropagation();show(Number(step.dataset.bkStep));restart()
 })
 let start
 listen(hero,'touchstart',e=>{start=e.touches[0]},{passive:true})
 listen(hero,'touchcancel',()=>{start=null},{passive:true})
 listen(hero,'touchend',e=>{
 if(!start||document.body.classList.contains('bk-tools')){start=null;return}
 const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;start=null
 if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5){show(dx<0?1:-1);restart()}
 },{passive:true})
 listen(hero,'focusin',restart)
 listen(hero,'focusout',e=>{if(!hero.contains(e.relatedTarget))queueMicrotask(restart)})
 listen(document,'visibilitychange',restart)
 listen(reduced,'change',()=>{if(reduced.matches)toggle(true);restart()})
 heroObserver=new IntersectionObserver(([e])=>{visible=e.isIntersecting;restart()});heroObserver.observe(hero)
 heroAutoCleanup=()=>{handles.forEach(fn=>fn());pause.onclick=null;visible=false;active=false}
}
function dismissMenu(page){
 const m=page.querySelector('.menu.open');if(!m)return
 m.classList.remove('open');page.querySelector('.mob')?.setAttribute('aria-expanded','false')
 m.querySelectorAll('details[open]').forEach(d=>d.open=false)
}
document.addEventListener('click',e=>{
 const page=activePage()
 if(!e.target.closest('.head')||e.target.closest('.head a'))dismissMenu(page)
 const btn=e.target.closest('.mob')
 if(btn)btn.ariaLabel=trLabel(page,btn.getAttribute('aria-expanded')==='true'?['Menüyü kapat','Close menu','إغلاق القائمة']:['Menüyü aç','Open menu','فتح القائمة'])
})
window.addEventListener('hashchange',()=>{
 document.querySelectorAll('.screen .menu.open').forEach(m=>dismissMenu(m.closest('.screen')))
 if(!window.bkLanguageScrollActive?.(activePage())&&!reduced.matches&&!document.body.classList.contains('bk-tools')&&location.hash!=='#site-yonetim')activePage().querySelector('main')?.animate([{opacity:.9,translate:'0 3px'},{opacity:1,translate:'0 0'}],{duration:180,easing:'ease-out'})
})

// Corporate banner refresh: only existing plain corporate headers; body/content stays untouched.
const bkCorporateBannerCopy={
 policies:{tr:'Kurumsal politikalarımız ve yönetim sistemi ilkelerimiz.',en:'Our corporate policies and management system principles.',ar:'سياساتنا المؤسسية ومبادئ أنظمة الإدارة.'},
 certificates:{tr:'Belge ve geçerlilik tarihleri.',en:'Certificates and validity dates.',ar:'الشهادات وتواريخ صلاحيتها.'},
 press:{tr:'Tanıtım filmleri, röportajlar ve fuar kayıtları.',en:'Company films, interviews and exhibition recordings.',ar:'أفلام تعريفية ومقابلات وتسجيلات المعارض.'},
 catalogue:{tr:'Ürün kataloğumuzu inceleyin.',en:'Explore our product catalogue.',ar:'استعرض كتالوج منتجاتنا.'},
 legal:{tr:'Yasal belgeler ve bilgilendirme metinleri.',en:'Legal documents and information notices.',ar:'المستندات القانونية ونصوص المعلومات.'},
 contact:{tr:'Bizimle iletişime geçin.',en:'Get in touch with us.',ar:'تواصل معنا.'}
};
function refreshCorporateBanner(page){
 const copy=bkCorporateBannerCopy[page.dataset.corpPage],hero=page.querySelector('.corp-hero'),heading=hero?.querySelector(':scope > h1');
 if(!copy||!heading)return;
 if(hero.classList.contains('bk-corp-banner-refresh')){
  const current=hero.querySelector('.bk-corp-breadcrumb [aria-current="page"]');
  if(current)current.textContent=heading.textContent.trim();
  return;
 }
 const lang=page.lang||'tr',labels={tr:['Ana Sayfa','Kurumsal','İçerik yolu','sayfa-giris'],en:['Home','Corporate','Breadcrumb','sayfa-en--home'],ar:['الرئيسية','الشركة','مسار التنقل','sayfa-ar--home']}[lang]||['Ana Sayfa','Kurumsal','İçerik yolu','sayfa-giris'];
 const breadcrumb=el('nav','bk-corp-breadcrumb'),home=el('a','',labels[0]),group=el('span','',labels[1]),current=el('span','',heading.textContent.trim());
 home.href='#'+labels[3];breadcrumb.setAttribute('aria-label',labels[2]);current.setAttribute('aria-current','page');
 const sep=()=>{const span=el('span','bk-corp-breadcrumb-separator','/');span.setAttribute('aria-hidden','true');return span};
 breadcrumb.append(home,sep(),group,sep(),current);
 // Keep the existing h1 first in DOM to preserve on-page editor paths.
  // Decorative description is a div, not a p: preserve all saved editor field indices.
 hero.append(breadcrumb,el('div','bk-corp-banner-description',copy[lang]||copy.tr));hero.classList.add('bk-corp-banner-refresh');
 if(typeof MutationObserver==='function')new MutationObserver(()=>{current.textContent=heading.textContent.trim()}).observe(heading,{childList:true,subtree:true,characterData:true});
}
function refreshPressPreview(page){
 if(page.dataset.corpPage!=='press')return;
 const grid=page.querySelector('.corp-press-grid');
 if(grid&&!grid.querySelector('.bk-press-heading')){
  // Append rather than insert, so saved visual paths and h1/h2/p field indices never shift.
  const heading=el('div','bk-press-heading',trLabel(page,['Videolar','Videos','الفيديوهات']));
  heading.setAttribute('role','heading');heading.setAttribute('aria-level','2');grid.append(heading);
 }
 for(const card of page.querySelectorAll('.corp-press-card')){
  const im=card.querySelector('img'),btn=card.querySelector('a.corp-btn');
  if(!im||!btn||btn.classList.contains('bk-press-preview'))continue;
  const local=btn.hasAttribute('data-bk-local-video');
  const id=im.dataset.corpAsset?films[im.dataset.corpAsset.slice(6)]:new URL(btn.href).searchParams.get('v');
  if(!local&&!Object.values(films).includes(id))continue;
  // Preserve exactly the existing individual-video resolution and modal handlers.
  if(!local&&btn.href.includes('@BirsenKimya'))btn.href=url(id);
  const title=card.querySelector('h2')?.textContent.trim()||im.alt||btn.dataset.videoTitle||'';
  const label=trLabel(page,['Videoyu oynat','Play video','تشغيل الفيديو']);
  btn.classList.add('bk-press-preview');btn.setAttribute('aria-label',title?label+': '+title:label);btn.setAttribute('aria-haspopup','dialog');
  btn.dataset.videoTitle=btn.dataset.videoTitle||title;btn.removeAttribute('title');
  const play=el('span','bk-press-play');play.setAttribute('aria-hidden','true');btn.replaceChildren(play);
  if(im.dataset.corpAsset==='press-factory'){
   const featured=el('span','bk-press-featured',trLabel(page,['Tanıtım filmi','Company film','فيلم تعريفي']));
   const cover=el('span','bk-press-cover-title','HYGIENE AND NUTRITION');cover.lang='en';cover.dir='ltr';
   featured.setAttribute('aria-hidden','true');cover.setAttribute('aria-hidden','true');btn.append(featured,cover);
  }
  // The anchor overlays the image, is focusable, and opens the existing video modal.
  // The original img and caption remain in place for the visual editor and search.
  card.classList.add('bk-press-card-refresh');im.onclick=null;
 }
}

function setup(){
 heroAutoCleanup?.();heroAutoCleanup=null;clearInterval(cycle);heroObserver?.disconnect()
 observer?.disconnect();video?.pause();if(dialog.open)dialog.close()
 window.BK_SUPPORT?.close()
 if(location.hash==='#site-yonetim')return
 const page=activePage(),lang=page.lang
 updateSupportLauncher();
 localizeMediaDialog(page);
 if(page.dataset.corpPage==='press')warmVideoConnection();
 extras(page)
 localizeLegalLinks(page)
 page.querySelectorAll('.social a').forEach((a,i)=>{a.ariaLabel=['Facebook','Instagram','LinkedIn','YouTube'][i];a.target='_blank';a.rel='noopener noreferrer'})
 for(const bar of page.querySelectorAll('.bk-intro-copy .corp-actions:not(:has(.bk-film))')){
 const a=el('a','corp-btn bk-film',{tr:'Tanıtım filmi',en:'Company film',ar:'فيلم تعريفي'}[lang]);a.href=url(films.factory);bar.append(a)}
 refreshCorporateBanner(page);refreshPressPreview(page);
 const map=page.querySelector('.bk-global')
 if(!map||reduced.matches||navigator.connection?.saveData)return
 video=map.querySelector('video')
 if(!video){
 video=el('video');video.muted=true;video.loop=true;video.playsInline=true;video.preload='none';video.ariaHidden='true';map.append(video)
 const pin=el('i','bk-pulse');pin.ariaHidden='true';map.append(pin)

 const pause=el('button','bk-pause','Ⅱ');pause.type='button';updateMapPause(page,pause,map.classList.contains('stopped'));pause.onclick=()=>{const stop=map.classList.toggle('stopped');updateMapPause(page,pause,stop);stop?video.pause():video.play().catch(()=>{})};map.append(pause)}
 const movie=video
 const heading=map.querySelector('h2')
 // A single heading prevents two overlaid texts. The existing animated map remains.
 heading?.removeAttribute('data-local')
 observer=new IntersectionObserver(entries=>entries.forEach(({target:t,isIntersecting:on})=>{
 if(t===map){map.classList.toggle('inview',on);if(on&&!map.classList.contains('stopped')){if(!movie.src)movie.src='assets/routes.mp4';movie.play().catch(()=>{})}else movie.pause();return}

 }),{threshold:.12})
 observer.observe(map)
}
window.addEventListener('hashchange',setup);setup()
})();


/* Product quotation: one reusable, accessible dialog for every localized catalogue page. */
(()=>{
 const strings={
 tr:{title:'Teklif Al',name:'Ad Soyad',company:'Şirket',country:'Ülke',email:'E-posta adresiniz',phone:'Telefon numaranız',message:'Sorunuz / Yorumunuz',send:'Teklif talebini gönder',close:'Kapat',subject:'Teklif talebi',product:'Ürün',link:'Ürün bağlantısı',sending:'Gönderiliyor…',success:'Teklif talebiniz alındı. En kısa sürede sizinle iletişime geçeceğiz.',error:'Talep doğrulanamadı. Bilgilerinizi kontrol edip 20 saniye sonra yeniden deneyin.',privacy:'Bilgileriniz teklif talebinize dönüş yapmak için kullanılır.'},
 en:{title:'Request a Quote',name:'Full name',company:'Company',country:'Country',email:'Email address',phone:'Phone number',message:'Your question / comment',send:'Send quote request',close:'Close',subject:'Quote request',product:'Product',link:'Product link',sending:'Sending…',success:'Your quote request has been received. We will contact you soon.',error:'Could not confirm the request. Check your details and try again in 20 seconds.',privacy:'Your details will be used to respond to your quote request.'},
 ar:{title:'طلب عرض سعر',name:'الاسم الكامل',company:'الشركة',country:'الدولة',email:'البريد الإلكتروني',phone:'رقم الهاتف',message:'سؤالك / تعليقك',send:'إرسال طلب عرض السعر',close:'إغلاق',subject:'طلب عرض سعر',product:'المنتج',link:'رابط المنتج',sending:'جارٍ الإرسال…',success:'تم استلام طلب عرض السعر. سنتواصل معك قريبًا.',error:'تعذر تأكيد الطلب. تحقق من بياناتك وحاول مرة أخرى بعد 20 ثانية.',privacy:'ستُستخدم بياناتك للرد على طلب عرض السعر.'}
 };
 const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
 const style=make('style');style.textContent=`
 #bk-quote-dialog{position:fixed;box-sizing:border-box;inset:0;margin:auto;width:min(840px,calc(100% - 28px));max-width:none;max-height:calc(100dvh - 28px);padding:0;border:0;border-radius:18px;background:#fff;color:#192b43;box-shadow:0 24px 90px #06132955;overflow:auto;font-family:inherit}
 #bk-quote-dialog::backdrop{background:rgba(6,16,30,.72)}
 #bk-quote-dialog *{box-sizing:border-box}
 #bk-quote-dialog .bkq-shell{padding:32px;position:relative}
 #bk-quote-dialog .bkq-header{margin:0 0 24px;padding-inline-end:40px;font-size:clamp(23px,3vw,31px);font-weight:750;color:#103d78}
 #bk-quote-dialog .bkq-close{position:absolute;inset-block-start:15px;inset-inline-end:15px;display:grid;place-items:center;width:38px;height:38px;border:0;border-radius:50%;background:#f0f4f8;color:#163b66;font-size:26px;cursor:pointer;line-height:1}
 #bk-quote-dialog .bkq-layout{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.25fr);gap:30px;align-items:start}
 #bk-quote-dialog .bkq-product{display:grid;justify-items:center;gap:14px;background:#f6f8fb;border:1px solid #e5ebf3;border-radius:12px;padding:18px;text-align:center}
 #bk-quote-dialog .bkq-photo{display:block;width:100%;height:clamp(130px,25vw,280px);object-fit:contain;object-position:center;content:normal!important}
 #bk-quote-dialog .bkq-name{font-size:18px;line-height:1.35;color:#103d78;font-weight:750;overflow-wrap:anywhere}
 #bk-quote-dialog form{display:grid;gap:13px;margin:0;width:100%}
 #bk-quote-dialog label{display:grid;gap:6px;font-size:14px;font-weight:650;color:#29425f}
 #bk-quote-dialog input,#bk-quote-dialog textarea{display:block;width:100%;min-width:0;padding:12px 14px;border:1px solid #d6dee8;border-radius:8px;background:#fff;color:#172c45;font:inherit;font-weight:400;min-height:46px;outline-offset:2px}
 #bk-quote-dialog textarea{min-height:94px;resize:vertical}
 #bk-quote-dialog input:focus,#bk-quote-dialog textarea:focus{border-color:#103d78;outline:2px solid #103d7833}
 #bk-quote-dialog .bkq-submit{border:0;border-radius:8px;background:#103d78;color:white;min-height:48px;padding:12px;font:inherit;font-weight:750;cursor:pointer}
 #bk-quote-dialog .bkq-submit:disabled{opacity:.65;cursor:wait}
 #bk-quote-dialog .bkq-status{margin:0;font-size:14px;line-height:1.45;color:#10643e;font-weight:650}
 #bk-quote-dialog .bkq-status[data-error="true"]{color:#b42318}
 #bk-quote-dialog .bkq-status:empty{display:none}
 #bk-quote-dialog .bkq-privacy{font-size:12px;color:#596b80;margin:0;line-height:1.4}
 @media(max-width:600px){#bk-quote-dialog .bkq-shell{padding:22px 18px}#bk-quote-dialog .bkq-layout{grid-template-columns:1fr;gap:18px}#bk-quote-dialog .bkq-product{grid-template-columns:100px 1fr;align-items:center;text-align:start;padding:10px 14px}#bk-quote-dialog .bkq-photo{height:105px}#bk-quote-dialog .bkq-header{margin-bottom:16px}}
 `;document.head.append(style);
 const dialog=make('dialog');dialog.id='bk-quote-dialog';dialog.setAttribute('aria-labelledby','bkq-title');document.body.append(dialog);
 let opener=null,pending=false;
 const close=()=>{if(!pending&&dialog.open)dialog.close()};
 dialog.addEventListener('cancel',e=>{if(pending)e.preventDefault()});
 dialog.addEventListener('click',e=>{if(e.target===dialog)close()});
 dialog.addEventListener('close',()=>{dialog.replaceChildren();if(opener?.isConnected)opener.focus();opener=null});
 function imageSource(img){
  if(!img)return '';
  const c=getComputedStyle(img).content,match=c?.match(/^url\(["']?(.*?)["']?\)$/);
  if(match?.[1])return match[1];
  const key=img.dataset.img;
  return (key&&typeof restoredPackageImages==='object'&&restoredPackageImages[key])||img.currentSrc||img.src||'';
 }
 function openQuote(trigger,page){
  if(dialog.open)return;
  const lang=page.lang in strings?page.lang:'tr',t=strings[lang];
  const product=(page.querySelector('.pack h2')?.textContent||page.querySelector('main h1')?.textContent||'').trim();
  const url=new URL(location.href);url.hash=page.id;
  const photo=imageSource(page.querySelector('.pack .frame img'));
  opener=trigger;dialog.lang=lang;dialog.dir=lang==='ar'?'rtl':'ltr';
  const shell=make('div','bkq-shell'),title=make('h2','bkq-header',t.title);title.id='bkq-title';
  const x=make('button','bkq-close','×');x.type='button';x.setAttribute('aria-label',t.close);x.onclick=close;
  const layout=make('div','bkq-layout'),item=make('div','bkq-product');
  const rawSwatch=page.querySelector('.pack .frame .bk-raw-swatch');if(rawSwatch)item.append(rawSwatch.cloneNode(true));
  else if(photo){const img=make('img','bkq-photo');img.src=photo;img.alt=product;img.addEventListener('error',()=>img.remove(),{once:true});item.append(img)}
  item.append(make('strong','bkq-name',product));
  const form=make('form');const field=(key,label,type,max,required=true)=>{
   const l=make('label','',label+(required?' *':'')),i=make(type==='textarea'?'textarea':'input');i.name=key;i.maxLength=max;i.required=required;if(type!=='textarea')i.type=type;
   if(key==='company')i.autocomplete='organization';if(key==='country')i.autocomplete='country-name';if(key==='phone'){i.autocomplete='tel';i.dir='ltr'}if(key==='name')i.autocomplete='name';if(key==='email'){i.autocomplete='email';i.dir='ltr'}
   l.append(i);form.append(l);return i
  };
  const name=field('name',t.name,'text',180),company=field('company',t.company,'text',180),countryInput=field('country',t.country,'text',120),phone=field('phone',t.phone,'tel',80),email=field('email',t.email,'email',254),message=field('message',t.message,'textarea',3000,false);
  const intl=bkInternationalFields(form,countryInput,phone,email,message,lang),country=intl.country;
  const send=make('button','bkq-submit',t.send);send.type='submit';
  const out=make('p','bkq-status');out.setAttribute('role','status');out.setAttribute('aria-live','polite');form.append(make('p','bkq-privacy',t.privacy),send,out);
  form.addEventListener('submit',async e=>{
   e.preventDefault();if(pending)return;
   for(const input of [name,company,country,phone,email]){if(!input.value.trim()){input.focus();return}}
   if(!form.reportValidity())return;
   if(!bkCheckPublicNames(form,lang,out,[name]))return;
   pending=true;send.disabled=true;x.disabled=true;out.dataset.error='false';out.textContent=t.sending;
   const fields={name:name.value.trim(),phone:intl.fullPhone.value,subject:t.subject+' – '+product,message:t.product+': '+product+'\n'+t.link+': '+url.href+'\n'+t.company+': '+company.value.trim()+'\n'+t.country+': '+country.value.trim()+'\n'+t.phone+': '+intl.fullPhone.value+'\n\n'+message.value.trim(),lang};
   try{await bkVerifiedSubmit(form,out,{kind:'contact',email:email.value.trim(),fields});form.reset();bkNameReview.delete(form);out.textContent=t.success;send.textContent=t.send;send.disabled=true;out.tabIndex=-1;out.focus()}
   catch(error){out.dataset.error='true';out.textContent=String(error?.message||'').startsWith('verification ')?bkCaptchaText(lang).retry:t.error;send.disabled=false}
   finally{pending=false;x.disabled=false}
  });
  layout.append(item,form);shell.append(x,title,layout);dialog.replaceChildren(shell);dialog.showModal();name.focus()
 }
 document.addEventListener('click',e=>{
  const a=e.target.closest?.('.screen .detail .offer');if(!a||e.defaultPrevented||document.body.classList.contains('bk-pick')||document.body.classList.contains('bk-admin-mode'))return;
  const page=a.closest('.screen');if(!page)return;
  e.preventDefault();openQuote(a,page)
 },true);
 window.addEventListener('hashchange',()=>{if(dialog.open)close()});
})();

