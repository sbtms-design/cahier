/* Maths, vague 1 (CE2 à CM2) : outils communs + domaines Nombres (N) et Calcul (C). */
(function (g) {
  const A = g.A;
  const { R, pick, shuffle, num } = A;
  const maths = A.subject('maths');

  /* ===================== Outils partagés par les fichiers de contenu ===================== */
  const ML = (A.ML = {});
  const NB = ' ';
  // 12345 -> « 12 345 » ; 3.5 -> « 3,5 »
  ML.f = (x) => {
    const neg = x < 0;
    x = Math.abs(x);
    let [i, d] = String(Math.round(x * 1e6) / 1e6).split('.');
    if (i.length > 4 || (i.length === 4 && x >= 1000)) i = i.replace(/\B(?=(\d{3})+(?!\d))/g, NB);
    return (neg ? '−' : '') + i + (d ? ',' + d : '');
  };
  ML.r = (x, k = 6) => Math.round(x * 10 ** k) / 10 ** k;
  ML.PRENOMS = ['Léa', 'Hugo', 'Inès', 'Nathan', 'Jade', 'Malo', 'Lina', 'Sacha', 'Chloé', 'Noah', 'Zoé', 'Adam', 'Emma', 'Tom', 'Manon', 'Yanis', 'Louise', 'Gabriel', 'Rose', 'Liam', 'Alice', 'Ethan', 'Lou', 'Arthur', 'Nina', 'Jules', 'Mia', 'Paul', 'Sofia', 'Timéo'];
  ML.nom = () => pick(ML.PRENOMS);
  ML.fp = (...p) => p.join('|');
  // question à réponse numérique
  ML.qn = (fp, text, answer, solution, hint, extra = {}) => ({ form: 'num', fp, text, answer, solution, hint, ...extra });
  // QCM : bonne réponse + distracteurs (dédoublonnés)
  ML.qc = (fp, text, right, wrongs, solution, hint, extra = {}) => {
    const set = [String(right)];
    for (const w of wrongs) if (set.length < 4 && !set.includes(String(w))) set.push(String(w));
    const choices = shuffle(set);
    return { form: 'qcm', fp, text, choices, answer: choices.indexOf(String(right)), solution, hint, ...extra };
  };
  ML.qm = (fp, text, fields, solution, hint, extra = {}) => ({ form: 'multi', fp, text, fields, solution, hint, ...extra });
  ML.vf = (fp, text, truth, why, hint) => ML.qc(fp, `Vrai ou faux ? ${text}`, truth ? 'Vrai' : 'Faux', [truth ? 'Faux' : 'Vrai'], why, hint);
  ML.add = (notion, gen, lesson) => {
    maths.notions.push(notion);
    A.GEN[notion.code] = gen;
    A.LESSONS[notion.code] = lesson;
  };
  // leçon courte : 2 accroches, quelques écrans, exemples, mini-question, « pour aller plus loin »
  ML.lesson = (hooks, screens, plus) => ({
    hooks: hooks.map(([title, text, visual]) => ({ title, text, visual })),
    screens: [...screens.map(([title, text, visual]) => ({ title, text, visual })), 'ex', 'check'],
    plus: { title: 'Pour aller plus loin', text: plus },
  });

  // Nombres en lettres (orthographe traditionnelle)
  const U = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize'];
  const T = { 2: 'vingt', 3: 'trente', 4: 'quarante', 5: 'cinquante', 6: 'soixante' };
  const w99 = (n) => {
    if (n <= 16) return U[n];
    if (n < 20) return 'dix-' + U[n - 10];
    const t = Math.floor(n / 10),
      u = n % 10;
    if (t <= 6) return T[t] + (u === 0 ? '' : u === 1 ? ' et un' : '-' + U[u]);
    if (t === 7) return 'soixante' + (u === 1 ? ' et onze' : '-' + w99(10 + u));
    if (t === 8) return u === 0 ? 'quatre-vingts' : 'quatre-vingt-' + U[u];
    return 'quatre-vingt-' + w99(10 + u);
  };
  const w999 = (n, beforeMille) => {
    const c = Math.floor(n / 100),
      r = n % 100;
    let s = '';
    if (c === 1) s = 'cent';
    else if (c > 1) s = U[c] + ' cent' + (r === 0 && !beforeMille ? 's' : '');
    if (r) s += (s ? ' ' : '') + (beforeMille && r === 80 ? 'quatre-vingt' : w99(r));
    return s;
  };
  ML.words = (n) => {
    if (n === 0) return 'zéro';
    const parts = [];
    const md = Math.floor(n / 1e9),
      mi = Math.floor((n % 1e9) / 1e6),
      th = Math.floor((n % 1e6) / 1000),
      rest = n % 1000;
    if (md) parts.push(w999(md) + (md > 1 ? ' milliards' : ' milliard').replace(/^un milliard/, 'un milliard'));
    if (mi) parts.push((mi === 1 ? 'un' : w999(mi)) + (mi > 1 ? ' millions' : ' million'));
    if (th) parts.push(th === 1 ? 'mille' : w999(th, true) + ' mille');
    if (rest) parts.push(w999(rest));
    return parts.join(' ');
  };

  // Droite graduée : start, pas, nb de graduations, index du point, étiquettes visibles
  ML.line = (start, step, n, at, labels, fmt = ML.f) => {
    const W = 460,
      x0 = 20,
      dx = (W - 40) / n;
    let s = `<line x1="${x0}" y1="50" x2="${W - 10}" y2="50" stroke="currentColor" stroke-width="3"/>`;
    for (let i = 0; i <= n; i++) {
      const x = x0 + i * dx;
      s += `<line x1="${x}" y1="${labels.includes(i) ? 38 : 42}" x2="${x}" y2="${labels.includes(i) ? 62 : 58}" stroke="currentColor" stroke-width="${labels.includes(i) ? 3 : 2}"/>`;
      if (labels.includes(i)) s += `<text x="${x}" y="84" text-anchor="middle" font-size="17" font-weight="700" fill="currentColor">${fmt(ML.r(start + i * step))}</text>`;
    }
    if (at !== null && at !== undefined) {
      const x = x0 + at * dx;
      s += `<path d="M${x} 34 l-9 -16 h18z" fill="var(--coral)"/><text x="${x}" y="13" text-anchor="middle" font-size="15" font-weight="800" fill="var(--coral)">?</text>`;
    }
    return `<svg viewBox="0 0 ${W} 92" width="100%" style="max-width:520px" role="img" aria-label="droite graduée">${s}</svg>`;
  };

  /* ===================== Nombres (N) ===================== */
  const placeNames = ['unités', 'dizaines', 'centaines', 'unités de mille', 'dizaines de mille', 'centaines de mille', 'unités de millions', 'dizaines de millions', 'centaines de millions'];
  const digitOf = (n, k) => Math.floor(n / 10 ** k) % 10;
  // fabrique commune N1, N3, N4, N5 : lire, écrire, décomposer
  function placeGen(code, min, max) {
    const maxK = String(max).length - 1;
    const rnd = (tier) => {
      const lo = tier === 1 ? min : Math.floor(max / 10);
      let n = R(Math.max(min, lo), max);
      if (tier >= 2 && A.chance(0.5)) {
        // un ou deux zéros à l'intérieur, le piège classique
        const k = R(1, Math.max(1, String(n).length - 2));
        n = n - digitOf(n, k) * 10 ** k;
      }
      return n;
    };
    return {
      main(tier) {
        const n = rnd(tier);
        const L = String(n).length;
        const t = pick(tier === 1 ? ['lettres', 'chiffre', 'compose'] : tier === 2 ? ['lettres', 'chiffre', 'compose', 'decomp'] : ['lettres', 'combien', 'nc', 'decomp']);
        if (t === 'lettres')
          return ML.qn(ML.fp(code, t, n), `Écris en chiffres : « ${ML.words(n)} »`, n, `« ${ML.words(n)} » s’écrit ${ML.f(n)}.`, 'Découpe le nombre par classes : les millions, les milliers, puis le reste.', { say: `Écris en chiffres : ${ML.words(n)}` });
        if (t === 'chiffre') {
          const k = R(0, L - 1);
          return ML.qn(ML.fp(code, t, n, k), `Dans ${ML.f(n)}, quel est le chiffre des ${placeNames[k]} ?`, digitOf(n, k), `Dans ${ML.f(n)}, le chiffre des ${placeNames[k]} est ${digitOf(n, k)}.`, 'Compte les rangs à partir de la droite : unités, dizaines, centaines…', {
            diagnose: (r) => (num(r) === digitOf(n, L - 1 - k) ? { key: 'sens', msg: 'Attention, on compte les rangs en partant de la droite : le dernier chiffre est celui des unités.' } : null),
          });
        }
        if (t === 'compose') {
          const parts = [];
          for (let k = L - 1; k >= 0; k--) if (digitOf(n, k)) parts.push(`${digitOf(n, k)} ${placeNames[k]}`);
          return ML.qn(ML.fp(code, t, n), `Quel nombre fait ${parts.join(' + ')} ?`, n, `${parts.join(' + ')} = ${ML.f(n)}.`, 'Place chaque chiffre dans son rang ; mets un 0 dans les rangs vides.', {
            diagnose: (r) => (String(num(r)).length < L ? { key: 'zero', msg: 'Un rang est vide : il faut y écrire un 0 pour garder les autres chiffres à leur place.' } : null),
          });
        }
        if (t === 'decomp') {
          const k = Math.min(R(1, 2), L - 1);
          const big = Math.floor(n / 10 ** k),
            rest = n % 10 ** k;
          return ML.qm(ML.fp(code, t, n, k), `${ML.f(n)} = ? ${placeNames[k]} + ? ${k === 1 ? 'unités' : 'unités'}`, [{ label: placeNames[k], answer: big }, { label: 'unités', answer: rest }], `${ML.f(n)} = ${ML.f(big)} ${placeNames[k]} + ${rest} unités.`, `Combien de ${placeNames[k]} en tout dans ${ML.f(n)} ? Pas seulement le chiffre des ${placeNames[k]} !`);
        }
        if (t === 'combien') {
          const k = R(1, Math.min(3, L - 1));
          return ML.qn(ML.fp(code, t, n, k), `Combien y a-t-il de ${placeNames[k]} en tout dans ${ML.f(n)} ?`, Math.floor(n / 10 ** k), `On cache les ${k} derniers chiffres : ${ML.f(Math.floor(n / 10 ** k))} ${placeNames[k]}.`, `Le nombre de ${placeNames[k]}, c’est tout ce qui est à gauche du chiffre des ${placeNames[k]}, lui compris.`, {
            diagnose: (r) => (num(r) === digitOf(n, k) ? { key: 'chiffre-nombre', msg: `Ça, c’est le chiffre des ${placeNames[k]}. Le nombre de ${placeNames[k]} compte aussi tout ce qui est à sa gauche.` } : null),
          });
        }
        // nc : compositions non standard
        const k = R(1, Math.min(2, maxK));
        const a = R(11, 19),
          b = R(1, 9);
        const v = a * 10 ** k + b;
        return ML.qn(ML.fp(code, t, a, k, b), `Quel nombre fait ${a} ${placeNames[k]} + ${b} unités ?`, v, `${a} ${placeNames[k]} = ${ML.f(a * 10 ** k)}, plus ${b} : ${ML.f(v)}.`, `${a} ${placeNames[k]}, c’est ${a} × ${10 ** k}.`);
      },
      defi() {
        // plus grand / plus petit nombre avec des chiffres donnés
        const L = Math.min(maxK + 1, R(3, 6));
        let ds = Array.from({ length: L }, () => R(0, 9));
        if (ds.every((d) => d === 0)) ds[0] = 5;
        const big = Number([...ds].sort((x, y) => y - x).join(''));
        const sorted = [...ds].sort((x, y) => x - y);
        const firstNZ = sorted.findIndex((d) => d > 0);
        const small = Number([sorted[firstNZ], ...sorted.slice(0, firstNZ), ...sorted.slice(firstNZ + 1)].join(''));
        const which = A.chance(0.5);
        return ML.qn(ML.fp(code, 'dmax', which, ...[...ds].sort()), `Avec les chiffres ${ds.join(', ')} (chacun une fois), quel est le ${which ? 'plus grand' : 'plus petit'} nombre que tu peux écrire ?`, which ? big : small, which ? `On range les chiffres du plus grand au plus petit : ${ML.f(big)}.` : `On met le plus petit chiffre non nul en premier, puis les autres du plus petit au plus grand : ${ML.f(small)}.`, which ? 'Mets les plus gros chiffres dans les plus grands rangs.' : 'Un nombre ne commence pas par 0.');
      },
    };
  }

  ML.add(
    { code: 'N1', domain: 'N', title: 'Nombres jusqu’à 1 000 : lire, écrire, décomposer', short: 'Jusqu’à 1 000', level: 'CE2', prereq: [] },
    placeGen('N1', 10, 999),
    ML.lesson(
      [['Un nombre, des chiffres', 'Dans 347, le 3 ne vaut pas 3 : il vaut 300 ! Tout dépend de sa place.'], ['Les paquets de dix', 'Dix unités font une dizaine, dix dizaines font une centaine. Comme des billes rangées en sachets, puis en boîtes.']],
      [['Le tableau des rangs', 'De droite à gauche : les unités, les dizaines, les centaines. 347 = 3 centaines + 4 dizaines + 7 unités.'], ['Le zéro garde la place', 'Dans 405, il n’y a aucune dizaine : on écrit 0 pour que le 4 reste bien aux centaines.'], ['Chiffre ou nombre ?', 'Dans 347, le chiffre des dizaines est 4, mais il y a 34 dizaines en tout (340, c’est 34 paquets de dix).']],
      'Les Romains n’avaient pas de zéro, ce qui rendait les calculs très compliqués. Notre zéro vient d’Inde, il y a environ 1 500 ans, et il est arrivé en Europe grâce aux savants arabes.'
    )
  );
  ML.add(
    { code: 'N3', domain: 'N', title: 'Nombres jusqu’à 10 000', short: 'Jusqu’à 10 000', level: 'CE2', prereq: ['N2'] },
    placeGen('N3', 1000, 9999),
    ML.lesson(
      [['Un nouveau rang', 'Après 999, il faut un nouveau rang : les milliers. 1 000, c’est dix centaines.'], ['Les années', 'Ton année de naissance a 4 chiffres. Sais-tu ce que vaut chacun ?']],
      [['Les classes', 'On sépare les milliers par un espace pour bien lire : 4 528 se lit « quatre mille cinq cent vingt-huit ».'], ['Mille ne prend pas de s', 'On écrit « deux mille », « trois mille » : mille ne change jamais.'], ['Combien de centaines ?', 'Dans 4 528, il y a 45 centaines en tout : on cache les deux derniers chiffres.']],
      'Le mot « mille » vient du latin « mille ». Le « k » de « km » vient du grec « kilo », qui veut aussi dire mille : un kilomètre, c’est mille mètres.'
    )
  );
  ML.add(
    { code: 'N4', domain: 'N', title: 'Grands nombres jusqu’au million', short: 'Jusqu’au million', level: 'CM1', prereq: ['N3'] },
    placeGen('N4', 10000, 999999),
    ML.lesson(
      [['Combien de spectateurs ?', 'Un grand stade contient environ 80 000 personnes. Comment lit-on un si grand nombre ?'], ['Un million', 'Si tu comptes une seconde par nombre, il te faudrait plus de 11 jours pour arriver à un million !']],
      [['Les classes de trois', 'On groupe les chiffres par 3 depuis la droite : la classe des unités et la classe des mille. 245 318 se lit « deux cent quarante-cinq mille trois cent dix-huit ».'], ['Le tableau', 'Dans chaque classe : centaines, dizaines, unités. 245 318 = 245 mille et 318.'], ['Lire vite', 'Lis d’abord la classe des mille, dis « mille », puis lis le reste.']],
      'Le mot « million » a été inventé en Italie au Moyen Âge : il veut dire « grand mille », c’est-à-dire mille fois mille.'
    )
  );
  ML.add(
    { code: 'N5', domain: 'N', title: 'Grands nombres jusqu’au milliard', short: 'Jusqu’au milliard', level: 'CM2', prereq: ['N4'] },
    placeGen('N5', 1000000, 999999999),
    ML.lesson(
      [['Combien d’humains ?', 'Il y a plus de 8 milliards d’humains sur Terre. Et 68 millions en France. Comment écrire ces nombres ?'], ['La classe des millions', 'Après la classe des mille vient celle des millions.']],
      [['Trois classes', '12 405 300 : 12 millions, 405 mille, 300. On lit classe par classe.'], ['Million prend un s', 'On écrit « deux millions », mais « deux mille » : million et milliard sont des noms, ils prennent un s.'], ['Un milliard', 'Un milliard, c’est mille millions : 1 000 000 000, avec 9 zéros.']],
      'Si tu empilais un milliard de feuilles de papier, la pile mesurerait environ 100 kilomètres de haut, plus haut que là où volent les avions !'
    )
  );

  // N2 : comparer, ranger, encadrer jusqu'à 1 000
  const cmpGen = (code, lo, hi) => ({
    main(tier) {
      const t = pick(tier === 1 ? ['signe', 'max'] : tier === 2 ? ['signe', 'ordre', 'encadre10'] : ['ordre', 'encadre100', 'entre']);
      if (t === 'signe') {
        let a = R(lo, hi),
          b = tier === 1 ? R(lo, hi) : a + pick([-1, 1]) * pick([1, 9, 10, 90, 100]);
        if (b < lo || b > hi || b === a) b = a + 10 <= hi ? a + 10 : a - 10;
        const s = a < b ? '<' : '>';
        return ML.qc(ML.fp(code, t, a, b), `Quel signe mettre ? ${ML.f(a)} … ${ML.f(b)}`, s, ['<', '>', '='], `${ML.f(a)} ${s} ${ML.f(b)}.`, 'Compare d’abord le nombre de chiffres, puis les chiffres de gauche à droite.');
      }
      if (t === 'max') {
        const ns = [...new Set(Array.from({ length: 4 }, () => R(lo, hi)))];
        const m = Math.max(...ns);
        return ML.qc(ML.fp(code, t, ...ns.sort()), 'Quel est le plus grand nombre ?', ML.f(m), ns.filter((x) => x !== m).map(ML.f), `${ML.f(m)} est le plus grand.`, 'Regarde d’abord le chiffre le plus à gauche.');
      }
      if (t === 'ordre') {
        let a = R(lo, hi);
        const ns = [...new Set([a, a + pick([1, 10, 100]), a - pick([1, 10]), Number(String(a).split('').reverse().join('')) || a + 3])].filter((x) => x >= lo && x <= hi).slice(0, 4);
        if (ns.length < 3) ns.push(lo + 7, hi - 3);
        const up = [...ns].sort((x, y) => x - y);
        const right = up.map(ML.f).join(' < ');
        const wrong = [[...up].reverse().map(ML.f).join(' < '), shuffle(up).map(ML.f).join(' < '), [up[1], up[0], ...up.slice(2)].map(ML.f).join(' < ')];
        return ML.qc(ML.fp(code, t, ...up), 'Quel rangement du plus petit au plus grand est juste ?', right, wrong, `Du plus petit au plus grand : ${right}.`, 'Compare les chiffres rang par rang, en partant de la gauche.');
      }
      if (t === 'encadre10' || t === 'encadre100') {
        const st = t === 'encadre10' ? 10 : 100;
        let a = R(lo + st, hi - st);
        if (a % st === 0) a++;
        const b = Math.floor(a / st) * st;
        return ML.qm(ML.fp(code, t, a), `Encadre ${ML.f(a)} entre deux ${st === 10 ? 'dizaines' : 'centaines'} qui se suivent.`, [{ label: `< ${ML.f(a)} <`, answer: b }, { label: '', answer: b + st }], `${ML.f(b)} < ${ML.f(a)} < ${ML.f(b + st)}.`, `Quelle est la ${st === 10 ? 'dizaine' : 'centaine'} juste avant ${ML.f(a)} ?`);
      }
      const a = R(lo, hi - 20),
        b = a + R(3, 15);
      const right = R(a + 1, b - 1);
      return ML.qc(ML.fp(code, t, a, b, right), `Quel nombre est compris entre ${ML.f(a)} et ${ML.f(b)} ?`, ML.f(right), [ML.f(a - R(1, 9)), ML.f(b + R(1, 9)), ML.f(b + 10 * R(1, 5))], `${ML.f(a)} < ${ML.f(right)} < ${ML.f(b)}.`, 'Il doit être plus grand que le premier et plus petit que le second.');
    },
    defi() {
      const a = R(lo, hi - 100),
        n = R(2, 6);
      const d = pick([1, 10]);
      const cnt = Math.floor((a + 100 - a) / d) - 1;
      return ML.qn(ML.fp(code, 'dcount', a, d), `Combien de nombres ${d === 10 ? 'qui finissent par 0 ' : ''}y a-t-il strictement entre ${ML.f(a - (a % 10))} et ${ML.f(a - (a % 10) + 100)} ?`, d === 10 ? 9 : 99, d === 10 ? `${ML.f(a - (a % 10) + 10)}, ${ML.f(a - (a % 10) + 20)}, … jusqu’à ${ML.f(a - (a % 10) + 90)} : 9 nombres.` : 'De 1 à 99 après le premier nombre : 99 nombres (on ne compte pas les bords).', 'Attention aux bords : « strictement entre » veut dire qu’on ne les compte pas.');
    },
  });
  ML.add(
    { code: 'N2', domain: 'N', title: 'Comparer, ranger, encadrer jusqu’à 1 000', short: 'Comparer, ranger', level: 'CE2', prereq: ['N1'] },
    cmpGen('N2', 10, 999),
    ML.lesson(
      [['Le plus grand', '548 ou 584 : lequel est le plus grand ? Les mêmes chiffres, mais pas à la même place.'], ['La course', 'Trois coureurs ont des dossards 307, 370 et 73. Range-les !']],
      [['Le nombre de chiffres', 'Un nombre à 3 chiffres est toujours plus grand qu’un nombre à 2 chiffres : 105 > 99.'], ['De gauche à droite', 'S’ils ont autant de chiffres, on compare les centaines, puis les dizaines, puis les unités : 584 > 548 car 8 dizaines > 4 dizaines.'], ['Les signes', '< veut dire « plus petit que », > « plus grand que ». La pointe montre toujours le plus petit.']],
      'Le signe = a été inventé en 1557 par un Gallois, Robert Recorde, parce que « rien n’est plus égal que deux traits parallèles ». Les signes < et > sont arrivés quelques années plus tard, en Angleterre.'
    )
  );

  // N6 : droite graduée
  ML.add(
    { code: 'N6', domain: 'N', title: 'Droite graduée et repérage', short: 'Droite graduée', level: 'CE2', prereq: ['N2'] },
    {
      main(tier) {
        const step = tier === 1 ? pick([1, 10]) : tier === 2 ? pick([2, 5, 10, 100]) : pick([5, 20, 25, 50, 250]);
        const start = tier === 1 ? R(0, 9) * step * 10 : R(0, 40) * step;
        const n = 10;
        const at = R(1, n - 1);
        const labels = tier === 3 ? [0, 4] : [0, n];
        const v = start + at * step;
        return ML.qn(ML.fp('N6', start, step, at, tier), 'Quel nombre est marqué par la flèche ?', v, `Entre deux graduations, on avance de ${ML.f(step)}. ${ML.f(start)} + ${at} × ${ML.f(step)} = ${ML.f(v)}.`, 'Trouve d’abord de combien on avance à chaque petite graduation.', { visual: ML.line(start, step, n, at, labels) });
      },
      defi() {
        const step = pick([0.5, 2.5, 25, 125]);
        const start = R(0, 8) * step * 2;
        const at = R(1, 9);
        const v = ML.r(start + at * step);
        return ML.qn(ML.fp('N6d', start, step, at), 'Quel nombre est marqué par la flèche ?', v, `Il y a 4 graduations entre ${ML.f(start)} et ${ML.f(start + 4 * step)}, donc on avance de ${ML.f(step)} à chaque fois : ${ML.f(v)}.`, 'Calcule l’écart entre les deux nombres écrits, puis divise par le nombre de graduations.', { visual: ML.line(start, step, 10, at, [0, 4]) });
      },
    },
    ML.lesson(
      [['Une règle géante', 'Une droite graduée, c’est comme une règle : les nombres sont rangés à intervalles réguliers.', ML.line(0, 10, 10, 3, [0, 1, 2, 4, 10])], ['Où est le trésor ?', 'Sur une droite graduée, la flèche cache un nombre. Comment le trouver ?', ML.line(100, 10, 10, 6, [0, 10])]],
      [['Le pas', 'Regarde deux nombres écrits et compte les graduations entre eux. Ici, de 0 à 100 en 10 graduations : on avance de 10 à chaque fois.', ML.line(0, 10, 10, null, [0, 10])], ['Compter les bonds', 'Pour trouver le nombre de la flèche, pars d’un nombre connu et ajoute un bond par graduation.'], ['Attention au départ', 'La droite ne commence pas toujours à 0 ! Lis bien le premier nombre écrit.']],
      'Le thermomètre, la règle, la balance à aiguille et même la jauge d’essence d’une voiture sont des droites graduées. Les savants s’en servent aussi pour repérer les années sur une frise du temps.'
    )
  );

  // N7 : multiples, diviseurs, critères de divisibilité
  const crit = { 2: 'le chiffre des unités est pair', 3: 'la somme des chiffres est dans la table de 3', 5: 'il finit par 0 ou 5', 9: 'la somme des chiffres est dans la table de 9', 10: 'il finit par 0' };
  ML.add(
    { code: 'N7', domain: 'N', title: 'Multiples, diviseurs, critères de divisibilité', short: 'Multiples et diviseurs', level: 'CM2', prereq: ['C8'] },
    {
      main(tier) {
        const d = pick(tier === 1 ? [2, 5, 10] : [2, 3, 5, 9, 10]);
        const t = pick(tier === 1 ? ['quel', 'vf'] : tier === 2 ? ['quel', 'vf', 'multiple'] : ['quel', 'diviseurs', 'vf', 'ppm']);
        const mx = tier === 1 ? 200 : tier === 2 ? 2000 : 99999;
        if (t === 'quel') {
          let right;
          do right = R(10, mx);
          while (right % d);
          const wrongs = [];
          while (wrongs.length < 3) {
            const w = right + R(1, 9) * pick([1, -1]);
            if (w > 0 && w % d && !wrongs.includes(w)) wrongs.push(w);
          }
          return ML.qc(ML.fp('N7', t, d, right), `Quel nombre est divisible par ${d} ?`, ML.f(right), wrongs.map(ML.f), `${ML.f(right)} est divisible par ${d} car ${crit[d]}.`, `Un nombre est divisible par ${d} si ${crit[d]}.`);
        }
        if (t === 'vf') {
          const n = R(10, mx);
          const ok = n % d === 0;
          return ML.vf(ML.fp('N7', t, d, n), `${ML.f(n)} est un multiple de ${d}.`, ok, ok ? `Vrai : ${crit[d]} (${ML.f(n)} = ${d} × ${ML.f(n / d)}).` : `Faux : ${ML.f(n)} n’est pas dans la table de ${d}, le critère « ${crit[d]} » n’est pas vérifié.`, `Critère : ${crit[d]}.`);
        }
        if (t === 'multiple') {
          const k = R(3, 12),
            m = pick([3, 4, 6, 7, 8, 11, 12, 15, 25]);
          return ML.qn(ML.fp('N7', t, m, k), `Quel est le ${k}e multiple de ${m} (en commençant par ${m}) ?`, m * k, `${m} × ${k} = ${m * k}.`, `Les multiples de ${m} : ${m}, ${2 * m}, ${3 * m}…`);
        }
        if (t === 'diviseurs') {
          const n = pick([6, 8, 10, 12, 15, 16, 18, 20, 24, 28, 30, 36, 40, 42, 48, 60]);
          const divs = [];
          for (let i = 1; i <= n; i++) if (n % i === 0) divs.push(i);
          return ML.qn(ML.fp('N7', t, n), `Combien ${n} a-t-il de diviseurs (1 et ${n} compris) ?`, divs.length, `Les diviseurs de ${n} : ${divs.join(', ')}. Il y en a ${divs.length}.`, 'Cherche les paires : 1 × …, 2 × …, 3 × … jusqu’à ce qu’elles se croisent.');
        }
        const a = pick([2, 3, 4, 5, 6]),
          b = pick([3, 4, 5, 6, 8, 9, 10].filter((x) => x !== a));
        let p = Math.max(a, b);
        while (p % a || p % b) p++;
        return ML.qn(ML.fp('N7', t, a, b), `Quel est le plus petit nombre (non nul) qui est à la fois un multiple de ${a} et de ${b} ?`, p, `Les multiples de ${Math.max(a, b)} : ${Math.max(a, b)}, ${2 * Math.max(a, b)}… le premier qui est aussi dans la table de ${Math.min(a, b)} est ${p}.`, `Récite la table de ${Math.max(a, b)} et arrête-toi au premier nombre qui est aussi dans la table de ${Math.min(a, b)}.`);
      },
      defi() {
        const base = R(100, 999);
        const d = pick([3, 9]);
        const n = base * 10;
        const choices = [];
        for (let u = 0; u <= 9; u++) if ((n + u) % d === 0) choices.push(u);
        return ML.qn(ML.fp('N7d', base, d), `Quel chiffre faut-il mettre à la place de ■ pour que ${base}■ soit divisible par ${d} ? (donne le plus petit)`, choices[0], `La somme des chiffres doit être dans la table de ${d} : avec ${choices[0]}, on obtient ${String(base).split('').reduce((s, c) => s + +c, 0) + choices[0]}.`, `Additionne les chiffres de ${base}, puis cherche ce qu’il manque pour tomber dans la table de ${d}.`);
      },
    },
    ML.lesson(
      [['Partager sans reste', 'Peut-on partager 36 bonbons entre 4 amis sans reste ? Et entre 5 ?'], ['Des détectives', 'Sans calculer la division, on peut savoir si un nombre est dans la table de 2, 3, 5, 9 ou 10. Voici les indices.']],
      [['Multiple et diviseur', '36 = 4 × 9 : on dit que 36 est un multiple de 4, et que 4 est un diviseur de 36.'], ['Les critères rapides', 'Divisible par 2 : il finit par 0, 2, 4, 6 ou 8. Par 5 : il finit par 0 ou 5. Par 10 : il finit par 0.'], ['Le critère de 3 et de 9', 'On additionne les chiffres : 432 donne 4 + 3 + 2 = 9. Comme 9 est dans la table de 3 et de 9, 432 est divisible par 3 et par 9.']],
      'Le critère de 9 marche parce que 10, 100, 1 000 font toujours « un de plus » qu’un multiple de 9 (9, 99, 999). Les nombres qui n’ont que deux diviseurs, comme 7 ou 13, s’appellent les nombres premiers : tu les rencontreras au collège.'
    )
  );

  // N13 : nombres romains
  const roman = (n) => {
    const t = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
    let s = '';
    for (const [v, r] of t) while (n >= v) (s += r), (n -= v);
    return s;
  };
  ML.add(
    { code: 'N13', domain: 'N', title: 'Nombres romains (bonus culture)', short: 'Nombres romains', level: 'CM1', prereq: ['N3'] },
    {
      main(tier) {
        const n = tier === 1 ? R(1, 30) : tier === 2 ? R(1, 100) : R(100, 3999);
        if (A.chance(0.5))
          return ML.qn(ML.fp('N13', 'lire', n), `Quel nombre est écrit ${roman(n)} ?`, n, `${roman(n)} = ${ML.f(n)}.`, 'I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1 000. Un petit avant un grand, on l’enlève.', {
            say: `Quel nombre est écrit en chiffres romains ? ${roman(n).split('').join(' ')}`,
            diagnose: (r) => {
              // erreur classique : tout additionner (IV -> 6)
              const naive = roman(n).split('').reduce((s, c) => s + { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }[c], 0);
              return num(r) === naive && naive !== n ? { key: 'soustraction', msg: 'Quand un petit symbole est placé avant un plus grand (IV, IX, XL…), on le soustrait : IV = 5 − 1 = 4.' } : null;
            },
          });
        const wr = [roman(n + 1), roman(Math.max(1, n - 1)), roman(n).replace('IV', 'IIII').replace('IX', 'VIIII'), roman(n + 10)];
        return ML.qc(ML.fp('N13', 'ecrire', n), `Comment écrit-on ${ML.f(n)} en chiffres romains ?`, roman(n), wr.filter((w) => w !== roman(n)), `${ML.f(n)} = ${roman(n)}.`, 'Décompose : milliers, centaines, dizaines, unités, et écris chaque partie.');
      },
      defi() {
        const y = R(1500, 2030);
        return ML.qn(ML.fp('N13d', y), `Sur un monument est gravée une date : ${roman(y)}. Quelle année est-ce ?`, y, `${roman(y)} = ${y}.`, 'Commence par les M (1 000), puis les C (100), les X (10) et les I.', { say: 'Sur un monument est gravée une date en chiffres romains. Quelle année est-ce ?' });
      },
    },
    ML.lesson(
      [['Des lettres pour compter', 'Sur les horloges anciennes ou les monuments, on voit des nombres écrits avec des lettres : XII, IV, MMXXIV…'], ['Le chapitre IX', 'Dans les vieux livres, les chapitres sont numérotés I, II, III… Comment lire IX ?']],
      [['Les sept symboles', 'I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1 000.'], ['On additionne', 'Un symbole suivi d’un plus petit ou d’un égal s’ajoute : VII = 5 + 1 + 1 = 7, XX = 20.'], ['On soustrait', 'Un petit avant un grand s’enlève : IV = 4, IX = 9, XL = 40, XC = 90.']],
      'Les Romains n’avaient pas de zéro et faisaient leurs calculs avec des abaques, des tables à jetons. C’est pour cela que nos chiffres « arabes », venus d’Inde, les ont remplacés : ils permettent de poser les opérations.'
    )
  );

  /* ===================== Calcul (C) ===================== */
  // C1 : compléments, doubles, moitiés
  ML.add(
    { code: 'C1', domain: 'C', title: 'Calcul mental : compléments à 10 et 100, doubles, moitiés', short: 'Calcul mental', level: 'CE2', prereq: [] },
    {
      main(tier) {
        const t = pick(['c10', 'c100', 'double', 'moitie']);
        if (t === 'c10') {
          const a = tier === 1 ? R(1, 9) : R(11, 99),
            target = tier === 1 ? 10 : Math.ceil((a + 1) / 10) * 10;
          return ML.qn(ML.fp('C1', t, a), `${a} + ? = ${target}`, target - a, `${a} + ${target - a} = ${target}.`, `Combien manque-t-il pour aller de ${a} à ${target} ?`);
        }
        if (t === 'c100') {
          const a = tier === 1 ? R(1, 9) * 10 : tier === 2 ? R(11, 89) : R(101, 990);
          const target = tier === 3 ? 1000 : 100;
          return ML.qn(ML.fp('C1', t, a), `${ML.f(a)} + ? = ${ML.f(target)}`, target - a, `${ML.f(a)} + ${ML.f(target - a)} = ${ML.f(target)}.`, 'Complète d’abord jusqu’à la dizaine suivante, puis jusqu’à la centaine.', {
            diagnose: (r) => {
              const v = num(r);
              return v === target - a + 10 || v === target - a - 10 ? { key: 'complement-dizaine', msg: 'Attention aux dizaines : quand on complète les unités, on passe déjà à la dizaine suivante. Exemple : 64 + 6 = 70, puis 70 + 30 = 100, donc 36.' } : null;
            },
          });
        }
        if (t === 'double') {
          const a = tier === 1 ? R(2, 25) : tier === 2 ? R(26, 99) : R(100, 999);
          return ML.qn(ML.fp('C1', t, a), `Quel est le double de ${ML.f(a)} ?`, 2 * a, `${ML.f(a)} + ${ML.f(a)} = ${ML.f(2 * a)}.`, 'Double des dizaines, double des unités, puis ajoute.');
        }
        const a = 2 * (tier === 1 ? R(2, 25) : tier === 2 ? R(26, 99) : R(100, 999));
        return ML.qn(ML.fp('C1', t, a), `Quelle est la moitié de ${ML.f(a)} ?`, a / 2, `${ML.f(a / 2)} + ${ML.f(a / 2)} = ${ML.f(a)}.`, 'Coupe en deux les dizaines, puis les unités. Vérifie avec le double.');
      },
      defi() {
        const a = R(3, 60);
        const k = pick([2, 3]);
        let v = a;
        for (let i = 0; i < k; i++) v *= 2;
        return ML.qn(ML.fp('C1d', a, k), `Je prends le double du double${k === 3 ? ' du double' : ''} d’un nombre et j’obtiens ${v}. Quel est ce nombre ?`, a, `On prend ${k} fois la moitié : ${v} → … → ${a}.`, 'Fais le chemin à l’envers avec des moitiés.');
      },
    },
    ML.lesson(
      [['La course aux points', 'Il te manque combien pour avoir 100 points si tu en as 64 ?'], ['Deux fois plus', 'Ton frère a 35 billes, tu en as le double. Combien en as-tu ?']],
      [['Les compléments à 10', '1 et 9, 2 et 8, 3 et 7, 4 et 6, 5 et 5 : ce sont les amoureux de 10.'], ['Vers 100', '64 + ? = 100 : de 64 à 70, il manque 6 ; de 70 à 100, il manque 30. Réponse : 36.'], ['Doubles et moitiés', 'Le double de 35 = double de 30 + double de 5 = 60 + 10 = 70. La moitié de 70, c’est 35.']],
      'Les doubles et les moitiés sont la base d’une très vieille méthode de multiplication égyptienne : pour faire 13 × 6, les scribes doublaient 6 plusieurs fois (6, 12, 24, 48) puis additionnaient les bons morceaux.'
    )
  );

  // C2 : addition posée
  const carryless = (a, b) => {
    const L = Math.max(String(a).length, String(b).length);
    let s = '';
    for (let k = 0; k < L; k++) s = String((digitOf(a, k) + digitOf(b, k)) % 10) + s;
    return Number(s);
  };
  const addSteps = (a, b) => {
    const L = Math.max(String(a).length, String(b).length);
    let c = 0;
    const out = [];
    const names = ['Unités', 'Dizaines', 'Centaines', 'Milliers', 'Dizaines de mille'];
    for (let k = 0; k < L; k++) {
      const s = digitOf(a, k) + digitOf(b, k) + c;
      out.push(`${names[k]} : ${digitOf(a, k)} + ${digitOf(b, k)}${c ? ' + 1' : ''} = ${s}${s >= 10 ? `, on écrit ${s % 10} et on retient 1` : ''}.`);
      c = s >= 10 ? 1 : 0;
    }
    return out.join(' ') + ` Résultat : ${ML.f(a + b)}.`;
  };
  ML.add(
    { code: 'C2', domain: 'C', title: 'Addition posée', short: 'Addition posée', level: 'CE2', prereq: ['N1'] },
    {
      main(tier) {
        let a, b;
        for (let k = 0; k < 200; k++) {
          if (tier === 1) {
            a = R(11, 88);
            b = R(11, 99 - a);
            if (carryless(a, b) === a + b) break;
          } else if (tier === 2) {
            a = R(100, 899);
            b = R(11, 899);
            if (carryless(a, b) !== a + b && a + b < 1000) break;
          } else {
            a = R(1000, 8999);
            b = R(100, 9999 - a);
            if (carryless(a, b) !== a + b) break;
          }
        }
        const n = ML.nom();
        const ctx = A.chance(0.3) ? `${n} a ${ML.f(a)} points et en gagne ${ML.f(b)}. Combien en a-t-il maintenant ?` : `Pose et calcule : ${ML.f(a)} + ${ML.f(b)}`;
        return {
          form: 'posed', op: '+', a, b, boxes: String(a + b).length, answer: a + b, fp: ML.fp('C2', a, b), text: ctx,
          hint: 'Commence par les unités. Si une colonne dépasse 9, écris les unités et retiens la dizaine dans la colonne de gauche.', solution: addSteps(a, b),
          diagnose: (r) => (num(r) === carryless(a, b) ? { key: 'retenue-oubliee', msg: 'Tu as oublié une retenue : quand une colonne fait 10 ou plus, on écrit les unités et on ajoute 1 à la colonne de gauche.' } : null),
        };
      },
      defi() {
        const a = R(100, 499),
          b = R(100, 499);
        const s = a + b;
        const da = String(a).split(''),
          k = R(0, 2);
        const hid = da[k];
        da[k] = '■';
        return ML.qn(ML.fp('C2d', a, b, k), `Chiffre caché : ${da.join('')} + ${b} = ${s}. Quel chiffre remplace ■ ?`, Number(hid), `${a} + ${b} = ${s} : le chiffre caché est ${hid}.`, `Calcule ${s} − ${b} pour retrouver le premier nombre.`);
      },
    },
    ML.lesson(
      [['La tirelire', 'Tu as 278 € d’économies et tu reçois 145 €. Combien as-tu ?', A.posedHTML(278, 145, '+')], ['Les bons comptes', 'Une école a 356 élèves et une autre 287. Combien d’élèves en tout ?']],
      [['Bien aligner', 'Unités sous unités, dizaines sous dizaines. On commence par la droite.', A.posedHTML(278, 145, '+')], ['La retenue', '8 + 5 = 13 : on écrit 3 et on retient 1 dizaine, qu’on ajoute à la colonne des dizaines.'], ['On continue', 'Dizaines : 7 + 4 + 1 = 12, on écrit 2 et on retient 1. Centaines : 2 + 1 + 1 = 4. Résultat : 423.', A.posedHTML(278, 145, '+', 423)]],
      'Pour vérifier une addition, on peut l’estimer : 278 + 145, c’est à peu près 300 + 150 = 450. Le résultat 423 est proche : pas d’erreur énorme !'
    )
  );

  // C6 : multiplier par 10, 100, 1 000
  ML.add(
    { code: 'C6', domain: 'C', title: 'Multiplier par 10, 100, 1 000', short: 'Fois 10, 100, 1 000', level: 'CE2', prereq: ['C4', 'N3'] },
    {
      main(tier) {
        const p = pick(tier === 1 ? [10, 100] : [10, 100, 1000]);
        const a = tier === 1 ? R(2, 99) : tier === 2 ? R(10, 999) : R(11, 9999);
        const t = pick(tier === 3 ? ['calc', 'trou', 'dix'] : ['calc', 'calc', 'trou']);
        const z = String(p).length - 1;
        if (t === 'calc') return ML.qn(ML.fp('C6', t, a, p), `${ML.f(a)} × ${ML.f(p)} = ?`, a * p, `Multiplier par ${ML.f(p)}, c’est décaler chaque chiffre de ${z} rang${z > 1 ? 's' : ''} vers la gauche : ${ML.f(a * p)}.`, `Chaque unité devient ${p === 10 ? 'une dizaine' : p === 100 ? 'une centaine' : 'un millier'}.`, { diagnose: (r) => (num(r) === a * (p / 10) || num(r) === a * p * 10 ? { key: 'zeros', msg: `Compte bien les zéros : × ${ML.f(p)}, c’est ${z} zéro${z > 1 ? 's' : ''} de plus à droite.` } : null) });
        if (t === 'trou') return ML.qn(ML.fp('C6', t, a, p), `${ML.f(a)} × ? = ${ML.f(a * p)}`, p, `${ML.f(a)} × ${ML.f(p)} = ${ML.f(a * p)}.`, 'Compare le nombre de zéros.');
        const n = R(12, 999) * 10;
        return ML.qn(ML.fp('C6', t, n), `Combien y a-t-il de dizaines dans ${ML.f(n)} ?`, n / 10, `${ML.f(n)} = ${ML.f(n / 10)} × 10.`, 'Enlève le zéro des unités.');
      },
      defi() {
        const a = R(2, 9) * 5,
          b = pick([2, 4, 20, 40]);
        return ML.qn(ML.fp('C6d', a, b), `Calcule astucieusement : ${a} × ${b} × 10`, a * b * 10, `${a} × ${b} = ${a * b}, puis × 10 = ${a * b * 10}.`, 'Fais d’abord la multiplication facile, puis ajoute le zéro.');
      },
    },
    ML.lesson(
      [['La machine à zéros', 'Une machine multiplie tout par 10. Tu mets 34, il sort 340. Pourquoi ?'], ['Des billets', '23 billets de 100 €, combien d’euros ?']],
      [['Fois 10', 'Quand on multiplie par 10, chaque chiffre avance d’un rang : les unités deviennent des dizaines. 34 × 10 = 340.'], ['Fois 100 et 1 000', '× 100 : deux rangs, deux zéros. 34 × 100 = 3 400. × 1 000 : trois rangs. 34 × 1 000 = 34 000.'], ['Pas juste « ajouter un zéro »', 'On décale les chiffres ; le zéro vient remplir la place vide. Ce sera important avec les nombres à virgule.']],
      'Notre façon d’écrire les nombres s’appelle la « numération décimale » : chaque rang vaut dix fois le rang de droite. C’est sûrement parce que nous avons dix doigts !'
    )
  );

  // C7 : multiplication posée
  const mulSteps = (a, b) => {
    if (b < 10) return `${ML.f(a)} × ${b} : on multiplie chaque chiffre de ${ML.f(a)} par ${b} en partant des unités, sans oublier les retenues. Résultat : ${ML.f(a * b)}.`;
    const u = b % 10,
      d = Math.floor(b / 10);
    return `${ML.f(a)} × ${u} = ${ML.f(a * u)} ; ${ML.f(a)} × ${d}0 = ${ML.f(a * d * 10)} (on décale d’un rang). ${ML.f(a * u)} + ${ML.f(a * d * 10)} = ${ML.f(a * b)}.`;
  };
  ML.add(
    { code: 'C7', domain: 'C', title: 'Multiplication posée (1 puis 2 chiffres)', short: 'Multiplication posée', level: 'CM1', prereq: ['C5', 'C2'] },
    {
      main(tier) {
        const a = tier === 1 ? R(12, 99) : tier === 2 ? R(102, 999) : R(23, 999);
        const b = tier === 3 ? R(12, 99) : R(3, 9);
        const ctx = A.chance(0.3) ? `Un carton contient ${ML.f(a)} cahiers. Combien de cahiers dans ${b} cartons ?` : `Pose et calcule : ${ML.f(a)} × ${b}`;
        return {
          form: 'posed', op: '×', a, b, boxes: String(a * b).length, answer: a * b, fp: ML.fp('C7', a, b), text: ctx,
          hint: b >= 10 ? 'Multiplie d’abord par les unités, puis par les dizaines en décalant d’un rang (mets un 0), et additionne.' : 'Multiplie chaque chiffre en commençant par les unités, et ajoute la retenue au produit suivant.', solution: mulSteps(a, b),
          diagnose: (r) => {
            const v = num(r);
            if (b >= 10 && v === a * (b % 10) + a * Math.floor(b / 10)) return { key: 'decalage', msg: 'Pour la ligne des dizaines, il faut décaler d’un rang (mettre un 0), car on multiplie par des dizaines.' };
            if (v === a + b) return { key: 'addition', msg: 'C’est une multiplication, pas une addition.' };
            return null;
          },
        };
      },
      defi() {
        const a = R(11, 99),
          b = R(11, 99);
        const p = a * b;
        return ML.qc(ML.fp('C7d', a, b), `Sans poser l’opération, quel résultat est possible pour ${a} × ${b} ?`, ML.f(p), [ML.f(p + 10), ML.f(p + 1), ML.f(Math.round(p / 10))].filter((x) => x !== ML.f(p)), `Le chiffre des unités doit être celui de ${a % 10} × ${b % 10} = ${(a % 10) * (b % 10)}, et l’ordre de grandeur environ ${Math.round(a / 10) * 10} × ${Math.round(b / 10) * 10} = ${Math.round(a / 10) * 10 * Math.round(b / 10) * 10}. Résultat : ${ML.f(p)}.`, 'Regarde le chiffre des unités et l’ordre de grandeur.');
      },
    },
    ML.lesson(
      [['La livraison', 'Un camion transporte 24 caisses de 135 bouteilles. Combien de bouteilles ?'], ['Trop grand pour les tables', '348 × 6 ne se trouve dans aucune table. Il faut poser !']],
      [['Par 1 chiffre', '348 × 6 : 8 × 6 = 48, j’écris 8 et retiens 4. 4 × 6 = 24, + 4 = 28, j’écris 8 et retiens 2. 3 × 6 = 18, + 2 = 20. Résultat : 2 088.', A.posedHTML(348, 6, '×', 2088)], ['Par 2 chiffres', '135 × 24 : d’abord 135 × 4 = 540, puis 135 × 20 = 2 700 (on met un 0 et on décale). Enfin 540 + 2 700 = 3 240.'], ['Vérifier', 'Ordre de grandeur : 135 × 24, c’est environ 100 × 25 = 2 500. 3 240 est raisonnable.']],
      'Il existe d’autres façons de multiplier : la méthode « per gelosia », venue d’Inde et utilisée en Italie au Moyen Âge, range les produits dans une grille avec des diagonales. Essaie-la sur une feuille !'
    )
  );

  // C8 : division, sens, partage, quotient et reste
  ML.add(
    { code: 'C8', domain: 'C', title: 'Division : sens, partage, quotient et reste', short: 'Division : le sens', level: 'CE2', prereq: ['C5'] },
    {
      main(tier) {
        const d = R(2, 9);
        const q = R(2, 10);
        const r = tier === 1 ? 0 : R(tier === 2 ? 0 : 1, d - 1);
        const n = d * q + r;
        const nm = ML.nom();
        const t = pick(tier === 1 ? ['partage', 'groupe'] : tier === 2 ? ['qr', 'partage', 'groupe'] : ['qr', 'boites', 'reste']);
        if (t === 'partage') return ML.qn(ML.fp('C8', t, n, d), `${nm} partage ${n} bonbons entre ${d} enfants, autant pour chacun. Combien chacun en reçoit-il ?${r ? ' (on garde le reste)' : ''}`, q, `${d} × ${q} = ${d * q}${r ? `, il reste ${r}` : ''}. Chacun reçoit ${q} bonbons.`, `Cherche dans la table de ${d} le plus grand résultat qui ne dépasse pas ${n}.`);
        if (t === 'groupe') return ML.qn(ML.fp('C8', t, n, d), `On fait des équipes de ${d} avec ${n} enfants. Combien d’équipes complètes ?`, q, `${d} × ${q} = ${d * q}${r ? `, et ${r} enfant${r > 1 ? 's' : ''} n’ont pas d’équipe complète` : ''}. ${q} équipes.`, `Combien de fois ${d} dans ${n} ?`);
        if (t === 'qr') return ML.qm(ML.fp('C8', t, n, d), `Dans ${n}, combien de fois ${d}, et combien reste-t-il ?`, [{ label: 'fois, reste', answer: q }, { label: '', answer: r }], `${d} × ${q} = ${d * q} et ${n} − ${d * q} = ${r}. Donc ${n} = ${d} × ${q} + ${r}.`, `Le reste doit être plus petit que ${d}.`, { diagnose: (x) => (num(x[1]) >= d ? { key: 'reste-trop-grand', msg: `Le reste doit être plus petit que ${d}, sinon on peut faire un paquet de plus.` } : null) });
        if (t === 'boites') {
          const need = r ? q + 1 : q;
          return ML.qn(ML.fp('C8', t, n, d), `Une boîte contient ${d} œufs. Combien de boîtes faut-il au minimum pour ranger ${n} œufs ?`, need, `${n} = ${d} × ${q} + ${r} : ${q} boîtes pleines${r ? ` et une boîte de plus pour les ${r} œufs restants, donc ${need}` : ''}.`, 'Attention, il faut ranger TOUS les œufs, même ceux qui restent.', { diagnose: (x) => (r && num(x) === q ? { key: 'reste-oublie', msg: `Et les ${r} œufs qui restent ? Il leur faut une boîte de plus.` } : null) });
        }
        return ML.qn(ML.fp('C8', t, n, d), `${nm} range ${n} cartes en paquets de ${d}. Combien de cartes restent hors des paquets ?`, r, `${n} = ${d} × ${q} + ${r} : il reste ${r} carte${r > 1 ? 's' : ''}.`, `Trouve le plus grand multiple de ${d} qui ne dépasse pas ${n}.`);
      },
      defi() {
        const d = pick([3, 4, 5, 6]),
          r = R(1, d - 1);
        const cands = [];
        for (let n = 20; n <= 40; n++) if (n % d === r) cands.push(n);
        return ML.qn(ML.fp('C8d', d, r), `Je suis un nombre entre 20 et 40. Divisé par ${d}, il reste ${r}. Et je suis le plus grand possible. Qui suis-je ?`, cands[cands.length - 1], `Les nombres qui marchent : ${cands.join(', ')}. Le plus grand : ${cands[cands.length - 1]}.`, `Pars du plus grand multiple de ${d} sous 40 et ajoute ${r}.`);
      },
    },
    ML.lesson(
      [['Le partage', '20 bonbons pour 4 enfants : combien chacun ? Et s’il y avait 23 bonbons ?', A.svgGrid(4, 5)], ['Les équipes', '27 enfants veulent faire des équipes de 5. Combien d’équipes ? Qui reste sur le banc ?']],
      [['Deux questions', 'Diviser, c’est chercher « combien dans chaque part » (partage) ou « combien de parts » (groupement).'], ['Quotient et reste', '23 = 4 × 5 + 3 : le quotient est 5, le reste est 3. Le reste est toujours plus petit que le diviseur.'], ['Les tables aident', 'Pour 23 ÷ 4, cherche dans la table de 4 : 4 × 5 = 20, 4 × 6 = 24 trop grand. Donc 5, reste 3.']],
      'Le reste peut changer la réponse ! Pour transporter 23 enfants dans des voitures de 4 places, il faut 6 voitures, pas 5 : le reste ne peut pas rester sur le trottoir.'
    )
  );

  // C9, C10 : division posée
  const divGen = (code, dmin, dmax, tiers) => ({
    main(tier) {
      const d = R(dmin, dmax);
      const [qmin, qmax] = tiers[tier - 1];
      const q = R(qmin, qmax);
      const r = tier === 1 ? 0 : R(0, d - 1);
      const n = d * q + r;
      return ML.qm(ML.fp(code, n, d), `Pose la division : ${ML.f(n)} ÷ ${d}. Quel est le quotient et le reste ?`, [{ label: 'reste', answer: q }, { label: '', answer: r }], `${ML.f(n)} = ${d} × ${ML.f(q)} + ${r}. Quotient : ${ML.f(q)}, reste : ${r}.`, 'Prends le premier morceau du nombre qui contient le diviseur, cherche combien de fois, soustrais, abaisse le chiffre suivant.', {
        diagnose: (x) => (num(x[1]) >= d ? { key: 'reste-trop-grand', msg: `Ton reste est trop grand : il doit être plus petit que ${d}. Le quotient peut encore augmenter.` } : null),
        exHTML: `<p class="sol">${ML.f(n)} = ${d} × ${ML.f(q)} + ${r}</p>`,
      });
    },
    defi() {
      const d = R(dmin, dmax),
        q = R(11, 99),
        r = R(1, d - 1);
      return ML.qn(ML.fp(code + 'd', d, q, r), `Dans une division par ${d}, le quotient est ${q} et le reste ${r}. Quel nombre a-t-on divisé ?`, d * q + r, `${d} × ${q} + ${r} = ${d * q + r}.`, 'Dividende = diviseur × quotient + reste.');
    },
  });
  ML.add(
    { code: 'C9', domain: 'C', title: 'Division posée, diviseur à 1 chiffre', short: 'Division posée', level: 'CM1', prereq: ['C8', 'C3'] },
    divGen('C9', 2, 9, [[11, 49], [12, 199], [100, 1999]]),
    ML.lesson(
      [['Un grand partage', '852 € à partager entre 4 gagnants. Combien chacun ?'], ['Les cartons', '1 234 livres rangés par cartons de 8 : combien de cartons pleins ?']],
      [['Par morceaux', '852 ÷ 4 : dans 8 centaines, 4 va 2 fois (2 centaines). Il reste 0.'], ['On abaisse', 'On abaisse le 5 : dans 5 dizaines, 4 va 1 fois, il reste 1. On abaisse le 2 : 12 ÷ 4 = 3.'], ['Résultat et vérification', 'Quotient 213, reste 0. On vérifie : 4 × 213 = 852.']],
      'La « potence », cette façon de poser la division en France, n’est pas la même partout : en Angleterre ou aux États-Unis, on écrit le quotient au-dessus du nombre. Le calcul, lui, est le même !'
    )
  );
  ML.add(
    { code: 'C10', domain: 'C', title: 'Division posée, diviseur à 2 chiffres', short: 'Division par 2 chiffres', level: 'CM2', prereq: ['C9'] },
    divGen('C10', 11, 49, [[2, 9], [10, 60], [61, 400]]),
    ML.lesson(
      [['Le voyage scolaire', '736 € de bus à partager entre 23 élèves. Combien chacun ?'], ['La récolte', '1 000 pommes en cagettes de 24 : combien de cagettes pleines ?']],
      [['Estimer', 'Pour 736 ÷ 23, on arrondit : 23, c’est environ 20. Dans 73, 20 va environ 3 fois.'], ['Essayer et corriger', '23 × 3 = 69 ≤ 73, il reste 4. On abaisse le 6 : 46 ÷ 23 = 2. Quotient 32, reste 0.'], ['Le reste', 'Le reste est toujours plus petit que le diviseur. Sinon, le quotient était trop petit.']],
      'Faire la table du diviseur avant de commencer (23, 46, 69, 92…) évite beaucoup d’essais. C’est l’astuce des champions de la division.'
    )
  );

  // C11 : ordre de grandeur
  ML.add(
    { code: 'C11', domain: 'C', title: 'Estimer un ordre de grandeur', short: 'Ordre de grandeur', level: 'CM1', prereq: ['C6'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['add'] : tier === 2 ? ['add', 'mul'] : ['mul', 'mul2', 'sub']);
        const round = (x, p) => Math.round(x / p) * p;
        if (t === 'add' || t === 'sub') {
          const a = R(110, 990),
            b = R(110, a - 10);
          const e = t === 'add' ? round(a, 100) + round(b, 100) : round(a, 100) - round(b, 100);
          return ML.qc(ML.fp('C11', t, a, b), `Quel est l’ordre de grandeur de ${a} ${t === 'add' ? '+' : '−'} ${b} ?`, ML.f(e), [ML.f(e * 10), ML.f(Math.max(10, e / 10)), ML.f(e + 300)], `${a} ≈ ${round(a, 100)} et ${b} ≈ ${round(b, 100)}, donc environ ${ML.f(e)}.`, 'Arrondis chaque nombre à la centaine la plus proche.');
        }
        const a = t === 'mul2' ? R(110, 990) : R(11, 99),
          b = R(11, 99);
        const ra = t === 'mul2' ? round(a, 100) : round(a, 10),
          rb = round(b, 10);
        const e = ra * rb;
        return ML.qc(ML.fp('C11', t, a, b), `Le résultat de ${a} × ${b} est environ :`, ML.f(e), [ML.f(e * 10), ML.f(e / 10), ML.f(ra + rb)], `${a} ≈ ${ra}, ${b} ≈ ${rb} : ${ra} × ${rb} = ${ML.f(e)}.`, 'Arrondis chaque nombre, puis multiplie les nombres ronds.');
      },
      defi() {
        const p = pick([[4.95, 6], [2.1, 9], [19.9, 3], [9.8, 7]]);
        const [pr, q] = p;
        const tot = Math.round(pr * q * 100) / 100;
        const ok = tot <= 30;
        return ML.vf(ML.fp('C11d', pr, q), `Avec un billet de 30 €, je peux acheter ${q} objets à ${String(pr).replace('.', ',')} € chacun.`, ok, `${String(pr).replace('.', ',')} € ≈ ${Math.round(pr)} €, × ${q} ≈ ${Math.round(pr) * q} € ; le vrai total est ${String(tot).replace('.', ',')} €, donc ${ok ? 'oui' : 'non'}.`, 'Arrondis le prix à l’euro, puis multiplie.');
      },
    },
    ML.lesson(
      [['Au supermarché', 'Ton panier : 3,95 € + 6,10 € + 2,05 €. Est-ce que 10 € suffisent ? Pas besoin du résultat exact !'], ['Le bon ordre', '48 × 21 : est-ce environ 100, 1 000 ou 10 000 ?']],
      [['Arrondir', 'On remplace les nombres par des nombres ronds proches : 48 ≈ 50, 21 ≈ 20, 389 ≈ 400.'], ['Calculer vite', '48 × 21 ≈ 50 × 20 = 1 000. Le vrai résultat (1 008) est très proche.'], ['À quoi ça sert', 'L’ordre de grandeur permet de vérifier un calcul posé et de repérer une grosse erreur.']],
      'Le physicien Enrico Fermi adorait les questions d’ordre de grandeur, comme « combien d’accordeurs de piano y a-t-il à Chicago ? ». On les appelle aujourd’hui des « problèmes de Fermi ».'
    )
  );

  // C12 : calcul mental avancé
  ML.add(
    { code: 'C12', domain: 'C', title: 'Calcul mental avancé : stratégies, distributivité', short: 'Calcul malin', level: 'CM2', prereq: ['C7'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['x9', 'x11', 'x5'] : tier === 2 ? ['x99', 'x25', 'distrib', 'x9'] : ['assoc', 'distrib', 'x99', 'x101']);
        const a = R(12, tier === 1 ? 49 : 99);
        if (t === 'x9') return ML.qn(ML.fp('C12', t, a), `${a} × 9 = ?`, a * 9, `${a} × 9 = ${a} × 10 − ${a} = ${a * 10} − ${a} = ${a * 9}.`, `Fais ${a} × 10, puis enlève ${a}.`);
        if (t === 'x11') return ML.qn(ML.fp('C12', t, a), `${a} × 11 = ?`, a * 11, `${a} × 11 = ${a} × 10 + ${a} = ${a * 11}.`, `Fais ${a} × 10, puis ajoute ${a}.`);
        if (t === 'x5') return ML.qn(ML.fp('C12', t, a), `${a} × 5 = ?`, a * 5, `× 5, c’est × 10 puis la moitié : ${a * 10} ÷ 2 = ${a * 5}.`, 'Multiplie par 10, puis prends la moitié.');
        if (t === 'x99') return ML.qn(ML.fp('C12', t, a), `${a} × 99 = ?`, a * 99, `${a} × 100 − ${a} = ${ML.f(a * 100)} − ${a} = ${ML.f(a * 99)}.`, `99, c’est 100 − 1.`);
        if (t === 'x101') return ML.qn(ML.fp('C12', t, a), `${a} × 101 = ?`, a * 101, `${a} × 100 + ${a} = ${ML.f(a * 101)}.`, `101, c’est 100 + 1.`);
        if (t === 'x25') {
          const b = R(2, 40) * 4;
          return ML.qn(ML.fp('C12', t, b), `25 × ${b} = ?`, 25 * b, `25 × 4 = 100, et ${b} = 4 × ${b / 4}, donc 100 × ${b / 4} = ${ML.f(25 * b)}.`, '25 × 4 = 100 : cherche combien de fois 4 il y a dans l’autre nombre.');
        }
        if (t === 'distrib') {
          const b = R(11, 19),
            c = R(3, 9);
          return ML.qn(ML.fp('C12', t, b, c), `${c} × ${b} = ?`, b * c, `${c} × ${b} = ${c} × 10 + ${c} × ${b - 10} = ${c * 10} + ${c * (b - 10)} = ${b * c}.`, `Coupe ${b} en 10 + ${b - 10}.`);
        }
        const x = pick([2, 4, 5, 20, 25, 50]),
          y = { 2: 5, 4: 25, 5: 2, 20: 5, 25: 4, 50: 2 }[x],
          z = R(3, 49);
        return ML.qn(ML.fp('C12', t, x, y, z), `${x} × ${z} × ${y} = ?`, x * y * z, `On regroupe : ${x} × ${y} = ${x * y}, puis × ${z} = ${ML.f(x * y * z)}.`, 'On peut multiplier dans l’ordre qu’on veut : cherche deux nombres qui font un nombre rond.');
      },
      defi() {
        const a = R(11, 49);
        const b = a + R(1, 3) * 2;
        const m = (a + b) / 2,
          h = (b - a) / 2;
        return ML.qn(ML.fp('C12d', a, b), `Calcule de tête ${a} × ${b}. (indice : ${a} = ${m} − ${h} et ${b} = ${m} + ${h})`, a * b, `${a} × ${b} = ${m} × ${m} − ${h} × ${h} = ${m * m} − ${h * h} = ${a * b}.`, `Le produit de deux nombres « autour » de ${m}, c’est ${m} × ${m} moins l’écart au carré.`);
      },
    },
    ML.lesson(
      [['Le défi du marchand', 'Le marchand calcule 99 × 7 de tête en 2 secondes. Comment fait-il ?'], ['Les nombres amis', '25 × 4 = 100, 50 × 2 = 100, 125 × 8 = 1 000 : ce sont des nombres amis qui rendent les calculs faciles.']],
      [['Couper un nombre', '7 × 13 = 7 × 10 + 7 × 3 = 70 + 21 = 91. On a coupé 13 en 10 + 3.'], ['Presque rond', '7 × 99 = 7 × 100 − 7 = 693. On utilise le nombre rond le plus proche.'], ['Changer l’ordre', '4 × 37 × 25 = (4 × 25) × 37 = 100 × 37 = 3 700.']],
      'Couper un nombre pour multiplier par morceaux s’appelle la distributivité. C’est exactement ce que tu fais dans une multiplication posée, et c’est la même idée qu’on utilisera en algèbre au collège.'
    )
  );

  // Retirer des aperçus « Bientôt » ce qui existe maintenant
  maths.upcoming = {
    N: ['Nombres premiers', 'Nombres relatifs', 'Puissances'],
    C: ['Priorités opératoires', 'Calcul avec les relatifs'],
    F: ['Fractions égales', 'Multiplier deux décimaux'],
    M: ['Aire du disque', 'Volume du pavé', 'Angles au rapporteur'],
    G: ['Symétrie centrale', 'Pythagore', 'Thalès'],
    P: ['Échelles', 'Moyenne', 'Probabilités'],
    A: ['Expressions', 'Équations', 'Fonctions'],
  };
})(typeof window !== 'undefined' ? window : globalThis);
