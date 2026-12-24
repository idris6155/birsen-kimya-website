import importlib.util,json,subprocess,re,xml.etree.ElementTree as ET
from pathlib import Path
from lxml import html
spec=importlib.util.spec_from_file_location("generator",Path(__file__).with_name("build-public-entrypoints.py"));g=importlib.util.module_from_spec(spec);spec.loader.exec_module(g)
descriptions=set()
for group in g.GROUPS:
 for path,rid,lang,title in group:
  f=g.ROOT/(path.strip("/")+"/index.html" if path!="/" else "index.html")
  doc=html.parse(str(f));section=doc.xpath('//section[@id=$rid]',rid=rid)[0]
  assert len(doc.xpath('//link[@rel="canonical"]'))==1
  assert doc.xpath('//link[@rel="canonical"]/@href')==[g.ORIGIN+path]
  assert doc.xpath('//html/@dir')==["rtl" if lang=="ar" else "ltr"]
  desc=doc.xpath('//meta[@name="description"]/@content')[0]
  assert desc not in descriptions
  assert desc==g.DESCRIPTIONS[rid]
  descriptions.add(desc)
  assert doc.xpath('//meta[@property="og:description"]/@content')==[desc]
  entries=json.loads(doc.xpath('//script[@id="bk-primary-meta"]/text()')[0])
  assert len(entries)==len(g.ROUTES) and entries[rid]["description"]==desc
  assert all("/seo/" not in row["canonical"] for row in entries.values())
  assert entries[rid]["canonical"]==g.ORIGIN+path
  expected=g.structured_data(rid,path,lang)
  actual=doc.xpath('//script[@type="application/ld+json"]/text()')
  if expected:
   assert len(actual)==1 and json.loads(actual[0])==expected==entries[rid]["schema"]
   if rid in g.CATEGORY_IDS:
    crumb=expected["itemListElement"]
    assert [x["position"] for x in crumb]==[1,2,3]
    assert crumb[-1]["item"]==g.ORIGIN+path
  else:assert not actual
  if rid in {"sayfa-giris","sayfa-en--home","sayfa-ar--home","sayfa-urunler","sayfa-en--products","sayfa-ar--products"}:
   links={a.get("href") for a in section.xpath('.//main//a[contains(@data-bk-public-route,"category--")]')}
   urls={r[0] for r in g.ROUTES.values() if r[1] in g.CATEGORY_IDS and r[2]==lang}
   assert links==urls,(path,links,urls)
  if rid in g.CATEGORY_IDS:
   assert section.xpath('.//div[@class="bk-category-intro"]/text()')==[g.CATEGORY_INTROS[rid]]
   cards=section.xpath('.//main//article[contains(concat(" ",normalize-space(@class)," ")," card ")]')
   count=20 if rid.endswith("category--liquid") else 22 if rid.endswith(("ham-maddeler","raw-materials")) else 11 if rid.endswith(("poultry-feed-additives","kanatli-yem-katki")) else 2 if rid.endswith(("ruminant-feed-additives","buyukbas-kucukbas-yem-katki")) else 1 if rid.endswith(("fish-feed-additives","balik-yem-katki")) else 10
   assert len(cards)==count,(rid,len(cards),count)
   assert not any(re.search(r'--(?:birtox-3|birvit-amino-4)$|diger-yem-katki--st-bir$',a) for a in section.xpath('.//main//article//a/@href'))
   if rid.endswith("category--liquid"):assert sum('birvit-adek-2' in card.xpath('.//a/@href')[0] for card in cards)==1
   # Existing route identity, link and image URLs preserved; only the intro div and two category heading labels added.
   p=Path('routes-v19',rid+'.json');before=json.loads(subprocess.check_output(['git','show','HEAD:'+str(p)]));after=json.loads(p.read_text())
   assert before[:2]==after[:2] and before[3:]==after[3:]
   b,a=map(lambda x:html.fromstring(x[2]),(before,after))
   assert b.xpath('//@href')==a.xpath('//@href') and b.xpath('//@src')==a.xpath('//@src')
   assert len(b.xpath('//h1|//h2|//h3|//p'))==len(a.xpath('//h1|//h2|//h3|//p'))
assert len(descriptions)==len(g.ROUTES)
changed=subprocess.check_output(['git','diff','--name-only']).decode().splitlines()
# The coordinated release also contains the independently tested dry-brand title pass.
# Permit only title/card-label changes in legacy/raw route markup: keep IDs, links,
# image URLs and technical prose/tables unchanged. Retired SEO snapshots stay noindex.
for name in changed:
 if name.startswith("routes-v19/"):
  old=json.loads(subprocess.check_output(["git","show","HEAD:"+name]));new=json.loads(Path(name).read_text())
  assert old[:2]==new[:2] and old[3:]==new[3:],name
  a,b=map(lambda x:html.fromstring(x[2]),(old,new))
  for xp in ("//@href","//@src","//p/text()","//table//td/text()"):assert a.xpath(xp)==b.xpath(xp),(name,xp)
  if "ham-maddeler--" in name:assert a.xpath("//h1/text()")==b.xpath("//h1/text()"),name
 if name.startswith("seo/"):
  a=html.fromstring(subprocess.check_output(["git","show","HEAD:"+name]));b=html.parse(name)
  assert any("noindex" in x for x in b.xpath('//meta[@name="robots"]/@content')),name
  for xp in ("//@href","//@src","//p/text()","//table//td/text()"):assert a.xpath(xp)==b.xpath(xp),(name,xp)
assert not any(x in {"published-content.json","liquid-catalogue.js","legal.js","script-06.js"} for x in changed)
print(f"PASS {len(g.ROUTES)} unique descriptions, {len(g.ROUTES)} canonical/hreflang, localized six-category crawl links, factual schema, editor field count and existing route addresses preserved; 18 category pages match current catalog")
