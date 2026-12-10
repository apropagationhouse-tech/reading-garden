/* Keeps the app working offline. Asks the network first, so new versions arrive by themselves. */
const V='garden-8371b9e9fc',F=["index.html", "style.css", "app.js", "cloud.js", "config.js", "manifest.webmanifest", "supabase.js", "astronomy.js", "barlow-condensed-latin-600-normal.woff2", "barlow-latin-400-normal.woff2", "barlow-latin-500-normal.woff2", "barlow-latin-600-normal.woff2", "barlow-latin-700-normal.woff2", "marcellus-latin-400-normal.woff2", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(['./',...F].map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x.startsWith('garden-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const net=fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(k=>k.put(u.origin+u.pathname,c))}return r});
 const hit=()=>caches.match(u.origin+u.pathname);
 e.respondWith(/\.woff2$|\.png$|supabase\.js$|astronomy\.js$/.test(u.pathname)?hit().then(h=>h||net):Promise.race([net,new Promise((_,x)=>setTimeout(x,3500))]).catch(()=>hit().then(h=>h||net)))});
