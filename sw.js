const C='estados-v7';
const F=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!=='estados-datos').map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request)));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():clients.openWindow('./')));
});
self.addEventListener('push',e=>{
  e.waitUntil((async()=>{
    let cuerpo='Toca para abrir y publicar';
    const r=await (await caches.open('estados-datos')).match('datos.json');
    if(r){
      const d=await r.json(),n=new Date(),ahora=n.getHours()*60+n.getMinutes();
      const nombres=(d.secs||[]).filter(x=>{const [h,m]=x.hora.split(':').map(Number);return x.dias.includes(n.getDay())&&ahora-(h*60+m)>=0&&ahora-(h*60+m)<=60}).map(x=>x.nombre);
      if(nombres.length)cuerpo='Hoy toca: '+nombres.join(', ');
    }
    await self.registration.showNotification('📲 Hora de publicar tu Estado',{body:cuerpo,icon:'icon-192.png',badge:'icon-192.png',vibrate:[300,150,300],tag:'estado',renotify:true,silent:false});
  })());
});
