// Mode «crear»: pestanyes internes (Frase · Quadrícula · Looper) i la pestanya «Frase».
// Les pestanyes Quadrícula i Looper (js/crear-cuadricula.js, js/crear-looper.js) es registren
// amb window.tocatico.crear.registrar(id, {va, es, en}, construir).
(() => {
  'use strict';

  // ---------- Textos ----------
  Object.assign(window.TOCATICO_TEXTOS.va, {
    crear_pestanyes: 'Eines per a crear',
    crear_wav: "Desa l'àudio (WAV)",
    crear_midi: 'Desa el MIDI',
    crear_renderitzant: "Preparant l'àudio…",
    crear_buit: 'Encara no hi ha cap nota per a desar.',
    crear_error: "No s'ha pogut preparar l'àudio.",
    frase_nom: 'Frase',
    frase_ajuda: "Frase: tria una figura i després toca una síl·laba al teclat de baix. Els silencis s'afegeixen en prémer-los. Fins a 4 compassos de 4/4.",
    frase_figures: 'Figures',
    frase_silencis: 'Silencis',
    frase_f_redona: 'Redona',
    frase_f_blanca: 'Blanca',
    frase_f_negra: 'Negra',
    frase_f_corxera: 'Corxera',
    frase_f_semicorxera: 'Semicorxera',
    frase_f_negrap: 'Negra amb punt',
    frase_f_sblanca: 'Silenci de blanca',
    frase_f_snegra: 'Silenci de negra',
    frase_f_scorxera: 'Silenci de corxera',
    frase_dinamica: 'Dinàmica',
    frase_escolta: 'Escolta',
    frase_atura: 'Atura',
    frase_bucle: 'Bucle',
    frase_tempo: 'Tempo',
    frase_mes_lent: 'Més lent',
    frase_mes_rapid: 'Més ràpid',
    frase_desfes: "Esborra l'última",
    frase_tot: "Esborra-ho tot",
    frase_segur: 'Segur? Torna a prémer',
    frase_vista: 'Com es veu la frase',
    frase_notacio: 'Notació',
    frase_blocs: 'Blocs',
    frase_nocap: '«{f}» no cap: en aquest compàs només queda {r}.',
    frase_plena: 'La frase ja té 4 compassos. Esborra alguna nota per a canviar-la.',
    frase_buida: 'La frase és buida: tria una figura i toca una síl·laba.',
    frase_estat: 'Compàs {c} de 4 · hi queda {r}',
    frase_estat_ple: 'Els 4 compassos són plens',
    frase_temps_1: 'temps',
    frase_temps_n: 'temps',
    frase_compas: 'Compàs {c}',
  });
  Object.assign(window.TOCATICO_TEXTOS.es, {
    crear_pestanyes: 'Herramientas para crear',
    crear_wav: 'Guarda el audio (WAV)',
    crear_midi: 'Guarda el MIDI',
    crear_renderitzant: 'Preparando el audio…',
    crear_buit: 'Todavía no hay ninguna nota para guardar.',
    crear_error: 'No se ha podido preparar el audio.',
    frase_nom: 'Frase',
    frase_ajuda: 'Frase: elige una figura y después toca una sílaba en el teclado de abajo. Los silencios se añaden al pulsarlos. Hasta 4 compases de 4/4.',
    frase_figures: 'Figuras',
    frase_silencis: 'Silencios',
    frase_f_redona: 'Redonda',
    frase_f_blanca: 'Blanca',
    frase_f_negra: 'Negra',
    frase_f_corxera: 'Corchea',
    frase_f_semicorxera: 'Semicorchea',
    frase_f_negrap: 'Negra con puntillo',
    frase_f_sblanca: 'Silencio de blanca',
    frase_f_snegra: 'Silencio de negra',
    frase_f_scorxera: 'Silencio de corchea',
    frase_dinamica: 'Dinámica',
    frase_escolta: 'Escucha',
    frase_atura: 'Para',
    frase_bucle: 'Bucle',
    frase_tempo: 'Tempo',
    frase_mes_lent: 'Más lento',
    frase_mes_rapid: 'Más rápido',
    frase_desfes: 'Borra la última',
    frase_tot: 'Bórralo todo',
    frase_segur: '¿Seguro? Vuelve a pulsar',
    frase_vista: 'Cómo se ve la frase',
    frase_notacio: 'Notación',
    frase_blocs: 'Bloques',
    frase_nocap: '«{f}» no cabe: en este compás solo queda {r}.',
    frase_plena: 'La frase ya tiene 4 compases. Borra alguna nota para cambiarla.',
    frase_buida: 'La frase está vacía: elige una figura y toca una sílaba.',
    frase_estat: 'Compás {c} de 4 · queda {r}',
    frase_estat_ple: 'Los 4 compases están llenos',
    frase_temps_1: 'tiempo',
    frase_temps_n: 'tiempos',
    frase_compas: 'Compás {c}',
  });
  Object.assign(window.TOCATICO_TEXTOS.en, {
    crear_pestanyes: 'Tools to create',
    crear_wav: 'Save audio (WAV)',
    crear_midi: 'Save MIDI',
    crear_renderitzant: 'Rendering audio…',
    crear_buit: 'There are no notes to save yet.',
    crear_error: 'The audio could not be rendered.',
    frase_nom: 'Phrase',
    frase_ajuda: 'Phrase: pick a note value, then tap a syllable on the keyboard below. Rests are added as soon as you press them. Up to 4 bars of 4/4.',
    frase_figures: 'Note values',
    frase_silencis: 'Rests',
    frase_f_redona: 'Whole note',
    frase_f_blanca: 'Half note',
    frase_f_negra: 'Quarter note',
    frase_f_corxera: 'Eighth note',
    frase_f_semicorxera: 'Sixteenth note',
    frase_f_negrap: 'Dotted quarter',
    frase_f_sblanca: 'Half rest',
    frase_f_snegra: 'Quarter rest',
    frase_f_scorxera: 'Eighth rest',
    frase_dinamica: 'Dynamics',
    frase_escolta: 'Play',
    frase_atura: 'Stop',
    frase_bucle: 'Loop',
    frase_tempo: 'Tempo',
    frase_mes_lent: 'Slower',
    frase_mes_rapid: 'Faster',
    frase_desfes: 'Delete last',
    frase_tot: 'Clear all',
    frase_segur: 'Sure? Press again',
    frase_vista: 'How the phrase is shown',
    frase_notacio: 'Notation',
    frase_blocs: 'Blocks',
    frase_nocap: '«{f}» does not fit: only {r} left in this bar.',
    frase_plena: 'The phrase already has 4 bars. Delete a note to change it.',
    frase_buida: 'The phrase is empty: pick a note value and tap a syllable.',
    frase_estat: 'Bar {c} of 4 · {r} left',
    frase_estat_ple: 'All 4 bars are full',
    frase_temps_1: 'beat',
    frase_temps_n: 'beats',
    frase_compas: 'Bar {c}',
  });

  const T = window.tocatico;
  if (!T) return;
  const panell = document.getElementById('panell-crear');
  const omplir = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => (o[k] !== undefined ? o[k] : ''));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // =====================================================================
  // A) Estructura: pestanyes internes
  // =====================================================================
  const ORDRE = ['frase', 'quadricula', 'looper'];
  const pestanyes = new Map();   // id -> {id, noms, construir, el, api, feta}
  let actual = null;             // pestanya visible
  let activa = false;            // si la visible està activada (som en Crear)

  panell.innerHTML = '<div class="crear-pestanyes" role="tablist"></div><div class="crear-cos"></div>';
  const barra = panell.querySelector('.crear-pestanyes');
  const cos = panell.querySelector('.crear-cos');

  const lloc = (id) => { const i = ORDRE.indexOf(id); return i < 0 ? ORDRE.length : i; };
  const ordenades = () => [...pestanyes.values()].sort((a, b) => lloc(a.id) - lloc(b.id));

  function pintarBarra() {
    barra.setAttribute('aria-label', T.t.crear_pestanyes);
    barra.innerHTML = '';
    for (const p of ordenades()) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'crear-pestanya';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', p.id === actual);
      b.setAttribute('aria-controls', 'crear-' + p.id);
      b.textContent = p.noms[T.lang] || p.noms.va || p.id;
      b.addEventListener('click', () => triar(p.id));
      barra.appendChild(b);
    }
  }

  function registrar(id, noms, construir) {
    if (pestanyes.has(id)) return;
    const el = document.createElement('div');
    el.className = 'crear-panell';
    el.id = 'crear-' + id;
    el.setAttribute('role', 'tabpanel');
    el.hidden = true;
    pestanyes.set(id, { id, noms: noms || {}, construir, el, api: null, feta: false });
    ordenades().forEach((p) => cos.appendChild(p.el));
    pintarBarra();
    // Si arriba quan ja som en Crear i encara no hi havia cap pestanya, es mostra
    if (T.mode === 'crear' && !actual) activar();
  }

  function preferida() {
    const d = T.llegir('crear.pestanya');
    if (d && pestanyes.has(d)) return d;
    const o = ordenades();
    return o.length ? o[0].id : null;
  }

  function crida(p, f) {
    if (p && p.api && typeof p.api[f] === 'function') {
      try { p.api[f](); } catch (e) { console.error(e); }
    }
  }

  function mostrar(id) {
    actual = id;
    for (const p of pestanyes.values()) p.el.hidden = p.id !== id;
    const p = pestanyes.get(id);
    if (!p.feta) {
      p.feta = true;
      try { p.api = (typeof p.construir === 'function' && p.construir(p.el)) || null; } catch (e) { console.error(e); }
    }
    pintarBarra();
  }

  function activar() {
    if (!actual || !pestanyes.has(actual)) {
      const id = preferida();
      if (!id) return;
      mostrar(id);
    }
    activa = true;
    crida(pestanyes.get(actual), 'activar');
  }

  function desactivar() {
    if (!activa) return;
    activa = false;
    crida(pestanyes.get(actual), 'desactivar');
  }

  function triar(id) {
    if (!pestanyes.has(id)) return;
    T.desar('crear.pestanya', id);
    if (id === actual) return;
    desactivar();
    mostrar(id);
    if (T.mode === 'crear') activar();
  }

  T.on('mode', (m) => {
    if (m === 'crear') {
      // Si ja hi érem (p. ex., en acabar d'assignar el MIDI), es torna a activar: refà l'ajuda
      if (activa) desactivar();
      activar();
    } else {
      desactivar();
    }
  });

  // ---------- Botons d'exportar (comuns a totes les pestanyes) ----------
  const exportadors = [];
  function botonsExportar(contenidor, obtenir, nomBase) {
    nomBase = nomBase || 'tocatico';
    const caixa = document.createElement('div');
    caixa.className = 'crear-exporta';
    const bw = document.createElement('button');
    const bm = document.createElement('button');
    bw.type = bm.type = 'button';
    bw.className = bm.className = 'crear-boto crear-boto-exporta';
    caixa.append(bw, bm);
    const x = { ocupat: false };
    x.pintar = () => {
      bw.textContent = '⤓ ' + (x.ocupat ? T.t.crear_renderitzant : T.t.crear_wav);
      bm.textContent = '⤓ ' + T.t.crear_midi;
    };
    exportadors.push(x);
    x.pintar();

    const dades = () => {
      let d = null;
      try { d = obtenir(); } catch (e) { console.error(e); }
      if (!d || !Array.isArray(d.events) || !d.events.length) { T.ajuda(T.t.crear_buit, true); return null; }
      return d;
    };

    bw.addEventListener('click', async () => {
      if (x.ocupat) return;
      const d = dades();
      if (!d) return;
      if (!T.llest) { T.ajuda(T.t.carregant, true); return; }
      const fi = d.events.reduce((a, e) => Math.max(a, e.t + (e.d || 0)), 0);
      const durada = Math.max(d.durada || 0, fi + 0.5, 0.5);
      x.ocupat = true;
      bw.disabled = true;
      bw.classList.add('ocupat');
      x.pintar();
      try {
        const blob = await T.renderitzar(d.events, durada);
        T.descarregar(blob, nomBase + '.wav');
      } catch (e) {
        console.error(e);
        T.ajuda(T.t.crear_error, true);
      } finally {
        x.ocupat = false;
        bw.disabled = false;
        bw.classList.remove('ocupat');
        x.pintar();
      }
    });

    bm.addEventListener('click', () => {
      const d = dades();
      if (!d) return;
      T.descarregar(T.midiArxiu(d.events, d.tempo || 120), nomBase + '.mid');
    });

    contenidor.appendChild(caixa);
    return caixa;
  }

  T.on('idioma', () => {
    pintarBarra();
    exportadors.forEach((x) => x.pintar());
  });

  T.crear = { registrar, botonsExportar };

  // =====================================================================
  // B) Pestanya «Frase»: figura i després síl·laba, en 4/4, fins a 4 compassos
  // =====================================================================
  // Durades en semicorxeres (16 = un compàs de 4/4)
  const FIG = {
    redona: { d: 16 },
    blanca: { d: 8 },
    negra: { d: 4 },
    corxera: { d: 2 },
    semicorxera: { d: 1 },
    negrap: { d: 6, punt: true },
    sblanca: { d: 8, silenci: true },
    snegra: { d: 4, silenci: true },
    scorxera: { d: 2, silenci: true },
  };
  const FIGURES = ['redona', 'blanca', 'negra', 'negrap', 'corxera', 'semicorxera'];
  const SILENCIS = ['sblanca', 'snegra', 'scorxera'];
  const DINAMIQUES = [['pp', 16], ['p', 40], ['mf', 64], ['f', 90], ['ff', 112], ['fff', 127]];
  const COMPAS = 16, MAX = 4 * COMPAS;
  const nomFig = (f) => T.t['frase_f_' + f] || f;
  const nomDin = (v) => { for (const [n, x] of DINAMIQUES) if (x === v) return n; return ''; };

  // ---------- Estat i memòria ----------
  const fr = { notes: [], tempo: 100, bucle: false, vista: 'notacio', figura: 'negra', dinamica: 64 };
  (function carregar() {
    let x = null;
    try { x = JSON.parse(T.llegir('crear.frase') || 'null'); } catch (e) { x = null; }
    if (!x || typeof x !== 'object') return;
    if (Number.isFinite(x.tempo)) fr.tempo = Math.min(160, Math.max(60, Math.round(x.tempo)));
    fr.bucle = !!x.bucle;
    if (x.vista === 'blocs' || x.vista === 'notacio') fr.vista = x.vista;
    if (FIGURES.includes(x.figura)) fr.figura = x.figura;
    if (DINAMIQUES.some(([, v]) => v === x.dinamica)) fr.dinamica = x.dinamica;
    let tot = 0;
    for (const n of Array.isArray(x.notes) ? x.notes : []) {
      const f = n && FIG[n.f];
      if (!f) continue;
      if (!f.silenci && !T.teclaDe[n.n]) continue;
      if (f.d > queda(tot)) continue;
      const v = Number.isFinite(n.v) ? Math.min(127, Math.max(1, n.v | 0)) : 64;
      fr.notes.push({ f: n.f, n: f.silenci ? null : n.n, v: f.silenci ? 0 : v });
      tot += f.d;
    }
  })();
  const desarFrase = () => T.desar('crear.frase', JSON.stringify(fr));

  function total() { return fr.notes.reduce((a, n) => a + FIG[n.f].d, 0); }
  function queda(tot) { return tot >= MAX ? 0 : COMPAS - (tot % COMPAS); }
  // Notes amb la posició (s) i la durada (d) en semicorxeres
  function posicions() {
    let s = 0;
    return fr.notes.map((n, i) => { const p = { i, s, d: FIG[n.f].d, f: n.f, n: n.n, v: n.v }; s += p.d; return p; });
  }
  // «1½ temps», «¾ de tiempo»…
  function fmtTemps(r16) {
    const q = Math.floor(r16 / 4), fr4 = r16 % 4;
    const txt = (q ? String(q) : '') + ['', '¼', '½', '¾'][fr4];
    return txt + ' ' + (r16 > 4 ? T.t.frase_temps_n : T.t.frase_temps_1);
  }

  // ---------- Dibuix de les figures (SVG propi; 10 unitats = un espai de pentagrama) ----------
  const f2 = (x) => Math.round(x * 100) / 100;
  // El·lipse girada com a subtrajecte (per a fer caps buits amb fill-rule evenodd)
  function el(cx, cy, rx, ry, rot) {
    const a = rot * Math.PI / 180, dx = rx * Math.cos(a), dy = rx * Math.sin(a);
    return `M${f2(cx + dx)} ${f2(cy + dy)}A${rx} ${ry} ${rot} 1 0 ${f2(cx - dx)} ${f2(cy - dy)}` +
      `A${rx} ${ry} ${rot} 1 0 ${f2(cx + dx)} ${f2(cy + dy)}Z`;
  }
  const CAP_RX = 6.2, CAP_RY = 4.4, CAP_ROT = -22;
  const PLICA_DX = 5.75, PLICA_Y0 = -1.4, PLICA_DALT = -33;
  const BARRA_H = 4.6, BARRA_SEP = 7.4;

  function cap(cx, tipus) {
    if (tipus === 'redona') {
      return `<path d="${el(cx, 0, 7.6, 4.9, 0)}${el(cx, 0, 4.2, 2.4, -58)}" fill-rule="evenodd"/>`;
    }
    if (tipus === 'buida') {
      return `<path d="${el(cx, 0, CAP_RX, CAP_RY, CAP_ROT)}${el(cx, 0, 4.9, 1.85, -30)}" fill-rule="evenodd"/>`;
    }
    return `<path d="${el(cx, 0, CAP_RX, CAP_RY, CAP_ROT)}"/>`;
  }
  const plica = (sx, dalt) => `<rect x="${f2(sx - 0.68)}" y="${dalt}" width="1.36" height="${f2(PLICA_Y0 - dalt)}"/>`;
  // Corxet que penja de la plica (n = 1 o 2)
  function corxets(sx, dalt, n) {
    let s = '';
    for (let k = 0; k < n; k++) {
      const y = dalt + k * 7.5;
      s += `<path d="M${f2(sx - 0.68)} ${y}L${f2(sx + 0.7)} ${y}C${f2(sx + 1.6)} ${y + 5.5} ${f2(sx + 10.5)} ${y + 8.5} ${f2(sx + 8)} ${y + 19.5}` +
        `C${f2(sx + 7.6)} ${y + 12.5} ${f2(sx + 3.5)} ${y + 10} ${f2(sx - 0.68)} ${y + 8.5}Z"/>`;
    }
    return s;
  }
  // Silencis, centrats en x
  function silenci(f, x) {
    if (f === 'sblanca') return `<rect x="${f2(x - 5.5)}" y="-5" width="11" height="5"/>`;
    if (f === 'scorxera') {
      return `<circle cx="${f2(x - 2.4)}" cy="-5" r="2.5"/>` +
        `<path d="M${f2(x - 2.6)} -2.7Q${f2(x + 1)} -1.3 ${f2(x + 3.8)} -6.6L${f2(x - 0.6)} 9.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`;
    }
    // silenci de negra: ziga-zaga amb el tram central gruixut i el ganxo de baix
    const P = (a, b) => `${f2(x + a)} ${b}`;
    return `<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">` +
      `<path d="M${P(-2.8, -15)}L${P(3.2, -8)}L${P(-2.6, -0.8)}L${P(3.2, 6.4)}" stroke-width="2"/>` +
      `<path d="M${P(2.04, -6.56)}L${P(-1.44, -2.24)}" stroke-width="5.4"/>` +
      `<path d="M${P(3.2, 6.4)}C${P(-2.8, 3.4)} ${P(-4.8, 10)} ${P(1.4, 14.4)}" stroke-width="2.8"/></g>`;
  }
  // Una figura sola (sense barres): per a la paleta i per a les notes soltes
  function figura(f, cx, ambBarra) {
    const F = FIG[f];
    if (F.silenci) return silenci(f, cx);
    let s = '';
    if (f === 'redona') return cap(cx, 'redona');
    s += cap(cx, f === 'blanca' ? 'buida' : 'plena');
    const sx = cx + PLICA_DX;
    if (ambBarra) return s + plica(sx, PLICA_DALT);
    if (f === 'semicorxera') s += plica(sx, PLICA_DALT - 3) + corxets(sx, PLICA_DALT - 3, 2);
    else if (f === 'corxera') s += plica(sx, PLICA_DALT) + corxets(sx, PLICA_DALT, 1);
    else s += plica(sx, PLICA_DALT);
    if (F.punt) s += `<circle cx="${f2(cx + 10.5)}" cy="-4.6" r="1.9"/>`;
    return s;
  }
  // Icona d'una figura (amb un tros de línia). «justa»: els silencis sense l'espai de la plica
  function icona(f, justa) {
    const ample = FIG[f].punt ? 30 : 24;
    const vb = justa && FIG[f].silenci ? '-11 -17 22 34' : `-11 -39 ${ample} 51`;
    return `<svg class="fr-icona" viewBox="${vb}" aria-hidden="true" fill="currentColor">` +
      `<line x1="-11" x2="${ample - 11}" y1="0" y2="0" stroke="currentColor" stroke-opacity=".35" stroke-width="1"/>` +
      figura(f, 0) + '</svg>';
  }

  // ---------- Interfície de la pestanya ----------
  let arrel = null, vistaEl = null, estatEl = null;
  let fraseActiva = false, avisant = false;
  const ui = {};

  function construirFrase(cont) {
    arrel = document.createElement('div');
    arrel.className = 'fr';
    arrel.innerHTML =
      '<div class="fr-fila fr-paleta">' +
        '<div class="fr-grup fr-figures" role="group">' +
          FIGURES.map((f) => `<button type="button" class="fr-fig" data-f="${f}">${icona(f)}<span class="fr-fig-nom"></span></button>`).join('') +
        '</div>' +
        '<div class="fr-grup fr-silencis" role="group">' +
          SILENCIS.map((f) => `<button type="button" class="fr-fig fr-sil" data-f="${f}">${icona(f)}<span class="fr-fig-nom"></span></button>`).join('') +
        '</div>' +
        '<div class="fr-din">' +
          '<span class="fr-etiq" data-k="frase_dinamica"></span>' +
          '<div class="segment fr-dins" role="group">' +
            DINAMIQUES.map(([n, v]) => `<button type="button" data-v="${v}">${n}</button>`).join('') +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="fr-fila fr-accions">' +
        '<button type="button" class="crear-boto fr-play"><span class="fr-play-ic">▶</span> <span class="fr-play-tx"></span></button>' +
        '<button type="button" class="crear-boto fr-bucle"><span aria-hidden="true">⟳</span> <span data-k="frase_bucle"></span></button>' +
        '<div class="fr-tempo">' +
          '<span class="fr-etiq" data-k="frase_tempo"></span>' +
          '<button type="button" class="crear-boto fr-mes" data-d="-4">−</button>' +
          '<input type="range" min="60" max="160" step="1">' +
          '<button type="button" class="crear-boto fr-mes" data-d="4">+</button>' +
          '<output class="fr-bpm"></output>' +
        '</div>' +
        '<span class="fr-espai"></span>' +
        '<button type="button" class="crear-boto fr-desfes"><span aria-hidden="true">⌫</span> <span data-k="frase_desfes"></span></button>' +
        '<button type="button" class="crear-boto fr-tot"></button>' +
        '<div class="segment fr-vistes" role="group">' +
          '<button type="button" data-v="notacio" data-k="frase_notacio"></button>' +
          '<button type="button" data-v="blocs" data-k="frase_blocs"></button>' +
        '</div>' +
      '</div>' +
      '<div class="fr-vista"></div>' +
      '<div class="fr-fila fr-peu"><span class="fr-estat"></span></div>';
    cont.appendChild(arrel);
    vistaEl = arrel.querySelector('.fr-vista');
    estatEl = arrel.querySelector('.fr-estat');
    ui.play = arrel.querySelector('.fr-play');
    ui.bucle = arrel.querySelector('.fr-bucle');
    ui.rang = arrel.querySelector('.fr-tempo input');
    ui.bpm = arrel.querySelector('.fr-bpm');
    ui.tot = arrel.querySelector('.fr-tot');
    botonsExportar(arrel.querySelector('.fr-peu'), exportar, 'tocatico-frase');

    // Figures: es trien; silencis: s'afegeixen
    arrel.querySelectorAll('.fr-figures .fr-fig').forEach((b) => b.addEventListener('click', () => {
      fr.figura = b.dataset.f; desarFrase(); pintarControls();
    }));
    arrel.querySelectorAll('.fr-silencis .fr-fig').forEach((b) => b.addEventListener('click', () => {
      afegir(b.dataset.f, null);
      b.classList.remove('flash'); void b.offsetWidth; b.classList.add('flash');
    }));
    arrel.querySelectorAll('.fr-dins button').forEach((b) => b.addEventListener('click', () => {
      fr.dinamica = +b.dataset.v; desarFrase(); pintarControls();
    }));
    ui.play.addEventListener('click', () => (rep.on ? parar() : escoltar()));
    ui.bucle.addEventListener('click', () => { fr.bucle = !fr.bucle; desarFrase(); pintarControls(); });
    ui.rang.addEventListener('input', () => posarTempo(+ui.rang.value));
    ui.rang.addEventListener('change', () => ui.rang.blur());   // que el teclat torne a tocar síl·labes
    arrel.querySelectorAll('.fr-mes').forEach((b) => b.addEventListener('click', () => posarTempo(fr.tempo + +b.dataset.d)));
    arrel.querySelector('.fr-desfes').addEventListener('click', esborrarUltima);
    ui.tot.addEventListener('click', esborrarTot);
    arrel.querySelectorAll('.fr-vistes button').forEach((b) => b.addEventListener('click', () => {
      fr.vista = b.dataset.v; desarFrase(); pintarControls(); pintar();
    }));

    // Torna a dibuixar quan canvia l'amplària
    let amplePrevi = 0, pendent = 0;
    if (window.ResizeObserver) {
      new ResizeObserver(() => {
        const a = vistaEl.clientWidth;
        if (!a || Math.abs(a - amplePrevi) < 2) return;
        amplePrevi = a;
        cancelAnimationFrame(pendent);
        pendent = requestAnimationFrame(pintar);
      }).observe(vistaEl);
    }

    pintarTextos();
    pintarControls();
    pintar();
    return { activar: activarFrase, desactivar: desactivarFrase };
  }

  function activarFrase() {
    fraseActiva = true;
    avisant = false;
    T.ajuda(T.t.frase_ajuda);
    pintar();
  }
  function desactivarFrase() {
    fraseActiva = false;
    parar();
  }

  function pintarTextos() {
    if (!arrel) return;
    arrel.querySelectorAll('[data-k]').forEach((e) => { e.textContent = T.t[e.dataset.k]; });
    arrel.querySelectorAll('.fr-fig').forEach((b) => {
      const nom = nomFig(b.dataset.f);
      b.querySelector('.fr-fig-nom').textContent = nom;
      b.title = nom;
      b.setAttribute('aria-label', nom);
    });
    arrel.querySelector('.fr-figures').setAttribute('aria-label', T.t.frase_figures);
    arrel.querySelector('.fr-silencis').setAttribute('aria-label', T.t.frase_silencis);
    arrel.querySelector('.fr-dins').setAttribute('aria-label', T.t.frase_dinamica);
    arrel.querySelector('.fr-vistes').setAttribute('aria-label', T.t.frase_vista);
    arrel.querySelector('.fr-mes[data-d="-4"]').setAttribute('aria-label', T.t.frase_mes_lent);
    arrel.querySelector('.fr-mes[data-d="4"]').setAttribute('aria-label', T.t.frase_mes_rapid);
    ui.rang.setAttribute('aria-label', T.t.frase_tempo);
  }

  let confirmant = 0;
  function pintarControls() {
    if (!arrel) return;
    arrel.querySelectorAll('.fr-figures .fr-fig').forEach((b) => b.setAttribute('aria-pressed', b.dataset.f === fr.figura));
    arrel.querySelectorAll('.fr-dins button').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.v === fr.dinamica));
    arrel.querySelectorAll('.fr-vistes button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === fr.vista));
    ui.bucle.setAttribute('aria-pressed', fr.bucle);
    ui.play.classList.toggle('actiu', rep.on);
    ui.play.querySelector('.fr-play-ic').textContent = rep.on ? '■' : '▶';
    ui.play.querySelector('.fr-play-tx').textContent = rep.on ? T.t.frase_atura : T.t.frase_escolta;
    ui.rang.value = fr.tempo;
    ui.bpm.textContent = '♩ = ' + fr.tempo;
    ui.tot.textContent = confirmant ? T.t.frase_segur : T.t.frase_tot;
    ui.tot.classList.toggle('perill', !!confirmant);
  }

  function pintarEstat() {
    const tot = total();
    estatEl.textContent = tot >= MAX ? T.t.frase_estat_ple
      : omplir(T.t.frase_estat, { c: Math.floor(tot / COMPAS) + 1, r: fmtTemps(queda(tot)) });
  }

  // ---------- Editar ----------
  function avis(text) { avisant = true; T.ajuda(text, true); }
  function prou() { if (avisant) { avisant = false; T.ajuda(T.t.frase_ajuda); } }

  function afegir(f, nota) {
    const F = FIG[f], tot = total();
    if (tot >= MAX) return avis(T.t.frase_plena);
    const r = queda(tot);
    if (F.d > r) return avis(omplir(T.t.frase_nocap, { f: nomFig(f).toLowerCase(), r: fmtTemps(r) }));
    fr.notes.push({ f, n: F.silenci ? null : nota, v: F.silenci ? 0 : fr.dinamica });
    desarFrase();
    prou();
    pintar();
  }
  function esborrarUltima() {
    if (!fr.notes.length) return;
    fr.notes.pop();
    desarFrase();
    prou();
    pintar();
  }
  function esborrarTot() {
    if (!fr.notes.length) return;
    if (!confirmant) {
      confirmant = setTimeout(() => { confirmant = 0; pintarControls(); }, 3000);
      return pintarControls();
    }
    clearTimeout(confirmant);
    confirmant = 0;
    parar();
    fr.notes = [];
    desarFrase();
    prou();
    pintarControls();
    pintar();
  }
  function posarTempo(t) {
    t = Math.min(160, Math.max(60, Math.round(t)));
    if (rep.on) {   // es manté el punt on va la frase
      const ara = T.ctx.currentTime, pos = (ara - rep.zero) / seg16();
      fr.tempo = t;
      rep.zero = ara - pos * seg16();
    } else fr.tempo = t;
    desarFrase();
    pintarControls();
  }

  // Síl·labes del teclat (pantalla, teclat de l'ordinador o MIDI)
  T.on('tocada', ({ nota }) => {
    if (!fraseActiva || T.mode !== 'crear' || document.body.classList.contains('aprenent')) return;
    if (!T.teclaDe[nota]) return;
    afegir(fr.figura, nota);
  });
  window.addEventListener('keydown', (e) => {
    if (!fraseActiva || e.key !== 'Backspace' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
    e.preventDefault();
    esborrarUltima();
  });

  // ---------- Dibuixar la frase ----------
  function pintar() {
    if (!arrel) return;
    pintarEstat();
    vistaEl.className = 'fr-vista ' + fr.vista;
    vistaEl.innerHTML = fr.vista === 'blocs' ? htmlBlocs() : svgNotacio();
    marcat = -2;
    marcar(sonant);
  }

  const U = 1.35;                 // píxels per unitat
  const mesurador = document.createElement('canvas').getContext('2d');
  let familia = null;
  function ampleText(s) {
    if (!familia) familia = getComputedStyle(document.documentElement).fontFamily || 'sans-serif';
    mesurador.font = '600 15px ' + familia;
    return mesurador.measureText(s).width;
  }
  const ampleBase = (d) => 24 + 13 * Math.log2(d);   // espai segons la durada (com en el gravat)

  function svgNotacio() {
    const disp = Math.max(320, vistaEl.clientWidth || 1000) / U;
    const ps = posicions(), tot = total();
    const cursorM = tot >= MAX ? -1 : Math.floor(tot / COMPAS);
    const L = (p) => (p.n == null ? 0 : ampleText(T.teclaDe[p.n].sil));

    // Amplària natural de cada compàs
    const comp = [];
    for (let m = 0; m < 4; m++) {
      const its = ps.filter((p) => Math.floor(p.s / COMPAS) === m);
      const usat = its.reduce((a, p) => a + p.d, 0);
      const ls = its.map(L);
      const pad = Math.max(16, (ls[0] || 0) / 2 + 6);
      const ws = its.map((p, k) => {
        const seg = k + 1 < its.length ? ls[k + 1] : 0;
        return Math.max(ampleBase(p.d) + (FIG[p.f].punt ? 8 : 0), ls[k] / 2 + seg / 2 + 8);
      });
      const resta = COMPAS - usat;
      const buit = resta <= 0 ? 0 : its.length ? Math.max(30, ampleBase(resta) + 6) : 96;
      comp.push({ m, its, ws, pad, buit, ample: pad + ws.reduce((a, b) => a + b, 0) + buit });
    }
    // Sistemes (línies): tants compassos com càpiguen
    const CAP1 = 48, CAPN = 26, FI = 6;
    const sist = [];
    let cur = { cap: CAP1, cs: [], ample: 0 };
    for (const c of comp) {
      if (cur.cs.length && cur.cap + cur.ample + c.ample + FI > disp) { sist.push(cur); cur = { cap: CAPN, cs: [], ample: 0 }; }
      cur.cs.push(c);
      cur.ample += c.ample;
    }
    sist.push(cur);

    const ALT = 112, Y0 = 60;
    let ampleMax = disp, cos = '';
    let vAnt = null;      // per a escriure la dinàmica només quan canvia
    sist.forEach((s, si) => {
      // Justificació: l'espai que sobra es reparteix entre les notes
      const fix = s.cap + FI + s.cs.reduce((a, c) => a + c.pad, 0);
      const flex = s.cs.reduce((a, c) => a + c.ample - c.pad, 0);
      // (l'última línia, si n'hi ha més d'una, s'estira poc: com en una partitura)
      const k = Math.min(si > 0 && si === sist.length - 1 ? 1.4 : 3, Math.max(1, (disp - fix) / flex));
      let g = `<g transform="translate(0 ${Y0 + si * ALT})">`;
      // Clau de percussió i, en la primera línia, el compàs 4/4
      g += '<rect x="5" y="-10" width="3.4" height="20"/><rect x="11.6" y="-10" width="3.4" height="20"/>';
      if (si === 0) g += '<text class="fr-xifra" x="32" y="-1.6">4</text><text class="fr-xifra" x="32" y="17">4</text>';
      let x = s.cap;
      for (const c of s.cs) {
        if (si > 0 && c === s.cs[0]) g += `<text class="fr-numc" x="${f2(x - 18)}" y="-17">${c.m + 1}</text>`;
        let xi = x + c.pad;
        const cxs = c.its.map((p, j) => { const cx = xi; xi += c.ws[j] * k; return cx; });
        const xCursor = xi;
        xi += c.buit * k;
        // Grups de barres: corxeres i semicorxeres seguides dins d'un mateix temps
        const grups = [];
        let gr = [];
        c.its.forEach((p, j) => {
          const pm = p.s % COMPAS, temps = Math.floor(pm / 4);
          const ok = !FIG[p.f].silenci && p.d <= 2 && pm + p.d <= (temps + 1) * 4;
          if (ok && gr.length && gr[0].temps === temps) gr.push({ j, p, temps, pm });
          else { if (gr.length) grups.push(gr); gr = ok ? [{ j, p, temps, pm }] : []; }
        });
        if (gr.length) grups.push(gr);
        const ambBarra = new Set();
        grups.filter((q) => q.length > 1).forEach((q) => q.forEach((e) => ambBarra.add(e.j)));
        // Notes
        c.its.forEach((p, j) => {
          const cx = cxs[j], F = FIG[p.f];
          let n = `<g class="fr-n" data-i="${p.i}"><rect class="fr-fons" x="${f2(cx - 13)}" y="-56" width="${26 + (F.punt ? 8 : 0)}" height="96" rx="5"/>`;
          n += figura(p.f, cx, ambBarra.has(j));
          if (!F.silenci) {
            n += `<text class="fr-lletra" x="${f2(cx)}" y="30">${esc(T.teclaDe[p.n].sil)}</text>`;
            if (p.v !== vAnt) n += `<text class="fr-dinam" x="${f2(cx)}" y="-42">${nomDin(p.v)}</text>`;
            vAnt = p.v;
          }
          g += n + '</g>';
        });
        // Barres
        for (const q of grups) {
          if (q.length < 2) continue;
          const sx = (e) => cxs[e.j] + PLICA_DX;
          const x1 = sx(q[0]) - 0.68, x2 = sx(q[q.length - 1]) + 0.68;
          g += `<rect x="${f2(x1)}" y="${PLICA_DALT}" width="${f2(x2 - x1)}" height="${BARRA_H}"/>`;
          const y2 = PLICA_DALT + BARRA_SEP;
          q.forEach((e, t) => {
            if (e.p.d !== 1) return;
            const seg = q[t + 1] && q[t + 1].p.d === 1, ant = q[t - 1] && q[t - 1].p.d === 1;
            if (seg) {
              g += `<rect x="${f2(sx(e) - 0.68)}" y="${y2}" width="${f2(sx(q[t + 1]) - sx(e) + 1.36)}" height="${BARRA_H}"/>`;
            } else if (!ant) {
              // Semicorxera sola dins del grup: mitja barra cap a la seua parella rítmica
              const dir = t === 0 ? 1 : t === q.length - 1 ? -1 : (e.pm % 2 === 0 ? 1 : -1);
              const a = sx(e), b = a + dir * 8;
              g += `<rect x="${f2(Math.min(a, b) - (dir < 0 ? 0 : 0.68))}" y="${y2}" width="${f2(8 + 0.68)}" height="${BARRA_H}"/>`;
            }
          });
        }
        if (c.m === cursorM) g += `<line class="fr-cursor" x1="${f2(xCursor)}" x2="${f2(xCursor)}" y1="-24" y2="18"/>`;
        // Línia divisòria (doble final en l'últim compàs)
        if (c.m === 3) g += `<rect x="${f2(xi - 9)}" y="-10" width="1.3" height="20"/><rect x="${f2(xi - 4.5)}" y="-10" width="4.5" height="20"/>`;
        else g += `<rect x="${f2(xi - 0.65)}" y="-10" width="1.3" height="20"/>`;
        x = xi;
      }
      g += `<line class="fr-linia" x1="0" x2="${f2(x)}" y1="0" y2="0"/>`;
      ampleMax = Math.max(ampleMax, x + 2);
      cos += g + '</g>';
    });
    const alt = Y0 + (sist.length - 1) * ALT + 46;
    return `<svg class="fr-svg" viewBox="0 0 ${f2(ampleMax)} ${alt}" width="${f2(ampleMax * U)}" ` +
      `style="max-width:100%;height:auto" role="img" aria-label="${esc(T.t.frase_notacio)}">${cos}</svg>`;
  }

  // Lluminositat d'un color (#rrggbb) per a triar text clar o fosc
  function clar(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return true;
    const n = parseInt(m[1], 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
    const lin = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b) > 0.3;
  }

  function htmlBlocs() {
    const perFila = (vistaEl.clientWidth || 1000) >= 900 ? 2 : 1;
    const lon = perFila * COMPAS;
    const ps = posicions(), tot = total();
    let h = `<div class="fr-blocs">`;
    // Regle amb els temps: 1 2 3 4
    h += '<div class="fr-regle">';
    for (let b = 0; b < perFila * 4; b++) h += `<span style="left:${(100 * b * 4) / lon}%">${(b % 4) + 1}</span>`;
    h += '</div>';
    for (let fila = 0; fila < 4 / perFila; fila++) {
      const ini = fila * lon;
      h += `<div class="fr-pista" style="background-size:${100 / perFila}% 100%,${100 / (perFila * 4)}% 100%,${100 / lon}% 100%">`;
      for (let m = 0; m < perFila; m++) {
        const nc = fila * perFila + m + 1;
        h += `<span class="fr-numc" style="left:${(100 * m) / perFila}%" title="${esc(omplir(T.t.frase_compas, { c: nc }))}">${nc}</span>`;
      }
      for (const p of ps) {
        if (p.s < ini || p.s >= ini + lon) continue;
        const pos = `left:calc(${(100 * (p.s - ini)) / lon}% + 3px);width:calc(${(100 * p.d) / lon}% - 6px)`;
        if (FIG[p.f].silenci) {
          h += `<div class="fr-bloc silenci" data-i="${p.i}" style="${pos}" title="${esc(nomFig(p.f))}">${icona(p.f, true)}</div>`;
        } else {
          const t = T.teclaDe[p.n];
          const tinta = clar(t.color) ? '#1c1c1c' : '#ffffff';
          h += `<div class="fr-bloc" data-i="${p.i}" style="${pos};background:${t.color};color:${tinta}" title="${esc(nomFig(p.f) + ' · ' + t.sil + ' · ' + nomDin(p.v))}">` +
            `${icona(p.f)}<span class="fr-bsil">${esc(t.sil)}</span><span class="fr-bdin">${nomDin(p.v)}</span></div>`;
        }
      }
      if (tot < MAX && tot >= ini && tot < ini + lon) h += `<span class="fr-bcursor" style="left:${(100 * (tot - ini)) / lon}%"></span>`;
      h += '</div>';
    }
    return h + '</div>';
  }

  // ---------- Escoltar ----------
  const ANTICIPACIO = 0.12;
  const rep = { on: false, zero: 0, fins: 0, rellotge: null, raf: 0, prog: [] };
  const seg16 = () => 15 / fr.tempo;              // segons per semicorxera
  const periode = () => {                          // en semicorxeres
    const tot = total();
    return fr.bucle ? Math.max(COMPAS, Math.ceil(tot / COMPAS) * COMPAS) : tot;
  };

  function escoltar() {
    if (!T.llest) return avis(T.t.carregant);
    if (!fr.notes.length) return avis(T.t.frase_buida);
    if (T.ctx.state !== 'running') T.ctx.resume();
    rep.on = true;
    rep.zero = T.ctx.currentTime + 0.08;
    rep.fins = 0;
    rep.prog = [];
    rep.rellotge = setInterval(programar, 25);
    programar();
    rep.raf = requestAnimationFrame(resseguir);
    pintarControls();
  }

  function parar() {
    if (!rep.on) return;
    rep.on = false;
    clearInterval(rep.rellotge);
    cancelAnimationFrame(rep.raf);
    T.silenci();
    rep.prog = [];
    marcar(-1);
    pintarControls();
  }

  function programar() {
    const ara = T.ctx.currentTime, s = seg16();
    const ps = posicions(), P = periode();
    if (!ps.length || P <= 0) return parar();
    if (!fr.bucle && rep.fins >= P) {
      if (ara > rep.zero + P * s + 0.05) parar();
      return;
    }
    const fins = (ara + ANTICIPACIO - rep.zero) / s;
    for (let k = Math.floor(rep.fins / P); k * P < fins; k++) {
      for (const p of ps) {
        const b = k * P + p.s;
        if (b < rep.fins || b >= fins) continue;
        const quan = rep.zero + b * s;
        if (!FIG[p.f].silenci) T.programarVisual(T.tocar(p.n, p.v, quan), quan);
        rep.prog.push({ quan, fi: quan + p.d * s, i: p.i });
      }
      if (!fr.bucle) break;
    }
    rep.fins = fr.bucle ? Math.max(rep.fins, fins) : Math.min(Math.max(rep.fins, fins), P);
  }

  // La nota que sona, ressaltada en la frase
  let sonant = -1, marcat = -2;
  function resseguir() {
    if (!rep.on) return;
    const ara = T.ctx.currentTime;
    rep.prog = rep.prog.filter((x) => x.fi > ara - 0.1);
    let i = -1;
    for (const x of rep.prog) if (x.quan <= ara && ara < x.fi) i = x.i;
    marcar(i);
    rep.raf = requestAnimationFrame(resseguir);
  }
  function marcar(i) {
    sonant = i;
    if (!vistaEl || i === marcat) return;
    marcat = i;
    vistaEl.querySelectorAll('.sona').forEach((e) => e.classList.remove('sona'));
    if (i >= 0) vistaEl.querySelectorAll(`[data-i="${i}"]`).forEach((e) => e.classList.add('sona'));
  }

  // ---------- Exportar ----------
  function exportar() {
    const s = seg16(), events = [];
    let fi = 0;
    for (const p of posicions()) {
      if (FIG[p.f].silenci) continue;
      const t = p.s * s;
      events.push({ t, nota: p.n, v: p.v, d: p.d * s });
      fi = Math.max(fi, t + (T.llest ? T.duradaNota(p.n, p.v) : p.d * s));
    }
    const durada = Math.max(total() * s, Math.min(fi, total() * s + 8)) + 1.5;   // cua de la reverb
    return { events, durada, tempo: fr.tempo };
  }

  T.on('idioma', () => { pintarTextos(); pintarControls(); if (arrel) pintar(); if (fraseActiva) T.ajuda(T.t.frase_ajuda); });

  registrar('frase', { va: 'Frase', es: 'Frase', en: 'Phrase' }, construirFrase);
})();
