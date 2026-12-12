import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderPregunta } from '../src/app/identidad-pregunta.js';
import { renderDia } from '../src/app/identidad-dia.js';
import { renderPostal } from '../src/app/identidad-postal.js';
import { crearDescarga } from '../src/app/identidad-descarga.js';

const raiz = fileURLToPath(new URL('../', import.meta.url));
const css = readFileSync(join(raiz, 'src/app/identidad-zaino.css'), 'utf8');
const creditos = JSON.parse(readFileSync(join(raiz, 'biblioteca/fotos-it.json'), 'utf8'));
const marcaSrc = 'data:image/svg+xml;base64,' + readFileSync(join(raiz, 'public/icons/favicon.svg')).toString('base64');

const piezas = {
  mitelli: {
    path: 'arte-it/mitelli-mercado.jpg',
    titulo: 'Vendedor de verduras, 1660',
    alt: 'Aguafuerte de un vendedor boloñés con cestas de verduras',
    source: 'https://www.metmuseum.org/art/collection/search/629763',
    author: 'Giuseppe Maria Mitelli, según Annibale Carracci · The Met', license: 'Dominio público',
  },
  cecchi: {
    path: 'arte-it/cecchi-bargello.webp',
    titulo: 'El patio del Bargello, siglo XIX',
    alt: 'Acuarela del patio del Bargello visto bajo uno de sus arcos',
    source: 'https://www.metmuseum.org/art/collection/search/338443',
    author: 'S. Cecchi · The Met', license: 'Dominio público',
  },
  dellabella: {
    path: 'arte-it/della-bella-boboli.jpg',
    titulo: 'Una fiesta en Boboli, 1661',
    alt: 'Aguafuerte con el ballet ecuestre de Il mondo festeggiante en el anfiteatro de Boboli',
    source: 'https://collectionapi.metmuseum.org/public/collection/v1/objects/411212',
    author: 'Stefano della Bella · The Met', license: 'Dominio público',
  },
  viottolone: {
    path: 'planes-it/boboli-viottolone.jpg',
    titulo: 'El Viottolone de Boboli',
    alt: 'Avenida del Viottolone rodeada de cipreses altos',
    source: 'https://commons.wikimedia.org/wiki/File:Boboli,_viottolone.jpg',
    author: 'Francesco Gasparetti (gaspa)', license: 'CC BY 2.0', license_url: 'https://creativecommons.org/licenses/by/2.0',
    edicion: 'Tamaño adaptado',
  },
};

function foto(id) {
  const pieza = piezas[id] ?? creditos[id];
  const { path, alt, source, author, license, titulo, edicion } = pieza;
  const mime = path.endsWith('.webp') ? 'image/webp' : 'image/jpeg';
  const base64 = readFileSync(join(raiz, 'public/fotos', path)).toString('base64');
  return { src: 'data:' + mime + ';base64,' + base64, alt, titulo, edicion,
    fuente: source, autor: author, licencia: license, licenciaUrl: pieza.license_url };
}

const pregunta = {
  id: 'cuadrilatero',
  actual: 3,
  total: 8,
  ciudad: 'Bolonia',
  categoria: 'Mercados y gastronomía',
  titulo: 'Entre los puestos del Quadrilatero',
  descripcion: 'Perdeos por las calles del antiguo mercado de Bolonia. En Via Pescherie Vecchie podéis parar en un obrador, comprar algo para picar y seguir bajo los pórticos hacia Piazza Maggiore.',
  foto: foto('plan-quadrilatero'),
  motivo: 'portico',
  arte: foto('mitelli'),
  marcaSrc,
  opciones: [
    { valor: 'gusta', etiqueta: 'Me gusta', simbolo: 'mano' },
    { valor: 'paso', etiqueta: 'Paso', simbolo: 'paso' },
    { valor: 'imprescindible', etiqueta: 'Imprescindible', simbolo: 'estrella' },
  ],
};

