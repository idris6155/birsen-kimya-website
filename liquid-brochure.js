/* Product-specific brochure links only; loaded by the 3 liquid catalogue routes and their 54 canonical detail pages. */
(()=>{
 'use strict';
 const labels={tr:['Broşürü indir (PDF)','İngilizce ürün broşürünü indir'],en:['Download brochure (PDF)','Download the English product brochure'],ar:['تنزيل الكتيب (PDF)','تنزيل كتيب المنتج باللغة الإنجليزية']};
 const visible=new Set(['biracidplus','birboost','bircid','birheat','birliv','birment','birment-plus','birsamin','birvit-ad3e','birvit-adek-2','birvit-b-complex','birvit-c','birvit-e-sel','broment','electro-super','garlibir','megacholine','stbir']);
 function place(){
  for(const node of document.querySelectorAll('.screen.bk-product-detail')){
   const key=typeof bkLiquidSlug==='function'?bkLiquidSlug(node.id):null;
   if(!visible.has(key))continue;
   const detail=node.querySelector('.liquid-detail'),actions=detail?.querySelector('.bk-detail-actions');
   if(!actions||!actions.querySelector('.offer'))continue;
   let link=detail.querySelector('.bk-liquid-brochure');
   if(link&&link.parentNode===actions)continue;
   const [label,description]=labels[node.lang]||labels.tr;
   if(!link)link=document.createElement('a');
   link.className='btn bk-detail-more bk-liquid-brochure';link.textContent=label;
   link.href='assets/brochures/liquid-'+key+'-en.pdf';link.download='Birsen-Kimya-'+key+'-brochure-en.pdf';link.title=description;link.setAttribute('aria-label',description+' (PDF)');
   actions.append(link);
  }
 }
 let pending=false;function schedule(){if(pending)return;pending=true;queueMicrotask(()=>{pending=false;place()})}
 function start(){place();new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
