// Ciudades editoriales: distintas de las zonas que puntúa el motor actual.
export const ciudades = [
  ['torino', 'Turín', 'piamonte', 'torino'], ['alba', 'Alba', 'piamonte', 'alba'], ['milano', 'Milán', 'lombardia-milan', 'milan-centro'],
  ['como', 'Como', 'lagos-del-norte', 'como'], ['bergamo', 'Bérgamo', 'lombardia-milan', 'bergamo'],
  ['genova', 'Génova', 'liguria-cinque-terre', 'genova'], ['la-spezia', 'La Spezia', 'liguria-cinque-terre', 'la-spezia'], ['monterosso', 'Monterosso al Mare', 'liguria-cinque-terre', 'monterosso'],
  ['bologna', 'Bolonia', 'emilia-romana-gastronomica', 'bologna'], ['modena', 'Módena', 'emilia-romana-gastronomica', 'modena'], ['rimini', 'Rímini', 'emilia-romana-gastronomica', 'rimini'],
  ['firenze', 'Florencia', 'toscana', 'florencia'], ['pisa', 'Pisa', 'toscana', 'pisa'], ['siena', 'Siena', 'toscana', 'siena'],
  ['roma', 'Roma', 'roma', 'centro'], ['napoli', 'Nápoles', 'napoles', 'napoles'], ['sorrento', 'Sorrento', 'costa-amalfitana', 'sorrento'], ['salerno', 'Salerno', 'costa-amalfitana', 'salerno'],
  ['venezia', 'Venecia', 'veneto-venecia', 'venecia'], ['padova', 'Padua', 'veneto-venecia', 'padua'], ['verona', 'Verona', 'veneto-venecia', 'verona'],
  ['trento', 'Trento', 'trento', 'trento'], ['bolzano', 'Bolzano', 'dolomitas', 'bolzano'], ['trieste', 'Trieste', 'friuli-venezia-giulia', 'trieste'], ['udine', 'Udine', 'friuli-venezia-giulia', 'udine'],
  ['bari', 'Bari', 'puglia-salento', 'bari'], ['lecce', 'Lecce', 'puglia-salento', 'lecce'],
  ['palermo', 'Palermo', 'sicilia', 'palermo'], ['catania', 'Catania', 'sicilia', 'catania'], ['siracusa', 'Siracusa', 'sicilia', 'siracusa'],
];

