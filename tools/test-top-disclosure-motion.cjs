'use strict';
const fs=require('fs'),path=require('path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const loader=read('route-loader.js'),motion=read('motion.css'),enhance=read('enhance.css'),modern=read('modern-header.css');
let desktop=true,hosts=[],handlers={},active=null;
function mk(label){
 const b={attrs:{},setAttribute(k,v){this.attrs[k]=String(v)},focus(){active=this}},drop={hidden:true,contains:x=>x===drop.focused};
 const host={label,dataset:{bkMenuHost:'1',bkOpen:'0'},matches:s=>s==='.bk-disclosure',querySelector:s=>s.includes('button')?b:drop,closest:s=>s==='.menu'?{querySelectorAll:()=>hosts.filter(x=>x.dataset.bkOpen==='1')}:s==='[data-bk-menu-host]'?host:null};
 host.b=b;host.drop=drop;return host;
}
const corp=mk('Corporate'),products=mk('Products');hosts=[corp,products];
const ctx={matchMedia:()=>({matches:desktop}),document:{addEventListener:(k,fn)=>{handlers[k]=fn},querySelectorAll:()=>hosts.filter(x=>x.dataset.bkOpen==='1'),get activeElement(){return active}},window:{addEventListener(){}},console};
vm.createContext(ctx);
vm.runInContext(loader.slice(loader.indexOf('const bkDesktopNav='),loader.indexOf('const bkFieldLabels='))+';this.test={bkSetDisclosure,bkMenuPointer,bkCloseDisclosures};',ctx);
const test=ctx.test;
function check(h,open){assert.equal(h.dataset.bkOpen,open?'1':'0');assert.equal(h.b.attrs['aria-expanded'],String(open));assert.equal(h.drop.hidden,!open)}
// Desktop pointer crossing is unchanged; no timers/hidden delays.
test.bkMenuPointer({target:corp,pointerType:'mouse'});check(corp,true);assert.equal(products.drop.hidden,true);
test.bkMenuPointer({target:products,pointerType:'mouse'});check(corp,false);check(products,true);
handlers.pointerout({pointerType:'mouse',relatedTarget:null});check(products,false);
desktop=false;test.bkMenuPointer({target:corp,pointerType:'touch'});check(corp,false);test.bkSetDisclosure(corp,true);check(corp,true);
test.bkSetDisclosure(products,true);check(corp,false);check(products,true);test.bkCloseDisclosures();check(products,false);
assert.match(loader,/button\.addEventListener\('click',[\s\S]+else bkSetDisclosure\(host,host\.dataset\.bkOpen!=='1'\)/);
assert.match(loader,/if\(e\.key!=='Escape'\)return/);assert.match(loader,/if\(host\.querySelector\('\.drop'\)\?\.contains\(document\.activeElement\)\)bkDisclosureFor\(host\)\?\.querySelector\('button'\)\?\.focus\(\)/);
// Layout unchanged: desktop anchored absolutely below trigger, mobile normal flow. Only entrance paint changes.
assert.match(enhance,/\.bk-disclosure>\.drop\{position:absolute!important;inset-block-start:100%!important/);
assert.match(enhance,/\.bk-disclosure>\.drop\[hidden\]\{display:none!important;pointer-events:none!important\}/);
assert.match(enhance,/\.bk-disclosure>\.drop\{position:static!important;width:100%!important/);
assert.match(modern,/\.bk-mega-drop\{width:min\(850px,70vw\)!important/);
assert.match(modern,/\.bk-mega-drop\{width:100%!important;max-width:100%!important/);
assert.match(motion,/\.head \.menu>\.bk-disclosure>\.drop:not\(\[hidden\]\)/);
assert.match(motion,/\.head \.menu>\.bk-product-menu>\.bk-disclosure>\.drop:not\(\[hidden\]\)/);
assert.match(motion,/animation:bk-top-disclosure-enter 330ms cubic-bezier/);
assert.match(motion,/@keyframes bk-top-disclosure-enter\{from\{opacity:\.48;translate:0 -7px\}to\{opacity:1;translate:0 0\}\}/);
assert.match(motion,/@media\(max-width:1040px\)[\s\S]+animation-name:bk-top-disclosure-mobile!important/);
assert.match(motion,/@keyframes bk-top-disclosure-mobile\{from\{opacity:\.48\}to\{opacity:1\}\}/);
assert.match(motion,/@media\(prefers-reduced-motion:no-preference\)\{[\s\S]+bk-top-disclosure-enter/);
assert.match(motion,/\.head \.menu\.open\{\s*animation:bk-fluid-menu 220ms/);
console.log('PASS: adjacent desktop hover, pointer exit, mobile toggle/close and immediate hidden/aria-expanded state; desktop/mobile placement rules unchanged; scoped 330ms top panel entrance, mobile fade only, reduced motion; existing hamburger animation and arrow transitions preserved.');
