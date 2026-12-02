import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { fotos, viajePiloto } from '../biblioteca/ciudades-it.mjs';

const datos = ['data','engine','art'].map(nombre=>readFileSync(new URL(`../src/core/${nombre}.js`, import.meta.url), 'utf8')).join('\n;\n');
const { CIUDADES_IT, CORREDORES, ENG, ART } = runInNewContext(datos + '\n;({ CIUDADES_IT, CORREDORES, ENG, ART })');
const corredores = [{nombre:'De los pórticos al Renacimiento', ciudades:['bologna','florencia'], destacado:true}, ...CORREDORES];

const formatoEUR = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2, minimumFractionDigits: 0 });
const fechaItalia = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit' });
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const accion = (url, label) => url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>` : '';
function https(value) {
  try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password ? url.href : ''; }
  catch { return ''; }
}

export function datosExplorador(lib) {
  const zonas = new Map(lib.zonas.map(zona => [zona.id, zona]));
  const porId = new Map();
  for (const [id, {nombre, zona:zonaId, base:baseId}] of Object.entries(CIUDADES_IT)) {
    const zona = zonas.get(zonaId);
    const base = zona?.bases.find(base => base.id === baseId);
    if (!base || porId.has(id)) throw new Error(`Ciudad inválida: ${id} (${zonaId}/${baseId})`);
    porId.set(id, { id, nombre, zona, base });
  }
  if (porId.size !== 30) throw new Error('El explorador necesita 30 ciudades únicas.');
  const cubiertas = new Set();
  for (const ruta of corredores) {
    if (new Set(ruta.ciudades).size !== ruta.ciudades.length || ruta.ciudades.length < 2) throw new Error(`Corredor inválido: ${ruta.id}`);
    for (const id of ruta.ciudades) {
      if (!porId.has(id)) throw new Error(`Ciudad desconocida en ${ruta.id}: ${id}`);
      cubiertas.add(id);
    }
  }
  if (cubiertas.size !== porId.size) throw new Error('Hay ciudades sin corredor.');
  return porId;
}

export function tarifasVigentes(precio, hoy) {
  if (precio?.calidad !== 'verificado') return [];
  const exacta = Number.isFinite(precio.min) && precio.min === precio.max;
  const tarifas = precio.tarifas?.length ? precio.tarifas : exacta ? [{importe:precio.min, concepto:precio.concepto}] : [];
  return tarifas.flatMap(tarifa => {
    const fecha = tarifa.comprobado || precio.comprobado;
    const vigencia = tarifa.vigente_hasta || precio.vigente_hasta;
    const revision = /^\d{4}-\d{2}-\d{2}$/.test(fecha ?? '') ? Date.parse(fecha) : NaN;
    const dias = (Date.parse(hoy) - revision) / 86400000;
    const fuente = https(tarifa.fuente || precio.fuente);
    const moneda = tarifa.moneda || precio.moneda;
    if (!fuente || moneda !== 'EUR' || !Number.isFinite(tarifa.importe) || tarifa.importe < 0 || !tarifa.concepto ||
        !Number.isFinite(dias) || dias < 0 || dias > 30 || (vigencia && vigencia < hoy)) return [];
    return [{ ...tarifa, fuente, fecha, vigencia }];
  });
}

function ficha(a, hoy) {
  const web = ['reserva', 'oficial'].includes(a.enlace_tipo) ? https(a.enlace) : '';
  const reservaComprobada = a.enlace_tipo === 'reserva' && a.verificado_via === 'fetch';
  const tarifas = tarifasVigentes(a.precio, hoy);
  const precios = tarifas.length ? `<ul class="tarifas">${tarifas.map(t => `<li data-comprobado="${esc(t.fecha)}" data-vigente="${esc(t.vigencia)}"><strong>${formatoEUR.format(t.importe)}</strong> ${esc(t.concepto)}<br><small>${accion(t.fuente, `Fuente · ${t.fecha}`)}</small></li>`).join('')}</ul>` : '';
  const mapa = a.geo?.length === 2 && a.geo.every(Number.isFinite) ? `https://www.google.com/maps/search/?api=1&query=${a.geo.join('%2C')}` : '';
  const etiqueta = !tarifas.length ? 'Consulta tarifa' : reservaComprobada ? 'Ver producto de reserva' : 'Web oficial';
  return `<li><strong>${esc(a.nombre)}</strong>${precios}${precios && a.precio.nota ? `<p data-nota-tarifa>${esc(a.precio.nota)}</p>` : ''}<div class="enlaces">${web ? `<a data-web-tarifa href="${esc(web)}" target="_blank" rel="noopener noreferrer">${etiqueta}</a>` : ''}${accion(mapa, 'Cómo llegar')}</div></li>`;
}

