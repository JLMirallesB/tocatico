// Mode «escoltar»: el rotlle de piano de l'obra es desplaça mentre sona,
// amb un mapa de tota l'obra a dalt i un interruptor per a silenciar cada síl·laba.
Object.assign(window.TOCATICO_TEXTOS.va, {
  esc_ajuda: "Cada fila és una síl·laba. Fes clic o arrossega el rotlle per a moure't; l'interruptor de cada fila la silencia (prem «Cap» i després una, per a sentir-la sola).",
  esc_sonen: 'Sonen:',
  esc_totes: 'Totes',
  esc_cap: 'Cap',
  esc_totes_t: 'Que sonen totes les síl·labes',
  esc_cap_t: 'Silencia totes les síl·labes',
  esc_menys: 'Allunya (es veu més obra)',
  esc_mes: 'Acosta (es veu menys obra)',
  esc_obra: 'Obra',
  esc_mapa: "Mapa de tota l'obra: fes clic per a saltar",
  esc_rotlle: "Rotlle de piano de l'obra: fes clic o arrossega per a moure't",
  esc_sona: 'sona; toca per a silenciar-la',
  esc_muda: 'silenciada; toca perquè soni',
});
Object.assign(window.TOCATICO_TEXTOS.es, {
  esc_ajuda: 'Cada fila es una sílaba. Haz clic o arrastra el rollo para moverte; el interruptor de cada fila la silencia (pulsa «Ninguna» y después una, para oírla sola).',
  esc_sonen: 'Suenan:',
  esc_totes: 'Todas',
  esc_cap: 'Ninguna',
  esc_totes_t: 'Que suenen todas las sílabas',
  esc_cap_t: 'Silencia todas las sílabas',
  esc_menys: 'Alejar (se ve más obra)',
  esc_mes: 'Acercar (se ve menos obra)',
  esc_obra: 'Obra',
  esc_mapa: 'Mapa de toda la obra: haz clic para saltar',
  esc_rotlle: 'Rollo de piano de la obra: haz clic o arrastra para moverte',
  esc_sona: 'suena; toca para silenciarla',
  esc_muda: 'silenciada; toca para que suene',
});
Object.assign(window.TOCATICO_TEXTOS.en, {
  esc_ajuda: "Each row is a syllable. Click or drag the roll to move around; each row's switch mutes it (press «None», then one, to hear it alone).",
  esc_sonen: 'Playing:',
  esc_totes: 'All',
  esc_cap: 'None',
  esc_totes_t: 'Let every syllable play',
  esc_cap_t: 'Mute every syllable',
  esc_menys: 'Zoom out (see more of the piece)',
  esc_mes: 'Zoom in (see less of the piece)',
  esc_obra: 'Piece',
  esc_mapa: 'Map of the whole piece: click to jump',
  esc_rotlle: 'Piano roll of the piece: click or drag to move around',
  esc_sona: 'playing; tap to mute it',
  esc_muda: 'muted; tap to let it play',
});

