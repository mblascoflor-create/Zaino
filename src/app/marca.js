/* ===== Marca Zaino: una mochila de viaje con una cremallera en forma de ruta. ===== */
var MARCA = (function(){
  'use strict';
  var C = {teal:'#164836', sol:'#ff860e', coral:'#F47762', uva:'#754A77', marron:'#30231F', blanco:'#FFFFFF'};
  // Símbolo en una caja de 100×100. fondo:false = sin baldosa (para usarla dentro de la palabra)
  function simbolo(o){ o = o||{}; var r = o.redondeo==null ? 22 : o.redondeo;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"'+(o.clase?' class="'+o.clase+'"':'')+(o.decorativo?' aria-hidden="true"':' role="img" aria-label="Zaino"')+'>'+
      (o.fondo===false ? '' : '<rect width="100" height="100" rx="'+r+'" fill="'+C.teal+'"/>')+
      '<path d="M40 27v-3a10 10 0 0 1 20 0v3M27 67h-5V50h6m45 17h5V50h-6" fill="none" stroke="#ffbc78" stroke-width="5" stroke-linejoin="round"/>'+
      '<path d="M25 51a25 25 0 0 1 50 0v22a9 9 0 0 1-9 9H34a9 9 0 0 1-9-9z" fill="#fff5de"/>'+
      '<path d="M38 46h24L39 66h23" fill="none" stroke="#164836" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>'+
      '<circle cx="38" cy="46" r="3" fill="#a74730"/><circle cx="62" cy="66" r="3" fill="#a74730"/>'+
    '</svg>'; }
  // El símbolo identifica la app y acompaña el nombre completo.
  function palabra(){ return '<span class="marca">'+simbolo({clase:'marca-z', redondeo:20, decorativo:true})+'<span class="marca-t">Zaino</span></span>'; }
  return {C:C, simbolo:simbolo, palabra:palabra};
})();
