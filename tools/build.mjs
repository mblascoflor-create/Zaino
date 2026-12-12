// Construye la web publicable en dist/ y el núcleo compartido de las funciones del servidor.
//   node tools/build.mjs            → dist/ (para Cloudflare Pages / Netlify) + supabase/functions/_shared/*
// No necesita dependencias: solo Node 18+.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { renderExplorador } from './explorar-italia.mjs';
import { grabadoPostalBoloniaFlorencia } from '../src/app/identidad-postal.js';
import { visitas, descubrimientos } from '../biblioteca/visitas-it.mjs';
const H = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = f => fs.readFileSync(path.join(H, f), 'utf8');
const OUT = path.join(H, 'dist');
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const VERSION = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);

// 1. Núcleo (mismo código en el navegador y en el servidor)
const NUCLEO = ['src/core/data.js', 'src/core/engine.js', 'src/core/compat.js', 'src/core/servidor.js'];
const nucleo = NUCLEO.map(rd).join('\n;\n');
fs.writeFileSync(path.join(H, 'supabase/functions/_shared/zaino-core.mjs'),
  '// GENERADO por tools/build.mjs — no editar a mano (edita src/core/*)\n' + nucleo + '\nexport { ENG, COMPAT, SERVIDOR };\n');
fs.copyFileSync(path.join(H, 'public/biblioteca.json'), path.join(H, 'supabase/functions/_shared/biblioteca.json'));

// 2. Bundle del navegador
const fichas = Object.values(visitas).concat(Object.values(descubrimientos).flat());
const editorial = 'var FOTOS_IT='+rd('biblioteca/fotos-it.json')+';var ARTE_IT='+rd('biblioteca/arte-it.json')+
  ';var ARTE_BOLONIA_FLORENCIA='+JSON.stringify(grabadoPostalBoloniaFlorencia())+
  ';var VISITAS_IT='+JSON.stringify(Object.fromEntries(fichas.map(v=>[v.id,v])));
const identidad = '<style>\n'+rd('src/app/editorial.css')+'\n</style>';
const js = [nucleo, editorial, rd('src/core/art.js'), rd('src/app/ilustraciones.js'), rd('src/app/marca.js'), rd('src/app/store.js'), rd('src/app/cola.js'), rd('src/app/confianza.js'), rd('src/app/almacen.js'), rd('src/app/itinerario.js'), rd('src/app/editorial.js'), rd('src/app/app.js')].join('\n;\n');
fs.writeFileSync(path.join(OUT, 'app.js'), '/* Zaino ' + VERSION + ' */\nvar ZAINO_VERSION = ' + JSON.stringify(VERSION) + ';\n' + js);
execFileSync(process.execPath, ['--check', path.join(OUT, 'app.js')]);

// 3. index.html
let head = rd('src/app/head.html').replace('<meta name="claude:viewport-fit-sides" content="cover">\n', '')
  // Título para buscadores (propuesta SEO de Gemini, turno 27-nov 20:30). El de la versión de prueba (dist-artefacto) no cambia.
  .replace('<title>Zaino</title>', '<title>Organizar viaje a Italia en grupo gratis | Zaino</title>');
const html = '<!doctype html><html lang="es"><head><meta charset="utf-8">' +
  '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">' +
  '<meta name="theme-color" content="#fcf4e3" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#142838" media="(prefers-color-scheme: dark)"><meta name="description" content="¿Viaje a Italia con amigos? Responded unas preguntas desde el móvil y descubrid qué destino, fechas y planes encajan a todo el grupo. Gratis, sin registro.">' +
  '<meta property="og:title" content="Organizar viaje a Italia en grupo | Zaino"><meta property="og:description" content="Responde unas preguntas desde tu móvil y sale el plan del grupo.">' +
  '<meta property="og:image" content="icons/icon-512.png"><meta name="referrer" content="no-referrer">' +
  '<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icons/favicon.svg" type="image/svg+xml"><link rel="icon" href="icons/favicon-32.png" sizes="32x32"><link rel="apple-touch-icon" href="icons/apple-touch-icon.png">' +
  '<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Zaino">' +
  '<style>:root{box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0;padding:0;background:#fcf4e3;color:#193957}[hidden]{display:none!important}</style>' +
  head + identidad + '</head><body>\n<div id="app" aria-live="polite"></div>\n' +
  '<p style="text-align:center;font:13px system-ui;padding:18px 12px 90px;margin:0"><a href="privacidad" style="color:inherit">Privacidad</a> · <a href="aviso-legal" style="color:inherit">Aviso legal</a> · <a href="cookies" style="color:inherit">Cookies</a></p>\n' +
  '<script src="config.js"></script>\n<script src="vendor/supabase-2.119.0.js"></script>\n<script src="local-db.js"></script>\n' +
  '<script src="app.js?v=' + VERSION + '"></script>\n' +
  '<script>if("serviceWorker" in navigator && location.protocol==="https:") addEventListener("load", function(){ navigator.serviceWorker.register("sw.js").catch(function(){}); });</script>\n' +
  '</body></html>\n';
