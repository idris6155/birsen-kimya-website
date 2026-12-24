const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const html=fs.readFileSync('index.html','utf8'),script=html.match(/<script>(if\(\/\^https[\s\S]*?)<\/script>/)[1];
const copies={tr:['Yükleniyor…','Bağlantı bekleniyor…','Yeniden yükle'],en:['Loading…','Waiting for connection…','Reload'],ar:['جارٍ التحميل…','في انتظار الاتصال…','إعادة تحميل']};
for(const direct of Object.keys(copies)){
 const nodes={'bk-startup-status':{},'bk-startup-label':{},'bk-startup-retry':{hidden:true}},events={},docEvents={};
 const location={protocol:'https:',hash:''};
 let delay,cleared=false;
 const document={baseURI:'https://birsenkimya.com/',documentElement:{lang:direct,classList:{add(){},remove(){}}},getElementById:id=>nodes[id],addEventListener:(name,fn)=>docEvents[name]=fn};
 const window={addEventListener:(name,fn)=>events[name]=fn,removeEventListener:(name,fn)=>{assert.equal(events[name],fn);delete events[name]}};
 const cx=vm.createContext({URL,AbortSignal,fetch:()=>Promise.resolve({}),window,document,location,setTimeout:(fn,ms)=>{delay=ms;events.timer=fn;return 1},clearTimeout:()=>cleared=true});
 vm.runInContext(script,cx);assert.equal(delay,15000);
 docEvents.DOMContentLoaded();assert.equal(nodes['bk-startup-label'].textContent,copies[direct][0]);assert.equal(nodes['bk-startup-retry'].textContent,copies[direct][2]);assert.equal(nodes['bk-startup-status'].lang,direct);
 for(const [hash,lang] of [['#sayfa-en--home','en'],['#sayfa-ar--home','ar'],['#sayfa-giris','tr']]){
  location.hash=hash;events.hashchange();assert.equal(nodes['bk-startup-label'].textContent,copies[lang][0]);assert.equal(nodes['bk-startup-status'].dir,lang==='ar'?'rtl':'ltr')
 }
 location.hash='#sayfa-ar--home';events.timer();assert.equal(nodes['bk-startup-label'].textContent,copies.ar[1]);assert.equal(nodes['bk-startup-retry'].hidden,false);
 window.bkFinishPublication();assert(cleared);assert(!events.hashchange);
}
console.log('PASS selected direct locale before hydration, all three hash switches, localized retry/watchdog with exact 15s timeout, finish clears listener/timer.');
