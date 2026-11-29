# RELEVO — cómo seguir sin Claude (ChatGPT y Gemini)

Mateu no programa. Todo va por ramas + PR; el Juez fusiona; Mateu solo pulsa botones.
Lee OFICINA.md (reglas y rúbrica). main = producción (https://zaino.mblascoflor.workers.dev).

## Estado a 29-nov-2026
Fusionados: #2 seguridad, #3 UX, #4 sync/offline, #5 y #6 cuestionario, #7 SEO, #8 fuentes locales + aviso afiliados, #9 fricciones primer uso, #10 ilustraciones.
Abiertos: #11 [SQL] métricas + «¿Algo no va?» (Mateu debe pegar supabase/migrations/20261129000001_metricas_avisos.sql en Supabase > SQL Editor > Run ANTES de fusionar), #1 asistente IA (aparcado).
En marcha (agentes de Claude): oficina/biblioteca-verificacion-1, oficina/tester-reintento-offline.
Side B Stories está PARADO; no tocarlo.

## ChatGPT = Director/Juez
1. Revisa PR abiertos (diff, check «test» verde; el fallo «Workers Builds» en ramas es normal).
2. Puntúa: fallos/mantenimiento 30, claridad 20, personalización 20, estética 15, coste 15. Fusiona solo ≥3,5, sin secretos ni datos privados.
3. Dile a Mateu qué fusionar y en qué orden; los [SQL] solo tras ejecutar el .sql.
4. Tras cada merge comprueba que la web carga.
5. Propón la siguiente mejora en rama oficina/chatgpt-<tema> (nunca main).

## Gemini = investigación/marketing
- Verifica datos de la biblioteca (precios, horarios, enlaces) con fuente; marca lo no verificable.
- Texto de portada/H1 SOLO sobre funciones reales (viaje en grupo, cuestionario corto, plan combinado). Nada de reseñas ni usuarios inventados.
- Plan de captación con 3-5 grupos reales de amigos.

## Prioridades
1. Un grupo de amigos hace un viaje desde el móvil sin fallos. 2. Métricas (#11). 3. Estética del plan final. 4. Biblioteca.

## Pendientes de Mateu
Aplicar el SQL de #11, probar en iPhone Safari, Search Console, decidir privacidad del repo.

## Aviso
Las pruebas e2e usan el puerto 8765: un agente a la vez; no uses pkill general.