fs.writeFileSync(path.join(OUT, 'index.html'), html);

// 4. Estáticos
const cp = (a, b) => { fs.mkdirSync(path.dirname(path.join(OUT, b)), { recursive: true }); fs.cpSync(path.join(H, a), path.join(OUT, b), { recursive: true }); };
cp('public/biblioteca.json', 'biblioteca.json');
cp('public/vendor', 'vendor');
cp('public/icons', 'icons');
cp('public/fotos', 'fotos');
cp('public/fonts', 'fonts'); // fuentes propias (OFL), sin pedir nada a Google
cp('src/app/local-db.js', 'local-db.js');
// config.js: si existe public/config.js (el tuyo, con tus claves públicas) se usa; si no, la plantilla vacía (modo prueba)
cp(fs.existsSync(path.join(H, 'public/config.js')) ? 'public/config.js' : process.env.WORKERS_CI_BRANCH === 'oficina/claude-italia' ? 'config.beta.js' : (process.env.ZAINO_PROD || process.env.WORKERS_CI || process.env.CF_PAGES) ? 'config.produccion.js' : 'config.ejemplo.js', 'config.js');
// Páginas guía (SEO): src/paginas/<nombre>.html → dist/<nombre>.html, con su FAQ (<nombre>.faq.json) en HTML y en JSON-LD
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PAGINAS = fs.readdirSync(path.join(H, 'src/paginas')).filter(f => f.endsWith('.html'));
for (const f of PAGINAS) {
  if (f === 'explorar-italia.html') {
    fs.writeFileSync(path.join(OUT, f), renderExplorador(rd('src/paginas/' + f), JSON.parse(rd('public/biblioteca.json'))));
    continue;
  }
  const faqF = path.join(H, 'src/paginas', f.replace(/\.html$/, '.faq.json'));
  const faq = fs.existsSync(faqF) ? JSON.parse(fs.readFileSync(faqF, 'utf8')) : [];
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: faq.map(q => ({ '@type': 'Question', name: q.p, acceptedAnswer: { '@type': 'Answer', text: q.r } })) }).replace(/</g, '\\u003c');
  const faqHtml = faq.map(q => '<details><summary>' + esc(q.p) + '</summary><p>' + esc(q.r) + '</p></details>').join('\n');
  fs.writeFileSync(path.join(OUT, f), rd('src/paginas/' + f).replace('__FAQ_JSONLD__', () => ld).replace('__FAQ_HTML__', () => faqHtml));
}
const URL_PUBLICA = 'https://zaino.mblascoflor.workers.dev/';
fs.writeFileSync(path.join(OUT, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + URL_PUBLICA + 'sitemap.xml\n');
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  ['', ...PAGINAS.map(f => f.replace(/\.html$/, ''))].map(p => '<url><loc>' + URL_PUBLICA + p + '</loc></url>').join('\n') + '\n</urlset>\n');
fs.writeFileSync(path.join(OUT, 'sw.js'),rd('src/app/sw.js').replace('__VERSION__', VERSION));
fs.writeFileSync(path.join(OUT, 'manifest.webmanifest'), JSON.stringify({
  name: 'Zaino · viajes en grupo', short_name: 'Zaino', start_url: './', scope: './', display: 'standalone',
  background_color: '#fcf4e3', theme_color: '#193957', lang: 'es', description: 'Planes de viaje en grupo: cada uno responde desde su móvil y sale el plan.',
  icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' }, { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }]
}, null, 1));
// Cabeceras de seguridad (Cloudflare Pages y Netlify leen _headers)
fs.writeFileSync(path.join(OUT, '_headers'), `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  X-Frame-Options: DENY
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob: https:; connect-src 'self' https://*.supabase.co wss://*.supabase.co; frame-ancestors 'none'; base-uri 'self'
/sw.js
  Cache-Control: no-cache
/config.js
  Cache-Control: no-cache
`);
// 5. Versión de prueba para publicar como artefacto de Claude (sin servidor propio): una sola página + biblioteca.json
const OUTA = path.join(H, 'dist-artefacto'); fs.rmSync(OUTA, { recursive: true, force: true }); fs.mkdirSync(OUTA);
fs.writeFileSync(path.join(OUTA, 'index.html'), rd('src/app/head.html').replace('<title>Zaino</title>', '<title>Zaino beta</title>') + identidad + '\n<div id="app" aria-live="polite"></div>\n' +
  '<script>window.ZAINO_CONFIG = {urlPublica: ' + JSON.stringify(process.env.ZAINO_URL_ARTEFACTO || '') + '};</script>\n<script>\n' + js + '\n</script>\n');
