'use strict';
const PREFIX='con-calma-'+self.registration.scope+'-';
const CACHE=PREFIX+'v3.2-decisioni-multiple';
const FILES=['./','./index.html','./manifest.json','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable-512.png','./icons/apple-touch-icon.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  const req=event.request,u=new URL(req.url);
  if(req.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;
  if(req.mode==='navigate'){
    event.respondWith(fetch(req).then(response=>{if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(c=>c.put('./index.html',copy)));}return response;}).catch(()=>caches.match('./index.html')));
  }else if(FILES.some(f=>new URL(f,self.registration.scope).href===u.href)){
    event.respondWith(caches.match(req).then(cached=>cached||fetch(req)));
  }
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{const c=list.find(x=>x.url.startsWith(self.registration.scope));return c?c.focus():self.clients.openWindow(self.registration.scope);}));
});
self.addEventListener('push',event=>{let kind='personal';try{kind=event.data.json().kind;}catch{}event.waitUntil(self.registration.showNotification('Con calma',{body:kind==='family'?'Una decisione familiare è ancora aperta.':'Hai una decisione in sospeso. Puoi riprenderla con calma.',tag:'follow-'+kind,icon:'./icons/icon-192.png'}));});
