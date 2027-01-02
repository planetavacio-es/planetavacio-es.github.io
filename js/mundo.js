// El mundo: dónde está cada Nupi, qué hace, por dónde camina y qué puerta abre.
// Hay UNO solo y no sabe nada de cámaras: la vista general y la de tu Nupi dibujan exactamente lo mismo.
// Todo ocurre sobre un plano en metros con el centro en la plaza (x, z).
(function (g) {
  'use strict';
  const TAU = Math.PI * 2, RC = .25, PARES = RC * 2, clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const fr = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
  const giro = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

  // op: { radio, solidos, edificios, sitios, sacos, tierra(x,z), caminos, salida, entrada }
  function crear(op) {
    const L = op.radio || 42, PASO = .25, N = Math.ceil(L * 2 / PASO), nav = new Uint8Array(N * N), coste = new Float32Array(N * N).fill(1);
    const ci = x => clamp(Math.floor((x + L) / PASO), 0, N - 1), cx = i => (i + .5) * PASO - L;
    // ---- objetos sólidos, repartidos en casillas de 1 m: cada Nupi solo mira los que tiene al lado
    const NC = Math.ceil(L * 2), casillas = Array.from({ length: NC * NC }, () => []), cc = x => clamp(Math.floor(x + L), 0, NC - 1);
    const alcance = o => o.r !== undefined ? o.r : Math.hypot(o.a, o.d);
    function apunta(o) { const q = alcance(o) + RC + .05; for (let i = cc(o.x - q); i <= cc(o.x + q); i++) for (let j = cc(o.z - q); j <= cc(o.z + q); j++) casillas[j * NC + i].push(o); }
    // Distancia de un punto al borde de un objeto (negativa si está dentro)
    function dist(o, x, z) {
      const dx = x - o.x, dz = z - o.z; if (o.r !== undefined) return Math.hypot(dx, dz) - o.r;
      const u = Math.abs(dx * o.c + dz * o.s) - o.a, v = Math.abs(-dx * o.s + dz * o.c) - o.d; return u > 0 || v > 0 ? Math.hypot(Math.max(u, 0), Math.max(v, 0)) : Math.max(u, v);
    }
    op.solidos.forEach(apunta);
    const edif = op.edificios.map((e, i) => { // ejes: u hacia la derecha de la fachada, v hacia fuera
      const w = (u, v) => ({ x: e.x + u * e.c + v * e.s2, z: e.z + u * e.s + v * e.c2 });
      const o = { ...e, i, w, abre: 0, quiere: 0, turno: null, cola: [], plazas: e.plazas.map((p, j) => ({ ...p, ...w(p.u, p.v), pie: p.pie && w(...p.pie), g: p.g === undefined ? undefined : Math.atan2(e.s2, e.c2) + p.g, j, de: null, e: null })), fuera: w(0, e.frente + 1), dentro: w(0, e.umbral), bis: w(-e.ancho, e.frente) };
      o.plazas.forEach(p => p.e = o); const q = w(0, e.frente); o.hoja = { x: q.x, z: q.z, a: e.ancho, d: .07, c: e.c, s: e.s, puerta: o }; apunta(o.hoja); return o;
    });
    // Barrido de la hoja al girar, y el paso libre que se deja delante mientras la puerta se usa
    const barre = (o, x, z) => { if (!o.gira) return false; const dx = x - o.bis.x, dz = z - o.bis.z; return Math.hypot(dx, dz) < o.ancho * 2 + RC + .02 && dx * o.s2 + dz * o.c2 > -.05; }, enBarrido = (o, x, z) => { const dx = x - o.x, dz = z - o.z, v = dx * o.s2 + dz * o.c2 - o.frente; return (Math.abs(dx * o.c + dz * o.s) < o.ancho + .28 && v > -.05 && v < 1.5) || barre(o, x, z); };
    // La orilla: nadie pone un pie en el agua, ni al rodear a otro. Quien ya estuviera mojado puede salir
    const moj = new Int8Array(Math.ceil(L * 20) ** 2), NM = Math.ceil(L * 20), moja = (x, z) => { const i = clamp(Math.round((x + L) * 10), 0, NM - 1), j = clamp(Math.round((z + L) * 10), 0, NM - 1), k = j * NM + i; if (!moj[k]) moj[k] = op.seco && !op.seco(i / 10 - L, j / 10 - L) ? 2 : 1; return moj[k] === 2; };
    const libreObj = (x, z, a, m = RC) => { if (moja(x, z) && !(a && moja(a.x, a.z))) return false; const l = casillas[cc(z) * NC + cc(x)]; for (const o of l) { if (o.puerta && a && o.puerta.turno === a && o.puerta.abre > .97) continue; if (dist(o, x, z) < m - 1e-6) return false; } if (Math.hypot(x, z) > L - 1) return false; for (const o of edif) if ((o.abre > 0 || o.quiere) && o.turno !== a && Math.abs(x - o.x) < 4 && Math.abs(z - o.z) < 4 && enBarrido(o, x, z) && !(a && enBarrido(o, a.x, a.z))) return false; return true; };
    // ---- mapa de por dónde se puede pasar
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (!op.tierra(cx(i), cx(j)) || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(q => moja(cx(i) + q[0] * .2, cx(j) + q[1] * .2))) nav[j * N + i] = 1;
    const raspa = (o, m) => { const q = alcance(o) + m; for (let j = ci(o.z - q); j <= ci(o.z + q); j++) for (let i = ci(o.x - q); i <= ci(o.x + q); i++) if (dist(o, cx(i), cx(j)) < m) nav[j * N + i] = 1; };
    for (const o of op.solidos) raspa(o, RC + .04); for (const e of edif) { raspa(e.hoja, RC + .04); for (let j = ci(e.z - 2.6); j <= ci(e.z + 2.6); j++) for (let i = ci(e.x - 2.6); i <= ci(e.x + 2.6); i++) { const dx = cx(i) - e.x, dz = cx(j) - e.z, u = dx * e.c + dz * e.s, v = dx * e.s2 + dz * e.c2; if ((Math.abs(u) < e.semiU && v < e.frente && v > -e.semiV) || barre(e, cx(i), cx(j))) nav[j * N + i] = 1; else if (Math.hypot(cx(i) - e.fuera.x, cx(j) - e.fuera.z) < .6) coste[j * N + i] = 3; } }
    // Los pasos justos cuestan más: se prefiere ir por donde caben dos
    for (const o of [...op.solidos, ...edif.map(x => x.hoja)]) { const q = alcance(o) + .68; for (let j = ci(o.z - q); j <= ci(o.z + q); j++) for (let i = ci(o.x - q); i <= ci(o.x + q); i++) if (!nav[j * N + i] && coste[j * N + i] === 1 && dist(o, cx(i), cx(j)) < .68) coste[j * N + i] = 2.4; }
    // Caminos que se hacen al andar: cuánto se ha pisado cada casilla. «fondo» es el uso de estos días y «vivo» lo que se pisa ahora
    const fondo = new Float32Array(N * N), vivo = new Float32Array(N * N), base = new Float32Array(N * N);
    base.set(coste); for (const p of op.caminos || []) { const q = .32; for (let j = ci(p.z - q); j <= ci(p.z + q); j++) for (let i = ci(p.x - q); i <= ci(p.x + q); i++) if (coste[j * N + i] === 1) coste[j * N + i] = .62; }
    const pisado = k => fondo[k] + vivo[k];
    const marcaCoste = () => { for (let k = 0; k < N * N; k++) if (!nav[k] && base[k] === 1) { const w = pisado(k); coste[k] = w > .3 ? 1 - .38 * Math.min(1, (w - .3) / .5) : 1; } }, olvida = f => { for (let k = 0; k < N * N; k++) vivo[k] *= f; };
    // Solo cuenta como libre lo que está unido a la plaza: así nadie elige un rincón al que no se puede llegar
    { const ok = new Uint8Array(N * N); let p = -1; for (let q = 0; q < 200 && p < 0; q++) { const a = q * 2.4, r = Math.sqrt(q) * .4, k = ci(Math.sin(a) * r) * N + ci(Math.cos(a) * r); if (!nav[k]) p = k; } const pila = [p]; ok[p] = 1; while (pila.length) { const k = pila.pop(), i = k % N; for (const q of [i ? k - 1 : -1, i < N - 1 ? k + 1 : -1, k - N, k + N]) if (q >= 0 && q < N * N && !nav[q] && !ok[q]) { ok[q] = 1; pila.push(q); } } for (let k = 0; k < N * N; k++) if (!ok[k]) nav[k] = 1; }
    const pasa = (x, z) => !nav[ci(z) * N + ci(x)];
    const limpio = (x, z) => pasa(x, z) && casillas[cc(z) * NC + cc(x)].every(o => dist(o, x, z) >= RC + .01);
    function cerca(x, z, max = 6) { if (limpio(x, z)) return { x, z }; for (let q = PASO; q < max; q += PASO) for (let i = 0, n = Math.ceil(q * 14); i < n; i++) { const a = i / n * TAU, X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q; if (limpio(cx(ci(X)), cx(ci(Z)))) return { x: cx(ci(X)), z: cx(ci(Z)) }; } return null; }

    // ---- A*: la ruta más corta, prefiriendo los caminos de tierra y rodeando a quien está parado
    const G = new Float32Array(N * N), De = new Int32Array(N * N), Ve = new Uint32Array(N * N), Ce = new Uint32Array(N * N); let vez = 0; const mont = [], mf = [];
    const mete = (k, f) => { let i = mont.length; mont.push(k); mf.push(f); while (i) { const p = (i - 1) >> 1; if (mf[p] <= f) break; mont[i] = mont[p]; mf[i] = mf[p]; i = p; } mont[i] = k; mf[i] = f; };
    const saca = () => { const k = mont[0], f = mf.pop(), u = mont.pop(), n = mont.length; if (n) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= n) break; if (c + 1 < n && mf[c + 1] < mf[c]) c++; if (mf[c] >= f) break; mont[i] = mont[c]; mf[i] = mf[c]; i = c; } mont[i] = u; mf[i] = f; } return k; };
    const quietos = new Map(); // casillas ocupadas por Nupis parados
    function ruta(x0, z0, x1, z1) {
      const a = cerca(x0, z0), b = cerca(x1, z1); if (!a || !b) return null; const justo = casillas[cc(z1) * NC + cc(x1)].every(o => dist(o, x1, z1) >= RC + .003) && Math.hypot(b.x - x1, b.z - z1) < .6; const ini = ci(a.z) * N + ci(a.x), fin = ci(b.z) * N + ci(b.x), fi = fin % N, fj = (fin / N) | 0; vez++; mont.length = mf.length = 0; G[ini] = 0; Ve[ini] = vez; De[ini] = -1; mete(ini, 0); let n = 0;
      while (mont.length && n++ < 60000) { const k = saca(); if (k === fin) { const l = []; for (let q = k; q >= 0; q = De[q]) l.push({ x: cx(q % N), z: cx((q / N) | 0) }); l.reverse(); return alisa(l, justo ? { x: x1, z: z1 } : b); } if (Ce[k] === vez) continue; Ce[k] = vez; const i = k % N, j = (k / N) | 0;
        for (let dj = -1; dj < 2; dj++) for (let di = -1; di < 2; di++) { if (!di && !dj) continue; const I = i + di, J = j + dj; if (I < 0 || J < 0 || I >= N || J >= N) continue; const q = J * N + I; if (nav[q] || Ce[q] === vez || (di && dj && (nav[j * N + I] || nav[J * N + i]))) continue; const c = G[k] + (di && dj ? 1.4142 : 1) * (coste[q] + (quietos.get(q) || 0)); if (Ve[q] === vez && c >= G[q]) continue; Ve[q] = vez; G[q] = c; De[q] = k; mete(q, c + Math.hypot(I - fi, J - fj) * .62); } }
      return null;
    }
    const recta = (a, b) => { const l = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(l / .1); for (let i = 1; i <= n; i++) if (!pasa(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n)) return false; return true; };
    function alisa(l, fin) { const o = []; let i = 0; while (i < l.length - 1) { let j = Math.min(l.length - 1, i + 11); while (j > i + 1 && !recta(l[i], l[j])) j--; o.push(l[j]); i = j; } if (!o.length) o.push(l[0]); o[o.length - 1] = fin; return o; }

    // ---- sitios: cada uno tiene puestos libres, separados entre sí. Nadie ocupa el puesto de otro
    if (typeof op.entrada === 'function') { const q = op.entrada({ cerca }); op.entrada = q.lejos; op.sitios.entrada = q.sitio; }
    const sitios = {}, ocupados = new Map(), junto = (x, z, m) => { for (let i = Math.floor(x) - 1; i < Math.floor(x) + 2; i++) for (let j = Math.floor(z) - 1; j < Math.floor(z) + 2; j++) for (const p of ocupados.get(i * 1000 + j) || []) if (Math.hypot(p.x - x, p.z - z) < m) return true; return false; }, apuntaP = p => { const k = Math.floor(p.x) * 1000 + Math.floor(p.z); if (!ocupados.has(k)) ocupados.set(k, []); ocupados.get(k).push(p); return p; }, buenSitio = (x, z) => limpio(x, z) && !edif.some(o => enBarrido(o, x, z));
    for (const [k, s] of Object.entries({ ...op.sitios, prado: { x: 0, z: 0, min: 5, max: op.prado || 27, tope: op.prado ? 260 : 700 } })) {
      const l = (s.puestos || []).flatMap(p => p.asiento ? (buenSitio(p.borde.x, p.borde.z) && !junto(p.x, p.z, .5) ? [apuntaP({ ...p, de: null })] : []) : buenSitio(p.x, p.z) && !junto(p.x, p.z, .6) ? [apuntaP({ ...p, de: null })] : []); sitios[k] = { ...s, puestos: l, lleno: 0 };
      for (let q = s.min || 0; q < (s.max === undefined ? 7 : s.max) && l.length < (s.tope || 90); q += .45) for (let i = 0, n = Math.max(1, Math.round(q * TAU / .9)); i < n; i++) { const a = i / n * TAU + q * 1.7 + (s.giro || 0), x = s.x + Math.sin(a) * q, z = s.z + Math.cos(a) * q; if (!buenSitio(x, z) || (coste[ci(z) * N + ci(x)] !== 1 && coste[ci(z) * N + ci(x)] < 2.3) || coste[ci(z) * N + ci(x)] === 3 || junto(x, z, .95)) continue; l.push(apuntaP({ x, z, g: s.mira ? Math.atan2(s.mira.x - x, s.mira.z - z) : a + Math.PI, de: null })); }
    }
    const sacos = op.sacos.map((s, i) => { const o = { ...s, i, de: null, borde: cerca(s.x + s.nx * .75, s.z + s.nz * .75, 2) }; return o; }).filter(s => s.borde);

    // ---- Nupis
    const lista = [], porId = new Map(), rejilla = new Map(), cr = (x, z) => Math.floor(x) * 1000 + Math.floor(z); let reloj = 0, tormenta = 0, pendientes = [];
    const cuerpo = a => a.fase !== 'tumbado' && a.fase !== 'sentado' && !(a.fase === 'levanta' && !a.pie0);
    const vecinos = (x, z, f) => { const i = Math.floor(x), j = Math.floor(z); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const l = rejilla.get((i + a) * 1000 + j + b); if (l) for (const o of l) if (f(o)) return o; } return null; };
    const choca = (a, x, z) => vecinos(x, z, o => o !== a && cuerpo(o) && Math.hypot(o.x - x, o.z - z) < PARES);
    const libre = (a, x, z) => libreObj(x, z, a) && !choca(a, x, z);
    function muda(a, x, z) { const k0 = cr(a.x, a.z), k1 = cr(x, z); if (k0 !== k1 || !a.en) { const l = rejilla.get(k0); if (a.en && l) l.splice(l.indexOf(a), 1); if (!rejilla.has(k1)) rejilla.set(k1, []); rejilla.get(k1).push(a); a.en = true; } a.x = x; a.z = z; }
    const quitaR = a => { const l = rejilla.get(cr(a.x, a.z)); if (a.en && l) l.splice(l.indexOf(a), 1); a.en = false; };

    const planDe = (a, min) => { let p = a.plan[0]; for (const q of a.plan) if (q[0] <= min) p = q; return p; };
    const suelta = a => { if (a.puesto) { a.puesto.de = null; a.puesto = null; } };
    // Elige adónde ir según el plan. Devuelve { edif|saco|puesto }
    const DENTRO = { taller: 'taller', clinica: 'clinica', escuela: 'escuela', torre: 'torre', laboratorio: 'observatorio', refugio: 'refugio', campo: 'almacen', mar: 'faro' };
    const hueco = (e, cama) => e.plazas.find(p => !p.de && !!p.cama === !!cama) || null, PASEOS = ['prado', 'plaza', 'prado', 'mercado', 'mirador', 'mar', 'prado', 'bosque', 'campo', 'casa'];
    function elige(a, p) {
      const [, sitio, , ev] = p, s = fr(a.id + sitio + p[0]);
      const resguardo = tormenta > .35 && sitio !== 'cama' && fr(a.id + 'valor') > .12;
      if (sitio === 'cama') { const casas = edif.filter(e => e.tipo === 'casa'), k = Math.floor(fr(a.id + 'casa') * casas.length); for (let i = 0; i < casas.length; i++) { const h = hueco(casas[(i + k) % casas.length], true); if (h) return h; } const l = sacos.filter(q => !q.de); if (l.length) return l[Math.floor(fr(a.id + 'saco') * l.length)]; return puesto('plaza', a, s); }
      if (resguardo || sitio === 'hogar') { const o = [...edif].sort((x, y) => Math.hypot(x.x - a.x, x.z - a.z) - Math.hypot(y.x - a.x, y.z - a.z)); const l = resguardo ? o : o.filter(e => e.tipo === 'casa'); for (const e of l) { const h = hueco(e, false); if (h) return h; } if (resguardo) { const h = puesto('alero', a, s); if (h) return h; } return puesto('casa', a, s); }
      if (DENTRO[sitio] && !ev) { const e = edif.find(x => x.tipo === DENTRO[sitio]); if (e && s < .6) { const h = hueco(e, false); if (h) return h; } }
      return puesto(sitio, a, s);
    }
    function puesto(k, a, s) { const t = sitios[k] || sitios.plaza, l = t.puestos.filter(p => !p.de && !(p.asiento && a.estado === 'trabajando')); const sien = l.filter(p => p.asiento); if (sien.length && s > .45 && (tormenta < .35)) return sien[Math.floor((s - .45) / .55 * sien.length * .999)]; if (!l.length) return k === 'prado' ? null : puesto(k === 'plaza' ? 'prado' : 'plaza', a, s); const esp = l.filter(p => p.amb); if (esp.length && s < .5) return esp[Math.floor(s * 2 * esp.length)]; return l[Math.floor(Math.pow(s, 1.5) * Math.min(l.length, 26))]; }

    function pon(a, d, ya) { suelta(a); a.celebra = 0; a.intentos = 0; a.social = null; a.gesto = null; a.puesto = d; d.de = a; a.prox = reloj + 18 + fr(a.id + reloj) * 30; if (!ya) return sal(a);
      if (d.asiento) { if (d.e) a.edif = d.e; muda(a, d.x, d.z); a.fase = 'sentado'; a.g = d.g; a.llego = true; }
      else if (d.e) { a.edif = d.e; muda(a, d.x, d.z); a.fase = d.cama ? 'tumbado' : 'quieto'; a.g = d.cama ? d.g : Math.atan2(d.e.s2, d.e.c2); a.llego = true; } else if (d.nx !== undefined) { muda(a, d.x, d.z); a.fase = 'tumbado'; a.g = d.g; a.llego = true; } else { muda(a, d.x, d.z); a.g = d.g || 0; a.fase = 'quieto'; a.llego = true; } }
    // Ponerse en marcha: levantarse, salir por la puerta si está dentro y buscar ruta
    function sal(a) {
      a.llego = false; a.v = a.v || 0; if (a.fase === 'tumbado' || a.fase === 'sentado') { a.fase = 'levanta'; a.t = 0; a.de = { x: a.ox = a.x, z: a.oz = a.z }; a.sube = 0; return; }
      if (a.edif && a.puesto && a.puesto.e === a.edif) { a.fase = 'aplaza'; return; } if (a.edif) { pideTurno(a, a.edif, true); a.fase = 'espera_salir'; return; } traza(a);
    }
    function traza(a) { a.fase = 'piensa'; a.aparta = 0; if (!pendientes.includes(a)) pendientes.push(a); }
    function pideTurno(a, e, sale) { if (e.cola.some(q => q.a === a) || e.turno === a) return; e.cola.push({ a, sale }); }
    const meta = a => { const d = a.puesto; return d.e ? d.e.fuera : d.borde || d; };
    // Dónde esperar: en fila junto a la fachada, al lado contrario de las bisagras
    const fila = (e, n) => { for (let k = n; k < n + 8; k++) { const q = e.w(e.ancho + .75 + (k % 3) * .62, e.frente + .62 + Math.floor(k / 3) * .62), c = cerca(q.x, q.z, 1.2); if (c) return c; } return e.fuera; };

    // Un paso: avanza si el sitio está libre; si no, se desliza por el borde. Nunca acepta un sitio ocupado, así que nada se atraviesa
    const ANG = [0, .35, -.35, .75, -.75, 1.15, -1.15, 1.55, -1.55, 2.1, -2.1];
    function avanza(a, tx, tz, vel, dt, recto) {
      const dx = tx - a.x, dz = tz - a.z, d = Math.hypot(dx, dz); if (d < 1e-4) { a.v = 0; return true; } const paso = Math.min(d, vel * dt), b = Math.atan2(dx, dz);
      const prueba = k => { const s = Math.abs(k) > 1.2 ? .7 : 1, x = a.x + Math.sin(b + k) * paso * s, z = a.z + Math.cos(b + k) * paso * s; if (!libre(a, x, z)) return false; const x0 = a.x, z0 = a.z; muda(a, x, z); const m = Math.hypot(x - x0, z - z0); a.anda += m; if (!a.edif) { const k = ci(z) * N + ci(x); if (vivo[k] < 1) vivo[k] += m * .05; } a.v = m / dt; a.g += giro(a.g, b + k) * Math.min(1, dt * 9); return true; };
      if (recto) { if (prueba(0)) { a.traba = 0; return d <= paso + 1e-4; } a.v = 0; a.traba += dt; return false; }
      if (a.lado && a.ladoT > reloj) { for (const k of [0, .35, .75, 1.15, 1.55, 2.1]) if (prueba(k * a.lado)) { a.traba = Math.max(0, a.traba + (k > 1 ? dt * .6 : -dt)); if (k) a.ladoT = reloj + .5; return Math.hypot(tx - a.x, tz - a.z) < .03; } }
      for (const k of ANG) if (prueba(k)) { if (k) { a.lado = Math.sign(k); a.ladoT = reloj + .5; } a.traba = Math.max(0, a.traba + (Math.abs(k) > 1 ? dt * .6 : -dt)); return Math.hypot(tx - a.x, tz - a.z) < .03; }
      a.v = 0; a.traba += dt; return false;
    }
    // Igual, pero por una ruta calculada que rodea lo que haya en medio
    function llega(a, tx, tz, vel, dt) {
      const r = a.rt; if (!r || r.x !== tx || r.z !== tz || a.traba > 1.2) { if (reloj < (a.rtT || 0)) return avanza(a, tx, tz, vel, dt); a.rtT = reloj + .7; a.traba = Math.min(a.traba, .3); a.rt = { x: tx, z: tz, l: ruta(a.x, a.z, tx, tz) || [{ x: tx, z: tz }], i: 0 }; }
      const q = a.rt, p = q.l[q.i], fin = q.i === q.l.length - 1, d = Math.hypot(p.x - a.x, p.z - a.z); const ya = avanza(a, p.x, p.z, vel, dt); if (fin) return ya && Math.hypot(tx - a.x, tz - a.z) < .03; if (ya || d < .2) q.i++; return false;
    }
    const mira = (a, g0, dt) => { a.v = 0; const d = giro(a.g, g0); a.g += d * Math.min(1, dt * 8); return Math.abs(d) < .12; };

    const PARA = new Set(['quieto', 'anda', 'deja_paso', 'sentado']);
    function mueve(a, dt) {
      const d = a.puesto, e = d && d.e;
      if (a.rapida) { const q = a.rapida; if (!q.t0 && PARA.has(a.fase) && !a.social) q.t0 = reloj; if (q.t0) { if (reloj - q.t0 > q.dura) a.rapida = null; else { a.v = 0; return; } } else if (reloj - q.pide > 40) a.rapida = null; }
      switch (a.fase) {
        case 'piensa': a.v = 0; if (!pendientes.includes(a)) pendientes.push(a); return;
        case 'anda': {
          const q = a.ruta[a.i], fin = a.i === a.ruta.length - 1, cola = e && fin && Math.hypot(a.x - e.fuera.x, a.z - e.fuera.z) < 2.2; if (cola) { pideTurno(a, e, false); a.fase = 'cola'; a.traba = 0; return; }
          const r = Math.hypot(q.x - a.x, q.z - a.z), corre = !fin && (a.corre || (a.refugiado && tormenta > .35)), vel = a.vel * (fin ? clamp(r / .5, .35, 1) : corre ? 1.75 : 1), ya = avanza(a, q.x, q.z, vel, dt); if (ya || (r < .3 && !fin)) { a.i++; a.traba = 0; if (a.i >= a.ruta.length) { a.v = 0; if (a.aparta) { a.fase = 'deja_paso'; return; } if (d.borde) { a.fase = 'acuesta'; a.t = 0; a.de = { x: a.ox = a.x, z: a.oz = a.z }; a.sube = 0; } else { a.fase = 'quieto'; a.llego = true; } } return; }
          { const m = Math.floor(a.anda); if (m !== a.metro) { a.metro = m; if (!fin && a.traba === 0 && fr(a.id + 't' + m) < (a.dato.z === 3 ? .012 : .0035) * (corre ? 2 : 1)) { a.fase = 'tropieza'; a.t = 0; return; } } }
          if (a.traba > 1.6) { a.traba = 0; a.intentos = (a.intentos || 0) + 1; if (a.intentos % 2 === 0 && fr(a.id + Math.floor(reloj)) < .5) { // dos que se cruzan en un paso estrecho: uno se aparta y deja pasar
            for (let n = 0; n < 24; n++) { const an = fr(a.id + reloj + n) * TAU, q2 = 1.2 + n * .12, x = a.x + Math.sin(an) * q2, z = a.z + Math.cos(an) * q2; if (limpio(x, z) && !choca(a, x, z)) { const l = ruta(a.x, a.z, x, z); if (l && l.length < 5) { a.ruta = l; a.i = 0; a.aparta = reloj + 7; return; } } } }
          if (a.intentos > 4 && !e && !d.borde) { a.intentos = 0; if (r < 1.2 && fin) { a.fase = 'quieto'; a.llego = true; return; } } traza(a); } return;
        }
        case 'tropieza': a.v = 0; a.t += dt; if (a.t > 1.5) a.fase = 'anda'; return;
        case 'sentado': a.v = 0; if (reloj > a.prox + 25) { a.prox = reloj + 20 + fr(a.id + reloj) * 40; if (a.estado === 'despierto' && !a.ev && fr(a.id + reloj + 's') < .7) pasea(a); else if (a.estado !== 'durmiendo' && fr(a.id + reloj + 'sr') < .5) recoloca(a); } return;
        case 'deja_paso': a.v = 0; if (reloj > a.aparta) { a.aparta = 0; traza(a); } return;
        case 'cola': { // espera su turno en fila y solo entonces se pone delante de la puerta
          if (e.turno !== a) { const n = e.cola.filter(q => !q.sale).findIndex(q => q.a === a); const q = a.sitioCola && a.nCola === n ? a.sitioCola : (a.nCola = n, a.sitioCola = fila(e, n)); if (Math.hypot(q.x - a.x, q.z - a.z) > .06) { const r = Math.hypot(q.x - a.x, q.z - a.z); llega(a, q.x, q.z, a.vel * clamp(r / .4, .3, .8), dt); } else mira(a, Math.atan2(e.fuera.x - a.x, e.fuera.z - a.z), dt); return; }
          if (llega(a, e.fuera.x, e.fuera.z, a.vel * .8, dt)) { a.fase = 'llama'; a.t = 0; a.traba = 0; a.espT = 0; } else if ((a.espT = (a.espT || 0) + dt) > 14) { a.espT = 0; e.turno = null; e.cola.push({ a, sale: false }); } return;
        }
        case 'llama': if (mira(a, Math.atan2(-e.s2, -e.c2), dt)) { a.t += dt; if (a.t > .55) { e.quiere = 1; a.fase = 'abre'; } } return;
        case 'abre': mira(a, Math.atan2(-e.s2, -e.c2), dt); if (e.abre >= 1) { a.fase = 'cruza'; } return;
        case 'cruza': if (avanza(a, e.dentro.x, e.dentro.z, .8, dt, true)) { e.quiere = 0; a.edif = e; a.fase = 'cierra'; } return;
        case 'cierra': a.v = 0; if (e.abre <= 0) { a.fase = 'acomoda'; } return;
        case 'acomoda': { const q = d.cama || d.asiento ? d.pie : d; if (avanza(a, q.x, q.z, .7, dt, true) || a.traba > 2) { a.traba = 0; e.turno = null; if (d.cama || d.asiento) { a.fase = 'acuesta'; a.t = 0; a.de = { x: a.ox = a.x, z: a.oz = a.z }; a.sube = 0; } else { a.fase = 'quieto'; a.llego = true; } } return; }
        case 'aplaza': { const q = d.cama || d.asiento ? d.pie : d; if (avanza(a, q.x, q.z, .6, dt, true) || a.traba > 1) { a.traba = 0; if (d.cama || d.asiento) { a.fase = 'acuesta'; a.t = 0; a.de = { x: a.ox = a.x, z: a.oz = a.z }; a.sube = 0; } else { a.fase = 'quieto'; a.llego = true; } } return; }
        case 'acuesta': a.v = 0; a.t += dt / .9; { const u = clamp(a.t, 0, 1), k = u * u * (3 - 2 * u); a.ox = a.de.x + (d.x - a.de.x) * k; a.oz = a.de.z + (d.z - a.de.z) * k; a.sube = k; a.g += giro(a.g, d.g) * Math.min(1, dt * 7); if (u >= 1) { muda(a, d.x, d.z); a.fase = d.asiento ? 'sentado' : 'tumbado'; a.prox = reloj + 15 + fr(a.id + reloj) * 50; a.llego = true; a.g = d.g; } } return;
        case 'levanta': { a.v = 0; const o = a.cama0; if (!a.pie0) { const q = o.pie || o.borde; if (choca(a, q.x, q.z)) return; a.pie0 = q; muda(a, q.x, q.z); } a.t += dt / .9; const u = clamp(a.t, 0, 1), k = u * u * (3 - 2 * u); a.ox = a.de.x + (a.pie0.x - a.de.x) * k; a.oz = a.de.z + (a.pie0.z - a.de.z) * k; a.sube = 1 - k; if (u >= 1) { a.pie0 = null; a.sube = 0; a.fase = 'quieto'; if (o && o.asiento === undefined && !a.fuera) { a.fase = 'estira'; a.t = 0; } else sal(a); } return; }
        case 'estira': a.v = 0; a.t += dt; if (a.t > 2.4) { a.fase = 'quieto'; sal(a); } return;
        case 'espera_salir': { const o = a.edif; a.v = 0; if (o.turno === a) { a.fase = 'va_puerta'; } return; }
        case 'va_puerta': { const o = a.edif; if (avanza(a, o.dentro.x, o.dentro.z, .7, dt, true) || a.traba > 2) { a.fase = 'mira_fuera'; a.t = 0; a.traba = 0; } return; }
        case 'mira_fuera': { const o = a.edif; if (mira(a, Math.atan2(o.s2, o.c2), dt)) { a.t += dt; if (a.t > .45 && !choca(a, o.fuera.x, o.fuera.z) && !vecinos(o.fuera.x - o.s2 * .5, o.fuera.z - o.c2 * .5, q => q !== a && cuerpo(q) && enBarrido(o, q.x, q.z))) { o.quiere = 1; a.fase = 'abre_sale'; } } return; }
        case 'abre_sale': if (a.edif.abre >= 1) a.fase = 'cruza_sale'; return;
        case 'cruza_sale': { const o = a.edif; if (avanza(a, o.fuera.x, o.fuera.z, .8, dt, true)) { o.quiere = 0; a.fase = 'cierra_sale'; } return; }
        case 'cierra_sale': { const o = a.edif; a.v = 0; if (o.abre <= 0) { o.turno = null; a.edif = null; traza(a); } return; }
        case 'quieto': quieto(a, dt); return;
      }
    }
    // ---- parados: miran lo suyo, charlan con quien tienen al lado y de vez en cuando cambian de puesto
    const GESTOS = ['charla', 'risa', 'saludo', 'hombros', 'charla', 'baile', 'senala', 'choque', 'abrazo', 'charla', 'pelea'], HABLA = { abrazo: 7, choque: 5, saludo: 4, pelea: 5 };
    function quieto(a, dt) {
      a.v = 0; const d = a.puesto; if (!d) return; const s = a.social;
      if (s) { const o = s.con; if (!o.social || o.social.con !== a) { a.social = null; a.gesto = null; a.fase = 'anda'; a.ruta = [d]; a.i = 0; return; }
        if (s.va) { const r = Math.hypot(s.x - a.x, s.z - a.z); if (avanza(a, s.x, s.z, a.vel * clamp(r / .4, .3, .8), dt)) s.va = false; else if (a.traba > 1.2 || reloj > s.fin) { a.social = o.social = null; a.gesto = o.gesto = null; a.traba = 0; a.fase = 'anda'; a.ruta = [d]; a.i = 0; } return; }
        const m = mira(a, Math.atan2(o.x - a.x, o.z - a.z), dt); if (m && !o.social.va) { if (!s.t0) s.t0 = o.social.t0 = reloj; a.gesto = s.g; } if (s.t0 && reloj - s.t0 > s.dura) { a.social = o.social = null; a.gesto = o.gesto = null; for (const q of [a, o]) { q.prox = reloj + 14 + fr(q.id + reloj) * 26; if (q.puesto && Math.hypot(q.x - q.puesto.x, q.z - q.puesto.z) > .05) { q.fase = 'anda'; q.ruta = [q.puesto]; q.i = 0; } } } return; }
      mira(a, d.g === undefined ? a.g : d.g + Math.sin(reloj * .11 + a.s * 9) * .25, dt); if (reloj < a.prox || a.fuera) return; a.prox = reloj + 11 + fr(a.id + reloj) * 22;
      if (a.celebra > reloj || a.ev === 'viaje') return; if (tormenta < .35 && !a.rapida && (a.estado === 'trabajando' ? fr(a.id + reloj + 'rt') < .13 : a.ev && a.ev !== 'estrellas' && fr(a.id + reloj + 're') < (a.ev === 'mercado' ? .3 : .08)) && recoloca(a)) return; const libreA = a.estado === 'despierto' && !a.ev && tormenta < .35; if (a.edif) { if (libreA && fr(a.id + reloj + 'e') < .22) pasea(a); return; }
      if (libreA && fr(a.id + reloj + 'w') < .5 && pasea(a)) return;
      if (a.estado === 'trabajando' && a.meta !== 'prado' && !d.amb && fr(a.id + reloj + 'r') < .22) { const l = sitios.prado.puestos.filter(p => !p.de && Math.hypot(p.x - a.x, p.z - a.z) < 9); if (l.length) { const k = a.meta; pon(a, l[Math.floor(fr(a.id + reloj + 'q') * l.length)]); a.meta = k; a.prox = reloj + 6; a.recado = true; return; } }
      if (a.meta !== 'mercado' && fr(a.id + reloj + 'c') < .6) { // saluda a alguien cercano que también esté parado
        let mejor = null, m = 3.4; for (const o of lista) if (o !== a && o.fase === 'quieto' && !o.social && !o.edif && o.llego && !o.fuera) { const q = Math.hypot(o.x - a.x, o.z - a.z); if (q < m && q > .6) { m = q; mejor = o; } }
        if (mejor) { const o = mejor, g1 = GESTOS[Math.floor(fr(a.id + o.id + Math.floor(reloj / 60)) * GESTOS.length)], an = Math.atan2(a.x - o.x, a.z - o.z); for (const k of [0, .5, -.5, 1, -1, 1.6, -1.6]) { const x = o.x + Math.sin(an + k) * .56, z = o.z + Math.cos(an + k) * .56; if (!pasa(x, z) || !libre(a, x, z)) continue; a.social = { con: o, x, z, va: true, g: g1, dura: HABLA[g1] || 9, fin: reloj + 9, lado: -1 }; o.social = { con: a, va: false, g: g1, dura: HABLA[g1] || 9, lado: 1 }; return; } }
      }
      const t = sitios[a.meta]; if (!t || d.e || d.borde) return; const cer = a.recado ? 99 : 7; a.recado = false; const l = t.puestos.filter(p => !p.de && !p.asiento && Math.hypot(p.x - a.x, p.z - a.z) < cer); if (l.length) { pon(a, l[Math.floor(fr(a.id + reloj + 'p') * l.length)]); }
    }

    // Un paseo por la aldea: otro sitio, sin salir de ella. Luego el plan manda y vuelve a lo suyo
    // Sin cambiar de tarea: se pasa a otro puesto libre del mismo sitio, o del puesto de dentro al banco de fuera
    function recoloca(a) { const s = sitios[a.meta]; if (!s || a.social) return false; const l = s.puestos.filter(p => !p.de && p !== a.puesto); if (!l.length || (a.edif && a.edif.cola.length > 1)) return false; cambia(a, l[Math.floor(fr(a.id + reloj + 'rc') * l.length)], a.meta); return true; }
    function pasea(a) { for (let i = 0; i < 4; i++) { const k = PASEOS[Math.floor(fr(a.id + reloj + 'pa' + i) * PASEOS.length)]; if (!sitios[k] || k === a.meta) continue; const l = sitios[k].puestos.filter(p => !p.de); if (!l.length) continue; const d = l[Math.floor(fr(a.id + reloj + 'pb' + i) * l.length)]; if (a.fase === 'quieto' && a.edif && a.edif.cola.length > 1) return false; cambia(a, d, k); return true; } return false; }
    // Llama a unos cuantos a un sitio: recibir una caravana o celebrar algo
    function reune(k, ids, n, seg, gesto) { const t = sitios[k]; if (!t) return []; const l = lista.filter(a => a.estado === 'despierto' && !a.fuera && !a.edif && !a.social && (a.fase === 'quieto' || a.fase === 'sentado') && a.ev !== 'viaje').sort((a, b) => ids.includes(b.id) - ids.includes(a.id) || Math.hypot(a.x - t.x, a.z - t.z) - Math.hypot(b.x - t.x, b.z - t.z)).slice(0, n); for (const a of l) { const p = t.puestos.filter(q => !q.de && !q.asiento); if (!p.length) break; cambia(a, p[Math.floor(fr(a.id + k) * Math.min(p.length, n + 2))], a.meta); a.celebra = reloj + seg; a.celG = gesto; a.corre = false; } return l; }
    // Lo que pide su dueño: un gesto y sigue con lo suyo. Dormido o de viaje no se hace
    function accion(a, k, dura) { if (a.fase === 'tumbado' || a.fase === 'acuesta' || a.fase === 'levanta') return 'durmiendo'; a.rapida = { k, dura, pide: reloj, t0: PARA.has(a.fase) && !a.social ? reloj : 0 }; return a.rapida.t0 ? 'bien' : 'espera'; }

    // ---- puertas: una persona cada vez, y quien sale pasa antes
    function puertas(dt) {
      for (const e of edif) {
        if (!e.turno && e.abre <= 0 && e.cola.length) { let i = e.cola.findIndex(q => q.sale); if (i < 0) i = e.cola.findIndex(q => Math.hypot(q.a.x - e.fuera.x, q.a.z - e.fuera.z) < 3); if (i >= 0) { const q = e.cola.splice(i, 1)[0]; e.turno = q.a; q.a.sitioCola = null; } }
        if (e.quiere && e.abre < 1) { const est = vecinos(e.fuera.x - e.s2 * .5, e.fuera.z - e.c2 * .5, q => q !== e.turno && cuerpo(q) && !q.edif && enBarrido(e, q.x, q.z)); if (!est || e.abre > 0) e.abre = Math.min(1, e.abre + dt / .8); }
        else if (!e.quiere && e.abre > 0) { const est = e.turno && dist({ ...e.hoja }, e.turno.x, e.turno.z) < RC; if (!est) e.abre = Math.max(0, e.abre - dt / .8); }
      }
    }
    function deja(a) { for (const e of edif) { e.cola = e.cola.filter(q => q.a !== a); if (e.turno === a) { e.turno = null; e.quiere = 0; } } pendientes = pendientes.filter(q => q !== a); }
    // Cambia de idea: si está cruzando una puerta, primero termina de cruzar
    const OCUPADO = new Set(['estira', 'llama', 'abre', 'cruza', 'cierra', 'acomoda', 'acuesta', 'levanta', 'va_puerta', 'mira_fuera', 'abre_sale', 'cruza_sale', 'cierra_sale']);
    function cambia(a, d, k) { if (!d) return false; if (a.puesto === d) { a.meta = k; return true; } if (a.fase === 'cola') deja(a); if (a.fase === 'espera_salir' && a.edif) { suelta(a); a.puesto = d; d.de = a; a.meta = k; if (d.e === a.edif) { deja(a); a.fase = 'aplaza'; } return true; } if (a.social) { const o = a.social.con; if (o.social && o.social.con === a) { o.social = null; o.gesto = null; } } a.cama0 = a.fase === 'tumbado' || a.fase === 'sentado' ? a.puesto : null; a.meta = k; pon(a, d); return true; }

    function decide(a, min, ya) {
      const p = planDe(a, min); if (!p) return; const clave = p[0] + p[1] + (tormenta > .35 && p[1] !== 'cama' ? 'T' : ''); if (a.clave === clave && !ya) return;
      if (!ya) { if (OCUPADO.has(a.fase)) return; if (a.clave0 !== clave) { a.clave0 = clave; a.cuando = reloj + fr(a.id + clave) * (tormenta > .35 ? 12 : 45); } if (reloj < a.cuando) return; }
      if (a.fuera) return; const quitado = a.puesto; if (quitado && !ya) quitado.de = null; const d = elige(a, p); if (quitado && !ya) quitado.de = a; if (!d) { a.clave = clave; return; } a.clave = clave; a.estado = p[2]; a.ev = p[3]; a.refugiado = clave.endsWith('T'); a.corre = a.refugiado || (p[2] === 'trabajando' && fr(a.id + clave + 'tarde') < .15);
      if (ya) { a.meta = p[1]; pon(a, d, true); } else cambia(a, d, p[1]);
    }
    function nupi(x) { return { id: x.id, s: fr(x.id), x: 0, z: 0, g: 0, v: 0, anda: 0, vel: .95 + fr(x.id + 'v') * .25, plan: x.plan, dato: x, fase: 'quieto', traba: 0, prox: 9 + fr(x.id + 'q') * 30, sube: 0 }; }
    // Pone el censo al día. La primera vez cada cual está ya en su sitio; después, quien llega entra andando y quien se va, se marcha andando
    function censo(l, min, primera) {
      const vivos = new Set(l.map(x => x.id)); for (const a of [...lista]) if (!vivos.has(a.id) && !a.fuera) vete(a);
      for (const x of l) { let a = porId.get(x.id); if (a) { a.dato = x; a.plan = x.plan; continue; } a = nupi(x); porId.set(a.id, a); lista.push(a);
        if (primera && !x.llega) { decide(a, min, true); if (!a.puesto) { const q = sitios.plaza.puestos.find(p => !p.de); if (q) pon(a, q, true); } }
        else { const o = op.entrada; let q = null; for (let i = 0; i < 60 && !q; i++) { const t = cerca(o.x + Math.sin(i * 2.4) * Math.sqrt(i) * .5, o.z + Math.cos(i * 2.4) * Math.sqrt(i) * .5); if (t && !choca(a, t.x, t.z)) q = t; } q = q || cerca(o.x, o.z); muda(a, q.x, q.z); a.nuevo = reloj; a.g = Math.atan2(-q.x, -q.z); a.cuando = reloj; a.clave0 = ''; decide(a, min, false); a.cuando = reloj; a.fase = 'quieto'; } }
    }
    function vete(a) { a.fuera = reloj || .01; const q = op.entrada, d = { x: q.x, z: q.z, g: 0, de: null, salida: true }; if (OCUPADO.has(a.fase)) { a.yendo = d; return; } cambia(a, d, 'salida'); }
    function borra(a) { deja(a); suelta(a); quitaR(a); porId.delete(a.id); lista.splice(lista.indexOf(a), 1); }

    function tic(dt, min) {
      reloj += dt; quietos.clear(); for (const a of lista) if (a.v === 0 && cuerpo(a) && !a.edif) for (let j = ci(a.z - .5); j <= ci(a.z + .5); j++) for (let i = ci(a.x - .5); i <= ci(a.x + .5); i++) quietos.set(j * N + i, 9);
      for (let n = 0; n < 3 && pendientes.length; n++) { const a = pendientes.shift(), m = a.puesto && meta(a); if (!m) { a.fase = 'quieto'; continue; } const r = ruta(a.x, a.z, m.x, m.z); if (r) { a.ruta = r; a.i = 0; a.fase = 'anda'; } else { a.fase = 'quieto'; a.llego = true; a.clave = null; a.cuando = reloj + 5; } }
      for (const a of [...lista]) { if (a.yendo && !OCUPADO.has(a.fase)) { const d = a.yendo; a.yendo = null; cambia(a, d, 'salida'); } decide(a, min, false); mueve(a, dt); if (a.fuera && a.llego && a.puesto && a.puesto.salida && a.fase === 'quieto') borra(a); } puertas(dt);
    }
    // Avanza hasta la hora actual, a pasos cortos
    function avanzaT(dt, min) { const n = Math.min(40, Math.max(1, Math.ceil(dt / .05))); for (let i = 0; i < n; i++) tic(dt / n, min); }

    const TUMBA = new Set(['tumbado', 'acuesta', 'levanta']);
    const sentado = a => { const d = a.puesto, c = a.cama0; return a.fase === 'sentado' ? 1 : a.fase === 'acuesta' && d && d.asiento ? a.sube : a.fase === 'levanta' && c && c.asiento ? a.sube : 0; };
    const api = { L, PASO, vivo, fondo, pisado, marcaCoste, olvida, sentado, alturaDe: a => { const q = a.fase === 'levanta' ? a.cama0 : a.puesto; return q && q.asiento || 0; }, reune, accion, pasea, pon, cambia, nav, coste, limpio, lista, porId, edif, sacos, sitios, censo, avanza: avanzaT, tic, ruta, pasa, cerca, libreObj, dist, casillas, N,
      tormenta(x) { if (x !== undefined) tormenta = x; return tormenta; }, reloj: () => reloj,
      donde: a => TUMBA.has(a.fase) && a.fase !== 'tumbado' ? { x: a.ox === undefined ? a.x : a.ox, z: a.oz === undefined ? a.z : a.oz } : a, tumbado: a => TUMBA.has(a.fase) && !sentado(a) && !(a.fase === 'acuesta' && a.puesto && a.puesto.asiento) && !(a.fase === 'levanta' && a.cama0 && a.cama0.asiento) ? (a.fase === 'tumbado' ? 1 : a.sube) : 0,
      // Lo que se cuenta de él en el cartel, sacado de lo que de verdad está haciendo
      situacion(a) { const e = a.edif, c = ['llama', 'abre', 'cruza', 'cierra', 'acomoda'].includes(a.fase) ? 'entrando' : ['espera_salir', 'va_puerta', 'mira_fuera', 'abre_sale', 'cruza_sale', 'cierra_sale'].includes(a.fase) && a.edif ? 'saliendo' : a.fase === 'cola' ? 'cola' : a.fase === 'tumbado' ? 'durmiendo' : a.llego ? 'esta' : 'camino'; return { fase: c, edif: e ? e.tipo : null, hacia: a.puesto && a.puesto.e ? a.puesto.e.tipo : null, sitio: a.meta, estado: a.estado, refugiado: !!a.refugiado, ev: a.ev }; },
      // Comprobación: cuánto se mete alguien en algo o en alguien, en metros
      revisa() { let pp = 0, po = 0, q = ''; for (const a of lista) { if (!cuerpo(a)) continue; for (const o of casillas[cc(a.z) * NC + cc(a.x)]) { if (o.puerta && o.puerta.abre > 0 && o.puerta.turno === a) continue; const m = RC - dist(o, a.x, a.z); if (m > po) { po = m; q = a.fase + ' ' + JSON.stringify({ ...o, puerta: o.puerta && o.puerta.tipo }); } } for (const o of lista) if (o !== a && cuerpo(o)) { const m = PARES - Math.hypot(a.x - o.x, a.z - o.z); if (m > pp) { pp = m; if (m > 1e-4) q = 'pareja ' + [a.fase, o.fase, a.meta, o.meta, a.x.toFixed(2), a.z.toFixed(2), !!a.edif, !!o.edif]; } } } return { nupis: lista.length, pp, po, q }; }
    };
    return api;
  }
  g.Mundo = { crear, fr, RADIO: RC };
})(typeof window !== 'undefined' ? window : globalThis);
