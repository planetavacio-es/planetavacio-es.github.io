// Motor de habitantes. Todo es determinista: el mismo usuario es siempre el mismo Nupi,
// en cualquier dispositivo y sin servidor.
(function (g) {
  'use strict';
  const norm = s => String(s || '').trim().toLowerCase()
    .replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/[/?#].*$/, '').replace(/^@/, '').replace(/\s+/g, '');
  const valido = u => /^[a-z0-9._]{1,30}$/.test(u);

  // Huella de 53 bits (cyrb53)
  function huella(str, semilla = 0) {
    let a = 0xdeadbeef ^ semilla, b = 0x41c6ce57 ^ semilla;
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677);
    }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return 4294967296 * (2097151 & b) + (a >>> 0);
  }
  function azar(semilla) { // mulberry32
    let t = (semilla ^ Math.floor(semilla / 4294967296)) >>> 0;
    return () => {
      t = (t + 0x6d2b79f5) | 0;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }
  const dado = (...p) => azar(huella(p.join('|')))();
  const elige = (lista, r) => lista[Math.min(lista.length - 1, Math.floor(r * lista.length))];
  function pesado(pares, r) {
    let t = 0; for (const p of pares) t += p[1];
    r *= t; for (const p of pares) { r -= p[1]; if (r < 0) return p[0]; }
    return pares[pares.length - 1][0];
  }

  // Funciones. adj va en femenino y se adapta con adj(). Trabajos: [población mínima, lugar, texto]
  const ROLES = {
    agricultura: { n: 'Agricultura', adj: 'agricultora', peso: 14, t: [
      [0, 'campo', 'abre surcos en la tierra rosada'], [0, 'campo', 'riega los primeros brotes'], [10, 'campo', 'recoge la cosecha del día'],
      [1000, 'campo', 'lleva sacos de grano a {c}'], [1e5, 'campo', 'revisa los invernaderos que alimentan a {c}']] },
    construccion: { n: 'Construcción', adj: 'constructora', peso: 13, t: [
      [0, 'obra', 'levanta una pared de piedra'], [0, 'obra', 'corta madera para un tejado'], [10, 'obra', 'coloca las vigas de una casa nueva'],
      [1000, 'obra', 'empedra un camino que sale de {c}'], [1e5, 'obra', 'suelda la estructura de una torre en {c}']] },
    medicina: { n: 'Medicina', adj: 'médica', peso: 8, t: [
      [0, 'clinica', 'prepara un ungüento con raíces'], [0, 'clinica', 'cura una rodilla raspada'], [10, 'clinica', 'visita a quien no pudo levantarse hoy'],
      [1000, 'clinica', 'atiende en la clínica de {c}'], [1e5, 'clinica', 'forma a un equipo de urgencias en {c}']] },
    exploracion: { n: 'Exploración', adj: 'exploradora', peso: 9, t: [
      [0, 'monte', 'dibuja el mapa de un valle sin nombre'], [0, 'monte', 'sube a una cima que nadie había pisado'], [10, 'bosque', 'busca un paso a través del bosque'],
      [1000, 'monte', 'abre una ruta nueva hacia {c}'], [1e5, 'monte', 'estudia grietas que ayer no estaban']] },
    pesca: { n: 'Pesca', adj: 'pescadora', peso: 9, t: [
      [0, 'mar', 'espera con la caña en la orilla'], [0, 'mar', 'remienda una red'], [10, 'mar', 'descarga la captura del día'],
      [1000, 'mar', 'sale con la flota de {c}'], [1e5, 'mar', 'mide la marea, que hoy se comporta raro']] },
    ingenieria: { n: 'Ingeniería', adj: 'ingeniera', peso: 9, t: [
      [0, 'taller', 'construye una polea'], [0, 'taller', 'prueba un molino de viento pequeño'], [10, 'taller', 'diseña el primer puente'],
      [1000, 'taller', 'calcula los cimientos de {c}'], [1e5, 'taller', 'refuerza la red de energía de {c}']] },
    arte: { n: 'Arte', adj: 'artista', peso: 10, t: [
      [0, 'plaza', 'pinta la primera pared del planeta'], [0, 'plaza', 'talla una figura en madera'], [10, 'plaza', 'ensaya una canción nueva'],
      [1000, 'plaza', 'pinta un mural en {c}'], [1e5, 'plaza', 'monta una obra sobre la profecía en {c}']] },
    guardia: { n: 'Guardia', adj: 'guardiana', peso: 8, t: [
      [0, 'torre', 'vigila el horizonte'], [0, 'torre', 'mantiene encendida la hoguera de guardia'], [10, 'torre', 'hace la ronda alrededor de la aldea'],
      [1000, 'torre', 'patrulla las puertas de {c}'], [1e5, 'torre', 'ensaya la evacuación de un barrio de {c}']] },
    ciencia: { n: 'Ciencia', adj: 'científica', peso: 8, t: [
      [0, 'laboratorio', 'anota cuánto dura cada noche'], [0, 'laboratorio', 'clasifica piedras por su color'], [10, 'laboratorio', 'mide la sombra de un palo clavado en el suelo'],
      [1000, 'laboratorio', 'compara la profecía con sus mediciones'], [1e5, 'laboratorio', 'sigue la estrella roja con el telescopio de {c}']] },
    ensenanza: { n: 'Enseñanza', adj: 'maestra', peso: 6, t: [
      [0, 'escuela', 'enseña a contar con piedras'], [0, 'escuela', 'escribe el primer alfabeto del planeta'], [10, 'escuela', 'da clase a la sombra de un árbol'],
      [1000, 'escuela', 'explica la profecía sin asustar a nadie'], [1e5, 'escuela', 'dirige una escuela en {c}']] },
    cocina: { n: 'Cocina', adj: 'cocinera', peso: 6, t: [
      [0, 'plaza', 'remueve una olla para todo el mundo'], [0, 'plaza', 'descubre qué hierbas se pueden comer'], [10, 'plaza', 'hornea el pan de la aldea'],
      [1000, 'plaza', 'sirve sopa en el mercado de {c}'], [1e5, 'plaza', 'prepara raciones para los refugios de {c}']] }
  };
  const IDS = Object.keys(ROLES);

  const PARES = [['valiente', 'miedosa'], ['sociable', 'solitaria'], ['trabajadora', 'perezosa'], ['curiosa', 'despistada'], ['soñadora', 'práctica'],
    ['ordenada', 'caótica'], ['generosa', 'orgullosa'], ['competitiva', 'tranquila'], ['aventurera', 'hogareña'], ['bromista', 'seria']];
  // Género del Nupi: lo marca cada cual. m, f, n (no binario) o nada. Solo con f se habla en femenino; en los demás concuerda con «el Nupi».
  const GENEROS = { f: 'Femenino', m: 'Masculino', n: 'No binario' };
  const tr = s => g.Idioma ? g.Idioma.x(s) : s, ing = () => g.Idioma && g.Idioma.en;
  const adj = (w, x) => ing() ? tr(w) : x === 'f' || /(ista|e)$/.test(w) ? w : w === 'guardiana' ? 'guardián' : w.replace(/ora$/, 'or').replace(/a$/, 'o');
  const RASGO = new RegExp('\\b(' + PARES.flat().join('|') + ')\\b', 'g'), segun = (t, x) => x !== 'f' && !ing() ? t.replace(RASGO, w => adj(w, x)) : t;
  const habitante = (x, n) => 'el Nupi ' + n;
  function marca(p, x) { if (!GENEROS[x]) return p; p.g = x; const h = p.aspecto.peinado; if (x === 'm') p.aspecto.peinado = h * .249; if (x === 'f') p.aspecto.peinado = .25 + h * .749; return p; }
  const leerGen = o => { const m = new Map(); for (const x of Object.keys(GENEROS)) for (const n of (o && o[x] || '').split(' ')) if (n) m.set(parseInt(n, 36), x); return m; };
  const escribirGen = l => { const o = {}; for (const x of l) if (GENEROS[x.g]) o[x.g] = (o[x.g] ? o[x.g] + ' ' : '') + x.n.toString(36); return o; };
  const MANIAS = ['cuenta los pasos en voz baja', 'guarda piedras con forma de corazón', 'le pone nombre a las nubes', 'nunca pisa las sombras', 'colecciona llaves que no abren nada',
    'saluda a los árboles', 'silba siempre la misma melodía', 'lleva un calcetín de cada color', 'habla en sueños', 'huele los libros antes de abrirlos', 'da tres golpes antes de entrar',
    'recoge plumas para un ala imaginaria', 'escribe cartas que no envía', 'come siempre mirando al mar', 'apila tazas hasta que se caen', 'dibuja mapas de su habitación',
    'baila cuando cree que nadie mira', 'planta semillas sin saber de qué son', 'apuesta con la lluvia', 'duerme con las botas puestas', 'repara cosas que no están rotas',
    'pregunta la hora aunque la sepa', 'inventa refranes', 'sigue a las hormigas'];
  const SUENOS = ['ver el otro lado del planeta', 'construir una casa sobre el agua', 'que una calle lleve su nombre', 'saber qué hay detrás de la estrella roja', 'aprender a volar',
    'tener un huerto enorme', 'escribir la historia del planeta', 'cruzar el mar a remo', 'inventar una palabra que use todo el mundo', 'dormir una semana entera',
    'encontrar al primer Nupi y darle las gracias', 'estar de guardia el día del millón', 'domesticar un animal que aún no existe', 'subir a la cima más alta',
    'abrir una panadería', 'componer el himno del planeta', 'oír el silencio del principio', 'que nadie se quede fuera de los refugios'];

  const TURNOS = { alba: { n: 'Turno del alba', ini: 6, fin: 14, dormir: 21.5 }, tarde: { n: 'Turno de tarde', ini: 14, fin: 22, dormir: 1 }, noche: { n: 'Turno de noche', ini: 22, fin: 6, dormir: 7.5 } };
  const PESO_TURNO = { alba: 40, tarde: 36, noche: 24 };

  // Cada oleada de llegadas trae su propio carácter: unas traen más ingenieras, otras más artistas.
  const oleada = n => n < 1 ? 0 : Math.floor(Math.log10(n) * 5);
  const cacheOla = {};
  function ola(k) {
    return cacheOla[k] || (cacheOla[k] = {
      rol: Object.fromEntries(IDS.map(r => [r, .5 + 1.1 * dado('ola', k, r)])),
      turno: Object.fromEntries(Object.keys(TURNOS).map(t => [t, .8 + .4 * dado('olaT', k, t)]))
    });
  }
  function pesosRol(n, voc) {
    const o = ola(oleada(n)).rol;
    return IDS.map(r => { let p = ROLES[r].peso * o[r]; for (const v of voc || []) if (n > v.desde && v.pesos[r]) p *= v.pesos[r]; return [r, p]; });
  }
  function pesosTurno(n, tur) {
    const o = ola(oleada(n)).turno;
    return Object.keys(TURNOS).map(t => { let p = PESO_TURNO[t] * o[t]; for (const v of tur || []) if (n > v.desde && v.pesos[t]) p *= v.pesos[t]; return [t, p]; });
  }

  // mundo: { pob, voc, turnos, ciudades, tz, situacion, millon }
  // Profecía elegida por cada cual (semilla → millon | freno): manda sobre la que toca al azar
  const BANDO = new Map(), PROFECIAS = { millon: 'llegar', freno: 'frenar' };
  const leerBandos = o => { for (const b of Object.keys(PROFECIAS)) for (const s of (o && o[b] || '').split(' ')) if (s) BANDO.set(parseInt(s, 36), b); };
  const escribirBandos = l => { const o = {}; for (const x of l) if (PROFECIAS[x.b]) o[x.b] = (o[x.b] ? o[x.b] + ' ' : '') + x.s.toString(36); return o; };
  // Mensaje único para ser habitante: «VIVO, chica, frenar»
  const PALABRA = { m: 'chico', f: 'chica', n: 'no binario' }, mensaje = (x, b) => ['VIVO', PALABRA[x], PROFECIAS[b]].filter(Boolean).join(', ');
  function persona(semilla, n, mundo) {
    const r = azar(semilla), num = n || (mundo.pob || 0) + 1;
    const rol = pesado(pesosRol(num, mundo.voc), r()), turno = pesado(pesosTurno(num, mundo.turnos), r());
    const idx = PARES.map((_, i) => [i, r()]).sort((a, b) => a[1] - b[1]).slice(0, 3).map(x => x[0]);
    const rasgos = idx.map(i => ({ r: PARES[i][r() < .5 ? 0 : 1], g: elige(['un poco', 'bastante', 'muy'], r()) }));
    const manias = elige(MANIAS, r()), sueno = elige(SUENOS, r());
    const tiene = q => rasgos.some(x => x.r === q);
    let b = r() - .5;
    for (const [q, v] of [['valiente', .3], ['curiosa', .3], ['aventurera', .3], ['competitiva', .3], ['caótica', .2], ['miedosa', -.4], ['tranquila', -.3], ['hogareña', -.3], ['ordenada', -.2], ['generosa', -.2]]) if (tiene(q)) b += v;
    return { semilla, n: n || null, rol, turno, rasgos, tiene, mania: manias, sueno, bando: BANDO.get(semilla) || (b > 0 ? 'millon' : 'freno'), aspecto: { piel: r(), pelo: r(), peinado: r(), ropa: r(), ojos: r() } };
  }
  const semillaUsuario = u => typeof u === 'number' ? u : huella('gakundo:' + norm(u));
  const semillaNumero = n => huella('gakundo#' + n);

  // De una fila de la base de datos a su Nupi. Función, turno, rasgos y bando vienen ya decididos y no cambian nunca
  function deFila(x) {
    const r = azar(x.s); for (let i = 0; i < 18; i++) r(); const mania = elige(MANIAS, r()), sueno = elige(SUENOS, r()); r(); const rasgos = x.r.map(([a, b]) => ({ r: a, g: b }));
    const as = { piel: r(), pelo: r(), peinado: r(), ropa: r(), ojos: r() }; // mismo orden que siempre: nadie cambia de cara
    return marca({ semilla: x.s, n: x.n, usuario: x.u, nombre: x.nombre, rol: x.f, turno: x.t, rasgos, tiene: q => rasgos.some(y => y.r === q), mania, sueno, bando: x.b, aspecto: as, estado: x.e, vuelta: x.v || 0, entrada: x.entrada, limite: x.limite, expulsado: x.expulsado, motivo: x.motivo, rel: (x.rel || []).map(y => Array.isArray(y) ? y : [y.n, y.tipo]), gente: (x.rel || []).filter(y => !Array.isArray(y)) }, x.g);
  }
  // Lo mismo sirve para la ficha y para los contadores: así siempre cuadran
  const estadoEn = (turno, perezosa, h) => { const T = TURNOS[turno]; return entre(h, T.ini, T.fin) ? 'trabajando' : entre(h, T.dormir, T.dormir + 8 + (perezosa ? 1.5 : 0)) ? 'durmiendo' : 'despierto'; };

  // Hora del planeta
  const fmts = {};
  function hora(ts, tz) {
    const k = tz || 'UTC';
    let f = fmts[k];
    if (!f) { try { f = new Intl.DateTimeFormat('en-GB', { timeZone: k, hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }); } catch (e) { f = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }); } fmts[k] = f; }
    const p = Object.fromEntries(f.formatToParts(ts).map(x => [x.type, x.value]));
    const h = +p.hour % 24, m = +p.minute;
    return { h: h + m / 60, texto: String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'), dia: Math.round(Date.UTC(+p.year, +p.month - 1, +p.day) / 864e5), fecha: `${p.year}-${p.month}-${p.day}` };
  }
  const turnoDeHora = h => h >= 6 && h < 14 ? 'alba' : h >= 14 && h < 22 ? 'tarde' : 'noche';
  const entre = (h, a, b) => { a = (a + 24) % 24; b = (b + 24) % 24; return a < b ? h >= a && h < b : h >= a || h < b; };

  const OCIO = {
    sociable: [['plaza', 'charla en la plaza con media aldea'], ['plaza', 'presenta a dos Nupis que no se conocían']],
    solitaria: [['bosque', 'pasea a solas por el bosque'], ['monte', 'busca un sitio donde no se oiga a nadie']],
    curiosa: [['monte', 'explora una zona que no sale en los mapas'], ['mar', 'mira qué ha traído la marea']],
    soñadora: [['mirador', 'mira las estrellas'], ['mirador', 'busca formas en el cielo']],
    competitiva: [['plaza', 'organiza una carrera y piensa ganarla'], ['plaza', 'reta a todo el mundo a un juego de piedras']],
    perezosa: [['casa', 'descansa en la puerta de casa sin ningún plan'], ['casa', 'aplaza todo para mañana']],
    aventurera: [['monte', 'escala una pared de roca'], ['mar', 'rema hasta perder de vista la costa']],
    hogareña: [['casa', 'arregla la cocina de su casa'], ['casa', 'prepara té para quien pase']],
    generosa: [['plaza', 'reparte comida a quien llega nuevo'], ['obra', 'ayuda a otro Nupi con su tejado']],
    orgullosa: [['plaza', 'cuenta otra vez su mejor hazaña'], ['casa', 'pule la placa con su nombre']],
    valiente: [['bosque', 'cruza el bosque de noche por una apuesta'], ['torre', 'acompaña a la guardia sin que se lo pidan']],
    miedosa: [['casa', 'revisa los cerrojos de casa'], ['casa', 'prepara una mochila por si acaso']],
    tranquila: [['mar', 'escucha las olas'], ['bosque', 'se tumba bajo un árbol']],
    caótica: [['taller', 'prueba un invento que echa humo'], ['plaza', 'ha perdido algo y revuelve la plaza entera']],
    ordenada: [['casa', 'ordena sus herramientas por tamaño'], ['escuela', 'ordena las historias que cuentan en clase']],
    trabajadora: [['taller', 'adelanta trabajo aunque ya no le toca'], ['campo', 'cuida su trozo de huerto']],
    despistada: [['bosque', 'busca el camino de vuelta a casa'], ['plaza', 'espera a alguien en el sitio equivocado']],
    práctica: [['casa', 'arregla una gotera'], ['taller', 'afila sus herramientas']],
    bromista: [['plaza', 'cuenta chistes sobre la profecía'], ['plaza', 'prepara una broma inofensiva']],
    seria: [['escuela', 'lee las crónicas del planeta'], ['mirador', 'observa la estrella roja en silencio']]
  };
  const PORQUE = {
    sociable: 'Es {g} sociable: el silencio le dura poco.', solitaria: 'Es {g} solitaria: necesita estar a su aire para recuperar fuerzas.', curiosa: 'Es {g} curiosa: si hay una puerta, la abre.',
    'soñadora': 'Es {g} soñadora: siempre tiene la cabeza un poco más arriba.', competitiva: 'Es {g} competitiva: hasta descansar lo convierte en un reto.', perezosa: 'Es {g} perezosa: su mejor plan es no tener plan.',
    aventurera: 'Es {g} aventurera: parar le cansa más que moverse.', 'hogareña': 'Es {g} hogareña: su sitio favorito tiene techo.', generosa: 'Es {g} generosa: no sabe pasar de largo.', orgullosa: 'Es {g} orgullosa: le gusta que se note lo que hace.',
    valiente: 'Es {g} valiente: va donde otros dudan.', miedosa: 'Es {g} miedosa: piensa en la profecía más de lo que admite.', tranquila: 'Es {g} tranquila: ni la cuenta atrás le quita el sueño.', 'caótica': 'Es {g} caótica: de sus accidentes salen los mejores hallazgos.',
    ordenada: 'Es {g} ordenada: un planeta en su sitio resiste mejor.', trabajadora: 'Es {g} trabajadora: le cuesta soltar la tarea.', despistada: 'Es {g} despistada: llega a todas partes, pero no a la primera.', 'práctica': 'Es {g} práctica: primero lo útil.',
    bromista: 'Es {g} bromista: se ríe para que los demás respiren.', seria: 'Es {g} seria: se toma la profecía al pie de la letra.'
  };
  const ENTRABAJO = {
    valiente: 'elige siempre la parte más arriesgada', miedosa: 'lo comprueba todo dos veces', sociable: 'trabaja mejor en grupo y no para de hablar', solitaria: 'ha pedido el puesto más apartado', trabajadora: 'hoy va por delante de su equipo',
    perezosa: 'va despacio y nadie se sorprende', curiosa: 'cada poco se para a mirar cómo funciona algo', despistada: 'ha vuelto dos veces a por sus herramientas', 'soñadora': 'se queda mirando al cielo entre tarea y tarea', 'práctica': 'ha encontrado una forma más corta de hacerlo',
    ordenada: 'lo tiene todo alineado', 'caótica': 'acaba de romper algo y quizá de descubrir otra cosa', generosa: 'le hace la mitad del trabajo a quien va retrasado', orgullosa: 'quiere que quede perfecto y que se sepa', competitiva: 'está compitiendo con el equipo de al lado',
    tranquila: 'no se acelera ni con la cuenta atrás', aventurera: 'busca cualquier excusa para alejarse un poco más', 'hogareña': 'cuenta las horas para volver a casa', bromista: 'hace reír a todo el turno', seria: 'no ha levantado la vista en toda la jornada'
  };
  // Si el edificio no se ha levantado todavía, se trabaja al aire libre y así se dice
  const SITIOS = { campo: 'los campos de {c}', obra: 'las obras de {c}', monte: 'el pie de las montañas', bosque: 'el bosque', mar: 'la orilla', plaza: 'la plaza de {c}', casa: 'la puerta de su casa, en {c}', cama: 'su saco, junto a las casas de {c}', mirador: 'el mirador de {c}', refugio: 'el refugio de {c}', memoria: 'el cielo del planeta' };
  const CON = { clinica: ['clinica', 'la clínica de {c}', 'el puesto de curas de {c}'], taller: ['taller', 'el taller de {c}', 'el banco de trabajo de {c}'], torre: ['torre', 'la torre de guardia de {c}', 'el puesto de guardia de {c}'], laboratorio: ['observatorio', 'el observatorio de {c}', 'la mesa de mediciones de {c}'], escuela: ['escuela', 'la escuela de {c}', 'la clase al aire libre de {c}'] };
  const nombreSitio = (t, mundo) => CON[t] ? CON[t][(mundo.obras || []).some(o => o.tipo === CON[t][0] && o.cantidad > 0) ? 1 : 2] : SITIOS[t];

  function ciudadDe(p, mundo) {
    const c = mundo.ciudades || [], v = c.filter(x => !p.n || x.desde <= Math.max(p.n * 20, 1000));
    if (!c.length) return ing() ? 'the village' : 'la aldea';
    return elige(v.length ? v : [c[0]], dado('casa', p.semilla)).n;
  }
  const conCiudad = (s, c) => s.replace(/\bde \{c\}/g, 'de ' + c).replace(/\{c\}/g, c);
  const may = s => s.charAt(0).toUpperCase() + s.slice(1);

  function ahora(p, mundo, ts) {
    const t = hora(ts, mundo.tz), T = TURNOS[p.turno], pob = mundo.pob || 0, c = ciudadDe(p, mundo);
    const enTurno = entre(t.h, T.ini, T.fin);
    const hueco = Math.floor(t.h * 60 / 40), r = azar(huella([p.semilla, t.dia, hueco].join('|')));
    const fin = (a, b, luz, extra) => Object.assign({ enTurno, hora: t, ciudad: c, tipo: a, lugar: may(conCiudad(tr(nombreSitio(a, mundo)), c)), accion: may(conCiudad(tr(b), c)), pose: 'pie' }, extra, { luz: luz || t.h, motivo: segun(extra && extra.motivo || '', p.g) });
    const rasgo = elige(p.rasgos, r()), porque = may(tr(PORQUE[rasgo.r]).replace('{g}', tr(rasgo.g)));

    if (mundo.situacion === 'extincion') return fin('memoria', 'Su luz sigue encendida sobre un planeta en silencio', 0, { pose: 'luz', estado: 'Memoria', motivo: 'Ya no hay turnos ni jornadas. Queda lo que hizo mientras hubo tiempo.' });
    if (mundo.situacion === 'catastrofe') {
      const deTurno = p.turno === mundo.millon.turno;
      const v = p.tiene('valiente'), m = p.tiene('miedosa'), ge = p.tiene('generosa');
      if (deTurno && !m) return fin('refugio', v ? 'sostiene la puerta del refugio para que entre todo el mundo' : ge ? 'vuelve a por quienes se han quedado atrás' : 'guía a su equipo hacia los refugios', 0, { enTurno: true, estado: 'De turno cuando llegó', pose: 'trabajo', motivo: v ? 'Es valiente y le tocó estar de turno: reaccionó al instante.' : 'Estaba de turno cuando llegó la catástrofe y reaccionó al instante.' });
      if (deTurno) return fin('refugio', 'se ha escondido bajo su mesa de trabajo', 0, { enTurno: true, estado: 'De turno cuando llegó', motivo: 'Estaba de turno, pero es miedosa y el cuerpo no le responde.' });
      return fin('casa', m ? 'no se atreve a abrir la puerta' : 'corre para incorporarse a su puesto', 0, { enTurno: false, estado: 'Fuera de turno', pose: 'andar', motivo: m ? 'Descansaba cuando empezó. Es miedosa y tardará en salir.' : 'Descansaba cuando empezó: tardará en llegar a su puesto.' });
    }
    if (enTurno) {
      const nivel = ROLES[p.rol].t.filter(x => x[0] <= pob), rec = nivel.slice(pob >= 1e5 ? -2 : -3), tarea = elige(rec, r());
      const van = (t.h - T.ini + 24) % 24, malo = mundo.situacion === 'declive';
      return fin(tarea[1], tarea[2], t.h, { pose: 'trabajo', estado: 'En su jornada', llevan: van, motivo: ing() ? `${may(tr(rasgo.g))} ${tr(rasgo.r)}: ${tr(ENTRABAJO[rasgo.r])}.` : `Es ${rasgo.g} ${rasgo.r}: ${ENTRABAJO[rasgo.r]}.` + (malo ? ' Trabaja entre ruinas, pero trabaja.' : '') });
    }
    const lenta = p.tiene('perezosa') ? 1.5 : 0, d = T.dormir;
    if (estadoEn(p.turno, !!lenta, t.h) === 'durmiendo') {
      const tarde = lenta && !entre(t.h, d, d + 8);
      return fin('cama', tarde ? 'sigue durmiendo, aunque ya es hora de levantarse' : 'duerme', t.h, { pose: 'cama', estado: 'Durmiendo', motivo: tarde ? may(tr(PORQUE.perezosa).replace('{g}', tr(p.rasgos.find(x => x.r === 'perezosa').g))) : p.tiene('soñadora') ? (ing() ? `Dreams of ${tr(p.sueno)}.` : `Sueña con ${p.sueno}.`) : ing() ? `The 8-hour shift is done. Meanwhile, the ${T.ini === 6 ? 'night' : T.ini === 14 ? 'dawn' : 'afternoon'} shift is working.` : `Ha terminado su jornada de 8 horas. Mientras duerme, trabaja el ${T.ini === 6 ? 'turno de noche' : T.ini === 14 ? 'turno del alba' : 'turno de tarde'}.` });
    }
    if (entre(t.h, T.ini - .7, T.ini)) return fin('casa', 'desayuna y se prepara para su jornada', t.h, { pose: 'pie', estado: 'Descansando', motivo: (ing() ? 'The shift starts at ' : 'Su jornada empieza a las ') + `${String(T.ini).padStart(2, '0')}:00.` });
    let ops = OCIO[rasgo.r], o = elige(ops, r());
    if (o[0] === 'mirador' && !(t.h > 19.5 || t.h < 6.5)) o = ['mirador', 'busca formas en las nubes'];
    if (rasgo.r === 'valiente' && o[0] === 'bosque' && !(t.h > 19.5 || t.h < 6.5)) o = ['bosque', 'se adentra en la parte más espesa del bosque'];
    return fin(o[0], o[1], t.h, { pose: ['monte', 'bosque'].includes(o[0]) ? 'andar' : 'pie', estado: 'Descansando', motivo: porque });
  }

  // Cómo es cada relación. Depende solo de cuándo empezó: las dos personas leen lo mismo
  const TXV = (tipo, desde) => tr(elige({
    amistad: ['Llegaron con poco tiempo de diferencia y desde entonces se cuentan todo', 'Su amistad empezó una noche, junto a la hoguera', 'Se guardan sitio en la hoguera sin necesidad de pedirlo'],
    trabajo: ['Se reparten las tareas y también las quejas', 'Han aprendido el oficio a la vez, a base de fallos', 'Cuando algo sale bien, cada cual dice que fue idea del otro'],
    vecino: ['Llegó gracias a tu invitación y se ha quedado a vivir al lado', 'Se prestan la sal, la leña y las quejas', 'Se saludan cada mañana desde la puerta'],
    rivalidad: ['Compiten por todo y nadie lo reconoce', 'Llevan días discutiendo quién llegó antes a la hoguera', 'Se retan a diario y luego cenan en el mismo tronco']
  }[tipo], dado('texto', desde)));

  // Mascotas: dependen solo de la persona, así que no cambian nunca
  const BICHOS = [['perro', 'Un perro llamado'], ['gato', 'Un gato llamado'], ['zorro', 'Un zorro llamado'], ['cabra', 'Una cabra llamada'], ['conejo', 'Un conejo llamado'], ['tortuga', 'Una tortuga llamada'], ['gallina', 'Una gallina llamada'], ['pato', 'Un pato llamado']];
  const NOMBRES = ['Bruma', 'Lenteja', 'Cometa', 'Tizón', 'Nube', 'Pan', 'Órbita', 'Musgo', 'Chispa', 'Domingo', 'Miga', 'Eco', 'Trueno', 'Canela', 'Botón', 'Luna', 'Rábano', 'Polvo', 'Farol', 'Pelusa'];
  function mascota(p) { if (dado('mascota', p.semilla) < .22) return null; const b = elige(BICHOS, dado('bicho', p.semilla)), n = elige(NOMBRES, dado('nombre', p.semilla)); return { tipo: b[0], nombre: n, texto: tr(b[1]) + ' ' + tr(n) }; }
  // Lo que queda de día: los próximos cambios de actividad
  function despues(p, mundo, ts, cuantos) {
    if (['catastrofe', 'extincion'].includes(mundo.situacion)) return []; const out = []; let ant = ahora(p, mundo, ts); const t0 = ts - (ts % 6e5);
    for (let i = 1; i <= 144 && out.length < cuantos; i++) { const a = ahora(p, mundo, t0 + i * 6e5); if (a.estado !== ant.estado || a.tipo !== ant.tipo) { const m = Math.floor(a.hora.h * 60 / 10) * 10; out.push({ hora: String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'), accion: a.accion, estado: a.estado }); ant = a; } }
    return out;
  }

  const FASES = [[0, 'Silencio absoluto'], [1, 'Los primeros Nupis'], [10, 'La primera aldea'], [1000, 'Nacen las ciudades'], [1e5, 'Civilización en crecimiento'], [9e5, 'Tensión máxima'], [1e6, 'La catástrofe']];
  const num = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ing() ? ',' : '.');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Censo compacto: «huella,día[,número]» separados por espacio. Nunca contiene nombres de usuario.
  function leerCenso(txt) {
    const porN = new Map(), porS = new Map(); let n = 0;
    for (const e of (txt || '').split(' ')) { if (!e) continue; const [s, d, m] = e.split(','); n = m ? parseInt(m, 36) : n + 1; const o = { s: parseInt(s, 36), dia: d ? parseInt(d, 36) : null, n }; porN.set(n, o); porS.set(o.s, o); }
    return { porN, porS, max: n };
  }
  function escribirCenso(lista) {
    let prev = 0; return lista.map(x => { const e = x.s.toString(36) + ',' + (x.dia ? x.dia.toString(36) : '') + (x.n === prev + 1 ? '' : ',' + x.n.toString(36)); prev = x.n; return e; }).join(' ');
  }

  g.Motor = { norm, valido, huella, azar, dado, elige, ROLES, IDS, TURNOS, persona, semillaUsuario, semillaNumero, hora, turnoDeHora, ahora, mascota, despues, deFila, estadoEn, PARES, pesosRol, pesosTurno, FASES, num, esc, may, leerCenso, escribirCenso, GENEROS, adj, habitante, marca, leerGen, escribirGen, oleada, BANDO, PROFECIAS, leerBandos, TXV, tr, TEXTOS: () => [Object.values(ROLES).flatMap(r => [r.n, ...r.t.map(x => x[2])]), PARES.flat(), MANIAS, SUENOS, Object.values(OCIO).flat().map(x => x[1]), Object.values(PORQUE), Object.values(ENTRABAJO), Object.values(SITIOS), Object.values(CON).flatMap(x => x.slice(1)), BICHOS.map(x => x[1]), NOMBRES].flat() };
})(typeof window !== 'undefined' ? window : globalThis);
