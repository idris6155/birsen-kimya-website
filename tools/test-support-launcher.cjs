const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const motion=fs.readFileSync('motion.js','utf8'),a=motion.indexOf("const wa=el('a','bk-chat')"),b=motion.indexOf('let legal,warmMedia=',a);assert(a>=0&&b>a);
const script=motion.slice(a,b)+'\nthis.api={wa,supportLauncher,updateSupportLauncher,loadSupportGuide};';
class Node{constructor(tag,cls=''){this.tag=tag;this.className=cls;this.events={};this.attrs={};this.hidden=false;this.classList={add:c=>{this.className+=' '+c},remove:c=>{this.className=this.className.split(' ').filter(v=>v!==c).join(' ')},contains:c=>this.className.split(' ').includes(c)}}
 setAttribute(k,v){this.attrs[k]=String(v)}removeAttribute(k){delete this.attrs[k]}addEventListener(k,f){this.events[k]=f}remove(){this.removed=true}focus(){this.focused=true}}
async function test(locale,fail=false){
 const children=[],requests=[],calls=[];const win={};let page={lang:locale};let timers=0;
 const doc={body:{append(n){children.push(n)},classList:{contains:()=>false}},head:{append(n){requests.push(n);Promise.resolve().then(()=>{if(fail){n.onerror();return}if(n.tag==='script')win.BK_SUPPORT={open:(...v)=>calls.push(v),close(){}};n.onload()})}}};
 const ctx=vm.createContext({window:win,document:doc,activePage:()=>page,location:{hash:'#sayfa-giris'},el:(tag,cls)=>new Node(tag,cls),Error,Promise,setTimeout:()=>{timers++;return 1},clearTimeout:()=>{}});
 vm.runInContext(script,ctx);const {wa,supportLauncher,updateSupportLauncher}=ctx.api;
 assert.equal(children.length,2);assert(!wa.hidden);assert(wa.classList.contains('bk-support-general'));assert(!supportLauncher.hidden);assert.equal(wa.href,'https://wa.me/905396110188');
 assert.equal(requests.length,0,'no support asset request before intentional click');
 assert.equal(wa.lang,locale);assert.equal(wa.dir,locale==='ar'?'rtl':'ltr');assert.equal(wa.title,{tr:'Genel WhatsApp',en:'General WhatsApp',ar:'واتساب العام'}[locale]+' +90 539 611 01 88');assert.equal(supportLauncher.lang,locale);assert.equal(supportLauncher.dir,locale==='ar'?'rtl':'ltr');assert.equal(supportLauncher.textContent,{tr:'Ürün Rehberi / Destek',en:'Product Guide / Support',ar:'دليل المنتجات / الدعم'}[locale]);
 await supportLauncher.events.click();assert.equal(requests.length,2);assert.equal(requests[0].href,'support-guide.css?v=3');assert.equal(requests[1].src,'support-guide.js?v=3');
 assert.equal(timers,1);
 if(fail){assert(supportLauncher.hidden);assert(!wa.hidden);assert(wa.focused);assert(!wa.classList.contains('bk-support-general'));assert.equal(calls.length,0);return}
 assert.equal(calls.length,1);assert.equal(calls[0][0],supportLauncher);assert.equal(calls[0][1],locale);
 await supportLauncher.events.click();assert.equal(requests.length,2,'lazy assets loaded once');assert.equal(calls.length,2);
 page={lang:'ar'};updateSupportLauncher();assert.equal(supportLauncher.lang,'ar');
}
(async()=>{for(const l of ['tr','en','ar'])await test(l);await test('tr',true);console.log('PASS localized separate general WhatsApp and guide launchers, no startup support assets, lazy CSS/JS on click, 8s deadline/failure fallback to original general company WhatsApp without auto-opening.');})().catch(e=>{console.error(e);process.exitCode=1});
