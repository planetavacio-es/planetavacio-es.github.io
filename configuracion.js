// ============================================================
//  CONFIGURACIÓN DEL PLANETA · esto es lo único que editas a diario
//  Cambia solo lo que va entre comillas '…' o los números. No borres las comas del final de cada línea.
//  La población, las funciones, los bandos y las listas NO se ponen aquí: salen solas de la base de datos.
//  Lo que está vacío ('') no se enseña en la web. En el panel privado, «Revisar configuración» te dice si falta algo.
// ============================================================
window.CONFIGURACION = {

  seguidores: 134,                       // seguidores de @habitanteuno en Instagram
  actualizado: '2026-12-30 22:00',       // cuándo has cambiado estos datos por última vez (año-mes-día hora)
  diaActual: { numero: 2, fecha: '2026-12-30' },  // un día y su fecha: la web cuenta los siguientes sola
  horaCronica: '',                       // hora a la que publicas la crónica, por ejemplo '20:00'
  plazoConfirmacionHoras: 24,            // horas para confirmar la llegada. Aquí y en ningún otro sitio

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

  // Oficio concreto de un habitante, por su número. Solo cambia el nombre que se lee; la función se cambia en la base de datos
  oficios: { 38: 'Ciencia (química)' },

  // Hitos históricos. «numero» es el número de habitante; su @usuario, función y personalidad salen solos
  hitos: [
    { titulo: 'La primera persona en llegar', numero: 1, descripcion: 'Cuando llegó, aquí no había nadie más.' },
    { titulo: 'Construyó la primera casa', numero: 12, descripcion: '' },
    { titulo: 'Encendió el primer telescopio', numero: 9, descripcion: '' },
    { titulo: 'Dibujó el primer mapa', numero: 10, descripcion: '' },
  ],

  // Crónica de cada día. La más nueva, la primera. {poblacion} se cambia solo por los habitantes de ESE día.
  // problema: 'casas', 'salud', 'comida' o 'guardia' (el problema principal de ese día)
  cronicas: [
    {
      fecha: '2027-01-01',
      texto: 'Primer día de 2027. La hoguera ha aguantado encendida toda la noche y la aldea se despierta despacio. Somos {poblacion} habitantes y un año entero por estrenar.',
      problema: 'casas',
      final: 'Quedan cuatro días para ponerle nombre al planeta. ¿Cómo lo llamarías?',
    },
    {
      fecha: '2026-12-31',
      texto: 'Última noche del año. La aldea estrena valle, con un lago al lado y la sierra nevada al fondo. Somos {poblacion} habitantes alrededor de un solo fuego, y hoy nadie quiere irse a dormir pronto.',
      problema: 'casas',
      final: '¿Quién será la primera persona en llegar en 2027?',
    },
    {
      fecha: '2026-12-30',
      texto: 'Ya son {poblacion} habitantes. Anoche se sentaron alrededor del mismo fuego y nadie quiso irse. Esta mañana lo han llamado aldea.',
      problema: 'casas',
      final: 'El planeta sigue sin nombre. El 5 de enero sabremos cómo se llama.',
    },
    {
      fecha: '2026-12-29',
      texto: 'Primer día, {poblacion} habitantes. Encendieron una hoguera, y a su alrededor empezó todo.',
      problema: 'casas',
      final: '¿Quién será el siguiente?',
    },
  ],

  // Decisión que se vota ahora. Con respuestas cerradas, pon por ejemplo:
  //   opciones: [{ texto: 'Construir otra casa', votos: 12 }, { texto: 'Plantar más comida', votos: 7 }],
  // Con «opciones: []» es una pregunta abierta y se contesta en los comentarios de la publicación.
  decision: {
    id: 'nombre-del-planeta',
    pregunta: '¿Cómo se llama este planeta?',
    explicacion: 'Gana el nombre con más me gusta en los comentarios de la publicación. No valen insultos ni marcas.',
    opciones: [],
    enlace: 'https://www.instagram.com/habitanteuno/reel/DhiZxzXPnVZ/',
    cierra: '2027-01-05',                // fecha, o fecha y hora: '2027-01-05 20:00'
    actualizado: '2026-12-30 22:00',
  },

  // Decisiones ya cerradas. La más nueva, la primera. Al cerrar una, muévela aquí:
  //   { fecha: '2027-01-05', pregunta: '¿…?', resultado: 'Lo que ganó', votos: 40, consecuencia: 'Lo que ha cambiado en el planeta.' },
  decisionesAnteriores: [
  ],

  // Última propuesta o resultado de cada bando. Vacío = no se enseña
  bandos: {
    llegar: { propuesta: '', resultado: '' },
    frenar: { propuesta: '', resultado: '' },
  },
};
