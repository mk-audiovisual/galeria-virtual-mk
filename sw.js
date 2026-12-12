/* Galeria Virtual MK — Service Worker v12 (rede-primeiro, cache só como reserva) */
var CACHE = "galeria-virtual-v12";
self.addEventListener("install", function(e){ self.skipWaiting(); });
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k.indexOf("galeria-virtual-")===0 && k!==CACHE;}).map(function(k){return caches.delete(k);}));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener("fetch", function(e){
  if(e.request.method!=="GET") return;
  e.respondWith(fetch(e.request).then(function(r){
    var copia=r.clone();
    caches.open(CACHE).then(function(c){ c.put(e.request, copia); }).catch(function(){});
    return r;
  }).catch(function(){ return caches.match(e.request); }));
});
