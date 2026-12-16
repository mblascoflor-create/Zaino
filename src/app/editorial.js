/* Selección visual para fichas y agenda. La actividad, su hora y sus enlaces llegan del plan. */
function crearEditorial({fotoCiudad,fotosEditorialesZona,fotoExactaPlan,destinosVisual,creditoCuadro,esc}){
  function ciudadDe(lugar){
    if(!lugar) return '';
    var nombre=ENG.norm(lugar);
    return Object.keys(CIUDADES_IT).find(function(id){ return id===lugar || ENG.norm(CIUDADES_IT[id].nombre)===nombre; }) || '';
  }
  function archivo(ref, ciudad, zonaId, tema, usadas){
    var lista=ARTE_IT.map(function(a){
      var exacta=a.refs.includes(ref);
      var local=(ciudad && a.ciudad===ciudad) || (a.zona && a.zona===zonaId);
      var peso=ref ? (exacta?1:0) : (local?(a.temas.includes(tema)?2:1):0);
      return {a:a, peso:peso};
    }).filter(function(o){ return o.peso; }).sort(function(a,b){ return b.peso-a.peso; });
    var obra=lista.find(function(o){ return !usadas.has(o.a.path); });
    if(!obra) return null;
    var a=obra.a;
    usadas.add(a.path);
    return {src:'fotos/arte-it/'+a.path,titulo:a.titulo,autor:a.autor,fuente:a.fuente};
  }
  function obraPreferencia(id){
    var a=ARTE_IT.find(function(obra){ return obra.id===id; });
    return a ? {path:a.path,src:(typeof zainoDemoFotos!=='undefined' && zainoDemoFotos['arte-it/'+a.path]) || 'fotos/arte-it/'+a.path,
      titulo:a.titulo,autor:a.autor,fuente:a.fuente} : null;
  }
  function fotoLibre(fotos, usadas, reservadas){
    var foto=fotos.find(function(f){ return f && !usadas.has(f.src) && !reservadas.has(f.src); });
    if(foto) usadas.add(foto.src);
    return foto||null;
  }
  function tomaExacta(foto, usadas){
    return fotoLibre([foto],usadas,new Set());
  }
  function fotoLocal(lugar, ciudad, Z, usadas, reservadas){
    var id=ciudad || ciudadDe(lugar);
    var nombreCiudad=CIUDADES_IT[id]&&CIUDADES_IT[id].nombre;
    var nombre=nombreSitio(nombreCiudad||lugar);
    var zona=(CIUDADES_IT[id]||{}).zona || Z.id;
    var principal=fotoCiudad(id);
    var lista=fotosEditorialesZona({id:zona}).filter(function(f){ return f.lugar && nombreSitio(f.lugar)===nombre; });
    var foto=fotoLibre([principal].concat(lista),usadas,reservadas);
    return foto ? Object.assign({},foto,{contexto:'Vista de '+(foto.lugar||nombreCiudad||lugar)}) : null;
  }
  function tema(s,a){
    if(a) return ILUS.tema(a);
    if(s.tren) return 'tren';
    if(s.momento==='noche') return /aperitivo|cena|sobremesa|helado/i.test(s.nombre)?'mesa':'noche';
    return {comida:'mesa',libre:'pausa',llegada:'equipaje',vuelta:'equipaje'}[s.k]||'camino';
  }
  function nombreSitio(lugar){
    return ENG.slug(String(lugar||'').split('(')[0]).replace(/^isla-de-/,'').replace(/-centro-historico$/,'');
  }
  function ciudadDeBase(base,zona){
    if(!base) return '';
    return Object.keys(CIUDADES_IT).find(function(id){ var c=CIUDADES_IT[id]; return c.zona===zona && c.base===base.id; })||'';
  }
  function nombreParada(s){
    return String(s.nombre||'').split(' · ').pop();
  }
  function fotoNocheLocal(Z, plan, d, s){
    if(s.momento!=='noche'||s.sol||(s.k!=='libre'&&s.k!=='noche')) return null;
    var nombre=nombreParada(s);
    var abierto=nombre.match(/^(?:Salir|Aperitivo|Paseo de noche) por (.+)$/i);
    var base=(Z.bases||[]).find(function(b){ return b.id===(d.base||plan.base); });
    var punto=s.k==='noche' && (Z.noche||[]).find(function(n){ return n.zona===nombre && (!s.maps||n.maps===s.maps); });
    var lugar=abierto?abierto[1]:(punto&&base&&punto.base===base.id?base.nombre:'');
    if(!lugar) return null;
    var sitio=nombreSitio(lugar);
    var ciudad=base&&sitio===nombreSitio(base.nombre) && ENG.ciudad(ciudadDeBase(base,d.zona||Z.id));
    return fotoCiudad('noche-'+sitio)||(ciudad?fotoCiudad('noche-'+nombreSitio(ciudad.nombre)):null);
  }
  function fotoReferencia(s){
    var nombre=nombreParada(s), ids=[];
    if(s.tren) ids=['reserva-tren'];
    else if(/^(Vuelo a |Vuelta desde )/.test(nombre)&&/\([A-Z]{3}\)/.test(nombre)) ids=['reserva-vuelo','reserva-vuelo-ventana'];
    else if(s.k==='comida'&&(s.libre||s.sugerencia)){
      ids=s.momento==='cena'?['preferencia-cena-grupo','preferencia-cena']:['preferencia-mesa-amigos','preferencia-comida'];
    }else if(s.momento==='noche'){
      if(s.plan==='aperitivo'||/^Aperitivo por /i.test(nombre)) ids=['preferencia-aperitivo-terraza','preferencia-aperitivo-mesa'];
      else if(s.plan==='copas') ids=['preferencia-terraza'];
      else if(s.plan==='fiesta') ids=['preferencia-club','preferencia-club3'];
      else if(/^(cena larga y brindis|sobremesa larga)/i.test(nombre)) ids=['preferencia-cena','preferencia-cena-grupo'];
    }
    return ids.map(fotoCiudad).filter(Boolean).map(function(f){ return Object.assign({},f,{contexto:'Foto de ambiente',referencia:true}); });
  }
  function lamina(tipo, motivo, lugar, clave){
    var n=ENG.hash(String(clave));
    var fondo=['#eddebd','#e7deca','#dae4d6','#e0e7e5','#eed9c8'][n%5];
    var dibujo=motivo ? ILUS.lugar(motivo) : ILUS.grabado(tipo);
    var curvas='<svg class="editorial-curvas" viewBox="0 0 320 130" preserveAspectRatio="none" focusable="false" aria-hidden="true"><path d="M-25 '+(64+n%30)+' Q 110 '+(20+n%25)+' 166 75 T 345 '+(95-n%44)+' M-6 '+(78+n%28)+' Q 118 48 177 89 T 345 '+(100-n%20)+'"/><circle cx="'+(56+n%200)+'" cy="'+(22+n%31)+'" r="13"/></svg>';
    return '<span class="editorial-lamina" style="--lamina:'+fondo+'" aria-hidden="true">'+dibujo+curvas+
      (lugar?'<span class="editorial-lugar-dibujo">'+esc(lugar)+'</span>':'')+'</span>';
  }
  function planVisual(Z, plan){
    var actividades=new Map(Z.actividades.map(function(a){ return [a.id,a]; }));
    var local=plan.dias.map(function(d){
      var ciudad=ENG.ciudad(d.ciudad), base=(Z.bases||[]).find(function(b){ return b.id===(d.base||plan.base); });
      var excursion=d.km&&d.lugar;
      var lugar=excursion || (ciudad||base||{}).nombre || d.lugar || Z.corto;
      return {d:d,ciudad:excursion?ciudadDe(lugar):(ciudad?d.ciudad:ciudadDe(lugar)||ciudadDeBase(base,d.zona||Z.id)),lugar:lugar};
    });
    var fotos=new Set(), obras=new Set();
    var exactas=new Map();
    local.forEach(function(info){ info.d.slots.forEach(function(s){
      var a=actividades.get(s.ref);
      var f=a?fotoExactaPlan(a,info.d.zona||Z.id):(s.ref&&fotoCiudad('plan-'+s.ref));
      if(s.k==='comida'&&!s.libre&&!s.sugerencia) f=f||fotoCiudad('plato-'+ENG.slug(s.nombre));
      f=f||fotoNocheLocal(Z,plan,info.d,s);
      if(f) exactas.set(s,f);
    }); });
    var reservadas=new Set(Array.from(exactas.values(),function(f){ return f.src; }));
    var dias=new Map(), slots=new Map();
    local.forEach(function(info){
      info.d.slots.forEach(function(s){
        var a=actividades.get(s.ref), exacta=exactas.get(s);
        var lugar=a&&a.donde||s.lugar||(exacta&&exacta.lugar)||info.lugar;
        var ciudad=ciudadDe(lugar);
        var tipo=tema(s,a), motivo=a&&ILUS.motivo(a);
        var cuadro=a ? archivo(a.id,ciudad,Z.id,tipo,obras) : null;
        var foto=tomaExacta(exacta,fotos)||fotoLibre(fotoReferencia(s),fotos,reservadas);
        slots.set(s,{foto:foto,cuadro:cuadro,tipo:tipo,motivo:motivo,lugar:lugar,
          grabado:lamina(tipo,motivo,lugar,info.d.n+'-'+s.nombre)});
      });
    });
    local.forEach(function(info){
      var foto=fotoLocal(info.lugar,info.ciudad,Z,fotos,reservadas);
      var cuadro=archivo(null,info.ciudad,Z.id,'camino',obras);
      dias.set(info.d,{foto:foto,cuadro:cuadro,lugar:info.lugar,
        grabado:lamina('camino',null,info.lugar,info.d.n+'-'+info.lugar)});
    });
    slots.forEach(function(arte,s){
      var paseo=s.k==='libre' && /paseo|[uú]ltima vuelta|d[ií]a sin plan/i.test(s.nombre);
      var visita=s.k==='act' && ['cultura','historia','camino'].includes(arte.tipo);
      if(!arte.foto && !arte.cuadro && s.momento!=='noche' && (visita||paseo)){
        arte.foto=fotoLocal(arte.lugar,ciudadDe(arte.lugar),Z,fotos,reservadas);
      }
    });
    return {dias:dias,slots:slots,
      extra:function(a){
        var ciudad=ciudadDe(a.donde), tipo=tema({},a), motivo=ILUS.motivo(a);
        return {foto:tomaExacta(fotoExactaPlan(a,Z.id),fotos),cuadro:archivo(a.id,ciudad,Z.id,tipo,obras),
          tipo:tipo,motivo:motivo,lugar:a.donde,grabado:lamina(tipo,motivo,a.donde,a.id)};
      }
    };
  }
  function incrustar(src){
    if(src.startsWith('data:image/')) return Promise.resolve(src);
    return fetch(src).then(function(res){
      if(!res.ok) throw new Error('Imagen no disponible');
      return res.blob();
    }).then(function(blob){
      if(!['image/jpeg','image/webp','image/png','image/avif'].includes(blob.type)) return '';
      return new Promise(function(resolve,reject){
        var lector=new FileReader();
        lector.onload=function(){ resolve(lector.result); };
        lector.onerror=reject;
        lector.readAsDataURL(blob);
      });
    }).catch(function(){ return ''; });
  }
  async function mediaDocumento(visual){
    var foto=visual.foto, obra=visual.cuadro;
    var urls=await Promise.all([foto?incrustar(foto.src):'',obra?incrustar(obra.src):'']);
    var srcFoto=urls[0], srcObra=urls[1];
    if(!srcFoto&&!srcObra) return '<div class="archivo-lamina">'+visual.grabado+'</div>';
    return '<figure class="archivo-media">'+
      (srcFoto?'<img src="'+esc(srcFoto)+'" alt="'+esc(foto.alt)+'">':'')+
      (srcObra?'<img class="archivo-obra" src="'+esc(srcObra)+'" alt="'+esc(obra.titulo)+'">':'')+
      '<figcaption><ul>'+(srcFoto?'<li>'+esc(foto.contexto||foto.alt)+' · '+foto.credito+'</li>':'')+
      (srcObra?creditoCuadro(obra):'')+'</ul></figcaption></figure>';
  }
  async function documento(original,Z,plan){
    var doc=new DOMParser().parseFromString(original,'text/html');
    var principal=doc.querySelector('main');
    var elementos=Array.from(principal.children);
    var titulo=elementos.shift();
    var cuaderno=planVisual(Z,plan), trabajos=[];
    var cabecera=doc.createElement('header');
    cabecera.className='archivo-portada';
    var ruta=destinosVisual(plan,Z);
    cabecera.innerHTML='<div class="archivo-portada-texto">'+MARCA.palabra()+titulo.outerHTML+'</div>'+
      (esBoloniaFlorencia(ruta)?ARTE_BOLONIA_FLORENCIA:ART.vista(Z,false));
    principal.replaceChildren(cabecera);
    var indice=doc.createElement('nav');
    indice.setAttribute('aria-label','Días del viaje');
    principal.append(indice);
    var dia=-1, nParada=0, seccion=principal, destino=principal;
    elementos.forEach(function(el){
      if(el.tagName==='H2'){
        dia++; nParada=0;
        var datosDia=plan.dias[dia];
        var enlace=doc.createElement('a');
        enlace.href='#dia-'+datosDia.n;
        enlace.textContent='Día '+datosDia.n;
        indice.append(enlace);
        seccion=doc.createElement('section');
        seccion.id='dia-'+datosDia.n;
        seccion.className='archivo-dia';
        var encabezado=doc.createElement('header');
        encabezado.append(el);
        seccion.append(encabezado);
        trabajos.push(mediaDocumento(cuaderno.dias.get(datosDia)).then(function(html){ encabezado.insertAdjacentHTML('beforeend',html); }));
        principal.append(seccion);
        destino=seccion;
      }else if(el.tagName==='H3' && plan.dias[dia]){
        var visual=cuaderno.slots.get(plan.dias[dia].slots[nParada++]);
        var parada=doc.createElement('article');
        parada.className='archivo-parada';
        parada.append(el);
        seccion.append(parada);
        destino=parada;
        if(visual) trabajos.push(mediaDocumento(visual).then(function(html){ el.insertAdjacentHTML('afterend',html); }));
      }else destino.append(el);
    });
    await Promise.all(trabajos);
    var css=doc.createElement('style');
    css.textContent=[
      ':root{color:#19374e;background:#f9f0dd;font:1rem/1.53 system-ui,sans-serif}body{max-width:62rem;margin:auto;padding:clamp(.65rem,3vw,2rem);background:inherit;color:inherit}',
      'h1,h2,h3{font:400 2rem/1.08 Georgia,serif}h1{font-size:clamp(2.2rem,6vw,4.4rem);margin:.7rem 0}a{color:inherit;text-underline-offset:.2em}',
      '.archivo-portada{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:1.2rem;border:.4rem solid #19374e;padding:clamp(.8rem,4vw,2rem)}.archivo-portada svg{display:block;width:100%;height:auto}.archivo-portada .marca{display:flex;align-items:center;gap:.45rem;font:bold 1.5rem Georgia,serif}.archivo-portada .marca svg{width:2rem}',
      'nav{display:flex;gap:.6rem 1rem;flex-wrap:wrap;margin:0 0 1rem;padding:.7rem 0;border-bottom:1px solid #bfaa8b}nav a{min-height:44px;display:inline-flex;align-items:center}',
      '.archivo-dia{margin:2rem 0}.archivo-dia>header{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:1rem;border:0;padding:1rem;background:#19374e;color:#fff4e0}.archivo-dia h2{border:0;margin:0;padding:0}',
      '.archivo-parada{border-inline-start:1px solid #a34a34;padding:.8rem 0 1rem 1.1rem;position:relative}.archivo-parada::before{content:"";position:absolute;top:1.4rem;left:-.3rem;width:.5rem;height:.5rem;border-radius:50%;background:#a34a34}.archivo-parada+article{border-top:1px solid #bfaa8b}.archivo-parada h3{margin:.25rem 0 .55rem;font-size:1.5rem}.archivo-parada p{max-width:74ch}',
      '.archivo-media{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,8rem),1fr));gap:.45rem .7rem;width:min(100%,37rem);margin:.25rem 0 .7rem}.archivo-media img{width:100%;height:clamp(5rem,24vw,10rem);object-fit:cover}.archivo-media img.archivo-obra{object-fit:contain;background:#eaddbf}.archivo-media figcaption{grid-column:1/-1;font-size:.73rem}.archivo-media ul{margin:0;padding-left:1rem}.archivo-lamina{width:min(100%,14rem)}.editorial-lamina{display:block;position:relative;background:var(--lamina);color:#19374e}.editorial-lamina svg{display:block;width:100%;height:auto}.editorial-lugar-dibujo{display:none}.editorial-curvas{position:absolute;inset:auto 0 0;fill:none;stroke:#9c3d2c;stroke-opacity:.55}',
      '@media(max-width:600px){.archivo-portada,.archivo-dia>header{grid-template-columns:1fr}.archivo-dia>header .archivo-lamina{max-width:10rem}}',
      '@page{size:A4;margin:13mm}@media print{body{padding:0}nav{display:none}.archivo-dia{break-before:page}.archivo-parada h3{break-after:avoid}.archivo-dia>header{color:#19374e;background:white;border-block:1px solid #19374e}.archivo-media,.archivo-lamina{break-inside:avoid}.archivo-media img{max-height:32mm}}'
    ].join('\n');
    doc.head.replaceChildren(...Array.from(doc.head.children).filter(function(el){ return el.tagName!=='STYLE'; }),css);
    return '<!doctype html>\n'+doc.documentElement.outerHTML;
  }
  function arteOpcion(paso, valor){
    var motivos={
      'duelo1/ambas':'<circle cx="23" cy="21" r="8"/><path d="M5 38h36m-21-26h6m-15 5-4-3m26 3 4-3M53 34h25l-4 17H57l-4-17Zm24 2h7c6 0 4 9-5 9M49 55h34M61 29c-4-5 4-7 0-13m8 13c-4-5 4-7 0-13"/>',
      'duelo2/ambas':'<path d="M8 54h32M12 52V30a12 12 0 0 1 24 0v22m-19 0v-6h14v6m-10-6 2-6 4-4c0-6-5-7-7-3l1 5-4 6M47 54h36m-31-1V30h26v23m-30-23 6-10h22l6 10m-29 0c0 6 8 6 8 0 0 6 8 6 8 0 0 6 8 6 8 0M55 46h20"/>',
      'noche/mezcla':'<circle cx="23" cy="35" r="13"/><circle cx="23" cy="35" r="8"/><path d="M6 22v10m-3-10v7m6-7v7m32-7v10m-3-10v11h3M56 39V19l16-4v18m-16-9 16-4m6-2 2-4m0 16h4"/><ellipse cx="52" cy="41" rx="4.5" ry="3.4"/><ellipse cx="68" cy="35" rx="4.5" ry="3.4"/><path d="M4 54h78"/>'
    };
    var trazos=motivos[paso+'/'+valor];
    return trazos?'<svg class="editorial-opcion-dibujo" viewBox="0 0 90 65" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+trazos+'</svg>':'';
  }
  function esBoloniaFlorencia(ciudades){
    return ciudades.length===2 && ciudades[0]==='bologna' && ciudades[1]==='florencia';
  }
  return {ciudadDe:ciudadDe,archivo:archivo,tomaExacta:tomaExacta,fotoLocal:fotoLocal,fotoNocheLocal:fotoNocheLocal,nombreParada:nombreParada,lamina:lamina,planVisual:planVisual,esBoloniaFlorencia:esBoloniaFlorencia,arteOpcion:arteOpcion,obraPreferencia:obraPreferencia,documento:documento};
}
