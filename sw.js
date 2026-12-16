/* 離線用：有網就一定攞最新版，冇網先用返上次儲存嘅版本。唔會儲存任何健康資料 */
const C="anyaohe-v11",FILES=["./","gemini/","css/app.css","manifest.webmanifest","icons/icon-192.png","js/data.js","js/core.js","js/i18n.js","js/ai.js","js/rules.js","js/diet.js","js/dose.js","js/home.js","js/meds.js","js/setup.js","js/calendar.js","js/care.js","js/help.js","js/boot.js"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(K=>Promise.all(K.filter(k=>k.startsWith("anyaohe-")&&k!=C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!="GET"||u.origin!=location.origin||!u.pathname.startsWith(new URL("./",location).pathname))return;
e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok&&!u.pathname.includes("pillbox")){const k=r.clone();caches.open(C).then(c=>c.put(u.origin+u.pathname,k))}return r}).catch(()=>caches.match(u.origin+u.pathname).then(r=>r||Response.error())))});
