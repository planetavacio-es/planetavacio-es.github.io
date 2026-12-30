// Habla con la base de datos y prepara la configuración. Todas las cifras de la web salen de aquí.
(function (g) {
  'use strict';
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
  const f1 = new Intl.DateTimeFormat('es-ES', { timeZone: TZ, day: 'numeric', month: 'long' }), f2 = new Intl.DateTimeFormat('es-ES', { timeZone: TZ, day: 'numeric', month: 'long', year: 'numeric' }), f3 = new Intl.DateTimeFormat('es-ES', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' }), f4 = new Intl.DateTimeFormat('es-ES', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
  const ms = t => typeof t === 'number' ? t : /[Tt].*(Z|[+-]\d\d)/.test(t) ? Date.parse(t) : instante(t), F = { corta: t => f1.format(ms(t)), larga: t => f2.format(ms(t)), semana: t => f3.format(ms(t)), hora: t => f4.format(ms(t)), conHora: t => /\d:\d\d/.test(String(t)) ? f1.format(ms(t)) + ', ' + f4.format(ms(t)) : f1.format(ms(t)) };
  const falta = t => { const q = Math.max(0, ms(t) - Date.now()), h = Math.floor(q / 36e5), m = Math.floor(q % 36e5 / 6e4); return h ? `${h} h ${m} min` : `${m} min`; };

  // ---- configuración: si el archivo tiene una errata, se usa la última buena que vio este aparato
  let C = g.CONFIGURACION; if (C && C.diaActual) guarda('config', C); else C = json('config'); const rota = !g.CONFIGURACION; C = C || { cronicas: [], hitos: [], construcciones: [], preparacion: {}, decisionesAnteriores: [], bandos: {}, votosMillon: {}, diaActual: { numero: 1, fecha: hoyES() }, plazoConfirmacionHoras: 24 };
  const numeroDia = f => C.diaActual.numero + dia(f) - dia(C.diaActual.fecha), casas = () => (C.construcciones.find(x => x.tipo === 'casa') || {}).cantidad || 0;
  const OBRAS = { hoguera: ['hoguera', 'hogueras'], casa: ['casa', 'casas'], taller: ['taller'], clinica: ['clínica'], escuela: ['escuela'], torre: ['torre de guardia'], observatorio: ['observatorio'], refugio: ['refugio'], faro: ['faro'], muelle: ['muelle'], pozo: ['pozo'], almacen: ['almacén'] };
  // Lista de lo que falta o no cuadra en la configuración.
  function revisa() {
    const l = []; if (rota) return ['El archivo configuracion.js tiene una errata (una coma o una comilla de menos): la web no puede leerlo.'];
    if (!C.horaCronica) l.push('Falta la hora de la crónica (horaCronica).'); else if (!/^\d\d?:\d\d$/.test(C.horaCronica)) l.push('horaCronica debe ser como \'20:00\'.');
    if (!(C.seguidores >= 0)) l.push('Falta el número de seguidores.'); if (!C.cronicas.some(x => x.fecha === hoyES())) l.push('Hoy todavía no hay crónica: la web enseña la última.');
    for (const o of C.construcciones) { if (!OBRAS[o.tipo]) l.push(`No sé dibujar «${o.tipo}»: no saldrá en la web.`); else if (o.tipo !== 'casa' && o.cantidad > 1) l.push(`De «${o.tipo}» solo puede haber 1.`); }
    for (const [k, v] of Object.entries(C.preparacion)) if (v && v.valor !== undefined && !(v.valor >= 0 && v.valor <= 100)) l.push(`La barra «${k}» debe ir de 0 a 100.`);
    for (const h of C.hitos) if (!h.numero) l.push(`El hito «${h.titulo}» no tiene número de habitante.`);
    const d = C.decision; if (d && d.cierra && fin(d.cierra) < Date.now()) l.push(`La votación «${d.pregunta}» ya se ha cerrado: pasa el resultado a decisionesAnteriores.`);
    for (const x of C.decisionesAnteriores) if (!x.resultado || !x.consecuencia) l.push(`A la decisión «${x.pregunta}» le falta el resultado o la consecuencia.`); return l;
  }
  const fin = t => /\d:\d\d/.test(t) ? instante(t) : instante(t) + 864e5 - 1; // sin hora: cierra al acabar el día

  g.Datos = {
    C, rota, lista, rpc, llama, guarda, lee, json, hoyES, dia, deDia, instante, fin, F, falta, numeroDia, casas, OBRAS, revisa,
    resumen: () => rpc('planeta_resumen'), habitantes: () => rpc('planeta_habitantes'),
    busca: u => rpc('buscar_habitante', { p_usuario: u, p_semilla_antigua: M.semillaUsuario(u) }), porNumero: n => rpc('habitante_numero', { p_numero: n }),
    alta: d => llama('/functions/v1/alta', d)
  };
})(window);
