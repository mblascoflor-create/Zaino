// Páginas guía (SEO): se generan en dist/ con FAQ, JSON-LD válido, sin recursos externos y en el sitemap.
import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert/strict'; import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { datosExplorador, renderExplorador, tarifasVigentes } from '../tools/explorar-italia.mjs';
const H = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
execFileSync(process.execPath, [path.join(H, 'tools/build.mjs')], { stdio: 'ignore' });
const D = f => fs.readFileSync(path.join(H, 'dist', f), 'utf8');

const html = D('organizar-viaje-en-grupo.html');
const title = html.match(/<title>([^<]*)<\/title>/)[1];
assert.ok(title.length <= 60, 'title ≤ 60: ' + title.length);
const meta = html.match(/<meta name="description" content="([^"]*)"/)[1];
assert.ok(meta.length <= 160, 'meta description ≤ 160: ' + meta.length);
assert.equal((html.match(/<h1[ >]/g) || []).length, 1, 'un solo H1');
assert.ok(!html.includes('__FAQ_'), 'marcadores sustituidos');
assert.ok(!/(src|href)="https?:\/\//.test(html.replace(/<link rel="canonical"[^>]*>/, '')), 'sin recursos externos (solo el canonical)');

const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
assert.equal(ld['@type'], 'FAQPage');
const faq = JSON.parse(fs.readFileSync(path.join(H, 'src/paginas/organizar-viaje-en-grupo.faq.json'), 'utf8'));
assert.ok(faq.length >= 3, 'al menos 3 preguntas');
assert.equal(ld.mainEntity.length, faq.length);
assert.equal((html.match(/<details>/g) || []).length, faq.length, 'una pregunta visible por cada una del JSON-LD');
for (const q of faq) { assert.ok(q.p && q.r, 'pregunta y respuesta'); assert.ok(!/\bsub(e|ir|an)\b[^.]*\bplan/i.test(q.r), 'las propuestas las calcula Zaino, no se «suben»'); }

const sm = D('sitemap.xml');
assert.ok(sm.includes('/organizar-viaje-en-grupo</loc>'));
assert.ok(D('robots.txt').includes('Sitemap: https://'));
console.log('OK páginas guía: ' + faq.length + ' preguntas, sitemap y robots');

// La portada de la web publicada enlaza la guía (y la versión artefacto no, porque allí no existe)
const app = D('app.js');
assert.ok(app.includes('href="organizar-viaje-en-grupo.html"'), 'la portada enlaza la guía');
assert.ok(fs.existsSync(path.join(H, 'dist', 'organizar-viaje-en-grupo.html')), 'el enlace apunta a una página que existe');
console.log('OK enlace a la guía desde la portada');

const biblioteca = JSON.parse(D('biblioteca.json'));
assert.equal(datosExplorador(biblioteca).size, 30);
const template = fs.readFileSync(path.join(H, 'src/paginas/explorar-italia.html'), 'utf8');
const italia = renderExplorador(template, biblioteca, '2026-12-02');
assert.equal([...italia.matchAll(/data-ciudad="[^"]+"/g)].length, 30);
assert.match(italia, /Bologna Centrale → Firenze Santa Maria Novella/);
assert.match(italia, /Consulta tarifa y horarios del tren/);
assert.match(italia, /Consulta tarifa<\/a>/);
assert.match(italia, /<strong>0\s?€<\/strong>/);
assert.match(italia, /<strong>30\s?€<\/strong>/);
assert.doesNotMatch(italia, /__(?:FOTO|TREN|PILOTO|RUTAS|CIUDADES)__/);
assert.match(app, /href="explorar-italia\.html"/);
assert.match(sm, /\/explorar-italia<\/loc>/);
const precio = {calidad:'verificado', min:0, max:0, concepto:'Entrada general', moneda:'EUR', comprobado:'2026-12-02', fuente:'https://example.com/producto'};
assert.equal(tarifasVigentes(precio, '2026-12-02').length, 1);
assert.equal(tarifasVigentes(precio, '2027-01-02').length, 0);
assert.equal(tarifasVigentes({...precio, fuente:'javascript:alert(1)'}, '2026-12-02').length, 0);
assert.equal(tarifasVigentes({...precio, max:9}, '2026-12-02').length, 0);
console.log('OK explorador de Italia: 30 ciudades, ruta piloto y tarifas verificadas');
