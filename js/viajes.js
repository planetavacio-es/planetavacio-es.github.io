// Viajes entre aldeas: por dónde se va y por qué punto del camino anda cada caravana. Sale de los datos y del reloj: es igual para todo el mundo.
(function (g) {
  'use strict';
  const R = 50, ang = (a, b) => Math.acos(Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) * R, nor = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
  const suaviza = p => { for (let n = 0; n < 2 && p.length > 2; n++) { const o = [p[0]]; for (let i = 0; i + 1 < p.length; i++) { const a = p[i], b = p[i + 1]; if (i) o.push(nor(a.map((v, k) => v * .75 + b[k] * .25))); if (i + 2 < p.length) o.push(nor(a.map((v, k) => v * .25 + b[k] * .75))); } o.push(p[p.length - 1]); p = o; } return p; };
  const RA = 15; // el camino llega hasta la puerta de la aldea, a 15 m de su hoguera
  const hasta = (l, centro) => { let i = l.length - 1; while (i > 1 && ang(l[i], centro) < RA) i--; return l.slice(0, i + 2); };
  // De la aldea a a la b, por la red de caminos. Todas las vías nacen en la puerta de la capital
  function camino(A, B) {
    const va = A.id ? hasta(A.via, A.d) : null, vb = B.id ? hasta(B.via, B.d) : null; let l;
    if (!va) l = vb; else if (!vb) l = [...va].reverse(); else { let k = 0; while (k + 1 < va.length && k + 1 < vb.length && va[k + 1].join() === vb[k + 1].join()) k++; l = [...va.slice(k)].reverse().concat(vb.slice(k + 1)); }
    l = suaviza(l); const m = [0]; for (let i = 1; i < l.length; i++) m.push(m[i - 1] + ang(l[i - 1], l[i])); return { l, m, largo: m[m.length - 1] };
  }
  // Punto a tantos metros del principio, y hacia dónde se camina ahí
  function punto(c, m) { m = Math.max(0, Math.min(c.largo, m)); let a = 0, b = c.m.length - 1; while (b - a > 1) { const q = (a + b) >> 1; if (c.m[q] <= m) a = q; else b = q; } const u = (m - c.m[a]) / Math.max(1e-6, c.m[b] - c.m[a]), p = c.l[a], q = c.l[b]; return { d: nor(p.map((v, k) => v + (q[k] - v) * u)), h: nor(q.map((v, k) => v - p[k])) }; }
  // Por dónde va a esta hora: { f: parte del camino hecha, pausa: 0 anda, 1 descansa, 2 a cubierto }
  function marcha(t0, t1, pausas, ahora, clima) {
    const T = (t1 - t0) / 1000, pa = pausas || [], W = Math.max(1, T - pa.reduce((s, p) => s + p[1], 0)); let t = (ahora - t0) / 1000, hecho = 0; if (t <= 0) return { f: 0, pausa: 0 }; if (t >= T) return { f: 1, pausa: 0 };
    for (const [f, s] of pa) { const d = (f - hecho) * W; if (t < d) return { f: hecho + t / W, pausa: 0 }; t -= d; if (t < s) return { f, pausa: clima === 2 && s >= 120 ? 2 : 1 }; t -= s; hecho = f; } return { f: Math.min(1, hecho + t / W), pausa: 0 };
  }
  const ms = x => x ? Date.parse(x) : 0;
  // Fase de un viaje: antes, va, alli, vuelve o fin
  function fase(v, ahora) { const s = ms(v.sale), l = ms(v.llega), u = ms(v.vuelve), r = ms(v.regresa); if (ahora < s) return { k: 'antes' }; if (ahora < l) return { k: 'va', ...marcha(s, l, v.p, ahora, v.k) }; if (v.t === 'fundacion') return { k: 'fin' }; if (ahora < u) return { k: 'alli', f: 1, pausa: 0 }; if (ahora < r) return { k: 'vuelve', ...marcha(u, r, v.p2, ahora, v.k) }; return { k: 'fin' }; }
  g.Viajes = { camino, punto, marcha, fase, ms, ang, hasta, suaviza };
})(typeof window !== 'undefined' ? window : globalThis);
