// Lo que se cuenta: el diario de cada habitante y los problemas del planeta.
// El diario depende solo de la persona y del día: recargar no lo cambia, y mañana será otro.
(function (g) {
  'use strict';
  const M = g.Motor, { dado, elige, num } = M, D = g.Datos;
  const OFICIO = {
    agricultura: ['Pasó la mañana quitando piedras del huerto y puso las más bonitas en fila', 'Regó los brotes dos veces y a uno le ha puesto nombre', 'Plantó una fila nueva y jura que la de al lado crece más', 'Recogió poca cosecha, pero nadie se fue sin su parte', 'Espantó a un pájaro del huerto y luego le dejó unas semillas', 'Descubrió que los brotes crecen mejor si se les canta'],
    construccion: ['Levantó media pared y la volvió a tirar porque estaba torcida', 'Cargó troncos desde el bosque hasta que se hizo de noche', 'Midió tres veces un tejado y cortó mal a la cuarta', 'Enseñó a dos vecinos a hacer mezcla y acabaron todos de barro', 'Arregló una puerta que no cerraba y ahora no abre', 'Apiló ladrillos con tanto cuidado que daba pena usarlos'],
    medicina: ['Curó cuatro rozaduras y un susto', 'Buscó raíces junto al lago y probó una que no debía', 'Atendió a media aldea por la misma tos', 'Vendó una rodilla y se llevó un dibujo de pago', 'Pasó consulta sobre un tronco porque no quedaba otro sitio', 'Recetó dormir a alguien que no le hizo ni caso'],
    exploracion: ['Subió un trecho de la sierra y volvió con barro hasta las orejas', 'Dibujó un lago que no salía en su mapa', 'Encontró un paso entre las rocas y no se lo ha dicho a casi nadie', 'Se perdió un rato en el bosque y lo ha llamado ruta nueva', 'Contó las cumbres nevadas y cada vez le sale un número distinto', 'Trajo una piedra que brilla. Nadie sabe qué es'],
    pesca: ['Esperó tres horas en la orilla y volvió con dos peces y una bota', 'Remendó la red y la rompió en el primer lance', 'Devolvió al lago un pez que le miraba raro', 'Pescó bastante para la cena, y lo cuenta como si fueran cien', 'Descubrió un rincón del lago donde pican, y se lo calla', 'Pasó la jornada en silencio, que es como más le gusta pescar'],
    ingenieria: ['Probó una polea que funcionó a la séptima', 'Hizo girar el gran engranaje y no supo cómo pararlo', 'Dibujó un puente en la arena y se lo llevó el viento', 'Inventó un abridor de cocos. Aquí no hay cocos', 'Reparó una herramienta con piezas de otras tres', 'Calculó cuánto pesa una casa. Prefiere no decirlo'],
    arte: ['Pintó una piedra de la hoguera y ahora le piden las demás', 'Ensayó una canción nueva hasta que se la aprendió todo el mundo', 'Talló una figura que, según a quién preguntes, es un pato o una nube', 'Dibujó la aldea vista desde arriba, sin haberla visto nunca desde arriba', 'Se quedó sin azul y pintó el lago de naranja', 'Representó la profecía con dos cucharas y un calcetín'],
    guardia: ['Hizo la ronda del valle y solo encontró una cabra', 'Pasó la guardia contando estrellas para no dormirse', 'Dio la alarma por un ruido que resultó ser un ronquido', 'Vigiló el paso de la sierra y no pasó nadie. Mejor así', 'Dejó escrito en el parte: «todo tranquilo, demasiado»', 'Acompañó a casa a alguien que tenía miedo a la oscuridad'],
    ciencia: ['Midió la sombra de un palo durante toda la jornada', 'Anotó que la estrella roja brilla un poco más que ayer', 'Mezcló dos líquidos y se quedó sin cejas un rato', 'Clasificó treinta piedras y cambió de idea con la última', 'Comparó la profecía con sus notas y cerró el cuaderno muy despacio', 'Demostró algo importante, pero se le borró la pizarra'],
    ensenanza: ['Dio clase junto al fuego y se quedaron hasta los que no eran alumnos', 'Enseñó a contar hasta mil. Alguien preguntó qué hay después', 'Escribió tres palabras nuevas en la pizarra', 'Corrigió un mapa que tenía el norte abajo', 'Leyó un cuento y le pidieron otro final', 'Pidió silencio cinco veces y a la sexta se puso a bailar'],
    cocina: ['Hizo sopa para todo el mundo con casi nada', 'Probó una hierba nueva y tuvo que tirar la olla', 'Horneó pan y desapareció antes de enfriarse', 'Repartió la cena contando las cucharadas', 'Guarda una receta secreta. El secreto es que se le quema', 'Inventó un guiso y le ha puesto el nombre de un vecino']
  };
  const RASGO = {
    valiente: ['Por la noche se ofreció a ir a por leña al bosque, sin luz.', 'Cruzó el arroyo por donde nadie se atreve.'], miedosa: ['Antes de dormir revisó dos veces que la hoguera siguiera encendida.', 'Oyó un ruido y durmió con las botas puestas.'],
    sociable: ['Terminó el día hablando con cinco personas a la vez.', 'Se aprendió el nombre de alguien nuevo.'], solitaria: ['Después se fue a caminar sin decir adónde.', 'Cenó un poco apartada del grupo, mirando la sierra.'],
    trabajadora: ['Siguió un rato más cuando ya no le tocaba.', 'Dejó listo lo de mañana.'], perezosa: ['El resto del día lo dedicó a una siesta muy seria.', 'Prometió terminarlo mañana. También lo prometió ayer.'],
    curiosa: ['Preguntó por qué el agua del lago no se acaba. Nadie supo contestar.', 'Levantó una piedra solo por ver qué había debajo.'], despistada: ['Perdió el gorro y lo llevaba puesto.', 'Saludó por el nombre de otra persona.'],
    'soñadora': ['Se quedó mirando las nubes hasta que alguien le avisó de la cena.', 'Contó un sueño larguísimo y nadie se quejó.'], 'práctica': ['Encontró un atajo entre la plaza y el lago.', 'Convirtió un tronco viejo en un banco.'],
    ordenada: ['Alineó los sacos de dormir por colores.', 'Hizo una lista de listas.'], 'caótica': ['Tropezó con el banco de trabajo y descubrió para qué servía una pieza.', 'Dejó un desorden que alguien ha llamado arte.'],
    generosa: ['Regaló su manta y dijo que tenía calor.', 'Repartió su cena sin que nadie se lo pidiera.'], orgullosa: ['Lo contó tres veces, cada una un poco mejor.', 'Esperó a que alguien le felicitara. Alguien lo hizo.'],
    competitiva: ['Retó a una carrera hasta el lago y pidió la revancha.', 'Contó sus tareas para comprobar que eran más que las de los demás.'], tranquila: ['Ni la profecía le quitó las ganas de cenar.', 'Se tumbó en la hierba a escuchar el valle.'],
    aventurera: ['Miró la sierra como quien prepara algo.', 'Volvió tarde y con hojas en el pelo.'], 'hogareña': ['Barrió la puerta de su casa y la de al lado.', 'Preparó algo caliente para quien pasara.'],
    bromista: ['Escondió una bota y todavía la están buscando.', 'Imitó a la guardia hasta que la guardia se rio.'], seria: ['Leyó la profecía otra vez, sin comentar nada.', 'Pidió que lo del millón no se tomara a broma.']
  };
  const PROBLEMA = { casas: ['Volvió a dormir en el saco: no hay techo para todo el mundo.', 'Cedió su sitio bajo techo a quien llegó con frío.'], salud: ['Aguantó un dolor de muelas para no molestar.', 'Hizo cola para que le miraran una herida.'], comida: ['Cenó poco y dijo que no tenía hambre.', 'Contó las provisiones y prefirió no decir la cifra.'], guardia: ['Hizo media guardia, aunque no era lo suyo.', 'Durmió a medias, con un ojo en el bosque.'] };
  const LAZO = { amistad: ['Pasó un rato con {x} y se les hizo de noche.', '{x} le guardó sitio en la hoguera.', 'Le contó a {x} algo que no ha contado a nadie.'], trabajo: ['{x} le echó una mano cuando ya no podía más.', 'Discutió con {x} cómo hacerlo y acabaron haciéndolo de las dos formas.', 'Se repartió la tarea con {x} y terminaron antes.'], rivalidad: ['Perdió una apuesta con {x}. Quiere la revancha.', 'Pasó el día intentando hacerlo mejor que {x}.', 'Sigue sin ponerse de acuerdo con {x}. Aun así, cenaron en el mismo tronco.'] };
  const nombre = p => p.usuario ? '@' + p.usuario : 'la personita n.º ' + p.n;
  const fechaDe = t => D.dia(D.hoyES(Date.parse(t)));

  // p: personita con p.gente (relaciones completas). n: día (número). Devuelve null si ese día no vivía aquí
  function diario(p, n) {
    const llega = fechaDe(p.entrada), sale = p.estado === 'expulsado' ? fechaDe(p.expulsado) : Infinity; if (n < llega || n > sale) return null;
    const s = p.semilla, b = Math.floor(dado('base', s) * 60), of = OFICIO[p.rol], T = M.TURNOS[p.turno];
    if (n === sale) return p.motivo === 'dejo_de_seguir' ? 'Dejó su saco doblado junto a la hoguera y se marchó del planeta.' : 'Se cumplió el plazo sin confirmar su llegada. Dejó el planeta como vino: sin hacer ruido.';
    if (n === llega) { const a = elige(['Llegó al valle con una mochila y muchas preguntas.', 'Apareció por el camino del lago mirando a todas partes.', 'Llegó, vio el humo de la hoguera y caminó hacia él.'], dado('llega', s)); return a + (p.limite ? ` Le han dado un código y ${D.C.plazoConfirmacionHoras} horas para confirmar que se queda.` : ` Le tocó ${M.ROLES[p.rol].n.toLowerCase()} y empezó esa misma jornada.`); }
    const uno = of[(b + n) % of.length], amigos = p.gente.filter(x => fechaDe(x.desde || x.entrada) < n && !(x.expulsado && fechaDe(x.expulsado) < n)), cr = D.C.cronicas.find(x => x.fecha === D.deDia(n)), ops = [];
    p.rasgos.forEach(r => ops.push(...RASGO[r.r])); if (amigos.length) { const x = amigos[(b + n) % amigos.length]; ops.push(...LAZO[x.tipo].map(t => t.replace('{x}', nombre({ usuario: x.u, n: x.n })))); }
    if (cr && PROBLEMA[cr.problema] && dado('pro', s, n) < .4) return `${uno}. ${PROBLEMA[cr.problema][(b + n) % 2]}`;
    let k = Math.floor(dado('dos', s, n) * ops.length); const ayer = Math.floor(dado('dos', s, n - 1) * ops.length); if (k === ayer) k = (k + 1) % ops.length; let dos = ops[k];
    if (p.g === 'm') dos = dos.replace('apartada', 'apartado'); else if (p.g !== 'f') dos = dos.replace('Cenó un poco apartada del grupo', 'Cenó lejos del grupo'); return `${uno}. ${M.may(dos)}`;
  }
  const expulsionesDeHoy = (p, hoy) => p.gente.filter(x => x.e === 'expulsado' && x.expulsado && fechaDe(x.expulsado) === hoy).map(x => `Hoy ${nombre({ usuario: x.u, n: x.n })} ha dejado de vivir en el planeta. Se nota su hueco junto al fuego.`);

  // Problemas: siempre a partir de quién vive aquí ahora y de lo que hay construido
  function problemas(R) {
    const f = R.funciones, pob = R.poblacion, casas = D.casas(), l = [], n = k => f[k] || 0, pers = (k, a, b) => k === 1 ? '1 ' + a : num(k) + ' ' + b; if (!pob) return [];
    if (!n('medicina')) l.push(['salud', 'Ya no hay nadie que cure', `Somos ${num(pob)} y no queda nadie en Medicina.`, 'Nos faltan manos para curar. El próximo habitante podría dedicarse a la medicina.', 9]); else if (pob / n('medicina') > 12) l.push(['salud', 'Hay muy pocas manos para curar', `${pers(n('medicina'), 'persona', 'personas')} en Medicina para ${num(pob)} habitantes.`, 'Nos faltan manos para curar. El próximo habitante podría dedicarse a la medicina.', pob / n('medicina') / 12]);
    if (pob > casas) l.push(['casas', 'Hay más habitantes que casas', `${num(pob)} habitantes y ${pers(casas, 'casa', 'casas')}: ${num(pob - casas)} más que techos.`, `En Construcción ${n('construccion') === 1 ? 'hay 1 persona' : 'hay ' + num(n('construccion')) + ' personas'}. El próximo habitante podría levantar la casa que falta.`, pob / Math.max(1, casas) / 2]);
    const com = n('agricultura') + n('pesca') + n('cocina'); if (!com || pob / com > 3.5) l.push(['comida', 'La comida dura lo que dura el día', `${num(com)} personas consiguen y preparan comida para ${num(pob)}.`, 'Hacen falta manos en el huerto, en el lago y en la olla. El próximo habitante podría traer la cena.', com ? pob / com / 3.5 : 9]);
    if (!n('guardia') || pob / n('guardia') > 10) l.push(['guardia', 'Faltan ojos para vigilar', `${pers(n('guardia'), 'persona', 'personas')} en Guardia para todo el valle.`, 'Alguien tiene que mirar al horizonte. El próximo habitante podría hacer la próxima ronda.', n('guardia') ? pob / n('guardia') / 12 : 5]);
    if (!l.length) { const flojo = M.IDS.map(k => [k, n(k)]).sort((a, b) => a[1] - b[1])[0]; l.push(['manos', `Faltan manos en ${M.ROLES[flojo[0]].n}`, `Es la función con menos gente: ${num(flojo[1])} de ${num(pob)}.`, 'El próximo habitante podría cambiarlo.', 1]); }
    return l.sort((a, b) => b[4] - a[4]).map(([id, titulo, dato, llamada]) => ({ id, titulo, dato, llamada }));
  }
  const BARRAS = [
    ['refugios', 'Refugios', 'Cuánta gente tendría dónde meterse. Sube al construir y baja cuando llega más gente que techos.'], ['alerta', 'Alerta', 'Lo pronto que veríamos venir el desastre. Sube con guardia y ciencia, y baja si nos confiamos.'],
    ['salud', 'Salud', 'La fuerza con la que llegaríamos a ese día. Sube con gente que cura y baja si falta o si hay heridos.'], ['reservas', 'Reservas', 'Los días que aguantaríamos con lo guardado. Sube con el huerto, la pesca y la cocina, y baja con cada boca nueva.'],
    ['union', 'Unión', 'Si nos ayudaríamos o cada cual iría por su lado. Sube al decidir juntos y baja con cada expulsión.']];
  function motivoDelDia(p) {
    const h = D.C.hitos.find(x => x.numero === p.n); if (h) return `Su nombre ya está en la historia del planeta: ${h.titulo.charAt(0).toLowerCase() + h.titulo.slice(1)}.`;
    const d = diario(p, D.dia(D.hoyES())); return d || 'Lleva aquí desde los primeros días y la aldea no sería igual sin su trabajo.';
  }
  g.Historia = { diario, expulsionesDeHoy, problemas, BARRAS, motivoDelDia, nombre };
})(window);
