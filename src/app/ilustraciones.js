/* ===== ilustraciones.js — escenas de paisaje dibujadas por ChatGPT (turno 29-nov) con la paleta de Zaino =====
   Cuatro escenas planas de 320×240 (costa, montaña, ciudad, amanecer). Van en línea (sin peticiones externas),
   pesan menos de 1 KB cada una y llevan su <title>. Originales en SVG; aquí solo se quita el envoltorio <svg>.
   ILUS.svg(nombre, {deco, recorte}):
     · deco: true → aria-hidden (cuando el botón ya dice lo mismo con texto); si no, role="img" con su título.
     · recorte: true → llena una caja cuadrada recortando los lados (para las casillas de opción). */
var ILUS = (function(){
  'use strict';
  var E = {
    costa: {t:'Costa con sombrilla y mar', d:'<rect width="320" height="240" fill="#FBF4E6"/><g stroke="#30231F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M0 150h320v90H0z" fill="#4EAAA0"/><path d="M0 170h320v70H0z" fill="#EFC65B"/><circle cx="248" cy="62" r="26" fill="#EFC65B"/><path d="M0 132c34-16 52-16 86 0s52 16 86 0 52-16 86 0 52 16 62 11v27H0z" fill="#4EAAA0"/><path d="M92 176v39" fill="none"/><path d="M62 177c10-16 50-16 60 0" fill="#F47762"/><path d="M62 177c15-7 23-7 30 0m0 0c8-7 15-7 30 0" fill="none"/><path d="M35 214c20-9 54-9 74 0" fill="none"/><path d="M200 177c17-10 40-10 58 0m-31 0v24" fill="none"/><path d="M212 206c10-4 20-4 30 0" fill="none"/></g>'},
    montana: {t:'Montaña con lago y pinos', d:'<rect width="320" height="240" fill="#FBF4E6"/><g stroke="#30231F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M0 150h320v90H0z" fill="#4EAAA0"/><path d="M0 170h320v70H0z" fill="#EFC65B"/><circle cx="248" cy="62" r="26" fill="#EFC65B"/><path d="M36 149l55-55 39 43 24-24 42 36 31-49 57 49z" fill="#754A77"/><path d="M0 132c34-16 52-16 86 0s52 16 86 0 52-16 86 0 52 16 62 11v27H0z" fill="#4EAAA0"/><path d="M78 205l12-27 12 27zm130 0l12-27 12 27z" fill="#30231F"/><path d="M75 192h30m130 0h30" fill="none"/><path d="M200 177c17-10 40-10 58 0m-31 0v24" fill="none"/><path d="M212 206c10-4 20-4 30 0" fill="none"/></g>'},
    ciudad: {t:'Ciudad con cúpula y callejón', d:'<rect width="320" height="240" fill="#FBF4E6"/><g stroke="#30231F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M0 240V86h68v154zm252 0V86h68v154z" fill="#F47762"/><path d="M68 240V110h56v130zm128 0V110h56v130z" fill="#EFC65B"/><path d="M124 240V102h72v138z" fill="#4EAAA0"/><path d="M84 128h24m116 0h24M136 122h48" fill="none"/><path d="M142 102c0-18 36-18 36 0" fill="#754A77"/><path d="M160 84v18" fill="none"/><path d="M148 152h24v46h-24z" fill="#FBF4E6"/><path d="M124 240l36-42 36 42" fill="#FBF4E6"/><path d="M68 240l56-28m128 0 56 28" fill="none"/></g>'},
    amanecer: {t:'Amanecer en la playa', d:'<rect width="320" height="240" fill="#FBF4E6"/><g stroke="#30231F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M0 152h320v88H0z" fill="#EFC65B"/><path d="M0 136h320v30H0z" fill="#4EAAA0"/><path d="M0 0h320v136H0z" fill="#FBF4E6"/><path d="M70 44l24 18 24-18 24 18 24-18 24 18 24-18 24 18 24-18 24 18" fill="none"/><path d="M132 136a28 28 0 0 1 56 0" fill="#F47762"/><path d="M84 194c25-22 55-22 80 0" fill="none"/><path d="M104 193l11-24 18 10m61 15c-25-22-55-22-80 0" fill="none"/><path d="M205 186l18-10 11 24" fill="none"/><path d="M154 204h12" fill="none"/></g>'}
  };
  var n = 0;
  function svg(nombre, o){
    o = o || {}; var e = E[nombre]; if(!e) return ''; n++;
    var id = 'ilus-' + nombre + '-' + n;
    var acc = o.deco ? 'aria-hidden="true" focusable="false"' : 'role="img" aria-labelledby="' + id + '"';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240" preserveAspectRatio="xMidYMid ' + (o.recorte ? 'slice' : 'meet') + '" ' + acc + '>' +
      '<title id="' + id + '">' + e.t + '</title>' + e.d + '</svg>';
  }
  function titulo(nombre){ return E[nombre] ? E[nombre].t : ''; }
  return {svg: svg, titulo: titulo, nombres: Object.keys(E)};
})();
