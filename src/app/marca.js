/* ===== Marca Zaino: una Z dibujada como ruta entre dos paradas. ===== */
var MARCA = (function(){
  'use strict';
  var C = {tinta:'#193957', coral:'#fa866c', papel:'#fcf4e3'};
  // Símbolo en una caja de 100×100. fondo:false = sin baldosa (para usarla dentro de la palabra)
  function simbolo(o){ o = o||{}; var r = o.redondeo==null ? 22 : o.redondeo;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"'+(o.clase?' class="'+o.clase+'"':'')+(o.decorativo?' aria-hidden="true"':' role="img" aria-label="Zaino"')+'>'+
      (o.fondo===false ? '' : '<rect width="100" height="100" rx="'+r+'" fill="'+C.tinta+'"/>')+
      '<path d="M13 21l17-8 19 5 23-5 15 7v57l-14 10-22-5-21 6-17-8zM30 13l-2 12m0 11v17l11 8m-11 0 2 27m14-69 7 11m26-15-3 14 13 8m-15 8 15 8M14 54l12 5 16-9m14 26-5 6" fill="none" stroke="#92bbce" stroke-opacity=".48" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>'+
      '<path d="M36 29h26q10 0 4 9L34 64q-6 7 4 7h26" fill="none" stroke="'+C.papel+'" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>'+
      '<circle cx="25" cy="29" r="7" fill="'+C.coral+'"/><circle cx="75" cy="71" r="7" fill="'+C.coral+'"/>'+
    '</svg>'; }
  // El símbolo identifica la app y acompaña el nombre completo.
  function palabra(){ return '<span class="marca">'+simbolo({clase:'marca-z', redondeo:20, decorativo:true})+'<span class="marca-t">Zaino</span></span>'; }
  return {C:C, simbolo:simbolo, palabra:palabra};
})();
