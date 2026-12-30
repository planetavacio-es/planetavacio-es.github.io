// Imagen vertical de 1080 × 1920 para historias. Nunca lleva el código de confirmación.
(function (g) {
  'use strict';
  const M = g.Motor, TI = '"Young Serif", Georgia, serif', TX = '"Hanken Grotesk", system-ui, sans-serif';
  const aImagen = svg => new Promise((ok, mal) => { const i = new Image(), u = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); i.onload = () => { ok(i); URL.revokeObjectURL(u); }; i.onerror = mal; i.src = u; });
  function parte(c, t, ancho) { const l = []; let a = ''; for (const p of t.split(' ')) { if (c.measureText(a + ' ' + p).width > ancho && a) { l.push(a); a = p; } else a = a ? a + ' ' + p : p; } if (a) l.push(a); return l; }
  // d: { fundador, provisional, bando, rasgos, poblacion }
  async function imagen(p, a, mundo, d) {
    try { await Promise.all([document.fonts.load('400 80px "Young Serif"'), document.fonts.load('650 40px "Hanken Grotesk"')]); } catch (e) { }
    const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920; const c = cv.getContext('2d'); c.fillStyle = '#06262b'; c.fillRect(0, 0, 1080, 1920);
    const svg = g.Ficha.escena(p, a, mundo).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="900" ').replace('viewBox="0 0 800 400"', `viewBox="${a.tipo === 'cama' ? 60 : 130} 0 480 400"`).replace(/preserveAspectRatio="[^"]*"/, 'preserveAspectRatio="xMidYMid slice"'), im = await aImagen(svg); c.drawImage(im, 0, 0, 1080, 900);
    c.fillStyle = 'rgba(6,38,43,.82)'; c.beginPath(); c.roundRect(60, 120, 520, 74, 37); c.fill(); c.fillStyle = '#fff3e2'; c.font = '650 34px ' + TX; c.textBaseline = 'middle'; c.fillText(d.provisional ? 'Recién llegado al planeta' : 'Vivo en el planeta vacío', 96, 158);
    c.fillStyle = '#ffe0c8'; c.fillRect(0, 900, 1080, 700); c.fillStyle = '#0b2529'; c.textBaseline = 'alphabetic'; const u = '@' + p.usuario; let t = 92; do { c.font = `400 ${t}px ${TI}`; t -= 4; } while (c.measureText(u).width > 960 && t > 34); c.fillText(u, 60, 1015);
    let x = 60; const chapa = (s, f, k) => { c.font = '650 36px ' + TX; const w = c.measureText(s).width + 48; c.fillStyle = f; c.beginPath(); c.roundRect(x, 1046, w, 64, 32); c.fill(); c.fillStyle = k; c.fillText(s, x + 24, 1090); x += w + 16; }; chapa('Habitante n.º ' + M.num(p.n), '#0b2529', '#fff3e2'); if (d.fundador) chapa(d.fundador, '#f2b84b', '#2a0d08');
    let y = 1190; const dato = (k, v) => { c.font = '550 30px ' + TX; c.fillStyle = '#6b4a3c'; c.fillText(k, 60, y); c.font = '650 42px ' + TX; c.fillStyle = '#0b2529'; for (const l of parte(c, v, 690).slice(0, 2)) { c.fillText(l, 320, y); y += 50; } y += 24; };
    dato('Función', M.ROLES[p.rol].n); dato('Personalidad', d.rasgos); dato('Bando', d.bando); dato('Ahora mismo', a.accion);
    c.fillStyle = '#fff3e2'; c.font = '400 58px ' + TI; c.fillText(M.num(d.poblacion) + (d.poblacion === 1 ? ' habitante' : ' habitantes'), 60, 1690); c.font = '650 38px ' + TX; c.fillStyle = '#ff7a5e'; c.fillText('Entra al instante: enlace en la bio de', 60, 1756); c.fillStyle = '#fff3e2'; c.fillText('@habitanteuno · El planeta vacío', 60, 1808); return cv;
  }
  const blob = cv => new Promise(r => cv.toBlob(r, 'image/png'));
  // Comparte con el móvil si puede; si no, enseña la imagen para guardarla
  async function comparte(cv, nombre) {
    const b = await blob(cv), f = new File([b], nombre + '.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return 'compartida'; } catch (e) { if (e.name === 'AbortError') return 'cancelada'; } } return URL.createObjectURL(b);
  }
  g.Compartir = { imagen, comparte };
})(window);
