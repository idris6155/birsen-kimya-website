"""Render the six direct legal-document URLs from the existing modal source, without SEO indexing."""
from pathlib import Path
import json,html
ROOT=Path(__file__).resolve().parents[1]
ORIGIN='https://birsenkimya.com'
TITLES={
 'kvkk':'KVKK Aydınlatma Metni',
 'calisan-adayi-acik-riza-metni':'Çalışan Adayı Açık Rıza Metni',
 'calisan-adayi-aydinlatma-metni':'Çalışan Adayı Aydınlatma Metni',
 'gizlilik-ve-guvenlik':'Gizlilik ve Güvenlik',
 'kullanim-sartlari-2':'Kullanım Sözleşmesi',
 'cerez-politikasi':'Çerez Politikası',
}
def load():
    raw=(ROOT/'legal.js').read_text()
    assert raw.startswith('const bkLegal=')
    data=json.loads(raw[len('const bkLegal='):].rstrip(';\n'))
    assert list(data)==list(TITLES)
    return data
def build():
    for slug,body in load().items():
        title=html.escape(TITLES[slug])
        page=f'''<!doctype html>
<html lang="tr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,follow">
  <title>{title} | Birsen Kimya</title>
  <link rel="canonical" href="{ORIGIN}/{slug}/">
  <link rel="stylesheet" href="/legal-page.css?v=1">
  <link rel="icon" href="/favicon.ico">
</head>
<body>
  <header class="legal-header">
    <a href="/" class="legal-brand"><img src="/assets/birsen-kimya-logo-hd.webp" alt="Birsen Kimya" width="156" height="84"></a>
    <nav aria-label="Yasal belge gezinme"><a href="/">Ana Sayfa</a><a href="/#sayfa-yasal-bilgiler">Yasal Bilgiler</a></nav>
  </header>
  <main class="legal-main" id="main">
    <h1>{title}</h1>
    <article id="legal-document" aria-label="{title}">{body}</article>
    <a class="legal-back" href="/#sayfa-yasal-bilgiler">Yasal Bilgilere Dön</a>
  </main>
</body>
</html>
'''
        path=ROOT/slug/'index.html'
        path.parent.mkdir(parents=True,exist_ok=True)
        path.write_text(page)
if __name__=='__main__':
    build()
