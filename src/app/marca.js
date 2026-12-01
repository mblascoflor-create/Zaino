/* ===== Marca Zaino: una Z de camino abierto y el sol como punto de encuentro ===== */
var MARCA = (function(){
  'use strict';
  var C = {teal:'#164836', sol:'#ff860e', coral:'#F47762', uva:'#754A77', marron:'#30231F', blanco:'#FFFFFF'};
  // Símbolo en una caja de 100×100. fondo:false = sin baldosa (para usarla dentro de la palabra)
  function simbolo(o){ o = o||{}; var r = o.redondeo==null ? 22 : o.redondeo;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"'+(o.clase?' class="'+o.clase+'"':'')+' role="img" aria-label="Z">'+
      (o.fondo===false ? '' : '<rect width="100" height="100" rx="'+r+'" fill="'+C.teal+'"/>')+
      '<path d="M23 27h50L27 73h50" fill="none" stroke="#fff4dc" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>'+
      '<circle cx="76" cy="27" r="8" fill="'+C.sol+'"/>'+
    '</svg>'; }
  // El símbolo identifica la app y acompaña el nombre completo.
  function palabra(){ return '<span class="marca" aria-label="Zaino">'+simbolo({clase:'marca-z', redondeo:20})+'<span class="marca-t" aria-hidden="true">Zaino</span></span>'; }
  return {C:C, simbolo:simbolo, palabra:palabra};
})();
