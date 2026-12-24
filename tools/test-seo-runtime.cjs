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
}
const {elements}=mock('/en/products/','sayfa-en--sivi-yeni--biracidplus','en');
assert.equal(elements.filter(e=>e.rel==='canonical').length,1);
assert.equal(elements.find(e=>e.rel==='canonical').href,'https://birsenkimya.com/en/products/');
assert(!elements.some(e=>(e.href||'').includes('/seo/')));
assert(!elements.some(e=>e.type==='application/ld+json'));
console.log('PASS runtime canonical exactly one for 36 clean routes; hash-only products retain real HTTP document canonical, no retired SEO paths or misleading schema');
