const C='mydash-v1', HOSTS=['cdn.jsdelivr.net','storage.googleapis.com'];
self.addEventListener('install',e=>{ self.skipWaiting();
  e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.webmanifest','icon.svg'])).catch(()=>{})); });
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())); });
const put=(r,res)=>{ if(res.status===200){ const cp=res.clone(); caches.open(C).then(c=>c.put(r,cp)).catch(()=>{}); } return res; };
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET') return;
  const u=new URL(r.url), ext=HOSTS.includes(u.hostname);
  if(!ext && u.origin!==location.origin) return;
  if(ext) e.respondWith(caches.match(r).then(h=>h||fetch(r).then(res=>put(r,res))));   // CDN і моделі: кеш першим
  else e.respondWith(fetch(r).then(res=>put(r,res)).catch(()=>caches.match(r)));        // свої файли: мережа першою
});
