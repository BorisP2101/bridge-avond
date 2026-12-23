/* Bridge-avond: offline werken. De pagina eerst van het netwerk (altijd de nieuwste), anders uit de cache. */
const C='bridge-avond-v1',CORE=['./','./index.html','./manifest.webmanifest','./icon.svg','./icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 if(u.hostname.endsWith('supabase.co'))return;
 const keep=u.origin===location.origin||u.hostname==='cdn.jsdelivr.net'||u.hostname.endsWith('googleapis.com')||u.hostname.endsWith('gstatic.com');if(!keep)return;
 if(u.origin===location.origin){e.respondWith(fetch(r).then(x=>{if(x.ok){const y=x.clone();caches.open(C).then(c=>c.put(r,y));}return x;}).catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||caches.match('./index.html'))));return;}
 e.respondWith(caches.match(r).then(x=>x||fetch(r).then(y=>{if(y.ok||y.type==='opaque'){const z=y.clone();caches.open(C).then(c=>c.put(r,z));}return y;})));});
