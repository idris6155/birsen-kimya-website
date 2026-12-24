"""Legal title-only fidelity, direct pages and existing menu/consent integration checks."""
import importlib.util,json,re,subprocess
from pathlib import Path
from lxml import html
BASE='b1e74919c214fd4a61f8e313bbe8880c694e1a87'
ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('generator',ROOT/'tools/build-legal-pages.py')
g=importlib.util.module_from_spec(spec);spec.loader.exec_module(g)
def old(path):
 return subprocess.check_output(['git','-C',str(ROOT),'show',BASE+':'+path]).decode()
old_data=json.loads(old('legal.js').split('=',1)[1].rstrip(';\n'))
new_data=g.load()
title='Birsen Kimya Sanayi Anonim Şirketi';upper='BİRSEN KİMYA SANAYİ ANONİM ŞİRKETİ'
expected=dict(old_data)
expected['kvkk']=expected['kvkk'].replace('Birsen Kimya Sanayi Limited Şirketi',title).replace('Birsen Kimya Sanayi Ltd. Şti.',title)
expected['calisan-adayi-acik-riza-metni']=expected['calisan-adayi-acik-riza-metni'].replace('BİRSEN KİMYA San. Ve Tic. A.Ş.',upper)
expected['calisan-adayi-aydinlatma-metni']=expected['calisan-adayi-aydinlatma-metni'].replace('BİRSEN KİMYA ve San. Ve Tic. A.Ş.',upper).replace('BİRSEN KİMYA ve San. Ve Tic. A.Ş',upper)
expected['kullanim-sartlari-2']=expected['kullanim-sartlari-2'].replace('Birsen Kimya San. Ve Tic. A.Ş.’ye',title+'’ne')
expected['gizlilik-ve-guvenlik']=expected['gizlilik-ve-guvenlik'].replace('<p>BİRSEN KİMYA,','<p>'+upper+',',1)
expected['cerez-politikasi']=expected['cerez-politikasi'].replace('<div>','<div><p><strong>'+title+'</strong></p>',1)
assert new_data==expected, 'Notice text changed outside exact approved identity edits'
assert len(new_data)==6
for slug,v in new_data.items():
 assert title in v or upper in v
 assert not re.search(r'(?i)Birsen\s+Kimya[^<\n]{0,40}(?:Limited\s+Şirketi|Ltd\.\s+Şti\.|San\.\s+Ve\s+Tic\.\s+A\.Ş)',v)
 s=(ROOT/slug/'index.html').read_text();doc=html.document_fromstring(s)
 assert doc.get('lang')=='tr'
 assert doc.xpath('//h1/text()')==[g.TITLES[slug]]
 assert doc.xpath('//title/text()')==[g.TITLES[slug]+' | Birsen Kimya']
 assert doc.xpath('//meta[@name="robots"]/@content')==['noindex,follow']
 assert doc.xpath('//link[@rel="canonical"]/@href')==[g.ORIGIN+'/'+slug+'/']
 assert '<article id="legal-document" aria-label="'+g.TITLES[slug]+'">'+v+'</article>' in s
 assert not doc.xpath('//script|//iframe|//form|//input|//meta[@http-equiv="refresh"]')
 assert doc.xpath('//a[@href="/#sayfa-yasal-bilgiler"]')
 assert not (g.ORIGIN+'/'+slug+'/') in (ROOT/'sitemap.xml').read_text()
 assert 'Data' not in doc.xpath('//h1/text()')[0]
 print('PASS',slug,'exact modal body, static GET-ready HTML, identity, noindex')
assert (ROOT/'sitemap.xml').read_text()==old('sitemap.xml')
assert (ROOT/'robots.txt').read_text()==old('robots.txt')
assert (ROOT/'motion.js').read_text()==old('motion.js').replace("s.src='legal.js'","s.src='legal.js?v=20261224-entity'")
assert (ROOT/'route-loader.js').read_text()==old('route-loader.js').replace('motion.js?v=33','motion.js?v=34').replace('20261224r6','20261224r7').replace('pages-data.js?v=33','pages-data.js?v=34').replace('public-enhance.js?v=39','public-enhance.js?v=40')
for prefix in ('','en--','ar--'):
 path='routes-v19/sayfa-'+prefix+'yasal-bilgiler.json'
 assert (ROOT/path).read_text()==old(path)
 body=json.loads((ROOT/path).read_text())[2];doc=html.fromstring(body)
 links=doc.xpath('//div[@class="legal-grid"]//a/@href')
 assert set(links)=={g.ORIGIN+'/'+s+'/' for s in new_data}
# The coordinated Arabic title-only de-duplication is the only other content edit.
import xml.etree.ElementTree as ET
from urllib.parse import urlparse
urls=[x.text for x in ET.parse(ROOT/'sitemap.xml').findall('.//{*}loc')]
assert len(urls)==90
for url in urls:
 q=urlparse(url).path.strip('/')
 path=q+'/index.html' if q else 'index.html'
 assert (ROOT/path).read_text()==old(path).replace('motion.js?v=33','motion.js?v=34').replace('route-loader.js?v=77','route-loader.js?v=79').replace('20261224r6','20261224r7').replace('بيرميكس بريميكس','بيرميكس'),path
changed=subprocess.check_output(['git','-C',str(ROOT),'diff','--name-only',BASE]).decode().splitlines()
route_changes=[p for p in changed if p.startswith('routes-v19/')]
assert len(route_changes)==17 and all(p.startswith('routes-v19/sayfa-ar--') for p in route_changes)
legacy_changes=[p for p in changed if p.startswith('seo/')]
assert len(legacy_changes)==18 and all(p.startswith('seo/ar/') for p in legacy_changes)
for path in route_changes+legacy_changes+['pages-data.js','search-ar.js']:
 assert (ROOT/path).read_text()==old(path).replace('بيرميكس بريميكس','بيرميكس'),path
for path in route_changes:
 a,b=map(lambda z:html.fromstring(json.loads(z)[2]),(old(path),(ROOT/path).read_text()))
 for xp in ('//@href','//@src','//p/text()','//table//td/text()'):
  assert a.xpath(xp)==b.xpath(xp),(path,xp)
assert not any(x in changed for x in ['published-content.json','script-03.js','script-06.js','liquid-catalogue.js','search-en.js','search-tr.js'])
assert (ROOT/'public-enhance.js').read_text()==old('public-enhance.js').replace('js?v=31','js?v=32')
before={k:(ROOT/k/'index.html').read_bytes() for k in new_data}
g.build()
assert before=={k:(ROOT/k/'index.html').read_bytes() for k in new_data},'legal page generator not deterministic'
print('PASS: six exact identity-only transformations, modal/consent preserved, 90 shells version + exact Arabic token only, sitemap unchanged and legal generator deterministic.')
