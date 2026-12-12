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
  // Enlaces de búsqueda y de destino comprobados (3 dic 2026): páginas de ciudad de Civitatis que existen y búsqueda de Tripadvisor
  var CIVITATIS_OK = ["florencia", "siena", "san-gimignano", "pisa", "lucca", "arezzo", "volterra", "roma", "ciudad-del-vaticano", "ostia-antica", "frascati", "tivoli", "napoles", "pompeya", "capri", "procida", "ischia", "caserta", "pozzuoli", "agerola", "positano", "amalfi", "furore", "praiano", "salerno", "ravello", "atrani", "sorrento", "minori", "cetara", "vietri-sul-mare", "paestum", "venecia", "burano", "padua", "verona", "vicenza", "valdobbiadene", "treviso", "chioggia", "sirmione", "palermo", "monreale", "mondello", "cefalu", "san-vito-lo-capo", "favignana", "etna", "catania", "taormina", "motta-camastra", "siracusa", "noto", "agrigento", "aci-trezza", "ragusa", "erice", "marsala", "cagliari", "villasimius", "stintino", "cala-gonone", "palau", "pula", "chia", "bosa", "dorgali", "bolzano", "bari", "monopoli", "alberobello", "ostuni", "lecce", "otranto", "nardo", "gallipoli", "trani", "andria", "locorotondo", "martina-franca", "cisternino", "cinque-terre", "monterosso-al-mare", "portovenere", "genova", "camogli", "portofino", "la-spezia", "lerici", "rapallo", "perugia", "asis", "orvieto", "gubbio", "terni", "montefalco", "norcia", "bolonia", "ravena", "ferrara", "modena", "maranello", "parma", "rimini", "san-marino", "turin", "alba", "asti", "como", "menaggio", "malcesine", "stresa", "desenzano-del-garda", "peschiera-del-garda", "castelnuovo-del-garda", "arona", "matera", "castelmezzano", "maratea", "altamura", "gravina-in-puglia", "metaponto", "pietrapertosa", "tropea", "scilla", "diamante", "pentedattilo", "gambarie", "cosenza", "milan", "bergamo", "pavia", "monza", "trieste", "udine", "pescara", "ortona", "l-aquila", "scanno", "chieti", "larino", "isernia", "castel-san-vincenzo", "roccamandolfi", "aosta", "courmayeur", "cogne", "ancona", "portonovo", "numana", "sirolo", "urbino", "ascoli-piceno", "loreto", "trento", "riva-del-garda", "olbia"], CIVITATIS_ZONA = {"toscana": "florencia", "roma": "roma", "napoles": "napoles", "costa-amalfitana": "amalfi", "veneto-venecia": "venecia", "sicilia": "palermo", "cerdena": "cagliari", "dolomitas": "bolzano", "puglia-salento": "lecce", "liguria-cinque-terre": "cinque-terre", "umbria": "perugia", "emilia-romana-gastronomica": "bolonia", "piamonte": "turin", "lagos-del-norte": "como", "basilicata-matera": "matera", "calabria": "tropea", "lombardia-milan": "milan", "friuli-venezia-giulia": "trieste", "abruzos": "pescara", "molise": "isernia", "valle-de-aosta": "aosta", "marcas": "ancona", "trento": "trento"};
  function slug(t){ return String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''); }
  function masEnlaces(a, zonaId, lugar){
    var out=[], donde=(a&&a.donde)||lugar||'';
    var partes=String(donde).split(/ \/ | y |,/).map(slug).filter(Boolean);
    var c=partes.find(function(x){ return CIVITATIS_OK.indexOf(x)>-1; }) || CIVITATIS_ZONA[zonaId];
    var nombre=a ? String(a.nombre).split(/[:(]/)[0].trim() : '';
    if(nombre) out.push({t:'Opiniones y fotos en Tripadvisor', u:'https://www.tripadvisor.es/Search?q='+encodeURIComponent(nombre+' '+String(donde).split(' / ')[0])});
    if(c) out.push({t:'Visitas y excursiones en Civitatis', u:'https://www.civitatis.com/es/'+c+'/'});
    return out;
  }
  var DUR={'1h':'una hora','2h':'un par de horas',medio_dia:'medio día',dia_completo:'día entero'}, COSTE={gratis:'gratis',bajo:'barato',medio:'precio medio',alto:'caro'};
  function exportar(Z, plan, formatoDia){
    var actividades = Object.fromEntries(Z.actividades.map(function(a){ return [a.id, detalle(a)]; }));
    var ruta = (plan.tramos||[]).map(function(t){ return t.nombre; }).join(' → ') || Z.corto;
    var lineas = [ruta+' · '+plan.dias.length+' días', 'Horas de la agenda orientativas. Confirma los horarios y las tarifas en las webs oficiales.'];
    var dormir=(plan.ruta||[]).filter(function(r){ return r.desde<plan.dias.length; }).map(function(r){ var h=Math.min(r.hasta,plan.dias.length-1); return r.nombre+' (noche'+(h>r.desde?'s '+r.desde+'–'+h:' '+r.desde)+')'; });
    if(dormir.length) lineas.push('Dónde dormís: '+dormir.join(' → '));
    var reservar=[];
    plan.dias.forEach(function(d){ d.slots.forEach(function(s){ var a=s.ref&&actividades[s.ref]; if(a&&a.reserva&&reservar.indexOf('Día '+d.n+': '+s.nombre)<0) reservar.push('Día '+d.n+': '+s.nombre); }); });
    if(reservar.length) lineas.push('Reservar antes: '+reservar.join(' · '));
    plan.dias.forEach(function(d){
      var cr=ENG.cronograma(Z,plan,d);
      lineas.push('', 'Día '+d.n+(d.fecha?' · '+formatoDia(d.fecha):'')+' · '+d.titulo);
      d.slots.forEach(function(s,i){
        var a=actividades[s.ref], o=cr.slots[i]||{}, tren=s.tren;
        var hora=o.salida ? 'Salida '+o.salida+(o.hora?' · '+o.hora:'') : o.hora || o.etiqueta;
        lineas.push('• '+(hora?hora+' · ':'')+s.nombre);
        var descripcion=(a&&a.descripcion)||s.descripcion;
        if(descripcion) lineas.push('  '+descripcion);
        if(a&&a.detalle) lineas.push('  '+a.detalle);
        if(a&&a.donde) lineas.push('  Lugar: '+a.donde);
        if(s.de||s.por_que) lineas.push('  Por qué está: '+[s.de?'plan de '+s.de:'', s.por_que].filter(Boolean).join(' · '));
        if(a){
          var ficha=[DUR[a.duracion]?'Duración: '+DUR[a.duracion]:'', COSTE[a.coste]?'Coste: '+COSTE[a.coste]:'', a.reserva?'Hay que reservar antes':'', a.coche?'Mejor con coche':''].filter(Boolean);
          if(ficha.length) lineas.push('  '+ficha.join(' · '));
          var pr=a.precio;
          if(pr&&pr.calidad==='verificado'&&Number.isFinite(pr.min)) lineas.push('  Precio: '+(pr.min===pr.max?pr.min:pr.min+'–'+pr.max)+' € ('+(pr.concepto?String(pr.concepto).split(' / ')[0]:'tarifa oficial')+')'+(pr.comprobado?' · comprobado el '+pr.comprobado:'')+(web(pr.fuente)?' · '+web(pr.fuente):''));
        }
        if(s.descripcion&&!(a&&a.descripcion)&&s.k==='comida'&&s.donde) lineas.push('  Dónde: '+s.donde);
        if(a&&a.consejo) lineas.push('  Antes de ir: '+a.consejo);
        if(a&&a.consejoGuia&&a.consejoGuia!==a.consejo) lineas.push('  Consejo: '+a.consejoGuia);
        if(s.notaGrupo) lineas.push('  Nota del grupo: '+s.notaGrupo);
        if(tren&&(tren.desde||tren.hasta)) lineas.push('  Estaciones: '+(tren.desde||'')+' → '+(tren.hasta||''));
        var oficial=web(tren&&tren.consulta)||web(a&&(a.enlace_tipo==='oficial'||a.enlace_tipo==='reserva')&&a.enlace);
        if(oficial) lineas.push('  Web oficial y tarifas: '+oficial+(a&&a.verificado_en?' (enlace comprobado el '+a.verificado_en+')':''));
        (a&&a.tours||[]).slice(0,2).forEach(function(tr){ if(web(tr[2])) lineas.push('  Visita guiada opcional: '+tr[1]+(tr[3]?' ('+tr[3]+')':'')+' · '+web(tr[2])); });
        var mapa=web(a&&a.maps)||web(s.maps);
        if(mapa) lineas.push('  Cómo llegar: '+mapa);
        if(a) masEnlaces(a, Z.id).forEach(function(e){ lineas.push('  '+e.t+': '+e.u); });
        (a&&a.paradas||[]).forEach(function(p){ lineas.push('  ↳ '+p.nombre+(p.nota?' · '+p.nota:'')+(web(p.maps)?' · '+web(p.maps):'')); });
        if(o.tramo&&web(o.tramo.maps)) lineas.push('  Trayecto desde la parada anterior: '+web(o.tramo.maps));
      });
      if(cr.regreso&&web(cr.regreso.maps)) lineas.push('  Vuelta al alojamiento: '+web(cr.regreso.maps));
    });
    return lineas.join('\n');
  }
  function documento(texto, ilustraciones){
    function esc(s){ return s.replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
    function enlaces(linea){
      return linea.split(/(https:\/\/[^\s]+)/).map(function(fragmento){
        var link=fragmento.startsWith('https://') && web(fragmento);
        return link ? '<a href="'+esc(link)+'" rel="noopener noreferrer" target="_blank">'+esc(fragmento)+'</a>' : esc(fragmento);
      }).join('');
    }
    var lines=texto.split('\n'), titulo=lines.shift(), parada=0;
    var contenido=lines.filter(Boolean).map(function(linea){
      if(linea.startsWith('Día ')) return '<h2>'+esc(linea)+'</h2>';
      if(linea.startsWith('• ')){
        var arte=(ilustraciones||[])[parada++];
        var grabado=arte&&(arte.motivo?ILUS.lugar(arte.motivo):ILUS.grabado(arte.tipo));
        return '<h3>'+(grabado?'<span class="arte" aria-hidden="true">'+grabado+'</span>':'')+esc(linea.slice(2))+'</h3>';
      }
      return '<p>'+enlaces(linea.trim())+'</p>';
    }).join('');
    return '<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(titulo)+' | Zaino</title>'+
      '<style>body{max-width:48rem;margin:auto;padding:2rem 1rem;background:#fcf4e3;color:#193957;font:1rem/1.53 system-ui}h1,h2,h3{font-family:Georgia,serif}h2{border-top:1px solid #c9b9a2;padding-top:1rem;margin-top:2rem}h3{display:flex;align-items:center;gap:.65rem;margin:1rem 0 .35rem}p{margin:.25rem 0;overflow-wrap:anywhere}a{color:inherit}.arte{flex:0 0 3.2rem;display:block;aspect-ratio:1.55;border-radius:.2rem;overflow:hidden}.arte svg{display:block;width:100%;height:100%}@media print{body{background:white}}</style>'+
      '<main><h1>'+esc(titulo)+'</h1>'+contenido+'</main></html>';
  }
  return {detalle:detalle, exportar:exportar, documento:documento, web:web, masEnlaces:masEnlaces};
})();
