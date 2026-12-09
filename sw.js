/* Service worker: guarda la app entera en el dispositivo para que funcione sin conexión.
   Estrategia: todo se sirve desde la caché de la versión actual. Cuando se publica una versión
   nueva, el navegador instala la nueva caché en segundo plano y la app muestra
   «Hay una versión nueva»; al aceptarla, se activa y se recarga.
   LA VERSIÓN VIVE AQUÍ, y solo aquí: el navegador solo detecta una versión nueva si cambia
   este archivo, así que cada publicación tiene que cambiar esta línea. */
const VER = '0.20.0';
const CACHE = 'appatrullando-' + VER;
const ASSETS = [
  './', 'index.html', 'engine.js', 'version.js', 'dlc/index.json', 'dlc/lopsc.json', 'dlc/civica.json', 'dlc/bebidas.json', 'dlc/ruidos.json', 'dlc/limpieza.json', 'dlc/zonasverdes.json', 'dlc/terrazas.json', 'dlc/venta.json', 'dlc/espectaculos.json', 'dlc/urbanismo.json', 'manifest.webmanifest',
  'fonts/archivo-latin-400-normal.woff2', 'fonts/archivo-latin-600-normal.woff2', 'fonts/archivo-latin-800-normal.woff2',
  'fonts/archivo-narrow-latin-500-normal.woff2', 'fonts/archivo-narrow-latin-700-normal.woff2',
  'fondos/titulo.jpg', 'fondos/mapa/base.jpg','fondos/mapa/parque_norte_g.webp','fondos/mapa/parque_norte_c.webp','fondos/mapa/parque_norte_s.webp','fondos/mapa/extrarradio_g.webp','fondos/mapa/extrarradio_c.webp','fondos/mapa/extrarradio_s.webp','fondos/mapa/ribera_g.webp','fondos/mapa/ribera_c.webp','fondos/mapa/ribera_s.webp','fondos/mapa/ensanche_g.webp','fondos/mapa/ensanche_c.webp','fondos/mapa/ensanche_s.webp','fondos/mapa/barrio_nuevo_g.webp','fondos/mapa/barrio_nuevo_c.webp','fondos/mapa/barrio_nuevo_s.webp','fondos/mapa/casco_g.webp','fondos/mapa/casco_c.webp','fondos/mapa/casco_s.webp','fondos/mapa/comisaria_g.webp','fondos/mapa/comisaria_c.webp','fondos/mapa/comisaria_s.webp', 'fondos/puente.jpg','fondos/residuos.jpg','fondos/estadio.jpg','fondos/feria.jpg','fondos/parque.jpg','fondos/piscina.jpg','fondos/obras_calle.jpg','fondos/garaje.jpg','fondos/esquina.jpg','fondos/avenida.jpg','fondos/comisaria.jpg','fondos/hospital.jpg',
  'fondos/bares.jpg','fondos/mercadillo.jpg','fondos/patio.jpg','fondos/cortes.jpg','fondos/discoteca.jpg','fondos/rotonda.jpg','fondos/subestacion.jpg','fondos/colegio.jpg','fondos/aparcamiento.jpg','fondos/poligono.jpg','fondos/estacion.jpg','fondos/rio.jpg','fondos/procesion.jpg',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/favicon-32.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, {cache: 'reload'})))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('appatrullando-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('message', e => {
  if (e.data === 'activar') self.skipWaiting();
  if (e.data === 'version' && e.ports[0]) e.ports[0].postMessage(VER);
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(req, {ignoreSearch: true}).then(hit => hit || fetch(req).then(res => {
    if (res.ok) c.put(req, res.clone());
    return res;
  }).catch(() => req.mode === 'navigate' ? c.match('index.html') : Response.error()))));
});
