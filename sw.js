const C='nemuri-v2';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(['./','index.html','manifest.webmanifest','icon.png'].map(f=>c.add(f).catch(()=>{})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('nemuri')&&n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
// 通信できる時は新しい版を取得し、圏外や遅い時は保存してある版を使う
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.open(C).then(async c=>{
  const hit=await c.match(e.request,{ignoreSearch:true});
  const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
  if(!hit)return net;
  return Promise.race([net.then(r=>r.ok?r:hit),new Promise(done=>setTimeout(done,2500,hit))]).catch(()=>hit);
}))});
