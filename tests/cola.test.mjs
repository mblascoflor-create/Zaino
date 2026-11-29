// Cola de escrituras sin conexión (src/app/cola.js): encola sin red, reintenta con espera creciente,
// no duplica, respeta el orden y solo encola rutas permitidas (privacidad).
import fs from 'node:fs'; import vm from 'node:vm'; import crypto from 'node:crypto';
const ctx = { console, Date }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync('src/app/cola.js', 'utf8') + ';this.ZCOLA=ZCOLA;', ctx);
const { ZCOLA } = ctx;
let fallos = 0; const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ') + m + (x !== undefined ? '  · ' + JSON.stringify(x) : '')); if (!c) fallos++; };

function montar() {
  const mem = new Map(), servidor = new Map(), llamadas = [], timers = [];
  const red = { arriba: true };
  const almacen = { get: k => mem.has(k) ? JSON.parse(mem.get(k)) : null, set: (k, v) => mem.set(k, JSON.stringify(v)), del: k => mem.delete(k), keys: () => [...mem.keys()] };
  // «servidor» con la semántica de Supabase: insert con id repetido → 23505
  const ejecutar = op => { llamadas.push(op.t + ' ' + op.path);
    if (!red.arriba) return Promise.reject({ message: 'TypeError: Failed to fetch', code: '' });
    if (op.t === 'add') { if (servidor.has(op.path)) return Promise.resolve(); servidor.set(op.path, op.data); return Promise.resolve(); }
    if (op.t === 'set') { servidor.set(op.path, op.data); return Promise.resolve(); }
    if (op.t === 'update') { if (op.path.split('/').length === 4 && !servidor.has(op.path)) return Promise.reject({ code: 'invalid_argument', message: 'no existe' }); servidor.set(op.path, Object.assign({}, servidor.get(op.path) || {}, op.data)); return Promise.resolve(); }
    if (op.t === 'delete') { servidor.delete(op.path); return Promise.resolve(); }
  };
  const avisos = [];
  const cola = ZCOLA.crear({ almacen, ejecutar, offline: () => !red.arriba, baseMs: 2000, maxMs: 60000,
    programar: (fn, ms) => { timers.push({ fn, ms }); return timers.length; }, cancelar: () => {}, alCambiar: i => avisos.push(i),
    aleatorio: n => new Uint8Array(crypto.randomBytes(n)) });
  const disparar = async () => { const t = timers.shift(); if (t) { await t.fn(); await new Promise(r => setTimeout(r, 0)); } return t; };
  return { mem, servidor, llamadas, timers, red, cola, avisos, disparar, db: ZCOLA.envolver({ doc: () => ({}), collection: () => ({}) }, cola) };
}
const nuevos = m => [...m.servidor.keys()].filter(k => k.includes('/gastos/'));

