/* ============================================================================
   ZAINO · ¿cuánto fiarse de las propuestas? (tarjeta b16)
   Con pocas respuestas (p. ej. 1 de 4) el motor puede sacar «100 %»: es verdad para quien ha
   respondido, pero no para el grupo. Aquí se decide cómo enseñarlo:
   - pocas = provisional y han respondido menos de la mitad (o solo una persona).
   - Con pocas, el % se muestra como orientativo («~100 %», atenuado) y el botón de quien organiza
     dice «Elegir ya (faltan N)» en vez de un «Elegir» que parece definitivo.
   Función pura: sin DOM, para poder probarla en node (tests/confianza.test.mjs).
   ============================================================================ */
var ZCONF = (function(){
  function estado(res){
    var total = Math.max(0, +(res && res.n_total) || 0);
    var hechos = Math.max(0, ((res && res.respondidos) || []).length);
    if(total && hechos > total) hechos = total;
    var faltan = Math.max(0, total - hechos);
    var provisional = !!(res && res.provisional) && faltan > 0;
    var pocas = provisional && (hechos < 2 || hechos * 2 < total);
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
      // etiqueta del botón de quien organiza (sin el nombre del destino)
      elegir: pocas ? 'Elegir ya (falta' + (faltan === 1 ? ' 1' : 'n ' + faltan) + ')' : 'Elegir'
    };
  }
  return { estado: estado };
})();
