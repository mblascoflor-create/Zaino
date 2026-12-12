import { fotografia, sello, simbolo, texto } from './identidad-comun.js';

export function renderPregunta({
  id, actual, total, ciudad, categoria, titulo, descripcion, foto, motivo, opciones, respuesta, arte, marcaSrc,
}) {
  const clave = texto(id);
  return [
    '<article class="zdi zdi-pregunta" aria-labelledby="' + clave + '-titulo">',
    '<header class="zdi-pregunta-cabecera">' + sello(marcaSrc),
    '<div class="zdi-progreso"><span>Pregunta ' + texto(actual) + ' de ' + texto(total) + '</span>',
    '<progress aria-label="Progreso del cuestionario" value="' + texto(actual) + '" max="' + texto(total) + '"></progress></div></header>',
    '<div class="zdi-pregunta-marco">',
    fotografia(foto, 'zdi-pregunta-foto'),
    '<div class="zdi-pregunta-texto"><div class="zdi-pregunta-lugar"><span class="zdi-rotulo">' + texto(ciudad),
    categoria ? ' / ' + texto(categoria) : '', '</span>',
    '<span class="zdi-motivo">' + simbolo(motivo) + '</span></div>',
    '<h1 id="' + clave + '-titulo">' + texto(titulo) + '</h1>',
    '<p>' + texto(descripcion) + '</p>',
    '<fieldset class="zdi-respuestas"><legend>¿Lo añadirías al viaje?</legend>',
    ...opciones.map(opcion => [
      '<label class="zdi-respuesta"><input type="radio" name="' + clave + '" value="' + texto(opcion.valor) + '"',
      opcion.valor === respuesta ? ' checked' : '', '><span>',
      simbolo(opcion.simbolo), '<span>' + texto(opcion.etiqueta) + '</span></span></label>',
    ].join('')),
    '</fieldset></div></div>', fotografia(arte, 'zdi-pregunta-arte'), '</article>',
  ].join('');
}
