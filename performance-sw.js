// Scope-specific, versioned public asset cache. HTML and authenticated/API traffic remain network-only.
const NAME='birsen-public-assets-33',PREFIX='birsen-public-assets-';
const base=new URL(self.registration.scope).pathname;
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==NAME)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==self.location.origin||!u.pathname.startsWith(base)||r.mode==='navigate'||r.headers.has('Range'))return;
 const p=u.pathname.slice(base.length);
 const versioned=/^(site\.css|motion\.css|enhance\.css|script-(?:00|01|02|03|04)\.js|motion\.js|route-shared\.js|route-loader\.js|liquid-catalogue\.js|pages-data\.js|public-(?:enhance|site-check|analytics)\.js|search-(?:tr|en|ar)\.js)$/.test(p)&&u.searchParams.has('v');
 const immutable=/^assets\/(?:[0-9a-f]{20}\.(?:webp|png|svg|jpg|gif)|factory-fast-(?:mobile|desktop)\.webp|catalogue-qr\.png|liquid-[a-z0-9-]+\.webp|raw-material-atlas\.webp)$/.test(p);
 const route=/^routes-v19\/sayfa-[a-z0-9-]+\.json$/.test(p);if(!versioned&&!immutable&&!route)return;
 e.respondWith((async()=>{const c=await caches.open(NAME),cached=await c.match(r);if(cached)return cached;const res=await fetch(r);if(res.ok&&res.type==='basic')await c.put(r,res.clone());return res})());
});
