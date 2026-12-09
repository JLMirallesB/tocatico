// Mode «crear» · pestanya Quadrícula: seqüenciador de passos per a fer ostinatos sense saber tocar.
// 16 passos (semicorxeres d'un compàs de 4/4; 32 amb dos compassos), una fila per síl·laba.
// Cada casella: buida → normal (mf, v 64) → forta (f, v 110) → buida. Es pot pintar arrossegant.
// La reproducció es programa amb anticipació sobre T.ctx, com programarObra del nucli.
(() => {
  'use strict';
  const TX = window.TOCATICO_TEXTOS;
  // Textos compartits amb el looper (rt_) i propis (q_)
  Object.assign(TX.va, {
    rt_play: 'Reprodueix',
    rt_esborra: 'Esborra-ho tot',
    rt_segur: 'Segur? Torna a prémer',
    q_tempo: 'Tempo',
    q_compassos: 'Compassos',
    q_afegeix: '+ síl·laba',
    q_tria: 'Tria la síl·laba de la fila nova:',
    q_tanca: 'Tanca',
    q_lleva: 'Lleva la fila',
    q_buida: 'buida',
    q_normal: 'normal',
    q_fort: 'forta',
    q_pas: 'pas',
    q_ajuda: 'Toca les caselles: un toc, normal; dos, forta (>); tres, buida. Arrossega per a pintar-ne moltes. Barra espaiadora: reprodueix o atura.',
  });
  Object.assign(TX.es, {
    rt_play: 'Reproduce',
    rt_esborra: 'Borrar todo',
    rt_segur: '¿Seguro? Vuelve a pulsar',
    q_tempo: 'Tempo',
    q_compassos: 'Compases',
    q_afegeix: '+ sílaba',
    q_tria: 'Elige la sílaba de la fila nueva:',
    q_tanca: 'Cerrar',
    q_lleva: 'Quitar la fila',
    q_buida: 'vacía',
    q_normal: 'normal',
    q_fort: 'fuerte',
    q_pas: 'paso',
    q_ajuda: 'Toca las casillas: un toque, normal; dos, fuerte (>); tres, vacía. Arrastra para pintar muchas. Barra espaciadora: reproduce o para.',
  });
  Object.assign(TX.en, {
    rt_play: 'Play',
    rt_esborra: 'Clear all',
    rt_segur: 'Sure? Press again',
    q_tempo: 'Tempo',
    q_compassos: 'Bars',
    q_afegeix: '+ syllable',
    q_tria: 'Pick the syllable for the new row:',
    q_tanca: 'Close',
    q_lleva: 'Remove row',
    q_buida: 'empty',
    q_normal: 'normal',
    q_fort: 'loud',
    q_pas: 'step',
    q_ajuda: 'Tap the squares: once, normal; twice, loud (>); three times, empty. Drag to paint many. Space bar: play or stop.',
  });

  const T = window.tocatico;
  if (!T) { console.warn('crear-cuadricula: falta window.tocatico (js/tocatico.js).'); return; }

  const PASSOS = 16;                 // semicorxeres d'un compàs de 4/4
  const MAX_PASSOS = 32;             // dos compassos
  const VEL = [0, 64, 110];          // buida · normal (mf) · forta (f)
  const ANTICIPACIO = 0.15;          // segons que es programen per avançat
  const INICIALS = [67, 68, 69, 70]; // to, ca, ti, co
  const VOLTES_EXPORTAR = 4;
  const CLAU = 'quadricula';

  const ETIQ = (c) => (c || '').replace('Digit', '').replace('Key', '');
  const tx = (k) => T.t[k] || k;

  // ---------- Estat (es desa en el navegador) ----------
  const filaBuida = (nota) => ({ nota, p: new Array(MAX_PASSOS).fill(0) });
  function estatInicial() {
    return { tempo: 100, compassos: 1, files: INICIALS.map(filaBuida) };
  }
  function carregar() {
    try {
      const e = JSON.parse(T.llegir(CLAU) || 'null');
      if (!e || !Array.isArray(e.files)) return estatInicial();
      const files = e.files.filter((f) => f && T.teclaDe[f.nota]).map((f) => {
        const p = new Array(MAX_PASSOS).fill(0);
        (f.p || []).slice(0, MAX_PASSOS).forEach((x, i) => { p[i] = [0, 1, 2].includes(x) ? x : 0; });
        return { nota: f.nota, p };
      });
      return {
        tempo: Math.min(160, Math.max(60, +e.tempo || 100)),
        compassos: e.compassos === 2 ? 2 : 1,
        files,
      };
    } catch (err) { return estatInicial(); }
  }
  const estat = carregar();
  const desar = () => T.desar(CLAU, JSON.stringify(estat));
  const nPassos = () => PASSOS * estat.compassos;

  // ---------- Elements ----------
  let arrel = null, graella = null, selector = null, botoPlay = null, tempoIn = null, tempoVal = null;
  let zonaExport = null, botoEsborra = null;
  let columnes = [];        // columnes[p] = [elements de la columna p]
  let activa = false;

  function etiquetaSil(nota) {
    const t = T.teclaDe[nota];
    return `<span class="qd-sil">${t.sil}</span><span class="tecla-pc">${ETIQ(t.codi)}</span>`;
  }

  function construir(cont) {
    arrel = document.createElement('div');
    arrel.className = 'qd';
    arrel.innerHTML = `
      <div class="rt-barra">
        <button class="rt-boto rt-play"><span class="rt-icona">▶</span> <span class="rt-play-text"></span></button>
        <label class="rt-camp qd-tempo"><span data-t="q_tempo"></span>
          <input type="range" min="60" max="160" step="1">
          <output class="qd-tempo-val"></output></label>
        <span class="rt-camp"><span data-t="q_compassos"></span>
          <span class="segment qd-compassos" role="group">
            <button data-c="1">1</button><button data-c="2">2</button>
          </span></span>
        <button class="rt-boto rt-secundari qd-esborra" data-t="rt_esborra"></button>
        <span class="rt-espai"></span>
        <span class="qd-llegenda" aria-hidden="true">
          <span><i class="qd-mostra"></i><span data-t="q_buida"></span></span>
          <span><i class="qd-mostra n1"></i><span data-t="q_normal"></span></span>
          <span><i class="qd-mostra n2"></i><span data-t="q_fort"></span></span>
        </span>
        <span class="rt-export"></span>
      </div>
      <div class="qd-marc"><div class="qd-graella"></div></div>
      <div class="qd-peu">
        <button class="rt-boto rt-secundari qd-afegeix" data-t="q_afegeix"></button>
      </div>
      <dialog class="qd-selector">
        <p class="qd-selector-titol"><span data-t="q_tria"></span>
          <button class="rt-boto rt-secundari qd-selector-tanca" data-t="q_tanca"></button></p>
        <div class="qd-opcions"></div>
      </dialog>`;
    cont.appendChild(arrel);
    graella = arrel.querySelector('.qd-graella');
    selector = arrel.querySelector('.qd-selector');
    botoPlay = arrel.querySelector('.rt-play');
    tempoIn = arrel.querySelector('.qd-tempo input');
    tempoVal = arrel.querySelector('.qd-tempo-val');
    zonaExport = arrel.querySelector('.rt-export');
    botoEsborra = arrel.querySelector('.qd-esborra');

    botoPlay.addEventListener('click', () => (sonant ? aturar() : engegar()));
    tempoIn.value = estat.tempo;
    tempoIn.addEventListener('input', () => {
      estat.tempo = +tempoIn.value;
      tempoVal.textContent = estat.tempo;
      desar();
    });
    arrel.querySelectorAll('.qd-compassos button').forEach((b) => b.addEventListener('click', () => posarCompassos(+b.dataset.c)));
    confirmar(botoEsborra, esborrarTot);
    arrel.querySelector('.qd-afegeix').addEventListener('click', () => obrirSelector(true));
    // Un toc fora de la finestra (en el fons) la tanca
    selector.addEventListener('click', (e) => { if (e.target === selector) obrirSelector(false); });
    arrel.querySelector('.qd-selector-tanca').addEventListener('click', () => obrirSelector(false));
    arrel.querySelector('.qd-opcions').addEventListener('click', (e) => {
      const b = e.target.closest('[data-nota]');
      if (!b || b.disabled) return;
      afegirFila(+b.dataset.nota);
    });
    instalPintar();

    if (T.crear && typeof T.crear.botonsExportar === 'function') {
      T.crear.botonsExportar(zonaExport, obtenir, 'tocatico-quadricula');
    }
    pintarTot();
    T.on('idioma', () => { if (arrel) pintarTextos(); });
    T.on('mode', (m) => { if (m !== 'crear') aturar(); });
    return { activar, desactivar };
  }

  function activar() {
    activa = true;
    if (T.mode === 'crear') T.ajuda(tx('q_ajuda'));
  }
  function desactivar() {
    activa = false;
    aturar();
    obrirSelector(false);
  }

  // ---------- Pintar ----------
  function pintarTot() {
    pintarGraella();
    pintarTextos();
  }

  function pintarTextos() {
    arrel.querySelectorAll('[data-t]').forEach((el) => { el.textContent = tx(el.dataset.t); });
    tempoVal.textContent = estat.tempo;
    arrel.querySelectorAll('.qd-compassos button').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.c === estat.compassos));
    arrel.querySelectorAll('.qd-lleva').forEach((b) => { b.title = tx('q_lleva'); b.setAttribute('aria-label', tx('q_lleva')); });
    graella.querySelectorAll('.qd-cel').forEach((c) => {
      const f = estat.files[+c.dataset.f];
      c.setAttribute('aria-label', `${T.teclaDe[f.nota].sil}, ${tx('q_pas')} ${+c.dataset.p + 1}`);
    });
    pintarPlay();
    pintarOpcions();
    if (activa && T.mode === 'crear') T.ajuda(tx('q_ajuda'));
  }

  function pintarPlay() {
    botoPlay.querySelector('.rt-icona').textContent = sonant ? '■' : '▶';
    botoPlay.querySelector('.rt-play-text').textContent = sonant ? tx('atura') : tx('rt_play');
    botoPlay.classList.toggle('actiu', sonant);
  }

  function pintarGraella() {
    const N = nPassos();
    // Columnes: capçalera de la fila, passos i, entre temps, una columna estreta de separació
    // (més ampla entre compassos), perquè totes les caselles siguen igual d'amples
    const sep = (p) => (p === PASSOS ? '<i class="qd-sep compas"></i>' : p % 4 === 0 && p ? '<i class="qd-sep"></i>' : '');
    let cols = 'minmax(6.5rem, max-content)';
    for (let p = 0; p < N; p++) cols += (sep(p) ? (p === PASSOS ? ' 8px' : ' 1px') : '') + ` minmax(${N > PASSOS ? 24 : 30}px, 1fr)`;
    graella.style.gridTemplateColumns = cols;
    let html = '<div class="qd-cap"></div>';
    for (let p = 0; p < N; p++) {
      html += sep(p) + `<div class="qd-num${classesPas(p)}" data-col="${p}">${p % 4 === 0 ? (p % PASSOS) / 4 + 1 : '·'}</div>`;
    }
    estat.files.forEach((f, i) => {
      html += `<div class="qd-cap"><button class="qd-nom" data-f="${i}">${etiquetaSil(f.nota)}</button>` +
        `<button class="qd-lleva" data-f="${i}">×</button></div>`;
      for (let p = 0; p < N; p++) {
        html += sep(p) + `<button class="qd-cel n${f.p[p]}${classesPas(p)}" data-f="${i}" data-p="${p}" data-col="${p}"></button>`;
      }
    });
    graella.innerHTML = html;
    columnes = [];
    graella.querySelectorAll('[data-col]').forEach((el) => { (columnes[+el.dataset.col] = columnes[+el.dataset.col] || []).push(el); });
    pasMarcat = -1;
    graella.querySelectorAll('.qd-nom').forEach((b) => b.addEventListener('click', () => {
      const f = estat.files[+b.dataset.f];
      previsualitzar(f.nota, VEL[1]);
    }));
    graella.querySelectorAll('.qd-lleva').forEach((b) => b.addEventListener('click', () => llevarFila(+b.dataset.f)));
    pintarExport();
  }

  // Temps parells (2 i 4): fons una mica més fosc, per a llegir els temps d'un colp d'ull
  const classesPas = (p) => (Math.floor(p / 4) % 2 === 1 ? ' parell' : '');

  function pintarOpcions() {
    const usades = new Set(estat.files.map((f) => f.nota));
    arrel.querySelector('.qd-opcions').innerHTML = T.MAPA.tecles.map((t) =>
      `<button class="qd-opcio" data-nota="${t.nota}"${usades.has(t.nota) ? ' disabled' : ''}>${etiquetaSil(t.nota)}</button>`).join('');
  }

  function pintarExport() {
    const hiHa = estat.files.some((f) => f.p.slice(0, nPassos()).some((x) => x));
    zonaExport.classList.toggle('rt-inactiu', !hiHa);
  }

  // ---------- Editar ----------
  function posarCasella(f, p, valor) {
    const fila = estat.files[f];
    if (!fila || fila.p[p] === valor) return false;
    fila.p[p] = valor;
    const el = graella.querySelector(`.qd-cel[data-f="${f}"][data-p="${p}"]`);
    if (el) el.className = el.className.replace(/\bn[012]\b/, 'n' + valor);
    return true;
  }

  // Pintar arrossegant: el primer toc decideix el valor (el següent del cicle) i s'aplica a les altres
  let pintant = null;   // {id, valor}
  function instalPintar() {
    graella.addEventListener('pointerdown', (e) => {
      const c = e.target.closest('.qd-cel');
      if (!c) return;
      e.preventDefault();
      try { graella.releasePointerCapture(e.pointerId); } catch (_) { /* res */ }
      const f = +c.dataset.f, p = +c.dataset.p;
      const valor = (estat.files[f].p[p] + 1) % 3;
      pintant = { id: e.pointerId, valor };
      posarCasella(f, p, valor);
      if (valor && !sonant) previsualitzar(estat.files[f].nota, VEL[valor]);
    });
    window.addEventListener('pointermove', (e) => {
      if (!pintant || e.pointerId !== pintant.id) return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const c = el && el.closest('.qd-cel');
      if (c && graella.contains(c)) posarCasella(+c.dataset.f, +c.dataset.p, pintant.valor);
    });
    const alcar = (e) => {
      if (!pintant || e.pointerId !== pintant.id) return;
      pintant = null;
      desar();
      pintarExport();
    };
    window.addEventListener('pointerup', alcar);
    window.addEventListener('pointercancel', alcar);
    graella.addEventListener('contextmenu', (e) => e.preventDefault());
    // Teclat: Intro o espai sobre una casella amb el focus també la canvia
    graella.addEventListener('keydown', (e) => {
      const c = e.target.closest('.qd-cel');
      if (!c || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault(); e.stopPropagation();
      const f = +c.dataset.f, p = +c.dataset.p;
      posarCasella(f, p, (estat.files[f].p[p] + 1) % 3);
      desar(); pintarExport();
    });
  }

  function posarCompassos(n) {
    if (n === estat.compassos) return;
    // De 1 a 2 compassos: si el segon és buit, es copia el primer (un ostinato es repeteix)
    if (n === 2) {
      for (const f of estat.files) {
        if (f.p.slice(PASSOS).every((x) => !x)) for (let p = 0; p < PASSOS; p++) f.p[PASSOS + p] = f.p[p];
      }
    }
    estat.compassos = n;
    desar();
    pintarTot();
  }

  function afegirFila(nota) {
    if (estat.files.some((f) => f.nota === nota)) return;
    estat.files.push(filaBuida(nota));
    desar();
    obrirSelector(false);
    pintarTot();
    previsualitzar(nota, VEL[1]);
  }

  function llevarFila(i) {
    estat.files.splice(i, 1);
    desar();
    pintarTot();
  }

  function esborrarTot() {
    for (const f of estat.files) f.p.fill(0);
    desar();
    pintarTot();
  }

  function obrirSelector(obrir) {
    if (!selector) return;
    if (obrir && !selector.open) {
      pintarOpcions();
      if (typeof selector.showModal === 'function') selector.showModal(); else selector.setAttribute('open', '');
    } else if (!obrir && selector.open) {
      if (typeof selector.close === 'function') selector.close(); else selector.removeAttribute('open');
    }
  }

  // Botó que demana un segon toc per a confirmar (en la pissarra és fàcil tocar sense voler)
  function confirmar(boto, accio) {
    let espera = null;
    boto.addEventListener('click', () => {
      if (espera) {
        clearTimeout(espera); espera = null;
        boto.classList.remove('rt-confirma'); boto.textContent = tx(boto.dataset.t);
        accio();
      } else {
        boto.classList.add('rt-confirma'); boto.textContent = tx('rt_segur');
        espera = setTimeout(() => { espera = null; boto.classList.remove('rt-confirma'); boto.textContent = tx(boto.dataset.t); }, 3000);
      }
    });
  }

  // ---------- So ----------
  function context() {
    if (!T.llest || !T.ctx) return null;
    if (T.ctx.state !== 'running') T.ctx.resume();
    return T.ctx;
  }
  function previsualitzar(nota, v) {
    const ctx = context();
    if (!ctx) return;
    const quan = ctx.currentTime;
    T.programarVisual(T.tocar(nota, v, quan), quan);
  }

  // Programador amb anticipació: setInterval de 25 ms, es programen els passos dels pròxims 0,15 s
  let sonant = false, rellotge = null, proxim = 0, pas = 0, cuaVisual = [], pasMarcat = -1;
  function engegar() {
    const ctx = context();
    if (!ctx) return;
    aturar();
    sonant = true;
    pas = 0;
    proxim = ctx.currentTime + 0.1;
    cuaVisual = [];
    rellotge = setInterval(programar, 25);
    programar();
    requestAnimationFrame(animar);
    pintarPlay();
  }
  function programar() {
    const ctx = T.ctx;
    // Si el navegador ha congelat el rellotge (pestanya amagada), no es toquen de colp els passos perduts
    if (proxim < ctx.currentTime - 0.05) proxim = ctx.currentTime + 0.05;
    const N = nPassos();
    while (proxim <= ctx.currentTime + ANTICIPACIO) {
      const p = pas % N;
      for (const f of estat.files) {
        const nivell = f.p[p];
        if (nivell) T.programarVisual(T.tocar(f.nota, VEL[nivell], proxim), proxim);
      }
      cuaVisual.push({ quan: proxim, p });
      proxim += 60 / estat.tempo / 4;   // una semicorxera (el tempo es pot canviar mentre sona)
      pas++;
    }
  }
  function animar() {
    if (!sonant) return marcarPas(-1);
    const ara = T.ctx.currentTime;
    let p = null;
    while (cuaVisual.length && cuaVisual[0].quan <= ara) p = cuaVisual.shift().p;
    if (p !== null) marcarPas(p);
    requestAnimationFrame(animar);
  }
  function marcarPas(p) {
    if (p === pasMarcat) return;
    if (columnes[pasMarcat]) columnes[pasMarcat].forEach((el) => el.classList.remove('ara'));
    pasMarcat = p;
    if (columnes[p]) columnes[p].forEach((el) => el.classList.add('ara'));
  }
  function aturar() {
    if (rellotge) clearInterval(rellotge);
    rellotge = null;
    if (sonant) T.silenci();
    sonant = false;
    cuaVisual = [];
    marcarPas(-1);
    if (botoPlay) pintarPlay();
  }

  // Barra espaiadora: reprodueix o atura (només amb aquesta pestanya activa)
  window.addEventListener('keydown', (e) => {
    if (!activa || T.mode !== 'crear' || e.code !== 'Space' || e.repeat) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest && e.target.closest('button, input, select, textarea, [contenteditable]')) return;
    e.preventDefault();
    if (sonant) aturar(); else engegar();
  });

  // ---------- Exportar: 4 voltes del patró ----------
  function duradaAmbCua(events, base) {
    let fi = base;
    for (const e of events) fi = Math.max(fi, e.t + Math.min(T.duradaNota(e.nota, e.v), 4));
    return fi + 0.3;
  }
  function obtenir() {
    const seg = 60 / estat.tempo / 4, N = nPassos(), events = [];
    for (let volta = 0; volta < VOLTES_EXPORTAR; volta++) {
      for (let p = 0; p < N; p++) {
        for (const f of estat.files) {
          const nivell = f.p[p];
          if (nivell) events.push({ t: (volta * N + p) * seg, nota: f.nota, v: VEL[nivell], d: seg });
        }
      }
    }
    return { events, durada: duradaAmbCua(events, VOLTES_EXPORTAR * N * seg), tempo: estat.tempo };
  }

  // ---------- Registre en el mode Crear (js/crear.js) ----------
  function registrar() {
    const C = T.crear;
    if (!C || typeof C.registrar !== 'function') {
      console.warn('crear-cuadricula: no hi ha T.crear.registrar (js/crear.js); la pestanya Quadrícula no es mostra.');
      return;
    }
    C.registrar('quadricula', { va: 'Quadrícula', es: 'Cuadrícula', en: 'Grid' }, construir);
  }
  if (T.crear && typeof T.crear.registrar === 'function') registrar();
  else document.addEventListener('DOMContentLoaded', registrar);
})();
