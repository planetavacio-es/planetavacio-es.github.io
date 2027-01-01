// La página: lee los datos, los pinta y atiende al buscador, el alta y las votaciones.
(function () {
  'use strict';
  const $ = i => document.getElementById(i), M = Motor, D = Datos, H = Historia, C = D.C, { esc, num, norm, valido } = M, IG = 'https://ig.me/m/habitanteuno', calma = matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';
  const perfil = u => `<a href="https://www.instagram.com/${encodeURIComponent(u)}/" target="_blank" rel="noopener">@${esc(u)}</a>`, quien = x => x.usuario ? '@' + x.usuario : 'Habitante n.º ' + num(x.n), plural = (n, a, b) => num(n) + ' ' + (n === 1 ? a : b);
  const EXPULSION = 'Si dejas de seguir a @habitanteuno, tu personita será expulsada del planeta.', BANDO = { millon: 'Llegar al millón y ver qué pasa', freno: 'Frenar y salvar el planeta' }, LAZO = { amistad: ['Amistad'], trabajo: ['Trabajo'], rivalidad: ['Rivalidad amistosa'] };
  const rasgos = p => { const l = p.rasgos.map(x => x.g + ' ' + M.adj(x.r, p.g)); return l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1]; };
  const fundador = p => p.n <= 100 && !p.vuelta && p.estado !== 'expulsado' ? (p.g === 'm' ? 'Fundador' : p.g === 'f' ? 'Fundadora' : 'Fundador/a') : '';
  document.querySelectorAll('.phoras').forEach(x => x.textContent = C.plazoConfirmacionHoras);

  let R = null, gente = [], porN = new Map(), actual = null, enVivo = false; const hora = () => M.hora(Date.now(), 'Europe/Madrid');
  const obras = C.construcciones.filter(o => D.OBRAS[o.tipo] && o.cantidad > 0).map(o => ({ tipo: o.tipo, cantidad: o.tipo === 'casa' ? o.cantidad : 1 })), mundo = { pob: 0, tz: 'Europe/Madrid', situacion: 'normal', obras };
  // Un provisional que caduca con la página abierta deja de vivir aquí en ese mismo segundo
  const vive = p => p.estado === 'activo' || (p.estado === 'provisional' && Date.parse(p.limite) > Date.now());

  // ---- planeta
  const vista = () => ({ pob: R ? R.poblacion : null, situacion: 'normal', dano: 0, obras: [] }), fin3d = () => { if (!$('previa')) return; $('previa').classList.add('fuera'); setTimeout(() => { const x = $('previa'); if (x) x.remove(); }, 700); };
  const P3 = Planeta3D.crear($('globo'), { vista: vista(), mundo, obras, gente: () => gente, porN: n => porN.get(n) || null, lado: true, alCargar: q => { if (q >= 1) fin3d(); } });
  if (!P3) { $('cv').hidden = false; document.querySelector('.mandos').hidden = true; setTimeout(() => { Planeta.dibujar($('cv')); fin3d(); }, 30); }
  $('vol').onclick = () => cierraFicha(); $('mas').onclick = () => P3.acerca(.75); $('menos').onclick = () => P3.acerca(1.33);

  // ---- pintar
  const barra = (n, v, t, ex = '') => `<div><span>${n}</span><b>${t}</b><i role="img" aria-label="${esc(t)}"><u style="width:${Math.max(0, Math.min(100, v))}%"></u></i>${ex}</div>`, cifra = (n, t, k = '') => `<span class="${k}"><b>${n}</b>${t}</span>`;
  const HITOS = [50, 100, 250, 500, 1000, 2500, 5000, 1e4, 25e3, 5e4, 1e5, 25e4, 5e5, 1e6];
  const insignias = p => (fundador(p) ? `<em class="ins oro">${fundador(p)}</em>` : '') + (p.estado === 'provisional' ? '<em class="ins">Pendiente de confirmar</em>' : '');
  const MOTIVO = { dejo_de_seguir: 'Dejó de seguir a @habitanteuno', sin_confirmar: 'No confirmó su llegada en ' + C.plazoConfirmacionHoras + ' horas' };
  const conPob = (t, f) => t.replace(/\{poblacion\}/g, () => { const n = R && (f === R.hoy ? R.poblacion : R.historial[f]); return n === undefined || n === null ? '···' : num(n); }).replace(/\{casas\}/g, num(D.casas()));
  const voto = k => D.lee('voto:' + k);

  function pintaFijo() {
    $('obras').innerHTML = obras.map(o => { const t = D.OBRAS[o.tipo]; return cifra(num(o.cantidad), o.cantidad === 1 ? t[0] : t[1] || t[0]); }).join('');
    $('fprep').textContent = C.preparacion.actualizado ? 'Actualizado: ' + D.F.conHora(C.preparacion.actualizado) + '.' : '';
    $('prep').innerHTML = H.BARRAS.map(([k, n, t]) => { const b = C.preparacion[k]; if (!b) return ''; return barra(n, b.valor, b.valor + ' de 100', `<small>${t}</small>` + (b.cambios || []).map(c => `<small class="cambio ${c.valor < 0 ? 'baja' : 'sube'}"><b>${c.valor > 0 ? '+' : '−'}${Math.abs(c.valor)}</b> ${esc(c.motivo)}</small>`).join('')); }).join('');
    const v = C.votosMillon, tot = (v.llegar || 0) + (v.frenar || 0), pc = tot ? Math.round(v.llegar / tot * 100) : 50, mio = voto('millon'), B = [['millon', 'Quiero llegar y ver qué pasa'], ['freno', 'Quiero frenar y salvar el planeta']];
    $('voto').innerHTML = `<h3>La votación sobre el millón</h3>${tot ? `<div class="bandos"><i style="width:${pc}%"></i><u></u></div><div class="dos"><span><b>${pc} %</b> llegar y ver qué pasa<small>${plural(v.llegar, 'voto', 'votos')}</small></span><span><b>${100 - pc} %</b> frenar y salvar el planeta<small>${plural(v.frenar, 'voto', 'votos')}</small></span></div>` : ''}<p class="nota">${plural(tot, 'voto oficial', 'votos oficiales')}${v.actualizado ? ', actualizados: ' + D.F.conHora(v.actualizado) : ''}.</p>
      <div class="opciones">${B.map(([k, t]) => `<button type="button" class="sec" data-voto="millon" data-v="${k}" aria-pressed="${mio === k}">${t}</button>`).join('')}</div>${mio ? enviaVoto('Voto por el millón: ' + (mio === 'millon' ? 'llegar' : 'frenar')) : ''}`;
    pintaDecision(); const d = D.numeroDia(D.hoyES()); $('hfecha').textContent = `Día ${num(d)} · ${M.may(D.F.semana(Date.now()))}`;
    const cr = C.cronicas[0]; $('hsig').textContent = `Siguiente crónica: ${C.horaCronica ? (cr && cr.fecha === D.hoyES() ? 'mañana' : 'hoy') + ' a las ' + C.horaCronica + ' (hora de España).' : cr && cr.fecha === D.hoyES() ? 'mañana.' : 'muy pronto.'}`;
    $('pie').textContent = (C.actualizado ? 'Última actualización de la crónica y los votos: ' + D.F.conHora(C.actualizado) + '. ' : '') + $('hsig').textContent;
  }
  // El voto se queda en este aparato: para que cuente hay que enviarlo
  const enviaVoto = t => `<div class="enviar"><p><b>Tu elección está guardada en este aparato.</b> Para que cuente en el total oficial, envíanosla por Instagram.</p><button type="button" data-copia="${esc(t)}" data-ir="${IG}">Copiar voto y abrir Instagram</button><p role="status" class="nota"></p></div>`;
  function pintaDecision() {
    const d = C.decision; if (!d || !d.pregunta) { $('decision').hidden = true; return; } const cerrada = d.cierra && D.fin(d.cierra) < Date.now(), op = d.opciones || [], tot = op.reduce((s, o) => s + (o.votos || 0), 0), k = 'decision:' + d.id, mio = voto(k), cuando = /\d:\d\d/.test(d.cierra || '') ? D.F.corta(d.cierra) + ' a las ' + D.F.hora(d.cierra) : d.cierra ? 'el ' + D.F.corta(d.cierra) : '';
    $('decision').innerHTML = `<p class="ceja">${cerrada ? 'Votación cerrada, a la espera del recuento' : 'La comunidad decide'}</p><h3>${esc(d.pregunta)}</h3>${d.explicacion ? `<p>${esc(d.explicacion)}</p>` : ''}${op.length ? `<div class="barras">${op.map(o => { const p = tot ? Math.round((o.votos || 0) / tot * 100) : 0; return barra(esc(o.texto), p, `${p} % · ${plural(o.votos || 0, 'voto', 'votos')}`); }).join('')}</div>` : ''}
      <p class="nota">${op.length ? plural(tot, 'voto oficial', 'votos oficiales') + (d.actualizado ? ', actualizados: ' + D.F.conHora(d.actualizado) : '') + '. ' : ''}${cerrada ? 'Todavía no hay nada decidido.' : cuando ? 'Se cierra ' + cuando + '.' : ''}</p>
      ${cerrada ? '' : op.length ? `<div class="opciones">${op.map((o, i) => `<button type="button" class="sec" data-voto="${esc(k)}" data-v="${i}" aria-pressed="${mio === String(i)}">${esc(o.texto)}</button>`).join('')}</div>${mio && op[mio] ? enviaVoto('Voto: ' + op[mio].texto) : ''}` : `<form class="buscar abierta" id="fdec"><input id="propuesta" maxlength="40" aria-label="Tu propuesta" placeholder="Tu propuesta" value="${esc(mio || '')}"><button>Guardar</button></form>${mio ? `<div class="enviar"><p><b>«${esc(mio)}» está guardado en este aparato.</b> Para que cuente, déjalo en los comentarios de la publicación.</p><button type="button" data-copia="${esc(mio)}" data-ir="${esc(d.enlace || IG)}">Copiar y abrir la publicación</button><p role="status" class="nota"></p></div>` : ''}`}`;
  }
  function pintaTurnos() {
    const h = hora(); $('reloj').textContent = h.texto; if (!R) return; const c = { trabajando: 0, despierto: 0, durmiendo: 0 }; for (const [t, p, n] of R.turnos) c[M.estadoEn(t, p, h.h)] += n;
    $('vivos').innerHTML = cifra(num(c.trabajando), 'trabajando') + cifra(num(c.despierto), c.despierto === 1 ? 'despierto, fuera del trabajo' : 'despiertos, fuera del trabajo') + cifra(num(c.durmiendo), 'durmiendo'); $('vivos').classList.remove('espera');
  }
  const fila = p => `<li><button type="button" class="fila" data-n="${p.n}"><b>${esc(quien(p))}</b> ${insignias(p)}<small>N.º ${num(p.n)} · ${M.ROLES[p.rol].n} · ${p.bando === 'millon' ? 'Llegar al millón' : 'Frenar'} · ${D.hoyES(Date.parse(p.entrada)) === D.hoyES() ? (p.limite ? 'hoy, ' + D.F.hora(p.entrada) : 'hoy') : D.F.corta(p.entrada)}</small></button></li>`;
  function pinta() {
    pintaFijo(); pintaTurnos(); if (!R) return; const pob = R.poblacion; mundo.pob = pob;
    $('pob').textContent = num(pob); $('pob').classList.remove('espera'); $('linea').textContent = `${pob === 1 ? 'habitante' : 'habitantes'} · faltan ${num(Math.max(0, 1e6 - pob))} para el millón`;
    const sg = C.seguidores, ya = `${num(sg)} seguidores · ${num(pob)} ya ${pob === 1 ? 'vive' : 'viven'} en el planeta`; $('segs').textContent = (sg ? ya + (C.actualizado ? ` (${D.F.corta(C.actualizado)})` : '') + '.' : '') + (R.provisionales ? ' ' + plural(R.provisionales, 'recién llegado pendiente', 'recién llegados pendientes') + ' de confirmar.' : '');
    const pl = Math.max(0, 100 - R.ultimo_numero); $('plazas').textContent = pl ? (pl === 1 ? 'Entras al instante. Queda 1 plaza de fundador.' : `Entras al instante. Quedan ${pl} plazas de fundador.`) : 'Entras al instante.';
    // Hoy
    $('hcifras').innerHTML = cifra(num(pob), pob === 1 ? 'habitante' : 'habitantes') + cifra('+' + num(R.llegados_hoy), 'llegadas desde ayer') + cifra(num(R.provisionales), 'pendientes de confirmar') + cifra(num(R.expulsados_hoy), 'expulsiones desde ayer') + cifra(num(R.expulsados), 'expulsados en total'); $('hcifras').classList.remove('espera');
    const cr = C.cronicas[0]; if (cr) { const deHoy = cr.fecha === R.hoy; $('htit').textContent = deHoy ? 'La crónica de hoy' : `Crónica del día ${num(D.numeroDia(cr.fecha))} (${D.F.corta(cr.fecha)})`; $('relato').textContent = conPob(cr.texto, cr.fecha) + (R.hitos.filter(x => D.hoyES(Date.parse(x.alcanzado)) === cr.fecha).map(x => ` ¡Hoy el planeta ha llegado a ${num(x.objetivo)} habitantes!`).join('')); $('hfinal').textContent = cr.final || ''; }
    const pr = H.problemas(R), prin = pr.find(x => cr && x.id === cr.problema) || pr[0]; $('hproblema').innerHTML = prin ? `<h4>El problema de hoy</h4><p>${esc(prin.titulo)}. ${esc(prin.dato)}</p>` : '';
    const pasadas = C.cronicas.slice(1), dec = C.decisionesAnteriores; $('antes').hidden = !pasadas.length && !dec.length; $('lantes').innerHTML = dec.map(x => `<article><h4>${esc(x.pregunta)}</h4><p><b>${esc(x.resultado)}</b>${x.votos ? ` · ${plural(x.votos, 'voto', 'votos')}` : ''}</p>${x.consecuencia ? `<p>${esc(x.consecuencia)}</p>` : ''}<small>${D.F.larga(x.fecha)}</small></article>`).join('') + pasadas.map(x => `<article><h4>Día ${num(D.numeroDia(x.fecha))} · ${D.F.larga(x.fecha)}</h4><p>${esc(conPob(x.texto, x.fecha))}</p></article>`).join('');
    // Hitos
    const sig = HITOS.find(x => x > pob) || 1e6; $('hito').textContent = num(sig) + ' habitantes'; $('phito').innerHTML = barra(`Faltan ${num(sig - pob)}`, pob / sig * 100, `${num(pob)} de ${num(sig)}`); $('millon').textContent = sig === 1e6 ? 'Es la última: al llegar al millón ocurrirá la catástrofe.' : `Al fondo, el millón: faltan ${num(1e6 - pob)}. Ese día ocurrirá la catástrofe.`;
    $('ultimos').innerHTML = R.ultimos.map(x => fila(M.deFila(x))).join('') || '<li>Todavía no ha llegado nadie.</li>';
    $('expulsiones').innerHTML = R.expulsiones.map(x => `<li><b>${esc(x.u ? '@' + x.u : 'Habitante n.º ' + num(x.n))}</b><small>Era el n.º ${num(x.n)} · ${D.F.corta(x.expulsado)} · ${MOTIVO[x.motivo]}</small></li>`).join('') || '<li>Todavía nadie ha sido expulsado.</li>';
    // Habitante del día
    if (R.del_dia) { const p = M.deFila(R.del_dia); const con = porN.get(p.n); if (con) p.gente = (con.rel || []).map(([n, tipo]) => { const o = porN.get(n); return o && { n, u: o.usuario, tipo, entrada: o.entrada, expulsado: null, e: o.estado }; }).filter(Boolean); $('sdia').hidden = false; $('deldia').innerHTML = `${retrato(p)}<div><h3>${p.usuario ? perfil(p.usuario) : esc(quien(p))}</h3><p>Habitante n.º ${num(p.n)} · ${M.ROLES[p.rol].n} ${insignias(p)}</p><p class="grande">${esc(H.motivoDelDia(p))}</p><button type="button" data-n="${p.n}">Ver su ficha</button></div>`; } else $('sdia').hidden = true;
    $('prob').innerHTML = pr.map(x => `<li><h3>${esc(x.titulo)}</h3><p>${esc(x.dato)}</p><p class="llama">${esc(x.llamada)}</p><button type="button" class="sec" data-alta>Quiero ser habitante</button></li>`).join('');
    const rl = M.IDS.map(k => [M.ROLES[k].n, R.funciones[k] || 0]).sort((a, b) => b[1] - a[1]), mx = Math.max(1, rl[0][1]); $('roles').innerHTML = rl.map(x => barra(x[0], x[1] / mx * 100, num(x[1]))).join('');
    $('dest').innerHTML = C.hitos.map(h => { const x = famosos.get(h.numero), p = x && M.deFila(x); return `<li><b>${esc(h.titulo)}</b><br>${p ? (p.usuario ? perfil(p.usuario) : 'Habitante n.º ' + num(p.n)) + (p.estado === 'expulsado' ? ' <em class="ins baja">Expulsado</em>' : '') + `<br><small>${M.ROLES[p.rol].n}. ${M.may(rasgos(p))}.${h.descripcion ? ' ' + esc(h.descripcion) : ''}</small>` : '<small>···</small>'}</li>`; }).join('') + R.hitos.map(x => `<li><b>El planeta llegó a ${num(x.objetivo)} habitantes</b><br><small>${D.F.larga(x.alcanzado)}</small>${x.quienes.length ? `<details><summary>Quiénes vivían aquí ese día</summary><p>${x.quienes.map(q => (q[1] ? perfil(q[1]) : 'n.º ' + q[0]) + (q[2] ? '' : ' (expulsado)')).join(', ')}</p></details>` : ''}</li>`).join('');
    const b = R.bandos; $('bandos').innerHTML = [['millon', 'llegar', 'Los que quieren llegar'], ['freno', 'frenar', 'Los que quieren frenar']].map(([k, c, t]) => { const x = C.bandos[c] || {}; return `<div class="${k}"><b>${num(b[k])}</b><h3>${t}</h3><p>${plural(b[k], 'habitante', 'habitantes')}</p>${x.propuesta ? `<p><b>Su última propuesta:</b> ${esc(x.propuesta)}</p>` : ''}${x.resultado ? `<p><b>Resultado:</b> ${esc(x.resultado)}</p>` : ''}</div>`; }).join('');
  }
  const retrato = p => `<svg class="retrato" viewBox="-60 -140 120 150" role="img" aria-label="La personita de ${esc(quien(p))}">${Ficha.cuerpo(p, 'pie', true)}</svg>`;

  // ---- datos en directo
  const famosos = new Map(); let ultima = 0;
  function aplica(res, hab) { R = res; if (hab) { const antes = gente.map(p => p.n).join(); gente = hab.map(M.deFila).filter(vive); porN = new Map(gente.map(p => [p.n, p])); hab.forEach(x => C.hitos.some(h => h.numero === x.n) && famosos.set(x.n, x)); mundo.pob = R.poblacion; if (P3 && (gente.map(p => p.n).join() !== antes || !enVivo)) P3.renueva({ vista: vista() }); } pinta(); }
  async function refresca() {
    try {
      const [res, hab] = await Promise.all([D.resumen(), D.habitantes()]); ultima = Date.now(); aplica(res, hab); enVivo = true; D.guarda('ultimo', { res, hab, t: ultima }); $('sinred').hidden = true;
      const f = C.hitos.filter(h => h.numero && !famosos.has(h.numero)); if (f.length) { for (const h of f) { const x = await D.porNumero(h.numero); if (x) famosos.set(h.numero, x); } pinta(); }
    } catch (e) {
      const c = !R && D.json('ultimo'); if (c) aplica(c.res, c.hab); else pintaFijo(); const t = ultima || (c && c.t); $('sinred').hidden = false;
      $('sinred').textContent = 'Ahora mismo no podemos consultar el censo.' + (t ? ` Ves los últimos datos que tenemos, de las ${D.F.hora(t)} del ${D.F.corta(t)}.` : ' El planeta sigue ahí: vuelve a intentarlo en unos minutos.');
    }
  }

  // ---- ficha
  const falta = p => p.estado === 'provisional' ? `<div class="plazo"><p><b>Recién llegado · Pendiente de confirmar</b></p><p>Te quedan <b class="cuenta" data-limite="${esc(p.limite)}">${D.falta(p.limite)}</b> para confirmar tu llegada o serás expulsado.</p>${propio(p.usuario) ? `<p>Sigue a @habitanteuno y envíanos tu código. Este aparato lo guardó al entrar.</p><button type="button" data-copia="${esc(propio(p.usuario))}" data-ir="${IG}" data-secreto>Copiar mi código y abrir Instagram</button><p role="status" class="nota"></p>` : `<p>Para confirmar: sigue a @habitanteuno y envíanos por mensaje el código que recibiste al entrar. <a href="${IG}" target="_blank" rel="noopener">Abrir el chat</a>. Si lo has perdido, escríbenos desde esa misma cuenta.</p>`}</div>` : '';
  const propio = u => { const x = D.json('codigo:' + u); return x && Date.parse(x.limite) > Date.now() ? x.codigo : ''; };
  const ESTADO = { trabajando: 'Trabajando', despierto: 'Descansando', durmiendo: 'Durmiendo' }, hh = n => String(n).padStart(2, '0') + ':00';
  function estado(p) { const a = M.ahora(p, mundo, Date.now()); a.cual = M.estadoEn(p.turno, p.tiene('perezosa'), hora().h); return a; }
  const oficio = p => esc((C.oficios || {})[p.n] || M.ROLES[p.rol].n);
  const corta = p => { const a = estado(p); return `<div class="resumen"><div class="quienes"><h2>${esc(quien(p))}</h2><p>Habitante n.º ${num(p.n)} ${insignias(p)}</p></div>${falta(p)}<p class="hace"><b>${ESTADO[a.cual]}</b> ${esc(a.accion)}.</p><p>${oficio(p)}. ${M.may(rasgos(p))}.</p><div class="botones">${p.usuario ? '<button type="button" data-comparte>Compartir mi personita</button>' : ''}<button type="button" class="sec" data-baja>Leer su diario</button></div><p class="nota">${EXPULSION}</p></div>`; };
  function larga(p) {
    const a = estado(p), T = M.TURNOS[p.turno], hoy = hora().dia, h = C.hitos.find(x => x.numero === p.n), ms = M.mascota(p), dias = []; for (let i = 0; i < 7; i++) { const t = H.diario(p, hoy - i); if (t) dias.push([i, t]); }
    const dato = [['Función', oficio(p)], ['Personalidad', M.may(rasgos(p))], ['Bando', BANDO[p.bando]], ['Jornada', `De ${hh(T.ini)} a ${hh(T.fin)}, 8 horas`], ['Llegó al planeta', D.F.larga(p.entrada)], ...(h ? [['En la historia', h.titulo]] : []), ['Manía', M.may(p.mania)], ['Sueño', M.may(p.sueno)], ['Compañía', ms ? ms.texto : 'Va por libre']], ex = H.expulsionesDeHoy(p, hoy);
    return `<div class="persona"><div class="datos"><div><div class="cab">${retrato(p)}<div><h3>${p.usuario ? perfil(p.usuario) : esc(quien(p))}</h3><p>Habitante n.º ${num(p.n)} ${insignias(p)}</p></div></div>${falta(p)}
      <div class="ahora"><b>${ESTADO[a.cual]}</b><p>${esc(a.accion)}.</p><small>${esc(a.lugar)} · ${a.hora.texto}</small>${a.llevan != null ? `<div class="jornada" role="img" aria-label="Lleva ${Math.floor(a.llevan)} de 8 horas"><i style="width:${(a.llevan / 8 * 100).toFixed(1)}%"></i></div><small>Lleva ${Math.floor(a.llevan)} h ${Math.floor(a.llevan % 1 * 60)} min de su jornada de 8 horas</small>` : ''}<p class="motivo">${esc(a.motivo)}</p></div>
      <h4>Su diario</h4><div class="diario">${dias.slice(0, 2).map(([i, t]) => `<p><b>${i ? 'Ayer' : 'Hoy'}</b> ${esc(t)}${i ? '' : ex.map(x => ' ' + esc(x)).join('')}</p>`).join('')}</div>${dias.length > 2 ? `<details><summary>Ver los últimos 7 días</summary><div class="diario">${dias.slice(2).map(([i, t]) => `<p><b>${M.may(D.F.corta(D.deDia(hoy - i)))}</b> ${esc(t)}</p>`).join('')}</div></details>` : ''}</div>
      <div><dl>${dato.map(x => `<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl><h4>Sus relaciones</h4><ul class="lazos">${p.gente.map(x => { const o = M.deFila({ ...x, rel: [] }), t = LAZO[x.tipo][0]; return x.e === 'expulsado' ? `<li class="fue"><b>${t}</b> ${esc(quien(o))} <em class="ins baja">Expulsado</em></li>` : `<li><button type="button" class="fila" data-n="${x.n}"><b>${t}</b> ${esc(quien(o))}<small>${esc(M.TXV(x.tipo, p.n, x.n))}.</small></button></li>`; }).join('') || '<li>Acaba de llegar: pronto conocerá a alguien.</li>'}</ul>
      <p class="aviso">${EXPULSION}</p><div class="botones">${p.usuario ? '<button type="button" data-comparte>Compartir mi personita</button>' : ''}<button type="button" class="sec claro" data-otra>Buscar a otra persona</button></div></div></div></div>`;
  }
  function cierraFicha() { actual = null; $('tarjeta').hidden = $('personita').hidden = true; $('tarjeta').innerHTML = $('personita').innerHTML = ''; $('portada').hidden = $('palta').hidden = false; document.body.classList.remove('buscado'); $('msg').textContent = ''; P3 && P3.vuelve(); }
  function pintaFicha() { if (!actual) return; const d = document.activeElement, abierto = $('personita').querySelector('details'); const ab = abierto && abierto.open; $('tarjeta').innerHTML = corta(actual); $('personita').innerHTML = larga(actual); if (ab) { const x = $('personita').querySelector('details'); if (x) x.open = true; } }
  function muestra(x, sinMover) { // x: respuesta de la base de datos
    const p = M.deFila(x); if (x.e === 'provisional' && !vive(p)) { p.estado = x.e = 'expulsado'; x.expulsado = x.limite; x.motivo = 'sin_confirmar'; }
    $('msg').textContent = ''; $('portada').hidden = $('palta').hidden = true; $('tarjeta').hidden = false; document.body.classList.add('buscado');
    if (x.e === 'expulsado') { actual = null; $('personita').hidden = true; P3 && P3.vuelve(); $('tarjeta').innerHTML = `<div class="resumen"><div class="quienes"><h2>${esc(quien(p))}</h2><p><em class="ins baja">Expulsado</em></p></div><p>${esc(quien(p))} vivió en el planeta como habitante n.º ${num(p.n)}. Fue expulsado el ${D.F.larga(x.expulsado)} ${x.motivo === 'dejo_de_seguir' ? 'por dejar de seguir a @habitanteuno' : 'por no confirmar su llegada en ' + C.plazoConfirmacionHoras + ' horas'}.</p><p>Trabajaba en ${M.ROLES[p.rol].n}. Había llegado el ${D.F.larga(p.entrada)}.</p><p class="nota">Puede volver, pero empezará de cero: otro número, otra función y otra personalidad.</p><div class="botones"><button type="button" data-alta="${esc(p.usuario || '')}">Volver a ser habitante</button><button type="button" class="sec" data-otra>Buscar a otra persona</button></div></div>`; }
    else { actual = p; pintaFicha(); $('personita').hidden = false; if (P3) P3.enfoca(p, p.usuario || 'habitante ' + p.n); }
    if (!sinMover) scrollTo({ top: 0, behavior: calma });
  }
  async function busca(u) {
    $('msg').textContent = 'Buscando a @' + u + '…';
    try { const x = await D.busca(u); if (x) { if (!x.u) x.u = u; return muestra(x); } cierraFicha(); $('msg').innerHTML = `@${esc(u)} aún no vive en el planeta, pero puede entrar ahora mismo.`; $('palta').querySelector('button').dataset.alta = u; }
    catch (e) { const c = gente.find(p => p.usuario === u); $('msg').textContent = c ? '' : 'Ahora mismo no podemos consultar el censo. Prueba otra vez en unos minutos.'; }
  }
  $('f').addEventListener('submit', e => { e.preventDefault(); const u = norm($('usuario').value); if (!u) { $('msg').textContent = 'Escribe tu usuario de Instagram para buscarte.'; $('usuario').focus(); return; } if (!valido(u)) { $('msg').textContent = 'Ese usuario no es válido: solo lleva letras, números, puntos y guiones bajos.'; return; } $('usuario').blur(); busca(u); });
  const abreN = async n => { try { const x = await D.porNumero(n); if (x) muestra(x); } catch (e) { $('sinred').hidden = false; $('sinred').textContent = 'No hemos podido abrir esa ficha. Prueba otra vez.'; } };

  // ---- alta
  let ts = null, resuelve = null, listoTS = null, enviando = false;
  const cargaTS = () => listoTS || (listoTS = new Promise((ok, mal) => { const s = document.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=alCaptcha'; window.alCaptcha = ok; s.onerror = () => { listoTS = null; mal(new Error('captcha')); }; document.head.append(s); }));
  async function captcha() {
    await cargaTS(); return new Promise((ok, mal) => { resuelve = { ok, mal }; const t = setTimeout(() => mal(new Error('captcha')), 45000), fin = f => v => { clearTimeout(t); f(v); }; resuelve = { ok: fin(ok), mal: fin(mal) };
      if (ts === null) ts = turnstile.render('#captcha', { sitekey: CONEXION.turnstile, execution: 'execute', appearance: 'interaction-only', language: 'es', callback: v => resuelve.ok(v), 'error-callback': () => { resuelve.mal(new Error('captcha')); return true; } }); else turnstile.reset(ts); turnstile.execute(ts); });
  }
  function abreAlta(u) { $('falta').hidden = false; $('aok').hidden = true; $('aest').textContent = ''; $('ausuario').value = u || ''; $('alta').showModal(); if (D.lista) cargaTS().catch(() => { }); }
  const FALLO = { usuario_no_valido: 'Ese usuario no es válido: solo lleva letras, números, puntos y guiones bajos.', faltan_datos: 'Falta algún dato. Revisa el formulario.', demasiadas_altas: 'Han entrado muchas personas seguidas desde esta conexión. Prueba dentro de una hora.', captcha: 'No hemos podido comprobar que eres una persona. Prueba otra vez o abre la web en tu navegador.' };
  $('falta').addEventListener('submit', async e => {
    e.preventDefault(); if (enviando) return; const u = norm($('ausuario').value), v = n => ($('falta').querySelector(`input[name=${n}]:checked`) || {}).value, di = t => $('aest').textContent = t;
    if (!u) return di('Escribe tu usuario de Instagram.'); if (!valido(u)) return di(FALLO.usuario_no_valido); if (!v('genero')) return di('Elige cómo eres: mujer, hombre u otra.'); if (!v('bando')) return di('Elige tu bando.');
    enviando = true; $('aenv').disabled = true; $('aenv').textContent = 'Entrando…'; di('');
    try {
      const r = await D.alta({ usuario: u, genero: v('genero'), bando: v('bando'), captcha: await captcha() });
      if (r.resultado === 'creado') { const x = await D.porNumero(r.numero); D.guarda('codigo:' + u, { codigo: r.codigo, limite: x.limite }); bienvenida(x, r.codigo); $('alta').scrollTop = 0; muestra(x, true); await refresca(); scrollTo({ top: 0 }); }
      else if (r.resultado === 'ya_existe') { const x = await D.porNumero(r.numero); $('alta').close(); muestra(x); $('msg').textContent = '@' + u + ' ya vive en el planeta. Esta es su ficha.' + (x.e === 'provisional' ? ' Le falta enviarnos su código.' : ''); }
      else di(FALLO[r.resultado] || 'No hemos podido completar la entrada. Prueba otra vez.');
    } catch (err) { di(err.message === 'captcha' ? FALLO.captcha : 'Ahora mismo no podemos apuntarte. No has perdido nada: prueba en unos minutos.'); }
    enviando = false; $('aenv').disabled = false; $('aenv').textContent = 'Entrar en el planeta';
  });
  function bienvenida(x, cod) {
    const p = M.deFila(x); $('falta').hidden = true; $('aok').hidden = false;
    $('aok').innerHTML = `<h2>Ya estás en el planeta</h2><div class="cab">${retrato(p)}<div><h3>@${esc(p.usuario)}</h3><p>Habitante n.º ${num(p.n)} ${insignias(p)}</p><p><b>${M.ROLES[p.rol].n}</b>. ${M.may(rasgos(p))}.</p></div></div><p class="paso">Falta un paso: confirma tu llegada</p><p>Tienes <b class="cuenta" data-limite="${esc(p.limite)}">${D.falta(p.limite)}</b>. Si no, tu personita será expulsada.</p><ol><li><a href="https://www.instagram.com/habitanteuno/" target="_blank" rel="noopener">Sigue a @habitanteuno</a>.</li><li>Envíanos este código exacto por mensaje:</li></ol><p class="codigo"><output id="cod">${esc(cod)}</output><button type="button" class="sec" data-copia="${esc(cod)}">Copiar</button></p><p role="status" class="nota"></p><div class="botones"><button type="button" data-copia="${esc(cod)}" data-ir="${IG}">Confirmar por Instagram</button><button type="button" class="sec" data-cierra>Ver mi personita</button></div>`;
  }

  // ---- compartir
  async function comparteFicha() {
    if (!actual) return; const p = actual, a = estado(p), F = fundador(p); let r; const b = document.querySelectorAll('[data-comparte]'); b.forEach(x => x.disabled = true);
    try { const cv = await Compartir.imagen(p, a, mundo, { fundador: F, provisional: p.estado === 'provisional', bando: BANDO[p.bando], rasgos: M.may(rasgos(p)), poblacion: R ? R.poblacion : 0 }); window.__img = cv; r = await Compartir.comparte(cv, 'planeta-vacio-' + p.usuario); if (/^blob:/.test(r)) { $('img').src = $('baja').href = r; $('dimg').showModal(); } } catch (e) { $('msg').textContent = 'No hemos podido crear la imagen en este navegador.'; }
    b.forEach(x => x.disabled = false);
  }
  $('cweb').onclick = async () => { const d = { title: 'El planeta vacío', text: 'Un planeta vacío que se llena de gente. Busca tu personita.', url: location.origin + location.pathname }; if (navigator.share) { try { await navigator.share(d); } catch (e) { } } else { copia(d.url).then(() => { $('cweb').textContent = 'Enlace copiado'; setTimeout(() => $('cweb').textContent = 'Compartir la web', 2500); }); } };
  function copia(t) { const viejo = () => { const a = document.createElement('textarea'); a.value = t; (document.querySelector('dialog[open]') || document.body).append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok ? Promise.resolve() : Promise.reject(); }; return navigator.clipboard ? navigator.clipboard.writeText(t).catch(viejo) : viejo(); }

  document.addEventListener('click', e => {
    const b = e.target.closest('button,[data-n]'); if (!b) return; const d = b.dataset;
    if (d.alta !== undefined) abreAlta(d.alta); else if (d.cierra !== undefined) b.closest('dialog').close(); else if (d.n) abreN(+d.n); else if (d.comparte !== undefined) comparteFicha(); else if (d.otra !== undefined) { cierraFicha(); $('usuario').value = ''; scrollTo({ top: 0, behavior: calma }); $('usuario').focus({ preventScroll: true }); } else if (d.baja !== undefined) $('personita').scrollIntoView({ behavior: calma });
    else if (d.voto) { D.guarda('voto:' + d.voto, d.v); pintaFijo(); }
    else if (d.copia) { let z = b.closest('.codigo,.botones,.enviar,.plazo'), s = null; while (z && !(s = z.querySelector('[role=status]'))) { const n = z.nextElementSibling, m = z.previousElementSibling; if (n && n.matches('[role=status]')) { s = n; break; } if (m && m.matches('[role=status]')) { s = m; break; } z = z.parentElement; } const ir = d.ir && open(d.ir, '_blank', 'noopener'); copia(d.copia).then(() => s && (s.textContent = d.ir ? 'Copiado. Pégalo en Instagram y envíalo.' : 'Copiado.'), () => s && (s.textContent = d.secreto !== undefined ? 'No se ha podido copiar en este navegador.' : 'Escríbelo a mano: ' + d.copia)); }
  });
  document.addEventListener('submit', e => { if (e.target.id !== 'fdec') return; e.preventDefault(); const v = $('propuesta').value.trim(); if (v) { D.guarda('voto:decision:' + C.decision.id, v); pintaDecision(); } });
  document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));

  // ---- en marcha
  $('usuario').value = ''; pinta(); refresca(); let min = '';
  setInterval(() => {
    document.querySelectorAll('.cuenta').forEach(x => { x.textContent = D.falta(x.dataset.limite); if (Date.parse(x.dataset.limite) <= Date.now() && actual) { const n = actual.n; actual = null; refresca(); abreN(n); } });
    const t = hora().texto; if (t !== min) { min = t; pintaTurnos(); if (actual && !document.querySelector('dialog[open]') && !$('personita').contains(document.activeElement)) pintaFicha(); }
  }, 5000);
  setInterval(() => { if (!document.hidden) refresca(); }, 60000); document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - ultima > 30000) refresca(); });
})();
