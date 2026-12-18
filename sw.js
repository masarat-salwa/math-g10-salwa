const CACHE='math-ma101-v7';
const CORE=['privacy.html', 'privacy.js', 'plan.html', './', 'assets/img/logo.png', 'css/fonts.css', 'css/lesson.css', 'css/style.css', 'fonts/Cairo.ttf', 'fonts/Tajawal-Bold.ttf', 'fonts/Tajawal-Medium.ttf', 'fonts/Tajawal-Regular.ttf', 'index.html', 'js/app.js', 'js/bank.js', 'js/data.js', 'js/data2.js', 'js/games.js', 'js/lab.js', 'js/lesson.js', 'js/mathfmt.js', 'js/mobile-foot.js'];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
if(r.mode==="navigate"){e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r).then(m=>m||caches.match("./"))));return}
if(r.headers.has("range")){e.respondWith(caches.match(r.url).then(m=>{if(m)return m;fetch(r.url).then(res=>{if(res.ok&&res.status===200)caches.open(CACHE).then(c=>c.put(r.url,res))}).catch(()=>{});return fetch(r)}));return}
e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok&&res.status===200){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res})))});
