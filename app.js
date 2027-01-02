// Permite guardar la web en la pantalla de inicio y que abra deprisa aunque haya mala conexión.
// Siempre se pide primero la versión nueva; la guardada solo sale si la red no contesta. Los datos del planeta y de los Nupis nunca se guardan aquí.
const CAJA = 'planeta-3', LISTA = ['./', 'estilo.css', 'configuracion.js', 'conexion.js', 'js/idioma.js', 'js/motor.js', 'js/datos.js', 'js/tiempo.js', 'js/historia.js', 'js/planeta.js', 'js/ficha.js', 'js/sonido.js', 'js/compartir.js', 'js/pueblo.js', 'js/minupi.js', 'js/extras.js', 'js/viajes.js', 'js/gestos.js', 'js/mapa.js', 'js/cronica.js', 'js/nacer.js', 'js/web.js'];
addEventListener('install', e => { e.waitUntil(caches.open(CAJA).then(c => c.addAll(LISTA)).catch(() => { }).then(() => skipWaiting())); });
addEventListener('activate', e => { e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k !== CAJA).map(k => caches.delete(k)))).then(() => clients.claim())); });
addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/panel/')) return;
  const llave = q.mode === 'navigate' ? './' : u.origin + u.pathname, fijo = /three\.min\.js$|\.png$/.test(u.pathname);
  e.respondWith((async () => {
    const c = await caches.open(CAJA), vieja = await c.match(llave); if (fijo && vieja) return vieja;
    const red = fetch(q).then(r => { if (r.ok) c.put(llave, r.clone()); return r; }); if (!vieja) return red;
    return Promise.race([red.catch(() => vieja), new Promise(ok => setTimeout(() => ok(vieja), 3500))]);
  })());
});
addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window' }).then(l => l.length ? l[0].focus() : clients.openWindow('./?app=1'))); });
