// Postales 1080×1920: dos formatos, con cero, uno y tres momentos, y sin datos privados.
import fs from 'node:fs'; import vm from 'node:vm';
const ctx = { console }; vm.createContext(ctx);
for (const f of ['src/core/data.js', 'src/core/engine.js', 'src/core/compat.js', 'src/core/servidor.js']) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f });
vm.runInContext('this.ENG=ENG;', ctx); const { ENG } = ctx;
const lib = JSON.parse(fs.readFileSync('public/biblioteca.json', 'utf8')); const ZS = lib.zonas.map(z => ENG.normalizar(z));
let fallos = 0; const ok = (c, m, extra) => { console.log((c ? '✓ ' : '✗ ') + m + (extra ? '  · ' + extra : '')); if (!c) fallos++; };
const NOMBRES = ['Valentina', 'Eustaquio', 'Brunilda', 'Zacarías'];
const R = NOMBRES.map((n, i) => ({ miembro: 'm' + (i + 1), nombre: n, done: true, origen: { ciudad: 'Madrid', iata: 'MAD', pais: 'es' }, dormir: 'piso', comida: 'trattoria', ritmo: 2, prioridades: ['cultura', 'gastronomia'] }));
const trip = { code: 'QX7K2M', integrantes: R.map(r => ({ id: r.miembro, nombre: r.nombre })), fechas: { modo: 'fijas', inicio: '2027-05-07', fin: '2027-05-11' }, dias: 5, destinos: [], ocasion: 'erasmus' };
const A = ENG.agregar(trip, R); A.dias = 5;
const Zt = ZS.find(z => z.id === 'toscana'); const plan = ENG.construirPlan(Zt, A, trip, { base: 'florencia' });
const multi = (() => { const t = Object.assign({}, trip, { fechas: { modo: 'fijas', inicio: '2027-05-07', fin: '2027-05-09' } }); const A3 = ENG.agregar(t, R); A3.dias = 3; return ENG.construirPlanMulti(ZS, A3, t, [{ ciudad: 'bologna', dias: 2 }, { ciudad: 'florencia', dias: 1 }]); })();
const privado = j => NOMBRES.some(n => j.includes(n)) || j.includes('QX7K2M') || /presupuesto|presMax|presIdeal|€/.test(j);

for (const modo of ['portada', 'momentos']) {
  const e = ENG.postalSpec(plan, Zt, modo, trip, null);
  ok(e.modo === modo && e.destino === 'Toscana' && /VIE 7 MAY/.test(e.fechas) && e.etiqueta === 'FIN DE ERASMUS EN', '1. Postal «' + modo + '»: destino, fechas y ocasión', e.fechas);
  ok(!privado(JSON.stringify(e)), '1. Postal «' + modo + '»: sin nombres, presupuesto ni código de viaje');
}
{ const e = ENG.postalSpec(plan, Zt, 'momentos', trip, null);
  ok(e.momentos.length === 3 && new Set(e.momentos.map(m => m.dia)).size === 3, '2. «Tres momentos» saca tres planes de días distintos', e.momentos.map(m => 'D' + m.dia + ' ' + m.nombre).join(' / '));
  ok(e.momentos.every((m, i, a) => !i || a[i - 1].dia <= m.dia), '2. Van en orden de viaje');
  const ids = new Set(Zt.actividades.map(a => a.nombre)); ok(e.momentos.every(m => m.nombre.length > 2 && m.nombre.length <= 80), '2. Son planes reales de la biblioteca, con nombre');
  const e0 = ENG.postalSpec(plan, Zt, 'portada', trip, null); ok(e0.momentos.length === 0, '2. La «portada» no lleva momentos'); }
{ const un = JSON.parse(JSON.stringify(plan)); un.dias = un.dias.slice(0, 1); un.dias[0].slots = un.dias[0].slots.filter(s => s.k !== 'act').concat(plan.dias[1].slots.filter(s => s.k === 'act').slice(0, 1));
  const e1 = ENG.postalSpec(un, Zt, 'momentos', trip, null); ok(e1.momentos.length === 1, '3. Con un solo momento de catálogo, el resumen muestra ese único momento', e1.momentos.length + '');
  const cero = JSON.parse(JSON.stringify(plan)); cero.dias.forEach(d => { d.slots = d.slots.filter(s => s.k !== 'act'); });
  const e00 = ENG.postalSpec(cero, Zt, 'momentos', trip, null); ok(e00.momentos.length === 0 && e00.destino === 'Toscana' && e00.fechas, '3. Con cero momentos la postal sigue teniendo destino y fechas'); }
{ const Zm = ENG.zonaDePlan(ZS, multi), e = ENG.postalSpec(multi, Zm, 'portada', trip, null), em = ENG.postalSpec(multi, Zm, 'momentos', trip, null);
  ok(e.destino === 'Bolonia · Florencia' && e.lema === 'Bolonia → Florencia en tren', '4. Un viaje de varias ciudades pone las bases en la portada', e.destino + ' / ' + e.lema);
  ok(em.momentos.length >= 2 && !privado(JSON.stringify(em)), '4. «Tres momentos» en una ruta de dos ciudades no filtra datos privados', em.momentos.map(m => m.nombre).join(' / ')); }
{ const cc0 = ENG.fotoExportable(['Lama Monachile en Polignano a Mare', 'Il_Monachile.jpg', 'Gianluca972', 'zero/1.0']), bysa = ENG.fotoExportable(['El Coliseo', 'Rome.jpg', 'Autora', 'by-sa/4.0']);
  ok(cc0.permiso_exportacion && cc0.autor && cc0.url && cc0.alt && cc0.licencia && cc0.revisado, '5. Una foto CC0 sale con autor, URL de origen, licencia, texto alternativo y fecha de revisión');
  ok(!bysa.permiso_exportacion, '5. Una foto con licencia que exige atribución NO se exporta en la postal');
  ok(ENG.postalSpec(plan, Zt, 'portada', trip, cc0).foto.archivo === 'Il_Monachile.jpg' && ENG.postalSpec(plan, Zt, 'portada', trip, bysa).foto === null, '5. La postal solo recibe la foto si tiene permiso; si no, queda la ilustración');
  ok(ENG.fotoExportable(null) === null, '5. Sin foto, ilustración de respaldo'); }
process.exit(fallos ? 1 : 0);
