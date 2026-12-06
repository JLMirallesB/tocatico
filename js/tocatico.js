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

  const imatge = $('imatge'), portada = $('portada');
  function mostrar(r) {
    if (r.img) {
      imatge.src = 'imatges/' + r.img;
      imatge.classList.add('visible');
      portada.classList.add('amagada');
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
    if (r) mostrar(r);
  }

  // ---------- L'obra ----------
  const obra = { enMarxa: false, zero: 0, i: 0, rellotge: null, des: 0 };
  const ANTICIPACIO = 0.15;

  function programarObra() {
    const fins = ctx.currentTime + ANTICIPACIO;
    const N = OBRA.notes;
    while (obra.i < N.length && obra.zero + N[obra.i][0] <= fins) {
      const [t, k, v] = N[obra.i++];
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

  $('play').addEventListener('click', () => (obra.enMarxa ? pararObra(false) : iniciarObra(0)));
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
    if (e.code === 'Space' && e.target === document.body) {
      e.preventDefault();
      return obra.enMarxa ? pararObra(false) : iniciarObra(0);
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
    posarVista(document.body.dataset.vista);  // torna a posar el text d'ajuda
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
    ajuda.textContent = TEXTOS[lang][v === 'pantalla' ? 'ajuda_pantalla' : 'ajuda_tecles'];
    desar('vista', v);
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
    ajuda.textContent = t[document.body.dataset.vista === 'pantalla' ? 'ajuda_pantalla' : 'ajuda_tecles'];
    pintarBotoPlay();
    $('assigna-text').textContent = t[aprenent ? 'apr_acaba' : 'apr_boto'];
    if (!$('midi').classList.contains('connectat')) pintarMidi();
    desar('lang', lang);
  }
  document.querySelectorAll('#vistes button').forEach((b) => b.addEventListener('click', () => posarVista(b.dataset.vista)));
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

  // El navegador només deixa sonar després d'un gest: es reprén el context al primer toc
  const desbloquejar = () => { if (ctx && ctx.state !== 'running') ctx.resume(); };
  ['pointerdown', 'keydown', 'touchend'].forEach((ev) => window.addEventListener(ev, desbloquejar, { capture: true }));

  carregarSons().then(() => {
    llest = true;
    $('carregant').classList.add('amagat');
    requestAnimationFrame(bucle);
  }).catch((err) => {
    $('carregant').textContent = 'Error: ' + err;
    console.error(err);
  });

  // Per a proves des de la consola
  window.tocatico = { tocar: tocarAra, midi: missatgeMidi, iniciarObra, pararObra, buffers, veus, get ctx() { return ctx; } };
})();
