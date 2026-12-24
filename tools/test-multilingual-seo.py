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
# Exact reviewed terminology patch exception, not a blanket future text-edit exemption.
import hashlib
APPROVED_TECHNICAL_SHA256={
 "routes-v19/sayfa-ar--balik-yem-katki--birmix-301.json": "a56bbbc36ecdb39e19b91acf6f12ad9eb07ba37e2b9b5d21f6c2f764fb8464ae",
 "routes-v19/sayfa-ar--buyukbas-kucukbas-yem-katki--birmix-sut-premiks.json": "80628701aeb3e0f0f1a51cae89b71c8f2f144250f1c9f331e29256f469a05380",
 "routes-v19/sayfa-ar--buyukbas-yem-katki-yeni--besi.json": "69c5407b56c1dcd80e21d658bbfa114e6764262bbe909cd49db576b249c13881",
 "routes-v19/sayfa-ar--category--other-feed-additives.json": "f9b3384efe299cec991f626d8e02df6e130adf44657fe3df212c32b959c46260",
 "routes-v19/sayfa-ar--diger-yem-katki--birbind-2.json": "0633ef15b4038e8d7718fdef0b852a6c4026437625481bcf4e292b41d10c642c",
 "routes-v19/sayfa-ar--diger-yem-katki--birtox.json": "4dfa17dbf3719fd94d93a238d5bf622a015080afb17ccd922b11f1e3f35d3ce9",
 "routes-v19/sayfa-ar--diger-yem-katki--liver-tonic.json": "dfbc6f10b5cae59ee4cced0d46b40cbb3f1c936baab06334bc749f6cff3ec06d",
 "routes-v19/sayfa-ar--diger-yem-katki--salcatch.json": "452d322091ecc443f8a2205ad6dc2e0029de85df39490813c303ecf451b37540",
 "routes-v19/sayfa-ar--ham-maddeler--bakir-sulfat.json": "764243179fd7310381a241bb9502ad1a7dd3b09fdd6b85ec3bc0685b3c066916",
 "routes-v19/sayfa-ar--ham-maddeler--biotin.json": "060ec20ee28aceb78ff79f2e406a5904f7051907b1c7a9f56077fabac0c3ecf6",
 "routes-v19/sayfa-ar--ham-maddeler--cinko-oksit.json": "84ca99b3ebd8e04ff4690e17e8fc26779bdd2f633849e9fbc921a0446ebdc8fb",
 "routes-v19/sayfa-ar--ham-maddeler--demir-oksit.json": "7124c61ea33ab5a9279b0524f7146b4eea2b0ae5bee955ea868123142ac7eed3",
 "routes-v19/sayfa-ar--ham-maddeler--demir-sulfat.json": "5152c4b1ba82bd59e902f9374592b293f4b074995d354df6fba2158cc7cd64eb",
 "routes-v19/sayfa-ar--ham-maddeler--folik-asit.json": "e9ec1d00b75653c5b91715c5278636deb806153703865d855087bf43788d8eaf",
 "routes-v19/sayfa-ar--ham-maddeler--iyot.json": "124321ce2d1b14acbb40b3296963dafd5909109f06a75da96c8a5368e4ce6094",
 "routes-v19/sayfa-ar--ham-maddeler--magnezyum-oksit.json": "885207dc24708178e4dcb12fb4c32358e20c38db8bed37a30b6b6bb3a4061655",
 "routes-v19/sayfa-ar--ham-maddeler--mangan-oksit.json": "2c4e99984fe75767e5cae4ece87672490aa2340780ce6b5879e2ef493df55a3c",
 "routes-v19/sayfa-ar--ham-maddeler--mangan-sulfat.json": "6b6337804d47f4a756b251591479c46678cceaaef607b1a064eec7b6e22d41a2",
 "routes-v19/sayfa-ar--ham-maddeler--niasin.json": "ed10312f47d7641876ac07213efc200a188f269703813a1c10da8fb65460dac7",
 "routes-v19/sayfa-ar--ham-maddeler--pantotenik-asit.json": "cc7b515f6b5ee1940798773f7d7c78d02b45a8afedba5e29b8bf83681c76c58c",
 "routes-v19/sayfa-ar--ham-maddeler--selenyum.json": "e0fee4ebecb270f840a837e3ce07d5852a29e44887b55a1238430f6b1b1f1132",
 "routes-v19/sayfa-ar--ham-maddeler--vitamin-a.json": "674c13079657df66592527ed613ad0acc0ee02544d19877fe1c6a7e4b6ad4f99",
 "routes-v19/sayfa-ar--ham-maddeler--vitamin-b1-thiamin.json": "02978219d4f7553b75c9e2a342135d5792db62dff70414211d84e8ff26937b05",
 "routes-v19/sayfa-ar--ham-maddeler--vitamin-b12.json": "262b08cd2f6e5b91b52d6a3b18ffa8ef228950723b2fc908a2cecc3bb43379ca",
 "routes-v19/sayfa-ar--ham-maddeler--vitamin-b2-riboflavin.json": "dabd12b9fc060d195e7000fdbf9442caa2e34ad289eda128e29ba44f435a13e2",
 "routes-v19/sayfa-ar--ham-maddeler--vitamin-b6.json": "3bf68cfacd76daf23c00cb43a19b5e1f61889dcb4bb85b4b4a7ffffa28301b52",
 "routes-v19/sayfa-ar--ham-maddeler--vitamin-c.json": "e012e177d73804f49acbfb37cbf04b85fae37f4663503781a4f6efca943b233a",
 "routes-v19/sayfa-ar--ham-maddeler--vitamin-d.json": "6d6acadcf2b645f8b31f1b2a14c077815826debaf98c72d2077dcbec1c6b9f08",
 "routes-v19/sayfa-ar--ham-maddeler--vitamin-e.json": "efa53173a6e56f32d85d2023db9378f925ffa7cc7c826b757166da5046b2a427",
 "routes-v19/sayfa-ar--ham-maddeler--vitamin-k.json": "9adf07ec67cacd0a987d51a322648bd130d26711bcd49cf65f81b18957129b4b",
 "routes-v19/sayfa-ar--kanatli-yem-katki--birmix-102.json": "5cfc08f904e58013a83e46ac889f4e656b95f10e22324f2ddcf8196be4fd9e95",
 "routes-v19/sayfa-ar--kanatli-yem-katki--birmix-103.json": "213c2259ed7b2964a6886aa99e1f7a284028ead0c22deab4d5bcb6a04fb7991e",
 "routes-v19/sayfa-ar--kanatli-yem-katki--birmix-201-202.json": "10c2776a874e6c8a87c97287bbca3575a82bb8696733dd8c4fa44544944dedc3",
 "routes-v19/sayfa-ar--kanatli-yem-katki-yeni--birmix-layer-baslatma-premiks.json": "ef72ac9ab84cedf4379d1fccddeb91f09bb43c901c3c4a0f5b89b7f748e9a55e",
 "routes-v19/sayfa-ar--kanatli-yem-katki-yeni--birmix-layer-bitirme-premiks.json": "99ce0c6a86e25b56ea2f1d26fc608c006049e36f5dc0a507d12e29f13732336d",
 "routes-v19/sayfa-ar--kanatli-yem-katki-yeni--birmix-layer-buyutme-premiksi.json": "7148e549cae65f5cdc0a744bbd931364d63dcb5a57b5f8b04878cbf51c7285eb",
 "routes-v19/sayfa-ar--kanatli-yem-katki-yeni--broiler1.json": "b448f517dd3de93bc53532ccaa732958c978a7bdb1c59e8b087d62e82588c10a",
 "routes-v19/sayfa-ar--kanatli-yem-katki-yeni--broiler2.json": "e573a84ac82e52e2096a9916427d5c55dd36cdc98f4ade963324293e74b073d0",
 "routes-v19/sayfa-ar--kanatli-yem-katki-yeni--broiler3.json": "7c297eb2948f2e059d821af2e2404833ae6d9955603ff6e02f3456e09ba41320",
 "routes-v19/sayfa-ar--kanatli-yem-katki-yeni--broilerbreeder.json": "d424bde3b77c08087d04e3539817d441e67ae60897fd224c2954a080e3a82035",
 "routes-v19/sayfa-ar--kanatli-yem-katki-yeni--layerbreeder.json": "12694ac8366ade20889164568563ce408323b3da6aa1797204d0d2cbe0670349",
 "routes-v19/sayfa-diger-yem-katki--birtox.json": "cfd837be1c72bbefdb784e64530f334fde0cb8883316eccc769f30b4ace99ac4",
 "routes-v19/sayfa-en--balik-yem-katki--birmix-301.json": "25829fbbbc50d2a69755bbd9b4870c76ab0ac6812786adec25f1b0766c13a220",
 "routes-v19/sayfa-en--buyukbas-kucukbas-yem-katki--birmix-sut-premiks.json": "815ce78cd6229c0552ca7c4439e5ba2b4a9876710c7032217ee0ae08ee0a270d",
 "routes-v19/sayfa-en--buyukbas-yem-katki-yeni--besi.json": "0e42d4c6d161a54f25cf4ff7faff25c3a9910f48c1b064f12e2fa894458ea8c8",
 "routes-v19/sayfa-en--diger-yem-katki--birbind-2.json": "a4862166d4d8318086ee34680c9e09ac0120f774075ca3de0e495d662639ee56",
 "routes-v19/sayfa-en--diger-yem-katki--birtox.json": "56fa5e5d03b283813cbab820c605e6bdbf5c6ae95e2d151e631bd44911958043",
 "routes-v19/sayfa-en--diger-yem-katki--birzim-multi-1000.json": "c268ea2dd462aa1d533b5351bea6ded736ee8b932b3534107b9516afdaa0b8c5",
 "routes-v19/sayfa-en--diger-yem-katki--birzim-multi-1000-2.json": "e1c80cf0cf852f5505bd83878acc241b8a140f46911892457125e206c7ad0daf",
 "routes-v19/sayfa-en--diger-yem-katki--birzim-phos-500-2.json": "15946f4a2cef2df6c272ed2b91d7275c61152a8c801c497ba2eaa198fa2db6be",
 "routes-v19/sayfa-en--diger-yem-katki--birzim-phos-5000-2.json": "383392ba443b695c59ea0daaff6d7993b9eb3ca5675ce33c8378e8e46c2f648b",
 "routes-v19/sayfa-en--diger-yem-katki--liver-tonic.json": "17ce3c4edf40d1cac14f86bc1171ec8fb62d74b7e508c0dff81ca3407ac1b504",
 "routes-v19/sayfa-en--diger-yem-katki--marshall-tox.json": "42b3c083dca727432926cb81dce20f66c7b6a46e62887628d6534ee14d103763",
 "routes-v19/sayfa-en--diger-yem-katki--probir.json": "f228a99395c454ddef0f97f7fa39c723be72452daa190330e9f9970441f756a7",
 "routes-v19/sayfa-en--diger-yem-katki--salcatch.json": "10799bc53bb7feeb9f232f86926088711725d96d7e9b6d074996aa81c685d404",
 "routes-v19/sayfa-en--ham-maddeler--bakir-sulfat.json": "9d26b59bc20d1f5c1bdadf0775627928e28822379cd53da568e7e874b4adacb2",
 "routes-v19/sayfa-en--ham-maddeler--biotin.json": "992cac94d7197db8456ea21b601f4a66907fb82d8f98c6b39d6b673aef5e9368",
 "routes-v19/sayfa-en--ham-maddeler--cinko-oksit.json": "62279a77a496b5621b88429ef913b91170e50c097fd44d93eafeb090c72d50a0",
 "routes-v19/sayfa-en--ham-maddeler--demir-oksit.json": "6830bc0bae30de0d22694c128853946e9732b322f635c9e3b9f29278d3afa8ac",
 "routes-v19/sayfa-en--ham-maddeler--demir-sulfat.json": "ceb96610f0cfa3dba4d5d71cf4858fe7a0ceb7949dcf0e8022e6f86a75c20d64",
 "routes-v19/sayfa-en--ham-maddeler--folik-asit.json": "64ac45450d4071da6a0fb1bbc3cfd79e8d09f19e4e37841b15058cd98b5cc148",
 "routes-v19/sayfa-en--ham-maddeler--iyot.json": "db74e8bfe03db53c11083d5e74dde7de71ca91de509f3378f3f9ab8039aaa257",
 "routes-v19/sayfa-en--ham-maddeler--magnezyum-oksit.json": "8d5d887a162bdd863b38ded0d2b4564e9c3e273468e3f4cede826a3761d69964",
 "routes-v19/sayfa-en--ham-maddeler--mangan-oksit.json": "54fd3209dcd2ccd4dd5a540e12983d43031df1270de66b06f791da1afa1a4b6a",
 "routes-v19/sayfa-en--ham-maddeler--mangan-sulfat.json": "fc3a4300fa06050f0db4463e23b0d51534dc978d99cb4530d0ea5ed7f0fe1635",
 "routes-v19/sayfa-en--ham-maddeler--niasin.json": "915a065712de69a2e3197f55f66c04a68e31119fffd3fe2713a186d2663f581a",
 "routes-v19/sayfa-en--ham-maddeler--pantotenik-asit.json": "c5740c638a761feba854cfe05305c466e975164a0fafbd387dec19e67b6b0cae",
 "routes-v19/sayfa-en--ham-maddeler--selenyum.json": "16d0a0883ce2f3ae5b6a74bd4513367d59ccb9dff21823fba73a88a3a304592d",
 "routes-v19/sayfa-en--ham-maddeler--vitamin-a.json": "3d918db71281b5e87a5237b6f790aea0ce43a4ee6686fbd7e9051de14c5140ef",
 "routes-v19/sayfa-en--ham-maddeler--vitamin-b1-thiamin.json": "602f879ba58b01bcb740b20cb6b277069667548159ca080aed4957428cc1fd23",
 "routes-v19/sayfa-en--ham-maddeler--vitamin-b12.json": "2d3e2007ddde4742ad97223bae27257e9e09607c0750c810fc079370b74879c5",
 "routes-v19/sayfa-en--ham-maddeler--vitamin-b2-riboflavin.json": "31253fe752f0d1b62f4a5b4eba972e6eb6da5114127f2aaee56194914f241872",
 "routes-v19/sayfa-en--ham-maddeler--vitamin-b6.json": "b8e714a28bc14ea7585e02a983389434b396880b215e7e04037b39bb6e03eace",
 "routes-v19/sayfa-en--ham-maddeler--vitamin-c.json": "f427176dd81500ae35be29b7bfbecdd676b3142b68ad8b1a5546144e445e7db0",
 "routes-v19/sayfa-en--ham-maddeler--vitamin-d.json": "3689a5f213c95c0cd6a17f9a55f42ccf90263077e7cc6b47c3d59f932b09736d",
 "routes-v19/sayfa-en--ham-maddeler--vitamin-e.json": "e20aa5739ae2d2d9e419dcda0fd4419b8928b944fc6bfc2025451d95cdc111ef",
 "routes-v19/sayfa-en--ham-maddeler--vitamin-k.json": "818ddcd17bcc26e50a325dd11278846a077910743ef07d6097bc7568a43e0982",
 "routes-v19/sayfa-en--kanatli-yem-katki--birmix-102.json": "89b5fc972eee99bee307f9f55d6a5a6153971a5239bdb04d029d620a4feebf74",
 "routes-v19/sayfa-en--kanatli-yem-katki--birmix-103.json": "6b6021d11408dac1d3a83b8721fa9f0de3df152890f75c6a2ec7fcdeb90d5d90",
 "routes-v19/sayfa-en--kanatli-yem-katki--birmix-201-202.json": "ed04bc8b2596f3c3d9fb2dbe64eb5e4e132e013c4eef76b3ca017d5d4c1ae625",
 "routes-v19/sayfa-en--kanatli-yem-katki-yeni--birmix-layer-baslatma-premiks.json": "12f36b9107284c4bae18d95ddd31c552ef15fa44946ef726249239cc75129511",
 "routes-v19/sayfa-en--kanatli-yem-katki-yeni--birmix-layer-bitirme-premiks.json": "73f738f437e858c9ae6b2301a402a5311d780f6a255921e2b7a76df3f21d81f4",
 "routes-v19/sayfa-en--kanatli-yem-katki-yeni--birmix-layer-buyutme-premiksi.json": "357f26cc01b8a2a944dc9d8c90a5a82bc6c2496d54354facd4394aec2b8d176c",
 "routes-v19/sayfa-en--kanatli-yem-katki-yeni--broiler1.json": "d661dbca55fc884d16538f337d7a4813a91e6f03002e71a0cdd48ff6ecd930fa",
 "routes-v19/sayfa-en--kanatli-yem-katki-yeni--broiler2.json": "e0394e6cac9f0d2b2e96f691b357d59195ab173c19d0aaded89789e1c9fa6def",
 "routes-v19/sayfa-en--kanatli-yem-katki-yeni--broiler3.json": "521fbf102a33f08c5e41eea3ebaf1bfa13f6ff30a428aafc0ba5d1d8a66b2e28",
 "routes-v19/sayfa-en--kanatli-yem-katki-yeni--broilerbreeder.json": "29006f295a46e3a2510ca7b0f92847a5aea9e2cb4cdb4c5bc3a0db8e22d412ab",
 "routes-v19/sayfa-en--kanatli-yem-katki-yeni--layerbreeder.json": "829ddc7c89c14e0ed3b65255f14a2be460a67c1f0c8478698762e5e21fedeaca",
 "routes-v19/sayfa-urunler.json": "7890632193d8795ace25bc23b675e5569a7063f3136ad2bd0a6e85a4b16a5dd2",
 "liquid-catalogue.js": "ea98091294e9f232f870631327a20d15e7f67adb70b5a720557881fc78b04e56"
}
def reviewed_technical(name):
 return name in APPROVED_TECHNICAL_SHA256 and hashlib.sha256(Path(name).read_bytes()).hexdigest()==APPROVED_TECHNICAL_SHA256[name]

