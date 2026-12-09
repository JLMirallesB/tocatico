// Mode «crear» · pestanya Looper: grava el que es toca (pantalla, teclat de l'ordinador o MIDI)
// i ho repeteix en bucle, amb capes superposades.
// La primera gravació marca la longitud del bucle (● per a començar, ● per a tancar-lo);
// les capes següents es graven damunt del bucle que sona i cada nota es col·loca en la seua posició.
// Les notes del bucle es programen amb T.tocar, que no emet 'tocada': així no es tornen a gravar.
(() => {
  'use strict';
  const TX = window.TOCATICO_TEXTOS;
  Object.assign(TX.va, {
    rt_play: 'Reprodueix',
    rt_esborra: 'Esborra-ho tot',
    rt_segur: 'Segur? Torna a prémer',
    lp_grava: 'Grava',
    lp_tanca: 'Tanca el bucle',
    lp_capa_nova: 'Grava una capa',
    lp_acaba: 'Acaba la capa',
    lp_desfes: 'Desfés',
    lp_capa: 'Capa {n}',
    lp_notes: '{n} notes',
    lp_nota1: '1 nota',
    lp_silencia: 'Silencia',
    lp_esborra: 'Esborra',
    lp_buit: 'Encara no hi ha cap bucle.',
    lp_gravant: 'Gravant…',
    lp_ajuda: 'Prem ● i toca síl·labes (a la pantalla, amb el teclat o amb MIDI); torna a prémer ● per a tancar el bucle. Després, ● grava una capa damunt.',
    lp_ajuda_grava: 'Gravant el bucle: toca i prem ● quan vulgues tancar-lo. El que dure serà la seua longitud.',
    lp_ajuda_capa: 'Gravant una capa damunt del bucle: toca i prem ● per a acabar-la.',
  });
  Object.assign(TX.es, {
    rt_play: 'Reproduce',
    rt_esborra: 'Borrar todo',
    rt_segur: '¿Seguro? Vuelve a pulsar',
    lp_grava: 'Graba',
    lp_tanca: 'Cierra el bucle',
    lp_capa_nova: 'Graba una capa',
    lp_acaba: 'Termina la capa',
    lp_desfes: 'Deshacer',
    lp_capa: 'Capa {n}',
    lp_notes: '{n} notas',
    lp_nota1: '1 nota',
    lp_silencia: 'Silenciar',
    lp_esborra: 'Borrar',
    lp_buit: 'Todavía no hay ningún bucle.',
    lp_gravant: 'Grabando…',
    lp_ajuda: 'Pulsa ● y toca sílabas (en la pantalla, con el teclado o con MIDI); vuelve a pulsar ● para cerrar el bucle. Después, ● graba una capa encima.',
    lp_ajuda_grava: 'Grabando el bucle: toca y pulsa ● cuando quieras cerrarlo. Lo que dure será su longitud.',
    lp_ajuda_capa: 'Grabando una capa encima del bucle: toca y pulsa ● para terminarla.',
  });
  Object.assign(TX.en, {
    rt_play: 'Play',
    rt_esborra: 'Clear all',
    rt_segur: 'Sure? Press again',
    lp_grava: 'Record',
    lp_tanca: 'Close the loop',
    lp_capa_nova: 'Record a layer',
    lp_acaba: 'Finish the layer',
    lp_desfes: 'Undo',
    lp_capa: 'Layer {n}',
    lp_notes: '{n} notes',
    lp_nota1: '1 note',
    lp_silencia: 'Mute',
    lp_esborra: 'Delete',
    lp_buit: 'No loop yet.',
    lp_gravant: 'Recording…',
    lp_ajuda: 'Press ● and play syllables (on screen, with the keyboard or MIDI); press ● again to close the loop. Then ● records a layer on top.',
    lp_ajuda_grava: 'Recording the loop: play and press ● when you want to close it. Its length is the loop length.',
    lp_ajuda_capa: 'Recording a layer on top of the loop: play and press ● to finish it.',
  });

  const T = window.tocatico;
  if (!T) { console.warn('crear-looper: falta window.tocatico (js/tocatico.js).'); return; }

  const ANTICIPACIO = 0.15;
  const LONGITUD_MIN = 0.3;      // un bucle més curt es considera un toc sense voler
  const VOLTES_EXPORTAR = 2;
  const tx = (k) => T.t[k] || k;

  // ---------- Estat ----------
  let capes = [];                // {num, notes: [{t (posició en el bucle, s), nota, v}], muda}
  let longitud = 0;              // segons; 0 = encara no hi ha bucle
  let gravant = null;            // null · 'primera' · la capa que s'està sobregravant
  let iniciGravacio = 0, notesPrimera = [], comptador = 0;
  let sonant = false, zero = 0, fins = 0, rellotge = null;
  let activa = false;

  // ---------- Elements ----------
  let arrel, botoGrava, botoPlay, botoDesfes, botoEsborra, barraFet, barraText, llista, zonaExport;

  function construir(cont) {
    arrel = document.createElement('div');
    arrel.className = 'lp';
    arrel.innerHTML = `
      <div class="rt-barra">
        <button class="rt-boto lp-grava"><span class="lp-punt">●</span> <span class="lp-grava-text"></span></button>
        <button class="rt-boto rt-play"><span class="rt-icona">▶</span> <span class="rt-play-text"></span></button>
        <button class="rt-boto rt-secundari lp-desfes" data-t="lp_desfes"></button>
        <button class="rt-boto rt-secundari lp-esborra" data-t="rt_esborra"></button>
        <span class="rt-espai"></span>
        <span class="rt-export"></span>
      </div>
      <div class="lp-compte">
        <div class="lp-barra"><div class="lp-barra-fet"></div></div>
        <span class="lp-barra-text"></span>
      </div>
      <ol class="lp-capes"></ol>`;
    cont.appendChild(arrel);
    botoGrava = arrel.querySelector('.lp-grava');
    botoPlay = arrel.querySelector('.rt-play');
    botoDesfes = arrel.querySelector('.lp-desfes');
    botoEsborra = arrel.querySelector('.lp-esborra');
    barraFet = arrel.querySelector('.lp-barra-fet');
    barraText = arrel.querySelector('.lp-barra-text');
    llista = arrel.querySelector('.lp-capes');
    zonaExport = arrel.querySelector('.rt-export');

    botoGrava.addEventListener('click', premerGrava);
    botoPlay.addEventListener('click', premerPlay);
    botoDesfes.addEventListener('click', desfer);
    confirmar(botoEsborra, esborrarTot);
    llista.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-accio]');
      if (!b) return;
      const capa = capes.find((c) => c.num === +b.dataset.num);
      if (!capa) return;
      if (b.dataset.accio === 'muda') { capa.muda = !capa.muda; pintar(); }
      else esborrarCapa(capa);
    });

    if (T.crear && typeof T.crear.botonsExportar === 'function') {
      T.crear.botonsExportar(zonaExport, obtenir, 'tocatico-looper');
    }
    T.on('idioma', () => { if (arrel) pintar(); });
    T.on('mode', (m) => { if (m !== 'crear') parar(); });
    pintar();
    return { activar, desactivar };
  }

  function activar() {
    activa = true;
    pintar();
    requestAnimationFrame(animar);
  }
  function desactivar() {
    activa = false;
    parar();
  }
  // En eixir de la pestanya o del mode: s'atura tot; una primera gravació a mitges es descarta
  function parar() {
    if (gravant === 'primera') { gravant = null; notesPrimera = []; }
    else if (gravant) acabarCapa();
    aturar();
    pintar();
  }

  // ---------- Gravar ----------
  T.on('tocada', ({ nota, v, t }) => {
    if (!activa || !gravant || T.mode !== 'crear') return;
    if (gravant === 'primera') {
      notesPrimera.push({ t: Math.max(0, t - iniciGravacio), nota, v });
    } else {
      const pos = (((t - zero) % longitud) + longitud) % longitud;
      gravant.notes.push({ t: pos, nota, v });
      pintarCapes();
    }
  });

  function context() {
    if (!T.llest || !T.ctx) return null;
    if (T.ctx.state !== 'running') T.ctx.resume();
    return T.ctx;
  }

  function premerGrava() {
    const ctx = context();
    if (!ctx) return;
    const ara = ctx.currentTime;
    if (gravant === 'primera') {
      tancarBucle(ara, true);
    } else if (gravant) {
      acabarCapa();
    } else if (!longitud) {
      gravant = 'primera';
      iniciGravacio = ara;
      notesPrimera = [];
    } else {
      if (!sonant) engegar();
      const capa = { num: ++comptador, notes: [], muda: false };
      capes.push(capa);
      gravant = capa;
    }
    pintar();
  }

  // Tanca la primera gravació: la seua durada és la longitud del bucle
  function tancarBucle(ara, continuar) {
    const durada = ara - iniciGravacio;
    gravant = null;
    if (durada < LONGITUD_MIN) { notesPrimera = []; return; }
    longitud = durada;
    capes.push({ num: ++comptador, notes: notesPrimera, muda: false });
    notesPrimera = [];
    if (continuar) {
      // El bucle continua sense pausa: la volta 1 comença ara mateix
      sonant = true;
      zero = iniciGravacio;
      fins = ara;
      iniciarRellotge();
    }
  }

  function acabarCapa() {
    const capa = gravant;
    gravant = null;
    if (capa && capa !== 'primera' && !capa.notes.length) capes.splice(capes.indexOf(capa), 1);
  }

  // ---------- Reproduir ----------
  function premerPlay() {
    const ctx = context();
    if (!ctx) return;
    if (gravant === 'primera') tancarBucle(ctx.currentTime, false);
    else if (sonant) { if (gravant) acabarCapa(); aturar(); }
    else if (longitud) engegar();
    pintar();
  }

  function engegar() {
    const ctx = context();
    if (!ctx || !longitud) return;
    aturar();
    sonant = true;
    zero = ctx.currentTime + 0.05;
    fins = zero - 0.001;
    iniciarRellotge();
  }
  function iniciarRellotge() {
    if (rellotge) clearInterval(rellotge);
    rellotge = setInterval(programar, 25);
    programar();
  }

  // Programa les notes de totes les capes (menys les silenciades) entre «fins» i ara + anticipació
  function programar() {
    const ctx = T.ctx;
    const nou = ctx.currentTime + ANTICIPACIO;
    if (fins < ctx.currentTime - 0.1) fins = ctx.currentTime - 0.01;   // rellotge congelat: no es recupera de colp
    const k0 = Math.max(0, Math.floor((fins - zero) / longitud));
    const k1 = Math.floor((nou - zero) / longitud);
    for (let k = k0; k <= k1; k++) {
      const base = zero + k * longitud;
      for (const capa of capes) {
        if (capa.muda) continue;
        for (const n of capa.notes) {
          const quan = base + n.t;
          if (quan > fins && quan <= nou) T.programarVisual(T.tocar(n.nota, n.v, quan), quan);
        }
      }
    }
    fins = nou;
  }

  function aturar() {
    if (rellotge) clearInterval(rellotge);
    rellotge = null;
    if (sonant) T.silenci();
    sonant = false;
  }

  // ---------- Capes ----------
  function desfer() {
    if (gravant === 'primera') { gravant = null; notesPrimera = []; }
    else if (gravant) { capes.splice(capes.indexOf(gravant), 1); gravant = null; }
    else capes.pop();
    if (!capes.length) buidar();
    pintar();
  }
  function esborrarCapa(capa) {
    if (gravant === capa) gravant = null;
    capes.splice(capes.indexOf(capa), 1);
    if (!capes.length) buidar();
    pintar();
  }
  function esborrarTot() {
    gravant = null; notesPrimera = [];
    buidar();
    pintar();
  }
  function buidar() {
    aturar();
    if (gravant && gravant !== 'primera') gravant = null;
    capes = [];
    longitud = 0;
    comptador = 0;
  }

  // Botó que demana un segon toc per a confirmar
  function confirmar(boto, accio) {
    let espera = null;
    const tornar = () => { boto.classList.remove('rt-confirma'); boto.textContent = tx(boto.dataset.t); };
    boto.addEventListener('click', () => {
      if (espera) { clearTimeout(espera); espera = null; tornar(); accio(); }
      else {
        boto.classList.add('rt-confirma'); boto.textContent = tx('rt_segur');
        espera = setTimeout(() => { espera = null; tornar(); }, 3000);
      }
    });
  }

  // ---------- Pintar ----------
  function pintar() {
    if (!arrel) return;
    arrel.querySelectorAll('[data-t]').forEach((el) => { el.textContent = tx(el.dataset.t); });
    const textGrava = gravant === 'primera' ? 'lp_tanca' : gravant ? 'lp_acaba' : longitud ? 'lp_capa_nova' : 'lp_grava';
    botoGrava.querySelector('.lp-grava-text').textContent = tx(textGrava);
    botoGrava.classList.toggle('gravant', !!gravant);
    // Durant la primera gravació, ■ la tanca sense reproduir
    const atura = sonant || gravant === 'primera';
    botoPlay.querySelector('.rt-icona').textContent = atura ? '■' : '▶';
    botoPlay.querySelector('.rt-play-text').textContent = atura ? tx('atura') : tx('rt_play');
    botoPlay.classList.toggle('actiu', sonant);
    botoPlay.disabled = !longitud && gravant !== 'primera';
    botoDesfes.disabled = !capes.length && !gravant;
    botoEsborra.disabled = !capes.length && !gravant;
    zonaExport.classList.toggle('rt-inactiu', !capes.some((c) => c.notes.length));
    pintarCapes();
    pintarCompte();
    if (activa && T.mode === 'crear') {
      T.ajuda(tx(gravant === 'primera' ? 'lp_ajuda_grava' : gravant ? 'lp_ajuda_capa' : 'lp_ajuda'));
    }
  }

  function pintarCapes() {
    if (!longitud && gravant !== 'primera') {
      llista.innerHTML = `<li class="lp-buit">${tx('lp_buit')}</li>`;
      return;
    }
    let html = capes.map((c) => {
      const n = c.notes.length;
      const marques = c.notes.map((x) =>
        `<i style="left:${(100 * x.t / longitud).toFixed(2)}%"></i>`).join('');
      return `<li class="lp-capa${c.muda ? ' muda' : ''}${gravant === c ? ' gravant' : ''}">` +
        `<span class="lp-capa-nom">${tx('lp_capa').replace('{n}', c.num)}</span>` +
        `<span class="lp-capa-notes">${n === 1 ? tx('lp_nota1') : tx('lp_notes').replace('{n}', n)}</span>` +
        `<span class="lp-pista">${marques}<b class="lp-capcal"></b></span>` +
        `<button class="rt-boto rt-secundari" data-accio="muda" data-num="${c.num}" aria-pressed="${c.muda}">${tx('lp_silencia')}</button>` +
        `<button class="rt-boto rt-secundari" data-accio="esborra" data-num="${c.num}">${tx('lp_esborra')}</button>` +
        '</li>';
    }).join('');
    if (gravant === 'primera') {
      html += `<li class="lp-capa gravant"><span class="lp-capa-nom">${tx('lp_capa').replace('{n}', comptador + 1)}</span>` +
        `<span class="lp-capa-notes">${tx('lp_gravant')}</span></li>`;
    }
    llista.innerHTML = html;
  }

  // Compte visual del bucle: barra de progrés i capçal en cada capa
  function pintarCompte() {
    const ctx = T.ctx;
    let frac = 0, text = '';
    if (gravant === 'primera' && ctx) {
      const s = ctx.currentTime - iniciGravacio;
      frac = 1;
      text = s.toFixed(1) + ' s';
    } else if (longitud) {
      const pos = sonant && ctx ? Math.max(0, ctx.currentTime - zero) % longitud : 0;
      frac = pos / longitud;
      text = pos.toFixed(1) + ' / ' + longitud.toFixed(1) + ' s';
    }
    barraFet.style.width = (100 * frac) + '%';
    barraFet.parentNode.classList.toggle('gravant', gravant === 'primera');
    barraText.textContent = text;
    const mostra = sonant && longitud;
    llista.querySelectorAll('.lp-capcal').forEach((b) => {
      b.style.left = (100 * frac) + '%';
      b.style.display = mostra ? '' : 'none';
    });
  }

  function animar() {
    if (!activa) return;
    pintarCompte();
    requestAnimationFrame(animar);
  }

  // Barra espaiadora: reprodueix o atura (només amb aquesta pestanya activa)
  window.addEventListener('keydown', (e) => {
    if (!activa || T.mode !== 'crear' || e.code !== 'Space' || e.repeat) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest && e.target.closest('button, input, select, textarea, [contenteditable]')) return;
    e.preventDefault();
    premerPlay();
  });

  // ---------- Exportar: 2 voltes del bucle ----------
  function obtenir() {
    const events = [];
    if (longitud) {
      for (let volta = 0; volta < VOLTES_EXPORTAR; volta++) {
        for (const capa of capes) {
          if (capa.muda) continue;
          for (const n of capa.notes) events.push({ t: volta * longitud + n.t, nota: n.nota, v: n.v, d: 0.25 });
        }
      }
      events.sort((a, b) => a.t - b.t);
    }
    let fi = VOLTES_EXPORTAR * longitud;
    for (const e of events) fi = Math.max(fi, e.t + Math.min(T.duradaNota(e.nota, e.v), 4));
    return { events, durada: Math.max(fi, 0.5) + 0.3, tempo: 120 };
  }

  // ---------- Registre en el mode Crear (js/crear.js) ----------
  function registrar() {
    const C = T.crear;
    if (!C || typeof C.registrar !== 'function') {
      console.warn('crear-looper: no hi ha T.crear.registrar (js/crear.js); la pestanya Looper no es mostra.');
      return;
    }
    C.registrar('looper', { va: 'Looper', es: 'Looper', en: 'Looper' }, construir);
  }
  if (T.crear && typeof T.crear.registrar === 'function') registrar();
  else document.addEventListener('DOMContentLoaded', registrar);
})();
