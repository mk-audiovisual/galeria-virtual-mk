/* Galeria Virtual MK — Service Worker v89 (rede-primeiro, cache só como reserva)
   v13: cacheia só a própria página e a biblioteca 3D. NUNCA cacheia Supabase
   (dado do evento tem que vir fresco) nem vídeo/áudio (pesado e com range). */
var CACHE = "galeria-virtual-v89-biblica-fim-ano1";
self.addEventListener("install", function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(c){
    /* item a item: um 404 (ex.: icone) nao pode derrubar o cache inteiro */
    return Promise.all(["./","index.html","tutorial-galeria.mp4","holograma-demo.mp4","holograma-bispo.mp4","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png","cenario-igreja.jpg","cenario-futebol.jpg","cenario-salao.jpg","cenario-castelo.jpg","cenario-praia.jpg","cenario-jardim.jpg","catalogo-biblica-church.webp","biblica-fim-ano-360.png","biblica-fim-ano-totem.png","catalogo-estadio-mk.webp","catalogo-salao-de-festa.webp","catalogo-castelo-encantado.webp","catalogo-praia-sunset.webp","catalogo-jardim-florido.webp","catalogo-hollywood.webp","catalogo-festa-neon.webp","catalogo-festa-junina.webp","catalogo-natal-encantado.webp","catalogo-reino-princesas.webp","catalogo-safari.webp","catalogo-espaco-sideral.webp","catalogo-aniversario-50.webp","catalogo-festa-tropical.webp","catalogo-festa-kids.webp","catalogo-carnaval.webp","catalogo-festa-branca.webp","catalogo-halloween.webp","catalogo-festa-geek.webp","catalogo-cinema-ar-livre.webp","catalogo-baile-gala.webp","catalogo-festa-retro.webp","catalogo-sol-liberdade.webp","catalogo-festa-country.webp","catalogo-aventura-oceanica.jpg","catalogo-heroi-aracnideo.jpg","catalogo-guardiao-tecnologico.jpg","catalogo-vila-comedia-70.jpg","catalogo-festa-anos-80.jpg"].map(function(u){
      return c.add(u).catch(function(){});
    }));
  }).catch(function(){}));
});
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
    if(/\.(mp4|webm|mov|mp3|wav|ogg|m4a)$/i.test(u.pathname) && !/(tutorial-galeria|holograma-demo|holograma-bispo)\.mp4$/i.test(u.pathname)) return false;
    return u.origin === self.location.origin || u.hostname === "unpkg.com";
  }catch(e){ return false; }
}
self.addEventListener("fetch", function(e){
  if(e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(function(r){
    if(e.request.mode==="navigate"&&!r.ok)throw new Error("http "+r.status);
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
          if(idx) return idx;
          return caches.match("./").then(function(raiz){
            if(raiz) return raiz;
            // qualquer navegacao ja cacheada serve (outro codigo/modo)
            return caches.open(CACHE).then(function(c){
              return c.keys().then(function(reqs){
                var nav=reqs.filter(function(q){
                  return q.url.indexOf("galeria-virtual-mk")>=0 &&
                         /\.(html)?(\?|$)/.test(new URL(q.url).pathname+"?");});
                return nav.length?c.match(nav[0]):undefined;
              });
            });
          });
        });
      }
      return hit;
    });
  }));
});
