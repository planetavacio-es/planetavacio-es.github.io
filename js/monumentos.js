// Monumentos de hitos: uno distinto por cada cifra redonda a la que ha llegado el planeta. Solo se levantan los que ya se han alcanzado.
(function (g) {
  'use strict';
  const TAU = Math.PI * 2, PI = 0xd8c4ae, OS = 0xb08f7c, OR = 0xf2b84b, RO = 0xe8573f, VE = 0x2f8f8b, CL = 0xfff3e2;
  // pon(o, geo, color, x, y, z, sx, sy, sz)
  const F = {
    50: (o, p) => { p(o, 'piedra', OS, 0, .75, 0, .42, .5, .36); p(o, 'piedra', PI, .04, 1.35, 0, .3, .34, .28); p(o, 'piedra', OS, -.02, 1.8, 0, .2, .24, .2); p(o, 'bola', OR, 0, 2.08, 0, .09); },
    100: (o, p) => { for (const s of [-1, 1]) p(o, 'caja', PI, s * .5, 1.05, 0, .26, 1.5, .3); p(o, 'caja', OS, 0, 1.92, 0, 1.5, .26, .36); p(o, 'dona', OR, 0, 1.36, 0, .22, .22, .3); },
    250: (o, p) => { p(o, 'cil', PI, 0, 1.3, 0, .2, 2, .2); p(o, 'cil', OS, 0, 2.32, 0, .3, .1, .3); p(o, 'pir', VE, 0, 2.62, 0, .3, .5, .3); },
    500: (o, p) => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; p(o, 'cil', PI, Math.cos(a) * .5, 1, Math.sin(a) * .5, .08, 1.4, .08); } p(o, 'cil', OS, 0, 1.74, 0, .68, .12, .68); p(o, 'media', VE, 0, 1.8, 0, .6, .45, .6); p(o, 'bola', OR, 0, .8, 0, .22); },
    1000: (o, p) => { p(o, 'pir', PI, 0, 1.5, 0, .5, 2.5, .5); p(o, 'pir', OR, 0, 2.86, 0, .16, .4, .16); },
    2500: (o, p) => { p(o, 'cil', PI, 0, .8, 0, .16, 1, .16); p(o, 'dona', OR, 0, 1.75, 0, .5, .5, .7); p(o, 'dona', VE, 0, 1.75, 0, .32, .32, .6).rotation.y = Math.PI / 2; p(o, 'bola', RO, 0, 1.75, 0, .14); },
    5000: (o, p) => { for (let i = 0; i < 12; i++) { const a = i * .6; p(o, 'caja', i % 2 ? PI : OS, Math.cos(a) * .32, .45 + i * .17, Math.sin(a) * .32, .5, .14, .28).rotation.y = -a; } p(o, 'bola', OR, 0, 2.7, 0, .16); },
    10000: (o, p) => { for (let i = 0; i < 4; i++) p(o, 'caja', i % 2 ? OS : PI, 0, .5 + i * .36, 0, 1.3 - i * .3, .34, 1.3 - i * .3); p(o, 'cono', RO, 0, 2.2, 0, .18, .7, .18); },
    25000: (o, p) => { p(o, 'cil', PI, 0, 1.1, 0, .3, 1.5, .3); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, q = p(o, 'cono', OR, Math.cos(a) * .42, 2.1 + Math.sin(a) * .42, 0, .09, .34, .09); q.rotation.z = a - Math.PI / 2; } p(o, 'bola', RO, 0, 2.1, 0, .28, .28, .16); },
    50000: (o, p) => { for (const s of [-1, 1]) { const q = p(o, 'caja', PI, s * .32, 1.4, 0, .2, 2.1, .3); q.rotation.z = s * .26; } p(o, 'bola', VE, 0, 2.5, 0, .26); p(o, 'dona', OR, 0, 2.5, 0, .36, .36, .2).rotation.x = 1.1; },
    100000: (o, p) => { p(o, 'cil', OS, 0, .75, 0, .5, .8, .5); p(o, 'media', VE, 0, 1.15, 0, .62, .62, .62); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; p(o, 'cono', OR, Math.cos(a) * .5, 1.5, Math.sin(a) * .5, .07, .9, .07); } p(o, 'bola', RO, 0, 2, 0, .2); },
    250000: (o, p) => { for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; p(o, 'cil', PI, Math.cos(a) * .4, 1.2 + i * .25, Math.sin(a) * .4, .15, 1.8 + i * .5, .15); p(o, 'bola', [RO, OR, VE][i], Math.cos(a) * .4, 2.2 + i * .5, Math.sin(a) * .4, .2); } },
    500000: (o, p) => { p(o, 'cil', PI, 0, 1.2, 0, .22, 1.8, .22); for (const y of [1.2, 1.7, 2.2]) p(o, 'dona', y === 1.7 ? RO : OR, 0, y, 0, .42, .42, .5).rotation.x = Math.PI / 2; p(o, 'pir', VE, 0, 2.6, 0, .26, .5, .26); },
    1000000: (o, p) => { p(o, 'caja', OS, 0, .55, 0, 1.3, .3, 1.3); p(o, 'pir', PI, 0, 1.9, 0, .55, 2.4, .55); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + Math.PI / 4; p(o, 'cil', CL, Math.cos(a) * .6, 1.2, Math.sin(a) * .6, .07, 1.1, .07); p(o, 'bola', [RO, OR, VE, OR][i], Math.cos(a) * .6, 1.85, Math.sin(a) * .6, .13); } p(o, 'bola', OR, 0, 3.2, 0, .24); }
  };
  function crea(o, n, pon) { pon(o, 'caja', 0x9a7a70, 0, .12, 0, 1.5, .24, 1.5); pon(o, 'caja', OS, 0, .32, 0, 1.2, .2, 1.2); (F[n] || F[50])(o, pon); pon(o, 'caja', 0x6b3b2f, 0, .46, .84, 1.06, .5, .08).rotation.x = -.35; }
  g.Monumentos = { crea, CIFRAS: Object.keys(F).map(Number) };
})(window);
