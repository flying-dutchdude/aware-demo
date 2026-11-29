/* Aware demo service worker: offline app shell, libraries, fonts and map data */
const SHELL='aware-shell-v1',RUN='aware-run-v1',TILES='aware-tiles-v1';
const PRE=['./','index.html','manifest.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png',
 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js','https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css',
 'https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/dist/topojson-client.min.js','https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json',
 'https://fonts.googleapis.com/css2?family=Epilogue:wght@400;500;600;700;800&family=Manrope:wght@200;300;400;500;600;700;800&display=swap',
 'https://tiles.openfreemap.org/styles/dark'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(SHELL).then(c=>Promise.all(PRE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>![SHELL,RUN,TILES].includes(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const STATIC=/^https:\/\/(unpkg\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com|tiles\.openfreemap\.org)\//;
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=r.url;
 if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(SHELL).then(x=>x.put('index.html',c));return res}).catch(()=>caches.match('index.html').then(m=>m||caches.match('./'))));return}
 if(STATIC.test(u)||u.startsWith(self.location.origin)){const tile=/\/planet\/|\.pbf/.test(u);e.respondWith(caches.match(r).then(hit=>{if(hit&&tile)return hit;const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(tile?TILES:RUN).then(x=>x.put(r,c))}return res}).catch(()=>hit);return hit||net}));return}
 e.respondWith(fetch(r).catch(()=>caches.match(r).then(m=>m||new Response('',{status:503}))))});
