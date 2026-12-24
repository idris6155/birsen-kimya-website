"""Build public entry pages for the primary TR/EN/AR navigation.
Use the current app shell and route JSON, not the retired preview SEO generator.
After changing the shell or these route files, run this script and commit the generated outputs.
"""
from pathlib import Path
import re,json,html,xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parents[1]
ORIGIN="https://birsenkimya.com"
# Stable addresses already used by old TR/EN site, and equivalent Arabic paths.
GROUPS=[
 [("/","sayfa-giris","tr","Birsen Kimya | Yem Katkıları ve Premiks"),("/en/","sayfa-en--home","en","Birsen Kimya | Animal Nutrition"),("/ar/","sayfa-ar--home","ar","بيرسن كيميا | تغذية الحيوانات")],
 [("/urunler/","sayfa-urunler","tr","Ürünler | Birsen Kimya"),("/en/products/","sayfa-en--products","en","Products | Birsen Kimya"),("/ar/products/","sayfa-ar--products","ar","المنتجات | بيرسن كيميا")],
 [("/hakkimizda/","sayfa-hakkimizda","tr","Hakkımızda | Birsen Kimya"),("/en/about-us/","sayfa-en--hakkimizda","en","About Us | Birsen Kimya"),("/ar/about-us/","sayfa-ar--hakkimizda","ar","من نحن | بيرسن كيميا")],
 [("/iletisim/","sayfa-iletisim","tr","İletişim | Birsen Kimya"),("/en/contact/","sayfa-en--iletisim","en","Contact | Birsen Kimya"),("/ar/contact/","sayfa-ar--iletisim","ar","اتصل بنا | بيرسن كيميا")],
 [("/katalog/","sayfa-katalog","tr","Katalog | Birsen Kimya"),("/en/catalog/","sayfa-en--katalog","en","Catalogue | Birsen Kimya"),("/ar/catalog/","sayfa-ar--katalog","ar","الكتالوج | بيرسن كيميا")],
 [("/kariyer/","sayfa-kariyer","tr","Kariyer | Birsen Kimya"),("/en/career/","sayfa-en--kariyer","en","Careers | Birsen Kimya"),("/ar/career/","sayfa-ar--kariyer","ar","الوظائف | بيرسن كيميا")]
]
ROUTES={r[1]:r for g in GROUPS for r in g}
DESCRIPTIONS={"tr":"Birsen Kimya yem katkıları, premiksler ve hayvan besleme çözümleri.","en":"Birsen Kimya feed additives, premixes and animal nutrition solutions.","ar":"بيرسن كيميا: إضافات الأعلاف والخلطات المسبقة وحلول تغذية الحيوانات."}
CAREER_DESCRIPTIONS={"tr":"Birsen Kimya kariyer sayfası ve iş başvuru formu.","en":"Birsen Kimya careers and application form.","ar":"صفحة الوظائف ونموذج التقديم لدى بيرسن كيميا."}
def public_links(markup):
    # Only real primary public anchors; keep product dropdown and other routes' hash navigation intact.
    def convert(m):
        rid=m.group(1)
        return f'href="{ROUTES[rid][0]}" data-bk-public-route="{rid}"' if rid in ROUTES else m.group(0)
    return re.sub(r'href="#(sayfa-[a-z0-9-]+)"',convert,markup)
def metadata(shell,route,group):
    path,rid,lang,title=route
    description=(CAREER_DESCRIPTIONS if rid in {"sayfa-kariyer","sayfa-en--kariyer","sayfa-ar--kariyer"} else DESCRIPTIONS)[lang]
    shell=re.sub(r'<script id="bk-primary-meta" type="application/json">.*?</script>',"",shell,flags=re.S)
    shell=re.sub(r'<meta[^>]*name="robots"[^>]*>',"",shell,flags=re.I)
    shell=re.sub(r'<link[^>]*rel="(?:canonical|alternate)"[^>]*>',"",shell,flags=re.I)
    shell=re.sub(r'<title>.*?</title>',f'<title>{html.escape(title)}</title>',shell,count=1,flags=re.S)
    shell=re.sub(r'<meta[^>]*name="description"[^>]*>',f'<meta name="description" content="{html.escape(description,quote=True)}"/>',shell,count=1,flags=re.I)
    shell=re.sub(r'<meta property="og:title" content="[^"]*">',f'<meta property="og:title" content="{html.escape(title,quote=True)}">',shell,count=1)
    shell=re.sub(r'<meta property="og:description" content="[^"]*">',f'<meta property="og:description" content="{html.escape(description,quote=True)}">',shell,count=1)
    shell=shell.replace("https://idris6155.github.io/birsen-kimya-website/assets/factory-fast-desktop.webp",ORIGIN+"/assets/factory-fast-desktop.webp")
    shell=re.sub(r'<meta property="og:url"[^>]*>','',shell,flags=re.I)
    tags=f'<meta name="robots" content="index,follow"><link rel="canonical" href="{ORIGIN+path}"><meta property="og:url" content="{ORIGIN+path}">'
    tags+=''.join(f'<link rel="alternate" hreflang="{l}" href="{ORIGIN+p}">' for p,_,l,_ in group)
    tags+=f'<link rel="alternate" hreflang="x-default" href="{ORIGIN+group[0][0]}">'
    # Runtime navigation uses the same canonical titles and links as the crawlable HTML.
    entries={rid2:{"title":title2,"canonical":ORIGIN+p2,"alternates":{**{l:ORIGIN+p for p,_,l,_ in g},"x-default":ORIGIN+g[0][0]}} for g in GROUPS for p2,rid2,_,title2 in g}
    runtime='<script id="bk-primary-meta" type="application/json">'+json.dumps(entries,ensure_ascii=False,separators=(",",":")).replace("<","\\u003c")+'</script>'
    shell=shell.replace("</head>",tags+runtime+"</head>",1)
    shell=re.sub(r'<html lang="[^"]+"(?: dir="[^"]+")?>',f'<html lang="{lang}" dir="'+("rtl" if lang=="ar" else "ltr")+'">',shell,count=1)
    return shell
