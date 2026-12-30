"""Render eighteen direct legal-document URLs from the localized modal source (noindex)."""
from pathlib import Path
import json,html
from legal_locales import ORIGIN,SLUGS,LANGS,path
ROOT=Path(__file__).resolve().parents[1]
TITLES={
 'kvkk':'KVKK Aydınlatma Metni',
 'calisan-adayi-acik-riza-metni':'Çalışan Adayı Açık Rıza Metni',
 'calisan-adayi-aydinlatma-metni':'Çalışan Adayı Aydınlatma Metni',
 'gizlilik-ve-guvenlik':'Gizlilik ve Güvenlik',
 'kullanim-sartlari-2':'Kullanım Sözleşmesi',
 'cerez-politikasi':'Çerez Politikası',
}
NAV={
 'tr':{'home':'Ana Sayfa','legal':'Yasal Bilgiler','back':'Yasal Bilgilere Dön','nav':'Yasal belge gezinme','languages':'Belge dili','brand':'Birsen Kimya'},
 'en':{'home':'Home','legal':'Legal Information','back':'Back to Legal Information','nav':'Legal document navigation','languages':'Document language','brand':'Birsen Kimya','note':'Translations are provided for reference. See the original Turkish text for the official wording.'},
 'ar':{'home':'الرئيسية','legal':'المعلومات القانونية','back':'العودة إلى المعلومات القانونية','nav':'التنقل في المستندات القانونية','languages':'لغة المستند','brand':'بيرسن كيميا','note':'الترجمات للاطلاع فقط. يرجى الرجوع إلى النص التركي الأصلي للصيغة الرسمية.'},
}
LANG_NAMES={'tr':'Türkçe','en':'English','ar':'العربية'}
def load():
    raw=(ROOT/'legal.js').read_text()
    assert raw.startswith('const bkLegal=')
    data=json.loads(raw[len('const bkLegal='):].rstrip(';\n'))
    assert list(data)==list(TITLES)
    return data
def documents():
    result={'tr':{slug:{'title':TITLES[slug],'body':body} for slug,body in load().items()}}
    translations=json.loads((ROOT/'legal-translations.json').read_text())
    assert set(translations)=={'en','ar'}
    for lang in ('en','ar'):
        assert set(translations[lang])==set(SLUGS)
        assert all(set(v)=={'title','body'} and all(isinstance(t,str) and t for t in v.values()) for v in translations[lang].values())
        result[lang]=translations[lang]
    return result
def build():
    for lang,docs in documents().items():
        nav=NAV[lang]
        home='/' if lang=='tr' else '/'+lang+'/'
        back=home+'#sayfa-'+('' if lang=='tr' else lang+'--')+'yasal-bilgiler'
        direction='rtl' if lang=='ar' else 'ltr'
        for slug,doc in docs.items():
            title=html.escape(doc['title']);body=doc['body']
            switches=''.join('<a href="'+path(l,slug)+'" lang="'+l+'" hreflang="'+l+'"'+(' aria-current="page"' if l==lang else '')+'>'+LANG_NAMES[l]+'</a>' for l in LANGS)
            note=('<p class="legal-note">'+nav['note']+' <a href="'+path('tr',slug)+'" lang="tr" hreflang="tr">Türkçe</a></p>') if 'note' in nav else ''
            page=f'''<!doctype html>
<html lang="{lang}" dir="{direction}">
<head>
  <meta charset="utf-8">
  <meta name="color-scheme" content="only light"><style>:root{{color-scheme:only light!important}}</style>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,follow">
  <title>{title} | {nav['brand']}</title>
  <link rel="canonical" href="{ORIGIN}{path(lang,slug)}">
  <link rel="stylesheet" href="/legal-page.css?v=2">
  <link rel="icon" href="/favicon.ico">
  <script defer src="/language-scroll.js?v=1"></script>
</head>
<body>
  <header class="legal-header">
    <a href="{home}" class="legal-brand"><img src="/assets/birsen-kimya-logo-hd.webp" alt="{nav['brand']}" width="156" height="84"></a>
    <nav aria-label="{nav['nav']}"><a href="{home}">{nav['home']}</a><a href="{back}">{nav['legal']}</a></nav>
  </header>
  <main class="legal-main" id="main">
    <nav class="legal-languages" aria-label="{nav['languages']}">{switches}</nav>
    <h1>{title}</h1>
{note}
    <article id="legal-document" aria-label="{title}">{body}</article>
    <a class="legal-back" href="{back}">{nav['back']}</a>
  </main>
</body>
</html>
'''
            target=ROOT/path(lang,slug).strip('/')/'index.html'
            target.parent.mkdir(parents=True,exist_ok=True)
            target.write_text(page)
if __name__=='__main__':
    build()
