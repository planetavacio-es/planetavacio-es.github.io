// El tiempo del planeta: hora, lluvia, tormentas, viento, estaciones y acontecimientos. Todo sale del reloj: es igual para todo el mundo y en las dos vistas.
(function (g) {
  'use strict';
  const M = g.Motor, TZ = 'Europe/Madrid', lisa = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // En este ordenador se puede probar cualquier momento: ?hora=23.5&clima=tormenta&estacion=verano. En la web publicada no hace nada
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), pide = local ? new URLSearchParams(location.search) : new URLSearchParams(), fijo = k => pide.has(k) ? pide.get(k) : null;
  let desfase = 0; if (fijo('hora') !== null) { const h = M.hora(Date.now(), TZ).h; desfase = (parseFloat(fijo('hora')) - h) * 36e5; }
  const ahora = () => Date.now() + desfase;
  // 0 nada, 1 lluvia, 2 tormenta, por tramos de tres horas
  // Cada aldea tiene su propio cielo (z: 0 es la capital). Es la misma cuenta que hace la base de datos
  const tramo = (d, k, z) => { while (k > 7) { k -= 8; d++; } while (k < 0) { k += 8; d--; } return z ? M.dado('lluvia', z, d, k) >= .22 ? 0 : M.dado('tormenta', z, d, k) < .4 ? 2 : 1 : M.dado('lluvia', 0, d, k) >= .16 ? 0 : M.dado('tormenta', d, k) < .4 ? 2 : 1; };
  const memo = new Map(), cielo0 = (d, k, z) => { const q = z + '|' + (d * 8 + k); if (!memo.has(q)) memo.set(q, tramo(d, k, z)); return memo.get(q); };
  function clima(ts = ahora(), z = 0) { const cielo = (d, k) => cielo0(d, k, z);
    const h = M.hora(ts, TZ), hs = h.h + (ts % 6e4) / 36e5, k = Math.floor(hs / 3), u = hs / 3 - k, yo = cielo(h.dia, k), an = cielo(h.dia, k - 1), si = cielo(h.dia, k + 1), R = .07; // llega y se marcha en unos 12 minutos
    const sube = v => { const a = v(yo), e = v(an), d = v(si); return u < R ? e + (a - e) * lisa(-R, R, u) : u > 1 - R ? a + (d - a) * lisa(1 - R, 1 + R, u) : a; };
    let lluvia = sube(x => x ? 1 : 0), tormenta = sube(x => x === 2 ? 1 : 0); const f = (z && fijo('clima' + z)) || (z && pide.has('solocapital') ? null : fijo('clima')); if (f) { lluvia = f === 'lluvia' || f === 'tormenta' ? 1 : 0; tormenta = f === 'tormenta' ? 1 : 0; }
    const base = .25 + .2 * Math.sin(ts / 37e5) + .15 * Math.sin(ts / 9.1e5), viento = Math.max(.1, base) + tormenta * 1.35 + lluvia * .2, rumbo = Math.sin(ts / 2.3e7) * 2 + 1.1;
    const nz = z && !lluvia ? M.dado('niebla', z, h.dia, k) : 1, niebla = Math.max(z && !f && nz < .16 ? Math.sin(Math.PI * u) * .9 : 0, hs > 5 && hs < 9.5 ? lisa(5, 6.5, hs) * (1 - lisa(8, 9.5, hs)) : 0, f === 'niebla' ? 1 : 0, lluvia * .35);
    return { lluvia, tormenta, viento, rumbo, niebla, h: hs, estacion: estacion(ts) };
  }
  function estacion(ts = ahora()) { const f = fijo('estacion'); if (f) return f; const [, m, d] = M.hora(ts, TZ).fecha.split('-').map(Number), n = m * 100 + d; return n >= 320 && n < 621 ? 'primavera' : n >= 621 && n < 923 ? 'verano' : n >= 923 && n < 1221 ? 'otono' : 'invierno'; }
  // Relámpagos: un turno cada 9 segundos, y no todos caen. Nunca dos seguidos
  function rayo(ts = ahora()) { const k = Math.floor(ts / 9000), r = M.azar(k * 7919 + 13); if (r() > .62) return null; const ini = k * 9000 + r() * 6000, e = (ts - ini) / 1000; return e < 0 || e > 1.1 ? null : { k, e, luz: e < .09 ? e / .09 : Math.exp(-(e - .09) * 4.2), an: r() * 6.283, q: 9 + r() * 20, r }; }

  // ---- acontecimientos de cada día [nombre, empieza, acaba]
  const EVENTOS = [['mercado', 11, 12.5], ['expedicion', 16, 17.5], ['hoguera', 20, 21.5], ['estrellas', 23, 23.75]];
  function eventos(ts = ahora()) { const h = M.hora(ts, TZ), hs = h.h + (ts % 6e4) / 36e5; return EVENTOS.map(([n, a, b]) => hs >= a && hs < b ? { n, ya: true, falta: (b - hs) * 36e5 } : { n, ya: false, falta: ((a - hs + 24) % 24) * 36e5 }).sort((x, y) => (y.ya - x.ya) || x.falta - y.falta); }
  const hay = (ts = ahora()) => { const e = eventos(ts)[0]; return e.ya ? e.n : null; };
  // Aniversario del Día 1 (29 de diciembre)
  const fiesta = (ts = ahora()) => { const f = M.hora(ts, TZ).fecha; return f.slice(5) === '12-29' && f > '2026-12-31' ? +f.slice(0, 4) - 2026 : 0; };
  g.Tiempo = { ahora, clima, estacion, rayo, eventos, hay, fiesta, EVENTOS, local };
})(window);
