"""Stable document identifiers and localization of existing legal links."""
import re
ORIGIN='https://birsenkimya.com'
SLUGS=('kvkk','calisan-adayi-acik-riza-metni','calisan-adayi-aydinlatma-metni','gizlilik-ve-guvenlik','kullanim-sartlari-2','cerez-politikasi')
LANGS=('tr','en','ar')
def path(lang,slug):
    assert lang in LANGS and slug in SLUGS
    return ('/' if lang=='tr' else '/'+lang+'/')+slug+'/'
def localize_links(markup,lang):
    # Exact hosted document anchors only; keep the same document ID and every other href.
    return re.sub(r'href="https://birsenkimya\.com/(?:en/|ar/)?('+('|'.join(SLUGS))+r')/"',
                  lambda m:'href="'+ORIGIN+path(lang,m.group(1))+'"',markup)
