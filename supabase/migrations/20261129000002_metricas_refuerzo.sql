-- Métricas anónimas y avisos de usuarios (tarjetas b01 y b02). Migración de refuerzo posterior a la versión inicial.
--
-- eventos_dia   recuentos por día y tipo. Sin usuario, sin IP, sin texto libre: solo (día, tipo, n).
-- avisos        lo que alguien escribe en «¿Algo no va?»: texto, pantalla (lista cerrada) y versión.
--               No guarda quién lo envía. OJO: el texto es libre y PODRÍA contener datos personales si
--               alguien los escribe (la app pide que no). Trátalo como dato personal: léelo solo el equipo,
--               no lo copies fuera y borra los avisos ya resueltos.
-- cupos_sesion  contador auxiliar para los límites diarios por sesión anónima (máx. 5 avisos y 300
--               eventos por sesión y día). Guarda (sesión, día, clase, n) solo para contar; no se cruza
--               con `avisos` (no hay id común ni hora exacta).
--               Retención REAL: las filas de días anteriores a ayer se borran en la siguiente llamada a
--               registrar_evento o enviar_aviso de cualquier usuario. Si nadie usa la app, se quedan hasta
--               que alguien vuelva a usarla (no hay tarea programada: sería otro servicio).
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

create table if not exists public.cupos_sesion (
  sesion uuid not null,
  dia    date not null default current_date,
  clase  text not null check (clase in ('aviso','evento')),
  n      int  not null default 0,
  primary key (sesion, dia, clase)
);

alter table public.eventos_dia enable row level security;
alter table public.avisos      enable row level security;
alter table public.cupos_sesion enable row level security;
-- Sin políticas: con RLS activado y sin permisos, anon y authenticated no ven ni tocan nada.
revoke all on public.eventos_dia, public.avisos, public.cupos_sesion from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on public.eventos_dia, public.avisos, public.cupos_sesion from anon'; end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'revoke all on public.eventos_dia, public.avisos, public.cupos_sesion from authenticated'; end if;
end $$;

-- Conserva los cupos de avisos vigentes de la versión anterior sin duplicar al reaplicar.
do $$ begin
  if to_regclass('public.avisos_cupo') is not null then
    insert into public.cupos_sesion(sesion,dia,clase,n)
      select sesion,dia,'aviso',n from public.avisos_cupo where dia >= current_date - 1
      on conflict (sesion,dia,clase) do update set n = greatest(cupos_sesion.n,excluded.n);
    delete from public.avisos_cupo;
  end if;
end $$;

-- Lista cerrada de tipos. Añadir uno nuevo = migración nueva.
create or replace function public.tipos_evento() returns text[]
language sql immutable as $$
  select array['viaje_creado','union_viaje','cuestionario_inicio','cuestionario_fin','afinar',
               'plan_visto','gasto_creado','aviso_enviado','error_js']::text[];
$$;

-- Pantallas desde las que se puede mandar un aviso. Otra cualquiera se guarda como 'otra'.
create or replace function public.pantallas_aviso() returns text[]
language sql immutable as $$
  select array['perfil','plan-resumen','plan-dias','plan-lista','plan-grupo','plan-tarjeta']::text[];
$$;

-- Suma 1 de una sesión, con tope (devuelve n de la sesión hoy). Limpia de paso los contadores viejos.
create or replace function public.contar_sesion(p_clase text) returns int
language plpgsql security definer set search_path = public as $$
declare v_n int;
begin
  delete from cupos_sesion where dia < current_date - 1;
  insert into cupos_sesion(sesion, dia, clase, n) values (auth.uid(), current_date, p_clase, 1)
    on conflict (sesion, dia, clase) do update set n = least(cupos_sesion.n, 300) + 1
    returning n into v_n;
  return v_n;
end $$;

-- Pasado el tope diario por sesión (300) no falla: deja de contar en silencio, para no inflar
-- las métricas con llamadas repetidas ni llenar la consola del móvil de errores.
create or replace function public.registrar_evento(p_tipo text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'sin_sesion'; end if;
  if p_tipo is null or not (p_tipo = any(public.tipos_evento())) then raise exception 'tipo_no_valido'; end if;
  if public.contar_sesion('evento') > 300 then return; end if;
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
declare v_texto text := btrim(coalesce(p_texto, ''));
        v_pant  text := nullif(btrim(coalesce(p_pantalla, '')), '');
        v_ver   text := nullif(btrim(coalesce(p_version, '')), '');
begin
  if auth.uid() is null then raise exception 'sin_sesion'; end if;
  if char_length(v_texto) < 1 or char_length(v_texto) > 500 then raise exception 'texto_no_valido'; end if;
  if public.contar_sesion('aviso') > 5 then raise exception 'demasiados_avisos'; end if;
  -- pantalla: solo valores conocidos; versión: solo el formato de la build (letras, números, . _ -)
  if v_pant is not null and not (v_pant = any(public.pantallas_aviso())) then v_pant := 'otra'; end if;
  if v_ver is not null and v_ver !~ '^[A-Za-z0-9._-]{1,40}$' then v_ver := null; end if;
  insert into avisos(texto, pantalla, version) values (v_texto, v_pant, v_ver);
  perform public.registrar_evento('aviso_enviado');
end $$;

-- Permisos: Supabase da EXECUTE por defecto a todos; se quita y se da solo lo necesario.
revoke all on function public.tipos_evento() from public;
revoke all on function public.pantallas_aviso() from public;
revoke all on function public.contar_sesion(text) from public;
revoke all on function public.registrar_evento(text) from public;
revoke all on function public.metricas_resumen(int) from public;
revoke all on function public.enviar_aviso(text, text, text) from public;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on function public.tipos_evento(), public.pantallas_aviso(), public.contar_sesion(text), public.registrar_evento(text), public.enviar_aviso(text, text, text) from anon';
    execute 'grant execute on function public.metricas_resumen(int) to anon'; end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'revoke all on function public.tipos_evento(), public.pantallas_aviso(), public.contar_sesion(text) from authenticated';
    execute 'grant execute on function public.registrar_evento(text), public.metricas_resumen(int), public.enviar_aviso(text, text, text) to authenticated'; end if;
end $$;

commit;
