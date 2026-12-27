/* Why icon interaction: preloads only near visible home; enables focus/tap, not route changes. */
(()=>{
 const effects=new Set(["lightbulb","chichken","productivity","earnings","heart-rate","favorites","incident","truck"]);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function init(page){
  const why=page.querySelector('.corp-main > .bk-why');if(!why)return false;
  const preloads=new Map();
  let observer;
  if('IntersectionObserver' in window)observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){observer.unobserve(entry.target);preloads.get(entry.target)?.()}},{rootMargin:'240px',threshold:0});
  for(const card of why.querySelectorAll('.bk-why-item')){
   const icon=card.querySelector('.bk-why-icon'),key=icon?.querySelector('img[data-corp-asset]')?.dataset.corpAsset?.replace(/^why-/,'');
   if(!effects.has(key)||card.dataset.bkWhyInnerReady==='1')continue;
   card.dataset.bkWhyInnerReady='1';card.tabIndex=0;
   let loading=false,timer;
   const load=()=>{if(reduced.matches||loading||icon.classList.contains('bk-why-inner-ready'))return;loading=true;const sprite=new Image();sprite.onload=()=>{loading=false;icon.classList.add('bk-why-inner-ready')};sprite.onerror=()=>{loading=false};sprite.src='assets/why-'+key+'-parts-v2.webp'};
   preloads.set(card,load);if(observer)observer.observe(card);
   card.addEventListener('pointerenter',load,{passive:true});card.addEventListener('focusin',load);
   card.addEventListener('pointerup',e=>{if(e.pointerType!=='touch'&&e.pointerType!=='pen')return;if(reduced.matches)return;load();clearTimeout(timer);card.classList.remove('bk-why-inner-play');requestAnimationFrame(()=>requestAnimationFrame(()=>{card.classList.add('bk-why-inner-play');timer=setTimeout(()=>card.classList.remove('bk-why-inner-play'),1750)}))},{passive:true});
  }
  return true;
 }
 for(const page of document.querySelectorAll('.screen[data-corp-page="home"]')){
  if(!init(page)&&'MutationObserver' in window){
   const watch=new MutationObserver(()=>{if(init(page))watch.disconnect()});
   watch.observe(page,{childList:true});
  }
 }
})();
