// Public, independently loaded route data. The legacy whole-catalogue data is used only when editing.
const bkPages=Object.create(null),bkRouteRequests=new Map();
let bkFullPromise=null;
const bkRoot=new URL('./',document.baseURI);
function bkMount(id){
 const node=document.getElementById(id),row=bkPages[id];
 if(!node||node.querySelector('main')||!row)return;
 const [h,links,body,f]=row;let i=0;
 node.innerHTML=bkShared[h].replaceAll('BKID-nav',id+'-nav').replace(/#BKLANG/g,()=>'#'+links[i++])+body+bkShared[f];
 if(node.dataset.corpPage==='press'){
  const grid=node.querySelector('.corp-press-grid'),copy={
   tr:['8. Tavukçuluk ve Teknolojileri İhtisas Fuarı','Birsen Kimya fuar görüntüleri.'],
   en:['8th Poultry and Technologies Exhibition','Birsen Kimya at the exhibition.'],
   ar:['المعرض الثامن للدواجن وتقنياتها','لقطات من مشاركة بيرسن كيميا في المعرض.']
  }[node.lang];
  if(grid&&copy&&!grid.querySelector('.bk-fair-video')){
   const article=document.createElement('article');article.className='corp-press-card bk-fair-video';
   const video=document.createElement('video');video.controls=true;video.preload='none';video.playsInline=true;video.poster='assets/fuar-8.webp';video.src='assets/fuar-8.mp4';video.setAttribute('aria-label',copy[0]);video.style.cssText='width:100%;aspect-ratio:16/9;object-fit:contain;background:#10243a;display:block';
   const info=document.createElement('div'),title=document.createElement('h2'),desc=document.createElement('p');title.textContent=copy[0];desc.textContent=copy[1];info.append(title,desc);article.append(video,info);grid.append(article);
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
  const p=fetch(new URL('routes-v19/'+id+'.json',bkRoot),{signal:AbortSignal.timeout(15000)}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()}).then(row=>{if(!Array.isArray(row)||row.length!==4)throw Error('Invalid page');bkPages[id]=row}).finally(()=>bkRouteRequests.delete(id));
  bkRouteRequests.set(id,p)
 }
 return bkRouteRequests.get(id);
}
async function bkEnsure(id){await bkLoad(id);bkMount(id)}
async function bkEnsureAll(){
 // Parse the previously published public data as JSON; never execute downloaded code.
 bkFullPromise??=fetch(new URL('pages-data.js?v=17f',bkRoot),{signal:AbortSignal.timeout(25000)}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.text()}).then(text=>{
  const prefix='const [bkShared,bkPages]=',end=text.indexOf(';\n\nfunction bkMount');
  if(!text.startsWith(prefix)||end<0)throw Error('Invalid catalogue data');
  const [,records]=JSON.parse(text.slice(prefix.length,end));
  Object.assign(bkPages,records);bkAll();
 }).catch(e=>{bkFullPromise=null;throw e});
 await bkFullPromise;
}
function bkLoading(show){
 let el=document.getElementById('bk-route-loading');
 if(show&&!el){el=document.createElement('div');el.id='bk-route-loading';el.role='status';el.textContent='Yükleniyor · Loading · جار التحميل';document.body.append(el)}
 if(el)el.hidden=!show
}
let bkNavigation=0,bkLastPage='sayfa-giris',bkBooted=false,bkPendingHash='';
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href^="#sayfa-"]');if(!bkBooted&&a){e.preventDefault();e.stopImmediatePropagation();bkPendingHash=a.hash;bkLoad(a.hash.slice(1)).catch(()=>{})}},true);
window.addEventListener('hashchange',e=>{
 const id=bkTarget(),node=document.getElementById(id),ticket=++bkNavigation;
 if(!node||node.querySelector('main')||!id.startsWith('sayfa-')){if(node?.querySelector('main'))bkLastPage=id;bkLoading(false);return}
 if(bkPages[id]){bkMount(id);bkLastPage=id;bkLoading(false);return}
 e.stopImmediatePropagation();bkLoading(true);
 bkEnsure(id).then(()=>{if(ticket===bkNavigation&&bkTarget()===id){bkLastPage=id;bkLoading(false);if(bkBooted)window.dispatchEvent(new HashChangeEvent('hashchange'))}}).catch(()=>{if(ticket===bkNavigation){bkLoading(false);location.hash=bkLastPage;alert('Sayfa yüklenemedi. Lütfen tekrar deneyin. / Page unavailable. Please retry.')}})
},true);
// Warm a page only when the user clearly indicates navigation, not in bulk.
let bkIntent;
document.addEventListener('pointerover',e=>{
 const a=e.target.closest?.('a[href^="#sayfa-"]');if(!a||navigator.connection?.saveData)return;
 clearTimeout(bkIntent);const id=a.hash.slice(1);bkIntent=setTimeout(()=>bkLoad(id).catch(()=>{}),140)
},{passive:true});
document.addEventListener('pointerout',()=>clearTimeout(bkIntent),{passive:true});
document.addEventListener('focusin',e=>{const a=e.target.closest?.('a[href^="#sayfa-"]');if(a&&!navigator.connection?.saveData)bkLoad(a.hash.slice(1)).catch(()=>{})});
(async()=>{
 const scripts=[['script-00.js?v=17b'],['script-01.js?v=17b'],['script-02.js?v=17b'],['script-03.js?v=18p','birsen-corporate-functionality'],['script-04.js?v=17b','birsen-shared-images'],['script-05.js?v=21','birsen-v4-cloud'],['script-06.js?v=21','birsen-v3-admin'],['motion.js?v=20'],['public-enhance.js?v=19'],['public-site-check.js?v=18p'],['public-analytics.js?v=18p']];
 if(bkTarget()!=='sayfa-giris'&&bkTarget()!=='site-yonetim')bkLoading(true);
 try{await bkEnsure(bkTarget());if(bkTarget().startsWith('sayfa-'))await bkEnsure(bkTarget())}catch{location.hash='sayfa-giris'}
 bkLoading(false);bkLastPage=bkTarget().startsWith('sayfa-')?bkTarget():'sayfa-giris';
 const reqs=scripts.map(([src,id])=>new Promise((ok,fail)=>{const s=document.createElement('script');s.async=false;s.src=src;if(id)s.id=id;s.onload=ok;s.onerror=fail;document.head.append(s)}));
 try{await Promise.all(reqs);bkBooted=true;if(bkPendingHash&&location.hash!==bkPendingHash)location.hash=bkPendingHash}catch(e){console.warn('Website initialization incomplete',e)}
})();
