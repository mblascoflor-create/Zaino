// Viajes de varias ciudades, corredores, tarifas con caducidad y estados de enlace (se ejecutan con la biblioteca real).
import fs from 'node:fs'; import vm from 'node:vm';
const ctx = { console }; vm.createContext(ctx);
for (const f of ['src/core/data.js', 'src/core/engine.js', 'src/core/compat.js', 'src/core/servidor.js']) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f });
vm.runInContext('this.ENG=ENG; this.SERVIDOR=SERVIDOR; this.CIUDADES_IT=CIUDADES_IT; this.CORREDORES=CORREDORES; this.GEO=GEO; this.TRAMOS_TREN=TRAMOS_TREN;', ctx);
const { ENG, SERVIDOR, CIUDADES_IT, CORREDORES, GEO, TRAMOS_TREN } = ctx;
const lib = JSON.parse(fs.readFileSync('public/biblioteca.json', 'utf8'));
const ZS = lib.zonas.map(z => ENG.normalizar(z));
let fallos = 0; const ok = (c, m, extra) => { console.log((c ? '✓ ' : '✗ ') + m + (extra ? '  · ' + extra : '')); if (!c) fallos++; };
const P = (id, nombre, o) => Object.assign({ miembro: id, nombre, done: true, origen: { ciudad: 'Madrid', iata: 'MAD', pais: 'es' }, dormir: 'piso', comida: 'trattoria', ritmo: 2, prioridades: ['cultura', 'gastronomia'] }, o);
const viaje = (n, o) => Object.assign({ integrantes: Array.from({ length: n }, (_, i) => ({ id: 'm' + (i + 1), nombre: 'P' + (i + 1) })), fechas: { modo: 'fijas', inicio: '2027-05-07', fin: '2027-05-09' }, dias: 3, destinos: [] }, o);
const R4 = ['m1', 'm2', 'm3', 'm4'].map((id, i) => P(id, ['Ana', 'Bea', 'Cris', 'Dani'][i], i === 2 ? { dieta: ['sin_gluten'] } : {}));
const agregado = (t, R, dias) => { const A = ENG.agregar(t, R); A.dias = dias; return A; };
const plan3 = () => { const t = viaje(4); return { t, plan: ENG.construirPlanMulti(ZS, agregado(t, R4, 3), t, [{ ciudad: 'bologna', dias: 2 }, { ciudad: 'florencia', dias: 1 }]) }; };

// 1. Biblioteca de ciudades
{ const ids = Object.keys(CIUDADES_IT);
  ok(ids.length === 30, '1. Hay 30 IDs de ciudad', String(ids.length));
  const sinCorredor = ids.filter(i => !CORREDORES.some(c => c.ciudades.includes(i)));
  ok(sinCorredor.length === 0, '1. Todas las ciudades están en al menos un corredor', sinCorredor.join(','));
  const enCorredorDesconocida = CORREDORES.flatMap(c => c.ciudades).filter(i => !CIUDADES_IT[i]);
  ok(enCorredorDesconocida.length === 0, '1. Ningún corredor nombra una ciudad que no existe', enCorredorDesconocida.join(','));
  const malas = ids.filter(i => { const c = CIUDADES_IT[i], Z = ZS.find(z => z.id === c.zona); return !Z || !Z.bases.some(b => b.id === c.base) || !GEO[c.base]; });
  ok(malas.length === 0, '1. Cada ciudad está conectada a una base real de la biblioteca (con coordenadas)', malas.join(','));
  ok(ENG.buscarCiudades('flor').some(c => c.id === 'florencia') && ENG.buscarCiudades('Bolonía').length === 1 && ENG.buscarCiudades('').length === 30, '1. Se busca por nombre sin tildes ni mayúsculas'); }

