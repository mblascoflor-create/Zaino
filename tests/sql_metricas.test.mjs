// Métricas anónimas y avisos (migración 20261129000001) en PostgreSQL real (PGlite),
// con los permisos por defecto de Supabase (que dan EXECUTE y tablas a anon/authenticated).
import { PGlite } from '@electric-sql/pglite';
import fs from 'node:fs';
const db = new PGlite();
const ok = (c, m) => { if (!c) { console.error('✗', m); process.exitCode = 1; } else console.log('✓', m); };
await db.exec(`
  create schema if not exists auth;
  do $$ begin create role anon nologin; exception when duplicate_object then null; end $$;
  do $$ begin create role authenticated nologin; exception when duplicate_object then null; end $$;
  alter default privileges in schema public grant execute on functions to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  create or replace function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema public to anon, authenticated; grant usage on schema auth to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
`);
await db.exec(fs.readFileSync(new URL('../supabase/migrations/20261129000001_metricas_avisos.sql', import.meta.url), 'utf8'));
await db.exec(fs.readFileSync(new URL('../supabase/migrations/20261129000002_metricas_refuerzo.sql', import.meta.url), 'utf8'));
const A = '11111111-1111-1111-1111-111111111111', B = '22222222-2222-2222-2222-222222222222';
async function como(rol, u, sql, params) {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${u || ''}', false); set role ${rol};`);
  try { return await db.query(sql, params); } finally { await db.exec('reset role;'); }
}
async function falla(rol, u, sql, params) { try { await como(rol, u, sql, params); return null; } catch (e) { return e.message; } }
const resumen = async (rol = 'anon', dias = 7) => Object.fromEntries((await como(rol, null, 'select tipo, n from public.metricas_resumen($1)', [dias])).rows.map((r) => [r.tipo, Number(r.n)]));

// Upgrade: conserva el cupo antiguo y elimina sus identificadores de la tabla anterior.
const D = '44444444-4444-4444-4444-444444444444';
await db.exec(`insert into avisos_cupo(sesion,dia,n) values ('${D}', current_date, 5)`);
await db.exec(fs.readFileSync(new URL('../supabase/migrations/20261129000002_metricas_refuerzo.sql', import.meta.url), 'utf8'));
ok(/demasiados_avisos/.test(await falla('authenticated', D, "select public.enviar_aviso('no')") || ''), 'el refuerzo conserva el límite anterior');
ok((await db.query('select count(*)::int n from avisos_cupo')).rows[0].n === 0, 'el refuerzo limpia el contador anterior');
// 1. Eventos
await como('authenticated', A, `select public.registrar_evento('viaje_creado')`);
await como('authenticated', B, `select public.registrar_evento('viaje_creado')`);
await como('authenticated', A, `select public.registrar_evento('plan_visto')`);
let m = await resumen();
ok(m.viaje_creado === 2 && m.plan_visto === 1, 'registrar_evento suma 1 por llamada y metricas_resumen lo agrega por tipo');
ok((await db.query('select count(*)::int n from eventos_dia')).rows[0].n === 2, 'una sola fila por día y tipo (upsert)');
const cols = (await db.query(`select column_name from information_schema.columns where table_schema='public' and table_name='eventos_dia' order by 1`)).rows.map((r) => r.column_name).join(',');
ok(cols === 'dia,n,tipo', 'eventos_dia no tiene ni usuario, ni IP, ni texto libre (' + cols + ')');
for (const mal of ['otro', 'viaje_creado; drop table avisos', '', 'VIAJE_CREADO']) {
  ok(/tipo_no_valido/.test(await falla('authenticated', A, `select public.registrar_evento($1)`, [mal]) || ''), 'rechaza el tipo ' + JSON.stringify(mal));
}
ok(/tipo_no_valido/.test(await falla('authenticated', A, `select public.registrar_evento(null)`) || ''), 'rechaza un tipo nulo');
ok(/permission denied/.test(await falla('anon', null, `select public.registrar_evento('viaje_creado')`) || ''), 'sin sesión (anon) no se registran eventos');
// días antiguos fuera de la ventana
await db.exec(`insert into eventos_dia(dia, tipo, n) values (current_date - 30, 'error_js', 9)`);
ok(!('error_js' in await resumen('anon', 7)) && (await resumen('anon', 60)).error_js === 9, 'metricas_resumen respeta la ventana de días');
ok((await resumen('anon', 100000)).error_js === 9 && (await resumen('anon', -5)).viaje_creado === 2, 'p_dias raros se acotan (1..365) sin fallar');
ok((await resumen('authenticated')).viaje_creado === 2, 'metricas_resumen también para usuarios con sesión');

// 2. Tablas cerradas
for (const rol of ['anon', 'authenticated']) {
  for (const t of ['eventos_dia', 'avisos', 'cupos_sesion', 'avisos_cupo']) {
    ok(/permission denied/.test(await falla(rol, A, `select * from public.${t}`) || ''), `${rol} no puede leer ${t}`);
  }
  ok(/permission denied/.test(await falla(rol, A, `insert into public.eventos_dia(tipo, n) values ('viaje_creado', 1000)`) || ''), `${rol} no puede inflar eventos_dia a mano`);
  ok(/permission denied/.test(await falla(rol, A, `insert into public.avisos(texto) values ('x')`) || ''), `${rol} no puede escribir avisos a mano`);
}
for (const f of ['tipos_evento()', 'pantallas_aviso()', "contar_sesion('evento')"]) {
  ok(/permission denied/.test(await falla('authenticated', A, `select public.${f}`) || ''), 'la función auxiliar ' + f + ' no es pública');
}

