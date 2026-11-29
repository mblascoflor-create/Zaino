/* ============================================================================
   ZAINO · cola de escrituras pendientes (sin conexión)
   Si un gasto, un ítem de la lista, un voto o tus respuestas no se pueden guardar porque no hay red,
   la escritura se apunta en este móvil (localStorage, una cola por viaje) y se reintenta sola:
   al volver la red (evento «online») y con espera creciente (2, 4, 8… s, máx. 60 s).
   - Sin duplicados: cada «añadir» lleva un id propio generado aquí; repetirlo no crea otra fila
     (en Supabase el id ya existe → se da por guardado; en el modo prueba es un set del mismo documento).
     set, update de un campo y delete son idempotentes.
   - Orden: mientras un viaje tenga algo pendiente, lo nuevo de ese viaje se pone detrás.
   - Privacidad: solo se encolan rutas conocidas y cada una se reenvía por el mismo camino que usa la app
     (priv → respuestas_privadas, resp → respuestas, gastos, lista, y del viaje solo votos/reservas).
     Lo demás (plan, integrantes…) no se encola: falla como siempre.
   ZCOLA.crear(opciones) es puro (sin window) para poder probarlo en Node: tests/cola.test.mjs.
   ============================================================================ */
var ZCOLA = (function(){
  'use strict';
  var PREFIJO = 'pendientes.';
  var SUBS_LIBRES = {gastos:1, lista:1};            // add / set / update / delete
  var SUBS_SET = {resp:1, priv:1};                  // solo set (upsert de la fila propia)
  var CLAVES_VIAJE = {votos:1, reservas:1};         // update del viaje: solo mapas que se fusionan por clave

  function ruta(p){ var x=String(p||'').split('/'); return {raiz:x[0], code:x[1]||null, sub:x[2]||null, id:x[3]||null, n:x.length}; }
  function permitido(op){
    var r=ruta(op.path); if(r.raiz!=='viajes2' || !r.code) return false;
    if(r.n===2) return op.t==='update' && op.data && typeof op.data==='object' && Object.keys(op.data).length>0 && Object.keys(op.data).every(function(k){ return CLAVES_VIAJE[k]; });
    if(r.n!==4) return false;
    if(SUBS_LIBRES[r.sub]) return op.t==='add' || op.t==='set' || op.t==='update' || op.t==='delete';
    if(SUBS_SET[r.sub]) return op.t==='set';
    return false;
  }
  function esRedPorDefecto(e, offline){
    if(offline) return true;
    if(!e) return false;
    if(e.code==='unavailable' || e.status===0 || e.name==='TypeError' && /fetch/i.test(e.message||'')) return true;
    return /failed to fetch|networkerror|network request failed|load failed|fetch failed|err_internet_disconnected/i.test(String(e.message||'')+' '+String(e.details||''));
  }
  function uuid(rnd){
    var b = rnd(16); b[6]=(b[6]&15)|64; b[8]=(b[8]&63)|128;
    var h = Array.prototype.map.call(b, function(x){ return ('0'+x.toString(16)).slice(-2); }).join('');
    return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20);
  }

  /* opciones: {almacen:{get(k),set(k,v),del(k),keys()}, ejecutar(op)→Promise, esRed(e)→bool, offline()→bool,
                programar(fn,ms)→t, cancelar(t), baseMs, maxMs, alCambiar(info), aleatorio(n)→bytes} */
  function crear(o){
    var alm=o.almacen, base=o.baseMs||2000, maxMs=o.maxMs||60000, intento=0, timer=null, enCurso=null;
    var offline = o.offline || function(){ return false; };
    var esRed = o.esRed || function(e){ return esRedPorDefecto(e, offline()); };
    function leer(code){ var x=alm.get(PREFIJO+code); return Array.isArray(x) ? x : []; }
    function escribirCola(code, l){ if(l.length) alm.set(PREFIJO+code, l); else alm.del(PREFIJO+code); }
    function codigos(){ return alm.keys().filter(function(k){ return k.indexOf(PREFIJO)===0; }).map(function(k){ return k.slice(PREFIJO.length); }); }
    function total(){ return codigos().reduce(function(s,c){ return s+leer(c).length; }, 0); }
    function avisar(x){ if(o.alCambiar) try{ o.alCambiar(Object.assign({n:total()}, x||{})); }catch(e){} }
    function encolar(op){ var l=leer(op.code).concat([op]); escribirCola(op.code, l); }
    function quitar(op){ escribirCola(op.code, leer(op.code).filter(function(x){ return x.qid!==op.qid; })); }
    function programar(ms){ if(timer!=null) return; timer = o.programar(function(){ timer=null; vaciar(); }, ms); }
    function esperaSiguiente(){ intento++; return Math.min(maxMs, base*Math.pow(2, intento-1)); }

    async function escribir(op){
      op = Object.assign({}, op); var r=ruta(op.path); op.code=r.code;
      if(!permitido(op)) return o.ejecutar(op).then(function(){ return {pendiente:false}; });
      op.qid = op.qid || uuid(o.aleatorio); op.ts = op.ts || Date.now();
      if(leer(op.code).length){ encolar(op); avisar({encolada:op}); programar(0); return Promise.resolve({pendiente:true}); }
      return o.ejecutar(op).then(function(){ return {pendiente:false}; }, function(e){
        if(!esRed(e)) throw e;
        encolar(op); avisar({encolada:op}); programar(esperaSiguiente()); return {pendiente:true};
      });
    }
    // Reenvía todo en orden. Para en el primer fallo de red (y lo programa con espera creciente);
    // un error que no es de red (p. ej. sin permiso) descarta esa escritura y lo avisa.
    function vaciar(){
      if(enCurso) return enCurso;
      if(o.cancelar && timer!=null){ o.cancelar(timer); timer=null; }
      var hecho=[], fallidos=[], parado=false;
      enCurso = codigos().reduce(function(p, code){ return p.then(function(){
        function sig(){ if(parado) return; var l=leer(code); if(!l.length) return; var op=l[0];
          return o.ejecutar(op).then(function(){ quitar(op); hecho.push(op); return sig(); }, function(e){
            if(esRed(e)){ parado=true; return; }
            quitar(op); fallidos.push({op:op, error:e}); return sig(); }); }
        return sig(); }); }, Promise.resolve()).then(function(){
          enCurso=null;
          if(parado) programar(esperaSiguiente()); else { intento=0; if(total()) programar(0); }
          if(hecho.length || fallidos.length) avisar({guardadas:hecho, fallidas:fallidos});
          return {guardadas:hecho.length, fallidas:fallidos.length, pendientes:total()};
        }, function(e){
          // Falló el almacenamiento local al quitar una escritura ya enviada (cuota, modo privado…).
          // Se libera la cola (si no, quedaría bloqueada hasta recargar) y se reintenta con espera creciente.
          // Lo que no se pudo quitar sigue en la cola: reenviarlo no duplica (set es idempotente y add usa id propio).
          enCurso=null; programar(esperaSiguiente());
          avisar({guardadas:hecho, fallidas:fallidos, errorLocal:true});
          return {guardadas:hecho.length, fallidas:fallidos.length, pendientes:total(), errorLocal:true};
        });
      return enCurso;
    }
    // Lo que ve este móvil mientras tanto: aplica las escrituras pendientes de una colección sobre lo leído.
    function superponer(code, sub, filas){
      var l=leer(code).filter(function(op){ return ruta(op.path).sub===sub; }); if(!l.length) return filas;
      var out=filas.map(function(f){ return Object.assign({}, f); });
      l.forEach(function(op){ var id=ruta(op.path).id, i=-1; out.forEach(function(f,j){ if(f.id===id) i=j; });
        if(op.t==='delete'){ if(i>=0) out.splice(i,1); return; }
        if(op.t==='add' || op.t==='set'){ var n=Object.assign({}, op.data, {id:id, _pendiente:true}); if(i>=0) out[i]=n; else out.push(n); return; }
        if(op.t==='update' && i>=0) out[i]=Object.assign({}, out[i], op.data, {_pendiente:true}); });
      return out;
    }
    function superponerViaje(code, trip){
      var l=leer(code).filter(function(op){ return ruta(op.path).n===2; }); if(!l.length || !trip) return trip;
      var t=Object.assign({}, trip);
      l.forEach(function(op){ Object.keys(op.data).forEach(function(k){ t[k]=Object.assign({}, t[k]||{}, op.data[k]); }); });
      return t;
    }
    return {escribir:escribir, vaciar:vaciar, total:total, pendientes:function(code){ return leer(code).length; },
      superponer:superponer, superponerViaje:superponerViaje, nuevoId:function(){ return uuid(o.aleatorio); }, intento:function(){ return intento; }};
  }

  // Envuelve la `db` de ZSTORE con la misma forma (doc/collection) pasando las escrituras por la cola.
  function envolver(db, cola){
    function doc(p){ var d=db.doc(p); return {
      get:function(){ return d.get(); }, onSnapshot:function(a,b){ return d.onSnapshot(a,b); },
      set:function(x){ return cola.escribir({t:'set', path:p, data:x}); },
      update:function(x){ return cola.escribir({t:'update', path:p, data:x}); },
      delete:function(){ return cola.escribir({t:'delete', path:p}); } }; }
    return {
      doc:doc,
      collection:function(p){ var c=db.collection(p); return {
        get:function(){ return c.get(); }, onSnapshot:function(a,b){ return c.onSnapshot(a,b); },
        add:function(x){ var id=cola.nuevoId(); return cola.escribir({t:'add', path:p+'/'+id, data:x}).then(function(r){ return {id:id, pendiente:r.pendiente}; }); },
        doc:function(id){ return doc(p+'/'+id); } }; }
    };
  }
  // Cómo se ejecuta cada escritura contra la db real.
  function ejecutor(db){ return function(op){
    var p=op.path;
    if(op.t==='add'){ var i=p.lastIndexOf('/'), c=db.collection(p.slice(0,i));
      return c.addId ? c.addId(p.slice(i+1), op.data) : db.doc(p).set(op.data); } // modo prueba: set del mismo id = idempotente
    if(op.t==='set') return db.doc(p).set(op.data);
    if(op.t==='update') return db.doc(p).update(op.data);
    if(op.t==='delete') return db.doc(p).delete();
    return Promise.reject({code:'op_desconocida'});
  }; }

  // Montaje en el navegador.
  function navegador(db, alCambiar){
    var W=window;
    var almacen = {
      get:function(k){ try{ var x=localStorage.getItem('zaino.'+k); return x?JSON.parse(x):null; }catch(e){ return null; } },
      set:function(k,v){ localStorage.setItem('zaino.'+k, JSON.stringify(v)); },
      del:function(k){ localStorage.removeItem('zaino.'+k); },   // sin silenciar: si no se puede quitar, vaciar() lo reintenta más tarde en vez de reenviar en bucle
      keys:function(){ try{ return Object.keys(localStorage).filter(function(k){ return k.indexOf('zaino.')===0; }).map(function(k){ return k.slice(6); }); }catch(e){ return []; } }
    };
    var cola = crear({almacen:almacen, ejecutar:ejecutor(db), offline:function(){ return navigator.onLine===false; },
      programar:function(fn,ms){ return setTimeout(fn,ms); }, cancelar:function(t){ clearTimeout(t); },
      baseMs: W.ZAINO_REINTENTO_MS || 2000, alCambiar:alCambiar,
      aleatorio:function(n){ var a=new Uint8Array(n); crypto.getRandomValues(a); return a; }});
    W.addEventListener('online', function(){ cola.vaciar(); });
    if(cola.total()) setTimeout(function(){ cola.vaciar(); }, 0);   // lo que quedó de otra visita
    return {db:envolver(db, cola), cola:cola};
  }

  return {crear:crear, envolver:envolver, ejecutor:ejecutor, navegador:navegador, permitido:permitido, esRed:esRedPorDefecto};
})();
