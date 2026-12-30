import json, re, html as h, os, gzip, argparse
from pathlib import Path
from lxml import html, etree
root=Path('.')
parser=argparse.ArgumentParser();parser.add_argument('--published-edits',type=Path,help='Public content edits JSON exported from the website publication record. Never provide private records.');args=parser.parse_args();published=json.loads(args.published_edits.read_text()) if args.published_edits else {}
raw=(root/'pages-data.js').read_text()
shared, records=json.JSONDecoder().raw_decode(raw[raw.index('=')+1:])[0]
index=(root/'index.html').read_text()
doc=html.fromstring(index)
screens=doc.xpath('//section[contains(concat(" ",normalize-space(@class)," ")," screen ")]')
defs={s.get('id'):dict(s.attrib) for s in screens}
lg={k:d['lang'] for k,d in defs.items()}
home=next(s for s in screens if s.get('id')=='sayfa-giris')
home_inner=''.join(etree.tostring(child,encoding='unicode',method='html') for child in home)
# Actual source data for all routes.
def full(k):
 if k=='sayfa-giris':return home_inner
 a,links,b,f=records[k]
 it=iter(links)
 return re.sub(r'#BKLANG',lambda _: '#'+next(it),shared[a].replace('BKID-nav',k+'-nav'))+b+shared[f]
def compact(o):return json.dumps(o,ensure_ascii=False,separators=(',',':')).replace('</script','<\\/script')
def tx(e):return ' '.join(e.text_content().split())
def one(x,expr):return next(iter(x.xpath(expr)),None)
def cls(c):return f'contains(concat(" ",normalize-space(@class)," ")," {c} ")'
def shorten(s,n=155):return (s[:n-1].rsplit(' ',1)[0]+'…') if len(s)>n else s
langs=['tr','en','ar']
cat_ids=[
 ['sayfa-category--kanatli-yem-katki','sayfa-en--category--poultry-feed-additives','sayfa-ar--category--poultry-feed-additives'],
 ['sayfa-category--balik-yem-katki','sayfa-en--category--fish-feed-additives','sayfa-ar--category--fish-feed-additives'],
 ['sayfa-category--buyukbas-kucukbas-yem-katki','sayfa-en--category--ruminant-feed-additives','sayfa-ar--category--ruminant-feed-additives'],
 ['sayfa-category--liquid','sayfa-en--category--liquid','sayfa-ar--category--liquid'],
 ['sayfa-category--diger-yem-katki','sayfa-en--category--other-feed-additives','sayfa-ar--category--other-feed-additives'],
 ['sayfa-category--ham-maddeler','sayfa-en--category--raw-materials','sayfa-ar--category--raw-materials']]
members={}
for i,ids in enumerate(cat_ids):
 for id in ids:
  d=html.fragment_fromstring(full(id),create_parent='div')
  for a in d.xpath(f'.//*[{cls("card")}]//a[starts-with(@href,"#sayfa-")]'):
   members.setdefault(a.get('href')[1:],[]).append(i)
for k in members:members[k]=sorted(set(members[k]),key=lambda i:(i!=3,i))
# Sources are public catalogue assets already used on the draft.
def js_obj(filename,name):
 s=(root/filename).read_text()
 m=re.search(r'const '+name+r'\s*=\s*',s)
 return json.JSONDecoder().raw_decode(s[m.end():])[0]
