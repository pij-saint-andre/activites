// Réseau d'abord : la tablette prend la dernière version quand elle a internet,
// et utilise la copie enregistrée hors ligne.
const CACHE='activites-829ca500f8';
const FILES=["./", "./activites.json", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(FILES.map(f=>fetch(f,{cache:'no-store'}).then(r=>{if(r.ok)return c.put(f,r);}).catch(()=>{})))));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return;
  const url=new URL(e.request.url);
  if(url.origin!==location.origin) return;
  const scope=new URL('./',self.registration.scope).pathname;
  let rel=url.pathname.startsWith(scope)?url.pathname.slice(scope.length):url.pathname;
  if(rel===''||rel==='index.html') rel='./'; else rel='./'+rel;
  if(e.request.mode==='navigate') rel='./';
  if(FILES.indexOf(rel)===-1) return;
  e.respondWith(
    fetch(url.href,{cache:'no-store'}).then(r=>{
      if(r&&r.ok&&!r.redirected){const copy=r.clone();caches.open(CACHE).then(c=>c.put(rel,copy));}
      return r;
    }).catch(()=>caches.match(rel))
  );
});
