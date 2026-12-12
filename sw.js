/* Retired service worker.
   The preview site needs no offline cache, and a cache-first worker kept stale
   builds alive in visitors' browsers. This version does one thing: delete every
   cache, unregister itself, and refresh any open tab. Leave it published. */
self.addEventListener('install',()=>{self.skipWaiting();});

self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  try{
    const ks=await caches.keys();
    await Promise.all(ks.map(k=>caches.delete(k)));
  }catch(_){}
  try{await self.registration.unregister();}catch(_){}
  try{
    const cs=await self.clients.matchAll({type:'window'});
    cs.forEach(c=>{try{c.navigate(c.url);}catch(_){}});
  }catch(_){}
})());});

self.addEventListener('fetch',()=>{});
