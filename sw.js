/* Edugate service worker. Network first: a bad deploy must never stick in a
   visitor's cache. The cache is only a fallback for offline. Bump V on deploy. */
const V='edu-202612120552';
const ASSET=/\/(assets|portal|docs)\//;
const EXT=/\.(css|js|mjs|png|jpe?g|webp|avif|woff2?|ttf|svg|ico|webmanifest)$/i;

self.addEventListener('install',()=>{self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  const ks=await caches.keys();
  await Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)));
  await self.clients.claim();
})());});

self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==self.location.origin)return;
  const isNav=req.mode==='navigate';
  if(!isNav&&!ASSET.test(url.pathname)&&!EXT.test(url.pathname))return;
  e.respondWith((async()=>{
    const c=await caches.open(V);
    try{
      const r=await fetch(req,isNav?{}:{cache:'no-store'});
      if(r&&r.ok){c.put(req,r.clone());}
      return r;
    }catch(_){
      const hit=await c.match(req);
      if(hit)return hit;
      if(isNav){const f=(await c.match('/portal/'))||(await c.match('/'));if(f)return f;}
      return Response.error();
    }
  })());
});
