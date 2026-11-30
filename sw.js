const CACHE='nova-v62-offline-v2';
const base=new URL('./',self.location.href);
const home=new URL('index.html',base).href;
const device=new URL('nova-device-unlock.js',base).href;
const required=[home,device];
const optional=['manifest.json','icon.svg','icon-192.png','icon-512.png'].map(x=>new URL(x,base).href);
const shell=new Set([...required,...optional]);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 await c.addAll(required.map(u=>new Request(u,{cache:'reload'})));
 await Promise.allSettled(optional.map(u=>c.add(new Request(u,{cache:'reload'}))));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
function offlinePage(){return new Response('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="background:#080b16;color:white;font:18px system-ui;padding:24px"><h2>SAMI NOVA</h2><p>Offline files are not ready. Connect to the internet, open the app once, then try again.</p><button onclick="location.reload()">Retry</button></body>',{headers:{'Content-Type':'text/html; charset=utf-8'},status:503});}
async function navigate(req){
 const c=await caches.open(CACHE);
 const ctrl=new AbortController();const timer=setTimeout(()=>ctrl.abort(),2500);
 try{const r=await fetch(req,{signal:ctrl.signal});if(r.ok&&r.headers.get('content-type')?.includes('text/html')){return r;}}catch{}finally{clearTimeout(timer);}
 return (await c.match(home))||offlinePage();
}
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==base.origin)return;
 if(e.request.mode==='navigate'&&[base.pathname,base.pathname+'index.html'].includes(u.pathname)){e.respondWith(navigate(e.request));return;}
 if(shell.has(u.origin+u.pathname))e.respondWith((async()=>{const c=await caches.open(CACHE);return (await c.match(u.origin+u.pathname))||fetch(e.request);})());
});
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
