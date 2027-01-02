// ============================================================
//  CONFIGURACIÓN DEL PLANETA · esto es lo único que editas a diario
//  Cambia solo lo que va entre comillas '…' o los números. No borres las comas del final de cada línea.
//  La población, las funciones, los bandos y las listas NO se ponen aquí: salen solas de la base de datos.
//  Lo que está vacío ('') no se enseña en la web. En el panel privado, «Revisar configuración» te dice si falta algo.
// ============================================================
window.CONFIGURACION = {

  seguidores: 134,                       // seguidores de @habitanteuno en Instagram
  actualizado: '2026-12-31',             // de qué día es el número de seguidores (año-mes-día)
  diaActual: { numero: 2, fecha: '2026-12-30' },  // un día y su fecha: la web cuenta los siguientes sola
  horaCronica: '',                       // hora a la que publicas la crónica, por ejemplo '20:00'
  plazoConfirmacionHoras: 24,            // horas para confirmar la llegada. Aquí y en ningún otro sitio

  // Efectos del planeta: 1 es lo normal, 0 lo apaga, 1.5 lo sube. Cada visitante puede cambiarlos en su aparato, en «Ajustes»
  // calidad: 'auto' (se adapta a cada aparato), 'alta', 'media' o 'baja'
  efectos: { calidad: 'auto', niebla: 1, haces: 1, rayos: 1, viento: 1, lluvia: 1, brillo: 1, gotas: 1, grano: 1, desenfoque: 1 },

  // Cuánto mide el planeta, en metros: al empezar y cuánto crece con cada Nupi que confirma su llegada. Nunca se encoge
  tamano: { alEmpezar: 100, porNupi: 1 },

  // Votación sobre el millón. Totales oficiales: los pones tú
  votosMillon: { llegar: 24, frenar: 9, actualizado: '2026-12-30 22:00' },

  // Preparación ante la catástrofe, de 0 a 100. «cambios» explica el último movimiento, por ejemplo:
  //   cambios: [{ valor: 5, motivo: 'La comunidad decidió cavar un refugio.' }]
  preparacion: {
    actualizado: '2026-12-30 22:00',
    refugios: { valor: 10, cambios: [] },
    alerta:   { valor: 25, cambios: [] },
    salud:    { valor: 9,  cambios: [] },
    reservas: { valor: 13, cambios: [] },
    union:    { valor: 26, cambios: [] },
  },

  // Lo que se ha levantado. Es exactamente lo que se ve en el planeta.
  // «hoguera» y «casa» primero. También puedes levantar (de cada una, 1): 'taller', 'clinica', 'escuela', 'torre',
  // 'observatorio', 'refugio', 'faro', 'muelle', 'pozo', 'almacen'
  construcciones: [
    { tipo: 'hoguera', cantidad: 1 },
    { tipo: 'casa', cantidad: 8 },
    { tipo: 'faro', cantidad: 1 },
  ],

  // Hitos históricos del planeta. No se dice de quién son: eso solo lo ve su dueño al entrar en su Nupi
  hitos: [
    { titulo: 'La primera persona en llegar', titulo_en: 'The first one to arrive', descripcion: 'Cuando llegó, aquí no había nadie más.', descripcion_en: 'There was no one else here.' },
    { titulo: 'La primera casa', titulo_en: 'The first house', descripcion: '', descripcion_en: '' },
    { titulo: 'El primer telescopio encendido', titulo_en: 'The first telescope lit up', descripcion: '', descripcion_en: '' },
    { titulo: 'El primer mapa', titulo_en: 'The first map', descripcion: '', descripcion_en: '' },
  ],

  // Crónicas preparadas: cada una sale sola su día, a medianoche (hora de España). El día que no tenga, la web pone una
  // sencilla con la población real. No escribas aquí sorpresas: quien mire el código puede leerlas antes de tiempo. {poblacion} se cambia solo por los Nupis de ESE día.
  // texto_en y final_en son la misma crónica en inglés. Si faltan, quien lea en inglés verá una sencilla con la población.
  // problema: 'casas', 'salud', 'comida' o 'guardia' (el problema principal de ese día)
  cronicasPreparadas: [
    {
      fecha: '2027-01-08',
      texto: 'Undécimo día en el planeta. Empezamos con una hoguera y ya somos {poblacion} Nupis alrededor. El fuego es el mismo; los codazos, no.',
      texto_en: 'Eleventh day on the planet. We started with one campfire and now there are {poblacion} Nupis around it. Same fire, more elbows.',
      problema: 'casas',
      final: '¿Cuántos crees que seremos dentro de un mes?',
      final_en: 'How many do you think we will be in a month?',
    },
    {
      fecha: '2027-01-07',
      texto: 'Ahora sí: se acabaron las fiestas. {poblacion} Nupis, un lago, una sierra y una estrella roja en el cielo que nadie ha pedido.',
      texto_en: 'It is official: the holidays are over. {poblacion} Nupis, one lake, one mountain range and a red star in the sky that nobody ordered.',
      problema: 'guardia',
      final: '¿Tú la mirarías o harías como que no está?',
      final_en: 'Would you look at it, or pretend it is not there?',
    },
    {
      fecha: '2027-01-06',
      texto: 'Día de Reyes. Que sepamos, por la sierra no ha pasado ningún camello. {poblacion} Nupis siguen mirando, por si acaso.',
      texto_en: 'Three Kings’ Day. As far as we know, no camels have crossed the mountains. {poblacion} Nupis are still watching, just in case.',
      problema: 'comida',
      final: '¿Qué le pedirías a los Reyes para el planeta?',
      final_en: 'What would you ask the Three Kings for the planet?',
    },
    {
      fecha: '2027-01-05',
      texto: 'Este planeta sigue sin nombre. {poblacion} Nupis viviendo en un sitio sin nombre: así no hay quien pida un paquete.',
      texto_en: 'This planet still has no name. {poblacion} Nupis living in a place with no name: good luck getting a parcel delivered.',
      problema: 'casas',
      final: '¿Qué nombre le pondrías tú? Déjalo en los comentarios.',
      final_en: 'What would you call it? Leave it in the comments.',
    },
    {
      fecha: '2027-01-04',
      texto: 'Primer lunes del año. Hay turno del alba, turno de tarde y turno de noche. {poblacion} Nupis y ninguno reconoce que le tocó el bueno.',
      texto_en: 'First Monday of the year. There is a dawn shift, an afternoon shift and a night shift. {poblacion} Nupis, and none will admit to having the good one.',
      problema: 'guardia',
      final: '¿Ya has propuesto un nombre para el planeta?',
      final_en: 'Have you suggested a name for the planet yet?',
    },
    {
      fecha: '2027-01-03',
      texto: 'Domingo. En este planeta tampoco nos hemos librado de los lunes. {poblacion} Nupis miran la sierra nevada y nadie se ofrece a subir primero.',
      texto_en: 'Sunday. Not even this planet has escaped Mondays. {poblacion} Nupis look at the snowy mountains and no one offers to go up first.',
      problema: 'salud',
      final: '¿Subirías tú?',
      final_en: 'Would you climb?',
    },
    {
      fecha: '2027-01-02',
      texto: 'Se acabó la fiesta y el valle vuelve a la rutina. Somos {poblacion} Nupis y seguimos teniendo más gente que casas. Las cuentas no salen ni mirándolas con cariño.',
      texto_en: 'The party is over and the valley is back to normal. We are {poblacion} Nupis and there are still more of us than houses. The numbers do not add up, however kindly you look at them.',
      problema: 'casas',
      final: 'Si llegaras hoy, ¿dormirías bajo techo o junto al fuego?',
      final_en: 'If you arrived today, would you sleep under a roof or by the fire?',
    },
  ],

  // Crónicas ya publicadas. La más nueva, la primera
  cronicas: [
    {
      fecha: '2027-01-01',
      texto: 'Primer día de 2027. La hoguera ha aguantado encendida toda la noche y la aldea se despierta despacio. Somos {poblacion} Nupis y un año entero por estrenar.',
      texto_en: 'First day of 2027. The campfire lasted all night and the village is waking up slowly. We are {poblacion} Nupis with a whole year to open.',
      problema: 'casas',
      final: 'El planeta no tiene nombre. ¿Cómo lo llamarías?',
      final_en: 'The planet has no name. What would you call it?',
    },
    {
      fecha: '2026-12-31',
      texto: 'Última noche del año. La aldea estrena valle, con un lago al lado y la sierra nevada al fondo. Somos {poblacion} Nupis alrededor de un solo fuego, y hoy nadie quiere irse a dormir pronto.',
      texto_en: 'Last night of the year. The village has a new valley, with a lake on one side and snowy mountains behind. We are {poblacion} Nupis around a single fire, and no one wants to go to bed early.',
      problema: 'casas',
      final: '¿Quién será la primera persona en llegar en 2027?',
      final_en: 'Who will be the first to arrive in 2027?',
    },
    {
      fecha: '2026-12-30',
      texto: 'Ya son {poblacion} Nupis. Anoche se sentaron alrededor del mismo fuego y nadie quiso irse. Esta mañana lo han llamado aldea.',
      texto_en: 'There are {poblacion} Nupis now. Last night they sat around the same fire and no one wanted to leave. This morning they called it a village.',
      problema: 'casas',
      final: 'El planeta sigue sin nombre.',
      final_en: 'The planet still has no name.',
    },
    {
      fecha: '2026-12-29',
      texto: 'Primer día, {poblacion} Nupis. Encendieron una hoguera, y a su alrededor empezó todo.',
      texto_en: 'First day, {poblacion} Nupis. They lit a campfire, and everything began around it.',
      problema: 'casas',
      final: '¿Quién será el siguiente?',
      final_en: 'Who will be next?',
    },
  ],

  // Decisión que se vota ahora. Con respuestas cerradas, pon por ejemplo:
  //   opciones: [{ texto: 'Construir otra casa', votos: 12 }, { texto: 'Plantar más comida', votos: 7 }],
  // Con «opciones: []» es una pregunta abierta y se contesta en los comentarios de la publicación.
  decision: {
    id: 'nombre-del-planeta',
    pregunta: '¿Cómo se llama este planeta?',
    pregunta_en: 'What is this planet called?',
    explicacion: 'Gana el nombre con más me gusta en los comentarios de la publicación. No valen insultos ni marcas.',
    explicacion_en: 'The name with the most likes in the comments of the post wins. No insults or brands.',
    opciones: [],
    enlace: 'https://www.instagram.com/habitanteuno/reel/DhiZxzXPnVZ/',
    cierra: '2027-01-05',                // fecha, o fecha y hora: '2027-01-05 20:00'
    actualizado: '2026-12-30 22:00',
  },

  // Decisiones ya cerradas. La más nueva, la primera. Al cerrar una, muévela aquí:
  //   { fecha: '2027-01-05', pregunta: '¿…?', resultado: 'Lo que ganó', votos: 40, consecuencia: 'Lo que ha cambiado en el planeta.' }
  //   (y pregunta_en, resultado_en, consecuencia_en para la versión en inglés),
  decisionesAnteriores: [
  ],

  // Última propuesta o resultado de cada bando. Vacío = no se enseña
  bandos: {
    llegar: { propuesta: '', resultado: '' },
    frenar: { propuesta: '', resultado: '' },
  },
};
