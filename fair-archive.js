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
  }
];
const labels={
 tr:{title:'Fuarlar ve etkinlikler',kicker:'Uluslararası buluşmalar',sub:'Gerçek fuar fotoğrafları ve kurumsal video arşivimiz.',homeSub:'Dünyanın farklı bölgelerinde gerçekleşen fuar buluşmalarımızdan seçilmiş kareler.',all:'Tümü',archive:'Tüm arşivi incele',photo:'Fotoğraflar',prev:'Önceki',next:'Sonraki',pause:'Duraklat',play:'Devam et',close:'Kapat',count:'kare',future:'Fuar takvimi',pending:'Fotoğraf eşleştirmesi bekleyen kayıtlar',ghana:'Gana ziyareti — fuar değil',noPhoto:'Bu ziyaret için yayımlanabilir fotoğraf henüz eşleştirilmedi.',more:'Etkinlik arşivi: VIV MEA 2023 • MEP Riyadh 2024 • Nigeria Poultry Show 2026. Fotoğraf eşleştirmesi bekliyor.',upcoming:'VIV MEA 2027 · Abu Dabi, BAE',date:'23–25 Kasım 2027 · ADNEC',eventLink:'Organizatörün etkinlik sayfası',status:'Etkinlik tarihi doğrulandı; Birsen katılım ve stant bilgisi ayrıca teyit edilecek.',video:'Agro Pack Iraq 2023 – stant videosu',watch:'Sessiz arşiv videosunu aç',disclaimer:'Arşiv fotoğrafları gerçek etkinlik kayıtlarından seçilmiştir. Görüntülerdeki kişiler ticari ilişki veya satış iddiası değildir.'},
 en:{title:'Exhibitions & events',kicker:'International meetings',sub:'Authentic exhibition photographs and our corporate video archive.',homeSub:'Selected moments from industry exhibitions around the world.',all:'All',archive:'View the full archive',photo:'Photographs',prev:'Previous',next:'Next',pause:'Pause',play:'Resume',close:'Close',count:'photos',future:'Exhibition calendar',pending:'Archive entries awaiting photo verification',ghana:'Ghana visit — not an exhibition',noPhoto:'A publishable photograph has not yet been matched to this visit.',more:'Archive: VIV MEA 2023 • MEP Riyadh 2024 • Nigeria Poultry Show 2026. Photograph matching pending.',upcoming:'VIV MEA 2027 · Abu Dhabi, UAE',date:'23–25 November 2027 · ADNEC',eventLink:'Official organiser event page',status:'Event date verified; Birsen participation and booth details are subject to confirmation.',video:'Agro Pack Iraq 2023 – booth video',watch:'Open silent archive video',disclaimer:'Authentic photographs selected from the event archive. People pictured do not imply a commercial relationship or sale.'},
 ar:{title:'المعارض والفعاليات',kicker:'لقاءات دولية',sub:'صور حقيقية للمعارض وأرشيف مقاطع الفيديو للشركة.',homeSub:'لقطات مختارة من معارض القطاع حول العالم.',all:'الكل',archive:'عرض الأرشيف الكامل',photo:'الصور',prev:'السابق',next:'التالي',pause:'إيقاف مؤقت',play:'استئناف',close:'إغلاق',count:'صور',future:'تقويم المعارض',pending:'سجلات بانتظار مطابقة الصور',ghana:'زيارة غانا — ليست معرضاً',noPhoto:'لم تتم مطابقة صورة قابلة للنشر مع هذه الزيارة حتى الآن.',more:'الأرشيف: VIV MEA 2023 • MEP الرياض 2024 • Nigeria Poultry Show 2026. مطابقة الصور قيد التحقق.',upcoming:'VIV MEA 2027 · أبوظبي، الإمارات',date:'23–25 نوفمبر 2027 · أدنيك',eventLink:'صفحة الفعالية لدى المنظم',status:'تم التحقق من موعد الفعالية، وتخضع مشاركة بيرسن وتفاصيل الجناح للتأكيد.',video:'Agro Pack Iraq 2023 – فيديو الجناح',watch:'فتح فيديو الأرشيف الصامت',disclaimer:'صور حقيقية مختارة من أرشيف الفعاليات. وجود الأشخاص في الصور لا يعني وجود علاقة تجارية أو عملية بيع.'}};
