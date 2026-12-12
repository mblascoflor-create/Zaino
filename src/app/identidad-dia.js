import { enlace, fotografia, simbolo, texto } from './identidad-comun.js';

function parada({ hora, ciudad, titulo, tipo, motivo, duracion, direccion, descripcion, foto, enlaces = [], alternativas = [] }, alternativasAbiertas) {
  const links = enlaces.flatMap(({ url, etiqueta }) => {
    const href = enlace(url);
    return href ? ['<li><a href="' + href + '">' + texto(etiqueta) + '</a></li>'] : [];
  });
  const ficha = [duracion, direccion].filter(Boolean).map(texto).join(' · ');
  return [
    '<li class="zdi-parada"><span class="zdi-hora">' + texto(hora) + '</span>',
    '<div class="zdi-parada-contenido"><div class="zdi-parada-tipo zdi-rotulo">',
    simbolo(motivo), '<span>' + [ciudad, tipo].filter(Boolean).map(texto).join(' / ') + '</span></div>',
    '<h3>' + texto(titulo) + '</h3>',
    descripcion ? '<p>' + texto(descripcion) + '</p>' : '',
    ficha ? '<p class="zdi-parada-ficha">' + ficha + '</p>' : '',
    fotografia(foto, 'zdi-parada-foto'),
    links.length ? '<ul class="zdi-parada-enlaces">' + links.join('') + '</ul>' : '',
    alternativas.length ? '<details' + (alternativasAbiertas ? ' open' : '') + '><summary>Alternativas para este tramo</summary><ul>'
      + alternativas.map(item => '<li>' + texto(item) + '</li>').join('') + '</ul></details>' : '',
    '</div></li>',
  ].join('');
}

export function renderDia({ id, numero, titulo, fecha, descripcion, foto, paradas, nota }, { alternativasAbiertas = false } = {}) {
  const clave = texto(id);
  return [
    '<article class="zdi zdi-dia" aria-labelledby="' + clave + '-titulo">',
    '<header class="zdi-dia-cabecera"><div class="zdi-dia-intro">',
    '<p class="zdi-rotulo">Día ' + texto(numero) + (fecha ? ' / ' + texto(fecha) : '') + '</p>',
    '<h2 id="' + clave + '-titulo">' + texto(titulo) + '</h2>',
    descripcion ? '<p>' + texto(descripcion) + '</p>' : '',
    '</div>',
    fotografia(foto, 'zdi-dia-foto'),
    '</header>',
    nota ? '<p class="zdi-dia-nota">' + texto(nota) + '</p>' : '',
    '<ol class="zdi-paradas">' + paradas.map(item => parada(item, alternativasAbiertas)).join('') + '</ol></article>',
  ].join('');
}