assets=js_obj('script-03.js','corpAssets')
packages=js_obj('script-02.js','packageAssets')
shared_images=js_obj('script-04.js','sharedSiteImages')
meta={}; product={l:[] for l in langs}; bodies={}
for k,d in defs.items():
 lang=d['lang']; src=full(k); x=html.fragment_fromstring(src,create_parent='div'); bodies[k]=x
 main=one(x,'.//main')
 edited=published.get(k,{})
 if main is not None and edited.get('fields'):
  isproduct=one(x,f'.//*[{cls("detail")}]') is not None
  sel=f'.//*[{cls("detail")}]//*[{cls("copy")}]//*[self::h3 or self::h4 or self::p]' if isproduct else './/main//*[self::h1 or self::h2 or self::h3 or self::p]'
  excluded={'corp-form','corp-book','corp-note','form-status','consent'}
  fields=[v for v in x.xpath(sel) if tx(v) and not v.xpath('.//a|.//button|.//input|.//select') and (isproduct or not any(excluded.intersection((p.get('class') or '').split()) for p in [v,*v.iterancestors()]))]
  for i,val in edited['fields'].items():
   if str(i).isdigit() and 0<=int(i)<len(fields) and isinstance(val,str) and val.strip():
    v=fields[int(i)]
    for child in list(v):v.remove(child)
    v.text=val
 h1=one(x,'.//h1');title=tx(h1) if h1 is not None else k
 detail=one(x,f'.//*[{cls("detail")}]'); category=members.get(k,[])
 links=[a.get('href','')[1:] for a in x.xpath(f'.//*[{cls("langs")}]//a[starts-with(@href,"#sayfa-")]')]
 if len(links)!=3:links=[k]
 slug=k.removeprefix('sayfa-').removeprefix(lang+'--').replace('--','/')
 if k in ['sayfa-giris','sayfa-en--home','sayfa-ar--home']:slug='home'
 # one path per page; hyphens preserve product IDs.
 path=f'seo/{lang}/{slug.replace("/","--")}.html'
 paragraph=one(x,f'.//*[{cls("word-description")}]//p | .//*[{cls("seo-copy")}]//p | .//*[{cls("copy")}]//p | .//main//p')
 description=shorten(tx(paragraph)) if paragraph is not None and tx(paragraph) else title+' | Birsen Kimya'
 if detail is not None:
  category=category or [i for i,ids in enumerate(cat_ids) if any(a.get('href','')[1:] in ids for a in x.xpath(f'.//*[{cls("crumb")}]//a'))]
  img=one(detail,'.//img'); imgkey=img.get('data-img','') if img is not None else ''; image=packages.get(imgkey,img.get('src','') if img is not None else '')
  product[lang].append([k,title,category,shorten(tx(main),450),image])
 meta[k]={'lang':lang,'title':title,'path':path,'peers':links,'cat':category,'product':detail is not None,'desc':description}
# use real language peers and clean descriptions; distinguish ambiguously named products with category.
for k,m in meta.items():
 if m['product']:
  categories=m['cat']
  if categories:
   m['title']+=' · '+meta[cat_ids[categories[0]][langs.index(m['lang'])]]['title']
assert len(meta)==255 and len({m['path'] for m in meta.values()})==255
# Separate lightweight public search indices; never include administration code or configuration.
for lang in langs:
 (root/f'search-{lang}.js').write_text('bkPublicSearchRegister('+compact(lang)+','+compact(product[lang])+');\n')
# create clean, crawlable, fully rendered static entry documents. The full CMS is available as before via the interactive site.
base='https://idris6155.github.io/birsen-kimya-website/'
def tag(s):return h.escape(str(s),quote=True)
def headmeta(k):
 m=meta[k]; out=f'<title>{tag(m["title"])} | Birsen Kimya</title><meta name="description" content="{tag(m["desc"])}"><link rel="canonical" href="{base+m["path"]}"><meta property="og:title" content="{tag(m["title"])} | Birsen Kimya"><meta property="og:description" content="{tag(m["desc"])}"><meta property="og:url" content="{base+m["path"]}"><meta property="og:type" content="website"><meta property="og:image" content="{base}assets/factory-fast-desktop.webp">'
 for peer in m['peers']:
  if peer in meta:out+=f'<link rel="alternate" hreflang="{meta[peer]["lang"]}" href="{base+meta[peer]["path"]}">'
 # organization / product name only, no invented prices or certifications
 structured={'@context':'https://schema.org','@type':'Product' if m['product'] else 'WebPage','name':m['title'],'description':m['desc'],'url':base+m['path'],'inLanguage':m['lang']}
 if m['product']:structured['brand']={'@type':'Brand','name':'Birsen Kimya'}
 else:structured['publisher']={'@type':'Organization','name':'Birsen Kimya','url':base}
 return out+'<script type="application/ld+json">'+compact(structured)+'</script>'
