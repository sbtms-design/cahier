/* Maths, compléments du programme : échelles (plans, cartes, maquettes) et premières probabilités (certain, possible, impossible ; comparer des chances). */
(function (g) {
  const A = g.A;
  const { R, pick, shuffle } = A;
  const ML = A.ML;
  const svg = (w, h, body, label, maxw = 420) => `<svg viewBox="0 0 ${w} ${h}" width="100%" style="max-width:${maxw}px" role="img" aria-label="${label}">${body}</svg>`;
  const tx = (x, y, t, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" font-family="Nunito,system-ui,sans-serif" font-weight="${o.w || 800}" font-size="${o.s || 15}" fill="${o.c || 'currentColor'}">${t}</text>`;

  /* ===================== P5 : échelles ===================== */
  // Barre d'échelle et trajet de n barres
  const barFig = (n, val, unit) => {
    const u = 60, x0 = 20;
    let s = `<rect x="${x0}" y="20" width="${u}" height="8" fill="currentColor"/>` + tx(x0, 14, '0', { s: 13 }) + tx(x0 + u, 14, `${val} ${unit}`, { s: 13 });
    s += `<path d="M${x0} 70 h${n * u}" stroke="#c0392b" stroke-width="5" stroke-linecap="round"/>`;
    for (let i = 0; i <= n; i++) s += `<line x1="${x0 + i * u}" y1="62" x2="${x0 + i * u}" y2="78" stroke="#c0392b" stroke-width="2"/>`;
    s += `<circle cx="${x0}" cy="70" r="7" fill="#fff" stroke="currentColor" stroke-width="2"/><circle cx="${x0 + n * u}" cy="70" r="7" fill="#fff" stroke="currentColor" stroke-width="2"/>` + tx(x0, 100, 'A', { s: 14 }) + tx(x0 + n * u, 100, 'B', { s: 14 });
    return svg(x0 * 2 + n * u + 10, 110, s, 'barre d’échelle et trajet');
  };
  const planQ = (tier) => {
    const k = pick(tier <= 1 ? [1, 2] : [2, 3, 5, 10]);
    const a = R(2, tier <= 1 ? 6 : 12);
    const obj = pick(['la chambre', 'le salon', 'la cuisine', 'le jardin', 'la cour de l’école']);
    return ML.qn(ML.fp('P5', 'plan', k, a, obj), `Sur le plan, 1 cm représente ${k} m en vrai. Sur le plan, ${obj} mesure ${a} cm de long. Quelle est sa longueur réelle ?`, a * k, `1 cm → ${k} m, donc ${a} cm → ${a} × ${k} = ${a * k} m.`, `Chaque centimètre du plan vaut ${k} m : multiplie.`, { unit: 'm' });
  };
  const invQ = () => {
    const k = pick([2, 5, 10]);
    const a = R(2, 10);
    return ML.qn(ML.fp('P5', 'inv', k, a), `Sur un plan, 1 cm représente ${k} m. Un mur mesure ${a * k} m en vrai. Combien de centimètres mesure-t-il sur le plan ?`, a, `${a * k} m ÷ ${k} = ${a} : il faut ${a} cm sur le plan.`, 'Combien de fois y a-t-il ' + k + ' m dans ' + a * k + ' m ?', { unit: 'cm' });
  };
  const mapQ = (tier) => {
    const k = pick(tier <= 2 ? [1, 2, 5, 10] : [5, 10, 20, 25, 50]);
    const a = R(2, tier <= 2 ? 9 : 12);
    const [v1, v2] = shuffle(['Lyon', 'Grenoble', 'Annecy', 'Valence', 'Chambéry', 'Saint-Étienne']).slice(0, 2);
    return ML.qn(ML.fp('P5', 'carte', k, a, v1), `Sur une carte, 1 cm représente ${k} km. ${v1} et ${v2} sont à ${a} cm l’une de l’autre sur la carte. Quelle est la distance réelle à vol d’oiseau ?`, a * k, `${a} × ${k} = ${a * k} km.`, `1 cm → ${k} km. Et ${a} cm ?`, { unit: 'km' });
  };
  const barQ = () => {
    const val = pick([2, 5, 10, 50, 100]);
    const unit = val >= 50 ? 'm' : 'km';
    const n = R(2, 5);
    return ML.qn(ML.fp('P5', 'barre', val, n), `Avec la barre d’échelle, quelle est la longueur réelle du trajet de A à B ?`, n * val, `Le trajet mesure ${n} fois la barre : ${n} × ${val} = ${n * val} ${unit}.`, 'Compte combien de fois la barre noire entre dans le trajet rouge.', { unit, visual: barFig(n, val, unit) });
  };
  const RATIO = [['1/100', '1 m'], ['1/1 000', '10 m'], ['1/10 000', '100 m'], ['1/100 000', '1 km'], ['1/50 000', '500 m'], ['1/25 000', '250 m']];
  const ratioQ = () => {
    const [e, v] = pick(RATIO);
    return ML.qc(ML.fp('P5', 'ratio', e), `Sur une carte à l’échelle ${e}, que représente 1 cm ?`, v, shuffle(RATIO.map((x) => x[1]).filter((x) => x !== v)), `À l’échelle ${e}, 1 cm sur la carte représente ${e.split('/')[1]} cm en vrai, soit ${v}.`, 'L’échelle 1/1 000 veut dire : la réalité est 1 000 fois plus grande. 100 cm = 1 m ; 100 000 cm = 1 km.');
  };
  const maquetteQ = () => {
    const [m, real, e, r] = pick([['d’une voiture', 'la vraie voiture', 10, 40], ['d’un avion', 'le vrai avion', 100, 30], ['d’un bateau', 'le vrai bateau', 50, 60], ['d’une maison', 'la vraie maison', 100, 12], ['d’une voiture de collection', 'la vraie voiture', 43, 10]]);
    const v = e * r;
    return ML.qn(ML.fp('P5', 'maq', m, e, r), `La maquette ${m} est au 1/${e}. Elle mesure ${r} cm. Combien mesure ${real}, en centimètres ?`, v, `Au 1/${e}, la réalité est ${e} fois plus grande : ${r} × ${e} = ${v} cm, soit ${ML.f(v / 100)} m.`, `1/${e} : la réalité est ${e} fois plus grande que la maquette.`, { unit: 'cm' });
  };
  ML.add(
    { code: 'P5', domain: 'P', title: 'Échelles : plans, cartes et maquettes', short: 'Échelles', level: 'CM2', prereq: ['P4'] },
    {
      main: (tier) => (tier <= 1 ? (A.chance(0.6) ? planQ(1) : barQ()) : tier === 2 ? pick([() => planQ(2), barQ, () => mapQ(2), invQ])() : pick([() => mapQ(3), invQ, ratioQ, maquetteQ])()),
      defi: () => pick([invQ, ratioQ, maquetteQ, () => mapQ(3)])(),
    },
    ML.lesson(
      [['Le monde en petit', 'Une carte de France tient sur une page, et pourtant la France mesure presque 1 000 km. Comment fait-on ?'], ['Le plan de ta chambre', 'Pour dessiner ta chambre sur une feuille, il faut tout réduire… mais de la même façon !']],
      [
        ['L’échelle', 'L’échelle dit combien vaut 1 cm du plan dans la réalité. « 1 cm représente 2 m » : 3 cm sur le plan font 3 × 2 = 6 m en vrai. C’est de la proportionnalité.'],
        ['La barre d’échelle', 'Sur les cartes, une petite barre indique une distance réelle. On compte combien de fois elle entre dans le trajet, puis on multiplie.', barFig(3, 5, 'km')],
        ['L’échelle en fraction', '1/100 000 veut dire : la réalité est 100 000 fois plus grande. 1 cm sur la carte = 100 000 cm = 1 km en vrai.'],
        ['Dans les deux sens', 'Du plan vers la réalité : on multiplie. De la réalité vers le plan : on divise. Un mur de 10 m, à l’échelle 1 cm pour 2 m, fait 10 ÷ 2 = 5 cm sur le plan.'],
      ],
      'Les petites voitures de collection sont souvent au 1/43 : la vraie voiture est 43 fois plus grande. Les trains électriques miniatures sont souvent au 1/87.'
    )
  );

  /* ===================== P7 : probabilités ===================== */
  const COLS = { rouge: '#e74c3c', bleue: '#3498db', verte: '#27ae60', jaune: '#f1c40f' };
  // Sac de billes ; counts = { couleur: nombre }
  const bagSVG = (counts, x0 = 0, label) => {
    const balls = [];
    for (const [c, n] of Object.entries(counts)) for (let i = 0; i < n; i++) balls.push(c);
    const per = 4, r = 11;
    let s = `<path d="M${x0 + 20} 40 Q${x0 + 10} 170 ${x0 + 70} 175 Q${x0 + 130} 170 ${x0 + 120} 40 Z" fill="#f3e3c3" stroke="#a0784a" stroke-width="3"/><path d="M${x0 + 30} 40 Q${x0 + 70} 26 ${x0 + 110} 40" fill="none" stroke="#a0784a" stroke-width="4"/>`;
    balls.forEach((c, i) => {
      const row = Math.floor(i / per), col = i % per;
      s += `<circle cx="${x0 + 37 + col * 22}" cy="${146 - row * 23}" r="${r}" fill="${COLS[c]}" stroke="#1a2b30" stroke-width="1.5"/>`;
    });
    if (label) s += tx(x0 + 70, 200, label, { s: 16 });
    return s;
  };
  const oneBag = (counts) => svg(140, 185, bagSVG(counts), 'sac de billes', 200);
  const twoBags = (a, b) => svg(320, 210, bagSVG(a, 0, 'Sac A') + bagSVG(b, 180, 'Sac B'), 'deux sacs de billes', 380);
  const desc = (counts) => Object.entries(counts).filter(([, n]) => n).map(([c, n]) => `${n} bille${n > 1 ? 's' : ''} ${c}${n > 1 ? 's' : ''}`).join(' et ');
  const DE = [
    ['obtenir 7', 'impossible', 'Un dé à 6 faces va de 1 à 6 : 7 n’existe pas.'],
    ['obtenir 0', 'impossible', 'Il n’y a pas de 0 sur un dé.'],
    ['obtenir un nombre plus petit que 7', 'certain', 'Tous les nombres du dé (1 à 6) sont plus petits que 7.'],
    ['obtenir un nombre entre 1 et 6', 'certain', 'Toutes les faces portent un nombre de 1 à 6.'],
    ['obtenir 6', 'possible', 'C’est une face parmi les 6 : ça peut arriver, mais pas toujours.'],
    ['obtenir un nombre pair', 'possible', '2, 4 ou 6 : ça peut arriver, mais on peut aussi tomber sur 1, 3 ou 5.'],
    ['obtenir 3 ou plus', 'possible', '3, 4, 5 ou 6 : possible, mais pas certain.'],
  ];
  const EV = ['certain', 'possible', 'impossible'];
  const deQ = () => { const [e, c, why] = pick(DE); return ML.qc(ML.fp('P7', 'de', e), `On lance un dé à 6 faces. « ${e.charAt(0).toUpperCase() + e.slice(1)} » est un événement…`, c, EV, `${c.charAt(0).toUpperCase() + c.slice(1)}. ${why}`, 'Certain : ça arrive à tous les coups. Impossible : ça n’arrive jamais. Possible : ça peut arriver.'); };
  const bagEv = () => {
    const r = R(1, 5), b = R(0, 4);
    const counts = { rouge: r, bleue: b };
    const opts = [['une bille rouge', 'possible'], ['une bille verte', 'impossible']];
    if (b) opts.push(['une bille bleue', 'possible'], ['une bille rouge ou bleue', 'certain']);
    else opts.push(['une bille rouge', 'certain']);
    const [ev, c0] = pick(b ? opts : [['une bille rouge', 'certain'], ['une bille verte', 'impossible'], ['une bille bleue', 'impossible']]);
    const c = c0;
    return ML.qc(ML.fp('P7', 'sac', r, b, ev), `Dans ce sac, il y a ${desc(counts)}. On tire une bille sans regarder. Tirer ${ev}, c’est…`, c, EV, c === 'certain' ? 'Certain : toutes les billes du sac conviennent.' : c === 'impossible' ? 'Impossible : il n’y a aucune bille de cette couleur dans le sac.' : 'Possible : il y en a, mais il y a aussi d’autres couleurs.', 'Regarde bien quelles couleurs sont dans le sac.', { visual: oneBag(counts) });
  };
  const compare = (tier) => {
    let a, b, fa, fb;
    for (let k = 0; k < 50; k++) {
      if (tier <= 1) { const t = R(4, 8); const ra = R(1, t - 1), rb = R(1, t - 1); a = { rouge: ra, bleue: t - ra }; b = { rouge: rb, bleue: t - rb }; }
      else { a = { rouge: R(1, 6), bleue: R(1, 6) }; b = { rouge: R(1, 6), bleue: R(1, 6) }; }
      fa = a.rouge / (a.rouge + a.bleue); fb = b.rouge / (b.rouge + b.bleue);
      if (a.rouge + a.bleue <= 8 && b.rouge + b.bleue <= 8 && (tier >= 3 ? true : Math.abs(fa - fb) > 0.12) && (tier >= 3 || fa !== fb)) break;
    }
    const good = fa > fb ? 'le sac A' : fb > fa ? 'le sac B' : 'autant dans les deux';
    const ch = (n, t) => `${n} chance${n > 1 ? 's' : ''} sur ${t}`;
    const sa = ch(a.rouge, a.rouge + a.bleue), sb = ch(b.rouge, b.rouge + b.bleue);
    return ML.qc(ML.fp('P7', 'cmp', tier, a.rouge, a.bleue, b.rouge, b.bleue), 'On veut tirer une bille rouge sans regarder. Dans quel sac a-t-on le plus de chances ?', good, ['le sac A', 'le sac B', 'autant dans les deux'], `Sac A : ${sa}. Sac B : ${sb}. ${good === 'autant dans les deux' ? 'C’est la même proportion de billes rouges.' : `La proportion de billes rouges est plus grande dans ${good}.`}`, 'Ce n’est pas seulement le nombre de billes rouges qui compte : regarde aussi combien il y a de billes en tout.', { visual: twoBags(a, b) });
  };
  const surQ = () => {
    const c = { rouge: R(1, 4), bleue: R(1, 4), verte: R(0, 3) };
    const t = c.rouge + c.bleue + c.verte;
    const col = pick(Object.keys(c).filter((k) => c[k]));
    return ML.qn(ML.fp('P7', 'sur', c.rouge, c.bleue, c.verte, col), `Dans ce sac de ${t} billes, combien de chances sur ${t} a-t-on de tirer une bille ${col} ?`, c[col], `Il y a ${c[col]} bille${c[col] > 1 ? 's' : ''} ${col}${c[col] > 1 ? 's' : ''} sur ${t} : ${c[col]} chance${c[col] > 1 ? 's' : ''} sur ${t}.`, 'Compte les billes de cette couleur, puis toutes les billes.', { visual: oneBag(c) });
  };
  const mostQ = () => {
    let c;
    for (let k = 0; k < 30; k++) { c = { rouge: R(1, 5), bleue: R(1, 5), verte: R(1, 5) }; const v = Object.values(c).sort((x, y) => y - x); if (v[0] > v[1]) break; }
    const best = Object.keys(c).reduce((x, y) => (c[y] > c[x] ? y : x));
    return ML.qc(ML.fp('P7', 'most', c.rouge, c.bleue, c.verte), 'Quelle couleur a-t-on le plus de chances de tirer ?', best, Object.keys(c), `Il y a plus de billes ${best}s que des autres couleurs : c’est la couleur la plus probable, mais ce n’est pas certain !`, 'Compte les billes de chaque couleur.', { visual: oneBag(c) });
  };
  const PF = [
    ['On lance une pièce. Combien de chances sur 2 a-t-on d’obtenir pile ?', '1 chance sur 2', ['2 chances sur 2', '0 chance sur 2', '1 chance sur 6'], 'Il y a deux faces, pile et face : 1 chance sur 2.'],
    ['On lance un dé à 6 faces. Combien de chances a-t-on d’obtenir 4 ?', '1 chance sur 6', ['1 chance sur 4', '4 chances sur 6', '1 chance sur 2'], 'Une seule face porte le 4, sur 6 faces.'],
    ['On lance un dé à 6 faces. Combien de chances a-t-on d’obtenir un nombre pair ?', '3 chances sur 6', ['1 chance sur 6', '2 chances sur 6', '6 chances sur 6'], '2, 4 et 6 : 3 faces sur 6, soit 1 chance sur 2.'],
    ['Léo a fait pile 5 fois de suite. Au 6e lancer, a-t-il plus de chances de faire face ?', 'non, toujours 1 chance sur 2', ['oui, c’est sûr', 'oui, 5 chances sur 6', 'non, il fera encore pile'], 'La pièce n’a pas de mémoire : chaque lancer est indépendant.'],
  ];
  const pfQ = () => { const i = R(0, PF.length - 1); const [q, gd, bd, sol] = PF[i]; return ML.qc(ML.fp('P7', 'pf', i), q, gd, bd, sol, 'Compte les résultats qui conviennent, puis tous les résultats possibles.'); };
  ML.add(
    { code: 'P7', domain: 'P', title: 'Le hasard : certain, possible, impossible ; comparer des chances', short: 'Probabilités', level: 'CM1', prereq: ['P6'] },
    {
      main: (tier) => (tier <= 1 ? pick([deQ, bagEv, () => compare(1)])() : tier === 2 ? pick([bagEv, () => compare(2), surQ, mostQ])() : pick([() => compare(3), surQ, pfQ, mostQ])()),
      defi: () => pick([() => compare(3), pfQ])(),
    },
    ML.lesson(
      [['Pile ou face ?', 'Avant un match, l’arbitre lance une pièce. Peut-on savoir à l’avance de quel côté elle tombera ?'], ['Le sac mystère', 'Dans un sac, il y a 9 billes rouges et 1 bleue. Si tu tires une bille sans regarder, que vas-tu probablement tirer ?']],
      [
        ['Certain, possible, impossible', 'Avec un dé à 6 faces : obtenir 7 est impossible, obtenir 6 est possible, obtenir un nombre plus petit que 7 est certain.'],
        ['Les chances', 'Dans un sac de 4 billes dont 1 rouge, on a 1 chance sur 4 de tirer la rouge. Avec une pièce, 1 chance sur 2 de faire pile.', oneBag({ rouge: 1, bleue: 3 })],
        ['Comparer deux sacs', 'Pour savoir où l’on a le plus de chances, on compare la part de billes rouges, pas seulement leur nombre : 2 rouges sur 3 billes, c’est mieux que 3 rouges sur 9 billes.', twoBags({ rouge: 2, bleue: 1 }, { rouge: 3, bleue: 6 })],
        ['Le hasard n’a pas de mémoire', 'Même après 5 « pile » de suite, le lancer suivant a toujours 1 chance sur 2 de donner pile.'],
      ],
      'Les météorologues parlent en chances : « 70 % de risque de pluie » veut dire que, dans des situations semblables, il a plu 7 fois sur 10.'
    )
  );
  const sub = A.subject('maths');
  sub.upcoming.P = [];
})(typeof window !== 'undefined' ? window : globalThis);
