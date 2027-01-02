// Tarjeta vertical de 1080 × 1920 para historias. Solo lleva lo que su dueño quiere enseñar, y nunca su código.
(function (g) {
  'use strict';
  const M = g.Motor, L = (a, b) => g.Idioma.L(a, b), TI = '"Young Serif", Georgia, serif', TX = '"Hanken Grotesk", system-ui, sans-serif';
  const aImagen = svg => new Promise((ok, mal) => { const i = new Image(), u = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); i.onload = () => { ok(i); URL.revokeObjectURL(u); }; i.onerror = mal; i.src = u; });
  function parte(c, t, ancho) { const l = []; let a = ''; for (const p of t.split(' ')) { if (c.measureText(a + ' ' + p).width > ancho && a) { l.push(a); a = p; } else a = a ? a + ' ' + p : p; } if (a) l.push(a); return l; }
  // d: { foto, oficio, rasgos, bando, logros, nivel, crecio, metros, ajustes, web, mundo }
  async function imagen(p, d) {
    try { await Promise.all([document.fonts.load('400 80px "Young Serif"'), document.fonts.load('650 40px "Hanken Grotesk"')]); } catch (e) { }
    const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920; const c = cv.getContext('2d'); c.fillStyle = '#06262b'; c.fillRect(0, 0, 1080, 1920);
    if (d.foto) c.drawImage(d.foto, 0, 0); else { const a = M.ahora(p, d.mundo, Date.now()), svg = g.Ficha.escena(p, a, d.mundo).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1000" ').replace('viewBox="0 0 800 400"', `viewBox="${a.tipo === 'cama' ? 60 : 130} 0 432 400"`).replace(/preserveAspectRatio="[^"]*"/, 'preserveAspectRatio="xMidYMid slice"'); c.drawImage(await aImagen(svg), 0, 0, 1080, 1000); }
    const aj = k => d.ajustes[k] !== false; c.textBaseline = 'alphabetic'; c.fillStyle = '#ffe0c8'; c.fillRect(0, 960, 1080, 690); c.fillStyle = '#0b2529';
    const u = d.nombre || '@' + p.usuario; let t = 88; do { c.font = `400 ${t}px ${TI}`; t -= 4; } while (c.measureText(u).width > 960 && t > 34); c.fillText(u, 60, 1058); if (d.nombre) { c.font = '650 32px ' + TX; c.fillStyle = '#6b4a3c'; c.fillText('@' + p.usuario, 60, 1106); }
    let x = 60, y = d.nombre ? 1126 : 1092; const chapa = (s, f, k) => { c.font = '650 32px ' + TX; const w = c.measureText(s).width + 40; if (x + w > 1020) { x = 60; y += 64; } c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, 54, 27); c.fill(); c.fillStyle = k; c.fillText(s, x + 20, y + 38); x += w + 12; };
    chapa(L('Nupi n.º ', 'Nupi no. ') + M.num(p.n), '#0b2529', '#fff3e2'); if (aj('tarjeta_logros')) d.logros.slice(0, 4).forEach((l, i) => chapa(l, i || !/^(Fundad|Founder)/.test(l) ? '#6fc7c9' : '#f2b84b', '#0b2529'));
    y += 106; const dato = (k, v) => { c.font = '550 28px ' + TX; c.fillStyle = '#6b4a3c'; c.fillText(k, 60, y); c.font = '650 42px ' + TX; c.fillStyle = '#0b2529'; for (const l of parte(c, v, 700).slice(0, 2)) { c.fillText(l, 320, y); y += 46; } y += 14; };
    if (d.vive) dato(L('Vive en', 'Lives in'), M.may(d.vive)); dato(L('Función', 'Job'), `${d.oficio}, ${L('nivel', 'level')} ${d.nivel}`); if (aj('tarjeta_personalidad')) dato(L('Personalidad', 'Personality'), d.rasgos); if (aj('tarjeta_bando')) dato(L('Bando', 'Side'), d.bando); dato(L('Creció', 'Growth'), L(`El planeta creció ${d.crecio} m con su llegada`, `The planet grew ${d.crecio} m on arrival`));
    c.fillStyle = '#fff3e2'; c.font = '400 54px ' + TI; c.fillText(L('El planeta vacío', 'The Empty Planet') + ` · ${M.num(d.metros)} m`, 60, 1730); c.font = '650 36px ' + TX; c.fillStyle = '#ff7a5e'; c.fillText('@habitanteuno', 60, 1788); c.fillStyle = '#fff3e2'; c.fillText(d.web, 60, 1836); return cv;
  }
  g.Compartir = { imagen };
})(window);