function foto([archivo, alt, wiki, autor, licencia, edicion]) {
  const permiso = licencia.startsWith('zero/') ? 'publicdomain' : 'licenses';
  return `<figure><img src="fotos/${esc(archivo)}" alt="${esc(alt)}" decoding="async"><figcaption>${accion(`https://commons.wikimedia.org/wiki/File:${wiki}`, `${autor} / Wikimedia Commons`)} · ${accion(`https://creativecommons.org/${permiso}/${licencia}/`, `CC ${licencia.toUpperCase()}`)}${edicion?' · '+esc(edicion):''}</figcaption></figure>`;
}

export function renderExplorador(template, lib, hoy = fechaItalia.format(new Date())) {
  const catalogo = datosExplorador(lib);
  const normalizadas=new Map();
  function ilustracion(zona){
    if(!normalizadas.has(zona.id)) normalizadas.set(zona.id, ENG.normalizar(zona));
    return `<figure class="ciudad-il"><div aria-hidden="true">${ART.vista(normalizadas.get(zona.id),true)}</div><figcaption>Ilustración de la zona · ${esc(normalizadas.get(zona.id).corto)}</figcaption></figure>`;
  }
  const porActividad = new Map(lib.zonas.filter(z => ['emilia-romana-gastronomica', 'toscana'].includes(z.id)).flatMap(z => z.actividades.map(a => [a.id, a])));
  const piloto = viajePiloto.dias.map(dia => `<li><h3>${esc(dia.titulo)}</h3><ul>${dia.paradas.map(p => `<li>${esc(p)}</li>`).join('')}</ul><ul class="lugares">${dia.actividades.map(id => {
    const actividad = porActividad.get(id);
    if (!actividad) throw new Error(`Falta la actividad piloto ${id}`);
    return ficha(actividad, hoy);
  }).join('')}</ul></li>`).join('');
  const rutas = corredores.map(r => `<article class="ruta" data-ruta="${r.ciudades.join(' ')}"><h3>${esc(r.nombre)}</h3><p class="paradas">${r.ciudades.map(id => `<a href="#ciudad-${id}">${esc(catalogo.get(id).nombre)}</a>`).join('<span aria-hidden="true">→</span>')}</p>${r.destacado ? '<a href="#piloto">Ver la escapada de 3 días</a>' : ''}</article>`).join('');
  const tarjetas = [...catalogo.values()].map(({id, nombre, zona, base}) => {
    const act = zona.actividades.filter(a => a.base === base.id && ['oficial', 'reserva'].includes(a.enlace_tipo) && https(a.enlace));
    act.sort((a, b) => tarifasVigentes(b.precio, hoy).length - tarifasVigentes(a.precio, hoy).length);
    const img = fotos[id] ? foto(fotos[id]) : ilustracion(zona);
    return `<article class="ciudad" id="ciudad-${id}" data-ciudad="${id}"><h3>${esc(nombre)}</h3><p>${esc(base.por_que)}</p>${img}<button type="button" data-elegir="${id}" aria-pressed="false" hidden>Combinar <span class="sr">${esc(nombre)}</span></button>${act.length ? `<details><summary>Planes con web desde esta base</summary><ul class="lugares">${act.slice(0, 3).map(a => ficha(a, hoy)).join('')}</ul></details>` : ''}</article>`;
  }).join('');
  return template.replace('__FOTO__', () => foto(fotos.portada)).replace('__TREN__', () => accion(viajePiloto.transporte, 'Consulta tarifa y horarios del tren')).replace('__PILOTO__', () => piloto).replace('__RUTAS__', () => rutas).replace('__CIUDADES__', () => tarjetas);
}
