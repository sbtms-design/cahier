/* Maths, compléments du programme : premières probabilités (certain, possible, impossible ; comparer des chances). */
(function (g) {
  const A = g.A;
  const { R, pick, shuffle } = A;
  const ML = A.ML;
  const svg = (w, h, body, label, maxw = 420) => `<svg viewBox="0 0 ${w} ${h}" width="100%" style="max-width:${maxw}px" role="img" aria-label="${label}">${body}</svg>`;
  const tx = (x, y, t, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" font-family="Nunito,system-ui,sans-serif" font-weight="${o.w || 800}" font-size="${o.s || 15}" fill="${o.c || 'currentColor'}">${t}</text>`;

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
