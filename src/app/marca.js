/* ===== Marca Zaino: dos viajeros y un camino que dibuja la Z ===== */
var MARCA = (function(){
  'use strict';
  var C = {teal:'#164836', sol:'#ff860e', coral:'#F47762', uva:'#754A77', marron:'#30231F', blanco:'#FFFFFF'};
  // Símbolo en una caja de 100×100. fondo:false = sin baldosa (para usarla dentro de la palabra)
  function simbolo(o){ o = o||{}; var r = o.redondeo==null ? 22 : o.redondeo;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"'+(o.clase?' class="'+o.clase+'"':'')+(o.decorativo?' aria-hidden="true"':' role="img" aria-label="Zaino"')+'>'+
      (o.fondo===false ? '' : '<rect width="100" height="100" rx="'+r+'" fill="'+C.teal+'"/>')+
      '<path d="M26 30h33a10 10 0 0 1 7 17L36 65a5 5 0 0 0 3 9h36" fill="none" stroke="#fff5de" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>'+
      '<circle cx="26" cy="30" r="8" fill="#ffbc78"/><circle cx="75" cy="74" r="8" fill="#ffbc78"/>'+
      '<path d="M78 15v16m-8-8h16" fill="none" stroke="#ffbc78" stroke-width="3" stroke-linecap="round"/>'+
    '</svg>'; }
  // El símbolo identifica la app y acompaña el nombre completo.
  function palabra(){ return '<span class="marca">'+simbolo({clase:'marca-z', redondeo:20, decorativo:true})+'<span class="marca-t">Zaino</span></span>'; }
  return {C:C, simbolo:simbolo, palabra:palabra};
})();
