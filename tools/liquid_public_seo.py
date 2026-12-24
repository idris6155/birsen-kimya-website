"""Generate only verified liquid product entrypoints from the live catalogue model.

The legacy route JSON supplies existing route/layout/quote/related links, NOT
the stale copy, dosage or product photos. The current runtime catalogue supplies
all visible product details. Two technically flagged records stay hash-only.
"""
import json,re,subprocess
from lxml import html as lhtml, etree

EXCLUDED={"probir-2","birvit-amino-5"}
LANGS={"tr":("","/urunler/sivi-urunler/","/urunler/","Ürünler","Sıvı Ürünler","Birsen Kimya"),
       "en":("en--","/en/products/liquid-feed-additives/","/en/products/","Products","Liquid Products","Birsen Kimya"),
       "ar":("ar--","/ar/products/liquid-feed-additives/","/ar/products/","المنتجات","المنتجات السائلة","بيرسن كيميا")}
SLUG_OVERRIDE={"biracidplus":"bir-acid-plus","birvit-adek-2":"birvit-adek","stbir":"st-bir"}

def read_catalogue(root):
    source=(root/"liquid-catalogue.js").read_text()
    marker="const bkLiquidData="
    assert source.startswith(marker)
    data,_=json.JSONDecoder().raw_decode(source[len(marker):])
    # Evaluate the single repository-owned localized constant, not the runtime
    # functions. Keeps multilingual labels identical to the live renderer.
    labels=source[source.index("const bkLiquidLocale="):source.index("function bkLiquidSlug(")]
    locale=json.loads(subprocess.check_output(["node","-e",labels+"\nprocess.stdout.write(JSON.stringify(bkLiquidLocale))"],text=True))
    assert len(data)==20 and set(data)>=EXCLUDED and set(locale)==set(LANGS)
    return data,locale

def key_from_id(rid,data):
    m=re.fullmatch(r"sayfa-(?:(?:en|ar)--)?sivi-yeni--([a-z0-9-]+)",rid or "")
    key=m.group(1) if m else "birvit-adek-2" if re.fullmatch(r"sayfa-(?:(?:en|ar)--)?diger-yem-katki--birvit-adek-2",rid or "") else None
    return key if key in data else None

def route_groups(data,origin):
    groups=[];records={}
    for key,rec in data.items():
        if key in EXCLUDED:continue
        group=[]
        for lang,(prefix,parent,products,product_label,category_label,brand) in LANGS.items():
            rid="sayfa-"+prefix+("diger-yem-katki--birvit-adek-2" if key=="birvit-adek-2" else "sivi-yeni--"+key)
            path=parent+SLUG_OVERRIDE.get(key,key)+"/"
            name=rec["displayName"][lang]
            title=name+" | "+brand
            desc={"tr":f"{name}: Birsen Kimya sıvı yem katkısı. Katalogdaki bileşim, kullanım miktarı, uyarılar ve saklama koşullarını inceleyin.",
                  "en":f"{name}: Birsen Kimya liquid feed additive. Explore catalogue composition, dosage, warnings and storage information.",
                  "ar":f"{name}: منتج من إضافات الأعلاف السائلة لبيرسن كيميا. تعرف على التركيب والجرعة والتحذيرات وشروط التخزين في الكتالوج."}[lang]
            assert len(desc)<=165,(rid,len(desc))
            record={"id":rid,"key":key,"path":path,"lang":lang,"title":title,"name":name,"description":desc,
                    "image":origin+"/assets/liquid-"+key+".webp","parent":parent,"products":products,
                    "products_id":"sayfa-"+prefix+("urunler" if lang=="tr" else "products"),
                    "category_id":"sayfa-"+prefix+"category--liquid",
                    "product_label":product_label,"category_label":category_label}
            group.append((path,rid,lang,title));records[rid]=record
        groups.append(group)
    assert len(groups)==18 and len(records)==54
    assert len({r["path"] for r in records.values()})==54
    return groups,records

def breadcrumb(record,origin):
    entries=[(record["products"],record["product_label"]),(record["parent"],record["category_label"]),(record["path"],record["name"])]
    return {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[
        {"@type":"ListItem","position":i+1,"name":label,"item":origin+path} for i,(path,label) in enumerate(entries)]}

def cls(name):
    return f'contains(concat(" ", normalize-space(@class), " "), " {name} ")'

def first(node,xpath):
    values=node.xpath(xpath)
    if len(values)!=1:raise ValueError(f"Expected one element: {xpath}, got {len(values)}")
    return values[0]

def replace_text(el,value):
    for child in list(el):el.remove(child)
    el.text=value

