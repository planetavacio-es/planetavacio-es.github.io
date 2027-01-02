// Voces y animales hechos con código: no se descarga ningún audio. Solo suena cuando alguien toca la pantalla o enciende el sonido ambiente.
(function (g) {
  'use strict';
  let ctx = null, sal = null;
  function abre() {
    const A = g.AudioContext || g.webkitAudioContext; if (!A) return null; if (!ctx) { ctx = new A(); sal = ctx.createDynamicsCompressor(); const v = ctx.createGain(); v.gain.value = .5; sal.connect(v); v.connect(ctx.destination); }
    if (ctx.state !== 'running') ctx.resume(); return ctx;
  }
  // Una nota: onda, frecuencia que se desliza, resonancias (vocales) y volumen
  function nota(t, dur, f0, f1, o) {
    const s = ctx.createOscillator(), v = ctx.createGain(); s.type = o.onda || 'sawtooth'; s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    if (o.vib) { const l = ctx.createOscillator(), q = ctx.createGain(); l.frequency.value = o.vib; q.gain.value = f0 * (o.prof || .06); l.connect(q); q.connect(s.frequency); l.start(t); l.stop(t + dur + .05); }
    v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(o.vol || .3, t + Math.min(.03, dur / 3)); v.gain.exponentialRampToValueAtTime(.0001, t + dur);
    if (o.form) for (const [f, q, k] of o.form) { const b = ctx.createBiquadFilter(), z = ctx.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; z.gain.value = k; s.connect(b); b.connect(z); z.connect(v); } else s.connect(v);
    v.connect(sal); s.start(t); s.stop(t + dur + .05);
  }
  const VOCAL = { a: [[900, 5, 2.4], [1500, 7, 1.4]], e: [[560, 6, 2.4], [2100, 8, 1.3]], i: [[380, 7, 2.6], [2600, 9, 1.2]], o: [[560, 6, 2.6], [980, 8, 1.4]], u: [[400, 7, 2.8], [820, 8, 1.2]] };
  const FRASE = { alegre: [['e', 1, 1.25, .13], ['a', 1.2, 1.5, .2]], hola: [['o', 1, 1.15, .14], ['a', 1.3, 1, .24]], risa: [['i', 1.3, 1.2, .09], ['i', 1.35, 1.2, .09], ['a', 1.3, 1.1, .1], ['a', 1.2, 1, .14]], susto: [['i', 1.3, 2.1, .16], ['a', 2, 1.2, .22]], baile: [['a', 1, 1, .11], ['a', 1.25, 1.25, .11], ['i', 1.5, 1.5, .11], ['a', 2, 1.9, .2]], sueno: [['u', .7, .6, .34], ['o', .62, .5, .4]], esfuerzo: [['u', .9, 1.1, .16], ['e', 1.1, .9, .16]] };
  function voz(p, animo) { if (!abre()) return; let t = ctx.currentTime + .02; const b = 250 + p.aspecto.ojos * 260; for (const [v, a, z, d] of FRASE[animo] || FRASE.hola) { nota(t, d, b * a, b * z, { form: VOCAL[v], vol: animo === 'sueno' ? .2 : .34, vib: 6, prof: .02 }); t += d * .92 + .015; } }
  const BICHO = {
    perro: t => { for (const d of [0, .22]) nota(t + d, .13, 420, 170, { form: [[700, 2, 2.5], [1300, 3, 1.2]], vol: .4 }); }, gato: t => { nota(t, .2, 480, 760, { form: VOCAL.i, vol: .3 }); nota(t + .18, .36, 760, 430, { form: VOCAL.a, vol: .3 }); },
    cabra: t => nota(t, .6, 400, 340, { form: VOCAL.e, vol: .34, vib: 13, prof: .13 }), gallina: t => { for (const d of [0, .13, .26]) nota(t + d, .07, 640, 420, { form: VOCAL.o, vol: .32 }); nota(t + .4, .2, 520, 840, { form: VOCAL.a, vol: .3 }); },
    pato: t => { for (const d of [0, .2]) nota(t + d, .15, 290, 230, { form: [[1150, 4, 3], [2300, 5, 1.4]], vol: .34 }); }, conejo: t => { for (const d of [0, .12]) nota(t + d, .07, 1250, 1500, { onda: 'sine', vol: .14 }); }, zorro: t => { nota(t, .14, 900, 1200, { form: VOCAL.e, vol: .26 }); nota(t + .15, .2, 1150, 560, { form: VOCAL.a, vol: .26 }); }, tortuga: t => nota(t, .3, 190, 120, { onda: 'triangle', vol: .3 })
  };
  const bicho = k => { if (abre() && BICHO[k]) BICHO[k](ctx.currentTime + .02); };
  const luz = () => { if (!abre()) return; const t = ctx.currentTime; [523, 784, 1047].forEach((f, i) => nota(t + i * .16, 1.4, f, f * .998, { onda: 'sine', vol: .13 })); };
  // ---- ambiente: viento, lluvia, hoguera, pájaros, grillos y truenos, según el momento del planeta
  let am = null, sigue = 0, K = {};
  function ruido(f, tipo, q) { const n = ctx.sampleRate * 3, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let u = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; d[i] = tipo === 'lowpass' ? (u = (u + .03 * w) / 1.03) * 3.2 : w; } for (let i = 0; i < 4000; i++) { const k = i / 4000; d[i] = d[i] * k + d[n - 4000 + i] * (1 - k); } const s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), v = ctx.createGain(); s.buffer = b; s.loop = true; s.loopEnd = (n - 4000) / ctx.sampleRate; l.type = tipo; l.frequency.value = f; l.Q.value = q || .6; v.gain.value = 0; s.connect(l); l.connect(v); v.connect(am.v); s.start(); return { l, v }; }
  function ambiente(si) {
    if (si && !abre()) return; if (!am && si) { am = { v: ctx.createGain() }; am.v.gain.value = 0; am.v.connect(sal); am.viento = ruido(420, 'lowpass'); am.lluvia = ruido(2600, 'bandpass', .5); am.fuego = ruido(240, 'lowpass'); }
    if (!am) return; am.v.gain.setTargetAtTime(si ? .8 : 0, ctx.currentTime, si ? .8 : .25); clearInterval(sigue); if (si) sigue = setInterval(suelto, 420);
  }
  const va = (q, x) => q.v.gain.setTargetAtTime(x, ctx.currentTime, 1.2);
  function mezcla(k) { K = k; if (!am) return; va(am.viento, .1 + k.viento * .3); am.viento.l.frequency.setTargetAtTime(260 + k.viento * 420, ctx.currentTime, 1.5); va(am.lluvia, k.lluvia * .11 + k.tormenta * .09); va(am.fuego, k.fuego * .22 * (1 - k.lluvia * .7)); }
  function suelto() {
    const t = ctx.currentTime, r = Math.random(); if (K.fuego > .1 && r < .5 * K.fuego + .1) nota(t, .03 + r * .04, 900 + Math.random() * 1400, 300, { onda: 'square', vol: .035 * K.fuego });
    if (K.dia && !K.lluvia && Math.random() < .12) { const f = 2100 + Math.random() * 1500; for (let i = 0, n = 2 + Math.floor(Math.random() * 3); i < n; i++) nota(t + i * .14, .09, f * (1 + Math.random() * .15), f * 1.25, { onda: 'sine', vol: .035 }); }
    if (!K.dia && !K.lluvia && Math.random() < .3) for (let i = 0; i < 4; i++) nota(t + i * .06, .035, 4200, 4150, { onda: 'sine', vol: .012 });
  }
  // ---- música del pueblo: original, tocada nota a nota por el código. Cambia con la hora, la lluvia y las fiestas; nunca suena dos veces igual
  // Cada rato del día: pulso, tono, acordes (grados de la escala) y timbre
  const RATOS = { alba: [66, 62, [[0, 2, 4, 6], [3, 5, 7, 9], [1, 3, 5, 7], [4, 6, 8, 10]], 'sine'], dia: [88, 60, [[0, 2, 4, 6], [5, 7, 9, 11], [3, 5, 7, 9], [4, 6, 8, 10]], 'triangle'], tarde: [78, 65, [[0, 2, 4, 8], [2, 4, 6, 8], [3, 5, 7, 9], [3, 5, 8, 9]], 'triangle'], noche: [54, 57, [[0, 2, 4, 6], [3, 5, 7, 8], [5, 7, 9, 11], [3, 5, 7, 9]], 'sine'], fiesta: [104, 62, [[0, 2, 4, 7], [3, 5, 7, 9], [4, 6, 8, 11], [0, 2, 4, 9]], 'triangle'] }, ESC = [0, 2, 4, 5, 7, 9, 11], hz = (base, g) => 440 * Math.pow(2, (base + 12 * Math.floor(g / 7) + ESC[((g % 7) + 7) % 7] - 69) / 12);
  let mu = null, motivo = [], paso = 0, prox = 0;
  function pulsa(f, t, d, vol, onda, br = 1) { const s = ctx.createOscillator(), s2 = ctx.createOscillator(), v = ctx.createGain(), v2 = ctx.createGain(), l = ctx.createBiquadFilter(); s.type = onda; s.frequency.value = f; s2.type = 'sine'; s2.frequency.value = f * 3.003; v2.gain.value = .12 * br; l.type = 'lowpass'; l.frequency.value = 1500 + 1700 * br; v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(vol, t + .012); v.gain.exponentialRampToValueAtTime(vol * .35, t + d * .3); v.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(l); s2.connect(v2); v2.connect(l); l.connect(v); v.connect(mu.v); v.connect(mu.eco); s.start(t); s2.start(t); s.stop(t + d + .05); s2.stop(t + d + .05); }
  function rato() { const h = K.h === undefined ? 12 : K.h; return K.fiesta && h > 9 && h < 23 ? 'fiesta' : h < 6 || h >= 21.5 ? 'noche' : h < 9 ? 'alba' : h < 17 ? 'dia' : 'tarde'; }
  function compone() {
    if (!mu || !ctx || ctx.state !== 'running') return; if (prox < ctx.currentTime) prox = ctx.currentTime + .1;
    while (prox < ctx.currentTime + .9) { const r = rato(), [bpm, base, ac, onda] = RATOS[r], c = 30 / bpm * (K.lluvia > .3 ? 1.12 : 1), co = Math.floor(paso / 8), a = ac[co % ac.length], i = paso % 8, calma = r === 'noche' || r === 'alba';
      if (paso % 32 === 0) { const nuevo = []; let g1 = 7 + Math.floor(Math.random() * 3); for (let q = 0; q < 16; q++) { const suena = q % 4 === 0 ? .92 : q % 2 === 0 ? .62 : .26; if (Math.random() < suena * (calma ? .7 : 1)) { g1 = Math.max(5, Math.min(14, g1 + [-2, -1, -1, 1, 1, 2, 0][Math.floor(Math.random() * 7)])); nuevo.push(g1); } else nuevo.push(null); } motivo = nuevo; }
      if (i === 0) { pulsa(hz(base - 24, a[0]), prox, c * 7, .2, 'sine', .3); } else if (i === 4 && !calma) pulsa(hz(base - 24, a[2]), prox, c * 3, .13, 'sine', .3);
      if (calma ? i % 2 === 0 : [0, 2, 3, 5, 6].includes(i)) pulsa(hz(base - 12, a[calma ? (i / 2) % 4 : [0, 2, 1, 3, 2, 1, 3, 2][i]]), prox + Math.random() * .012, c * (calma ? 5 : 2.6), .055, onda, .5);
      const descansa = co % 8 === 7 || (calma && co % 4 === 3), m = motivo[paso % 16]; if (m !== null && m !== undefined && !descansa) { let g1 = m; if (i % 4 === 0) { let b = 99; for (const q of a) for (const o of [0, 7]) if (Math.abs(q + o - m) < Math.abs(b - m)) b = q + o; g1 = b; } pulsa(hz(base, g1), prox + Math.random() * .014, c * (calma ? 5 : 3), .085 + (i % 4 === 0 ? .02 : 0), onda, 1); }
      if (r === 'fiesta' && i % 2 === 1) { const s = ctx.createOscillator(), v = ctx.createGain(); s.type = 'square'; s.frequency.value = 5200; v.gain.setValueAtTime(.006, prox); v.gain.exponentialRampToValueAtTime(.0001, prox + .03); s.connect(v); v.connect(mu.v); s.start(prox); s.stop(prox + .04); }
      prox += c * (i % 2 ? .94 : 1.06); paso++; }
  }
  function musica(si) { if (si && !mu) { if (!abre()) return; const v = ctx.createGain(), eco = ctx.createDelay(1), r = ctx.createGain(), f = ctx.createBiquadFilter(); v.gain.value = 0; eco.delayTime.value = .33; r.gain.value = .28; f.type = 'lowpass'; f.frequency.value = 1900; eco.connect(f); f.connect(r); r.connect(eco); const q = ctx.createGain(); q.gain.value = .4; f.connect(q); q.connect(v); v.connect(sal); mu = { v, eco, r: 0 }; } if (!mu) return; clearInterval(mu.r); mu.v.gain.setTargetAtTime(si ? .7 : 0, ctx.currentTime, si ? 1.2 : .25); mu.si = si; if (si) { mu.r = setInterval(compone, 260); compone(); } }
  function trueno(q = .6) { if (!am) return; const t = ctx.currentTime + .4 + (1 - q) * 2, r = ruido(150, 'lowpass'); r.v.gain.setValueAtTime(.0001, t); r.v.gain.exponentialRampToValueAtTime(.35 + q * .35, t + .08); r.v.gain.exponentialRampToValueAtTime(.12, t + .9); r.v.gain.exponentialRampToValueAtTime(.0001, t + 3.6); setTimeout(() => r.v.disconnect(), 8000); }
  g.Sonido = { musica, musicaViva: () => mu ? { si: !!mu.si, v: mu.v.gain.value, paso, rato: rato() } : null, ambiente, mezcla, trueno, nivel: () => am ? { v: am.v.gain.value, viento: am.viento.v.gain.value, lluvia: am.lluvia.v.gain.value, fuego: am.fuego.v.gain.value } : null, voz, bicho, luz, estado: () => ctx && ctx.state };
})(window);
