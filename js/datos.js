// Habla con la base de datos y prepara la configuración. Todas las cifras de la web salen de aquí.
(function (g) {
  'use strict';
  const L = (a, b) => g.Idioma && g.Idioma.en ? b : a, en = (o, k) => g.Idioma && g.Idioma.en ? o[k + '_en'] || '' : o[k] || '';
  const M = g.Motor, K = g.CONEXION || {}, lista = /^https?:\/\//.test(K.url || '');
  const CAB = { apikey: K.clavePublica, 'Content-Type': 'application/json' };
  async function llama(ruta, cuerpo, cab) {
    if (!lista) throw new Error('sin conexión configurada');
    const r = await fetch(K.url + ruta, { method: 'POST', headers: { ...CAB, ...cab }, body: JSON.stringify(cuerpo || {}), signal: AbortSignal.timeout ? AbortSignal.timeout(15000) : undefined }), t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) { }
    if (!r.ok && !(j && j.resultado)) { const e = new Error((j && (j.message || j.msg || j.error_description)) || 'error ' + r.status); e.estado = r.status; throw e; } return j;
  }
  const rpc = (f, c, cab) => llama('/rest/v1/rpc/' + f, c, cab);
  const guarda = (k, v) => { try { localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); } catch (e) { } }, lee = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, json = k => { try { return JSON.parse(lee(k)); } catch (e) { return null; } };

  // ---- fechas, siempre en hora de España
  const TZ = 'Europe/Madrid', hoyES = t => M.hora(t || Date.now(), TZ).fecha, dia = f => Math.round(Date.parse(f + 'T00:00:00Z') / 864e5), deDia = n => new Date(n * 864e5).toISOString().slice(0, 10);
  // «2026-12-30 22:00» (hora de España) → instante
  function instante(t) { const m = /^(\d{4}-\d\d-\d\d)(?:[ T](\d\d?):(\d\d))?/.exec(t || ''); if (!m) return null; const u = Date.parse(m[1] + 'T' + (m[2] || '0').padStart(2, '0') + ':' + (m[3] || '00') + ':00Z'), x = M.hora(u, TZ), d = (x.dia * 24 + x.h) * 36e5; return u - (d - u); }
  const fmt = o => { const c = {}; return { format: t => { const k = L('es-ES', 'en-GB'); return (c[k] || (c[k] = new Intl.DateTimeFormat(k, { timeZone: TZ, ...o }))).format(t); } }; }, f1 = fmt({ day: 'numeric', month: 'long' }), f2 = fmt({ day: 'numeric', month: 'long', year: 'numeric' }), f3 = fmt({ weekday: 'long', day: 'numeric', month: 'long' }), f4 = fmt({ hour: '2-digit', minute: '2-digit' });
  const ms = t => typeof t === 'number' ? t : /[Tt].*(Z|[+-]\d\d)/.test(t) ? Date.parse(t) : instante(t), F = { corta: t => f1.format(ms(t)), larga: t => f2.format(ms(t)), semana: t => f3.format(ms(t)), hora: t => f4.format(ms(t)), conHora: t => /\d:\d\d/.test(String(t)) ? f1.format(ms(t)) + ', ' + f4.format(ms(t)) : f1.format(ms(t)) };
  const falta = t => { const q = Math.max(0, ms(t) - Date.now()), h = Math.floor(q / 36e5), m = Math.floor(q % 36e5 / 6e4); return h ? `${h} h ${m} min` : q < 6e4 ? L('menos de 1 min', 'less than 1 min') : `${m} min`; };

  // ---- configuración: si el archivo tiene una errata, se usa la última buena que vio este aparato
  let C = g.CONFIGURACION; if (C && C.diaActual) guarda('config2', C); else C = json('config2'); const rota = !g.CONFIGURACION; C = C || { efectos: { calidad: 'auto', niebla: 1, haces: 1, rayos: 1, viento: 1, lluvia: 1, brillo: 1, gotas: 1, grano: 1, desenfoque: 1 }, tamano: { alEmpezar: 100, porNupi: 1 }, cronicas: [], hitos: [], construcciones: [], preparacion: {}, decisionesAnteriores: [], bandos: {}, votosMillon: {}, diaActual: { numero: 1, fecha: hoyES() }, plazoConfirmacionHoras: 24 };
  // Las crónicas preparadas se guardan aparte y cada una sale su día. Si las dos listas tienen la misma fecha, manda «cronicas»
  const escritas = [...C.cronicas, ...(C.cronicasPreparadas || []).filter(x => !C.cronicas.some(y => y.fecha === x.fecha))].sort((a, b) => a.fecha < b.fecha ? 1 : -1); C.cronicas = escritas;
  const numeroDia = f => C.diaActual.numero + dia(f) - dia(C.diaActual.fecha), casas = () => (C.construcciones.find(x => x.tipo === 'casa') || {}).cantidad || 0;
  // Crónica de reserva, para los días sin texto escrito. Solo usa la población real de ese día y la del anterior
  const RESERVA = [['La hoguera sigue encendida.', 'The campfire is still burning.'], ['Otro día en el valle.', 'Another day in the valley.'], ['El lago, la sierra y un solo fuego.', 'The lake, the mountains and a single fire.'], ['La aldea sigue en pie.', 'The village is still standing.'], ['Nadie ha apagado la hoguera.', 'No one has put out the campfire.']], FINAL = [['¿Quién será la siguiente persona en llegar?', 'Who will be the next to arrive?'], ['¿Te quedarías a vivir aquí?', 'Would you move here?'], ['¿Qué traerías tú en la mochila?', 'What would you bring in your backpack?']], dos = x => L(x[0], x[1]), pobla = x => Array.isArray(x) ? x[0] : x;
  function reserva(f, R) {
    const n = pobla(R.historial[f]), a = pobla(R.historial[deDia(dia(f) - 1)]), k = dia(f), hoy = f === R.hoy, pob = hoy ? R.poblacion : n; if (!(pob > 0)) return null;
    const dif = a === undefined ? null : pob - a, num = M.num, cuenta = dif === null ? '' : dif > 0 ? L(`, ${num(dif)} más que ayer`, `, ${num(dif)} more than yesterday`) : dif < 0 ? L(`, ${num(-dif)} menos que ayer`, `, ${num(-dif)} fewer than yesterday`) : L(', los mismos que ayer', ', the same as yesterday');
    return { fecha: f, texto: `${dos(RESERVA[k % RESERVA.length])} ${pob === 1 ? L('Hoy vive aquí 1 Nupi', 'Today 1 Nupi lives here') : L(`Hoy somos ${num(pob)} Nupis`, `Today we are ${num(pob)} Nupis`) + cuenta}.`, final: dos(FINAL[k % FINAL.length]), reserva: true };
  }
  // Las que se pueden enseñar hoy, la más nueva primero. Nunca las de días futuros. R: resumen de la base (sin él, solo las escritas)
  function cronicas(R) {
    const hoy = R ? R.hoy : hoyES(), l = escritas.filter(x => x.fecha <= hoy); if (!R || !l.length) return l;
    const desde = Math.max(dia(l[l.length - 1].fecha), dia(hoy) - 30); for (let k = dia(hoy); k > desde; k--) { const f = deDia(k); if (!l.some(x => x.fecha === f)) { const x = reserva(f, R); if (x) l.push(x); } }
    // En inglés, la que no tenga traducción se cuenta con la sencilla: nunca se mezclan idiomas
    return l.sort((a, b) => a.fecha < b.fecha ? 1 : -1).map(x => x.reserva || !(g.Idioma && g.Idioma.en) ? x : x.texto_en ? { ...x, texto: x.texto_en, final: x.final_en || '' } : { ...(reserva(x.fecha, R) || { fecha: x.fecha, texto: '', final: '' }), problema: x.problema });
  }
  const OBRAS = { hoguera: ['hoguera', 'hogueras', 'campfire', 'campfires'], casa: ['casa', 'casas', 'house', 'houses'], taller: ['taller', '', 'workshop'], clinica: ['clínica', '', 'clinic'], escuela: ['escuela', '', 'school'], torre: ['torre de guardia', '', 'watchtower'], observatorio: ['observatorio', '', 'observatory'], refugio: ['refugio', '', 'shelter'], faro: ['faro', '', 'lighthouse'], muelle: ['muelle', '', 'pier'], pozo: ['pozo', '', 'well'], almacen: ['almacén', '', 'storehouse'], cascada: ['cascada', '', 'waterfall'] }, obra = (t, n = 1) => { const o = OBRAS[t]; return n === 1 ? L(o[0], o[2]) : L(o[1] || o[0], o[3] || o[2]); };
  // Lista de lo que falta o no cuadra en la configuración.
  function revisa() {
    const l = []; if (rota) return ['El archivo configuracion.js tiene una errata (una coma o una comilla de menos): la web no puede leerlo.'];
    if (!C.horaCronica) l.push('Falta la hora de la crónica (horaCronica).'); else if (!/^\d\d?:\d\d$/.test(C.horaCronica)) l.push('horaCronica debe ser como \'20:00\'.');
    if (!(C.seguidores >= 0)) l.push('Falta el número de seguidores.'); if (!C.cronicas.some(x => x.fecha === hoyES())) l.push('Hoy no hay crónica escrita: la web enseña la de reserva.'); const ult = escritas[0] && dia(escritas[0].fecha) - dia(hoyES()); if (ult >= 0 && ult < 2) l.push('Quedan pocas crónicas preparadas: la última es la del ' + F.corta(escritas[0].fecha) + '.');
    for (const o of C.construcciones) { if (!OBRAS[o.tipo]) l.push(`No sé dibujar «${o.tipo}»: no saldrá en la web.`); else if (o.tipo !== 'casa' && o.cantidad > 1) l.push(`De «${o.tipo}» solo puede haber 1.`); }
    for (const [k, v] of Object.entries(C.preparacion)) if (v && v.valor !== undefined && !(v.valor >= 0 && v.valor <= 100)) l.push(`La barra «${k}» debe ir de 0 a 100.`);
    for (const x of escritas.filter(x => x.fecha >= hoyES() && !x.texto_en)) l.push(`La crónica del ${F.corta(x.fecha)} no está en inglés: en EN saldrá una sencilla.`);
    const d = C.decision; if (d && d.cierra && fin(d.cierra) < Date.now()) l.push(`La votación «${d.pregunta}» ya se ha cerrado: pasa el resultado a decisionesAnteriores.`);
    for (const x of C.decisionesAnteriores) if (!x.resultado || !x.consecuencia) l.push(`A la decisión «${x.pregunta}» le falta el resultado o la consecuencia.`); return l;
  }
  const fin = t => /\d:\d\d/.test(t) ? instante(t) : instante(t) + 864e5 - 1; // sin hora: cierra al acabar el día

  g.Datos = {
    C, rota, lista, rpc, llama, guarda, lee, json, hoyES, dia, deDia, instante, fin, F, falta, numeroDia, cronicas, casas, OBRAS, obra, revisa, en, metros: n => C.tamano.alEmpezar + n * C.tamano.porNupi,
    // El planeta se lee sin nombres. Lo de cada Nupi, solo con la llave de su dueño: lo comprueba la base de datos
    planeta: () => rpc('planeta_publico'), pideCodigo: d => llama('/functions/v1/entrada', d), paso: p => { rpc('paso', { p_paso: p }).catch(() => { }); },
    mio: (f, d) => rpc(f, { p_llave: lee('llave'), ...d }), borra: k => { try { localStorage.removeItem(k); } catch (x) { } }
  };
})(window);
