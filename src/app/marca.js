/* ===== Marca Zaino: una Z dibujada como ruta entre dos paradas. ===== */
var MARCA = (function(){
  'use strict';
  var C = {tinta:'#193957', coral:'#fa866c', papel:'#fcf4e3'};
  var forma = 'M27 21h41c11 0 16 12 8 20L50 62h21a8 8 0 1 1 0 16H32c-11 0-15-11-7-19l26-22H27a8 8 0 1 1 0-16z';
  var n=0;
  // Símbolo en una caja de 100×100. fondo:false = sin baldosa (para usarla dentro de la palabra)
  function simbolo(o){ o = o||{}; var r = o.redondeo==null ? 22 : o.redondeo, mapa='marca-mapa-'+(++n);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"'+(o.clase?' class="'+o.clase+'"':'')+(o.decorativo?' aria-hidden="true"':' role="img" aria-label="Zaino"')+'>'+
      (o.fondo===false ? '' : '<rect width="100" height="100" rx="'+r+'" fill="'+C.tinta+'"/>')+
      '<defs><clipPath id="'+mapa+'"><path d="'+forma+'"/></clipPath></defs>'+
      '<path d="'+forma+'" fill="'+C.papel+'"/><g clip-path="url(#'+mapa+')">'+
      '<path d="m37 22 4 14m12-14-3 14m17-14-3 14 10 4M30 30l15-2 14 4 13-1M55 39l11 8m-21 1 12 7m-21 1 10 10M27 67l7 10m8-11 5 11m12-14-2 14M34 70l12-1 12 4 11-2" fill="none" stroke="#7296a5" stroke-width="1.25" stroke-linecap="round"/>'+
      '<path d="M28 29h35q6 0 1 7L34 63q-5 7 3 7h34" fill="none" stroke="'+C.tinta+'" stroke-opacity=".72" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 3.2"/>'+
      '<circle cx="27" cy="29" r="4.6" fill="'+C.coral+'" stroke="'+C.tinta+'" stroke-width="1"/><circle cx="71" cy="70" r="4.6" fill="'+C.coral+'" stroke="'+C.tinta+'" stroke-width="1"/></g>'+
    '</svg>'; }
  // El símbolo identifica la app y acompaña el nombre completo.
  function palabra(){ return '<span class="marca">'+simbolo({clase:'marca-z', redondeo:20, decorativo:true})+'<span class="marca-t">Zaino</span></span>'; }
  return {C:C, simbolo:simbolo, palabra:palabra};
})();
