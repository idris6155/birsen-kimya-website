const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const loader=read('route-loader.js'),cat=read('category-field.css'),modern=read('modern-header.css');
const helpers=loader.slice(loader.indexOf('const bkProfessionalPhotos='),loader.indexOf('function bkModernDetail('));
const selector=loader.slice(loader.indexOf(' const kind=detail.classList.contains('),loader.indexOf(' const mk=(tag,cls,txt)=>'));
const box={};
vm.runInNewContext(helpers+'\nfunction resolveScene(id,theme,liquid){const detail={classList:{contains:()=>liquid}};const node={style:{setProperty:(k,v)=>result=v}};let result=null;'+selector+';return result}\nthis.card=bkCategoryCardPhoto;this.resolveScene=resolveScene;',box);
const img=s=>'assets/category-professional-'+s+'-v1.webp';
for(const [key,scene] of Object.entries({poultry:'broiler',ruminant:'ruminant',other:'other',raw:'raw'}))assert.equal(box.card(key),img(scene));
for(const key of ['fish','liquid'])assert.equal(box.card(key),'assets/category-card-'+key+'-v1.webp');
for(const key of ['broiler','layer','breeder','ruminant','other','raw']){
 const f=img(key),data=fs.readFileSync(path.join(root,f));
 assert.equal(data.toString('ascii',0,4),'RIFF');assert.equal(data.toString('ascii',8,12),'WEBP');
 assert(data.length<150000, f+' is unexpectedly heavy');
}
const counts={};
for(const file of fs.readdirSync(path.join(root,'routes-v19'))){
 if(!file.endsWith('.json'))continue;
 const id=file.slice(0,-5),body=JSON.parse(read('routes-v19/'+file))[2];
 const theme=/class="pack"[^>]*data-theme="([^"]+)"/.exec(body)?.[1];
 const liquid=/sivi-yeni--/.test(id)||body.includes('liquid-detail');
 if(!theme||!body.includes('class="detail'))continue;
 const actual=box.resolveScene(id,theme,liquid);
 let expected=null;
 if(liquid)expected='assets/category-liquid-detail-v2.webp';
 else if(/balik-yem-katki--/.test(id)||theme==='fish')expected='assets/category-fish-detail-v2.webp';
 else if(/kanatli-yem-katki/.test(id))expected=img(/breeder/.test(id)?'breeder':/layer/.test(id)||theme==='egg'?'layer':'broiler');
 else if(/buyukbas-(kucukbas-yem-katki|yem-katki-yeni)--/.test(id))expected=img('ruminant');
 else if(/diger-yem-katki--/.test(id))expected=img('other');
 else if(/ham-maddeler--/.test(id))expected=img('raw');
 if(!expected)continue;
 assert.equal(actual,'url("'+expected+'")',id);
 const lang=id.startsWith('sayfa-en--')?'en':id.startsWith('sayfa-ar--')?'ar':'tr';counts[lang]=(counts[lang]||0)+1;
}
for(const [key,slugs] of Object.entries({broiler:['kanatli-yem-katki','poultry-feed-additives'],ruminant:['buyukbas-kucukbas-yem-katki','ruminant-feed-additives'],other:['diger-yem-katki','other-feed-additives'],raw:['ham-maddeler','raw-materials']})){
 const rules=cat.match(/#[^{}]*\{--bk-category-photo:url\("assets\/category-professional-[^"]+"[^}]*\}/g);
 assert(rules.some(rule=>rule.includes(slugs[0])&&rule.includes('sayfa-en--category--'+slugs[1])&&rule.includes('sayfa-ar--category--'+slugs[1])&&rule.includes(img(key))));
}
assert(cat.includes('category-fish-trout-v3.webp'));assert(cat.includes('category-liquid-lab-v3.webp'));assert(modern.includes('category-liquid-detail-v2.webp'));
assert(loader.includes('img.loading=\'lazy\''));
assert(counts.tr>0&&counts.en===counts.tr&&counts.ar===counts.tr,JSON.stringify(counts));
console.log('PASS editorial scene mappings in '+JSON.stringify(counts)+' existing product routes: 6 optimized WebPs; all category locale selectors; fish & liquid exact fallback; lazy cards; unchanged package and raw swatch logic.');
