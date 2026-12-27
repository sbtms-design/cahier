/* Maths, vague 1 (CE2 à CM2) : Géométrie (G), Problèmes et données (P), Algèbre et logique (A). */
(function (g) {
  const A = g.A;
  const { R, pick, shuffle } = A;
  const ML = A.ML;
  const { f } = ML;
  const LET = 'ABCDEFGHIJKLMNOPRSTUVWXYZ';
  const letters = (k) => shuffle(LET.split('')).slice(0, k);
  const svg = (w, h, body, label, maxw = 360) => `<svg viewBox="0 0 ${w} ${h}" width="100%" style="max-width:${maxw}px" role="img" aria-label="${label}">${body}</svg>`;
  const dot = (x, y, name, col = 'currentColor', dx = 0, dy = -12) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="${col}"/>${name ? `<text x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="middle" font-size="17" font-weight="800" fill="currentColor">${name}</text>` : ''}`;
  const ln = (x1, y1, x2, y2, col = 'var(--geo)', w = 3.5, extra = '') => `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
  const rad = (d) => (d * Math.PI) / 180;
  const C2 = (n) => (n * (n - 1)) / 2;

  /* ===================== Géométrie (G) ===================== */

  // G1 : point, droite, segment, demi-droite, milieu
  const figG1 = (kind, P, Q, ang) => {
    const cx = 170,
      cy = 60,
      L = 70;
    const ux = Math.cos(rad(ang)),
      uy = Math.sin(rad(ang));
    const ax = cx - L * ux,
      ay = cy - L * uy,
      bx = cx + L * ux,
      by = cy + L * uy;
    const ext = 150;
    let s = '';
    if (kind === 'segment') s += ln(ax, ay, bx, by);
    if (kind === 'droite') s += ln(cx - ext * ux, cy - ext * uy, cx + ext * ux, cy + ext * uy);
    if (kind === 'demi') s += ln(ax, ay, cx + ext * ux, cy + ext * uy);
    s += dot(ax, ay, P) + dot(bx, by, Q);
    return svg(340, 120, s, 'figure');
  };
  ML.add(
    { code: 'G1', domain: 'G', title: 'Point, droite, segment, demi-droite, milieu', short: 'Droites et segments', level: 'CE2', prereq: [] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['nom', 'nom', 'milieu'] : tier === 2 ? ['nom', 'milieu', 'milieuInv', 'nota'] : ['milieuDec', 'compte', 'nota', 'milieuInv']);
        if (t === 'nom') {
          const [P, Q] = letters(2),
            kind = pick(['segment', 'droite', 'demi']),
            ang = R(-6, 6) * 5;
          const nm = { segment: `le segment [${P}${Q}]`, droite: `la droite (${P}${Q})`, demi: `la demi-droite [${P}${Q})` };
          return ML.qc(ML.fp('G1', t, P, Q, kind, ang), 'Comment s’appelle cette figure ?', nm[kind], Object.values(nm).filter((x) => x !== nm[kind]), `${nm[kind][0].toUpperCase() + nm[kind].slice(1)} : ${kind === 'segment' ? 'il s’arrête aux deux points' : kind === 'droite' ? 'elle ne s’arrête jamais, des deux côtés' : `elle part de ${P} et ne s’arrête jamais de l’autre côté`}.`, 'Regarde les bouts du trait : s’arrête-t-il aux points ou continue-t-il ?', { visual: figG1(kind, P, Q, ang) });
        }
        if (t === 'nota') {
          const [P, Q] = letters(2),
            kind = pick(['segment', 'droite', 'demi']);
          const no = { segment: `[${P}${Q}]`, droite: `(${P}${Q})`, demi: `[${P}${Q})` };
          const nm = { segment: 'un segment', droite: 'une droite', demi: 'une demi-droite' };
          return ML.qc(ML.fp('G1', t, P, Q, kind), `Que désigne l’écriture ${no[kind]} ?`, nm[kind], Object.values(nm).filter((x) => x !== nm[kind]), `${no[kind]} désigne ${nm[kind]}.`, 'Crochet [ : le trait s’arrête au point. Parenthèse ( : il continue.');
        }
        if (t === 'milieu') {
          const L = 2 * R(2, 12),
            [P, Q, M] = letters(3);
          return ML.qn(ML.fp('G1', t, L, P, Q, M), `${M} est le milieu du segment [${P}${Q}], qui mesure ${L} cm. Combien mesure ${P}${M} ?`, L / 2, `Le milieu partage le segment en deux longueurs égales : ${L} ÷ 2 = ${L / 2} cm.`, 'Le milieu est à égale distance des deux bouts.', { unit: 'cm' });
        }
        if (t === 'milieuInv') {
          const h = R(2, 40),
            [P, Q, M] = letters(3);
          return ML.qn(ML.fp('G1', t, h, P, Q, M), `${M} est le milieu de [${P}${Q}] et ${M}${Q} = ${h} cm. Combien mesure ${P}${Q} ?`, 2 * h, `${P}${Q} = 2 × ${h} = ${2 * h} cm.`, 'Le segment entier, c’est deux fois la moitié.', { unit: 'cm', diagnose: (r) => (A.num(r) === h / 2 ? { key: 'sens', msg: `${M}${Q} est déjà la moitié : le segment entier est deux fois plus long.` } : null) });
        }
        if (t === 'milieuDec') {
          const L = R(3, 29) * 2 + 1,
            [P, Q, M] = letters(3);
          return ML.qn(ML.fp('G1', t, L, P, Q, M), `${M} est le milieu de [${P}${Q}], qui mesure ${L} cm. Combien mesure ${M}${Q} ?`, L / 2, `${L} ÷ 2 = ${f(L / 2)} cm.`, 'Moitié d’un nombre impair : pense aux demis (7 ÷ 2 = 3,5).', { unit: 'cm' });
        }
        const n = R(3, 7);
        return ML.qn(ML.fp('G1', t, n), `On place ${n} points alignés sur une droite. Combien de segments différents peut-on tracer avec ces points comme extrémités ?`, C2(n), `Chaque paire de points donne un segment : ${n - 1} + ${n - 2} + … + 1 = ${C2(n)}.`, 'Nomme les points A, B, C… et liste les segments qui commencent par A, puis par B…');
      },
      defi() {
        const n = R(4, 20);
        return ML.qn(ML.fp('G1d', n), `On place ${n} points sans que trois d’entre eux soient alignés. Combien de droites différentes passent par deux de ces points ?`, C2(n), `Chaque point est relié aux ${n - 1} autres : ${n} × ${n - 1} = ${n * (n - 1)}, mais chaque droite est comptée deux fois : ${C2(n)}.`, 'Commence avec 3 points, puis 4 : vois-tu comment ça grandit ?');
      },
    },
    ML.lesson(
      [['Le rayon laser', 'Un rayon laser part d’un point et file tout droit sans s’arrêter : c’est une demi-droite !'], ['Le fil tendu', 'Un fil tendu entre deux clous, c’est un segment : il a deux bouts.']],
      [['Le segment', 'Un segment s’arrête à ses deux extrémités. On écrit [AB].', figG1('segment', 'A', 'B', 0)], ['La droite', 'Une droite ne s’arrête jamais, des deux côtés. On écrit (AB).', figG1('droite', 'A', 'B', 0)], ['La demi-droite', 'Elle part d’un point et continue d’un seul côté. On écrit [AB).', figG1('demi', 'A', 'B', 0)], ['Le milieu', 'Le milieu M de [AB] est sur le segment, à égale distance de A et de B : AM = MB.']],
      'Une droite est infinie : même si on la dessine sur un petit bout de papier, on imagine qu’elle continue au-delà de l’univers. C’est pour ça qu’on ne peut pas mesurer sa longueur.'
    )
  );

  // G2 : droites parallèles et perpendiculaires
  const twoLines = (kind, ang, off) => {
    const ext = 120,
      cx = 170,
      cy = 90;
    const ux = Math.cos(rad(ang)),
      uy = Math.sin(rad(ang));
    let s = ln(cx - ext * ux, cy - ext * uy, cx + ext * ux, cy + ext * uy);
    if (kind === 'para') {
      const nx = -uy * off,
        ny = ux * off;
      s += ln(cx + nx - ext * ux, cy + ny - ext * uy, cx + nx + ext * ux, cy + ny + ext * uy, 'var(--coral)');
    } else {
      const a2 = ang + (kind === 'perp' ? 90 : pick([1, -1]) * R(30, 60));
      const vx = Math.cos(rad(a2)),
        vy = Math.sin(rad(a2));
      const px = cx + (off / 2) * ux,
        py = cy + (off / 2) * uy;
      s += ln(px - 80 * vx, py - 80 * vy, px + 80 * vx, py + 80 * vy, 'var(--coral)');
    }
    return svg(340, 180, s, 'deux droites');
  };
  ML.add(
    { code: 'G2', domain: 'G', title: 'Droites parallèles et perpendiculaires', short: 'Parallèles', level: 'CM1', prereq: ['G1'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['voir'] : tier === 2 ? ['voir', 'vf'] : ['vf', 'prop', 'voir']);
        if (t === 'voir') {
          const kind = pick(['para', 'perp', 'sec']),
            ang = R(-8, 8) * 10,
            off = R(4, 9) * 10;
          const nm = { para: 'parallèles', perp: 'perpendiculaires', sec: 'sécantes, mais pas perpendiculaires' };
          return ML.qc(ML.fp('G2', t, kind, ang, off), 'Ces deux droites sont…', nm[kind], Object.values(nm), kind === 'para' ? 'Elles ne se coupent jamais, l’écart reste le même : elles sont parallèles.' : kind === 'perp' ? 'Elles se coupent en formant un angle droit : elles sont perpendiculaires.' : 'Elles se coupent, mais pas en angle droit.', 'Les droites se coupent-elles ? Si oui, l’angle est-il droit comme le coin d’une feuille ?', { visual: twoLines(kind, ang, off) });
        }
        if (t === 'vf') {
          const [k, truth, why] = pick([
            ['Deux droites parallèles ne se coupent jamais.', true, 'Elles gardent toujours le même écart.'],
            ['Deux droites perpendiculaires se coupent en formant un angle droit.', true, 'C’est la définition.'],
            ['Deux droites qui ne se coupent pas sur le dessin sont forcément parallèles.', false, 'Il faut prolonger les traits : elles peuvent se couper plus loin.'],
            ['On vérifie un angle droit avec une équerre.', true, 'L’équerre a un angle droit.'],
            ['Les deux côtés d’un même coin de carré sont parallèles.', false, 'Ils sont perpendiculaires : ils forment un angle droit.'],
            ['Les côtés opposés d’un rectangle sont parallèles.', true, 'Ils ont toujours le même écart.'],
            ['Deux droites peuvent être à la fois parallèles et perpendiculaires.', false, 'Parallèles : jamais de point commun. Perpendiculaires : elles se coupent.'],
            ['Les rails d’une voie de train sont parallèles.', true, 'L’écart entre les rails est toujours le même.'],
          ]);
          return ML.vf(ML.fp('G2', t, k), k, truth, `${truth ? 'Vrai' : 'Faux'}. ${why}`, 'Pense à la règle et à l’équerre.');
        }
        const [a, b, c] = shuffle(['d₁', 'd₂', 'd₃', 'd', 'Δ', 'e']).slice(0, 3);
        const [txt, right] = pick([
          [`${a} est perpendiculaire à ${c} et ${b} est perpendiculaire à ${c}. Que peut-on dire de ${a} et ${b} ?`, 'parallèles'],
          [`${a} est parallèle à ${c} et ${b} est parallèle à ${c}. Que peut-on dire de ${a} et ${b} ?`, 'parallèles'],
          [`${a} est parallèle à ${b} et ${c} est perpendiculaire à ${a}. Que peut-on dire de ${c} et ${b} ?`, 'perpendiculaires'],
        ]);
        return ML.qc(ML.fp('G2', t, txt), txt, right, ['parallèles', 'perpendiculaires', 'on ne peut rien dire'], right === 'parallèles' ? 'Dessine-les : elles vont dans la même direction, elles sont parallèles.' : 'Une droite qui coupe l’une de deux parallèles à angle droit coupe aussi l’autre à angle droit.', 'Fais un petit dessin à main levée.');
      },
      defi() {
        const n = R(2, 6),
          m = R(2, 6),
          t = pick(['points', 'rect']);
        if (t === 'points') return ML.qn(ML.fp('G2d', t, n, m), `On trace ${n} droites parallèles, puis ${m} droites perpendiculaires à celles-ci. Combien de points d’intersection obtient-on ?`, n * m, `Chacune des ${m} droites coupe les ${n} parallèles : ${m} × ${n} = ${n * m}.`, 'Dessine un petit quadrillage.');
        return ML.qn(ML.fp('G2d', t, n, m), `On trace ${n} droites horizontales parallèles et ${m} droites verticales. Combien de rectangles voit-on (toutes tailles) ?`, C2(n) * C2(m), `Un rectangle = 2 horizontales parmi ${n} (${C2(n)} choix) et 2 verticales parmi ${m} (${C2(m)} choix) : ${C2(n)} × ${C2(m)} = ${C2(n) * C2(m)}.`, 'Un rectangle est délimité par 2 traits horizontaux et 2 verticaux.');
      },
    },
    ML.lesson(
      [['Les rails', 'Les deux rails d’un train ne se rapprochent jamais : sinon le train tomberait !', twoLines('para', 0, 50)], ['Le coin de la feuille', 'Le bord du haut et le bord de gauche d’une feuille forment un angle droit.']],
      [['Parallèles', 'Deux droites parallèles gardent toujours le même écart : elles ne se coupent jamais.', twoLines('para', -20, 60)], ['Perpendiculaires', 'Deux droites perpendiculaires se coupent en formant un angle droit. On le vérifie avec l’équerre.', twoLines('perp', -20, 40)], ['Sécantes', 'Deux droites qui se coupent sont sécantes. Si l’angle est droit, elles sont en plus perpendiculaires.']],
      'Sur une sphère comme la Terre, les « droites » sont des grands cercles, et deux d’entre eux se coupent toujours ! Les méridiens qui semblent parallèles à l’équateur se rejoignent aux pôles.'
    )
  );

  // G3 : polygones
  const POLY = { 3: 'triangle', 4: 'quadrilatère', 5: 'pentagone', 6: 'hexagone', 7: 'heptagone', 8: 'octogone', 9: 'ennéagone', 10: 'décagone', 12: 'dodécagone' };
  const polySVG = (k, rot, jit) => {
    const pts = [];
    for (let i = 0; i < k; i++) {
      const a = rot + (i * 360) / k + (jit ? R(-12, 12) : 0),
        rr = 64 + (jit ? R(-14, 10) : 0);
      pts.push([90 + rr * Math.cos(rad(a)), 85 + rr * Math.sin(rad(a))]);
    }
    return svg(180, 170, `<polygon points="${pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="color-mix(in srgb,var(--geo) 20%,transparent)" stroke="var(--geo)" stroke-width="3.5" stroke-linejoin="round"/>`, 'polygone', 200);
  };
  ML.add(
    { code: 'G3', domain: 'G', title: 'Polygones : reconnaître, nommer, décrire', short: 'Polygones', level: 'CE2', prereq: ['G1'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['nom', 'cotes'] : tier === 2 ? ['nom', 'sommets', 'cotesNom'] : ['diag', 'cotesNom', 'nom']);
        const k = tier === 1 ? R(3, 6) : pick([3, 4, 5, 6, 7, 8]);
        const rot = R(0, 23) * 15,
          jit = tier > 1;
        if (t === 'nom') return ML.qc(ML.fp('G3', t, k, rot, jit), 'Comment s’appelle ce polygone ?', POLY[k], shuffle(Object.values(POLY).filter((x) => x !== POLY[k]).slice(0, 5)), `Il a ${k} côtés : c’est un ${POLY[k]}.`, 'Compte les côtés.', { visual: polySVG(k, rot, jit) });
        if (t === 'cotes') return ML.qn(ML.fp('G3', t, k, rot), 'Combien de côtés a ce polygone ?', k, `Il a ${k} côtés.`, 'Pose ton doigt sur un coin et fais le tour en comptant.', { visual: polySVG(k, rot, false) });
        if (t === 'sommets') return ML.qn(ML.fp('G3', t, k), `Combien de sommets a un ${POLY[k]} ?`, k, `Un ${POLY[k]} a ${k} côtés et ${k} sommets.`, 'Un polygone a autant de sommets que de côtés.');
        if (t === 'cotesNom') {
          const kk = pick([5, 6, 7, 8, 10, 12]);
          return ML.qn(ML.fp('G3', t, kk), `Combien de côtés a un ${POLY[kk]} ?`, kk, `${POLY[kk][0].toUpperCase() + POLY[kk].slice(1)} : ${kk} côtés.`, 'penta = 5, hexa = 6, hepta = 7, octo = 8, déca = 10, dodéca = 12.');
        }
        return ML.qn(ML.fp('G3', t, k), `Combien de diagonales a un ${POLY[k]} ?`, (k * (k - 3)) / 2, `Chaque sommet est relié à ${k - 3} sommets non voisins : ${k} × ${k - 3} ÷ 2 = ${(k * (k - 3)) / 2}.`, 'Une diagonale relie deux sommets qui ne sont pas voisins. Dessine-le !', { visual: polySVG(k, rot, false) });
      },
      defi() {
        const k = R(9, 20);
        return ML.qn(ML.fp('G3d', k), `Un polygone a ${k} côtés. Combien a-t-il de diagonales ?`, (k * (k - 3)) / 2, `Chaque sommet envoie ${k - 3} diagonales ; ${k} × ${k - 3} = ${k * (k - 3)}, et chaque diagonale est comptée deux fois : ${(k * (k - 3)) / 2}.`, 'Combien de diagonales partent d’un sommet ? Attention aux doublons.');
      },
    },
    ML.lesson(
      [['Les panneaux', 'Le panneau STOP a 8 côtés : c’est un octogone. Le panneau « cédez le passage » est un triangle.'], ['Les alvéoles', 'Les abeilles construisent des cases en forme d’hexagone.', polySVG(6, 0, false)]],
      [['Un polygone', 'Un polygone est une figure fermée faite de segments : ses côtés. Les coins sont ses sommets.'], ['Les noms', '3 côtés : triangle. 4 : quadrilatère. 5 : pentagone. 6 : hexagone. 8 : octogone.', polySVG(5, -90, false)], ['Les diagonales', 'Une diagonale relie deux sommets qui ne sont pas côte à côte.']],
      'Les abeilles choisissent l’hexagone parce que c’est la forme qui permet de paver une surface en utilisant le moins de cire possible. Un mathématicien l’a démontré en 1999 seulement !'
    )
  );

  // G4 : angles
  const angSVG = (deg, rot) => {
    const cx = 140,
      cy = 120,
      L = 110;
    const a1 = -rot,
      a2 = -rot - deg;
    let s = ln(cx, cy, cx + L * Math.cos(rad(a1)), cy + L * Math.sin(rad(a1))) + ln(cx, cy, cx + L * Math.cos(rad(a2)), cy + L * Math.sin(rad(a2)));
    if (deg === 90) {
      const u = [Math.cos(rad(a1)), Math.sin(rad(a1))],
        v = [Math.cos(rad(a2)), Math.sin(rad(a2))],
        q = 18;
      s += `<path d="M${cx + q * u[0]} ${cy + q * u[1]} L${cx + q * u[0] + q * v[0]} ${cy + q * u[1] + q * v[1]} L${cx + q * v[0]} ${cy + q * v[1]}" fill="none" stroke="var(--coral)" stroke-width="2.5"/>`;
    } else s += `<path d="M${(cx + 26 * Math.cos(rad(a1))).toFixed(1)} ${(cy + 26 * Math.sin(rad(a1))).toFixed(1)} A26 26 0 ${deg > 180 ? 1 : 0} 0 ${(cx + 26 * Math.cos(rad(a2))).toFixed(1)} ${(cy + 26 * Math.sin(rad(a2))).toFixed(1)}" fill="none" stroke="var(--coral)" stroke-width="2.5"/>`;
    return svg(280, 240, s + dot(cx, cy, ''), 'angle', 260);
  };
  ML.add(
    { code: 'G4', domain: 'G', title: 'Angles : comparer, reconnaître l’angle droit', short: 'Les angles', level: 'CM1', prereq: ['G2'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['type'] : tier === 2 ? ['type', 'compare', 'heure'] : ['heure', 'compare', 'type', 'vf']);
        const C3 = ['plus petit que l’angle droit', 'un angle droit', 'plus grand que l’angle droit'];
        if (t === 'type') {
          const k = R(0, 2);
          const deg = k === 1 ? 90 : k === 0 ? R(tier === 1 ? 20 : 45, tier === 1 ? 60 : 76) : R(tier === 1 ? 120 : 104, tier === 1 ? 160 : 130),
            rot = R(0, 11) * 15;
          return ML.qc(ML.fp('G4', t, deg, rot), 'Cet angle est…', C3[k], C3, k === 1 ? 'Il est exactement comme le coin de l’équerre : c’est un angle droit.' : k === 0 ? 'Il est plus fermé que le coin de l’équerre : il est plus petit que l’angle droit.' : 'Il est plus ouvert que le coin de l’équerre : il est plus grand que l’angle droit.', 'Compare avec le coin d’une feuille.', { visual: angSVG(deg, rot) });
        }
        if (t === 'compare') {
          const gap = tier === 2 ? 30 : 20;
          const a = R(4, 16) * 10;
          let b = R(4, 16) * 10;
          while (Math.abs(b - a) < gap) b = R(4, 16) * 10;
          const r1 = R(0, 7) * 15,
            r2 = R(0, 7) * 15;
          return ML.qc(ML.fp('G4', t, a, b, r1, r2), 'Quel angle est le plus grand : le rouge (1) ou le vert (2) ?', a > b ? 'l’angle 1' : 'l’angle 2', ['l’angle 1', 'l’angle 2', 'ils sont égaux'], 'C’est l’angle le plus ouvert, peu importe la longueur des traits.', 'Un angle se compare par son ouverture, pas par la longueur de ses côtés.', {
            visual: `<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><div style="color:var(--coral)">1${angSVG(a, r1).replace('max-width:260px', 'max-width:180px')}</div><div style="color:var(--ok,#2a8a4a)">2${angSVG(b, r2).replace('max-width:260px', 'max-width:180px')}</div></div>`,
          });
        }
        if (t === 'heure') {
          const h = pick([1, 2, 3, 4, 5, 7, 8, 9, 10, 11]);
          const d = Math.min(30 * h, 360 - 30 * h);
          const k = d === 90 ? 1 : d < 90 ? 0 : 2;
          return ML.qc(ML.fp('G4', t, h), `À ${h} h pile, l’angle entre les aiguilles est…`, C3[k], C3, `À 3 h et à 9 h, les aiguilles forment un angle droit. À ${h} h, l’angle est ${k === 1 ? 'droit' : C3[k]}.`, 'À 3 h, les aiguilles font un angle droit.', { visual: A.svgClock ? A.svgClock(h, 0, { size: 140 }) : '' });
        }
        const [k, truth, why] = pick([
          ['Si on allonge les côtés d’un angle, l’angle devient plus grand.', false, 'L’angle dépend seulement de l’ouverture, pas de la longueur des côtés.'],
          ['On peut vérifier un angle droit avec une équerre.', true, 'L’équerre a un angle droit : on la pose dans le coin.'],
          ['Un carré a quatre angles droits.', true, 'Le rectangle aussi.'],
          ['Pour comparer deux angles, on peut utiliser du papier calque.', true, 'On décalque le premier et on le pose sur le second.'],
          ['Deux angles superposables sont égaux.', true, 'S’ils se recouvrent exactement, ils ont la même ouverture.'],
          ['Un triangle peut avoir deux angles droits.', false, 'Les deux côtés seraient parallèles : le triangle ne se fermerait jamais.'],
          ['Un losange a toujours quatre angles droits.', false, 'Seulement si c’est un carré.'],
        ]);
        return ML.vf(ML.fp('G4', t, k), k, truth, `${truth ? 'Vrai' : 'Faux'}. ${why}`, 'Pense à l’équerre et au papier calque.');
      },
      defi() {
        const n = R(2, 9),
          fig = pick([['carré', 4], ['rectangle', 4], ['triangle rectangle', 1]]);
        return ML.qn(ML.fp('G4d', n, fig[0]), `On dessine ${n} ${fig[0].replace(/(\S+)/g, '$1s')} séparés. Combien d’angles droits y a-t-il en tout, dans les coins de ces figures ?`, n * fig[1], `Un ${fig[0]} a ${fig[1]} angle${fig[1] > 1 ? 's' : ''} droit${fig[1] > 1 ? 's' : ''} : ${n} × ${fig[1]} = ${n * fig[1]}.`, `Combien d’angles droits dans un seul ${fig[0]} ?`);
      },
    },
    ML.lesson(
      [['Le coin de la feuille', 'Le coin d’une feuille est un angle droit. Les autres angles sont plus fermés ou plus ouverts.'], ['Le livre', 'Ouvre un livre doucement : l’angle entre les pages grandit.']],
      [['L’angle droit', 'C’est l’angle du coin de l’équerre. On le marque d’un petit carré.', angSVG(90, 0)], ['Plus petit que l’angle droit', 'Il est plus fermé que le coin de l’équerre.', angSVG(45, 0)], ['Plus grand que l’angle droit', 'Il est plus ouvert que le coin de l’équerre.', angSVG(130, 0)], ['Attention', 'La taille d’un angle ne dépend pas de la longueur de ses côtés, seulement de son ouverture. Pour comparer deux angles, on peut en décalquer un et le poser sur l’autre.']],
      'Les angles se mesurent en degrés : l’angle droit fait 90°. Tu l’apprendras au CM2. Ce nombre vient des Babyloniens, qui comptaient en base 60, il y a plus de 4 000 ans.'
    )
  );

  // G5 : le cercle, ensemble de points à la même distance du centre (rayon et diamètre sont au programme de 6e)
  const circSVG = (k, ang, seg) => {
    const a = rad(ang), x = 110 + 62 * k * Math.cos(a), y = 100 + 62 * k * Math.sin(a);
    return svg(220, 200, `<circle cx="110" cy="100" r="62" fill="none" stroke="var(--geo)" stroke-width="3.5"/>` + (seg ? ln(110, 100, x, y, 'var(--coral)') : '') + dot(110, 100, 'O') + dot(x, y, 'A'), 'cercle', 220);
  };
  ML.add(
    { code: 'G5', domain: 'G', title: 'Le cercle et le compas', short: 'Le cercle', level: 'CM1', prereq: ['G1'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['compas', 'ou'] : tier === 2 ? ['compas', 'place', 'ou', 'vf'] : ['place', 'vf', 'deux']);
        const [O, P, Q] = letters(3);
        if (t === 'compas') {
          const r = R(2, 15);
          return ML.qn(ML.fp('G5', t, r, O, P), `On trace le cercle de centre ${O} avec un écartement de compas de ${r} cm. ${P} est un point du cercle. Combien mesure ${O}${P} ?`, r, `Tous les points du cercle sont à ${r} cm du centre : ${O}${P} = ${r} cm.`, 'L’écartement du compas, c’est la distance du centre à chaque point du cercle.', { unit: 'cm' });
        }
        if (t === 'ou') {
          const k = R(0, 2), kk = [pick([0.4, 0.5, 0.6]), 1, 1.27][k], ang = R(0, 23) * 15, W = ['à l’intérieur du cercle', 'sur le cercle', 'à l’extérieur du cercle'];
          return ML.qc(ML.fp('G5', t, kk, ang), 'Où se trouve le point A ?', W[k], W, k === 1 ? 'Il est sur la ligne : c’est un point du cercle.' : k === 0 ? 'Il est plus près du centre O que la ligne.' : 'Il est plus loin du centre O que la ligne.', 'Le cercle, c’est la ligne.', { visual: circSVG(kk, ang) });
        }
        if (t === 'place') {
          const r = R(3, 12), k = R(0, 2), d = k === 1 ? r : k === 0 ? R(1, r - 1) : R(r + 1, r + 6), W = ['à l’intérieur du cercle', 'sur le cercle', 'à l’extérieur du cercle'];
          return ML.qc(ML.fp('G5', t, r, d), `On trace le cercle de centre ${O} avec un écartement de compas de ${r} cm. Le point ${P} est à ${d} cm de ${O}. Où est ${P} ?`, W[k], W, `Les points du cercle sont tous à ${r} cm de ${O}. ${P} est à ${d} cm : il est ${W[k]}.`, `Compare ${d} cm et ${r} cm.`);
        }
        if (t === 'deux') {
          const r = R(2, 20);
          return ML.qn(ML.fp('G5', t, r, O), `Le point ${O} est le centre d’un cercle tracé avec un écartement de compas de ${r} cm. ${P} et ${Q} sont sur le cercle. Combien font ${O}${P} + ${O}${Q} ?`, 2 * r, `${O}${P} = ${r} cm et ${O}${Q} = ${r} cm : ${r} + ${r} = ${2 * r} cm.`, 'Tous les points du cercle sont à la même distance du centre.', { unit: 'cm' });
        }
        const [k, truth, why] = pick([
          ['Tous les points d’un cercle sont à la même distance du centre.', true, 'C’est ce qui fait un cercle.'],
          ['Le centre est un point du cercle.', false, 'Le cercle, c’est la ligne. Le centre est au milieu, pas dessus.'],
          ['Pour tracer un cercle, on plante la pointe du compas au centre.', true, 'La mine tourne autour.'],
          ['Si on écarte plus le compas, le cercle est plus petit.', false, 'Plus le compas est écarté, plus le cercle est grand.'],
          ['Un cercle a des côtés.', false, 'C’est une ligne courbe : il n’a ni côté ni sommet.'],
          ['Avec le compas, on peut reporter une longueur.', true, 'On garde le même écartement et on le déplace.'],
          ['Le disque, c’est tout l’intérieur du cercle, avec le bord.', true, 'Le cercle est la ligne, le disque est la surface.'],
        ]);
        return ML.vf(ML.fp('G5', t, k), k, truth, `${truth ? 'Vrai' : 'Faux'}. ${why}`, 'Pense à la façon dont on trace un cercle au compas.');
      },
      defi() {
        const r = R(3, 12), [O, P, Q] = letters(3);
        const c = R(2, 2 * r - 1);
        return ML.qn(ML.fp('G5d', r, c), `${P} et ${Q} sont sur le cercle de centre ${O}, tracé avec un écartement de compas de ${r} cm. ${P}${Q} mesure ${c} cm. Quel est le périmètre du triangle ${O}${P}${Q} ?`, 2 * r + c, `${O}${P} = ${O}${Q} = ${r} cm. ${r} + ${r} + ${c} = ${2 * r + c} cm.`, `Combien mesurent ${O}${P} et ${O}${Q} ?`, { unit: 'cm' });
      },
    },
    ML.lesson(
      [['Le compas', 'Pour tracer un cercle parfait, on utilise un compas : la pointe reste au centre, la mine tourne autour.'], ['Le jeu de la corde', 'Attache une corde à un piquet et tourne en la gardant bien tendue : tes pas dessinent un cercle !']],
      [['Même distance', 'Tous les points du cercle sont à la même distance du centre.', circSVG(1, -30, true)], ['L’écartement', 'La distance entre la pointe et la mine du compas, c’est la distance du centre au cercle. Plus on écarte, plus le cercle est grand.'], ['Cercle ou disque ?', 'Le cercle est la ligne. Le disque est toute la surface à l’intérieur, avec le bord.']],
      'Les jardiniers tracent leurs massifs ronds sans compas : un piquet au centre, une ficelle tendue, et on tourne autour !'
    )
  );

  // G6 : triangles particuliers
  const triType = () => {
    const k = pick(['equi', 'iso', 'rect', 'quel']);
    if (k === 'equi') {
      const a = R(2, 15);
      return [k, [a, a, a]];
    }
    if (k === 'iso') {
      const a = R(3, 15);
      let b = R(1, 2 * a - 1);
      while (b === a) b = R(1, 2 * a - 1);
      return [k, shuffle([a, a, b])];
    }
    if (k === 'rect') {
      const [x, y, z] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20]]);
      return [k, shuffle([x, y, z])];
    }
    let s;
    do {
      s = [R(3, 15), R(3, 15), R(3, 15)].sort((p, q) => p - q);
    } while (s[0] === s[1] || s[1] === s[2] || s[0] + s[1] <= s[2] || s[0] * s[0] + s[1] * s[1] === s[2] * s[2]);
    return [k, shuffle(s)];
  };
  const TRI = { equi: 'équilatéral', iso: 'isocèle (mais pas équilatéral)', rect: 'rectangle', quel: 'quelconque' };
  ML.add(
    { code: 'G6', domain: 'G', title: 'Triangles particuliers', short: 'Les triangles', level: 'CM1', prereq: ['G3', 'G4'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['nature', 'def'] : tier === 2 ? ['nature', 'perim', 'def'] : ['nature', 'perimInv', 'perim']);
        if (t === 'nature') {
          let [k, s] = triType();
          if (k === 'rect' && tier < 3) [k, s] = ['equi', [s[0], s[0], s[0]]];
          const txt = k === 'rect' ? `Un triangle a des côtés de ${s.join(' cm, ')} cm et un angle droit. Il est…` : `Un triangle a des côtés de ${s.join(' cm, ')} cm. Il est…`;
          return ML.qc(ML.fp('G6', t, k, s.join('-')), txt, TRI[k], Object.values(TRI), k === 'equi' ? 'Ses 3 côtés sont égaux : équilatéral.' : k === 'iso' ? 'Il a 2 côtés égaux : isocèle.' : k === 'rect' ? 'Il a un angle droit : rectangle.' : 'Ses côtés sont tous différents et il n’a pas d’angle droit : quelconque.', 'Compte les côtés de même longueur.');
        }
        if (t === 'def') {
          const [txt, right] = pick([['Un triangle qui a 3 côtés égaux est…', 'équilatéral'], ['Un triangle qui a 2 côtés égaux est…', 'isocèle'], ['Un triangle qui a un angle droit est…', 'rectangle'], ['Un triangle sans côtés égaux ni angle droit est…', 'quelconque']]);
          return ML.qc(ML.fp('G6', t, txt), txt, right, ['équilatéral', 'isocèle', 'rectangle', 'quelconque'], `On dit ${right}.`, 'Équi = égal, latéral = côté.');
        }
        if (t === 'perim') {
          const k = pick(['equi', 'iso']),
            a = R(2, 25),
            b = R(2, 2 * a - 1);
          if (k === 'equi') return ML.qn(ML.fp('G6', t, k, a), `Quel est le périmètre d’un triangle équilatéral de ${a} cm de côté ?`, 3 * a, `3 côtés égaux : 3 × ${a} = ${3 * a} cm.`, 'Équilatéral : les 3 côtés ont la même longueur.', { unit: 'cm' });
          return ML.qn(ML.fp('G6', t, k, a, b), `Un triangle isocèle a deux côtés de ${a} cm et une base de ${b} cm. Quel est son périmètre ?`, 2 * a + b, `${a} + ${a} + ${b} = ${2 * a + b} cm.`, 'Le périmètre, c’est le tour : additionne les 3 côtés.', { unit: 'cm' });
        }
        const a = R(3, 25),
          b = R(2, 2 * a - 1);
        return ML.qn(ML.fp('G6', t, a, b), `Un triangle isocèle a un périmètre de ${2 * a + b} cm et une base de ${b} cm. Combien mesure chacun des deux côtés égaux ?`, a, `${2 * a + b} − ${b} = ${2 * a}, puis ${2 * a} ÷ 2 = ${a} cm.`, 'Enlève la base, puis partage en deux.', { unit: 'cm' });
      },
      defi() {
        const b = R(3, 20), k = R(2, 5), n = pick([2, 3]);
        if (Math.random() < 0.5) return ML.qn(ML.fp('G6d', b, n), `Un triangle isocèle a une base de ${b} cm. Chacun des deux côtés égaux est ${n} fois plus long que la base. Quel est son périmètre ?`, b * (2 * n + 1), `Côtés égaux : ${n} × ${b} = ${n * b} cm. Périmètre : ${n * b} + ${n * b} + ${b} = ${b * (2 * n + 1)} cm.`, 'Calcule d’abord la longueur d’un côté égal.', { unit: 'cm' });
        return ML.qn(ML.fp('G6d2', b, k), `Avec un fil de ${3 * b * k} cm, on forme ${k} triangles équilatéraux identiques, sans reste. Combien mesure un côté ?`, b, `${3 * b * k} ÷ ${k} = ${3 * b} cm par triangle, puis ${3 * b} ÷ 3 = ${b} cm.`, 'Partage d’abord le fil entre les triangles.', { unit: 'cm' });
      },
    },
    ML.lesson(
      [['Le toit', 'Le pignon d’une maison est souvent un triangle isocèle : les deux pentes du toit sont égales.'], ['L’équerre', 'Ton équerre est un triangle rectangle : elle a un angle droit.']],
      [['Équilatéral', 'Ses 3 côtés sont égaux (et ses 3 angles aussi).'], ['Isocèle', 'Il a 2 côtés égaux. Le troisième s’appelle la base.'], ['Rectangle', 'Il a un angle droit.'], ['Les deux à la fois', 'Un triangle peut être rectangle et isocèle : c’est la moitié d’un carré coupé en diagonale !']],
      'Les bâtisseurs égyptiens fabriquaient un angle droit avec une corde à 13 nœuds : en formant un triangle de côtés 3, 4 et 5 intervalles, on obtient forcément un angle droit.'
    )
  );

  // G7 : symétrie axiale
  const symGrid = (cols, axis, p, row, show2) => {
    const s0 = 30,
      rows = 5;
    let s = '';
    for (let i = 0; i <= cols; i++) s += ln(10 + i * s0, 10, 10 + i * s0, 10 + rows * s0, 'currentColor', 0.6, 'opacity="0.35"');
    for (let j = 0; j <= rows; j++) s += ln(10, 10 + j * s0, 10 + cols * s0, 10 + j * s0, 'currentColor', 0.6, 'opacity="0.35"');
    for (let i = 0; i < cols; i++) s += `<text x="${25 + i * s0}" y="${rows * s0 + 30}" text-anchor="middle" font-size="13" fill="currentColor">${i + 1}</text>`;
    s += ln(10 + axis * s0, 2, 10 + axis * s0, 18 + rows * s0, 'var(--coral)', 3, 'stroke-dasharray="7 5"');
    s += `<circle cx="${25 + (p - 1) * s0}" cy="${25 + row * s0}" r="9" fill="var(--geo)"/>`;
    if (show2) s += `<circle cx="${25 + (show2 - 1) * s0}" cy="${25 + row * s0}" r="9" fill="none" stroke="var(--geo)" stroke-width="3" stroke-dasharray="4 3"/>`;
    return svg(cols * s0 + 20, rows * s0 + 40, s, 'quadrillage et axe', 440);
  };
  const AXES = [['un carré', '4'], ['un rectangle (pas carré)', '2'], ['un triangle équilatéral', '3'], ['un triangle isocèle (pas équilatéral)', '1'], ['un losange (pas carré)', '2'], ['un hexagone régulier', '6'], ['un triangle quelconque', '0'], ['un cercle', 'une infinité'], ['la lettre A', '1'], ['la lettre H', '2'], ['la lettre F', '0'], ['la lettre T', '1'], ['la lettre X', '2'], ['la lettre N', '0'], ['un pentagone régulier', '5'], ['la lettre M', '1']];
  ML.add(
    { code: 'G7', domain: 'G', title: 'Symétrie axiale', short: 'Symétrie', level: 'CE2', prereq: ['G1'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['grille', 'grille', 'axes'] : tier === 2 ? ['grille', 'axes', 'vf'] : ['axes', 'grille', 'vf']);
        if (t === 'grille') {
          const cols = 12,
            axis = R(4, 8),
            d = R(1, Math.min(axis, cols - axis)),
            left = pick([true, false]),
            p = left ? axis - d + 1 : axis + d,
            row = R(0, 4);
          const ans = left ? axis + d : axis - d + 1;
          return ML.qn(ML.fp('G7', t, axis, p, row), 'Le pointillé rouge est l’axe de symétrie. Dans quelle colonne se trouve le symétrique du rond vert ?', ans, `Le rond est à ${d} carreau${d > 1 ? 'x' : ''} de l’axe ; son symétrique est à ${d} carreau${d > 1 ? 'x' : ''} de l’autre côté : colonne ${ans}.`, 'Compte les carreaux entre le rond et l’axe, puis reporte-les de l’autre côté.', { visual: symGrid(cols, axis, p, row), diagnose: (r) => (A.num(r) === p ? { key: 'meme', msg: 'C’est la colonne du rond lui-même : son symétrique est de l’autre côté de l’axe.' } : null) });
        }
        if (t === 'axes') {
          const [obj, right] = pick(tier === 1 ? AXES.slice(0, 4).concat(AXES.slice(8, 10)) : AXES);
          return ML.qc(ML.fp('G7', t, obj), `Combien d’axes de symétrie a ${obj} ?`, right, ['0', '1', '2', '3', '4', '5', '6', 'une infinité'].filter((x) => x !== right).sort(() => Math.random() - 0.5), `${obj[0].toUpperCase() + obj.slice(1)} a ${right} axe${right === '0' || right === '1' ? '' : 's'} de symétrie.`, 'Imagine que tu plies la figure : les deux moitiés se superposent-elles ?');
        }
        const [k, truth, why] = pick([
          ['Le symétrique d’un point situé sur l’axe est le point lui-même.', true, 'Il ne bouge pas quand on plie.'],
          ['La symétrie axiale change les longueurs.', false, 'Elle conserve les longueurs : la figure symétrique est superposable.'],
          ['Une figure et sa symétrique ont la même aire.', true, 'Elles se superposent par pliage.'],
          ['Le symétrique d’un segment est un segment de même longueur.', true, 'La symétrie conserve les longueurs.'],
          ['Un point et son symétrique sont à la même distance de l’axe.', true, 'Chacun d’un côté, à la même distance.'],
          ['Dans un miroir, la droite et la gauche restent à leur place.', false, 'Le miroir inverse la gauche et la droite.'],
        ]);
        return ML.vf(ML.fp('G7', t, k), k, truth, `${truth ? 'Vrai' : 'Faux'}. ${why}`, 'Pense au pliage le long de l’axe.');
      },
      defi() {
        const cols = 14,
          a1 = R(4, 6),
          a2 = R(8, 10),
          p = R(1, a1);
        const s1 = 2 * a1 + 1 - p,
          s2 = 2 * a2 + 1 - s1;
        return ML.qn(ML.fp('G7d', a1, a2, p), `Le rond est en colonne ${p}. On prend son symétrique par rapport à l’axe qui passe entre les colonnes ${a1} et ${a1 + 1}, puis le symétrique de ce nouveau point par rapport à l’axe entre les colonnes ${a2} et ${a2 + 1}. Dans quelle colonne arrive-t-on ?`, s2, `Premier symétrique : colonne ${s1}. Second : colonne ${s2}.`, 'Fais-le en deux étapes, en comptant les carreaux jusqu’à chaque axe.', { visual: symGrid(cols, a1, p, 2) });
      },
    },
    ML.lesson(
      [['Le papillon', 'Les ailes d’un papillon sont symétriques : si on le pliait en deux, elles se superposeraient.'], ['La tache d’encre', 'Fais une tache de peinture, plie la feuille : tu obtiens une figure symétrique !']],
      [['L’axe', 'L’axe de symétrie est la ligne de pliage. Les deux moitiés se superposent.'], ['Sur un quadrillage', 'Le symétrique d’un point est à la même distance de l’axe, de l’autre côté.', symGrid(10, 5, 3, 2, 8)], ['Les axes d’une figure', 'Un rectangle a 2 axes, un carré 4, un cercle une infinité.']],
      'Le corps humain est presque symétrique, mais pas tout à fait : le cœur est un peu à gauche et la plupart des visages sont légèrement différents à droite et à gauche.'
    )
  );

  // G8 : solides
  const SOL = [['un cube', 6, 12, 8], ['un pavé droit', 6, 12, 8], ['une pyramide à base carrée', 5, 8, 5], ['une pyramide à base triangulaire', 4, 6, 4], ['un prisme à base triangulaire', 5, 9, 6]];
  const PRE = { 3: 'triangulaire', 4: 'carrée', 5: 'pentagonale', 6: 'hexagonale', 7: 'heptagonale', 8: 'octogonale' };
  ML.add(
    { code: 'G8', domain: 'G', title: 'Solides : faces, arêtes, sommets, patrons', short: 'Les solides', level: 'CE2', prereq: ['G3'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['nom', 'compte'] : tier === 2 ? ['compte', 'nom', 'patron'] : ['general', 'compte', 'patron']);
        if (t === 'nom') {
          const [desc, right] = pick([['J’ai 6 faces carrées toutes pareilles.', 'le cube'], ['J’ai 6 faces rectangulaires, comme une boîte à chaussures.', 'le pavé droit'], ['Je roule, et j’ai deux faces plates en forme de disque.', 'le cylindre'], ['Je n’ai aucune face plate et je roule dans tous les sens.', 'la boule'], ['J’ai une pointe et une base en forme de disque.', 'le cône'], ['J’ai une base carrée et 4 faces triangulaires qui se rejoignent en une pointe.', 'la pyramide']]);
          return ML.qc(ML.fp('G8', t, desc), `Qui suis-je ? ${desc}`, right, ['le cube', 'le pavé droit', 'le cylindre', 'la boule', 'le cône', 'la pyramide'].filter((x) => x !== right).sort(() => Math.random() - 0.5), `C’est ${right}.`, 'Pense aux objets de la maison : dé, boîte, canette, ballon, cornet de glace.');
        }
        if (t === 'compte') {
          const [s, F, Ar, S] = pick(SOL),
            k = pick(['faces', 'arêtes', 'sommets']);
          const v = k === 'faces' ? F : k === 'arêtes' ? Ar : S;
          return ML.qn(ML.fp('G8', t, s, k), `Combien ${s.startsWith('une') ? 'une' : 'un'} ${s.slice(s.indexOf(' ') + 1)} a-t-${s.startsWith('une') ? 'elle' : 'il'} de ${k} ?`, v, `${s[0].toUpperCase() + s.slice(1)} : ${F} faces, ${Ar} arêtes, ${S} sommets.`, 'Faces : les surfaces plates. Arêtes : les bords. Sommets : les coins.');
        }
        if (t === 'patron') {
          const [s, right, wrongs] = pick([['d’un cube', '6 carrés', ['4 carrés', '8 carrés', '6 rectangles quelconques']], ['d’une pyramide à base carrée', '1 carré et 4 triangles', ['4 carrés et 1 triangle', '5 triangles', '1 carré et 3 triangles']], ['d’un prisme à base triangulaire', '2 triangles et 3 rectangles', ['3 triangles et 2 rectangles', '5 rectangles', '2 triangles et 4 rectangles']], ['d’une pyramide à base triangulaire', '4 triangles', ['3 triangles', '1 carré et 3 triangles', '6 triangles']], ['d’un cylindre', '2 disques et 1 rectangle', ['1 disque et 1 rectangle', '2 disques et 2 rectangles', '3 disques']]]);
          return ML.qc(ML.fp('G8', t, s), `De quoi est fait le patron ${s} ?`, right, wrongs, `Le patron ${s} : ${right}.`, 'Un patron, c’est le solide déplié à plat : une forme par face.');
        }
        const n = R(3, 8),
          sol = pick(['prisme', 'pyramide']),
          k = pick(['faces', 'arêtes', 'sommets']);
        const v = sol === 'prisme' ? { faces: n + 2, arêtes: 3 * n, sommets: 2 * n }[k] : { faces: n + 1, arêtes: 2 * n, sommets: n + 1 }[k];
        return ML.qn(ML.fp('G8', t, n, sol, k), `Combien ${sol === 'prisme' ? 'un prisme' : 'une pyramide'} à base ${PRE[n]} (${n} côtés) a-t-${sol === 'prisme' ? 'il' : 'elle'} de ${k} ?`, v, sol === 'prisme' ? `Prisme à base de ${n} côtés : 2 bases + ${n} faces sur les côtés = ${n + 2} faces ; ${n} sommets en bas et ${n} en haut = ${2 * n} ; ${n} arêtes en bas, ${n} en haut, ${n} verticales = ${3 * n}.` : `Pyramide à base de ${n} côtés : 1 base + ${n} triangles = ${n + 1} faces ; ${n} sommets de la base + la pointe = ${n + 1} ; ${n} arêtes de la base + ${n} vers la pointe = ${2 * n}.`, 'Imagine-le : compte en bas, en haut, puis sur les côtés.');
      },
      defi() {
        const n = R(3, 6),
          k = pick(['3', '2', '1', '0']);
        const v = { 3: 8, 2: 12 * (n - 2), 1: 6 * (n - 2) ** 2, 0: (n - 2) ** 3 }[k];
        return ML.qn(ML.fp('G8d', n, k), `On peint en rouge l’extérieur d’un grand cube fait de ${n} × ${n} × ${n} petits cubes. Combien de petits cubes ont exactement ${k === '0' ? 'aucune face peinte' : k + ' face' + (k === '1' ? '' : 's') + ' peinte' + (k === '1' ? '' : 's')} ?`, v, k === '3' ? 'Ce sont les coins : 8.' : k === '2' ? `Ils sont sur les 12 arêtes, sans les coins : 12 × ${n - 2} = ${v}.` : k === '1' ? `Au milieu des 6 faces : 6 × ${n - 2} × ${n - 2} = ${v}.` : `Ils sont cachés à l’intérieur : ${n - 2} × ${n - 2} × ${n - 2} = ${v}.`, 'Où sont-ils : sur les coins, sur les arêtes, au milieu des faces, ou cachés dedans ?');
      },
    },
    ML.lesson(
      [['Le dé', 'Un dé à jouer est un cube : 6 faces, une pour chaque nombre de 1 à 6.'], ['Les pyramides', 'Les pyramides d’Égypte ont une base carrée et 4 faces triangulaires.']],
      [['Le vocabulaire', 'Une face est une surface plate. Une arête est un bord où deux faces se rencontrent. Un sommet est un coin.'], ['Cube et pavé', 'Tous deux ont 6 faces, 12 arêtes et 8 sommets. Les faces du cube sont des carrés.'], ['Le patron', 'Le patron, c’est le solide déplié à plat. Le patron d’un cube a 6 carrés.']],
      'Pour beaucoup de solides, faces + sommets − arêtes = 2. Pour le cube : 6 + 8 − 12 = 2. C’est la formule d’Euler, un très grand mathématicien suisse du XVIIIe siècle.'
    )
  );

  // G9 : repérage sur quadrillage
  const COLS = 'ABCDEFGH';
  const gridMap = (c, r, extra) => {
    const s0 = 32;
    let s = '';
    for (let i = 0; i <= 8; i++) s += ln(30 + i * s0, 10, 30 + i * s0, 10 + 8 * s0, 'currentColor', 0.8, 'opacity="0.4"') + ln(30, 10 + i * s0, 30 + 8 * s0, 10 + i * s0, 'currentColor', 0.8, 'opacity="0.4"');
    for (let i = 0; i < 8; i++) s += `<text x="${46 + i * s0}" y="${8 * s0 + 32}" text-anchor="middle" font-size="15" font-weight="700" fill="currentColor">${COLS[i]}</text><text x="15" y="${10 + (7 - i) * s0 + 21}" text-anchor="middle" font-size="15" font-weight="700" fill="currentColor">${i + 1}</text>`;
    if (c !== null) s += `<text x="${46 + c * s0}" y="${10 + (7 - r) * s0 + 24}" text-anchor="middle" font-size="22">⭐</text>`;
    return svg(8 * s0 + 40, 8 * s0 + 40, s + (extra || ''), 'quadrillage', 300);
  };
  const cell = (c, r) => COLS[c] + (r + 1);
  ML.add(
    { code: 'G9', domain: 'G', title: 'Se repérer sur un quadrillage', short: 'Quadrillage', level: 'CE2', prereq: ['N6'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['lire'] : tier === 2 ? ['lire', 'depl'] : ['depl', 'depl2', 'coord']);
        if (t === 'lire') {
          const c = R(0, 7),
            r = R(0, 7);
          return ML.qc(ML.fp('G9', t, c, r), 'Dans quelle case est l’étoile ?', cell(c, r), [cell(r, c), cell(c, 7 - r), cell(Math.min(7, c + 1), r), cell(c, Math.max(0, r - 1))], `Colonne ${COLS[c]}, ligne ${r + 1} : case ${cell(c, r)}.`, 'D’abord la lettre de la colonne (en bas), puis le numéro de la ligne (à gauche).', { visual: gridMap(c, r) });
        }
        if (t === 'depl' || t === 'depl2') {
          let c = R(0, 7),
            r = R(0, 7);
          const start = cell(c, r);
          const steps = [];
          const n = t === 'depl' ? 2 : 3;
          for (let i = 0; i < n; i++) {
            const opts = [];
            if (c < 7) opts.push(['droite', 1, 0]);
            if (c > 0) opts.push(['gauche', -1, 0]);
            if (r < 7) opts.push(['haut', 0, 1]);
            if (r > 0) opts.push(['bas', 0, -1]);
            const [w, dx, dy] = pick(opts);
            const max = dx > 0 ? 7 - c : dx < 0 ? c : dy > 0 ? 7 - r : r;
            const k = R(1, Math.min(4, max));
            c += dx * k;
            r += dy * k;
            steps.push(`${k} case${k > 1 ? 's' : ''} vers ${w === 'haut' || w === 'bas' ? 'le ' + w : 'la ' + w}`);
          }
          const end = cell(c, r);
          const wr = [cell(Math.min(7, c + 1), r), cell(c, Math.max(0, r - 1)), cell(Math.max(0, c - 1), Math.min(7, r + 1)), cell(r, c)].filter((x) => x !== end);
          return ML.qc(ML.fp('G9', t, start, steps.join()), `Pars de la case ${start}. Avance de ${steps.join(', puis ')}. Où arrives-tu ?`, end, wr, `On arrive en ${end}.`, 'Déplace ton doigt sur le quadrillage, pas à pas.', { visual: gridMap(null, null) });
        }
        const x = R(0, 9),
          y = R(0, 9);
        const s0 = 26;
        let s = '';
        for (let i = 0; i <= 10; i++) s += ln(30 + i * s0, 10, 30 + i * s0, 10 + 10 * s0, 'currentColor', 0.6, 'opacity="0.3"') + ln(30, 10 + i * s0, 30 + 10 * s0, 10 + i * s0, 'currentColor', 0.6, 'opacity="0.3"');
        s += ln(30, 10 + 10 * s0, 30 + 10 * s0, 10 + 10 * s0, 'currentColor', 2.5) + ln(30, 10, 30, 10 + 10 * s0, 'currentColor', 2.5);
        for (let i = 0; i <= 10; i += 2) s += `<text x="${30 + i * s0}" y="${10 * s0 + 30}" text-anchor="middle" font-size="13" fill="currentColor">${i}</text><text x="16" y="${10 + (10 - i) * s0 + 5}" text-anchor="middle" font-size="13" fill="currentColor">${i}</text>`;
        s += dot(30 + x * s0, 10 + (10 - y) * s0, 'P', 'var(--coral)', 12, -8);
        return ML.qm(ML.fp('G9', t, x, y), 'Quelles sont les coordonnées du point P ?', [{ label: 'abscisse (horizontal)', answer: x }, { label: 'ordonnée (vertical)', answer: y }], `P a pour coordonnées (${x} ; ${y}) : ${x} vers la droite, ${y} vers le haut.`, 'On lit d’abord sur l’axe horizontal, puis sur l’axe vertical.', { visual: svg(10 * s0 + 40, 10 * s0 + 40, s, 'repère', 320) });
      },
      defi() {
        const c = R(0, 7),
          r = R(0, 7);
        let c2 = R(0, 7),
          r2 = R(0, 7);
        while (c2 === c && r2 === r) c2 = R(0, 7);
        return ML.qn(ML.fp('G9d', c, r, c2, r2), `Un robot ne se déplace qu’en ligne droite, horizontalement ou verticalement. Combien de cases doit-il parcourir au minimum pour aller de ${cell(c, r)} à ${cell(c2, r2)} ?`, Math.abs(c - c2) + Math.abs(r - r2), `${Math.abs(c - c2)} case${Math.abs(c - c2) > 1 ? 's' : ''} en horizontal et ${Math.abs(r - r2)} en vertical : ${Math.abs(c - c2) + Math.abs(r - r2)}.`, 'Compte séparément les colonnes et les lignes à franchir.', { visual: gridMap(null, null) });
      },
    },
    ML.lesson(
      [['La bataille navale', 'Au jeu de bataille navale, on vise une case en donnant une lettre et un nombre : « B4 ! Touché ! »'], ['Le plan de la ville', 'Sur un plan, on trouve une rue grâce à sa case : « rue des Lilas, D3 ».']],
      [['Une case', 'Une case se repère par sa colonne (une lettre) puis sa ligne (un nombre).', gridMap(2, 3)], ['Se déplacer', 'Pour aller vers la droite, on change de lettre. Pour monter, on change de nombre.'], ['Un point', 'Un point d’un repère a deux coordonnées : (horizontal ; vertical).']],
      'Le GPS repère chaque endroit sur Terre avec deux nombres, la latitude et la longitude : c’est un quadrillage géant posé sur la planète.'
    )
  );

  // G10 : programmes de construction
  ML.add(
    { code: 'G10', domain: 'G', title: 'Suivre un programme de construction', short: 'Programmes', level: 'CM2', prereq: ['G2', 'G5'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['figure'] : tier === 2 ? ['figure', 'longueur'] : ['cercles', 'longueur', 'figure']);
        const [P, Q, S, T] = letters(4);
        if (t === 'figure') {
          const a = R(3, 9),
            b = R(2, a - 1);
          const [prog, right] = pick([
            [`Trace un segment [${P}${Q}] de ${a} cm. En ${P} et en ${Q}, trace des perpendiculaires. Place ${S} et ${T} à ${a} cm de ${Q} et de ${P}, du même côté. Relie ${S} et ${T}.`, 'un carré'],
            [`Trace un segment [${P}${Q}] de ${a} cm. En ${P} et en ${Q}, trace des perpendiculaires. Place ${S} et ${T} à ${b} cm de ${Q} et de ${P}, du même côté. Relie ${S} et ${T}.`, 'un rectangle'],
            [`Trace un segment [${P}${Q}] de ${a} cm. Règle ton compas sur ${a} cm et trace les cercles de centre ${P} et de centre ${Q}. Ils se coupent en ${S}. Relie ${P}, ${Q} et ${S}.`, 'un triangle équilatéral'],
            [`Place un point ${P}. Règle ton compas sur ${a} cm et trace le cercle de centre ${P}.`, 'un cercle'],
            [`Trace un segment [${P}${Q}] de ${a} cm. Règle ton compas sur ${b} cm et trace le cercle de centre ${P}. Place ${S} sur ce cercle, puis relie ${P}, ${Q} et ${S}.`, 'un triangle'],
          ]);
          return ML.qc(ML.fp('G10', t, prog), `Quelle figure obtiens-tu ? ${prog}`, right, ['un carré', 'un rectangle', 'un triangle équilatéral', 'un cercle', 'un triangle'].filter((x) => x !== right).sort(() => Math.random() - 0.5), `On obtient ${right}.`, 'Fais le dessin à main levée en suivant chaque étape.');
        }
        if (t === 'longueur') {
          const L = R(2, 12),
            k = pick(['diam', 'rayonM', 'carre']);
          if (k === 'diam') return ML.qn(ML.fp('G10', t, k, L), `Trace un segment [${P}${Q}] de ${2 * L} cm et place son milieu ${S}. Trace le cercle de centre ${S} qui passe par ${P}. Quel est l’écartement du compas ?`, L, `${S} est le milieu : ${S}${P} = ${2 * L} ÷ 2 = ${L} cm, c’est l’écartement du compas.`, 'L’écartement du compas, c’est la distance du centre à un point du cercle.', { unit: 'cm' });
          if (k === 'rayonM') return ML.qn(ML.fp('G10', t, k, L), `Règle ton compas sur ${L} cm et trace un cercle de centre ${P}. Trace un segment [${Q}${S}] qui passe par ${P}, avec ${Q} et ${S} sur le cercle. Combien mesure ${Q}${S} ?`, 2 * L, `${P}${Q} = ${L} cm et ${P}${S} = ${L} cm : ${Q}${S} = ${2 * L} cm.`, `Combien mesure ${P}${Q} ? Et ${P}${S} ?`, { unit: 'cm' });
          return ML.qn(ML.fp('G10', t, k, L), `Trace un carré de ${L} cm de côté. Combien de centimètres de trait as-tu tracé en tout ?`, 4 * L, `4 côtés de ${L} cm : ${4 * L} cm.`, 'C’est le périmètre du carré.', { unit: 'cm' });
        }
        const L = R(4, 14),
          kind = pick(['deux', 'un', 'zero']);
        let a, b;
        if (kind === 'deux') {
          a = R(2, L - 1);
          b = R(L - a + 1, L + 4);
          if (Math.abs(a - b) >= L) b = L - a + 1;
        } else if (kind === 'un') {
          a = R(1, L - 1);
          b = L - a;
        } else {
          a = R(1, L - 2);
          b = R(1, L - a - 1);
        }
        const two = Math.abs(a - b) < L && L < a + b,
          one = L === a + b;
        const right = two ? 'en deux points' : one ? 'en un seul point' : 'ils ne se coupent pas';
        return ML.qc(ML.fp('G10', t, L, a, b), `Trace [${P}${Q}] de ${L} cm, puis le cercle de centre ${P} (compas ouvert à ${a} cm) et le cercle de centre ${Q} (compas ouvert à ${b} cm). Les deux cercles se coupent…`, right, ['en deux points', 'en un seul point', 'ils ne se coupent pas'], `Les deux écartements font ${a} + ${b} = ${a + b} cm, à comparer avec ${L} cm. ${two ? 'C’est plus que l’écart : ils se chevauchent.' : one ? 'C’est exactement l’écart : ils se touchent en un point.' : 'C’est moins que l’écart : ils ne se touchent pas.'}`, 'Additionne les deux écartements et compare avec la distance entre les centres.');
      },
      defi() {
        const c = R(2, 9),
          n = R(2, 5);
        return ML.qn(ML.fp('G10d', c, n), `On colle en ligne ${n} carrés de ${c} cm de côté. Sur chaque côté du contour de la bande obtenue, on construit vers l’extérieur un triangle équilatéral. Quel est le périmètre de la figure finale ?`, (2 * n + 2) * 2 * c, `La figure a ${2 * n + 2} triangles extérieurs (${n} en haut, ${n} en bas, 1 à chaque bout), chacun ajoute 2 côtés de ${c} cm au contour : ${2 * n + 2} × 2 × ${c} = ${(2 * n + 2) * 2 * c} cm.`, 'Dessine-la. Les côtés du carré sont cachés par les triangles : seuls les côtés des triangles forment le contour.', { unit: 'cm' });
      },
    },
    ML.lesson(
      [['La recette', 'Un programme de construction, c’est comme une recette : on suit les étapes dans l’ordre, sans en sauter.'], ['L’architecte', 'Les architectes donnent des instructions précises pour que tout le monde construise la même maison.']],
      [['Lire une étape', 'Chaque phrase est une étape. Fais un dessin à main levée avant de tracer pour de vrai.'], ['Les mots importants', '« Perpendiculaire » : équerre. « Cercle de centre O » : la pointe du compas se place sur O, écarté de la longueur demandée.'], ['Vérifier', 'À la fin, vérifie les longueurs à la règle et les angles droits à l’équerre.']],
      'Avec seulement une règle sans graduation et un compas, les Grecs anciens savaient construire un carré, un hexagone et même un pentagone régulier. Mais ils n’ont jamais réussi à partager un angle en trois : on sait aujourd’hui que c’est impossible !'
    )
  );

  /* ===================== Problèmes et données (P) ===================== */
  const nm = ML.nom;
  const OBJ = [['billes', 'bille'], ['images', 'image'], ['cartes', 'carte'], ['timbres', 'timbre'], ['coquillages', 'coquillage'], ['autocollants', 'autocollant'], ['livres', 'livre'], ['perles', 'perle']];

  // P1 : problèmes additifs et soustractifs
  ML.add(
    { code: 'P1', domain: 'P', title: 'Problèmes additifs et soustractifs', short: 'Problèmes + et −', level: 'CE2', prereq: ['C2', 'C3'] },
    {
      main(tier) {
        const M = tier === 1 ? 100 : tier === 2 ? 1000 : 10000;
        const t = pick(tier === 1 ? ['tout', 'reste', 'plus'] : tier === 2 ? ['tout', 'reste', 'plus', 'ecart', 'etat'] : ['ecart', 'etat', 'deux', 'moins']);
        const a = nm(),
          [o] = pick(OBJ);
        let b = nm();
        while (b === a) b = nm();
        const x = R(Math.floor(M / 10), Math.floor(M / 2)),
          y = R(Math.floor(M / 20) + 1, Math.floor(M / 2));
        if (t === 'tout') return ML.qn(ML.fp('P1', t, x, y, a, o), `${a} a ${f(x)} ${o}. On lui en donne ${f(y)}. Combien de ${o} a ${a} maintenant ?`, x + y, `${f(x)} + ${f(y)} = ${f(x + y)} ${o}.`, 'On lui en donne : il en a plus. Addition !');
        if (t === 'reste') {
          const big = x + y;
          return ML.qn(ML.fp('P1', t, big, y, a, o), `${a} avait ${f(big)} ${o}. ${a} en perd ${f(y)}. Combien lui en reste-t-il ?`, x, `${f(big)} − ${f(y)} = ${f(x)} ${o}.`, 'Il en perd : il en a moins. Soustraction !');
        }
        if (t === 'plus') return ML.qn(ML.fp('P1', t, x, y, a, b, o), `${a} a ${f(x)} ${o}. ${b} en a ${f(y)} de plus que ${a}. Combien de ${o} a ${b} ?`, x + y, `« De plus » : ${f(x)} + ${f(y)} = ${f(x + y)}.`, `${b} en a autant que ${a}, plus ${f(y)}.`);
        if (t === 'moins') return ML.qn(ML.fp('P1', t, x, y, a, b, o), `${a} a ${f(x + y)} ${o}. ${b} en a ${f(y)} de moins. Combien de ${o} a ${b} ?`, x, `« De moins » : ${f(x + y)} − ${f(y)} = ${f(x)}.`, `${b} en a moins que ${a}.`, { diagnose: (r) => (A.num(r) === x + 2 * y ? { key: 'motpiege', msg: '« De moins » veut dire qu’il en a moins : on soustrait.' } : null) });
        if (t === 'ecart') return ML.qn(ML.fp('P1', t, x, y, a, b, o), `${a} a ${f(x + y)} ${o} et ${b} en a ${f(x)}. Combien de ${o} ${a} a-t-il de plus que ${b} ?`.replace(' a-t-il de plus', ' a de plus'), y, `On cherche l’écart : ${f(x + y)} − ${f(x)} = ${f(y)}.`, 'Pour trouver un écart, on fait une soustraction.');
        if (t === 'etat') return ML.qn(ML.fp('P1', t, x, y, a, o), `${a} avait ${f(x)} ${o}. Après en avoir reçu, ${a} en a ${f(x + y)}. Combien en a-t-on donné à ${a} ?`, y, `${f(x + y)} − ${f(x)} = ${f(y)}.`, `Cherche ce qu’il faut ajouter à ${f(x)} pour obtenir ${f(x + y)}.`);
        const z = R(1, x);
        return ML.qn(ML.fp('P1', t, x, y, z, a, o), `${a} a ${f(x)} ${o}. Le matin, on lui en donne ${f(y)}. L’après-midi, ${a} en donne ${f(z)} à ${b}. Combien de ${o} a ${a} le soir ?`, x + y - z, `${f(x)} + ${f(y)} − ${f(z)} = ${f(x + y - z)}.`, 'Fais les étapes dans l’ordre de la journée.');
      },
      defi() {
        const s = R(20, 200),
          d = R(2, 40) * 2;
        const small = (s * 2 - d) / 2;
        if (small < 1 || (s * 2 - d) % 2) return this.defi();
        return ML.qn(ML.fp('P1d', s, d), `Deux frères ont ${2 * small + d} billes à eux deux. L’aîné en a ${d} de plus que le cadet. Combien en a le cadet ?`, small, `Si on enlève les ${d} billes de plus, il reste ${2 * small} billes à partager en deux : ${small}. (L’aîné en a ${small + d}.)`, 'Enlève d’abord ce que l’aîné a en plus, puis partage équitablement.');
      },
    },
    ML.lesson(
      [['Au marché', 'Tu as 50 € et tu dépenses 18 € : combien te reste-t-il ? Ce genre de question, on en résout tous les jours.'], ['Les mots pièges', '« De plus » ne veut pas toujours dire addition : il faut bien comprendre l’histoire.']],
      [['Comprendre', 'Lis l’histoire, imagine la scène. Qu’est-ce qu’on cherche ?'], ['Choisir l’opération', 'On réunit ou on ajoute : addition. On enlève, on cherche un écart ou ce qui manque : soustraction.'], ['Vérifier', 'La réponse a-t-elle du sens ? Si on a perdu des billes, on doit en avoir moins qu’avant.']],
      'Un bon schéma vaut mieux que mille calculs : dessine deux barres, une pour chaque enfant, et l’écart entre elles se voit tout de suite.'
    )
  );

  // P2 : problèmes multiplicatifs et de partage
  const GROUPES = [['boîtes', 'œufs'], ['paquets', 'gâteaux'], ['rangées', 'chaises'], ['sachets', 'bonbons'], ['équipes', 'joueurs'], ['étagères', 'livres'], ['bus', 'élèves'], ['cartons', 'bouteilles']];
  ML.add(
    { code: 'P2', domain: 'P', title: 'Problèmes multiplicatifs et de partage', short: 'Problèmes × et ÷', level: 'CE2', prereq: ['C7', 'C8'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['groupes', 'prix', 'partage'] : tier === 2 ? ['groupes', 'prix', 'partage', 'combien'] : ['reste', 'combien', 'prixInv', 'partage']);
        const [G, O] = pick(GROUPES);
        const n = R(2, tier === 1 ? 9 : 25),
          k = R(2, tier === 1 ? 10 : 30);
        if (t === 'groupes') return ML.qn(ML.fp('P2', t, n, k, G), `Il y a ${n} ${G} de ${k} ${O}. Combien de ${O} en tout ?`, n * k, `${n} × ${k} = ${n * k} ${O}.`, `${n} fois ${k} : multiplication.`);
        if (t === 'prix') {
          const p = R(2, tier === 1 ? 9 : 40);
          const [it, its] = pick([['Un cahier', 'cahiers'], ['Une place de cinéma', 'places de cinéma'], ['Un livre', 'livres'], ['Une peluche', 'peluches'], ['Un ballon', 'ballons']]);
          return ML.qn(ML.fp('P2', t, n, p, it), `${it} coûte ${p} €. Combien coûtent ${n} ${its} ?`, n * p, `${n} × ${p} = ${n * p} €.`, 'Le même prix, plusieurs fois : multiplication.', { unit: '€' });
        }
        if (t === 'partage') return ML.qn(ML.fp('P2', t, n, k, O), `On partage ${n * k} ${O} équitablement entre ${n} ${G}. Combien de ${O} dans chacun ?`, k, `${n * k} ÷ ${n} = ${k}.`, 'Partager en parts égales : division.');
        if (t === 'combien') return ML.qn(ML.fp('P2', t, n, k, O), `On range ${n * k} ${O} par ${k}. Combien de ${G} remplit-on ?`, n, `${n * k} ÷ ${k} = ${n}.`, `Combien de fois ${k} dans ${n * k} ?`);
        if (t === 'prixInv') {
          const p = R(2, 40);
          return ML.qn(ML.fp('P2', t, n, p), `${n} entrées au zoo coûtent ${n * p} €. Combien coûte une entrée ?`, p, `${n * p} ÷ ${n} = ${p} €.`, 'Le prix total est partagé entre toutes les entrées.', { unit: '€' });
        }
        const per = R(3, 12),
          tot = R(2, 20) * per + R(1, per - 1);
        const need = Math.ceil(tot / per);
        return ML.qn(ML.fp('P2', t, tot, per), `${tot} personnes doivent traverser une rivière. Une barque peut en transporter ${per} à la fois. Combien de voyages faut-il au minimum ?`, need, `${tot} ÷ ${per} = ${Math.floor(tot / per)} reste ${tot % per}. Il faut un voyage de plus pour les ${tot % per} restants : ${need}.`, 'Attention au reste : personne ne doit rester sur la rive !', { diagnose: (r) => (A.num(r) === Math.floor(tot / per) ? { key: 'reste', msg: `Et les ${tot % per} personnes qui restent ? Il leur faut un voyage de plus.` } : null) });
      },
      defi() {
        const a = R(2, 6),
          b = R(2, 5),
          c = R(2, 4);
        return ML.qn(ML.fp('P2d', a, b, c), `À la cantine, on peut choisir parmi ${a} entrées, ${b} plats et ${c} desserts. Combien de menus différents (une entrée, un plat, un dessert) peut-on composer ?`, a * b * c, `Pour chaque entrée, ${b} plats, et pour chacun ${c} desserts : ${a} × ${b} × ${c} = ${a * b * c}.`, 'Fais un arbre : chaque branche se divise en plusieurs.');
      },
    },
    ML.lesson(
      [['La boulangerie', 'Une boîte contient 6 croissants. Pour 4 boîtes, faut-il compter un par un ?'], ['La fête', '24 bonbons pour 6 enfants : chacun en aura combien ?']],
      [['Plusieurs fois la même quantité', 'On multiplie. 4 boîtes de 6 : 4 × 6 = 24.'], ['Partager en parts égales', 'On divise. 24 bonbons pour 6 : 24 ÷ 6 = 4 chacun.'], ['Le reste', 'Quand ça ne tombe pas juste, réfléchis : faut-il un groupe de plus, ou laisser le reste de côté ?']],
      'Les problèmes de partage sont parmi les plus anciens écrits de mathématiques : un papyrus égyptien de 3 600 ans explique comment partager des pains entre des ouvriers.'
    )
  );

  // P3 : problèmes à étapes
  ML.add(
    { code: 'P3', domain: 'P', title: 'Problèmes à plusieurs étapes', short: 'Problèmes à étapes', level: 'CM1', prereq: ['P1', 'P2'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['achat', 'monnaie'] : tier === 2 ? ['achat', 'monnaie', 'compare', 'reparti'] : ['compare', 'reparti', 'budget', 'monnaie']);
        const a = nm();
        if (t === 'achat') {
          const n1 = R(2, 6),
            p1 = R(2, 9),
            n2 = R(2, 6),
            p2 = R(2, 9);
          return ML.qn(ML.fp('P3', t, n1, p1, n2, p2), `${a} achète ${n1} cahiers à ${p1} € et ${n2} stylos à ${p2} €. Combien paie ${a} en tout ?`, n1 * p1 + n2 * p2, `Cahiers : ${n1} × ${p1} = ${n1 * p1} €. Stylos : ${n2} × ${p2} = ${n2 * p2} €. Total : ${n1 * p1 + n2 * p2} €.`, 'Calcule d’abord chaque achat, puis additionne.', { unit: '€' });
        }
        if (t === 'monnaie') {
          const n = R(2, 6),
            p = R(2, tier === 1 ? 8 : 15),
            billet = [10, 20, 50, 100].find((b) => b > n * p) || 100;
          return ML.qn(ML.fp('P3', t, n, p, billet), `${a} achète ${n} places à ${p} € et paie avec un billet de ${billet} €. Combien lui rend-on ?`, billet - n * p, `Prix : ${n} × ${p} = ${n * p} €. Monnaie : ${billet} − ${n * p} = ${billet - n * p} €.`, 'D’abord le prix total, puis ce qu’on rend.', { unit: '€' });
        }
        if (t === 'compare') {
          const n = R(3, 9),
            p1 = R(3, 12),
            p = R(2, 6);
          const p2 = n * p1 + R(-10, 10) * p;
          const lot = Math.max(5, p2);
          return ML.qn(ML.fp('P3', t, n, p1, lot), `Un gâteau coûte ${p1} € à l’unité, ou ${lot} € le lot de ${n}. Combien économise-t-on en achetant le lot plutôt que ${n} gâteaux à l’unité ? (Réponds 0 si on n’économise rien.)`, Math.max(0, n * p1 - lot), `À l’unité : ${n} × ${p1} = ${n * p1} €. Le lot : ${lot} €. ${n * p1 > lot ? `Économie : ${n * p1 - lot} €.` : 'Le lot n’est pas moins cher : 0 €.'}`, `Calcule le prix de ${n} gâteaux à l’unité, puis compare.`, { unit: '€' });
        }
        if (t === 'reparti') {
          const k = R(3, 8),
            each = R(3, 15),
            left = R(1, 20);
          return ML.qn(ML.fp('P3', t, k, each, left), `${a} avait des billes. ${a} en donne ${each} à chacun de ses ${k} amis et il lui en reste ${left}. Combien de billes avait ${a} au départ ?`, k * each + left, `Données : ${k} × ${each} = ${k * each}. Au départ : ${k * each} + ${left} = ${k * each + left}.`, 'Remonte le temps : ce qui reste + ce qui a été donné.');
        }
        const bud = R(5, 20) * 10,
          p = R(3, 15),
          fix = R(1, 4) * 5;
        return ML.qn(ML.fp('P3', t, bud, p, fix), `La classe a ${bud} € pour une sortie. Le car coûte ${fix * 4} € et chaque entrée ${p} €. Combien d’entrées peut-on payer au maximum ?`, Math.floor((bud - fix * 4) / p), `Après le car : ${bud} − ${fix * 4} = ${bud - fix * 4} €. ${bud - fix * 4} ÷ ${p} = ${Math.floor((bud - fix * 4) / p)} entrées (reste ${(bud - fix * 4) % p} €).`, 'D’abord ce qui reste après le car, puis combien de fois le prix d’une entrée.');
      },
      defi() {
        const pt = R(2, 9),
          gt = pt + R(1, 6),
          np = R(2, 6),
          ng = R(2, 6);
        return ML.qn(ML.fp('P3d', pt, gt, np, ng), `${np} petites glaces et ${ng} grandes glaces coûtent ${np * pt + ng * gt} €. Une grande coûte ${gt - pt} € de plus qu’une petite. Combien coûte une petite glace ?`, pt, `Si toutes étaient petites : ${np * pt + ng * gt} − ${ng} × ${gt - pt} = ${(np + ng) * pt} € pour ${np + ng} glaces, donc ${pt} € la petite.`, 'Imagine que les grandes soient des petites : combien paierait-on de moins ?', { unit: '€' });
      },
    },
    ML.lesson(
      [['Les courses', 'Au supermarché, on achète plusieurs choses à des prix différents, puis on paie avec un billet : il faut plusieurs calculs !'], ['L’enquêteur', 'Un problème à étapes, c’est une enquête : chaque calcul donne un indice pour le suivant.']],
      [['Découper', 'Pose-toi la question : que dois-je calculer d’abord ? Écris une phrase pour chaque étape.'], ['Exemple', '3 cahiers à 2 € et 1 sac à 15 €, payés avec 50 € : 3 × 2 = 6 ; 6 + 15 = 21 ; 50 − 21 = 29 € rendus.'], ['Vérifier', 'Relis la question à la fin : as-tu répondu à ce qu’on te demandait ?']],
      'Les ingénieurs qui préparent une fusée découpent leur travail en milliers de petites étapes. Le secret : ne jamais sauter une étape et vérifier chacune.'
    )
  );

  // P4 : proportionnalité
  ML.add(
    { code: 'P4', domain: 'P', title: 'Proportionnalité', short: 'Proportionnalité', level: 'CM1', prereq: ['P2'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['recette', 'prix'] : tier === 2 ? ['recette', 'prix', 'unite', 'tableau'] : ['tableau', 'unite', 'mix', 'vf']);
        if (t === 'recette') {
          const ing = pick([['g de farine', 50], ['g de sucre', 25], ['œufs', 1], ['cL de lait', 10], ['g de beurre', 20]]);
          const per = ing[1] * R(1, 6),
            p1 = pick([2, 3, 4]),
            m = R(2, tier === 1 ? 3 : 5);
          return ML.qn(ML.fp('P4', t, ing[0], per, p1, m), `Pour ${p1} personnes, il faut ${per} ${ing[0]}. Combien en faut-il pour ${p1 * m} personnes ?`, per * m, `${p1 * m} personnes, c’est ${m} fois plus : ${per} × ${m} = ${per * m}.`, `Combien de fois plus de personnes ?`, { diagnose: (r) => (A.num(r) === per + p1 * m - p1 ? { key: 'additif', msg: 'Quand il y a 2 fois plus de personnes, il faut 2 fois plus d’ingrédients : on multiplie, on n’ajoute pas.' } : null) });
        }
        if (t === 'prix') {
          const p = R(2, 9),
            a = R(2, 5),
            b = a * R(2, 4);
          return ML.qn(ML.fp('P4', t, p, a, b), `${a} kg de pommes coûtent ${a * p} €. Combien coûtent ${b} kg ?`, b * p, `${b} kg, c’est ${b / a} fois plus que ${a} kg : ${a * p} × ${b / a} = ${b * p} €.`, `Combien de fois ${a} dans ${b} ?`, { unit: '€' });
        }
        if (t === 'unite') {
          const p = R(2, 12),
            a = R(3, 8);
          let b = R(2, 12);
          while (b === a) b = R(2, 12);
          return ML.qn(ML.fp('P4', t, p, a, b), `${a} billets de train coûtent ${a * p} €. Combien coûtent ${b} billets ?`, b * p, `Un billet : ${a * p} ÷ ${a} = ${p} €. ${b} billets : ${b} × ${p} = ${b * p} €.`, 'Passe par le prix d’un seul billet.', { unit: '€' });
        }
        if (t === 'tableau') {
          const c = R(2, 9),
            xs = shuffle([1, 2, 3, 4, 5, 6, 8, 10]).slice(0, 3).sort((p, q) => p - q),
            miss = R(0, 2);
          const txt = xs.map((x, i) => `${x} → ${i === miss ? '?' : x * c}`).join(' ; ');
          return ML.qn(ML.fp('P4', t, c, xs.join(), miss), `Ce tableau est proportionnel. Quel nombre manque ? ${txt}`, xs[miss] * c, `On passe de la 1re ligne à la 2de en multipliant par ${c} : ${xs[miss]} × ${c} = ${xs[miss] * c}.`, 'Trouve par combien on multiplie pour passer d’un nombre à celui d’en face.');
        }
        if (t === 'mix') {
          const u = R(2, 8),
            a = R(2, 5),
            b = R(2, 5);
          return ML.qn(ML.fp('P4', t, u, a, b), `${a} sacs de billes pèsent ${a * u * 10} g et ${b} sacs pèsent ${b * u * 10} g. Combien pèsent ${a + b} sacs ?`, (a + b) * u * 10, `${a + b} sacs = ${a} sacs + ${b} sacs : ${a * u * 10} + ${b * u * 10} = ${(a + b) * u * 10} g.`, `${a + b} = ${a} + ${b}…`, { unit: 'g' });
        }
        const [k, truth, why] = pick([
          ['Le prix payé est proportionnel au nombre de baguettes achetées (même prix pour chacune).', true, 'Deux fois plus de baguettes, deux fois plus cher.'],
          ['La taille d’un enfant est proportionnelle à son âge.', false, 'À 10 ans on ne mesure pas deux fois sa taille de 5 ans.'],
          ['Le périmètre d’un carré est proportionnel à son côté.', true, 'Périmètre = 4 × côté.'],
          ['L’aire d’un carré est proportionnelle à son côté.', false, 'Côté doublé : aire multipliée par 4, pas par 2.'],
          ['La distance parcourue à vitesse constante est proportionnelle à la durée.', true, 'Deux fois plus de temps, deux fois plus de distance.'],
          ['La pointure de chaussures est proportionnelle à l’âge.', false, 'Elle grandit puis s’arrête.'],
        ]);
        return ML.vf(ML.fp('P4', t, k), k, truth, `${truth ? 'Vrai' : 'Faux'}. ${why}`, 'Si l’un est multiplié par 2, l’autre l’est-il aussi ?');
      },
      defi() {
        const v = pick([3, 4, 5, 6, 12, 15]),
          h = R(2, 5),
          mn = pick([10, 20, 30, 40]);
        const per = 60 / v;
        if (!Number.isInteger((mn / 60) * v * 10)) return this.defi();
        return ML.qn(ML.fp('P4d', v, h, mn), `Un marcheur parcourt ${v} km en 1 heure, toujours à la même vitesse. Quelle distance parcourt-il en ${h} h ${mn} min ?`, A.ML.r(h * v + (mn / 60) * v), `En ${h} h : ${h * v} km. En ${mn} min (${mn}/60 d’heure) : ${f(A.ML.r((mn / 60) * v))} km. Total : ${f(A.ML.r(h * v + (mn / 60) * v))} km.`, `En 1 h il fait ${v} km, donc 1 km toutes les ${f(per)} minutes.`, { unit: 'km' });
      },
    },
    ML.lesson(
      [['La recette', 'Pour 4 personnes, il faut 2 œufs. Pour 8 personnes ? Deux fois plus de monde, deux fois plus d’œufs !'], ['Le plein d’essence', 'Plus on met de litres, plus on paie, et toujours au même prix par litre.']],
      [['C’est proportionnel', 'Quand une quantité est multipliée par 2, 3, 10, l’autre aussi.'], ['Passer par 1', '3 cahiers coûtent 6 €. 1 cahier coûte 2 €. 7 cahiers coûtent 14 €.'], ['Additionner', 'Si 2 kg coûtent 6 € et 3 kg coûtent 9 €, alors 5 kg coûtent 6 + 9 = 15 €.']],
      'La proportionnalité est partout : les cartes et les plans (échelle), les recettes, les vitesses, les pourcentages. Au collège, tu la dessineras : elle donne toujours une droite qui passe par zéro.'
    )
  );

  // P6 : tableaux et graphiques
  const SUJETS = [['Fruit préféré', ['Pomme', 'Banane', 'Fraise', 'Kiwi', 'Mangue']], ['Sport préféré', ['Foot', 'Natation', 'Judo', 'Danse', 'Vélo']], ['Animal préféré', ['Chat', 'Chien', 'Lapin', 'Cheval', 'Poisson']], ['Livres lus', ['Lundi', 'Mardi', 'Jeudi', 'Vendredi', 'Samedi']]];
  const barChart = (labels, vals, step) => {
    const H = 200,
      W = 60 * labels.length + 50,
      max = Math.ceil(Math.max(...vals) / step) * step;
    let s = '';
    for (let v = 0; v <= max; v += step) {
      const y = 10 + H - (v / max) * H;
      s += ln(40, y, W - 5, y, 'currentColor', 0.6, 'opacity="0.3"') + `<text x="34" y="${y + 5}" text-anchor="end" font-size="13" fill="currentColor">${v}</text>`;
    }
    labels.forEach((l, i) => {
      const h = (vals[i] / max) * H;
      s += `<rect x="${52 + i * 60}" y="${10 + H - h}" width="38" height="${h}" rx="4" fill="var(--prob)"/><text x="${71 + i * 60}" y="${H + 30}" text-anchor="middle" font-size="13" fill="currentColor">${l}</text>`;
    });
    return svg(W, H + 40, s, 'diagramme en barres', 420);
  };
  ML.add(
    { code: 'P6', domain: 'P', title: 'Lire tableaux et diagrammes', short: 'Graphiques', level: 'CE2', prereq: ['N2'] },
    {
      main(tier) {
        const [sujet, labs] = pick(SUJETS);
        const k = tier === 1 ? 4 : 5,
          step = tier === 1 ? 1 : pick([2, 5]);
        const labels = labs.slice(0, k);
        const vals = labels.map(() => R(1, tier === 1 ? 10 : 10) * step);
        while (new Set(vals).size < k) vals[R(0, k - 1)] = R(1, 10) * step;
        const vis = barChart(labels, vals, step);
        const t = pick(tier === 1 ? ['lire', 'max'] : tier === 2 ? ['lire', 'ecart', 'total'] : ['ecart', 'total', 'moitie', 'min']);
        const i = R(0, k - 1);
        let j = R(0, k - 1);
        while (j === i) j = R(0, k - 1);
        const fp = ML.fp('P6', t, sujet, vals.join(), i, j);
        const intro = `Diagramme « ${sujet} ». `;
        if (t === 'lire') return ML.qn(fp, `${intro}Quelle est la valeur pour « ${labels[i]} » ?`, vals[i], `La barre « ${labels[i]} » monte jusqu’à ${vals[i]}.`, 'Suis le haut de la barre jusqu’à l’axe des nombres.', { visual: vis });
        if (t === 'max' || t === 'min') {
          const v = t === 'max' ? Math.max(...vals) : Math.min(...vals);
          const right = labels[vals.indexOf(v)];
          return ML.qc(fp, `${intro}Quelle catégorie a la ${t === 'max' ? 'plus grande' : 'plus petite'} valeur ?`, right, labels.filter((l) => l !== right), `C’est « ${right} » (${v}).`, `Cherche la barre la plus ${t === 'max' ? 'haute' : 'basse'}.`, { visual: vis });
        }
        if (t === 'ecart') return ML.qn(fp, `${intro}Quelle est la différence entre « ${labels[i]} » et « ${labels[j]} » ?`, Math.abs(vals[i] - vals[j]), `${Math.max(vals[i], vals[j])} − ${Math.min(vals[i], vals[j])} = ${Math.abs(vals[i] - vals[j])}.`, 'Lis les deux valeurs, puis soustrais la plus petite de la plus grande.', { visual: vis });
        if (t === 'total') return ML.qn(fp, `${intro}Quel est le total de toutes les barres ?`, vals.reduce((a, b) => a + b, 0), `${vals.join(' + ')} = ${vals.reduce((a, b) => a + b, 0)}.`, 'Lis chaque valeur et additionne-les.', { visual: vis });
        const half = vals.filter((v) => v * 2 >= Math.max(...vals)).length;
        return ML.qn(fp, `${intro}Combien de barres atteignent au moins la moitié de la plus haute ?`, half, `La plus haute vaut ${Math.max(...vals)}, sa moitié ${f(Math.max(...vals) / 2)}. ${half} barre${half > 1 ? 's' : ''} l’atteignent.`, 'Calcule la moitié de la plus haute, puis compare chaque barre.', { visual: vis });
      },
      defi() {
        const n = R(3, 6),
          vals = Array.from({ length: n }, () => R(2, 20));
        const s = vals.reduce((a, b) => a + b, 0);
        const fix = (n - (s % n)) % n;
        vals[0] += fix;
        const m = (s + fix) / n;
        return ML.qn(ML.fp('P6d', vals.join()), `Les notes d’un jeu sont : ${vals.join(', ')}. Si on répartissait tous les points équitablement entre les ${n} joueurs, combien chacun en aurait-il ? (C’est la moyenne.)`, m, `Total : ${vals.join(' + ')} = ${s + fix}. ${s + fix} ÷ ${n} = ${m}.`, 'Additionne tout, puis partage en parts égales.');
      },
    },
    ML.lesson(
      [['Le sondage', 'On a demandé aux élèves leur fruit préféré. Comment voir d’un coup d’œil le gagnant ?', barChart(['Pomme', 'Banane', 'Fraise', 'Kiwi'], [6, 4, 9, 2], 1)], ['La météo', 'Les présentateurs météo utilisent des graphiques pour montrer les températures de la semaine.']],
      [['Le diagramme en barres', 'Chaque barre représente une catégorie. Plus elle est haute, plus la valeur est grande.'], ['Lire une valeur', 'Suis le haut de la barre jusqu’à l’axe des nombres. Attention à l’échelle : les graduations vont parfois de 2 en 2 ou de 5 en 5.'], ['Comparer', 'Pour l’écart entre deux barres, on soustrait leurs valeurs.']],
      'Florence Nightingale, infirmière anglaise, a utilisé des diagrammes en 1858 pour montrer que les soldats mouraient surtout de maladies dues au manque d’hygiène. Ses graphiques ont convaincu le gouvernement et sauvé des milliers de vies.'
    )
  );

  /* ===================== Algèbre et logique (A) ===================== */
  ML.add(
    { code: 'A1', domain: 'A', title: 'Suites, codes et logique', short: 'Suites et logique', level: 'CE2', prereq: [] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['arith', 'motif'] : tier === 2 ? ['arith', 'geo', 'code', 'alt'] : ['geo', 'alt', 'code', 'carres', 'machine']);
        if (t === 'arith') {
          const s = R(0, 30),
            d = pick([1, 2, 3, 5, 10, 4, 6]) * (tier === 1 || A.chance(0.6) ? 1 : -1),
            st = d < 0 ? s + 6 * -d : s;
          const seq = [0, 1, 2, 3].map((i) => st + i * d);
          return ML.qn(ML.fp('A1', t, st, d), `Quel nombre vient ensuite ? ${seq.join(', ')}, …`, st + 4 * d, `On ${d > 0 ? 'ajoute' : 'enlève'} ${Math.abs(d)} à chaque fois : ${st + 4 * d}.`, 'Regarde de combien on avance à chaque pas.');
        }
        if (t === 'motif') {
          const base = shuffle(['🔴', '🔵', '🟡', '🟢', '⭐', '🔺']).slice(0, R(2, 3));
          const rep = base.length === 2 && A.chance(0.5) ? [base[0], base[0], base[1]] : base;
          const shown = R(5, 8),
            arr = Array.from({ length: shown }, (_, i) => rep[i % rep.length]);
          const right = rep[shown % rep.length];
          return ML.qc(ML.fp('A1', t, rep.join(''), shown), `Quel symbole vient ensuite ? ${arr.join(' ')} …`, right, base.concat(['🟣']).filter((x) => x !== right), `Le motif ${rep.join(' ')} se répète : ensuite vient ${right}.`, 'Trouve le petit groupe qui se répète.');
        }
        if (t === 'geo') {
          const s = R(1, 5),
            r = pick([2, 3, 10]);
          const seq = [0, 1, 2, 3].map((i) => s * r ** i);
          return ML.qn(ML.fp('A1', t, s, r), `Quel nombre vient ensuite ? ${seq.map(f).join(', ')}, …`, s * r ** 4, `On multiplie par ${r} à chaque fois : ${f(seq[3])} × ${r} = ${f(s * r ** 4)}.`, 'Les écarts grandissent : on ne fait pas une addition, mais…');
        }
        if (t === 'alt') {
          const s = R(1, 20),
            a = R(2, 9),
            b = R(1, a - 1);
          const seq = [s];
          for (let i = 1; i < 6; i++) seq.push(seq[i - 1] + (i % 2 ? a : -b));
          return ML.qn(ML.fp('A1', t, s, a, b), `Quel nombre vient ensuite ? ${seq.join(', ')}, …`, seq[5] - b, `On fait +${a}, puis −${b}, puis +${a}, puis −${b}… Le dernier pas était +${a}, donc ensuite on fait −${b} : ${seq[5]} − ${b} = ${seq[5] - b}.`, 'Regarde les pas un par un : ils ne sont pas tous pareils.');
        }
        if (t === 'code') {
          const W = pick(['CHAT', 'LUNE', 'BALLON', 'MATHS', 'ROBOT', 'JEU', 'VELO', 'SOLEIL', 'CODE', 'PIZZA', 'LIVRE', 'TIGRE']);
          const k = R(1, 3);
          const enc = W.split('').map((ch) => String.fromCharCode(((ch.charCodeAt(0) - 65 + k) % 26) + 65)).join('');
          const vals = W.split('').map((ch) => ch.charCodeAt(0) - 64);
          if (A.chance(0.5)) return ML.qn(ML.fp('A1', t, 'somme', W), `Avec le code A = 1, B = 2, C = 3… Z = 26, combien vaut le mot ${W} si on additionne ses lettres ?`, vals.reduce((a, b) => a + b, 0), `${W.split('').map((c, i) => `${c} = ${vals[i]}`).join(', ')}. Total : ${vals.reduce((a, b) => a + b, 0)}.`, 'Écris l’alphabet avec les nombres en dessous.');
          const wrong = [W, W.split('').map((ch) => String.fromCharCode(((ch.charCodeAt(0) - 65 + k + 1) % 26) + 65)).join(''), W.split('').map((ch) => String.fromCharCode(((ch.charCodeAt(0) - 65 + 25) % 26) + 65)).join('')];
          return ML.qc(ML.fp('A1', t, 'decal', W, k), `Code secret : on remplace chaque lettre par celle qui est ${k} place${k > 1 ? 's' : ''} plus loin dans l’alphabet (A devient ${String.fromCharCode(65 + k)}). Comment s’écrit ${W} ?`, enc, wrong, `${W} devient ${enc}.`, 'Avance lettre par lettre dans l’alphabet.');
        }
        if (t === 'carres') {
          const n = R(2, 7);
          const seq = [n, n + 1, n + 2, n + 3].map((x) => x * x);
          return ML.qn(ML.fp('A1', t, n), `Quel nombre vient ensuite ? ${seq.join(', ')}, …`, (n + 4) ** 2, `Ce sont des nombres carrés : ${n} × ${n}, ${n + 1} × ${n + 1}… Ensuite : ${n + 4} × ${n + 4} = ${(n + 4) ** 2}.`, 'Regarde les écarts : ils augmentent de 2 à chaque fois.');
        }
        const a = R(2, 5),
          b = R(1, 9),
          x = R(2, 12),
          inv = A.chance(0.5);
        if (inv) return ML.qn(ML.fp('A1', t, 'inv', a, b, x), `Une machine multiplie par ${a} puis ajoute ${b}. Il en sort ${a * x + b}. Quel nombre est entré ?`, x, `On remonte : ${a * x + b} − ${b} = ${a * x}, puis ${a * x} ÷ ${a} = ${x}.`, 'Fais le chemin à l’envers : enlève, puis divise.');
        return ML.qn(ML.fp('A1', t, a, b, x), `Une machine multiplie par ${a} puis ajoute ${b}. On entre ${x}. Que sort-il ?`, a * x + b, `${x} × ${a} = ${a * x}, puis + ${b} = ${a * x + b}.`, 'Fais les étapes dans l’ordre.');
      },
      defi() {
        const t = pick(['fibo', 'triang', 'pieds']);
        if (t === 'fibo') {
          const a = R(1, 5),
            b = R(1, 6);
          const s = [a, b];
          for (let i = 2; i < 6; i++) s.push(s[i - 1] + s[i - 2]);
          return ML.qn(ML.fp('A1d', t, a, b), `Quel nombre vient ensuite ? ${s.join(', ')}, …`, s[4] + s[5], `Chaque nombre est la somme des deux précédents : ${s[4]} + ${s[5]} = ${s[4] + s[5]}.`, 'Regarde les deux nombres juste avant.');
        }
        if (t === 'triang') {
          const n = R(5, 15);
          return ML.qn(ML.fp('A1d', t, n), `On empile des boîtes en escalier : 1 boîte sur la 1re marche, 2 sur la 2e, 3 sur la 3e… Combien de boîtes pour un escalier de ${n} marches ?`, (n * (n + 1)) / 2, `1 + 2 + … + ${n} = ${(n * (n + 1)) / 2}. Astuce : ${n} × ${n + 1} ÷ 2.`, 'Associe la 1re et la dernière marche, la 2e et l’avant-dernière…');
        }
        const p = R(3, 15),
          l = R(2, 12);
        return ML.qn(ML.fp('A1d', t, p, l), `Dans une ferme, il y a des poules et des lapins : ${p + l} têtes et ${2 * p + 4 * l} pattes. Combien y a-t-il de lapins ?`, l, `Si tous étaient des poules : ${2 * (p + l)} pattes. Il y a ${2 * l} pattes de trop, et chaque lapin en ajoute 2 : ${l} lapins.`, 'Imagine d’abord que ce sont tous des poules.');
      },
    },
    ML.lesson(
      [['Le code secret', 'Jules César envoyait des messages secrets en décalant chaque lettre de 3 dans l’alphabet. Saurais-tu les lire ?'], ['Les motifs', 'Sur un collier de perles rouge, bleu, rouge, bleu… quelle sera la 10e perle ?']],
      [['Une suite', 'Une suite de nombres suit une règle. Trouve-la en regardant comment on passe d’un nombre au suivant.'], ['Les règles courantes', 'Ajouter le même nombre (2, 5, 8, 11…). Multiplier (3, 6, 12, 24…). Alterner (+3, −1, +3, −1…).'], ['La machine', 'Une machine à nombres applique des étapes. Pour la remonter, on fait les étapes inverses dans l’ordre inverse.']],
      'Les ordinateurs ne comprennent que des suites d’instructions très simples, comme la machine à nombres. Écrire ces instructions, c’est programmer, et c’est ce que tu fais quand tu guides un robot sur un quadrillage.'
    )
  );
})(typeof window !== 'undefined' ? window : globalThis);
