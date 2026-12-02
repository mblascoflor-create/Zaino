// Una visita dentro de cada ciudad. Cada importe identifica el billete y sus condiciones.
const comprobado = '2026-12-02';

export const visitas = {
  bologna: visita('torre-reloj-bolonia', 'Torre del Reloj y Colecciones Comunales', 'Subid sobre Piazza Maggiore y reconoced los pórticos desde arriba.', 'https://www.bolognawelcome.com/it/luoghi/torri-edifici-storici/torre-accursi-o-dellorologio', [[10, 'Entrada general']]),
  modena: visita('musei-del-duomo-modena', 'Museos del Duomo', 'Las piedras esculpidas del Duomo cuentan la historia de la ciudad medieval.', 'https://www.museidelduomodimodena.it/it/servizi/', [[6, 'General, incluido el acceso al presbiterio y la sacristía'], [4, 'Estudiantes hasta 25 años, sin presbiterio ni sacristía']]),
  rimini: visita('fellini-museum', 'Fellini Museum', 'Del Castel Sismondo al cine Fulgor para seguir las huellas de Fellini.', 'https://fellinimuseum.it/info-biglietti/', [[10, 'Entrada general'], [8, 'Entrada en taquilla los miércoles']]),
  florencia: visita('uffizi', 'Galería de los Uffizi', 'Una mañana entre el Arno y las salas del Renacimiento.', 'https://www.uffizi.it/pagine/prezzi-biglietti', [[25, 'Entrada comprada el mismo día'], [29, 'Entrada comprada con antelación']]),
  siena: visita('duomo-siena', 'Duomo de Siena', 'El pase reúne la catedral, la biblioteca, la cripta y el mirador del Facciatone.', 'https://operaduomo.siena.it/visita/', [[14, 'Opa Si Pass general del 16 de noviembre al 31 de diciembre de 2026', '2026-12-31']]),
  pisa: visita('pisa-miracoli', 'Torre y catedral de Pisa', 'La subida a la torre se hace con un turno de entrada.', 'https://www.opapisa.it/biglietti/prezzi/', [[20, 'Torre y catedral']], 'https://viviamopisa.it/attivita/torre-di-pisa/'),
  roma: visita('coliseo-foro', 'Coliseo, Foro Romano y Palatino', 'El billete de 24 horas reúne el anfiteatro y el paseo arqueológico.', 'https://colosseo.it/orari-e-biglietti/', [[18, 'Billete general de 24 horas']]),
  napoles: visita('mann', 'Museo Arqueológico Nacional', 'Mosaicos de Pompeya y esculturas antiguas en el centro de Nápoles.', 'https://www.museoarcheologiconapoli.it/orari-e-biglietti/', [[20, 'Entrada general de día']]),
  sorrento: visita('museo-correale', 'Museo Correale', 'Una villa con pinturas y porcelanas, entre jardines cerca del golfo.', 'https://museocorreale.okticket.it/it/ticket/home/info', [[15, 'Entrada de adulto'], [7.5, 'Estudiantes de 11 a 25 años']], 'https://www.museocorreale.it/visita-il-museo/'),
  amalfi: visita('museo-della-carta', 'Museo della Carta', 'Un antiguo molino donde se conserva el oficio del papel de Amalfi.', 'https://www.museodellacarta.it/informazioni-biglietti/', [[4.5, 'Entrada estándar de adulto']]),
  salerno: visita('salerno-minerva', 'Giardino della Minerva', 'Terrazas de plantas medicinales sobre el casco antiguo de Salerno.', 'https://www.giardinodellaminerva.it/', [[6, 'Entrada general']]),
  venecia: visita('san-marco-ducal', 'Palacio Ducal y museos de San Marcos', 'El mismo billete abre el palacio y el circuito de museos de la plaza.', 'https://palazzoducale.visitmuve.it/informazioni-pratiche/', [[35, 'Entrada general'], [30, 'Entrada general comprada con más de 30 días de antelación']]),
  padua: visita('scrovegni-padua', 'Capilla de los Scrovegni', 'Los frescos de Giotto se visitan en turnos cortos. Reservad antes de ir.', 'https://www.cappelladegliscrovegni.it/index.php/it/informazioni/biglietti-e-riduzioni', [[16, 'Entrada diurna general con la reserva incluida; los lunes no festivos tienen tarifa propia']]),
  verona: visita('verona-arena-julieta', 'Arena de Verona', 'El anfiteatro de Piazza Bra como visita monumental, fuera de los espectáculos.', 'https://cultura.gov.it/luogo/anfiteatro-arena', [[12, 'Visita monumental general']], 'https://www.comune.verona.it/ocmultibinary/download/16342/358388/2/f31d532f9fde04f5aac16b8c6beed829.pdf/file/Carta%2Bdelle%2BCarte%2B2026%2B-%2BDEF.pdf#page=87'),
  milan: visita('duomo-terrazas', 'Terrazas del Duomo', 'Las agujas de mármol cambian de perspectiva desde la azotea.', 'https://www.duomomilano.it/en/access-updates-for-the-milan-duomo-monumental-complex/', [[16, 'Solo terrazas, subida a pie'], [18, 'Solo terrazas, subida en ascensor']], 'https://www.duomomilano.it/wp-content/uploads/2026/11/ITA_Volantino-2026.pdf#page=1'),
  bergamo: visita('campanone', 'Campanone y Palazzo del Podestà', 'Subid a la torre de Piazza Vecchia para mirar sobre la Città Alta.', 'https://museodellestorie.bergamo.it/informazioni-utili/', [[9, 'Combinada general: Campanone, Palazzo del Podestà y Museo del Cinquecento']]),
  torino: visita('museo-egizio', 'Museo Egizio', 'Recorred las salas de uno de los grandes museos de la ciudad, cerca de Piazza Carignano.', 'https://www.museoegizio.it/it/visita/organizza-la-tua-visita/', [[18, 'Entrada general']]),
  genova: visita('palazzi-rolli', 'Museos de Strada Nuova', 'Palacios de Via Garibaldi, con patios y colecciones entre las calles estrechas de Génova.', 'https://www.museidigenova.it/it/musei-di-strada-nuova', [[14, 'Entrada general'], [2, 'Entrada de 18 a 25 años']]),
  'la-spezia': visita('museo-lia', 'Museo Cívico Amedeo Lia', 'Una colección de pintura y miniaturas en un antiguo convento de Via del Prione.', 'https://www.comune.laspezia.it/vivere-il-comune/luoghi/museo-amedeo-lia'),
  trento: visita('muse', 'MUSE · Museo de Ciencias', 'Del hielo alpino a la biodiversidad del Trentino en el barrio de Le Albere.', 'https://www.muse.it/home/pianifica-la-visita/orari-e-biglietti/', [[11, 'Entrada general']]),
  bolzano: visita('otzi', 'Museo Arqueológico del Alto Adigio', 'Ötzi y el mundo alpino que habitó, en pleno casco viejo de Bolzano.', 'https://www.iceman.it/it/il-museo/prezzi-orari', [[13, 'Entrada individual general']]),
  trieste: visita('miramare', 'Castillo de Miramare', 'El castillo blanco y su parque se asoman al golfo de Trieste.', 'https://miramare.cultura.gov.it/visita/', [[12, 'Entrada general al castillo'], [2, 'Castillo para ciudadanía de la UE de 18 a 25 años']]),
  perugia: visita('galleria-umbria', 'Galería Nacional de Umbría', 'Pintura umbra dentro del Palazzo dei Priori, en el centro histórico.', 'https://gallerianazionaledellumbria.it/visita/', [[10, 'Entrada general a la colección permanente'], [12, 'Entrada general cuando hay exposición temporal']]),
  orvieto: visita('orvieto-duomo', 'Catedral de Orvieto', 'Fachada de mosaicos, capilla de San Brizio y salas bajo la catedral.', 'https://www.duomodiorvieto.it/visita/organizza-la-visita', [[8, 'Catedral, Museo Emilio Greco y subterráneos del Duomo']]),
  ancona: visita('museo-archeologico-marche', 'Museo Arqueológico Nacional de las Marcas', 'Hallazgos del Adriático en el Palazzo Ferretti, cerca de la parte alta del puerto.', 'https://cultura.gov.it/luogo/museo-archeologico-nazionale-delle-marche', [[5, 'Entrada general']]),
  bari: visita('castello-svevo-bari', 'Castillo Svevo', 'La fortaleza normanda que abre el paseo por Bari Vecchia.', 'https://museipuglia.cultura.gov.it/biglietti/', [[10, 'Entrada general al castillo']], 'https://cultura.gov.it/luogo/castello-svevo-di-bari'),
  lecce: visita('lecce-barocco', 'Duomo de Lecce', 'Piedra de Lecce y fachadas barrocas en la plaza del Duomo.', 'https://www.chieselecce.it/info/', [[11, 'Entrada general al Duomo']]),
  matera: visita('casa-noha', 'Casa Noha', 'La historia de los Sassi en una casa de piedra, antes de bajar a sus callejones.', 'https://fondoambiente.it/luoghi/casa-noha/visita', [[7, 'Entrada general'], [5, 'Estudiantes hasta 25 años']]),
  palermo: visita('normanni-palatina', 'Palacio Real y Capilla Palatina', 'Mosaicos árabo-normandos en el palacio. Las salas abiertas dependen del día.', 'https://www.federicosecondo.org/visita/'),
  catania: visita('monastero-benedettini', 'Monasterio de los Benedictinos', 'Una visita guiada entre patios, piedra volcánica y aulas universitarias.', 'https://www.monasterodeibenedettini.it/info-e-contatti/', [[10, 'Visita guiada estándar general'], [6, 'Estudiantes universitarios de fuera de la Universidad de Catania']]),
};

