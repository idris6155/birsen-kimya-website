"""Build public entry pages for the primary TR/EN/AR navigation.
Use the current app shell and route JSON, not the retired preview SEO generator.
After changing the shell or these route files, run this script and commit the generated outputs.
"""
from pathlib import Path
import re,json,html,xml.etree.ElementTree as ET
from legal_locales import localize_links as localize_legal_links
from liquid_public_seo import read_catalogue, route_groups, breadcrumb as liquid_breadcrumb, category_markup as liquid_category_markup, product_markup as liquid_product_markup
ROOT=Path(__file__).resolve().parents[1]
ORIGIN="https://birsenkimya.com"
# Stable addresses already used by old TR/EN site, and equivalent Arabic paths.
GROUPS=[
 [("/","sayfa-giris","tr","Birsen Kimya | Yem Katkıları ve Premiks"),("/en/","sayfa-en--home","en","Birsen Kimya | Feed Additives & Animal Nutrition"),("/ar/","sayfa-ar--home","ar","بيرسن كيميا | إضافات الأعلاف وتغذية الحيوانات")],
 [("/urunler/","sayfa-urunler","tr","Yem Katkıları ve Premiks Ürünleri | Birsen Kimya"),("/en/products/","sayfa-en--products","en","Feed Additives & Premix Products | Birsen Kimya"),("/ar/products/","sayfa-ar--products","ar","منتجات إضافات الأعلاف والبريميكس | بيرسن كيميا")],
 [("/hakkimizda/","sayfa-hakkimizda","tr","Hakkımızda | Birsen Kimya"),("/en/about-us/","sayfa-en--hakkimizda","en","About Us | Birsen Kimya"),("/ar/about-us/","sayfa-ar--hakkimizda","ar","من نحن | بيرسن كيميا")],
 [("/iletisim/","sayfa-iletisim","tr","İletişim | Birsen Kimya"),("/en/contact/","sayfa-en--iletisim","en","Contact | Birsen Kimya"),("/ar/contact/","sayfa-ar--iletisim","ar","اتصل بنا | بيرسن كيميا")],
 [("/katalog/","sayfa-katalog","tr","Katalog | Birsen Kimya"),("/en/catalog/","sayfa-en--katalog","en","Catalogue | Birsen Kimya"),("/ar/catalog/","sayfa-ar--katalog","ar","الكتالوج | بيرسن كيميا")],
 [("/kariyer/","sayfa-kariyer","tr","Kariyer | Birsen Kimya"),("/en/career/","sayfa-en--kariyer","en","Careers | Birsen Kimya"),("/ar/career/","sayfa-ar--kariyer","ar","الوظائف | بيرسن كيميا")]
]
GROUPS += [[('/urunler/kanatli-yem-katkilari/', 'sayfa-category--kanatli-yem-katki', 'tr', 'Kanatlı Yem Katkıları ve Premiks | Birsen Kimya'), ('/en/products/poultry-feed-additives/', 'sayfa-en--category--poultry-feed-additives', 'en', 'Poultry Feed Additives & Premixes | Birsen Kimya'), ('/ar/products/poultry-feed-additives/', 'sayfa-ar--category--poultry-feed-additives', 'ar', 'إضافات أعلاف الدواجن والبريميكس | بيرسن كيميا')], [('/urunler/balik-yem-katkilari/', 'sayfa-category--balik-yem-katki', 'tr', 'Balık Yem Katkıları ve Premiks | Birsen Kimya'), ('/en/products/fish-feed-additives/', 'sayfa-en--category--fish-feed-additives', 'en', 'Fish Feed Additives & Premixes | Birsen Kimya'), ('/ar/products/fish-feed-additives/', 'sayfa-ar--category--fish-feed-additives', 'ar', 'إضافات أعلاف الأسماك والبريميكس | بيرسن كيميا')], [('/urunler/buyukbas-kucukbas-yem-katkilari/', 'sayfa-category--buyukbas-kucukbas-yem-katki', 'tr', 'Büyükbaş ve Küçükbaş Yem Katkıları | Birsen Kimya'), ('/en/products/ruminant-feed-additives/', 'sayfa-en--category--ruminant-feed-additives', 'en', 'Ruminant Feed Additives & Premixes | Birsen Kimya'), ('/ar/products/ruminant-feed-additives/', 'sayfa-ar--category--ruminant-feed-additives', 'ar', 'إضافات أعلاف المجترات والبريميكس | بيرسن كيميا')], [('/urunler/sivi-urunler/', 'sayfa-category--liquid', 'tr', 'Sıvı Yem Katkıları | Birsen Kimya'), ('/en/products/liquid-feed-additives/', 'sayfa-en--category--liquid', 'en', 'Liquid Feed Additives | Birsen Kimya'), ('/ar/products/liquid-feed-additives/', 'sayfa-ar--category--liquid', 'ar', 'إضافات الأعلاف السائلة | بيرسن كيميا')], [('/urunler/diger-yem-katkilari/', 'sayfa-category--diger-yem-katki', 'tr', 'Diğer Yem Katkıları | Birsen Kimya'), ('/en/products/other-feed-additives/', 'sayfa-en--category--other-feed-additives', 'en', 'Other Feed Additives | Birsen Kimya'), ('/ar/products/other-feed-additives/', 'sayfa-ar--category--other-feed-additives', 'ar', 'إضافات الأعلاف الأخرى | بيرسن كيميا')], [('/urunler/hammaddeler/', 'sayfa-category--ham-maddeler', 'tr', 'Yem Hammaddeleri ve Vitamin-Mineraller | Birsen Kimya'), ('/en/products/raw-materials/', 'sayfa-en--category--raw-materials', 'en', 'Feed Raw Materials, Vitamins & Minerals | Birsen Kimya'), ('/ar/products/raw-materials/', 'sayfa-ar--category--raw-materials', 'ar', 'المواد الخام للأعلاف والفيتامينات والمعادن | بيرسن كيميا')]]
LIQUID_DATA,LIQUID_LOCALE=read_catalogue(ROOT)
LIQUID_GROUPS,LIQUID_ROUTES=route_groups(LIQUID_DATA,ORIGIN)
GROUPS += LIQUID_GROUPS
ROUTES={r[1]:r for g in GROUPS for r in g}
CATEGORY_IDS=['sayfa-ar--category--fish-feed-additives', 'sayfa-ar--category--liquid', 'sayfa-ar--category--other-feed-additives', 'sayfa-ar--category--poultry-feed-additives', 'sayfa-ar--category--raw-materials', 'sayfa-ar--category--ruminant-feed-additives', 'sayfa-category--balik-yem-katki', 'sayfa-category--buyukbas-kucukbas-yem-katki', 'sayfa-category--diger-yem-katki', 'sayfa-category--ham-maddeler', 'sayfa-category--kanatli-yem-katki', 'sayfa-category--liquid', 'sayfa-en--category--fish-feed-additives', 'sayfa-en--category--liquid', 'sayfa-en--category--other-feed-additives', 'sayfa-en--category--poultry-feed-additives', 'sayfa-en--category--raw-materials', 'sayfa-en--category--ruminant-feed-additives']
CATEGORY_LABELS={'sayfa-category--kanatli-yem-katki': 'Kanatlı Yem Katkıları ve Premiks', 'sayfa-en--category--poultry-feed-additives': 'Poultry Feed Additives & Premixes', 'sayfa-ar--category--poultry-feed-additives': 'إضافات أعلاف الدواجن والبريميكس', 'sayfa-category--balik-yem-katki': 'Balık Yem Katkıları ve Premiks', 'sayfa-en--category--fish-feed-additives': 'Fish Feed Additives & Premixes', 'sayfa-ar--category--fish-feed-additives': 'إضافات أعلاف الأسماك والبريميكس', 'sayfa-category--buyukbas-kucukbas-yem-katki': 'Büyükbaş ve Küçükbaş Yem Katkıları', 'sayfa-en--category--ruminant-feed-additives': 'Ruminant Feed Additives & Premixes', 'sayfa-ar--category--ruminant-feed-additives': 'إضافات أعلاف المجترات والبريميكس', 'sayfa-category--liquid': 'Sıvı Yem Katkıları', 'sayfa-en--category--liquid': 'Liquid Feed Additives', 'sayfa-ar--category--liquid': 'إضافات الأعلاف السائلة', 'sayfa-category--diger-yem-katki': 'Diğer Yem Katkıları', 'sayfa-en--category--other-feed-additives': 'Other Feed Additives', 'sayfa-ar--category--other-feed-additives': 'إضافات الأعلاف الأخرى', 'sayfa-category--ham-maddeler': 'Yem Hammaddeleri ve Vitamin-Mineraller', 'sayfa-en--category--raw-materials': 'Feed Raw Materials, Vitamins & Minerals', 'sayfa-ar--category--raw-materials': 'المواد الخام للأعلاف والفيتامينات والمعادن'}
CATEGORY_INTROS={'sayfa-category--kanatli-yem-katki': 'Kanatlı beslemede etlik piliç, yumurtacı tavuk ve damızlık sürüler için BIRMIX başlatma, büyütme ve bitirme premiksleri ile yem katkılarını inceleyin.', 'sayfa-en--category--poultry-feed-additives': 'Explore BIRMIX starter, grower and finisher premixes for broilers and layers, as well as breeder premixes and poultry feed additives.', 'sayfa-ar--category--poultry-feed-additives': 'تعرّف على بريميكس بيرميكس وإضافات أعلاف الدواجن لدجاج التسمين والدجاج البياض والأمهات، في مراحل البداية والنمو والنهاية.', 'sayfa-category--balik-yem-katki': 'Su ürünleri yetiştiriciliği ve balık yemi üretimi için BIRMIX Balık Yemi Premiksi; ürün açıklamaları ve uygulama bilgilerini inceleyin.', 'sayfa-en--category--fish-feed-additives': 'Discover BIRMIX Fish Feed Premix for aquaculture and fish feed production, with product information and application details.', 'sayfa-ar--category--fish-feed-additives': 'اكتشف بريميكس بيرميكس لأعلاف الأسماك والاستزراع المائي، وتعرّف على معلومات المنتج ومجالات الاستخدام.', 'sayfa-category--buyukbas-kucukbas-yem-katki': 'Büyükbaş ve küçükbaş yem katkıları kategorisinde BIRMIX besi ve süt premikslerini ve ürün bilgilerini inceleyin.', 'sayfa-en--category--ruminant-feed-additives': 'Explore BIRMIX beef cattle and dairy premixes in our ruminant feed additives range, with product information.', 'sayfa-ar--category--ruminant-feed-additives': 'تعرّف على بريميكس بيرميكس لأبقار التسمين والأبقار الحلوب ضمن مجموعة إضافات أعلاف المجترات ومعلومات المنتجات.', 'sayfa-category--liquid': 'BIRMIX sıvı yem katkıları: organik asitler, vitaminler, elektrolitler ve diğer hayvan besleme ürünlerinin bileşim ve kullanım bilgileri.', 'sayfa-en--category--liquid': 'Browse BIRMIX liquid feed additives, including organic acids, vitamins, electrolytes and other animal nutrition products, with dosage information.', 'sayfa-ar--category--liquid': 'تصفّح إضافات الأعلاف السائلة من بيرميكس، بما في ذلك الأحماض العضوية والفيتامينات والإلكتروليتات، ومعلومات التركيب والاستخدام.', 'sayfa-category--diger-yem-katki': 'Hayvan besleme için toksin bağlayıcılar, enzimler, probiyotikler ve diğer yem katkıları; ürün grupları ve kullanım bilgilerini inceleyin.', 'sayfa-en--category--other-feed-additives': 'Explore toxin binders, enzymes, probiotics and other feed additives for animal nutrition, with product information and applications.', 'sayfa-ar--category--other-feed-additives': 'اكتشف المواد الرابطة للسموم والإنزيمات والبروبيوتيك وإضافات الأعلاف الأخرى لتغذية الحيوانات، مع معلومات المنتجات ومجالات الاستخدام.', 'sayfa-category--ham-maddeler': 'Yem üretiminde kullanılan vitamin ve mineral hammaddeleri; vitamin A, D, E, B grubu ve mineral seçeneklerini inceleyin.', 'sayfa-en--category--raw-materials': 'Explore vitamins and mineral raw materials for feed production, including vitamins A, D, E and B-group vitamins and mineral ingredients.', 'sayfa-ar--category--raw-materials': 'تعرّف على الفيتامينات والمعادن الخام المستخدمة في صناعة الأعلاف، ومنها الفيتامينات أ ود وهـ ومجموعة ب والعناصر المعدنية.'}
DESCRIPTIONS={'sayfa-category--kanatli-yem-katki': 'Kanatlı beslemede etlik piliç, yumurtacı tavuk ve damızlık sürüler için BIRMIX başlatma, büyütme ve bitirme premiksleri ile yem katkılarını inceleyin.', 'sayfa-en--category--poultry-feed-additives': 'Explore BIRMIX starter, grower and finisher premixes for broilers and layers, as well as breeder premixes and poultry feed additives.', 'sayfa-ar--category--poultry-feed-additives': 'تعرّف على بريميكس بيرميكس وإضافات أعلاف الدواجن لدجاج التسمين والدجاج البياض والأمهات، في مراحل البداية والنمو والنهاية.', 'sayfa-category--balik-yem-katki': 'Su ürünleri yetiştiriciliği ve balık yemi üretimi için BIRMIX Balık Yemi Premiksi; ürün açıklamaları ve uygulama bilgilerini inceleyin.', 'sayfa-en--category--fish-feed-additives': 'Discover BIRMIX Fish Feed Premix for aquaculture and fish feed production, with product information and application details.', 'sayfa-ar--category--fish-feed-additives': 'اكتشف بريميكس بيرميكس لأعلاف الأسماك والاستزراع المائي، وتعرّف على معلومات المنتج ومجالات الاستخدام.', 'sayfa-category--buyukbas-kucukbas-yem-katki': 'Büyükbaş ve küçükbaş yem katkıları kategorisinde BIRMIX besi ve süt premikslerini ve ürün bilgilerini inceleyin.', 'sayfa-en--category--ruminant-feed-additives': 'Explore BIRMIX beef cattle and dairy premixes in our ruminant feed additives range, with product information.', 'sayfa-ar--category--ruminant-feed-additives': 'تعرّف على بريميكس بيرميكس لأبقار التسمين والأبقار الحلوب ضمن مجموعة إضافات أعلاف المجترات ومعلومات المنتجات.', 'sayfa-category--liquid': 'BIRMIX sıvı yem katkıları: organik asitler, vitaminler, elektrolitler ve diğer hayvan besleme ürünlerinin bileşim ve kullanım bilgileri.', 'sayfa-en--category--liquid': 'Browse BIRMIX liquid feed additives, including organic acids, vitamins, electrolytes and other animal nutrition products, with dosage information.', 'sayfa-ar--category--liquid': 'تصفّح إضافات الأعلاف السائلة من بيرميكس، بما في ذلك الأحماض العضوية والفيتامينات والإلكتروليتات، ومعلومات التركيب والاستخدام.', 'sayfa-category--diger-yem-katki': 'Hayvan besleme için toksin bağlayıcılar, enzimler, probiyotikler ve diğer yem katkıları; ürün grupları ve kullanım bilgilerini inceleyin.', 'sayfa-en--category--other-feed-additives': 'Explore toxin binders, enzymes, probiotics and other feed additives for animal nutrition, with product information and applications.', 'sayfa-ar--category--other-feed-additives': 'اكتشف المواد الرابطة للسموم والإنزيمات والبروبيوتيك وإضافات الأعلاف الأخرى لتغذية الحيوانات، مع معلومات المنتجات ومجالات الاستخدام.', 'sayfa-category--ham-maddeler': 'Yem üretiminde kullanılan vitamin ve mineral hammaddeleri; vitamin A, D, E, B grubu ve mineral seçeneklerini inceleyin.', 'sayfa-en--category--raw-materials': 'Explore vitamins and mineral raw materials for feed production, including vitamins A, D, E and B-group vitamins and mineral ingredients.', 'sayfa-ar--category--raw-materials': 'تعرّف على الفيتامينات والمعادن الخام المستخدمة في صناعة الأعلاف، ومنها الفيتامينات أ ود وهـ ومجموعة ب والعناصر المعدنية.', 'sayfa-giris': 'Türkiye’de yem katkı maddeleri, BIRMIX premiksleri, sıvı ürünler ve hayvan besleme hammaddeleri geliştiren Birsen Kimya’yı keşfedin.', 'sayfa-en--home': 'Birsen Kimya in Türkiye develops feed additives, BIRMIX premixes, liquid products and raw materials for poultry, ruminants and aquaculture.', 'sayfa-ar--home': 'بيرسن كيميا في تركيا: إضافات الأعلاف، بريميكس بيرميكس، المنتجات السائلة والمواد الخام لتغذية الدواجن والمجترات والأسماك.', 'sayfa-urunler': 'Birsen Kimya ürünleri: kanatlı, balık, büyükbaş ve küçükbaş yem katkıları, BIRMIX premiksleri, sıvı ürünler ve yem hammaddeleri.', 'sayfa-en--products': 'Browse poultry, fish and ruminant feed additives, BIRMIX premixes, liquid feed additives and feed raw materials from Birsen Kimya.', 'sayfa-ar--products': 'تصفّح إضافات أعلاف الدواجن والأسماك والمجترات، بريميكس بيرميكس، المنتجات السائلة والمواد الخام للأعلاف من بيرسن كيميا.', 'sayfa-hakkimizda': 'Birsen Kimya’nın hayvan besleme alanındaki faaliyetleri, üretim tesisleri, teknik ekibi, misyonu ve vizyonu hakkında bilgi edinin.', 'sayfa-en--hakkimizda': 'Learn about Birsen Kimya’s animal nutrition business, production facilities, technical team, mission and vision in Türkiye.', 'sayfa-ar--hakkimizda': 'تعرّف على نشاط بيرسن كيميا في تغذية الحيوانات في تركيا، ومنشآت الإنتاج والفريق الفني والرسالة والرؤية.', 'sayfa-iletisim': 'Birsen Kimya’nın Ankara Kahramankazan tesisine ulaşın; ürün bilgisi ve teklif talepleri için telefon, e-posta veya iletişim formunu kullanın.', 'sayfa-en--iletisim': 'Contact Birsen Kimya’s production facility in Kahramankazan, Ankara, Türkiye, for feed additive information and quotation enquiries.', 'sayfa-ar--iletisim': 'تواصل مع بيرسن كيميا في كهرمان كازان، أنقرة، تركيا، للاستفسار عن إضافات الأعلاف وطلب عروض الأسعار عبر الهاتف أو البريد أو النموذج.', 'sayfa-katalog': 'Birsen Kimya ürün kataloğunu inceleyin; yem katkıları, premiksler ve hayvan besleme ürünleri hakkında bilgi edinin.', 'sayfa-en--katalog': 'Explore Birsen Kimya’s product catalogue for feed additives, premixes and animal nutrition solutions.', 'sayfa-ar--katalog': 'استعرض كتالوج منتجات بيرسن كيميا، وتعرّف على إضافات الأعلاف والبريميكس وحلول تغذية الحيوانات.', 'sayfa-kariyer': 'Birsen Kimya kariyer fırsatları hakkında bilgi edinin ve iş başvuru formuyla başvurunuzu iletin.', 'sayfa-en--kariyer': 'Explore careers at Birsen Kimya and use the online application form to submit your interest.', 'sayfa-ar--kariyer': 'تعرّف على فرص العمل لدى بيرسن كيميا وقدّم طلبك من خلال نموذج التوظيف على الموقع.'}
DESCRIPTIONS.update({rid:row["description"] for rid,row in LIQUID_ROUTES.items()})

