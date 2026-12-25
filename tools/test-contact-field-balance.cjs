const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const route=fs.readFileSync('route-loader.js','utf8'),css=fs.readFileSync('modern-header.css','utf8');
const rules=css.split('/* Equal-size country and international phone fields; no draggable layout changes. */')[1];
assert(rules);
assert.match(rules,/\.bk-phone-field\{display:grid!important;grid-template-columns:minmax\(0,1fr\) minmax\(0,1fr\)!important;gap:7px/);
assert.match(rules,/height:48px!important;min-height:48px!important;box-sizing:border-box!important/);
assert.match(rules,/height:112px!important;min-height:112px!important;max-height:112px!important;resize:none!important;overflow:auto!important/);
assert.match(rules,/@media\(max-width:550px\)\{\s*html body \.screen \.bk-modern-form\{grid-template-columns:minmax\(0,1fr\)!important/);
assert.match(rules,/@media\(max-width:600px\)\{\s*html body #bk-quote-dialog form\{grid-template-columns:minmax\(0,1fr\)!important/);
class Node {
 constructor(tag=''){Object.assign(this,{tag,dataset:{},children:[],events:{},value:'',validity:''});}
 append(...nodes){this.children.push(...nodes)}
 replaceWith(n){this.replaced=n}
 before(n){this.preceded=n}
 removeAttribute(k){delete this[k]}
 setAttribute(k,v){this[k]=v}
 addEventListener(k,cb){(this.events[k]??=[]).push(cb)}
 dispatch(k,e={}){for(const cb of this.events[k]||[])cb(e)}
 setCustomValidity(v){this.validity=v}
 get selectedOptions(){return this.children.filter(c=>c.value===this.value)}
 reportValidity(){return !this.validity}
 focus(){this.focused=true}
}
const part=route.slice(route.indexOf('const bkCallingGroups='),route.indexOf('const bkDetailText='));
const context=vm.createContext({Intl,document:{createElement:t=>new Node(t)},queueMicrotask:f=>f()});
vm.runInContext(part+'\nthis.setup=bkInternationalFields;',context);
for(const lang of ['tr','en','ar']){
 const form=new Node('form'), country=new Node('input'),phone=new Node('input'),email=new Node('input'),message=new Node('textarea');
 phone.name='phone';
 const result=context.setup(form,country,phone,email,message,lang);
 assert.equal(result.country.required,true);
 assert.equal(result.phone.required,true);
 assert.equal(result.email.required,true);
 assert.equal(result.message.required,false);
 assert.equal(result.fullPhone.name,'phone');
 const [dial,num,hidden]=phone.preceded.children;
 assert.equal(num,phone);assert.equal(hidden,result.fullPhone);
 assert.equal(dial.required,true);
 for(const [region,prefix,local] of [['TR','+90','5325551234'],['GB','+44','7700900123'],['NG','+234','8021234567']]){
  const option=result.country.children.find(c=>c.dataset.region===region);assert(option);
  result.country.value=option.value;result.country.dispatch('change');
  assert.equal(dial.value,region);
  phone.value='0'+local;phone.dispatch('input');
  assert.equal(result.fullPhone.value,prefix+local);
  phone.value=prefix+local;phone.dispatch('input');
  assert.equal(result.fullPhone.value,prefix+local);
  assert.equal(phone.validity,'');
  phone.value='abc';phone.dispatch('input');
  assert.equal(result.fullPhone.value,'');assert(phone.validity.length>0);
 }
 // A manual choice of phone prefix may differ from the customer residence.
 const chosenCountry=result.country.value;dial.value='AF';dial.dispatch('change');assert.equal(result.country.value,chosenCountry);assert.equal(dial.value,'AF');
 phone.value='';let prevented=false;form.dispatch('submit',{preventDefault(){prevented=true},stopImmediatePropagation(){}});
 assert(prevented&&phone.focused&&phone.validity.length>0);assert.equal(result.fullPhone.value,'');
 phone.value='5551234567';phone.dispatch('input');assert.equal(phone.validity,'');
 email.value='invalid';email.dispatch('input');assert(email.validity.length>0);
 email.value='a@example.com';email.dispatch('input');assert.equal(email.validity,'');
 form.dispatch('reset');assert.equal(dial.value,'');assert.equal(result.fullPhone.value,'');
}
console.log('PASS 3 locales: country selector sync, valid calling codes, normalization and input validation, required fields unchanged; CSS constraints for equal-size phone / country controls and fixed message area.');
