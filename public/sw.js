const VERSION='snapfit-shell-08'
const files=['./','./app.js','./offline.js','./appearance.css','./guide.css','./portrait.svg','./signature.svg','./fonts/bricolage-grotesque.woff2','./fonts/instrument-sans.woff2','./manifest.webmanifest','./favicon.svg','./favicon.ico','./icon-192.png','./icon-512.png','./maskable-512.png','./apple-touch-icon.png']
const url=path=>new URL(path,self.registration.scope).href
const assets=new Set(files.map(url))
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(VERSION)
 await cache.addAll(files.map(path=>new Request(url(path),{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith('snapfit-shell-')&&name!==VERSION)await caches.delete(name)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const request=event.request
 if(request.method!=='GET')return
 const u=new URL(request.url)
 if(u.origin!==self.location.origin)return
 u.search=''
 const key=u.href===url('./index.html')?url('./'):u.href
 if(!assets.has(key))return
 event.respondWith((async()=>{
  const cache=await caches.open(VERSION)
  try{
   const response=await fetch(request)
   if(response.ok&&!response.redirected)return response
   return await cache.match(key)||response
  }catch{
   return await cache.match(key)||Response.error()
  }
 })())
})
