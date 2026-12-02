# Beta para amigos (rama `oficina/claude-italia`)

URL: https://oficina-claude-italia-zaino.mblascoflor.workers.dev/

## Cómo está montada
- Cloudflare Workers Builds compila la rama y publica el alias de preview `oficina-claude-italia-zaino`.
- `tools/build.mjs` usa `config.beta.js` solo cuando `WORKERS_CI_BRANCH` es `oficina/claude-italia`. `main` y producción siguen con `config.produccion.js`.
- Supabase de pruebas independiente: proyecto `zaino-beta` (plan gratis, ref `wuapmgxogmcivbnqrimx`). Solo lleva claves públicas en el repo (URL y clave publicable).

## Cómo se prepara un Supabase nuevo para Zaino
1. Aplicar en orden las migraciones de `supabase/migrations/`.
2. Auth → Sign In / Providers: activar «Allow anonymous sign-ins», «Allow manual linking» y «Confirm email».
3. Auth → URL Configuration: Site URL y redirect (`…/**`) = la URL de la web.
4. Dar permisos a `service_role` (en proyectos nuevos las tablas creadas por SQL no los traen y `motor` falla con 42501):
   `grant usage on schema public to service_role; grant all on all tables in schema public to service_role; grant all on all sequences in schema public to service_role; grant execute on all functions in schema public to service_role;`
5. Edge Functions → Secrets: `ZAINO_ORIGEN` = URL de la web.
6. Desplegar la función `motor` (variante ligera de `dist-funciones/motor-ligero.ts`, que descarga núcleo y biblioteca de la web) con «Verify JWT» desactivado, como pide `supabase/config.toml`.

## Limitación conocida
El correo por defecto de Supabase solo entrega a miembros del equipo de la organización y con un límite muy bajo. Para que los amigos reciban los enlaces de recuperación hace falta un SMTP propio (por ejemplo Resend) en Auth → SMTP Settings.

## Qué se verificó (2 de diciembre de 2026, commit 60b686c)
Dos sesiones independientes (crear/invitar/unirse/responder), mismo código reabierto por ambas, nota guardada, exportación completa del itinerario, recuperación por correo desde un navegador limpio y rechazo del cuarto día (UI bloqueada y `motor` responde 400 `dias_no_cuadran_con_fechas` sin tocar el viaje guardado).
