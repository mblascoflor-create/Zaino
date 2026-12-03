-- Entrar a un viaje con el código de 6 letras además de con el enlace.
-- Devuelve el token de invitación; limita los intentos fallidos por usuario para que no se puedan adivinar códigos.
create table if not exists public.intentos_codigo (
  user_id uuid not null,
  creado  timestamptz not null default now()
);
create index if not exists intentos_codigo_user_idx on public.intentos_codigo(user_id, creado);
alter table public.intentos_codigo enable row level security;
revoke all on public.intentos_codigo from public;
do $$ begin if exists (select 1 from pg_roles where rolname = 'anon') then execute 'revoke all on public.intentos_codigo from anon, authenticated'; end if; end $$;

create or replace function public.invitacion_por_codigo(p_code text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare v_token text; fallos int;
begin
  if auth.uid() is null then raise exception 'sin_sesion'; end if;
  select count(*) into fallos from intentos_codigo where user_id = auth.uid() and creado > now() - interval '1 hour';
  if fallos >= 10 then raise exception 'demasiados_intentos'; end if;
  select token into v_token from viajes where code = upper(trim(coalesce(p_code, '')));
  if v_token is null then
    insert into intentos_codigo(user_id) values (auth.uid());
    delete from intentos_codigo where creado < now() - interval '1 day';
    return null;
  end if;
  return v_token;
end $$;

revoke all on function public.invitacion_por_codigo(text) from public;
do $$ begin if exists (select 1 from pg_roles where rolname = 'anon') then execute 'revoke all on function public.invitacion_por_codigo(text) from anon'; end if; end $$;
grant execute on function public.invitacion_por_codigo(text) to authenticated;
