const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const script=fs.readFileSync('public-enhance.js','utf8').match(/function bkSEO\(page\)\{[\s\S]*?(?=\/\* English capital I)/)[0];
const entries=JSON.parse(fs.readFileSync('index.html','utf8').match(/<script id="bk-primary-meta" type="application\/json">([^<]+)<\/script>/)[1]);
const mock=(pathname,id,lang)=>{
 let elements=[{rel:'canonical',href:'https://birsenkimya.com/seo/legacy.html'},{rel:'canonical',href:'https://birsenkimya.com/'}];
 for(const e of elements)e.remove=()=>{elements=elements.filter(n=>n!==e)};
 const head={querySelector(){return null},querySelectorAll(){return elements.filter(e=>e.rel==='canonical'||(e.rel==='alternate'&&e.hreflang)||e.type==='application/ld+json')},append(e){elements.push(e)}};
 const document={title:'',head,createElement(){const e={dataset:{},setAttribute(k,v){this[k]=v},remove(){elements=elements.filter(n=>n!==e)}};return e}};
 const page={id,lang,querySelector(query){if(query==='h1')return {textContent:'Sample page'};return null}};
 vm.runInNewContext(script+'\nbkSEO(page)',{document,page,location:{pathname},URL,bkPageEntryMeta:p=>entries[p.id]||null,bkPrimaryEntryMeta:entries,bkCategoryDescriptions:{}});
 return {elements,document};
};
for(const [id,row] of Object.entries(entries)){
 const {elements,document}=mock('/en/products/',id,'en');const canon=elements.filter(e=>e.rel==='canonical');assert.equal(canon.length,1);assert.equal(canon[0].href,row.canonical);assert.equal(document.title,row.title);
 assert.equal(elements.find(e=>e.name==='description').content,row.description);
 assert.deepEqual(Object.fromEntries(elements.filter(e=>e.rel==='alternate').map(e=>[e.hreflang,e.href])),row.alternates);
 assert.equal(elements.filter(e=>e.type==='application/ld+json').length,row.schema?1:0)
 if(row.image)assert.equal(elements.find(e=>e.property==='og:image').content,row.image)
}
const {elements}=mock('/en/products/','sayfa-en--sivi-yeni--probir-2','en');
assert.equal(elements.filter(e=>e.rel==='canonical').length,1);
assert.equal(elements.find(e=>e.rel==='canonical').href,'https://birsenkimya.com/en/products/');
assert(!elements.some(e=>(e.href||'').includes('/seo/')));
assert(!elements.some(e=>e.type==='application/ld+json'));
console.log('PASS runtime canonical exactly one for '+Object.keys(entries).length+' clean routes; product OG image, hash-only flagged products retain real HTTP document canonical, no retired SEO paths or misleading schema');
// The real CTA is canonical; the picture hash remains the card's editor identity.
const promotion=fs.readFileSync('route-loader.js','utf8').match(/function bkPromoteLiquidLinks\(node\)\{[\s\S]*?(?=\nfunction bkRevisePage)/)[0];
for(const lang of ['tr','en','ar']){
 const prefix='sayfa-'+(lang==='tr'?'':lang+'--'),category=prefix+'category--liquid',product=prefix+'sivi-yeni--biracidplus',excluded=prefix+'sivi-yeni--probir-2',overview=prefix+(lang==='tr'?'urunler':'products');
 const anchor=id=>({hash:'#'+id,href:'#'+id,dataset:{}});
 const actual=anchor(product),flag=anchor(excluded),picture=anchor(product);
 const ctx={URL,document:{getElementById:()=>({textContent:JSON.stringify(entries)})},location:{hash:'#'+category},bkLiquidId:()=>category,bkLiquidRecord:id=>id===product||id===excluded,bkProductOverview:{[lang]:overview}};
 const page={lang,id:category,querySelector:()=>null,querySelectorAll:s=>s.includes('.card a.btn')?[actual,flag]:[]};
 vm.runInNewContext(promotion+'\nbkPromoteLiquidLinks(page)',{...ctx,page});
 assert.equal(actual.href,new URL(entries[product].canonical).pathname);assert.equal(actual.dataset.bkPublicRoute,product);
 assert.equal(flag.href,'#'+excluded);assert.equal(picture.href,'#'+product);
 const p=anchor(overview),cat=anchor(category);const detail={id:product,lang,querySelector:()=>({}),querySelectorAll:s=>s.includes('.crumb')?[p,cat]:[]};
 vm.runInNewContext(promotion+'\nbkPromoteLiquidLinks(page)',{...ctx,location:{hash:'#'+product},page:detail});
 assert.equal(p.href,new URL(entries[overview].canonical).pathname);assert.equal(cat.href,new URL(entries[category].canonical).pathname);
}
console.log('PASS live liquid category CTA promotion, flagged products stay hash-only, three-locale product crumbs and preserved picture hash identity');
// Routes may already be mounted by a prior visit, hover-loaded navigation or full
// editor catalogue. Re-promote visible CTAs on that real activation as well.
{
 const src=fs.readFileSync('route-loader.js','utf8');
 const start=src.indexOf("window.addEventListener('hashchange',e=>{\n ++bkClickTicket;");
 const end=src.indexOf('// Warm only nearby/likely routes.',start);
 assert(start>=0&&end>start);
 let handler;const calls=[],id='sayfa-category--liquid',node={querySelector:q=>q==='main'?{}:null};
 const ctx={window:{addEventListener:(_,fn)=>{handler=fn}},document:{querySelectorAll:()=>[],getElementById:x=>x===id?node:null},
  bkClickTicket:0,bkNavigation:0,bkLastPage:'sayfa-giris',bkTarget:()=>id,bkCanonicalProduct:x=>x,bkPromoteCategoryLinks:p=>calls.push(['category',p]),bkPromoteLiquidLinks:p=>calls.push(['liquid',p]),bkReleaseRoute:()=>calls.push(['release'])};
 vm.runInNewContext(src.slice(start,end),ctx);handler({});assert.deepEqual(calls,[['category',node],['liquid',node],['release']]);assert.equal(ctx.bkLastPage,id);
 console.log('PASS already-mounted route activation promotes real category and liquid CTAs without re-rendering card content');
}
