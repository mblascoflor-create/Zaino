// Comprueba los enlaces web de las actividades (HEAD/GET) y escribe un informe.
// Uso: node tools/comprobar-enlaces.mjs   (necesita red; no modifica la biblioteca)
import fs from 'node:fs';
const b = JSON.parse(fs.readFileSync('public/biblioteca.json', 'utf8'));
const urls = new Map();
for (const z of b.zonas) for (const a of z.actividades || [])
  if (/^https:\/\//.test(a.enlace || '') && !/google\.|getyourguide|booking\.com/.test(a.enlace)) urls.set(a.enlace, `${z.id}/${a.id}`);
const malos = [];
let i = 0;
async function uno([u, id]) {
  try {
    const r = await fetch(u, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(15000), headers: { 'user-agent': 'Mozilla/5.0 Zaino-link-check' } });
    if (r.status >= 400 && ![401, 403, 429].includes(r.status)) malos.push({ id, u, estado: r.status });
  } catch (e) { malos.push({ id, u, estado: String(e.cause?.code || e.message) }); }
}
const cola = [...urls];
await Promise.all(Array.from({ length: 8 }, async () => { while (i < cola.length) await uno(cola[i++]); }));
console.log(`Revisados ${urls.size}. Rotos o inaccesibles: ${malos.length}`);
for (const m of malos) console.log(`${m.estado}\t${m.id}\t${m.u}`);
fs.writeFileSync('informe-enlaces.json', JSON.stringify({ fecha: new Date().toISOString(), malos }, null, 1));