export const corredores = [
  { id: 'porticos-arte', nombre: 'De los pórticos al Renacimiento', texto: 'Empezad bajo los pórticos de Bolonia. Al otro lado de los Apeninos os esperan los talleres y las galerías de Florencia.', ciudades: ['bologna', 'firenze'], dias: 3, destacado: true },
  { id: 'arcadas-lagos', nombre: 'Soportales, lagos y aperitivo', texto: 'De los cafés de Turín a la orilla del lago de Como, pasando por Milán.', ciudades: ['torino', 'milano', 'como'], dias: 5 },
  { id: 'piemonte-lombardia', nombre: 'Mercados y ciudades altas', texto: 'Empezad en Alba y cruzad hacia los soportales de Turín y la ciudad alta de Bérgamo.', ciudades: ['alba', 'torino', 'bergamo'], dias: 6 },
  { id: 'liguria', nombre: 'Un puerto y cinco pueblos', texto: 'De los callejones de Génova a los senderos y la orilla de Monterosso.', ciudades: ['genova', 'la-spezia', 'monterosso'], dias: 4 },
  { id: 'via-emilia', nombre: 'De la Via Emilia al Adriático', texto: 'Mercados en Módena, pórticos en Bolonia y una tarde junto al mar en Rímini.', ciudades: ['modena', 'bologna', 'rimini'], dias: 5 },
  { id: 'toscana', nombre: 'Tres plazas de la Toscana', texto: 'Florencia, Pisa y Siena, entre talleres, campos y plazas que cuentan historias distintas.', ciudades: ['firenze', 'pisa', 'siena'], dias: 5 },
  { id: 'tirreno', nombre: 'Ruinas y bahías del Tirreno', texto: 'De Roma al golfo de Nápoles, con Sorrento y Salerno como posibles extensiones desde Nápoles.', ciudades: ['roma', 'napoli', 'sorrento', 'salerno'], dias: 7 },
  { id: 'veneto', nombre: 'Laguna, aulas y anfiteatro', texto: 'Venecia desde el agua, Padua desde sus plazas y Verona desde sus puentes.', ciudades: ['venezia', 'padova', 'verona'], dias: 5 },
  { id: 'alpes', nombre: 'Entre viñedos y montañas', texto: 'Los soportales de Trento y Bolzano abren dos maneras de salir hacia los Alpes.', ciudades: ['trento', 'bolzano'], dias: 3 },
  { id: 'frontera', nombre: 'Cafés de frontera', texto: 'Trieste y Udine comparten región y ofrecen dos maneras distintas de entender su historia.', ciudades: ['trieste', 'udine'], dias: 3 },
  { id: 'puglia', nombre: 'Piedra clara y costa adriática', texto: 'El casco viejo de Bari abre camino hacia los balcones y las fachadas barrocas de Lecce.', ciudades: ['bari', 'lecce'], dias: 4 },
  { id: 'sicilia', nombre: 'Mercados, lava y mar', texto: 'De Palermo a Catania y Ortigia. Reservad espacio en el día para los traslados por la isla.', ciudades: ['palermo', 'catania', 'siracusa'], dias: 7 },
];

// Los créditos corresponden a los archivos que ya se distribuyen en Zaino.
export const fotos = {
  firenze: ['toscana.jpg', 'Florencia desde Piazzale Michelangelo', 'Panorama_de_Florence.jpg', 'Nono vlf', 'by-sa/4.0'],
  roma: ['roma.jpg', 'Exterior del Coliseo', 'Rome_Colosseum_exterior_panorama.jpg', 'Nicholas Hartmann', 'by-sa/4.0'],
  venezia: ['veneto-venecia.jpg', 'El Gran Canal desde el puente de Rialto', 'Canal_Grande_from_Rialto.jpg', 'Marie-Lan Nguyen', 'by/2.5'],
};

export const viajePiloto = {
  transporte: 'https://biglietti.italotreno.com/en/booking/ricerca-treni?dsc=SMN&osc=BC_',
  dias: [
    { titulo: 'Bolonia · plazas y pórticos', paradas: ['10:00 · Piazza Maggiore y San Petronio; entrad por Via de’ Pignattari si necesitáis rampa.', '12:00 · Parada de comida cerca del Quadrilatero. Consultad menús y alérgenos antes de elegir.', '15:00 · Torre del Reloj y Colecciones si tenéis entrada. Alternativa: paseo cubierto por los pórticos del centro.'], actividades: ['plaza-maggiore', 'torre-reloj-bolonia'] },
    { titulo: 'De Bolonia a Florencia', paradas: ['Mañana · Bologna Centrale → Firenze Santa Maria Novella. Dejad margen para llegar al andén y para el equipaje.', 'Después de llegar · Comida cerca del alojamiento y paseo hacia el Duomo.', 'Tarde · Pase de Brunelleschi solo con franja confirmada; si no está disponible, conservad el paseo y consultad la visita a la catedral.'], actividades: ['duomo-florencia'] },
    { titulo: 'Florencia · arte y orillas del Arno', paradas: ['Mañana · Uffizi con entrada confirmada; consultad el cierre para vuestro día.', 'Mediodía · Comida cerca del Arno. Dejad una hora sin entradas ni traslados.', 'Tarde · Paseo a vuestro ritmo por el entorno de Ponte Vecchio. Ajustad el final a la salida del grupo.'], actividades: ['uffizi'] },
  ],
};
