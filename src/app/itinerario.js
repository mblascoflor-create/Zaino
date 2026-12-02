/* Datos compartidos por la agenda y la exportación del viaje. */
var ITINERARIO = (function(){
  function web(url){
    if(!url) return '';
    try { var u=new URL(url); return u.protocol==='https:' && !u.username && !u.password ? u.href : ''; }
    catch(e){ return ''; }
  }
  function detalle(a){
    var ficha=typeof VISITAS_IT!=='undefined' && a && VISITAS_IT[a.id];
    if(!ficha) return a;
    return Object.assign({}, a, {enlace:ficha.enlace, enlace_tipo:'oficial', precio:ficha.precio});
  }
  function exportar(Z, plan, formatoDia){
    var actividades = Object.fromEntries(Z.actividades.map(function(a){ return [a.id, detalle(a)]; }));
    var ruta = (plan.tramos||[]).map(function(t){ return t.nombre; }).join(' → ') || Z.corto;
    var lineas = [ruta+' · '+plan.dias.length+' días', 'Horas de la agenda orientativas. Confirma los horarios y las tarifas en las webs oficiales.'];
    plan.dias.forEach(function(d){
      var cr=ENG.cronograma(Z,plan,d);
      lineas.push('', 'Día '+d.n+(d.fecha?' · '+formatoDia(d.fecha):'')+' · '+d.titulo);
      d.slots.forEach(function(s,i){
        var a=actividades[s.ref], o=cr.slots[i]||{}, tren=s.tren;
        var hora=o.salida ? 'Salida '+o.salida+(o.hora?' · '+o.hora:'') : o.hora || o.etiqueta;
        lineas.push('• '+(hora?hora+' · ':'')+s.nombre);
        var descripcion=(a&&a.descripcion)||s.descripcion;
        if(descripcion) lineas.push('  '+descripcion);
        if(a&&a.donde) lineas.push('  Lugar: '+a.donde);
        if(a&&a.consejo) lineas.push('  Antes de ir: '+a.consejo);
        if(s.notaGrupo) lineas.push('  Nota del grupo: '+s.notaGrupo);
        if(tren&&(tren.desde||tren.hasta)) lineas.push('  Estaciones: '+(tren.desde||'')+' → '+(tren.hasta||''));
        var oficial=web(tren&&tren.consulta)||web(a&&(a.enlace_tipo==='oficial'||a.enlace_tipo==='reserva')&&a.enlace);
        if(oficial) lineas.push('  Web oficial y tarifas: '+oficial);
        var mapa=web(a&&a.maps)||web(s.maps);
        if(mapa) lineas.push('  Cómo llegar: '+mapa);
        (a&&a.paradas||[]).forEach(function(p){ lineas.push('  ↳ '+p.nombre+(p.nota?' · '+p.nota:'')+(web(p.maps)?' · '+web(p.maps):'')); });
        if(o.tramo&&web(o.tramo.maps)) lineas.push('  Trayecto desde la parada anterior: '+web(o.tramo.maps));
      });
      if(cr.regreso&&web(cr.regreso.maps)) lineas.push('  Vuelta al alojamiento: '+web(cr.regreso.maps));
    });
    return lineas.join('\n');
  }
  return {detalle:detalle, exportar:exportar, web:web};
})();
