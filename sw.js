/* 旗跑帳本：讓手機可以「加入主畫面」、在網路不穩時先開啟畫面，並接收提醒通知 */
const CACHE='qipao-ledger-v1798662000';
const SHELL=['./','index.html','config.js','photo.js','photo-board.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png','ledger-icon-192.png','ledger-icon-512.png','ledger-apple-touch-icon.png','pos.html','pos.webmanifest','img/logo-qp.png','img/logo-yl.png','img/pos-icon-180.png','img/pos-icon-192.png','img/pos-icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin) return;
  const fallback=()=>caches.match(e.request).then(r=>r||caches.match(/pos\.html$/.test(u.pathname)?'pos.html':/member\.html$/.test(u.pathname)?'member.html':'index.html'));
  const net=fetch(e.request,{cache:'no-cache'}).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r;});
  /* 網路慢的時候：等 2.5 秒還沒回來，就先用上次存的畫面（新的版本會在背景存起來，下次打開就是新的） */
  const slow=new Promise(res=>setTimeout(res,2500)).then(fallback);
  e.respondWith(Promise.race([net.catch(fallback),slow.then(r=>r||net)]).then(r=>r||net).catch(fallback));
});
/* 推播提醒 */
self.addEventListener('push',e=>{
  let j={}; try{ j=e.data?e.data.json():{}; }catch(_){ j={data:{body:e.data&&e.data.text()}}; }
  const d=Object.assign({},j.notification||{},j.data||{});
  e.waitUntil(self.registration.showNotification(d.title||'旗跑・旗時',{body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',tag:d.tag||undefined,data:{url:d.url||'./'}}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const url=new URL((e.notification.data&&e.notification.data.url)||'./',self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{ for(const c of cs){ if('focus' in c){ c.navigate&&c.navigate(url).catch(()=>{}); return c.focus(); } } return self.clients.openWindow(url); }));
});