def get_shared():
    raw=(ROOT/"route-shared.js").read_text()
    prefix="const bkShared="
    assert raw.startswith(prefix)
    return json.JSONDecoder().raw_decode(raw[len(prefix):])[0]
def route_markup(id,shared):
    h,links,body,f,*rest=json.loads((ROOT/f"routes-v19/{id}.json").read_text())
    links=iter(links)
    header=re.sub(r'#BKLANG',lambda _: '#'+next(links),shared[h].replace("BKID-nav",id+"-nav"))
    return header+body+shared[f]
def build():
    root=ROOT/"index.html"; shell=root.read_text()
    # Strip previous generated metadata before regenerating root and clones.
    shell=re.sub(r'<base\s[^>]*>','',shell,flags=re.I)
    # Add crawlable targets to root footer, preserving original hash links in header.
    shell=re.sub(r'<footer>.*?</footer>',lambda m:public_links(m.group(0)),shell,count=1,flags=re.S)
    shell=re.sub(r'<a class="corp-btn" href="#sayfa-katalog">', '<a class="corp-btn" href="/katalog/" data-bk-public-route="sayfa-katalog">',shell,count=1)
    shell=metadata(shell,GROUPS[0][0],GROUPS[0]);root.write_text(shell)
    shared=get_shared()
    for group in GROUPS:
        for route in group:
            path,id,lang,_=route
            if path=="/":continue
            # Real HTML in the initial section, then use the existing route engine and published snapshot.
            marker=re.compile(r'(<section\b[^>]*\bid="'+re.escape(id)+r'"[^>]*>)(</section>)')
            body=route_markup(id,shared)
            body=re.sub(r'<footer>.*?</footer>',lambda m:public_links(m.group(0)),body,count=1,flags=re.S)
            assert marker.search(shell),id
            entry=marker.sub(lambda m:m.group(1)+body+m.group(2),shell,count=1)
            entry=metadata(entry,route,group)
            # Base URL keeps all existing assets and route JSON relative to production root.
            seed='<base href="/"><script>if(!location.hash){history.replaceState(history.state,"",location.pathname+location.search+"#'+id+'")}</script>'
            entry=entry.replace('<head>', '<head>'+seed,1)
            noscript=f'<noscript><style>.screen{{display:none!important}}#{id}{{display:block!important;opacity:1!important}}</style></noscript>'
            entry=entry.replace('</head>',noscript+'</head>',1)
            p=ROOT/path.strip("/")/"index.html";p.parent.mkdir(parents=True,exist_ok=True);p.write_text(entry)
    # The old sitemap contains stale preview URLs; list ONLY the intentionally published routes.
    ET.register_namespace("", "http://www.sitemaps.org/schemas/sitemap/0.9")
    ET.register_namespace("xhtml","http://www.w3.org/1999/xhtml")
    ns="{http://www.sitemaps.org/schemas/sitemap/0.9}";xhtml="{http://www.w3.org/1999/xhtml}"
    xml=ET.Element(ns+"urlset")
    for group in GROUPS:
        for path,_,_,_ in group:
            u=ET.SubElement(xml,ns+"url");ET.SubElement(u,ns+"loc").text=ORIGIN+path
            for alt,_,lang,_ in group:ET.SubElement(u,xhtml+"link",{"rel":"alternate","hreflang":lang,"href":ORIGIN+alt})
            ET.SubElement(u,xhtml+"link",{"rel":"alternate","hreflang":"x-default","href":ORIGIN+group[0][0]})
    ET.indent(xml);ET.ElementTree(xml).write(ROOT/"sitemap.xml",encoding="utf-8",xml_declaration=True)
    # The legacy English homepage also appears in search. Redirect only that known equivalent.
    legacy=ROOT/"en/homepage/index.html";legacy.parent.mkdir(parents=True,exist_ok=True)
    legacy.write_text('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex,follow"><meta http-equiv="refresh" content="0;url=/en/"><title>Birsen Kimya | Homepage</title><link rel="canonical" href="https://birsenkimya.com/en/"><a href="/en/">Go to the English homepage</a></html>')
    (ROOT/"robots.txt").write_text("User-agent: *\nDisallow: /yonetim.html\nDisallow: /sifre-yenile.html\nDisallow: /seo/\nSitemap: "+ORIGIN+"/sitemap.xml\n")
if __name__=="__main__":build()
