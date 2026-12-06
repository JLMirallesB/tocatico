# tocatico

Sampler web de *To-ca-ti-co-to-ca-tà* (Carles Santos). HTML, CSS y JavaScript a pelo (Web Audio, Web MIDI): sin framework, sin dependencias, sin compilar. Debe funcionar con doble clic desde `file://`: nada de `fetch` ni módulos ES; los sonidos van en `dades/sons.js`.

- `dades/` e `imatges/` se generan con `eines/construir.py` desde `originals/`; no se editan a mano.
- Textos de la interfaz en `js/textos.js` (va, es, en); identificadores y comentarios del código en valenciano.
- Las grabaciones de la voz de Santos son material de terceros: no van bajo CC BY-SA.
- Repo solo local: nada de push ni Pages sin permiso expreso.
- Al cambiar CSS, JS o `dades/`, sube el número `?v=` de los enlaces de `index.html`: si no, los navegadores (sobre todo el del iPad) siguen con la versión guardada en caché.
