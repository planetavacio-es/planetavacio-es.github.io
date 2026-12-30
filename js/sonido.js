// Voces y animales hechos con código: no se descarga ningún audio. Solo suena cuando alguien toca la pantalla.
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
  g.Sonido = { voz, bicho, luz, estado: () => ctx && ctx.state };
})(window);
