const C='ao135';
const ASSETS=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','lib/docx.js','lib/pdf.min.mjs','lib/pdf.worker.min.mjs'];
async function ensure(c){for(let t=0;t<3;t++){const miss=[];for(const u of ASSETS){if(!(await c.match(u)))miss.push(u)}if(!miss.length)return;await Promise.all(miss.map(u=>fetch(new Request(u,{cache:'reload'})).then(r=>r.ok?c.put(u,r):0).catch(()=>{})))}}
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>ensure(c)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()).then(()=>caches.open(C)).then(ensure)));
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
    if(nav)e.waitUntil(caches.open(C).then(ensure));
    if(hit){e.waitUntil(net);return hit}
    const n=await net;return n||new Response('آفلاین هستید و این فایل هنوز ذخیره نشده است.',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}});
  })())});
