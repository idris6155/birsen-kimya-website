(()=>{
const films={factory:'5-WKWprksSY',interview:'afjIefGtAMY',group:'HWduPRK5S4M',expo:'Ad0k8LsGUws'}
const url=id=>'https://www.youtube.com/watch?v='+id
const el=(tag,cls='',label='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=label;return e}
const dialog=el('dialog','bk-media'),close=el('button','bk-close','×'),content=el('div','bk-content')
close.ariaLabel='Kapat';close.onclick=()=>dialog.close();dialog.append(close,content);document.body.append(dialog)
dialog.onclose=()=>content.replaceChildren()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
const wa=el('a','bk-chat');wa.href='https://wa.me/905396110188';wa.target='_blank';wa.rel='noopener noreferrer';wa.title=wa.ariaLabel='WhatsApp +90 539 611 01 88';document.body.append(wa)
let legal
document.addEventListener('click',async e=>{
 if(document.body.classList.contains('bk-pick')||e.defaultPrevented||e.ctrlKey||e.metaKey)return
 const a=e.target.closest('.screen a')
 if(!a)return
 const id=new URL(a.href).searchParams.get('v')
 if(Object.values(films).includes(id)){
 e.preventDefault()
 const v=el('iframe'),link=el('a','bk-out','YouTube ↗')
 v.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&playsinline=1';v.allow='autoplay; fullscreen; picture-in-picture';v.allowFullscreen=true;v.title=a.querySelector('img')?.alt||a.textContent;v.referrerPolicy='strict-origin-when-cross-origin'
 link.href=a.href;link.target='_blank';link.rel='noopener';content.replaceChildren(v,link);dialog.showModal()
 }else if(a.hostname==='birsenkimya.com'&&/^\/(kvkk|calisan-adayi-.*-metni|gizlilik-ve-guvenlik|kullanim-sartlari-2|cerez-politikasi)\/$/.test(a.pathname)){
 e.preventDefault();const article=el('article'),body=el('div'),orig=el('a','bk-out','');orig.href=a.href;orig.target='_blank';orig.rel='noopener'
 article.append(el('h2','',a.textContent),body);content.replaceChildren(article);dialog.showModal();dialog.scrollTop=0;body.textContent='…'
 try{legal??=new Promise((ok,fail)=>{const s=el('script');s.src='legal.js';s.onload=ok;s.onerror=fail;document.head.append(s)});await legal;body.innerHTML=bkLegal[a.pathname.split('/')[1]]}catch{legal=null;body.textContent=trLabel(activePage(),['Metin yüklenemedi.','Unable to load document.','تعذر تحميل المستند.']);orig.textContent=trLabel(activePage(),['Belgeyi aç','Open document','فتح المستند']);article.append(orig)}
 }
})
document.addEventListener('submit',async e=>{
 const f=e.target;if(!f.matches('.screen form[data-preview-form],.screen .news form'))return
 e.preventDefault();if(f.dataset.sending||document.body.classList.contains('bk-pick'))return
 const fields=Object.fromEntries(new FormData(f)),email=f.querySelector('[type=email]').value.trim(),kind=f.closest('.news')?'newsletter':f.elements.position?'career':'contact'
 delete fields.email;fields.lang=f.closest('.screen').lang
 if(f.querySelector('[type=checkbox]'))fields.consent=true
 const b=f.querySelector('button'),out=f.querySelector('.form-status')||f.closest('.news').querySelector('.notice')
 const tr=(t,en,ar)=>({tr:t,en,ar})[fields.lang]
 out.hidden=false;out.style.setProperty('display','block','important');out.setAttribute('role','status');out.textContent='…';b.disabled=true;f.dataset.sending='1'
 try{await BK_CLOUD.submit({fields,email,kind});out.textContent=tr('Talebiniz kaydedildi.','Request received.','تم تسجيل طلبك.');f.reset()}
 catch{out.textContent=tr('Kayıt doğrulanamadı. Bilgileri kontrol edip 20 saniye sonra tekrar deneyin.','Could not confirm receipt. Check your details and retry in 20 seconds.','تعذر تأكيد الطلب. حاول مرة أخرى بعد 20 ثانية.')}
 finally{delete f.dataset.sending;b.disabled=false}
})
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let observer,video
const trLabel=(p,values)=>values[{tr:0,en:1,ar:2}[p.lang]??0]
const mapURL='https://www.google.com/maps/place/Birsen+Kimya/@40.217356,32.6982307,17z/data=!3m1!4b1!4m6!3m5!1s0x40827031ba296f69:0x3a3c50f2fa92f071!8m2!3d40.217356!4d32.700811!16s%2Fg%2F11bwl3l1y4?entry=ttu'
let cycle,heroObserver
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
 let visible=false
 const show=(step)=>{
 const prev=slides.findIndex(x=>!x.hidden),next=slides[(prev+step+slides.length)%slides.length]
 slides.forEach(s=>s.hidden=s!==next)
 if(!reduced.matches)next.animate([{opacity:.2},{opacity:1}],{duration:540,easing:'ease-out'})
 }
 let pause=hero.querySelector('.bk-auto')
 if(!pause){
 pause=el('button','bk-auto','Ⅱ');pause.type='button';pause.setAttribute('aria-pressed','false')
 const toggle=paused=>{pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-pressed',String(paused));pause.ariaLabel=trLabel(page,paused?['Slaytları oynat','Play slides','تشغيل الشرائح']:['Slaytları duraklat','Pause slides','إيقاف الشرائح'])}
 toggle(reduced.matches)
 pause.onclick=()=>toggle(pause.getAttribute('aria-pressed')!=='true')
 hero.append(pause)
 hero.addEventListener('click',e=>{
 const step=e.target.closest('[data-bk-step]');if(!step)return
 e.stopPropagation();toggle(true);show(Number(step.dataset.bkStep))
 })
 let start
 hero.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true})
 hero.addEventListener('touchend',e=>{
 if(!start||document.body.classList.contains('bk-tools'))return
 const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;start=null
 if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5){toggle(true);show(dx<0?1:-1)}
 },{passive:true})
 }
 heroObserver=new IntersectionObserver(([e])=>visible=e.isIntersecting);heroObserver.observe(hero)
 cycle=setInterval(()=>{
 if(!visible||document.hidden||document.body.classList.contains('bk-tools')||pause.getAttribute('aria-pressed')==='true'||hero.matches(':focus-within')||(matchMedia('(hover:hover)').matches&&hero.matches(':hover')))return
 show(1)
 },5500)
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
 if(!reduced.matches&&!document.body.classList.contains('bk-tools')&&location.hash!=='#site-yonetim')activePage().querySelector('main')?.animate([{opacity:.6,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:230})
})

