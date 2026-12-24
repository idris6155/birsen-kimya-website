import importlib.util, json, re, subprocess, tempfile
import xml.etree.ElementTree as ET
from legal_locales import localize_links as localize_legal_links, path as legal_path
from pathlib import Path
from lxml import html
spec=importlib.util.spec_from_file_location("generator",Path(__file__).with_name("build-public-entrypoints.py"))
g=importlib.util.module_from_spec(spec);spec.loader.exec_module(g)
files=[g.ROOT/(p.strip("/")+"/index.html" if p!="/" else "index.html") for group in g.GROUPS for p,_,_,_ in group]
files += [g.ROOT/"sitemap.xml",g.ROOT/"robots.txt",g.ROOT/"en/homepage/index.html"]
first={str(f):f.read_bytes() for f in files}
g.build()
assert all(f.read_bytes()==first[str(f)] for f in files),"Generation is not idempotent"
for group in g.GROUPS:
    for route in group:
        p,rid,lang,title=route
        f=g.ROOT/(p.strip("/")+"/index.html" if p!="/" else "index.html")
        raw=f.read_text()
        doc=html.fromstring(raw)
        assert doc.xpath('//link[@rel="canonical"]/@href')==[g.ORIGIN+p],p
        assert doc.xpath('//meta[@name="robots"]/@content')==["index,follow"],p
        assert doc.xpath('//title/text()')==[title],p
        assert doc.xpath('//html/@lang')==[lang],p
        startup={"tr":("Yükleniyor…","Yeniden yükle"),"en":("Loading…","Reload"),"ar":("جارٍ التحميل…","إعادة تحميل")}[lang]
        assert doc.xpath('//span[@id="bk-startup-label"]/text()')==[startup[0]],p
        assert doc.xpath('//button[@id="bk-startup-retry"]/text()')==[startup[1]],p
        assert doc.xpath('//section[@id=$rid]/main',rid=rid),p
        assert doc.xpath('//section[@id=$rid]//h1',rid=rid),p
        assert set(doc.xpath('//link[@hreflang]/@href'))=={g.ORIGIN+x[0] for x in group},p
        assert re.search(r"route-loader\.js\?v=[0-9]+",(g.ROOT/"index.html").read_text()).group(0) in raw,p
        generated=json.loads(doc.xpath('//script[@id="bk-primary-meta"]/text()')[0])
        assert len(generated)==len(g.ROUTES) and generated[rid]["title"]==title and generated[rid]["canonical"]==g.ORIGIN+p,p
        assert generated[rid]["alternates"]=={**{l:g.ORIGIN+q for q,_,l,_ in group},"x-default":g.ORIGIN+group[0][0]},p
        if p!="/":
            assert doc.xpath('//base/@href')==["/"],p
            assert 'location.pathname+location.search+"#'+rid+'"' in raw,p
        # Check every inline JavaScript script still parses.
        for script in doc.xpath('//script[not(@src)]'):
            if script.get("type") not in (None,"text/javascript","module","application/javascript"):continue
            text=script.text or ""
            if text.strip():
                q=subprocess.run(["node","--check"],input=text,text=True,capture_output=True)
                assert q.returncode==0,(p,q.stderr[:200])
        for href in doc.xpath('//a[@data-bk-public-route]'):
            rid2=href.get("data-bk-public-route")
            assert href.get("href")==g.ROUTES[rid2][0],(p,rid2)
            assert doc.xpath('//section[@id=$r]',r=rid2),rid2
root=html.parse(str(g.ROOT/"index.html"))
assert set(root.xpath('//a[@data-bk-public-route]/@href'))>={'/urunler/','/iletisim/','/hakkimizda/','/katalog/','/kariyer/'}
# Career routes preserve the currently published application forms and all legal links.
career_paths={"/kariyer/":"sayfa-kariyer","/en/career/":"sayfa-en--kariyer","/ar/career/":"sayfa-ar--kariyer"}
for path,rid in career_paths.items():
    career=html.parse(str(g.ROOT/path.strip("/")/"index.html"))
    section=career.xpath('//section[@id=$rid]',rid=rid)[0]
    original=html.fromstring(json.loads((g.ROOT/f"routes-v19/{rid}.json").read_text())[2])
    old_form=original.xpath('//form')[0]; new_form=section.xpath('.//form')[0]
    lang=career.xpath('//html/@lang')[0]
    expected=html.fromstring(localize_legal_links(html.tostring(old_form,encoding='unicode'),lang))
    assert html.tostring(expected)==html.tostring(new_form),rid
    assert new_form.xpath('.//input[@type="checkbox"][@required]'),rid
    links=set(new_form.xpath('.//a/@href'))
    assert links=={g.ORIGIN+legal_path(lang,slug) for slug in ('calisan-adayi-acik-riza-metni','calisan-adayi-aydinlatma-metni','kvkk')},rid
    assert section.xpath('.//footer//a[@data-bk-public-route=$rid][@href=$path]',rid=rid,path=path),rid