def public_links(markup, allowed=None):
    # Only real primary public anchors; keep product dropdown and other routes' hash navigation intact.
    def convert(m):
        rid=m.group(1)
        return f'href="{ROUTES[rid][0]}" data-bk-public-route="{rid}"' if rid in ROUTES and (allowed is None or rid in allowed) else m.group(0)
    return re.sub(r'href="#(sayfa-[a-z0-9-]+)"',convert,markup)

def structured_data(rid,path,lang):
    if rid in {"sayfa-giris","sayfa-en--home","sayfa-ar--home"}:
        return {"@context":"https://schema.org","@graph":[
            {"@type":"Organization","@id":ORIGIN+"/#organization","name":"Birsen Kimya","alternateName":"بيرسن كيميا","url":ORIGIN+"/","email":"info@birsenkimya.com","telephone":"+90 312 284 97 92","address":{"@type":"PostalAddress","streetAddress":"Fatih Mah. Ali Kuşçu Caddesi No:4","postalCode":"06980","addressLocality":"Kahramankazan","addressRegion":"Ankara","addressCountry":"TR"}},
            {"@type":"WebSite","@id":ORIGIN+"/#website","name":"Birsen Kimya","url":ORIGIN+"/","publisher":{"@id":ORIGIN+"/#organization"},"inLanguage":["tr","en","ar"]}]}
    if rid in LIQUID_ROUTES:return liquid_breadcrumb(LIQUID_ROUTES[rid],ORIGIN)
    if rid in CATEGORY_IDS:
        home=("/","Ana Sayfa") if lang=="tr" else ("/en/","Home") if lang=="en" else ("/ar/","الرئيسية")
        products=("/urunler/","Ürünler") if lang=="tr" else ("/en/products/","Products") if lang=="en" else ("/ar/products/","المنتجات")
        body=json.loads((ROOT/f"routes-v19/{rid}.json").read_text())[2]
        label=html.unescape(re.search(r'<h1[^>]*>([^<]+)</h1>',body).group(1))
        return {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":i+1,"name":label,"item":ORIGIN+p} for i,(p,label) in enumerate([home,products,(path,label)])]}
    return None
def promote_main(markup):
    return re.sub(r'<main\b[^>]*>.*?</main>',lambda m:public_links(m.group(0),CATEGORY_IDS),markup,count=1,flags=re.S)

def demote_hidden_home(markup):
    return re.sub(r'<main\b[^>]*>.*?</main>',lambda m:re.sub(r'href="[^"]+" data-bk-public-route="(sayfa-[a-z0-9-]+)"', lambda a: 'href="#'+a.group(1)+'"' if a.group(1) in CATEGORY_IDS else a.group(0),m.group(0)),markup,count=1,flags=re.S)

def metadata(shell,route,group):
    path,rid,lang,title=route
    description=DESCRIPTIONS[rid]
    shell=re.sub(r'<script id="bk-primary-meta" type="application/json">.*?</script>',"",shell,flags=re.S)
    shell=re.sub(r'<script type="application/ld\+json" data-bk-jsonld="">.*?</script>',"",shell,flags=re.S)
    shell=re.sub(r'<meta[^>]*name="robots"[^>]*>',"",shell,flags=re.I)
    shell=re.sub(r'<link[^>]*rel="(?:canonical|alternate)"[^>]*>',"",shell,flags=re.I)
    shell=re.sub(r'<title>.*?</title>',f'<title>{html.escape(title)}</title>',shell,count=1,flags=re.S)
    shell=re.sub(r'<meta[^>]*name="description"[^>]*>',f'<meta name="description" content="{html.escape(description,quote=True)}"/>',shell,count=1,flags=re.I)
    shell=re.sub(r'<meta property="og:title" content="[^"]*">',f'<meta property="og:title" content="{html.escape(title,quote=True)}">',shell,count=1)
    shell=re.sub(r'<meta property="og:description" content="[^"]*">',f'<meta property="og:description" content="{html.escape(description,quote=True)}">',shell,count=1)
    shell=shell.replace("https://idris6155.github.io/birsen-kimya-website/assets/factory-fast-desktop.webp",ORIGIN+"/assets/factory-fast-desktop.webp")
    if rid in LIQUID_ROUTES:
        shell=re.sub(r'<meta property="og:image" content="[^"]*">',f'<meta property="og:image" content="{html.escape(LIQUID_ROUTES[rid]["image"],quote=True)}">',shell,count=1)

    shell=re.sub(r'<meta property="og:url"[^>]*>','',shell,flags=re.I)
    tags=f'<meta name="robots" content="index,follow"><link rel="canonical" href="{ORIGIN+path}"><meta property="og:url" content="{ORIGIN+path}">'
    tags+=''.join(f'<link rel="alternate" hreflang="{l}" href="{ORIGIN+p}">' for p,_,l,_ in group)
    tags+=f'<link rel="alternate" hreflang="x-default" href="{ORIGIN+group[0][0]}">'
    # Runtime navigation uses the same canonical titles and links as the crawlable HTML.
    entries={rid2:{"title":title2,"description":DESCRIPTIONS[rid2],"canonical":ORIGIN+p2,"alternates":{**{l:ORIGIN+p for p,_,l,_ in g},"x-default":ORIGIN+g[0][0]},"schema":structured_data(rid2,p2,l2)} for g in GROUPS for p2,rid2,l2,title2 in g}
    for product_id,record in LIQUID_ROUTES.items():entries[product_id]["image"]=record["image"]
    runtime='<script id="bk-primary-meta" type="application/json">'+json.dumps(entries,ensure_ascii=False,separators=(",",":")).replace("<","\\u003c")+'</script>'
    schema=structured_data(rid,path,lang)
    structured='<script type="application/ld+json" data-bk-jsonld="">'+json.dumps(schema,ensure_ascii=False,separators=(",",":")).replace("<","\\u003c")+'</script>' if schema else ""
    shell=shell.replace("</head>",tags+runtime+structured+"</head>",1)
    shell=re.sub(r'<html lang="[^"]+"(?: dir="[^"]+")?>',f'<html lang="{lang}" dir="'+("rtl" if lang=="ar" else "ltr")+'">',shell,count=1)
    startup={"tr":("Yükleniyor…","Yeniden yükle"),"en":("Loading…","Reload"),"ar":("جارٍ التحميل…","إعادة تحميل")}[lang]
    shell=re.sub(r'(<span id="bk-startup-label">)[^<]*(</span>)',lambda m:m.group(1)+startup[0]+m.group(2),shell,count=1)
    shell=re.sub(r'(<button id="bk-startup-retry"[^>]*>)[^<]*(</button>)',lambda m:m.group(1)+startup[1]+m.group(2),shell,count=1)
    return shell
def get_shared():
    raw=(ROOT/"route-shared.js").read_text()
    prefix="const bkShared="
    assert raw.startswith(prefix)
    return json.JSONDecoder().raw_decode(raw[len(prefix):])[0]

def current_category_markup(body,rid,lang):
    # Match the existing runtime retired-product and liquid category behavior.
    # Source data remains available for the editor and legacy product routes.
    if rid not in CATEGORY_IDS:return body
    liquid=rid.endswith("category--liquid")
    def current(m):
        card=m.group(0)
        target=re.search(r'href="#(sayfa-[a-z0-9-]+)"',card)
        if not target:return card
        key=target.group(1)
        if re.search(r'--(?:birtox-3|birvit-amino-4)$|diger-yem-katki--st-bir$',key):return ""
        if not liquid and re.search(r'--birvit-[a-z0-9-]+$',key):return ""
        return card
    body=re.sub(r'<article\b[^>]*class="[^"]*\bcard\b[^"]*"[^>]*>.*?</article>',current,body,flags=re.S)
    if liquid:
        prefix="sayfa-"+("" if lang=="tr" else lang+"--")
        adek=prefix+"diger-yem-katki--birvit-adek-2"
        if '#'+adek not in body:
            source=json.loads((ROOT/f"routes-v19/{adek}.json").read_text())[2]
            title=html.unescape(re.search(r'<h1[^>]*>([^<]+)</h1>',source).group(1))
            btn={"tr":"Ürünü İncele","en":"View Product","ar":"عرض المنتج"}[lang]
            card=f'<article class="card liquid-card" data-theme="molecule"><div class="pic"><a href="#{adek}"><img alt="{html.escape(title,quote=True)}" src="assets/liquid-birvit-adek-2.webp" decoding="async" loading="lazy"></a></div><div><h3>{html.escape(title)}</h3><a class="btn" href="#{adek}">{html.escape(btn)}</a></div></article>'
            pattern=re.compile(r'<article\b[^>]*>[^<]*(?:(?!</article>).)*?href="#'+prefix+r'sivi-yeni--birvit-ad3e"(?:(?!</article>).)*?</article>',re.S)
            hit=pattern.search(body)
            if not hit:raise ValueError("Missing AD3E card on "+rid)
            body=body[:hit.end()]+card+body[hit.end():]
    return body

def route_markup(id,shared):
    h,links,body,f,*rest=json.loads((ROOT/f"routes-v19/{id}.json").read_text())
    links=iter(links)
    header=re.sub(r'#BKLANG',lambda _: '#'+next(links),shared[h].replace("BKID-nav",id+"-nav"))
    lang=ROUTES[id][2]
    body=current_category_markup(body,id,lang)
    if id in LIQUID_ROUTES:body=liquid_product_markup(body,LIQUID_ROUTES[id],LIQUID_DATA,LIQUID_LOCALE,LIQUID_ROUTES)
    elif id.endswith("category--liquid"):body=liquid_category_markup(body,lang,LIQUID_DATA,LIQUID_ROUTES)
    return header+body+shared[f]
def build():
    root=ROOT/"index.html"; shell=root.read_text()
    # Strip previous generated metadata before regenerating root and clones.
    shell=re.sub(r'<base\s[^>]*>','',shell,flags=re.I)
    # Add crawlable targets to root footer, preserving original hash links in header.
    shell=re.sub(r'<footer>.*?</footer>',lambda m:public_links(m.group(0)),shell,count=1,flags=re.S)
    shell=re.sub(r'<a class="corp-btn" href="#sayfa-katalog">', '<a class="corp-btn" href="/katalog/" data-bk-public-route="sayfa-katalog">',shell,count=1)
    shell=promote_main(shell)
    shell=metadata(shell,GROUPS[0][0],GROUPS[0]);root.write_text(shell)
    shared=get_shared()
    for group in GROUPS:
        for route in group:
            path,id,lang,_=route
            if path=="/":continue
            # Real HTML in the initial section, then use the existing route engine and published snapshot.
            marker=re.compile(r'(<section\b[^>]*\bid="'+re.escape(id)+r'"[^>]*>)(</section>)')
            body=localize_legal_links(route_markup(id,shared),lang)
            body=re.sub(r'<footer>.*?</footer>',lambda m:public_links(m.group(0)),body,count=1,flags=re.S)
            if id in {"sayfa-en--home","sayfa-ar--home","sayfa-urunler","sayfa-en--products","sayfa-ar--products"}:body=promote_main(body)
            assert marker.search(shell),id
            entry=marker.sub(lambda m:m.group(1)+body+m.group(2),demote_hidden_home(shell),count=1)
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
    (ROOT/"robots.txt").write_text("User-agent: *\nDisallow: /yonetim.html\nDisallow: /sifre-yenile.html\nSitemap: "+ORIGIN+"/sitemap.xml\n")
if __name__=="__main__":build()
