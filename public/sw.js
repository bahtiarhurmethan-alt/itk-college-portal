const CACHE='itk-v1'
const PAGES=['/offline','/','/about','/specialties','/portal']
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE); const files=new Set(['/college-logo.webp'])
 for(const p of PAGES){const r=await fetch(p);if(!r.ok)throw Error(p);const html=await r.clone().text();await c.put(p,r);for(const m of html.matchAll(/\/_next\/static\/[^"'\\ )]+\.(?:js|css)/g))files.add(m[0])}
 await c.addAll([...files]); await self.skipWaiting()})()))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url)
 if(q.method!=='GET'||u.origin!==location.origin)return
 e.respondWith((async()=>{const c=await caches.open(CACHE)
  if(u.pathname.startsWith('/_next/static/')){const hit=await c.match(q);if(hit)return hit}
  try{const r=await fetch(q);if(r.ok)c.put(q,r.clone());return r}
  catch{return (await c.match(q))||(q.mode==='navigate'?await c.match('/offline'):Response.error())}})())})