assert root.xpath('//footer//a[@href="/kariyer/"][@data-bk-public-route="sayfa-kariyer"]')
xml=ET.parse(g.ROOT/"sitemap.xml")
loc=[x.text for x in xml.findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")]
assert len(loc)==len(set(loc))==len(g.ROUTES)
assert set(loc)=={g.ORIGIN+x[0] for group in g.GROUPS for x in group}
robots=(g.ROOT/"robots.txt").read_text()
assert "Disallow: /\n" not in robots and "Sitemap: "+g.ORIGIN+"/sitemap.xml" in robots
assert "Disallow: /seo/" not in robots and "Disallow: /yonetim.html" in robots and "Disallow: /sifre-yenile.html" in robots
# Retired public snapshots must stay excluded from the index, but Google must be
# allowed to fetch and see their noindex directives. No other files live here.
retired=sorted(x for x in (g.ROOT/"seo").rglob("*") if x.is_file())
assert len(retired)==255
assert all(p.suffix==".html" for p in retired)
for f in retired:
    tags=html.parse(str(f)).xpath('//meta[@name="robots"]/@content')
    assert tags and all("noindex" in {v.strip() for v in x.lower().split(",")} for x in tags),f
assert not any("/seo/" in p for p in loc)
# Visible, crawlable title-case links on the correct locale footer in all shells.
expected_links={
 "tr":{"/urunler/":"Ürünler","/iletisim/":"İletişim","/hakkimizda/":"Hakkımızda","/kariyer/":"Kariyer","/katalog/":"Katalog"},
 "en":{"/en/products/":"Products","/en/contact/":"Contact","/en/about-us/":"About Us","/en/career/":"Careers","/en/catalog/":"Catalogue"},
 "ar":{"/ar/products/":"المنتجات","/ar/contact/":"اتصل بنا","/ar/about-us/":"من نحن","/ar/career/":"الوظائف","/ar/catalog/":"الكتالوج"}
}
for group in g.GROUPS:
    for p,rid,lang,title in group:
        f=g.ROOT/(p.strip("/")+"/index.html" if p!="/" else "index.html")
        doc=html.parse(str(f))
        main=doc.xpath('//section[@id=$rid]',rid=rid)[0]
        pairs={a.get("href"):" ".join(a.text_content().split()) for a in main.xpath('.//footer//a[@data-bk-public-route]')}
        for href,label in expected_links[lang].items():assert pairs.get(href)==label,(p,href,pairs)
        assert doc.xpath('//html/@lang')==[lang]
        assert main.xpath('.//main//h1/text()'),p
        legal=main.xpath('.//footer//a[contains(@href,"/kvkk/") or contains(@href,"/cerez-politikasi/")]/@href')
        assert set(legal)=={g.ORIGIN+legal_path(lang,slug) for slug in ('kvkk','cerez-politikasi')},p
assert root.xpath('//a[@class="corp-btn" and @data-bk-public-route="sayfa-katalog"]/text()')==["Katalog"]
# The dynamic footer catalogue links use the same existing SPA data route key.
shared=g.get_shared()
for row in (x for x in shared if "<footer>" in x):
    doc=html.fromstring(row)
    cat=doc.xpath('//a[contains(@data-bk-public-route,"katalog")]')
    assert len(cat)==1
    route=cat[0].get("data-bk-public-route")
    assert g.ROUTES[route][0]==cat[0].get("href")
    assert expected_links[g.ROUTES[route][2]][cat[0].get("href")]==cat[0].text_content()
assert 'a[data-bk-public-route]' in (g.ROOT/"route-loader.js").read_text()
assert 'route-shared.js?v=21' in (g.ROOT/"index.html").read_text()
print(f"PASS 255 retired noindex-only pages crawlable, five localized canonical footer links on {len(g.ROUTES)} entries, catalogue anchor title case and dynamic SPA route retained")
notfound=html.parse(str(g.ROOT/"404.html"));assert notfound.xpath('//meta[@name="robots"]/@content')==["noindex,follow"]
print(f"PASS {len(g.ROUTES)} canonical pages: route content, metadata, 3-language alternates, real links, inline JavaScript, idempotent generation, sitemap and non-indexable 404")
