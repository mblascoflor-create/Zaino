-- Métricas anónimas y avisos de usuarios (tarjetas b01 y b02). Migración nueva: no toca las anteriores.
--
-- eventos_dia     recuentos por día y tipo. Sin usuario, sin IP, sin texto libre: solo (día, tipo, n).
-- avisos          lo que alguien escribe en «¿Algo no va?». Sin usuario: texto, pantalla y versión.
-- avisos_cupo     contador auxiliar para el límite diario (máx. 5 avisos por sesión y día).
--                 Guarda la sesión anónima solo para contar; no se cruza con `avisos` (no hay id común
--                 ni hora exacta) y se borra sola a los 2 días.
-- Nadie lee ni escribe estas tablas directamente: solo a través de las funciones de abajo.
-- El equipo lee los avisos desde el panel de Supabase (Table Editor → avisos).
begin;

create table if not exists public.eventos_dia (
  dia  date not null default current_date,
  tipo text not null,
  n    int  not null default 0 check (n >= 0),
  primary key (dia, tipo)
);

create table if not exists public.avisos (
  id       bigint generated always as identity primary key,
  creado   timestamptz not null default now(),
  texto    text not null check (char_length(texto) between 1 and 500),
  pantalla text check (pantalla is null or char_length(pantalla) <= 40),
  version  text check (version is null or char_length(version) <= 40)
);

create table if not exists public.avisos_cupo (
  sesion uuid not null,
  dia    date not null default current_date,
  n      int  not null default 0,
  primary key (sesion, dia)
);

alter table public.eventos_dia enable row level security;
alter table public.avisos      enable row level security;
alter table public.avisos_cupo enable row level security;
-- Sin políticas: con RLS activado y sin permisos, anon y authenticated no ven ni tocan nada.
revoke all on public.eventos_dia, public.avisos, public.avisos_cupo from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on public.eventos_dia, public.avisos, public.avisos_cupo from anon'; end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'revoke all on public.eventos_dia, public.avisos, public.avisos_cupo from authenticated'; end if;
end $$;

-- Lista cerrada de tipos. Añadir uno nuevo = migración nueva.
create or replace function public.tipos_evento() returns text[]
language sql immutable as $$
  select array['viaje_creado','union_viaje','cuestionario_inicio','cuestionario_fin','afinar',
               'plan_visto','gasto_creado','aviso_enviado','error_js']::text[];
$$;

create or replace function public.registrar_evento(p_tipo text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_tipo is null or not (p_tipo = any(public.tipos_evento())) then raise exception 'tipo_no_valido'; end if;
  insert into eventos_dia(dia, tipo, n) values (current_date, p_tipo, 1)
    on conflict (dia, tipo) do update set n = eventos_dia.n + 1;
end $$;

-- Recuentos de los últimos p_dias días (1 a 365), por tipo. Son agregados: lectura pública.
create or replace function public.metricas_resumen(p_dias int default 7)
returns table(tipo text, n bigint)
language sql stable security definer set search_path = public as $$
  select e.tipo, sum(e.n)::bigint
  from eventos_dia e
  where e.dia > current_date - least(greatest(coalesce(p_dias, 7), 1), 365)
  group by e.tipo
  order by e.tipo;
$$;

create or replace function public.enviar_aviso(p_texto text, p_pantalla text default null, p_version text default null)
returns void
language plpgsql security definer set search_path = public as $$
declare v_texto text := btrim(coalesce(p_texto, '')); v_n int;
begin
  if auth.uid() is null then raise exception 'sin_sesion'; end if;
  if char_length(v_texto) < 1 or char_length(v_texto) > 500 then raise exception 'texto_no_valido'; end if;
  -- limpieza del contador (solo hace falta el de hoy)
  delete from avisos_cupo where dia < current_date - 1;
  insert into avisos_cupo(sesion, dia, n) values (auth.uid(), current_date, 1)
    on conflict (sesion, dia) do update set n = avisos_cupo.n + 1
    returning n into v_n;
  if v_n > 5 then raise exception 'demasiados_avisos'; end if;
  insert into avisos(texto, pantalla, version)
    values (v_texto, nullif(left(btrim(coalesce(p_pantalla, '')), 40), ''), nullif(left(btrim(coalesce(p_version, '')), 40), ''));
  perform public.registrar_evento('aviso_enviado');
end $$;

-- Permisos: Supabase da EXECUTE por defecto a todos; se quita y se da solo lo necesario.
revoke all on function public.tipos_evento() from public;
revoke all on function public.registrar_evento(text) from public;
revoke all on function public.metricas_resumen(int) from public;
revoke all on function public.enviar_aviso(text, text, text) from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on function public.tipos_evento(), public.registrar_evento(text), public.enviar_aviso(text, text, text) from anon';
    execute 'grant execute on function public.metricas_resumen(int) to anon'; end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'revoke all on function public.tipos_evento() from authenticated';
    execute 'grant execute on function public.registrar_evento(text), public.metricas_resumen(int), public.enviar_aviso(text, text, text) to authenticated'; end if;
end $$;

commit;
