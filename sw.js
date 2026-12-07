const C='ao134';
const ASSETS=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','lib/docx.js','lib/pdf.min.mjs','lib/pdf.worker.min.mjs'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.all(ASSETS.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// cache-first: works instantly offline (and on slow/filtered networks); refreshes in background when online
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!='GET')return;
  const u=new URL(r.url);if(u.origin!=location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(C);
    const nav=r.mode=='navigate';
    let hit=await c.match(r,{ignoreSearch:true});
    if(!hit&&nav)hit=await c.match('index.html');
    const net=fetch(r).then(n=>{if(n&&n.ok&&!u.search&&!nav)c.put(r,n.clone());if(n&&n.ok&&nav&&!u.search)c.put('index.html',n.clone());return n}).catch(()=>null);
    if(hit){e.waitUntil(net);return hit}
    const n=await net;return n||new Response('آفلاین هستید و این فایل هنوز ذخیره نشده است.',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}});
  })())});
