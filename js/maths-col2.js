/* Maths, vague 2 (collège, 6e à 3e) : Géométrie et Algèbre. */
(function (g) {
  const A = g.A;
  const { R, pick, shuffle, num } = A;
  const ML = A.ML;
  const { f } = ML;
  const rd = (x, k = 6) => ML.r(x, k);
  const neg = { neg: true };
  const nz = (a, b) => {
    let x = R(a, b);
    while (x === 0) x = R(a, b);
    return x;
  };
  const LET = 'ABCDEFGHIJKLMNOPRSTUVWXYZ';
  const letters = (k) => shuffle(LET.split('')).slice(0, k);
  const sgn = (x) => (x < 0 ? `(${f(x)})` : f(x));
  // écriture d'une expression : [[coef, 'x²'], [coef, 'x'], [coef, '']]
  const expr = (terms) => {
    let s = '';
    for (const [c, v] of terms) {
      if (c === 0) continue;
      const a = Math.abs(c);
      const body = v ? (a === 1 ? v : f(a) + v) : f(a);
      s += s ? (c < 0 ? ' − ' : ' + ') + body : (c < 0 ? '−' : '') + body;
    }
    return s || '0';
  };
  const lin = (a, b, v = 'x') => expr([[a, v], [b, '']]);
  const tolAccept = (val, tol) => (r) => Math.abs(num(r) - val) <= tol + 1e-9;

  /* ===================== Géométrie (collège) ===================== */
  const triSVG = (labels, marks = {}) => {
    const [P, Q, S] = labels;
    const pts = [[40, 170], [300, 170], [marks.right ? 40 : R(90, 230), 40]];
    let s = `<polygon points="${pts.map((p) => p.join(',')).join(' ')}" fill="color-mix(in srgb,var(--geo) 15%,transparent)" stroke="var(--geo)" stroke-width="3.5" stroke-linejoin="round"/>`;
    if (marks.right) s += `<path d="M40 150 h20 v20" fill="none" stroke="var(--coral)" stroke-width="2.5"/>`;
    s += `<text x="26" y="190" font-size="17" font-weight="800" fill="currentColor">${P}</text><text x="304" y="190" font-size="17" font-weight="800" fill="currentColor">${Q}</text><text x="${pts[2][0] - 6}" y="30" font-size="17" font-weight="800" fill="currentColor">${S}</text>`;
    if (marks.sides) {
      const mid = (i, j, dx, dy, t) => `<text x="${(pts[i][0] + pts[j][0]) / 2 + dx}" y="${(pts[i][1] + pts[j][1]) / 2 + dy}" text-anchor="middle" font-size="15" font-weight="700" fill="var(--coral)">${t}</text>`;
      const [a, b, c] = marks.sides;
      if (a) s += mid(0, 1, 0, 22, a);
      if (b) s += mid(0, 2, -22, 0, b);
      if (c) s += mid(1, 2, 26, -4, c);
    }
    return `<svg viewBox="0 0 340 200" width="100%" style="max-width:360px" role="img" aria-label="triangle">${s}</svg>`;
  };

  ML.add(
    { code: 'G11', domain: 'G', title: 'Somme des angles, inégalité triangulaire', short: 'Angles du triangle', level: '5e', prereq: ['G6', 'M14'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['troisieme', 'equi'] : tier === 2 ? ['troisieme', 'iso', 'construct'] : ['iso2', 'construct', 'quadri', 'exterieur']);
        if (t === 'troisieme') {
          const a = R(20, 120),
            b = R(10, 160 - a);
          return ML.qn(ML.fp('G11', t, a, b), `Dans un triangle, deux angles mesurent ${a}° et ${b}°. Combien mesure le troisième ?`, 180 - a - b, `180 − ${a} − ${b} = ${180 - a - b}°.`, 'La somme des angles d’un triangle fait toujours 180°.', { unit: '°' });
        }
        if (t === 'equi') {
          const a = R(10, 80);
          return ML.qn(ML.fp('G11', t, a), `Un triangle rectangle a un angle de ${a}°. Combien mesure son troisième angle ?`, 90 - a, `180 − 90 − ${a} = ${90 - a}°.`, 'N’oublie pas l’angle droit (90°).', { unit: '°' });
        }
        if (t === 'iso') {
          const top = R(10, 160);
          if (top % 2) return this.main(tier);
          return ML.qn(ML.fp('G11', t, top), `Un triangle isocèle a un angle au sommet de ${top}°. Combien mesure chacun des deux angles à la base ?`, (180 - top) / 2, `Les deux angles à la base sont égaux : (180 − ${top}) ÷ 2 = ${(180 - top) / 2}°.`, 'Dans un triangle isocèle, les deux angles à la base sont égaux.', { unit: '°' });
        }
        if (t === 'iso2') {
          const b = R(10, 89);
          return ML.qn(ML.fp('G11', t, b), `Un triangle isocèle a un angle à la base de ${b}°. Combien mesure l’angle au sommet ?`, 180 - 2 * b, `180 − 2 × ${b} = ${180 - 2 * b}°.`, 'Les deux angles à la base sont égaux.', { unit: '°' });
        }
        if (t === 'construct') {
          const a = R(2, 15),
            b = R(2, 15),
            kind = pick(['oui', 'non', 'plat']);
          const c = kind === 'oui' ? R(Math.abs(a - b) + 1, a + b - 1) : kind === 'plat' ? a + b : a + b + R(1, 6);
          const right = c < a + b ? 'oui' : c === a + b ? 'non, les points sont alignés' : 'non, impossible';
          return ML.qc(ML.fp('G11', t, a, b, c), `Peut-on construire un triangle de côtés ${a} cm, ${b} cm et ${c} cm ?`, right, ['oui', 'non, les points sont alignés', 'non, impossible'], `Le plus grand côté doit être plus petit que la somme des deux autres. ${Math.max(a, b, c)} ${c < a + b ? '<' : c === a + b ? '=' : '>'} ${a + b + c - Math.max(a, b, c)}.`, 'Compare le plus grand côté à la somme des deux autres.');
        }
        if (t === 'quadri') {
          const a = R(50, 130),
            b = R(50, 130),
            c = R(40, 300 - a - b);
          if (360 - a - b - c <= 0 || 360 - a - b - c >= 180) return this.main(tier);
          return ML.qn(ML.fp('G11', t, a, b, c), `Un quadrilatère a trois angles de ${a}°, ${b}° et ${c}°. Combien mesure le quatrième ? (Un quadrilatère se coupe en 2 triangles.)`, 360 - a - b - c, `2 triangles : 2 × 180 = 360°. 360 − ${a} − ${b} − ${c} = ${360 - a - b - c}°.`, 'La somme des angles d’un quadrilatère est 360°.', { unit: '°' });
        }
        const a = R(20, 80),
          b = R(20, 80);
        return ML.qn(ML.fp('G11', t, a, b), `Dans un triangle ABC, Â = ${a}° et B̂ = ${b}°. On prolonge le côté [BC] au-delà de C. Quel angle fait ce prolongement avec [CA] ?`, a + b, `Ĉ = 180 − ${a} − ${b} = ${180 - a - b}°, et l’angle extérieur vaut 180 − ${180 - a - b} = ${a + b}°.`, 'Calcule Ĉ, puis l’angle qui forme avec lui un angle plat.', { unit: '°' });
      },
      defi() {
        const n = R(5, 12);
        return ML.qn(ML.fp('G11d', n), `Quelle est la somme des angles d’un polygone à ${n} côtés ? (On le découpe en triangles depuis un sommet.)`, (n - 2) * 180, `Depuis un sommet, on forme ${n - 2} triangles : ${n - 2} × 180 = ${(n - 2) * 180}°.`, 'Combien de triangles depuis un sommet ? Essaie avec un carré (2) et un pentagone (3).', { unit: '°' });
      },
    },
    ML.lesson(
      [['Le pliage', 'Découpe un triangle, déchire ses trois coins et colle-les côte à côte : ils forment toujours un angle plat !'], ['Les spaghettis', 'Avec des spaghettis de 3, 4 et 10 cm, essaie de faire un triangle… impossible !']],
      [['180°', 'La somme des trois angles d’un triangle vaut toujours 180°.', triSVG(['A', 'B', 'C'])], ['Cas particuliers', 'Équilatéral : 3 angles de 60°. Isocèle : 2 angles égaux à la base. Rectangle : les deux angles aigus font 90° ensemble.'], ['L’inégalité triangulaire', 'Chaque côté est plus petit que la somme des deux autres. Sinon, pas de triangle.']],
      'Sur une sphère, la somme des angles d’un triangle dépasse 180° ! Trace un triangle du pôle Nord à l’équateur : il peut avoir trois angles droits.'
    )
  );

  const gridPts = (pts, center) => {
    const s0 = 22,
      N = 12;
    let s = '';
    for (let i = 0; i <= N; i++) s += `<line x1="${10 + i * s0}" y1="10" x2="${10 + i * s0}" y2="${10 + N * s0}" stroke="currentColor" stroke-width="0.6" opacity=".3"/><line x1="10" y1="${10 + i * s0}" x2="${10 + N * s0}" y2="${10 + i * s0}" stroke="currentColor" stroke-width="0.6" opacity=".3"/>`;
    s += `<line x1="${10 + 6 * s0}" y1="10" x2="${10 + 6 * s0}" y2="${10 + N * s0}" stroke="currentColor" stroke-width="2"/><line x1="10" y1="${10 + 6 * s0}" x2="${10 + N * s0}" y2="${10 + 6 * s0}" stroke="currentColor" stroke-width="2"/>`;
    const X = (x) => 10 + (x + 6) * s0,
      Y = (y) => 10 + (6 - y) * s0;
    for (let i = -6; i <= 6; i += 2) if (i) s += `<text x="${X(i)}" y="${Y(0) + 16}" text-anchor="middle" font-size="11" fill="currentColor">${f(i)}</text><text x="${X(0) - 8}" y="${Y(i) + 4}" text-anchor="end" font-size="11" fill="currentColor">${f(i)}</text>`;
    for (const [x, y, n, col] of pts) s += `<circle cx="${X(x)}" cy="${Y(y)}" r="5" fill="${col || 'var(--coral)'}"/><text x="${X(x) + 8}" y="${Y(y) - 6}" font-size="15" font-weight="800" fill="currentColor">${n}</text>`;
    if (center) s += `<circle cx="${X(center[0])}" cy="${Y(center[1])}" r="5" fill="var(--geo)"/><text x="${X(center[0]) + 8}" y="${Y(center[1]) + 16}" font-size="15" font-weight="800" fill="var(--geo)">${center[2]}</text>`;
    return `<svg viewBox="0 0 ${N * s0 + 20} ${N * s0 + 20}" width="100%" style="max-width:300px" role="img" aria-label="repère">${s}</svg>`;
  };
  ML.add(
    { code: 'G12', domain: 'G', title: 'Symétrie centrale, parallélogrammes', short: 'Symétrie centrale', level: '5e', prereq: ['G7', 'G2'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['origine', 'vf'] : tier === 2 ? ['origine', 'centre', 'para'] : ['centre', 'para', 'paraAngle', 'vf']);
        if (t === 'origine' || t === 'centre') {
          const cx = t === 'origine' ? 0 : R(-2, 2),
            cy = t === 'origine' ? 0 : R(-2, 2);
          let x = R(-5, 5),
            y = R(-5, 5);
          const sx = 2 * cx - x,
            sy = 2 * cy - y;
          if (Math.abs(sx) > 6 || Math.abs(sy) > 6 || (x === cx && y === cy)) return this.main(tier);
          const [P, O] = letters(2);
          return ML.qm(ML.fp('G12', t, cx, cy, x, y), `Quelles sont les coordonnées du symétrique de ${P}(${f(x)} ; ${f(y)}) par rapport au point ${t === 'origine' ? "O, l’origine" : `${O}(${f(cx)} ; ${f(cy)})`} ?`, [{ label: 'abscisse', answer: sx }, { label: 'ordonnée', answer: sy }], `Le centre est le milieu de [${P}${P}'] : ${P}'(${f(sx)} ; ${f(sy)}).`, 'Le centre est exactement au milieu entre le point et son symétrique : fais le même déplacement de l’autre côté.', { visual: gridPts([[x, y, P]], [cx, cy, t === 'origine' ? 'O' : O]), ...neg });
        }
        if (t === 'para') {
          const a = R(3, 15),
            b = R(2, 12),
            k = pick(['cote', 'perim', 'diag']);
          if (k === 'cote') return ML.qn(ML.fp('G12', t, k, a, b), `ABCD est un parallélogramme avec AB = ${a} cm et BC = ${b} cm. Combien mesure CD ?`, a, `Les côtés opposés d’un parallélogramme ont la même longueur : CD = AB = ${a} cm.`, 'Côtés opposés : même longueur.', { unit: 'cm' });
          if (k === 'perim') return ML.qn(ML.fp('G12', t, k, a, b), `ABCD est un parallélogramme avec AB = ${a} cm et BC = ${b} cm. Quel est son périmètre ?`, 2 * (a + b), `2 × (${a} + ${b}) = ${2 * (a + b)} cm.`, 'Côtés opposés de même longueur.', { unit: 'cm' });
          return ML.qn(ML.fp('G12', t, k, a), `Les diagonales du parallélogramme ABCD se coupent en O, et AC = ${2 * a} cm. Combien mesure AO ?`, a, `Les diagonales se coupent en leur milieu : AO = ${2 * a} ÷ 2 = ${a} cm.`, 'O est le centre de symétrie du parallélogramme.', { unit: 'cm' });
        }
        if (t === 'paraAngle') {
          const a = R(30, 150);
          const k = pick(['oppose', 'consec']);
          return ML.qn(ML.fp('G12', t, a, k), `Dans le parallélogramme ABCD, Â = ${a}°. Combien mesure ${k === 'oppose' ? 'Ĉ' : 'B̂'} ?`, k === 'oppose' ? a : 180 - a, k === 'oppose' ? `Angles opposés égaux : Ĉ = ${a}°.` : `Deux angles consécutifs font 180° : B̂ = ${180 - a}°.`, 'Angles opposés : égaux. Angles consécutifs : somme 180°.', { unit: '°' });
        }
        const [k, truth, why] = pick([
          ['La symétrie centrale conserve les longueurs.', true, 'La figure est simplement retournée d’un demi-tour.'],
          ['Le symétrique d’une droite par symétrie centrale est une droite parallèle.', true, 'Un demi-tour garde la direction.'],
          ['Un parallélogramme a toujours un axe de symétrie.', false, 'Il a un centre de symétrie, mais pas forcément d’axe.'],
          ['Les diagonales d’un parallélogramme se coupent en leur milieu.', true, 'C’est sa propriété caractéristique.'],
          ['Un rectangle est un parallélogramme.', true, 'Ses côtés opposés sont parallèles.'],
          ['Les diagonales d’un parallélogramme sont toujours de même longueur.', false, 'Seulement pour le rectangle.'],
          ['La symétrie centrale, c’est faire un demi-tour autour du centre.', true, 'Une rotation de 180°.'],
        ]);
        return ML.vf(ML.fp('G12', t, k), k, truth, `${truth ? 'Vrai' : 'Faux'}. ${why}`, 'Pense au demi-tour.');
      },
      defi() {
        const [x, y] = [R(-5, 5), R(-5, 5)],
          [a, b] = [R(-3, 3), R(-3, 3)],
          [c, d] = [R(-3, 3), R(-3, 3)];
        const x1 = 2 * a - x,
          y1 = 2 * b - y,
          x2 = 2 * c - x1,
          y2 = 2 * d - y1;
        return ML.qm(ML.fp('G12d', x, y, a, b, c, d), `M(${f(x)} ; ${f(y)}). On prend son symétrique par rapport à I(${f(a)} ; ${f(b)}), puis le symétrique du résultat par rapport à J(${f(c)} ; ${f(d)}). Coordonnées du point final ?`, [{ label: 'abscisse', answer: x2 }, { label: 'ordonnée', answer: y2 }], `Après I : (${f(x1)} ; ${f(y1)}). Après J : (${f(x2)} ; ${f(y2)}).`, 'Symétrique de (x ; y) par rapport à (a ; b) : (2a − x ; 2b − y).', neg);
      },
    },
    ML.lesson(
      [['Les cartes à jouer', 'Les figures d’une carte à jouer sont pareilles à l’endroit et à l’envers : elles ont un centre de symétrie.'], ['Le moulin', 'Fais faire un demi-tour à une hélice : elle retombe sur elle-même.']],
      [['Symétrie centrale', 'Le symétrique de M par rapport à O est M′ tel que O est le milieu de [MM′]. C’est un demi-tour.'], ['Propriétés', 'Elle conserve longueurs, angles, aires ; une droite devient une droite parallèle.'], ['Le parallélogramme', 'Côtés opposés parallèles et de même longueur ; diagonales qui se coupent en leur milieu ; angles opposés égaux.']],
      'Les lettres N, S et Z ont un centre de symétrie : retourne ta feuille, elles se lisent pareil !'
    )
  );

  const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]];
  const triple = () => {
    const [a, b, c] = pick(TRIPLES),
      k = c > 20 ? 1 : R(1, 4);
    return [a * k, b * k, c * k];
  };
  ML.add(
    { code: 'G13', domain: 'G', title: 'Théorème de Pythagore', short: 'Pythagore', level: '4e', prereq: ['G11', 'N12'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['hyp', 'nomhyp'] : tier === 2 ? ['hyp', 'cote', 'recip'] : ['hypDec', 'cote', 'recip', 'echelle']);
        const [P, Q, S] = letters(3);
        if (t === 'nomhyp') return ML.qc(ML.fp('G13', t, P, Q, S), `Le triangle ${P}${Q}${S} est rectangle en ${P}. Quel est son hypoténuse ?`, `[${Q}${S}]`, [`[${P}${Q}]`, `[${P}${S}]`, `[${Q}${S}]`], `L’hypoténuse est le côté opposé à l’angle droit : [${Q}${S}].`, 'C’est le plus grand côté, en face de l’angle droit.', { visual: triSVG([P, Q, S], { right: true }) });
        if (t === 'hyp') {
          const [a, b, c] = triple();
          return ML.qn(ML.fp('G13', t, a, b, P), `${P}${Q}${S} est rectangle en ${P}, avec ${P}${Q} = ${b} cm et ${P}${S} = ${a} cm. Calcule ${Q}${S}.`, c, `${Q}${S}² = ${b}² + ${a}² = ${b * b} + ${a * a} = ${c * c}, donc ${Q}${S} = √${c * c} = ${c} cm.`, 'Hypoténuse² = somme des carrés des deux autres côtés.', { unit: 'cm', visual: triSVG([P, Q, S], { right: true, sides: [b, a, '?'] }), diagnose: (r) => (num(r) === a + b ? { key: 'somme', msg: 'On n’additionne pas les longueurs : on additionne leurs carrés, puis on prend la racine.' } : null) });
        }
        if (t === 'cote') {
          const [a, b, c] = triple();
          return ML.qn(ML.fp('G13', t, a, b, P), `${P}${Q}${S} est rectangle en ${P}, avec ${Q}${S} = ${c} cm et ${P}${Q} = ${b} cm. Calcule ${P}${S}.`, a, `${P}${S}² = ${c}² − ${b}² = ${c * c} − ${b * b} = ${a * a}, donc ${P}${S} = ${a} cm.`, 'Ici on cherche un petit côté : on soustrait.', { unit: 'cm', visual: triSVG([P, Q, S], { right: true, sides: [b, '?', c] }) });
        }
        if (t === 'hypDec') {
          const a = R(2, 12),
            b = R(2, 12);
          const c = Math.sqrt(a * a + b * b);
          if (Number.isInteger(c)) return this.main(tier);
          return ML.qn(ML.fp('G13', t, a, b), `Un triangle rectangle a des côtés de l’angle droit de ${a} cm et ${b} cm. Combien mesure l’hypoténuse, arrondie au dixième ?`, rd(c, 1), `√(${a * a} + ${b * b}) = √${a * a + b * b} ≈ ${f(rd(c, 1))} cm.`, 'Calcule la somme des carrés, puis encadre sa racine.', { unit: 'cm', accept: tolAccept(c, 0.06) });
        }
        if (t === 'recip') {
          const ok = A.chance(0.5);
          let [a, b, c] = triple();
          if (!ok) c += pick([-1, 1]);
          return ML.qc(ML.fp('G13', t, a, b, c), `Un triangle a des côtés de ${a}, ${b} et ${c} cm. Est-il rectangle ?`, ok ? 'oui' : 'non', ['oui', 'non'], `${c}² = ${c * c} et ${a}² + ${b}² = ${a * a + b * b}. ${ok ? 'Égalité : il est rectangle.' : 'Pas d’égalité : il n’est pas rectangle.'}`, 'Compare le carré du plus grand côté à la somme des carrés des deux autres.');
        }
        const [a, b, c] = triple();
        return ML.qn(ML.fp('G13', t, a, b), `Une échelle de ${c} dm est posée contre un mur. Son pied est à ${a} dm du mur. À quelle hauteur touche-t-elle le mur ?`, b, `${c}² − ${a}² = ${c * c - a * a} = ${b}², donc ${b} dm.`, 'L’échelle est l’hypoténuse.', { unit: 'dm' });
      },
      defi() {
        const L = R(2, 9) * 3,
          l = R(2, 9) * 4;
        const d = Math.sqrt(L * L + l * l);
        return ML.qn(ML.fp('G13d', L, l), `Un écran rectangulaire mesure ${L} cm sur ${l} cm. Combien mesure sa diagonale (au dixième près) ?`, rd(d, 1), `√(${L}² + ${l}²) = √${L * L + l * l} ≈ ${f(rd(d, 1))} cm.`, 'La diagonale coupe le rectangle en deux triangles rectangles.', { unit: 'cm', accept: tolAccept(d, 0.06) });
      },
    },
    ML.lesson(
      [['La corde à nœuds', 'Les Égyptiens fabriquaient des angles droits avec une corde de 3, 4 et 5 nœuds.'], ['Les télévisions', 'La taille d’un écran se mesure sur sa diagonale : Pythagore permet de la calculer.']],
      [['Le théorème', 'Dans un triangle rectangle, hypoténuse² = somme des carrés des deux autres côtés.', triSVG(['A', 'B', 'C'], { right: true, sides: ['4', '3', '5'] })], ['Exemple', '3² + 4² = 9 + 16 = 25 = 5². L’hypoténuse mesure 5.'], ['La réciproque', 'Si le carré du plus grand côté est égal à la somme des carrés des deux autres, le triangle est rectangle.']],
      'Il existe plus de 300 démonstrations différentes du théorème de Pythagore, dont une écrite par un président des États-Unis, James Garfield, en 1876.'
    )
  );

  ML.add(
    { code: 'G14', domain: 'G', title: 'Translations, rotations, homothéties', short: 'Transformations', level: '3e', prereq: ['G12'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['quelle', 'trans'] : tier === 2 ? ['trans', 'homLong', 'quelle', 'rot'] : ['homLong', 'homAire', 'homNeg', 'rot']);
        if (t === 'quelle') {
          const [desc, right] = pick([['On fait glisser la figure de 3 carreaux vers la droite, sans la tourner.', 'une translation'], ['On fait tourner la figure d’un quart de tour autour d’un point.', 'une rotation'], ['On agrandit la figure 2 fois depuis un point.', 'une homothétie'], ['On retourne la figure comme dans un miroir.', 'une symétrie axiale'], ['On fait faire un demi-tour à la figure autour d’un point.', 'une symétrie centrale'], ['L’ascenseur monte de 3 étages.', 'une translation'], ['Les aiguilles d’une horloge avancent.', 'une rotation'], ['On photocopie un dessin en réduction à 50 %.', 'une homothétie']]);
          return ML.qc(ML.fp('G14', t, desc), `Quelle transformation ? ${desc}`, right, ['une translation', 'une rotation', 'une homothétie', 'une symétrie axiale', 'une symétrie centrale'], `C’est ${right}.`, 'Glisser = translation ; tourner = rotation ; agrandir/réduire = homothétie.');
        }
        if (t === 'trans') {
          const x = R(-5, 5),
            y = R(-5, 5),
            dx = nz(-4, 4),
            dy = nz(-4, 4);
          return ML.qm(ML.fp('G14', t, x, y, dx, dy), `Une translation déplace A(${f(x)} ; ${f(y)}) en B(${f(x + dx)} ; ${f(y + dy)}). Où arrive C(${f(-y)} ; ${f(x)}) ?`, [{ label: 'abscisse', answer: -y + dx }, { label: 'ordonnée', answer: x + dy }], `Le déplacement est (${dx > 0 ? '+' : ''}${f(dx)} ; ${dy > 0 ? '+' : ''}${f(dy)}) : C devient (${f(-y + dx)} ; ${f(x + dy)}).`, 'Calcule le déplacement de A vers B, puis applique-le à C.', neg);
        }
        if (t === 'rot') {
          const k = pick([90, 180, 270, 360, 120, 60, 45]),
            h = pick([1, 2, 3, 4, 6, 12]);
          if (t === 'rot' && A.chance(0.5)) return ML.qn(ML.fp('G14', t, 'min', h), `De combien de degrés tourne la grande aiguille en ${h * 5} minutes ?`, h * 30, `Un tour (360°) en 60 min, donc 6° par minute : ${h * 5} × 6 = ${h * 30}°.`, 'La grande aiguille fait un tour complet en une heure.', { unit: '°' });
          return ML.qn(ML.fp('G14', t, k), `Une figure a un « centre de rotation » : elle retombe sur elle-même après une rotation de ${k}°. Combien de fois retombe-t-elle sur elle-même en un tour complet ?`, 360 / k, `360 ÷ ${k} = ${360 / k}.`, 'Un tour complet fait 360°.');
        }
        const k = pick([2, 3, 4, 0.5, 1.5, 2.5]),
          L = R(2, 12) * 2;
        if (t === 'homLong') return ML.qn(ML.fp('G14', t, k, L), `Une homothétie de rapport ${f(k)} transforme un segment de ${L} cm. Quelle est la longueur de l’image ?`, rd(k * L), `${L} × ${f(k)} = ${f(rd(k * L))} cm.`, 'Les longueurs sont multipliées par le rapport.', { unit: 'cm' });
        if (t === 'homNeg') {
          const kk = -pick([1, 2, 3]),
            x = nz(-3, 3);
          return ML.qn(ML.fp('G14', t, kk, x), `Homothétie de centre O (origine) et de rapport ${f(kk)}. Le point A a pour abscisse ${f(x)} (sur l’axe horizontal). Quelle est l’abscisse de son image ?`, kk * x, `${f(x)} × ${sgn(kk)} = ${f(kk * x)}. Un rapport négatif fait passer de l’autre côté du centre.`, 'Multiplie les coordonnées par le rapport.', neg);
        }
        const S = R(2, 20);
        return ML.qn(ML.fp('G14', t, k, S), `Une figure d’aire ${S} cm² est agrandie par une homothétie de rapport ${f(k)}. Quelle est l’aire de l’image ?`, rd(k * k * S), `Les aires sont multipliées par ${f(k)}² = ${f(k * k)} : ${S} × ${f(k * k)} = ${f(rd(k * k * S))} cm².`, 'Les longueurs sont multipliées par k, les aires par k².', { unit: 'cm²', diagnose: (r) => (Math.abs(num(r) - k * S) < 1e-9 ? { key: 'k2', msg: 'Pour les aires, on multiplie par le carré du rapport.' } : null) });
      },
      defi() {
        const k = pick([2, 3, 4, 5]),
          V = R(2, 20);
        return ML.qn(ML.fp('G14d', k, V), `Une maquette est agrandie ${k} fois dans toutes les dimensions. Son volume était de ${V} dm³. Quel est le nouveau volume ?`, V * k ** 3, `Les volumes sont multipliés par ${k}³ = ${k ** 3} : ${V * k ** 3} dm³.`, 'Longueurs × k, aires × k², volumes × k³.', { unit: 'dm³' });
      },
    },
    ML.lesson(
      [['Le tapis roulant', 'Sur un tapis roulant, tout glisse dans la même direction : c’est une translation.'], ['Le projecteur', 'Un projecteur agrandit l’image depuis un point : c’est une homothétie.']],
      [['Translation', 'Tous les points glissent du même déplacement, dans la même direction.'], ['Rotation', 'On tourne autour d’un centre, d’un certain angle.'], ['Homothétie', 'On agrandit ou on réduit depuis un centre. Rapport k : longueurs × k, aires × k².']],
      'Les frises et les carrelages décoratifs (comme ceux de l’Alhambra en Espagne) utilisent translations, rotations et symétries. Il n’existe que 17 types de pavages différents !'
    )
  );

  ML.add(
    { code: 'G15', domain: 'G', title: 'Théorème de Thalès', short: 'Thalès', level: '3e', prereq: ['G13', 'P4'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['rapport', 'long'] : tier === 2 ? ['long', 'long2', 'ombre'] : ['long2', 'ombre', 'recip', 'papillon']);
        const k = pick([2, 3, 4, 1.5, 2.5]),
          a = R(2, 8) * 2,
          b = R(2, 8) * 2,
          c = R(2, 8) * 2;
        if (t === 'rapport') return ML.qn(ML.fp('G15', t, a, k), `Dans un triangle ABC, M est sur [AB] et N sur [AC], avec (MN) ∥ (BC). AM = ${a} cm et AB = ${rd(a * k)} cm. Par combien faut-il multiplier MN pour obtenir BC ?`, k, `AB ÷ AM = ${f(rd(a * k))} ÷ ${a} = ${f(k)}. Les côtés du grand triangle sont ${f(k)} fois plus longs.`, 'Les deux triangles sont proportionnels.');
        if (t === 'long') return ML.qn(ML.fp('G15', t, a, b, k), `(MN) ∥ (BC), M sur [AB], N sur [AC]. AM = ${a}, AB = ${f(rd(a * k))}, MN = ${b}. Calcule BC.`, rd(b * k), `AB/AM = BC/MN : BC = ${b} × ${f(rd(a * k))} ÷ ${a} = ${f(rd(b * k))}.`, 'AM/AB = AN/AC = MN/BC.', { unit: 'cm' });
        if (t === 'long2') return ML.qn(ML.fp('G15', t, a, c, k), `(MN) ∥ (BC), M sur [AB], N sur [AC]. AM = ${a}, AB = ${f(rd(a * k))}, AC = ${f(rd(c * k))}. Calcule AN.`, c, `AN = AC × AM ÷ AB = ${f(rd(c * k))} × ${a} ÷ ${f(rd(a * k))} = ${c}.`, 'AM/AB = AN/AC.', { unit: 'cm' });
        if (t === 'ombre') {
          const h = R(10, 20) / 10,
            o = R(5, 20) / 10,
            O = R(4, 20);
          return ML.qn(ML.fp('G15', t, h, o, O), `Un bâton de ${f(h)} m a une ombre de ${f(o)} m. Au même moment, un arbre a une ombre de ${O} m. Quelle est sa hauteur (au dixième) ?`, rd((h * O) / o, 1), `Hauteur ÷ ombre est la même : ${f(h)} × ${O} ÷ ${f(o)} ≈ ${f(rd((h * O) / o, 1))} m.`, 'Les rayons du soleil sont parallèles : c’est une situation de Thalès.', { unit: 'm', accept: tolAccept((h * O) / o, 0.06) });
        }
        if (t === 'papillon') return ML.qn(ML.fp('G15', t, a, b, k), `Configuration « papillon » : les droites (BM) et (CN) se coupent en A, et (BC) ∥ (MN). AM = ${a}, AB = ${f(rd(a * k))}, BC = ${f(rd(b * k))}. Calcule MN.`, b, `AM/AB = MN/BC : MN = ${f(rd(b * k))} × ${a} ÷ ${f(rd(a * k))} = ${b}.`, 'Même rapports, les triangles sont de part et d’autre de A.', { unit: 'cm' });
        const ok = A.chance(0.5);
        const an = ok ? c : c + 1;
        return ML.qc(ML.fp('G15', t, a, c, k, ok), `M sur [AB], N sur [AC]. AM = ${a}, AB = ${f(rd(a * k))}, AN = ${an}, AC = ${f(rd(c * k))}. (MN) et (BC) sont-elles parallèles ?`, ok ? 'oui' : 'non', ['oui', 'non'], `AM/AB = ${f(rd(1 / k, 4))} et AN/AC = ${f(rd(an / (c * k), 4))}. ${ok ? 'Égaux : parallèles.' : 'Différents : pas parallèles.'}`, 'Compare les deux rapports AM/AB et AN/AC.');
      },
      defi() {
        const p = R(150, 190),
          d = R(2, 6),
          D = R(20, 80);
        return ML.qn(ML.fp('G15d', p, d, D), `Au même moment de la journée, ${ML.nom()}, qui mesure ${p} cm, a une ombre de ${d} m, et un immeuble a une ombre de ${D} m. Quelle est la hauteur de l’immeuble (au dixième de m) ?`, rd(((p / 100) * D) / d, 1), `Hauteur/ombre identiques : ${f(p / 100)} × ${D} ÷ ${d} ≈ ${f(rd(((p / 100) * D) / d, 1))} m.`, 'Convertis la taille en mètres, puis applique les rapports.', { unit: 'm', accept: tolAccept(((p / 100) * D) / d, 0.06) });
      },
    },
    ML.lesson(
      [['La pyramide', 'Thalès aurait mesuré la hauteur de la pyramide de Khéops grâce à son ombre et celle d’un bâton.'], ['Le zoom', 'Quand on zoome, toutes les longueurs sont multipliées par le même nombre.']],
      [['La configuration', 'M sur [AB], N sur [AC] et (MN) ∥ (BC) : le petit triangle AMN est une réduction de ABC.'], ['L’égalité', 'AM/AB = AN/AC = MN/BC. Avec trois longueurs connues, on trouve la quatrième.'], ['La réciproque', 'Si AM/AB = AN/AC (points dans le même ordre), alors (MN) ∥ (BC).']],
      'Thalès de Milet, il y a 2 600 ans, est considéré comme le premier mathématicien grec. Il aurait aussi prédit une éclipse de Soleil !'
    )
  );

  const TRIG = { 30: [0.5, 'sin'], 60: [0.5, 'cos'] };
  ML.add(
    { code: 'G16', domain: 'G', title: 'Trigonométrie dans le triangle rectangle', short: 'Trigonométrie', level: '3e', prereq: ['G15'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['formule', 'rapport'] : tier === 2 ? ['rapport', 'formule', 'calc'] : ['calc', 'calcInv', 'tan45']);
        const [a, b, c] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10], [7, 24, 25]]);
        if (t === 'formule') {
          const fn = pick(['cos', 'sin', 'tan']);
          const right = { cos: 'adjacent ÷ hypoténuse', sin: 'opposé ÷ hypoténuse', tan: 'opposé ÷ adjacent' }[fn];
          return ML.qc(ML.fp('G16', t, fn), `Dans un triangle rectangle, ${fn === 'cos' ? 'le cosinus' : fn === 'sin' ? 'le sinus' : 'la tangente'} d’un angle aigu est égal à…`, right, ['adjacent ÷ hypoténuse', 'opposé ÷ hypoténuse', 'opposé ÷ adjacent', 'hypoténuse ÷ adjacent'], `${fn} = ${right}. Moyen mnémotechnique : SOH CAH TOA.`, 'SOH CAH TOA : Sin = Opposé/Hypoténuse, Cos = Adjacent/Hypoténuse, Tan = Opposé/Adjacent.');
        }
        if (t === 'rapport') {
          const fn = pick(['cos', 'sin', 'tan']);
          const v = fn === 'cos' ? b / c : fn === 'sin' ? a / c : a / b;
          return ML.qn(ML.fp('G16', t, a, b, fn), `ABC est rectangle en A. AB = ${b}, AC = ${a}, BC = ${c}. Calcule ${fn}(B̂) (valeur exacte en décimal).`, rd(v, 6), `Pour l’angle B̂ : adjacent AB = ${b}, opposé AC = ${a}, hypoténuse BC = ${c}. ${fn}(B̂) = ${fn === 'cos' ? `${b}/${c}` : fn === 'sin' ? `${a}/${c}` : `${a}/${b}`} = ${f(rd(v, 4))}.`, 'Repère bien le côté opposé et le côté adjacent à l’angle B̂.', { accept: tolAccept(v, 0.0051), answerText: f(rd(v, 4)) });
        }
        const H = R(2, 20) * 2;
        if (t === 'calc') {
          const ang = pick([30, 60]);
          return ML.qn(ML.fp('G16', t, H, ang), `Dans un triangle rectangle, l’hypoténuse mesure ${H} cm et un angle aigu mesure ${ang}°. Combien mesure le côté ${ang === 30 ? 'opposé' : 'adjacent'} à cet angle ? (sin 30° = cos 60° = 0,5)`, H / 2, `${ang === 30 ? 'sin 30°' : 'cos 60°'} = côté ÷ ${H} = 0,5, donc côté = ${H / 2} cm.`, 'Côté = hypoténuse × 0,5.', { unit: 'cm' });
        }
        if (t === 'calcInv') return ML.qn(ML.fp('G16', t, H), `Dans un triangle rectangle, le côté opposé à un angle de 30° mesure ${H / 2} cm. Combien mesure l’hypoténuse ? (sin 30° = 0,5)`, H, `Hypoténuse = ${H / 2} ÷ 0,5 = ${H} cm.`, 'sin 30° = opposé ÷ hypoténuse.', { unit: 'cm' });
        const L = R(2, 50);
        return ML.qn(ML.fp('G16', t, L), `On se place à ${L} m d’un arbre et on voit son sommet sous un angle de 45°. Quelle est la hauteur de l’arbre (au-dessus des yeux) ? (tan 45° = 1)`, L, `tan 45° = hauteur ÷ ${L} = 1, donc hauteur = ${L} m.`, 'tan = opposé ÷ adjacent.', { unit: 'm' });
      },
      defi() {
        const [a, b, c] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17]]);
        return ML.qn(ML.fp('G16d', a), `Dans un triangle rectangle, cos(x) = ${b}/${c}. Combien vaut sin(x) ? (Utilise cos² + sin² = 1.)`, rd(a / c, 6), `sin² = 1 − (${b}/${c})² = ${c * c - b * b}/${c * c}, donc sin = ${a}/${c} ≈ ${f(rd(a / c, 4))}.`, 'Pense à Pythagore.', { accept: tolAccept(a / c, 0.0051), answerText: `${a}/${c} ≈ ${f(rd(a / c, 4))}` });
      },
    },
    ML.lesson(
      [['La pente', 'Les panneaux routiers « 10 % » donnent la tangente de l’angle de la pente.'], ['L’arpenteur', 'Avec un angle et une distance, on mesure la hauteur d’une montagne sans y monter.']],
      [['Les côtés', 'Pour un angle aigu d’un triangle rectangle : l’hypoténuse, le côté opposé et le côté adjacent.'], ['Les formules', 'cos = adjacent/hypoténuse ; sin = opposé/hypoténuse ; tan = opposé/adjacent. SOH CAH TOA.'], ['Valeurs à connaître', 'sin 30° = cos 60° = 0,5 ; tan 45° = 1.']],
      'Les astronomes grecs ont mesuré la distance Terre-Lune avec de la trigonométrie, il y a plus de 2 000 ans, et ne se sont trompés que de quelques pourcents.'
    )
  );

  /* ===================== Algèbre (collège) ===================== */
  ML.add(
    { code: 'A2', domain: 'A', title: 'Expressions littérales, calculer une valeur', short: 'Expressions', level: '5e', prereq: ['C13'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['valeur', 'traduire'] : tier === 2 ? ['valeur', 'traduire', 'valeur2'] : ['valeur2', 'carre', 'traduire2']);
        const a = R(2, 9),
          b = R(1, 15),
          x = tier === 3 ? nz(-6, 6) : R(1, 10);
        if (t === 'valeur') return ML.qn(ML.fp('A2', t, a, b, x), `Calcule ${a}x + ${b} pour x = ${x}.`, a * x + b, `${a} × ${x} + ${b} = ${a * x} + ${b} = ${a * x + b}.`, `${a}x veut dire ${a} × x.`, { diagnose: (r) => (num(r) === Number(`${a}${x}`) + b ? { key: 'concat', msg: `${a}x n’est pas « ${a} collé à ${x} » : c’est ${a} × ${x}.` } : null) });
        if (t === 'valeur2') {
          const c = R(1, 9);
          return ML.qn(ML.fp('A2', t, a, c, x), `Calcule ${a}(x − ${c}) pour x = ${f(x)}.`, a * (x - c), `${a} × (${f(x)} − ${c}) = ${a} × ${sgn(x - c)} = ${f(a * (x - c))}.`, 'Remplace x, puis respecte les priorités.', neg);
        }
        if (t === 'carre') return ML.qn(ML.fp('A2', t, a, x), `Calcule x² + ${a}x pour x = ${f(x)}.`, x * x + a * x, `${sgn(x)}² + ${a} × ${sgn(x)} = ${x * x} + ${sgn(a * x)} = ${f(x * x + a * x)}.`, 'x² = x × x ; un carré n’est jamais négatif.', neg);
        const [txt, right, wrongs] = pick(
          t === 'traduire'
            ? [[`le double de x, augmenté de ${b}`, `2x + ${b}`, [`2(x + ${b})`, `x + 2 + ${b}`, `${b}x + 2`]], [`le triple de x`, `3x`, ['x + 3', 'x³', '3 + x']], [`x augmenté de ${b}, le tout multiplié par ${a}`, `${a}(x + ${b})`, [`${a}x + ${b}`, `x + ${a * b}`, `${a} + x × ${b}`]], ['le carré de x', 'x²', ['2x', 'x + 2', '2 + x']], [`la moitié de x, diminuée de ${b}`, `x ÷ 2 − ${b}`, [`(x − ${b}) ÷ 2`, `2x − ${b}`, `x − ${b} ÷ 2`]]]
            : [[`le périmètre d’un rectangle de longueur x et de largeur ${b}`, `2(x + ${b})`, [`2x + ${b}`, `${b}x`, `x + ${b}`]], [`l’aire d’un carré de côté x`, 'x²', ['4x', '2x', 'x + 4']], [`le prix de x cahiers à ${a} € et d’un stylo à ${b} €`, `${a}x + ${b}`, [`${a}(x + ${b})`, `${a + b}x`, `x + ${a + b}`]], [`l’âge de Léa dans ${b} ans si elle a x ans aujourd’hui`, `x + ${b}`, [`${b}x`, `x − ${b}`, `${b} − x`]]]
        );
        return ML.qc(ML.fp('A2', t, txt), `Quelle expression traduit « ${txt} » ?`, right, wrongs, `On écrit ${right}.`, 'Lis la phrase dans l’ordre des opérations.');
      },
      defi() {
        const n = R(3, 12);
        return ML.qn(ML.fp('A2d', n), `Avec des allumettes, on forme une rangée de carrés collés. 1 carré : 4 allumettes ; 2 carrés : 7 ; 3 carrés : 10. Combien pour ${n} carrés ?`, 3 * n + 1, `Chaque nouveau carré ajoute 3 allumettes : 3n + 1 = 3 × ${n} + 1 = ${3 * n + 1}.`, 'Trouve une expression en fonction du nombre de carrés n.');
      },
    },
    ML.lesson(
      [['La formule magique', 'Le périmètre d’un carré, c’est 4 × côté : une seule formule pour tous les carrés.'], ['Le tarif', 'Taxi : 3 € + 2 € par km. Pour x km : 3 + 2x.']],
      [['Une lettre', 'La lettre x remplace un nombre qu’on ne connaît pas encore, ou qui peut changer.'], ['Les conventions', '3x = 3 × x ; x² = x × x ; on ne met pas le signe × devant une lettre.'], ['Calculer', 'Pour x = 4 : 3x + 5 = 3 × 4 + 5 = 17.']],
      'Le mathématicien François Viète, au XVIe siècle, a eu l’idée d’utiliser des lettres pour les nombres. Il s’en est servi pour décoder les messages secrets des ennemis du roi de France !'
    )
  );

  ML.add(
    { code: 'A3', domain: 'A', title: 'Réduire, développer (simple distributivité)', short: 'Développer', level: '4e', prereq: ['A2', 'C15'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['reduire', 'dev'] : tier === 2 ? ['dev', 'reduire2', 'devNeg'] : ['devNeg', 'moinsPar', 'reduire2']);
        const k = tier === 1 ? R(2, 9) : nz(-9, 9),
          a = R(1, 9),
          b = nz(-9, 9);
        if (t === 'reduire') {
          const p = R(2, 9),
            q = nz(-9, 9);
          return ML.qn(ML.fp('A3', t, p, q), `Réduis : ${p}x + ${sgn(q)}x = ?x`, p + q, `${p} + ${sgn(q)} = ${f(p + q)}, donc ${lin(p + q, 0)}.`, 'On additionne les nombres devant x.', neg);
        }
        if (t === 'reduire2') {
          const p = nz(-9, 9),
            q = nz(-9, 9),
            r = nz(-9, 9),
            s = nz(-9, 9);
          return ML.qm(ML.fp('A3', t, p, q, r, s), `Réduis : ${lin(p, q)} + ${lin(r, s).startsWith('−') ? `(${lin(r, s)})` : lin(r, s)} = ? x + ?`, [{ label: 'x +', answer: p + r }, { label: '', answer: q + s }], `Les x ensemble : ${f(p + r)}x ; les nombres ensemble : ${f(q + s)}. Résultat : ${lin(p + r, q + s)}.`, 'Regroupe les termes en x, puis les nombres seuls.', neg);
        }
        if (t === 'dev') return ML.qm(ML.fp('A3', t, k, a, b), `Développe : ${k}(x + ${a}) = ? x + ?`, [{ label: 'x +', answer: k }, { label: '', answer: k * a }], `${k} × x + ${k} × ${a} = ${lin(k, k * a)}.`, 'Multiplie chaque terme de la parenthèse par le nombre devant.', { ...neg, diagnose: (r) => (num(r[1]) === a ? { key: 'oubli', msg: `N’oublie pas de multiplier aussi ${a} par ${k}.` } : null) });
        if (t === 'devNeg') return ML.qm(ML.fp('A3', t, k, a, b), `Développe : ${sgn(k)}(${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}) = ? x + ?`, [{ label: 'x +', answer: k * a }, { label: '', answer: k * b }], `${sgn(k)} × ${a}x + ${sgn(k)} × ${sgn(b)} = ${lin(k * a, k * b)}.`, 'Règle des signes sur chaque produit.', neg);
        return ML.qm(ML.fp('A3', t, a, b), `Supprime les parenthèses : −(${lin(a, b)}) = ? x + ?`, [{ label: 'x +', answer: -a }, { label: '', answer: -b }], `Un signe moins devant une parenthèse change tous les signes : ${lin(-a, -b)}.`, '−(…) revient à multiplier par −1.', neg);
      },
      defi() {
        const n = R(11, 99),
          m = pick([99, 101, 98, 102, 999]);
        return ML.qn(ML.fp('A3d', n, m), `Calcule astucieusement ${n} × ${m} en écrivant ${m} = ${m > 100 && m < 500 ? `100 + ${m - 100}` : m === 999 ? '1 000 − 1' : `100 − ${100 - m}`}.`, n * m, `Distributivité : ${f(n * m)}.`, 'k(a + b) = ka + kb.');
      },
    },
    ML.lesson(
      [['Le calcul mental', '7 × 103 = 7 × 100 + 7 × 3 = 721. Tu développes déjà sans le savoir !'], ['Les fruits', '3 pommes + 5 pommes = 8 pommes ; 3x + 5x = 8x.']],
      [['Réduire', 'On regroupe les termes de même nature : 4x + 3 + 2x − 7 = 6x − 4.'], ['Développer', 'k(a + b) = ka + kb. Ex. : 3(x + 5) = 3x + 15.'], ['Avec des signes', '−2(x − 4) = −2x + 8. Attention à chaque signe !']],
      'Les calculateurs prodiges utilisent la distributivité en permanence : 47 × 99 = 47 × 100 − 47 = 4 653.'
    )
  );

  ML.add(
    { code: 'A4', domain: 'A', title: 'Équations du premier degré', short: 'Équations', level: '4e', prereq: ['A3'] },
    {
      main(tier) {
        const x = tier === 1 ? R(1, 12) : nz(-10, 10);
        const t = pick(tier === 1 ? ['plus', 'fois'] : tier === 2 ? ['axb', 'fois', 'test'] : ['deuxcotes', 'axb', 'par', 'pb']);
        const a = tier === 1 ? R(2, 9) : nz(-9, 9),
          b = nz(-20, 20);
        if (t === 'plus') {
          const B = R(1, 30);
          return ML.qn(ML.fp('A4', t, x, B), `Résous : x + ${B} = ${x + B}`, x, `x = ${x + B} − ${B} = ${x}.`, `Quel nombre ajouté à ${B} donne ${x + B} ?`, neg);
        }
        if (t === 'fois') return ML.qn(ML.fp('A4', t, a, x), `Résous : ${a}x = ${f(a * x)}`, x, `x = ${f(a * x)} ÷ ${sgn(a)} = ${f(x)}.`, `On divise les deux côtés par ${f(a)}.`, neg);
        if (t === 'axb') return ML.qn(ML.fp('A4', t, a, b, x), `Résous : ${lin(a, b)} = ${f(a * x + b)}`, x, `${lin(a, 0)} = ${f(a * x + b)} ${b < 0 ? '+' : '−'} ${Math.abs(b)} = ${f(a * x)}, donc x = ${f(x)}.`, 'Isole x : enlève d’abord le nombre seul, puis divise.', neg);
        if (t === 'test') {
          const y = x + pick([0, 0, 1, -1]);
          const ok = a * y + b === a * x + b;
          return ML.vf(ML.fp('A4', t, a, b, x, y), `x = ${f(y)} est solution de ${lin(a, b)} = ${f(a * x + b)}.`, ok, `Pour x = ${f(y)} : ${f(a)} × ${sgn(y)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${f(a * y + b)}. ${ok ? 'Ça marche.' : `Ce n’est pas ${f(a * x + b)}.`}`, 'Remplace x par la valeur et calcule.');
        }
        if (t === 'deuxcotes') {
          let c = nz(-9, 9);
          if (c === a) c = a + 1;
          const d = (a - c) * x + b;
          return ML.qn(ML.fp('A4', t, a, b, c, x), `Résous : ${lin(a, b)} = ${lin(c, d)}`, x, `${lin(a - c, 0)} = ${f(d - b)}, donc x = ${f(x)}.`, 'Rassemble les x d’un côté et les nombres de l’autre.', neg);
        }
        if (t === 'par') {
          const k = R(2, 6),
            c = nz(-9, 9);
          return ML.qn(ML.fp('A4', t, k, c, x), `Résous : ${k}(x ${c < 0 ? '−' : '+'} ${Math.abs(c)}) = ${f(k * (x + c))}`, x, `x ${c < 0 ? '−' : '+'} ${Math.abs(c)} = ${f(x + c)}, donc x = ${f(x)}.`, `Divise d’abord par ${k}, ou développe.`, neg);
        }
        const p = R(2, 9),
          n = R(2, 15),
          tot = R(1, 10);
        return ML.qn(ML.fp('A4', t, p, n, tot), `${ML.nom()} pense à un nombre, le multiplie par ${p} et ajoute ${tot}. Il obtient ${p * n + tot}. Quel est ce nombre ?`, n, `${p}x + ${tot} = ${p * n + tot}, donc ${p}x = ${p * n}, x = ${n}.`, 'Écris l’équation, puis résous-la.');
      },
      defi() {
        const age = R(8, 14),
          k = pick([2, 3, 4]),
          p = k * age;
        const y = (p - k * age) / (k - 1);
        const ans = R(10, 25);
        const P = age + ans;
        const papa = k * (age + ans) - ans;
        return ML.qn(ML.fp('A4d', age, k, ans), `${ML.nom()} a ${age} ans et son père ${papa} ans. Dans combien d’années le père aura-t-il ${k} fois l’âge de son enfant ?`, ans, `${papa} + x = ${k}(${age} + x) donne x = ${ans}. Vérification : ${papa + ans} = ${k} × ${P}.`, 'Pose x = le nombre d’années, et écris l’égalité des âges.');
      },
    },
    ML.lesson(
      [['La balance', 'Une équation, c’est une balance en équilibre : ce qu’on fait d’un côté, on le fait de l’autre.'], ['Le nombre mystère', '« Je pense à un nombre, je le triple et j’ajoute 4 : j’obtiens 19. » Lequel ?']],
      [['Le principe', 'On cherche la valeur de x qui rend l’égalité vraie. On peut ajouter, soustraire, multiplier ou diviser les deux côtés par le même nombre (non nul).'], ['Exemple', '3x + 4 = 19 → 3x = 15 → x = 5.'], ['Vérifier', 'On remplace : 3 × 5 + 4 = 19. ✔']],
      'Le mot « algèbre » vient de l’arabe « al-jabr », tiré d’un livre du savant Al-Khwârizmî, au IXe siècle, qui expliquait comment résoudre les équations.'
    )
  );

  ML.add(
    { code: 'A5', domain: 'A', title: 'Double distributivité, identités remarquables', short: 'Identités', level: '3e', prereq: ['A3'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['double'] : tier === 2 ? ['double', 'carre'] : ['carre', 'moins', 'diff', 'double']);
        const a = tier === 1 ? R(1, 9) : nz(-9, 9),
          b = tier === 1 ? R(1, 9) : nz(-9, 9);
        const fields = (p, q) => [{ label: 'x² +', answer: 1 }, { label: 'x +', answer: p }, { label: '', answer: q }];
        if (t === 'double') return ML.qm(ML.fp('A5', t, a, b), `Développe : (${lin(1, a)})(${lin(1, b)}) = ? x² + ? x + ?`, fields(a + b, a * b), `x × x + x × ${sgn(b)} + ${sgn(a)} × x + ${sgn(a)} × ${sgn(b)} = ${expr([[1, 'x²'], [a + b, 'x'], [a * b, '']])}.`, 'Chaque terme de la 1re parenthèse multiplie chaque terme de la 2de.', neg);
        const c = R(1, 9);
        if (t === 'carre') return ML.qm(ML.fp('A5', t, c), `Développe : (x + ${c})² = ? x² + ? x + ?`, fields(2 * c, c * c), `(a + b)² = a² + 2ab + b² : x² + ${2 * c}x + ${c * c}.`, '(a + b)² = a² + 2ab + b², pas a² + b² !', { ...neg, diagnose: (r) => (num(r[1]) === 0 ? { key: 'oubli2ab', msg: 'Tu as oublié le double produit 2ab.' } : null) });
        if (t === 'moins') return ML.qm(ML.fp('A5', t, c), `Développe : (x − ${c})² = ? x² + ? x + ?`, fields(-2 * c, c * c), `(a − b)² = a² − 2ab + b² : x² − ${2 * c}x + ${c * c}.`, '(a − b)² = a² − 2ab + b².', neg);
        return ML.qm(ML.fp('A5', t, c), `Développe : (x + ${c})(x − ${c}) = ? x² + ? x + ?`, fields(0, -c * c), `(a + b)(a − b) = a² − b² : x² − ${c * c}.`, '(a + b)(a − b) = a² − b² : les termes en x s’annulent.', neg);
      },
      defi() {
        const n = R(11, 99);
        const c = Math.round(n / 10) * 10,
          d = n - c;
        return ML.qn(ML.fp('A5d', n), `Calcule ${n}² de tête avec (${c} ${d < 0 ? '−' : '+'} ${Math.abs(d)})².`, n * n, `${c}² ${d < 0 ? '−' : '+'} 2 × ${c} × ${Math.abs(d)} + ${d * d} = ${c * c} ${d < 0 ? '−' : '+'} ${Math.abs(2 * c * d)} + ${d * d} = ${n * n}.`, 'Identité (a + b)² ou (a − b)².');
      },
    },
    ML.lesson(
      [['Le jardin agrandi', 'Un carré de côté x agrandi de 3 m dans chaque sens : son aire est (x + 3)², soit x² + 6x + 9.'], ['Le calcul éclair', '21² = (20 + 1)² = 400 + 40 + 1 = 441.']],
      [['Double distributivité', '(a + b)(c + d) = ac + ad + bc + bd.'], ['Les identités', '(a + b)² = a² + 2ab + b² ; (a − b)² = a² − 2ab + b² ; (a + b)(a − b) = a² − b².'], ['Le piège', '(x + 3)² n’est pas x² + 9 : il manque 6x !']],
      'L’identité (a + b)² = a² + 2ab + b² se voit sur un dessin : un grand carré découpé en deux carrés et deux rectangles. Les Grecs la démontraient ainsi, sans lettres.'
    )
  );

  ML.add(
    { code: 'A6', domain: 'A', title: 'Factoriser', short: 'Factoriser', level: '3e', prereq: ['A5'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['commun'] : tier === 2 ? ['commun', 'communX', 'diff'] : ['diff', 'carre', 'communX']);
        if (t === 'commun') {
          const k = R(2, 9),
            a = nz(-9, 9);
          return ML.qn(ML.fp('A6', t, k, a), `Factorise : ${lin(k, k * a)} = ${k}(x + ?)`, a, `${lin(k, k * a)} = ${k} × x + ${k} × ${sgn(a)} = ${k}(${lin(1, a)}).`, `Divise chaque terme par ${k}.`, neg);
        }
        if (t === 'communX') {
          const a = R(2, 9),
            b = nz(-9, 9);
          return ML.qn(ML.fp('A6', t, a, b), `Factorise : ${expr([[a, 'x²'], [a * b, 'x']])} = ${a}x(x + ?)`, b, `Facteur commun ${a}x : ${a}x(${lin(1, b)}).`, `Divise chaque terme par ${a}x.`, neg);
        }
        if (t === 'diff') {
          const c = R(1, 12);
          return ML.qn(ML.fp('A6', t, c), `Factorise : x² − ${c * c} = (x − ?)(x + ?)`, c, `x² − ${c * c} = x² − ${c}² = (x − ${c})(x + ${c}).`, 'a² − b² = (a − b)(a + b) : quel nombre au carré donne ' + c * c + ' ?');
        }
        const c = R(1, 9),
          s = pick([1, -1]);
        return ML.qn(ML.fp('A6', t, c, s), `Factorise : x² ${s > 0 ? '+' : '−'} ${2 * c}x + ${c * c} = (x ${s > 0 ? '+' : '−'} ?)²`, c, `On reconnaît a² ${s > 0 ? '+' : '−'} 2ab + b² avec a = x et b = ${c} : (x ${s > 0 ? '+' : '−'} ${c})².`, 'Cherche b tel que b² = ' + c * c + ' et 2b = ' + 2 * c + '.');
      },
      defi() {
        const a = R(51, 99),
          b = R(1, 49);
        return ML.qn(ML.fp('A6d', a, b), `Calcule de tête ${a}² − ${b}² en factorisant.`, a * a - b * b, `(${a} − ${b})(${a} + ${b}) = ${a - b} × ${a + b} = ${f(a * a - b * b)}.`, 'a² − b² = (a − b)(a + b).');
      },
    },
    ML.lesson(
      [['Le rangement', 'Factoriser, c’est ranger : 3 × 7 + 3 × 5 = 3 × (7 + 5).'], ['L’équation produit', 'Pour résoudre (x − 2)(x + 5) = 0, on factorise d’abord : un produit est nul si l’un des facteurs est nul.']],
      [['Le principe', 'Factoriser, c’est transformer une somme en produit. C’est l’inverse de développer.'], ['Facteur commun', '6x + 15 = 3(2x + 5) ; x² + 4x = x(x + 4).'], ['Identités à l’envers', 'x² − 9 = (x − 3)(x + 3) ; x² + 6x + 9 = (x + 3)².']],
      'Factoriser permet de résoudre des équations du second degré : c’est la porte d’entrée des maths du lycée.'
    )
  );

  ML.add(
    { code: 'A7', domain: 'A', title: 'Inéquations', short: 'Inéquations', level: '3e', prereq: ['A4'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['vf', 'simple'] : tier === 2 ? ['simple', 'neg', 'plus'] : ['neg', 'plus', 'entiers']);
        const x = nz(-8, 8),
          b = nz(-10, 10);
        const op = pick(['<', '>', '≤', '≥']);
        const flip = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' };
        if (t === 'vf') {
          const v = R(-5, 10),
            c = R(-5, 10);
          const ok = { '<': v < c, '>': v > c, '≤': v <= c, '≥': v >= c }[op];
          return ML.vf(ML.fp('A7', t, v, c, op), `x = ${f(v)} vérifie x ${op} ${f(c)}.`, ok, `${f(v)} ${op} ${f(c)} est ${ok ? 'vrai' : 'faux'}.`, 'Remplace x par la valeur.');
        }
        if (t === 'simple' || t === 'plus') {
          const a = t === 'simple' ? 1 : R(2, 9);
          const rhs = a * x + b;
          return ML.qc(ML.fp('A7', t, a, b, x, op), `Résous : ${lin(a, b)} ${op} ${f(rhs)}`, `x ${op} ${f(x)}`, [`x ${flip[op]} ${f(x)}`, `x ${op} ${f(x + 1)}`, `x ${op} ${f(rhs)}`], `${lin(a, 0)} ${op} ${f(a * x)}, puis on divise par ${a} (positif, le sens ne change pas) : x ${op} ${f(x)}.`, 'Comme une équation, tant qu’on ne multiplie ou divise pas par un négatif.');
        }
        if (t === 'neg') {
          const a = -R(2, 9);
          const rhs = a * x + b;
          return ML.qc(ML.fp('A7', t, a, b, x, op), `Résous : ${lin(a, b)} ${op} ${f(rhs)}`, `x ${flip[op]} ${f(x)}`, [`x ${op} ${f(x)}`, `x ${flip[op]} ${f(-x)}`, `x ${op} ${f(-x)}`], `${lin(a, 0)} ${op} ${f(a * x)}. On divise par ${f(a)}, négatif : le sens s’inverse → x ${flip[op]} ${f(x)}.`, 'Diviser par un nombre négatif inverse le sens de l’inégalité !');
        }
        const a = R(2, 5),
          c = R(5, 30);
        const maxX = Math.floor((c - 1) / a);
        return ML.qn(ML.fp('A7', t, a, c), `Quel est le plus grand entier x tel que ${a}x < ${c} ?`, maxX, `x < ${f(c / a)}, donc le plus grand entier est ${maxX}.`, `Résous ${a}x < ${c}, puis cherche l’entier juste en dessous.`);
      },
      defi() {
        const p = R(5, 15),
          ab = R(20, 60),
          q = R(2, p - 2);
        const n = Math.floor(ab / (p - q)) + 1;
        return ML.qn(ML.fp('A7d', p, ab, q), `Cinéma : tarif A, ${p} € la séance ; tarif B, abonnement de ${ab} € puis ${q} € la séance. À partir de combien de séances le tarif B est-il strictement moins cher ?`, n, `${ab} + ${q}x < ${p}x ⟺ ${p - q}x > ${ab} ⟺ x > ${f(rd(ab / (p - q), 2))}. Donc à partir de ${n} séances.`, 'Écris l’inéquation tarif B < tarif A.');
      },
    },
    ML.lesson(
      [['Le budget', 'J’ai 20 €, les places coûtent 6 € : combien de places au maximum ? 6x ≤ 20.'], ['Le forfait', 'À partir de combien de SMS un forfait illimité devient-il rentable ?']],
      [['Une inéquation', 'Elle a souvent une infinité de solutions : x < 3 veut dire tous les nombres plus petits que 3.'], ['Résoudre', 'Comme une équation : on ajoute ou on enlève le même nombre des deux côtés.'], ['Le piège', 'Si on multiplie ou divise par un nombre négatif, on inverse le sens : −2x < 6 donne x > −3.']],
      'Les entreprises utilisent des centaines d’inéquations à la fois pour organiser au mieux leurs livraisons : c’est la « programmation linéaire ».'
    )
  );

  const plotFn = (fn, xs) => {
    const s0 = 20,
      N = 12,
      X = (x) => 10 + (x + 6) * s0,
      Y = (y) => 10 + (6 - y) * s0;
    let s = '';
    for (let i = 0; i <= N; i++) s += `<line x1="${10 + i * s0}" y1="10" x2="${10 + i * s0}" y2="${10 + N * s0}" stroke="currentColor" stroke-width="0.6" opacity=".3"/><line x1="10" y1="${10 + i * s0}" x2="${10 + N * s0}" y2="${10 + i * s0}" stroke="currentColor" stroke-width="0.6" opacity=".3"/>`;
    s += `<line x1="${X(0)}" y1="10" x2="${X(0)}" y2="${10 + N * s0}" stroke="currentColor" stroke-width="2"/><line x1="10" y1="${Y(0)}" x2="${10 + N * s0}" y2="${Y(0)}" stroke="currentColor" stroke-width="2"/>`;
    for (let i = -6; i <= 6; i += 2) if (i) s += `<text x="${X(i)}" y="${Y(0) + 15}" text-anchor="middle" font-size="10" fill="currentColor">${f(i)}</text><text x="${X(0) - 6}" y="${Y(i) + 4}" text-anchor="end" font-size="10" fill="currentColor">${f(i)}</text>`;
    const pts = [];
    for (let x = -6; x <= 6; x += 0.25) {
      const y = fn(x);
      if (y >= -6.5 && y <= 6.5) pts.push(`${X(x).toFixed(1)},${Y(y).toFixed(1)}`);
    }
    s += `<polyline points="${pts.join(' ')}" fill="none" stroke="var(--alg)" stroke-width="3"/>`;
    return `<svg viewBox="0 0 ${N * s0 + 20} ${N * s0 + 20}" width="100%" style="max-width:300px" role="img" aria-label="courbe">${s}</svg>`;
  };
  ML.add(
    { code: 'A8', domain: 'A', title: 'Fonctions : image, antécédent, graphique', short: 'Fonctions', level: '3e', prereq: ['A2', 'G9'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['image', 'tableau'] : tier === 2 ? ['image', 'graphe', 'antec'] : ['image2', 'graphe', 'antecG', 'antec']);
        const a = nz(-4, 4),
          b = nz(-5, 5),
          x = nz(-5, 5);
        if (t === 'image') return ML.qn(ML.fp('A8', t, a, b, x), `f(x) = ${lin(a, b)}. Calcule f(${f(x)}).`, a * x + b, `f(${f(x)}) = ${f(a)} × ${sgn(x)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${f(a * x + b)}.`, 'Remplace x par le nombre entre parenthèses.', neg);
        if (t === 'image2') {
          const c = nz(-5, 5);
          return ML.qn(ML.fp('A8', t, c, x), `f(x) = x² ${c < 0 ? '−' : '+'} ${Math.abs(c)}. Calcule f(${f(x)}).`, x * x + c, `${sgn(x)}² ${c < 0 ? '−' : '+'} ${Math.abs(c)} = ${x * x} ${c < 0 ? '−' : '+'} ${Math.abs(c)} = ${f(x * x + c)}.`, 'Un carré est toujours positif.', neg);
        }
        if (t === 'tableau') {
          const xs = [-2, -1, 0, 1, 2, 3],
            i = R(0, 5);
          return ML.qn(ML.fp('A8', t, a, b, i), `Tableau de valeurs de f : ${xs.map((v, j) => `f(${f(v)}) = ${j === i ? '?' : f(a * v + b)}`).join(' ; ')}. Sachant que f(x) = ${lin(a, b)}, que vaut le « ? » ?`, a * xs[i] + b, `f(${f(xs[i])}) = ${f(a * xs[i] + b)}.`, 'Calcule l’image du nombre manquant.', neg);
        }
        if (t === 'antec') {
          const y = a * x + b;
          return ML.qn(ML.fp('A8', t, a, b, x), `f(x) = ${lin(a, b)}. Quel est l’antécédent de ${f(y)} ?`, x, `On résout ${lin(a, b)} = ${f(y)} : x = ${f(x)}.`, 'L’antécédent est le x qui donne ce résultat : résous une équation.', neg);
        }
        const p = nz(-2, 2),
          q = R(-3, 3);
        const X0 = R(-4, 4);
        const Y0 = p * X0 + q;
        if (Math.abs(Y0) > 6) return this.main(tier);
        if (t === 'graphe') return ML.qn(ML.fp('A8', t, p, q, X0), `Lis sur le graphique l’image de ${f(X0)} par la fonction f.`, Y0, `Au-dessus de x = ${f(X0)}, la courbe passe à la hauteur ${f(Y0)}.`, 'Pars de x sur l’axe horizontal, monte jusqu’à la courbe, lis la hauteur.', { visual: plotFn((v) => p * v + q, []), ...neg });
        return ML.qn(ML.fp('A8', t, p, q, X0), `Lis sur le graphique l’antécédent de ${f(Y0)} par la fonction f.`, X0, `La courbe atteint la hauteur ${f(Y0)} en x = ${f(X0)}.`, 'Pars de la hauteur sur l’axe vertical, va jusqu’à la courbe, lis x.', { visual: plotFn((v) => p * v + q, []), ...neg });
      },
      defi() {
        const c = R(1, 7);
        return ML.qn(ML.fp('A8d', c), `f(x) = x². Combien de nombres ont pour image ${c * c} ?`, 2, `${c}² = ${c * c} et (−${c})² = ${c * c} : deux antécédents, ${c} et −${c}.`, 'Pense aux nombres négatifs.');
      },
    },
    ML.lesson(
      [['La machine', 'Une fonction est une machine : on entre un nombre x, il sort un nombre f(x).'], ['Le graphique météo', 'La température en fonction de l’heure : chaque heure a une seule température.']],
      [['Image', 'Si f(x) = 2x + 1, l’image de 3 est f(3) = 7.'], ['Antécédent', '3 est un antécédent de 7. Pour le trouver, on résout f(x) = 7.'], ['Le graphique', 'Chaque point de la courbe a pour coordonnées (x ; f(x)). On lit une image sur l’axe vertical, un antécédent sur l’axe horizontal.', plotFn((v) => v / 2 + 1, [])]],
      'La notation f(x) a été inventée par Leonhard Euler en 1734. Avant lui, on décrivait les fonctions par de longues phrases !'
    )
  );

  ML.add(
    { code: 'A9', domain: 'A', title: 'Fonctions linéaires et affines', short: 'Fonctions affines', level: '3e', prereq: ['A8', 'P4'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['nature', 'lineaire'] : tier === 2 ? ['lineaire', 'coef', 'nature'] : ['deuxpoints', 'coef', 'origine']);
        if (t === 'nature') {
          const [e, right] = pick([['f(x) = 3x', 'linéaire'], ['f(x) = −2x + 5', 'affine'], ['f(x) = x²', 'ni l’un ni l’autre'], ['f(x) = 7', 'affine'], ['f(x) = x/4', 'linéaire'], ['f(x) = 1/x', 'ni l’un ni l’autre'], ['f(x) = 5 − x', 'affine'], ['f(x) = −0,5x', 'linéaire']]);
          return ML.qc(ML.fp('A9', t, e), `${e} est une fonction…`, right, ['linéaire', 'affine', 'ni l’un ni l’autre'], `${e} : ${right}. Linéaire = ax ; affine = ax + b (une linéaire est aussi affine, avec b = 0).`, 'Linéaire : f(x) = ax. Affine : f(x) = ax + b.');
        }
        const a = nz(-6, 6),
          x = nz(-6, 6);
        if (t === 'lineaire') return ML.qn(ML.fp('A9', t, a, x), `f est linéaire et f(1) = ${f(a)}. Combien vaut f(${f(x)}) ?`, a * x, `f(x) = ${lin(a, 0)}, donc f(${f(x)}) = ${f(a * x)}.`, 'Linéaire : f(x) = a × x, et a = f(1).', neg);
        if (t === 'coef') return ML.qn(ML.fp('A9', t, a, x), `f est linéaire et f(${f(x)}) = ${f(a * x)}. Quel est son coefficient a ?`, a, `a = ${f(a * x)} ÷ ${sgn(x)} = ${f(a)}.`, 'a = f(x) ÷ x.', neg);
        const b = nz(-6, 6);
        if (t === 'origine') return ML.qn(ML.fp('A9', t, a, b), `La droite de f(x) = ${lin(a, b)} coupe l’axe vertical en quel point (ordonnée) ?`, b, `En x = 0 : f(0) = ${f(b)}. C’est l’ordonnée à l’origine.`, 'Calcule f(0).', neg);
        const x1 = R(-3, 0),
          x2 = x1 + R(1, 4);
        return ML.qm(ML.fp('A9', t, a, b, x1, x2), `f est affine, f(${f(x1)}) = ${f(a * x1 + b)} et f(${f(x2)}) = ${f(a * x2 + b)}. Trouve f(x) = ax + b.`, [{ label: 'x +', answer: a }, { label: '', answer: b }], `a = (${f(a * x2 + b)} − ${sgn(a * x1 + b)}) ÷ (${f(x2)} − ${sgn(x1)}) = ${f(a)} ; b = ${f(a * x1 + b)} − ${f(a)} × ${sgn(x1)} = ${f(b)}.`, 'a = (différence des images) ÷ (différence des x), puis trouve b.', neg);
      },
      defi() {
        const fix = R(5, 20),
          per = R(1, 5),
          p2 = per + R(1, 4);
        const n = Math.ceil(fix / (p2 - per));
        return ML.qn(ML.fp('A9d', fix, per, p2), `Location de vélo : formule A, ${fix} € + ${per} € l’heure ; formule B, ${p2} € l’heure. À partir de combien d’heures (entier) la formule A est-elle moins chère ou égale ?`, n, `A(x) = ${per}x + ${fix}, B(x) = ${p2}x. A ≤ B ⟺ ${fix} ≤ ${p2 - per}x ⟺ x ≥ ${f(rd(fix / (p2 - per), 2))}. Réponse : ${n} h.`, 'Les deux droites se croisent : cherche où.');
      },
    },
    ML.lesson(
      [['Le taxi', 'Prise en charge 4 € + 1,50 € par km : le prix est une fonction affine de la distance.'], ['Le prix au kilo', 'Le prix des pommes est proportionnel à la masse : fonction linéaire.']],
      [['Linéaire', 'f(x) = ax : c’est la proportionnalité. Sa droite passe par l’origine.', plotFn((v) => v, [])], ['Affine', 'f(x) = ax + b. a est le coefficient directeur (la pente), b l’ordonnée à l’origine.', plotFn((v) => v / 2 + 2, [])], ['Trouver a', 'a = (f(x₂) − f(x₁)) ÷ (x₂ − x₁) : de combien monte la droite quand x augmente de 1.']],
      'Les fonctions affines modélisent plein de tarifs : abonnement + prix à l’unité. Comparer deux offres, c’est chercher où leurs droites se croisent.'
    )
  );

  // Au-delà de la 3e : aperçus du lycée
  const maths = A.subject('maths');
  maths.upcoming = { N: ['Nombres complexes (lycée)'], C: [], F: [], M: [], G: ['Vecteurs (lycée)', 'Produit scalaire (lycée)'], P: ['Statistiques à deux variables (lycée)'], A: ['Second degré (lycée)', 'Dérivées (lycée)', 'Suites (lycée)'] };
})(typeof window !== 'undefined' ? window : globalThis);
