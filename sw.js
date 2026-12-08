const V='543-v1',CDN='543-cdn';
const SHELL=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==CDN).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
function coi(r){
  if(!r||r.status===0||r.type==='opaque')return r;
  const h=new Headers(r.headers);
  h.set('Cross-Origin-Opener-Policy','same-origin');
  h.set('Cross-Origin-Embedder-Policy','credentialless');
  return new Response(r.body,{status:r.status,statusText:r.statusText,headers:h});
}
async function sameOrigin(req){
  try{
    const r=await fetch(req);
    if(r.ok){const c=await caches.open(V);c.put(req,r.clone()).catch(()=>{})}
    return coi(r);
  }catch(e){
    const hit=await caches.match(req,{ignoreSearch:true})||await caches.match('index.html');
    return coi(hit);
  }
}
async function cdn(req){
  const c=await caches.open(CDN);
  const hit=await c.match(req);
  if(hit)return hit;
  const r=await fetch(req);
  if(r.ok&&r.status===200)c.put(req,r.clone()).catch(()=>{});
  return r;
}
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const u=new URL(req.url);
  if(u.origin===location.origin)e.respondWith(sameOrigin(req));
  else if(u.hostname==='cdn.jsdelivr.net')e.respondWith(cdn(req));
});