// 3. Avisos
await como('authenticated', A, `select public.enviar_aviso($1, $2, $3)`, ['  El botón de gastos no hace nada  ', 'plan-lista', '20261129174501']);
const av = (await db.query('select * from avisos')).rows;
ok(av.length === 1 && av[0].texto === 'El botón de gastos no hace nada' && av[0].pantalla === 'plan-lista' && av[0].version === '20261129174501', 'enviar_aviso guarda texto (recortado), pantalla y versión');
const colsA = (await db.query(`select column_name from information_schema.columns where table_schema='public' and table_name='avisos' order by 1`)).rows.map((r) => r.column_name).join(',');
ok(colsA === 'creado,id,pantalla,texto,version', 'la tabla avisos no guarda quién lo envía (' + colsA + ')');
ok((await resumen()).aviso_enviado === 1, 'cada aviso suma un aviso_enviado en las métricas');
for (const mal of ['', '   ', 'x'.repeat(501)]) {
  ok(/texto_no_valido/.test(await falla('authenticated', A, `select public.enviar_aviso($1)`, [mal]) || ''), 'rechaza un aviso de ' + mal.length + ' caracteres');
}
ok(!(await falla('authenticated', A, `select public.enviar_aviso($1)`, ['x'.repeat(500)])), 'acepta 500 caracteres justos (y sin pantalla ni versión)');
await como('authenticated', A, `select public.enviar_aviso('tres', repeat('p', 200), repeat('v', 200))`);
let r3 = (await db.query(`select pantalla, version from avisos where texto='tres'`)).rows[0];
ok(r3.pantalla === 'otra' && r3.version === null, 'pantalla desconocida se guarda como «otra» y una versión demasiado larga no se guarda');
await como('authenticated', A, `select public.enviar_aviso('cuatro', 'perfil', '<script>alert(1)</script>')`);
r3 = (await db.query(`select pantalla, version from avisos where texto='cuatro'`)).rows[0];
ok(r3.pantalla === 'perfil' && r3.version === null, 'versión con formato raro no se guarda; pantalla conocida sí');
await como('authenticated', A, `select public.enviar_aviso('cinco')`);
ok(/demasiados_avisos/.test(await falla('authenticated', A, `select public.enviar_aviso('seis')`) || ''), 'el sexto aviso del día de la misma sesión se rechaza');
ok(/demasiados_avisos/.test(await falla('authenticated', A, `select public.enviar_aviso('siete')`) || ''), 'y sigue rechazado después');
ok(!(await falla('authenticated', B, `select public.enviar_aviso('soy otra sesión')`)), 'otra sesión sí puede enviar');
ok((await db.query('select count(*)::int n from avisos')).rows[0].n === 6, 'solo se guardan los 6 avisos permitidos (5 + 1)');
ok(/permission denied/.test(await falla('anon', null, `select public.enviar_aviso('hola')`) || ''), 'sin sesión (anon) no se envían avisos');
// el contador viejo se limpia en la siguiente llamada (aviso o evento) de cualquier usuario
await db.exec(`insert into cupos_sesion(sesion, dia, clase, n) values ('${B}', current_date - 5, 'aviso', 3)`);
await como('authenticated', B, `select public.enviar_aviso('otra')`);
ok((await db.query(`select count(*)::int n from cupos_sesion where dia < current_date - 1`)).rows[0].n === 0, 'el contador de avisos de días anteriores se borra con un aviso');
await db.exec(`insert into cupos_sesion(sesion, dia, clase, n) values ('${B}', current_date - 3, 'evento', 9)`);
await como('authenticated', A, `select public.registrar_evento('plan_visto')`);
ok((await db.query(`select count(*)::int n from cupos_sesion where dia < current_date - 1`)).rows[0].n === 0, 'y también con cualquier evento');
// 4. Abuso: una sesión no puede inflar las métricas sin límite
const C = '33333333-3333-3333-3333-333333333333';
const antes = (await resumen()).union_viaje || 0;
for (let i = 0; i < 320; i++) await como('authenticated', C, `select public.registrar_evento('union_viaje')`);
ok((await resumen()).union_viaje - antes === 300, 'una sesión solo suma 300 eventos al día; el resto se ignora sin error');
ok(!(await falla('authenticated', A, `select public.registrar_evento('union_viaje')`)) && (await resumen()).union_viaje - antes === 301, 'otra sesión sigue contando');
// la migración se puede volver a aplicar sin romper nada
await db.exec(fs.readFileSync(new URL('../supabase/migrations/20261129000002_metricas_refuerzo.sql', import.meta.url), 'utf8'));
ok((await db.query('select count(*)::int n from avisos')).rows[0].n === 7 && (await resumen()).viaje_creado === 2, 'aplicar la migración dos veces no borra datos');
