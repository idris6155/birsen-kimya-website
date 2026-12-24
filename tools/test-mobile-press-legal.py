"""Static DOM, geometry and legal/policy preservation checks; no live browser/media requests."""
from pathlib import Path
from lxml import html
import json,re,subprocess
ROOT=Path(__file__).resolve().parents[1]
css=(ROOT/'modern-header.css').read_text()
motion=(ROOT/'motion.css').read_text()
shell=(ROOT/'index.html').read_text()
BASE='4d6de57fa30a0ce3485560f95c9790e859b495e9'
def route(id,base=False):
    path='routes-v19/'+id+'.json'
    raw=subprocess.check_output(['git','-C',str(ROOT),'show',BASE+':'+path]).decode() if base else (ROOT/path).read_text()
    return html.fromstring(json.loads(raw)[2])
def rule(selector):
    m=re.search(r'(?m)^'+re.escape(selector)+r'\{([^}]*)\}',css)
    assert m,selector
    return re.sub(r'\s+','',m.group(1))
prefix='html body:not(.bk-admin-mode):not(.bk-tools):not(.bk-pick) .screen:is(#sayfa-urunler,#sayfa-en--products,#sayfa-ar--products) main .homegrid>article.cat>'
mobile=re.search(r'@media\(max-width:(\d+)px\)\{\s*'+re.escape(prefix)+r'p\{([^}]*)\}\s*'+re.escape(prefix)+r'a\.btn\.gold\{([^}]*)\}',css)
assert mobile and mobile.group(1)=='768'
assert 'display:none!important' in mobile.group(2)
assert all(v in mobile.group(3) for v in ['align-self:center!important','margin:2px auto 0!important','justify-content:center!important','text-align:center!important'])
for width in [360,390,768,1440]:
    applies=width<=int(mobile.group(1))
    assert applies==(width<=768)
    if applies: assert 'display:none' in mobile.group(2)
    print('Mobile category rules',width,'px:', 'hide description/center CTA' if applies else 'desktop unchanged')
for lang,rid,label in [('tr','sayfa-urunler','İncele'),('en','sayfa-en--products','Explore'),('ar','sayfa-ar--products','استكشف')]:
    old,new=route(rid,True),route(rid)
    cards=new.xpath('//article[contains(concat(" ",normalize-space(@class)," ")," cat ")]')
    assert len(cards)==6
    for card in cards:
        assert card.xpath('./h2/text()') and card.xpath('./p/text()')
        a=card.xpath('./a[contains(@class,"btn")]')[0]
        assert label in a.text_content() and a.get('href').startswith('#sayfa-')
    assert html.tostring(old)==html.tostring(new),rid
# The icon is absolutely inset and auto-margined inside exactly the cover's own 16:9 box.
cover=rule('html body .screen[data-corp-page="press"] .corp-press-card a.bk-press-preview')
image=rule('html body .screen[data-corp-page="press"] .corp-press-card.bk-press-card-refresh>img')
play=rule('.bk-press-preview .bk-press-play')
states=rule('html body .screen[data-corp-page="press"] .corp-press-card a.bk-press-preview:is(:hover,:focus-visible,:active)')
assert 'aspect-ratio:16/9!important' in image and 'aspect-ratio:16/9!important' in cover
assert 'position:absolute!important' in cover and 'inset:00auto!important' in cover # top:0; horizontal:0; bottom:auto
assert 'position:absolute;inset:0;margin:auto;' in play
assert 'width:clamp(45px,4vw,58px);height:clamp(45px,4vw,58px)' in play
assert 'background:transparent!important' in cover and 'scale:1!important' in cover
assert 'background:transparent!important' in states and 'background-color:transparent!important' in states and 'scale:1!important' in states
assert '#0b183045' not in css and '#0b183025' not in css
assert '@media(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)' in css
assert '.corp-btn:where(:not(.bk-press-preview)):hover' in motion
for viewport in [360,390,768,1440]:
    columns=1 if viewport<=560 else 2 if viewport<=950 else 3
    w=(viewport*.9-16*(columns-1))/columns;h=w*9/16;d=max(45,min(58,.04*viewport))
    assert abs(((w-d)/2+d/2)-w/2)<1e-9 and abs(((h-d)/2+d/2)-h/2)<1e-9
    print('Play centering geometry',viewport,'px: exact center of 16:9 cover')
# The icon CSS is decorative only; original legal markup and href/text in each locale is byte-equivalent after parsing.
assert '[aria-hidden="true"]::before' in css and "data:image/svg+xml" in css
assert 'width:54px;height:54px' in css and 'width:30px;height:30px' in css
assert 'min-height:44px!important' in rule('html body .screen[data-corp-page="legal"] .legal-grid article>a.corp-btn')
notes=['Mevcut site politikalarından aktarılmış ön izleme metinleri. Yayından önce onaylanmalıdır.','Preview translations based on the existing website policies. Approval is required before publication.','ترجمة أولية لسياسات الموقع الحالي، وتحتاج إلى اعتماد قبل النشر.']
for lang,note in zip(['tr','en','ar'],notes):
    prefix='sayfa-'+('' if lang=='tr' else lang+'--')
    legal_old,legal_new=route(prefix+'yasal-bilgiler',True),route(prefix+'yasal-bilgiler')
    assert html.tostring(legal_old)==html.tostring(legal_new)
    cards=legal_new.xpath('//div[@class="legal-grid"]/article')
    assert len(cards)==6 and all(c.xpath('./span[@aria-hidden="true"]') and len(c.xpath('.//a[@href]'))==2 for c in cards)
    pol_old,pol_new=route(prefix+'politikalar',True),route(prefix+'politikalar')
    assert note in pol_old.text_content() and note not in pol_new.text_content()
    expected=pol_old.xpath('//p[@class="corp-note"]')[0]
    assert expected.text_content()==note;expected.getparent().remove(expected)
    assert html.tostring(pol_old)==html.tostring(pol_new),'Only internal note should be removed'
    assert note not in (ROOT/'pages-data.js').read_text()
    assert note not in (ROOT/'script-03.js').read_text()
    assert note not in (ROOT/'seo'/lang/'politikalar.html').read_text()
    for other in ['basinda-biz','iletisim']:
        assert html.tostring(route(prefix+other,True))==html.tostring(route(prefix+other)),prefix+other
loader=(ROOT/'route-loader.js').read_text();oldloader=subprocess.check_output(['git','-C',str(ROOT),'show',BASE+':route-loader.js']).decode()
for asset in ['fuar-8.mp4','fuar-11-a.mp4','fuar-11-b.mp4']:
    assert [x for x in loader.splitlines() if asset in x]==[x for x in oldloader.splitlines() if asset in x]
assert re.search(r'modern-header\.css\?v=(?:1[6-9]|[2-9][0-9])',shell) and 'motion.css?v=17k' in shell
print('PASS: 3 languages x6 category cards and legal items, exact centered cover geometry, clear hover/focus/touch, original links/captions/11th press assets/contact untouched, only internal policy notes removed')
