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
  function documento(texto){
    function esc(s){ return s.replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
    function enlaces(linea){
      return linea.split(/(https:\/\/[^\s]+)/).map(function(fragmento){
        var link=fragmento.startsWith('https://') && web(fragmento);
        return link ? '<a href="'+esc(link)+'" rel="noopener noreferrer" target="_blank">'+esc(fragmento)+'</a>' : esc(fragmento);
      }).join('');
    }
    var lines=texto.split('\n'), titulo=lines.shift();
    var contenido=lines.filter(Boolean).map(function(linea){
      if(linea.startsWith('Día ')) return '<h2>'+esc(linea)+'</h2>';
      if(linea.startsWith('• ')) return '<h3>'+esc(linea.slice(2))+'</h3>';
      return '<p>'+enlaces(linea.trim())+'</p>';
    }).join('');
    return '<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(titulo)+' | Zaino</title>'+
      '<style>body{max-width:48rem;margin:auto;padding:2rem 1rem;background:#fbf4e6;color:#193d30;font:1rem/1.53 system-ui}h1,h2,h3{font-family:Georgia,serif}h2{border-top:1px solid #c9b9a2;padding-top:1rem;margin-top:2rem}h3{margin:1rem 0 .35rem}p{margin:.25rem 0;overflow-wrap:anywhere}a{color:inherit}@media print{body{background:white}}</style>'+
      '<main><h1>'+esc(titulo)+'</h1>'+contenido+'</main></html>';
  }
  return {detalle:detalle, exportar:exportar, documento:documento, web:web};
})();
