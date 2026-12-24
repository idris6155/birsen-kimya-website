const bkCategoryDescriptions={"sayfa-category--kanatli-yem-katki":"Kanatlı hayvanların farklı beslenme dönemlerine yönelik Birsen Kimya yem katkıları, vitamin-mineral premiksleri ve ürün seçeneklerini inceleyin.","sayfa-category--balik-yem-katki":"Balık yetiştiriciliğinde kullanılan Birsen Kimya yem katkı ürünlerini ve balık yemi premikslerini ürün kataloğumuzda inceleyin.","sayfa-category--buyukbas-kucukbas-yem-katki":"Büyükbaş ve küçükbaş hayvanlar için Birsen Kimya yem katkıları ve premiks seçeneklerini keşfedin; ürün bilgilerine ulaşın.","sayfa-category--liquid":"Hayvan beslemede kullanılan Birsen Kimya sıvı yem katkı ürünlerini, ürün açıklamalarını ve uygulama bilgilerini inceleyin.","sayfa-category--diger-yem-katki":"Birsen Kimya hayvan besleme portföyündeki diğer yem katkı ürünlerini inceleyin ve ürün bilgileri hakkında iletişime geçin.","sayfa-category--ham-maddeler":"Birsen Kimya yem sektörü için vitamin ve mineral hammaddelerini inceleyin.","sayfa-en--category--poultry-feed-additives":"Explore Birsen Kimya poultry feed additives and vitamin–mineral premixes for different poultry feeding stages. Find product information in our catalogue.","sayfa-en--category--fish-feed-additives":"Discover Birsen Kimya fish feed additives and premixes for aquaculture. Browse individual product information in our catalogue.","sayfa-en--category--ruminant-feed-additives":"Browse Birsen Kimya feed additives and premix options for cattle, sheep and goats, with individual product information in our catalogue.","sayfa-en--category--liquid":"Explore Birsen Kimya liquid feed additives for animal nutrition and browse product descriptions and application information.","sayfa-en--category--other-feed-additives":"Discover the other feed additives in the Birsen Kimya animal nutrition portfolio. Explore product information and request further details.","sayfa-en--category--raw-materials":"Browse Birsen Kimya raw materials for the feed sector, including vitamin and mineral product information in our catalogue.","sayfa-ar--category--poultry-feed-additives":"اكتشف إضافات أعلاف الدواجن والمخاليط المسبقة من الفيتامينات والمعادن من بيرسن كيميا لمراحل التغذية المختلفة، واطلع على معلومات المنتجات.","sayfa-ar--category--fish-feed-additives":"تعرّف على إضافات أعلاف الأسماك والمخاليط المسبقة من بيرسن كيميا للاستزراع المائي، واستعرض معلومات المنتجات في الكتالوج.","sayfa-ar--category--ruminant-feed-additives":"استعرض إضافات الأعلاف والمخاليط المسبقة من بيرسن كيميا للأبقار والأغنام والماعز، واطلع على معلومات كل منتج.","sayfa-ar--category--liquid":"اكتشف إضافات الأعلاف السائلة من بيرسن كيميا لتغذية الحيوانات، واستعرض أوصاف المنتجات ومعلومات الاستخدام.","sayfa-ar--category--other-feed-additives":"تعرّف على إضافات الأعلاف الأخرى ضمن مجموعة منتجات بيرسن كيميا لتغذية الحيوانات، واستعرض معلومات المنتجات.","sayfa-ar--category--raw-materials":"استعرض المواد الخام التي تقدمها بيرسن كيميا لقطاع الأعلاف، بما في ذلك معلومات منتجات الفيتامينات والمعادن."};
// Public website enhancements. No admin account logic, tokens or database keys.
const bkPublicProducts={},bkPublicLoads={},bkPublicTextCache={};
function bkPublicSearchRegister(lang,items){bkPublicProducts[lang]=items}
const bkPublicCategoryIds={tr:['sayfa-category--kanatli-yem-katki','sayfa-category--balik-yem-katki','sayfa-category--buyukbas-kucukbas-yem-katki','sayfa-category--liquid','sayfa-category--diger-yem-katki','sayfa-category--ham-maddeler'],en:['sayfa-en--category--poultry-feed-additives','sayfa-en--category--fish-feed-additives','sayfa-en--category--ruminant-feed-additives','sayfa-en--category--liquid','sayfa-en--category--other-feed-additives','sayfa-en--category--raw-materials'],ar:['sayfa-ar--category--poultry-feed-additives','sayfa-ar--category--fish-feed-additives','sayfa-ar--category--ruminant-feed-additives','sayfa-ar--category--liquid','sayfa-ar--category--other-feed-additives','sayfa-ar--category--raw-materials']};
function bkPublicFullText(id){
 const p=document.getElementById(id)?.querySelector('.copy');if(p)return p.textContent;
 if(bkPublicTextCache[id])return bkPublicTextCache[id];
 if(typeof bkPages!=='undefined'&&bkPages[id]){const x=new DOMParser().parseFromString(bkPages[id][2],'text/html');return bkPublicTextCache[id]=x.querySelector('.copy')?.textContent||''}
 return '';
}
function bkPublicLoad(lang){
 if(bkPublicProducts[lang])return Promise.resolve();
 return bkPublicLoads[lang]??=new Promise((ok,fail)=>{const s=document.createElement('script');s.src='search-'+lang+'.js?v=29';s.onload=ok;s.onerror=fail;document.head.append(s)}).catch(e=>{delete bkPublicLoads[lang];throw e})
}
// Public catalogue search, SEO metadata, consent-based usage measurements, and administrator audit.
const bkCopy={
 tr:{search:'Ürünler arasında ara',placeholder:'Ürün adı, içerik veya kullanım alanı',all:'Tüm kategoriler',az:'A–Z sırala',za:'Z–A sırala',more:'Daha fazla göster',results:'ürün bulundu',none:'Aramana uygun ürün bulunamadı.',cats:['Kanatlı yem katkıları','Balık yem katkıları','Büyükbaş ve küçükbaş','Sıvı ürünler','Diğer yem katkıları','Hammaddeler'],qr:'Kataloğu paylaş',qrtext:'Telefonun kamerasıyla QR kodunu okut.',download:'QR kodunu indir',copy:'Bağlantıyı kopyala',pdf:'2026 PDF kataloğunu indir',consent:'Anonim ziyaret istatistiklerine izin veriyor musunuz? Kişisel kimlik veya konum bilgisi kaydedilmez.',yes:'İzin ver',no:'İzin verme',privacy:'İstatistik tercihi'},
 en:{search:'Search all products',placeholder:'Product name, ingredient or application',all:'All categories',az:'Sort A–Z',za:'Sort Z–A',more:'Show more',results:'products found',none:'No matching products.',cats:['Poultry feed additives','Fish feed additives','Ruminant feed additives','Liquid products','Other feed additives','Raw materials'],qr:'Share the catalogue',qrtext:'Scan the QR code with your phone camera.',download:'Download QR code',copy:'Copy link',pdf:'Download 2026 PDF catalogue',consent:'Allow anonymous usage statistics? No personal identifier or precise location is stored.',yes:'Allow',no:'Decline',privacy:'Statistics preference'},
 ar:{search:'البحث في جميع المنتجات',placeholder:'اسم المنتج أو المكون أو الاستخدام',all:'جميع الفئات',az:'ترتيب تصاعدي',za:'ترتيب تنازلي',more:'عرض المزيد',results:'منتج',none:'لا توجد نتائج مطابقة.',cats:['إضافات أعلاف الدواجن','إضافات أعلاف الأسماك','إضافات أعلاف المجترات','المنتجات السائلة','إضافات الأعلاف الأخرى','المواد الخام'],qr:'مشاركة الكتالوج',qrtext:'امسح رمز الاستجابة السريعة بكاميرا الهاتف.',download:'تنزيل رمز الاستجابة السريعة',copy:'نسخ الرابط',pdf:'تنزيل كتالوج 2026 بصيغة PDF',consent:'هل تسمح بإحصاءات الاستخدام المجهولة؟ لا يتم حفظ معرّف شخصي أو موقع دقيق.',yes:'السماح',no:'رفض',privacy:'تفضيلات الإحصاءات'}
};
function bkNorm(x){return String(x||'').toLocaleLowerCase('tr').normalize('NFKD').replace(/\p{M}/gu,'').replace(/ı/g,'i').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي')}
function bkNode(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
function bkSearch(page){
 if(!['sayfa-urunler','sayfa-en--products','sayfa-ar--products'].includes(page.id))return;
 const t=bkCopy[page.lang],lang=page.lang;
 let box=page.querySelector('.bk-search-box');
 if(box){box._render();return;}
 box=bkNode('section',undefined,'bk-search-box');
 const title=bkNode('h2',t.search),controls=bkNode('div',undefined,'bk-search-controls'),input=bkNode('input'),category=bkNode('select'),sort=bkNode('select'),status=bkNode('p',undefined,'bk-search-status'),results=bkNode('div',undefined,'bk-search-results'),more=bkNode('button',t.more,'corp-btn');
 input.type='search';input.placeholder=t.placeholder;input.setAttribute('aria-label',t.placeholder);category.setAttribute('aria-label',t.all);sort.setAttribute('aria-label',t.az);status.role='status';more.type='button';category.add(new Option(t.all,'all'));t.cats.forEach((x,i)=>category.add(new Option(x,String(i))));sort.add(new Option(t.az,'az'));sort.add(new Option(t.za,'za'));controls.append(input);box.append(title,controls,status,results,more);const main=page.querySelector('main');main?.querySelector('.home')?.before(box);if(!box.isConnected)main?.append(box);
 let limit=12;
 function render(){
  const items=(bkPublicProducts[lang]||[]).filter(([id])=>!bkRetiredProduct(id)).map(([id,title,cats,desc,image])=>{
   const liquid=bkLiquidRecord(id),raw=bkRawAtlasIndex(id)>=0&&id.includes('ham-maddeler--');if(liquid){cats=[3];title=bkLiquidName(liquid,lang);desc=bkLiquidText(id,lang);image=bkLiquidImage(id);}if(raw)image=null;
   const detail=document.getElementById(id),name=detail?.querySelector('h1')?.textContent.trim()||title;
   const hidden=!!document.querySelector('.card.v3-archived a[href="#'+id+'"]');
   return {id,target:id,rawIndex:raw?bkRawAtlasIndex(id):-1,title:name,cats,desc:detail?.querySelector('.copy')?.textContent||desc,image:raw?null:detail?.querySelector('.pack img')?.getAttribute('src')&&detail.querySelector('.pack img').getAttribute('src')!=='assets/ef1955ae757c8b966c83.gif'?detail.querySelector('.pack img').getAttribute('src'):image,hidden}
  });
  for(const p of document.querySelectorAll('.screen[id^="sayfa-local-"][lang="'+lang+'"]')){const catlink=p.querySelector('.crumb a'),i=bkPublicCategoryIds[lang].indexOf(catlink?.hash.slice(1));items.push({id:p.id,title:p.querySelector('h1')?.textContent||p.id,cats:i<0?[]:[i],desc:p.querySelector('.copy')?.textContent||'',image:p.querySelector('.pack img')?.getAttribute('src'),hidden:!!document.querySelector('.card.v3-archived a[href="#'+p.id+'"]')})}
  for(const item of items)item.title=String(item.title||'').replaceAll('İ','I');
  const tokens=bkNorm(input.value.trim()).split(/\s+/).filter(Boolean);
  status.hidden=results.hidden=more.hidden=tokens.length===0;results.replaceChildren();if(!tokens.length)return;
  const list=items.filter(x=>!x.hidden&&(category.value==='all'||x.cats.includes(Number(category.value)))&&tokens.every(q=>bkNorm(x.title+' '+x.desc+' '+x.cats.map(i=>t.cats[i]).join(' ')+' '+bkPublicFullText(x.id)).includes(q)));
  list.sort((a,b)=>a.title.localeCompare(b.title,lang));status.textContent=list.length?list.length+' '+t.results:t.none;results.replaceChildren();
  for(const item of list.slice(0,limit)){
   const a=bkNode('a',undefined,'bk-search-result');a.href='#'+(item.target||item.id);
   const img=item.rawIndex>=0?bkRawSwatch(item.rawIndex,item.title):bkNode('img');if(item.rawIndex<0||item.rawIndex===undefined){img.loading='lazy';img.decoding='async';img.alt=item.title;if(item.image)img.src=item.image;else img.hidden=true;}
   const info=bkNode('div');info.append(bkNode('strong',item.title),bkNode('small',item.cats.map(i=>t.cats[i]).join(' · ')));a.append(img,info);results.append(a);
  }
  more.hidden=list.length<=limit;
 }
 box._render=render;for(const n of [input])n.addEventListener(n===input?'input':'change',()=>{limit=12;render()});more.onclick=()=>{limit+=12;render()};render();
}
function bkCatalogue(page){
 if(page.dataset.corpPage!=='catalogue'||page.querySelector('.bk-catalog-qr'))return;
 const t=bkCopy[page.lang],box=bkNode('aside',undefined,'bk-catalog-qr'),img=bkNode('img'),copy=bkNode('div'),actions=bkNode('div',undefined,'bk-catalog-actions'),url='https://idris6155.github.io/birsen-kimya-website/#sayfa-katalog';
 img.src='assets/catalogue-qr.png';img.alt=t.qr;img.width=144;img.height=144;img.loading='lazy';copy.append(bkNode('h2',t.qr),bkNode('p',t.qrtext));
 const dl=bkNode('a',t.download,'corp-btn');dl.href='assets/catalogue-qr.png';dl.download='Birsen-Kimya-Katalog-QR.png';const pdf=bkNode('a',t.pdf,'corp-btn');pdf.href='assets/catalogue-2026-en.pdf';pdf.download='Birsen-Kimya-2026-EN.pdf';
 const b=bkNode('button',t.copy,'corp-btn');b.type='button';b.onclick=async()=>{try{await navigator.clipboard.writeText(url);b.textContent='✓ '+t.copy;setTimeout(()=>b.textContent=t.copy,2000)}catch{prompt(t.copy,url)}};actions.append(dl,pdf,b);copy.append(actions);box.append(img,copy);page.querySelector('[data-book]')?.after(box);
}
function bkCleanRoute(id,lang){
 if(!id?.startsWith('sayfa-')||id.startsWith('sayfa-local-'))return null;
 let slug=id.slice(6).replace(new RegExp('^'+lang+'--'),'');if(slug==='giris'||slug==='home')slug='home';
 return 'seo/'+lang+'/'+slug+'.html';
}
function bkSEO(page){
 const title=page.querySelector('h1')?.textContent.trim();if(!title)return;
 const category=page.querySelector('.detail')?page.querySelector('.crumb a:last-of-type')?.textContent.trim():'';
 const primary=typeof bkPageEntryMeta==='function'?bkPageEntryMeta(page):null;
 document.title=primary?.title||[title,category,page.lang==='ar'?'بيرسن كيميا':'Birsen Kimya'].filter(Boolean).join(' | ');
 const desc=bkCategoryDescriptions[page.id]||page.querySelector('.word-description p,.seo-copy p,.copy p,main p')?.textContent.trim().replace(/\s+/g,' ')||title;
 const set=(selector,name,v,prop='name')=>{let e=document.head.querySelector(selector);if(!e){e=document.createElement('meta');e.setAttribute(prop,name);document.head.append(e)}e.content=v};
 set('meta[name=description]','description',desc.slice(0,158));set('meta[property="og:title"]','og:title',document.title,'property');set('meta[property="og:description"]','og:description',desc.slice(0,158),'property');
 set('meta[property="og:image"]','og:image',new URL('assets/factory-fast-desktop.webp',primary?new URL('/',primary.canonical):location.href).href,'property');
 document.head.querySelectorAll('[data-bk-seo]').forEach(e=>e.remove());
 const path=bkCleanRoute(page.id,page.lang);
 const add=(rel,p,lg)=>{if(!p)return;const el=document.createElement('link');el.rel=rel;el.href=new URL(p,location.href);if(lg)el.hreflang=lg;el.dataset.bkSeo='';document.head.append(el)};
 // Only the generated primary entry routes replace the static canonical/alternates.
 if(primary){document.head.querySelectorAll('link[rel="canonical"],link[rel="alternate"][hreflang]').forEach(e=>e.remove());add('canonical',primary.canonical);set('meta[property="og:url"]','og:url',primary.canonical,'property');for(const [lang,url] of Object.entries(primary.alternates))add('alternate',url,lang);return}
 if(path){add('canonical',path);set('meta[property="og:url"]','og:url',new URL(path,location.href).href,'property');[...page.querySelectorAll('.langs a')].forEach((a,i)=>{const lng=['tr','en','ar'][i];if(lng)add('alternate',bkCleanRoute(a.hash.slice(1),lng),lng)})}
}
/* English capital I in displayed product names only; translations and descriptions stay intact. */
function bkNormalizeProductNames(page){
 if(!page)return;
 const fix=el=>{const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);while(walker.nextNode()){const t=walker.currentNode;if(t.nodeValue.includes('İ'))t.nodeValue=t.nodeValue.replaceAll('İ','I')}for(const child of [el,...el.querySelectorAll('[alt],[title],[aria-label]')])for(const key of ['alt','title','aria-label'])if(child.hasAttribute(key)&&child.getAttribute(key).includes('İ'))child.setAttribute(key,child.getAttribute(key).replaceAll('İ','I'))};
 if(page.querySelector('main .detail')){page.querySelectorAll('main>.hero h1,main .detail .pack h2,main .detail .copy>h2,main .detail .pack .frame img').forEach(fix);for(const crumb of page.querySelectorAll('main .crumb'))for(const t of crumb.childNodes)if(t.nodeType===Node.TEXT_NODE&&t.nodeValue.includes('İ'))t.nodeValue=t.nodeValue.replaceAll('İ','I')}
 for(const heading of page.querySelectorAll('main .card h3,main .card h2')){const a=heading.querySelector('a[href^="#sayfa-"]')||heading.closest('.card')?.querySelector('.pic a[href^="#sayfa-"]');const hash=a?.getAttribute('href')||'';if(!/--[^-]/.test(hash)||hash.includes('category--'))continue;fix(heading);const pic=heading.closest('.card')?.querySelector('.pic');if(pic)fix(pic)}
}
const bkProductNameTarget=()=>document.getElementById(location.hash.slice(1)||'sayfa-giris');
let bkNameFrame=0;
function bkScheduleProductNames(){if(bkNameFrame)return;bkNameFrame=requestAnimationFrame(()=>{bkNameFrame=0;bkNormalizeProductNames(bkProductNameTarget())})}
new MutationObserver(records=>{const page=bkProductNameTarget();if(page&&records.some(r=>page.contains(r.target)||Array.from(r.addedNodes).some(n=>n===page||n.nodeType===1&&n.contains(page))))bkScheduleProductNames()}).observe(document.body,{subtree:true,childList:true,characterData:true});
window.addEventListener('hashchange',bkScheduleProductNames);bkScheduleProductNames();
async function bkPublicRoute(){
 if(location.hash==='#site-yonetim')return;
 const p=activePage();if(!p)return;
 bkNormalizeProductNames(p);bkSEO(p);bkCatalogue(p);
 if(['sayfa-urunler','sayfa-en--products','sayfa-ar--products'].includes(p.id)){
  bkSearch(p);try{await bkPublicLoad(p.lang);if(p===activePage())bkSearch(p)}catch(e){console.warn('Product index unavailable')}
 }
}
window.addEventListener('hashchange',bkPublicRoute);bkPublicRoute();
function bkRegisterWorker(){if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('performance-sw.js').catch(()=>{})}
if(document.readyState==='complete')bkRegisterWorker();else window.addEventListener('load',bkRegisterWorker,{once:true});