const nota = 'Horas de ejemplo. Consultad el horario oficial para vuestra fecha.';
const dias = [
  {
    id: 'dia-1',
    numero: 1,
    titulo: 'Bolonia bajo los pórticos',
    descripcion: 'Un día a pie entre el mercado, los patios universitarios y las plazas del centro.',
    foto: foto('bologna'),
    nota,
    paradas: [
      {
        hora: '11:00', ciudad: 'Bolonia', tipo: 'Paseo', motivo: 'portico',
        titulo: 'Piazza Maggiore y el Quadrilatero', duracion: '90 min', direccion: 'Piazza Maggiore',
        descripcion: 'Empezad en la plaza y entrad al mercado por Via Clavature. Pasad por Via Pescherie Vecchie y reservad tiempo para escoger dónde comer al ver los puestos.',
        enlaces: [{ etiqueta: 'Guía oficial de los pórticos', url: 'https://www.bolognawelcome.com/en/information/unesco-porticoes-home' }],
      },
      {
        hora: '15:30', ciudad: 'Bolonia', tipo: 'Patrimonio', motivo: 'arte',
        titulo: 'Patio del Archiginnasio', duracion: '45 min', direccion: 'Piazza Galvani, 1',
        foto: foto('plan-archiginnasio'),
        descripcion: 'Entrad por los pórticos y deteneos ante los escudos pintados del patio. Dejad la visita al Teatro Anatómico como opción para quienes quieran alargar la parada.',
      },
    ],
  },
  {
    id: 'dia-2',
    numero: 2,
    titulo: 'De Bolonia a la otra orilla del Arno',
    descripcion: 'Tren por la mañana. Después de dejar el equipaje, una sala de escultura y un paseo por el barrio de Santo Spirito.',
    foto: foto('florencia'),
    nota,
    paradas: [
      {
        hora: '09:00', ciudad: 'Bolonia → Florencia', tipo: 'Traslado', motivo: 'tren',
        titulo: 'De Bologna Centrale a Firenze S. M. Novella',
        direccion: 'Salida desde Bologna Centrale',
        descripcion: 'Llegad a la estación con margen y comprobad el andén en las pantallas. A la llegada, dejad las mochilas antes de cruzar el centro.',
      },
      {
        hora: '12:00', ciudad: 'Florencia', tipo: 'Arte', motivo: 'arte',
        titulo: 'El patio y la sala de Donatello del Bargello', duracion: '75 min', direccion: 'Via del Proconsolo, 4',
        foto: foto('plan-bargello'),
        descripcion: 'Empezad por el patio y subid a la sala de Donatello. Si vais con poco tiempo, elegid dos piezas para verlas con calma antes de seguir hacia el río.',
        enlaces: [{ etiqueta: 'Visita y horarios del Bargello', url: 'https://bargellomusei.it/en/museum/museo-nazionale-del-bargello/' }],
        alternativas: ['Si el museo está cerrado, pasead por Piazza della Signoria y fijaos en las esculturas de la Loggia dei Lanzi.'],
      },
      {
        hora: '16:30', ciudad: 'Florencia', tipo: 'Barrio', motivo: 'portico',
        titulo: 'Cruzar el Arno hasta Santo Spirito', duracion: '60–90 min', direccion: 'Piazza Santo Spirito',
        descripcion: 'Cruzad por Ponte Santa Trinita para ver Ponte Vecchio de frente. Desde allí, id por Via Maggio hasta Santo Spirito y escoged dónde sentaros al llegar a la plaza.',
      },
    ],
  },
  {
    id: 'dia-3',
    numero: 3,
    titulo: 'Jardines y talleres de Oltrarno',
    descripcion: 'Una última mañana al aire libre, con tiempo para volver al alojamiento antes de salir.',
    foto: foto('viottolone'),
    nota,
    paradas: [
      {
        hora: '10:00', ciudad: 'Florencia', tipo: 'Jardines', motivo: 'jardin',
        titulo: 'El paseo de los cipreses de Boboli', duracion: '90 min', direccion: 'Piazza de’ Pitti, 1',
        foto: foto('dellabella'),
        descripcion: 'Entrad por Palazzo Pitti y escoged el paseo hacia el Viottolone si el grupo quiere caminar. Mirad qué accesos están abiertos antes de dar la vuelta.',
        enlaces: [{ etiqueta: 'Accesos y tarifas de Boboli', url: 'https://www.uffizi.it/en/boboli-garden' }],
        alternativas: ['Con lluvia, comprobad si os encaja una visita a las salas interiores de Palazzo Pitti.'],
      },
      {
        hora: '13:00', ciudad: 'Florencia', tipo: 'Barrio', motivo: 'portico',
        titulo: 'Última vuelta por San Frediano', duracion: '60 min',
        descripcion: 'Buscad dónde comer cerca de Borgo San Frediano. Dejad el tramo final libre para recoger equipaje y llegar con margen a la estación.',
      },
    ],
  },
];

