const vm=require('vm'),fs=require('fs'),assert=require('assert');
const src=fs.readFileSync(process.argv[2]||'motion.js','utf8');
const handlerBody=src.slice(src.indexOf("document.addEventListener('submit',async e=>{"),src.indexOf('const reduced='));
const quoteStart=src.indexOf("form.addEventListener('submit',async e=>{",src.indexOf('function openQuote'));
const quoteBody=src.slice(quoteStart,src.indexOf('  layout.append(item,form)',quoteStart));
assert(quoteStart>=0&&quoteBody.includes("BK_CLOUD.submit"));
const whitelist=new Set(['first','last','name','phone','address','position','subject','message','consent','lang']);
const calls=[];function fakeSubmit(x){assert(Object.keys(x.fields).every(k=>whitelist.has(k)),JSON.stringify(x.fields));calls.push(x);return Promise.resolve();}
function output(){return{style:{setProperty(){}},setAttribute(){},focus(){}}}
function fInput(value){return{value,focus(){}}}
(async()=>{
 for(const lang of ['tr','en','ar']){
  let handler;
  const context=vm.createContext({FormData:class {constructor(f){return f.testFields}},BK_CLOUD:{submit:fakeSubmit},document:{addEventListener(type,fn){handler=fn},body:{classList:{contains:()=>false}}}});
  vm.runInContext(handlerBody,context);
  let out=output(),b={},f={dataset:{},elements:{},testFields:[['email','tester@example.invalid'],['name','Mock'],['company','MockCo'],['country','Türkiye'],['phone','+905555555555'],['message','mock'],['subject','mock'],['unexpected','must not pass']],matches:()=>true,closest(s){return s==='.news'?null:{lang}},querySelector(s){return s.includes('email')?{value:'tester@example.invalid'}:s==='button'?b:s==='.form-status'?out:s==='[type=checkbox]:checked'?{}:null},reset(){this.resetCalled=true}};
  await handler({target:f,preventDefault(){}});
  let x=calls.at(-1);assert.equal(x.kind,'contact');assert.equal(x.email,'tester@example.invalid');assert.equal(x.fields.lang,lang);assert.equal(x.fields.phone,'+905555555555');assert(x.fields.message.includes('MockCo')&&x.fields.message.includes('Türkiye')&&x.fields.message.includes('mock'));assert.equal(x.fields.consent,true);assert(f.resetCalled);
  out=output();let newsletter={dataset:{},elements:{},testFields:[],matches:()=>true,closest(s){return s==='.news'?{querySelector:()=>out}:{lang}},querySelector(s){return s.includes('email')?{value:'request@example.invalid'}:s==='button'?{}:null},reset(){this.resetCalled=true}};
  await handler({target:newsletter,preventDefault(){}});
  x=calls.at(-1);assert.equal(x.kind,'newsletter');assert.equal(x.email,'request@example.invalid');assert.equal(x.fields.lang,lang);assert(x.fields.subject&&x.fields.message);assert(!Object.hasOwn(x.fields,'consent'));assert(newsletter.resetCalled);
  let quoteHandler;const t={subject:{tr:'Teklif',en:'Quote',ar:'عرض السعر'}[lang],product:'Product',link:'Link',company:'Company',country:'Country',phone:'Phone',sending:'Sending',success:'Received',send:'Send'};
  const form={reportValidity:()=>true,addEventListener(type,fn){quoteHandler=fn},reset(){this.resetCalled=true}};
  let quoteContext=vm.createContext({form,pending:false,send:{},x:{},out:{dataset:{},focus(){}},name:fInput('Mock Buyer'),company:fInput('MockCo'),country:fInput('Türkiye'),phone:fInput('+905555555555'),email:fInput('quote@example.invalid'),message:fInput('Mock quote'),t,product:'Birmix',url:{href:'https://example.invalid/product'},intl:{fullPhone:{value:'+905555555555'}},lang,BK_CLOUD:{submit:fakeSubmit}});
  vm.runInContext(quoteBody,quoteContext);await quoteHandler({preventDefault(){}});
  x=calls.at(-1);assert.equal(x.kind,'contact');assert.equal(x.email,'quote@example.invalid');assert.equal(x.fields.lang,lang);assert(x.fields.message.includes('MockCo')&&x.fields.message.includes('Türkiye')&&x.fields.message.includes('Mock quote')&&x.fields.message.includes('Birmix')&&x.fields.message.includes('https://example.invalid/product'));assert.equal(x.fields.phone,'+905555555555');assert(form.resetCalled);
  console.log('PASS',lang,'contact, newsletter, quote: server whitelist and retained payload');
 }
 assert.equal(calls.length,9);
 console.log('9 mocked calls only; no network or real submission.');
})().catch(e=>{console.error(e);process.exit(1)});
