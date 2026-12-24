import importlib.util,json,re,sys,subprocess
import xml.etree.ElementTree as ET
from pathlib import Path
from lxml import html
spec=importlib.util.spec_from_file_location("generator",Path(__file__).with_name("build-public-entrypoints.py"));g=importlib.util.module_from_spec(spec);spec.loader.exec_module(g)
from liquid_public_seo import key_from_id,EXCLUDED,LANGS
assert len(g.LIQUID_GROUPS)==18 and len(g.LIQUID_ROUTES)==54 and len(g.ROUTES)==90
assert all(r['key'] not in EXCLUDED for r in g.LIQUID_ROUTES.values())
def txt(el):return " ".join(el.text_content().split())
def normalized(s):return " ".join(s.split())
for rid,r in g.LIQUID_ROUTES.items():
    f=g.ROOT/r['path'].strip('/')/'index.html';doc=html.parse(str(f));section=doc.xpath('//section[@id=$rid]',rid=rid)[0]
    lang,key=r['lang'],r['key'];rec=g.LIQUID_DATA[key];label=g.LIQUID_LOCALE[lang]
    assert doc.xpath('//title/text()')==[r['title']]
    assert doc.xpath('//meta[@name="description"]/@content')==[r['description']]
    assert doc.xpath('//meta[@property="og:image"]/@content')==[r['image']]
    assert doc.xpath('//link[@rel="canonical"]/@href')==[g.ORIGIN+r['path']]
    assert doc.xpath('//html/@lang')==[lang] and doc.xpath('//html/@dir')==['rtl' if lang=='ar' else 'ltr']
    assert section.xpath('.//main//h1/text()')==[r['name']],rid
    assert section.xpath('.//section[contains(concat(" ",normalize-space(@class)," ")," pack ")]/h2/text()')==[r['name']]
    img=section.xpath('.//*[contains(concat(" ",normalize-space(@class)," ")," pack ")]//*[contains(concat(" ",normalize-space(@class)," ")," frame ")]/img')[0]
    assert img.get('src')=='assets/liquid-'+key+'.webp' and img.get('loading')=='eager' and img.get('alt')==r['name'] and img.get('data-img') is None
    assert (g.ROOT/img.get('src')).is_file()
    copy=section.xpath('.//*[contains(concat(" ",normalize-space(@class)," ")," copy ")]')[0]
    assert txt(copy.xpath('./h2')[0])==r['name']
    assert txt(copy.xpath('./div[@class="word-description"]/p')[0])==normalized(rec['benefits'][lang]),rid
    rows=copy.xpath('./table/tbody/tr')
    assert [[txt(x) for x in row.xpath('./td')] for row in rows]==[[normalized(row[{'tr':1,'en':0,'ar':2}[lang]]),normalized(row[3])] for row in rec['composition']],rid
    assert all(x.get('dir')=='ltr' for x in copy.xpath('./table/tbody/tr/td[2]'))
    for h,v in [(label['dosage'],rec['dosage'][lang]),(label['warning'],label['warn']),(label['storage'],label['store'])]:
        p=copy.xpath('./h3[text()=$h]/following-sibling::*[1]',h=h)
        assert len(p)==1 and txt(p[0])==normalized(v),(rid,h)
    assert txt(copy.xpath('./p[@class="bk-catalog-source"]')[0])==label['source']+' · '+str(rec['page'])
    original=html.fromstring(json.loads((g.ROOT/f'routes-v19/{rid}.json').read_text())[2]);offer=original.xpath('//a[contains(concat(" ",normalize-space(@class)," ")," offer ")]/@href')
    assert section.xpath('.//a[contains(concat(" ",normalize-space(@class)," ")," offer ")]/@href')==offer,rid
    crumb=section.xpath('.//nav[contains(concat(" ",normalize-space(@class)," ")," crumb ")]')[0]
    assert crumb.xpath('./a/@href')==[r['products'],r['parent']]
    assert crumb.xpath('./a/@data-bk-public-route')==[r['products_id'],r['category_id']]
    schema=json.loads(doc.xpath('//script[@type="application/ld+json"]/text()')[0]);assert schema['@type']=='BreadcrumbList' and [x['position'] for x in schema['itemListElement']]==[1,2,3]
    assert [x['item'] for x in schema['itemListElement']]==[g.ORIGIN+r['products'],g.ORIGIN+r['parent'],g.ORIGIN+r['path']]
    assert schema['itemListElement'][-1]['name']==r['name']
    assert not section.xpath('.//main//a[contains(@href,"/seo/")]')
    assert 'seo-copy' not in [x.get('class') for x in copy.xpath('./div')]
for lang,(prefix,parent,_,_,_,_) in LANGS.items():
    rid="sayfa-"+prefix+"category--liquid";doc=html.parse(str(g.ROOT/parent.strip('/')/'index.html'));section=doc.xpath('//section[@id=$rid]',rid=rid)[0]
    cards=section.xpath('.//main//article[contains(concat(" ",normalize-space(@class)," ")," card ")]')
    assert len(cards)==20
    seen=set()
    for c in cards:
        a=c.xpath('.//*[contains(concat(" ",normalize-space(@class)," ")," pic ")]/a')[0];assert a.get('href').startswith('#sayfa-')
        pid=a.get('href')[1:];key=key_from_id(pid,g.LIQUID_DATA);assert key and key not in seen;seen.add(key)
        img=a.xpath('./img')[0];assert img.get('src')=='assets/liquid-'+key+'.webp' and img.get('loading')=='lazy'
        assert txt(c.xpath('.//h3')[0])==g.LIQUID_DATA[key]['displayName'][lang]
        link=c.xpath('.//a[contains(concat(" ",normalize-space(@class)," ")," btn ")]')[0]
        if key in EXCLUDED:assert link.get('href')=='#'+pid and not link.get('data-bk-public-route')
        else:assert link.get('href')==g.LIQUID_ROUTES[pid]['path'] and link.get('data-bk-public-route')==pid
    assert seen==set(g.LIQUID_DATA)
# Legacy, excluded and technical alias routes remain unlisted; raw pages untouched.
loc=[x.text for x in ET.parse(g.ROOT/'sitemap.xml').findall('.//{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
assert len(loc)==90 and not any(re.search(r'/probir-2/|/birvit-amino(?:-5)?/|/seo/|/ham-maddeler--',p) for p in loc)
assert all(g.ORIGIN+r['path'] in loc for r in g.LIQUID_ROUTES.values())
print("PASS 54 localized safe liquid entrypoints: live catalogue copy, exact ingredient/dosage/warning/source, package/quote, canonical/OG/breadcrumb; 20 cards/locale with 18 real CTAs and 2 technical flags hash-only.")
