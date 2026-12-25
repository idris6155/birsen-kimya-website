"""Localized legal direct pages, exact document source, consent and link integration."""
import importlib.util,json,re,subprocess
from pathlib import Path
from lxml import html
from urllib.parse import urlparse
from legal_locales import LANGS,SLUGS,ORIGIN,path,localize_links
ROOT=Path(__file__).resolve().parents[1]
BASE='a89a35d0946d095c083c472345ec45cfb0a45645'
spec=importlib.util.spec_from_file_location('generator',ROOT/'tools/build-legal-pages.py')
g=importlib.util.module_from_spec(spec);spec.loader.exec_module(g)
def old(path):
 return subprocess.check_output(['git','-C',str(ROOT),'show',BASE+':'+path]).decode()
assert (ROOT/'legal.js').read_text()==old('legal.js'),'The Turkish official source must remain byte-identical.'
docs=g.documents()
title='Birsen Kimya Sanayi Anonim Şirketi';upper='BİRSEN KİMYA SANAYİ ANONİM ŞİRKETİ'
assert all(title in body or upper in body for body in g.load().values())
before={}
for lang in LANGS:
 for slug in SLUGS:
  entry=docs[lang][slug];file=ROOT/path(lang,slug).strip('/')/'index.html';before[file]=file.read_bytes()
  s=file.read_text();doc=html.document_fromstring(s);heading=entry['title'];body=entry['body']
  assert doc.get('lang')==lang and doc.get('dir')==('rtl' if lang=='ar' else 'ltr')
  assert doc.xpath('//h1/text()')==[heading]
  assert doc.xpath('//meta[@name="robots"]/@content')==['noindex,follow']
  assert doc.xpath('//link[@rel="canonical"]/@href')==[ORIGIN+path(lang,slug)]
  assert '<article id="legal-document" aria-label="'+heading+'">'+body+'</article>' in s,(lang,slug)
  assert doc.xpath('//script/@src')==["/language-scroll.js?v=1"]
  assert len(doc.xpath('//script'))==1 and not (doc.xpath('//script/text()') or doc.xpath('//iframe|//form|//input|//meta[@http-equiv="refresh"]'))
  assert set(doc.xpath('//nav[@class="legal-languages"]/a/@href'))=={path(l,slug) for l in LANGS}
  assert doc.xpath('//nav[@class="legal-languages"]/a[@aria-current="page"]/@href')==[path(lang,slug)]
  assert bool(doc.xpath('//p[@class="legal-note"]'))==(lang!='tr')
  assert all(path(l,slug) not in (ROOT/'sitemap.xml').read_text() for l in LANGS if l!='tr')
  assert ORIGIN+path('tr',slug) not in (ROOT/'sitemap.xml').read_text()
  assert not re.search(r'<(?:script|iframe|form)\b',body,re.I)
  localized={'tr':title,'en':"Birsen Kimya Industrial Joint Stock Company",'ar':"شركة بيرسن كيميا الصناعية المساهمة"}[lang]
  assert localized in body or (lang=='tr' and upper in body),(lang,slug,"localized company identity absent")
  if lang!='tr':assert title not in body and upper not in body,(lang,slug,"Turkish company title remained")
  for element in html.fromstring(body).iter():
   assert element.tag in {'div','p','br','b','strong','h3','h4','ul','ol','li','span','a'}
   for attr,value in element.attrib.items():
    assert (attr=='dir' and value in {'ltr','rtl'}) or (attr=='type' and element.tag=='ol' and value=='a') or (attr=='href' and element.tag=='a' and value=='mailto:info@birsenkimya.com'),(lang,slug,attr)

  if lang=='en':assert re.search(r'[a-zA-Z]{5}',body)
  if lang=='ar':assert re.search(r'[\u0600-\u06ff]{4}',body)
  print('PASS',lang,slug,'exact localized modal body, title, self-canonical, language switch, noindex')
assert (ROOT/'sitemap.xml').read_text()==old('sitemap.xml')
assert (ROOT/'robots.txt').read_text()==old('robots.txt')
# All three original legal listing route payloads remain unchanged; their existing hrefs are localized at runtime.
for prefix,lang in (('','tr'),('en--','en'),('ar--','ar')):
 file='routes-v19/sayfa-'+prefix+'yasal-bilgiler.json';assert (ROOT/file).read_text()==old(file)
 body=json.loads((ROOT/file).read_text())[2];links=html.fromstring(localize_links(body,lang)).xpath('//div[@class="legal-grid"]//a/@href')
 assert set(links)=={ORIGIN+path(lang,s) for s in SLUGS}