def image_attrs(img,key,name,eager=False):
    img.set("src","assets/liquid-"+key+".webp")
    img.set("alt",name);img.set("loading","eager" if eager else "lazy");img.set("decoding","async")
    img.attrib.pop("data-img",None);img.attrib.pop("data-shared-src",None)
    classes=[x for x in img.get("class","").split() if x!="bottle-placeholder"]
    if classes:img.set("class"," ".join(classes))
    else:img.attrib.pop("class",None)
    style=img.get("style","").strip()
    if style and not style.endswith(";"):style+=";"
    img.set("style",style+"content:normal!important;")

def promote(a,rid,records):
    if rid not in records:return
    a.set("href",records[rid]["path"]);a.set("data-bk-public-route",rid)

def prepare_cards(main,lang,data,records,category=False):
    for card in main.xpath('.//article['+cls("card")+']'):
        links=card.xpath('.//a[starts-with(@href,"#sayfa-")]')
        rid=links[0].get("href","")[1:] if links else ""
        if re.search(r"--(?:birtox-3|birvit-amino-4)$|diger-yem-katki--st-bir$",rid) or (not category and re.search(r"--birvit-[a-z0-9-]+$",rid)):
            card.getparent().remove(card);continue
        key=key_from_id(rid,data)
        if not key:continue
        rec=data[key];name=rec["displayName"][lang]
        title=card.xpath('.//h3|.//h2')
        if title:
            anchors=title[0].xpath('./a');replace_text(anchors[0] if anchors else title[0],name)
        pic=card.xpath('.//*['+cls("pic")+']')
        if pic:
            imgs=pic[0].xpath('.//img')
            if not imgs:
                anchors=pic[0].xpath('.//a')
                if anchors:imgs=[etree.SubElement(anchors[0],"img")]
            if imgs:image_attrs(imgs[0],key,name)
        # Keep the picture's hash link: the live editor and card processing use
        # it as their stable internal identity. The visible CTA is crawlable.
        for a in card.xpath('.//a['+cls("btn")+' and @href]'):
            if a.get("href")=="#"+rid:promote(a,rid,records)
        card.set("class"," ".join(x for x in card.get("class","").split() if x!="noimg"))

def category_markup(body,lang,data,records):
    main=lhtml.fromstring(body)
    prepare_cards(main,lang,data,records,category=True)
    return lhtml.tostring(main,encoding="unicode",method="html")

def product_markup(body,record,data,locale,records):
    main=lhtml.fromstring(body);lang=record["lang"];key=record["key"];rec=data[key];labels=locale[lang];name=record["name"]
    replace_text(first(main,'./section['+cls("hero")+']//h1'),name)
    detail=first(main,'.//*['+cls("detail")+']')
    detail.set("class",(" ".join(dict.fromkeys(detail.get("class","").split()+["liquid-detail"]))))
    pack=first(detail,'.//*['+cls("pack")+']');copy=first(detail,'.//*['+cls("copy")+']')
    replace_text(first(pack,'./h2'),name)
    frames=pack.xpath('./div['+cls("frame")+']')
    if not frames:
        frame=etree.Element("div",{"class":"frame"})
        offer=pack.xpath('./a['+cls("offer")+']')
        pack.insert(pack.index(offer[0]) if offer else len(pack),frame)
    else:frame=frames[0]
    imgs=frame.xpath('./img')
    if not imgs:imgs=[etree.SubElement(frame,"img")]
    image_attrs(imgs[0],key,name,eager=True)
    crumb=first(main,'.//*['+cls("crumb")+']');links=crumb.xpath('./a')
    assert len(links)==2,(record["id"],len(links))
    links[0].set("href",record["products"]);links[0].set("data-bk-public-route",record["products_id"])
    links[1].set("href",record["parent"]);links[1].set("data-bk-public-route",record["category_id"])
    replace_text(links[1],record["category_label"]);links[1].tail=" › "+name
    for child in list(copy):copy.remove(child)
    copy.text=None
    def add(parent,tag,text=None,**attrs):
        el=etree.SubElement(parent,tag,attrs)
        if text is not None:el.text=text
        return el
    add(copy,"h2",name)
    desc=add(copy,"div",**{"class":"word-description"});add(desc,"h3",labels["benefits"]);add(desc,"p",rec["benefits"][lang])
    add(copy,"h3",labels["composition"]);table=add(copy,"table")
    head=add(add(table,"thead"),"tr");add(head,"th",labels["ingredient"],scope="col");add(head,"th",labels["amount"],scope="col")
    tbody=add(table,"tbody")
    for row in rec["composition"]:
        tr=add(tbody,"tr");add(tr,"td",row[{"en":0,"tr":1,"ar":2}[lang]]);add(tr,"td",row[3],dir="ltr")
    for heading,text in [("dosage",rec["dosage"][lang]),("warning",labels["warn"]),("storage",labels["store"])]:
        add(copy,"h3",labels[heading]);add(copy,"p",text)
    add(copy,"p",labels["source"]+" · "+str(rec["page"]),**{"class":"bk-catalog-source"})
    prepare_cards(main,lang,data,records,category=False)
    return lhtml.tostring(main,encoding="unicode",method="html")
