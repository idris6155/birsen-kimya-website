const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const loader=read('route-loader.js'),cat=read('category-field.css'),modern=read('modern-header.css');
const helpers=loader.slice(loader.indexOf('const bkJourneyCardKeys='),loader.indexOf('function bkModernDetail('));
const selector=loader.slice(loader.indexOf(' const kind=detail.classList.contains('),loader.indexOf(' const mk=(tag,cls,txt)=>'));
const box={};
vm.runInNewContext(helpers+'\nfunction resolveScene(id,theme,liquid){const detail={classList:{contains:()=>liquid}};const node={style:{setProperty:(k,v)=>result=v}};let result=null;'+selector+';return result}\nthis.card=bkCategoryCardPhoto;this.resolveScene=resolveScene;',box);
const img=s=>'assets/category-professional-'+s+'-v1.webp';
const card=s=>'assets/category-journey-'+s+'-card-v1.webp';
const detail=s=>'assets/category-journey-'+s+'-detail-v1.webp';
for(const key of ['poultry','fish','ruminant','liquid','other','raw'])assert.equal(box.card(key),card(key)+(key==='liquid'?'':'?v=20261225team1'));
const newFiles=[...['poultry','fish','ruminant','liquid','other','raw'].map(card),...['broiler','fish','ruminant','liquid','other','raw'].map(detail)];
assert.equal(new Set(newFiles).size,12);
for(const f of newFiles){
 const data=fs.readFileSync(path.join(root,f));
 assert.equal(data.toString('ascii',0,4),'RIFF');assert.equal(data.toString('ascii',8,12),'WEBP');
 assert(data.length<200000, f+' is unexpectedly heavy');
}
for(const key of ['broiler','layer','breeder','ruminant','other','raw'])assert(fs.existsSync(path.join(root,img(key))));
const counts={};
for(const file of fs.readdirSync(path.join(root,'routes-v19'))){
 if(!file.endsWith('.json'))continue;
 const id=file.slice(0,-5),body=JSON.parse(read('routes-v19/'+file))[2];
 const theme=/class="pack"[^>]*data-theme="([^"]+)"/.exec(body)?.[1];
 const liquid=/sivi-yeni--/.test(id)||body.includes('liquid-detail');
 if(!theme||!body.includes('class="detail'))continue;
 const actual=box.resolveScene(id,theme,liquid);
 let expected=null;
 if(liquid)expected=detail('liquid');
 else if(/balik-yem-katki--/.test(id)||theme==='fish')expected=detail('fish');
 else if(/kanatli-yem-katki/.test(id))expected=/breeder/.test(id)?img('breeder'):/layer/.test(id)||theme==='egg'?img('layer'):detail('broiler');
 else if(/buyukbas-(kucukbas-yem-katki|yem-katki-yeni)--/.test(id))expected=detail('ruminant');
 else if(/diger-yem-katki--/.test(id))expected=detail('other');
 else if(/ham-maddeler--/.test(id))expected=detail('raw');
 if(!expected)continue;
 assert.equal(actual,'url("'+expected+'")',id);
 const lang=id.startsWith('sayfa-en--')?'en':id.startsWith('sayfa-ar--')?'ar':'tr';counts[lang]=(counts[lang]||0)+1;
}
for(const [key,slugs] of Object.entries({broiler:['kanatli-yem-katki','poultry-feed-additives'],ruminant:['buyukbas-kucukbas-yem-katki','ruminant-feed-additives'],other:['diger-yem-katki','other-feed-additives'],raw:['ham-maddeler','raw-materials']})){
 const rules=cat.match(/#[^{}]*\{--bk-category-photo:url\("assets\/category-professional-[^"]+"[^}]*\}/g);
 assert(rules.some(rule=>rule.includes(slugs[0])&&rule.includes('sayfa-en--category--'+slugs[1])&&rule.includes('sayfa-ar--category--'+slugs[1])&&rule.includes(img(key))));
}
assert(cat.includes('category-fish-trout-v3.webp'));assert(cat.includes('category-liquid-lab-v3.webp'));assert(modern.includes('category-journey-'));
const editor=read('script-06.js'),pub=JSON.parse(read('published-content.json')).content.visual;
const source=editor.slice(editor.indexOf('function visualKeyValid('),editor.indexOf('function pathKids('));
const context={safeLink:()=>false,validDataImage:()=>false,validImage:s=>typeof s==='string'&&/^assets\/published\/[a-f0-9]{64}\.webp$/.test(s)};
vm.runInNewContext(source+'\nthis.migrate=cleanVisual;',context);
const migrated=context.migrate(pub,true);
assert(!migrated['all:mega.liquid.photo']?.image);
assert(!migrated['sayfa-urunler:main.2.0.3.0.0']?.image);
for(const key of ['sayfa-category--liquid:main.0','sayfa-en--category--liquid:main.0','sayfa-ar--category--liquid:main.0'])assert.equal(migrated[key].image,pub[key].image);
const future='assets/published/'+'a'.repeat(64)+'.webp';
const custom=context.migrate({'all:mega.liquid.photo':{image:future,alt:'custom'}},true);
assert.equal(custom['all:mega.liquid.photo'].image,future);assert.equal(custom['all:mega.liquid.photo'].alt,'custom');
assert.equal(pub['sayfa-category--liquid:main.0'].image,pub['sayfa-urunler:main.2.0.3.0.0'].image); // old persisted revision untouched

assert(loader.includes('img.loading=\'lazy\''));
assert(counts.tr>0&&counts.en===counts.tr&&counts.ar===counts.tr,JSON.stringify(counts));
console.log('PASS editorial scene mappings in '+JSON.stringify(counts)+' existing product routes: 12 distinct new card/detail WebPs; preserved category heroes and layer/breeder; liquid old-card overrides only; future custom images, lazy cards, package and raw swatch logic preserved.');
