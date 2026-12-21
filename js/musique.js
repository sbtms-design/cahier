/* Module Éducation musicale, du CE2 au CM2 : écouter (grave/aigu, fort/doux, long/court), instruments, rythme et durées, notes sur la portée, compositeurs, voix et styles. Les sons sont joués avec Web Audio (bouton « Écouter »). */
(function (g) {
  const A = g.A;
  const { R, pick, shuffle } = A;
  const { subject, qcm, pickFact, trueFalse, sortQ, oddQ, num, mix, L, H, V, T, fp } = A.MAT;

  const domains = [
    { id: 'E', name: 'Écouter', color: '--num' },
    { id: 'L', name: 'Lire la musique', color: '--mes' },
    { id: 'C', name: 'Culture musicale', color: '--frac' },
  ];
  const notions = [
    { code: 'MU1', domain: 'E', title: 'Grave ou aigu, fort ou doux, long ou court', short: 'Écouter les sons', level: 'CE2', prereq: [] },
    { code: 'MU2', domain: 'E', title: 'Les familles d’instruments', short: 'Les instruments', level: 'CE2', prereq: [] },
    { code: 'MU3', domain: 'L', title: 'Le rythme : pulsation et durée des notes', short: 'Le rythme', level: 'CM1', prereq: ['MU1'] },
    { code: 'MU4', domain: 'L', title: 'Lire les notes sur la portée', short: 'Les notes', level: 'CM1', prereq: ['MU1'] },
    { code: 'MU5', domain: 'C', title: 'Grands compositeurs et œuvres célèbres', short: 'Les compositeurs', level: 'CM2', prereq: ['MU2'] },
    { code: 'MU6', domain: 'C', title: 'Les voix, l’orchestre et les styles de musique', short: 'Voix et styles', level: 'CM2', prereq: ['MU2'] },
  ];
  const upcoming = {
    E: ['Reconnaître un instrument à l’oreille'],
    L: ['Les silences et les mesures'],
    C: ['Les musiques du monde', 'Les chansons françaises célèbres'],
  };
  subject('musique', 'Musique', { domains, notions, upcoming, tint: { bg: '#8e44ad', sh: '#5e2a75' } });

  const st = (p, c) => ((p.notions || {})[c] || {}).stars || 0;
  A.BADGES_EXTRA = (A.BADGES_EXTRA || []).concat([
    { id: 'oreille-fine', name: 'Oreille fine', desc: 'Écouter les sons à 3 étoiles', test: (p) => st(p, 'MU1') >= 3 },
    { id: 'chef-orchestre', name: 'Chef d’orchestre', desc: 'Instruments, rythme et notes réussis', test: (p) => st(p, 'MU2') >= 1 && st(p, 'MU3') >= 1 && st(p, 'MU4') >= 1 },
  ]);
  const W = (x) => x.charAt(0).toUpperCase() + x.slice(1);

  /* ===================== Sons (Web Audio) ===================== */
  // Une suite de sons : « midi:durée:volume » séparés par des virgules (midi 0 = silence)
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  let ac = null;
  function play(seq) {
    try {
      ac = ac || new (g.AudioContext || g.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      let t = ac.currentTime + 0.05;
      for (const part of seq.split(',')) {
        const [m, d, v] = part.split(':').map(Number);
        if (m > 0) {
          const o = ac.createOscillator(), gn = ac.createGain();
          o.type = 'triangle';
          o.frequency.value = hz(m);
          const vol = (v || 0.5) * 0.4;
          gn.gain.setValueAtTime(0.0001, t);
          gn.gain.exponentialRampToValueAtTime(vol, t + 0.02);
          gn.gain.setValueAtTime(vol, t + Math.max(0.03, d - 0.08));
          gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
          o.connect(gn).connect(ac.destination);
          o.start(t);
          o.stop(t + d + 0.02);
        }
        t += d;
      }
    } catch (e) {}
  }
  A.musPlay = play;
  if (typeof document !== 'undefined')
    document.addEventListener('click', (e) => {
      const b = e.target.closest && e.target.closest('[data-mus]');
      if (b) { e.preventDefault(); e.stopPropagation(); play(b.dataset.mus); }
    }, true);
  const listenBtn = (seq, label) => `<div style="display:flex;justify-content:center;margin:6px 0"><button class="btn" type="button" data-mus="${seq}" style="display:inline-flex;gap:8px;align-items:center"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>${label || 'Écouter'}</button></div>`;
  const seqOf = (arr) => arr.map(([m, d, v]) => `${m}:${d}:${v || 0.5}`).join(',');

  /* ===================== MU1 : écouter les sons ===================== */
  function pitchQ(tier) {
    const a = R(55, 79);
    const gap = tier === 1 ? R(7, 12) : tier === 2 ? R(4, 7) : R(2, 4);
    const up = A.chance(0.5);
    const b = up ? a + gap : a - gap;
    const askHigh = A.chance(0.5);
    const firstHigher = a > b;
    const good = askHigh === firstHigher ? 'le premier son' : 'le deuxième son';
    const choices = ['le premier son', 'le deuxième son'];
    return { form: 'qcm', fp: fp('MU1', 'haut', a, b, askHigh), text: `Écoute les deux sons. Lequel est le plus ${askHigh ? 'aigu' : 'grave'} ?`, choices, answer: choices.indexOf(good), solution: `${W(good)} est le plus ${askHigh ? 'aigu' : 'grave'} : ${askHigh ? 'il est plus haut, comme une petite flûte' : 'il est plus bas, comme une grosse contrebasse'}.`, hint: 'Aigu : un son haut, comme un oiseau. Grave : un son bas, comme un ours.', visual: listenBtn(seqOf([[a, 0.7], [0, 0.35], [b, 0.7]])) };
  }
  function loudQ() {
    const m = R(60, 72);
    const firstLoud = A.chance(0.5);
    const v1 = firstLoud ? 1 : 0.18, v2 = firstLoud ? 0.18 : 1;
    const askLoud = A.chance(0.5);
    const good = askLoud === firstLoud ? 'le premier son' : 'le deuxième son';
    const choices = ['le premier son', 'le deuxième son'];
    return { form: 'qcm', fp: fp('MU1', 'fort', m, firstLoud, askLoud), text: `Écoute les deux sons. Lequel est le plus ${askLoud ? 'fort' : 'doux'} ?`, choices, answer: choices.indexOf(good), solution: `${W(good)} est joué plus ${askLoud ? 'fort (forte)' : 'doucement (piano)'}.`, hint: 'Fort ou doux, c’est l’intensité du son. Monte un peu le volume de la tablette.', visual: listenBtn(seqOf([[m, 0.8, v1], [0, 0.4], [m, 0.8, v2]])) };
  }
  function longQ(tier) {
    const m = R(60, 72);
    const d1 = pick([0.3, 0.4]), d2 = tier === 1 ? 1.4 : 1;
    const firstLong = A.chance(0.5);
    const askLong = A.chance(0.5);
    const good = askLong === firstLong ? 'le premier son' : 'le deuxième son';
    const choices = ['le premier son', 'le deuxième son'];
    return { form: 'qcm', fp: fp('MU1', 'long', m, d1, firstLong, askLong), text: `Écoute les deux sons. Lequel est le plus ${askLong ? 'long' : 'court'} ?`, choices, answer: choices.indexOf(good), solution: `${W(good)} dure plus ${askLong ? 'longtemps' : 'peu de temps'}.`, hint: 'Long ou court, c’est la durée du son.', visual: listenBtn(seqOf(firstLong ? [[m, d2], [0, 0.4], [m, d1]] : [[m, d1], [0, 0.4], [m, d2]])) };
  }
  function melodyQ(tier) {
    const start = R(57, 69);
    const n = tier === 1 ? 4 : 5;
    const dir = pick(['monte', 'descend', 'monte puis descend']);
    const steps = [2, 2, 1, 2, 2, 2];
    let m = start;
    const notes = [m];
    for (let i = 1; i < n; i++) {
      const s = steps[i % steps.length];
      if (dir === 'monte' || (dir === 'monte puis descend' && i <= Math.floor(n / 2))) m += s; else m -= s;
      notes.push(m);
    }
    const choices = ['la mélodie monte', 'la mélodie descend', 'la mélodie monte puis descend'];
    return { form: 'qcm', fp: fp('MU1', 'melo', start, dir, n), text: 'Écoute la mélodie. Que fait-elle ?', choices, answer: choices.indexOf('la mélodie ' + dir), solution: `La mélodie ${dir} : les sons deviennent ${dir === 'monte' ? 'de plus en plus aigus' : dir === 'descend' ? 'de plus en plus graves' : 'plus aigus, puis plus graves'}.`, hint: 'Comme un escalier : monter, c’est aller vers l’aigu.', visual: listenBtn(seqOf(notes.map((x) => [x, 0.38]))) };
  }
  const MU1_FACTS = [
    ['Comment appelle-t-on un son haut, comme le chant d’un oiseau ?', 'un son aigu', ['un son grave', 'un son long', 'un son fort'], 'Aigu = haut. Grave = bas, comme le grondement du tonnerre.'],
    ['Quel animal a plutôt une voix grave ?', 'le lion', ['la souris', 'le moineau', 'le poussin'], 'Le rugissement du lion est grave. Le cri de la souris est aigu.'],
    ['Comment dit-on « doucement » dans le langage des musiciens ?', 'piano', ['forte', 'presto', 'allegro'], 'Les musiciens utilisent l’italien : piano (doux), forte (fort), crescendo (de plus en plus fort).'],
    ['Que veut dire « crescendo » ?', 'de plus en plus fort', ['de plus en plus doux', 'de plus en plus lent', 'silence'], 'Crescendo : le son grandit. Decrescendo : il diminue.'],
    ['Comment appelle-t-on la vitesse d’une musique ?', 'le tempo', ['le timbre', 'la portée', 'la note'], 'Le tempo peut être lent (adagio) ou rapide (presto).'],
    ['Comment appelle-t-on la « couleur » d’un son, qui permet de reconnaître une flûte d’un violon ?', 'le timbre', ['le tempo', 'la nuance', 'la durée'], 'Même note, même force : on reconnaît pourtant le piano de la trompette grâce au timbre.'],
    ['Une grosse caisse fait un son…', 'grave', ['aigu', 'muet', 'sifflé'], 'Plus un instrument est grand, plus son son est souvent grave.'],
    ['Une petite flûte (piccolo) fait un son…', 'très aigu', ['très grave', 'muet', 'rauque'], 'Le piccolo est la plus petite flûte de l’orchestre et la plus aiguë.'],
  ];
  A.GEN.MU1 = {
    main: (tier) => mix([[3, () => pitchQ(tier)], [1, loudQ], [1, () => longQ(tier)], [tier >= 2 ? 2 : 1, () => melodyQ(tier)], [2, () => pickFact('MU1', 'f', tier === 1 ? MU1_FACTS.slice(0, 5) : MU1_FACTS)]]),
    defi: () => mix([[3, () => pitchQ(3)], [2, () => melodyQ(3)], [1, () => pickFact('MU1', 'f', MU1_FACTS.slice(3))]]),
  };

  /* ===================== MU2 : les familles d'instruments ===================== */
  const FAM = {
    'les cordes': ['le violon', 'le violoncelle', 'la guitare', 'la harpe', 'la contrebasse', 'l’alto'],
    'les bois': ['la flûte traversière', 'la clarinette', 'le hautbois', 'le basson', 'le saxophone'],
    'les cuivres': ['la trompette', 'le trombone', 'le cor', 'le tuba'],
    'les percussions': ['le tambour', 'les timbales', 'le xylophone', 'les cymbales', 'le triangle', 'la batterie'],
  };
  const HOW = [['les cordes', 'on frotte ou on pince des cordes'], ['les bois', 'on souffle, souvent avec une anche ou un biseau'], ['les cuivres', 'on souffle en faisant vibrer ses lèvres dans une embouchure'], ['les percussions', 'on frappe, on secoue ou on gratte']];
  const howQ = () => { const i = R(0, 3); return qcm('MU2', 'how' + i, `Comment fait-on du son avec ${HOW[i][0]} ?`, HOW[i][1], HOW.map((h) => h[1]), `Pour ${HOW[i][0]}, ${HOW[i][1]}.`, 'Cordes : frotter ou pincer. Vents : souffler. Percussions : frapper.'); };
  const MU2_FACTS = [
    ['Le saxophone est en métal. Pourtant, dans quelle famille le range-t-on ?', 'les bois', ['les cuivres', 'les cordes', 'les percussions'], 'Le saxophone a une anche en roseau, comme la clarinette : c’est un bois, même s’il est en métal !'],
    ['Le piano a des cordes frappées par des marteaux. Comment appelle-t-on son type d’instrument ?', 'un instrument à clavier', ['un cuivre', 'un instrument à vent', 'un instrument électrique'], 'Le piano a 88 touches. Quand on appuie, un petit marteau frappe une corde.'],
    ['Quel est le plus grand instrument à cordes frottées de l’orchestre ?', 'la contrebasse', ['le violon', 'l’alto', 'la guitare'], 'La contrebasse est plus grande qu’un adulte. Elle joue les sons les plus graves des cordes.'],
    ['Avec quoi frotte-t-on les cordes d’un violon ?', 'un archet', ['un marteau', 'une baguette de tambour', 'un médiator'], 'L’archet est tendu de crins de cheval. On le frotte avec de la colophane pour qu’il accroche les cordes.'],
    ['Quel instrument a des tuyaux, des claviers et se trouve souvent dans les églises ?', 'l’orgue', ['la harpe', 'le tuba', 'le xylophone'], 'L’orgue est un instrument à vent : l’air passe dans des centaines de tuyaux.'],
    ['Quel cuivre a une coulisse qu’on fait glisser ?', 'le trombone', ['la trompette', 'le cor', 'le tuba'], 'En allongeant la coulisse, le tube est plus long et le son plus grave.'],
    ['Quel instrument de percussion a des lames de bois qu’on frappe ?', 'le xylophone', ['la batterie', 'les cymbales', 'le triangle'], 'Chaque lame donne une note : les plus longues sont les plus graves.'],
    ['Combien de cordes a une guitare classique ?', '6', ['4', '12', '2'], 'La guitare a 6 cordes. Le violon en a 4, la harpe une quarantaine !'],
  ];
  A.GEN.MU2 = {
    main: (tier) => mix([
      [4, () => sortQ('MU2', 'fam', FAM, (x) => `Dans quelle famille range-t-on ${x} ?`, (x, c) => `${W(x)} fait partie des ${c.replace(/^les /, '')}.`, 'Cordes : on frotte ou on pince. Bois et cuivres : on souffle. Percussions : on frappe.', { keepOrder: true })],
      [tier >= 2 ? 2 : 1, howQ],
      [tier >= 2 ? 2 : 1, () => oddQ('MU2', 'odd', FAM, (c) => `Trois de ces instruments font partie des ${c.replace(/^les /, '')}. Lequel est l’intrus ?`)],
      [2, () => pickFact('MU2', 'f', tier === 1 ? MU2_FACTS.slice(2, 8) : MU2_FACTS)],
    ]),
    defi: () => mix([[2, () => oddQ('MU2', 'odd', FAM, (c) => `Trois de ces instruments font partie des ${c.replace(/^les /, '')}. Lequel est l’intrus ?`)], [2, () => pickFact('MU2', 'f', MU2_FACTS)]]),
  };

  /* ===================== MU3 : le rythme ===================== */
  const DUR = [['une ronde', 4], ['une blanche', 2], ['une noire', 1], ['une croche', 0.5]];
  function noteGlyph(x, kind, y = 60) {
    const open = kind <= 1;
    let s = `<ellipse cx="${x}" cy="${y}" rx="11" ry="8" transform="rotate(-20 ${x} ${y})" fill="${open ? '#fff' : '#1a2b30'}" stroke="#1a2b30" stroke-width="3"/>`;
    if (kind >= 1) s += `<path d="M${x + 10} ${y - 3} V${y - 50}" stroke="#1a2b30" stroke-width="3"/>`;
    if (kind === 3) s += `<path d="M${x + 10} ${y - 50} q14 10 12 28" stroke="#1a2b30" stroke-width="3" fill="none"/>`;
    return s;
  }
  const notesSVG = (kinds) => { const w = 40 + kinds.length * 50; return `<svg viewBox="0 0 ${w} 80" role="img" aria-label="Notes" style="max-width:${Math.min(w * 1.4, 420)}px"><path d="M10 60 H${w - 10}" stroke="#c8d0d4" stroke-width="2"/>${kinds.map((k, i) => noteGlyph(40 + i * 50, k)).join('')}</svg>`; };
  function durQ() {
    const i = R(0, 3);
    const [n, d] = DUR[i];
    return num('MU3', 'dur' + i, `Combien de temps dure ${n} ?`, d, 'temps', `${W(n)} dure ${String(d).replace('.', ',')} temps. Ronde 4, blanche 2, noire 1, croche un demi.`, 'Chaque note vaut la moitié de la précédente : ronde 4, blanche 2, noire 1, croche ½.', { visual: notesSVG([i]) });
  }
  function nameQ() {
    const i = R(0, 3);
    return qcm('MU3', 'nom' + i, 'Comment s’appelle cette note ?', DUR[i][0], DUR.map((d) => d[0]), `C’est ${DUR[i][0]} : elle dure ${String(DUR[i][1]).replace('.', ',')} temps.`, 'Ronde : vide sans queue. Blanche : vide avec une queue. Noire : pleine avec une queue. Croche : avec un crochet.', { visual: notesSVG([i]), keepOrder: DUR.map((d) => d[0]) });
  }
  function sumQ(tier) {
    let kinds;
    do kinds = Array.from({ length: tier === 1 ? 2 : R(3, 4) }, () => R(0, tier === 1 ? 2 : 3)); while (kinds.filter((k) => k === 3).length % 2);
    const tot = kinds.reduce((s, k) => s + DUR[k][1], 0);
    return num('MU3', 'som' + kinds.join(''), 'Combien de temps durent toutes ces notes ensemble ?', tot, 'temps', `${kinds.map((k) => DUR[k][1]).join(' + ').replace(/\./g, ',')} = ${tot} temps.`, 'Ronde 4, blanche 2, noire 1, croche ½. Additionne.', { visual: notesSVG(kinds) });
  }
  function countQ(tier) {
    const n = R(tier === 1 ? 2 : 3, tier === 1 ? 5 : 8);
    const fast = tier >= 2 && A.chance(0.5);
    const d = fast ? 0.22 : 0.4;
    return num('MU3', 'cpt' + n + fast, 'Écoute bien. Combien de sons entends-tu ?', n, 'sons', `Il y avait ${n} sons.`, 'Tape dans tes mains ou lève un doigt à chaque son.', { visual: listenBtn(seqOf(Array.from({ length: n }, () => [72, d * 0.6]).flatMap((x) => [x, [0, d * 0.5]]))) });
  }
  function tempoQ() {
    const m = R(60, 67);
    const fastFirst = A.chance(0.5);
    const beat = (b) => Array.from({ length: 6 }, () => [[m, b * 0.5], [0, b * 0.5]]).flat();
    const s = seqOf([...beat(fastFirst ? 0.22 : 0.6), [0, 0.8], ...beat(fastFirst ? 0.6 : 0.22)]);
    const ask = A.chance(0.5) ? 'rapide' : 'lent';
    const good = (ask === 'rapide') === fastFirst ? 'le premier rythme' : 'le deuxième rythme';
    const choices = ['le premier rythme', 'le deuxième rythme'];
    return { form: 'qcm', fp: fp('MU3', 'tempo', m, fastFirst, ask), text: `Écoute les deux rythmes. Lequel a le tempo le plus ${ask} ?`, choices, answer: choices.indexOf(good), solution: `${W(good)} est le plus ${ask}.`, hint: 'Le tempo, c’est la vitesse de la pulsation, comme les battements du cœur.', visual: listenBtn(s) };
  }
  const MU3_FACTS = [
    ['Comment appelle-t-on le battement régulier d’une musique, sur lequel on peut taper du pied ?', 'la pulsation', ['la mélodie', 'le timbre', 'la nuance'], 'La pulsation, c’est comme le cœur de la musique : elle bat régulièrement.'],
    ['Combien de noires faut-il pour faire une blanche ?', '2', ['4', '1', '3'], 'Une blanche dure 2 temps, une noire 1 temps : 2 noires = 1 blanche.'],
    ['Combien de croches faut-il pour faire une noire ?', '2', ['4', '1', '8'], 'Une croche dure un demi-temps : 2 croches = 1 noire.'],
    ['Comment appelle-t-on un moment où l’on ne joue pas ?', 'un silence', ['une pause café', 'une portée', 'un dièse'], 'En musique, les silences comptent autant que les notes ! Ils ont aussi des durées : pause, demi-pause, soupir…'],
    ['Que veut dire « presto » ?', 'très rapide', ['très lent', 'très fort', 'très doux'], 'Adagio : lent. Andante : allant. Allegro : rapide. Presto : très rapide.'],
  ];
  A.GEN.MU3 = {
    main: (tier) => mix([[2, nameQ], [2, durQ], [tier >= 2 ? 3 : 1, () => sumQ(tier)], [2, () => countQ(tier)], [1, tempoQ], [1, () => pickFact('MU3', 'f', MU3_FACTS)]]),
    defi: () => mix([[3, () => sumQ(3)], [2, () => countQ(3)], [1, () => pickFact('MU3', 'f', MU3_FACTS.slice(1))]]),
  };

  /* ===================== MU4 : les notes sur la portée ===================== */
  const NAMES = ['do', 'ré', 'mi', 'fa', 'sol', 'la', 'si'];
  const MIDI = [60, 62, 64, 65, 67, 69, 71];
  // pas : 0 = do grave (ligne supplémentaire), 1 = ré, 2 = mi (1re ligne)…
  const noteName = (k) => NAMES[k % 7];
  const noteMidi = (k) => MIDI[k % 7] + 12 * Math.floor(k / 7);
  function clef(x) {
    // clé de sol stylisée, enroulée autour de la 2e ligne (sol)
    return `<path d="M${x + 14} 112 q-10 4 -12 -6 q-1 -8 8 -7 q6 1 4 8 M${x + 12} 110 L${x + 18} 10 q2 -12 -8 -6 q-8 6 -4 18 L${x + 22} 52 q10 10 2 22 q-10 12 -22 4 q-12 -10 -2 -20 q8 -6 16 -2 q6 4 2 12" stroke="#1a2b30" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  function staffSVG(ks, o = {}) {
    const w = 110 + ks.length * 60;
    const y = (k) => 100 - k * 8; // do (k=0) à y=100 ; mi (k=2) = 1re ligne à y=84
    let s = `<svg viewBox="0 0 ${w} 130" role="img" aria-label="Portée" style="max-width:${Math.min(w * 1.3, 460)}px"><rect width="${w}" height="130" fill="#fff" rx="8"/>`;
    for (let l = 0; l < 5; l++) s += `<path d="M10 ${84 - l * 16} H${w - 10}" stroke="#1a2b30" stroke-width="2"/>`;
    s += clef(16);
    ks.forEach((k, i) => {
      const x = 100 + i * 60, yy = y(k);
      if (k === 0) s += `<path d="M${x - 18} 100 H${x + 18}" stroke="#1a2b30" stroke-width="2"/>`;
      if (k >= 12) s += `<path d="M${x - 18} 4 H${x + 18}" stroke="#1a2b30" stroke-width="2"/>`;
      s += `<ellipse cx="${x}" cy="${yy}" rx="10" ry="7.5" transform="rotate(-20 ${x} ${yy})" fill="${o.hl === i ? '#ff6b4a' : '#1a2b30'}"/>`;
      s += k < 6 ? `<path d="M${x + 9} ${yy - 2} V${yy - 46}" stroke="#1a2b30" stroke-width="2.5"/>` : `<path d="M${x - 9} ${yy + 2} V${yy + 46}" stroke="#1a2b30" stroke-width="2.5"/>`;
      if (o.labels) s += T(x, 126, noteName(k), { s: 14 });
    });
    return s + '</svg>';
  }
  function readQ(tier) {
    const k = tier === 1 ? R(0, 7) : tier === 2 ? R(0, 9) : R(0, 11);
    const nm = noteName(k);
    return qcm('MU4', 'lire' + k, 'Comment s’appelle cette note ?', nm, NAMES, `C’est un ${nm}.${k === 0 ? ' Le do grave est sur une petite ligne en dessous de la portée.' : k === 4 ? ' Le sol est sur la 2e ligne, là où s’enroule la clé de sol.' : ''}`, 'Repère le sol : la 2e ligne en partant du bas, là où s’enroule la clé de sol. Puis compte en montant ou en descendant : do ré mi fa sol la si.', { keepOrder: NAMES, n: 7, visual: staffSVG([k]) + listenBtn(seqOf([[noteMidi(k), 0.8]]), 'Écouter la note') });
  }
  function nextQ() {
    const k = R(0, 9);
    const up = A.chance(0.5);
    const kk = up ? k + 1 : k - 1 < 0 ? k + 1 : k - 1;
    const isUp = kk > k;
    return qcm('MU4', 'suiv' + k + isUp, `Quelle note vient juste ${isUp ? 'après' : 'avant'} ${noteName(k)}, dans la gamme ?`, noteName(kk), NAMES, `La gamme : do, ré, mi, fa, sol, la, si, do. Juste ${isUp ? 'après' : 'avant'} ${noteName(k)}, il y a ${noteName(kk)}.`, 'Récite la gamme : do, ré, mi, fa, sol, la, si, do.', { keepOrder: NAMES });
  }
  const MU4_FACTS = [
    ['Combien y a-t-il de lignes sur une portée ?', '5', ['4', '6', '7'], 'La portée a 5 lignes. Les notes se placent sur les lignes ou dans les interlignes.'],
    ['Comment s’appelle le signe au début de la portée qui permet de lire les notes ?', 'la clé de sol', ['la clé de voiture', 'le point d’orgue', 'la barre de mesure'], 'La clé de sol s’enroule autour de la 2e ligne : la note posée sur cette ligne est un sol.'],
    ['Combien de notes différentes y a-t-il dans la gamme (do ré mi fa sol la si) ?', '7', ['8', '5', '12'], 'Il y a 7 notes. Après le si, on retrouve un do, plus aigu.'],
    ['Plus une note est placée haut sur la portée, plus elle est…', 'aiguë', ['grave', 'longue', 'forte'], 'En haut de la portée, les notes aiguës. En bas, les notes graves.'],
    ['Quel moine italien a donné leurs noms aux notes, il y a environ 1 000 ans ?', 'Gui d’Arezzo', ['Mozart', 'Napoléon', 'Charlemagne'], 'Gui d’Arezzo a pris le début de chaque vers d’un chant latin : « Ut queant laxis, Resonare… ». Ut est devenu do.'],
  ];
  A.GEN.MU4 = {
    main: (tier) => mix([[5, () => readQ(tier)], [2, nextQ], [1, () => pickFact('MU4', 'f', MU4_FACTS)]]),
    defi: () => mix([[4, () => readQ(3)], [1, () => pickFact('MU4', 'f', MU4_FACTS.slice(2))]]),
  };

  /* ===================== MU5 : compositeurs et œuvres ===================== */
  const WORKS = [
    ['Antonio Vivaldi', 'les Quatre Saisons'], ['Wolfgang Amadeus Mozart', 'la Flûte enchantée'], ['Ludwig van Beethoven', 'l’Ode à la joie (9e symphonie)'],
    ['Camille Saint-Saëns', 'le Carnaval des animaux'], ['Sergueï Prokofiev', 'Pierre et le Loup'], ['Maurice Ravel', 'le Boléro'],
    ['Georges Bizet', 'Carmen'], ['Piotr Ilitch Tchaïkovski', 'Casse-Noisette'], ['Paul Dukas', 'l’Apprenti sorcier'], ['Edvard Grieg', 'Dans l’antre du roi de la montagne'],
  ];
  const workQ = (tier) => {
    const set = tier === 1 ? WORKS.slice(0, 6) : WORKS;
    const i = R(0, set.length - 1);
    if (A.chance(0.5)) return qcm('MU5', 'oeuvre' + i, `Qui a composé ${set[i][1]} ?`, set[i][0], set.map((w) => w[0]), `${W(set[i][1])} est une œuvre de ${set[i][0]}.`, 'Repense aux œuvres de la leçon.');
    return qcm('MU5', 'comp' + i, `Quelle œuvre a composée ${set[i][0]} ?`, set[i][1], set.map((w) => w[1]), `${set[i][0]} a composé ${set[i][1]}.`, 'Repense aux œuvres de la leçon.');
  };
  const MU5_FACTS = [
    ['Dans « Pierre et le Loup », quel instrument joue le rôle de l’oiseau ?', 'la flûte traversière', ['le basson', 'le tuba', 'la contrebasse'], 'Prokofiev donne un instrument à chaque personnage : flûte pour l’oiseau, hautbois pour le canard, clarinette pour le chat, basson pour le grand-père, cors pour le loup, cordes pour Pierre.'],
    ['Dans « Pierre et le Loup », quels instruments jouent le loup ?', 'les cors', ['la flûte', 'le triangle', 'le violon seul'], 'Trois cors jouent le thème inquiétant du loup.'],
    ['Quel compositeur est devenu sourd mais a continué à composer ?', 'Beethoven', ['Mozart', 'Vivaldi', 'Ravel'], 'Beethoven a composé sa célèbre 9e symphonie alors qu’il était presque complètement sourd.'],
    ['Quel compositeur jouait déjà devant les rois quand il avait 6 ans ?', 'Mozart', ['Beethoven', 'Ravel', 'Bizet'], 'Le petit Mozart, enfant prodige, faisait des tournées dans toute l’Europe avec sa sœur.'],
    ['Combien de saisons Vivaldi a-t-il mises en musique ?', '4', ['2', '3', '12'], 'Le Printemps, l’Été, l’Automne et l’Hiver : quatre concertos pour violon, en 1725 environ.'],
    ['Que raconte le « Carnaval des animaux » de Saint-Saëns ?', 'un défilé d’animaux en musique (lion, éléphant, cygne…)', ['un match de foot', 'un voyage dans l’espace', 'la vie d’un roi'], 'On y entend le lion, les poules, l’éléphant (à la contrebasse), les poissons de l’aquarium, le cygne…'],
    ['Qu’est-ce qu’un opéra ?', 'une pièce de théâtre entièrement chantée, avec un orchestre', ['un dessin animé', 'un concert de rock', 'une danse sans musique'], 'Carmen de Bizet et la Flûte enchantée de Mozart sont des opéras très célèbres.'],
    ['Quel ballet de Tchaïkovski se passe la nuit de Noël ?', 'Casse-Noisette', ['le Lac des cygnes', 'Carmen', 'le Boléro'], 'Clara reçoit un casse-noisette en bois, qui prend vie et l’emmène au royaume des friandises.'],
  ];
  A.GEN.MU5 = {
    main: (tier) => mix([[3, () => workQ(tier)], [3, () => pickFact('MU5', 'f', tier === 1 ? MU5_FACTS.slice(0, 6) : MU5_FACTS)]]),
    defi: () => mix([[2, () => workQ(3)], [2, () => pickFact('MU5', 'f', MU5_FACTS.slice(2))]]),
  };

  /* ===================== MU6 : voix, orchestre et styles ===================== */
  const VOICES = [['la voix de soprano', 'une voix de femme aiguë'], ['la voix d’alto', 'une voix de femme grave'], ['la voix de ténor', 'une voix d’homme aiguë'], ['la voix de basse', 'une voix d’homme grave']];
  const voiceQ = () => { const i = R(0, 3); return qcm('MU6', 'voix' + i, `Qu’est-ce que ${VOICES[i][0]} ?`, VOICES[i][1], VOICES.map((v) => v[1]), `${W(VOICES[i][0])}, c’est ${VOICES[i][1]}.`, 'Femmes : soprano (aigu), alto (grave). Hommes : ténor (aigu), basse (grave).', { keepOrder: VOICES.map((v) => v[1]) }); };
  const STYLES = [['le jazz', 'aux États-Unis, à La Nouvelle-Orléans'], ['le reggae', 'en Jamaïque'], ['le flamenco', 'en Espagne'], ['la samba', 'au Brésil'], ['le rap', 'aux États-Unis, à New York']];
  const styleQ = () => { const i = R(0, STYLES.length - 1); return qcm('MU6', 'style' + i, `Où est né ${STYLES[i][0]} ?`, STYLES[i][1], STYLES.map((s) => s[1]), `${W(STYLES[i][0])} est né ${STYLES[i][1]}.`, 'Pense aux pays de la leçon.'); };
  const MU6_FACTS = [
    ['Comment appelle-t-on un groupe de personnes qui chantent ensemble ?', 'une chorale (un chœur)', ['un orchestre', 'un quatuor à cordes', 'une fanfare'], 'Dans une chorale, les voix sont réparties en pupitres : sopranos, altos, ténors, basses.'],
    ['Qui dirige l’orchestre avec une baguette ?', 'le chef d’orchestre', ['le premier violon', 'le batteur', 'le souffleur'], 'Le chef d’orchestre donne le tempo, les départs et les nuances avec sa baguette et ses gestes.'],
    ['Combien de musiciens environ compte un grand orchestre symphonique ?', 'environ 80 à 100', ['environ 5', 'environ 1 000', 'environ 20'], 'Les cordes sont les plus nombreuses, devant le chef. Les percussions sont tout au fond.'],
    ['Quelle partie du corps vibre quand on chante ?', 'les cordes vocales', ['les oreilles', 'les dents', 'le nez'], 'L’air qui sort des poumons fait vibrer les cordes vocales, dans la gorge.'],
    ['Qu’est-ce qu’un « refrain » dans une chanson ?', 'une partie qui revient plusieurs fois avec les mêmes paroles', ['la première phrase seulement', 'la fin de la chanson', 'un instrument'], 'Les couplets changent de paroles, le refrain revient : c’est souvent la partie que tout le monde retient.'],
    ['Quel est le nom de la fête de la musique, le 21 juin ?', 'la Fête de la musique', ['la Nuit des étoiles', 'le Carnaval', 'la fête des Pères'], 'Créée en France en 1982, elle est aujourd’hui fêtée dans plus de 120 pays, le jour de l’été.'],
    ['Quel instrument est indispensable dans un groupe de rock ?', 'la guitare électrique', ['la harpe', 'le basson', 'l’orgue d’église'], 'Le rock, né dans les années 1950, utilise guitares électriques, basse et batterie.'],
  ];
  A.GEN.MU6 = {
    main: (tier) => mix([[2, voiceQ], [tier >= 2 ? 2 : 1, styleQ], [3, () => pickFact('MU6', 'f', tier === 1 ? MU6_FACTS.slice(0, 5) : MU6_FACTS)]]),
    defi: () => mix([[1, voiceQ], [2, styleQ], [2, () => pickFact('MU6', 'f', MU6_FACTS.slice(2))]]),
  };

  /* ===================== Leçons ===================== */
  L('MU1',
    [H('Écoute autour de toi', 'Ferme les yeux une minute. Tu entends des sons hauts, bas, forts, doux, longs, courts… Les musiciens ont un mot pour chacun.'), H('L’ours et l’oiseau', 'Imite un ours, puis un oiseau. Ta voix est-elle la même ? Qu’est-ce qui a changé ?')],
    [
      V('Grave ou aigu', 'Un son aigu est haut, comme un oiseau ou une petite flûte. Un son grave est bas, comme un ours ou une contrebasse. C’est la hauteur du son.', () => listenBtn(seqOf([[48, 0.8], [0, 0.3], [84, 0.8]]), 'Un son grave, puis un aigu')),
      V('Fort ou doux', 'C’est l’intensité. Les musiciens disent forte (fort) et piano (doux). Crescendo : de plus en plus fort.', () => listenBtn(seqOf([[64, 0.6, 1], [0, 0.3], [64, 0.6, 0.15]]), 'Fort, puis doux')),
      V('Long ou court', 'C’est la durée du son. Et la vitesse de la musique, c’est le tempo : lent ou rapide.', () => listenBtn(seqOf([[67, 1.4], [0, 0.3], [67, 0.25]]), 'Long, puis court')),
      V('La mélodie', 'Une mélodie est une suite de sons. Quand elle monte, les sons deviennent plus aigus. Quand elle descend, plus graves.', () => listenBtn(seqOf([60, 62, 64, 65, 67, 69, 71, 72].map((m) => [m, 0.3])), 'Une mélodie qui monte')),
    ],
    H('Pour aller plus loin', 'Les chiens entendent des sons bien plus aigus que nous : les sifflets à ultrasons sont muets pour toi, mais pas pour eux ! Et les éléphants communiquent avec des sons si graves que nos oreilles ne les entendent pas.')
  );
  L('MU2',
    [H('Souffler, frotter, frapper', 'Il existe des milliers d’instruments. Pourtant, il n’y a que quelques façons de faire de la musique. Lesquelles ?'), H('L’orchestre', 'Dans un orchestre, chaque musicien est assis à une place bien précise, avec sa famille d’instruments. Lesquelles ?')],
    [
      H('Les cordes', 'On frotte les cordes avec un archet (violon, alto, violoncelle, contrebasse) ou on les pince (guitare, harpe).'),
      H('Les vents', 'Les bois : flûte, clarinette, hautbois, basson, saxophone. Les cuivres, où les lèvres vibrent dans une embouchure : trompette, trombone, cor, tuba.'),
      H('Les percussions', 'On frappe, on secoue ou on gratte : tambour, timbales, cymbales, triangle, xylophone, batterie.'),
      H('Et le piano ?', 'C’est un instrument à clavier : quand on appuie sur une touche, un petit marteau frappe une corde. L’orgue aussi a des claviers, mais il fonctionne avec de l’air.'),
    ],
    H('Pour aller plus loin', 'Le plus grand instrument du monde est un orgue : celui de Boardwalk Hall, aux États-Unis, compte plus de 33 000 tuyaux !')
  );
  L('MU3',
    [H('Le cœur de la musique', 'Tape dans tes mains sur une chanson que tu aimes. Tu tapes régulièrement, sans t’arrêter : c’est la pulsation.'), H('Des notes longues et courtes', 'Comment un musicien sait-il combien de temps tenir une note ? C’est écrit dans sa forme !')],
    [
      H('La pulsation', 'C’est le battement régulier de la musique, comme un cœur. Le tempo est sa vitesse : lent (adagio) ou rapide (allegro, presto).'),
      V('La durée des notes', 'La ronde dure 4 temps, la blanche 2 temps, la noire 1 temps, la croche un demi-temps.', () => notesSVG([0, 1, 2, 3])),
      H('Compter', 'Une blanche = 2 noires. Une noire = 2 croches. Une ronde = 4 noires. Pour connaître la durée de plusieurs notes, on additionne.'),
    ],
    H('Pour aller plus loin', 'Le métronome, inventé vers 1815, fait « tic tac » à la vitesse choisie. Beethoven a été l’un des premiers compositeurs à indiquer ses tempos avec un métronome.')
  );
  L('MU4',
    [H('Une langue secrète', 'Des points noirs sur des lignes : c’est ainsi que les musiciens du monde entier écrivent la musique. Sauras-tu la déchiffrer ?'), H('Do, ré, mi…', 'Tu connais sûrement les noms des notes. Mais sais-tu où elles se cachent sur la portée ?')],
    [
      H('La portée', 'La musique s’écrit sur une portée de 5 lignes. Les notes se posent sur les lignes ou entre elles. Plus une note est haute, plus elle est aiguë.'),
      V('La clé de sol', 'Elle s’enroule autour de la 2e ligne en partant du bas : la note posée sur cette ligne est un sol.', () => staffSVG([4], { labels: true })),
      V('La gamme', 'Do, ré, mi, fa, sol, la, si, do. Le do grave est sur une petite ligne en dessous de la portée. Chaque note monte d’une marche : ligne, interligne, ligne…', () => staffSVG([0, 1, 2, 3, 4, 5, 6, 7], { labels: true }) + listenBtn(seqOf([60, 62, 64, 65, 67, 69, 71, 72].map((m) => [m, 0.35])), 'Écouter la gamme')),
    ],
    H('Pour aller plus loin', 'Dans les pays anglophones, les notes s’appellent par des lettres : A pour la, B pour si, C pour do, D pour ré, E pour mi, F pour fa, G pour sol. La clé de sol ressemble d’ailleurs à un G.')
  );
  L('MU5',
    [H('Des musiques qui traversent le temps', 'Certaines musiques ont plus de 200 ans et on les entend encore dans les films, les pubs ou les dessins animés. Qui les a écrites ?'), H('Raconter en musique', 'Peut-on raconter une histoire sans paroles, juste avec des instruments ? Certains compositeurs l’ont fait !')],
    [
      H('Vivaldi et Mozart', 'Antonio Vivaldi (Italie) a composé les Quatre Saisons. Wolfgang Amadeus Mozart (Autriche), enfant prodige, a composé la Flûte enchantée.'),
      H('Beethoven', 'Ludwig van Beethoven (Allemagne) a composé la 9e symphonie, dont l’Ode à la joie est devenue l’hymne européen. Il était presque sourd.'),
      H('Des histoires en musique', 'Pierre et le Loup (Prokofiev), le Carnaval des animaux (Saint-Saëns), l’Apprenti sorcier (Dukas), Casse-Noisette (Tchaïkovski).'),
      H('Des compositeurs français', 'Camille Saint-Saëns, Georges Bizet (l’opéra Carmen), Maurice Ravel (le Boléro), Claude Debussy, Paul Dukas.'),
    ],
    H('Pour aller plus loin', 'Le Boléro de Ravel répète la même mélodie pendant environ 15 minutes, de plus en plus fort, avec de plus en plus d’instruments. Ravel disait que c’était « une expérience » !')
  );
  L('MU6',
    [H('L’instrument que tu as toujours avec toi', 'Tu as un instrument de musique que tu emportes partout, sans étui. Lequel ?'), H('Du jazz au rap', 'Le rock, le jazz, le reggae, le rap : chaque style est né dans un pays, à une époque. Sais-tu où ?')],
    [
      H('La voix', 'L’air des poumons fait vibrer les cordes vocales. Chez les femmes et les enfants : soprano (aigu), alto (grave). Chez les hommes : ténor (aigu), basse (grave).'),
      H('Chanter ensemble', 'Une chorale réunit des chanteurs. Une chanson a souvent des couplets (paroles différentes) et un refrain (qui revient).'),
      H('L’orchestre symphonique', 'Environ 80 à 100 musiciens, dirigés par le chef d’orchestre. Les cordes devant, les bois et les cuivres au milieu, les percussions au fond.'),
      H('Les styles', 'Le jazz est né à La Nouvelle-Orléans, le rap à New York, le reggae en Jamaïque, la samba au Brésil, le flamenco en Espagne.'),
    ],
    H('Pour aller plus loin', 'Pour rendre hommage à la musique, la France a créé la Fête de la musique en 1982 : chaque 21 juin, tout le monde peut jouer dans la rue. Elle est fêtée aujourd’hui dans plus de 120 pays !')
  );
})(typeof window !== 'undefined' ? window : globalThis);