# Every public entry preserves the exact authorized underlying route source and attributes,
# except legal href localization and the separately versioned UI asset references.
import xml.etree.ElementTree as ET
urls=[x.text for x in ET.parse(ROOT/'sitemap.xml').findall('.//{*}loc')]
assert len(urls)==90
for url in urls:
 p=urlparse(url).path.strip('/');f=p+'/index.html' if p else 'index.html'
 doc=html.document_fromstring((ROOT/f).read_text());lang=doc.get('lang')
 meta=json.loads(doc.xpath('//script[@id="bk-primary-meta"]/text()')[0]);rid=next(k for k,v in meta.items() if v["canonical"]==url);section=doc.xpath('//section[@id=$rid]',rid=rid)[0]
 # Only active seeded screen receives localized legal hrefs; hidden TR home remains TR.
 foot=section.xpath('.//footer//a[contains(@href,"/kvkk/") or contains(@href,"/cerez-politikasi/")]/@href')
 assert set(foot)=={ORIGIN+path(lang,s) for s in ('kvkk','cerez-politikasi')},(f,foot)
assert not subprocess.check_output(['git','-C',str(ROOT),'diff','--name-only',BASE,'--','published-content.json','script-06.js','liquid-catalogue.js'])
# Support guide introduces no legal, product, form, route, publishing or SEO data edits.
assert not subprocess.check_output(['git','-C',str(ROOT),'diff','--name-only',BASE,'--','routes-v19','seo','published-content.json','pages-data.js','script-06.js','liquid-catalogue.js'])
assert (ROOT/'legal-translations.json').read_text()==old('legal-translations.json')
for lang in LANGS:
 for slug in SLUGS:
  file=path(lang,slug).strip('/')+'/index.html'
  assert (ROOT/file).read_text()==old(file),file
for url in urls:
 p=urlparse(url).path.strip('/');f=p+'/index.html' if p else 'index.html'
 expected=old(f).replace('motion.js?v=37','motion.js?v=38').replace('route-loader.js?v=82','route-loader.js?v=83').replace('motion.css?v=17m','motion.css?v=17n').replace('motion.js?v=38','motion.js?v=39').replace('modern-header.css?v=17','modern-header.css?v=19').replace('route-loader.js?v=83','route-loader.js?v=84').replace('script-03.js?v=20261224perf3','script-03.js?v=20261224hero4').replace('motion.js?v=39','motion.js?v=40').replace('route-loader.js?v=84','route-loader.js?v=85').replace('motion.js?v=40','motion.js?v=41').replace('route-loader.js?v=85','route-loader.js?v=86').replace('motion.js?v=41','motion.js?v=42').replace('route-loader.js?v=86','route-loader.js?v=87').replace('motion.js?v=42','motion.js?v=43').replace('route-loader.js?v=87','route-loader.js?v=88').replace('motion.js?v=43','motion.js?v=44').replace('route-loader.js?v=88','route-loader.js?v=89')
 expected=expected.replace('motion.js?v=44','motion.js?v=48').replace('route-loader.js?v=89','route-loader.js?v=95').replace('(["sayfa-ar--balik-yem-katki--birmix-301"','(id==="sayfa-en--home"?"?v=20261225case1":["sayfa-ar--balik-yem-katki--birmix-301"')
 for ref,old,new in [('sayfa-hakkimizda','HAKKIMIZDA','Hakkımızda'),('sayfa-en--hakkimizda','ABOUT US','About us'),('sayfa-en--katalog','CATALOGUE','Catalogue')]:
  expected=expected.replace('class="corp-btn" href="#'+ref+'">'+old+'</a>','class="corp-btn" href="#'+ref+'">'+new+'</a>')
 assert (ROOT/f).read_text()==expected,f
assert (ROOT/'404.html').read_text()==old('404.html')
assert html.document_fromstring((ROOT/'404.html').read_text()).xpath('//meta[@name="robots"]/@content')==['noindex,follow']
print('PASS all 18 legal documents, TR official source and translated identities, 90 public shells cache-only vs prior live release.')
g.build()
assert all(p.read_bytes()==b for p,b in before.items()),'Legal direct page generation not deterministic'
print('PASS: 18 legal pages, 90 public page links, original Turkish unchanged, no sitemap additions and original form/route data preserved.')
