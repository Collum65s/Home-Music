const CACHE='homemusic-v1';
const ZIPLIB='https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';

self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./','./index.html',ZIPLIB])));
});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));

// アプリ本体はネット優先(更新を反映)、つながらなければ保存分を使う
self.addEventListener('fetch',e=>{
  const req=e.request, url=new URL(req.url);
  if(req.method!=='GET')return;
  if(req.url===ZIPLIB){
    e.respondWith(caches.match(ZIPLIB).then(r=>r||fetch(req)));
  }else if(url.origin===location.origin&&url.href.startsWith(self.registration.scope)){
    e.respondWith(
      fetch(req,{cache:'no-cache'}).then(res=>{
        if(res.ok){
          const copy=res.clone();
          e.waitUntil(caches.open(CACHE).then(c=>c.put(req,copy)));
        }
        return res;
      }).catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match('./index.html')))
    );
  }
});
