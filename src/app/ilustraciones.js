/* ===== ilustraciones.js — escenas de paisaje dibujadas por ChatGPT (turno 29-nov) con la paleta de Zaino =====
   Cuatro escenas planas de 320×240 (costa, montaña, ciudad, amanecer). Van en línea (sin peticiones externas),
   pesan menos de 1 KB cada una y llevan su <title>. Originales en SVG; aquí solo se quita el envoltorio <svg>.
   ILUS.svg(nombre, {deco, recorte}):
     · deco: true → aria-hidden (cuando el botón ya dice lo mismo con texto); si no, role="img" con su título.
     · recorte: true → llena una caja cuadrada recortando los lados (para las casillas de opción). */
var ILUS = (function(){
  'use strict';
  var E = {
    costa: {t:'Costa con sombrilla y mar', d:'<rect width="320" height="240" fill="#FBF4E6"/><g stroke="#30231F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M0 150h320v90H0z" fill="#4EAAA0"/><path d="M0 170h320v70H0z" fill="#EFC65B"/><circle cx="248" cy="62" r="26" fill="#EFC65B"/><path d="M0 132c34-16 52-16 86 0s52 16 86 0 52-16 86 0 52 16 62 11v27H0z" fill="#4EAAA0"/><path d="M92 176v39" fill="none"/><path d="M62 177c10-16 50-16 60 0" fill="#F47762"/><path d="M62 177c15-7 23-7 30 0m0 0c8-7 15-7 30 0" fill="none"/><path d="M35 214c20-9 54-9 74 0" fill="none"/><path d="M200 177c17-10 40-10 58 0m-31 0v24" fill="none"/><path d="M212 206c10-4 20-4 30 0" fill="none"/></g>'},
    montana: {t:'Montaña con lago y pinos', d:'<rect width="320" height="240" fill="#FBF4E6"/><g stroke="#30231F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M0 150h320v90H0z" fill="#4EAAA0"/><path d="M0 170h320v70H0z" fill="#EFC65B"/><circle cx="248" cy="62" r="26" fill="#EFC65B"/><path d="M36 149l55-55 39 43 24-24 42 36 31-49 57 49z" fill="#754A77"/><path d="M0 132c34-16 52-16 86 0s52 16 86 0 52-16 86 0 52 16 62 11v27H0z" fill="#4EAAA0"/><path d="M78 205l12-27 12 27zm130 0l12-27 12 27z" fill="#30231F"/><path d="M75 192h30m130 0h30" fill="none"/><path d="M200 177c17-10 40-10 58 0m-31 0v24" fill="none"/><path d="M212 206c10-4 20-4 30 0" fill="none"/></g>'},
    ciudad: {t:'Ciudad con cúpula y callejón', d:'<rect width="320" height="240" fill="#FBF4E6"/><g stroke="#30231F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M0 240V86h68v154zm252 0V86h68v154z" fill="#F47762"/><path d="M68 240V110h56v130zm128 0V110h56v130z" fill="#EFC65B"/><path d="M124 240V102h72v138z" fill="#4EAAA0"/><path d="M84 128h24m116 0h24M136 122h48" fill="none"/><path d="M142 102c0-18 36-18 36 0" fill="#754A77"/><path d="M160 84v18" fill="none"/><path d="M148 152h24v46h-24z" fill="#FBF4E6"/><path d="M124 240l36-42 36 42" fill="#FBF4E6"/><path d="M68 240l56-28m128 0 56 28" fill="none"/></g>'},
    amanecer: {t:'Amanecer en la playa', d:'<rect width="320" height="240" fill="#FBF4E6"/><g stroke="#30231F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M0 152h320v88H0z" fill="#EFC65B"/><path d="M0 136h320v30H0z" fill="#4EAAA0"/><path d="M0 0h320v136H0z" fill="#FBF4E6"/><path d="M70 44l24 18 24-18 24 18 24-18 24 18 24-18 24 18 24-18 24 18" fill="none"/><path d="M132 136a28 28 0 0 1 56 0" fill="#F47762"/><path d="M84 194c25-22 55-22 80 0" fill="none"/><path d="M104 193l11-24 18 10m61 15c-25-22-55-22-80 0" fill="none"/><path d="M205 186l18-10 11 24" fill="none"/><path d="M154 204h12" fill="none"/></g>'}
  };
  // El mismo grabado identifica el tipo en la foto y en la ilustración de respaldo.
  var TEMAS = {
    arte:['Arte','#efd5c0','#773924','M6 9h36v30H6z M10 13h28v22H10z M12 31l9-10 6 6 4-4 5 8 M30 18h.1'],
    historia:['Historia','#efcfaa','#743a26','M6 40h36M9 35h30M11 17h26M13 18v17m7-17v17m8-17v17m7-17v17M8 16 24 7l16 9z'],
    cultura:['Cultura','#efdec2','#554127','M24 13v25M5 10c6-1 13 0 19 4 6-4 13-5 19-4v24c-7-1-13 0-19 4-6-4-12-5-19-4z M11 17l8 3m-8 3 8 3m10-6 8-3m-8 9 8-3'],
    naturaleza:['Naturaleza','#dce7cf','#28533f','M4 35l12-18 7 11 9-19 12 26M12 23l4 4 4-4m8-6 4 4 4-4M7 39c6-3 10 2 17 0s10-2 17 0'],
    costa:['Mar y costa','#d4e5e3','#255665','M5 35c4-5 7-5 11 0s7 5 11 0 7-5 11 0l5 2M8 27c4-5 7-5 11 0s7 5 11 0 7-5 11 0M18 18a7 7 0 0 1 14 0'],
    mesa:['Gastronomía','#f4ddbc','#723d27','M10 19h28a14 14 0 0 1-28 0zm-3 19h34M18 14c-5-5 5-6 0-11m10 11c-5-5 5-6 0-11'],
    noche:['Noche y música','#e9ddeb','#503957','M32 6a17 17 0 1 0 10 29A19 19 0 0 1 32 6zM36 17h9m-4.5-4.5v9M34 28h5m-2.5-2.5v5'],
    camino:['Explorar','#e3e7d8','#355345','M24 6v36M6 24h36M14 34l6-14 14-6-6 14z M24 8a16 16 0 1 0 0 32 16 16 0 0 0 0-32z']
  };
  function tema(plan){
    var nombre=(plan.nombre||'').toLowerCase();
    if(plan.tipo==='cultura'||plan.tipo==='postal'){
      if(/galer|pinacotec|pintur|arte|uffizi|fresc|escultur/.test(nombre)) return 'arte';
      if(/bibliotec|mercad|tradici|barrio|artesan/.test(nombre)) return 'cultura';
      if(/castill|palaci|ruina|romano|arqueol|catedral|duomo|muralla|torre|hist[oó]r/.test(nombre)) return 'historia';
    }
    return {cultura:'cultura', naturaleza:'naturaleza', aventura:'naturaleza', bienestar:'naturaleza', playa:'costa', agua:'costa', gastronomia:'mesa', fiesta:'noche', musica:'noche', compras:'cultura'}[plan.tipo]||'camino';
  }
  function sello(tipo){
    var t=TEMAS[tipo];
    return '<span class="sello-tema" data-tema="'+tipo+'"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="'+t[3]+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'+t[0]+'</span>';
  }
  function grabado(tipo){
    var t=TEMAS[tipo], tinta=t[2];
    return '<svg viewBox="0 0 600 390" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="'+t[1]+'" d="M0 0h600v390H0z"/>'+
      '<path d="M20 20h560v350H20z M30 30h540v330H30z" fill="none" stroke="'+tinta+'" stroke-opacity=".35"/>'+
      '<circle cx="300" cy="195" r="125" fill="#fff7e6" stroke="'+tinta+'" stroke-width="2"/>'+
      '<path d="M94 195h55m302 0h55M120 179v32m360-32v32M300 43v18m0 268v18" stroke="'+tinta+'" stroke-width="2"/>'+
      '<path transform="translate(204 99) scale(4)" d="'+t[3]+'" fill="none" stroke="'+tinta+'" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  var n = 0;
  function svg(nombre, o){
    o = o || {}; var e = E[nombre]; if(!e) return ''; n++;
    var id = 'ilus-' + nombre + '-' + n;
    var acc = o.deco ? 'aria-hidden="true" focusable="false"' : 'role="img" aria-labelledby="' + id + '"';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240" preserveAspectRatio="xMidYMid ' + (o.recorte ? 'slice' : 'meet') + '" ' + acc + '>' +
      '<title id="' + id + '">' + e.t + '</title>' + e.d + '</svg>';
  }
  function titulo(nombre){ return E[nombre] ? E[nombre].t : ''; }
  return {svg: svg, titulo: titulo, nombres: Object.keys(E), tema:tema, sello:sello, grabado:grabado};
})();
