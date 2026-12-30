// Escena de la personita y su ficha. Lo usan la página pública y el estudio.
(function (g) {
  'use strict';
  const M = g.Motor, { esc, num, may } = M;
  const VEST = ['#e8573f', '#2f8f8b', '#f2b84b', '#5b6fb0', '#c96f9a', '#6f9b57', '#f6e7d2', '#7d4b6b'];
  const PIEL = ['#ffd9bd', '#eeb48c', '#c98a5e', '#8f5a3c', '#5f3a28', '#a9d8c8', '#f3b6a8'];
  const PELO = ['#2b2024', '#6b3b26', '#c96a2f', '#f0cf7a', '#efe9e0', '#2f6f74', '#a8433f'];
  const r = (x, y, w, h, f, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`;
  const c = (x, y, q, f) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}"/>`;
  const d = (p, f, ex = '') => `<path d="${p}" fill="${f}" ${ex}/>`;

  const GORRO = {
    agricultura: d('M-34-4Q0-14 34-4Q0 4-34-4Z', '#f0cf7a') + d('M-17-6Q-15-24 0-25Q15-24 17-6Z', '#e3b95a'), construccion: d('M-22-3Q-20-27 0-28Q20-27 22-3Z', '#f2b84b') + r(-26, -5, 52, 5, '#d99a2b', 2),
    medicina: r(-20, -16, 40, 13, '#fbfaf4', 4) + r(-2, -15, 4, 11, '#e8573f') + r(-6, -11.5, 12, 4, '#e8573f'), exploracion: d('M-32-3Q0-12 32-3Q0 5-32-3Z', '#a8663f') + d('M-18-5L-14-24Q0-18 14-24L18-5Z', '#8d5130'),
    pesca: d('M-21-3Q-20-25 0-26Q20-25 21-3Z', '#2f6f8b') + r(-23, -7, 46, 7, '#245a72', 3), ingenieria: r(-23, -10, 46, 7, '#6b4a3a', 3) + c(-10, -7, 8, '#9ad6d6') + c(10, -7, 8, '#9ad6d6'),
    arte: d('M-24-8Q-22-26 6-24Q30-20 22-7Q0-1-24-8Z', '#e8573f') + r(4, -29, 3, 7, '#e8573f'), guardia: d('M-22-2Q-20-28 0-30Q20-28 22-2Z', '#b9c9c6') + r(-3, -42, 6, 14, '#e8573f', 3),
    ciencia: '', ensenanza: d('M-28-15L0-26L28-15L0-5Z', '#2b2f4a') + `<path d="M22-14V2" stroke="#f2b84b" stroke-width="2.5"/>`, cocina: d('M-17-4V-18Q-29-24-18-35Q0-46 18-35Q29-24 17-18V-4Z', '#fffaf0')
  };
  const UTIL = {
    agricultura: r(-2, -58, 4, 72, '#8d5130') + d('M-2-58H20V-50H2Z', '#7b8d8c'), construccion: r(-2, -36, 4, 42, '#8d5130') + r(-13, -44, 26, 12, '#6f7f80', 2), medicina: r(-16, -4, 32, 24, '#fbfaf4', 4) + r(-3, 0, 6, 16, '#e8573f') + r(-8, 5, 16, 6, '#e8573f'),
    exploracion: d('M-20-22L-6-28L8-22L22-28V-4L8 2L-6-4L-20 2Z', '#f6e7d2') + `<path d="M-14-10Q0-24 14-14" stroke="#e8573f" stroke-width="2" stroke-dasharray="3 3" fill="none"/>`, pesca: `<path d="M0 8L52-74" stroke="#8d5130" stroke-width="4"/><path d="M52-74V6" stroke="#fff6e8" stroke-width="1.5"/>`,
    ingenieria: d('M-5 8V-24Q-16-32-9-44L-4-34H4L9-44Q16-32 5-24V8Z', '#8fa3a3'), arte: r(-2, -38, 4, 40, '#8d5130') + d('M-5-38Q0-58 5-38Z', '#e8573f'), guardia: r(-2.5, -92, 5, 108, '#8d5130') + d('M-9-90L0-112L9-90Z', '#dfe9e6'),
    ciencia: d('M-6-34H6V-20L17 6H-17L-6-20Z', '#cdeee9') + d('M-11-8H11L17 6H-17Z', '#e8573f'), ensenanza: d('M-20-18Q-10-26 0-18Q10-26 20-18V4Q10-4 0 4Q-10-4-20 4Z', '#fffaf0') + r(-1, -18, 2, 22, '#c9b8a0'), cocina: r(-2, -44, 4, 50, '#8d5130') + `<ellipse cx="0" cy="-48" rx="8" ry="10" fill="#a8663f"/>`
  };
  function cara(p, dormida, luz) {
    const a = p.aspecto, piel = PIEL[Math.floor(a.piel * 7)], pelo = PELO[Math.floor(a.pelo * 7)], e = Math.floor(a.peinado * 4);
    const atras = e === 1 ? d('M-29-20Q-34 24-20 26H20Q34 24 29-20Z', pelo) : e === 2 ? c(0, -38, 13, pelo) : '';
    const ojos = dormida ? `<path d="M-14 2q5 5 10 0M4 2q5 5 10 0" stroke="#2b2024" stroke-width="2.5" fill="none" stroke-linecap="round"/>` : `<g class="ojos">${c(-9, 1, 3.4, '#2b2024') + c(9, 1, 3.4, '#2b2024')}</g>`;
    const boca = p.tiene('miedosa') ? `<ellipse cx="0" cy="13" rx="3" ry="4" fill="#7a2f2a"/>` : p.tiene('seria') || dormida ? `<path d="M-5 13h10" stroke="#7a2f2a" stroke-width="2.5" stroke-linecap="round"/>` : `<path d="M-7 10q7 8 14 0" stroke="#7a2f2a" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
    return atras + c(0, 0, 26, piel) + c(-16, 9, 4.5, 'rgba(232,87,63,.35)') + c(16, 9, 4.5, 'rgba(232,87,63,.35)') + d(e === 3 ? 'M-26-3Q-30-32 0-31Q30-32 26-3Q14-16 0-15Q-14-16-26-3Z' : 'M-26-4Q-26-30 2-30Q27-28 26-6Q10-10 2-20Q-8-8-26-4Z', pelo) + ojos + boca;
  }
  function cuerpo(p, pose, con) {
    const ropa = VEST[Math.floor(p.aspecto.ropa * 8)], piel = PIEL[Math.floor(p.aspecto.piel * 7)], tra = pose === 'trabajo';
    return `<ellipse cx="0" cy="2" rx="40" ry="7" fill="rgba(10,30,34,.28)"/><g class="${pose === 'andar' ? 'anda' : 'respira'}">
      ${p.g === 'm' ? r(-15, -36, 13, 37, '#34405a', 4) + r(2, -36, 13, 37, '#34405a', 4) + d('M-20-32Q-24-68 0-70Q24-68 20-32Z', ropa) : r(-14, -24, 10, 25, '#3b2f3a', 4) + r(4, -24, 10, 25, '#3b2f3a', 4) + d(p.g === 'n' ? 'M-21-27Q-24-68 0-70Q24-68 21-27Z' : 'M-22-20Q-24-68 0-70Q24-68 22-20Z', ropa)}${d(p.g === 'm' ? 'M4-69Q24-66 20-32H9Z' : p.g === 'n' ? 'M4-69Q24-66 21-27H9Z' : 'M4-69Q24-66 22-20H9Z', 'rgba(20,30,50,.14)')}
      <path d="M-19-56Q-34-44-29-30" stroke="${ropa}" stroke-width="10" fill="none" stroke-linecap="round"/>${c(-29, -28, 6, piel)}
      <g class="${tra ? 'brazo' : ''}" style="transform-origin:18px -56px"><path d="M18-56Q34-52 36-40" stroke="${ropa}" stroke-width="10" fill="none" stroke-linecap="round"/>${con ? `<g transform="translate(39 -38)">${UTIL[p.rol]}</g>` : ''}${c(38, -38, 6, piel)}</g>
      <g transform="translate(0 -90)">${cara(p)}<g transform="translate(0 -14)">${con ? GORRO[p.rol] : ''}</g></g></g>`;
  }
  const arbol = (x, y, s, q = '#4f8a5a') => `<g transform="translate(${x} ${y}) scale(${s})">${r(-5, -34, 10, 34, '#7a4a33') + c(0, -62, 34, q) + c(-20, -44, 22, q) + c(20, -44, 22, q) + c(-10, -70, 15, 'rgba(255,255,255,.13)')}</g>`;
  const casita = (x, y, s, luz, t = '#e8573f') => `<g transform="translate(${x} ${y}) scale(${s})">${r(-60, -70, 120, 70, '#fbe6d2') + r(20, -70, 40, 70, 'rgba(20,40,60,.12)') + d('M-74-66L0-122L74-66Z', t) + r(-14, -42, 28, 42, '#7a4a33', 3) + r(-46, -48, 22, 22, luz ? '#ffd76e' : '#7fb9b7', 2) + r(28, -48, 22, 22, luz ? '#ffd76e' : '#7fb9b7', 2)}</g>`;
  function fondo(tipo, noche, pob) {
    if (['clinica', 'taller', 'torre', 'laboratorio', 'escuela', 'refugio', 'obra'].includes(tipo)) tipo = 'aldea';
    const grande = pob >= 1e5, S = 300;
    const f = {
      aldea: () => casita(120, S, .8, noche, '#2f8f8b') + casita(690, S, 1, noche) + arbol(560, S + 4, 1),
      campo: () => [0, 1, 2, 3, 4, 5].map(i => d(`M${i * 150 - 60} 400L${i * 105 + 90} ${S}H${i * 105 + 122}L${i * 150 + 10} 400Z`, 'rgba(90,50,35,.35)')).join('') + Array.from({ length: 16 }, (_, i) => `<g transform="translate(${30 + i * 50} ${S + 8 + i % 3 * 6})">${d('M0 0Q-12-16-3-30Q0-14 0 0Q0-18 9-26Q10-8 0 0Z', '#6fae5c')}</g>`).join('') + casita(120, S, .8, noche),
      obra: () => r(470, 120, 170, 180, '#f3d8c0') + r(590, 120, 50, 180, 'rgba(20,40,60,.12)') + [0, 1, 2].map(i => r(490, 140 + i * 52, 34, 30, noche ? '#ffd76e' : '#7fb9b7') + r(545, 140 + i * 52, 34, 30, '#5a4640')).join('') + `<path d="M455 300V90M660 300V90M455 150H660M455 215H660M455 90L660 150" stroke="#8d5130" stroke-width="6"/>` + r(80, 278, 60, 22, '#d99a7a') + r(100, 256, 60, 22, '#c98566') + (grande ? `<path d="M720 300V40H520M720 60L640 40" stroke="#f2b84b" stroke-width="7" fill="none"/>` : ''),
      clinica: () => r(470, 130, 240, 170, '#fbfaf4', 4) + r(470, 118, 240, 16, '#2f8f8b') + r(576, 145, 26, 70, '#e8573f') + r(554, 167, 70, 26, '#e8573f') + r(562, 236, 56, 64, '#7fb9b7') + r(80, 262, 130, 14, '#fbfaf4', 6) + r(90, 276, 8, 24, '#7b8d8c') + r(192, 276, 8, 24, '#7b8d8c'),
      monte: () => d('M380 300L560 70L640 160L700 110L860 300Z', '#a8604c') + d('M560 70L520 122L556 142L584 118L606 122Z', '#fbf0e4') + d('M560 70L640 160L700 110L860 300H640Z', 'rgba(20,20,50,.18)') + d('M-40 300L90 160L230 300Z', '#c07a5e'),
      bosque: () => [[60, 1.7, '#3e7450'], [190, 1.25, '#4f8a5a'], [530, 1.4, '#3e7450'], [640, 1.9, '#4f8a5a'], [760, 1.3, '#5f9b62']].map(a => arbol(a[0], S + 6, a[1], a[2])).join(''),
      mar: () => r(0, 236, 800, 70, noche ? '#0f4b58' : '#3d9c9c') + [0, 1, 2, 3, 4].map(i => `<path class="ola" d="M${i * 170 - 20} ${252 + i % 2 * 18}q20-9 40 0t40 0" stroke="rgba(255,255,255,.6)" stroke-width="3" fill="none"/>`).join('') + `<g class="barco" transform="translate(600 236)">${d('M-50 0H54L38 24H-34Z', '#e8573f') + d('M0-6V-92L46-6Z', '#fff6e8') + r(-4, -96, 5, 98, '#7a4a33')}</g>`,
      taller: () => r(440, 110, 280, 190, '#d9a98a') + d('M420 112L510 60V112L600 60V112L690 60V112H740V126H420Z', '#8f4a3d') + r(470, 200, 100, 100, '#5a3a34') + r(610, 170, 80, 50, noche ? '#ffd76e' : '#7fb9b7') + `<g class="gira" style="transform-origin:160px 220px">${c(160, 220, 48, '#8fa3a3') + c(160, 220, 18, '#5f7374') + [0, 45, 90, 135].map(a => `<rect x="152" y="160" width="16" height="120" fill="#8fa3a3" transform="rotate(${a} 160 220)"/>`).join('') + c(160, 220, 18, '#5f7374')}</g>`,
      plaza: () => casita(90, S, 1, noche, '#2f8f8b') + casita(690, S, 1.15, noche) + (pob >= 1000 ? r(540, 150, 40, 150, '#fbe6d2') + d('M530 152L560 110L590 152Z', '#2f8f8b') + c(560, 178, 13, '#fffaf0') + `<path d="M560 178V169M560 178H567" stroke="#2b2024" stroke-width="2.5"/>` : '') + `<path d="M150 170Q340 230 640 158" stroke="#fff6e8" stroke-width="2" fill="none"/>` + [[210, 186], [290, 201], [370, 204], [450, 198], [530, 183]].map((a, i) => d(`M${a[0] - 8} ${a[1]}h18l-9 20Z`, ['#e8573f', '#f2b84b', '#2f8f8b'][i % 3])).join(''),
      torre: () => r(500, 90, 110, 210, '#d9b8a0') + r(570, 90, 40, 210, 'rgba(20,40,60,.14)') + [0, 1, 2].map(i => r(490 + i * 47, 66, 32, 26, '#d9b8a0')).join('') + r(538, 140, 18, 46, '#4a3333', 9) + r(610, 200, 200, 100, '#c9a48c') + r(-10, 200, 110, 100, '#c9a48c') + `<g class="llama">${d('M700 200Q684 176 702 150Q722 176 708 200Z', '#ff9a4d')}</g>`,
      laboratorio: () => r(480, 170, 200, 130, '#f3e4d6') + d('M480 172A100 100 0 0 1 680 172Z', '#2f8f8b') + `<g transform="translate(600 100) rotate(48)">${r(-16, -90, 32, 100, '#fff6e8', 4) + r(-19, -98, 38, 12, '#e8573f', 3)}</g>` + r(550, 230, 50, 70, '#5a4640', 3) + r(70, 236, 120, 10, '#8d5130') + r(80, 246, 8, 54, '#8d5130') + r(172, 246, 8, 54, '#8d5130') + d('M110 236L122 206H134L146 236Z', '#9ad6d6'),
      escuela: () => r(450, 110, 260, 150, '#2f5a50', 6) + `<rect x="450" y="110" width="260" height="150" rx="6" fill="none" stroke="#a8663f" stroke-width="9"/><circle cx="530" cy="185" r="36" fill="none" stroke="#f6efe0" stroke-width="3"/><path d="M500 176Q530 160 560 192M600 150H680M600 172H665M600 194H680" stroke="#f6efe0" stroke-width="3" fill="none"/>` + r(480, 264, 9, 36, '#a8663f') + r(670, 264, 9, 36, '#a8663f'),
      casa: () => casita(600, S, 1.75, noche) + arbol(80, S + 4, 1.4),
      cama: () => '', mirador: () => d('M420 300Q560 250 800 262V300Z', '#8d4f45') + `<path d="M470 268V222H760V252M540 262V222M610 256V222M690 254V222" stroke="#6b3b2f" stroke-width="7" fill="none"/>`,
      refugio: () => d('M400 300A170 170 0 0 1 740 300Z', '#c9d9d4') + d('M500 300A70 76 0 0 1 640 300Z', '#ffd76e') + `<path d="M430 250Q570 190 712 250" stroke="#9fb4af" stroke-width="5" fill="none"/>`, memoria: () => ''
    };
    return f[tipo]();
  }
  const mezcla = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
  function cielo(h) {
    const K = [[0, '#062028', '#134a52'], [5, '#0b2c36', '#2b5f63'], [7, '#3b8a90', '#ffc9a3'], [10, '#5fbdb9', '#d9f1e4'], [17, '#57b0b0', '#f3ead2'], [20, '#28586b', '#ff9a78'], [22, '#0a2a33', '#1b525a'], [24, '#062028', '#134a52']];
    let i = 0; while (K[i + 1][0] < h) i++; const t = (h - K[i][0]) / (K[i + 1][0] - K[i][0]); return [mezcla(K[i][1], K[i + 1][1], t), mezcla(K[i][2], K[i + 1][2], t)];
  }
  let id = 0;
  function escena(p, a, mundo) {
    const cat = mundo.situacion === 'catastrofe', mem = a.tipo === 'memoria', h = cat || mem ? 1 : a.luz, noche = h < 6.8 || h > 19.5, k = 'c' + (++id);
    const [c1, c2] = cat ? ['#4a1420', '#d3553c'] : cielo(h), rr = M.azar(p.semilla), estrellas = noche && !cat ? Array.from({ length: 60 }, () => c(+(rr() * 800).toFixed(0), +(rr() * 230).toFixed(0), +(.7 + rr() * 1.5).toFixed(1), '#fff6e4')).join('') : '';
    const sol = noche ? c(640, 66, 24, '#f6dfc8') : c(80 + (h - 6) * 48, 150 - Math.sin((h - 6.5) / 13 * Math.PI) * 100, 30, '#fff3cf');
    const verde = true, suelo = noche ? (verde ? '#2f5f4e' : '#7a4440') : (verde ? '#86b26a' : '#dd8a68');
    let dentro;
    if (a.tipo === 'cama') { const ropa = VEST[Math.floor(p.aspecto.ropa * 8)];
      dentro = r(0, 0, 800, 400, noche ? '#24474c' : '#e9b795') + r(0, 312, 800, 88, noche ? '#3a2f35' : '#a8663f') + `<rect x="520" y="60" width="170" height="130" rx="6" fill="url(#${k})" stroke="#7a4a33" stroke-width="10"/>` + (noche ? c(640, 100, 15, '#f6dfc8') : c(640, 100, 17, '#fff3cf')) + `<path d="M605 60V190" stroke="#7a4a33" stroke-width="6"/>` +
        r(150, 190, 22, 150, '#7a4a33', 6) + r(560, 240, 18, 100, '#7a4a33', 6) + r(160, 280, 410, 34, '#fbf0e0', 10) + `<rect x="178" y="240" width="110" height="46" rx="20" fill="#fffaf0"/><g transform="translate(236 236) rotate(-78)">${cara(p, true)}</g><g class="respira">${d('M262 296Q270 226 340 228Q470 222 556 262V312H262Z', ropa)}${d('M262 296Q268 246 292 238L306 312H262Z', '#fffaf0')}</g><g class="zeta" fill="#fff6e8" font-family="Young Serif,Georgia,serif"><text x="276" y="186" font-size="28">z</text><text x="304" y="150" font-size="38">z</text><text x="344" y="106" font-size="50">z</text></g>`;
    } else if (mem) dentro = r(0, 0, 800, 400, '#101a1c') + estrellas + `<path d="M-40 400A520 300 0 0 1 840 400Z" fill="#3a3a3b"/>` + `<circle cx="400" cy="190" r="120" fill="#ffe8b4" opacity=".12"/><circle cx="400" cy="190" r="70" fill="#ffe8b4" opacity=".2"/><g transform="translate(400 238)" opacity=".85">${cuerpo(p, 'pie', false)}</g>`;
    else {
      const x = ['campo', 'mar'].includes(a.tipo) ? 380 : 330, otras = '';
      dentro = r(0, 0, 800, 400, `url(#${k})`) + estrellas + (cat ? [0, 1, 2, 3].map(i => `<path d="M${180 + i * 190} ${40 + i % 2 * 60}l90-110" stroke="#ffd9a0" stroke-width="5" stroke-linecap="round" opacity=".8"/>`).join('') : sol) + d('M0 300Q180 214 380 270T800 236V400H0Z', noche ? '#1f4d50' : cat ? '#7a2a2c' : verde ? '#9cc7a0' : '#efb394') + `<path d="M0 298Q400 284 800 298V400H0Z" fill="${cat ? '#5c2a2c' : suelo}"/>` + (noche || cat ? `<g style="filter:brightness(.72)">${fondo(a.tipo, noche, mundo.pob || 0)}</g>` : fondo(a.tipo, noche, mundo.pob || 0)) + otras + `<g transform="translate(${x} 362) scale(1.45)">${cuerpo(p, a.pose, a.pose === 'trabajo')}</g>`;
    }
    return `<svg class="escena" viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${esc(a.accion)}"><defs><linearGradient id="${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset=".8" stop-color="${c2}"/></linearGradient></defs>${dentro}</svg>`;
  }

  const fechaLarga = dia => new Date(dia * 864e5).toLocaleDateString('es-ES', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
  const lista = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1];
  const hh = n => String(n).padStart(2, '0') + ':00';
  g.Ficha = { escena, cara, cuerpo, fechaLarga, lista, cielo, VEST, PIEL, PELO };
})(window);
