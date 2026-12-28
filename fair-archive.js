(()=>{'use strict';
const media=[
  {
    "event": "rwanda",
    "path": "assets/fair-archive/rwanda-handshake-1.webp",
    "w": 1200,
    "h": 1600,
    "labels": [
      "Fuar standında görüşme",
      "Exhibition booth meeting",
      "لقاء في جناح المعرض"
    ]
  },
  {
    "event": "rwanda",
    "path": "assets/fair-archive/rwanda-handshake-2.webp",
    "w": 1200,
    "h": 1600,
    "labels": [
      "Fuar standında el sıkışma",
      "Handshake at exhibition booth",
      "مصافحة في جناح المعرض"
    ]
  },
  {
    "event": "rwanda",
    "path": "assets/fair-archive/rwanda-technical-talk.webp",
    "w": 1200,
    "h": 1600,
    "labels": [
      "Ürünler hakkında teknik görüşme",
      "Product discussion",
      "نقاش حول المنتجات"
    ]
  },
  {
    "event": "uganda",
    "path": "assets/fair-archive/uganda-booth-talk.webp",
    "w": 1200,
    "h": 1600,
    "labels": [
      "Standımızda ziyaretçiler",
      "Visitors at our booth",
      "زوار في جناحنا"
    ]
  },
  {
    "event": "uganda",
    "path": "assets/fair-archive/uganda-booth-group.webp",
    "w": 1200,
    "h": 1600,
    "labels": [
      "Fuar katılımcılarıyla bir arada",
      "With exhibition attendees",
      "مع زوار المعرض"
    ]
  },
  {
    "event": "uganda",
    "path": "assets/fair-archive/uganda-handshake.webp",
    "w": 1200,
    "h": 1600,
    "labels": [
      "Fuar standında el sıkışma",
      "Handshake at exhibition booth",
      "مصافحة في جناح المعرض"
    ]
  },
  {
    "event": "turkiye",
    "path": "assets/fair-archive/turkiye-meeting.webp",
    "w": 1600,
    "h": 1200,
    "labels": [
      "Fuar görüşmesi",
      "Exhibition meeting",
      "لقاء في المعرض"
    ]
  },
  {
    "event": "turkiye",
    "path": "assets/fair-archive/turkiye-booth.webp",
    "w": 848,
    "h": 480,
    "labels": [
      "11. Tavukçuluk Fuarı – video karesi",
      "11th Poultry Exhibition – video still",
      "معرض الدواجن الحادي عشر – لقطة فيديو"
    ]
  },
  {
    "event": "nigeria24",
    "path": "assets/fair-archive/nigeria-group.webp",
    "w": 1080,
    "h": 756,
    "labels": [
      "Fuar katılımcılarıyla bir arada",
      "With exhibition attendees",
      "مع زوار المعرض"
    ]
  },
  {
    "event": "nigeria24",
    "path": "assets/fair-archive/nigeria-booth-talk.webp",
    "w": 1201,
    "h": 1600,
    "labels": [
      "Stand ziyaretinde ürün görüşmesi",
      "Product discussion at the booth",
      "نقاش المنتجات في الجناح"
    ]
  },
  {
    "event": "nigeria24",
    "path": "assets/fair-archive/nigeria-group-2.webp",
    "w": 1600,
    "h": 1201,
    "labels": [
      "Fuar standında grup fotoğrafı",
      "Exhibition booth group photograph",
      "صورة جماعية في جناح المعرض"
    ]
  },
  {
    "event": "nigeria24",
    "path": "assets/fair-archive/nigeria-meeting.webp",
    "w": 1600,
    "h": 1201,
    "labels": [
      "Fuar görüşmesi",
      "Exhibition meeting",
      "لقاء في المعرض"
    ]
  },
  {
    "event": "iraq",
    "path": "assets/fair-archive/iraq-stand.webp",
    "w": 1600,
    "h": 1200,
    "labels": [
      "Fuar standımızın genel görünümü",
      "Overview of our exhibition booth",
      "نظرة عامة على جناح المعرض"
    ]
  },
  {
    "event": "iraq",
    "path": "assets/fair-archive/iraq-booth-talk.webp",
    "w": 1600,
    "h": 1200,
    "labels": [
      "Standımızda görüşmeler",
      "Discussions at our booth",
      "نقاشات في جناحنا"
    ]
  },
  {
    "event": "iraq",
    "path": "assets/fair-archive/iraq-group.webp",
    "w": 1024,
    "h": 768,
    "labels": [
      "Fuar ekip fotoğrafı",
      "Exhibition team photograph",
      "صورة فريق المعرض"
    ]
  },
  {
    "event": "rwanda",
    "path": "assets/fair-archive/rwanda-team-meeting.webp",
    "w": 1200,
    "h": 1600,
    "labels": [
      "Fuar buluşmasından ekip fotoğrafı",
      "Group photograph at the exhibition",
      "صورة جماعية في المعرض"
    ]
  },
  {
    "event": "rwanda",
    "path": "assets/fair-archive/rwanda-booth-group.webp",
    "w": 1200,
    "h": 1600,
    "labels": [
      "Birsen standında grup buluşması",
      "Group gathering at the Birsen booth",
      "لقاء جماعي في جناح بيرسن"
    ]
  },
  {
    "event": "rwanda",
    "path": "assets/fair-archive/rwanda-booth-visitors.webp",
    "w": 1200,
    "h": 1600,
    "labels": [
      "Fuar standında farklı ziyaretçiler",
      "Visitors at the exhibition booth",
      "زوار في جناح المعرض"
    ]
  },
  {
    "event": "turkiye",
    "path": "assets/fair-archive/turkiye-visit-handshake.webp",
    "w": 1200,
    "h": 1600,
    "labels": [
      "Fuar alanında el sıkışma",
      "Handshake on the exhibition floor",
      "مصافحة في قاعة المعرض"
    ]
  },
  {
    "event": "turkiye",
    "path": "assets/fair-archive/turkiye-fair-discussion.webp",
    "w": 848,
    "h": 480,
    "labels": [
      "11. Tavukçuluk Fuarı – görüşme, video karesi",
      "11th Poultry Exhibition discussion – video still",
      "لقاء في معرض الدواجن الحادي عشر – لقطة فيديو"
    ]
  },
  {
    "event": "turkiye",
    "path": "assets/fair-archive/turkiye-fair-visitors.webp",
    "w": 848,
    "h": 480,
    "labels": [
      "11. Tavukçuluk Fuarı – ziyaretçiler, video karesi",
      "11th Poultry Exhibition visitors – video still",
      "زوار معرض الدواجن الحادي عشر – لقطة فيديو"
    ]
  },
  {
    "event": "ghana",
    "path": "assets/fair-archive/ghana-visit.webp",
    "w": 1080,
    "h": 796,
    "labels": [
      "Gana ziyareti – kurumsal buluşma",
      "Ghana visit – institutional meeting",
      "زيارة غانا – لقاء مؤسسي"
    ]
  },
  {
    "event": "rwanda",
    "path": "assets/fair-archive/rwanda-booth-encounter.webp",
    "w": 1200,
    "h": 1600,
    "labels": [
      "Fuar standında ziyaretçiyle görüşme",
      "Meeting a visitor at the exhibition booth",
      "لقاء مع زائر في جناح المعرض"
    ]
  },
  {
    "event": "rwanda",
    "path": "assets/fair-archive/rwanda-seated-discussion.webp",
    "w": 576,
    "h": 1280,
    "labels": [
      "Fuar standında görüşme",
      "Discussion at the exhibition booth",
      "نقاش في جناح المعرض"
    ]
  },
  {
    "event": "nigeria24",
    "path": "assets/fair-archive/nigeria-exhibition-visit.webp",
    "w": 1024,
    "h": 768,
    "labels": [
      "Fuar ziyareti – sektör temsilcileriyle buluşma",
      "Exhibition visit – meeting industry representatives",
      "زيارة المعرض – لقاء ممثلي القطاع"
    ]
  },
  {
    "event": "nigeria24",
    "path": "assets/fair-archive/nigeria-booth-visit.webp",
    "w": 960,
    "h": 1280,
    "labels": [
      "Fuar ziyareti – grup fotoğrafı",
      "Exhibition visit – group photograph",
      "زيارة المعرض – صورة جماعية"
    ]
  },
{
  "event": "nigeria26",
  "path": "assets/fair-archive/nigeria-2026-group.webp",
  "w": 1024,
  "h": 768,
  "labels": [
    "Fuar katılımcılarıyla bir arada",
    "With exhibition attendees",
    "مع المشاركين في المعرض"
  ]
},
{
  "event": "nigeria26",
  "path": "assets/fair-archive/nigeria-2026-visitors.webp",
  "w": 1200,
  "h": 1600,
  "labels": [
    "Fuar ziyareti – sektör temsilcileriyle buluşma",
    "Exhibition visit – meeting with industry representatives",
    "زيارة المعرض – لقاء ممثلي القطاع"
  ]
}
];
const labels={
 tr:{title:'Haberler ve Etkinlikler',kicker:'Uluslararası buluşmalar',sub:'Gerçek fuar fotoğrafları ve kurumsal video arşivimiz.',homeSub:'Dünyanın farklı bölgelerinde gerçekleşen fuar buluşmalarımızdan seçilmiş kareler.',all:'Tümü',archive:'Tüm arşivi incele',photo:'Fotoğraflar',prev:'Önceki',next:'Sonraki',pause:'Duraklat',play:'Devam et',close:'Kapat',count:'kare',future:'Fuar takvimi',pending:'Fotoğraf eşleştirmesi bekleyen kayıtlar',ghana:'Gana ziyareti — fuar değil',noPhoto:'Bu ziyaret için yayımlanabilir fotoğraf henüz eşleştirilmedi.',more:'Etkinlik arşivi: VIV MEA 2023 • MEP Riyadh 2024. Fotoğraf eşleştirmesi bekliyor.',upcoming:'VIV MEA 2027 · Abu Dabi, BAE',date:'23–25 Kasım 2027 · ADNEC',disclaimer:'Arşiv fotoğrafları gerçek etkinlik kayıtlarından seçilmiştir. Görüntülerdeki kişiler ticari ilişki veya satış iddiası değildir.'},
 en:{title:'News & events',kicker:'International meetings',sub:'Authentic exhibition photographs and our corporate video archive.',homeSub:'Selected moments from industry exhibitions around the world.',all:'All',archive:'View the full archive',photo:'Photographs',prev:'Previous',next:'Next',pause:'Pause',play:'Resume',close:'Close',count:'photos',future:'Exhibition calendar',pending:'Archive entries awaiting photo verification',ghana:'Ghana visit — not an exhibition',noPhoto:'A publishable photograph has not yet been matched to this visit.',more:'Archive: VIV MEA 2023 • MEP Riyadh 2024. Photograph matching pending.',upcoming:'VIV MEA 2027 · Abu Dhabi, UAE',date:'23–25 November 2027 · ADNEC',disclaimer:'Authentic photographs selected from the event archive. People pictured do not imply a commercial relationship or sale.'},
 ar:{title:'الأخبار والفعاليات',kicker:'لقاءات دولية',sub:'صور حقيقية للمعارض وأرشيف مقاطع الفيديو للشركة.',homeSub:'لقطات مختارة من معارض القطاع حول العالم.',all:'الكل',archive:'عرض الأرشيف الكامل',photo:'الصور',prev:'السابق',next:'التالي',pause:'إيقاف مؤقت',play:'استئناف',close:'إغلاق',count:'صور',future:'تقويم المعارض',pending:'سجلات بانتظار مطابقة الصور',ghana:'زيارة غانا — ليست معرضاً',noPhoto:'لم تتم مطابقة صورة قابلة للنشر مع هذه الزيارة حتى الآن.',more:'الأرشيف: VIV MEA 2023 • MEP الرياض 2024. مطابقة الصور قيد التحقق.',upcoming:'VIV MEA 2027 · أبوظبي، الإمارات',date:'23–25 نوفمبر 2027 · أدنيك',disclaimer:'صور حقيقية مختارة من أرشيف الفعاليات. وجود الأشخاص في الصور لا يعني وجود علاقة تجارية أو عملية بيع.'}};
const events={
 ghana:{title:'Ghana visit',localTitle:['Gana ziyareti','Ghana visit','زيارة غانا'],where:['Gana','Ghana','غانا'],when:['2025','2025','2025']},
 rwanda:{title:'VIV Africa 2026',where:['Ruanda · Kigali','Rwanda · Kigali','رواندا · كيغالي'],when:['7–8 Ekim 2026','7–8 October 2026','7–8 أكتوبر 2026']},
 uganda:{title:'Agro & Poultry Africa 2025',where:['Uganda · Kampala','Uganda · Kampala','أوغندا · كمبالا'],when:['Mayıs 2025','May 2025','مايو 2025']},
 turkiye:{title:'VIV Select Türkiye 2025',where:['Türkiye · İstanbul','Türkiye · Istanbul','تركيا · إسطنبول'],when:['24–26 Nisan 2025','24–26 April 2025','24–26 أبريل 2025']},
 nigeria26:{title:'Nigeria Poultry Show 2026',where:['Nijerya · Abeokuta','Nigeria · Abeokuta','نيجيريا · أبيوكوتا'],when:['3–5 Kasım 2026','3–5 November 2026','3–5 نوفمبر 2026']},
 nigeria24:{title:'Nigeria Poultry Show 2024',where:['Nijerya · Abeokuta','Nigeria · Abeokuta','نيجيريا · أبيوكوتا'],when:['5–7 Kasım 2024','5–7 November 2024','5–7 نوفمبر 2024']},
 iraq:{title:'Agro Pack Iraq 2023',where:['Irak','Iraq','العراق'],when:['2023','2023','2023']}
};
const n=(tag,cl,txt)=>{let e=document.createElement(tag);if(cl)e.className=cl;if(txt!==undefined)e.textContent=txt;return e};
const mediaPath=x=>x.path.startsWith('data:')?x.path:new URL(x.path,document.baseURI).href;
const lk=(title,url,cl)=>{let a=n('a',cl,title);a.href=url;if(/^https:\/\//.test(url)){a.target='_blank';a.rel='noopener noreferrer'}return a};
const b=(title,cl,fn)=>{let x=n('button',cl,title);x.type='button';x.addEventListener('click',fn);return x};
const image=(x,idx,lazy=true)=>{let img=n('img');img.src=mediaPath(x);img.alt=x.labels[idx];img.width=x.w;img.height=x.h;img.decoding='async';if(lazy)img.loading='lazy';return img};
const localized=(lang)=>labels[lang]||labels.tr;
const langIndex=lang=>({tr:0,en:1,ar:2}[lang]??0);
const routeId=lang=>({tr:'sayfa-basinda-biz',en:'sayfa-en--basinda-biz',ar:'sayfa-ar--basinda-biz'}[lang]||'sayfa-basinda-biz');
const motionReduced=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
let cleanup=()=>{},active=null;
const ribbonMedia=[26,0,3,6,8,12,16,5,18,10,14,15,19].map(i=>media[i]);
const editorialMedia=[27,21,1,2,4,7,9,11,13,17,20,22,23,24,25].map(i=>media[i]);
const eventTitle=(x,i)=>events[x.event].localTitle?.[i]||events[x.event].title;
const focalPoints={"nigeria-2026-visitors":[50,20],"rwanda-handshake-2": [50, 22], "rwanda-technical-talk": [50, 28], "uganda-booth-group": [50, 18], "turkiye-booth": [50, 50], "nigeria-booth-talk": [50, 24], "nigeria-meeting": [50, 50], "iraq-booth-talk": [50, 50], "rwanda-booth-visitors": [50, 18], "turkiye-fair-visitors": [50, 50], "ghana-visit": [50, 50], "rwanda-booth-encounter": [50, 22], "rwanda-seated-discussion": [50, 36], "nigeria-exhibition-visit": [50, 40], "nigeria-booth-visit": [50, 22]};
function editorialImage(x,i){const img=image(x,i),key=x.path.split('/').pop().replace(/\.webp$/,'');const f=focalPoints[key]||[50,50];img.style.objectPosition=f[0]+'% '+f[1]+'%';return img}
const ordered=()=>ribbonMedia;
function bindRibbon(root,lang){
 const c=localized(lang),marquee=root.querySelector('.fa-film-marquee'),edge=marquee?.querySelector('.fa-film-edge'),first=edge?.querySelector('.fa-film-group'),second=edge?.querySelector('.fa-film-group[aria-hidden="true"]');
 if(!marquee||!edge||!first||!second)return ()=>{};
 marquee.classList.add('fa-enhanced');marquee.dataset.faLive='true';edge.tabIndex=0;
 edge.setAttribute('aria-label',({tr:'Fotoğraf şeridi; yatay kaydırmak için sürükleyin veya ok tuşlarını kullanın',en:'Photo ribbon; drag or use arrow keys to scroll horizontally',ar:'شريط الصور؛ اسحب أو استخدم مفاتيح الأسهم للتمرير أفقياً'}[lang]||c.photo));
 // Static route markup is also safe before hydration; discard legacy links if present.
 for(const a of edge.querySelectorAll('a.fa-film-card,button.fa-film-card')){
  const card=n('div',a.className);card.dir=a.dir||(lang==='ar'?'rtl':'ltr');card.draggable=false;while(a.firstChild)card.append(a.firstChild);a.replaceWith(card);
 }
 for(const im of edge.querySelectorAll('img'))im.draggable=false;
 const priorPaused=!!root.querySelector('.fa-static-pause:checked,.fa-icon-pause[aria-pressed="true"]');root.querySelectorAll('.fa-static-pause,.fa-static-control,.fa-film-icon-actions').forEach(x=>x.remove());
 const actions=n('div','fa-film-icon-actions'),reduce=motionReduced();marquee.append(actions);
 let paused=reduce||priorPaused,dragged=false,pointer=null,startX=0,startPosition=0,touching=false,last=0,frame=0,width=0,stop=false,inview=true,resumeAt=0,lastWritten=edge.scrollLeft,position=edge.scrollLeft,pace=54;
 const events=new AbortController(),on=(x,type,fn,opts={})=>x.addEventListener(type,fn,{...opts,signal:events.signal});
 function measure(){width=first.getBoundingClientRect?.().width||first.scrollWidth||0;const track=edge.querySelector('.fa-film-track'),raw=track?getComputedStyle(track).getPropertyValue('--fa-speed').trim():'';const seconds=parseFloat(raw);if(root.closest('.fa-static-film')&&width&&seconds>0)pace=width/(raw.endsWith('ms')?seconds/1000:seconds);else pace=54;}
 function normalize(v){return reduce?Math.max(0,Math.min(edge.scrollWidth-edge.clientWidth,v)):width?((v%width)+width)%width:v}
 function write(v){position=normalize(v);lastWritten=Math.round(position);edge.scrollLeft=lastWritten}
 let io;if(typeof IntersectionObserver==='function'){inview=false;io=new IntersectionObserver(entries=>{inview=entries.some(x=>x.isIntersecting)},{threshold:.08});io.observe(edge)}let ro;if(typeof ResizeObserver==='function'){ro=new ResizeObserver(measure);ro.observe(first)}measure();
 const pause=b('','fa-icon-pause',()=>{paused=!paused;position=edge.scrollLeft;setIcon()});const glyph=n('span','fa-pause-symbol','Ⅱ');glyph.setAttribute('aria-hidden','true');pause.append(glyph);actions.append(pause);
 function setIcon(){pause.setAttribute('aria-pressed',String(paused));pause.setAttribute('aria-label',paused?c.play:c.pause);pause.title=paused?c.play:c.pause;glyph.textContent=paused?'▶':'Ⅱ'}setIcon();
 marquee.classList.toggle('fa-reduced',reduce);pause.hidden=reduce;second.hidden=reduce;
 on(edge,'dragstart',e=>e.preventDefault());on(edge,'click',e=>{if(e.target.closest('.fa-film-card')){e.preventDefault();e.stopImmediatePropagation()}},{capture:true});
 on(edge,'pointerdown',e=>{if(e.pointerType==='touch'||e.button!==0||!e.isPrimary)return;pointer=e.pointerId;startX=e.clientX;dragged=false;edge.classList.add('fa-drag-ready')});
 on(edge,'pointermove',e=>{if(e.pointerId!==pointer||!(e.buttons&1))return;const dx=e.clientX-startX;if(!dragged&&Math.abs(dx)>6){dragged=true;startPosition=edge.scrollLeft;startX=e.clientX;edge.classList.add('fa-dragging');try{edge.setPointerCapture(e.pointerId)}catch{}}if(dragged){e.preventDefault();write(startPosition-(e.clientX-startX))}});
 const end=e=>{if(e.pointerId!==pointer)return;pointer=null;position=edge.scrollLeft;dragged=false;last=0;resumeAt=0;edge.classList.remove('fa-drag-ready','fa-dragging')};
 on(edge,'pointerup',end);on(edge,'pointercancel',end);on(edge,'lostpointercapture',end);on(edge,'pointerleave',e=>{if(!dragged)end(e)});
 on(edge,'touchstart',()=>{touching=true;position=edge.scrollLeft},{passive:true});
 const touchEnd=()=>{touching=false;position=edge.scrollLeft;resumeAt=performance.now()+140;last=0};
 on(edge,'touchend',touchEnd,{passive:true});on(edge,'touchcancel',touchEnd,{passive:true});
 on(edge,'scroll',()=>{if(touching||(Math.abs(edge.scrollLeft-lastWritten)>2&&!dragged)){position=edge.scrollLeft;resumeAt=performance.now()+140}},{passive:true});
 on(edge,'keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const delta=Math.max(180,edge.clientWidth*.65);write(e.key==='Home'?0:e.key==='End'?(reduce?edge.scrollWidth-edge.clientWidth:width-edge.clientWidth):edge.scrollLeft+(e.key==='ArrowRight'?delta:-delta));resumeAt=performance.now()+140;last=0});
 function advance(now){if(stop)return;if(!last)last=now;const dt=Math.min(80,now-last);last=now;if(width&&inview&&!paused&&!dragged&&!touching&&!document.hidden&&now>=resumeAt&&edge.isConnected)write(position+(lang==='ar'?-1:1)*pace*dt/1000);frame=requestAnimationFrame(advance)}
 if(!reduce&&typeof requestAnimationFrame==='function')frame=requestAnimationFrame(advance);
 return ()=>{stop=true;delete marquee.dataset.faLive;events.abort();if(typeof cancelAnimationFrame==='function')cancelAnimationFrame(frame);ro?.disconnect();io?.disconnect();}
}
function makeRibbon(root,lang){
 const c=localized(lang),i=langIndex(lang),marquee=n('div','fa-film-marquee'),edge=n('div','fa-film-edge'),track=n('div','fa-film-track'),first=n('div','fa-film-group'),second=n('div','fa-film-group');
 second.setAttribute('aria-hidden','true');track.append(first,second);edge.append(track);
 const railTop=n('div','fa-film-rail'),railBottom=n('div','fa-film-rail');railTop.setAttribute('aria-hidden','true');railBottom.setAttribute('aria-hidden','true');marquee.append(railTop,edge,railBottom);root.append(marquee);
 function card(x){const e=n('div','fa-film-card');if(x.h>x.w)e.classList.add('fa-portrait');e.dir=lang==='ar'?'rtl':'ltr';e.draggable=false;const img=image(x,i,true);img.draggable=false;e.append(img,n('span','fa-film-name',events[x.event].title));return e}
 for(const x of ordered()){first.append(card(x));second.append(card(x))}
 return bindRibbon(root,lang);
}
function syncPressTitle(page){
 const lang=page.lang||'tr',target=routeId(lang),c=localized(lang);
 if(page.dataset.corpPage!=='press'||page.id!==target||location.hash!=='#'+target)return;
 const heading=page.querySelector('.corp-hero h1');if(heading&&heading.textContent!==c.title)heading.textContent=c.title;
 const crumb=page.querySelector('.bk-corp-breadcrumb [aria-current="page"]');if(crumb&&crumb.textContent!==c.title)crumb.textContent=c.title;
 const description=page.querySelector('.bk-corp-banner-description');if(description&&description.textContent!==c.sub)description.textContent=c.sub;
 const title=c.title+' | '+(lang==='ar'?'بيرسن كيميا':'Birsen Kimya');if(document.title!==title)document.title=title;
}
function archive(page){const lang=page.lang||'tr',c=localized(lang),i=langIndex(lang),grid=page.querySelector('.corp-press-grid');if(!grid)return ()=>{};
 const host=grid.parentElement;syncPressTitle(page);
 host.querySelectorAll('.bk-fair-archive').forEach(x=>x.remove());const root=n('section','bk-fair-archive fa-top'),lower=n('section','bk-fair-archive fa-editorial');root.setAttribute('aria-label',c.title);lower.setAttribute('aria-label',c.photo);host.append(root,lower);host.style.display='flex';host.style.flexDirection='column';
 const film=n('div','fa-film');root.append(film);
 const photoGrid=n('div','fa-grid'),photoHeading=n('div','fa-title',c.photo);photoHeading.setAttribute('role','heading');photoHeading.setAttribute('aria-level','2');lower.append(photoHeading,photoGrid);
 let list=editorialMedia.slice(),pos=0;const dialog=n('dialog','fa-viewer'),bar=n('header'),viewerTitle=n('strong',''),close=b(c.close,'fa-control',()=>dialog.close()),photo=n('img'),viewerCtl=n('div','fa-controls');let opener=null;bar.append(viewerTitle,close);dialog.append(bar,photo,viewerCtl);lower.append(dialog);
 function show(d=0){pos=(pos+d+list.length)%list.length;const x=list[pos];photo.src=mediaPath(x);photo.alt=x.labels[i];viewerTitle.textContent=eventTitle(x,i)+' · '+(pos+1)+' / '+list.length}
 viewerCtl.append(b(c.prev,'fa-control',()=>show(-1)),b(c.next,'fa-control',()=>show(1)));
 dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(e.key==='ArrowRight'?1:-1)}});
 dialog.addEventListener('close',()=>{photo.removeAttribute('src');opener?.focus()});
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 for(const x of editorialMedia){let f=b('','fa-photo',()=>{opener=f;list=editorialMedia.slice();pos=list.indexOf(x);show();dialog.showModal();close.focus()});let caption=n('span','');caption.append(n('small','',eventTitle(x,i)),document.createTextNode(x.labels[i]));f.append(editorialImage(x,i),caption);photoGrid.append(f)}
 const stop=makeRibbon(film,lang);
 const calendar=n('div','fa-calendar'),pending=n('div'),future=n('div','fa-future-pair');
 pending.append(n('div','fa-kicker',c.pending),n('p','',c.more));
 const upcomingTitle=({tr:'Katılacağımız fuarlar',en:'Exhibitions we will attend',ar:'المعارض التي سنشارك فيها'}[lang]||'Katılacağımız fuarlar');
 const dates=({tr:['9–11 Haziran 2027 · İstanbul Fuar Merkezi, Türkiye','23–25 Kasım 2027 · ADNEC, Abu Dabi, BAE'],en:['9–11 June 2027 · Istanbul Expo Center, Türkiye','23–25 November 2027 · ADNEC, Abu Dhabi, UAE'],ar:['9–11 يونيو 2027 · مركز إسطنبول للمعارض، تركيا','23–25 نوفمبر 2027 · أدنيك، أبوظبي، الإمارات']}[lang]||['9–11 June 2027 · Istanbul Expo Center, Türkiye','23–25 November 2027 · ADNEC, Abu Dhabi, UAE']);
 const futureHead=n('div','fa-kicker',upcomingTitle),pair=n('div','fa-future-grid');future.append(futureHead,pair);
 ['VIV Select Türkiye 2027','VIV MEA 2027'].forEach((name,k)=>{const card=n('article','fa-future-card');const poster=n('img','fa-poster');poster.src=new URL(['assets/fair-archive/viv-turkiye-2027-poster.svg?v=20261225viv1','assets/fair-archive/viv-mea-2027-poster.svg?v=20261225viv1'][k],document.baseURI).href;poster.alt='';poster.loading='lazy';poster.decoding='async';poster.width=1120;poster.height=600;card.append(poster,n('h3','',name),n('p','fa-date',dates[k]));pair.append(card)});
 calendar.append(future,pending);lower.append(calendar,n('div','fa-note',c.disclaimer));
 return ()=>{stop();if(dialog.open)dialog.close()}

}
// Official visitor destinations; only the two upcoming exhibition poster cards.
function linkFutureCards(page){
 const lang=(page.lang||'tr').toLowerCase().split('-')[0];
 const label=({tr:'Ziyaretçi kaydı',en:'Visitor registration',ar:'تسجيل الزوار'}[lang]||'Visitor registration');
 const urls={
  'viv-turkiye-2027-poster.svg':lang==='tr'?'https://www.vivturkiye.com/ziyaretci-kaydi':'https://www.vivturkiye.com/en/visitor-registration',
  'viv-mea-2027-poster.svg':'https://mea.viv.net/visit'
 };
 for(const card of page.querySelectorAll('.fa-future-grid > article.fa-future-card')){
  const img=card.querySelector('.fa-poster'),title=card.querySelector('h3');
  if(!img||!title)continue;
  const href=urls[new URL(img.src,document.baseURI).pathname.split('/').pop()];
  if(!href)continue;
  const link=document.createElement('a');link.className=card.className;
  link.href=href;link.target='_blank';link.rel='noopener noreferrer';
  link.style.display='block';link.style.textDecoration='none';link.style.cursor='pointer';
  link.setAttribute('aria-label',title.textContent+' — '+label);
  while(card.firstChild)link.append(card.firstChild);
  const cta=document.createElement('p');cta.className='fa-date';cta.textContent=label+' ↗';
  cta.style.fontWeight='700';cta.style.setProperty('color','#165985','important');
  link.append(cta);card.replaceWith(link);
 }
}
function refresh(){
 let p;try{if(typeof activePage==='function')p=activePage()}catch{}p=p||document.getElementById(location.hash.slice(1)||'sayfa-giris')||document.querySelector('.screen:not([hidden])');
 if(!p||p.id==='site-yonetim'||document.body.classList.contains('bk-admin-mode')){cleanup();active=null;return}
 const press=p.dataset.corpPage==='press';
 if(press){syncPressTitle(p);linkFutureCards(p);window.BK_GALLERY_VISIBILITY?.(p)}
 if(p===active&&(press?p.querySelector('.fa-film-marquee[data-fa-live="true"]')&&!p.querySelector('.bk-fair-home'):!p.querySelector('.bk-fair-home')))return;
 cleanup();active=p;p.querySelectorAll('.bk-fair-home').forEach(x=>x.remove());
 if(!press){cleanup=()=>{};return}
 const top=p.querySelector('.bk-fair-archive.fa-top .fa-film'),lower=p.querySelector('.bk-fair-archive.fa-editorial');
 if(top?.querySelector('.fa-film-edge')&&lower){
  const stop=bindRibbon(top,p.lang||'tr');cleanup=()=>{stop();const d=lower.querySelector('dialog.fa-viewer');if(d?.open)d.close()};
 }else {cleanup=archive(p);linkFutureCards(p);window.BK_GALLERY_VISIBILITY?.(p)}
}
const css=/*CSS*/null;if(css){let style=n('style');style.textContent=css;document.head.append(style)}else if(!document.getElementById('bk-fair-style')){let style=n('link');style.id='bk-fair-style';style.rel='stylesheet';style.href=new URL('fair-archive.css?v=10',document.baseURI).href;document.head.append(style)}
function enforceTitle(){const id=location.hash.slice(1);if(!['sayfa-basinda-biz','sayfa-en--basinda-biz','sayfa-ar--basinda-biz'].includes(id))return;const page=document.getElementById(id);if(page)syncPressTitle(page)}
window.BK_FAIR={refresh};window.addEventListener('hashchange',()=>{enforceTitle();refresh()});document.addEventListener?.('bk:menu-rendered',()=>{enforceTitle();refresh()});
if(typeof MutationObserver==='function'){
 for(const page of document.querySelectorAll('.screen')){
  new MutationObserver(refresh).observe(page,{childList:true});
  if(page.dataset.corpPage==='press')new MutationObserver(enforceTitle).observe(page,{childList:true,subtree:true,characterData:true});
 }
 new MutationObserver(enforceTitle).observe(document.head,{childList:true,subtree:true,characterData:true});
}
enforceTitle();refresh();
})();
