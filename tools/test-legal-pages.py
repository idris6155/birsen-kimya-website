"""Localized legal direct pages, exact document source, consent and link integration."""
import importlib.util,json,re,subprocess
from pathlib import Path
from lxml import html
from urllib.parse import urlparse
from legal_locales import LANGS,SLUGS,ORIGIN,path,localize_links
ROOT=Path(__file__).resolve().parents[1]
BASE='c23065e63734b35ce5ba0e0aba44875309c73971'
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
  assert not doc.xpath('//script|//iframe|//form|//input|//meta[@http-equiv="refresh"]')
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
EN="Birsen Kimya Industrial Joint Stock Company"
AR="شركة بيرسن كيميا الصناعية المساهمة"
mapping={
 'sayfa-en--home':('Birsen Kimya A.Ş. was founded',EN+' was founded'),
 'sayfa-en--hakkimizda':('Birsen Kimya A.Ş. was founded',EN+' was founded'),
 'sayfa-en--iletisim':('BİRSEN KİMYA SAN. A.Ş.',EN),
 'sayfa-ar--home':('تأسست شركة بيرسن كيميا لتوفير','تأسست '+AR+' لتوفير'),
 'sayfa-ar--hakkimizda':('تأسست شركة بيرسن كيميا لتوفير','تأسست '+AR+' لتوفير'),
 'sayfa-ar--iletisim':('بيرسن كيميا للصناعة',AR),
}
changed_routes=set(subprocess.check_output(['git','-C',str(ROOT),'diff','--name-only',BASE,'--','routes-v19']).decode().splitlines())
assert changed_routes=={'routes-v19/'+key+'.json' for key in mapping}
expected_legacy=set()
for key,(u,v) in mapping.items():
 file='routes-v19/'+key+'.json'
 assert (ROOT/file).read_text()==old(file).replace(u,v),file
 lang=key.split('--')[0].split('-')[-1];name=key.split('--')[1];file=f'seo/{lang}/{name}.html'
 expected_legacy.add(file)
 assert (ROOT/file).read_text()==old(file).replace(u,v),file
 assert 'noindex' in html.document_fromstring((ROOT/file).read_text()).xpath('//meta[@name="robots"]/@content')[0]
assert set(subprocess.check_output(['git','-C',str(ROOT),'diff','--name-only',BASE,'--','seo']).decode().splitlines())==expected_legacy
raw=old('pages-data.js');prefix,tail=raw.split('=',1);data,end=json.JSONDecoder().raw_decode(tail)
for key,(u,v) in mapping.items():data[1][key][2]=data[1][key][2].replace(u,v)
assert (ROOT/'pages-data.js').read_text()==prefix+'='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+tail[end:]
# Every public shell is byte-identical apart from the cache version/list and, for
# the six authorized EN/AR identity-bearing routes, that exact title phrase.
for url in urls:
 p=urlparse(url).path.strip('/');f=p+'/index.html' if p else 'index.html'
 previous=old(f);current=(ROOT/f).read_text()
 start=previous.index('20261224r7');a=previous.rfind('[',0,start);b=previous.rfind(']',0,start)+1
 ids=json.loads(previous[a:b]);assert len(ids)==208
 expected_shell=previous[:a]+json.dumps(sorted(set(ids)|set(mapping)),ensure_ascii=False,separators=(',',':'))+previous[b:]
 expected_shell=expected_shell.replace('20261224r7','20261224r8').replace('motion.js?v=35','motion.js?v=36').replace('route-loader.js?v=80','route-loader.js?v=81')
 original=html.document_fromstring(previous)
 meta=json.loads(original.xpath('//script[@id="bk-primary-meta"]/text()')[0])
 rid=next(k for k,v in meta.items() if v['canonical']==url)
 if rid in mapping:
  u,v=mapping[rid];assert expected_shell.count(u)==1,(rid,u,expected_shell.count(u));expected_shell=expected_shell.replace(u,v)
 assert expected_shell==current,f
assert (ROOT/'404.html').read_text()==old('404.html')
assert html.document_fromstring((ROOT/'404.html').read_text()).xpath('//meta[@name="robots"]/@content')==['noindex,follow']

# Compare exact translated source bodies before/after, no change to clause labels, numbers,
# communication data, rights, formatting, references, or generic brand occurrences.
expected=json.loads(old('legal-translations.json'))
for lang,entries in expected.items():
 t=EN if lang=='en' else AR
 for slug,item in entries.items():
  v=item['body'].replace(title,t).replace(upper,t)
  if lang=='ar' and slug=='kullanim-sartlari-2':v=v.replace('لشركة شركة بيرسن كيميا الصناعية المساهمة','لشركة بيرسن كيميا الصناعية المساهمة')
  item['body']=v
assert json.loads((ROOT/'legal-translations.json').read_text())==expected
assert (ROOT/'motion.js').read_text()==old('motion.js').replace('legal-translations.json?v=1','legal-translations.json?v=2')
for slug in SLUGS:
 file=slug+'/index.html'
 assert (ROOT/file).read_text()==old(file),file
 for lang in ('en','ar'):
  file=path(lang,slug).strip('/')+'/index.html'
  before_doc=html.document_fromstring(old(file))
  after_doc=html.document_fromstring((ROOT/file).read_text())
  assert before_doc.xpath('//p[@class="legal-note"]//a/@href')==after_doc.xpath('//p[@class="legal-note"]//a/@href')==['/'+slug+'/']
print('PASS exact six corporate identity positions and fallback/retired parity, exact localized legal title-only bodies, unchanged TR six pages and reference links.')
g.build()
assert all(p.read_bytes()==b for p,b in before.items()),'Legal direct page generation not deterministic'
print('PASS: 18 legal pages, 90 public page links, original Turkish unchanged, no sitemap additions and original form/route data preserved.')
