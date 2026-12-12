/* Galeria Virtual MK — Service Worker v13 (rede-primeiro, cache só como reserva)
   v13: cacheia só a própria página e a biblioteca 3D. NUNCA cacheia Supabase
   (dado do evento tem que vir fresco) nem vídeo/áudio (pesado e com range). */
var CACHE = "galeria-virtual-v13";
self.addEventListener("install", function(e){ self.skipWaiting(); });
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k.indexOf("galeria-virtual-")===0 && k!==CACHE;}).map(function(k){return caches.delete(k);}));
  }).then(function(){ return self.clients.claim(); }));
});
function podeCachear(req, resp){
  try{
    if(!resp || !(resp.ok || resp.type === "opaque")) return false;
    if(req.headers && req.headers.get("range")) return false;
    var u = new URL(req.url);
    if(u.hostname.indexOf("supabase.co") >= 0) return false;
    if(/\.(mp4|webm|mov|mp3|wav|ogg|m4a)$/i.test(u.pathname)) return false;
    return u.origin === self.location.origin || u.hostname === "unpkg.com";
  }catch(e){ return false; }
}
self.addEventListener("fetch", function(e){
  if(e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(function(r){
    if(podeCachear(e.request, r)){
      var copia = r.clone();
      caches.open(CACHE).then(function(c){ c.put(e.request, copia); }).catch(function(){});
    }
    return r;
  }).catch(function(){
    return caches.match(e.request).then(function(hit){
      if(hit) return hit;
      if(e.request.mode === "navigate"){
        return caches.match("index.html").then(function(idx){
          return idx || caches.match("./");
        });
      }
      return hit;
    });
  }));
});
