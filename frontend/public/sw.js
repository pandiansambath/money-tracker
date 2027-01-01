const C='mt-v2';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil((async()=>{const c=await caches.open(C),r=await fetch('/'),html=await r.clone().text();await c.put('/',r);await c.addAll(html.match(/\/assets\/[^"]+/g)||[])})())});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n))))));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/api'))return;
e.respondWith(fetch(e.request).then(r=>{const x=r.clone();if(r.ok)caches.open(C).then(c=>c.put(e.request,x));return r}).catch(()=>caches.match(e.request).then(m=>m||caches.match('/'))))});
self.addEventListener('push',e=>e.waitUntil(self.registration.showNotification('Money Tracker 🛵',{body:'Did you log today’s spending?',icon:'/icon-192.png'})));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.openWindow('/'))});