function setup(){
 clearInterval(cycle);heroObserver?.disconnect()
 observer?.disconnect();video?.pause();if(dialog.open)dialog.close()
 if(location.hash==='#site-yonetim')return
 const page=activePage(),lang=page.lang
 extras(page)
 const legalNote=page.querySelector('.corp-block:has(.legal-grid) .corp-note')
 if(legalNote&&lang!=='tr')legalNote.textContent=lang==='ar'?'تفتح الوثائق القانونية باللغة التركية الأصلية.':'Legal documents open in the original Turkish.'
 page.querySelectorAll('.social a').forEach((a,i)=>{a.ariaLabel=['Facebook','Instagram','LinkedIn','YouTube'][i];a.target='_blank';a.rel='noopener noreferrer'})
 for(const bar of page.querySelectorAll('.bk-intro-copy .corp-actions:not(:has(.bk-film))')){
 const a=el('a','corp-btn bk-film',{tr:'TANITIM FİLMİ',en:'COMPANY FILM',ar:'فيلم تعريفي'}[lang]);a.href=url(films.factory);bar.append(a)}
 page.querySelectorAll('.corp-press-card').forEach(c=>{
 const im=c.querySelector('img'),btn=c.querySelector('a.corp-btn');if(!im?.dataset.corpAsset||!btn)return;const id=films[im.dataset.corpAsset.slice(6)]
 if(!id||!btn)return
 if(btn.href.includes('@BirsenKimya')){btn.href=url(id);btn.textContent=({tr:'Videoyu izle',en:'Watch video',ar:'شاهد الفيديو'})[lang]}
 if(!im.dataset.play){im.dataset.play='1';im.onclick=()=>btn.click()}
 })
 const map=page.querySelector('.bk-global')
 if(!map||reduced.matches||navigator.connection?.saveData)return
 video=map.querySelector('video')
 if(!video){
 video=el('video');video.muted=true;video.loop=true;video.playsInline=true;video.preload='none';video.ariaHidden='true';map.append(video)
 const pin=el('i','bk-pulse');pin.ariaHidden='true';map.append(pin)

 const pause=el('button','bk-pause','Ⅱ');pause.ariaLabel='Duraklat / Oynat';pause.onclick=()=>{const stop=map.classList.toggle('stopped');pause.textContent=stop?'▶':'Ⅱ';stop?video.pause():video.play().catch(()=>{})};map.append(pause)}
 const movie=video
 const heading=map.querySelector('h2')
 // A single heading prevents two overlaid texts. The existing animated map remains.
 heading?.removeAttribute('data-local')
 observer=new IntersectionObserver(entries=>entries.forEach(({target:t,isIntersecting:on})=>{
 if(t===map){map.classList.toggle('inview',on);if(on&&!map.classList.contains('stopped')){if(!movie.src)movie.src='assets/routes.mp4';movie.play().catch(()=>{})}else movie.pause();return}
 if(!on||document.body.classList.contains('bk-tools'))return
 observer.unobserve(t);const txt=t.textContent,m=txt.match(/[\d.,]+/);if(!m)return
 const n=Number(m[0].replace(/\D/g,'')),start=performance.now()
 function count(now){const f=Math.min(1,Math.max(0,(now-start)/1300));if(f>=1||page!==activePage()||document.body.classList.contains('bk-tools')){t.textContent=txt;return}
 t.textContent=txt.replace(m[0],Math.round(n*(1-(1-f)**3)).toLocaleString(lang==='tr'?'tr-TR':'en-US'));requestAnimationFrame(count)}
 requestAnimationFrame(count)
 }),{threshold:.12})
 observer.observe(map);page.querySelectorAll('.bk-stat strong').forEach(t=>observer.observe(t))
}
window.addEventListener('hashchange',setup);setup()
})()
