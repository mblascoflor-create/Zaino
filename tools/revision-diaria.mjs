// Revisión diaria (09:00 Europe/Madrid): comprueba caducidad de tarifas, fuentes de trenes y datos de ciudades y anota el resultado.
// Uso: node tools/revision-diaria.mjs   → añade una línea a biblioteca/registro-revision.jsonl
// La plataforma no deja activarlo desde aquí: hay que programarlo a las 09:00 (cron `0 9 * * *` con TZ=Europe/Madrid o una Action de GitHub).
import fs from 'node:fs'; import vm from 'node:vm';
const ctx = { console }; vm.createContext(ctx);
for (const f of ['src/core/data.js', 'src/core/engine.js']) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f });
vm.runInContext('this.ENG=ENG; this.TRAMOS_TREN=TRAMOS_TREN; this.CIUDADES_IT=CIUDADES_IT; this.CORREDORES=CORREDORES;', ctx);
const { ENG, TRAMOS_TREN, CIUDADES_IT, CORREDORES } = ctx;
const hoy = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
const incidencias = [];
for (const [par, t] of Object.entries(TRAMOS_TREN)) {
  const dias = Math.round((new Date(hoy + 'T12:00:00') - new Date(t.consultado + 'T12:00:00')) / 86400000);
  if (dias > 30) incidencias.push({ tipo: 'tren_sin_revisar', par, dias });
  if (ENG.estadoPrecio(t.precio, hoy).estado === 'caducado') incidencias.push({ tipo: 'precio_caducado', par });
}
for (const [id, c] of Object.entries(CIUDADES_IT)) if (!CORREDORES.some(k => k.ciudades.includes(id))) incidencias.push({ tipo: 'ciudad_sin_corredor', id });
const linea = { fecha: hoy, ciudades: Object.keys(CIUDADES_IT).length, trenes: Object.keys(TRAMOS_TREN).length, estado: incidencias.length ? 'incidencia' : 'verificado', incidencias };
fs.appendFileSync('biblioteca/registro-revision.jsonl', JSON.stringify(linea) + '\n');
console.log(JSON.stringify(linea));