# Static snapshots have the same source content, existing CSS, genuine links. Interactive controls are activated by the original app via an explicit link.
for k,m in meta.items():
 x=bodies[k]; lang=m['lang']; loc=langs.index(lang)
 for a in x.xpath('.//a[starts-with(@href,"#sayfa-")]'):
  dest=a.get('href')[1:]
  if dest in meta:a.set('href',meta[dest]['path'])
 for im in x.xpath('.//img'):
  candidates=[assets.get(im.get('data-corp-asset','')),packages.get(im.get('data-img','')),shared_images.get(im.get('data-shared-src',''))]
  for p in candidates:
   if p:im.set('src',p);break
  im.set('decoding','async')
  if im.get('loading') is None:im.set('loading','lazy')
 for el in x.xpath('.//*[@data-corp-bg]'):
  p=assets.get(el.get('data-corp-bg'))
  if p:el.set('style','background-image:url('+p+')')
 # Keep static pages usable without nonfunctional dynamic controls.
 for form in x.xpath('.//form'):
  p=html.Element('p');a=html.Element('a',href='./#'+k,**{'class':'corp-btn'});a.text=['Formu aç','Open form','فتح النموذج'][loc];p.append(a);form.getparent().replace(form,p)
 for control in x.xpath(f'.//*[{cls("book-controls")}]'):
  a=html.Element('a',href='./#'+k,**{'class':'corp-btn'});a.text=['Kataloğu aç','Open catalog','فتح الكتالوج'][loc];control.getparent().replace(control,a)
 for btn in x.xpath('.//*[@data-bk-step] | .//*[contains(@class,"mob")]'):
  if btn.getparent() is not None:btn.getparent().remove(btn)
 # Keep the mobile navigation available with native details, and linked dynamic entry obvious.
 sec=etree.Element('section',**defs[k]);sec.set('style','display:block!important');sec.set('id',k)
 for child in list(x):sec.append(child)
 go=['Etkileşimli siteyi aç','Open interactive website','فتح الموقع التفاعلي'][loc]
 body=etree.tostring(sec,encoding='unicode',method='html')
 # use same source CSS; explicit small nav fallback with real links for mobile.
 nav=''.join(f'<a href="{tag(meta[key]["path"])}">{tag(meta[key]["title"])}</a>' for key in [ ['sayfa-giris','sayfa-en--home','sayfa-ar--home'][loc], ['sayfa-urunler','sayfa-en--products','sayfa-ar--products'][loc], ['sayfa-katalog','sayfa-en--katalog','sayfa-ar--katalog'][loc], ['sayfa-iletisim','sayfa-en--iletisim','sayfa-ar--iletisim'][loc] ])
 out='<!doctype html><html lang="'+lang+'" dir="'+('rtl' if lang=='ar' else 'ltr')+'"><head><meta charset="utf-8"><meta name="color-scheme" content="only light"><style>:root{color-scheme:only light!important}</style><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><base href="../../">'+headmeta(k)+'<link rel="stylesheet" href="site.css?v=17b"><link rel="stylesheet" href="motion.css?v=17f"><link rel="stylesheet" href="enhance.css?v=18"><style>.bk-seo-nav{display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:12px 4vw;background:#edf4fa;color:#082b65}.bk-seo-nav a{font-weight:600;color:inherit}.bk-seo-nav a:last-child{margin-inline-start:auto}.screen{display:block!important}.screen .head .menu{display:flex}@media(max-width:850px){.screen .head .menu{display:none!important}.bk-seo-nav{font-size:13px}}</style></head><body><nav class="bk-seo-nav">'+nav+'<a href="./#'+k+'">'+go+' ↗</a></nav>'+body+'</body></html>'
 p=root/m['path'];p.parent.mkdir(parents=True,exist_ok=True);p.write_text(out)
# Draft sitemap: all real clean URLs; blocking robots remains intentionally until release.
xml=['<?xml version="1.0" encoding="UTF-8"?>','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
for k,m in meta.items():
 xml.append('<url><loc>'+base+m['path']+'</loc>'+''.join('<xhtml:link rel="alternate" hreflang="'+meta[p]['lang']+'" href="'+base+meta[p]['path']+'"/>' for p in m['peers'] if p in meta)+'</url>')
xml.append('</urlset>');(root/'sitemap.xml').write_text('\n'.join(xml))
print('Pages',len(meta),'products', {l:len(product[l]) for l in langs},'SEO bytes',sum(p.stat().st_size for p in (root/'seo').rglob('*.html')))
