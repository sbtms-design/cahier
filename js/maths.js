/* Module Maths : domaines, notions, générateurs de questions et leçons du prototype (6 notions). */
(function (g) {
  const A = g.A;
  const { R, pick, shuffle, hm, eur, pad2, num } = A;

  const PRENOMS = ['Léa', 'Hugo', 'Inès', 'Nathan', 'Jade', 'Malo', 'Lina', 'Sacha', 'Chloé', 'Noah', 'Zoé', 'Adam', 'Emma', 'Tom', 'Manon', 'Yanis', 'Louise', 'Gabriel', 'Rose', 'Liam', 'Alice', 'Ethan', 'Lou', 'Arthur', 'Nina', 'Jules', 'Mia', 'Paul', 'Sofia', 'Timéo', 'Anna', 'Lucas', 'Elsa', 'Robin', 'Maëlle', 'Oscar'];
  const GROUPES = [
    ['boîtes', 'crayons'], ['sachets', 'billes'], ['rangées', 'chaises'], ['équipes', 'joueurs'], ['assiettes', 'gâteaux'],
    ['vases', 'fleurs'], ['pages', 'autocollants'], ['étagères', 'livres'], ['paniers', 'pommes'], ['boîtes', 'œufs'],
    ['bocaux', 'bonbons'], ['tables', 'enfants'], ['voitures', 'passagers'], ['cartons', 'jouets'], ['bouquets', 'roses'],
  ];

  /* ===================== Domaines et notions ===================== */
  const domains = [
    { id: 'N', name: 'Nombres', color: '--num' },
    { id: 'C', name: 'Calcul', color: '--calc' },
    { id: 'F', name: 'Fractions et décimaux', color: '--frac' },
    { id: 'M', name: 'Mesures', color: '--mes' },
    { id: 'G', name: 'Géométrie', color: '--geo' },
    { id: 'P', name: 'Problèmes et données', color: '--prob' },
    { id: 'A', name: 'Algèbre et logique', color: '--alg' },
  ];
  // Prérequis complets du cahier des charges ; ceux qui ne sont pas encore dans le prototype sont considérés acquis.
  const notions = [
    { code: 'C3', domain: 'C', title: 'Soustraction posée avec retenue', short: 'Soustraction', level: 'CE2', prereq: ['C2'] },
    { code: 'C4', domain: 'C', title: 'Tables de multiplication de 2 à 5', short: 'Tables de 2 à 5', level: 'CE2', prereq: ['C1'] },
    { code: 'C5', domain: 'C', title: 'Tables de multiplication de 6 à 9', short: 'Tables de 6 à 9', level: 'CE2', prereq: ['C4'] },
    { code: 'M1', domain: 'M', title: "Lire l'heure sur une horloge à aiguilles", short: "Lire l'heure", level: 'CE2', prereq: [] },
    { code: 'M2', domain: 'M', title: 'Heures, minutes, secondes : conversions', short: 'Heures et minutes', level: 'CE2', prereq: ['M1'] },
    { code: 'M5', domain: 'M', title: 'Monnaie : euros, centimes, rendre la monnaie', short: 'La monnaie', level: 'CE2', prereq: ['C3'] },
  ];
  // Notions à venir (affichées en aperçu sur la carte)
  const upcoming = {
    N: ['Nombres jusqu’à 1 000', 'Comparer, ranger', 'Jusqu’à 10 000', 'Grands nombres', 'Droite graduée'],
    C: ['Calcul mental', 'Addition posée', 'Multiplier par 10, 100', 'Multiplication posée', 'Division'],
    F: ['Fractions simples', 'Fractions décimales', 'Nombres décimaux'],
    M: ['Durées', 'Dates et siècles', 'Longueurs', 'Masses', 'Périmètre'],
    G: ['Point, droite, segment', 'Polygones', 'Symétrie', 'Solides'],
    P: ['Problèmes additifs', 'Problèmes multiplicatifs', 'Tableaux et graphiques'],
    A: ['Logique et algorithmes', 'Expressions', 'Équations'],
  };

  A.SUBJECTS.push(
    { id: 'maths', name: 'Maths', active: true, domains, notions, upcoming },
    { id: 'francais', name: 'Français', active: false, note: 'Dictées, conjugaison, grammaire' },
    { id: 'anglais', name: 'Anglais', active: false, note: 'Vocabulaire, écoute' },
    { id: 'culture', name: 'Culture générale', active: false, note: 'Histoire, sciences, monde' }
  );

  /* ===================== Outils ===================== */
  const fpTag = (...p) => p.join('|');

  /* ===================== C4 / C5 : tables ===================== */
  const tableTip = {
    2: 'La table de 2, ce sont les doubles : 2 × 7, c’est 7 + 7.',
    3: 'La table de 3 : compte de 3 en 3, ou fais le double plus une fois.',
    4: 'La table de 4, c’est le double du double : 4 × 6 = double de 12 = 24.',
    5: 'La table de 5 finit toujours par 0 ou 5 : c’est la moitié de la table de 10.',
    6: 'Pense à 5 fois plus 1 fois : 6 × 7 = 35 + 7 = 42.',
    7: 'Pars d’un résultat que tu connais : 7 × 5 = 35, puis ajoute des 7.',
    8: 'La table de 8, c’est le double de la table de 4 : 8 × 6 = double de 24 = 48.',
    9: 'Pense à 10 fois moins 1 fois : 9 × 7 = 70 − 7 = 63.',
  };
  const tableHints = (a, b) => ({
    addition: `Attention : × veut dire « fois », pas « plus ». ${a} × ${b}, c’est ${b} paquets de ${a}.`,
    voisin: `Tu es tout près : tu as glissé sur la ligne d’à côté de la table. ${tableTip[a] || ''}`,
    soustraction: `Cherche combien de fois ${a} tient dans le résultat.`,
  });
  const diagProduct = (a, b) => (r) => {
    const v = num(r);
    const h = tableHints(a, b);
    if (v === a + b) return { key: 'addition', msg: h.addition };
    if ([a * (b - 1), a * (b + 1), (a - 1) * b, (a + 1) * b].includes(v)) return { key: 'voisin', msg: h.voisin };
    return null;
  };

  function tablesGen(code, tabs, easyTabs) {
    const main = (tier) => {
      let a, b, form;
      if (tier === 1) {
        a = pick(easyTabs);
        b = R(2, 6);
        form = pick(['calc', 'calc', 'fois', 'grid', 'qcm']);
      } else if (tier === 2) {
        a = pick(tabs);
        b = R(2, 10);
        form = pick(['calc', 'swap', 'fois', 'qcm', 'probleme']);
      } else {
        a = pick(tabs);
        b = R(3, 10);
        form = pick(['trou', 'trou2', 'probleme', 'partage', 'calc']);
      }
      const p = a * b;
      const tip = tableTip[a];
      const base = { form: 'num', answer: p, hint: tip, solution: `${a} × ${b} = ${p}. ${tip}`, diagnose: diagProduct(a, b) };
      if (form === 'calc') return { ...base, fp: fpTag(code, 'calc', a, b), text: `${a} × ${b} = ?` };
      if (form === 'swap') return { ...base, fp: fpTag(code, 'swap', a, b), text: `${b} × ${a} = ?`, solution: `${b} × ${a} = ${a} × ${b} = ${p}. ${tip}` };
      if (form === 'fois') return { ...base, fp: fpTag(code, 'fois', a, b), text: `Combien font ${b} fois ${a} ?` };
      if (form === 'grid')
        return { ...base, fp: fpTag(code, 'grid', a, b), text: `Combien de points ? (${b} rangées de ${a})`, say: `Combien de points ? Il y a ${b} rangées de ${a}.`, visual: A.svgGrid(b, a), solution: `${b} rangées de ${a} : ${a} × ${b} = ${p}.` };
      if (form === 'qcm') {
        const opts = new Set([p]);
        const cands = shuffle([a * (b + 1), a * (b - 1), a + b, (a + 1) * b, (a - 1) * b, p + 10, p - 2]).filter((x) => x > 0 && x !== p);
        for (const c of cands) {
          if (opts.size >= 4) break;
          opts.add(c);
        }
        const choices = shuffle([...opts]);
        return { form: 'qcm', fp: fpTag(code, 'qcm', a, b), text: `${a} × ${b} = ?`, choices: choices.map(String), answer: choices.indexOf(p), hint: tip, solution: `${a} × ${b} = ${p}.`, diagnose: (i) => diagProduct(a, b)(choices[i]) };
      }
      if (form === 'probleme') {
        const gi = R(0, GROUPES.length - 1);
        const [cont, obj] = GROUPES[gi];
        const n = pick(PRENOMS);
        return { ...base, fp: fpTag(code, 'pb', a, b, gi), text: `${n} a ${b} ${cont} de ${a} ${obj}. Combien de ${obj} en tout ?`, solution: `${b} ${cont} de ${a} : ${a} × ${b} = ${p} ${obj}.` };
      }
      if (form === 'trou')
        return { form: 'num', answer: b, fp: fpTag(code, 'trou', a, b), text: `${a} × ? = ${p}`, hint: `Récite la table de ${a} jusqu’à trouver ${p}.`, solution: `${a} × ${b} = ${p}, donc il manque ${b}.`, diagnose: (r) => (num(r) === p - a ? { key: 'soustraction', msg: tableHints(a, b).soustraction } : null) };
      if (form === 'trou2')
        return { form: 'num', answer: a, fp: fpTag(code, 'trou2', a, b), text: `? × ${b} = ${p}`, hint: `Quel nombre, multiplié par ${b}, donne ${p} ?`, solution: `${a} × ${b} = ${p}, donc il manque ${a}.`, diagnose: (r) => (num(r) === p - b ? { key: 'soustraction', msg: `Cherche combien de fois ${b} tient dans ${p}.` } : null) };
      // partage
      const gi = R(0, GROUPES.length - 1);
      const [cont, obj] = GROUPES[gi];
      return { form: 'num', answer: b, fp: fpTag(code, 'part', a, b, gi), text: `On range ${p} ${obj} dans ${a} ${cont}, autant dans chacun. Combien de ${obj} par ${cont.replace(/s$/, '').replace(/x$/, '')} ?`, hint: `Cherche dans la table de ${a} : ${a} × ? = ${p}.`, solution: `${a} × ${b} = ${p}, donc ${b} ${obj} dans chacun.` };
    };

    const STATEMENTS = [
      ['Tous les résultats de la table de 5 finissent par 5.', 1, ['Vrai : 5, 15, 25… finissent par 5.', 'Faux : la moitié finit par 0, comme 5 × 2 = 10.', 'Faux : ils finissent tous par 0.']],
      ['Tous les nombres de la table de 4 sont aussi dans la table de 2.', 0, ['Vrai : 4 × 3 = 2 × 6, car 4 c’est 2 × 2.', 'Faux : 12 n’est pas dans la table de 2.', 'Faux : seulement les petits nombres.']],
      ['3 × 8 et 8 × 3 donnent le même résultat.', 0, ['Vrai : on peut tourner le rectangle de points, il garde le même nombre de points.', 'Faux : 3 × 8 est plus petit.', 'Faux : ça dépend de l’ordre du calcul.']],
      ['Le résultat de 6 × un nombre est toujours pair.', 0, ['Vrai : 6 = 2 × 3, donc le résultat est un double.', 'Faux : 6 × 3 = 19.', 'Faux : seulement si le nombre est pair.']],
      ['9 × 6 = 56', 1, ['Vrai.', 'Faux : 9 × 6 = 60 − 6 = 54.', 'Faux : 9 × 6 = 63.']],
      ['Si on double un des deux nombres, le résultat double aussi.', 0, ['Vrai : 4 × 6 = 24 et 8 × 6 = 48.', 'Faux : il est multiplié par 4.', 'Faux : il ne change pas.']],
      ['La somme des chiffres d’un résultat de la table de 9 (jusqu’à 9 × 10) fait 9.', 0, ['Vrai : 9 × 7 = 63 et 6 + 3 = 9.', 'Faux : 9 × 4 = 36 et 3 + 6 = 8.', 'Faux : ça ne marche que pour 9 × 1.']],
    ];
    const defi = () => {
      const t = pick(['mystere', 'mystere', 'cache', 'vf']);
      if (t === 'mystere') {
        const n = R(2, 10),
          m = pick(tabs),
          c = R(1, 20);
        const r = n * m + c;
        return { form: 'num', answer: n, fp: fpTag(code, 'dm', n, m, c), text: `Je pense à un nombre. Je le multiplie par ${m}, puis j’ajoute ${c} : j’obtiens ${r}. Quel est mon nombre ?`, hint: `Défais les étapes à l’envers : enlève d’abord ${c}.`, solution: `${r} − ${c} = ${r - c}, et ${m} × ${n} = ${r - c}. Le nombre est ${n}.` };
      }
      if (t === 'cache') {
        const x = pick([2, 3, 4, 5]),
          y = pick(tabs),
          z = pick([2, 3]);
        const p = x * y * z;
        return { form: 'num', answer: y, fp: fpTag(code, 'dc', x, y, z), text: `${x} × ■ × ${z} = ${p}`, hint: `Calcule d’abord ${x} × ${z} = ${x * z}.`, solution: `${x} × ${z} = ${x * z}, et ${x * z} × ${y} = ${p}. Le nombre caché est ${y}.` };
      }
      const i = R(0, STATEMENTS.length - 1);
      const [s, ans, ch] = STATEMENTS[i];
      return { form: 'qcm', fp: fpTag(code, 'vf', i), text: `Vrai ou faux, et pourquoi ? « ${s} »`, choices: ch, answer: ans, hint: 'Essaie avec un ou deux exemples avant de choisir.', solution: ch[ans] };
    };
    return { main, defi };
  }
  A.GEN.C4 = tablesGen('C4', [2, 3, 4, 5], [2, 5]);
  A.GEN.C5 = tablesGen('C5', [6, 7, 8, 9], [6, 9]);

  /* ===================== C3 : soustraction posée ===================== */
  const digitsOf = (n, len) => String(n).padStart(len, '0').split('').map(Number);
  // « le grand moins le petit » dans chaque colonne
  const bigMinusSmall = (a, b) => {
    const L = String(a).length;
    const da = digitsOf(a, L),
      db = digitsOf(b, L);
    return Number(da.map((x, i) => Math.abs(x - db[i])).join(''));
  };
  // ajoute 10 en haut mais oublie la retenue en bas
  const forgotCarry = (a, b) => {
    const L = String(a).length;
    const da = digitsOf(a, L),
      db = digitsOf(b, L);
    let s = '';
    for (let i = L - 1; i >= 0; i--) {
      const t = da[i] < db[i] ? da[i] + 10 - db[i] : da[i] - db[i];
      s = String(t % 10) + s;
    }
    return Number(s);
  };
  const borrows = (a, b) => {
    const L = String(a).length;
    const da = digitsOf(a, L),
      db = digitsOf(b, L);
    let c = 0,
      n = 0;
    for (let i = L - 1; i >= 0; i--) {
      if (da[i] < db[i] + c) {
        n++;
        c = 1;
      } else c = 0;
    }
    return n;
  };
  const COLS = ['unités', 'dizaines', 'centaines', 'milliers'];
  const subSteps = (a, b) => {
    const L = String(a).length;
    const da = digitsOf(a, L),
      db = digitsOf(b, L);
    let c = 0;
    const out = [];
    for (let i = L - 1, k = 0; i >= 0; i--, k++) {
      const bot = db[i] + c;
      const name = COLS[k][0].toUpperCase() + COLS[k].slice(1);
      if (i === 0 && db[i] === 0 && c === 0 && da[i] > 0 && L > String(b).length) {
        out.push(`${name} : on descend le ${da[i]}.`);
        continue;
      }
      if (da[i] < bot) {
        out.push(`${name} : ${da[i]} est plus petit que ${bot}, on ajoute 10 en haut : ${da[i] + 10} − ${bot} = ${da[i] + 10 - bot}, et on retient 1 en bas.`);
        c = 1;
      } else {
        out.push(`${name} : ${da[i]} − ${bot} = ${da[i] - bot}.`);
        c = 0;
      }
    }
    return out.join(' ') + ` Résultat : ${a - b}.`;
  };
  const SUB_CTX = [
    (n, a, b) => `${n} avait ${a} billes. Il en donne ${b}. Combien lui en reste-t-il ?`,
    (n, a, b) => `Un livre a ${a} pages. ${n} en a lu ${b}. Combien de pages reste-t-il à lire ?`,
    (n, a, b) => `Il y a ${a} places dans la salle et ${b} sont occupées. Combien de places sont libres ?`,
    (n, a, b) => `${n} a ${a} points dans son jeu, puis en perd ${b}. Combien lui en reste-t-il ?`,
    (n, a, b) => `Une boulangerie a fait ${a} croissants et en a vendu ${b}. Combien en reste-t-il ?`,
    (n, a, b) => `${n} veut faire un puzzle de ${a} pièces. Il en a déjà posé ${b}. Combien en reste-t-il à poser ?`,
  ];
  const subQ = (a, b, ctx) => {
    const diag = (r) => {
      const v = num(r);
      if (v === a + b) return { key: 'addition', msg: 'Attention, c’est une soustraction : on enlève.' };
      if (v === bigMinusSmall(a, b) && v !== a - b)
        return { key: 'grand-moins-petit', msg: 'Dans une colonne, tu as fait « le grand moins le petit ». Quand le chiffre du haut est plus petit, ajoute 10 en haut et une retenue de 1 en bas, dans la colonne de gauche.' };
      if (v === forgotCarry(a, b) && v !== a - b)
        return { key: 'retenue-oubliee', msg: 'Tu as bien ajouté 10 en haut, mais tu as oublié d’ajouter la retenue (1) au chiffre du bas dans la colonne de gauche.' };
      return null;
    };
    const n = pick(PRENOMS);
    const ci = ctx ? R(0, SUB_CTX.length - 1) : -1;
    const text = ci >= 0 ? SUB_CTX[ci](n, a, b) : `Pose et calcule : ${a} − ${b}`;
    return { form: 'posed', a, b, answer: a - b, fp: fpTag('C3', a, b, ci), text, hint: 'Commence par les unités. Si le chiffre du haut est trop petit, ajoute 10 en haut et 1 en bas à gauche.', solution: subSteps(a, b), diagnose: diag };
  };
  A.GEN.C3 = {
    main(tier) {
      let a, b;
      for (let k = 0; k < 200; k++) {
        if (tier === 1) {
          a = R(25, 99);
          b = R(11, a - 1);
          if (borrows(a, b) === 0 && b % 10 <= a % 10) break;
        } else if (tier === 2) {
          a = R(200, 999);
          b = R(101, a - 20);
          if (borrows(a, b) >= 1 && !String(a).includes('0')) break;
        } else {
          a = A.chance(0.5) ? pick([R(1, 9) * 100 + R(1, 9), R(1, 9) * 100, R(1, 9) * 100 + R(1, 9) * 10]) : R(1000, 9999);
          if (a < 200) continue;
          b = R(101, a - 11);
          if (borrows(a, b) >= 2) break;
        }
      }
      return subQ(a, b, A.chance(tier === 1 ? 0.3 : 0.4));
    },
    defi() {
      if (A.chance(0.5)) {
        let a, b;
        do {
          a = R(300, 999);
          b = R(101, a - 50);
        } while (borrows(a, b) < 1 || bigMinusSmall(a, b) === a - b);
        const wrong = bigMinusSmall(a, b);
        const L = String(a).length;
        const dw = digitsOf(wrong, L),
          dr = digitsOf(a - b, L);
        let col = 0;
        for (let i = L - 1, k = 0; i >= 0; i--, k++)
          if (dw[i] !== dr[i]) {
            col = k;
            break;
          }
        const n = pick(PRENOMS);
        const choices = ['Colonne des unités', 'Colonne des dizaines', 'Colonne des centaines', 'Il n’y a pas d’erreur'];
        return { form: 'qcm', fp: fpTag('C3d', a, b), text: `${n} a posé ce calcul. Où se trouve la première erreur ?`, visual: A.posedHTML(a, b, '−', wrong), choices, answer: col, hint: 'Refais le calcul colonne par colonne, en commençant par les unités.', solution: `Le bon résultat est ${a - b}. ${subSteps(a, b)}` };
      }
      const b = R(120, 480),
        c = R(110, 480);
      return { form: 'num', answer: b + c, fp: fpTag('C3t', b, c), text: `Trouve le nombre manquant : ? − ${b} = ${c}`, hint: `Si on enlève ${b} pour obtenir ${c}, on peut revenir en arrière avec une addition.`, solution: `${c} + ${b} = ${b + c}. Vérifions : ${b + c} − ${b} = ${c}.` };
    },
  };

  /* ===================== M1 : lire l'heure ===================== */
  const clockHints = {
    'petite-aiguille': 'Regarde bien la petite aiguille (les heures) : tant qu’elle n’a pas atteint un chiffre, c’est encore l’heure d’avant.',
    inverse: 'La petite aiguille montre les heures, la grande aiguille montre les minutes.',
    'nombre-pointe': 'La grande aiguille compte de 5 en 5 : quand elle est sur le 7, il est « et 35 minutes ».',
    'apres-midi': 'L’après-midi, on ajoute 12 : 3 h de l’après-midi, c’est 15 h.',
  };
  const readDiag = (h, m, afternoon) => (resp) => {
    const rh = num(resp[0]),
      rm = num(resp[1]);
    if (afternoon && rh === h && rm === m) return { key: 'apres-midi', msg: clockHints['apres-midi'] };
    const H = afternoon ? h + 12 : h;
    if (rm === m && (((rh - H) % 12) + 12) % 12 !== 0 && (Math.abs(rh - H) === 1 || Math.abs(rh - H) === 11)) return { key: 'petite-aiguille', msg: clockHints['petite-aiguille'] };
    if (m % 5 === 0 && m > 0 && rh === m / 5 && rm === (h % 12) * 5) return { key: 'inverse', msg: clockHints.inverse };
    if (m % 5 === 0 && m > 0 && rm === m / 5) return { key: 'nombre-pointe', msg: clockHints['nombre-pointe'] };
    return null;
  };
  const clockExplain = (h, m) => {
    const hp = m >= 30 ? ` La petite aiguille est entre le ${h} et le ${(h % 12) + 1} : il est toujours ${h} h.` : '';
    return `La petite aiguille montre ${h} h, la grande aiguille est sur le ${m === 0 ? 12 : m % 5 === 0 ? m / 5 : 'trait de ' + m} : ${m} minutes. Il est ${hm(h, m)}.${hp}`;
  };
  const pickTime = (tier) => {
    const h = R(1, 12);
    let m;
    if (tier === 1) m = pick([0, 30, 0, 30, 15, 45]);
    else if (tier === 2) m = R(0, 11) * 5;
    else m = A.chance(0.6) ? R(0, 59) : R(0, 11) * 5;
    return [h, m];
  };
  A.GEN.M1 = {
    main(tier) {
      const [h, m] = pickTime(tier);
      const forms = tier === 1 ? ['qcm', 'qcm', 'read', 'set'] : tier === 2 ? ['qcm', 'read', 'set', 'set'] : ['read', 'set', 'pm', 'moins'];
      const f = pick(forms);
      const sol = clockExplain(h, m);
      const vis = A.svgClock(h, m, { minutes: tier === 1 });
      if (f === 'qcm') {
        const right = hm(h, m);
        const opts = new Set([right]);
        const cands = [];
        if (m % 5 === 0 && m > 0) cands.push(hm(m / 5, (h % 12) * 5), `${h} h ${m / 5}`);
        cands.push(hm((h % 12) + 1, m), hm(h === 1 ? 12 : h - 1, m));
        for (const c of shuffle(cands)) if (opts.size < 4) opts.add(c);
        while (opts.size < 4) opts.add(hm(R(1, 12), R(0, 11) * 5));
        const choices = shuffle([...opts]);
        const diag = (i) => {
          const c = choices[i];
          if (c === hm((h % 12) + 1, m) || c === hm(h === 1 ? 12 : h - 1, m)) return { key: 'petite-aiguille', msg: clockHints['petite-aiguille'] };
          if (m % 5 === 0 && m > 0 && c === hm(m / 5, (h % 12) * 5)) return { key: 'inverse', msg: clockHints.inverse };
          if (c === `${h} h ${m / 5}`) return { key: 'nombre-pointe', msg: clockHints['nombre-pointe'] };
          return null;
        };
        return { form: 'qcm', fp: fpTag('M1', 'q', h, m), text: 'Quelle heure est-il ?', visual: vis, choices, answer: choices.indexOf(right), hint: clockHints.inverse, solution: sol, diagnose: diag };
      }
      if (f === 'read')
        return {
          form: 'multi', fp: fpTag('M1', 'r', h, m), text: 'Quelle heure est-il ?', visual: vis,
          fields: [{ label: 'h', answer: h }, { label: 'min', answer: m }],
          accept: (r) => num(r[0]) % 12 === h % 12 && num(r[1]) === m,
          answerText: hm(h, m), hint: clockHints.inverse, solution: sol, diagnose: readDiag(h, m, false),
        };
      if (f === 'set')
        return {
          form: 'clockset', fp: fpTag('M1', 's', h, m), text: `Place les aiguilles sur ${hm(h, m)}.`, say: `Place les aiguilles sur ${hm(h, m)}. Fais tourner la grande aiguille avec ton doigt.`,
          answer: (h % 12) * 60 + m, start: R(0, 143) * 5, snap: tier === 3 ? 1 : 5,
          hint: 'Tourne la grande aiguille : à chaque tour complet, la petite aiguille avance d’une heure.',
          solution: `Pour ${hm(h, m)}, la grande aiguille va sur le ${m === 0 ? 12 : m % 5 === 0 ? m / 5 : 'trait de ' + m} et la petite aiguille près du ${h}.`,
          diagnose: (r) => {
            const t = ((r % 720) + 720) % 720;
            if (t % 60 === m) return { key: 'petite-aiguille', msg: 'Les minutes sont bonnes ! Continue à tourner la grande aiguille pour amener la petite aiguille sur la bonne heure.' };
            return null;
          },
        };
      if (f === 'pm') {
        const hh = h === 12 ? 11 : h;
        return {
          form: 'multi', fp: fpTag('M1', 'pm', hh, m), text: 'C’est l’après-midi. Quelle heure est-il ? (écris-la comme sur une montre digitale)', visual: A.svgClock(hh, m),
          fields: [{ label: 'h', answer: hh + 12 }, { label: 'min', answer: m }], answerText: hm(hh + 12, m),
          hint: clockHints['apres-midi'], solution: `L’horloge montre ${hm(hh, m)}. L’après-midi, on ajoute 12 : ${hh} + 12 = ${hh + 12}. Il est ${hm(hh + 12, m)}.`, diagnose: readDiag(hh, m, true),
        };
      }
      // « moins le quart / moins dix »
      const hh = h === 1 ? 2 : h;
      const k = pick([15, 10, 5, 20]);
      const mm = 60 - k;
      const phrase = k === 15 ? 'moins le quart' : `moins ${k === 5 ? 'cinq' : k === 10 ? 'dix' : 'vingt'}`;
      return {
        form: 'multi', fp: fpTag('M1', 'mq', hh, k), text: `On dit « ${hh} h ${phrase} ». Quelle heure est-ce en heures et minutes ?`,
        visual: A.svgClock(hh - 1, mm), fields: [{ label: 'h', answer: hh - 1 }, { label: 'min', answer: mm }], answerText: hm(hh - 1, mm),
        hint: `« ${hh} h ${phrase} », c’est ${k} minutes avant ${hh} h.`, solution: `${k} minutes avant ${hh} h, il est ${hm(hh - 1, mm)}.`,
        diagnose: (r) => (num(r[0]) === hh ? { key: 'petite-aiguille', msg: `« Moins », c’est avant ${hh} h : l’heure est donc encore ${hh - 1}.` } : null),
      };
    },
    defi() {
      if (A.chance(0.5)) {
        const h = R(1, 11),
          m = R(0, 11) * 5,
          dh = R(0, 2),
          dm = R(1, 11) * 5;
        let t = (h * 60 + m + dh * 60 + dm) % 720;
        const H = Math.floor(t / 60) || 12,
          M = t % 60;
        return {
          form: 'multi', fp: fpTag('M1d', h, m, dh, dm), text: `Il est l’heure de l’horloge. Quelle heure sera-t-il dans ${dh ? dh + ' h ' : ''}${dm} min ?`, visual: A.svgClock(h, m),
          fields: [{ label: 'h', answer: H }, { label: 'min', answer: M }], accept: (r) => num(r[0]) % 12 === H % 12 && num(r[1]) === M, answerText: hm(H, M),
          hint: 'Ajoute d’abord les heures, puis les minutes. Si tu dépasses 60 minutes, ça fait une heure de plus.',
          solution: `Il est ${hm(h, m)}. ${dh ? `+ ${dh} h → ${hm(((h + dh - 1) % 12) + 1, m)}, puis ` : ''}+ ${dm} min → ${hm(H, M)}.`,
        };
      }
      const h1 = R(1, 10),
        m1 = R(0, 11) * 5,
        d = R(3, 30) * 5;
      const t2 = h1 * 60 + m1 + d;
      const h2 = Math.floor(t2 / 60),
        m2 = t2 % 60;
      return {
        form: 'num', fp: fpTag('M1e', h1, m1, d), text: 'Combien de minutes se sont écoulées entre la première et la deuxième horloge ?', unit: 'min',
        visual: `<div class="row2">${A.svgClock(h1, m1, { size: 160 })}<span class="arrow">→</span>${A.svgClock(h2, m2, { size: 160 })}</div>`, answer: d,
        hint: 'Va d’abord jusqu’à l’heure pile suivante, puis compte le reste.', solution: `De ${hm(h1, m1)} à ${hm(h2, m2)}, il s’écoule ${d} minutes${d >= 60 ? ` (${Math.floor(d / 60)} h ${pad2(d % 60)})` : ''}.`,
      };
    },
  };

  /* ===================== M2 : conversions de durées ===================== */
  const base100 = { key: 'base100', msg: 'Attention : 1 heure = 60 minutes et 1 minute = 60 secondes. Dans les durées, on compte par 60, pas par 100.' };
  const sup60 = { key: 'min-sup-60', msg: 'Il faut moins de 60 dans la deuxième case : 60 minutes font une heure de plus (et 60 secondes une minute de plus).' };
  const toHM = (T, big, small, per, fp, text, hint) => ({
    form: 'multi', fp, text, fields: [{ label: big, answer: Math.floor(T / per) }, { label: small, answer: T % per }], hint,
    solution: `${T} = ${Math.floor(T / per)} × ${per} + ${T % per}, donc ${Math.floor(T / per)} ${big} ${T % per} ${small}.`,
    diagnose: (r) => {
      const a = num(r[0]),
        b = num(r[1]);
      if (b >= per && a * per + b === T) return sup60;
      if (a === Math.floor(T / 100) && b === T % 100) return base100;
      return null;
    },
  });
  A.GEN.M2 = {
    main(tier) {
      const t = tier === 1 ? pick(['h2m', 'm2s', 'j2h', 'm2h', 'frac', 'h30', 'cmp1']) : tier === 2 ? pick(['hm2m', 'm2hm', 'ms2s', 's2ms', 'j2h']) : pick(['hm2m', 's2ms', 'hd', 'cmp', 'jh2h', 'm2hm']);
      if (t === 'h2m') {
        const n = R(1, tier === 1 ? 8 : 10);
        return { form: 'num', answer: 60 * n, unit: 'min', fp: fpTag('M2', t, n), text: `${n} h = ? min`, hint: '1 h = 60 min.', solution: `1 h = 60 min, donc ${n} h = ${n} × 60 = ${60 * n} min.`, diagnose: (r) => (num(r) === 100 * n ? base100 : null) };
      }
      if (t === 'm2s') {
        const n = R(1, 10);
        return { form: 'num', answer: 60 * n, unit: 's', fp: fpTag('M2', t, n), text: `${n} min = ? s`, hint: '1 min = 60 s.', solution: `${n} × 60 = ${60 * n} s.`, diagnose: (r) => (num(r) === 100 * n ? base100 : null) };
      }
      if (t === 'j2h') {
        const n = R(1, tier === 1 ? 2 : 4);
        return { form: 'num', answer: 24 * n, unit: 'h', fp: fpTag('M2', t, n), text: `${n} jour${n > 1 ? 's' : ''} = ? h`, hint: '1 jour = 24 h.', solution: `${n} × 24 = ${24 * n} h.` };
      }
      if (t === 'm2h') {
        const n = R(1, 8);
        return { form: 'num', answer: n, unit: 'h', fp: fpTag('M2', t, n), text: `${60 * n} min = ? h`, hint: '60 min = 1 h.', solution: `${60 * n} min, c’est ${n} fois 60 min, donc ${n} h.`, diagnose: (r) => (num(r) === (60 * n) / 100 ? base100 : null) };
      }
      if (t === 'frac') {
        const [w, v] = pick([['Une demi-heure', 30], ['Un quart d’heure', 15], ['Trois quarts d’heure', 45], ['Une heure et demie', 90]]);
        return { form: 'num', answer: v, unit: 'min', fp: fpTag('M2', t, v), text: `${w} = ? min`, hint: 'Une heure = 60 min : la moitié, c’est 30 ; le quart, c’est 15.', solution: `${w} = ${v} min.`, diagnose: (r) => (num(r) === 50 && v === 30 ? base100 : num(r) === 150 ? base100 : null) };
      }
      if (t === 'h30') {
        const n = R(1, 9),
          m = pick([30, 15, 45]);
        return { form: 'num', answer: 60 * n + m, unit: 'min', fp: fpTag('M2', t, n, m), text: `${n} h ${m} min = ? min`, hint: 'Transforme d’abord les heures en minutes (1 h = 60 min), puis ajoute les minutes.', solution: `${n} h = ${60 * n} min, et ${60 * n} + ${m} = ${60 * n + m} min.`, diagnose: (r) => (num(r) === 100 * n + m ? base100 : null) };
      }
      if (t === 'cmp1') {
        const n = R(1, 3),
          d = pick([-20, -10, 10, 20, 30]);
        const mins = 60 * n + d;
        const ch = shuffle([`${n} h`, `${mins} min`]);
        const best = (mins > 60 * n) === (ch[0] === `${mins} min`) ? 0 : 1;
        return { form: 'qcm', fp: fpTag('M2', t, n, d, ch[0]), text: 'Quelle durée est la plus longue ?', choices: ch, answer: best, hint: '1 h = 60 min.', solution: `${n} h = ${60 * n} min, à comparer avec ${mins} min. La plus longue : ${ch[best]}.`, diagnose: () => (mins > 100 * n || mins < 100 * n ? base100 : null) };
      }
      if (t === 'hm2m') {
        const n = R(1, tier === 2 ? 3 : 5),
          m = tier === 2 ? R(1, 11) * 5 : R(1, 59);
        return { form: 'num', answer: 60 * n + m, unit: 'min', fp: fpTag('M2', t, n, m), text: `${n} h ${m} min = ? min`, hint: 'Transforme d’abord les heures en minutes, puis ajoute les minutes.', solution: `${n} h = ${60 * n} min, et ${60 * n} + ${m} = ${60 * n + m} min.`, diagnose: (r) => (num(r) === 100 * n + m ? base100 : null) };
      }
      if (t === 'm2hm') {
        const T = tier === 2 ? R(13, 35) * 5 : R(61, 299);
        return toHM(T, 'h', 'min', 60, fpTag('M2', t, T), `${T} min = ? h ? min`, 'Combien de fois 60 min dans ce nombre ? Le reste, ce sont les minutes.');
      }
      if (t === 'ms2s') {
        const n = R(1, 4),
          s = R(1, 11) * 5;
        return { form: 'num', answer: 60 * n + s, unit: 's', fp: fpTag('M2', t, n, s), text: `${n} min ${s} s = ? s`, hint: '1 min = 60 s.', solution: `${n} min = ${60 * n} s, et ${60 * n} + ${s} = ${60 * n + s} s.`, diagnose: (r) => (num(r) === 100 * n + s ? base100 : null) };
      }
      if (t === 's2ms') {
        const T = tier === 2 ? R(13, 47) * 5 : R(61, 599);
        return toHM(T, 'min', 's', 60, fpTag('M2', t, T), `${T} s = ? min ? s`, 'Combien de fois 60 s dans ce nombre ? Le reste, ce sont les secondes.');
      }
      if (t === 'hd') {
        const n = R(1, 4),
          [w, v] = pick([['et demie', 30], ['et quart', 15], ['trois quarts', 45]]);
        const lab = w === 'trois quarts' ? `${n} h et trois quarts` : `${n} h ${w}`;
        return { form: 'num', answer: 60 * n + v, unit: 'min', fp: fpTag('M2', t, n, v), text: `${lab} = ? min`, hint: 'Une demi-heure = 30 min, un quart d’heure = 15 min.', solution: `${n} h = ${60 * n} min, plus ${v} min = ${60 * n + v} min.`, diagnose: (r) => (num(r) === 100 * n + 50 && v === 30 ? base100 : null) };
      }
      if (t === 'jh2h') {
        const n = R(1, 3),
          h = R(1, 23);
        return { form: 'num', answer: 24 * n + h, unit: 'h', fp: fpTag('M2', t, n, h), text: `${n} jour${n > 1 ? 's' : ''} ${h} h = ? h`, hint: '1 jour = 24 h.', solution: `${n} × 24 = ${24 * n}, et ${24 * n} + ${h} = ${24 * n + h} h.` };
      }
      // cmp : la plus longue durée
      let vals;
      for (;;) {
        const a = R(61, 150),
          bh = 1,
          bm = R(5, 55),
          c = R(30, 120) * 60 + R(0, 1) * 30;
        vals = [[`${a} min`, a * 60], [`${bh} h ${bm} min`, (60 + bm) * 60], [`${c} s`, c]];
        const s = vals.map((v) => v[1]);
        if (new Set(s).size === 3 && Math.max(...s) - [...s].sort((x, y) => y - x)[1] >= 120) break;
      }
      vals = shuffle(vals);
      const best = vals.reduce((bi, v, i, arr) => (v[1] > arr[bi][1] ? i : bi), 0);
      return {
        form: 'qcm', fp: fpTag('M2', 'cmp', ...vals.map((v) => v[0])), text: 'Quelle durée est la plus longue ?', choices: vals.map((v) => v[0]), answer: best,
        hint: 'Mets tout dans la même unité, par exemple en minutes.', solution: vals.map((v) => `${v[0]} = ${Math.round(v[1] / 6) / 10} min`).join(' ; ') + `. La plus longue : ${vals[best][0]}.`,
      };
    },
    defi() {
      const t = pick(['coeur', 'sh', 'jour', 'cmp']);
      if (t === 'coeur') {
        const b = pick([60, 70, 75, 80, 90]),
          m = pick([2, 5, 10, 30, 60]);
        return { form: 'num', answer: b * m, fp: fpTag('M2d', t, b, m), text: `Un cœur bat environ ${b} fois par minute. Combien de battements en ${m === 60 ? 'une heure' : m + ' minutes'} ?`, hint: m === 60 ? 'Une heure, c’est 60 minutes.' : 'Multiplie par le nombre de minutes.', solution: `${b} × ${m} = ${b * m} battements.` };
      }
      if (t === 'sh') {
        const n = R(1, 3);
        return { form: 'num', answer: 3600 * n, unit: 's', fp: fpTag('M2d', t, n), text: `Combien de secondes dans ${n} heure${n > 1 ? 's' : ''} ?`, hint: '1 h = 60 min et 1 min = 60 s.', solution: `1 h = 60 × 60 = 3 600 s, donc ${n} h = ${3600 * n} s.` };
      }
      if (t === 'jour') {
        const n = R(1, 3);
        return { form: 'num', answer: 1440 * n, unit: 'min', fp: fpTag('M2d', t, n), text: `Combien de minutes dans ${n} jour${n > 1 ? 's' : ''} ?`, hint: '1 jour = 24 h, et 1 h = 60 min.', solution: `24 × 60 = 1 440 min par jour, donc ${1440 * n} min.` };
      }
      let vals;
      for (;;) {
        const sec = R(20, 99) * 100,
          bh = R(1, 2),
          bm = R(1, 5) * 10,
          mn = R(50, 99);
        vals = [[`${sec} s`, sec], [`${bh} h ${bm} min`, (bh * 60 + bm) * 60], [`${mn} min`, mn * 60]];
        const s = vals.map((v) => v[1]).sort((x, y) => x - y);
        if (s[1] - s[0] >= 120) break;
      }
      vals = shuffle(vals);
      const s = vals.map((v) => v[1]);
      const best = s.indexOf(Math.min(...s));
      return { form: 'qcm', fp: fpTag('M2d', 'cmp', ...vals.map((v) => v[0])), text: 'Quelle durée est la plus courte ?', choices: vals.map((v) => v[0]), answer: best, hint: 'Convertis tout en secondes ou en minutes.', solution: vals.map((v) => `${v[0]} = ${v[1]} s`).join(' ; ') + `. La plus courte : ${vals[best][0]}.` };
    },
  };

  /* ===================== M5 : monnaie ===================== */
  const greedy = (c) => {
    let n = 0;
    for (const v of [...A.COINS].reverse())
      while (c >= v) {
        c -= v;
        n++;
      }
    return n;
  };
  const splitCoins = (c, allowed) => {
    const out = [];
    for (const v of shuffle(allowed).sort((x, y) => y - x)) while (c >= v && out.length < 9) (c -= v), out.push(v);
    return c === 0 ? out : null;
  };
  const changeDiag = (paid, price) => (r) => {
    const tot = num(r[0]) * 100 + num(r[1]);
    const ok = paid - price;
    if (tot === ok + 100) return { key: 'retenue-monnaie', msg: 'Tu as compté un euro de trop. Astuce : compte à partir du prix jusqu’à l’euro rond, puis jusqu’au billet.' };
    if (num(r[1]) === price % 100 && price % 100 !== 0) return { key: 'centimes', msg: 'Les centimes ne se recopient pas : il faut compléter jusqu’à l’euro rond. Par exemple, de 6,40 € à 7 €, il manque 0,60 €.' };
    if (num(r[1]) >= 100) return { key: 'centimes-100', msg: '100 centimes font 1 euro : il faut moins de 100 dans la case des centimes.' };
    return null;
  };
  const monnaieSteps = (paid, price) => {
    const up = Math.ceil(price / 100) * 100;
    if (up === price) return `${eur(price)} + ${eur(paid - price)} = ${eur(paid)}. On te rend ${eur(paid - price)}.`;
    return `De ${eur(price)} à ${eur(up)}, il manque ${eur(up - price)}. De ${eur(up)} à ${eur(paid)}, il manque ${eur(paid - up)}. Total : ${eur(paid - price)}.`;
  };
  const eurFields = (c) => [{ label: '€', answer: Math.floor(c / 100) }, { label: 'c', answer: c % 100 }];
  const acceptEur = (c) => (r) => num(r[1]) < 100 && num(r[0]) * 100 + num(r[1]) === c;
  A.GEN.M5 = {
    main(tier) {
      const t = tier === 1 ? pick(['comp', 'count', 'conv1', 'rendre1']) : tier === 2 ? pick(['comp', 'conv2', 'conv3', 'count2', 'rendre2']) : pick(['comp', 'rendre3', 'total', 'combien', 'count2']);
      const n = pick(PRENOMS);
      if (t === 'comp') {
        const target = tier === 1 ? R(2, 15) * 100 : tier === 2 ? R(11, 99) * 10 : R(21, 399) * 5;
        const palette = tier === 1 ? [50, 100, 200, 500, 1000] : [5, 10, 20, 50, 100, 200, 500, 1000];
        return {
          form: 'coins', fp: fpTag('M5', 'comp', target), text: `Donne exactement ${eur(target)}.`, answer: target, palette, showTotal: tier < 3,
          hint: 'Commence par les plus gros billets ou pièces, puis complète avec les petites.',
          solution: `Par exemple : ${(splitCoins(target, A.COINS) || []).map(eur).join(' + ')} = ${eur(target)}.`,
          diagnose: (r) => {
            const s = r.reduce((x, y) => x + y, 0);
            return s > target ? { key: 'trop', msg: `Tu as donné ${eur(s - target)} de trop.` } : { key: 'pas-assez', msg: `Il manque encore ${eur(target - s)}.` };
          },
        };
      }
      if (t === 'count') {
        let coins;
        do coins = Array.from({ length: R(2, 5) }, () => pick([100, 200, 500, 1000, 200, 100]));
        while (!coins);
        coins.sort((a, b) => b - a);
        const s = coins.reduce((a, b) => a + b, 0);
        return { form: 'num', answer: s / 100, unit: '€', fp: fpTag('M5', 'cnt', ...coins), text: 'Combien d’euros y a-t-il ?', visual: `<div class="money">${coins.map((c) => A.svgMoney(c)).join('')}</div>`, hint: 'Commence par les billets, puis ajoute les pièces.', solution: `${coins.map((c) => c / 100).join(' + ')} = ${s / 100} €.` };
      }
      if (t === 'count2') {
        let coins = Array.from({ length: R(3, 6) }, () => pick([10, 20, 50, 100, 200, tier === 3 ? 5 : 50, 500]));
        coins.sort((a, b) => b - a);
        const s = coins.reduce((a, b) => a + b, 0);
        return { form: 'multi', fields: eurFields(s), accept: acceptEur(s), answerText: eur(s), fp: fpTag('M5', 'cnt2', ...coins), text: 'Combien d’argent y a-t-il ?', visual: `<div class="money">${coins.map((c) => A.svgMoney(c)).join('')}</div>`, hint: 'Compte d’abord les euros, puis les centimes. 100 centimes font 1 euro.', solution: `${coins.map(eur).join(' + ')} = ${eur(s)}.`, diagnose: (r) => (num(r[1]) >= 100 ? { key: 'centimes-100', msg: '100 centimes font 1 euro : il faut moins de 100 dans la case des centimes.' } : null) };
      }
      if (t === 'conv1') {
        const e = R(1, 9);
        return { form: 'num', answer: e * 100, unit: 'c', fp: fpTag('M5', 'c1', e), text: `${e} € = ? centimes`, hint: '1 € = 100 centimes.', solution: `1 € = 100 c, donc ${e} € = ${e * 100} c.`, diagnose: (r) => (num(r) === e * 10 ? { key: 'centimes-x10', msg: '1 euro vaut 100 centimes, pas 10.' } : null) };
      }
      if (t === 'conv2') {
        const e = R(1, 9),
          c = R(1, 19) * 5;
        return { form: 'num', answer: e * 100 + c, unit: 'c', fp: fpTag('M5', 'c2', e, c), text: `${e} € ${c} c = ? centimes`, hint: '1 € = 100 centimes.', solution: `${e} € = ${e * 100} c, et ${e * 100} + ${c} = ${e * 100 + c} c.`, diagnose: (r) => (num(r) === e * 10 + c || num(r) === Number(`${e}${c}`) ? { key: 'centimes-x10', msg: `1 euro vaut 100 centimes : ${e} € = ${e * 100} c.` } : null) };
      }
      if (t === 'conv3') {
        const T = R(101, 999);
        return { form: 'multi', fields: eurFields(T), accept: acceptEur(T), answerText: eur(T), fp: fpTag('M5', 'c3', T), text: `${T} centimes = ? € ? c`, hint: '100 centimes = 1 €.', solution: `${T} c = ${Math.floor(T / 100)} × 100 c + ${T % 100} c = ${eur(T)}.` };
      }
      if (t === 'rendre1') {
        const price = R(1, 9) * 100;
        return { form: 'num', answer: (1000 - price) / 100, unit: '€', fp: fpTag('M5', 'r1', price), text: `${n} achète un livre à ${eur(price)} et paie avec un billet de 10 €. Combien lui rend-on ?`, visual: A.svgMoney(1000), hint: `Compte à partir de ${eur(price)} jusqu’à 10 €.`, solution: monnaieSteps(1000, price) };
      }
      if (t === 'rendre2' || t === 'rendre3') {
        const paid = t === 'rendre2' ? pick([500, 1000]) : pick([1000, 2000, 2000]);
        const price = t === 'rendre2' ? R(10, paid / 10 - 1) * 10 : R(100, paid / 5 - 1) * 5;
        const ch = paid - price;
        const obj = pick(['un cahier', 'une glace', 'un ballon', 'une BD', 'un jeu de cartes', 'des feutres', 'un yoyo', 'une gourde']);
        return { form: 'multi', fields: eurFields(ch), accept: acceptEur(ch), answerText: eur(ch), fp: fpTag('M5', 'r', paid, price), text: `${n} achète ${obj} à ${eur(price)} et paie avec ${paid === 500 ? 'un billet de 5 €' : paid === 1000 ? 'un billet de 10 €' : 'un billet de 20 €'}. Combien lui rend-on ?`, visual: A.svgMoney(paid), hint: 'Compte à partir du prix jusqu’à l’euro rond, puis jusqu’au billet.', solution: monnaieSteps(paid, price), diagnose: changeDiag(paid, price) };
      }
      if (t === 'total') {
        const a = R(20, 199) * 5,
          b = R(20, 199) * 5;
        const [o1, o2] = shuffle(['un cahier', 'un stylo', 'une règle', 'une gomme', 'un classeur', 'des crayons']).slice(0, 2);
        return { form: 'multi', fields: eurFields(a + b), accept: acceptEur(a + b), answerText: eur(a + b), fp: fpTag('M5', 't', a, b), text: `${o1[0].toUpperCase() + o1.slice(1)} coûte ${eur(a)} et ${o2} coûte ${eur(b)}. Combien faut-il payer pour les deux ?`, hint: 'Additionne les euros, puis les centimes. 100 centimes font 1 euro de plus.', solution: `${eur(a)} + ${eur(b)} = ${eur(a + b)}.`, diagnose: (r) => (num(r[1]) >= 100 ? { key: 'centimes-100', msg: '100 centimes font 1 euro : il faut moins de 100 dans la case des centimes.' } : null) };
      }
      // combien de pièces de X pour faire Y
      const v = pick([10, 20, 50, 200]);
      const k = R(3, 12);
      return { form: 'num', answer: k, fp: fpTag('M5', 'k', v, k), text: `Combien de pièces de ${eur(v)} faut-il pour faire ${eur(v * k)} ?`, hint: `Compte de ${eur(v)} en ${eur(v)}.`, solution: `${k} × ${eur(v)} = ${eur(v * k)}, donc ${k} pièces.` };
    },
    defi() {
      if (A.chance(0.5)) {
        const c = R(21, 999) * 5;
        const g2 = greedy(c);
        return { form: 'num', answer: g2, fp: fpTag('M5d', 'g', c), text: `Avec le moins de pièces et de billets possible, combien en faut-il pour faire ${eur(c)} ?`, hint: 'Prends toujours le plus gros billet ou la plus grosse pièce possible.', solution: `${(splitCoins(c, A.COINS) || []).map(eur).join(' + ')} : ${g2} pièces et billets.` };
      }
      const p = R(30, 90) * 10,
        q = R(2, 4);
      const tot = p * q;
      const paid = Math.ceil(tot / 1000) * 1000 + (tot % 1000 === 0 ? 1000 : 0);
      return { form: 'multi', fields: eurFields(paid - tot), accept: acceptEur(paid - tot), answerText: eur(paid - tot), fp: fpTag('M5d', 'm', p, q), text: `Une place de cinéma coûte ${eur(p)}. ${pick(PRENOMS)} achète ${q} places et paie avec ${paid / 1000} billet${paid > 1000 ? 's' : ''} de 10 €. Combien lui rend-on ?`, hint: 'Calcule d’abord le prix des places, puis la monnaie.', solution: `${q} × ${eur(p)} = ${eur(tot)}. ${monnaieSteps(paid, tot)}` };
    },
  };

  /* ===================== Leçons ===================== */
  // Écran : {title, text (lu à voix haute), visual?} ; 'ex' = exemples tirés du générateur ; 'check' = mini-question ; 'plus' = pour aller plus loin
  A.LESSONS.C4 = {
    hooks: [
      { title: 'Une question de boîtes', text: 'Une boîte contient 4 gâteaux. Combien de gâteaux y a-t-il dans 3 boîtes ?', visual: A.svgGrid(3, 4) },
      { title: 'Le défi des chaises', text: 'Dans la salle, il y a 5 rangées de 3 chaises. Faut-il vraiment les compter une par une ?', visual: A.svgGrid(5, 3) },
    ],
    screens: [
      { title: 'Multiplier, c’est répéter', text: 'Multiplier, c’est additionner plusieurs fois le même nombre. 3 × 4, c’est 4 + 4 + 4, donc 12.', visual: A.svgGrid(3, 4) },
      { title: 'On peut tourner', text: '3 × 4 et 4 × 3 donnent le même résultat : si on tourne le rectangle, il a toujours le même nombre de points. Tu connais déjà la moitié des tables !', visual: `<div class="row2">${A.svgGrid(3, 4)}${A.svgGrid(4, 3)}</div>` },
      { title: 'Trois astuces', text: 'La table de 2, ce sont les doubles. La table de 4, c’est le double du double. La table de 5 finit toujours par 0 ou par 5.' },
      'ex',
      'check',
    ],
    plus: { title: 'Pour aller plus loin', text: 'Il y a 4 000 ans, à Babylone, les élèves écrivaient déjà leurs tables sur des tablettes d’argile. Et sais-tu pourquoi n’importe quel nombre multiplié par 0 donne 0 ? Prendre 7 paquets de rien, ça fait toujours rien !' },
  };
  A.LESSONS.C5 = {
    hooks: [
      { title: 'Les grandes tables', text: 'Les tables de 6, 7, 8 et 9 font peur. Bonne nouvelle : tu en connais déjà une bonne partie !', visual: A.svgGrid(6, 4) },
      { title: 'Un tour de magie', text: 'Combien font 9 × 7 ? Il existe un truc pour le trouver sans réciter toute la table.', visual: A.svgGrid(7, 9) },
    ],
    screens: [
      { title: 'Tu en sais déjà beaucoup', text: '6 × 4, c’est 4 × 6, que tu connais grâce à la table de 4. Il ne reste vraiment à apprendre que quelques résultats : 6 × 6, 6 × 7, 6 × 8, 7 × 7, 7 × 8, 8 × 8 et ceux du 9.' },
      { title: 'L’astuce du 9', text: 'Pour 9 fois un nombre, fais 10 fois ce nombre, puis enlève-le une fois : 9 × 7 = 70 − 7 = 63.' },
      { title: 'L’astuce du 6 et du 8', text: '6 × 7, c’est 5 × 7 plus encore 7 : 35 + 7 = 42. Et la table de 8 est le double de la table de 4 : 8 × 6 = double de 24 = 48.' },
      { title: 'La phrase magique', text: '5, 6, 7, 8 : 56 = 7 × 8. Les chiffres se suivent, c’est facile à retenir.' },
      'ex',
      'check',
    ],
    plus: { title: 'Pour aller plus loin', text: 'Dans la table de 9, la somme des chiffres du résultat fait toujours 9 : 18 (1 + 8), 27 (2 + 7), 36… Et regarde : les dizaines montent de 1 pendant que les unités descendent de 1. Peux-tu expliquer pourquoi ?' },
  };
  A.LESSONS.C3 = {
    hooks: [
      { title: 'Des billes à donner', text: 'Tu as 52 billes et tu en donnes 27. Problème : 2 moins 7, c’est impossible ! Comment faire ?', visual: A.posedHTML(52, 27, '−') },
      { title: 'Le puzzle', text: 'Un puzzle a 403 pièces, tu en as posé 158. Combien en reste-t-il ? Il y a un zéro au milieu : on va voir comment s’en sortir.', visual: A.posedHTML(403, 158, '−') },
    ],
    screens: [
      { title: 'Bien aligner', text: 'On écrit les unités sous les unités, les dizaines sous les dizaines. On commence toujours par la colonne des unités, à droite.', visual: A.posedHTML(52, 27, '−') },
      { title: 'Quand c’est trop petit', text: 'Si le chiffre du haut est plus petit, on ajoute 10 en haut : 2 devient 12. 12 − 7 = 5.', visual: A.posedHTML(52, 27, '−') },
      { title: 'La retenue', text: 'Pour rester juste, on ajoute aussi 1 en bas, dans la colonne de gauche : 2 + 1 = 3. Puis 5 − 3 = 2. Résultat : 25.', visual: A.posedHTML(52, 27, '−', 25) },
      { title: 'On vérifie', text: 'Une soustraction se vérifie par une addition : 25 + 27 = 52. C’est juste !' },
      'ex',
      'check',
    ],
    plus: { title: 'Pour aller plus loin', text: 'Pourquoi ajouter 10 en haut et 1 en bas marche-t-il ? Parce qu’on ajoute la même chose aux deux nombres : 10 unités en haut, et 1 dizaine (donc 10) en bas. L’écart entre les deux nombres ne change pas, comme l’écart d’âge entre deux frères qui reste le même chaque année.' },
  };
  A.LESSONS.M1 = {
    hooks: [
      { title: 'Deux aiguilles', text: 'Sur une horloge, il y a deux aiguilles qui ne font pas le même travail. Laquelle montre les heures ?', visual: A.svgClock(4, 0) },
      { title: 'L’heure du goûter', text: 'Le goûter est à 4 h 30. Comment savoir sur l’horloge qu’il est l’heure ?', visual: A.svgClock(4, 30) },
    ],
    screens: [
      { title: 'La petite aiguille', text: 'La petite aiguille montre les heures. Ici, elle est sur le 3 : il est 3 heures.', visual: A.svgClock(3, 0) },
      { title: 'La grande aiguille', text: 'La grande aiguille montre les minutes. Elle compte de 5 en 5 : sur le 1, 5 minutes ; sur le 2, 10 minutes ; sur le 6, 30 minutes.', visual: A.svgClock(3, 30, { minutes: true }) },
      { title: 'Les mots de l’heure', text: 'Quand la grande aiguille est sur le 3, on dit « et quart ». Sur le 6, « et demie ». Sur le 9, « moins le quart ».', visual: A.svgClock(7, 15, { minutes: true }) },
      { title: 'Le piège', text: 'À 2 h 50, la petite aiguille est presque sur le 3, mais il n’est pas encore 3 h ! On lit toujours le chiffre qu’elle a dépassé.', visual: A.svgClock(2, 50) },
      'ex',
      'check',
    ],
    plus: { title: 'Pour aller plus loin', text: 'Pourquoi 60 minutes et pas 100 ? Il y a plus de 4 000 ans, les Babyloniens comptaient par 60. 60 se partage en 2, 3, 4, 5, 6, 10, 12, 15, 20 et 30 : c’est très pratique pour faire des quarts et des tiers d’heure. Et l’après-midi, on peut ajouter 12 : 3 h de l’après-midi, c’est 15 h.' },
  };
  A.LESSONS.M2 = {
    hooks: [
      { title: 'Un film trop long ?', text: 'Un film dure 95 minutes. Est-ce plus ou moins qu’une heure et demie ?' },
      { title: 'Combien de secondes ?', text: 'Retenir ton souffle 2 minutes, c’est combien de secondes ? Pas 200 !' },
    ],
    screens: [
      { title: 'Les trois règles', text: '1 jour = 24 heures. 1 heure = 60 minutes. 1 minute = 60 secondes.' },
      { title: 'Des heures aux minutes', text: '2 h 15 min, c’est 2 fois 60 minutes, plus 15 : 120 + 15 = 135 minutes.' },
      { title: 'Des minutes aux heures', text: '135 minutes : dedans, il y a 2 fois 60 minutes (120), et il reste 15. Donc 2 h 15 min.' },
      { title: 'Le piège du 100', text: 'Les durées ne comptent pas par 100 : 1 h 30, ce n’est pas 130 minutes, c’est 60 + 30 = 90 minutes.' },
      'ex',
      'check',
    ],
    plus: { title: 'Pour aller plus loin', text: 'Pendant la Révolution française, en 1793, on a essayé l’heure décimale : 10 heures par jour, 100 minutes par heure ! On a même fabriqué des montres spéciales. Mais les gens ne s’y sont pas habitués et on l’a abandonnée moins de deux ans plus tard.' },
  };
  A.LESSONS.M5 = {
    hooks: [
      { title: 'À la boulangerie', text: 'Une baguette coûte 1,20 €. Tu donnes une pièce de 2 €. Combien doit-on te rendre ?', visual: `<div class="money">${A.svgMoney(200)}</div>` },
      { title: 'Ta tirelire', text: 'Dans ta tirelire, il y a des pièces de toutes les couleurs. Comment savoir combien tu as ?', visual: `<div class="money">${[200, 100, 50, 20, 10].map((c) => A.svgMoney(c)).join('')}</div>` },
    ],
    screens: [
      { title: 'Euros et centimes', text: '1 euro = 100 centimes. 3,50 € se lit « 3 euros 50 » : 3 euros et 50 centimes.' },
      { title: 'Les pièces et les billets', text: 'Pièces : 1, 2, 5, 10, 20, 50 centimes, puis 1 € et 2 €. Billets : 5 €, 10 €, 20 € et plus.', visual: `<div class="money">${[1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].map((c) => A.svgMoney(c, 0.8)).join('')}</div>` },
      { title: 'Faire une somme', text: 'Pour faire 3,70 €, on prend d’abord les gros : 2 € + 1 €, puis 50 c + 20 c.', visual: `<div class="money">${[200, 100, 50, 20].map((c) => A.svgMoney(c)).join('')}</div>` },
      { title: 'Rendre la monnaie', text: 'Comme la marchande, on compte à partir du prix : de 1,20 € à 2 €, il manque 80 centimes. On rend 0,80 €.' },
      'ex',
      'check',
    ],
    plus: { title: 'Pour aller plus loin', text: 'L’euro est arrivé dans les porte-monnaie le 1er janvier 2002. Les pièces ont une face commune et une face propre à chaque pays : avec un peu de chance, tu trouveras peut-être une pièce espagnole ou allemande dans ta poche !' },
  };
})(typeof window !== 'undefined' ? window : globalThis);
