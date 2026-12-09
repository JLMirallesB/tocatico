# tocatico

Sampler web de *To-ca-ti-co-to-ca-tà* (Carles Santos). HTML, CSS y JavaScript a pelo (Web Audio, Web MIDI): sin framework, sin dependencias, sin compilar. Debe funcionar con doble clic desde `file://`: nada de `fetch` ni módulos ES; los sonidos van en `dades/sons.js`.

- `dades/` e `imatges/` se generan con `eines/construir.py` desde `originals/` (solo en local, ignorada por git: no se publica); no se editan a mano.
- Textos de la interfaz en `js/textos.js` (va, es, en); identificadores y comentarios del código en valenciano.
- Las grabaciones de la voz de Santos son material de terceros: no van bajo CC BY-SA.
- Publicado en GitHub Pages (https://jlmirallesb.github.io/tocatico/) desde la raíz de `main`: cada push sale a la web. Push solo con su permiso.
- Al cambiar CSS, JS o `dades/`, sube el número `?v=` de los enlaces de `index.html`: si no, los navegadores (sobre todo el del iPad) siguen con la versión guardada en caché.

## Modos y módulos

La página tiene cuatro modos (`body[data-mode]`): **tocar** (el sampler; vistas pantalla, síl·labes y piano), **escoltar** (`js/escoltar.js`, `css/escoltar.css`), **crear** (`js/crear.js` con las pestañas internas; `js/crear-cuadricula.js` y `js/crear-looper.js` se registran en ella; `css/crear.css`) y **jugar** (`js/jugar.js`, `css/jugar.css`). Cada módulo es un IIFE que se carga después de `js/tocatico.js`, pinta su panel (`#panell-escoltar`, `#panell-crear`, `#panell-jugar`) y añade sus textos a `window.TOCATICO_TEXTOS.{va,es,en}` con `Object.assign` al principio del archivo.

API del núcleo (`window.tocatico`, en adelante `T`):

- Datos: `T.MAPA` (tecles: `{nota, sil, img, color, codi}`; zones), `T.OBRA` (`{durada, notes: [[t s, nota, vel], …]}`), `T.teclaDe[nota]`.
- Sonar: `T.tocarAra(nota, v)` toca ya y emite `'tocada'`; `T.tocar(nota, v, quan)` programa en el tiempo `quan` de `T.ctx` (no emite `'tocada'`) y devuelve `r` para `T.programarVisual(r, quan)` (imagen y tecla iluminada sincronizadas); `T.silenci()` corta todo. `T.duradaNota(nota, v)`: segundos que suena la muestra. `T.llest`: sonidos cargados (evento `'llest'`).
- Obra: `T.obra` (`enMarxa`, `zero`: la obra va por `T.ctx.currentTime - T.obra.zero`), `T.iniciarObra(segundo)`, `T.pararObra(false)`, `T.silenciades` (Set de notas que no suenan en la obra).
- Eventos: `T.on('tocada', ({nota, v, t}) => …)` (pantalla, teclado o MIDI), `T.on('mode', m => …)`, `T.on('idioma', lang => …)`, `T.on('llest', …)`.
- Textos e interfaz: `T.t` (textos del idioma actual), `T.lang`, `T.mode`, `T.ajuda(texto, avis)` (línea de ayuda), `T.desar(k, v)` / `T.llegir(k)` (localStorage con prefijo), `T.fmt(seg)` → «m:ss».
- Exportar: `T.renderitzar(events, durada)` → Promise<Blob WAV> (`events`: `[{t, nota, v}]`, con la misma reverb y volumen); `T.midiArxiu(events, tempo)` → Blob .mid (`[{t, nota, v, d}]`, segundos); `T.descarregar(blob, nombre)`.
- Crear: `js/crear.js` expone `T.crear.registrar(id, {va, es, en}, construir)` (`construir(contenedor)` pinta la pestaña; puede devolver `{activar(), desactivar()}`) y `T.crear.botonsExportar(contenedor, () => ({events, durada, tempo}), nombreBase)`, que pone los botones «Desa l'àudio» y «Desa el MIDI».

El teclado de sílabas en pantalla (`#teclat`) se ve en tocar, crear y jugar: los módulos no lo duplican, escuchan `'tocada'`.
