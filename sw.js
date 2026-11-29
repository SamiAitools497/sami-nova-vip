const CACHE='nova-progress-member-v2';const SHELL=['./index.html','./manifest.json','./icon.svg','./icon-192.png','./icon-512.png','./nova-device-unlock.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('nova-v6-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin)return;if(e.request.mode==='navigate'&&[new URL('./',self.location).pathname,new URL('./index.html',self.location).pathname].includes(u.pathname)){e.respondWith(fetch(e.request).catch(()=>caches.match('./index.html')));return}if(SHELL.some(s=>new URL(s,self.location).href===u.href))e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));});
// Volatile memory only; browser may terminate worker at any time.
const sessions=new Map();
self.addEventListener('message',e=>{const d=e.data,p=e.ports[0];if(!p||d?.novaSession!==1)return;try{
 const u=new URL(e.source.url);if(u.origin!==self.location.origin||![new URL('./',self.location).pathname,new URL('./index.html',self.location).pathname].includes(u.pathname)||!/^([a-f0-9]{64})$/.test(d.cap))return p.postMessage(null);
 const t=Date.now();for(const [id,s] of sessions)if(s.expires<=t)sessions.delete(id);
 if(d.op==='drop'){sessions.delete(d.cap);return p.postMessage(true)}
 if(d.op==='get')return p.postMessage(sessions.get(d.cap)||null);
 if(d.op==='put'&&d.key?.type==='secret'&&d.key.algorithm?.name==='AES-GCM'&&typeof d.uid==='string'&&typeof d.hash==='string'&&Number.isSafeInteger(d.lastAct)&&Number.isSafeInteger(d.expires)&&d.lastAct<=t&&d.expires>t&&d.expires<=d.lastAct+1800000){
 if(sessions.size>=16&&!sessions.has(d.cap))return p.postMessage(null);
 sessions.set(d.cap,{uid:d.uid,hash:d.hash,key:d.key,lastAct:d.lastAct,expires:d.expires});return p.postMessage(true)}
 p.postMessage(null)
}catch{p.postMessage(null)}});