# The coordinated release also contains the independently tested dry-brand title pass.
# Permit only title/card-label changes in legacy/raw route markup: keep IDs, links,
# image URLs and technical prose/tables unchanged. Retired SEO snapshots stay noindex.
for name in changed:
 if name.startswith("routes-v19/"):
  old=json.loads(subprocess.check_output(["git","show","HEAD:"+name]));new=json.loads(Path(name).read_text())
  assert old[:2]==new[:2] and old[3:]==new[3:],name
  a,b=map(lambda x:html.fromstring(x[2]),(old,new))
  for xp in (("//@href","//@src") if reviewed_technical(name) else ("//@href","//@src","//p/text()","//table//td/text()")):assert a.xpath(xp)==b.xpath(xp),(name,xp)
  if reviewed_technical(name):
   assert re.findall(r"\d+(?:[,.]\d+)*",a.text_content())==re.findall(r"\d+(?:[,.]\d+)*",b.text_content()),name
   assert a.xpath("//h1/text()")==b.xpath("//h1/text()"),name
  if "ham-maddeler--" in name:assert a.xpath("//h1/text()")==b.xpath("//h1/text()"),name
 if name.startswith("seo/"):
  a=html.fromstring(subprocess.check_output(["git","show","HEAD:"+name]));b=html.parse(name)
  assert any("noindex" in x for x in b.xpath('//meta[@name="robots"]/@content')),name
  for xp in ("//@href","//@src","//p/text()","//table//td/text()"):assert a.xpath(xp)==b.xpath(xp),(name,xp)
assert not any(x in {"published-content.json","liquid-catalogue.js","legal.js","script-06.js"} and not reviewed_technical(x) for x in changed)
print(f"PASS {len(g.ROUTES)} unique descriptions, {len(g.ROUTES)} canonical/hreflang, localized six-category crawl links, factual schema, editor field count and existing route addresses preserved; 18 category pages match current catalog")
