const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const loader=fs.readFileSync('route-loader.js','utf8'),admin=fs.readFileSync('script-06.js','utf8'),css=fs.readFileSync('modern-header.css','utf8');
const source=[loader.match(/\[\.\.\.langs\.querySelectorAll\('a'\)\]\.forEach\(\(a,i\)=>\{(.*?)\}\);\n  top\.append/s)[1],admin.match(/\$\$\('\.langs a',p\)\.forEach\(\(a,i\)=>\{(.*?)\}\);if\(categories/s)[1]];
for(const body of source)for(const lang of ['tr','en','ar'])for(const old of [false,true]){
 const links=['#tr','#en','#ar'].map(href=>({href,attrs:{},label:old?{textContent:'AR'}:null,querySelector(){return this.label},append(s){this.label=s},setAttribute(k,v){this.attrs[k]=v}}));
 const env={lang,lg:lang,p:{id:'test'},products:{tr:'tr',en:'en',ar:'ar'},document:{createElement:()=>({})}};
 const fn=vm.runInNewContext('(a,i)=>{'+body+'}',env);links.forEach(fn);
 assert.deepEqual(links.map(a=>a.label.textContent),['TR','EN','عربي']);assert.deepEqual(links.map(a=>a.href),['#tr','#en','#ar']);assert.equal(links[2].attrs['aria-label'],'العربية');assert.equal(links[2].label.dir,'rtl');assert.equal(links[2].label.lang,'ar');assert.equal(links[['tr','en','ar'].indexOf(lang)].attrs['aria-current'],'page');
}
assert.match(admin,/<option value="ar" lang="ar" dir="rtl" aria-label="العربية">عربي<\/option>/);
assert.match(css,/\.v3-lang-text\[lang=ar\]\{white-space:nowrap!important;font-size:11px!important;line-height:1.15!important;letter-spacing:normal!important;/);
assert.match(css,/max-width:550px[^\n]+width:30px!important;min-width:30px!important/);
console.log('PASS runtime label in both constructors on TR/EN/AR, fresh/existing spans, hrefs/current state, admin selector and mobile dimensions unchanged');