// 1. Con red: se guarda directo, sin cola
{ const m = montar();
  const r = await m.db.collection('viajes2/ABC123/gastos').add({ concepto: 'Cena', importe: 30 });
  ok(!r.pendiente && /^[0-9a-f-]{36}$/.test(r.id) && nuevos(m).length === 1 && m.cola.total() === 0, '1. Con red el gasto se guarda directo (id propio uuid) y no queda nada pendiente', r);
}
// 2. Sin red: se encola en localStorage del viaje, se reintenta con espera creciente y al volver la red se guarda una sola vez
{ const m = montar(); m.red.arriba = false;
  const r = await m.db.collection('viajes2/ABC123/gastos').add({ concepto: 'Taxi', importe: 12 });
  ok(r.pendiente && m.cola.total() === 1 && m.mem.has('pendientes.ABC123'), '2. Sin red queda «pendiente» en la cola del viaje (pendientes.ABC123)');
  ok(m.avisos.at(-1).n === 1, '2. y avisa «Pendiente de guardar (1)»', m.avisos.at(-1).n);
  const esperas = [m.timers[0].ms];
  await m.disparar(); esperas.push(m.timers[0].ms); await m.disparar(); esperas.push(m.timers[0].ms);
  ok(esperas.join() === '2000,4000,8000', '2. Reintenta sola con espera creciente', esperas);
  m.red.arriba = true; await m.disparar();
  ok(m.cola.total() === 0 && nuevos(m).length === 1 && !m.mem.has('pendientes.ABC123'), '2. Al volver la red se guarda una sola vez y la cola se vacía');
  ok(m.avisos.at(-1).n === 0 && m.avisos.at(-1).guardadas.length === 1, '2. y avisa «Guardado» (n=0, 1 guardada)');
  ok(m.cola.intento() === 0, '2. y la espera vuelve a empezar de cero');
}
// 3. Sin duplicados: si el primer intento llegó al servidor pero la respuesta se perdió, reenviar no crea otra fila
{ const m = montar(); let primera = true;
  const ej = op => { if (primera) { primera = false; m.servidor.set(op.path, op.data); return Promise.reject({ message: 'Failed to fetch' }); } return op.t === 'add' && m.servidor.has(op.path) ? Promise.resolve() : (m.servidor.set(op.path, op.data), Promise.resolve()); };
  const mem = new Map(); const cola2 = ZCOLA.crear({ almacen: { get: k => mem.has(k) ? JSON.parse(mem.get(k)) : null, set: (k, v) => mem.set(k, JSON.stringify(v)), del: k => mem.delete(k), keys: () => [...mem.keys()] }, ejecutar: ej, programar: () => 1, aleatorio: n => new Uint8Array(crypto.randomBytes(n)) });
  const db = ZCOLA.envolver({ doc: () => ({}), collection: () => ({}) }, cola2);
  await db.collection('viajes2/ABC123/gastos').add({ concepto: 'Hotel' }); await cola2.vaciar();
  ok([...m.servidor.keys()].length === 1 && cola2.total() === 0, '3. Reenviar un «añadir» que ya había llegado no lo duplica (mismo id)');
}
// 4. Orden: lo que se hace mientras hay pendientes va detrás (añadir y luego marcar el mismo ítem)
{ const m = montar(); m.red.arriba = false;
  const r = await m.db.collection('viajes2/ABC123/lista').add({ texto: 'Pasaporte', hecho: false });
  m.red.arriba = true; // vuelve la red, pero aún no se ha vaciado
  const r2 = await m.db.collection('viajes2/ABC123/lista').doc(r.id).update({ hecho: true });
  ok(r2.pendiente && m.cola.pendientes('ABC123') === 2, '4. Con algo pendiente, lo siguiente del viaje se pone en cola detrás');
  await m.cola.vaciar();
  const d = m.servidor.get('viajes2/ABC123/lista/' + r.id);
  ok(d && d.hecho === true && d.texto === 'Pasaporte', '4. Se aplica en orden: primero se añade y luego se marca', d);
}
// 5. Lo que ve este móvil mientras tanto (superponer)
{ const m = montar(); m.red.arriba = false;
  await m.db.collection('viajes2/ABC123/gastos').add({ concepto: 'Taxi', importe: 12, ts: 2 });
  await m.db.doc('viajes2/ABC123/gastos/g1').delete();
  await m.db.doc('viajes2/ABC123').update({ votos: { m2: 'roma' } });
  const filas = m.cola.superponer('ABC123', 'gastos', [{ id: 'g1', concepto: 'Cena' }, { id: 'g2', concepto: 'Bus' }]);
  ok(filas.length === 2 && filas.some(f => f.concepto === 'Taxi' && f._pendiente) && !filas.some(f => f.id === 'g1'), '5. La lista local muestra el gasto pendiente y oculta el borrado', filas.map(f => f.concepto));
  const t = m.cola.superponerViaje('ABC123', { votos: { m1: 'napoles' } });
  ok(t.votos.m1 === 'napoles' && t.votos.m2 === 'roma', '5. El voto pendiente se ve sin pisar los de los demás', t.votos);
}
// 6. Privacidad y alcance: qué se encola y qué no
{ const P = ZCOLA.permitido;
  ok(P({ t: 'set', path: 'viajes2/ABC123/priv/m1', data: {} }) && P({ t: 'set', path: 'viajes2/ABC123/resp/m1', data: {} }), '6. Las respuestas (pública y privada) se pueden encolar, cada una a su sitio');
  ok(!P({ t: 'update', path: 'viajes2/ABC123/priv/m1', data: {} }) && !P({ t: 'delete', path: 'viajes2/ABC123/resp/m1' }), '6. Solo como set completo de tu fila');
  ok(!P({ t: 'update', path: 'viajes2/ABC123', data: { plan: {} } }) && !P({ t: 'update', path: 'viajes2/ABC123', data: { votos: {}, presupuesto: 500 } }), '6. Del viaje no se encolan plan ni presupuesto (solo votos y reservas)');
  ok(P({ t: 'update', path: 'viajes2/ABC123', data: { votos: { m1: 'roma' } } }) && P({ t: 'update', path: 'viajes2/ABC123', data: { reservas: { x: {} } } }), '6. Votos y reservas sí');
  ok(!P({ t: 'set', path: 'viajes2/ABC123/res/actual', data: {} }) && !P({ t: 'set', path: 'tokens/abc', data: {} }), '6. Resultados y tokens nunca');
  const m = montar(); m.red.arriba = false; let err = null;
  try { await m.db.doc('viajes2/ABC123').update({ plan: { dias: [] } }); } catch (e) { err = e; }
  ok(err && m.cola.total() === 0, '6. Una escritura no permitida falla como antes (no se encola)');
}
// 7. Un error que no es de red no se reintenta para siempre: se descarta y se avisa
{ const m = montar(); m.red.arriba = false;
  await m.db.doc('viajes2/ABC123/lista/noexiste').update({ hecho: true });
  m.red.arriba = true; await m.cola.vaciar();
  ok(m.cola.total() === 0 && m.avisos.at(-1).fallidas.length === 1, '7. Un error de permiso/datos al reenviar se descarta y se avisa');
}
// 8. Detección de errores de red
{ const R = ZCOLA.esRed;
  ok(R({ message: 'TypeError: Failed to fetch' }) && R({ code: 'unavailable' }) && R({ message: 'Load failed' }) && R(null, true), '8. Reconoce los fallos de red (Supabase, artefacto, Safari, sin conexión)');
  ok(!R({ code: '42501', message: 'new row violates row-level security policy' }) && !R({ code: 'invalid_argument' }), '8. Y no confunde un error de permisos con falta de red');
}
// 9. Un almacenamiento bloqueado no puede confirmar una escritura pendiente.
for (const previo of [false,true]) {
  const mem = new Map(); let bloqueado=false;
  const cola=ZCOLA.crear({almacen:{get:k=>mem.get(k),set:(k,v)=>{if(bloqueado)throw new Error('QuotaExceededError');mem.set(k,JSON.parse(JSON.stringify(v)));},del:k=>mem.delete(k),keys:()=>[...mem.keys()]},ejecutar:()=>Promise.reject({message:'Failed to fetch'}),programar:()=>1,aleatorio:n=>new Uint8Array(crypto.randomBytes(n))});
  const op={t:'set',path:'viajes2/ABC123/resp/m1',data:{done:true}};
  if(previo) await cola.escribir(op);
  bloqueado=true; let error=false;
  try { await cola.escribir(op); } catch(e) { error=true; }
  ok(error && cola.total()===(previo?1:0),'9. Cuota agotada: rechazo sin falso pendiente, cola previa='+previo);
}
// 10. Si falla el almacenamiento local DURANTE el vaciado, la cola no se queda bloqueada y se recupera.
{ const mem = new Map(), servidor = new Map(), timers = [], avisos = []; let bloqueado=false, online=false;
  const cola=ZCOLA.crear({almacen:{get:k=>mem.has(k)?JSON.parse(mem.get(k)):null,set:(k,v)=>{if(bloqueado)throw new Error('QuotaExceededError');mem.set(k,JSON.stringify(v));},del:k=>{if(bloqueado)throw new Error('SecurityError');mem.delete(k);},keys:()=>[...mem.keys()]},
    ejecutar:op=>online?(servidor.set(op.path,op.data),Promise.resolve()):Promise.reject({message:'Failed to fetch'}),
    offline:()=>!online, programar:(fn,ms)=>{timers.push({fn,ms});return timers.length;}, cancelar:()=>{}, alCambiar:i=>avisos.push(i), aleatorio:n=>new Uint8Array(crypto.randomBytes(n))});
  await cola.escribir({t:'set',path:'viajes2/ABC123/resp/m1',data:{a:1}});
  await cola.escribir({t:'set',path:'viajes2/ABC123/resp/m2',data:{a:2}});
  online=true; bloqueado=true; timers.length=0;
  let r, error=false; try { r = await cola.vaciar(); } catch(e) { error=true; }
  ok(!error && r.errorLocal && cola.total()===2 && timers.length===1, '10. Fallo local al vaciar: no lanza, no pierde nada y programa un reintento', r);
  ok(avisos.at(-1).errorLocal && avisos.at(-1).n===2, '10. y avisa con lo que sigue pendiente');
  bloqueado=false; const r2 = await cola.vaciar();
  ok(r2.pendientes===0 && cola.total()===0 && servidor.size===2, '10. Al recuperarse el almacenamiento, la siguiente vuelta lo guarda todo (no queda bloqueada)', r2);
}
// 11. Si no se puede borrar la última escritura de la cola, no se reenvía en bucle
{ const mem = new Map(); let envios=0, bloqueado=true;
  const cola=ZCOLA.crear({almacen:{get:k=>mem.has(k)?JSON.parse(mem.get(k)):null,set:(k,v)=>mem.set(k,JSON.stringify(v)),del:k=>{if(bloqueado)throw new Error('SecurityError');mem.delete(k);},keys:()=>[...mem.keys()]},
    ejecutar:()=>{ envios++; return envios===1?Promise.reject({message:'Failed to fetch'}):Promise.resolve(); }, offline:()=>false,
    programar:()=>1, cancelar:()=>{}, aleatorio:n=>new Uint8Array(crypto.randomBytes(n))});
  await cola.escribir({t:'set',path:'viajes2/ABC123/resp/m1',data:{a:1}});
  const r = await cola.vaciar();
  ok(envios===2 && r.errorLocal && cola.total()===1, '11. Sin poder borrar la última: un solo reenvío y queda para el reintento (sin bucle)', {envios});
}
console.log(fallos ? '\n' + fallos + ' fallos' : '\nCola sin conexión: todo bien');
process.exit(fallos ? 1 : 0);
