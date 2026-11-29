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
const A = '11111111-1111-1111-1111-111111111111', B = '22222222-2222-2222-2222-222222222222';
async function como(rol, u, sql, params) {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${u || ''}', false); set role ${rol};`);
  try { return await db.query(sql, params); } finally { await db.exec('reset role;'); }
}
async function falla(rol, u, sql, params) { try { await como(rol, u, sql, params); return null; } catch (e) { return e.message; } }
const resumen = async (rol = 'anon', dias = 7) => Object.fromEntries((await como(rol, null, 'select tipo, n from public.metricas_resumen($1)', [dias])).rows.map((r) => [r.tipo, Number(r.n)]));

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
  for (const t of ['eventos_dia', 'avisos', 'avisos_cupo']) {
    ok(/permission denied/.test(await falla(rol, A, `select * from public.${t}`) || ''), `${rol} no puede leer ${t}`);
  }
  ok(/permission denied/.test(await falla(rol, A, `insert into public.eventos_dia(tipo, n) values ('viaje_creado', 1000)`) || ''), `${rol} no puede inflar eventos_dia a mano`);
  ok(/permission denied/.test(await falla(rol, A, `insert into public.avisos(texto) values ('x')`) || ''), `${rol} no puede escribir avisos a mano`);
}
ok(/permission denied/.test(await falla('authenticated', A, `select public.tipos_evento()`) || ''), 'la función auxiliar tipos_evento no es pública');

// 3. Avisos
await como('authenticated', A, `select public.enviar_aviso($1, $2, $3)`, ['  El botón de gastos no hace nada  ', 'plan', '20261129']);
const av = (await db.query('select * from avisos')).rows;
ok(av.length === 1 && av[0].texto === 'El botón de gastos no hace nada' && av[0].pantalla === 'plan' && av[0].version === '20261129', 'enviar_aviso guarda texto (recortado), pantalla y versión');
const colsA = (await db.query(`select column_name from information_schema.columns where table_schema='public' and table_name='avisos' order by 1`)).rows.map((r) => r.column_name).join(',');
ok(colsA === 'creado,id,pantalla,texto,version', 'la tabla avisos no guarda quién lo envía (' + colsA + ')');
ok((await resumen()).aviso_enviado === 1, 'cada aviso suma un aviso_enviado en las métricas');
for (const mal of ['', '   ', 'x'.repeat(501)]) {
  ok(/texto_no_valido/.test(await falla('authenticated', A, `select public.enviar_aviso($1)`, [mal]) || ''), 'rechaza un aviso de ' + mal.length + ' caracteres');
}
ok(!(await falla('authenticated', A, `select public.enviar_aviso($1)`, ['x'.repeat(500)])), 'acepta 500 caracteres justos (y sin pantalla ni versión)');
await como('authenticated', A, `select public.enviar_aviso('tres', repeat('p', 200), repeat('v', 200))`);
ok((await db.query(`select char_length(pantalla) p, char_length(version) v from avisos where texto='tres'`)).rows[0].p === 40, 'pantalla y versión largas se recortan a 40');
await como('authenticated', A, `select public.enviar_aviso('cuatro')`);
await como('authenticated', A, `select public.enviar_aviso('cinco')`);
ok(/demasiados_avisos/.test(await falla('authenticated', A, `select public.enviar_aviso('seis')`) || ''), 'el sexto aviso del día de la misma sesión se rechaza');
ok(/demasiados_avisos/.test(await falla('authenticated', A, `select public.enviar_aviso('siete')`) || ''), 'y sigue rechazado después');
ok(!(await falla('authenticated', B, `select public.enviar_aviso('soy otra sesión')`)), 'otra sesión sí puede enviar');
ok((await db.query('select count(*)::int n from avisos')).rows[0].n === 6, 'solo se guardan los 6 avisos permitidos (5 + 1)');
ok(/permission denied/.test(await falla('anon', null, `select public.enviar_aviso('hola')`) || ''), 'sin sesión (anon) no se envían avisos');
// el contador viejo se limpia solo
await db.exec(`insert into avisos_cupo(sesion, dia, n) values ('${B}', current_date - 5, 3)`);
await como('authenticated', B, `select public.enviar_aviso('otra')`);
ok((await db.query(`select count(*)::int n from avisos_cupo where dia < current_date - 1`)).rows[0].n === 0, 'el contador de avisos de días anteriores se borra solo');
// la migración se puede volver a aplicar sin romper nada
await db.exec(fs.readFileSync(new URL('../supabase/migrations/20261129000001_metricas_avisos.sql', import.meta.url), 'utf8'));
ok((await db.query('select count(*)::int n from avisos')).rows[0].n === 7 && (await resumen()).viaje_creado === 2, 'aplicar la migración dos veces no borra datos');
