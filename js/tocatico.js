// Sampler de To-ca-ti-co-to-ca-tà (Carles Santos, 1981).
// Web Audio a pèl, sense llibreries. Reprodueix el Sampler d'Ableton de 2020:
// cada zona té un rang de tecles i de velocitat (capa de dinàmica) amb fosa;
// la velocitat no canvia el volum, només tria la capa; cada mostra sona sencera
// (release de 60 s en l'original) i, si es repeteix una tecla, la nota anterior es talla.
(() => {
  'use strict';
  const MAPA = window.TOCATICO_MAPA, OBRA = window.TOCATICO_OBRA;
  const SONS = window.TOCATICO_SONS, TEXTOS = window.TOCATICO_TEXTOS;
  const $ = (id) => document.getElementById(id);

  const VEUS_MAX = 6;          // veus del Sampler original (aprox.)
  const VEL_TECLAT = 80;       // teclat de l'ordinador: mf
  const RETARD_LAME = 1105;    // mostres de silenci que posa el codificador MP3
  const FILES = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7',
    'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU',
    'KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ',
    'KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM'];
  const ETIQ = (c) => c.replace('Digit', '').replace('Key', '');

  // ---------- Estat ----------
  const VOLUM_PISTA = 2.0;     // +6 dB
  const ENVIAMENT_REVERB = 0.316; // −10 dB
  let ctx = null, eixida = null, enviament = null, reverbActiva = true;
  const buffers = {};          // mostra -> {buf, inici}
  const veus = [];             // {nota, src, gain, fi}
  const teclaDe = {};          // nota -> objecte tecla
  MAPA.tecles.forEach((t, i) => { t.codi = FILES[i]; teclaDe[t.nota] = t; });
  const notaDeCodi = {};
  MAPA.tecles.forEach((t) => { notaDeCodi[t.codi] = t.nota; });
  let lang = 'va';

  // ---------- Esdeveniments (per als mòduls dels altres modes) ----------
  // 'tocada' {nota, v, t}: una nota tocada en directe (pantalla, teclat o MIDI)
  // 'mode' (mode), 'idioma' (lang), 'llest' (): sons carregats
  const oients = {};
  const on = (ev, fn) => { (oients[ev] = oients[ev] || []).push(fn); };
  const emetre = (ev, x) => (oients[ev] || []).forEach((fn) => { try { fn(x); } catch (e) { console.error(e); } });

  // ---------- Àudio ----------
  function crearContext() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC({ latencyHint: 'interactive' });
    // iPhone/iPad: que soni encara que el botó de silenci estiga activat
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* res */ }
    const limitador = ctx.createDynamicsCompressor();
    limitador.threshold.value = -3; limitador.knee.value = 0;
    limitador.ratio.value = 20; limitador.attack.value = 0.002; limitador.release.value = 0.1;
    limitador.connect(ctx.destination);
    // Pista: +6 dB, com en el set d'Ableton (el limitador evita la saturació)
    eixida = ctx.createGain();
    eixida.gain.value = VOLUM_PISTA;
    eixida.connect(limitador);
    // Retorn de reverb, com el «A-Reverb» d'Ableton: enviament a −10 dB
    enviament = ctx.createGain();
    enviament.gain.value = reverbActiva ? ENVIAMENT_REVERB : 0;
    const predelay = ctx.createDelay(0.1);
    predelay.delayTime.value = 0.0025;
    const reverb = ctx.createConvolver();
    reverb.buffer = respostaReverb(ctx, 2.5);
    const aguts = ctx.createBiquadFilter();   // «Hi Shelf» a 4,5 kHz, −3 dB
    aguts.type = 'highshelf'; aguts.frequency.value = 4500; aguts.gain.value = -3;
    eixida.connect(enviament).connect(predelay).connect(reverb).connect(aguts).connect(limitador);
    return ctx;
  }

  // Resposta d'impuls sintètica: soroll estèreo amb caiguda exponencial (RT60 = decay)
  // i aguts que s'apaguen més de pressa, per a imitar la reverb d'Ableton (sala gran, 2,5 s).
  function respostaReverb(c, decay) {
    const sr = c.sampleRate, n = Math.floor(sr * (decay + 0.3));
    const buf = c.createBuffer(2, n, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < n; i++) {
        const t = i / sr;
        const amp = Math.pow(10, -3 * t / decay);          // −60 dB en «decay» segons
        const fosc = Math.min(0.97, 0.25 + t * 0.35);       // filtre passa-baix que es tanca
        lp = lp * fosc + (Math.random() * 2 - 1) * (1 - fosc);
        const entrada = t < 0.01 ? t / 0.01 : 1;            // atac suau de 10 ms
        d[i] = lp * amp * entrada;
      }
    }
    return buf;
  }

  function posarReverb(on) {
    reverbActiva = on;
    $('reverb').setAttribute('aria-pressed', on);
    desar('reverb', on ? '1' : '0');
    if (enviament) enviament.gain.setTargetAtTime(on ? ENVIAMENT_REVERB : 0, ctx.currentTime, 0.05);
  }

  function base64ABytes(b64) {
    const bin = atob(b64), n = bin.length, out = new Uint8Array(n);
    for (let i = 0; i < n; i++) out[i] = bin.charCodeAt(i);
    return out.buffer;
  }

  function descodificar(bytes) {
    // Safari antic només accepta la forma amb callbacks
    return new Promise((ok, ko) => {
      const p = ctx.decodeAudioData(bytes, ok, ko);
      if (p && p.then) p.then(ok, ko);
    });
  }

  async function carregarSons() {
    crearContext();
    const feines = MAPA.zones.map(async (z) => {
      const buf = await descodificar(base64ABytes(SONS[z.mostra]));
      // Alguns navegadors no lleven el silenci inicial del MP3: si sobra, el saltem
      const esperat = z.mostres * buf.sampleRate / z.sr;
      const sobra = buf.length - esperat;
      const retard = RETARD_LAME * buf.sampleRate / z.sr;
      const inici = sobra > retard * 0.5 ? Math.min(retard, sobra) / buf.sampleRate : 0;
      buffers[z.mostra] = { buf, inici };
    });
    await Promise.all(feines);
  }

  // Guany d'una zona segons la velocitat (fosa de potència constant, com en Ableton)
  function guanyZona(z, v) {
    if (v < z.vmin || v > z.vmax) return 0;
    if (v < z.fmin) return Math.sin(Math.PI / 2 * (v - z.vmin + 1) / (z.fmin - z.vmin + 1));
    if (v > z.fmax) return Math.sin(Math.PI / 2 * (z.vmax - v + 1) / (z.vmax - z.fmax + 1));
    return 1;
  }

  function zonesPer(nota, v) {
    const r = [];
    for (const z of MAPA.zones) {
      if (nota < z.kmin || nota > z.kmax) continue;
      const g = guanyZona(z, v);
      if (g > 0.001) r.push({ z, g });
    }
    return r;
  }

  function apagar(veu, quan) {
    const t = Math.max(quan, ctx.currentTime);
    veu.gain.gain.cancelScheduledValues(t);
    veu.gain.gain.setValueAtTime(veu.gain.gain.value, t);
    veu.gain.gain.linearRampToValueAtTime(0, t + 0.015);
    try { veu.src.stop(t + 0.02); } catch (e) { /* ja parada */ }
    veu.fi = t;
  }

  // Toca una nota (MIDI) amb velocitat v (1–127) en el moment «quan» del context.
  // Torna la imatge que s'ha de mostrar.
  function tocar(nota, v, quan) {
    if (!ctx) return null;
    quan = Math.max(quan || 0, ctx.currentTime);
    const zs = zonesPer(nota, v);
    if (!zs.length) return null;
    // Repetició de la mateixa tecla: es talla la nota anterior
    for (const veu of veus) if (veu.nota === nota && veu.fi > quan) apagar(veu, quan);
    let principal = zs[0];
    for (const { z, g } of zs) {
      if (g > principal.g) principal = { z, g };
      const b = buffers[z.mostra];
      if (!b) continue;
      const src = ctx.createBufferSource();
      src.buffer = b.buf;
      src.playbackRate.value = Math.pow(2, (nota - z.arrel) / 12);
      const gain = ctx.createGain();
      gain.gain.value = g;
      src.connect(gain).connect(eixida);
      src.start(quan, b.inici);
      const fi = quan + (b.buf.duration - b.inici) / src.playbackRate.value;
      const veu = { nota, src, gain, fi };
      veus.push(veu);
      src.onended = () => { const i = veus.indexOf(veu); if (i >= 0) veus.splice(i, 1); };
    }
    // Límit de veus: es tallen les més antigues que encara sonen
    const vives = veus.filter((x) => x.fi > quan);
    for (let i = 0; i < vives.length - VEUS_MAX; i++) apagar(vives[i], quan);
    const t = teclaDe[nota] || teclaDe[nota <= 50 ? 48 : 96];
    return { img: principal.z.img || (t && t.img), nota: t ? t.nota : nota };
  }

  // Talla el que sona d'una síl·laba (en silenciar-la en el mode Escoltar)
  function callarNota(nota) {
    if (!ctx) return;
    for (const veu of veus.slice()) if (veu.nota === nota) apagar(veu, ctx.currentTime);
  }

  function silenci() {
    if (!ctx) return;
    for (const veu of veus.slice()) apagar(veu, ctx.currentTime);
  }

  // ---------- Visuals: cua sincronitzada amb l'àudio ----------
  const cua = [];
  function programarVisual(r, quan) { if (r) cua.push({ quan, ...r }); }
  function bucle() {
    if (ctx) {
      const ara = ctx.currentTime;
      cua.sort((a, b) => a.quan - b.quan);
      while (cua.length && cua[0].quan <= ara) mostrar(cua.shift());
      if (obra.enMarxa) pintarProgres(ara - obra.zero);
    }
    requestAnimationFrame(bucle);
  }

  // Totes les imatges es carreguen en obrir la pàgina, una damunt de l'altra; mostrar-ne una
  // és només fer-la visible. Així la primera vegada que sona una síl·laba no cal esperar-la.
  const portada = $('portada'), imatges = {};
  let imatge = null, ultima = null;   // la que es veu i l'última demanada
  for (const { img } of [...MAPA.tecles, ...MAPA.zones]) {
    if (!img || imatges[img]) continue;
    const el = imatges[img] = new Image();
    el.alt = ''; el.decoding = 'sync'; el.src = 'imatges/' + img;
    portada.before(el);
  }
  function posarImatge(el) {
    if (imatge) imatge.classList.remove('visible');
    imatge = el;
    el.classList.add('visible');
    portada.classList.add('amagada');
  }
  function mostrar(r) {
    const im = imatges[r.img];
    if (im) {
      ultima = im;
      if (im.complete) posarImatge(im);
      else im.onload = () => { if (ultima === im) posarImatge(im); };   // mentrestant, es queda l'anterior
    }
    const el = document.querySelector(`[data-nota="${r.nota}"]`);
    if (el) {
      el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
      clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 180);
    }
  }

  function tocarAra(nota, v) {
    if (!llest) return;
    if (ctx.state !== 'running') ctx.resume();
    const r = tocar(nota, v, ctx.currentTime);
    if (r) { mostrar(r); emetre('tocada', { nota: r.nota, v, t: ctx.currentTime }); }
  }

  // ---------- L'obra ----------
  // pos: on es reprén la reproducció (s'actualitza en parar; torna a 0 en acabar)
  const obra = { enMarxa: false, zero: 0, i: 0, rellotge: null, des: 0, pos: 0 };
  const silenciades = new Set();   // síl·labes que no sonen en l'obra (mode Escoltar)
  const ANTICIPACIO = 0.15;

  function programarObra() {
    const fins = ctx.currentTime + ANTICIPACIO;
    const N = OBRA.notes;
    while (obra.i < N.length && obra.zero + N[obra.i][0] <= fins) {
      const [t, k, v] = N[obra.i++];
      if (silenciades.has(k)) continue;
      const quan = obra.zero + t;
      programarVisual(tocar(k, v, quan), quan);
    }
    if (ctx.currentTime - obra.zero >= OBRA.durada) pararObra(true);
  }

  function iniciarObra(des) {
    if (!llest) return;
    if (ctx.state !== 'running') ctx.resume();
    pararObra(false);
    des = des || 0;
    obra.zero = ctx.currentTime + 0.1 - des;
    obra.i = OBRA.notes.findIndex((n) => n[0] >= des);
    if (obra.i < 0) obra.i = OBRA.notes.length;
    obra.enMarxa = true;
    obra.rellotge = setInterval(programarObra, 25);
    programarObra();
    pintarBotoPlay();
  }

  function pararObra(alFinal) {
    if (obra.rellotge) clearInterval(obra.rellotge);
    obra.rellotge = null;
    if (alFinal) obra.pos = 0;
    else if (obra.enMarxa) obra.pos = Math.min(Math.max(ctx.currentTime - obra.zero, 0), OBRA.durada);
    if (obra.enMarxa && !alFinal) silenci();
    obra.enMarxa = false;
    cua.length = 0;
    if (alFinal) pintarProgres(0);
    pintarBotoPlay();
  }

  const fmt = (s) => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function pintarProgres(t) {
    t = Math.min(Math.max(t, 0), OBRA.durada);
    $('progres-fet').style.width = (100 * t / OBRA.durada) + '%';
    $('progres').setAttribute('aria-valuenow', Math.round(100 * t / OBRA.durada));
    $('temps').textContent = fmt(t) + ' / ' + fmt(OBRA.durada);
  }
  function pintarBotoPlay() {
    $('play-icona').textContent = obra.enMarxa ? '■' : '▶';
    $('play-text').textContent = TEXTOS[lang][obra.enMarxa ? 'atura' : 'escolta'];
    $('play').classList.toggle('actiu', obra.enMarxa);
  }

  $('play').addEventListener('click', () => (obra.enMarxa ? pararObra(false) : iniciarObra(obra.pos)));
  $('progres').addEventListener('pointerdown', (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const des = OBRA.durada * Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1);
    iniciarObra(des);
  });

  // ---------- Teclats en pantalla ----------
  const teclat = $('teclat');

  // Velocitat segons l'altura del toc dins de la tecla: dalt, fort; baix, fluix
  function velDe(e, el) {
    const r = el.getBoundingClientRect();
    const y = Math.min(Math.max((e.clientY - r.top) / r.height, 0), 1);
    return Math.max(1, Math.min(127, Math.round(127 - y * 126)));
  }

  function etiqueta(t) {
    return `<span class="sil">${t.sil}</span><span class="tecla-pc">${ETIQ(t.codi)}</span>`;
  }

  function construirSillabes() {
    teclat.className = 'teclat sillabes';
    teclat.innerHTML = MAPA.tecles.map((t) =>
      `<button class="pad" data-nota="${t.nota}">` +
      `<span class="mini" style="background:${t.color}"></span>${etiqueta(t)}</button>`).join('');
  }

  function construirPiano() {
    teclat.className = 'teclat piano';
    // Blanques: 48 | 59 … 84 | 96 (amb un buit entre grups)
    const negra = (n) => [1, 3, 6, 8, 10].includes(n % 12);
    const grups = [[48], [], [96]];
    for (let n = 59; n <= 84; n++) grups[1].push(n);
    const BUIT = 0.5;
    const blanques = [], negres = [];
    let x = 0;
    grups.forEach((g, gi) => {
      if (gi > 0) x += BUIT;
      g.forEach((n) => {
        if (negra(n)) negres.push({ n, x }); else { blanques.push({ n, x }); x += 1; }
      });
    });
    const total = x;
    const W = 100 / total, BN = 0.62;
    let html = '';
    for (const b of blanques) {
      html += `<button class="blanca" data-nota="${b.n}" style="left:${b.x * W}%;width:${W}%">${etiqueta(teclaDe[b.n])}</button>`;
    }
    for (const b of negres) {
      html += `<button class="negra" data-nota="${b.n}" style="left:${(b.x - BN / 2) * W}%;width:${BN * W}%">${etiqueta(teclaDe[b.n])}</button>`;
    }
    teclat.innerHTML = html;
  }

  // Tocs amb el dit o el ratolí; arrossegant es fa un glissando
  const dits = new Map();  // pointerId -> nota actual
  function notaSota(x, y) {
    const el = document.elementFromPoint(x, y);
    const b = el && el.closest('[data-nota]');
    return b && teclat.contains(b) ? b : null;
  }
  teclat.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('[data-nota]');
    if (!b) return;
    e.preventDefault();
    try { teclat.releasePointerCapture(e.pointerId); } catch (_) { /* res */ }
    dits.set(e.pointerId, b.dataset.nota);
    if (aprenent) triarSillaba(+b.dataset.nota);
    tocarAra(+b.dataset.nota, velDe(e, b));
  });
  window.addEventListener('pointermove', (e) => {
    if (!dits.has(e.pointerId)) return;
    const b = notaSota(e.clientX, e.clientY);
    if (b && b.dataset.nota !== dits.get(e.pointerId)) {
      dits.set(e.pointerId, b.dataset.nota);
      tocarAra(+b.dataset.nota, velDe(e, b));
    }
  });
  const alcar = (e) => dits.delete(e.pointerId);
  window.addEventListener('pointerup', alcar);
  window.addEventListener('pointercancel', alcar);
  teclat.addEventListener('contextmenu', (e) => e.preventDefault());

  // ---------- Teclat de l'ordinador ----------
  const premudes = new Set();
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
    const modeObra = ['tocar', 'escoltar'].includes(document.body.dataset.mode);
    if (e.code === 'Space' && modeObra && (e.target === document.body || e.target.closest('.transport'))) {
      e.preventDefault();
      return obra.enMarxa ? pararObra(false) : iniciarObra(obra.pos);
    }
    const n = notaDeCodi[e.code];
    if (n === undefined) return;
    e.preventDefault();
    if (premudes.has(e.code)) return;  // sense repetició automàtica
    premudes.add(e.code);
    tocarAra(n, VEL_TECLAT);
  });
  window.addEventListener('keyup', (e) => premudes.delete(e.code));
  window.addEventListener('blur', () => premudes.clear());

  // ---------- MIDI ----------
  const midiEntrades = new Set();
  function pintarMidi(estat, nom) {
    const t = TEXTOS[lang];
    $('midi-text').textContent = estat === 'on' ? t.midi_on.replace('{n}', nom) : t.midi;
    $('midi').classList.toggle('connectat', estat === 'on');
    $('assigna').hidden = estat !== 'on';
    if (estat !== 'on' && aprenent) acabarAprenentatge();
    if (estat && estat !== 'on') {
      // Avís visible (en iPad/iPhone no hi ha MIDI al navegador)
      $('midi').title = t[estat];
      $('ajuda').textContent = t[estat];
      $('ajuda').classList.add('avis');
    }
  }
  async function activarMidi() {
    if (!navigator.requestMIDIAccess) return pintarMidi('midi_no');
    let acces;
    try { acces = await navigator.requestMIDIAccess(); } catch (e) { return pintarMidi('midi_denegat'); }
    const connectar = () => {
      const noms = [];
      acces.inputs.forEach((inp) => {
        if (!midiEntrades.has(inp)) { inp.onmidimessage = missatgeMidi; midiEntrades.add(inp); }
        if (inp.state === 'connected') noms.push(inp.name);
      });
      if (noms.length) pintarMidi('on', noms.join(', ')); else pintarMidi('midi_cap');
    };
    acces.onstatechange = connectar;
    connectar();
  }
  // Pads dels teclats xicotets (com l'Akai MPK Mini, de 25 tecles: do3–do5).
  // Els pads 1, 2 i 3 toquen les síl·labes que queden fora del teclat: xic, tugu i ta.
  // Segons la configuració, els pads envien 48, 49 i 50 (el MPK de José Luis)
  // o, pel canal 10, 36–43 (banc A) o 44–51 (banc B).
  const PADS = [48, 59, 96];
  const PADS_48 = { 49: 59, 50: 96 };  // 48 ja és «xic»; 49 i 50 deixen de transportar «xic»
  function missatgeMidi(m) {
    const [st, n0, v] = m.data;
    const canal = (st & 0x0f) + 1, tipus = st & 0xf0;
    // Què arriba pel MIDI (ajuda a saber què envia cada tecla o pad)
    const nomTipus = { 0x90: 'note on', 0x80: 'note off', 0xb0: 'CC', 0xc0: 'program', 0xe0: 'pitch bend', 0xa0: 'aftertouch', 0xd0: 'aftertouch' }[tipus];
    if (nomTipus && !(tipus === 0x80 || (tipus === 0x90 && v === 0))) {
      $('ajuda').classList.remove('avis');
      $('ajuda').textContent = `MIDI · ${nomTipus} · canal ${canal} · ${n0}` + (v !== undefined ? ` · ${v}` : '');
    }
    if (tipus !== 0x90 || v === 0) return;
    const nom = (m.target && m.target.name) || 'MIDI';
    if (aprenent && triada !== null) return assignar(nom, canal, n0, v);
    const propia = mapaDe(nom)[canal + ':' + n0];
    let n = n0;
    if (propia !== undefined) {
      const t = teclaDe[propia];
      if (t) $('ajuda').textContent += ` → ${t.sil}`;
      return tocarAra(propia, v);
    }
    if (n0 >= 48 && n0 <= 50) n = PADS_48[n0] || n0;            // per qualsevol canal
    else if (canal === 10 && n0 >= 36 && n0 <= 51) n = PADS[(n0 - 36) % 8];
    if (n !== undefined && zonesPer(n, v).length) {
      const t = teclaDe[n];
      if (t) $('ajuda').textContent += ` → ${t.sil}`;
      return tocarAra(n, v);
    }
    // Nota sense síl·laba: s'avisa, per a saber què envia el teclat
    const t = TEXTOS[lang];
    $('ajuda').textContent = t.midi_fora.replace('{n}', n0).replace('{c}', canal);
  }
  $('midi').addEventListener('click', activarMidi);

  // ---------- Assignar tecles i pads de cada controlador («aprendre») ----------
  // Es guarda en aquest navegador, per a cada controlador (pel seu nom):
  // {"canal:nota": nota de la síl·laba}
  let aprenent = false, triada = null;
  function mapaDe(nom) {
    try { return JSON.parse(llegir('midimapa.' + nom) || '{}'); } catch (e) { return {}; }
  }
  function triarSillaba(nota) {
    triada = nota;
    document.querySelectorAll('[data-nota].triada').forEach((el) => el.classList.remove('triada'));
    const el = document.querySelector(`#teclat [data-nota="${nota}"]`);
    if (el) el.classList.add('triada');
    $('ajuda').classList.remove('avis');
    $('ajuda').textContent = TEXTOS[lang].apr_premeu.replace('{s}', teclaDe[nota].sil);
  }
  function assignar(nom, canal, n0, v) {
    const mapa = mapaDe(nom);
    mapa[canal + ':' + n0] = triada;
    desar('midimapa.' + nom, JSON.stringify(mapa));
    const sil = teclaDe[triada].sil;
    tocarAra(triada, v);
    triada = null;
    document.querySelectorAll('[data-nota].triada').forEach((el) => el.classList.remove('triada'));
    $('ajuda').textContent = TEXTOS[lang].apr_fet.replace('{n}', n0).replace('{c}', canal).replace('{s}', sil);
  }
  function començarAprenentatge() {
    aprenent = true; triada = null;
    document.body.classList.add('aprenent');
    if (document.body.dataset.vista === 'pantalla') posarVista('sillabes');
    $('assigna-text').textContent = TEXTOS[lang].apr_acaba;
    $('esborra').hidden = false;
    $('ajuda').classList.remove('avis');
    $('ajuda').textContent = TEXTOS[lang].apr_ajuda;
  }
  function acabarAprenentatge() {
    aprenent = false; triada = null;
    document.body.classList.remove('aprenent');
    document.querySelectorAll('[data-nota].triada').forEach((el) => el.classList.remove('triada'));
    $('assigna-text').textContent = TEXTOS[lang].apr_boto;
    $('esborra').hidden = true;
    if (document.body.dataset.mode === 'tocar') ajudaTocar(); else emetre('mode', document.body.dataset.mode);
  }
  $('assigna').addEventListener('click', () => (aprenent ? acabarAprenentatge() : començarAprenentatge()));
  $('esborra').addEventListener('click', () => {
    try {
      Object.keys(localStorage).filter((k) => k.startsWith('tocatico.midimapa.')).forEach((k) => localStorage.removeItem(k));
    } catch (e) { /* res */ }
    $('ajuda').textContent = TEXTOS[lang].apr_esborrat;
  });

  // ---------- Vistes, idioma i pantalla completa ----------
  const ajuda = $('ajuda');
  function posarVista(v) {
    document.body.dataset.vista = v;
    document.querySelectorAll('#vistes button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.vista === v));
    if (v === 'piano') construirPiano(); else construirSillabes();
    if (document.body.dataset.mode === 'tocar') ajudaTocar();
    desar('vista', v);
  }
  function ajudaTocar() {
    ajuda.classList.remove('avis');
    ajuda.textContent = TEXTOS[lang][document.body.dataset.vista === 'pantalla' ? 'ajuda_pantalla' : 'ajuda_tecles'];
  }
  // Modes: tocar · escoltar · crear · jugar
  function posarMode(m) {
    if (!['tocar', 'escoltar', 'crear', 'jugar'].includes(m)) m = 'tocar';
    if (aprenent) acabarAprenentatge();
    if (!['tocar', 'escoltar'].includes(m) && obra.enMarxa) pararObra(false);
    document.body.dataset.mode = m;
    document.querySelectorAll('#modes button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mode === m));
    if (m === 'tocar') ajudaTocar();
    desar('mode', m);
    emetre('mode', m);
  }
  function posarIdioma(l) {
    lang = TEXTOS[l] ? l : 'va';
    document.documentElement.lang = lang === 'va' ? 'ca' : lang;
    const t = TEXTOS[lang];
    document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t[el.dataset.t]; });
    document.querySelectorAll('[data-t-html]').forEach((el) => { el.innerHTML = t[el.dataset.tHtml]; });
    document.querySelectorAll('[data-t-title]').forEach((el) => {
      el.title = t[el.dataset.tTitle]; el.setAttribute('aria-label', t[el.dataset.tTitle]);
    });
    document.querySelectorAll('#idiomes button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === lang));
    $('progres').setAttribute('aria-label', t.progres);
    if (document.body.dataset.mode === 'tocar') ajudaTocar();
    pintarBotoPlay();
    $('assigna-text').textContent = t[aprenent ? 'apr_acaba' : 'apr_boto'];
    if (!$('midi').classList.contains('connectat')) pintarMidi();
    desar('lang', lang);
    emetre('idioma', lang);
  }
  document.querySelectorAll('#vistes button').forEach((b) => b.addEventListener('click', () => posarVista(b.dataset.vista)));
  document.querySelectorAll('#modes button').forEach((b) => b.addEventListener('click', () => posarMode(b.dataset.mode)));
  document.querySelectorAll('#idiomes button').forEach((b) => b.addEventListener('click', () => posarIdioma(b.dataset.lang)));

  const pantalla = $('pantalla');
  if (!document.fullscreenEnabled && !document.webkitFullscreenEnabled) $('completa').hidden = true;
  $('completa').addEventListener('click', () => {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    } else {
      (pantalla.requestFullscreen || pantalla.webkitRequestFullscreen).call(pantalla);
    }
  });

  function desar(k, v) { try { localStorage.setItem('tocatico.' + k, v); } catch (e) { /* res */ } }
  function llegir(k) { try { return localStorage.getItem('tocatico.' + k); } catch (e) { return null; } }

  // ---------- Inici ----------
  // Paràmetres d'URL: ?vista=pantalla|sillabes|piano&lang=va|es|en
  const qs = new URLSearchParams(location.search);
  let llest = false;
  reverbActiva = llegir('reverb') !== '0';
  $('reverb').setAttribute('aria-pressed', reverbActiva);
  $('reverb').addEventListener('click', () => posarReverb(!reverbActiva));
  posarIdioma(qs.get('lang') || llegir('lang') || 'va');
  posarVista(qs.get('vista') || llegir('vista') || 'sillabes');
  pintarProgres(0);
  const modeInicial = qs.get('mode') || llegir('mode') || 'tocar';

  // El navegador només deixa sonar després d'un gest: es reprén el context al primer toc
  const desbloquejar = () => { if (ctx && ctx.state !== 'running') ctx.resume(); };
  ['pointerdown', 'keydown', 'touchend'].forEach((ev) => window.addEventListener(ev, desbloquejar, { capture: true }));

  carregarSons().then(() => {
    llest = true;
    $('carregant').classList.add('amagat');
    requestAnimationFrame(bucle);
    emetre('llest');
  }).catch((err) => {
    $('carregant').textContent = 'Error: ' + err;
    console.error(err);
  });

  // ---------- Exportar: àudio (WAV) i MIDI ----------
  // events: [{t (s), nota, v}]. Es renderitza amb la mateixa cadena (volum, reverb, limitador).
  async function renderitzar(events, durada) {
    const sr = 44100;
    const oc = new OfflineAudioContext(2, Math.ceil(sr * durada), sr);
    const lim = oc.createDynamicsCompressor();
    lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.1;
    lim.connect(oc.destination);
    const bus = oc.createGain(); bus.gain.value = VOLUM_PISTA; bus.connect(lim);
    if (reverbActiva) {
      const env = oc.createGain(); env.gain.value = ENVIAMENT_REVERB;
      const pd = oc.createDelay(0.1); pd.delayTime.value = 0.0025;
      const cv = oc.createConvolver(); cv.buffer = respostaReverb(oc, 2.5);
      const ag = oc.createBiquadFilter(); ag.type = 'highshelf'; ag.frequency.value = 4500; ag.gain.value = -3;
      bus.connect(env).connect(pd).connect(cv).connect(ag).connect(lim);
    }
    const actives = [];
    for (const e of events.slice().sort((a, b) => a.t - b.t)) {
      for (const x of actives) if (x.nota === e.nota && x.fi > e.t) { x.g.gain.setValueAtTime(x.g.gain.value, e.t); x.g.gain.linearRampToValueAtTime(0, e.t + 0.015); x.fi = e.t; }
      for (const { z, g } of zonesPer(e.nota, e.v)) {
        const b = buffers[z.mostra]; if (!b) continue;
        const src = oc.createBufferSource(); src.buffer = b.buf;
        src.playbackRate.value = Math.pow(2, (e.nota - z.arrel) / 12);
        const gn = oc.createGain(); gn.gain.value = g;
        src.connect(gn).connect(bus); src.start(e.t, b.inici);
        actives.push({ nota: e.nota, g: gn, fi: e.t + b.buf.duration });
      }
    }
    return wav(await oc.startRendering());
  }
  function wav(ab) {
    const n = ab.length, ch = ab.numberOfChannels, sr = ab.sampleRate;
    const dv = new DataView(new ArrayBuffer(44 + n * ch * 2));
    const str = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
    str(0, 'RIFF'); dv.setUint32(4, 36 + n * ch * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
    dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, ch, true);
    dv.setUint32(24, sr, true); dv.setUint32(28, sr * ch * 2, true); dv.setUint16(32, ch * 2, true); dv.setUint16(34, 16, true);
    str(36, 'data'); dv.setUint32(40, n * ch * 2, true);
    const dades = []; for (let c = 0; c < ch; c++) dades.push(ab.getChannelData(c));
    let o = 44;
    for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) {
      const x = Math.max(-1, Math.min(1, dades[c][i])); dv.setInt16(o, x < 0 ? x * 0x8000 : x * 0x7fff, true); o += 2;
    }
    return new Blob([dv], { type: 'audio/wav' });
  }
  // MIDI estàndard (format 0). events: [{t (s), nota, v, d (s, opcional)}]
  function midiArxiu(events, tempo) {
    tempo = tempo || 120;
    const PPQ = 480, tick = (s) => Math.round(s * tempo / 60 * PPQ);
    const ev = [];
    for (const e of events) {
      const d = e.d || 0.25;
      ev.push({ k: tick(e.t), b: [0x90, e.nota, Math.max(1, Math.min(127, e.v | 0))] });
      ev.push({ k: tick(e.t + d), b: [0x80, e.nota, 64] });
    }
    ev.sort((a, b) => a.k - b.k || (a.b[0] === 0x80 ? -1 : 1));
    const vlq = (x) => { const o = [x & 0x7f]; while ((x >>= 7)) o.unshift((x & 0x7f) | 0x80); return o; };
    const us = Math.round(60000000 / tempo);
    let pista = [0, 0xff, 0x51, 3, (us >> 16) & 255, (us >> 8) & 255, us & 255];
    const nom = Array.from(new TextEncoder().encode('To-ca-ti-co-to-ca-ta'));
    pista = pista.concat([0, 0xff, 0x03, nom.length], nom);
    let ant = 0;
    for (const e of ev) { pista = pista.concat(vlq(e.k - ant), e.b); ant = e.k; }
    pista = pista.concat([0, 0xff, 0x2f, 0]);
    const cap = [0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, (PPQ >> 8) & 255, PPQ & 255];
    const L = pista.length;
    const trk = [0x4d, 0x54, 0x72, 0x6b, (L >>> 24) & 255, (L >>> 16) & 255, (L >>> 8) & 255, L & 255];
    return new Blob([new Uint8Array(cap.concat(trk, pista))], { type: 'audio/midi' });
  }
  function descarregar(blob, nom) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = nom;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  // Durada (s) de la mostra que sona per a una nota i velocitat
  function duradaNota(nota, v) {
    let millor = null;
    for (const x of zonesPer(nota, v)) if (!millor || x.g > millor.g) millor = x;
    const b = millor && buffers[millor.z.mostra];
    return b ? (b.buf.duration - b.inici) / Math.pow(2, (nota - millor.z.arrel) / 12) : 0.3;
  }

  // API per als mòduls dels modes (js/escoltar.js, js/crear.js, js/jugar.js) i per a proves
  window.tocatico = {
    MAPA, OBRA, teclaDe, obra, silenciades, on, emetre,
    tocar, tocarAra, mostrar, programarVisual, silenci, callarNota, pintarProgres,
    cancelarVisuals() { cua.length = 0; }, iniciarObra, pararObra, zonesPer, duradaNota,
    renderitzar, midiArxiu, descarregar, desar, llegir, fmt,
    midi: missatgeMidi, buffers, veus,
    get ctx() { return ctx; }, get llest() { return llest; },
    get lang() { return lang; }, get t() { return TEXTOS[lang]; },
    get mode() { return document.body.dataset.mode; },
    ajuda(text, avis) { ajuda.textContent = text; ajuda.classList.toggle('avis', !!avis); },
  };
  // El mode inicial, quan ja hi ha API (els mòduls es carreguen després: es posa al final de la càrrega)
  window.addEventListener('DOMContentLoaded', () => posarMode(modeInicial));
})();
