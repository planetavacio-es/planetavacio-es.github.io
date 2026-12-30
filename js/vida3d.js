// Todo lo que se mueve alrededor de las personitas: animales, barcos, globos, aves, tiempo y gestos.
(function (g) {
  'use strict';
  const TAU = Math.PI * 2, M = g.Motor;
  // x: herramientas que presta planeta3d.js
  function crear(x) {
    const { T, R, esc3, pon, marco, mover, alt, hum, V, movil, quieto, rel } = x, cielo = new T.Group(); esc3.add(cielo);
    const lona = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return new T.CanvasTexture(c); };

    // ---- iconos sobre las cabezas
    const globo = f => lona(128, 128, c => { c.fillStyle = '#fff3e2'; c.beginPath(); c.ellipse(64, 54, 56, 44, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(44, 88); c.lineTo(58, 122); c.lineTo(78, 90); c.fill(); f(c); });
    const letra = (t, col, px) => c => { c.fillStyle = col; c.font = `700 ${px}px Georgia,serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 64, 58); };
    const ICONO = {
      corazon: lona(128, 128, c => { c.fillStyle = '#f0503c'; c.beginPath(); c.moveTo(64, 112); c.bezierCurveTo(-20, 50, 26, 0, 64, 38); c.bezierCurveTo(102, 0, 148, 50, 64, 112); c.fill(); }),
      charla: globo(c => { c.fillStyle = '#0b2529'; for (const i of [-1, 0, 1]) { c.beginPath(); c.arc(64 + i * 26, 54, 9, 0, TAU); c.fill(); } }),
      hola: globo(letra('¡Hola!', '#0b2529', 32)), risa: globo(letra('¡Ja, ja!', '#a83320', 28)), rayo: globo(letra('¡!', '#c9452d', 66)), nota: globo(letra('♪', '#0f4b50', 72)),
      estrella: lona(128, 128, c => { c.fillStyle = '#ffd24a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, r = i % 2 ? 24 : 58; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.fill(); })
    };
    const sprites = [...Array(12)].map(() => { const s = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false })); s.visible = false; s.layers.set(1); esc3.add(s); return s; }); let ns = 0;
    const pelota = []; for (let i = 0; i < 4; i++) { const o = new T.Group(); pon(o, 'bola', 0xe8573f, 0, 0, 0, .11); pon(o, 'dona', 0xfff6e8, 0, 0, 0, .1, .1, .1); o.visible = false; esc3.add(o); pelota.push(o); } let np = 0;
    const DE = { abrazo: 'corazon', amor: 'corazon', charla: 'charla', saludo: 'hola', pelea: 'rayo', baile: 'nota', choque: 'estrella', risa: 'risa' };
    // En cada fotograma: empieza(), un gesto por pareja y acaba()
    const empieza = () => { ns = np = ng = 0; };
    function gesto(f, m, t, s) {
      const { gesto: tipo, cx, cz, sep, ux, uz } = m, sg = m.lado < 0 ? 1 : -1, d = mover(f, cx, cz); if (tipo === 'juego') { const o = pelota[np++]; if (!o) return; const u = (t * .8) % 2, e = u < 1 ? u : 2 - u; o.visible = true; o.position.copy(mover(f, cx + ux * sg * (e * 2 - 1) * (sep - .22), cz + uz * sg * (e * 2 - 1) * (sep - .22))).multiplyScalar(R + rel(d) + .5 + Math.sin(e * Math.PI) * .75); o.rotation.x = t * 5; return; }
      const q = sprites[ns++]; if (!q) return; const u = (t * .45 + s) % 1, im = ICONO[DE[tipo]]; if (q.material.map !== im) { q.material.map = im; q.material.needsUpdate = true; } q.visible = true; const sube = ['abrazo', 'amor'].includes(tipo);
      q.position.copy(d).multiplyScalar(R + rel(d) + 1.2 + (sube ? u * .35 : Math.sin(t * 3 + s) * .03)); q.material.opacity = sube ? Math.sin(u * Math.PI) : 1; q.scale.setScalar(tipo === 'charla' || tipo === 'baile' || tipo === 'pelea' ? .36 : .42);
    }
    const icono = (cual, pos, d, u) => { const q = sprites[ns++]; if (!q) return; const m = ICONO[cual]; if (q.material.map !== m) { q.material.map = m; q.material.needsUpdate = true; } q.visible = true; q.position.copy(pos).addScaledVector(d, u * .3); q.material.opacity = Math.min(1, (1 - u) * 3); q.scale.setScalar(.34); };

    // ---- lo que salta, cae o salpica cuando alguien toca el entorno
    const NG = 72, granos = new T.InstancedMesh(new T.SphereGeometry(1, 7, 5), new T.MeshLambertMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: .12 }), NG), gm = new T.Matrix4(), gc = new T.Color(), gq = new T.Quaternion(), gv = V(); let ng = 0; granos.frustumCulled = false; granos.setColorAt(0, gc.set(0xffffff)); granos.count = 0; esc3.add(granos);
    // delante, altura, recorrido hacia delante, altura extra, abanico, tamaño, segundos y colores
    const FX = { agua: [.35, .5, .55, -.45, .16, .028, .7, [0x9fe0e6, 0x6fc7c9]], hojas: [.75, 1.9, .1, -1.8, .7, .06, 2.2, [0x5f9b62, 0xf2b84b, 0x7fae5c]], salpica: [1.7, .05, .1, .5, .35, .04, .9, [0xe8fbf6, 0x9fe0e6]], chispas: [.75, .5, .1, .8, .25, .024, .9, [0xffc04a, 0xff7a3a]], humo: [.85, .75, .1, 1, .2, .07, 1.6, [0xb58ad0, 0x7fd0c4]], nieve: [.6, .5, .3, -.4, .35, .04, .9, [0xffffff, 0xe3f1f4]], polvo: [.7, .1, .15, .4, .4, .05, 1, [0xd9a98a, 0xe9c9ae]], petalos: [.4, .4, .2, .9, .4, .04, 1.8, [0xf0739a, 0xf2b84b, 0xfff3e2]], brillo: [.1, 1.35, 0, .5, .5, .03, 1.6, [0xffe27a, 0xfff6d0]] };
    function salta(tipo, f, x0, z0, g2, t, s) { const e = FX[tipo]; if (!e) return; for (let i = 0; i < 12 && ng < NG; i++) { const u = (t / e[6] + i / 12 + s) % 1, a = Math.sin(i * 12.9 + s) * 1.0, b = Math.sin(i * 7.7 + 2), fd = e[0] + e[2] * u + b * e[4] * .5, la = a * e[4] * (.4 + u * .6), y = Math.max(.02, e[1] + e[3] * u + (tipo === 'salpica' ? -u * u * .5 : tipo === 'agua' ? Math.sin(u * 3) * .08 : 0)); gv.copy(mover(f, x0 + Math.sin(g2) * fd + Math.cos(g2) * la, z0 + Math.cos(g2) * fd - Math.sin(g2) * la)); gv.multiplyScalar(R + y + rel(gv)); const r = e[5] * Math.sin(Math.PI * Math.min(1, u * .9 + .1)); gm.makeScale(r, r, r).setPosition(gv); granos.setMatrixAt(ng, gm); granos.setColorAt(ng++, gc.set(e[7][i % e[7].length])); } }
    const acaba = () => { granos.count = ng; if (ng) { granos.instanceMatrix.needsUpdate = granos.instanceColor.needsUpdate = true; } for (let i = ns; i < sprites.length; i++) sprites[i].visible = false; for (let i = np; i < pelota.length; i++) pelota[i].visible = false; };

    // ---- mascotas
    const PELAJE = { perro: [0xc98a4f, 0xfbf0e0, 0x6b4a3a], gato: [0x4a4650, 0xe59a4a, 0xf4ede2], zorro: [0xe2703a], cabra: [0xf4ede2, 0xb99a7c], conejo: [0xe9dccb, 0xa58a78], tortuga: [0x6d9a58], gallina: [0xfbf6ec, 0xb8623c], pato: [0xf6cf4e] };
    function bicho(ms, sem) {
      const o = new T.Group(), k = ms.tipo, cs = PELAJE[k], c = cs[sem % cs.length], t = new T.Group(); o.add(t); const pt = [], u = { t, pt, k };
      const pata = (px, pz, a, col) => { const h = new T.Group(); h.position.set(px, a, pz); pon(h, 'cil', col, 0, -a / 2, 0, .028, a, .028); t.add(h); pt.push(h); };
      if (k === 'tortuga') { pon(t, 'media', 0x4f7a4a, 0, .07, 0, .2, .17, .24); pon(t, 'bola', c, 0, .07, 0, .19, .05, .23); u.cab = pon(t, 'bola', c, 0, .13, .28, .075); for (const a of [-.15, .15]) for (const b of [-.13, .15]) pata(a, b, .07, c); }
      else if (k === 'gallina' || k === 'pato') { const p = k === 'pato'; pon(t, 'bola', c, 0, .2, 0, .13, .12, .17); pon(t, 'bola', c, 0, .26, -.15, .06, .1, .06); u.cab = new T.Group(); u.cab.position.set(0, .37, .12); t.add(u.cab); pon(u.cab, 'bola', c, 0, 0, 0, .08); pon(u.cab, p ? 'caja' : 'cono', 0xe88a3a, 0, -.01, .1, .05, .025, .08); if (!p) pon(u.cab, 'bola', 0xe23f2e, 0, .08, 0, .02, .04, .05); for (const s of [-1, 1]) { pon(u.cab, 'bola', 0x2b2024, s * .055, .02, .05, .014); pata(s * .05, 0, .1, 0xe88a3a); } }
      else {
        const e = { perro: [1, .16], gato: [.8, .13], zorro: [.95, .14], cabra: [1.2, .2], conejo: [.62, .07] }[k]; pon(t, 'bola', c, 0, e[1] + .12 * e[0], 0, .13 * e[0], .125 * e[0], .24 * e[0]); if (k === 'zorro') pon(t, 'bola', 0xfbf0e0, 0, e[1] + .07, .1, .1, .08, .12);
        u.cab = new T.Group(); u.cab.position.set(0, e[1] + .28 * e[0], .24 * e[0]); u.cab.scale.setScalar(e[0]); t.add(u.cab); pon(u.cab, 'bola', c, 0, 0, 0, .12); pon(u.cab, 'bola', k === 'gato' ? c : 0xfbf0e0, 0, -.03, .1, .055, .045, .07); pon(u.cab, 'bola', 0x2b2024, 0, -.015, .165, .018);
        for (const s of [-1, 1]) { pon(u.cab, 'bola', 0x2b2024, s * .05, .03, .1, .016); if (k === 'conejo') pon(u.cab, 'bola', c, s * .05, .2, -.02, .03, .14, .025); else if (k === 'perro') pon(u.cab, 'bola', 0x6b4a3a, s * .11, .02, -.01, .03, .09, .05); else if (k === 'cabra') { pon(u.cab, 'cono', 0x8a7664, s * .05, .15, -.03, .022, .14, .022); pon(u.cab, 'bola', c, s * .13, .03, -.02, .06, .02, .03); } else pon(u.cab, 'cono', c, s * .07, .13, -.01, .04, .1, .03); for (const z of [-.14, .15]) pata(s * .07 * e[0], z * e[0], e[1] + .02, k === 'zorro' ? 0x3b2f3a : c); }
        u.cola = new T.Group(); u.cola.position.set(0, e[1] + .17 * e[0], -.22 * e[0]); t.add(u.cola); const q = k === 'conejo' ? [.05, .05] : k === 'zorro' ? [.06, .16] : k === 'cabra' ? [.03, .06] : [.025, .15]; pon(u.cola, 'bola', k === 'conejo' ? 0xfffaf0 : c, 0, q[1] * .8, 0, q[0], q[1], q[0]); if (k === 'zorro') pon(u.cola, 'bola', 0xfbf0e0, 0, .24, 0, .04, .05, .04); u.cola.rotation.x = -.7;
      }
      o.userData = u; o.position.set(0, 0, 0); esc3.add(o); return { o, x: null, z: 0, g: 0, ms };
    }
    // Sigue a su personita con un poco de retraso; si duerme, se tumba junto a la cama
    function sigue(b, f, mx, mz, dt, t, duerme, saca) {
      const u = b.o.userData, tx = duerme ? .35 : mx + (mx > 0 ? -.75 : .75), tz = duerme ? .85 : mz + .5; if (b.x === null) { b.x = tx; b.z = tz; } const dx = tx - b.x, dz = tz - b.z, l = Math.hypot(dx, dz); b.va = l > (b.va ? .12 : .55); if (b.va) { const v = Math.min(l, dt * (u.k === 'tortuga' ? .5 : 1.25)); b.x += dx / l * v; b.z += dz / l * v; b.g = Math.atan2(dx, dz); if (!duerme) saca(b, .2, dx / l * v, dz / l * v); } else if (!duerme) b.g += (Math.atan2(mx - b.x, .9) - b.g) * .04;
      const w = marco(mover(f, b.x, b.z), f.e); b.o.position.copy(w.d).multiplyScalar(R + .015 + rel(w.d)); b.o.quaternion.copy(w.q).multiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), b.g));
      u.pt.forEach((h, i) => h.rotation.x = b.va ? Math.sin(t * 13 + (i % 2 ^ i >> 1) * Math.PI) * .7 : duerme ? 1.45 : 0); u.t.position.y = duerme ? -.06 : b.va && ['conejo', 'gallina', 'pato'].includes(u.k) ? Math.abs(Math.sin(t * 9)) * .09 : 0; if (b.salto) { const e = (t - b.salto) / .9; if (e > 1) b.salto = 0; else { u.t.position.y = Math.abs(Math.sin(e * Math.PI * 2)) * .28; u.t.rotation.y = e * TAU; } } else u.t.rotation.y = 0; if (u.cola) u.cola.rotation.z = duerme ? 0 : Math.sin(t * (u.k === 'perro' ? 14 : 3)) * .5; if (u.cab) u.cab.rotation.x = duerme ? .5 : ['gallina', 'cabra', 'conejo'].includes(u.k) && !b.va && t % 6 < 2.4 ? .7 + Math.sin(t * 9) * .2 : Math.sin(t * .8) * .08;
    }

    // ---- cielo, mar y caminos, vistos desde lejos
    let vivos = [], senal = null;
    const lleva = (o, d, h, ref) => { const w = marco(d, ref); o.position.copy(w.d).multiplyScalar(R + h); o.quaternion.copy(w.q); };
    function construye(v, ciudades) {
      cielo.clear(); vivos = []; senal = null; const pob = v.pob, muerto = v.situacion === 'extincion', cat = v.situacion === 'catastrofe', r = M.azar(M.huella('vida3d')); if (muerto) return;
      if (pob === 0) { // una baliza espera a la primera persona
        const o = new T.Group(); pon(o, 'cil', 0x8fa3a3, 0, .5, 0, .07, 1, .07); const l = pon(o, 'bola', new T.MeshBasicMaterial({ color: 0xffd98a }), 0, 1.1, 0, .22), h = new T.Mesh(new T.CylinderGeometry(1.3, .4, 26, 24, 1, true).translate(0, 14, 0), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { p: { value: 1 } }, vertexShader: 'varying float y;void main(){y=position.y/27.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float y;uniform float p;void main(){gl_FragColor=vec4(1.,.82,.45,pow(1.-y,1.4)*1.1*p);}' })); o.add(h);
        const c = ciudades[0] || null; if (c) { lleva(o, mover(c.f, 0, -1.5), 0); cielo.add(o); senal = { l, h }; } return;
      }
      if (cat) return;
      const mar = q => { for (let i = 0; i < 400; i++) { const z = r() * 1.2 - .6, a = r() * TAU, s = Math.sqrt(1 - z * z), d = V(s * Math.cos(a), z, s * Math.sin(a)); if (alt(d) > -.03) continue; const f = marco(d); let ok = true; for (let j = 0; j < 8 && ok; j++) if (alt(mover(f, Math.cos(j / 8 * TAU) * q, Math.sin(j / 8 * TAU) * q)) > -.012) ok = false; if (ok) return f; } return null; };
      const lg = Math.log10(pob);
      for (let i = 0, n = 0; i < n; i++) { const q = 2 + r() * 2.5, f = mar(q + .8); if (!f) continue; const o = new T.Group(), c = [0xe8573f, 0xf2b84b, 0x2f8f8b][i % 3]; pon(o, 'bola', 0x8d5130, 0, .12, 0, .32, .22, .85); pon(o, 'cil', 0x5b3a2a, 0, .9, 0, .035, 1.6, .035); pon(o, 'cono', 0xfff6e8, 0, 1.05, -.1, .5, 1.3, .06); pon(o, 'caja', c, 0, 1.78, .1, .05, .16, .3); const e = pon(o, 'cono', 0xd9f2ec, 0, .02, -1.5, .4, 1.6, .02, { transparent: true, opacity: .55 }); e.rotation.x = Math.PI / 2; e.castShadow = false; cielo.add(o); vivos.push({ t: 'barco', o, f, q, s: r() * TAU, v: (r() < .5 ? -1 : 1) * (.1 + r() * .06) }); }
      { const f = mar(3.2); if (f) { const o = new T.Group(), b = new T.Group(); o.add(b); pon(b, 'bola', 0x2f5f74, 0, 0, 0, .55, .5, 1.3); pon(b, 'bola', 0xd9e6e2, 0, -.16, .2, .46, .4, .95); const c = pon(b, 'bola', 0x2f5f74, 0, .1, -1.45, .6, .08, .3); c.rotation.x = .4; const h = pon(o, 'cono', 0xe8fbf6, 0, .9, .5, .28, .9, .28, { transparent: true, opacity: .7 }); h.rotation.x = Math.PI; cielo.add(o); vivos.push({ t: 'ballena', o, b, h, f, s: r() * 20 }); } }
      for (let i = 0, n = 0; i < n; i++) { const o = new T.Group(), c = [0xe8573f, 0xf2b84b, 0x2f8f8b, 0xfff0dc][i % 4]; pon(o, 'bola', c, 0, 1.5, 0, 1, 1.12, 1); pon(o, 'cono', c, 0, .55, 0, .62, .8, .62).rotation.x = Math.PI; pon(o, 'dona', 0xfff6e8, 0, 1.5, 0, 1.0, 1.0, .5).rotation.x = Math.PI / 2; pon(o, 'caja', 0x8d5130, 0, -.15, 0, .4, .32, .4); cielo.add(o); vivos.push({ t: 'globo', o, eje: V(r() - .5, 2, r() - .5).normalize(), d: ciudades[i % ciudades.length].f.d.clone(), h: 5 + r() * 2.5, s: r() * TAU, v: .004 + r() * .004 }); }
      for (let i = 0, n = pob < 10 ? 1 : movil ? 3 : 5; i < n; i++) { const o = new T.Group(), al = []; for (let j = 0; j < 7; j++) { const p = new T.Group(), a = [-1, 1].map(s => { const h = new T.Group(); const m = pon(h, 'caja', 0xfff3e2, s * .22, 0, 0, .44, .025, .16); m.castShadow = false; p.add(h); return h; }); p.position.set((j % 2 ? 1 : -1) * Math.ceil(j / 2) * .62, 0, -Math.ceil(j / 2) * .55); o.add(p); al.push(a); } cielo.add(o); const d = i ? V(r() - .5, (r() - .5) * .8, r() - .5).normalize() : ciudades[0].f.d.clone(); vivos.push({ t: 'aves', o, al, d, eje: d.clone().cross(V(r() - .5, r() + .3, r() - .5)).normalize(), h: 9.5 + r() * 1.5, s: i ? r() * TAU : 0, v: .022 + r() * .01 }); }
      for (let i = 1; i < 0 && vivos.filter(q => q.t === 'carro').length < (movil ? 8 : 16); i++) { const c = ciudades[i], o2 = ciudades.slice(0, i).sort((a, b) => b.f.d.dot(c.f.d) - a.f.d.dot(c.f.d))[0], an = c.f.d.angleTo(o2.f.d), eje = c.f.d.clone().cross(o2.f.d).normalize(); let agua = false; for (let j = 1; j < 24; j++) if (alt(c.f.d.clone().applyAxisAngle(eje, an * j / 24)) < .004) agua = true; if (agua || an * R > 60) continue; const o = new T.Group(); pon(o, 'caja', [0xe8573f, 0xf2b84b, 0x2f8f8b][i % 3], 0, .42, 0, .5, .4, .8); pon(o, 'caja', 0x8d5130, 0, .2, 0, .56, .08, .95); for (const a of [-.3, .3]) for (const z of [-.28, .28]) pon(o, 'cil', 0x3b2f3a, a, .15, z, .15, .06, .15).rotation.z = Math.PI / 2; pon(o, 'bola', x.ventana, 0, .5, .46, .07); cielo.add(o); vivos.push({ t: 'carro', o, d: c.f.d, eje, a0: 4 / R, a1: an - 4 / R, s: r() * 60, v: 1.1 / R }); }
    }
    const fugaz = new T.Mesh(new T.PlaneGeometry(26, .5).translate(-13, 0, 0), new T.MeshBasicMaterial({ color: 0xfff6e0, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide })); esc3.add(fugaz);
    const q1 = V(), q2 = V();
    function anima(t, k, noche, cam) {
      if (quieto) t = 0; const lejos = k < .75;
      for (const a of vivos) {
        const o = a.o; if (a.t !== 'aves' && a.t !== 'globo') { o.visible = lejos || o.position.distanceTo(cam.position) < 45; }
        if (a.t === 'barco') { const g2 = a.s + t * a.v, d = mover(a.f, Math.cos(g2) * a.q, Math.sin(g2) * a.q); q1.copy(a.f.e).multiplyScalar(-Math.sin(g2) * Math.sign(a.v)).addScaledVector(a.f.s, Math.cos(g2) * Math.sign(a.v)); const w = marco(d, q1); o.position.copy(d).multiplyScalar(R + Math.sin(t * 1.6 + a.s) * .04); o.quaternion.copy(w.q).multiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI / 2)); }
        else if (a.t === 'ballena') { const u = (t + a.s) % 18, e = u / 4.5; o.visible = lejos && u < 6; if (!o.visible) continue; const s = Math.min(1, e), d = mover(a.f, 0, (s - .5) * 3.4); lleva(o, d, 0, a.f.e); a.b.visible = u < 4.5; a.b.position.y = Math.sin(s * Math.PI) * 2.1 - .5; a.b.rotation.x = (s - .5) * 2; a.h.visible = u > 4.3; a.h.scale.set(.28 + (u - 4.3) * .4, .9 * Math.max(.05, 1 - (u - 4.3) / 1.7), .28 + (u - 4.3) * .4); }
        else if (a.t === 'globo') { o.visible = k < .9 || noche < .9; lleva(o, q2.copy(a.d).applyAxisAngle(a.eje, a.s * .14 + t * a.v % TAU), a.h + Math.sin(t * .5 + a.s) * .3); }
        else if (a.t === 'aves') { const d = q2.copy(a.d).applyAxisAngle(a.eje, a.s + t * a.v % TAU), w = marco(d, a.eje); o.position.copy(d).multiplyScalar(R + a.h); o.quaternion.copy(w.q).multiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI)); const pl = Math.sin(t * .4 + a.s) > -.2; a.al.forEach((h, j) => { const g2 = pl ? Math.sin(t * 7 + j) * .6 : .12; h[0].rotation.z = -g2; h[1].rotation.z = g2; }); }
        else if (a.t === 'carro') { const L = a.a1 - a.a0, u = ((t + a.s) * a.v) % (L * 2), id = u < L, an = a.a0 + (id ? u : L * 2 - u), d = q2.copy(a.d).applyAxisAngle(a.eje, an), w = marco(d, a.eje); o.position.copy(d).multiplyScalar(R + .06 + rel(d)); o.quaternion.copy(w.q).multiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), id ? Math.PI : 0)); }
      }
      if (senal) { const p = .35 + .65 * Math.pow(.5 + .5 * Math.sin(t * 1.5), 2); senal.h.material.uniforms.p.value = p * (1 - k * .5); senal.l.scale.setScalar(.16 + p * .12 + (1 - k) * .7); }
      { const c = Math.floor(t / 11), u = t % 11, r = M.azar(c + 5); if (!quieto && u < 1.1 && lejos) { const a = r() * TAU, y = .15 + r() * .5; fugaz.visible = true; q1.set(1, 0, 0).applyQuaternion(cam.quaternion); q2.set(0, 1, 0).applyQuaternion(cam.quaternion); fugaz.quaternion.copy(cam.quaternion).multiply(new T.Quaternion().setFromAxisAngle(V(0, 0, 1), -.5 + r() * .3)); fugaz.position.copy(cam.position).normalize().multiplyScalar(-160).addScaledVector(q1, (Math.cos(a) * .9) * 150 + u * 90).addScaledVector(q2, y * 170 - u * 42); fugaz.material.opacity = Math.sin(u / 1.1 * Math.PI) * .9; } else fugaz.visible = false; }
    }

    // ---- tiempo alrededor de la personita
    const NP = movil ? 170 : 320, gotas = new Float32Array(NP * 6), base = []; { const r = M.azar(17); for (let i = 0; i < NP; i++) base.push([(r() - .5) * 13, r() * 6, (r() - .5) * 11 + 1, r()]); }
    const lluvia = new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(gotas, 3)), new T.LineBasicMaterial({ color: 0xd4ecec, transparent: true, opacity: .55, depthWrite: false })), copos = new T.Points(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(NP * 3), 3)), new T.PointsMaterial({ map: lona(32, 32, c => { const q = c.createRadialGradient(16, 16, 0, 16, 16, 15); q.addColorStop(0, '#fff'); q.addColorStop(.6, '#fff'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 32, 32); }), size: .075, transparent: true, depthWrite: false }));
    for (const o of [lluvia, copos]) { o.frustumCulled = false; o.visible = false; esc3.add(o); }
    function tiempo(cual, f, t, k) {
      lluvia.visible = cual === 'lluvia' && k > .6; copos.visible = (cual === 'nieve' || cual === 'luces') && k > .6; const o = lluvia.visible ? lluvia : copos.visible ? copos : null; if (!o) return; if (quieto) t = 0; o.position.copy(f.d).multiplyScalar(R + rel(f.d)); o.quaternion.copy(f.q); const p = o.geometry.attributes.position, a = p.array;
      if (cual === 'luces') { copos.material.color.set(0xffe27a); copos.material.size = .06; } else if (o === copos) { copos.material.color.set(0xffffff); copos.material.size = .085; }
      for (let i = 0; i < NP; i++) { const b = base[i]; if (cual === 'lluvia') { const y = 6 - (t * 9 + b[1]) % 6; a.set([b[0] + y * .08, y, b[2], b[0] + y * .08 + .02, y + .26, b[2]], i * 6); } else if (cual === 'nieve') { const y = 6 - (t * (.5 + b[3] * .4) + b[1]) % 6; a.set([b[0] + Math.sin(t * .7 + i) * .3, y, b[2]], i * 3); } else if (i < 34) a.set([b[0] * .7 + Math.sin(t * .5 + i) * .6, .3 + b[1] * .25 + Math.sin(t * .9 + i * 2) * .2, b[2] * .7 + Math.cos(t * .4 + i) * .5], i * 3); else a.set([0, -9, 0], i * 3); }
      p.needsUpdate = true;
    }
    return { construye, anima, tiempo, bicho, sigue, empieza, gesto, acaba, icono, salta };
  }
  g.Vida3D = { crear };
})(window);
