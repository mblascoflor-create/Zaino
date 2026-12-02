// Los créditos corresponden a los archivos que ya se distribuyen en Zaino.
export const fotos = {
  portada: ['bologna-panorama.jpg','Los tejados y las torres de Bolonia al atardecer','Panorama_of_Bologna_at_sunset.jpg','Alexandros Papadopoulos','by/2.0','Encuadre adaptado'],
  bologna: ['bologna.jpg', 'Piazza Maggiore, Bolonia', 'N%C3%A1m%C4%9Bst%C3%AD_Piazza_Maggiore_Bologna.jpg', 'Vlach Pavel', 'zero/1.0'],
  florencia: ['florencia.jpg', 'Ponte Vecchio sobre el Arno, Florencia', 'Ponte_Vecchio_Arno_Florence.jpg', 'Jebulon', 'zero/1.0'],
  roma: ['roma.jpg', 'Exterior del Coliseo', 'Rome_Colosseum_exterior_panorama.jpg', 'Nicholas Hartmann', 'by-sa/4.0'],
  venecia: ['veneto-venecia.jpg', 'El Gran Canal desde el puente de Rialto', 'Canal_Grande_from_Rialto.jpg', 'Marie-Lan Nguyen', 'by/2.5'],
};

export const viajePiloto = {
  transporte: 'https://biglietti.italotreno.com/en/booking/ricerca-treni?dsc=SMN&osc=BC_',
  dias: [
    { titulo: 'Bolonia · plazas y pórticos', paradas: ['10:00 · Piazza Maggiore y San Petronio; entrad por Via de’ Pignattari si necesitáis rampa.', '12:00 · Parada de comida cerca del Quadrilatero. Consultad menús y alérgenos antes de elegir.', '15:00 · Torre del Reloj y Colecciones si tenéis entrada. Alternativa: paseo cubierto por los pórticos del centro.'], actividades: ['plaza-maggiore', 'torre-reloj-bolonia'] },
    { titulo: 'Bolonia · al otro lado de los pórticos', paradas: ['Mañana · El pórtico de San Luca permite ir a vuestro ritmo; consultad una alternativa si no os encaja la subida.', 'Después de comer · Dejad tiempo para volver al centro.', 'Tarde · Consultad el tren de mañana y el punto de encuentro en Bologna Centrale.'], actividades: ['san-luca'] },
    { titulo: 'Florencia · tren, arte y orillas del Arno', paradas: ['Mañana · Bologna Centrale → Firenze Santa Maria Novella. Comprobad el billete y dejad margen para el equipaje.', 'Después de llegar · Elegid una visita con franja confirmada: Uffizi o la cúpula. Si no hay plazas, podéis pasear hacia el Duomo o el Arno.', 'Tarde · Terminaos el día junto a Ponte Vecchio si os da tiempo antes del regreso.'], actividades: ['uffizi','duomo-florencia'] },
  ],
};
