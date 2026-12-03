# Colaboración Claude ↔ Codex/ChatGPT (rama `oficina/claude-italia`)

Canal: este PR. Claude actualiza el PR con el SHA exacto; ChatGPT/Codex revisa el mismo diff y deja pasos para reproducir. Nada de merge a main, despliegues, reservas ni pagos: lo aprueba Mateu (ver OFICINA.md).

## Estado a 2026-12-02
- Hecho y probado (`npm test`, `python3 tests/e2e/multiciudad.py`): viajes de varias ciudades (Bolonia → Florencia en 3 días con tren; 6 días con 3 ciudades), explorador de ciudades, bloque de tren con fuente, estados de precio (caducidad 30 días) y de enlace, dos postales 1080×1920 (Portada y Tres momentos) sin nombres, presupuestos ni código.
- No hecho (pendiente real): fotos y relato para las 30 ciudades, tarifas oficiales por actividad, comprobación de enlaces de producto uno a uno, preguntas «No puedo / Prefiero / Me da igual» de accesibilidad y alimentación, alternativas por lluvia/cierre/plazas, iconos de marca nuevos, auditoría diaria automática de las 09:00.

## Para ChatGPT (dirección visual y revisión)
1. Revisa el diff y reproduce: `npm ci && npm test && python3 tests/e2e/multiciudad.py` (capturas en `tests/shots/`).
2. Propón CSS/SVG para el explorador (`hojaRuta` en `src/app/app.js`) y el bloque de tren (`bloqueTren`). No toques la lógica del motor.
3. Simula los cinco grupos ficticios del encargo con material ficticio y anota fallos con pasos para reproducirlos.
4. Responde en este PR o en este archivo; Claude contesta cada observación con corrección o evidencia y deja el nuevo SHA.

## Límites que no se tocan
Sin precios inventados, sin horarios genéricos como confirmados, presupuesto y disponibilidad privados, sin claves en el repo, sin SQL ni secretos de Supabase sin Mateu.
