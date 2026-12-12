import { renderDia } from './identidad-dia.js';
import { renderPostal } from './identidad-postal.js';
import { texto } from './identidad-comun.js';

export function renderDescarga({ postal, dias }) {
  return [
    renderPostal(postal),
    '<nav class="zdi zdi-indice" aria-label="Días del viaje">',
    ...dias.map(dia => '<a href="#' + texto(dia.id) + '-titulo">Día ' + texto(dia.numero) + '</a>'),
    '</nav>',
    ...dias.map(dia => renderDia(dia, { alternativasAbiertas: true })),
  ].join('\n');
}

export function crearDescarga(modelo, { css, nombre = 'zaino-bolonia-florencia.html' }) {
  const portada = renderDescarga(modelo);
  const html = '<!doctype html><html lang="es"><meta charset="utf-8">'
    + '<meta name="viewport" content="width=device-width, initial-scale=1">'
    + '<title>' + texto(modelo.postal.titulo) + ' • Zaino</title>'
    + '<style>body{margin:0 auto;max-width:70rem;background:#f9f0dd}html{scroll-padding-top:1rem}\n'
    + css.replace(/<\/style/gi, '<\\/style') + '</style><body><main>'
    + portada + '</main></body></html>';
  return { nombre, html };
}
