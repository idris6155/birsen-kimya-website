from pathlib import Path
import base64, hashlib, io, re, zipfile
root = Path('.')
parts = sorted((root/'transfer').glob('part-*.txt'))
if not parts:
    assert (root/'index.html').stat().st_size > 1000000
    print('Already extracted')
    raise SystemExit(0)
assert [p.name for p in parts] == [f'part-{i:03}.txt' for i in range(15)]
data = b''.join(base64.b64decode(p.read_text().strip(), validate=True) for p in parts)
assert len(data) == 8787374
assert hashlib.sha256(data).hexdigest() == 'c26e133c80db282cc3ad300a3c8e7ea03a390a8e7ea85d06b8c150a5ff2750b6'
with zipfile.ZipFile(io.BytesIO(data)) as z:
    assert len(z.namelist()) == 171 and z.testzip() is None
    for name in z.namelist():
        assert re.fullmatch(r'(?:assets/[A-Za-z0-9_.-]+|[A-Za-z0-9_.-]+)',name) and '..' not in name
        path=root/name
        path.parent.mkdir(parents=True,exist_ok=True)
        path.write_bytes(z.read(name))
# Backward-compatible migration from the old service-worker preview.
(root/'preview').mkdir(exist_ok=True)
(root/'preview/index.html').write_text('<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><title>Birsen Kimya</title><script>location.replace("../"+location.hash)</script><a href="../">Birsen Kimya</a>',encoding='utf-8')
(root/'preview/yonetim.html').write_text('<!doctype html><meta charset="utf-8"><script>location.replace("../yonetim.html")</script><a href="../yonetim.html">Site yönetimi</a>',encoding='utf-8')
(root/'preview-sw.js').write_text("""self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));self.addEventListener('activate',e=>e.waitUntil((async()=>{await caches.delete('birsen-v4-preview-1');await self.clients.claim();})()));self.addEventListener('fetch',e=>{if(e.request.mode==='navigate'&&new URL(e.request.url).pathname.startsWith(new URL('preview/',self.registration.scope).pathname)){const target=new URL(e.request.url).pathname.endsWith('yonetim.html')?'yonetim.html':'';e.respondWith(Response.redirect(new URL(target,self.registration.scope),302));}});""",encoding='utf-8')
for p in parts:p.unlink()
(root/'transfer').rmdir()
def replace(path, old, new):
    p=root/path
    s=p.read_text(encoding='utf-8')
    assert old in s, f'Patch not found: {path}'
    p.write_text(s.replace(old,new,1),encoding='utf-8')
replace('script-04.js','i.src!==sharedSiteImages[i.dataset.sharedSrc]','i.getAttribute("src")!==sharedSiteImages[i.dataset.sharedSrc]')
# Render the public page immediately rather than blocking on the cloud API.
replace('script-06.js',"state=fresh();shortcut.hidden=true;shortcut.style.display='none';try{await loadPublication();","state=fresh();shortcut.hidden=true;shortcut.style.display='none';showRoute();try{await loadPublication();")
# Keep dynamically added product pages before the default home screen.
replace('script-06.js','document.body.insertBefore(el,admin);','document.body.insertBefore(el,pageId(home.tr)||admin);')
# Ensure exactly one active screen even when a new item changes DOM order.
with (root/'style-24.css').open('a',encoding='utf-8') as f:
    f.write('\nbody:has(.screen:target) .screen:not(:target){display:none!important}body.bk-admin-mode .screen{display:none!important}\n')
# Remove old cache only, without touching any other projects on github.io.
replace('index.html','</head>',"""<script>(async()=>{try{if('serviceWorker' in navigator){const scope=new URL('./',location.href).href;for(const r of await navigator.serviceWorker.getRegistrations())if(r.scope===scope&&[r.active,r.waiting,r.installing].some(w=>w?.scriptURL===new URL('preview-sw.js',scope).href))await r.unregister();}if('caches' in window)await caches.delete('birsen-v4-preview-1');}catch{}})();</script></head>""")
(root/'README.md').write_text('# Birsen Kimya | Kurumsal V4\n\nStatic HTML/CSS/JS website. Root is the Pages publishing directory. Supabase handles published content and authorized editors. This is a test site; noindex and robots restrictions remain until launch.\n\nSite: index.html. Management: yonetim.html. No private API keys, passwords or trade records belong in this repository.\n',encoding='utf-8')
assert (root/'index.html').stat().st_size > 1000000
print('Verified and extracted 171 files; applied compatibility fixes.')
