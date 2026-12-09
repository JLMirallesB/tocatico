// Mode «jugar»: jocs amb la veu de Carles Santos.
// El panell té pestanyes per a diversos jocs (T.jugar.registrar); de moment, només «Eco»:
// un dictat rítmic d'imitació. La pàgina toca un motiu curt i el jugador el repeteix
// amb les síl·labes (pantalla, teclat de l'ordinador o MIDI: tot arriba per 'tocada').
(() => {
  'use strict';

  // ---------- Textos ----------
  const TX = window.TOCATICO_TEXTOS;
  Object.assign(TX.va, {
    jg_jocs: 'Jocs',
    jg_eco: 'Eco',
    jg_comenca: 'Comença',
    jg_escolta: 'Escolta',
    jg_nou: 'Un altre',
    jg_ritme: 'Amb ritme',
    jg_ritme_titol: 'Compta també el ritme, no sols l’ordre de les síl·labes',
    jg_nivell: 'Nivell',
    jg_baixa: 'Nivell anterior',
    jg_puja: 'Nivell següent',
    jg_punts: 'Punts',
    jg_ratxa: 'Ratxa',
    jg_record: 'Rècord',
    jg_caselles: 'Les síl·labes del motiu',
    jg_t_espera: 'Preparat?',
    jg_t_escolta: 'Escolta…',
    jg_t_tu: 'Ara tu!',
    jg_t_be: 'Molt bé!',
    jg_t_mal: 'Quasi!',
    jg_m_inici: 'Prem «Comença» i escolta.',
    jg_m_carregant: 'Un moment: encara es carreguen els sons.',
    jg_m_escolta: 'Escolta bé les síl·labes.',
    jg_m_espera: 'Espera: primer escolta.',
    jg_m_tu: 'Repeteix-lo amb les síl·labes.',
    jg_m_tu_ritme: 'Repeteix-lo amb les síl·labes i el mateix ritme.',
    jg_be: ['Perfecte!', 'Així es fa!', 'Genial!', 'Ho has clavat!', 'Fantàstic!'],
    jg_m_puja: 'Puges al nivell {n}!',
    jg_m_ordre: 'Quasi! Escolta i torna-ho a provar.',
    jg_m_ritme: 'Les síl·labes, bé! El ritme, encara no.',
    jg_m_rapid: 'Les síl·labes, bé! Ara, una mica més a poc a poc.',
    jg_m_lent: 'Les síl·labes, bé! Ara, una mica més de pressa.',
    jg_obra: 'De l’obra',
    jg_ajuda: 'Eco: escolta el motiu i repeteix-lo tocant les síl·labes (pantalla, teclat o MIDI). Amb «Amb ritme», també compta el ritme.',
  });
  Object.assign(TX.es, {
    jg_jocs: 'Juegos',
    jg_eco: 'Eco',
    jg_comenca: 'Empieza',
    jg_escolta: 'Escucha',
    jg_nou: 'Otro',
    jg_ritme: 'Con ritmo',
    jg_ritme_titol: 'Cuenta también el ritmo, no solo el orden de las sílabas',
    jg_nivell: 'Nivel',
    jg_baixa: 'Nivel anterior',
    jg_puja: 'Nivel siguiente',
    jg_punts: 'Puntos',
    jg_ratxa: 'Racha',
    jg_record: 'Récord',
    jg_caselles: 'Las sílabas del motivo',
    jg_t_espera: '¿Preparado?',
    jg_t_escolta: 'Escucha…',
    jg_t_tu: '¡Ahora tú!',
    jg_t_be: '¡Muy bien!',
    jg_t_mal: '¡Casi!',
    jg_m_inici: 'Pulsa «Empieza» y escucha.',
    jg_m_carregant: 'Un momento: todavía se cargan los sonidos.',
    jg_m_escolta: 'Escucha bien las sílabas.',
    jg_m_espera: 'Espera: primero escucha.',
    jg_m_tu: 'Repítelo con las sílabas.',
    jg_m_tu_ritme: 'Repítelo con las sílabas y el mismo ritmo.',
    jg_be: ['¡Perfecto!', '¡Así se hace!', '¡Genial!', '¡Lo has clavado!', '¡Fantástico!'],
    jg_m_puja: '¡Subes al nivel {n}!',
    jg_m_ordre: '¡Casi! Escucha y vuelve a intentarlo.',
    jg_m_ritme: '¡Las sílabas, bien! El ritmo, todavía no.',
    jg_m_rapid: '¡Las sílabas, bien! Ahora, un poco más despacio.',
    jg_m_lent: '¡Las sílabas, bien! Ahora, un poco más deprisa.',
    jg_obra: 'De la obra',
    jg_ajuda: 'Eco: escucha el motivo y repítelo tocando las sílabas (pantalla, teclado o MIDI). Con «Con ritmo», también cuenta el ritmo.',
  });
  Object.assign(TX.en, {
    jg_jocs: 'Games',
    jg_eco: 'Echo',
    jg_comenca: 'Start',
    jg_escolta: 'Listen',
    jg_nou: 'Another',
    jg_ritme: 'With rhythm',
    jg_ritme_titol: 'Check the rhythm too, not just the order of the syllables',
    jg_nivell: 'Level',
    jg_baixa: 'Previous level',
    jg_puja: 'Next level',
    jg_punts: 'Points',
    jg_ratxa: 'Streak',
    jg_record: 'Best',
    jg_caselles: 'The syllables of the pattern',
    jg_t_espera: 'Ready?',
    jg_t_escolta: 'Listen…',
    jg_t_tu: 'Your turn!',
    jg_t_be: 'Well done!',
    jg_t_mal: 'Almost!',
    jg_m_inici: 'Press «Start» and listen.',
    jg_m_carregant: 'One moment: the sounds are still loading.',
    jg_m_escolta: 'Listen carefully to the syllables.',
    jg_m_espera: 'Wait: listen first.',
    jg_m_tu: 'Play it back with the syllables.',
    jg_m_tu_ritme: 'Play it back with the syllables and the same rhythm.',
    jg_be: ['Perfect!', 'That’s it!', 'Great!', 'Spot on!', 'Fantastic!'],
    jg_m_puja: 'Up to level {n}!',
    jg_m_ordre: 'Almost! Listen and try again.',
    jg_m_ritme: 'Right syllables! The rhythm isn’t there yet.',
    jg_m_rapid: 'Right syllables! Now a little slower.',
    jg_m_lent: 'Right syllables! Now a little faster.',
    jg_obra: 'From the piece',
    jg_ajuda: 'Echo: listen to the pattern and play it back on the syllables (screen, keyboard or MIDI). With «With rhythm», the rhythm counts too.',
  });

  const T = window.tocatico;
  const panell = document.getElementById('panell-jugar');
  if (!T || !panell) return;

  // Text de l'idioma actual; {n} es reemplaça; si és una llista, es tria l'element «i»
  function tx(k, p) {
    let s = T.t[k];
    if (Array.isArray(s)) s = s[((p && p.i) || 0) % s.length];
    if (s === undefined) return '';
    if (p) Object.keys(p).forEach((c) => { s = s.split('{' + c + '}').join(p[c]); });
    return s;
  }

  // ---------- Selector de jocs (pestanyes) ----------
  // T.jugar.registrar(id, clauDelNom, construir): construir(contenidor) pinta el joc
  // i torna {activar(), desactivar(), idioma()} (tot opcional).
  const jocs = [];
  let jocActiu = null, modeActiu = false;
  panell.innerHTML = '<div class="jg-jocs segment" role="tablist"></div><div class="jg-contingut"></div>';
  const barra = panell.querySelector('.jg-jocs');
  const contingut = panell.querySelector('.jg-contingut');

  function registrar(id, clauNom, construir) {
    const cont = document.createElement('div');
    cont.className = 'jg-joc';
    cont.dataset.joc = id;
    cont.hidden = true;
    contingut.appendChild(cont);
    const boto = document.createElement('button');
    boto.dataset.joc = id;
    boto.setAttribute('role', 'tab');
    boto.textContent = tx(clauNom);
    boto.addEventListener('click', () => triarJoc(id));
    barra.appendChild(boto);
    const joc = { id, clauNom, cont, boto, api: construir(cont) || {} };
    jocs.push(joc);
    const desat = T.llegir('jugar.joc');
    if (!jocActiu || desat === id) triarJoc(id);
  }

  function triarJoc(id) {
    const nou = jocs.find((j) => j.id === id);
    if (!nou) return;
    if (jocActiu && jocActiu !== nou && modeActiu && jocActiu.api.desactivar) jocActiu.api.desactivar();
    jocs.forEach((j) => {
      j.cont.hidden = j !== nou;
      j.boto.setAttribute('aria-pressed', j === nou);
      j.boto.setAttribute('aria-selected', j === nou);
    });
    const canvi = jocActiu !== nou;
    jocActiu = nou;
    T.desar('jugar.joc', id);
    if (canvi && modeActiu && nou.api.activar) nou.api.activar();
  }

  T.on('mode', (m) => {
    if (m === 'jugar') {
      T.ajuda(tx('jg_ajuda'));
      if (!modeActiu) { modeActiu = true; if (jocActiu && jocActiu.api.activar) jocActiu.api.activar(); }
    } else if (modeActiu) {
      modeActiu = false;
      if (jocActiu && jocActiu.api.desactivar) jocActiu.api.desactivar();
    }
  });
  T.on('idioma', () => {
    jocs.forEach((j) => {
      j.boto.textContent = tx(j.clauNom);
      if (j.api.idioma) j.api.idioma();
    });
    barra.setAttribute('aria-label', tx('jg_jocs'));
    if (T.mode === 'jugar') T.ajuda(tx('jg_ajuda'));
  });
  barra.setAttribute('aria-label', tx('jg_jocs'));

  T.jugar = { registrar, get actiu() { return jocActiu && jocActiu.id; } };

  // =====================================================================
  // Joc «Eco»: dictat rítmic d'imitació
  // =====================================================================
  const TOCATICO = [67, 68, 69, 70];               // to, ca, ti, co
  const TEMPO = 88;                                // negra = 88 en els motius generats
  const VEL = 80;                                  // com el teclat de l'ordinador
  const ENCERTS_PER_PUJAR = 2;                     // encerts seguits per a pujar de nivell
  // Ritme: el tempo del jugador pot anar entre un 30 % més ràpid i un 45 % més lent;
  // cada interval, una vegada ajustat a eixe tempo, pot desviar-se un 30 % (mínim 80 ms).
  const TEMPO_MIN = 0.7, TEMPO_MAX = 1.45, TOL_REL = 0.3, TOL_ABS = 0.08;

  // Figures en temps (negra = 1); les corxeres van de dues en dues
  const FIGURES = { negra: [1], corxeres: [0.5, 0.5], puntet: [1.5, 0.5], blanca: [2] };
  const NIVELLS = [
    { n: 2, sils: TOCATICO, fig: ['negra'] },
    { n: 3, sils: TOCATICO, fig: ['negra'] },
    { n: 4, sils: TOCATICO, fig: ['negra', 'corxeres'] },
    { n: 4, sils: [...TOCATICO, 71, 73], fig: ['negra', 'corxeres'] },                 // + tac, tic
    { n: 5, sils: [...TOCATICO, 71, 73], fig: ['negra', 'corxeres', 'blanca'] },
    { n: 5, sils: [...TOCATICO, 71, 72, 73, 66], fig: ['negra', 'corxeres', 'puntet'] }, // + pim, tan
    { n: 6, sils: [...TOCATICO, 71, 72, 73, 66, 62, 65], fig: ['negra', 'corxeres', 'puntet', 'blanca'] }, // + bom, brr
    { n: 6, sils: [...TOCATICO, 71, 72, 73, 66, 62, 65, 75, 77, 78, 80], fig: ['negra', 'corxeres', 'puntet', 'blanca'] }, // + tiki, ta-o, xac, taka
    { n: 4, obra: true },
    { n: 5, obra: true },
    { n: 6, obra: true },
    { n: 7, obra: true },
    { n: 8, obra: true },
  ];

  const silDe = (nota) => (T.teclaDe[nota] || {}).sil;
  const aleatori = (n) => Math.floor(Math.random() * n);
  const triar = (llista) => llista[aleatori(llista.length)];

  // Motiu generat amb figures senzilles: {notes: [{nota, t, v}], pols, obra}
  function generar(niv) {
    const pols = 60 / TEMPO;
    const durs = [];
    while (durs.length < niv.n) durs.push(...FIGURES[triar(niv.fig)]);
    durs.length = niv.n;
    let sils;
    if (niv.sils === TOCATICO && Math.random() < 0.4) {
      // Un tros de «to-ca-ti-co-to-ca», com en l'obra
      const SEQ = [67, 68, 69, 70, 67, 68];
      const i = aleatori(SEQ.length - niv.n + 1);
      sils = SEQ.slice(i, i + niv.n);
    } else {
      sils = [];
      while (sils.length < niv.n) {
        const s = triar(niv.sils);
        const k = sils.length;
        if (k >= 2 && sils[k - 1] === s && sils[k - 2] === s) continue;   // no tres iguals seguides
        sils.push(s);
      }
      if (niv.n === 2 && sils[0] === sils[1]) sils[1] = triar(niv.sils.filter((s) => s !== sils[0]));
    }
    let t = 0;
    const notes = sils.map((nota, i) => { const x = { nota, t, v: VEL }; t += durs[i] * pols; return x; });
    return { notes, pols, obra: false };
  }

  // Un tros real de l'obra: notes seguides i sense pauses llargues, a poc a poc si cal
  function delObra(n) {
    const N = T.OBRA.notes;
    for (let intent = 0; intent < 400; intent++) {
      const i = aleatori(N.length - n);
      // Millor si comença una frase (abans hi ha una pausa), almenys en els primers intents
      if (intent < 250 && i > 0 && N[i][0] - N[i - 1][0] < 0.35) continue;
      const tros = N.slice(i, i + n);
      let bo = true, minim = Infinity;
      for (let k = 1; k < n; k++) {
        const d = tros[k][0] - tros[k - 1][0];
        if (d < 0.09 || d > 0.9) { bo = false; break; }
        minim = Math.min(minim, d);
      }
      if (!bo || tros.some((x) => !silDe(x[1]))) continue;
      if (new Set(tros.map((x) => silDe(x[1]))).size < 2) continue;
      // Que cap síl·laba vaja més de pressa que ~4 per segon
      const f = Math.min(2.5, Math.max(1, 0.24 / minim));
      const t0 = tros[0][0];
      const notes = tros.map(([t, nota, v]) => ({ nota, t: (t - t0) * f, v }));
      const ints = notes.slice(1).map((x, k) => x.t - notes[k].t).sort((a, b) => a - b);
      return { notes, pols: ints[Math.floor(ints.length / 2)], obra: true };
    }
    return null;
  }

  function nouMotiu(niv, anterior) {
    let m = null;
    for (let i = 0; i < 12; i++) {
      m = (niv.obra && delObra(niv.n)) || generar(niv.obra ? NIVELLS[NIVELLS.length - 6] : niv);
      if (!anterior || clau(m) !== clau(anterior)) break;
    }
    return m;
  }
  const clau = (m) => m.notes.map((x) => x.nota + '@' + x.t.toFixed(2)).join(' ');

  // Compara el ritme: model i toc són llistes de temps (s) de la mateixa llargària.
  // Torna {ok, motiu: 'rapid' | 'lent' | 'ritme' | null, mals: [índexs de les notes que arriben fora de temps], k}
  function comprovarRitme(model, toc) {
    const n = model.length;
    if (n < 2 || toc.length !== n) return { ok: true, motiu: null, mals: [], k: 1 };
    const dm = [], dp = [];
    for (let i = 1; i < n; i++) { dm.push(model[i] - model[i - 1]); dp.push(toc[i] - toc[i - 1]); }
    const suma = (a) => a.reduce((x, y) => x + y, 0);
    const k = suma(dp) / suma(dm);
    if (k < TEMPO_MIN) return { ok: false, motiu: 'rapid', mals: [], k };
    if (k > TEMPO_MAX) return { ok: false, motiu: 'lent', mals: [], k };
    // Amb dues notes només hi ha un interval: no s'ajusta el tempo (si no, sempre seria bo)
    const kk = dm.length >= 2 ? k : 1;
    const mals = [];
    dm.forEach((d, i) => {
      if (Math.abs(dp[i] / kk - d) > Math.max(TOL_REL * d, TOL_ABS)) mals.push(i + 1);
    });
    return { ok: !mals.length, motiu: mals.length ? 'ritme' : null, mals, k };
  }

  function construirEco(cont) {
    cont.classList.add('eco');
    cont.innerHTML = `
      <div class="eco-dalt">
        <div class="eco-torn" data-torn="espera"><span class="eco-torn-icona" aria-hidden="true"></span><span class="eco-torn-text"></span></div>
        <p class="eco-missatge" aria-live="polite"></p>
        <span class="eco-etiqueta-obra" hidden></span>
      </div>
      <ol class="eco-caselles"></ol>
      <div class="eco-baix">
        <button class="eco-boto principal" data-accio="escolta"><span class="icona" aria-hidden="true">▶</span> <span class="text"></span></button>
        <button class="eco-boto" data-accio="nou"></button>
        <button class="eco-boto commuta" data-accio="ritme" aria-pressed="false"><span class="caixa" aria-hidden="true"></span> <span class="text"></span></button>
        <div class="eco-nivell">
          <button class="eco-fletxa" data-accio="baixa">‹</button>
          <span class="eco-nivell-text"><span class="etiq"></span> <b class="num"></b><span class="eco-punts-nivell" aria-hidden="true"></span></span>
          <button class="eco-fletxa" data-accio="puja">›</button>
        </div>
        <dl class="eco-marcador">
          <div><dt data-k="jg_punts"></dt><dd class="punts">0</dd></div>
          <div><dt data-k="jg_ratxa"></dt><dd class="ratxa">0</dd></div>
          <div><dt data-k="jg_record"></dt><dd class="record">1</dd></div>
        </dl>
      </div>`;
    const q = (s) => cont.querySelector(s);
    const el = {
      torn: q('.eco-torn'), tornIcona: q('.eco-torn-icona'), tornText: q('.eco-torn-text'),
      missatge: q('.eco-missatge'), obra: q('.eco-etiqueta-obra'), caselles: q('.eco-caselles'),
      escolta: q('[data-accio="escolta"]'), nou: q('[data-accio="nou"]'), ritme: q('[data-accio="ritme"]'),
      baixa: q('[data-accio="baixa"]'), puja: q('[data-accio="puja"]'),
      nivellEtiq: q('.eco-nivell .etiq'), nivellNum: q('.eco-nivell .num'), puntsNivell: q('.eco-punts-nivell'),
      punts: q('.punts'), ratxa: q('.ratxa'), record: q('.record'),
    };

    // ---------- Estat ----------
    // estat: 'inici' (sense motiu en curs) · 'escolta' (sona el motiu) · 'torn' (toca el jugador)
    //        'be' (encert; ve el següent) · 'mal' (error; es pot tornar a provar)
    let estat = 'inici', motiu = null, presos = [], resultat = null;
    let nivell = 0, encertsNivell = 0, punts = 0, ratxa = 0;
    let nivellMax = Math.max(0, Math.min(NIVELLS.length - 1, (parseInt(T.llegir('jugar.eco.nivellMax'), 10) || 1) - 1));
    let ambRitme = T.llegir('jugar.eco.ritme') === '1';
    let missatge = ['jg_m_inici'];
    let temporitzadors = [];
    const niv = () => NIVELLS[nivell];

    function esperar(fn, ms) { temporitzadors.push(setTimeout(fn, Math.max(0, ms))); }
    function cancelar() { temporitzadors.forEach(clearTimeout); temporitzadors = []; }

    // Para el que sona del motiu (sense tocar l'obra, si algun altre mode la té en marxa)
    function callar() {
      if (T.obra.enMarxa) return;
      T.silenci();
      T.cancelarVisuals();  // buida la cua de visuals programats
    }

    // ---------- Escoltar el motiu ----------
    function escoltar() {
      if (!T.llest) { posarMissatge(['jg_m_carregant']); return; }
      cancelar();
      if (estat === 'escolta') callar();
      if (!motiu) motiu = nouMotiu(niv(), null);
      estat = 'escolta';
      presos = []; resultat = null;
      posarMissatge(['jg_m_escolta']);
      if (T.ctx.state !== 'running') T.ctx.resume();
      const ara = T.ctx.currentTime, zero = ara + 0.35;
      motiu.notes.forEach((x, i) => {
        const quan = zero + x.t;
        T.programarVisual(T.tocar(x.nota, x.v, quan), quan);
        esperar(() => encendre(i), (quan - ara) * 1000);
      });
      const fi = zero + motiu.notes[motiu.notes.length - 1].t + 0.15;
      esperar(() => {
        estat = 'torn';
        posarMissatge([ambRitme ? 'jg_m_tu_ritme' : 'jg_m_tu']);
        pintar();
      }, (fi - ara) * 1000);
      pintar();
    }

    function encendre(i) {
      const c = el.caselles.children[i];
      if (!c) return;
      c.classList.remove('sona'); void c.offsetWidth; c.classList.add('sona');
    }

    // ---------- El torn del jugador ----------
    T.on('tocada', ({ nota, t }) => {
      if (T.mode !== 'jugar' || !jocActiu || jocActiu.id !== 'eco' || !motiu) return;
      if (estat === 'escolta') { posarMissatge(['jg_m_espera']); return; }
      if (estat === 'be' || estat === 'inici') return;
      if (estat === 'mal') {            // un toc després d'un error: es torna a provar el mateix
        estat = 'torn'; presos = []; resultat = null;
        posarMissatge([ambRitme ? 'jg_m_tu_ritme' : 'jg_m_tu']);
      }
      const k = presos.length;
      const esperada = motiu.notes[k];
      presos.push({ nota, t, ok: silDe(nota) === silDe(esperada.nota) });
      if (!presos[k].ok) return fallar('ordre', []);
      if (presos.length < motiu.notes.length) return pintar();
      if (ambRitme) {
        const r = comprovarRitme(motiu.notes.map((x) => x.t), presos.map((x) => x.t));
        if (!r.ok) return fallar(r.motiu, r.mals);
      }
      encertar();
    });

    function encertar() {
      estat = 'be';
      resultat = { ok: true };
      punts += motiu.notes.length * (ambRitme ? 2 : 1);
      ratxa++;
      encertsNivell++;
      const bravo = ['jg_be', { i: aleatori(5) }];
      let pujat = false;
      if (encertsNivell >= ENCERTS_PER_PUJAR && nivell < NIVELLS.length - 1) {
        nivell++; encertsNivell = 0; pujat = true;
        if (nivell > nivellMax) { nivellMax = nivell; T.desar('jugar.eco.nivellMax', String(nivellMax + 1)); }
      }
      posarMissatge(pujat ? [bravo, ['jg_m_puja', { n: nivell + 1 }]] : [bravo]);
      pintar();
      esperar(() => { motiu = nouMotiu(niv(), motiu); escoltar(); }, pujat ? 2400 : 1700);
    }

    function fallar(motiuError, mals) {
      estat = 'mal';
      resultat = { ok: false, motiu: motiuError, mals };
      ratxa = 0;
      posarMissatge([{ ordre: 'jg_m_ordre', ritme: 'jg_m_ritme', rapid: 'jg_m_rapid', lent: 'jg_m_lent' }[motiuError]]);
      pintar();
    }

    // ---------- Accions ----------
    function canviarNivell(d) {
      const n = Math.max(0, Math.min(NIVELLS.length - 1, nivell + d));
      if (n === nivell) return;
      cancelar();
      if (estat === 'escolta') callar();
      nivell = n; encertsNivell = 0;
      motiu = null; presos = []; resultat = null; estat = 'inici';
      posarMissatge(['jg_m_inici']);
      pintar();
    }
    el.escolta.addEventListener('click', escoltar);
    el.nou.addEventListener('click', () => { cancelar(); if (estat === 'escolta') callar(); motiu = nouMotiu(niv(), motiu); ratxa = 0; estat = 'inici'; escoltar(); });
    el.ritme.addEventListener('click', () => {
      ambRitme = !ambRitme;
      T.desar('jugar.eco.ritme', ambRitme ? '1' : '0');
      if (estat === 'torn') posarMissatge([ambRitme ? 'jg_m_tu_ritme' : 'jg_m_tu']);
      pintar();
    });
    el.baixa.addEventListener('click', () => canviarNivell(-1));
    el.puja.addEventListener('click', () => canviarNivell(1));
    T.on('llest', () => { if (estat === 'inici') posarMissatge(['jg_m_inici']); pintar(); });

    // ---------- Pintar ----------
    // missatge: llista de [clau, paràmetres] (o una sola clau); es repinta en canviar d'idioma
    function posarMissatge(m) { missatge = Array.isArray(m[0]) ? m : [m]; pintarMissatge(); }
    function pintarMissatge() { el.missatge.textContent = missatge.map((m) => tx(m[0], m[1])).join(' '); }

    const TORN = {
      inici: ['espera', '•', 'jg_t_espera'], escolta: ['escolta', '♪', 'jg_t_escolta'],
      torn: ['tu', '●', 'jg_t_tu'], be: ['be', '✓', 'jg_t_be'], mal: ['mal', '↻', 'jg_t_mal'],
    };

    function pintar() {
      const [dt, icona, k] = TORN[estat];
      el.torn.dataset.torn = dt;
      el.tornIcona.textContent = icona;
      el.tornText.textContent = tx(k);
      el.escolta.querySelector('.text').textContent = tx(motiu ? 'jg_escolta' : 'jg_comenca');
      el.escolta.disabled = !T.llest;
      el.nou.textContent = tx('jg_nou');
      el.nou.hidden = !motiu;
      el.ritme.setAttribute('aria-pressed', ambRitme);
      el.ritme.querySelector('.text').textContent = tx('jg_ritme');
      el.ritme.title = tx('jg_ritme_titol');
      el.nivellEtiq.textContent = tx('jg_nivell');
      el.nivellNum.textContent = nivell + 1;
      const fets = Math.min(encertsNivell, ENCERTS_PER_PUJAR);
      el.puntsNivell.textContent = nivell === NIVELLS.length - 1 ? '' : ' ' + '●'.repeat(fets) + '○'.repeat(ENCERTS_PER_PUJAR - fets);
      el.baixa.disabled = nivell === 0;
      el.puja.disabled = nivell === NIVELLS.length - 1;
      el.baixa.setAttribute('aria-label', tx('jg_baixa'));
      el.puja.setAttribute('aria-label', tx('jg_puja'));
      el.punts.textContent = punts;
      el.ratxa.textContent = ratxa;
      el.record.textContent = tx('jg_nivell').toLowerCase() + ' ' + (nivellMax + 1);
      cont.querySelectorAll('dt[data-k]').forEach((d) => { d.textContent = tx(d.dataset.k); });
      el.obra.hidden = !(motiu && motiu.obra);
      el.obra.textContent = tx('jg_obra');
      el.caselles.setAttribute('aria-label', tx('jg_caselles'));
      cont.classList.toggle('amb-ritme', ambRitme);
      pintarCaselles();
      pintarMissatge();
    }

    function pintarCaselles() {
      const notes = motiu ? motiu.notes : null;
      const n = notes ? notes.length : niv().n;
      const pols = motiu ? motiu.pols : 60 / TEMPO;
      const mals = resultat && resultat.mals ? resultat.mals : [];
      const errOrdre = resultat && resultat.motiu === 'ordre';
      let html = '';
      for (let i = 0; i < n; i++) {
        const p = presos[i];
        const cls = ['casella'];
        let text = '', baix = '';
        if (p) {
          text = silDe(p.nota);
          cls.push(p.ok ? 'be' : 'mal');
          if (!p.ok) baix = silDe(notes[i].nota);
          if (mals.includes(i)) cls.push('ritme-mal');
        } else if (estat === 'mal' && errOrdre && notes) {
          text = silDe(notes[i].nota); cls.push('revela');
        } else {
          cls.push('buida');
        }
        if (estat === 'be') cls.push('be');
        // Amb ritme, l'amplada de cada casella és la distància fins a la nota següent
        let creix = 1;
        if (ambRitme && notes) creix = (i < n - 1 ? notes[i + 1].t - notes[i].t : pols) / pols;
        html += `<li class="${cls.join(' ')}" style="flex-grow:${creix.toFixed(3)}">` +
          `<span class="eco-sil">${text}</span>${baix ? `<span class="eco-esperada">${baix}</span>` : ''}</li>`;
      }
      el.caselles.innerHTML = html;
    }

    pintar();

    // API per a les proves (pàgina de prova: simula motius i tocs)
    T.jugar.eco = {
      comprovarRitme,
      generar: (n) => generar(NIVELLS[n]), delObra,
      get estat() { return { estat, nivell: nivell + 1, punts, ratxa, encertsNivell, ambRitme, resultat, presos: presos.slice() }; },
      provar(notes, ritme) {   // posa un motiu i passa directament al torn del jugador
        cancelar(); motiu = { notes, pols: 60 / TEMPO, obra: false };
        if (ritme !== undefined) ambRitme = !!ritme;
        presos = []; resultat = null; estat = 'torn'; pintar();
      },
      cancelar,
    };

    return {
      activar() { pintar(); },
      desactivar() {
        const sonava = estat === 'escolta';
        cancelar();
        if (sonava) { callar(); estat = 'inici'; posarMissatge(['jg_m_inici']); }
        else if (estat === 'be') { motiu = nouMotiu(niv(), motiu); estat = 'inici'; posarMissatge(['jg_m_inici']); }
        else if (!T.obra.enMarxa) T.silenci();
        pintar();
      },
      idioma() { pintar(); },
    };
  }

  registrar('eco', 'jg_eco', construirEco);
})();
