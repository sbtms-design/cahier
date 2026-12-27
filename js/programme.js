/* Notions ajoutées pour suivre les programmes de l'Éducation nationale (rentrée 2026) : calculs avec des fractions (CE2, CM1, CM2), accord du participe passé avec le COD, écrire un récit, mélanges, puberté. À la fin, chaque matière est rangée par classe. */
(function (g) {
  const A = g.A;
  const { R, pick, shuffle, num } = A;
  const { ML } = A;
  const { qcm, pickFact, sortQ, mix, L, H, fp } = A.MAT;
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  /* ===================== Fractions : additionner et soustraire ===================== */
  const fr = (n, d) => `${n}/${d}`;
  const bar = (a, b, d) => {
    const n = Math.max(1, Math.ceil((a + b) / d)), W = 320, w = W / d;
    let s = '';
    for (let k = 0; k < n; k++) for (let i = 0; i < d; i++) { const j = k * d + i; s += `<rect x="${(4 + i * w).toFixed(1)}" y="${4 + k * 52}" width="${w.toFixed(1)}" height="42" fill="${j < a ? 'var(--frac)' : j < a + b ? 'var(--coral)' : 'var(--card)'}" stroke="currentColor" stroke-width="2"/>`; }
    return `<svg viewBox="0 0 ${W + 8} ${n * 52}" width="100%" style="max-width:360px" role="img" aria-label="bandes partagées en ${d}">${s}</svg>`;
  };
  // réponse « n / d » : toute fraction égale est acceptée
  const fracQ = (f, text, n, d, sol, hint, o = {}) => ML.qm(f, text, [{ label: '/', answer: n }, { label: '', answer: d }], sol, hint, { accept: (r) => num(r[1]) > 0 && Math.abs(num(r[0]) / num(r[1]) - n / d) < 1e-9, answerText: fr(n, d), ...o });
  // même dénominateur
  const same = (code, d, max, minus) => {
    let a, b;
    if (minus) { a = R(2, max); b = R(1, a - 1); } else { a = R(1, max - 1); b = R(1, max - a); }
    const r = minus ? a - b : a + b;
    return fracQ(ML.fp(code, 'm', minus, a, b, d), `${fr(a, d)} ${minus ? '−' : '+'} ${fr(b, d)} = ?`, r, d, `On garde des parts de 1/${d} : ${a} ${minus ? '−' : '+'} ${b} = ${r}, donc ${fr(r, d)}${r === d ? ' = 1' : ''}.`, 'Le nombre du bas ne change pas : ce sont les mêmes parts. On compte seulement les parts.', {
      visual: minus ? undefined : bar(a, b, d),
      diagnose: (x) => (!minus && num(x[0]) === r && num(x[1]) === 2 * d ? { key: 'ajoute-bas', msg: 'On n’additionne pas les nombres du bas : les parts gardent la même taille.' } : null),
    });
  };
  // un dénominateur est multiple de l'autre
  const mult = (code, pairs, max, minus) => {
    let d, k, D, a, b, r;
    do {
      [d, k] = pick(pairs); D = d * k;
      a = R(1, Math.max(1, Math.floor(d * max) - 1)); b = R(1, D - 1);
      r = minus ? a * k - b : a * k + b;
    } while (r <= 0 || r > D * max || b % k === 0);
    return fracQ(ML.fp(code, 'k', minus, a, d, b, D), `${fr(a, d)} ${minus ? '−' : '+'} ${fr(b, D)} = ?`, r, D, `On met tout en parts de 1/${D} : ${fr(a, d)} = ${fr(a * k, D)}. Puis ${fr(a * k, D)} ${minus ? '−' : '+'} ${fr(b, D)} = ${fr(r, D)}.`, `Écris d’abord ${fr(a, d)} avec ${D} en bas : dans une part de 1/${d}, il y a ${k} parts de 1/${D}.`);
  };
  const storyF = (code, d) => {
    const a = R(1, d - 2), b = R(1, d - 1 - a);
    const [x, y, q] = pick([['Léa mange', 'Hugo mange', 'd’un gâteau'], ['Inès peint', 'Malo peint', 'd’un mur'], ['Noah lit le matin', 'il lit le soir', 'd’un livre']]);
    return A.chance(0.5)
      ? fracQ(ML.fp(code, 'h', a, b, d, x), `${x} ${fr(a, d)} ${q}, puis ${y} ${fr(b, d)}. Quelle fraction cela fait-il en tout ?`, a + b, d, `${fr(a, d)} + ${fr(b, d)} = ${fr(a + b, d)}.`, 'Compte toutes les parts.')
      : fracQ(ML.fp(code, 'hr', a, b, d, x), `${x} ${fr(a, d)} ${q}, puis ${y} ${fr(b, d)}. Quelle fraction reste-t-il ?`, d - a - b, d, `En tout : ${fr(a, d)} + ${fr(b, d)} = ${fr(a + b, d)}. Il reste ${fr(d, d)} − ${fr(a + b, d)} = ${fr(d - a - b, d)}.`, `Le tout, c’est ${fr(d, d)}.`);
  };
  const P12 = [[2, 2], [2, 3], [2, 4], [2, 5], [2, 6], [3, 2], [3, 3], [3, 4], [4, 2], [4, 3], [5, 2], [6, 2]];
  const P20 = [...P12.slice(1), [4, 4], [4, 5], [5, 3], [5, 4], [7, 2], [8, 2], [9, 2], [10, 2]];
  const P60 = [[6, 4], [5, 6], [10, 3], [12, 3], [8, 5], [15, 2], [9, 4], [12, 5], [20, 3], [10, 5], [15, 4], [7, 4]];
  const half = () => A.chance(0.5);

  ML.add(
    { code: 'F11', domain: 'F', title: 'Additionner et soustraire des fractions simples', short: 'Ajouter des fractions', level: 'CE2', prereq: ['F1'] },
    {
      main: (t) => (t === 1 ? (() => { const d = R(3, 8); return same('F11', d, d, false); })() : t === 2 ? mix([[3, () => { const d = R(4, 12); return same('F11', d, d, half()); }], [1, () => storyF('F11', R(5, 12))]]) : mix([[3, () => mult('F11', P12, 1, half())], [1, () => storyF('F11', R(6, 12))]])),
      defi: () => mult('F11', P12, 1, half()),
    },
    ML.lesson(
      [['La pizza partagée', 'Une pizza est coupée en 8. Tu manges 2 parts, ton frère 3. Quelle fraction de la pizza avez-vous mangée ?', bar(2, 3, 8)], ['Compter des parts', '2 pommes + 3 pommes = 5 pommes. Et 2 huitièmes + 3 huitièmes ?']],
      [['Les mêmes parts', '2/8 + 3/8 = 5/8. Les parts ont la même taille : on compte seulement combien il y en a. Le nombre du bas ne change pas.', bar(2, 3, 8)], ['Soustraire', '5/6 − 2/6 = 3/6 : on avait 5 parts, on en enlève 2.'], ['Des parts différentes', '1/2 + 1/4 : on coupe la moitié en deux quarts. 1/2 = 2/4, donc 2/4 + 1/4 = 3/4.', bar(2, 1, 4)]],
      'En musique aussi, on ajoute des fractions : une blanche dure la moitié d’une ronde, une noire un quart. Une blanche et deux noires font 1/2 + 1/4 + 1/4 = 1 ronde.'
    )
  );
  ML.add(
    { code: 'F12', domain: 'F', title: 'Additionner et soustraire des fractions, même plus grandes que 1', short: 'Calculer avec des fractions', level: 'CM1', prereq: ['F11', 'F2'] },
    {
      main: (t) => (t === 1 ? (() => { const d = R(3, 12); return same('F12', d, 2 * d, half()); })() : t === 2 ? mult('F12', P12, 1.5, half()) : mix([[3, () => mult('F12', P20, 2, half())], [1, () => intQ('F12', 12)]])),
      defi: () => mix([[1, () => mult('F12', P20, 2, half())], [1, () => intQ('F12', 20)]]),
    },
    ML.lesson(
      [['Plus d’une pizza', '3/4 de pizza et encore 3/4 : est-ce plus ou moins qu’une pizza entière ?', bar(3, 3, 4)], ['Deux tailles de parts', 'Comment ajouter des tiers et des sixièmes ?']],
      [['Dépasser 1', '3/4 + 3/4 = 6/4. Comme 4/4 = 1, 6/4 = 1 + 2/4.', bar(3, 3, 4)], ['Choisir les mêmes parts', '2/3 + 1/6 : un tiers, c’est deux sixièmes. 2/3 = 4/6, donc 4/6 + 1/6 = 5/6.', bar(4, 1, 6)], ['Enlever à un entier', '2 − 1/4 : 2 = 8/4, donc 8/4 − 1/4 = 7/4.']],
      'Les menuisiers anglais et américains mesurent en pouces et en fractions de pouce : ils ajoutent des demis, des quarts, des huitièmes et des seizièmes toute la journée !'
    )
  );
  function intQ(code, dmax) {
    const d = R(2, dmax), a = R(1, d - 1), n = R(1, 3), minus = half(), r = minus ? n * d - a : n * d + a;
    return fracQ(ML.fp(code, 'i', minus, n, a, d), `${n} ${minus ? '−' : '+'} ${fr(a, d)} = ? (Écris une seule fraction.)`, r, d, `${n} = ${fr(n * d, d)}. ${fr(n * d, d)} ${minus ? '−' : '+'} ${fr(a, d)} = ${fr(r, d)}.`, `Combien de parts de 1/${d} y a-t-il dans ${n} ?`);
  }
  const qtyQ = (tier) => {
    const d = pick(tier === 1 ? [3, 4, 5] : [3, 4, 5, 6, 8, 10, 12]), n = R(2, d - 1), k = R(2, tier === 1 ? 10 : 20), q = d * k;
    const [u, w] = pick([['€', '€'], ['mètres', 'm'], ['litres', 'L'], ['grammes', 'g']]);
    return ML.qn(ML.fp('F13', 'q', n, d, q, u), `Combien font ${fr(n, d)} de ${q} ${u} ?`, n * k, `1/${d} de ${q}, c’est ${q} ÷ ${d} = ${k}. Puis ${n} × ${k} = ${n * k}.`, `Cherche d’abord 1/${d} de ${q}, puis prends ${n} parts.`, { unit: w, diagnose: (r) => (num(r) === k ? { key: 'oubli-numerateur', msg: `${k}, c’est une seule part. Il en faut ${n}.` } : null) });
  };
  const prodQ = (tier) => {
    const d = R(3, tier === 1 ? 10 : 20), a = R(1, d - 1), n = R(2, tier === 1 ? 5 : 9);
    return fracQ(ML.fp('F13', 'p', n, a, d), `${n} × ${fr(a, d)} = ?`, n * a, d, `${n} fois ${a} parts de 1/${d}, cela fait ${n * a} parts : ${fr(n * a, d)}.`, `${n} × ${fr(a, d)}, c’est ${fr(a, d)} ajouté ${n} fois.`, { diagnose: (x) => (num(x[0]) === n * a && num(x[1]) === n * d ? { key: 'multiplie-bas', msg: 'On ne multiplie pas le nombre du bas : la taille des parts ne change pas.' } : null) });
  };
  ML.add(
    { code: 'F13', domain: 'F', title: 'Fractions : additionner, multiplier par un entier, prendre une fraction', short: 'Fractions : tous les calculs', level: 'CM2', prereq: ['F12', 'F9'] },
    {
      main: (t) => mix(t === 1 ? [[1, () => qtyQ(1)], [1, () => prodQ(1)]] : [[2, () => qtyQ(t)], [2, () => prodQ(t)], [2, () => mult('F13', t === 2 ? P20 : P60, 1.5, half())]]),
      defi: () => mix([[1, () => mult('F13', P60, 2, half())], [1, () => qtyQ(3)]]),
    },
    ML.lesson(
      [['Le gâteau pour 5', 'Chaque enfant mange 2/6 d’un gâteau. Il y a 5 enfants. Combien de gâteaux faut-il ?'], ['La bonne affaire', 'Tu as 12 € et tu en dépenses les deux tiers. Combien as-tu dépensé ?']],
      [['Prendre une fraction', '2/3 de 12 € : un tiers, c’est 12 ÷ 3 = 4. Deux tiers, c’est 2 × 4 = 8 €.'], ['Multiplier par un entier', '5 × 2/6 : 5 fois 2 parts, cela fait 10 parts de 1/6, donc 10/6. Le nombre du bas ne change pas.'], ['Additionner', '3/8 + 5/40 : dans 1/8, il y a 5 quarantièmes. 3/8 = 15/40, donc 15/40 + 5/40 = 20/40.']],
      '20/40, c’est aussi 1/2 ! Une même quantité peut s’écrire avec une infinité de fractions différentes.'
    )
  );

  const addTo = (id, list) => { const sub = A.subject(id); for (const n of list) if (!sub.notions.some((m) => m.code === n.code)) sub.notions.push(n); };
  const box = (html) => `<div class="exq" style="text-align:center;line-height:1.6;font-size:21px;padding:14px 16px;background:#fffaf0;border-radius:12px;border:2px solid #ead9b8;max-width:640px;margin:0 auto">${html}</div>`;

  /* ===================== FO10 : accord du participe passé avec le COD ===================== */
  addTo('francais', [
    { code: 'FO10', domain: 'O', title: 'Accorder le participe passé avec le COD (auxiliaire avoir)', short: 'Accord avec avoir', level: 'CM2', prereq: ['FC3', 'FG4'] },
    { code: 'FE3', domain: 'E', title: 'Écrire un récit', short: 'Écrire un récit', level: 'CM1', prereq: ['FE1'] },
  ]);
  // [déterminant + nom, genre, nombre, participes possibles]
  const COD = [
    ['la pomme', 'f', 's', ['mangé', 'lavé', 'choisi', 'pris']], ['les pommes', 'f', 'p', ['mangé', 'lavé', 'choisi', 'pris']], ['le gâteau', 'm', 's', ['mangé', 'préparé', 'choisi', 'fait']], ['les gâteaux', 'm', 'p', ['mangé', 'préparé', 'choisi', 'fait']],
    ['la chanson', 'f', 's', ['chanté', 'écouté', 'choisi']], ['les chansons', 'f', 'p', ['chanté', 'écouté', 'choisi']], ['le film', 'm', 's', ['regardé', 'vu', 'choisi']], ['les films', 'm', 'p', ['regardé', 'vu', 'choisi']],
    ['la cabane', 'f', 's', ['construit', 'fini', 'vu']], ['les cabanes', 'f', 'p', ['construit', 'fini', 'vu']], ['les photos', 'f', 'p', ['pris', 'regardé', 'choisi']], ['la photo', 'f', 's', ['pris', 'regardé', 'choisi']], ['les exercices', 'm', 'p', ['fini', 'fait', 'réussi']], ['la leçon', 'f', 's', ['appris', 'compris', 'fini']],
  ];
  const WHO = [['Léa', 'a'], ['Tom', 'a'], ['nous', 'avons'], ['mes parents', 'ont'], ['Zoé et Lina', 'ont'], ['tu', 'as']];
  const forms = (p) => [p, p + 'e', p.endsWith('s') ? p : p + 's', p + 'es'];
  const agree = (p, gg, n) => { const x = p + (gg === 'f' ? 'e' : ''); return n === 'p' && !x.endsWith('s') ? x + 's' : x; };
  const que = (s) => (/^[aeiouyéh]/i.test(s) ? 'qu’' : 'que ') + s;
  const codQ = (tier) => {
    const [gn, gg, n, ps] = pick(COD), p = pick(ps), [s, aux] = pick(WHO);
    const before = tier === 1 ? A.chance(0.6) : A.chance(0.7);
    const good = before ? agree(p, gg, n) : p;
    const phrase = before ? `${cap(gn)} ${que(s)} ${aux} ___` : `${cap(s)} ${aux} ___ ${gn}.`;
    const q = qcm('FO10', 'c' + before + gn + p + s, 'Quelle est la bonne écriture du participe passé ?', good, forms(p), before ? `Le COD « ${gn} » est placé avant le verbe : le participe s’accorde avec lui (${gg === 'f' ? 'féminin' : 'masculin'} ${n === 'p' ? 'pluriel' : 'singulier'}) : « ${good} ».` : `Le COD « ${gn} » est placé après le verbe : avec avoir, le participe ne s’accorde pas : « ${good} ».`, 'Cherche le COD : est-il avant ou après le verbe ?');
    q.visual = box(A.esc(phrase).replace('___', '<b style="letter-spacing:2px;color:#0f7f8c">_____</b>') + (before ? '…' : ''));
    return q;
  };
  const posQ = () => {
    const [gn, , , ps] = pick(COD), p = pick(ps), [s, aux] = pick(WHO), before = half();
    const it = COD.find((c) => c[0] === gn);
    const q = qcm('FO10', 'p' + before + gn + p + s, 'Dans cette phrase, faut-il accorder le participe passé avec le COD ?', before ? 'oui, le COD est avant le verbe' : 'non, le COD est après le verbe', ['oui, le COD est avant le verbe', 'non, le COD est après le verbe', 'on accorde toujours avec le sujet'], `Le COD est « ${gn} ». Il est ${before ? 'avant le verbe : on accorde' : 'après le verbe : on n’accorde pas'} (${before ? agree(p, it[1], it[2]) : p}).`, 'Avec avoir, on accorde seulement si le COD est placé avant.', { n: 3 });
    q.visual = box(A.esc(before ? `${cap(gn)} ${que(s)} ${aux} (${p})…` : `${cap(s)} ${aux} (${p}) ${gn}.`));
    return q;
  };
  A.GEN.FO10 = { main: (t) => mix([[t === 1 ? 2 : 1, posQ], [t === 1 ? 2 : 4, () => codQ(t)]]), defi: () => codQ(3) };
  L('FO10',
    [H('Une lettre en plus ?', '« Léa a mangé les pommes » mais « les pommes que Léa a mangées ». Pourquoi ce « es » ?'), H('Le secret du verbe avoir', 'Avec avoir, le participe passé attend de savoir de quoi on parle pour s’accorder.')],
    [
      H('Trouver le COD', 'Léa a mangé quoi ? Les pommes. « Les pommes » est le COD.'),
      H('Le COD est après : on n’accorde pas', '« Léa a mangé les pommes. » Quand on écrit « mangé », on ne sait pas encore ce qu’elle a mangé.'),
      H('Le COD est avant : on accorde', '« Les pommes que Léa a mangées. » On sait déjà qu’on parle des pommes : féminin pluriel, donc « -ées ».'),
      H('Jamais avec le sujet', 'Avec avoir, on n’accorde pas avec le sujet : « Elles ont mangé. » Avec être, si : « Elles sont parties. »'),
    ],
    H('Pour aller plus loin', 'On raconte que cette règle a été rapportée d’Italie par le poète Clément Marot, il y a presque 500 ans.')
  );

  /* ===================== FE3 : écrire un récit ===================== */
  // quatre étapes : début, problème, action, fin
  const REC = [
    ['Il était une fois un petit dragon qui vivait dans une grotte.', 'Un matin, il découvrit qu’il ne crachait plus de feu.', 'Il partit alors demander de l’aide à la vieille tortue.', 'Depuis ce jour, il cracha les plus belles flammes de la vallée.'],
    ['Chaque été, Nina passait ses vacances au bord de la mer.', 'Un jour, elle trouva une bouteille avec une carte à l’intérieur.', 'Elle suivit la carte et creusa longtemps dans le sable.', 'Enfin, elle rentra chez elle avec un vieux coffre plein de coquillages.'],
    ['Tom habitait une maison au bord de la forêt avec son chien Filou.', 'Soudain, un soir d’orage, Filou disparut.', 'Tom prit sa lampe et chercha son chien de sentier en sentier.', 'Finalement, il le retrouva endormi sous un grand chêne.'],
    ['Dans un village de montagne vivait une boulangère très gourmande.', 'Un beau jour, son four tomba en panne juste avant la fête.', 'Tous les voisins l’aidèrent à cuire le pain dans leurs cuisines.', 'La fête fut réussie et la boulangère offrit des brioches à tout le monde.'],
    ['Lina était la gardienne de but de l’équipe des Hérissons.', 'Mais le matin de la finale, ses gants avaient disparu.', 'Elle emprunta alors les gants de jardin de son grand-père.', 'À la fin du match, les Hérissons soulevèrent la coupe.'],
    ['Un robot nommé Boulon nettoyait la station spatiale depuis dix ans.', 'Tout à coup, une alarme retentit dans la station.', 'Boulon rampa dans un tuyau pour réparer la fuite.', 'Pour finir, le commandant lui donna une médaille.'],
  ];
  const STEP = ['le début : on présente le personnage et le lieu', 'le problème : quelque chose arrive', 'l’action : le personnage essaie de s’en sortir', 'la fin : le problème est réglé'];
  const stepQ = () => { const i = R(0, REC.length - 1), k = R(0, 3); return Object.assign(qcm('FE3', 's' + i + k, 'À quel moment du récit va cette phrase ?', STEP[k], STEP, `C’est ${STEP[k]}.`, 'Un récit : un début, un problème, des actions, une fin.', { keepOrder: STEP }), { visual: box(A.esc(REC[i][k])) }); };
  const nextQ = () => {
    const i = R(0, REC.length - 1), k = R(1, 3), bad = REC[i].filter((_, j) => j !== k && j !== k - 1), other = REC[(i + R(1, REC.length - 1)) % REC.length][k];
    return Object.assign(qcm('FE3', 'n' + i + k, 'Quelle phrase vient juste après ?', REC[i][k], [...bad, other], `Après ${STEP[k - 1].split(' :')[0]} vient ${STEP[k].split(' :')[0]}, avec le même personnage.`, 'La suite doit parler de la même histoire et arriver dans le bon ordre.'), { visual: box(A.esc(REC[i][k - 1])) });
  };
  const ordQ = () => {
    const i = R(0, REC.length - 1), p = shuffle([0, 1, 2, 3]), lab = (o) => o.map((k) => 'ABCD'[p.indexOf(k)]).join(' → '), good = lab([0, 1, 2, 3]);
    const bad = [[1, 0, 2, 3], [0, 2, 1, 3], [0, 1, 3, 2], [3, 1, 2, 0]].map(lab);
    return Object.assign(qcm('FE3', 'o' + i + p.join(''), 'Dans quel ordre faut-il mettre ces phrases pour raconter l’histoire ?', good, bad, `Début, problème, action, fin : ${good}.`, 'Cherche d’abord la phrase qui présente le personnage.'), { visual: box(p.map((k, j) => `<div style="text-align:left;margin:4px 0"><b>${'ABCD'[j]}.</b> ${A.esc(REC[i][k])}</div>`).join('')) });
  };
  const REP = [['Le renard sortit de son terrier.', '___ avait très faim.', 'Il', ['Elle', 'Ils', 'Le']], ['La sorcière ouvrit son grand livre.', '___ cherchait une formule.', 'Elle', ['Il', 'Elles', 'La']], ['Les pirates montèrent sur le bateau.', '___ hissèrent les voiles.', 'Ils', ['Il', 'Elles', 'Leur']], ['Les deux sœurs entrèrent dans la forêt.', '___ se tenaient par la main.', 'Elles', ['Ils', 'Elle', 'Les']], ['Le vieux capitaine regardait la mer.', '___ attendait la tempête.', 'Le marin', ['La marine', 'Les marins', 'Le poisson']]];
  const repQ = () => { const i = R(0, REP.length - 1), [a, b, gd, bd] = REP[i]; return Object.assign(qcm('FE3', 'r' + i, 'Quel mot évite de répéter le nom du personnage ?', gd, bd, `« ${b.replace('___', gd)} » : on comprend que l’on parle du même personnage, sans répéter.`, 'Le personnage est-il masculin ou féminin ? singulier ou pluriel ?'), { visual: box(A.esc(a + ' ' + b).replace('___', '<b style="letter-spacing:2px;color:#0f7f8c">_____</b>')) }); };
  const FE3 = [
    ['À quoi sert le brouillon ?', 'à chercher ses idées et à les mettre en ordre', ['à écrire le plus joliment possible', 'à dessiner pendant la leçon', 'à recopier le texte d’un autre'], 'On peut y barrer, ajouter, déplacer. On recopie au propre à la fin.'],
    ['Que présente-t-on au début d’un récit ?', 'le personnage, le lieu et le moment', ['la fin de l’histoire', 'la liste des fautes', 'le nom de l’imprimeur'], 'Qui ? Où ? Quand ? Le lecteur a besoin de le savoir pour entrer dans l’histoire.'],
    ['Quel mot annonce le mieux une surprise dans un récit ?', 'Soudain', ['D’habitude', 'Ensuite', 'Chaque jour'], '« Soudain », « tout à coup » : quelque chose d’inattendu arrive.'],
    ['Quel mot annonce le mieux la fin d’un récit ?', 'Finalement', ['D’abord', 'Il était une fois', 'Tout à coup'], '« Finalement », « enfin », « depuis ce jour » : l’histoire se termine.'],
    ['Quand commence-t-on un nouveau paragraphe ?', 'quand on passe à une nouvelle étape de l’histoire', ['après chaque mot', 'quand la page est finie', 'jamais'], 'Les paragraphes aident le lecteur à suivre les étapes.'],
    ['Que faut-il faire après avoir écrit son récit ?', 'le relire pour vérifier le sens, puis l’orthographe', ['le ranger sans le regarder', 'compter les lettres', 'effacer le début'], 'On relit plusieurs fois : une fois pour l’histoire, une fois pour les accords et la ponctuation.'],
    ['Ton histoire commence au passé : « Le roi marchait… » Quelle suite convient ?', 'Il vit une lumière.', ['Il voit une lumière.', 'Il verra une lumière.', 'Il va voir une lumière.'], 'On garde le même temps du récit du début à la fin : ici, le passé.'],
  ];
  A.GEN.FE3 = { main: (t) => mix(t === 1 ? [[2, stepQ], [2, nextQ], [2, () => pickFact('FE3', 'f', FE3)]] : [[1, stepQ], [2, nextQ], [3, ordQ], [1, repQ], [1, () => pickFact('FE3', 'f', FE3)]]), defi: ordQ };
  L('FE3',
    [H('Raconte-moi une histoire', 'Un dragon, une grotte, un matin bizarre… Il ne manque plus que toi pour raconter la suite !'), H('Le secret des bonnes histoires', 'Presque toutes les histoires suivent les mêmes quatre étapes. Lesquelles ?')],
    [
      H('Quatre étapes', 'Le début : qui, où, quand ? Le problème : quelque chose arrive. L’action : le personnage essaie de s’en sortir. La fin : le problème est réglé.'),
      H('Des mots pour guider', 'Il était une fois, un jour, soudain, alors, ensuite, enfin : ces petits mots disent au lecteur où il en est.'),
      H('Éviter les répétitions', 'Le renard sortit. Il avait faim. L’animal chercha une poule. « Il » et « l’animal » remplacent « le renard ».'),
      H('Brouillon et relecture', 'On note d’abord ses idées au brouillon. Puis on relit : l’histoire est-elle claire ? Les verbes sont-ils au bon temps ? Les accords sont-ils faits ?'),
    ],
    H('Pour aller plus loin', 'Prends une vraie feuille et invente ton récit en quatre phrases, une par étape. Lis-le ensuite à quelqu’un !')
  );

  /* ===================== Sciences : mélanges, puberté ===================== */
  addTo('sciences', [
    { code: 'ST17', domain: 'M', title: 'Les mélanges : les reconnaître, les séparer', short: 'Les mélanges', level: 'CM1', prereq: ['ST2'] },
    { code: 'ST18', domain: 'V', title: 'Grandir : la croissance et la puberté', short: 'Grandir, la puberté', level: 'CM1', prereq: [] },
  ]);
  const MEL = { 'homogène (on ne voit qu’une seule chose)': ['de l’eau salée bien remuée', 'de l’eau sucrée bien remuée', 'du sirop mélangé à de l’eau', 'du thé sans feuilles'], 'hétérogène (on distingue plusieurs choses)': ['de l’eau avec du sable', 'de l’eau avec de l’huile', 'une salade de fruits', 'de l’eau boueuse', 'du sable avec des cailloux', 'de la soupe avec des vermicelles'] };
  const melQ = () => sortQ('ST17', 'mel', MEL, (it) => `${cap(it)} : quel type de mélange est-ce ?`, (it, c) => `${cap(it)} : mélange ${c}.`, 'Peux-tu voir à l’œil nu les différentes choses mélangées ?', { keepOrder: true });
  const SEP = { 'le tamisage (avec un tamis)': ['du sable et des cailloux', 'de la farine et des noisettes', 'du riz et des haricots secs'], 'la filtration (avec un filtre)': ['de l’eau et du café moulu', 'de l’eau trouble et de fines poussières', 'du thé et de toutes petites feuilles'], 'la décantation (on laisse reposer)': ['de l’eau et des graviers qui tombent au fond', 'de l’eau et de la terre lourde qui se dépose'] };
  const sepQ = () => sortQ('ST17', 'sep', SEP, (it) => `Quelle technique convient le mieux pour séparer ${it} ?`, (it, c) => `Pour séparer ${it}, on utilise ${c}.`, 'Tamiser : trier des solides selon leur taille. Filtrer : retenir les grains d’un liquide. Décanter : laisser tomber au fond.', { keepOrder: true });
  const DISS = { 'il se dissout dans l’eau': ['le sel', 'le sucre'], 'il ne se dissout pas dans l’eau': ['le sable', 'le gravier', 'le riz cru', 'la craie', 'le poivre'] };
  const dissQ = () => sortQ('ST17', 'dis', DISS, (it) => `On met un peu de ce solide dans l’eau et on remue : ${it}. Que se passe-t-il ?`, (it, c) => `${cap(it)} : ${c}.`, 'Pense à ce que tu vois dans le verre après avoir remué.', { keepOrder: true });
  const ST17 = [
    ['On remue du sel dans l’eau et on ne le voit plus. Où est-il ?', 'il est toujours dans l’eau : il s’est dissous', ['il a disparu pour toujours', 'il s’est changé en eau', 'il s’est envolé'], 'La preuve : l’eau est salée. Le sel est là, en morceaux si petits qu’on ne les voit plus.'],
    ['Comment appelle-t-on un mélange où l’on voit une seule chose ?', 'un mélange homogène', ['un mélange hétérogène', 'un mélange solide', 'un mélange magique'], '« Homo » veut dire « pareil ».'],
    ['Comment appelle-t-on un mélange où l’on distingue plusieurs choses ?', 'un mélange hétérogène', ['un mélange homogène', 'un mélange liquide', 'un mélange pur'], '« Hétéro » veut dire « différent ».'],
    ['On ajoute sans arrêt du sel dans un verre d’eau. Que finit-il par se passer ?', 'le sel ne se dissout plus et reste au fond', ['le sel se dissout toujours', 'l’eau devient du sable', 'l’eau disparaît'], 'L’eau ne peut plus dissoudre de sel : on dit qu’elle est saturée.'],
    ['Que fait-on quand on décante de l’eau boueuse ?', 'on la laisse reposer pour que la terre tombe au fond', ['on la fait bouillir', 'on la remue très vite', 'on ajoute du sel'], 'Ensuite, on verse doucement l’eau du dessus.'],
    ['Que retient un filtre à café ?', 'les grains de café', ['l’eau', 'la couleur du café', 'la chaleur'], 'Le liquide passe par les trous minuscules, les grains sont trop gros.'],
    ['L’eau filtrée est claire. Peut-on forcément la boire ?', 'non, elle peut encore contenir des microbes ou des produits dissous', ['oui, toujours', 'oui, si elle est froide', 'oui, si elle ne sent rien'], 'Un filtre simple n’arrête ni les microbes ni ce qui est dissous.'],
    ['Peut-on séparer le sel et l’eau avec un filtre à café ?', 'non, le sel dissous passe à travers', ['oui, le sel reste dans le filtre', 'oui, mais seulement l’hiver', 'oui, si on verse lentement'], 'Le sel dissous est bien trop petit pour être retenu.'],
    ['À quoi sert un tamis ?', 'à trier des solides selon leur taille', ['à chauffer un liquide', 'à peser un objet', 'à dissoudre du sucre'], 'Les petits grains passent, les gros restent.'],
  ];
  const factGen = (code, facts, extra, easy) => ({ main: (t) => mix([[4, () => pickFact(code, 'f', t === 1 ? facts.slice(0, easy) : facts)], ...extra.map(([w, f]) => [w, f])]), defi: () => mix([[3, () => pickFact(code, 'f', facts.slice(easy - 3))], ...extra.map(([w, f]) => [w, f])]) });
  A.GEN.ST17 = factGen('ST17', ST17, [[2, melQ], [1.5, sepQ], [1.5, dissQ]], 6);
  L('ST17',
    [H('Le sel invisible', 'Mets du sel dans l’eau et remue : plus rien ! A-t-il vraiment disparu ?'), H('Le tri des chercheurs d’or', 'Comment séparer de minuscules paillettes d’or du sable de la rivière ?')],
    [
      H('Deux sortes de mélanges', 'Homogène : on ne voit qu’une seule chose (eau salée). Hétérogène : on distingue plusieurs choses (eau et sable, eau et huile).'),
      H('Se dissoudre', 'Le sel et le sucre se dissolvent dans l’eau : on ne les voit plus, mais ils sont toujours là. Le sable, lui, ne se dissout pas.'),
      H('Trop, c’est trop', 'Si on ajoute beaucoup de sel, il finit par ne plus se dissoudre et reste au fond du verre.'),
      H('Séparer', 'Tamiser : trier des solides selon leur taille. Décanter : laisser reposer pour que le lourd tombe au fond. Filtrer : retenir les petits grains avec un filtre.'),
    ],
    H('Pour aller plus loin', 'Essaie avec un adulte : un verre d’eau, du sel, du sable, de l’huile. Quels mélanges sont homogènes ?')
  );

  const PUB = { 'plutôt chez les garçons': ['les épaules s’élargissent', 'la voix devient beaucoup plus grave', 'la barbe commence à pousser'], 'plutôt chez les filles': ['les seins se développent', 'les hanches s’élargissent'], 'chez les filles et les garçons': ['on grandit très vite', 'des poils poussent sous les bras', 'on transpire davantage', 'des boutons peuvent apparaître sur le visage'] };
  const pubQ = () => sortQ('ST18', 'pub', PUB, (it) => `À la puberté, ${it}. Chez qui ?`, (it, c) => `À la puberté, ${it} : c’est un changement que l’on observe ${c}.`, 'Certains changements arrivent chez tout le monde.', { keepOrder: true });
  const tailleQ = () => {
    const a = R(120, 135), d = [R(5, 6), R(5, 7), R(8, 10)], who = pick(ML.PRENOMS), t = [a, a + d[0], a + d[0] + d[1], a + d[0] + d[1] + d[2]], k = R(0, 2);
    return ML.qn(fp('ST18', 't', who, a, d.join(), k), `${who} mesure ${t[0]} cm à 9 ans, ${t[1]} cm à 10 ans, ${t[2]} cm à 11 ans et ${t[3]} cm à 12 ans. De combien de centimètres grandit ${who} entre ${9 + k} et ${10 + k} ans ?`, d[k], `${t[k + 1]} − ${t[k]} = ${d[k]} cm.${k === 2 ? ' La croissance accélère : c’est souvent le signe de la puberté.' : ''}`, 'Soustrais les deux tailles.', { unit: 'cm' });
  };
  const ST18 = [
    ['Qu’est-ce que la puberté ?', 'la période où le corps d’un enfant devient peu à peu un corps d’adulte', ['une maladie', 'un sport', 'la naissance d’un bébé'], 'C’est normal et cela arrive à tout le monde.'],
    ['La puberté commence-t-elle au même âge pour tout le monde ?', 'non, chacun a son propre rythme', ['oui, le jour des 10 ans', 'oui, à l’entrée au collège', 'oui, en même temps que ses copains'], 'Elle commence le plus souvent entre 8 et 13 ans chez les filles, entre 9 et 14 ans chez les garçons.'],
    ['Que devient la taille au moment de la puberté ?', 'elle augmente plus vite qu’avant', ['elle diminue', 'elle ne change plus', 'elle change chaque nuit de 10 cm'], 'On parle de poussée de croissance. La masse du corps augmente aussi.'],
    ['Un camarade grandit plus tard que les autres. Que peut-on en penser ?', 'c’est normal, chacun grandit à son rythme', ['il est malade', 'il ne grandira jamais', 'il ne mange que des bonbons'], 'On ne se moque jamais du corps des autres : chacun est différent.'],
    ['Qu’est-ce que la mue de la voix ?', 'la voix devient plus grave', ['on perd la voix pour toujours', 'on change de langue', 'on chante plus fort'], 'Elle est très nette chez les garçons, plus discrète chez les filles.'],
    ['À qui peut-on parler de ses questions sur la puberté ?', 'à un adulte de confiance : parent, médecin, infirmière scolaire', ['à personne, c’est interdit', 'à un inconnu sur Internet', 'seulement à son chien'], 'Toutes les questions sont permises. Un adulte de confiance peut y répondre.'],
    ['Pourquoi faut-il se laver davantage à la puberté ?', 'parce qu’on transpire plus', ['parce que la peau change de couleur', 'pour grandir plus vite', 'pour arrêter la puberté'], 'La transpiration change et peut sentir plus fort. Une douche chaque jour suffit.'],
    ['Qu’est-ce qui aide le corps à bien grandir ?', 'bien dormir, bien manger, bouger', ['regarder des écrans la nuit', 'sauter le petit déjeuner', 'rester assis toute la journée'], 'Le corps grandit surtout pendant le sommeil.'],
    ['Que montre une courbe de croissance ?', 'comment la taille ou la masse change avec l’âge', ['la température de la journée', 'les notes de l’école', 'la vitesse d’une voiture'], 'Le médecin la remplit dans le carnet de santé.'],
  ];
  A.GEN.ST18 = factGen('ST18', ST18, [[2, pubQ], [2, tailleQ]], 6);
  L('ST18',
    [H('Tes vêtements rétrécissent ?', 'Non, c’est toi qui grandis ! Et bientôt, tu grandiras encore plus vite.'), H('Le corps change', 'Un jour, la voix, la taille et la silhouette changent. Que se passe-t-il ?')],
    [
      H('La puberté', 'C’est la période où le corps d’un enfant devient peu à peu un corps d’adulte. C’est normal et cela arrive à tout le monde.'),
      H('Ce qui change', 'Chez tout le monde : on grandit vite, des poils poussent, on transpire plus. Chez les garçons : les épaules s’élargissent, la voix devient grave. Chez les filles : les seins se développent, les hanches s’élargissent.'),
      H('Chacun son rythme', 'Elle commence souvent entre 8 et 13 ans chez les filles, entre 9 et 14 ans chez les garçons. Être en avance ou en retard sur ses copains n’est pas un problème.'),
      H('Suivre sa croissance', 'Dans ton carnet de santé, une courbe montre ta taille à chaque âge. Quand la courbe monte plus vite, c’est la poussée de croissance.'),
    ],
    H('Pour aller plus loin', 'Demande à regarder ta courbe dans ton carnet de santé : de combien de centimètres as-tu grandi depuis l’année dernière ?')
  );

  /* ===================== Rangement : dans chaque matière, les notions suivent l'ordre des classes ===================== */
  for (const s of A.SUBJECTS) if (!s.spec && s.notions) s.notions = s.notions.map((n, i) => [n, i]).sort((a, b) => A.levelIndex(a[0].level) - A.levelIndex(b[0].level) || a[1] - b[1]).map((x) => x[0]);
})(typeof window !== 'undefined' ? window : globalThis);
