'use strict';
const fs=require('fs'),path=require('path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const motion=read('motion.js'),loader=read('route-loader.js'),corporate=read('script-03.js');
function node(){return {attrs:{},setAttribute(k,v){this.attrs[k]=String(v)},removeAttribute(k){delete this.attrs[k]},replaceChildren(...items){this.children=items},showModal(){this.open=true},children:[]}}
const dialog=node(),close=node(),p=node(),title=node(),body=node(),viewerClose=node();
dialog.querySelector=()=>viewerClose;
let page={lang:'tr'};
const ctx={dialog,close,viewerTitle:title,viewerBody:body,active:()=>page,locale:x=>({tr:{close:'Kapat'},en:{close:'Close'},ar:{close:'إغلاق'}}[x.lang])};
vm.createContext(ctx);
vm.runInContext(motion.slice(motion.indexOf('const trLabel='),motion.indexOf("const mapURL="))+
 corporate.slice(corporate.indexOf('function openViewer('),corporate.indexOf("document.addEventListener('click',ev=>"))+
 ';this.test={localizeMediaDialog,mediaVideoTitle,updateMapPause,openViewer};',ctx);
const expected={tr:['Kapat','Harita animasyonunu duraklat','Harita animasyonunu oynat','Video','ltr'],en:['Close','Pause map animation','Play map animation','Video','ltr'],ar:['إغلاق','إيقاف حركة الخريطة مؤقتًا','تشغيل حركة الخريطة','فيديو','rtl']};
for(const [lang,[label,pause,play,video,dir]] of Object.entries(expected)){
 page={lang};dialog.setAttribute('aria-labelledby','previous-legal-title');
 ctx.test.localizeMediaDialog(page,video);assert.equal(dialog.lang,lang);assert.equal(dialog.dir,dir);assert.equal(close.ariaLabel,label);assert.equal(dialog.attrs['aria-label'],video);assert.ok(!dialog.attrs['aria-labelledby']);
 assert.equal(ctx.test.mediaVideoTitle(page,{dataset:{},textContent:''}),video);
 assert.equal(ctx.test.mediaVideoTitle(page,{dataset:{videoTitle:'Known translated title'},textContent:''}),'Known translated title');
 ctx.test.updateMapPause(page,p,false);assert.equal(p.attrs['aria-pressed'],'false');assert.equal(p.ariaLabel,pause);
 ctx.test.updateMapPause(page,p,true);assert.equal(p.attrs['aria-pressed'],'true');assert.equal(p.ariaLabel,play);
 ctx.test.openViewer(video,{});assert.equal(dialog.lang,lang);assert.equal(dialog.dir,dir);assert.equal(dialog.attrs['aria-labelledby'],'viewer-title');assert.equal(viewerClose.attrs['aria-label'],label);
}
const dom=new Map();let route='sayfa-giris',errors=[];
const routeCtx={bkTarget:()=>route,alert:s=>errors.push(s),document:{getElementById:id=>dom.get(id),createElement:()=>({classList:{toggle(k,v){this[k]=v}}}),body:{append(el){dom.set(el.id,el)}}}};
vm.createContext(routeCtx);
vm.runInContext(loader.slice(loader.indexOf('function bkRouteLocale('),loader.indexOf('function bkReleaseRoute('))+';this.test={bkRouteLocale,bkRouteError,bkLoading};',routeCtx);
for(const [lang,id,loading,error] of [['tr','sayfa-giris','Yükleniyor…','Sayfa yüklenemedi. Lütfen tekrar deneyin.'],['en','sayfa-en--home','Loading…','Page unavailable. Please retry.'],['ar','sayfa-ar--home','جارٍ التحميل…','تعذر تحميل الصفحة. يرجى المحاولة مرة أخرى.']]){
 route=id;routeCtx.test.bkLoading(true,true);const el=dom.get('bk-route-loading');
 assert.equal(el.lang,lang);assert.equal(el.dir,lang==='ar'?'rtl':'ltr');assert.equal(el.textContent,loading);assert.equal(el.hidden,false);assert.equal(el.classList['bk-route-progress'],true);
 routeCtx.test.bkRouteError(id);assert.equal(errors.at(-1),error);
 routeCtx.test.bkLoading(false);assert.equal(el.hidden,true);
}
assert.equal(dom.size,1,'the same overlay is reused and re-localized');
assert.match(motion,/localizeMediaDialog\(page,title\);v\.setAttribute\('aria-label',title\)/);
assert.match(motion,/localizeMediaDialog\(page,title\);\s*const ticket=/);
assert.match(motion,/Open on YouTube/);assert.match(motion,/افتح على يوتيوب/);
assert.match(motion,/out\.textContent=tr\('Gönderiliyor…','Sending…','جارٍ الإرسال…'\)/);
assert.doesNotMatch(motion,/pause\.ariaLabel='Duraklat \/ Oynat'/);
assert.doesNotMatch(loader,/Yükleniyor · Loading|Sayfa yüklenemedi[^\n]*\/ Page unavailable/);
assert.match(loader,/bkLoading\(true,true,id\)/);assert.match(loader,/bkRouteError\(bkLastPage\|\|id\)/);
assert.match(loader,/dialog\.lang=lang;dialog\.dir=lang==='ar'\?'rtl':'ltr';close\.addEventListener/);
console.log('PASS: media/video and catalogue viewer accessible close/title/lang/RTL, map pause/play state, reused TR/EN/AR overlay and active-route error, localized submission progress, packaging dialog language. No media URL, form or legal data writes.');