const events={
 rwanda:{title:'VIV Africa 2026',where:['Ruanda · Kigali','Rwanda · Kigali','رواندا · كيغالي'],when:['7–8 Ekim 2026','7–8 October 2026','7–8 أكتوبر 2026'],url:'https://africa.viv.net/artikelen/viv-africa-2026-concludes-in-kigali-connecting-african-markets-with-international-industry-expertise'},
 uganda:{title:'Agro & Poultry Africa 2025',where:['Uganda · Kampala','Uganda · Kampala','أوغندا · كمبالا'],when:['Mayıs 2025','May 2025','مايو 2025'],url:'https://visitkampala.kcca.go.ug/city_event/4th-agro-and-poultry-africa-2025'},
 turkiye:{title:'VIV Select Türkiye 2025',where:['Türkiye · İstanbul','Türkiye · Istanbul','تركيا · إسطنبول'],when:['24–26 Nisan 2025','24–26 April 2025','24–26 أبريل 2025'],url:'https://www.vivturkey.com/en/news.php?id=3'},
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
const ordered=()=>{const queues=Object.keys(events).map(k=>media.filter(x=>x.event===k));const result=[];for(let j=0;queues.some(q=>q.length>j);j++)for(const q of queues)if(q[j])result.push(q[j]);return result};
function makeRibbon(root,lang,openPhoto){
 const c=localized(lang),i=langIndex(lang),marquee=n('div','fa-film-marquee'),edge=n('div','fa-film-edge'),track=n('div','fa-film-track'),first=n('div','fa-film-group'),second=n('div','fa-film-group'),ctl=n('div','fa-controls'),actions=n('div','fa-film-actions');
 second.setAttribute('aria-hidden','true');edge.setAttribute('aria-label',c.photo);track.append(first,second);edge.append(track);
 const railTop=n('div','fa-film-rail'),railBottom=n('div','fa-film-rail');railTop.setAttribute('aria-hidden','true');railBottom.setAttribute('aria-hidden','true');marquee.append(railTop,edge,railBottom,actions);actions.append(ctl,n('span','fa-note',({tr:'Gerçek arşiv fotoğrafları',en:'Authentic archive photographs',ar:'صور حقيقية من الأرشيف'}[lang]||'Gerçek arşiv fotoğrafları')));root.append(marquee);
 const all=ordered(),reduce=motionReduced();let manually=reduce,paused=reduce;
 function card(x,clone){const e=openPhoto?b('','fa-film-card',()=>openPhoto(x,e)):lk('','#'+routeId(lang),'fa-film-card');if(x.h>x.w)e.classList.add('fa-portrait');e.setAttribute('dir',lang==='ar'?'rtl':'ltr');e.setAttribute('aria-label',events[x.event].title+' – '+x.labels[i]);if(clone)e.tabIndex=-1;e.append(image(x,i,true),n('span','fa-film-name',events[x.event].title));return e}
 for(const x of all){first.append(card(x,false));second.append(card(x,true))}
 function speed(){const px=first.getBoundingClientRect?.().width||first.scrollWidth||4420;track.style.setProperty('--fa-speed',(Math.max(75,px/36)).toFixed(2)+'s')}
 let ro;if(typeof ResizeObserver==='function'){ro=new ResizeObserver(speed);ro.observe(first)}speed();
 function apply(){marquee.classList.toggle('fa-paused',paused);marquee.classList.toggle('fa-manual',manually);pause.textContent=manually?c.play:paused?c.play:c.pause;pause.setAttribute('aria-pressed',String(paused||manually))}
 const pause=b(c.pause,'fa-control',()=>{if(manually){manually=false;paused=false;edge.scrollLeft=0}else paused=!paused;apply()});
 const prev=b(c.prev,'fa-control',()=>manualStep(-1)),next=b(c.next,'fa-control',()=>manualStep(1));ctl.append(prev,pause,next);
 function manualStep(d){manually=true;paused=true;apply();edge.scrollBy?.({left:d*(lang==='ar'?-1:1)*Math.max(220,edge.clientWidth*.75),behavior:reduce?'auto':'smooth'})}
 first.addEventListener('focusin',e=>{if(!e.target?.classList?.contains('fa-film-card'))return;manually=true;paused=true;apply();e.target.scrollIntoView?.({block:'nearest',inline:'nearest',behavior:'auto'})});
 if(reduce){marquee.classList.add('fa-reduced');pause.disabled=true;pause.textContent=({tr:'Hareket azaltıldı',en:'Reduced motion',ar:'تم تقليل الحركة'}[lang]||'Hareket azaltıldı')}apply();if(reduce)pause.textContent=({tr:'Hareket azaltıldı',en:'Reduced motion',ar:'تم تقليل الحركة'}[lang]||'Hareket azaltıldı');
 return ()=>{ro?.disconnect();marquee.classList.add('fa-paused')}
}
function home(page){const lang=page.lang||'tr',c=localized(lang);const main=page.querySelector('main');if(!main)return ()=>{};
 let root=main.querySelector('.bk-fair-home');if(root)root.remove();root=n('section','bk-fair-home');root.setAttribute('aria-label',c.title);
 const heading=n('div','fa-heading'),head=n('div'),title=n('div','fa-title',c.title);title.setAttribute('role','heading');title.setAttribute('aria-level','2');head.append(n('div','fa-kicker',c.kicker),title,n('div','fa-subtitle',c.homeSub));heading.append(head,lk(c.archive,'#'+routeId(lang),'fa-action'));root.append(heading);main.append(root);return makeRibbon(root,lang)
}
function archive(page){const lang=page.lang||'tr',c=localized(lang),i=langIndex(lang),grid=page.querySelector('.corp-press-grid');if(!grid)return ()=>{};
 const host=grid.parentElement,hero=page.querySelector('.corp-hero h1');if(hero)hero.textContent=c.title;
 const description=page.querySelector('.bk-corp-banner-description');if(description)description.textContent=c.sub;
 let root=host.querySelector('.bk-fair-archive');if(root)root.remove();root=n('section','bk-fair-archive');root.setAttribute('aria-label',c.title);host.append(root);host.style.display='flex';host.style.flexDirection='column';
 const film=n('div','fa-film'),headingWrap=n('div','fa-heading'),headingCopy=n('div'),title=n('div','fa-title',c.title);title.setAttribute('role','heading');title.setAttribute('aria-level','2');headingCopy.append(n('div','fa-kicker',c.kicker),title,n('div','fa-subtitle',c.sub));headingWrap.append(headingCopy);film.append(headingWrap);root.append(film);
 const filters=n('div','fa-filter'),photoGrid=n('div','fa-grid'),count=n('div','fa-note');count.setAttribute('aria-live','polite');root.append(filters,count,photoGrid);
 let selected='all',list=media.slice(),pos=0;const dialog=n('dialog','fa-viewer'),bar=n('header'),viewerTitle=n('strong',''),close=b(c.close,'fa-control',()=>dialog.close()),photo=n('img'),viewerCtl=n('div','fa-controls');let opener=null;bar.append(viewerTitle,close);dialog.append(bar,photo,viewerCtl);root.append(dialog);
 let filterBtns=[];function apply(k){selected=k;list=k==='all'?media.slice():media.filter(x=>x.event===k);pos=0;filterBtns.forEach(a=>a.setAttribute('aria-pressed',String(a.dataset.key===k)));cards.forEach(a=>a.hidden=k!=='all'&&a.dataset.key!==k);count.textContent=list.length+' '+c.count;}
 function show(d=0){pos=(pos+d+list.length)%list.length;const x=list[pos];photo.src=mediaPath(x);photo.alt=x.labels[i];viewerTitle.textContent=events[x.event].title+' · '+(pos+1)+' / '+list.length}
 viewerCtl.append(b(c.prev,'fa-control',()=>show(-1)),b(c.next,'fa-control',()=>show(1)));
 dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(e.key==='ArrowRight'?1:-1)}});
 dialog.addEventListener('close',()=>{photo.removeAttribute('src');opener?.focus()});
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 for(let k of ['all',...Object.keys(events)]){const f=b(k==='all'?c.all:events[k].where[i].split(' · ')[0],'',()=>apply(k));f.dataset.key=k;filters.append(f);filterBtns.push(f)}
 const cards=media.map(x=>{let f=b('','fa-photo',()=>{opener=f;pos=list.indexOf(x);show();dialog.showModal();close.focus()});f.dataset.key=x.event;let caption=n('span','');caption.append(n('small','',events[x.event].title),document.createTextNode(x.labels[i]));f.append(image(x,i),caption);photoGrid.append(f);return f});
 const stop=makeRibbon(film,lang,(x,trigger)=>{if(selected!=='all')apply('all');opener=trigger;pos=list.indexOf(x);show();dialog.showModal();close.focus()});
 const videoBox=n('div','fa-video'),video=n('video');video.controls=true;video.muted=true;video.playsInline=true;video.preload='none';video.hidden=true;video.setAttribute('aria-label',c.video);const source=/*VIDEO*/'assets/fair-archive/iraq-stand-2023-muted.mp4';
 const watch=b(c.watch,'fa-action',()=>{video.hidden=false;if(!video.src)video.src=source.startsWith('data:')?source:new URL(source,document.baseURI).href;video.focus()});videoBox.append(n('div','fa-kicker',c.video),watch,video);root.append(videoBox);
 const calendar=n('div','fa-calendar'),pending=n('div'),future=n('div','fa-future');pending.append(n('div','fa-kicker',c.pending),n('h3','',c.ghana),n('p','',c.noPhoto),n('p','',c.more));future.append(n('div','fa-kicker',c.future),n('h3','',c.upcoming),n('p','',c.date),n('p','',c.status),lk(c.eventLink,'https://mea.viv.net/','fa-action'));calendar.append(pending,future);root.append(calendar,n('div','fa-note',c.disclaimer));apply('all');
 return ()=>{stop();video.pause();if(dialog.open)dialog.close()}
}
function refresh(){let p;try{if(typeof activePage==='function')p=activePage()}catch{}p=p||document.getElementById(location.hash.slice(1)||'sayfa-giris')||document.querySelector('.screen:not([hidden])');if(!p||p.id==='site-yonetim'||document.body.classList.contains('bk-admin-mode')){cleanup();active=null;return}if(p===active&&p.querySelector('.bk-fair-home,.bk-fair-archive'))return;cleanup();active=p;cleanup=p.dataset.corpPage==='home'?home(p):p.dataset.corpPage==='press'?archive(p):()=>{}}
const css=/*CSS*/null;if(css){let style=n('style');style.textContent=css;document.head.append(style)}else if(!document.getElementById('bk-fair-style')){let style=n('link');style.id='bk-fair-style';style.rel='stylesheet';style.href=new URL('fair-archive.css?v=2',document.baseURI).href;document.head.append(style)}
window.BK_FAIR={refresh};window.addEventListener('hashchange',refresh);document.addEventListener?.('bk:menu-rendered',refresh);if(typeof MutationObserver==='function')for(const page of document.querySelectorAll('.screen'))new MutationObserver(refresh).observe(page,{childList:true});refresh();
})();
