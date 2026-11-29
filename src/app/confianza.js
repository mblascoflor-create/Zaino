/* ============================================================================
   ZAINO · ¿cuánto fiarse de las propuestas? (tarjeta b16)
   Con pocas respuestas (p. ej. 1 de 4) el motor puede sacar «100 %»: es verdad para quien ha
   respondido, pero no para el grupo. Aquí se decide cómo enseñarlo:
   - pocas = provisional y todavía no ha respondido la mayoría estricta (ni nunca con una sola persona):
     3→2, 4→3, 5→3, 6→4, 8→5. Con la mitad justa aún puede faltar la opinión de medio grupo.
   - Con pocas, el % se muestra como orientativo («~100 %» en gris y nota debajo) y el botón de quien
     organiza pasa a secundario. Mientras falte alguien (provisional), el botón dice «Elegir (faltan N)».
   - No se bloquea elegir pronto: solo se avisa.
   Función pura: sin DOM, para poder probarla en node (tests/confianza.test.mjs).
   ============================================================================ */
var ZCONF = (function(){
  function estado(res){
    var total = Math.max(0, +(res && res.n_total) || 0);
    var lista = res && Array.isArray(res.respondidos) ? res.respondidos : [];
    var hechos = lista.filter(function(x, i){ return lista.indexOf(x) === i; }).length;   // sin repetidos
    if(total && hechos > total) hechos = total;
    var faltan = Math.max(0, total - hechos);
    var provisional = !!(res && res.provisional) && faltan > 0;
    var pocas = provisional && hechos < Math.max(2, Math.floor(total / 2) + 1);
    return {
      pocas: pocas,
      provisional: provisional,
      hechos: hechos,
      total: total,
      faltan: faltan,
      // texto bajo el % cuando es orientativo
      nota: pocas ? 'Orientativo · ' + hechos + ' de ' + total + ' respuestas' : '',
      // prefijo del número grande
      prefijo: pocas ? '~' : '',
      // texto del botón de quien organiza mientras falte alguien (sin el nombre del destino)
      elegir: provisional ? 'Elegir (falta' + (faltan === 1 ? ' 1' : 'n ' + faltan) + ')' : 'Elegir'
    };
  }
  return { estado: estado };
})();
