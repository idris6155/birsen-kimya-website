// Primary page titles come from the same generated metadata used by clean public URLs.
const bkPrimaryEntryMeta=(()=>{try{return JSON.parse(document.getElementById('bk-primary-meta')?.textContent||'{}')}catch{return {}}})();
function bkPageEntryMeta(page){return page&&Object.prototype.hasOwnProperty.call(bkPrimaryEntryMeta,page.id)?bkPrimaryEntryMeta[page.id]:null}
function bkPublicPageTitle(page){return bkPageEntryMeta(page)?.title||(page.querySelector('h1')?.textContent.trim()||page.id)+' | '+(page.lang==='ar'?'بيرسن كيميا':'Birsen Kimya')}
function activePage(){return document.querySelector('.screen.bk-route-hold') || document.querySelector('.screen:target') || document.getElementById('sayfa-giris')}
function activate(){const page=activePage();document.documentElement.lang=page.lang;document.title=bkPublicPageTitle(page);document.querySelector('meta[name="description"]').content=bkPageEntryMeta(page)?.description||(page.querySelector(".word-description p,.seo-copy p,.copy p")?.textContent || page.querySelector("h1").textContent).slice(0,160);if(!window.bkLanguageScrollRestore?.(page))window.scrollTo({top:0,left:0,behavior:'instant'})}
window.addEventListener('hashchange',activate);activate();
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#sayfa-"]');if(!a)return;const p=activePage();p.querySelectorAll('details[open]').forEach(d=>d.open=false);p.querySelector('.menu').classList.remove('open');p.querySelector('.mob').setAttribute('aria-expanded','false');if(location.hash===a.hash)window.scrollTo({top:0,left:0,behavior:'instant'});});
document.addEventListener('click',event=>{const b=event.target.closest('.mob');if(b){b.setAttribute('aria-expanded',String(activePage().querySelector('.menu').classList.toggle('open')))}for(const d of activePage().querySelectorAll('details[open]'))if(!d.contains(event.target))d.open=false;});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const p=activePage();p.querySelectorAll('details').forEach(d=>d.open=false);p.querySelector('.menu').classList.remove('open');p.querySelector('.mob').setAttribute('aria-expanded','false')}});

/* Corporate reference slider: no automatic timing, no animation. */
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-bk-step]');if(!button)return;
 const carousel=button.closest('[data-bk-carousel]');if(!carousel)return;
 const slides=Array.from(carousel.querySelectorAll('[data-bk-slide]'));if(!slides.length)return;
 const current=slides.findIndex(s=>!s.hidden);const next=(Math.max(0,current)+Number(button.dataset.bkStep)+slides.length)%slides.length;
 slides.forEach((s,i)=>{s.hidden=i!==next;});
});
document.addEventListener('toggle',e=>{
 const d=e.target;if(!d.matches?.('.screen .menu details')||!d.open)return;
 const menu=d.closest('.menu');menu?.querySelectorAll('details[open]').forEach(x=>{if(x!==d&&!x.contains(d)&&!d.contains(x))x.open=false;});
},true);
