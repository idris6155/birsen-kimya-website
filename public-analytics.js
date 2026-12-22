// Consent-based page journey counts. No connection credentials are defined in this module.
(()=>{
const admin=document.getElementById('bk-admin');
let dialog;
function mountAnalytics(){
 if(!admin||!document.body.classList.contains('bk-admin-mode')||!admin.querySelector('.v4-cloud-actions')||admin.querySelector('#v4-login'))return;
 const nav=admin.querySelector('#ad-navs');if(!nav||nav.querySelector('[data-analytics-panel]'))return;
 const b=bkNode('button','Ziyaret İstatistikleri','ad-nav');b.type='button';b.dataset.analyticsPanel='';b.onclick=()=>{
  dialog=bkNode('dialog',undefined,'bk-health-dialog');const bar=bkNode('header'),title=bkNode('h2','Ziyaret İstatistikleri'),close=bkNode('button','×','bk-health-close'),body=bkNode('div');close.type='button';close.ariaLabel='Kapat';close.onclick=()=>dialog.close();bar.append(title,close);dialog.append(bar,body);document.body.append(dialog);dialog.onclose=()=>dialog.remove();dialog.showModal();
  bkAnalyticsPanel(body,(_,sub)=>'<p>'+sub+'</p>',String)
 };nav.append(b);
}
if(admin){new MutationObserver(mountAnalytics).observe(admin,{childList:true,subtree:true});window.addEventListener('hashchange',mountAnalytics)}
mountAnalytics();
async function bkAnalyticsPanel(view,header,esc){
 view.innerHTML=header('Ziyaret İstatistikleri','Onay veren ziyaretçilerin anonim sayfa görüntülemeleri. Benzersiz kişi veya gerçek konum ölçülmez.')+'<section id="bk-analytics" class="ad-card"><select aria-label="Tarih aralığı" id="bk-span"><option value="7">Son 7 gün</option><option value="30" selected>Son 30 gün</option><option value="90">Son 90 gün</option></select><div id="bk-analytics-body">Yükleniyor…</div></section>';
 const p=view.querySelector('#bk-analytics-body'),sel=view.querySelector('#bk-span');
 const load=async()=>{p.textContent='Yükleniyor…';try{
 const d=await BK_CLOUD.analytics(Number(sel.value));if(!p.isConnected)return;p.replaceChildren();
 const summary=bkNode('div',undefined,'bk-audit-summary');for(const [n,v] of [['Sayfa görüntüleme',d.total||0],['Aktif gün',(d.days||[]).length],['Görüntülenen başlıca sayfalar',(d.pages||[]).length]]){const item=bkNode('div');item.append(bkNode('strong',String(v)),bkNode('span',n));summary.append(item)}p.append(summary);
 const groups=[['Günlük görüntüleme',d.days],['En çok görüntülenen sayfalar',d.pages],['En çok görüntülenen ürünler (ilk 30 sayfa içinde)',(d.pages||[]).filter(x=>!!document.getElementById(x.label)?.querySelector('.detail')||x.label.startsWith('sayfa-local-'))],['Cihaz',d.devices],['Site dili',d.languages],['Tarayıcı bölge ayarı (ziyaretçinin gerçek ülkesi olmayabilir)',d.regions]];
 for(const [title,rows] of groups){const s=bkNode('section',undefined,'bk-analytics-group');s.append(bkNode('h3',title));const max=Math.max(1,...(rows||[]).map(r=>Number(r.views)));for(const r of rows||[]){const line=bkNode('div',undefined,'bk-analytics-row'),name=document.getElementById(r.label)?.querySelector('h1')?.textContent||({mobile:'Mobil',tablet:'Tablet',desktop:'Masaüstü','--':'Belirsiz',tr:'Türkçe',en:'English',ar:'العربية'}[r.label]||r.label),bar=bkNode('i');bar.style.width=(Number(r.views)/max*100)+'%';line.append(bkNode('span',name),bkNode('strong',String(r.views)),bar);s.append(line)}if(!rows?.length)s.append(bkNode('p','Henüz veri yok.'));p.append(s)}
 }catch(e){p.textContent='İstatistikler alınamadı. '+e.message}};
 sel.onchange=load;await load();
}
function bkAnalyticsInit(){
 const key='bk-statistics-choice-v1';let previous='',choice;
 try{choice=localStorage.getItem(key)}catch{}
 let timer;
 function measure(){
  const p=activePage();if(!p||location.hash==='#site-yonetim'||document.body.classList.contains('bk-tools')||choice!=='yes'||previous===p.id)return;
  if(document.querySelector('.v4-cloud-actions')||document.body.classList.contains('bk-tools'))return;
  previous=p.id;const region=(navigator.language||'').match(/-([A-Za-z]{2})(?:-|$)/)?.[1]?.toUpperCase()||'--';const device=innerWidth<768?'mobile':innerWidth<1100?'tablet':'desktop';
  BK_CLOUD.recordView({page_id:p.id,language:p.lang,device,locale_region:region}).catch(()=>{previous=''});
 }
 function banner(){
  if(location.hash==='#site-yonetim'||document.body.classList.contains('bk-tools'))return;
  const p=activePage(),t=bkCopy[p.lang]||bkCopy.tr;document.querySelector('.bk-consent')?.remove();
  const copy=({
 tr:{title:'Gizlilik ve ziyaret istatistikleri',description:'Web sitemizi geliştirmek için ziyaret istatistiklerini isteğe bağlı olarak topluyoruz.',detail:'İzin verirseniz görüntülenen sayfalar, site dili, cihaz türü ve tarayıcı bölge ayarı kaydedilir. Reddederseniz bu ölçümler yapılmaz; siteyi kullanmaya devam edebilirsiniz.',yes:'Kabul et',no:'Reddet',note:'Tercihinizi Yasal Bilgiler sayfasından her zaman değiştirebilirsiniz.'},
 en:{title:'Privacy and visit statistics',description:'We optionally collect usage statistics to improve our website.',detail:'If you accept, we record pages viewed, site language, device type and browser region setting. If you decline, these measurements are disabled and you can continue using the site.',yes:'Accept',no:'Decline',note:'You can change your preference at any time on the Legal Information page.'},
 ar:{title:'الخصوصية وإحصاءات الزيارات',description:'نجمع إحصاءات الاستخدام اختياريًا لتحسين موقعنا الإلكتروني.',detail:'عند الموافقة، نسجل الصفحات التي تمت زيارتها ولغة الموقع ونوع الجهاز وإعداد منطقة المتصفح. عند الرفض، لن تُسجل هذه القياسات ويمكنك متابعة استخدام الموقع.',yes:'قبول',no:'رفض',note:'يمكنك تغيير تفضيلك في أي وقت من صفحة المعلومات القانونية.'}
 })[p.lang]||{title:'Privacy and visit statistics',description:t.consent,detail:'',yes:t.yes,no:t.no,note:''};const title=copy.title;
  const box=bkNode('aside',undefined,'bk-consent'),yes=bkNode('button',copy.yes,'bk-consent-action'),no=bkNode('button',copy.no,'bk-consent-action'),actions=bkNode('div',undefined,'bk-consent-actions');
  box.lang=p.lang||'tr';box.dir=p.lang==='ar'?'rtl':'ltr';box.setAttribute('aria-label',title);box.setAttribute('role','region');yes.type=no.type='button';
  actions.append(yes,no);box.append(bkNode('strong',title,'bk-consent-title'),bkNode('p',copy.description,'bk-consent-intro'),bkNode('p',copy.detail,'bk-consent-detail'),actions,bkNode('p',copy.note,'bk-consent-note'));
  function choose(v){choice=v;try{localStorage.setItem(key,v)}catch{}box.remove();if(v==='yes')measure();else previous=''}
  yes.onclick=()=>choose('yes');no.onclick=()=>choose('no');document.body.append(box);
 }
 function route(){
  if(location.hash==='#site-yonetim'){document.querySelector('.bk-consent')?.remove();return}
  const p=activePage(),t=bkCopy[p.lang]||bkCopy.tr;p.querySelector('footer .bk-consent-link')?.remove();if(p.dataset.corpPage==='legal'){const main=p.querySelector('main .corp-block')||p.querySelector('main');if(main&&!main.querySelector('.bk-consent-link')){const b=bkNode('button',t.privacy,'bk-consent-link');b.type='button';b.onclick=banner;main.append(b)}}
  clearTimeout(timer);document.querySelector('.bk-consent')?.remove();if(choice==='yes')timer=setTimeout(measure,1000);else if(!choice)timer=setTimeout(banner,1000);
 }
 window.addEventListener('hashchange',route);route();
}

bkAnalyticsInit();
})();