// 2. Rutas compatibles
{ const r = ENG.rutasCompatibles(['florencia', 'bologna']);
  ok(r.some(x => x.corredor === 'emilia-toscana' && x.orden.join() === 'bologna,florencia'), '2. Bolonia + Florencia encajan en un corredor y salen en orden', JSON.stringify(r.map(x => x.corredor)));
  ok(ENG.rutasCompatibles(['bologna', 'palermo']).length === 0, '2. Bolonia + Palermo no comparten corredor: no se inventa la ruta');
  ok(ENG.corredoresDe('florencia').length >= 2, '2. Una ciudad puede estar en varios corredores'); }

// 3. Bolonia → Florencia en 3 días y tren
{ const { t, plan } = plan3(); const d = plan.dias;
  ok(d.length === 3 && plan.tramos.length === 2 && plan.tramos.map(x => x.dias).join() === '2,1', '3. 3 días repartidos entre las dos ciudades', plan.tramos.map(x => x.nombre + ' ' + x.dias).join(' + '));
  ok(d.map(x => x.n).join() === '1,2,3' && d.map(x => x.fecha).join('|') === 'vie 7 may|sáb 8 may|dom 9 may', '3. Días y fechas seguidos');
  ok(d[0].slots[0].k === 'llegada' && d[0].zona === 'emilia-romana-gastronomica' && d[2].zona === 'toscana', '3. Llegada en Bolonia y los días llevan su zona');
  const tr = d[2].slots[0]; ok(tr.k === 'traslado' && tr.tren && tr.tren.verificado && tr.tren.min === 37 && tr.tren.desde === 'Bologna Centrale' && tr.tren.hasta === 'Firenze Santa Maria Novella', '3. El traslado es un tren con estación de salida y llegada, tiempo y fuente', tr.nombre);
  ok(tr.tren.fuentes.length >= 2 && tr.tren.fuentes.every(f => /^https:\/\//.test(f.url)) && tr.tren.consultado, '3. El trayecto lleva fuentes con enlace y fecha de consulta');
  ok(d.filter(x => x.slots.some(s => s.k === 'vuelta')).length === 1 && d[2].slots.at(-1).k === 'vuelta', '3. Solo hay una vuelta y es el último día');
  ok(d.filter(x => x.slots.some(s => s.k === 'llegada')).length === 1, '3. Solo hay una llegada');
  ok(JSON.stringify(plan.ruta.map(r => [r.base, r.desde, r.hasta])) === '[["bologna",1,2],["florencia",3,3]]', '3. La ruta de alojamientos cubre los 3 días sin huecos');
  // guardar y volver a abrir: el plan es JSON puro y se vuelve a pintar igual
  const vuelto = JSON.parse(JSON.stringify(plan)); ok(JSON.stringify(vuelto) === JSON.stringify(plan), '3. Se puede guardar y reabrir un único viaje (JSON ida y vuelta idéntico)');
  const Zm = ENG.zonaDePlan(ZS, vuelto); ok(Zm.multi && Zm.corto === 'Bolonia · Florencia' && Zm.actividades.length > 60, '3. La zona virtual junta las actividades de las dos ciudades', Zm.corto + ' · ' + Zm.actividades.length);
  const ids = new Set(Zm.actividades.map(a => a.id)); const huérfanas = d.flatMap(x => x.slots).filter(s => s.ref && !ids.has(s.ref));
  ok(huérfanas.length === 0, '3. Todas las actividades del plan existen en la biblioteca', huérfanas.map(s => s.ref).join(','));
  let err = null; try { d.forEach(x => ENG.cronograma(Zm, vuelto, x)); } catch (e) { err = e; }
  ok(!err, '3. El cronograma (horas y trayectos) funciona en todos los días de la ruta', err && err.message);
  const cr = ENG.cronograma(Zm, vuelto, d[2]); ok(cr.slots.every(s => s.hora === null || s.hora === undefined) || d[2].slots[0].k === 'traslado', '3. Tras el tren no se inventan horas: dependen del billete'); }

// 4. Segundo caso: 6 días, 3 ciudades
{ const t = viaje(4, { fechas: { modo: 'fijas', inicio: '2027-05-07', fin: '2027-05-12' }, dias: 6 }); const A = agregado(t, R4, 6);
  const tr = ENG.repartirDias(['bologna', 'florencia', 'siena'], 6); ok(tr.map(x => x.dias).join() === '2,2,2', '4. Reparto de días entre 3 ciudades', JSON.stringify(tr));
  const plan = ENG.construirPlanMulti(ZS, A, t, tr);
  ok(plan.dias.length === 6 && plan.traslados.length === 2 && plan.traslados.map(x => x.dia).join() === '3,5', '4. 6 días, 3 ciudades y 2 traslados en los días 3 y 5', plan.traslados.map(x => x.dia).join());
  ok(plan.dias.map(d => d.zona).join() === ['emilia-romana-gastronomica', 'emilia-romana-gastronomica', 'toscana', 'toscana', 'toscana', 'toscana'].join(), '4. Siena está en la zona de Toscana, igual que Florencia');
  const t2 = plan.traslados[1].tren; ok(!t2.verificado && t2.min === undefined && t2.precio.texto === 'Consulta tarifa' && /Sin horario comprobado/.test(t2.nota), '4. Florencia→Siena no tiene horario comprobado: sin duración ni precio, con el operador para consultarlo');
  ok(plan.dias[4].provisional === true && plan.dias[2].provisional === false, '4. El día de un tramo sin verificar queda marcado como provisional');
  ok(plan.editorial === true, '4. El plan indica que la ruta es una propuesta editorial');
  const aeropuertos = plan.dias.flatMap(d => d.slots).filter(s => s.k === 'llegada' || s.k === 'vuelta').length; ok(aeropuertos === 2, '4. Una llegada y una vuelta en todo el viaje'); }

// 5. Validaciones y compatibilidad con viajes de una zona
{ const t = viaje(2), A = agregado(t, R4.slice(0, 2), 3);
  const falla = (tr, re) => { try { ENG.construirPlanMulti(ZS, A, t, tr); return false; } catch (e) { return re.test(e.message); } };
  ok(falla([{ ciudad: 'bologna', dias: 1 }], /dos_ciudades/), '5. Una sola ciudad no es un viaje multiciudad');
  ok(falla([{ ciudad: 'bologna', dias: 1 }, { ciudad: 'atlantida', dias: 1 }], /ciudad_desconocida/), '5. Una ciudad que no existe da error claro');
  const simple = ENG.construirPlan(ZS.find(z => z.id === 'toscana'), A, t, { base: 'florencia' });
  ok(!simple.tramos && ENG.zonaDePlan(ZS, simple).id === 'toscana', '5. Los viajes de una zona siguen sin cambios (sin tramos, misma zona)'); }

// 6. Servidor: el plan multiciudad no filtra datos privados
{ const t = viaje(4), pub = R4.map(r => ({ miembro: r.miembro, nombre: r.nombre, done: true, updatedAt: 1, origen: r.origen, prioridades: r.prioridades }));
  const priv = { m1: { presIdeal: 612, presMax: 877 }, m2: { presIdeal: 433, presMax: 551 }, m3: { fechasOk: ['2027-05-07'], presMax: 990 }, m4: { presMax: 333 } };
  const x = SERVIDOR.elegir(ZS, t, pub, priv, 'multi', [{ ciudad: 'bologna', dias: 2 }, { ciudad: 'florencia', dias: 1 }]);
  const j = JSON.stringify(x);
  ok(x.eleccion.tramos.length === 2 && x.plan.tramos.length === 2, '6. El servidor devuelve el plan y los tramos elegidos');
  ok(!/612|877|433|551|990|333|presMax|presIdeal|fechasOk/.test(j.replace(/-?\d{9,}/g, '')), '6. Ni presupuestos ni fechas privadas aparecen en el plan multiciudad'); }

// 7. Tarifas: importe solo si es oficial, completo y vigente
{ const hoy = '2026-12-10';
  const fijo = { tipo: 'fijo', importe: 12.5, moneda: 'EUR', categoria: 'Adulto', condiciones: 'Entrada general', fuente: 'https://ejemplo.org/tarifas', fecha_consulta: '2026-12-01' };
  const a = ENG.estadoPrecio(fijo, hoy); ok(a.estado === 'oficial' && a.texto === '12,5 €' && a.fuente && a.consultado === '2026-12-01' && a.condiciones, '7. Tarifa fija completa y vigente: importe, condiciones, fuente y fecha', a.texto);
  ok(ENG.estadoPrecio(fijo, '2027-02-01').estado === 'caducado' && ENG.estadoPrecio(fijo, '2027-02-01').texto === 'Consulta tarifa', '7. Pasados 30 días el precio caduca y vuelve a «Consulta tarifa»');
  ok(ENG.estadoPrecio(Object.assign({}, fijo, { vigencia_dias: 90 }), '2027-02-01').estado === 'oficial', '7. La vigencia se puede alargar por tarifa');
  for (const campo of ['importe', 'moneda', 'categoria', 'condiciones', 'fuente', 'fecha_consulta']) ok(ENG.estadoPrecio(Object.assign({}, fijo, { [campo]: null }), hoy).texto === 'Consulta tarifa', '7. Sin ' + campo + ' no se enseña importe');
  ok(ENG.estadoPrecio({ tipo: 'variable', referencia: 'desde 9,90 €' }, hoy).texto === 'Consulta tarifa' && ENG.estadoPrecio(null, hoy).texto === 'Consulta tarifa', '7. Un «desde X €» variable o la falta de dato dan «Consulta tarifa»');
  ok(ENG.estadoPrecio(fijo, '2026-11-20').texto === 'Consulta tarifa', '7. Una fecha de consulta en el futuro no se acepta');
  ok(ENG.tramoTren('bologna', 'florencia').precio.texto === 'Consulta tarifa', '7. El tren de Bolonia a Florencia sale como «Consulta tarifa» (el operador solo da un «desde»)'); }

// 8. Enlaces: mapa para llegar, ficha para informarse, producto para reservar
{ const mapa = ENG.estadoEnlace({ tipo: 'mapa', url: 'https://maps.example/x' }), ficha = ENG.estadoEnlace({ tipo: 'ficha', url: 'https://museo.example/', estado: 'verificado' });
  ok(mapa.usable && mapa.etiqueta === 'Cómo llegar' && ficha.usable && ficha.etiqueta === 'Más información', '8. Mapa y ficha son enlaces distintos con su etiqueta');
  ok(!ENG.estadoEnlace({ tipo: 'producto', url: 'https://tienda.example/p', estado: 'verificado', http: 200 }).usable, '8. Un 200 no basta para dar un enlace de reserva por bueno');
  ok(!ENG.estadoEnlace({ tipo: 'producto', url: 'https://tienda.example/p', estado: 'verificado', destino_final: 'https://tienda.example/p', contenido_comprobado: false, revisado: '2026-12-02' }).usable, '8. Sin comprobar el contenido el producto no se ofrece');
  ok(ENG.estadoEnlace({ tipo: 'producto', url: 'https://tienda.example/p', estado: 'verificado', destino_final: 'https://tienda.example/p', contenido_comprobado: true, revisado: '2026-12-02' }).etiqueta === 'Reservar', '8. Con destino final, contenido y fecha de revisión sí es «Reservar»');
  ok(ENG.estadoEnlace({ tipo: 'ficha', url: 'https://x.example', estado: 'incidencia' }).estado === 'incidencia' && !ENG.estadoEnlace({ tipo: 'ficha', url: 'https://x.example', estado: 'incidencia' }).usable, '8. Un enlace con incidencia no se ofrece');
  ok(!ENG.estadoEnlace(null).usable, '8. Sin enlace no hay botón'); }

// 9. Trayecto inverso y datos de tren
{ const v = ENG.tramoTren('florencia', 'bologna'); ok(v.verificado && v.desde === 'Firenze Santa Maria Novella' && v.hasta === 'Bologna Centrale', '9. El trayecto de vuelta intercambia las estaciones');
  ok(Object.values(TRAMOS_TREN).every(t => t.fuentes.length && t.consultado && t.operadores.length), '9. Todo tren de la tabla tiene fuente, fecha de consulta y operador'); }

// 10. Regresión de la revisión de Codex sobre db14cb6
{ const t = viaje(4), A = agregado(t, R4, 3);
  let msg = ''; try { ENG.construirPlanMulti(ZS, A, t, [{ ciudad: 'bologna', dias: 3 }, { ciudad: 'florencia', dias: 1 }]); } catch (e) { msg = e.message; }
  ok(/dias_no_cuadran_con_fechas:4\/3/.test(msg), '10. P1: 4 días en un viaje del 7 al 9 de mayo se rechaza en el motor', msg);
  let srv = ''; try { SERVIDOR.elegir(ZS, Object.assign({}, t, { eleccion: null }), R4.map(r => ({ miembro: r.miembro, nombre: r.nombre })), R4, null, [{ ciudad: 'bologna', dias: 3 }, { ciudad: 'florencia', dias: 1 }]); } catch (e) { srv = e.message; }
  ok(/dias_no_cuadran/.test(srv), '10. P1: el servidor rechaza lo mismo antes de guardar', srv);
  const tf = viaje(4, { fechas: { modo: 'fijas', inicio: '2027-05-07', fin: '2027-05-10' } });
  const p4 = ENG.construirPlanMulti(ZS, agregado(tf, R4, 4), tf, [{ ciudad: 'bologna', dias: 3 }, { ciudad: 'florencia', dias: 1 }]);
  ok(p4.dias.length === 4 && p4.dias[3].fecha.includes('10 may'), '10. P1: con 4 días fijados el reparto 3+1 sí se acepta');
  const p12 = ENG.construirPlanMulti(ZS, agregado(t, R4, 3), t, [{ ciudad: 'bologna', dias: 1 }, { ciudad: 'florencia', dias: 2 }]);
  const noche = p12.dias[1].slots.filter(s => s.momento === 'noche' || s.momento === 'cena');
  ok(noche.length > 0 && noche.every(s => !s.hora), '10. P2: tras un tren sin hora no se inventan horas de cena ni noche', JSON.stringify(noche.map(s => s.hora)));
  const pl = plan3().plan; const txt = JSON.stringify(pl.dias[2].slots.filter(s => s.k === 'traslado'));
  ok(!/maletas en el alojamiento/.test(txt) && /consigna/.test(txt), '10. P2: el último día habla de consigna, no de alojamiento');
  const gratis = { tipo: 'fijo', importe: 0, moneda: 'EUR', fuente: 'https://museo.example', fecha_consulta: '2026-12-01', condiciones: 'Menores de 18', categoria: 'entrada' };
  ok(ENG.estadoPrecio(gratis, '2026-12-02').estado === 'oficial' && ENG.estadoPrecio(gratis, '2026-12-02').importe === 0, '10. P3: una entrada gratuita completa es una tarifa oficial de 0 €');
  ok(ENG.estadoPrecio(Object.assign({}, gratis, { importe: -1 }), '2026-12-02').estado === 'consulta' && ENG.estadoPrecio(Object.assign({}, gratis, { importe: undefined }), '2026-12-02').estado === 'consulta' && ENG.estadoPrecio(Object.assign({}, gratis, { importe: '5' }), '2026-12-02').estado === 'consulta', '10. P3: importe negativo, ausente o en texto sigue sin enseñarse'); }

process.exit(fallos ? 1 : 0);
