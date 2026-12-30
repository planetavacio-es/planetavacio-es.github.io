// El terreno del planeta. Es un solo relieve: continentes, costas, cordilleras, colinas y bosques salen de las mismas cuentas,
// que no dependen de la población ni de la fecha. Por eso el paisaje es siempre el mismo.
(function (g) {
  'use strict';
  const L = (() => { const v = [-.72, -.56, .41], m = Math.hypot(...v); return v.map(x => x / m); })();
  const { azar, huella } = g.Motor;
  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t;
  const paso = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

  const P = new Uint8Array(512); { const r = azar(huella('terreno-3')), p = [...Array(256).keys()]; for (let i = 255; i; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) P[i] = p[i & 255]; }
  const gr = (h, x, y, z) => { h &= 15; const u = h < 8 ? x : y, v = h < 4 ? y : h === 12 || h === 14 ? x : z; return (h & 1 ? -u : u) + (h & 2 ? -v : v); };
  function ruido(x, y, z) {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z); x -= xi; y -= yi; z -= zi;
    const X = xi & 255, Y = yi & 255, Z = zi & 255, u = x * x * x * (x * (x * 6 - 15) + 10), v = y * y * y * (y * (y * 6 - 15) + 10), w = z * z * z * (z * (z * 6 - 15) + 10);
    const A = P[X] + Y, AA = P[A] + Z, AB = P[A + 1] + Z, B = P[X + 1] + Y, BA = P[B] + Z, BB = P[B + 1] + Z;
    return mix(mix(mix(gr(P[AA], x, y, z), gr(P[BA], x - 1, y, z), u), mix(gr(P[AB], x, y - 1, z), gr(P[BB], x - 1, y - 1, z), u), v),
      mix(mix(gr(P[AA + 1], x, y, z - 1), gr(P[BA + 1], x - 1, y, z - 1), u), mix(gr(P[AB + 1], x, y - 1, z - 1), gr(P[BB + 1], x - 1, y - 1, z - 1), u), v), w);
  }
  const fbm = (x, y, z, o) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * ruido(x, y, z); x *= 2.03; y *= 2.03; z *= 2.03; a *= .5; } return s; };

  // Continentes, humedad y nubes en cualquier punto de la esfera (v crece hacia abajo). alto > 0 es tierra
  const alto = (u, v, z) => { const wx = fbm(u * 1.3 + 9, v * 1.3, z * 1.3, 2) * .7; return fbm(u * 1.35 + 3.1 + wx, v * 1.35 + 7.7, z * 1.35 + 1.4 - wx, 7) + .035; };
  const humedad = (u, v, z) => fbm(u * 2.4 + 20, v * 2.4, z * 2.4, 4);
  const nube = (u, v, z) => { const w = fbm(u * 2 + 40, v * 3, z * 2, 3); return fbm(u * 1.8 + 60 + w, v * 4.2 + w, z * 1.8, 5); };
  const frio = (v, hu, a) => Math.abs(v) - .12 + hu * .3 + Math.max(0, a) * .35;
  const verde = hu => paso(-.09, .05, hu);

  // Cordilleras: líneas largas por el interior de los continentes. 1 en la cresta, 0 fuera de sus faldas
  const cresta = (u, v, z, a) => { const c = Math.abs(fbm(u * 1.25 + 31.4, v * 1.25 + 5.2, z * 1.25 + 17.7, 3) + .02); return (1 - paso(0, .15, c)) * paso(.02, .15, a); };
  // Altura del suelo en metros del planeta (radio 50). El mar queda por debajo de cero
  function relieve(u, v, z, a) {
    if (a === undefined) a = alto(u, v, z);
    if (a < 0) return -.05 - .17 * paso(0, .03, -a);
    const s = cresta(u, v, z, a), filo = 1 - Math.min(1, Math.abs(ruido(u * 6.5 + 2, v * 6.5, z * 6.5 + 8)) * 2.4), peq = 1 - Math.min(1, Math.abs(ruido(u * 14 + 5, v * 14 + 1, z * 14)) * 2.2);
    const lomas = paso(-.15, .4, fbm(u * 5 + 70, v * 5, z * 5 + 3, 3)) * paso(.015, .13, a);
    return a * 2.2 + lomas * 1.25 + s * s * (1.7 + 4.6 * filo * filo * (.55 + .45 * peq) + .9 * peq) ;
  }
  // Dónde hay bosque: tierra húmeda, sin mucha pendiente, y en manchas
  const bosque = (u, v, z, hu) => paso(-.02, .1, hu) * paso(-.06, .1, ruido(u * 9 + 11, v * 9, z * 9 + 4) + ruido(u * 21, v * 21 + 7, z * 21) * .35);

  // Dibujo plano de reserva, solo para aparatos sin 3D
  let plano = null;
  function dibujar(lienzo) {
    const D = 420, q0 = D / 2 * .94; lienzo.width = lienzo.height = D; const c = lienzo.getContext('2d'); if (plano) return void c.putImageData(plano, 0, 0); const im = c.createImageData(D, D), px = im.data;
    for (let j = 0; j < D; j++) for (let i = 0; i < D; i++) {
      const u = (i - D / 2) / q0, v = (j - D / 2) / q0, q = u * u + v * v; if (q > 1) continue; const z = Math.sqrt(1 - q), a = alto(u, v, z), hu = humedad(u, v, z); let r, gg, b;
      if (a < 0) { const t = clamp(1 + a * 5); r = mix(8, 48, t * t); gg = mix(58, 150, t * t); b = mix(78, 152, t * t); } else { const e = relieve(u, v, z, a), ve = verde(hu), ro = paso(1.8, 3, e), ni = paso(4.3, 5.4, e); r = mix(mix(mix(214, 116, ve), 150, ro), 245, ni); gg = mix(mix(mix(138, 160, ve), 104, ro), 246, ni); b = mix(mix(mix(108, 90, ve), 92, ro), 244, ni); }
      const p = a < 0 ? paso(.78, .82, frio(v, hu, a)) : paso(.64, .73, frio(v, hu, a)); r = mix(r, 236, p); gg = mix(gg, 244, p); b = mix(b, 242, p);
      const s = .38 + .72 * paso(-.15, .75, u * L[0] + v * L[1] + z * L[2]), o = (j * D + i) * 4; px[o] = r * s; px[o + 1] = gg * s; px[o + 2] = b * s; px[o + 3] = 255 * clamp((1 - Math.sqrt(q)) * q0);
    }
    plano = im; c.putImageData(im, 0, 0);
  }
  g.Planeta = { dibujar, alto, humedad, nube, frio, verde, cresta, relieve, bosque, paso, luz: L };
})(typeof window !== 'undefined' ? window : globalThis);
