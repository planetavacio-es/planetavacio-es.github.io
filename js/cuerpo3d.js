// Nupis esculpidos: una sola malla suave, modelada con distancias, y un esqueleto que la mueve.
(function (g) {
  'use strict';
  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const une = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; }, corta = (a, b, k) => -une(-a, -b, k);
  const bola = (x, y, z, a, b, c, r) => Math.hypot(x - a, y - b, z - c) - r;
  const elip = (x, y, z, a, b, c) => { const k0 = Math.hypot(x / a, y / b, z / c), k1 = Math.hypot(x / (a * a), y / (b * b), z / (c * c)); return k1 < 1e-6 ? -Math.min(a, b, c) : k0 * (k0 - 1) / k1; };
  const barra = (x, y, z, ax, ay, az, bx, by, bz, ra, rb) => { const ux = bx - ax, uy = by - ay, uz = bz - az, t = clamp(((x - ax) * ux + (y - ay) * uy + (z - az) * uz) / (ux * ux + uy * uy + uz * uz)); return Math.hypot(x - ax - ux * t, y - ay - uy * t, z - az - uz * t) - mix(ra, rb, t); };
  const B = .95, SB = Math.sin(B), CB = Math.cos(B), HX = .15, HY = .61; // brazos abiertos en la pose de modelado

  // Superficie de distancia cero, en cuadrados (surface nets), con los puntos ajustados a la superficie
  function esculpe(T, f, caja, h) {
    const [x0, y0, z0, x1, y1, z1] = caja, nx = Math.ceil((x1 - x0) / h) + 1, ny = Math.ceil((y1 - y0) / h) + 1, nz = Math.ceil((z1 - z0) / h) + 1, v = new Float32Array(nx * ny * nz), id = new Int32Array(nx * ny * nz).fill(-1), I = (i, j, k) => i + nx * (j + ny * k);
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const d = v[I(i, j, k)] = f(x0 + i * h, y0 + j * h, z0 + k * h); for (let q = Math.floor(d * .5 / h) - 1; q > 0 && i < nx - 1; q--) v[I(++i, j, k)] = d; } // lejos de la superficie se salta
    const P = [], N = [], X = [], e = .004, grad = (x, y, z) => { const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l, l / (2 * e)]; };
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let n = 0, sx = 0, sy = 0, sz = 0; const c = q => v[I(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))];
      for (let q = 0; q < 8; q++) for (let b = 1; b < 8; b <<= 1) { if (q & b) continue; const a0 = c(q), a1 = c(q | b); if (a0 < 0 === a1 < 0) continue; const t = a0 / (a0 - a1); sx += (q & 1) + (b === 1 ? t : 0); sy += (q >> 1 & 1) + (b === 2 ? t : 0); sz += (q >> 2) + (b === 4 ? t : 0); n++; }
      if (!n) continue; let x = x0 + (i + sx / n) * h, y = y0 + (j + sy / n) * h, z = z0 + (k + sz / n) * h, m; for (let r = 0; r < 2; r++) { m = grad(x, y, z); const d = clamp(f(x, y, z) / Math.max(.4, m[3]), -h * .6, h * .6); x -= m[0] * d; y -= m[1] * d; z -= m[2] * d; } m = grad(x, y, z);
      id[I(i, j, k)] = P.length / 3; P.push(x, y, z); N.push(m[0], m[1], m[2]);
    }
    const cara = (a, b, c, d, s) => { if (Math.min(a, b, c, d) < 0) return; s ? X.push(a, b, c, a, c, d) : X.push(a, c, b, a, d, c); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const a = v[I(i, j, k)] < 0;
      if (a !== v[I(i + 1, j, k)] < 0) cara(id[I(i, j - 1, k - 1)], id[I(i, j, k - 1)], id[I(i, j, k)], id[I(i, j - 1, k)], a); if (a !== v[I(i, j + 1, k)] < 0) cara(id[I(i - 1, j, k - 1)], id[I(i - 1, j, k)], id[I(i, j, k)], id[I(i, j, k - 1)], a); if (a !== v[I(i, j, k + 1)] < 0) cara(id[I(i - 1, j - 1, k)], id[I(i, j - 1, k)], id[I(i, j, k)], id[I(i - 1, j, k)], a); }
    const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(P, 3)); b.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); b.setIndex(X); return b;
  }

  // Cada pieza se modela aparte: la piel, la prenda, el pantalón y el calzado son cuerpos distintos, con su borde y su grosor
  const BAJO = { m: .315, n: .25 }, bajoDe = t => BAJO[t] || .19;
  function pielF(x, y, z) {
    const X = Math.abs(x);
    const Y = y - .85; let piel = elip(x, Y, z, .215, .21, .205); piel = une(piel, bola(X, Y, z, .098, -.062, .1, .088), .05); piel = une(piel, bola(x, Y, z, 0, -.035, .203, .021), .03); piel = une(piel, elip(X - .213, Y + .015, z + .012, .034, .05, .026), .02); piel = une(piel, barra(x, y, z, 0, .6, 0, 0, .7, 0, .075, .07), .04);
    // manos, con pulgar
    const hx = HX + SB * .255, hy = HY - CB * .255; let mano = elip(X - hx, y - hy, z, .05, .054, .042); mano = une(mano, barra(X, y, z, hx, hy + .01, .03, hx + .03, hy - .012, .062, .021, .017), .02); mano = une(mano, barra(X, y, z, HX + SB * .2, HY - CB * .2, 0, hx, hy, 0, .036, .038), .02); return Math.min(piel, mano);
  }
  function ropaF(x, y, z, tipo) {
    const X = Math.abs(x), r0 = Math.hypot(x, z * 1.12), a = Math.atan2(z, x), m = tipo === 'm', n = tipo === 'n', yb = bajoDe(tipo), u = clamp((y - yb) / (.655 - yb)), baja = 1 - ss(0, .7, u);
    let r = m ? mix(.158, .118, u) + .018 * Math.sin(u * 2.6) : mix(n ? .212 : .242, .112, Math.pow(u, .82)); if (!m) r += (Math.sin(a * (tipo === 'f' ? 6 : 5)) * .5 + Math.sin(a * 4 + 1) * .5) * (tipo === 'f' ? .013 : .008) * baja; r += .006 * ss(.1, .0, u); if (!m) r -= .012 * Math.exp(-Math.pow((y - .47) / .025, 2)); else r -= .008 * Math.exp(-Math.pow((y - .36) / .012, 2));
    let ropa = (r0 - r) * .86; ropa = corta(ropa, Math.abs(y - (yb + .655) / 2) - (.655 - yb) / 2, .05); { const q = Math.hypot(Math.hypot(x, z) - .088, y - .662) - .021; ropa = une(ropa, q, .012); const b = Math.hypot(r0 - r * 1.005, y - yb - .016) - .022; ropa = une(ropa, b, .014); } // cuello y dobladillo
    const manga = barra(X, y, z, HX - .03, HY - .005, 0, HX + SB * .2, HY - CB * .2, 0, .052, .05), puno = barra(X, y, z, HX + SB * .196, HY - CB * .196, 0, HX + SB * .212, HY - CB * .212, 0, .061, .061); return une(ropa, une(manga, puno, .008), .055);
  }
    // piernas y pies
  function pantF(x, y, z, tipo) { const X = Math.abs(x), m = tipo === 'm', p = barra(X, y, z, .078, .3, 0, .086, .085, 0, m ? .074 : .05, m ? .062 : .048), b = Math.hypot(Math.hypot(X - .087, z) - (m ? .058 : .045), y - .1) - .0135; return une(p, b, .008); }
  function pieF(x, y, z) {
    const X = Math.abs(x); let pie = une(elip(X - .09, y - .045, z - .035, .058, .045, .088), barra(X, y, z, .088, .1, -.005, .088, .05, 0, .052, .052), .03); pie = une(pie, Math.hypot(Math.hypot(X - .088, z + .003) - .046, y - .088) - .011, .006); const su = Math.max(elip(X - .09, y - .02, z - .036, .066, .05, .097), Math.abs(y - .013) - .012); return corta(une(pie, su, .006), -y + .002, .004);
  }
  const PARTE = [ropaF, pielF, pantF, pieF], partes = (x, y, z, tipo) => PARTE.map(f => f(x, y, z, tipo));
  function peloD(e, gorro) { const f = peloD0(e); return gorro ? (x, y, z) => corta(f(x, y, z), y - .1, .02) : f; }
  function peloD0(e) {
    return (x, y, z) => { const an = Math.atan2(x, -z + .02), X = Math.abs(x), mecha = (Math.sin(an * 13) * .5 + .5) * .009; let d = elip(x, y - .015, z + .02, .24, .233, .234) + mecha; const borde = -(y * .913 - (z + .02) * .408) - .012 + Math.sin(an * 7) * .014 + Math.sin(x * 34 + 1) * .008; d = corta(d, borde, .028); d = corta(d, -elip(x, y, z - .015, .15, .145, .145), .01);
      if (e === 1) { const l = Math.max(elip(x, y + .1, z + .105, .222, .26, .15), -elip(x, y + .02, z - .04, .2, .235, .2)) + mecha * 1.3; d = une(d, l, .05); } if (e === 2) { const q = Math.hypot(x, y - .275, z + .05); d = une(d, q - .092 + Math.sin(Math.atan2(y - .275, x) * 3 + q * 60) * .004, .03); } if (e === 3) d = une(d, barra(X, y, z, .215, .03, -.03, .262, -.16, -.03, .058, .03) + Math.abs(Math.sin(y * 60)) * .005, .035); return d; };
  }
  const HUESOS = ['raiz', 'cabeza', 'piernaI', 'piernaD', 'rodillaI', 'rodillaD', 'brazoI', 'brazoD', 'codoI', 'codoD', 'pecho', 'tobilloI', 'tobilloD'];
  const guardado = {};
  // Complexiones: delgada, media, fuerte y redonda. Cuánto ensancha cada altura del cuerpo
  const ANCHO = [y => -.1 * ss(.16, .3, y) * (1 - ss(.66, .7, y)), () => 0, y => .1 * ss(.38, .58, y) * (1 - ss(.66, .71, y)) + .03 * (1 - ss(.66, .7, y)), y => (.06 + .15 * Math.exp(-Math.pow((y - .42) / .13, 2))) * ss(.12, .26, y) * (1 - ss(.63, .7, y))];
  function cuerpo(T, tipo, h, com = 1) {
    const k = 'c' + tipo + h + com; if (guardado[k]) return guardado[k]; if (com !== 1) { const b0 = cuerpo(T, tipo, h), b = b0.clone(), p = b.attributes.position, pa = b.attributes.parte, w = b.attributes.skinWeight, si = b.attributes.skinIndex, an = ANCHO[com]; for (let i = 0; i < p.count; i++) { let br = 0; for (const q of ['X', 'Y', 'Z', 'W']) { const j = si['get' + q](i); if (j > 5 && j < 10) br += w['get' + q](i); } const x = p.getX(i), y = p.getY(i), cu = pa.getY(i) > .5 && y > .64 ? 0 : 1, e = an(y) * cu, sg = x < 0 ? -1 : 1; p.setX(i, x * (1 + e) * (1 - br) + (x + sg * an(HY) * .11) * br); p.setZ(i, p.getZ(i) * (1 + e * (1 - br))); } return guardado[k] = b; }
    const CAJAS = [[-.44, bajoDe(tipo) - .05, -.29, .44, .72, .29], [-.47, .34, -.27, .47, 1.1, .27], [-.19, .04, -.11, .19, .42, .11], [-.19, -.03, -.13, .19, .15, .18]], trozos = CAJAS.map((c, i) => esculpe(T, (x, y, z) => PARTE[i](x, y, z, tipo), c, i === 3 ? h * .8 : h)), b = new T.BufferGeometry(), de = []; { const P = [], N = [], X = []; trozos.forEach((q, i) => { const o = P.length / 3; for (const v of q.attributes.position.array) P.push(v); for (const v of q.attributes.normal.array) N.push(v); for (const v of q.index.array) X.push(v + o); for (let j = 0; j < q.attributes.position.count; j++) de.push(i); }); b.setAttribute('position', new T.Float32BufferAttribute(P, 3)); b.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); b.setIndex(X); }
    const f = (x, y, z) => Math.min(...partes(x, y, z, tipo)), p = b.attributes.position, nn = b.attributes.normal, n = p.count, parte = new Float32Array(n * 4), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), ao = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), m = de[i], X = Math.abs(x), l = x < 0 ? 0 : 1; parte[i * 4 + m] = 1; let o = 0; for (const e of [.05, .12]) o += clamp(f(x + nn.getX(i) * e, y + nn.getY(i) * e, z + nn.getZ(i) * e) / e) * .5; ao[i] = .35 + .65 * o; if (m) ao[i] *= m === 1 ? .38 + .62 * ss(.004, .055, ropaF(x, y, z, tipo)) : m === 2 ? .45 + .55 * ss(0, .07, ropaF(x, y, z, tipo)) : .6 + .4 * ss(0, .03, pantF(x, y, z, tipo)); // sombra de contacto donde la prenda se apoya
      const w = new Float32Array(13), dx = X - HX, dy = y - HY, t = dx * SB - dy * CB, pe = Math.hypot(dx * CB + dy * SB, z), br = m === 1 && X > .27 && y < .62 ? 1 : ss(-.02, .06, t) * ss(.105, .062, pe) * (m > 1 ? 0 : 1), cab = (1 - br) * (m === 1 ? 1 : .5) * ss(.655, .7, y), re = 1 - br - cab;
      const co = ss(.09, .15, t); w[6 + l] = br * (1 - co); w[8 + l] = br * co; w[1] = cab; const der = ss(-.035, .035, x), pier = m > 1 ? ss(.31, .2, y) : .5 * ss(.44, .2, y), ro = m > 1 ? ss(.155, .1, y) : 0; for (const s of [0, 1]) { const c = re * pier * (s ? der : 1 - der); const to = m > 1 ? ss(.08, .05, y) : 0; w[2 + s] += c * (1 - ro); w[4 + s] += c * ro * (1 - to); w[11 + s] += c * ro * to; } const tr = re * (1 - pier), pc = ss(.36, .56, y); w[0] = tr * (1 - pc); w[10] = tr * pc;
      const or = [...w.keys()].sort((c, d) => w[d] - w[c]).slice(0, 4); let su = 0; for (const c of or) su += w[c]; or.forEach((c, j) => { si[i * 4 + j] = c; sw[i * 4 + j] = w[c] / su; });
    }
    b.setAttribute('parte', new T.BufferAttribute(parte, 4)); b.setAttribute('hueco', new T.BufferAttribute(ao, 1)); b.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); b.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); return guardado[k] = b;
  }
  const pelo = (T, e, h, gorro) => { const k = 'p' + e + h + (gorro ? 'g' : ''); return guardado[k] || (guardado[k] = esculpe(T, peloD(e, gorro), [-.34, -.42, -.32, .34, gorro ? .14 : .42, .28], h)); };
  // Copas y piedras modeladas a golpes de ruido
  function bulto(T, sem, fuerza, detalle, duro) { const b = new T.IcosahedronGeometry(1, detalle), p = b.attributes.position, c = []; for (let i = 0; i < 16; i++) { const z = 1 - (i + .5) / 8, a = i * 2.39996 + sem, s = Math.sqrt(1 - z * z); c.push([s * Math.cos(a), z, s * Math.sin(a), .5 + .5 * Math.abs(Math.sin(i * 7.3 + sem))]); } for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); let q = 0; for (const e of c) { const d = Math.max(0, x * e[0] + y * e[1] + z * e[2]); q = duro ? Math.max(q, d * e[3]) : Math.max(q, Math.pow(d, 9) * e[3]); } const r = duro ? 1.12 - q * fuerza : 1 - fuerza * .6 + q * fuerza; p.setXYZ(i, x * r, y * r, z * r); } b.computeVertexNormals();
    if (!duro) { const m = new Map(), n = b.attributes.normal, K = i => [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 1e3)).join(); for (let i = 0; i < p.count; i++) { const k = K(i), e = m.get(k) || [0, 0, 0]; e[0] += n.getX(i); e[1] += n.getY(i); e[2] += n.getZ(i); m.set(k, e); } for (let i = 0; i < p.count; i++) { const e = m.get(K(i)), l = Math.hypot(...e) || 1; n.setXYZ(i, e[0] / l, e[1] / l, e[2] / l); } } return b; }

  // Caja blanda: cantos redondos de radio r y caras algo abombadas
  function blando(T, w, h, d, r, bomba = 0) {
    const b = new T.BoxGeometry(w, h, d, 14, 8, 14), p = b.attributes.position, n = b.attributes.normal;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), cx = clamp(x, r - w / 2, w / 2 - r), cy = clamp(y, r - h / 2, h / 2 - r), cz = clamp(z, r - d / 2, d / 2 - r), ex = x - cx, ey = y - cy, ez = z - cz, l = Math.hypot(ex, ey, ez) || 1, q = 1 + bomba * (1 - Math.pow(2 * x / w, 2)) * (1 - Math.pow(2 * z / d, 2)); p.setXYZ(i, cx + ex / l * r, (cy + ey / l * r) * q, cz + ez / l * r); n.setXYZ(i, ex / l, ey / l, ez / l); }
    return b;
  }
  // Manta: cae sobre el colchón, marca el cuerpo de quien duerme y cuelga con pliegues a los lados
  function manta(T, x0, x1, alza, largo) {
    const A = Math.max(6, Math.round((x1 - x0) * 44)), B = 72, P = [], X = [], cima = x => mix(.375, .19, ss(.1, .52, x)) * (1 - .55 * ss(.62, .86, x));
    for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) {
      const x = mix(x0, x1, i / A), s = (j / B * 2 - 1) * (.5 + largo), t = Math.abs(s), g2 = Math.sign(s), cae = Math.max(0, t - .47), ab = Math.min(.05, cae), fol = Math.sin(x * 23 + g2) * .5 + Math.sin(x * 41 + 2) * .3, r = Math.exp(-Math.pow(t / .235, 2.8));
      const arruga = (Math.sin(x * 19 + s * 11 + Math.sin(s * 9) * 1.6) * .5 + Math.sin(x * 33 - s * 21) * .28) * .011 * (1 - ss(.0, .05, cae));
      const y = .458 + cima(x) * r + arruga + alza - Math.max(0, cae - .015) * (1 + fol * .12), z = g2 * (Math.min(t, .47) + Math.sin(ab / .05 * Math.PI / 2) * .035 + alza * (cae > 0 ? 1 : 0) + ss(.03, .2, cae) * (.022 + fol * .02)); P.push(x, y, z);
    }
    for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const o = i * (B + 1) + j; X.push(o, o + 1, o + B + 1, o + 1, o + B + 2, o + B + 1); }
    const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(P, 3)); b.setIndex(X); b.computeVertexNormals(); return b;
  }

  // Saco de dormir acolchado, con capucha tendida bajo la cabeza
  function saco(T, h) {
    return esculpe(T, (x, y, z) => {
      const u = clamp((x + .16) / 1.04), rz = mix(.335, .19, u * u * .55 + u * .45), ry = mix(.225, .125, u), q = Math.hypot((y - ry) / ry, z / rz); let d = (q - 1) * ry * .85 - Math.pow(Math.abs(Math.sin((x + .16) * 21)), .6) * .016;
      d = corta(d, Math.abs(x - .36) - .52, .09); d = corta(d, -elip(x + .2, y - .225, z, .16, .165, .25), .03);
      const cap = elip(x + .42, y - .045, z, .33, .06, .33) - Math.abs(Math.sin(x * 19)) * .006; return corta(une(d, cap, .06), -y + .004, .01);
    }, [-.82, -.03, -.42, .98, .52, .42], h);
  }

  // Monta el esqueleto y devuelve los huesos con los nombres que usa la animación
  function crea(T, tipo, colores, h, com) {
    const o = new T.Group(), H = HUESOS.map(n => { const b = new T.Bone(); b.name = n; return b; }), [raiz, cab, pi, pd, ri, rd, bi, bd, ci, cd, pecho, ti, td] = H; o.add(raiz); raiz.add(pi, pd, pecho); pecho.add(cab, bi, bd); pecho.position.y = .4; cab.position.y = .45;
    [pi, pd].forEach((b, i) => { b.position.set(i ? .09 : -.09, .22, 0); const r = i ? rd : ri; r.position.y = -.1; b.add(r); const q = i ? td : ti; q.position.y = -.07; r.add(q); }); [bi, bd].forEach((b, i) => { b.position.set(i ? HX : -HX, HY - .4, 0); b.rotation.z = i ? B : -B; const c = i ? cd : ci; c.position.y = -.125; b.add(c); });
    o.updateMatrixWorld(true); const m = new T.MeshLambertMaterial({ color: 0xffffff }); m.userData.cuerpo = colores; m.userData.bajo = bajoDe(tipo); const malla = new T.SkinnedMesh(cuerpo(T, tipo, h, com), m); malla.castShadow = malla.receiveShadow = true; malla.frustumCulled = false; o.add(malla); const esq = new T.Skeleton(H); malla.bind(esq, new T.Matrix4());
    return { o, t: raiz, cab, pi: [pi, pd], br: [bi, bd], ro: [ri, rd], to: [ti, td], co: [ci, cd], pecho, malla, esq };
  }
  // ---- andar: la zancada sale de los metros recorridos, no del reloj. El pie que apoya retrocede justo lo que avanza el cuerpo: no patina
  const LP = .17, ZAN = .235; // pierna de la cadera al tobillo, y lo que avanza el cuerpo mientras un pie está en el suelo
  function camina(u, metros, fase, corre) { // al correr, cada pie apoya menos rato y hay un momento en el aire
    const AP = corre ? .36 : .5, c0 = ((metros * AP / ZAN + fase) % 1 + 1) % 1; let apoyo = 0, aire = 1;
    u.pi.forEach((p, i) => { const c = (c0 + i * .5) % 1; let x, k = 0; if (c < AP) { x = ZAN / 2 - c / AP * ZAN; apoyo = x; aire = 0; } else { const q = (c - AP) / (1 - AP), e = q * q * (3 - 2 * q); x = -ZAN / 2 + e * ZAN; k = Math.sin(q * Math.PI); } const h = -Math.asin(clamp(x / LP, -.95, .95)) - k * (corre ? .75 : .42), ro = k * (corre ? 1.5 : .95); p.rotation.x = h; u.ro[i].rotation.x = ro; u.to[i].rotation.x = -(h + ro) + k * .25; });
    const a = c0 * Math.PI * 2, baja = Math.sqrt(LP * LP - apoyo * apoyo) - LP; u.t.position.y = aire ? .03 : baja;
    u.pecho.position.x = -Math.sin(a) * .016; u.pecho.rotation.set(.05, Math.cos(a) * .12, Math.sin(a) * .045); if (corre) u.t.rotation.x = .2; u.cab.rotation.z -= Math.sin(a) * .03; // el peso pasa de una pierna a otra
    const bz = corre ? 1 : .55; u.br[0].rotation.x = Math.cos(a) * bz; u.br[1].rotation.x = -Math.cos(a) * bz; u.co.forEach((q, i) => q.rotation.x = (corre ? -1.2 : -.4) - Math.max(0, i ? Math.cos(a) : -Math.cos(a)) * .35); return c0;
  }
  // Dónde está cada pie respecto al cuerpo, para comprobar que no resbala: [avance, ¿apoya?]
  const pies = (metros, fase, corre) => { const AP = corre ? .36 : .5, c0 = ((metros * AP / ZAN + fase) % 1 + 1) % 1; return [0, 1].map(i => { const c = (c0 + i * .5) % 1; return [c < AP ? ZAN / 2 - c / AP * ZAN : null, c < AP]; }); };
  // Rodillas, codos y pecho siguen a lo que ya hacen brazos y piernas
  function articula(u, anda, t, s, tumbada) {
    u.pi.forEach(p => p.scale.setScalar(tumbada > .6 ? .01 : 1)); const r = 1 + Math.sin(t * 2.1 + s) * .014; u.pecho.scale.set(r, 1, r); if (anda) return; u.pecho.position.x = 0;
    u.pi.forEach((p, i) => { const k = u.rod ? u.rod[i] : Math.max(0, p.rotation.x) * .8 + .02; u.ro[i].rotation.x = k; u.to[i].rotation.x = u.rod ? .1 : -(p.rotation.x + k) * .9; }); u.br.forEach((b, i) => { const v = u.cod && u.cod[i] !== null && u.cod[i] !== undefined ? u.cod[i] : -.12 - Math.sin(clamp(-b.rotation.x / 2.7) * Math.PI) * .75; u.co[i].rotation.x += (v - u.co[i].rotation.x) * .25; }); u.pecho.rotation.set(tumbada ? 0 : Math.sin(t * 2.1 + s) * .022, 0, tumbada ? 0 : Math.sin(t * .8 + s) * .025);
  }

  // ---- cara con formas mezclables: 0 párpados, 1 sonrisa, 2 sorpresa, 3 concentración, 4 miedo o pena
  const caras = {};
  // ojos: 0 redondos, 1 grandes, 2 rasgados, 3 pequeños
  const OJOS = [[1, 1], [1.28, 1.3], [1.3, .62], [.78, .78]];
  function cara(T, oj = 0) {
    if (caras[oj]) return caras[oj]; const caras1 = caras[oj] = {}, [ax, ay] = OJOS[oj]; const P = [], N = [], C = [], F = [[], [], [], [], []], X = [], oscuro = [.024, .014, .018], rosa = [.87, .25, .16], boca = [.25, .033, .026];
    const suma = (geo, col, f) => { const b = geo.index ? geo.toNonIndexed() : geo, p = b.attributes.position, n = b.attributes.normal; for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)]; P.push(...v); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(...col); for (let k = 0; k < 5; k++) F[k].push(...f(v, k)); } };
    const bolita = (x, y, z, a, b, c) => { const h = new T.SphereGeometry(1, 14, 10); h.scale(a, b, c); h.translate(x, y, z); return h; }, PL = [], PN = [], PF = [[], [], [], [], []];
    for (const s of [-1, 1]) {
      const ex = s * .078, ey = .01; suma(bolita(ex, ey, .188, .026 * ax, .034 * ay, .02), oscuro, ([x, y, z], k) => k === 0 ? [x, ey - .006 + (y - ey) * .07, z] : k === 2 ? [ex + (x - ex) * 1.22, ey + (y - ey) * 1.3, z] : k === 3 ? [x, ey - .004 + (y - ey) * .66, z] : k === 4 ? [ex + (x - ex) * 1.1, ey + (y - ey) * 1.16, z] : k === 1 ? [x, ey + .002 + (y - ey) * .86, z] : [x, y, z]);
      suma(bolita(ex + .009 * ax, ey + .013 * ay, .2045, .0075 * ax, .0085 * ay, .005), [1, .96, .9], ([x, y, z], k) => k === 0 ? [x, ey - .006, z - .012] : k === 2 ? [x + .002, y + .004, z] : k === 3 ? [x, ey - .004 + (y - ey) * .66, z] : [x, y, z]); // brillo en la mirada
      suma(bolita(s * .125, -.05, .162, .036, .024, .018), rosa, ([x, y, z], k) => k === 1 ? [x, y + .01, z + .003] : [x, y, z]);
      const ce = new T.BoxGeometry(.05, .011, .012, 6, 1, 1); ce.translate(ex, .063 + (ay > 1 ? .012 : 0), .186); suma(ce, oscuro, ([x, y, z], k) => { const d = (x - ex) * s / .025; return [x, k === 3 ? y - .004 + d * .002 : k === 4 ? y + .006 - d * .013 : k === 2 ? y + .02 - d * d * .004 : k === 1 ? y + .006 - d * d * .006 : y, z - Math.abs(d) * .002]; });
      // párpado: una tapa del color de la piel que baja sobre el ojo
      const pa = new T.SphereGeometry(1, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), q = pa.toNonIndexed(), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), v = (c, a) => [ex + x * .0285 * ax, ey + .006 + (c + y * a) * ay, .187 + z * .0235]; PL.push(...v(.027, .006)); PN.push(0, 0, 1); PF[0].push(...v(-.012, .045)); PF[1].push(...v(.02, .012)); PF[2].push(...v(.037, .004)); PF[3].push(...v(.008, .024)); PF[4].push(...v(.026, .008)); }
    }
    { const M1 = 12, fila = (k, i, j) => { const u = i / M1 * 2 - 1, an = [.042, .056, .021, .026, .034][k] !== undefined && k >= 0 ? [.03, .056, .021, .026, .036][k] : .042, x = u * (k < 0 ? .042 : k === 0 ? .042 : an), cu = k === 1 ? u * u * .024 - .012 : k === 4 ? -u * u * .016 + .006 + Math.sin(u * 7) * .0025 : k < 0 || k === 0 ? u * u * .007 - .003 : 0, al = k === 2 ? .02 * Math.sqrt(Math.max(0, 1 - u * u)) : k === 1 ? .0055 + (1 - u * u) * .007 : .0055; return [x, -.075 + cu + (j ? -al : k === 1 ? .0055 : al), .2 - x * x * 1.5]; };
      for (let i = 0; i < M1; i++) for (const [a, b] of [[i, 0], [i, 1], [i + 1, 1], [i, 0], [i + 1, 1], [i + 1, 0]]) { P.push(...fila(-1, a, b)); N.push(0, 0, 1); C.push(...boca); for (let k = 0; k < 5; k++) F[k].push(...fila(k, a, b)); } }
    const geo = (p, n, f, c) => { const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(p, 3)); b.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); if (c) b.setAttribute('color', new T.Float32BufferAttribute(c, 3)); b.morphAttributes.position = f.map(q => new T.Float32BufferAttribute(q, 3)); return b; };
    caras1.a = geo(P, N, F, C); caras1.b = geo(PL, PN, PF); return caras1;
  }
  g.Cuerpo3D = { cara, camina, pies, ZAN, blando, manta, saco, crea, articula, pelo, bulto, cuerpo, HUESOS };
})(window);
