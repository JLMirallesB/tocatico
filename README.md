# To-ca-ti-co-to-ca-tà · sampler web

Sampler en el navegador con la voz de Carles Santos en *To-ca-ti-co-to-ca-tà* (1981): las sílabas de la obra en 28 teclas, con sus capas de dinámica, y la obra entera tocada con el propio sampler. Pensado para que el profesorado de Primaria y Secundaria lo use en el aula (curso «Audicions comentades» del CEFIRE, enero de 2027).

Es la versión web del sampler que José Luis Miralles Bono hizo en Ableton Live en 2020 (con las imágenes de cada sílaba) y del piano web de [i Carles esdevingué piano](https://icarlesesdevinguepiano.jlmirall.es/?p=54).

**Estado:** publicado el 09/12/2026, con el permiso de la Fundació Caixa Vinaròs: https://jlmirallesb.github.io/tocatico/ (código en https://github.com/JLMirallesB/tocatico). También funciona con doble clic en `index.html` desde una carpeta.

## Cómo se usa

Abre `index.html` con doble clic (no necesita servidor ni conexión). Funciona igual subido a Aules o a una web.

- **Vistas:** *Pantalla* (solo la imagen, para tocar con un teclado MIDI o proyectar), *Síl·labes* (imagen y 28 teclas con nombre) y *Piano* (imagen y teclado de piano).
- **Tocar:** con el dedo o el ratón (cuanto más arriba en la tecla, más fuerte; arrastrando se hace un glissando), con el teclado del ordenador (1–7, Q–U, A–J y Z–M, en mf) o con un teclado MIDI (botón «Teclat MIDI»; Chrome y Edge; en iPad, con la app MIDIWeb Browser). En teclados de 25 teclas como el Akai MPK Mini (do3–do5), las tres sílabas que quedan fuera (xic, tugu y ta) están en los pads 1, 2 y 3: notas 48, 49 y 50 (así los tiene configurados el MPK Mini de José Luis) o, por el canal 10, 36–38 o 44–46. Por eso las notas 49 y 50 ya no transportan «xic», como hacían en Ableton. Con otro controlador, el botón «Assigna MIDI» (aparece al conectar uno) deja elegir qué tecla o pad toca cada sílaba: se toca la sílaba en pantalla y luego la tecla o el pad. Se guarda en ese navegador, para cada controlador por su nombre; «Esborra» vuelve a lo de fábrica. Debajo de la barra se ve qué nota y canal envía cada tecla o pad. Una nota sin sílaba se avisa en pantalla.
- **Reverb:** imita la del set de Ableton (cola de 2,5 s, envío a −10 dB) y la pista va a +6 dB, como allí; el botón «Reverb» la quita y la pone.
- **Escoltar l'obra:** toca con el sampler las 927 notas de la obra (del clip MIDI de 2020; dura 4:06); la barra permite saltar a cualquier punto. Barra espaciadora: empezar y parar.
- **Idiomas:** valenciano, castellano e inglés. Enlace directo: `index.html?vista=pantalla&lang=es`.

**Modos** (arriba):

- **Tocar:** el sampler (vistas Pantalla, Síl·labes y Piano).
- **Escoltar:** la obra en un piano roll que avanza mientras suena, con el mapa de toda la obra arriba (clicar o arrastrar para moverse, zoom) y un interruptor por sílaba para silenciarla («Totes» / «Cap» para dejar sonar una sola).
- **Crear:** *Frase* (se elige una figura rítmica y luego la sílaba; hasta 4 compases de 4/4; se ve en notación o en bloques), *Quadrícula* (secuenciador de 16 pasos para ostinatos) y *Looper* (grabar y superponer capas). Cada una se guarda en audio (WAV) y en MIDI.
- **Jugar:** *Eco*, dictado rítmico: la página toca un motivo y hay que repetirlo; 13 niveles (los últimos, con trozos de la obra) y opción «Amb ritme».

## Cómo funciona

- `js/tocatico.js` — el sampler (Web Audio API, sin librerías): reproduce el *Sampler* de Ableton: cada zona tiene su tecla y su rango de velocidad con fundido entre capas; la velocidad no cambia el volumen, solo elige la capa (como en el original); cada muestra suena entera y repetir una tecla corta la nota anterior; máximo 6 voces.
- `js/textos.js` — los textos en los tres idiomas.
- `js/escoltar.js`, `js/crear.js` (pestañas y Frase), `js/crear-cuadricula.js`, `js/crear-looper.js`, `js/jugar.js` — los modos, cada uno con su CSS en `css/`. La API común está descrita en `CLAUDE.md`.
- `css/estil.css` — estilos.
- `dades/` — generado por `eines/construir.py`: `mapa.js` (zonas y teclas), `obra.js` (el clip MIDI en segundos) y `sons.js` (las 67 muestras en MP3 mono a 128 kbps, en base64, para que funcione con doble clic).
- `imatges/` — las 28 imágenes a 1280×720.
- `originals/` — **no está en el repositorio** (solo en local, ignorada por git): copia (06/12/2026) de los originales de `~/Documents/_SETS/TOCATIO/`: el proyecto de Ableton (`tocatico sampler.als`), las 68 muestras AIFF (`mostres/`, de `S000_aiff_24bits/`) y las imágenes (`imatges/`, de `tocatimages/`). No se publican las grabaciones en calidad original ni el proyecto de Ableton, que guarda rutas del ordenador.
- `eines/construir.py` — regenera `dades/` e `imatges/` desde `originals/`: `~/.venvs/musica/bin/python -I eines/construir.py` (necesita ffmpeg y Pillow).

Datos del proyecto de Ableton: 68 zonas, una desactivada (`S022_tac_11_mf`); 28 teclas (MIDI 48 y 59–84 y 96; las 47, 49, 50 y 95, 97, 98 transportan «xic» y «ta», solo desde MIDI); tempo 120; el clip dura 5:01 y tiene 968 notas, pero los primeros 46 s son una prueba de todas las teclas (para despertar los LED de TouchDesigner): `construir.py` la quita y la obra empieza en la primera frase de la partitura (to-ca-ti-co-to-ca). Qué imagen va con cada tecla sale del piano web de 2020; dos teclas cambian de imagen con la dinámica: «tac» (pp) / «tan» y «ta» (pp) / «tac».

## Licencia

© 2026 José Luis Miralles Bono ([jlmirall.es](https://jlmirall.es)) · joseluismirallesbono@gmail.com

- **Código:** [GNU AGPL v3](LICENSE). Puedes usarlo, estudiarlo, modificarlo y redistribuirlo, también con
  fines comerciales, siempre que lo que derives se publique con la misma licencia y con su código fuente
  disponible, también si lo ofreces como servicio web.
- **Contenidos** (textos, imágenes de las sílabas y mapa del sampler): [CC BY-SA 4.0](LICENSE-CONTENIDOS). Puedes compartirlos
  y adaptarlos citando la autoría y publicando lo que derives con esta misma licencia.

**Excepciones** (material de terceros, que conserva su propia licencia):

- Las grabaciones de la voz de Carles Santos (créditos: Fundació Caixa Vinaròs) (`dades/sons.js`) y la obra *To-ca-ti-co-to-ca-tà* (1981), también en la reconstrucción MIDI (`dades/obra.js`), son de sus titulares: no están bajo CC BY-SA. Se publican con el permiso de la Fundació Caixa Vinaròs.
