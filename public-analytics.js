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
 view.innerHTML=header('Ziyaret İstatistikleri','İstatistiklere izin veren ziyaretçilerin sayfa görüntülemeleri ve kabul işlemleri. Ülke, IP tabanlı yaklaşık konumdur; IP adresi veya kişi kimliği bu raporda saklanmaz. Eski kayıtlarda ülke Belirsiz olabilir.')+'<section id="bk-analytics" class="ad-card"><select aria-label="Tarih aralığı" id="bk-span"><option value="7">Son 7 gün</option><option value="30" selected>Son 30 gün</option><option value="90">Son 90 gün</option></select><div id="bk-analytics-body">Yükleniyor…</div></section>';
 const p=view.querySelector('#bk-analytics-body'),sel=view.querySelector('#bk-span');
 const load=async()=>{p.textContent='Yükleniyor…';try{
 const d=await BK_CLOUD.analytics(Number(sel.value));if(!p.isConnected)return;p.replaceChildren();
 const summary=bkNode('div',undefined,'bk-audit-summary');for(const [n,v] of [['Sayfa görüntüleme',d.total||0],['Çerez kabulü',d.consents||0],['Aktif gün',(d.days||[]).length],['Görüntülenen başlıca sayfalar',(d.pages||[]).length]]){const item=bkNode('div');item.append(bkNode('strong',String(v)),bkNode('span',n));summary.append(item)}p.append(summary);
 const cname=c=>{if(c==='--')return 'Belirsiz';try{return new Intl.DisplayNames(['tr'],{type:'region'}).of(c)||c}catch{return c}};
 const countryRows=Array.isArray(d.countries)?d.countries:[];const daily=Array.isArray(d.country_days)?d.country_days:[];
 const countrySection=bkNode('section',undefined,'bk-analytics-group');countrySection.append(bkNode('h3','Ülkelere göre görüntüleme ve çerez kabulü'));
 const list=(rows,cols)=>{const table=bkNode('table',undefined,'bk-analytics-table');table.style.width='100%';table.style.borderCollapse='collapse';const head=bkNode('thead'),h=bkNode('tr');for(const c of cols)h.append(bkNode('th',c));head.append(h);table.append(head);const body=bkNode('tbody');for(const row of rows){const tr=bkNode('tr');for(const v of row){const td=bkNode('td',String(v));td.style.padding='8px';td.style.borderBottom='1px solid #dce4e9';tr.append(td)}body.append(tr)}table.append(body);return table};
 if(countryRows.length)countrySection.append(list(countryRows.map(r=>[cname(r.label),r.views,r.accepts]),['Ülke','Görüntüleme','Kabul']));else countrySection.append(bkNode('p','Henüz ülke verisi yok.'));p.append(countrySection);
 const daySection=bkNode('section',undefined,'bk-analytics-group');daySection.append(bkNode('h3','Günlük ülke dağılımı'));const filter=bkNode('select');filter.setAttribute('aria-label','Ülkeye göre filtrele');const all=bkNode('option','Tüm ülkeler');all.value='';filter.append(all);for(const r of countryRows){const opt=bkNode('option',cname(r.label));opt.value=r.label;filter.append(opt)}const dayBody=bkNode('div');function draw(){dayBody.replaceChildren();const rows=daily.filter(r=>!filter.value||r.country===filter.value);if(rows.length)dayBody.append(list(rows.map(r=>[r.day,cname(r.country),r.views,r.accepts]),['Tarih','Ülke','Görüntüleme','Kabul']));else dayBody.append(bkNode('p','Henüz veri yok.'))}filter.onchange=draw;daySection.append(filter,dayBody);draw();p.append(daySection);
 const groups=[['Günlük görüntüleme',d.days],['Günlük çerez kabul işlemi',d.consent_days],['Ülkelere göre görüntüleme',countryRows.map(r=>({label:cname(r.label),views:r.views}))],['En çok görüntülenen sayfalar',d.pages],['En çok görüntülenen ürünler (ilk 30 sayfa içinde)',(d.pages||[]).filter(x=>!!document.getElementById(x.label)?.querySelector('.detail')||x.label.startsWith('sayfa-local-'))],['Cihaz',d.devices],['Site dili',d.languages],['Tarayıcı bölge ayarı (ziyaretçinin gerçek ülkesi olmayabilir)',d.regions]];
 for(const [title,rows] of groups){const s=bkNode('section',undefined,'bk-analytics-group');s.append(bkNode('h3',title));const max=Math.max(1,...(rows||[]).map(r=>Number(r.views)));for(const r of rows||[]){const line=bkNode('div',undefined,'bk-analytics-row'),name=document.getElementById(r.label)?.querySelector('h1')?.textContent||({mobile:'Mobil',tablet:'Tablet',desktop:'Masaüstü','--':'Belirsiz',tr:'Türkçe',en:'English',ar:'العربية'}[r.label]||r.label),bar=bkNode('i');bar.style.width=(Number(r.views)/max*100)+'%';line.append(bkNode('span',name),bkNode('strong',String(r.views)),bar);s.append(line)}if(!rows?.length)s.append(bkNode('p','Henüz veri yok.'));p.append(s)}
 }catch(e){p.textContent='İstatistikler alınamadı. '+e.message}};
 sel.onchange=load;await load();
}
function bkAnalyticsInit(){
 const key='bk-statistics-choice-v2',pendingKey='bk-statistics-accept-pending-v2';let previous='',choice,acceptNonce='',acceptSending=false;
 try{const v=JSON.parse(localStorage.getItem(key)||'null');if(v&&['yes','no'].includes(v.choice)&&Date.now()-v.at<180*86400000){choice=v.choice;if(choice==='yes')acceptNonce=localStorage.getItem(pendingKey)||''}else localStorage.removeItem(pendingKey)}catch{}
 let timer;
 function measure(){
  const p=activePage();if(!p||location.hash==='#site-yonetim'||document.body.classList.contains('bk-tools')||choice!=='yes'||previous===p.id)return;
  if(document.querySelector('.v4-cloud-actions')||document.body.classList.contains('bk-tools'))return;
  previous=p.id;const region=(navigator.language||'').match(/-([A-Za-z]{2})(?:-|$)/)?.[1]?.toUpperCase()||'--';const device=innerWidth<768?'mobile':innerWidth<1100?'tablet':'desktop';
  const payload={page_id:p.id,language:p.lang,device,locale_region:region,consent_version:2};
  BK_CLOUD.recordView({...payload,event_kind:'view'}).catch(()=>{previous=''});
  if(acceptNonce&&!acceptSending){acceptSending=true;const nonce=acceptNonce;BK_CLOUD.recordView({...payload,event_kind:'consent',event_nonce:nonce}).then(()=>{if(acceptNonce===nonce){acceptNonce='';try{localStorage.removeItem(pendingKey)}catch{}}}).catch(()=>{}).finally(()=>{acceptSending=false})}
 }
 function banner(){
  if(location.hash==='#site-yonetim'||document.body.classList.contains('bk-tools'))return;
  const p=activePage(),t=bkCopy[p.lang]||bkCopy.tr;document.querySelector('.bk-consent')?.remove();
  const copy=({
 tr:{title:'Gizlilik ve ziyaret istatistikleri',description:'Web sitemizi geliştirmek için ziyaret istatistiklerini isteğe bağlı olarak topluyoruz.',detail:'İzin verirseniz sayfa görüntüleme, cihaz, dil, yaklaşık ülke ve kabul işlemi sayısını ölçeriz. Analiz kaydında IP adresi veya kimlik saklamıyoruz. Reddetseniz de siteyi kullanabilirsiniz.',yes:'Kabul et',no:'Reddet',note:'Tercihiniz 180 gün saklanır; Yasal bilgiler sayfasından istediğiniz zaman değiştirebilirsiniz.'},
 en:{title:'Privacy and visit statistics',description:'We optionally collect usage statistics to improve our website.',detail:'If you agree, we measure page views, device type, language, approximate country and acceptance counts. We do not store IP addresses or identities in analytics records. You can use the site even if you decline.',yes:'Accept',no:'Decline',note:'Your preference is stored for 180 days; you can change it at any time on the Legal Information page.'},
 ar:{title:'الخصوصية وإحصاءات الزيارات',description:'نجمع إحصاءات الاستخدام اختياريًا لتحسين موقعنا الإلكتروني.',detail:'إذا وافقتم، نقيس مشاهدات الصفحات ونوع الجهاز واللغة والبلد التقريبي وعدد مرات الموافقة. لا نخزن عنوان IP أو الهوية في سجلات التحليلات. يمكنكم استخدام الموقع حتى عند الرفض.',yes:'قبول',no:'رفض',note:'يُحفظ تفضيلكم لمدة 180 يومًا؛ ويمكنكم تغييره في أي وقت من صفحة المعلومات القانونية.'}
 })[p.lang]||{title:'Privacy and visit statistics',description:t.consent,detail:'',yes:t.yes,no:t.no,note:''};const title=copy.title;
  const box=bkNode('aside',undefined,'bk-consent'),yes=bkNode('button',copy.yes,'bk-consent-action'),no=bkNode('button',copy.no,'bk-consent-action'),actions=bkNode('div',undefined,'bk-consent-actions');
  box.lang=p.lang||'tr';box.dir=p.lang==='ar'?'rtl':'ltr';box.setAttribute('aria-label',title);box.setAttribute('role','region');yes.type=no.type='button';
  const content=bkNode('div',undefined,'bk-consent-copy');content.append(bkNode('strong',title,'bk-consent-title'),bkNode('p',copy.detail||copy.description,'bk-consent-detail'),bkNode('p',copy.note,'bk-consent-note'));actions.append(yes,no);box.append(content,actions);
  function choose(v){const was=choice;choice=v;try{localStorage.setItem(key,JSON.stringify({choice:v,at:Date.now()}));localStorage.removeItem('bk-statistics-choice-v1')}catch{}box.remove();if(v==='yes'){if(was!=='yes'){acceptNonce=crypto.randomUUID();try{localStorage.setItem(pendingKey,acceptNonce)}catch{}previous=''}measure()}else{previous='';acceptNonce='';try{localStorage.removeItem(pendingKey)}catch{}}}
  yes.onclick=()=>choose('yes');no.onclick=()=>choose('no');document.body.append(box);
 }
 function route(){
  if(location.hash==='#site-yonetim'){document.querySelector('.bk-consent')?.remove();return}
  const p=activePage(),t=bkCopy[p.lang]||bkCopy.tr;p.querySelector('footer .bk-consent-link')?.remove();if(p.dataset.corpPage==='legal'){const main=p.querySelector('main .corp-block')||p.querySelector('main');if(main&&!main.querySelector('.bk-consent-link')){const b=bkNode('button',t.privacy,'bk-consent-link');b.type='button';b.onclick=banner;const notice={tr:'İsteğe bağlı ziyaret istatistikleri: kabulünüzden sonra sayfa, dil, cihaz, tarayıcı bölgesi, ağdan türetilen yaklaşık ülke ve ayrı kabul işlemi sayısı kaydedilir. Ülke tahminidir; analiz kayıtlarında IP adresi veya kişi kimliği tutulmaz. Yetkili yönetim kullanıcıları toplamları görür. Tercihiniz 180 gün geçerlidir ve aşağıdaki düğmeden değiştirilebilir.',en:'Optional visit statistics: after acceptance, we record page views, language, device, browser region, approximate country derived from the network, and separate acceptance counts. Country is an estimate; analytics records do not contain stored IP addresses or personal identities. Authorized administrators see totals. Your choice lasts 180 days and can be changed below.',ar:'إحصاءات الزيارات الاختيارية: بعد الموافقة، نسجل مشاهدات الصفحات واللغة ونوع الجهاز ومنطقة المتصفح والبلد التقريبي المستنتج من الشبكة وعدد مرات الموافقة بشكل منفصل. البلد تقديري؛ ولا تحتوي سجلات التحليلات على عناوين IP مخزنة أو هويات شخصية. يرى المسؤولون المخولون الإجماليات. يسري تفضيلكم لمدة 180 يومًا ويمكن تغييره أدناه.'}[p.lang]||'';main.append(bkNode('p',notice,'bk-analytics-notice'),b)}}
  clearTimeout(timer);document.querySelector('.bk-consent')?.remove();if(choice==='yes')timer=setTimeout(measure,1000);else if(!choice)timer=setTimeout(banner,1000);
 }
 window.addEventListener('hashchange',route);route();
}

bkAnalyticsInit();
})();