const diaEnPantalla = {
  ...dias[1],
  id: 'vista-dia',
  foto: foto('plan-oltrarno-atardecer'),
  paradas: dias[1].paradas.map(parada => parada.motivo === 'arte' ? { ...parada, foto: foto('cecchi') } : parada),
};

const postal = {
  titulo: 'De pórtico en pórtico',
  ciudades: ['Bolonia', 'Florencia'],
  marcaSrc,
  detalle: '3 días · 2 ciudades',
  bajada: 'Del mercado boloñés a los patios y jardines al otro lado del Arno.',
};
const descarga = crearDescarga({ postal, dias }, { css });
const preview = `<!doctype html><html lang="es"><meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Zaino · Prueba visual Bolonia a Florencia</title>
  <style>${css}
    body{margin:0 auto;background:#132d41;color:#fffaf0;font:1rem/1.5 system-ui,sans-serif}
    .muestra{max-width:64rem;margin:auto;padding:clamp(.65rem,3vw,2rem)}
    .muestra h2{margin:0}
    .muestra-nav{display:flex;flex-wrap:wrap;gap:.45rem;margin:0 0 .85rem}
    .muestra-nav button,.muestra-exportar button{border:1px solid #edbd91;background:transparent;color:inherit;padding:.45rem .7rem;min-height:44px;font:inherit;cursor:pointer}
    .muestra-nav button[aria-pressed=true],.muestra-exportar button{background:#edbd91;color:#132d41;font-weight:650}
    .muestra-exportar{display:flex;align-items:center;gap:.8rem;flex-wrap:wrap;margin:1rem 0}
    .muestra-exportar p{margin:0;font-size:.92rem}
    .muestra-feedback{margin:.65rem 0;color:#ffddbe;font-size:.89rem;min-height:1.5em}
    .muestra [hidden]{display:none}
  </style>
  <body><main class="muestra">
  <nav class="muestra-nav" aria-label="Vistas del piloto">
    <button type="button" aria-controls="pregunta" data-panel="pregunta">Pregunta</button>
    <button type="button" aria-controls="dia" data-panel="dia">Día 2 del itinerario</button>
    <button type="button" aria-controls="descarga" data-panel="descarga">Postal y descarga</button>
  </nav>
  <section id="pregunta">
    ${renderPregunta(pregunta)}
    <p class="muestra-feedback" aria-live="polite"></p>
  </section>
  <section id="dia" hidden>${renderDia(diaEnPantalla)}</section>
  <section id="descarga" hidden>
    ${renderPostal(postal)}
    <div class="muestra-exportar">
      <button type="button" id="guardar">Descargar los 3 días</button>
      <p>Se puede abrir sin conexión e imprimir o guardar como PDF desde el navegador.</p>
    </div>
  </section>
  <script type="application/json" id="archivo">${JSON.stringify(descarga).replace(/</g, '\\u003c')}</script>
  <script>
    const nav = Array.from(document.querySelectorAll('[data-panel]'));
    function ver(id) {
      for (const boton of nav) {
        const activo = boton.dataset.panel === id;
        boton.setAttribute('aria-pressed', String(activo));
        document.getElementById(boton.dataset.panel).hidden = !activo;
      }
    }
    for (const boton of nav) {
      boton.addEventListener('click', () => { ver(boton.dataset.panel); window.scrollTo(0, 0); });
    }
    ver('pregunta');
    document.addEventListener('change', evento => {
      if (!evento.target.matches('input[name="cuadrilatero"]')) return;
      const etiqueta = evento.target.closest('label').innerText.trim();
      document.querySelector('.muestra-feedback').textContent = 'Respuesta seleccionada: ' + etiqueta;
    });
    document.getElementById('guardar').addEventListener('click', () => {
      const { nombre, html } = JSON.parse(document.getElementById('archivo').textContent);
      const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
      const anchor = Object.assign(document.createElement('a'), { href: url, download: nombre });
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    });
  </script></main></body></html>`;

const fuera = resolve(process.argv[2] ?? join(raiz, 'dist-identidad'));
mkdirSync(fuera, { recursive: true });
writeFileSync(join(fuera, 'zaino-piloto.html'), preview);
writeFileSync(join(fuera, descarga.nombre), descarga.html);
console.log(fuera);
