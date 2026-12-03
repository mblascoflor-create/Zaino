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
    camino:['Explorar','#e3e7d8','#355345','M24 6v36M6 24h36M14 34l6-14 14-6-6 14z M24 8a16 16 0 1 0 0 32 16 16 0 0 0 0-32z'],
    tren:['Tren','#e4e6d9','#3a5368','M13 29V11q0-5 5-5h12q5 0 5 5v18q0 5-5 5H18q-5 0-5-5zm0-8h22M19 11h10M16 42l5-8m11 8-5-8m-8 4h10M19 27h.1m9.9 0h.1'],
    equipaje:['Equipaje','#efdfc4','#664839','M14 15h20v25H14a4 4 0 0 1-4-4V19a4 4 0 0 1 4-4z M34 15a4 4 0 0 1 4 4v17a4 4 0 0 1-4 4 M20 15V9h8v6m-11 0v25m14-25v25'],
    pausa:['Tiempo libre','#dce8df','#375955','M15 36h18M24 36V21m0 7c-8 0-13-5-13-12 8 0 13 5 13 12zm0-7c0-7 5-12 13-12 0 7-5 12-13 12z']
  };
  function tema(plan){
    var nombre=(plan.nombre||'').toLowerCase();
    if(plan.tipo==='cultura'||plan.tipo==='postal'){
      if(/galer|pinacotec|pintur|arte|uffizi|bargello|fresc|escultur|mosaico/.test(nombre)) return 'arte';
      if(/bibliotec|mercad|tradici|barrio|artesan/.test(nombre)) return 'cultura';
      if(/castill|palaci|ruina|romano|arqueol|catedral|duomo|muralla|torre|hist[oó]r|p[oó]rtic/.test(nombre)) return 'historia';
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
  // Los motivos pertenecen a la edición de cada destino. La Z y el marco se comparten.
  var LUGARES = {
    neptuno: {
      titulo:'Fuente de Neptuno · Bolonia', papel:'#ecd9bf', color:'#818f7c',
      dibujo:'<path d="M37 143V75h40v68m9 0V52h32v91m89 0V80h68v63M49 89h18m31-19h9m120 25h34m-34 13h34" fill="#ca987b" opacity=".8"/><path d="M150 140v-17h37v17m-53 4h69v12h-69z" fill="#d2a581"/><path d="M165 122l1-23-8-15 2-17 9-6 10 5 1 13 13 2 6-14 3 2-4 19-17 3-2 12 7 19h-7l-6-15-3 15zm-6-47-10 7-11-3-7 5m81-49v90m-9-89v13l9 8 9-8V36" fill="var(--m-color)"/><circle cx="170" cy="55" r="8" fill="var(--m-color)"/><path d="M71 150q17-13 46 2l12 9m105-11q-17-13-46 2l-12 9" fill="none" stroke="#719eab"/><ellipse cx="160" cy="166" rx="96" ry="15" fill="#93b3b0"/><path d="M64 166q96 22 192 0v7q-94 22-192 0z" fill="#ccb190"/>'
    },
    finestrella: {
      titulo:'Canal de las Moline · Bolonia', papel:'#f0ddbd', color:'#a65f4b',
      dibujo:'<path d="M69 165V48h43l30 17 26-8 29 10 29-19h24v117Z" fill="#f3e5c4"/><path d="M68 165V57l70 20 1 68-30 20zm182 0V56l-65 21v68l27 20z" fill="#bd7860"/><path d="M124 166l33-35h15l37 35zm38-31v-29q0-12 13-12q12 0 12 12v39z" fill="#80a6a6"/><path d="M85 81v16l11 3V87zm23 10v17l11 3V96zm126-8v16l-11 3V87zm-23 10v16l-10 3V96z" fill="#f2d5a5"/><path d="M57 170V62q0-20 21-20h164q21 0 21 20v108H57zM49 172h222v12H49z" fill="none" stroke="var(--m-color)" stroke-width="8"/><path d="M133 158h25m13-3h12m-27 9h43" fill="none" stroke="#ede2c6"/>'
    },
    pitti: {
      titulo:'Palazzo Pitti y Boboli · Florencia', papel:'#ebdfc6', color:'#bd936a',
      dibujo:'<path d="M37 154q26-66 72-33t87-15 87 27v45H37z" fill="#8f9b74"/><path d="M58 144V79l102-21 102 21v65zm0-27h204m-204-19h204" fill="var(--m-color)"/><path d="M68 131v-8a7 7 0 0 1 14 0v8m14 0v-8a7 7 0 0 1 14 0v8m18 0v-8a7 7 0 0 1 14 0v8m8 13v-19a10 10 0 0 1 20 0v19m11-13v-8a7 7 0 0 1 14 0v8m18 0v-8a7 7 0 0 1 14 0v8m13 0v-8a7 7 0 0 1 14 0v8" fill="#e9d8b8"/><path d="M72 91h11m11-4h13m19-8h14m14-4h12m13 4h14m22 8h13m12 4h11m-175 14h12m17-1h12m17 0h12m16 0h12m15 0h12m17 0h12m16 0h12" fill="none"/><path d="M30 170q22-23 52-13h34m174 13q-22-23-52-13h-34M107 183l53-36 53 36" fill="none" stroke="#557865"/><path d="M46 164v-21m-9 13 9-31 9 31zm239 8v-21m-9 13 9-31 9 31z" fill="#67816d"/>'
    },
    botticelli: {
      titulo:'La concha de Botticelli · Florencia', papel:'#e8e8d5', color:'#d28670',
      dibujo:'<path d="M37 68q49-25 110 0t136 0M33 87q43-22 115 0t139 0M32 151q45-19 116 0t140 0M34 170q52-19 117 0t135 0" fill="none" opacity=".34"/><path d="M151 152C113 138 75 119 74 94q4-13 18-11 0-17 20-16 7-16 25-11 12-10 23-5 15-6 28 5 18-3 24 11 19 0 20 16 15-1 16 13-5 28-76 56l-2 12h-17z" fill="#f3c3a9"/><path d="m160 153-71-60m72 61L111 76m51 78-27-86m28 86-3-93m4 93 23-86m-21 85 43-77m-43 77 63-59" fill="none"/><path d="M58 106l3 6 6 3-6 3-3 6-3-6-6-3 6-3zm200-43 3 6 6 3-6 3-3 6-3-6-6-3 6-3z" fill="var(--m-color)"/>'
    },
    porticos: {
      titulo:'Pórticos de Bolonia', papel:'#f3dfc5', color:'#c76e51',
      dibujo:'<path d="M50 156V63h220v93M50 75h220M60 155V91h200v65" fill="var(--m-color)"/><path d="M68 156v-32a26 26 0 0 1 52 0v32m14 0v-32a26 26 0 0 1 52 0v32m14 0v-32a26 26 0 0 1 52 0v32" fill="#fff1d7"/><path d="M78 156v-31a16 16 0 1 1 32 0v31m34 0v-31a16 16 0 1 1 32 0v31m34 0v-31a16 16 0 1 1 32 0v31" fill="#dca684"/><path d="M40 157h240M42 166h236M77 179h166M90 69v9m67-9v9m70-9v9M66 51h190M81 43h156" fill="none"/><path d="m70 157 6 11m48-11 3 11m40-11v11m43-11-3 11m46-11-6 11" fill="none"/>'
    },
    archiginnasio: {
      titulo:'Libros del Archiginnasio · Bolonia', papel:'#dfdfd1', color:'#ab684e',
      dibujo:'<path d="M59 155h202v15H59z" fill="#a96c54"/><path d="M74 68h31v86H74z" fill="#c68563"/><path d="M105 54h33v100h-33z" fill="#e1ae70"/><path d="M138 70h30v84h-30z" fill="#789789"/><path d="m171 84 26-9 24 79h-30z" fill="#c87d6d"/><path d="M225 64h21v90h-21z" fill="#efcf98"/><path d="M81 81h17m-17 62h17m13-74h20m-20 66h20m14-53h15m-15 58h15m21-40 19-6m-9 57 17-6m19-64h13m-13 56h13" fill="none"/><path d="m122 89 6 7-6 7-6-7zm31 14 5 6-5 6-5-6z" fill="#fff1d7"/>'
    },
    pasta: {
      titulo:'Pasta fresca de Bolonia', papel:'#efe2c8', color:'#cb7454',
      dibujo:'<ellipse cx="158" cy="106" rx="96" ry="62" fill="#f9edcd"/><ellipse cx="158" cy="106" rx="73" ry="45" fill="#e3ad74"/><path d="M119 77q-35 33 28 31t28 25m-31-54q-35 28 26 26t28 22m-26-52q-34 25 27 24t23 17m-107-15q8 24 38 25t27 12" fill="none" stroke-width="5"/><path d="M255 57v109m-7-109v26q7 13 14 0V57M54 56l-8 43h14V56m-1 42v69" fill="none"/><path d="M102 57q14-14 22-4-10 6-22 4zm78 85q19-16 28-3-14 7-28 3z" fill="#64846d"/>'
    },
    firenze: {
      titulo:'La cúpula del Duomo · Florencia', papel:'#eedec9', color:'#c16d58',
      dibujo:'<path d="M38 157h244M53 156v-30h35v-17h28v47m89 0v-30h27v-19h23v49" fill="#d5aa86"/><path d="M114 156V107h96v49M117 106q4-44 45-68 41 24 45 68zM154 45V31l8-8 8 8v14" fill="var(--m-color)"/><path d="M124 106q10-47 38-68 28 21 38 68m-59 0q1-42 21-68 20 26 21 68m-69 14h96m-96 14h96" fill="none"/><path d="M129 141h13v15h-13zm25 0h15v15h-15zm27 0h13v15h-13z" fill="#fff0d6"/><path d="M67 169h186M82 179h156" fill="none" opacity=".5"/>'
    },
    canal: {
      titulo:'Canal de Venecia', papel:'#dce7df', color:'#a96a5b',
      dibujo:'<path d="M28 148q56-30 129-13t135 7v40H28z" fill="#8db3aa"/><path d="M46 135V71l31-19 33 19v70zm164 3V60h60v76zM25 144V94h21v48m224-12v-28h27v50" fill="#d89174"/><path d="M85 144h19q57-71 115 0h22l-15-17q-62-78-122-7z" fill="#f5e5c4"/><path d="M59 95h9v16h-9zm23 0h9v16h-9zm142-15h10v20h-10zm20 0h10v20h-10z" fill="#354d5a"/><path d="M126 154q41 13 85 0l-14 13h-54zm68 1 12-23m-56 22 17-16" fill="var(--m-color)"/><path d="M44 166h55m130 4h41m-175 8h90" fill="none" opacity=".55"/>'
    },
    coliseo: {
      titulo:'Arcos del Coliseo · Roma', papel:'#f2e4cc', color:'#c5805f',
      dibujo:'<path d="M51 148V88l26-17 22 3V55l50-6 34 8 35 33 38 7v50l-83 20z" fill="#cc8c67"/><path d="M51 104q59-29 122-12l83 21M51 126q59-25 122-14l83 18m-83-70v107M54 148q56-26 119-10l82-2" fill="none"/><path d="M66 122v-10a7 7 0 0 1 14 0v5m12-5v-10a8 8 0 1 1 16 0v7m16-3V94a8 8 0 1 1 16 0v11m11 1V95a8 8 0 1 1 16 0v11m19 4v-9a7 7 0 0 1 14 0v13m14 3v-8a7 7 0 0 1 14 0v11m12 3v-6a5 5 0 0 1 10 0v9m-84 19v-14a8 8 0 0 0-16 0v12m-12-3v-10a8 8 0 0 0-16 0v11m-14-1v-8a8 8 0 0 0-16 0v11" fill="#f6e4c8"/><path d="M36 177h247M57 184h191" fill="none" opacity=".55"/>'
    },
    pompeya: {
      titulo:'Pompeya bajo el Vesubio', papel:'#ece2cb', color:'#ad7256',
      dibujo:'<path d="M27 115 85 94l47-49 32 10 21-10 44 43 63 32Z" fill="#a4ac90"/><path d="m118 59 14-14 32 10 21-10 18 18-25-3-15 12-13-13z" fill="#f5ebd0"/><path d="M54 167v-52h16v52m22 0v-61h18v61m24 0v-54h18v54m24 0v-38h17v38m24 0v-54h17v54m22 0v-38h16v38M43 168h242M47 176h227" fill="var(--m-color)"/><path d="M59 125v31m39-38v38m42-32v32m83-33v33m38-18v18" fill="none" opacity=".7"/>'
    },
    etna: {
      titulo:'Coladas del Etna · Sicilia', papel:'#e6ddd0', color:'#b96d58',
      dibujo:'<path d="M27 157q48-12 73-36l49-41 21 4 22-7 54 46 50 31v27H27z" fill="#667678"/><path d="m111 113 38-33 21 4 22-7 31 27-27-2-9 8-20-13-24 12-12-6z" fill="#e8dcc5"/><path d="M163 73q-15-19 10-28 16-6-1-15m9 44q13-15 0-19m-31 31-40 56-46 17m100-65 28 32-19 16 41 20m-12-69 18 25 34 24" fill="none"/><path d="M25 177q48-17 94-7t90 0 86-5v20H25z" fill="var(--m-color)"/><path d="M81 175h35m69 3h43m-79-28h20" fill="none" opacity=".7"/>'
    },
    dolomitas: {
      titulo:'Tre Cime · Dolomitas', papel:'#dce7df', color:'#83998a',
      dibujo:'<path d="M26 160 60 123l21-4 19-66 16-11 14 15 3 28 18 15 15-57 14-8 15 13 2 58 16-36 19-12 10 13 9 51 24 6 18 30z" fill="#c5c6ae"/><path d="M99 54l2 72 22-48 5-23m38-12 3 87 18-25 7-57m30 19 3 56 13-22 2-31M80 119l11 11m60-30 6 24m39-17-1 23" fill="none"/><path d="M24 161q45-24 101-12 65 15 171 6v30H24z" fill="var(--m-color)"/><path d="M153 184q38-21 9-27m-107 8 7-16 8 16m183 7 9-22 10 22" fill="none"/>'
    },
    polignano: {
      titulo:'Lama Monachile · Polignano a Mare', papel:'#e7eadc', color:'#be8765',
      dibujo:'<path d="M25 107q51 12 93 26t66-14 111-17v83H25z" fill="#82aca9"/><path d="M23 76h65l32 24 30 55-32 31H24zm273 3-64-4-29 29-34 46 4 36h123z" fill="#ccaa80"/><path d="M30 74V54h25v20m1 4V46h22v35m4 1V58h19v33m130-10V49h23v31m1 0V59h25v22" fill="#fbefd3"/><path d="M108 103h104v11h-8q-8-19-17 0h-34q-10-19-22 0h-23z" fill="#ead5ad"/><path d="m45 97 30 18m-44-1 36 23m27-9 27 28m105-38 44-14m-54 35 60-14m-46 29 40-9m-133 19h35m-39 9h43m-31 8h21" fill="none" opacity=".65"/>'
    },
    trulli: {
      titulo:'Tejados de Alberobello · Puglia', papel:'#e9e7d2', color:'#818c85',
      dibujo:'<path d="M41 160v-46h66v46m11 0V90h84v70m10 0v-45h64v45" fill="#f8edd3"/><path d="m32 115 42-64 42 64zm75-24 53-75 53 75zm95 25 42-61 43 61z" fill="var(--m-color)"/><path d="M47 94h53m-43-15h33m-49 27h66m16-32h74m-60-17h47m-37-15h25m-58 41h93m6 22h66m-52-16h38" fill="none"/><path d="M64 159v-24a10 10 0 0 1 20 0v24m59 0v-35a17 17 0 0 1 34 0v35m57 0v-24a10 10 0 0 1 20 0v24" fill="#ba835d"/><path d="M30 163h260m-241 11h222" fill="none" opacity=".6"/>'
    },
    matera: {
      titulo:'Los Sassi de Matera', papel:'#f1e2c7', color:'#c49c71',
      dibujo:'<path d="M26 153q61-2 109-40t158-53v124H26z" fill="#b5ac91"/><path d="M44 163v-25l22-12 24 12v25zm46-11v-34l25-14 25 14v34zm50-12v-38l26-17 28 17v38zm48-21V80l24-14 29 14v39zm51-18V71l21-17 21 17v30z" fill="#e1c4a0"/><path d="M209 72V49h17v17m-15-17 7-13 9 13M60 162v-12a7 7 0 0 1 14 0v12m32-11v-17a9 9 0 0 1 18 0v17m28-13v-16a9 9 0 0 1 18 0v16m31-19v-16a9 9 0 0 1 18 0v16m32-19V84h13v16" fill="var(--m-color)"/><path d="M31 180q62-20 107-1m60-31q41-19 94-25" fill="none" opacity=".55"/>'
    },
    mosaico: {
      titulo:'Mosaicos de Rávena', papel:'#e6e5cb', color:'#a19850',
      dibujo:'<path d="M51 161V82l109-45 109 45v79z" fill="#a7a678"/><path d="M71 155V91l89-39 89 39v64z" fill="#586f71"/><path d="M160 66l12 23 25 3-18 17 4 26-23-12-23 12 5-26-20-17 26-3z" fill="#ecc879"/><path d="m102 103 7 12 14 2-10 10 2 14-13-7-12 7 2-14-9-10 13-2zm116 0 6 12 14 2-10 10 2 14-12-7-13 7 2-14-9-10 13-2z" fill="#f4d893"/><path d="M58 151h204m-195-58-10-6m20 1-7-10m23 2-5-10m22 3-5-10m23 2-3-10m20 3-2-11m30 7 3-12m15 17 4-10m14 18 6-9m14 19 6-9m13 19 9-7" fill="none" stroke="#f4ead0"/>'
    },
    escultura: {
      titulo:'Escultura del Bargello · Florencia', papel:'#ece5d2', color:'#b2927c',
      dibujo:'<path d="M58 166V83l27-23 26 23v83m98 0V83l27-23 26 23v83" fill="#dabb9a" opacity=".55"/><path d="M151 80q-6-17 5-27t25 0q8 8 2 24l-8 13 9 14 25 12 13 23-32 12h-56l-32-12 15-23 29-13 12-17z" fill="#e0c3a4"/><path d="M156 84q12 11 20 5m-29 13q18 17 36 1m-47 26 17-5m25 11 20-9m-79 20 24 5" fill="none"/><path d="M125 151h71v13h-71zm-13 13h97v12h-97z" fill="var(--m-color)"/>'
    },
    pizza: {
      titulo:'Pizza napolitana · Nápoles', papel:'#efe1c9', color:'#ba634d',
      dibujo:'<ellipse cx="158" cy="112" rx="92" ry="64" fill="#e2aa68"/><ellipse cx="158" cy="112" rx="78" ry="51" fill="var(--m-color)"/><path d="M101 104q11-20 27-7t-1 24q-20 11-27-5zm55-22q15-9 29 5t-3 16q-20 6-27-7zm33 40q16-10 25 2t-1 18q-19 7-24-5zm-49 12q14-10 25-3t-3 15q-16 8-23-3z" fill="#f4dbad"/><path d="M136 84q-17 3-13-12 15 1 13 12zm24 42q-15 0-12-13 15-1 12 13zm44-20q-4-15 13-17 0 12-13 17zm-65 44q-16-3-2-16 7 9 2 16z" fill="#567f66"/><path d="M55 170h206m-182 9h160" fill="none" opacity=".55"/>'
    },
    vinilo: {
      titulo:'Noches de música · Bolonia', papel:'#d9e3df', color:'#cd7d64',
      dibujo:'<path d="M62 167V92h29V60h24v107m99 0V98h19V74h24v93m-203 0h215" fill="#97a6a2"/><circle cx="160" cy="108" r="63" fill="#243d55"/><g fill="none" stroke="#90acba"><circle cx="160" cy="108" r="53"/><circle cx="160" cy="108" r="43"/><circle cx="160" cy="108" r="32"/></g><circle cx="160" cy="108" r="20" fill="var(--m-color)"/><circle cx="160" cy="108" r="3" fill="#f6e5c4"/><path d="m205 49-18 17m40-10-25 16M91 125l-22 8m28 6-17 18" fill="none"/>'
    },
    sendero: {
      titulo:'Sendero de los Dioses · Amalfi', papel:'#e4e6d3', color:'#829985',
      dibujo:'<path d="M25 121q81-32 119-8t153-15v87H25z" fill="#89adab"/><path d="M23 171V72l33-28 23 25 31-23 26 55 37 23 15 39 106 21H23z" fill="var(--m-color)"/><path d="M31 126q67-48 109-21M41 142q67-48 119-21M36 157q89-46 135-24m24 22h52m-30 13h62" fill="none" opacity=".5"/><path d="M36 150q39-29 66-29t10-18q-13-10 23-22" fill="none" stroke="#f6e6c6" stroke-width="4"/><path d="M174 146v-16h12v13m-2 2v-20h15v16m0 1v-12h14v11" fill="#ead5ad"/>'
    }
  };
  var POR_PLAN = {
    uffizi:'botticelli', bargello:'escultura', 'duomo-florencia':'firenze', 'palazzo-vecchio':'firenze', 'pitti-boboli':'pitti',
    'san-luca':'porticos', 'torre-asinelli':'porticos', 'santo-stefano':'porticos', 'zamboni-universidad':'archiginnasio',
    'plaza-maggiore':'neptuno', finestrella:'finestrella',
    archiginnasio:'archiginnasio', quadrilatero:'pasta', 'osterie-bolonia':'pasta', 'clase-pasta':'pasta', 'bolo-musica':'vinilo',
    'ravena-mosaicos':'mosaico', 'gran-canal-vaporetto':'canal', 'traghetto-gran-canal':'canal',
    'coliseo-foro':'coliseo', pompeya:'pompeya', vesubio:'pompeya', 'pizza-sfogliatella':'pizza',
    etna:'etna', 'tre-cime':'dolomitas', 'polignano-grutas-barco':'polignano',
    'polignano-atardecer':'polignano', 'alberobello-trulli':'trulli', 'sasso-caveoso':'matera', 'sentiero-degli-dei':'sendero',
    'sasso-barisano':'matera', 'casa-grotta':'matera', 'chiese-rupestri':'matera', 'noche-sassi':'matera'
  };
  function motivo(plan){ return POR_PLAN[plan.id] || null; }
  function motivoTitulo(id){ return LUGARES[id] ? LUGARES[id].titulo : ''; }
  var CUADROS = {
    porticos:['porticos','Pórticos de Bolonia'],
    archiginnasio:['porticos','Pórticos de Bolonia'],
    botticelli:['florencia','Una logia florentina'],
    escultura:['cecchi-bargello','Patio del Bargello','S. Cecchi',338443],
    firenze:['florencia','Una logia florentina'],
    dolomitas:['sargent-dolomitas','Valle de los Dolomitas','John Singer Sargent',12150],
    polignano:['polignano','Lama Monachile · Polignano a Mare'],
    canal:['canaletto-rialto','El Gran Canal hacia Rialto','Canaletto',438100],
    coliseo:['piranesi-coliseo','Vista del Coliseo','Giovanni Battista Piranesi',360270]
  };
  function cuadro(id){
    var c=CUADROS[id];
    return c ? {src:'fotos/arte-it/'+c[0]+'.webp', titulo:c[1], autor:c[2],
      fuente:c[3]?'https://www.metmuseum.org/art/collection/search/'+c[3]:null} : null;
  }
  function lugar(id){
    var m=LUGARES[id]; if(!m) return '';
    return '<svg class="grabado-lugar" data-motivo="'+id+'" viewBox="0 0 320 210" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" style="--m-color:'+m.color+'">'+
      '<rect width="320" height="210" fill="'+m.papel+'"/><path d="M15 15h290v180H15z" fill="none" stroke="#193957" stroke-opacity=".28"/>'+
      '<circle cx="261" cy="48" r="13" fill="#fa866c" opacity=".7"/>'+
      '<g stroke="#263e4d" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+m.dibujo+'</g></svg>';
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
  return {svg: svg, titulo: titulo, nombres: Object.keys(E), tema:tema, sello:sello, grabado:grabado,
    motivo:motivo, motivoTitulo:motivoTitulo, lugar:lugar, cuadro:cuadro};
})();
