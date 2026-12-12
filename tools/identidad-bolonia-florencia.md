# Piloto de identidad de Zaino

`node tools/previsualizar-identidad.mjs <directorio>` crea una vista interactiva con las tres pantallas y un HTML de viaje que funciona sin conexión. El ejemplo usa tres días, horarios ilustrativos y fichas institucionales. Cada línea del viaje conserva el orden recibido.

## Integración

Los módulos devuelven HTML y usan `src/app/identidad-zaino.css`. Son ESM. El compilador actual concatena scripts clásicos, así que para integrarlos hay que servir estos módulos como ESM o añadirlos mediante un empaquetador de módulos, además de incorporar la hoja de estilos. El piloto se puede abrir de forma independiente. La app usa el mismo lenguaje visual desde `src/app/editorial.css`, y el compilador incorpora el SVG de la postal piloto, las fotos con licencia y la colección de `biblioteca/arte-it.json`.

- `renderPregunta({ id, actual, total, ciudad, categoria, titulo, descripcion, foto, motivo, opciones, respuesta, arte, marcaSrc })` en `identidad-pregunta.js`. Cada opción es `{ valor, etiqueta, simbolo }`. El contenedor puede escuchar `change` en el grupo de radios cuyo `name` coincide con `id`. El valor recibido es el que pasó el llamador. `respuesta` permite rehidratar la selección. Los símbolos de respuesta disponibles son `mano`, `paso` y `estrella`.
- `renderDia({ id, numero, titulo, fecha, descripcion, foto, paradas, nota }, { alternativasAbiertas = false } = {})` en `identidad-dia.js`. Cada parada tiene `{ hora, ciudad, titulo, tipo, motivo, duracion, direccion, descripcion, foto, enlaces, alternativas }`. Se puede omitir cualquier campo secundario. `enlaces` contiene objetos `{ url, etiqueta }` y el módulo conserva sus URL HTTP(S). `alternativas` contiene textos. Los motivos de parada son `portico`, `arte`, `jardin` y `tren`.
- `renderPostal({ titulo, ciudades, detalle, bajada, marcaSrc })` en `identidad-postal.js`. Devuelve la portada ilustrada para Bolonia → Florencia. Los tres dibujos son propios y específicos de esa ruta. Montar como máximo una postal por documento.
- `renderDescarga({ postal, dias })` devuelve el documento visible con postal, índice y días. `crearDescarga({ postal, dias }, { css, nombre })` en `identidad-descarga.js` envuelve la misma vista y devuelve `{ nombre, html }` para descargar como `Blob` de tipo `text/html;charset=utf-8`. `css` es el contenido de la hoja de estilos y `nombre` es opcional. Para que las fotos se abran sin conexión, pasarlas como `data:image/…`.

Usar identificadores únicos formados por letras, números y guiones para preguntas y días. Los datos de imagen usan `{ src, alt, titulo, autor, licencia, licenciaUrl, fuente, edicion }`. `arte` recibe una segunda imagen para la pregunta y `foto` puede aparecer tanto en la cabecera de un día como en cada parada. `marcaSrc` admite `/icons/favicon.svg` en la app y el mismo archivo codificado como URI de datos en la descarga. Las imágenes son opcionales. En el piloto cada vista usa una selección propia, combinando imágenes atribuidas del catálogo de Zaino y nuevas piezas de archivo.

## Integración con las preguntas y la agenda de la app

`EDITORIAL.arteOpcion(paso, valor)` devuelve la ilustración para `duelo1/ambas`, `duelo2/ambas` y `noche/mezcla`. El render de las opciones la utiliza cuando la rama de contenido incluye esos valores. Admite tres opciones en rejilla y cuatro en filas. `EDITORIAL.planVisual(zona, plan)` asigna imágenes y obras sin repetir recursos entre los días y las paradas del viaje. Las fotos de localidad se reservan para la cabecera de cada día. En la tarjeta de una parada se muestra una imagen de la actividad concreta, una obra documentada que la represente o una ilustración del tipo de plan.

La descarga aplica el diseño al resultado de `ITINERARIO.documento(texto)` e incrusta las imágenes para consultarlo fuera de línea. El contenido original, incluidos horarios, tarifas y destinos de sus enlaces, lo sigue construyendo `ITINERARIO.exportar`.

En las preguntas de gustos, `EJEMPLOS_IT` selecciona imágenes que muestran el plan descrito, con grupos separados para mercado, cena, aperitivo, baile y descanso. La selección de destino no interviene en la elección visual. El nombre del lugar, el título de la pieza y la atribución se consultan en los créditos. El selector de destino y las fichas de actividades reales conservan su contexto geográfico.

## Referencias de la postal

- [Fagiolino, títere de guante boloñés](https://www.castellodeiburattini.it/cgi-bin/allegati/pages/cGWj0NL887_21.pdf#page=2)
- [La escultura del Museo Nacional del Bargello](https://bargellomusei.it/en/museum/museo-nazionale-del-bargello/)
- [Los caminos y cipreses de Boboli](https://www.uffizi.it/opere/le-cerchiate)
- [Grabado del vendedor de verduras de Mitelli](https://www.metmuseum.org/art/collection/search/629763)
- [Acuarela del Bargello de Cecchi](https://www.metmuseum.org/art/collection/search/338443)
- [Grabado de la fiesta de Boboli de Della Bella](https://collectionapi.metmuseum.org/public/collection/v1/objects/411212)
- [Fotografía del Viottolone](https://commons.wikimedia.org/wiki/File:Boboli,_viottolone.jpg)
