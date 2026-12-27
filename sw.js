/* Operis : toujours la dernière version quand il y a internet, la copie gardée sinon. Les données Supabase ne sont jamais gardées. */
const C='operis-1',PAGE=new URL('./',self.location).href,LIB=/^https:\/\/(cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com)\//;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.add(new Request(PAGE,{cache:'no-cache'}))).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('operis-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
 if(r.mode==='navigate'){e.respondWith((async()=>{const c=await caches.open(C),old=await c.match(PAGE),net=fetch(PAGE,{cache:'no-cache'}).then(x=>{if(x.ok)e.waitUntil(c.put(PAGE,x.clone()));return x});
  if(!old)return net;return Promise.race([net.then(x=>x.ok?x:old.clone()).catch(()=>old.clone()),new Promise(f=>setTimeout(()=>f(old.clone()),5000))])})());return}
 if(LIB.test(r.url))e.respondWith((async()=>{const c=await caches.open(C),old=await c.match(r),net=fetch(r).then(x=>{if(x.ok||x.type==='opaque')c.put(r,x.clone());return x});if(old){net.catch(()=>{});return old}return net})())});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}e.waitUntil(self.registration.showNotification(d.titre||'Operis',{body:d.texte||'',icon:'icon-192.png',badge:'icon-192.png',tag:d.cle||undefined,data:{lien:d.lien||''}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=PAGE+(e.notification.data?.lien?'#'+e.notification.data.lien:'');e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async w=>{const x=w.find(y=>y.url.startsWith(PAGE));if(x){await x.focus();return x.navigate?x.navigate(u).catch(()=>{}):0}return self.clients.openWindow(u)}))});
