const version = 'pokedays-v1.2-1'
const assets = ['./','./index.html','./app.js','./style.css','./manifest.webmanifest','./icon-192.png','./icon-512.png']
self.addEventListener('install', event => event.waitUntil(
  caches.open(version).then(cache => cache.addAll(assets.map(path=>new Request(path,{cache:'reload'}))))
    .then(()=>self.skipWaiting())
))
self.addEventListener('activate', event => event.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k=>k.startsWith('pokedays-') && k!==version)
    .map(k=>caches.delete(k)))).then(()=>self.clients.claim())
))
self.addEventListener('fetch', event => {
  const request=event.request
  if(request.method!=='GET'||!request.url.startsWith(self.registration.scope))return
  event.respondWith(caches.open(version).then(async cache=>{
    const hit=await cache.match(request,{ignoreSearch:true})
    if(hit)return hit
    if(request.mode==='navigate')return cache.match('./index.html')
    return fetch(request)
  }))
})
