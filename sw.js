// 앱 파일을 기기에 저장해 인터넷 없이도 열리게 합니다.
// 인터넷이 연결돼 있으면 항상 새 파일을 먼저 받으므로, GitHub에 올린 수정이 바로 반영됩니다.
const APP = "nekut-app-v1";
const FILES = ["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png"];

self.addEventListener("install", e=>{
  e.waitUntil(caches.open(APP).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting()));
});
self.addEventListener("activate", e=>{ e.waitUntil(self.clients.claim()); });

self.addEventListener("fetch", e=>{
  const req = e.request, url = new URL(req.url);
  if(req.method !== "GET") return;
  if(url.origin === location.origin){
    e.respondWith(fetch(req,{cache:"no-cache"}).then(res=>{
      if(res.ok){ const copy = res.clone(); e.waitUntil(caches.open(APP).then(c=>c.put(req,copy))); }
      if(res.ok) return res;
      // 배포 파일이 지워졌거나(404) 서버에 문제가 있으면 저장해 둔 것을 사용
      return caches.match(req,{ignoreSearch:true}).then(hit=>hit || res);
    }).catch(async()=> (await caches.match(req,{ignoreSearch:true})) || caches.match("index.html")));
  }else if(url.hostname === "cdn.jsdelivr.net"){   // 글꼴: 저장해 둔 것을 먼저 사용
    e.respondWith(caches.match(req.url).then(hit=>hit || fetch(req)));
  }
});