fs.copyFileSync(path.join(H, 'public/biblioteca.json'), path.join(OUTA, 'biblioteca.json'));
fs.cpSync(path.join(H, 'public/fotos'), path.join(OUTA, 'fotos'), {recursive:true});
fs.cpSync(path.join(H, 'public/fonts'), path.join(OUTA, 'fonts'), {recursive:true});
const kb = f => Math.round(fs.statSync(path.join(OUT, f)).size / 1024);
console.log('OK dist/ v' + VERSION + ' · app.js ' + kb('app.js') + ' KB · biblioteca ' + kb('biblioteca.json') + ' KB · núcleo del servidor regenerado');

// 6. Para hacerlo todo desde el navegador (sin terminal): funciones en un solo archivo y SQL en uno
const OUTF = path.join(H, 'dist-funciones'); fs.mkdirSync(OUTF, { recursive: true });
let hayEsbuild = true; try { await import('esbuild'); } catch { hayEsbuild = false; }
if (hayEsbuild) { await import('./funciones.mjs'); } else console.log('· dist-funciones/ no se ha regenerado (falta esbuild: npm install)');
const migs = fs.readdirSync(path.join(H, 'supabase/migrations')).filter((f) => f.endsWith('.sql')).sort();
fs.writeFileSync(path.join(OUTF, 'base-de-datos-todo-en-uno.sql'), migs.map((f) => '-- ===== ' + f + ' =====\n' + rd('supabase/migrations/' + f)).join('\n\n'));
// 7. La web lleva también los archivos de instalación (código abierto, sin secretos) para poder montar el servidor desde el navegador
if (hayEsbuild) {
  fs.mkdirSync(path.join(OUT, 'setup'), { recursive: true });
  // solo lo que necesita la función ligera (Cloudflare no acepta archivos .ts en una subida de archivos estáticos)
  fs.copyFileSync(path.join(OUTF, 'zaino-core.js'), path.join(OUT, 'setup', 'zaino-core.js'));
  fs.copyFileSync(path.join(H, 'supabase/migrations/20261111000001_esquema.sql'), path.join(OUT, 'setup', 'esquema.sql'));
  fs.appendFileSync(path.join(OUT, '_headers'), '/setup/*\n  Access-Control-Allow-Origin: *\n  Cache-Control: no-cache\n/biblioteca.json\n  Access-Control-Allow-Origin: *\n');
  // app.js más ligero
  const { transformSync } = await import('esbuild');
  fs.writeFileSync(path.join(OUT, 'app.js'), transformSync(fs.readFileSync(path.join(OUT, 'app.js'), 'utf8'), { minify: true, legalComments: 'none' }).code);
}
