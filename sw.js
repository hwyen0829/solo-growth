// 快取網頁外殼與 WebLLM 程式庫；模型權重由 WebLLM 自己存在瀏覽器快取。
const C="solo-growth-v3";
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(["./","index.html","manifest.webmanifest","icon-180.png"])));self.skipWaiting()});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x))))));
self.addEventListener("activate",e=>e.waitUntil(clients.claim()));
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  const ok=e.request.method==="GET"&&(u.origin===location.origin||/(^|\.)jsdelivr\.net$|^esm\.run$/.test(u.hostname));
  if(!ok)return;
  e.respondWith(caches.open(C).then(async c=>{
    const hit=await c.match(e.request);
    const net=fetch(e.request,u.origin===location.origin?{cache:"no-cache"}:undefined).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}).catch(()=>hit);
    // 自己的網頁檔：優先用最新版；函式庫：優先用快取
    return u.origin===location.origin?net:(hit||net);
  }));
});
