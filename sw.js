/* Edugate service worker — surge.sh cannot set Cache-Control, so this is how
   repeat visits and in-site navigation avoid re-fetching every asset.
   BUMP THE VERSION ON EVERY DEPLOY. */
const V='edu-202612110006';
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

  if(req.mode==='navigate'){
    e.respondWith((async()=>{
      try{
        const r=await fetch(req);
        if(r&&r.ok){const c=await caches.open(V);c.put(req,r.clone());}
        return r;
      }catch(_){
        const c=await caches.open(V);
        return (await c.match(req))||(await c.match('/'))||Response.error();
      }
    })());
    return;
  }

  if(!ASSET.test(url.pathname)&&!EXT.test(url.pathname))return;
  e.respondWith((async()=>{
    const c=await caches.open(V);
    const hit=await c.match(req);
    const net=fetch(req).then(r=>{if(r&&r.ok)c.put(req,r.clone());return r;});
    if(hit){net.catch(()=>{});return hit;}
    try{return await net;}catch(_){return Response.error();}
  })());
});