const temas = {
  arte: ['florencia', 'pisa', 'napoles', 'padua', 'milan', 'genova', 'la-spezia', 'perugia', 'lecce'],
  historia: ['bologna', 'modena', 'roma', 'venecia', 'verona', 'bergamo', 'torino', 'bolzano', 'orvieto', 'ancona', 'bari', 'palermo'],
  naturaleza: ['salerno', 'trento', 'trieste'],
  cultura: ['rimini', 'siena', 'sorrento', 'amalfi', 'matera', 'catania'],
};
for (const [tema, ciudades] of Object.entries(temas)) {
  for (const id of ciudades) visitas[id].tema = tema;
}

export const descubrimientos = {
  bologna: [descubrir('cultura', 'salaborsa', 'Biblioteca Salaborsa y sus excavaciones', 'Una biblioteca pública construida sobre restos romanos y medievales.', 'https://www.bibliotecasalaborsa.it/documents/orari_degli_scavi_di_salaborsa')],
  siena: [descubrir('arte', 'piccolomini', 'Librería Piccolomini', 'Libros litúrgicos iluminados y frescos de Pinturicchio dentro del Duomo.', 'https://operaduomo.siena.it/libreria-piccolomini/')],
  verona: [descubrir('naturaleza', 'verona-giusti', 'Giardino Giusti', 'Un jardín renacentista con cipreses, esculturas y vistas hacia Verona.', 'https://giardinogiusti.com/opening/?lan=it', [[14, 'Entrada general']])],
  bergamo: [descubrir('naturaleza', 'mura-veneziane', 'Paseo por las murallas venecianas', 'Un paseo por el borde verde de la Città Alta.', 'https://www.visitbergamo.net/oggetto/passeggiata-sulle-mura/')],
  genova: [descubrir('naturaleza', 'boccadasse', 'Boccadasse por Corso Italia', 'Casas de colores y una pequeña playa al final del paseo junto al mar.', 'https://www.visitgenoa.it/it/boccadasse-e-corso-italia1')],
  trento: [descubrir('cultura', 'biblioteca-trento', 'Biblioteca y Archivo Histórico', 'Libros, documentos y memoria de Trento en su biblioteca municipal.', 'https://www.comune.trento.it/Vivere-il-Comune/Luoghi/Sede-di-Biblioteca-e-archivio-storico')],
  bolzano: [descubrir('naturaleza', 'paseo-oswald', 'Paseo de Sant’Osvaldo', 'El sendero de ladera desde el que se tomó la foto de Bolzano.', 'https://www.bolzano-bozen.it/images/pdf/promenades-bolzano-bozen.pdf#page=3')],
  palermo: [descubrir('naturaleza', 'orto-botanico-palermo', 'Jardín Botánico de Palermo', 'Colecciones de la universidad, senderos de sombra y plantas de varios continentes.', 'https://ortobotanico.unipa.it/orari.html')],
  catania: [descubrir('naturaleza', 'senderos-etna', 'Senderos del Parque del Etna', 'Rutas por paisajes volcánicos. Consultad el acceso y el estado del sendero antes de salir.', 'https://parcoetna.it/sentieri/')],
};

function descubrir(tema, id, nombre, descripcion, enlace, tarifas) {
  return { ...visita(id, nombre, descripcion, enlace, tarifas), tema };
}

function visita(id, nombre, descripcion, enlace, tarifas = [], fuente = enlace) {
  return {
    id, nombre, descripcion, enlace, enlace_tipo: 'oficial', destacada: true,
    precio: {
      calidad: tarifas.length ? 'verificado' : 'desconocido', moneda: 'EUR', comprobado, fuente,
      tarifas: tarifas.map(([importe, concepto, vigente_hasta]) => ({ importe, concepto, vigente_hasta })),
    },
  };
}
