export function texto(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, caracter => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[caracter]);
}

export function enlace(valor) {
  return typeof valor === 'string' && /^https?:\/\/[^/\s][^\s]*$/i.test(valor) ? texto(valor) : '';
}

function imagen(valor) {
  if (typeof valor === 'string' && /^(?:\/?fotos\/[\w./-]+\.(?:avif|webp|jpe?g|png)|data:image\/(?:avif|webp|jpeg|png);base64,[a-z0-9+/=]+)$/i.test(valor)) {
    return texto(valor);
  }
  return enlace(valor);
}

export function fotografia(foto, clase = '') {
  const src = imagen(foto?.src);
  if (!src) return '';
  const fuente = enlace(foto.fuente);
  const licenciaUrl = enlace(foto.licenciaUrl);
  return '<figure class="zdi-foto ' + texto(clase) + '"><img src="' + src + '" alt="' + texto(foto.alt) + '">'
    + (foto.autor && foto.licencia ? '<figcaption>' + (foto.titulo ? '<strong>' + texto(foto.titulo) + '</strong> ' : '')
      + (fuente ? '<a href="' + fuente + '">' + texto(foto.autor) + '</a>' : texto(foto.autor)) + ' · '
      + (licenciaUrl ? '<a href="' + licenciaUrl + '">' + texto(foto.licencia) + '</a>' : texto(foto.licencia))
      + (foto.edicion ? ' · ' + texto(foto.edicion) : '') + '</figcaption>' : '')
    + '</figure>';
}

export function sello(marcaSrc) {
  const esIconoLocal = marcaSrc === '/icons/favicon.svg';
  const esIconoIncrustado = typeof marcaSrc === 'string' && /^data:image\/svg\+xml;base64,[a-z0-9+/=]+$/i.test(marcaSrc);
  return '<span class="zdi-sello">' + (esIconoLocal || esIconoIncrustado
    ? '<img alt="" src="' + texto(marcaSrc) + '" width="34" height="34">' : '') + 'Zaino</span>';
}

const TRAZOS = {
  portico: '<path d="M2 32h32M3 9h30M3 6h30M5 32V11h26v21M7 32V21a5.5 5.5 0 0 1 11 0v11m1 0V21a5 5 0 0 1 10 0v11M3 14h30"/>',
  arte: '<path d="M5 32h26M7 30V13a11 11 0 0 1 22 0v17M12 30v-4h12v4M14 26l1-5 5-2v-3l1-2-2-1c0-4-1-5-3-5-3 0-5 2-4 5l2 5-3 4v4"/>',
  jardin: '<path d="M4 31h28M11 31v-9M25 31V13M6 22c1-8 3-13 5-16 3 4 5 11 5 16-2 2-8 2-10 0Zm14-6c1-6 3-12 5-15 3 3 5 9 5 15-2 2-8 2-10 0Z"/>',
  tren: '<rect x="7" y="5" width="22" height="23" rx="4"/><path d="M7 16h22M18 5v11m-6 12-4 5m16-5 4 5M12 22h2m8 0h2"/>',
  mano: '<path d="M4 20h6l6-9 4-2v6h8c3 0 3 2 3 4l-3 9H13l-3-2H4Zm6 0v6"/>',
  paso: '<path d="M6 18h24"/>',
  estrella: '<path d="m18 4 4 10 10 4-10 4-4 10-4-10-10-4 10-4Z"/>',
};

export function simbolo(tipo) {
  const trazos = TRAZOS[tipo];
  if (typeof trazos !== 'string') return '';
  return '<svg aria-hidden="true" focusable="false" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + trazos + '</svg>';
}
