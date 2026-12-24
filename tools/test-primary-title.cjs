'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=name=>fs.readFileSync(name,'utf8'),root=read('index.html'),raw=root.match(/<script id="bk-primary-meta" type="application\/json">([^<]+)<\/script>/)[1],map=JSON.parse(raw);
assert(Object.keys(map).length>=36);assert.equal(Object.keys(map).length%3,0);
const expected={'sayfa-urunler':'Ürünler','sayfa-iletisim':'İletişim','sayfa-hakkimizda':'Hakkımızda','sayfa-kariyer':'Kariyer','sayfa-katalog':'Katalog'};
let page,headLinks=[],meta={};
function node(tag){return{tag,dataset:{},setAttribute(k,v){this[k]=v},remove(){headLinks=headLinks.filter(x=>x!==this)}}}
const document={documentElement:{},body:{classList:{toggle(){}}},getElementById(id){return id==='bk-primary-meta'?{textContent:raw}:page},querySelector(q){return q==='.screen.bk-route-hold'?null:q==='.screen:target'?page:q.includes('meta')?(meta.desc??={}):null},createElement:node,head:{querySelector(q){return meta[q]??=node('meta')},querySelectorAll(q){return q==='[data-bk-seo]'?headLinks.filter(e=>e.dataset?.bkSeo!==undefined):headLinks.filter(e=>e.rel==='canonical'||(e.rel==='alternate'&&e.hreflang))},append(e){if(e.tag==='link')headLinks.push(e)}}};
const context={document,location:{hash:'#sayfa-urunler',href:'https://birsenkimya.com/urunler/'},window:{scrollTo(){},bkPrioritizeImages(){}},URL,cloudReady:false,pageId:()=>page,home:{tr:'sayfa-giris'},getTitle:p=>p.heading,enhancePage(){},refreshVisibleAssets(){},animatePage(){},syncBar(){},render(){},bkCleanRoute:()=> 'seo/tr/test.html',bkCategoryDescriptions:{}};
vm.createContext(context);
const script00=read('script-00.js'),script06=read('script-06.js'),enhance=read('public-enhance.js');
vm.runInContext(script00.slice(0,script00.indexOf("window.addEventListener('hashchange',activate)")),context);
vm.runInContext(script06.slice(script06.indexOf('function showRoute(){'),script06.indexOf('const IMAGE_UPLOAD_LIMIT=')),context);
vm.runInContext(enhance.slice(enhance.indexOf('function bkSEO(page){'),enhance.indexOf('/* English capital I')),context);
for(const [id,title] of Object.entries(expected)){
 page={id,heading:title.toLocaleUpperCase('tr'),lang:'tr',querySelector:q=>q==='h1'?{textContent:page.heading}:null,querySelectorAll:()=>[]};
 context.location.hash='#'+id;context.location.href=map[id].canonical;
 headLinks=[{rel:'canonical',href:'https://birsenkimya.com/',remove(){headLinks=headLinks.filter(x=>x!==this)}},{rel:'alternate',hreflang:'tr',href:'https://birsenkimya.com/',remove(){headLinks=headLinks.filter(x=>x!==this)}}];
 const full=map[id].title;assert(full&&full.endsWith(' | Birsen Kimya'));
 context.activate();assert.equal(document.title,full);
 context.showRoute();assert.equal(document.title,full);
 context.bkSEO(page);assert.equal(document.title,full);
 assert.equal(headLinks.filter(x=>x.rel==='canonical').length,1);assert.equal(String(headLinks.find(x=>x.rel==='canonical').href),map[id].canonical);
 assert.equal(headLinks.filter(x=>x.rel==='alternate').length,4);
 for(const [lang,url] of Object.entries(map[id].alternates))assert.equal(String(headLinks.find(x=>x.hreflang===lang).href),url);
 assert.equal(meta['meta[property="og:title"]'].content,full);assert.equal(meta['meta[property="og:url"]'].content,map[id].canonical);
 context.bkSEO(page);assert.equal(headLinks.length,5);
}
page={id:'sayfa-product-test',lang:'tr',heading:'PRODUCT BRAND ABC',querySelector:q=>q==='h1'?{textContent:'PRODUCT BRAND ABC'}:null,querySelectorAll:()=>[]};
context.activate();assert.equal(document.title,'PRODUCT BRAND ABC | Birsen Kimya');context.showRoute();assert.equal(document.title,'PRODUCT BRAND ABC | Birsen Kimya');context.bkSEO(page);assert.equal(document.title,'PRODUCT BRAND ABC | Birsen Kimya');
page={id:'sayfa-ar--product-test',lang:'ar',heading:'بيرميكس',querySelector:q=>q==='h1'?{textContent:'بيرميكس'}:null,querySelectorAll:()=>[]};
context.activate();assert.equal(document.title,'بيرميكس | بيرسن كيميا');context.showRoute();assert.equal(document.title,'بيرميكس | بيرسن كيميا');context.bkSEO(page);assert.equal(document.title,'بيرميكس | بيرسن كيميا');
assert.match(read('routes-v19/sayfa-hakkimizda.json'),/>Hakkımızda<\/h1>/);assert.match(read('site.css'),/#sayfa-hakkimizda \.bk-intro-copy \.bk-section-heading\{text-transform:uppercase\}/);
assert.match(read('route-loader.js'),/script-00\.js\?v=17[a-z]/);assert.match(read('route-loader.js'),/script-06\.js\?v=\d+/);assert.match(read('route-loader.js'),/public-enhance\.js\?v=\d+/);
console.log('PASS: 5 TR primary titles survive all 3 runtime writers; primary canonical/hreflang/OG links unique and stable; product name casing unchanged; About H1 text normalized while visual uppercase retained');