(() => {
  'use strict';
  const T = window.tocatico;
  const panell = document.getElementById('panell-escoltar');
  if (!T || !panell) return;

  const N = T.OBRA.notes, DURADA = T.OBRA.durada;
  const PUNT = 0.25;            // la línia de reproducció, al 25 % de l'amplària
  const REGLE = 18;             // altura de la regla de temps (px)
  const FINESTRA_MIN = 2, FINESTRA_MAX = Math.ceil(DURADA);
  const clamp = (x, a, b) => Math.min(Math.max(x, a), b);

  // Files: la síl·laba més aguda dalt
  const FILES = T.MAPA.tecles.slice().sort((a, b) => b.nota - a.nota);
  const filaDe = {};
  FILES.forEach((t, i) => { filaDe[t.nota] = i; });
  // Síl·labes repetides (bom, tic, tiki, bob): un numeret, de greu a agut
  const numDe = {};
  T.MAPA.tecles.slice().sort((a, b) => a.nota - b.nota).forEach((t) => {
    const iguals = T.MAPA.tecles.filter((x) => x.sil === t.sil);
    if (iguals.length > 1) numDe[t.nota] = iguals.filter((x) => x.nota <= t.nota).length;
  });

  // ---------- Estat ----------
  let pos = 0;                  // segon de l'obra a la línia de reproducció
  let finestra = clamp(+T.llegir('escoltar.finestra') || 10, FINESTRA_MIN, FINESTRA_MAX);
  let actiu = false, raf = 0, brut = true, anavaEnMarxa = false;
  const mudes = new Set();      // síl·labes silenciades des d'aquest mode
  const fins = new Float64Array(N.length);  // final (s) de cada nota

  // Final de cada nota: el que dura la mostra (o 0,25 s si encara no hi ha sons),
  // però una repetició de la mateixa síl·laba talla l'anterior, com en el sampler.
  function calcularFins() {
    const seguent = {};
    for (let i = N.length - 1; i >= 0; i--) {
      const [t, k, v] = N[i];
      const d = T.llest ? T.duradaNota(k, v) : 0.25;
      fins[i] = Math.min(t + Math.max(d, 0.05), seguent[k] !== undefined ? seguent[k] : Infinity);
      seguent[k] = t;
    }
    brut = true;
  }
  calcularFins();

  // ---------- Panell ----------
  panell.innerHTML =
    '<div class="esc-barra">' +
      '<span class="esc-etiq" data-e="esc_sonen"></span>' +
      '<div class="segment"><button id="esc-totes" data-e="esc_totes" data-et="esc_totes_t"></button>' +
      '<button id="esc-cap" data-e="esc_cap" data-et="esc_cap_t"></button></div>' +
      '<span class="esc-espai"></span>' +
      '<div class="segment esc-zoom"><button id="esc-menys" data-et="esc_menys">−</button>' +
      '<span id="esc-finestra"></span>' +
      '<button id="esc-mes" data-et="esc_mes">+</button></div>' +
    '</div>' +
    '<div class="esc-graella">' +
      '<div class="esc-cap-mapa" data-e="esc_obra"></div>' +
      '<div class="esc-llenc esc-llenc-mapa"><canvas id="esc-mapa" role="img"></canvas></div>' +
      `<div class="esc-files" id="esc-files" style="padding-top:${REGLE}px;grid-template-rows:repeat(${FILES.length},1fr)">` +
      FILES.map((t) =>
        `<button class="esc-fila" role="switch" aria-checked="true" data-fila="${t.nota}">` +
        '<span class="esc-int" aria-hidden="true"></span>' +
        `<span class="esc-color" style="background:${t.color}" aria-hidden="true"></span>` +
        `<span class="esc-sil">${t.sil}${numDe[t.nota] ? `<sup>${numDe[t.nota]}</sup>` : ''}</span></button>`).join('') +
      '</div>' +
      '<div class="esc-llenc esc-llenc-rotlle"><canvas id="esc-rotlle" role="img"></canvas></div>' +
    '</div>';

  const $ = (id) => document.getElementById(id);
  const mapa = $('esc-mapa'), rotlle = $('esc-rotlle');
  const botoFila = {};
  panell.querySelectorAll('.esc-fila').forEach((b) => { botoFila[b.dataset.fila] = b; });

  function textos() {
    const t = T.t;
    panell.querySelectorAll('[data-e]').forEach((el) => { el.textContent = t[el.dataset.e]; });
    panell.querySelectorAll('[data-et]').forEach((el) => { el.title = t[el.dataset.et]; el.setAttribute('aria-label', t[el.dataset.et]); });
    mapa.setAttribute('aria-label', t.esc_mapa); mapa.title = t.esc_mapa;
    rotlle.setAttribute('aria-label', t.esc_rotlle);
    FILES.forEach((tc) => pintarFila(tc.nota));
  }
  function pintarFila(nota) {
    const b = botoFila[nota], muda = mudes.has(nota), t = T.t;
    b.setAttribute('aria-checked', !muda);
    b.title = T.teclaDe[nota].sil + (numDe[nota] ? ' ' + numDe[nota] : '') + ': ' + t[muda ? 'esc_muda' : 'esc_sona'];
  }
  function pintarFinestra() {
    $('esc-finestra').textContent = (finestra < 10 ? finestra.toFixed(1).replace('.0', '') : Math.round(finestra)) + ' s';
  }

  // ---------- Silenciar síl·labes ----------
  function silenciar(nota, si) {
    if (si) { mudes.add(nota); if (actiu) { T.silenciades.add(nota); T.callarNota(nota); } } else { mudes.delete(nota); T.silenciades.delete(nota); }
    pintarFila(nota);
    brut = true;
  }
  $('esc-files').addEventListener('click', (e) => {
    const b = e.target.closest('.esc-fila');
    if (b) silenciar(+b.dataset.fila, !mudes.has(+b.dataset.fila));
  });
  $('esc-totes').addEventListener('click', () => FILES.forEach((t) => silenciar(t.nota, false)));
  $('esc-cap').addEventListener('click', () => FILES.forEach((t) => silenciar(t.nota, true)));

  // ---------- Zoom ----------
  function posarFinestra(f) {
    finestra = clamp(f, FINESTRA_MIN, FINESTRA_MAX);
    T.desar('escoltar.finestra', finestra.toFixed(2));
    pintarFinestra();
    brut = true;
  }
  $('esc-menys').addEventListener('click', () => posarFinestra(finestra * 1.5));
  $('esc-mes').addEventListener('click', () => posarFinestra(finestra / 1.5));

  // ---------- Posició ----------
  const posActual = () => (T.obra.enMarxa && T.ctx ? clamp(T.ctx.currentTime - T.obra.zero, 0, DURADA) : pos);
  function aturarSiSona() {
    if (!T.obra.enMarxa) return;
    pos = posActual();
    T.pararObra(false);
  }
  // Quan l'obra està parada, la barra de progrés de sempre també mostra on som
  function pintarProgres() {
    const fet = $('progres-fet'), temps = $('temps');
    if (fet) fet.style.width = (100 * pos / DURADA) + '%';
    if (temps) temps.textContent = T.fmt(pos) + ' / ' + T.fmt(DURADA);
  }
  // El ▶ i l'espai del nucli reprenen des de T.obra.pos: el mantenim on és la línia
  // ---------- Dibuix ----------
  const COLORS = {};
  function llegirColors() {
    const cs = getComputedStyle(document.documentElement);
    const v = (n, d) => (cs.getPropertyValue(n) || '').trim() || d;
    Object.assign(COLORS, {
      tinta: v('--tinta', '#1c1c1c'), suau: v('--suau', '#6b6b6b'), vora: v('--vora', '#d9d9d5'),
      tecla: v('--tecla', '#fff'), fons: v('--fons', '#f4f4f2'), accent: v('--accent', '#1c1c1c'),
    });
  }
  function ajustar(c) {
    const r = c.parentElement.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const g = c.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { g, W: r.width, H: r.height };
  }
  const caixa = (g, x, y, w, h, r) => {
    g.beginPath();
    if (g.roundRect && w > 2 * r) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h);
  };
  // Pas de la quadrícula de temps: almenys ~60 px entre línies
  function pas(pps) {
    for (const p of [1, 2, 5, 10, 15, 30, 60]) if (p * pps >= 60) return p;
    return 120;
  }

  let sonantsAbans = '';
  function pintarRotlle() {
    const { g, W, H } = ajustar(rotlle);
    if (W < 10 || H < 10) return;
    const fh = (H - REGLE) / FILES.length, pps = W / finestra;
    const xP = Math.round(W * PUNT) + 0.5, tEsq = pos - (W * PUNT) / pps, tDre = tEsq + finestra;
    const X = (t) => (t - tEsq) * pps;
    const enMarxa = T.obra.enMarxa;
    g.clearRect(0, 0, W, H);
    // Files (les silenciades, apagades)
    FILES.forEach((tc, i) => {
      g.fillStyle = mudes.has(tc.nota) ? '#e6e6e2' : (i % 2 ? '#f8f8f6' : COLORS.tecla);
      g.fillRect(0, REGLE + i * fh, W, Math.ceil(fh));
    });
    // Fora de l'obra (abans del principi i després del final)
    g.fillStyle = 'rgba(0,0,0,.06)';
    if (tEsq < 0) g.fillRect(0, REGLE, X(0), H - REGLE);
    if (tDre > DURADA) g.fillRect(X(DURADA), REGLE, W - X(DURADA), H - REGLE);
    // Regla i quadrícula de temps
    g.fillStyle = COLORS.fons;
    g.fillRect(0, 0, W, REGLE);
    const p = pas(pps);
    g.font = '11px ' + getComputedStyle(document.body).fontFamily;
    g.textBaseline = 'middle';
    g.lineWidth = 1;
    for (let t = Math.ceil(Math.max(tEsq, 0) / p) * p; t <= Math.min(tDre, DURADA); t += p) {
      const x = Math.round(X(t)) + 0.5;
      g.strokeStyle = 'rgba(0,0,0,.08)';
      g.beginPath(); g.moveTo(x, REGLE); g.lineTo(x, H); g.stroke();
      g.strokeStyle = COLORS.vora;
      g.beginPath(); g.moveTo(x, REGLE - 5); g.lineTo(x, REGLE); g.stroke();
      g.fillStyle = COLORS.suau;
      g.fillText(T.fmt(t), x + 3, REGLE / 2);
    }
    g.strokeStyle = COLORS.vora;
    g.beginPath(); g.moveTo(0, REGLE - 0.5); g.lineTo(W, REGLE - 0.5); g.stroke();
    // Notes: llargària = el que sona; altura = velocitat
    const sonants = [];
    for (let i = 0; i < N.length; i++) {
      const [t, k, v] = N[i], fi = fins[i];
      if (t > tDre) break;
      if (fi < tEsq) continue;
      const fila = filaDe[k];
      if (fila === undefined) continue;
      const muda = mudes.has(k);
      const sona = enMarxa && !muda && t <= pos && pos < fi;
      if (sona) sonants.push(k);
      const h = Math.max(4, fh * (0.35 + 0.55 * v / 127));
      const x = X(t), w = Math.max(3, (fi - t) * pps);
      const y = REGLE + fila * fh + (fh - h) / 2;
      g.globalAlpha = muda ? 0.18 : 1;
      caixa(g, x + 0.5, y + 0.5, w - 1, h - 1, 2);
      g.fillStyle = T.teclaDe[k].color;
      g.fill();
      g.lineWidth = sona ? 2 : 1;
      g.strokeStyle = sona ? COLORS.tinta : 'rgba(0,0,0,.45)';
      g.stroke();
    }
    g.globalAlpha = 1;
    // Línia de reproducció
    g.strokeStyle = COLORS.accent;
    g.lineWidth = 2;
    g.beginPath(); g.moveTo(xP, 0); g.lineTo(xP, H); g.stroke();
    g.fillStyle = COLORS.accent;
    g.beginPath(); g.moveTo(xP - 6, 0); g.lineTo(xP + 6, 0); g.lineTo(xP, 8); g.closePath(); g.fill();
    // Etiquetes de les síl·labes que sonen ara
    const clau = sonants.join(',');
    if (clau !== sonantsAbans) {
      sonantsAbans = clau;
      const s = new Set(sonants);
      FILES.forEach((tc) => botoFila[tc.nota].classList.toggle('sona', s.has(tc.nota)));
    }
  }

  function pintarMapa() {
    const { g, W, H } = ajustar(mapa);
    if (W < 10 || H < 4) return;
    const fh = H / FILES.length, pps = W / DURADA;
    g.clearRect(0, 0, W, H);
    g.fillStyle = '#e4e4e0';
    caixa(g, 0, 0, W, H, 4); g.fill();
    for (let i = 0; i < N.length; i++) {
      const [t, k] = N[i], fila = filaDe[k];
      if (fila === undefined) continue;
      g.globalAlpha = mudes.has(k) ? 0.15 : 1;
      g.fillStyle = T.teclaDe[k].color;
      g.fillRect(t * pps, fila * fh, Math.max(1.5, (fins[i] - t) * pps), Math.max(1.2, fh));
    }
    g.globalAlpha = 1;
    // Recuadre de la part que es veu al rotlle
    const x0 = (pos - finestra * PUNT) * pps, x1 = x0 + finestra * pps;
    g.fillStyle = 'rgba(0,0,0,.07)';
    g.fillRect(x0, 0, x1 - x0, H);
    g.strokeStyle = COLORS.tinta;
    g.lineWidth = 1.5;
    caixa(g, Math.max(x0, 0.75), 0.75, Math.min(x1, W - 0.75) - Math.max(x0, 0.75), H - 1.5, 3);
    g.stroke();
    g.lineWidth = 1;
    g.beginPath(); g.moveTo(pos * pps, 0); g.lineTo(pos * pps, H); g.stroke();
  }

  function frame() {
    raf = 0;
    if (!actiu) return;
    const enMarxa = T.obra.enMarxa;
    if (enMarxa) { pos = posActual(); brut = true; }
    if (anavaEnMarxa && !enMarxa) {
      // Ha acabat l'obra: com la barra de progrés, tornem al principi
      if (pos >= DURADA - 0.5) pos = 0;
      brut = true;
    }
    anavaEnMarxa = enMarxa;
    if (!enMarxa) T.obra.pos = pos;
    if (brut) {
      brut = false;
      pintarRotlle();
      pintarMapa();
      if (!enMarxa) pintarProgres();
    }
    raf = requestAnimationFrame(frame);
  }
  const demanar = () => { brut = true; if (actiu && !raf) raf = requestAnimationFrame(frame); };

  // ---------- Gestos al rotlle: clic, arrossegar, roda i pinça ----------
  const punters = new Map();
  let gest = null, pinça = null;
  const distancia = () => { const [a, b] = [...punters.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
  rotlle.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    try { rotlle.setPointerCapture(e.pointerId); } catch (_) { /* res */ }
    punters.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (punters.size === 1) {
      gest = { x0: e.clientX, pos0: pos, sonava: T.obra.enMarxa, mogut: false, anulat: false };
    } else if (punters.size === 2) {
      pinça = { d0: distancia(), f0: finestra };
      if (gest) gest.anulat = true;
    }
  });
  rotlle.addEventListener('pointermove', (e) => {
    if (!punters.has(e.pointerId)) return;
    punters.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinça && punters.size >= 2) return posarFinestra(pinça.f0 * pinça.d0 / distancia());
    if (!gest || gest.anulat) return;
    const dx = e.clientX - gest.x0;
    if (!gest.mogut && Math.abs(dx) > 4) {
      gest.mogut = true;
      aturarSiSona();
      gest.pos0 = pos; gest.x0 = e.clientX;
      return;
    }
    if (gest.mogut) {
      const pps = rotlle.clientWidth / finestra;
      pos = clamp(gest.pos0 - dx / pps, 0, DURADA);
      demanar();
    }
  });
  function alcar(e) {
    if (!punters.has(e.pointerId)) return;
    punters.delete(e.pointerId);
    if (punters.size < 2) pinça = null;
    if (punters.size || !gest) return;
    const g = gest; gest = null;
    if (g.anulat || e.type === 'pointercancel') return;
    if (!g.mogut) {
      // Clic: la línia de reproducció va al moment clicat
      const r = rotlle.getBoundingClientRect(), pps = r.width / finestra;
      pos = clamp(posActual() + (e.clientX - r.left - r.width * PUNT) / pps, 0, DURADA);
      demanar();
    }
    if (g.sonava) T.iniciarObra(pos);
  }
  rotlle.addEventListener('pointerup', alcar);
  rotlle.addEventListener('pointercancel', alcar);
  rotlle.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && !e.ctrlKey) {
      // Lliscament horitzontal (trackpad): mou la posició si l'obra està parada
      if (T.obra.enMarxa) return;
      pos = clamp(pos + e.deltaX / (rotlle.clientWidth / finestra), 0, DURADA);
      demanar();
    } else {
      posarFinestra(finestra * Math.exp(e.deltaY * (e.ctrlKey ? 0.01 : 0.002)));
    }
  }, { passive: false });

  // ---------- Mapa: clic o arrossegar per a saltar ----------
  let mapaGest = null;
  const tempsMapa = (e) => { const r = mapa.getBoundingClientRect(); return clamp((e.clientX - r.left) / r.width, 0, 1) * DURADA; };
  mapa.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    try { mapa.setPointerCapture(e.pointerId); } catch (_) { /* res */ }
    mapaGest = { x0: e.clientX, mogut: false };
    pos = tempsMapa(e);
    demanar();
  });
  mapa.addEventListener('pointermove', (e) => {
    if (!mapaGest) return;
    if (!mapaGest.mogut && Math.abs(e.clientX - mapaGest.x0) > 4) { mapaGest.mogut = true; aturarSiSona(); }
    if (mapaGest.mogut) { pos = tempsMapa(e); demanar(); }
  });
  mapa.addEventListener('pointerup', (e) => {
    if (!mapaGest) return;
    mapaGest = null;
    pos = tempsMapa(e);
    T.iniciarObra(pos);
    demanar();
  });
  mapa.addEventListener('pointercancel', () => { mapaGest = null; });

  // ---------- Mida i mode ----------
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(demanar);
    ro.observe(mapa.parentElement); ro.observe(rotlle.parentElement);
  } else {
    window.addEventListener('resize', demanar);
  }

  function activar() {
    actiu = true;
    llegirColors();
    mudes.forEach((n) => T.silenciades.add(n));
    pos = posActual();
    anavaEnMarxa = T.obra.enMarxa;
    T.ajuda(T.t.esc_ajuda);
    demanar();
  }
  function desactivar() {
    actiu = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    // Fora d'aquest mode, l'obra sona sencera
    mudes.forEach((n) => T.silenciades.delete(n));
  }

  T.on('mode', (m) => (m === 'escoltar' ? activar() : desactivar()));
  T.on('idioma', () => { textos(); if (actiu) T.ajuda(T.t.esc_ajuda); });
  T.on('llest', () => { calcularFins(); demanar(); });
  textos();
  pintarFinestra();
})();
