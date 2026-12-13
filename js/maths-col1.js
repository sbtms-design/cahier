/* Maths, vague 2 (collège, 6e à 3e) : Nombres, Calcul, Fractions, Mesures, Problèmes et données. */
(function (g) {
  const A = g.A;
  const { R, pick, shuffle, num } = A;
  const ML = A.ML;
  const { f } = ML;
  const rd = (x, k = 6) => ML.r(x, k);
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const fr = (n, d) => `${n < 0 ? '−' : ''}${Math.abs(n)}/${d}`;
  const fracField = (n, d) => [{ label: '/', answer: n }, { label: '', answer: d }];
  const acceptFrac = (n, d, irred) => (r) => {
    const a = num(r[0]),
      b = num(r[1]);
    if (!(b !== 0 && Number.isInteger(a) && Number.isInteger(b))) return false;
    if (Math.abs(a / b - n / d) > 1e-9) return false;
    return !irred || gcd(a, b) === 1;
  };
  const fq = (fp, text, n, d, sol, hint, extra = {}) => {
    const k = gcd(n, d);
    const [N, D] = [n / k, d / k];
    return ML.qm(fp, text, fracField(N, D), sol, hint, { accept: acceptFrac(N, D, extra.irred), answerText: D === 1 ? `${N < 0 ? '−' : ''}${Math.abs(N)}` : fr(N, D), neg: true, ...extra });
  };
  const sgn = (x) => (x < 0 ? `(${f(x)})` : f(x));
  const nz = (a, b) => {
    let x = R(a, b);
    while (x === 0) x = R(a, b);
    return x;
  };
  const neg = { neg: true };

  /* ===================== Nombres (collège) ===================== */
  const isPrime = (n) => {
    if (n < 2) return false;
    for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
    return true;
  };
  const factor = (n) => {
    const out = [];
    for (let p = 2; n > 1; p++)
      while (n % p === 0) {
        out.push(p);
        n /= p;
      }
    return out;
  };
  const factText = (n) => {
    const fs = factor(n),
      m = {};
    fs.forEach((p) => (m[p] = (m[p] || 0) + 1));
    return Object.entries(m)
      .map(([p, e]) => (e > 1 ? `${p}${'⁰¹²³⁴⁵⁶⁷⁸⁹'[e]}` : p))
      .join(' × ');
  };
  ML.add(
    { code: 'N8', domain: 'N', title: 'Nombres premiers, décomposition en facteurs premiers', short: 'Nombres premiers', level: '5e', prereq: ['N7'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['premier', 'premier', 'pluspetit'] : tier === 2 ? ['premier', 'pluspetit', 'expo'] : ['expo', 'nbfact', 'simplif']);
        if (t === 'premier') {
          const n = R(tier === 1 ? 2 : 20, tier === 1 ? 50 : 150);
          const p = isPrime(n);
          const d = factor(n)[0];
          return ML.vf(ML.fp('N8', t, n), `${n} est un nombre premier.`, p, p ? `Vrai : ${n} n’a que deux diviseurs, 1 et ${n}.` : `Faux : ${n} est divisible par ${d} (${n} = ${d} × ${n / d}).`, 'Un nombre premier n’a que deux diviseurs : 1 et lui-même. Teste 2, 3, 5, 7…');
        }
        if (t === 'pluspetit') {
          let n = R(10, 300);
          while (isPrime(n)) n = R(10, 300);
          const d = factor(n)[0];
          return ML.qn(ML.fp('N8', t, n), `Quel est le plus petit diviseur premier de ${n} ?`, d, `${n} = ${d} × ${n / d}.`, 'Essaie 2, puis 3, puis 5, puis 7…');
        }
        if (t === 'expo') {
          const a = R(0, 4),
            b = R(0, 3),
            c = R(0, 2);
          if (a + b + c < 2) return this.main(tier);
          const n = 2 ** a * 3 ** b * 5 ** c;
          return ML.qm(ML.fp('N8', t, n), `Décompose ${n} = 2^? × 3^? × 5^? (écris 0 si le facteur n’apparaît pas).`, [{ label: 'exposant de 2', answer: a }, { label: 'exposant de 3', answer: b }, { label: 'exposant de 5', answer: c }], `${n} = ${factText(n)}.`, 'Divise par 2 tant que tu peux, puis par 3, puis par 5, en comptant.');
        }
        if (t === 'nbfact') {
          let n = R(30, 500);
          while (isPrime(n)) n = R(30, 500);
          return ML.qn(ML.fp('N8', t, n), `Combien de facteurs premiers (comptés avec leurs répétitions) dans la décomposition de ${n} ?`, factor(n).length, `${n} = ${factor(n).join(' × ')} : ${factor(n).length} facteurs.`, 'Décompose petit à petit : 12 = 2 × 6 = 2 × 2 × 3, soit 3 facteurs.');
        }
        const p = pick([2, 3, 5, 7]),
          q = pick([2, 3, 5, 7, 11]),
          k = pick([2, 3, 5]);
        const a = p * k,
          b = q * k;
        if (gcd(a, b) === a || a === b) return this.main(tier);
        return fq(ML.fp('N8', t, a, b), `Simplifie au maximum la fraction ${a}/${b}.`, a, b, `${a} = ${factor(a).join(' × ')} et ${b} = ${factor(b).join(' × ')} : on simplifie par ${gcd(a, b)} → ${a / gcd(a, b)}/${b / gcd(a, b)}.`, 'Décompose le numérateur et le dénominateur, puis barre les facteurs communs.', { irred: true, neg: false });
      },
      defi() {
        const lo = R(1, 9) * 10;
        let c = 0;
        for (let i = lo; i < lo + 10; i++) if (isPrime(i)) c++;
        return ML.qn(ML.fp('N8d', lo), `Combien y a-t-il de nombres premiers entre ${lo} et ${lo + 9} (inclus) ?`, c, `Les nombres premiers de ${lo} à ${lo + 9} : ${Array.from({ length: 10 }, (_, i) => lo + i).filter(isPrime).join(', ') || 'aucun'}.`, 'Élimine les pairs, ceux qui finissent par 5, puis teste 3 et 7.');
      },
    },
    ML.lesson(
      [['Les briques des nombres', 'Tous les nombres se fabriquent en multipliant des nombres premiers, comme des Lego : 12 = 2 × 2 × 3.'], ['Les codes secrets', 'Les codes de ta carte bancaire sont protégés grâce à d’énormes nombres premiers.']],
      [['Un nombre premier', 'Il a exactement deux diviseurs : 1 et lui-même. 2, 3, 5, 7, 11, 13, 17, 19, 23, 29… 1 n’est pas premier.'], ['Décomposer', 'On divise par le plus petit nombre premier possible, encore et encore : 60 = 2 × 30 = 2 × 2 × 15 = 2 × 2 × 3 × 5 = 2² × 3 × 5.'], ['Simplifier', 'Pour simplifier 42/60, on décompose : on barre les facteurs communs 2 et 3 → 7/10.']],
      'Il y a une infinité de nombres premiers : Euclide l’a démontré il y a 2 300 ans. Le plus grand connu a plus de 41 millions de chiffres !'
    )
  );

  ML.add(
    { code: 'N9', domain: 'N', title: 'Nombres relatifs : repérer, comparer', short: 'Nombres relatifs', level: '5e', prereq: ['N6'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['droite', 'compare', 'oppose'] : tier === 2 ? ['compare', 'droite', 'distance', 'plusgrand'] : ['compare', 'distance', 'plusgrand', 'temp']);
        if (t === 'droite') {
          const step = tier === 1 ? 1 : pick([1, 2, 5]);
          const start = -R(3, 7) * step,
            at = R(0, 10);
          const v = start + at * step;
          return ML.qn(ML.fp('N9', t, start, step, at), 'Quel nombre est indiqué par la flèche ?', v, `On part de ${f(start)} et on avance de ${at} graduation${at > 1 ? 's' : ''} de ${step} : ${f(v)}.`, 'À gauche de zéro, les nombres sont négatifs.', { visual: ML.line(start, step, 10, at, [0, 5, 10].concat([(-start / step) | 0]).filter((x) => x >= 0 && x <= 10)), ...neg });
        }
        if (t === 'compare') {
          const a = nz(-20, 20);
          let b = nz(-20, 20);
          if (tier > 1 && A.chance(0.6)) b = -Math.abs(a) + pick([-1, 1]) * R(1, 5);
          if (b === a) b = a - 1;
          const right = a < b ? '<' : '>';
          return ML.qc(ML.fp('N9', t, a, b), `Compare : ${f(a)} … ${f(b)}`, right, ['<', '>', '='], `${f(a)} ${right} ${f(b)} : sur la droite, ${f(a < b ? a : b)} est plus à gauche.`, 'Plus un nombre est à gauche sur la droite, plus il est petit. −8 est plus petit que −3 !');
        }
        if (t === 'oppose') {
          const a = nz(-50, 50);
          return ML.qn(ML.fp('N9', t, a), `Quel est l’opposé de ${f(a)} ?`, -a, `L’opposé de ${f(a)} est ${f(-a)} : même distance à zéro, de l’autre côté.`, 'On change le signe.', neg);
        }
        if (t === 'distance') {
          const a = nz(-30, -1),
            b = R(-30, 30);
          return ML.qn(ML.fp('N9', t, a, b), `Quelle est la distance entre ${f(a)} et ${f(b)} sur la droite graduée ?`, Math.abs(a - b), `${a < 0 && b > 0 ? `De ${f(a)} à 0 : ${-a}, puis de 0 à ${b} : ${b}. Total : ${Math.abs(a - b)}.` : `Écart : ${Math.abs(a - b)}.`}`, 'Une distance est toujours positive. Passe par zéro si besoin.');
        }
        if (t === 'plusgrand') {
          const xs = shuffle(Array.from(new Set(Array.from({ length: 5 }, () => nz(-25, 25))))).slice(0, 4);
          if (xs.length < 4) return this.main(tier);
          const w = pick(['grand', 'petit']);
          const right = w === 'grand' ? Math.max(...xs) : Math.min(...xs);
          return ML.qc(ML.fp('N9', t, xs.join(), w), `Quel est le plus ${w} de ces nombres ?`, f(right), xs.map(f), `Le plus ${w} est ${f(right)}.`, 'Place-les mentalement sur la droite graduée.');
        }
        const t0 = R(-12, 8),
          d = R(3, 15),
          up = A.chance(0.5);
        return ML.qn(ML.fp('N9', t, t0, d, up), `Le matin il fait ${f(t0)} °C. La température ${up ? 'monte' : 'baisse'} de ${d} degrés. Quelle température fait-il ?`, up ? t0 + d : t0 - d, `${f(t0)} ${up ? '+' : '−'} ${d} = ${f(up ? t0 + d : t0 - d)} °C.`, 'Imagine un thermomètre : monter = aller vers la droite.', { unit: '°C', ...neg });
      },
      defi() {
        const xs = Array.from({ length: 5 }, () => nz(-40, 40));
        const s = xs.reduce((a, b) => a + b, 0);
        return ML.qn(ML.fp('N9d', xs.join()), `Un ascenseur part du niveau 0 et se déplace de ${xs.map((x) => (x > 0 ? '+' + x : f(x))).join(', ')} étages. À quel niveau arrive-t-il ?`, s, `${xs.map(sgn).join(' + ')} = ${f(s)}.`, 'Regroupe les montées, puis les descentes.', neg);
      },
    },
    ML.lesson(
      [['Le thermomètre', 'En hiver il peut faire −5 °C : 5 degrés en dessous de zéro.'], ['Le parking', 'Au sous-sol, les étages sont −1, −2, −3…']],
      [['Positifs et négatifs', 'Les nombres négatifs sont à gauche de zéro sur la droite graduée : −1, −2, −3…', ML.line(-5, 1, 10, null, [0, 5, 10])], ['Comparer', 'Le plus petit est le plus à gauche : −7 < −2 < 0 < 3.'], ['L’opposé', 'L’opposé de 4 est −4 ; l’opposé de −9 est 9.']],
      'Les mathématiciens ont longtemps refusé les nombres négatifs, qu’ils trouvaient « absurdes ». En Chine, on les utilisait déjà il y a 2 000 ans avec des bâtonnets rouges et noirs.'
    )
  );

  const SUP = (e) => String(e).split('').map((c) => (c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[c])).join('');
  ML.add(
    { code: 'N10', domain: 'N', title: 'Puissances (exposants entiers)', short: 'Puissances', level: '4e', prereq: ['C7', 'N9'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['valeur', 'ecrire'] : tier === 2 ? ['valeur', 'produit', 'quotient', 'negatif'] : ['produit', 'puiss', 'quotient', 'negatif']);
        if (t === 'valeur') {
          const b = R(2, tier === 1 ? 5 : 10),
            e = R(2, b > 5 ? 3 : 5);
          return ML.qn(ML.fp('N10', t, b, e), `Combien vaut ${b}${SUP(e)} ?`, b ** e, `${b}${SUP(e)} = ${Array(e).fill(b).join(' × ')} = ${f(b ** e)}.`, `${b}${SUP(e)}, c’est ${b} multiplié ${e} fois par lui-même (pas ${b} × ${e} !).`, { diagnose: (r) => (num(r) === b * e ? { key: 'fois', msg: `${b}${SUP(e)} n’est pas ${b} × ${e} : c’est ${b} multiplié par lui-même ${e} fois.` } : null) });
        }
        if (t === 'ecrire') {
          const b = R(2, 9),
            e = R(2, 6);
          return ML.qn(ML.fp('N10', t, b, e), `${Array(e).fill(b).join(' × ')} = ${b} puissance… ?`, e, `On multiplie ${e} fois ${b} : ${b}${SUP(e)}.`, 'Compte combien de fois le nombre apparaît.');
        }
        const b = pick([2, 3, 5, 7, 'a', 'x']),
          m = R(2, 9),
          n = R(2, 9);
        if (t === 'produit') return ML.qn(ML.fp('N10', t, b, m, n), `${b}${SUP(m)} × ${b}${SUP(n)} = ${b}^?`, m + n, `On met bout à bout ${m} facteurs et ${n} facteurs : ${m + n}.`, 'Écris-le en entier si tu hésites.', { diagnose: (r) => (num(r) === m * n ? { key: 'mult', msg: 'Pour un produit de puissances du même nombre, on additionne les exposants.' } : null) });
        if (t === 'quotient') {
          const M = Math.max(m, n) + 1,
            N = Math.min(m, n);
          return ML.qn(ML.fp('N10', t, b, M, N), `${b}${SUP(M)} ÷ ${b}${SUP(N)} = ${b}^?`, M - N, `On simplifie ${N} facteurs en haut et en bas : ${M} − ${N} = ${M - N}.`, 'On soustrait les exposants.');
        }
        if (t === 'puiss') return ML.qn(ML.fp('N10', t, b, m, n), `(${b}${SUP(m)})${SUP(n)} = ${b}^?`, m * n, `${n} fois ${b}${SUP(m)} : ${m} × ${n} = ${m * n} facteurs.`, 'Une puissance de puissance : on multiplie les exposants.');
        const B = R(2, 5),
          e = R(2, 5);
        return ML.qn(ML.fp('N10', t, B, e), `Combien vaut (−${B})${SUP(e)} ?`, (-B) ** e, `${e} facteurs négatifs : ${e % 2 ? 'nombre impair, le résultat est négatif' : 'nombre pair, le résultat est positif'}. (−${B})${SUP(e)} = ${f((-B) ** e)}.`, 'Compte les signes moins : un nombre pair de « − » donne « + ».', neg);
      },
      defi() {
        const e = R(3, 12);
        return ML.qn(ML.fp('N10d', e), `Une feuille de papier est pliée en deux ${e} fois de suite. Combien d’épaisseurs obtient-on ?`, 2 ** e, `Chaque pliage double : 2${SUP(e)} = ${f(2 ** e)}.`, 'Après 1 pliage : 2 épaisseurs ; après 2 : 4…');
      },
    },
    ML.lesson(
      [['La légende de l’échiquier', 'Un roi devait donner 1 grain de riz sur la 1re case, 2 sur la 2e, 4 sur la 3e… Sur la 64e case : plus que tout le riz du monde !'], ['Les bactéries', 'Une bactérie se divise en 2 toutes les 20 minutes : après 10 divisions, il y en a 2¹⁰ = 1 024.']],
      [['Écrire une puissance', '2 × 2 × 2 × 2 × 2 = 2⁵. Le petit nombre en haut est l’exposant.'], ['Les règles', 'aᵐ × aⁿ = aᵐ⁺ⁿ ; aᵐ ÷ aⁿ = aᵐ⁻ⁿ ; (aᵐ)ⁿ = aᵐˣⁿ.'], ['Avec un négatif', '(−2)³ = −8 mais (−2)⁴ = 16 : nombre pair de signes moins → positif.']],
      'Par convention, a⁰ = 1 pour tout nombre a non nul : c’est ce qui rend la règle aᵐ ÷ aᵐ = aᵐ⁻ᵐ = a⁰ = 1 cohérente.'
    )
  );

  ML.add(
    { code: 'N11', domain: 'N', title: 'Puissances de 10, notation scientifique', short: 'Notation scientifique', level: '4e', prereq: ['N10', 'F13'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['p10', 'p10inv'] : tier === 2 ? ['p10', 'sci', 'negp'] : ['sci', 'scineg', 'produit']);
        if (t === 'p10') {
          const e = R(1, 9);
          return ML.qn(ML.fp('N11', t, e), `Combien de zéros a le nombre 10${SUP(e)} écrit en entier ?`, e, `10${SUP(e)} = 1 suivi de ${e} zéros : ${f(10 ** e)}.`, '10³ = 1 000 : trois zéros.');
        }
        if (t === 'p10inv') {
          const e = R(2, 9);
          return ML.qn(ML.fp('N11', t, e), `${f(10 ** e)} = 10^?`, e, `On compte les zéros : ${e}.`, 'Compte les zéros après le 1.');
        }
        if (t === 'negp') {
          const e = R(1, 6);
          return ML.qn(ML.fp('N11', t, e), `Écris 10${SUP('-' + e)} en nombre décimal.`, rd(10 ** -e, 9), `10${SUP('-' + e)} = 1 ÷ 10${SUP(e)} = ${f(rd(10 ** -e, 9))}.`, 'Un exposant négatif donne un nombre plus petit que 1 : le 1 est au rang de ' + e + ' après la virgule.');
        }
        if (t === 'sci' || t === 'scineg') {
          const m = rd(R(11, 99) / 10, 1),
            e = t === 'sci' ? R(3, 9) : -R(2, 5);
          const v = rd(m * 10 ** e, 9);
          return ML.qm(ML.fp('N11', t, m, e), `Écris ${f(v)} en notation scientifique : ? × 10^?`, [{ label: '× 10 puissance', answer: m }, { label: '', answer: e }], `${f(v)} = ${f(m)} × 10${SUP(e)} (un seul chiffre non nul avant la virgule).`, 'Déplace la virgule pour avoir un nombre entre 1 et 10, et compte les rangs.', neg);
        }
        const a = R(2, 9),
          b = R(1, 4),
          m = R(2, 6),
          n = R(2, 6);
        if (a * b >= 10) return this.main(tier);
        return ML.qm(ML.fp('N11', t, a, b, m, n), `(${a} × 10${SUP(m)}) × (${b} × 10${SUP(n)}) = ? × 10^?`, [{ label: '× 10 puissance', answer: a * b }, { label: '', answer: m + n }], `${a} × ${b} = ${a * b} et 10${SUP(m)} × 10${SUP(n)} = 10${SUP(m + n)}.`, 'Multiplie les nombres entre eux, puis les puissances de 10.', neg);
      },
      defi() {
        const [w, v, e] = pick([['la distance Terre-Soleil (en km)', 1.5, 8], ['le nombre de secondes dans une année', 3.2, 7], ['le nombre de cheveux sur une tête', 1, 5], ['la masse de la Terre (en tonnes)', 6, 21], ['l’épaisseur d’un cheveu (en m)', 1, -4], ['la taille d’une bactérie (en m)', 2, -6]]);
        return ML.qn(ML.fp('N11d', w), `Environ ${f(v)} × 10^? : c’est ${w}. Quel est l’exposant ?`, e, `${w[0].toUpperCase() + w.slice(1)} ≈ ${f(v)} × 10${SUP(e)}.`, 'Estime l’ordre de grandeur en comptant les zéros.', neg);
      },
    },
    ML.lesson(
      [['Les étoiles', 'La lumière parcourt 300 000 000 m par seconde. Plus simple à écrire : 3 × 10⁸ m/s !'], ['Le microscope', 'Un globule rouge mesure 0,000 007 m, soit 7 × 10⁻⁶ m.']],
      [['Puissances de 10', '10⁴ = 10 000 ; 10⁻³ = 0,001.'], ['Notation scientifique', 'Un nombre entre 1 et 10 (exclu), multiplié par une puissance de 10 : 45 000 = 4,5 × 10⁴.'], ['Petits nombres', '0,003 2 = 3,2 × 10⁻³ : la virgule s’est déplacée de 3 rangs vers la droite.']],
      'Les calculatrices affichent souvent « 4.5E4 » : le E veut dire « × 10 puissance ». C’est la notation scientifique, en version écran.'
    )
  );

  ML.add(
    { code: 'N12', domain: 'N', title: 'Carré et racine carrée', short: 'Racine carrée', level: '4e', prereq: ['N10'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['carre', 'racine'] : tier === 2 ? ['racine', 'encadre', 'carre'] : ['encadre', 'produit', 'racine', 'carreNeg']);
        if (t === 'carre') {
          const n = R(2, tier === 1 ? 12 : 25);
          return ML.qn(ML.fp('N12', t, n), `Combien vaut ${n}² ?`, n * n, `${n}² = ${n} × ${n} = ${n * n}.`, 'Le carré d’un nombre : ce nombre multiplié par lui-même.', { diagnose: (r) => (num(r) === 2 * n ? { key: 'double', msg: `${n}² n’est pas le double : c’est ${n} × ${n}.` } : null) });
        }
        if (t === 'racine') {
          const n = R(2, tier === 1 ? 12 : 30);
          return ML.qn(ML.fp('N12', t, n), `Combien vaut √${n * n} ?`, n, `${n} × ${n} = ${n * n}, donc √${n * n} = ${n}.`, 'Cherche le nombre qui, multiplié par lui-même, donne ' + n * n + '.');
        }
        if (t === 'encadre') {
          let x = R(3, 400);
          while (Number.isInteger(Math.sqrt(x))) x = R(3, 400);
          const lo = Math.floor(Math.sqrt(x));
          return ML.qm(ML.fp('N12', t, x), `Entre quels entiers consécutifs se trouve √${x} ?`, [{ label: '< √' + x + ' <', answer: lo }, { label: '', answer: lo + 1 }], `${lo}² = ${lo * lo} et ${lo + 1}² = ${(lo + 1) ** 2} : ${lo} < √${x} < ${lo + 1}.`, 'Cherche les carrés parfaits juste en dessous et juste au-dessus.');
        }
        if (t === 'produit') {
          const a = pick([4, 9, 16, 25, 36, 49]),
            b = pick([4, 9, 16, 25, 100]);
          return ML.qn(ML.fp('N12', t, a, b), `Combien vaut √${a * b} ? (Astuce : ${a * b} = ${a} × ${b}.)`, Math.sqrt(a * b), `√${a * b} = √${a} × √${b} = ${Math.sqrt(a)} × ${Math.sqrt(b)} = ${Math.sqrt(a * b)}.`, 'La racine d’un produit est le produit des racines.');
        }
        const n = R(2, 15);
        return ML.qn(ML.fp('N12', t, n), `Combien vaut (−${n})² ?`, n * n, `(−${n}) × (−${n}) = ${n * n} : moins par moins donne plus.`, 'Un carré n’est jamais négatif.', neg);
      },
      defi() {
        const a = R(2, 30);
        return ML.qn(ML.fp('N12d', a), `Un carré a une aire de ${a * a} m². Quel est son périmètre ?`, 4 * a, `Côté = √${a * a} = ${a} m ; périmètre = 4 × ${a} = ${4 * a} m.`, 'Trouve d’abord le côté.', { unit: 'm' });
      },
    },
    ML.lesson(
      [['Le carré du jardin', 'Un jardin carré de 7 m de côté a une aire de 7² = 49 m². Et à l’envers ?'], ['Les carrés parfaits', '1, 4, 9, 16, 25, 36… ce sont les carrés des entiers.']],
      [['Le carré', 'n² = n × n. 6² = 36.'], ['La racine carrée', '√36 = 6 car 6² = 36. C’est l’opération « à l’envers ».'], ['Encadrer', '√50 n’est pas entier : 7² = 49 et 8² = 64, donc 7 < √50 < 8.']],
      '√2 = 1,414 213… ses décimales ne s’arrêtent jamais et ne se répètent jamais. La légende dit que le disciple de Pythagore qui l’a découvert a été jeté à la mer pour avoir révélé ce secret !'
    )
  );

  /* ===================== Calcul (collège) ===================== */
  ML.add(
    { code: 'C13', domain: 'C', title: 'Priorités opératoires et parenthèses', short: 'Priorités', level: '6e', prereq: ['C7', 'C9'] },
    {
      main(tier) {
        const a = R(2, 20),
          b = R(2, 9),
          c = R(2, 9);
        const t = pick(tier === 1 ? ['pm', 'parx'] : tier === 2 ? ['pm', 'mp', 'parx', 'div'] : ['deux', 'div', 'imbr', 'mp']);
        if (t === 'pm') return ML.qn(ML.fp('C13', t, a, b, c), `Calcule : ${a} + ${b} × ${c}`, a + b * c, `La multiplication d’abord : ${b} × ${c} = ${b * c}, puis ${a} + ${b * c} = ${a + b * c}.`, 'La multiplication passe avant l’addition.', { diagnose: (r) => (num(r) === (a + b) * c ? { key: 'ordre', msg: 'Tu as calculé de gauche à droite. La multiplication est prioritaire.' } : null) });
        if (t === 'mp') {
          const A2 = b * c + R(1, 30);
          return ML.qn(ML.fp('C13', t, A2, b, c), `Calcule : ${A2} − ${b} × ${c}`, A2 - b * c, `${b} × ${c} = ${b * c}, puis ${A2} − ${b * c} = ${A2 - b * c}.`, 'La multiplication passe avant la soustraction.', { diagnose: (r) => (num(r) === (A2 - b) * c ? { key: 'ordre', msg: 'Attention : on fait d’abord la multiplication.' } : null) });
        }
        if (t === 'parx') return ML.qn(ML.fp('C13', t, a, b, c), `Calcule : (${a} + ${b}) × ${c}`, (a + b) * c, `Les parenthèses d’abord : ${a + b}, puis × ${c} = ${(a + b) * c}.`, 'On commence toujours par les parenthèses.', { diagnose: (r) => (num(r) === a + b * c ? { key: 'par', msg: 'Les parenthèses passent avant tout.' } : null) });
        if (t === 'div') {
          const q = R(2, 12);
          return ML.qn(ML.fp('C13', t, a, b, q), `Calcule : ${a} + ${b * q} ÷ ${b}`, a + q, `${b * q} ÷ ${b} = ${q}, puis ${a} + ${q} = ${a + q}.`, 'La division passe avant l’addition.');
        }
        if (t === 'deux') {
          const d = R(2, 9);
          return ML.qn(ML.fp('C13', t, a, b, c, d), `Calcule : ${b} × ${c} + ${a} × ${d}`, b * c + a * d, `${b * c} + ${a * d} = ${b * c + a * d}.`, 'Les deux multiplications d’abord, puis l’addition.');
        }
        const d = R(2, 6);
        return ML.qn(ML.fp('C13', t, a, b, c, d), `Calcule : ${d} × (${a} − ${b} + ${c} × 2)`, d * (a - b + 2 * c), `Dans la parenthèse : ${c} × 2 = ${2 * c}, puis ${a} − ${b} + ${2 * c} = ${a - b + 2 * c}. Enfin × ${d} = ${d * (a - b + 2 * c)}.`, 'D’abord l’intérieur de la parenthèse, en respectant les priorités.', neg);
      },
      defi() {
        const [x, y, z, w] = [R(2, 9), R(2, 9), R(2, 9), R(2, 9)];
        const opts = [
          [`(${x} + ${y}) × ${z} − ${w}`, (x + y) * z - w],
          [`${x} + ${y} × (${z} − ${w})`, x + y * (z - w)],
          [`${x} × ${y} − ${z} × ${w}`, x * y - z * w],
          [`(${x} + ${y}) × (${z} + ${w})`, (x + y) * (z + w)],
        ];
        const [e, v] = pick(opts);
        return ML.qn(ML.fp('C13d', e), `Calcule : ${e}`, v, `En respectant les priorités : ${f(v)}.`, 'Parenthèses, puis × et ÷, puis + et −.', neg);
      },
    },
    ML.lesson(
      [['La calculatrice', 'Tape 2 + 3 × 4 sur une calculatrice : elle affiche 14, pas 20. Pourquoi ?'], ['La règle du jeu', 'Tout le monde doit trouver le même résultat : on a donc fixé un ordre.']],
      [['L’ordre', '1) Les parenthèses. 2) Les multiplications et divisions. 3) Les additions et soustractions.'], ['Exemple', '2 + 3 × 4 = 2 + 12 = 14. Mais (2 + 3) × 4 = 5 × 4 = 20.'], ['À égalité', 'Entre opérations de même priorité, on va de gauche à droite : 20 − 5 + 3 = 18.']],
      'Les parenthèses servent à changer l’ordre normal. Les informaticiens les utilisent sans arrêt dans leurs programmes.'
    )
  );

  ML.add(
    { code: 'C14', domain: 'C', title: 'Addition et soustraction de relatifs', short: '+ et − de relatifs', level: '5e', prereq: ['N9'] },
    {
      main(tier) {
        const M = tier === 1 ? 10 : tier === 2 ? 30 : 100;
        const a = nz(-M, M),
          b = nz(-M, M);
        const t = pick(tier === 1 ? ['add'] : tier === 2 ? ['add', 'sub'] : ['sub', 'trois', 'add']);
        if (t === 'add') return ML.qn(ML.fp('C14', t, a, b), `Calcule : ${f(a)} + ${sgn(b)}`, a + b, a * b > 0 ? `Même signe : on ajoute les distances à zéro et on garde le signe : ${f(a + b)}.` : `Signes contraires : on fait la différence des distances à zéro, signe du plus « fort » : ${f(a + b)}.`, 'Imagine un thermomètre : + monte, − descend.', neg);
        if (t === 'sub') return ML.qn(ML.fp('C14', t, a, b), `Calcule : ${f(a)} − ${sgn(b)}`, a - b, `Soustraire, c’est ajouter l’opposé : ${f(a)} + ${sgn(-b)} = ${f(a - b)}.`, 'Soustraire un nombre, c’est ajouter son opposé.', { ...neg, diagnose: (r) => (num(r) === a + b ? { key: 'oppose', msg: `Soustraire ${sgn(b)}, c’est ajouter ${f(-b)}.` } : null) });
        const c = nz(-M, M);
        return ML.qn(ML.fp('C14', t, a, b, c), `Calcule : ${f(a)} + ${sgn(b)} − ${sgn(c)}`, a + b - c, `${f(a)} + ${sgn(b)} + ${sgn(-c)} = ${f(a + b - c)}.`, 'Transforme les soustractions en additions, puis regroupe positifs et négatifs.', neg);
      },
      defi() {
        const xs = Array.from({ length: 4 }, () => nz(-50, 50));
        const s = xs[0] - xs[1] + xs[2] - xs[3];
        return ML.qn(ML.fp('C14d', xs.join()), `Calcule : ${f(xs[0])} − ${sgn(xs[1])} + ${sgn(xs[2])} − ${sgn(xs[3])}`, s, `On ajoute les opposés : ${f(s)}.`, 'Une étape à la fois.', neg);
      },
    },
    ML.lesson(
      [['La banque', 'Tu as −20 € (tu dois 20 €) et tu reçois 50 € : il te reste 30 €.'], ['L’ascenseur', 'Tu es au niveau −2, tu montes de 5 : niveau 3.']],
      [['Même signe', '(−3) + (−5) = −8 : on ajoute les distances, on garde le signe.'], ['Signes contraires', '(−7) + 4 = −3 : on fait la différence, on garde le signe du plus éloigné de zéro.'], ['Soustraire', 'Soustraire, c’est ajouter l’opposé : 3 − (−4) = 3 + 4 = 7.']],
      'Dans les tableurs des comptables, les nombres négatifs s’affichent souvent en rouge : d’où l’expression « être dans le rouge ».'
    )
  );

  ML.add(
    { code: 'C15', domain: 'C', title: 'Multiplication et division de relatifs', short: '× et ÷ de relatifs', level: '4e', prereq: ['C14'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['mul', 'signe'] : tier === 2 ? ['mul', 'div', 'signe'] : ['trois', 'div', 'mixte']);
        const a = nz(-12, 12),
          b = nz(-12, 12);
        if (t === 'mul') return ML.qn(ML.fp('C15', t, a, b), `Calcule : ${f(a)} × ${sgn(b)}`, a * b, `${Math.abs(a)} × ${Math.abs(b)} = ${Math.abs(a * b)}, et ${a * b > 0 ? 'signes identiques → +' : 'signes contraires → −'} : ${f(a * b)}.`, 'Même signe : résultat positif. Signes contraires : négatif.', neg);
        if (t === 'div') return ML.qn(ML.fp('C15', t, a, b), `Calcule : ${f(a * b)} ÷ ${sgn(b)}`, a, `${Math.abs(a * b)} ÷ ${Math.abs(b)} = ${Math.abs(a)}, signe ${a > 0 ? '+' : '−'} : ${f(a)}.`, 'Même règle des signes que pour la multiplication.', neg);
        if (t === 'signe') {
          const k = R(2, 6),
            nn = R(0, k);
          const right = nn % 2 ? 'négatif' : 'positif';
          return ML.qc(ML.fp('C15', t, k, nn), `On multiplie ${k} nombres non nuls, dont ${nn} négatif${nn > 1 ? 's' : ''}. Le résultat est…`, right, ['positif', 'négatif', 'on ne peut pas savoir'], `${nn} facteur${nn > 1 ? 's' : ''} négatif${nn > 1 ? 's' : ''} : nombre ${nn % 2 ? 'impair → négatif' : 'pair → positif'}.`, 'Compte les signes moins : pair → +, impair → −.');
        }
        const c = nz(-6, 6);
        if (t === 'trois') return ML.qn(ML.fp('C15', t, a, b, c), `Calcule : ${f(a)} × ${sgn(b)} × ${sgn(c)}`, a * b * c, `${f(a * b)} × ${sgn(c)} = ${f(a * b * c)}.`, 'Deux par deux, en appliquant la règle des signes.', neg);
        return ML.qn(ML.fp('C15', t, a, b, c), `Calcule : ${f(a)} × ${sgn(b)} + ${sgn(c)}`, a * b + c, `${f(a)} × ${sgn(b)} = ${f(a * b)}, puis + ${sgn(c)} = ${f(a * b + c)}.`, 'Priorité à la multiplication, puis règle de l’addition.', neg);
      },
      defi() {
        const e = R(5, 15);
        return ML.qn(ML.fp('C15d', e), `Calcule (−1) × (−1) × … × (−1), avec ${e} facteurs.`, e % 2 ? -1 : 1, `${e} facteurs négatifs : ${e % 2 ? 'impair → −1' : 'pair → 1'}.`, 'Seul le nombre de signes moins compte.', neg);
      },
    },
    ML.lesson(
      [['Moins par moins', '« Les ennemis de mes ennemis sont mes amis » : c’est la règle des signes !'], ['Le film à l’envers', 'Un nageur qui recule (−) filmé à l’envers (−) semble avancer (+).']],
      [['La règle des signes', '(+) × (+) = + ; (−) × (−) = + ; (+) × (−) = − ; (−) × (+) = −.'], ['Exemples', '(−4) × 3 = −12 ; (−4) × (−3) = 12 ; (−12) ÷ (−3) = 4.'], ['Plusieurs facteurs', 'Nombre pair de négatifs → positif ; impair → négatif.']],
      'La règle « moins par moins donne plus » n’est pas un choix arbitraire : c’est la seule qui garde la distributivité vraie avec les négatifs.'
    )
  );

  /* ===================== Fractions (collège) ===================== */
  ML.add(
    { code: 'F11', domain: 'F', title: 'Fractions égales, simplifier', short: 'Fractions égales', level: '6e', prereq: ['F2', 'N7'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['complete', 'egal'] : tier === 2 ? ['complete', 'simplif', 'egal'] : ['simplif', 'complete2', 'egal']);
        const n = R(1, 9),
          d = R(n + 1, 12),
          k = R(2, tier === 1 ? 5 : 9);
        if (t === 'complete') return ML.qn(ML.fp('F11', t, n, d, k), `Complète : ${n}/${d} = ?/${d * k}`, n * k, `On a multiplié le dénominateur par ${k}, on fait pareil en haut : ${n} × ${k} = ${n * k}.`, `Par combien passe-t-on de ${d} à ${d * k} ?`);
        if (t === 'complete2') {
          const g2 = gcd(n, d),
            N = n / g2,
            D = d / g2;
          return ML.qn(ML.fp('F11', t, N, D, k), `Complète : ${N * k}/${D * k} = ${N}/?`, D, `On a divisé le numérateur par ${k}, on divise aussi le dénominateur : ${D * k} ÷ ${k} = ${D}.`, `Par combien passe-t-on de ${N * k} à ${N} ?`);
        }
        if (t === 'simplif') return fq(ML.fp('F11', t, n, d, k), `Simplifie au maximum : ${n * k}/${d * k}`, n * k, d * k, `On divise en haut et en bas par ${gcd(n * k, d * k)} : ${n / gcd(n, d)}/${d / gcd(n, d)}.`, 'Cherche le plus grand nombre qui divise le haut et le bas.', { irred: true, neg: false });
        const same = A.chance(0.5);
        const N2 = n * k,
          D2 = same ? d * k : d * k + pick([-1, 1]);
        return ML.vf(ML.fp('F11', t, n, d, k, same), `${n}/${d} = ${N2}/${D2}`, same, same ? `Vrai : on multiplie haut et bas par ${k}.` : `Faux : ${n} × ${k} = ${N2} mais ${d} × ${k} = ${d * k}, pas ${D2}.`, 'Le haut et le bas doivent être multipliés par le même nombre.');
      },
      defi() {
        const n = R(1, 7),
          d = R(n + 1, 9);
        const g2 = gcd(n, d),
          N = n / g2,
          D = d / g2;
        const s = R(3, 12) * (N + D);
        return ML.qn(ML.fp('F11d', N, D, s), `Une fraction est égale à ${N}/${D} et la somme de son numérateur et de son dénominateur vaut ${s}. Quel est son numérateur ?`, (N * s) / (N + D), `Les fractions égales à ${N}/${D} sont ${N}k/${D}k ; ${N + D}k = ${s} donc k = ${s / (N + D)} et le numérateur vaut ${(N * s) / (N + D)}.`, `Essaie ${N * 2}/${D * 2}, ${N * 3}/${D * 3}… et regarde la somme.`);
      },
    },
    ML.lesson(
      [['La pizza', 'La moitié d’une pizza, c’est aussi 2 parts sur 4, ou 4 parts sur 8 : 1/2 = 2/4 = 4/8.'], ['Simplifier', 'Pourquoi écrire 18/24 quand on peut écrire 3/4 ?']],
      [['Fractions égales', 'On peut multiplier ou diviser le numérateur et le dénominateur par le même nombre : 3/5 = 6/10 = 9/15.'], ['Simplifier', '18/24 : on divise par 6 → 3/4. On ne peut plus simplifier : la fraction est irréductible.'], ['Astuce', 'Utilise les critères de divisibilité : par 2, 3, 5, 9…']],
      'Pour simplifier d’un coup, on divise par le plus grand diviseur commun (PGCD). Euclide a inventé il y a 2 300 ans une méthode pour le trouver, toujours utilisée par les ordinateurs.'
    )
  );

  ML.add(
    { code: 'F12', domain: 'F', title: 'Comparer des fractions', short: 'Comparer des fractions', level: '5e', prereq: ['F11'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['memeD', 'memeN'] : tier === 2 ? ['multiple', 'memeN', 'un'] : ['multiple', 'croix', 'plusgrand']);
        let a, b, c, d;
        if (t === 'memeD') {
          d = R(3, 15);
          a = R(1, 2 * d);
          c = R(1, 2 * d);
          b = d;
        } else if (t === 'memeN') {
          a = c = R(1, 9);
          b = R(2, 15);
          d = R(2, 15);
        } else if (t === 'multiple') {
          b = R(2, 9);
          const k = R(2, 4);
          d = b * k;
          a = R(1, 2 * b);
          c = R(1, 2 * d);
        } else if (t === 'un') {
          a = R(1, 15);
          b = R(2, 15);
          c = 1;
          d = 1;
        } else {
          a = R(1, 9);
          b = R(2, 9);
          c = R(1, 9);
          d = R(2, 9);
        }
        if (t === 'plusgrand') {
          const xs = [];
          while (xs.length < 3) {
            const p = R(1, 9),
              q = R(2, 9);
            if (!xs.some(([x, y]) => x * q === p * y)) xs.push([p, q]);
          }
          const best = xs.reduce((m, x) => (x[0] / x[1] > m[0] / m[1] ? x : m));
          return ML.qc(ML.fp('F12', t, xs.flat().join()), 'Quelle est la plus grande fraction ?', fr(...best), xs.map((x) => fr(...x)), `En les mettant au même dénominateur, ${fr(...best)} est la plus grande.`, 'Mets-les au même dénominateur, ou compare-les à 1/2.');
        }
        if (b === d && a === c) c = a + 1;
        if (b !== d && a * d === c * b && t !== 'un') return this.main(tier);
        const right = a * d < c * b ? '<' : a * d > c * b ? '>' : '=';
        const B = t === 'un' ? '1' : fr(c, d);
        return ML.qc(ML.fp('F12', t, a, b, c, d), `Compare : ${fr(a, b)} … ${B}`, right, ['<', '>', '='], t === 'memeD' ? 'Même dénominateur : on compare les numérateurs.' : t === 'memeN' ? 'Même numérateur : la plus grande est celle qui a le plus petit dénominateur (parts plus grosses).' : t === 'un' ? `${fr(a, b)} ${a > b ? 'dépasse' : a === b ? 'vaut exactement' : 'est inférieur à'} 1.` : `Au même dénominateur : ${a * d}/${b * d} et ${c * b}/${b * d}.`, 'Mets les deux fractions au même dénominateur.');
      },
      defi() {
        const a = R(1, 8),
          b = a + 1,
          c = R(9, 20),
          d = c + 1;
        return ML.qc(ML.fp('F12d', a, c), `Compare : ${a}/${b} … ${c}/${d}`, '<', ['<', '>', '='], `Il manque 1/${b} à la première pour faire 1, et seulement 1/${d} à la seconde : la seconde est plus proche de 1.`, 'Regarde ce qu’il manque à chacune pour faire 1.');
      },
    },
    ML.lesson(
      [['Le partage', 'Vaut-il mieux avoir 3/4 ou 5/8 d’un gâteau ?'], ['Les parts', '1/3 ou 1/5 ? Plus on coupe en morceaux, plus les parts sont petites.']],
      [['Même dénominateur', 'On compare les numérateurs : 3/7 < 5/7.'], ['Même numérateur', 'Plus le dénominateur est grand, plus la fraction est petite : 2/9 < 2/5.'], ['Sinon', 'On met au même dénominateur : 3/4 = 6/8, donc 3/4 > 5/8.']],
      'Pour comparer a/b et c/d rapidement, on compare a × d et c × b : c’est le « produit en croix ».'
    )
  );

  ML.add(
    { code: 'F13', domain: 'F', title: 'Multiplier deux décimaux', short: 'Décimal × décimal', level: '6e', prereq: ['F7'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['simple', 'p01'] : tier === 2 ? ['simple', 'deux', 'p01'] : ['deux', 'virg', 'estim']);
        if (t === 'p01') {
          const x = rd(R(1, 9999) / 10, 1),
            p = pick([0.1, 0.01, 0.5]);
          return ML.qn(ML.fp('F13', t, x, p), `Calcule : ${f(x)} × ${f(p)}`, rd(x * p), p === 0.5 ? `Multiplier par 0,5, c’est prendre la moitié : ${f(rd(x * p))}.` : `Multiplier par ${f(p)}, c’est diviser par ${f(1 / p)} : ${f(rd(x * p))}.`, '× 0,1 = ÷ 10 ; × 0,01 = ÷ 100 ; × 0,5 = moitié.');
        }
        const a = tier === 1 ? rd(R(11, 99) / 10, 1) : rd(R(11, 999) / (A.chance(0.5) ? 10 : 100), 2),
          b = t === 'simple' ? R(2, 9) / 10 : rd(R(11, 99) / 10, 1);
        if (t === 'estim') {
          const v = rd(a * b);
          return ML.qc(ML.fp('F13', t, a, b), `Sans poser l’opération, quel est le bon résultat de ${f(a)} × ${f(b)} ?`, f(v), [f(rd(v * 10)), f(rd(v / 10)), f(rd(v * 100))], `${f(a)} ≈ ${Math.round(a)} et ${f(b)} ≈ ${Math.round(b)} : environ ${Math.round(a) * Math.round(b)}. C’est ${f(v)}.`, 'Arrondis les deux nombres pour estimer.');
        }
        const da = (String(a).split('.')[1] || '').length,
          db = (String(b).split('.')[1] || '').length;
        if (t === 'virg') return ML.qn(ML.fp('F13', t, a, b), `Combien de chiffres après la virgule a-t-on en posant ${f(a)} × ${f(b)} (avant de supprimer les zéros inutiles) ?`, da + db, `${da} + ${db} = ${da + db} chiffres après la virgule.`, 'On additionne le nombre de décimales des deux facteurs.');
        return ML.qn(ML.fp('F13', t, a, b), `Calcule : ${f(a)} × ${f(b)}`, rd(a * b), `On calcule ${Math.round(a * 10 ** da)} × ${Math.round(b * 10 ** db)} = ${Math.round(a * 10 ** da) * Math.round(b * 10 ** db)}, puis on place ${da + db} chiffre${da + db > 1 ? 's' : ''} après la virgule : ${f(rd(a * b))}.`, 'Calcule sans les virgules, puis compte les décimales des deux nombres.');
      },
      defi() {
        const a = rd(R(2, 9) / 10, 1);
        return ML.qc(ML.fp('F13d', a), `Vrai ou faux ? Multiplier un nombre par ${f(a)} le rend plus grand.`, 'Faux', ['Vrai'], `${f(a)} < 1 : multiplier par ${f(a)}, c’est en prendre une partie, donc le résultat est plus petit (si le nombre est positif).`, 'Essaie avec 10 × ' + f(a) + '.');
      },
    },
    ML.lesson(
      [['Le prix au kilo', 'Les pommes coûtent 2,40 € le kilo. Combien pour 1,5 kg ?'], ['La surprise', '0,5 × 0,5 = 0,25 : on multiplie et on obtient plus petit !']],
      [['La méthode', 'On multiplie sans les virgules, puis on place autant de décimales que dans les deux facteurs réunis.'], ['Exemple', '2,4 × 1,5 : 24 × 15 = 360 ; 1 + 1 = 2 décimales → 3,60 = 3,6.'], ['Vérifier', 'Estime : 2,4 × 1,5 ≈ 2 × 1,5 = 3. Le résultat 3,6 est cohérent.']],
      'Multiplier par un nombre plus petit que 1 rapetisse : c’est pour cela que prendre 0,8 d’un prix revient à faire une réduction de 20 %.'
    )
  );

  ML.add(
    { code: 'F14', domain: 'F', title: 'Additionner, soustraire des fractions', short: '+ et − de fractions', level: '5e', prereq: ['F12'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['memeD'] : tier === 2 ? ['memeD', 'multiple', 'entier'] : ['multiple', 'diff', 'entier']);
        const sub = A.chance(0.4);
        let a, b, c, d;
        if (t === 'memeD') {
          b = d = R(3, 15);
          a = R(1, b);
          c = R(1, b);
        } else if (t === 'multiple') {
          b = R(2, 6);
          d = b * R(2, 4);
          a = R(1, b);
          c = R(1, d);
        } else if (t === 'diff') {
          b = R(2, 7);
          d = R(2, 7);
          if (b === d) d++;
          a = R(1, b);
          c = R(1, d);
        } else {
          const n = R(1, 3);
          d = R(2, 9);
          c = R(1, d - 1);
          return fq(ML.fp('F14', t, n, c, d, sub), `Calcule : ${n} ${sub ? '−' : '+'} ${fr(c, d)}`, sub ? n * d - c : n * d + c, d, `${n} = ${n * d}/${d}, donc ${n * d}/${d} ${sub ? '−' : '+'} ${c}/${d} = ${sub ? n * d - c : n * d + c}/${d}.`, `Écris ${n} avec le dénominateur ${d}.`);
        }
        const D = (b * d) / gcd(b, d);
        const N = sub ? a * (D / b) - c * (D / d) : a * (D / b) + c * (D / d);
        return fq(ML.fp('F14', t, a, b, c, d, sub), `Calcule : ${fr(a, b)} ${sub ? '−' : '+'} ${fr(c, d)}`, N, D, b === d ? `Même dénominateur : ${a} ${sub ? '−' : '+'} ${c} = ${N}, donc ${fr(N, D)}.` : `Au dénominateur ${D} : ${a * (D / b)}/${D} ${sub ? '−' : '+'} ${c * (D / d)}/${D} = ${fr(N, D)}.`, 'On additionne les numérateurs seulement quand les dénominateurs sont égaux.', { diagnose: (r) => (num(r[1]) === b + d && b !== d ? { key: 'denom', msg: 'On n’additionne pas les dénominateurs ! Mets d’abord les fractions au même dénominateur.' } : null) });
      },
      defi() {
        const n = R(3, 9);
        return fq(ML.fp('F14d', n), `Calcule : 1/2 + 1/4 + 1/8 + … jusqu’à 1/${2 ** n} (${n} fractions).`, 2 ** n - 1, 2 ** n, `Il manque juste 1/${2 ** n} pour faire 1 : ${2 ** n - 1}/${2 ** n}.`, 'Additionne les premières et regarde ce qu’il manque pour faire 1.');
      },
    },
    ML.lesson(
      [['La recette', '1/2 litre de lait plus 1/4 de litre : combien en tout ?'], ['Le piège', '1/2 + 1/2 = 1, pas 2/4 ! On n’additionne pas les dénominateurs.']],
      [['Même dénominateur', '2/7 + 3/7 = 5/7 : on additionne les parts, la taille des parts ne change pas.'], ['Dénominateurs différents', '1/2 + 1/4 = 2/4 + 1/4 = 3/4. On met d’abord au même dénominateur.'], ['Avec un entier', '2 + 1/3 = 6/3 + 1/3 = 7/3.']],
      'Les Égyptiens n’utilisaient que des fractions de numérateur 1 : ils écrivaient 3/4 comme 1/2 + 1/4.'
    )
  );

  ML.add(
    { code: 'F15', domain: 'F', title: 'Multiplier, diviser des fractions', short: '× et ÷ de fractions', level: '4e', prereq: ['F14'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['mul', 'entier'] : tier === 2 ? ['mul', 'div', 'inverse'] : ['div', 'mulneg', 'de']);
        const a = R(1, 9),
          b = R(2, 9),
          c = R(1, 9),
          d = R(2, 9);
        if (t === 'mul') return fq(ML.fp('F15', t, a, b, c, d), `Calcule : ${fr(a, b)} × ${fr(c, d)}`, a * c, b * d, `On multiplie les numérateurs et les dénominateurs : ${a * c}/${b * d}${gcd(a * c, b * d) > 1 ? ' (qu’on peut simplifier)' : ''}.`, 'Haut × haut, bas × bas.');
        if (t === 'entier') {
          const k = R(2, 9);
          return fq(ML.fp('F15', t, k, c, d), `Calcule : ${k} × ${fr(c, d)}`, k * c, d, `${k} × ${c} = ${k * c}, donc ${k * c}/${d}.`, 'On multiplie seulement le numérateur.');
        }
        if (t === 'inverse') {
          const n = nz(-9, 9),
            m = R(2, 9);
          if (Math.abs(n) === m) return this.main(tier);
          return fq(ML.fp('F15', t, n, m), `Quel est l’inverse de ${fr(n, m)} ?`, m * Math.sign(n), Math.abs(n), `On retourne la fraction : ${fr(m * Math.sign(n), Math.abs(n))}. Vérification : ${fr(n, m)} × ${fr(m * Math.sign(n), Math.abs(n))} = 1.`, 'L’inverse d’une fraction : on échange le haut et le bas.');
        }
        if (t === 'div') return fq(ML.fp('F15', t, a, b, c, d), `Calcule : ${fr(a, b)} ÷ ${fr(c, d)}`, a * d, b * c, `Diviser, c’est multiplier par l’inverse : ${fr(a, b)} × ${fr(d, c)} = ${a * d}/${b * c}.`, 'Diviser par une fraction = multiplier par son inverse.');
        if (t === 'mulneg') {
          const n = -a;
          return fq(ML.fp('F15', t, n, b, c, d), `Calcule : ${fr(n, b)} × ${fr(c, d)}`, n * c, b * d, `${n * c}/${b * d}, avec la règle des signes.`, 'Règle des signes, puis haut × haut, bas × bas.');
        }
        const Q = b * d * R(1, 5);
        return ML.qn(ML.fp('F15', t, a, b, c, d, Q), `Combien font les ${fr(a, b)} des ${fr(c, d)} de ${Q} ?`, (Q * a * c) / (b * d), `${fr(a, b)} × ${fr(c, d)} × ${Q} = ${f((Q * a * c) / (b * d))}.`, '« De » se traduit par une multiplication.');
      },
      defi() {
        const n = R(3, 10);
        return fq(ML.fp('F15d', n), `Calcule : (1 − 1/2) × (1 − 1/3) × … × (1 − 1/${n})`, 1, n, `= 1/2 × 2/3 × 3/4 × … × ${n - 1}/${n} : tout se simplifie sauf 1/${n}.`, 'Calcule chaque parenthèse, puis observe ce qui se simplifie.');
      },
    },
    ML.lesson(
      [['La moitié d’un tiers', 'La moitié d’un tiers de gâteau, c’est 1/2 × 1/3 = 1/6 du gâteau.'], ['Combien de quarts ?', 'Combien de quarts dans 3 ? 3 ÷ 1/4 = 12.']],
      [['Multiplier', '2/3 × 4/5 = 8/15 : haut × haut, bas × bas. Simplifie avant si tu peux.'], ['L’inverse', 'L’inverse de 3/7 est 7/3 : leur produit vaut 1.'], ['Diviser', 'Diviser par une fraction, c’est multiplier par son inverse : 2/3 ÷ 4/5 = 2/3 × 5/4 = 10/12 = 5/6.']],
      'Les musiciens utilisent ces calculs : une croche vaut 1/2 temps, un triolet divise un temps en 3 : chaque note vaut 1/3 de temps.'
    )
  );

  /* ===================== Mesures (collège) ===================== */
  const PI = 3.14;
  ML.add(
    { code: 'M12', domain: 'M', title: 'Aire du triangle, du disque ; périmètre du cercle', short: 'Aire du disque', level: '6e', prereq: ['M11', 'F13'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['tri', 'perim'] : tier === 2 ? ['tri', 'disque', 'perim'] : ['disque', 'diam', 'demi', 'triInv']);
        if (t === 'tri') {
          const b = R(2, 20),
            h = R(2, 20);
          return ML.qn(ML.fp('M12', t, b, h), `Un triangle a une base de ${b} cm et une hauteur de ${h} cm. Quelle est son aire ?`, (b * h) / 2, `(${b} × ${h}) ÷ 2 = ${f((b * h) / 2)} cm².`, 'Aire du triangle = base × hauteur ÷ 2 (la moitié d’un rectangle).', { unit: 'cm²', diagnose: (r) => (num(r) === b * h ? { key: 'moitie', msg: 'Un triangle, c’est la moitié du rectangle : n’oublie pas de diviser par 2.' } : null) });
        }
        if (t === 'triInv') {
          const b = R(2, 20),
            h = R(2, 20);
          return ML.qn(ML.fp('M12', t, b, h), `Un triangle a une aire de ${f((b * h) / 2)} cm² et une base de ${b} cm. Quelle est sa hauteur ?`, h, `${f((b * h) / 2)} × 2 ÷ ${b} = ${h} cm.`, 'Double l’aire, puis divise par la base.', { unit: 'cm' });
        }
        const r = R(1, tier === 1 ? 10 : 20);
        if (t === 'perim') return ML.qn(ML.fp('M12', t, r), `Quel est le périmètre d’un cercle de rayon ${r} cm ? (Prends π ≈ 3,14.)`, rd(2 * PI * r), `2 × 3,14 × ${r} = ${f(rd(2 * PI * r))} cm.`, 'Périmètre du cercle = 2 × π × rayon.', { unit: 'cm' });
        if (t === 'diam') {
          const D = R(2, 40);
          return ML.qn(ML.fp('M12', t, D), `Une roue a un diamètre de ${D} cm. Quelle distance parcourt-elle en un tour ? (π ≈ 3,14)`, rd(PI * D), `π × diamètre = 3,14 × ${D} = ${f(rd(PI * D))} cm.`, 'Un tour de roue = le périmètre = π × diamètre.', { unit: 'cm' });
        }
        if (t === 'disque') return ML.qn(ML.fp('M12', t, r), `Quelle est l’aire d’un disque de rayon ${r} cm ? (π ≈ 3,14)`, rd(PI * r * r), `3,14 × ${r} × ${r} = ${f(rd(PI * r * r))} cm².`, 'Aire du disque = π × rayon × rayon.', { unit: 'cm²', diagnose: (x) => (Math.abs(num(x) - rd(2 * PI * r)) < 1e-6 ? { key: 'perim', msg: 'Ça, c’est le périmètre. L’aire : π × r × r.' } : null) });
        return ML.qn(ML.fp('M12', t, r), `Quelle est l’aire d’un demi-disque de rayon ${r * 2} cm ? (π ≈ 3,14)`, rd((PI * 4 * r * r) / 2), `3,14 × ${2 * r} × ${2 * r} ÷ 2 = ${f(rd((PI * 4 * r * r) / 2))} cm².`, 'Calcule l’aire du disque entier, puis prends la moitié.', { unit: 'cm²' });
      },
      defi() {
        const c = R(2, 10) * 2;
        return ML.qn(ML.fp('M12d', c), `Dans un carré de ${c} cm de côté, on trace le plus grand disque possible. Quelle aire reste-t-il autour du disque ? (π ≈ 3,14)`, rd(c * c - PI * (c / 2) ** 2), `Carré : ${c * c} cm². Disque de rayon ${c / 2} : ${f(rd(PI * (c / 2) ** 2))} cm². Reste : ${f(rd(c * c - PI * (c / 2) ** 2))} cm².`, 'Aire du carré moins aire du disque.', { unit: 'cm²' });
      },
    },
    ML.lesson(
      [['La pizza', 'Une pizza de 30 cm et deux de 20 cm : laquelle offre le plus à manger ? L’aire du disque répond !'], ['La roue', 'À chaque tour, une roue avance de son périmètre.']],
      [['Le triangle', 'Aire = base × hauteur ÷ 2. C’est la moitié d’un rectangle.'], ['Le cercle', 'Périmètre = 2 × π × r = π × diamètre, avec π ≈ 3,14.'], ['Le disque', 'Aire = π × r × r. Un disque de rayon 10 cm : 314 cm².']],
      'Une pizza de 30 cm (aire ≈ 707 cm²) est plus grande que deux pizzas de 20 cm (2 × 314 = 628 cm²) !'
    )
  );

  ML.add(
    { code: 'M13', domain: 'M', title: 'Volume du pavé droit', short: 'Volume du pavé', level: '6e', prereq: ['M11'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['cubes', 'pave'] : tier === 2 ? ['pave', 'cube', 'litres'] : ['litres', 'inv', 'conv']);
        const L = R(2, 12),
          l = R(2, 10),
          h = R(2, 10);
        if (t === 'cubes') return ML.qn(ML.fp('M13', t, L, l, h), `On empile des petits cubes de 1 cm : ${L} cubes en longueur, ${l} en largeur, ${h} étages. Combien de cubes ?`, L * l * h, `${L} × ${l} = ${L * l} par étage, × ${h} étages = ${L * l * h}.`, 'Compte un étage, puis multiplie par le nombre d’étages.');
        if (t === 'pave') return ML.qn(ML.fp('M13', t, L, l, h), `Quel est le volume d’un pavé de ${L} cm × ${l} cm × ${h} cm ?`, L * l * h, `${L} × ${l} × ${h} = ${L * l * h} cm³.`, 'Volume = longueur × largeur × hauteur.', { unit: 'cm³' });
        if (t === 'cube') {
          const c = R(2, 12);
          return ML.qn(ML.fp('M13', t, c), `Quel est le volume d’un cube de ${c} cm d’arête ?`, c ** 3, `${c} × ${c} × ${c} = ${c ** 3} cm³.`, 'Cube : arête × arête × arête.', { unit: 'cm³', diagnose: (r) => (num(r) === c * c ? { key: 'aire', msg: 'Ça, c’est l’aire d’une face. Le volume a trois dimensions.' } : null) });
        }
        if (t === 'litres') {
          const a = R(2, 10) * 10,
            b = R(2, 6) * 10,
            c = R(2, 6) * 10;
          return ML.qn(ML.fp('M13', t, a, b, c), `Un aquarium mesure ${a} cm × ${b} cm × ${c} cm. Combien de litres peut-il contenir ? (1 L = 1 000 cm³)`, (a * b * c) / 1000, `${a} × ${b} × ${c} = ${f(a * b * c)} cm³ = ${f((a * b * c) / 1000)} L.`, 'Calcule le volume en cm³, puis divise par 1 000.', { unit: 'L' });
        }
        if (t === 'inv') return ML.qn(ML.fp('M13', t, L, l, h), `Un pavé a un volume de ${L * l * h} cm³, une longueur de ${L} cm et une largeur de ${l} cm. Quelle est sa hauteur ?`, h, `${L} × ${l} = ${L * l} ; ${L * l * h} ÷ ${L * l} = ${h} cm.`, 'Calcule l’aire du fond, puis divise le volume par cette aire.', { unit: 'cm' });
        const [txt, ans, sol] = pick([
          [`Combien de cm³ dans ${L} dm³ ?`, L * 1000, `1 dm³ = 1 000 cm³ : ${f(L * 1000)} cm³.`],
          [`Combien de litres dans ${L} m³ ?`, L * 1000, `1 m³ = 1 000 L : ${f(L * 1000)} L.`],
          [`Combien de mL dans ${l} cm³ ?`, l, `1 cm³ = 1 mL : ${l} mL.`],
          [`Combien de dm³ dans ${L * 1000} cm³ ?`, L, `${f(L * 1000)} ÷ 1 000 = ${L} dm³.`],
        ]);
        return ML.qn(ML.fp('M13', t, txt), txt, ans, sol, '1 dm³ = 1 L = 1 000 cm³ ; 1 cm³ = 1 mL ; 1 m³ = 1 000 L.');
      },
      defi() {
        const c = R(2, 6),
          k = pick([2, 3]);
        return ML.qn(ML.fp('M13d', c, k), `Si on multiplie par ${k} l’arête d’un cube de ${c} cm, son volume est multiplié par combien ?`, k ** 3, `Avant : ${c ** 3} cm³. Après : ${(k * c) ** 3} cm³, soit ${k ** 3} fois plus (${k} × ${k} × ${k}).`, 'Chacune des trois dimensions est multipliée.');
      },
    },
    ML.lesson(
      [['Les cartons', 'Combien de petits cubes peut-on ranger dans une boîte ? C’est son volume.'], ['La piscine', 'Pour remplir une piscine, il faut connaître son volume en m³ : 1 m³ = 1 000 litres !']],
      [['Le volume', 'C’est la place occupée, mesurée en cubes : cm³, dm³, m³.'], ['Le pavé', 'Volume = longueur × largeur × hauteur. 5 × 4 × 3 = 60 cm³.'], ['Les litres', '1 dm³ = 1 L ; 1 cm³ = 1 mL.']],
      'Archimède a découvert dans son bain qu’un objet plongé dans l’eau déplace un volume d’eau égal au sien. « Eurêka ! » : il venait de trouver comment mesurer le volume d’une couronne.'
    )
  );

  const protract = (deg, rot) => {
    const cx = 160,
      cy = 150,
      R0 = 130;
    let s = `<path d="M${cx - R0} ${cy} A${R0} ${R0} 0 0 1 ${cx + R0} ${cy} Z" fill="color-mix(in srgb,var(--mes) 10%,transparent)" stroke="currentColor" stroke-width="1.5"/>`;
    for (let a = 0; a <= 180; a += 10) {
      const x1 = cx + R0 * Math.cos(Math.PI - (a * Math.PI) / 180),
        y1 = cy - R0 * Math.sin(Math.PI - (a * Math.PI) / 180);
      const x2 = cx + (R0 - (a % 30 ? 8 : 14)) * Math.cos(Math.PI - (a * Math.PI) / 180),
        y2 = cy - (R0 - (a % 30 ? 8 : 14)) * Math.sin(Math.PI - (a * Math.PI) / 180);
      s += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="currentColor" stroke-width="1.2"/>`;
      if (a % 30 === 0) s += `<text x="${(cx + (R0 - 26) * Math.cos(Math.PI - (a * Math.PI) / 180)).toFixed(1)}" y="${(cy - (R0 - 26) * Math.sin(Math.PI - (a * Math.PI) / 180) + 4).toFixed(1)}" text-anchor="middle" font-size="11" fill="currentColor">${a}</text>`;
    }
    const a0 = rot,
      a1 = rot + deg;
    const P = (a, r) => [cx + r * Math.cos(Math.PI - (a * Math.PI) / 180), cy - r * Math.sin(Math.PI - (a * Math.PI) / 180)];
    const [x0, y0] = P(a0, R0 + 10),
      [x1, y1] = P(a1, R0 + 10);
    s += `<line x1="${cx}" y1="${cy}" x2="${x0.toFixed(1)}" y2="${y0.toFixed(1)}" stroke="var(--coral)" stroke-width="3.5"/><line x1="${cx}" y1="${cy}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="var(--coral)" stroke-width="3.5"/><circle cx="${cx}" cy="${cy}" r="4" fill="currentColor"/>`;
    return `<svg viewBox="0 0 320 165" width="100%" style="max-width:360px" role="img" aria-label="angle et rapporteur">${s}</svg>`;
  };
  ML.add(
    { code: 'M14', domain: 'M', title: 'Mesurer et tracer un angle (rapporteur)', short: 'Rapporteur', level: '6e', prereq: ['G4'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['lire', 'lire', 'estim'] : tier === 2 ? ['lire', 'plat', 'droit'] : ['lireDec', 'plat', 'tour', 'droit']);
        if (t === 'lire' || t === 'lireDec') {
          const deg = R(1, 17) * 10,
            rot = t === 'lire' ? 0 : R(1, Math.floor((180 - deg) / 10)) * 10;
          if (rot + deg > 180) return this.main(tier);
          return ML.qn(ML.fp('M14', t, deg, rot), `Quelle est la mesure de l’angle rouge ?`, deg, rot ? `Le premier côté est sur ${rot}°, le second sur ${rot + deg}° : ${rot + deg} − ${rot} = ${deg}°.` : `Le premier côté est sur 0°, le second sur ${deg}° : l’angle mesure ${deg}°.`, rot ? 'Le premier côté n’est pas sur le 0 : fais la différence entre les deux lectures.' : 'Le centre du rapporteur est sur le sommet ; lis la graduation qui part de 0.', { unit: '°', visual: protract(deg, rot) });
        }
        if (t === 'estim') {
          const deg = pick([30, 45, 60, 90, 120, 135, 150]);
          return ML.qc(ML.fp('M14', t, deg), 'Environ combien mesure cet angle ?', `${deg}°`, [`${deg}°`, `${180 - deg === deg ? 45 : 180 - deg}°`, `${deg > 90 ? deg - 60 : deg + 60}°`, '180°'], `Il mesure ${deg}°.`, 'Compare avec l’angle droit (90°).', { visual: protract(deg, 0).replace(/<text[^>]*>\d+<\/text>/g, '') });
        }
        if (t === 'plat') {
          const a = R(10, 170);
          return ML.qn(ML.fp('M14', t, a), `Deux angles côte à côte forment un angle plat (180°). L’un mesure ${a}°. Combien mesure l’autre ?`, 180 - a, `180 − ${a} = ${180 - a}°.`, 'Un angle plat mesure 180°.', { unit: '°' });
        }
        if (t === 'droit') {
          const a = R(5, 85);
          return ML.qn(ML.fp('M14', t, a), `Un angle droit est partagé en deux angles. L’un mesure ${a}°. Combien mesure l’autre ?`, 90 - a, `90 − ${a} = ${90 - a}°.`, 'Un angle droit mesure 90°.', { unit: '°' });
        }
        const a = R(20, 150),
          b = R(20, 340 - a - 20);
        return ML.qn(ML.fp('M14', t, a, b), `Trois angles font le tour complet d’un point (360°). Deux mesurent ${a}° et ${b}°. Combien mesure le troisième ?`, 360 - a - b, `360 − ${a} − ${b} = ${360 - a - b}°.`, 'Un tour complet fait 360°.', { unit: '°' });
      },
      defi() {
        const n = pick([3, 4, 5, 6, 8, 9, 10, 12]);
        return ML.qn(ML.fp('M14d', n), `On partage un disque en ${n} parts égales depuis le centre (comme une pizza). Quel angle fait chaque part ?`, 360 / n, `360 ÷ ${n} = ${360 / n}°.`, 'Le tour complet fait 360°.', { unit: '°' });
      },
    },
    ML.lesson(
      [['Le skate', 'Un « 360 » en skate, c’est un tour complet ; un « 180 », un demi-tour.'], ['Le rapporteur', 'C’est la règle des angles : un demi-cercle gradué de 0 à 180°.']],
      [['Placer le rapporteur', 'Le centre sur le sommet de l’angle, le 0 sur un des côtés.', protract(50, 0)], ['Lire', 'On suit la graduation qui part du 0 jusqu’à l’autre côté.'], ['Repères', 'Angle droit : 90°. Angle plat : 180°. Tour complet : 360°.']],
      'Les marins et les pilotes donnent leur direction en degrés : le nord est 0°, l’est 90°, le sud 180°, l’ouest 270°.'
    )
  );

  ML.add(
    { code: 'M15', domain: 'M', title: 'Vitesse moyenne, grandeurs composées', short: 'Vitesse', level: '4e', prereq: ['P4', 'M3'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['dist', 'vit'] : tier === 2 ? ['dist', 'vit', 'temps', 'demi'] : ['minutes', 'conv', 'temps', 'debit']);
        const v = R(2, 24) * 5,
          h = R(1, 5);
        if (t === 'dist') return ML.qn(ML.fp('M15', t, v, h), `Une voiture roule à ${v} km/h pendant ${h} h. Quelle distance parcourt-elle ?`, v * h, `${v} × ${h} = ${v * h} km.`, 'Distance = vitesse × temps.', { unit: 'km' });
        if (t === 'vit') return ML.qn(ML.fp('M15', t, v, h), `Un train parcourt ${v * h} km en ${h} h. Quelle est sa vitesse moyenne ?`, v, `${v * h} ÷ ${h} = ${v} km/h.`, 'Vitesse = distance ÷ temps.', { unit: 'km/h' });
        if (t === 'temps') return ML.qn(ML.fp('M15', t, v, h), `Combien d’heures faut-il pour parcourir ${v * h} km à ${v} km/h ?`, h, `${v * h} ÷ ${v} = ${h} h.`, 'Temps = distance ÷ vitesse.', { unit: 'h' });
        if (t === 'demi') return ML.qn(ML.fp('M15', t, v, h), `Un cycliste roule à ${v / 5 * 2} km/h. Quelle distance parcourt-il en ${h} h 30 min ?`, rd((v / 5) * 2 * (h + 0.5)), `${h} h 30 = ${f(h + 0.5)} h ; ${(v / 5) * 2} × ${f(h + 0.5)} = ${f(rd((v / 5) * 2 * (h + 0.5)))} km.`, '30 minutes = 0,5 heure.', { unit: 'km' });
        if (t === 'minutes') {
          const m = pick([10, 15, 20, 30, 40, 45]),
            V = pick([60, 90, 120, 30]);
          return ML.qn(ML.fp('M15', t, m, V), `À ${V} km/h, quelle distance parcourt-on en ${m} minutes ?`, (V * m) / 60, `${m} min = ${m}/60 h ; ${V} × ${m} ÷ 60 = ${f((V * m) / 60)} km.`, `À ${V} km/h, on fait ${V / 60} km par minute.`, { unit: 'km' });
        }
        if (t === 'conv') {
          const ms = pick([5, 10, 15, 20, 25, 30]);
          return ML.qn(ML.fp('M15', t, ms), `Convertis ${ms} m/s en km/h.`, rd(ms * 3.6), `En 1 h (3 600 s) : ${ms} × 3 600 = ${f(ms * 3600)} m = ${f(rd(ms * 3.6))} km. Donc ${f(rd(ms * 3.6))} km/h.`, '1 m/s = 3,6 km/h.', { unit: 'km/h' });
        }
        const d = R(2, 20),
          m = R(2, 10);
        return ML.qn(ML.fp('M15', t, d, m), `Un robinet débite ${d} litres par minute. Combien de litres coulent en ${m} minutes ?`, d * m, `${d} × ${m} = ${d * m} L.`, 'Le débit est une vitesse d’écoulement : débit × temps.', { unit: 'L' });
      },
      defi() {
        const v1 = pick([30, 40, 60, 20, 80]),
          v2 = pick([60, 120, 40, 80, 30]),
          d = pick([120, 240, 60]);
        if (v1 === v2) return this.defi();
        const t = d / v1 + d / v2;
        return ML.qn(ML.fp('M15d', v1, v2), `Un aller de ${d} km se fait à ${v1} km/h et le retour à ${v2} km/h. Quelle est la vitesse moyenne sur l’aller-retour ?`, rd((2 * d) / t, 2), `Aller : ${f(d / v1)} h ; retour : ${f(d / v2)} h. Total : ${2 * d} km en ${f(t)} h → ${f(rd((2 * d) / t, 2))} km/h. Ce n’est pas la moyenne des deux vitesses !`, 'Calcule le temps total, pas la moyenne des vitesses.', { unit: 'km/h' });
      },
    },
    ML.lesson(
      [['Le compteur', 'Le compteur de la voiture indique 90 km/h : si on garde cette vitesse 1 heure, on fait 90 km.'], ['Le guépard', 'Le guépard court à 110 km/h, mais seulement quelques secondes.']],
      [['La formule', 'Vitesse = distance ÷ temps. Distance = vitesse × temps. Temps = distance ÷ vitesse.'], ['Les minutes', '30 min = 0,5 h ; 15 min = 0,25 h ; 20 min = 1/3 h.'], ['Les unités', '1 m/s = 3,6 km/h.']],
      'La lumière va à 300 000 km par seconde : elle met 8 minutes pour venir du Soleil. Quand tu regardes le Soleil, tu le vois tel qu’il était il y a 8 minutes !'
    )
  );

  /* ===================== Problèmes et données (collège) ===================== */
  ML.add(
    { code: 'P5', domain: 'P', title: 'Échelles et pourcentages en situation', short: 'Échelles', level: '6e', prereq: ['P4', 'F10'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['echelle', 'pourc'] : tier === 2 ? ['echelle', 'reduc', 'pourc', 'echInv'] : ['augm', 'taux', 'echInv', 'reduc']);
        if (t === 'echelle' || t === 'echInv') {
          const e = pick([100, 1000, 10000, 25000, 50000, 100000]),
            c = R(2, 15);
          const real = c * e;
          const unit = real >= 100000 ? 'km' : 'm';
          const rv = unit === 'km' ? real / 100000 : real / 100;
          if (t === 'echelle') return ML.qn(ML.fp('P5', t, e, c), `Sur une carte à l’échelle 1/${f(e)}, deux villes sont à ${c} cm. Quelle est la distance réelle en ${unit} ?`, rv, `${c} × ${f(e)} = ${f(real)} cm = ${f(rv)} ${unit}.`, `1 cm sur la carte = ${f(e)} cm en vrai.`, { unit });
          return ML.qn(ML.fp('P5', t, e, c), `Sur un plan à l’échelle 1/${f(e)}, combien de cm représentent ${f(rv)} ${unit} réels ?`, c, `${f(rv)} ${unit} = ${f(real)} cm ; ÷ ${f(e)} = ${c} cm.`, 'Convertis en cm, puis divise par l’échelle.', { unit: 'cm' });
        }
        const p = pick([10, 20, 25, 30, 40, 50, 75, 5, 15]),
          x = R(2, 40) * 20;
        if (t === 'pourc') return ML.qn(ML.fp('P5', t, p, x), `Combien font ${p} % de ${x} ?`, (p * x) / 100, `${p} % de ${x} = ${x} × ${p} ÷ 100 = ${f((p * x) / 100)}.`, `${p} % = ${p}/100.`);
        if (t === 'reduc') return ML.qn(ML.fp('P5', t, p, x), `Un vélo coûte ${x} €. Il est soldé à −${p} %. Quel est son nouveau prix ?`, x - (p * x) / 100, `Réduction : ${f((p * x) / 100)} €. Nouveau prix : ${f(x - (p * x) / 100)} €.`, 'Calcule la réduction, puis enlève-la.', { unit: '€', diagnose: (r) => (num(r) === (p * x) / 100 ? { key: 'reduc', msg: 'Ça, c’est le montant de la réduction. Enlève-le du prix de départ.' } : null) });
        if (t === 'augm') return ML.qn(ML.fp('P5', t, p, x), `Un loyer de ${x} € augmente de ${p} %. Quel est le nouveau loyer ?`, x + (p * x) / 100, `Hausse : ${f((p * x) / 100)} € ; nouveau loyer : ${f(x + (p * x) / 100)} €.`, 'Calcule la hausse, puis ajoute-la.', { unit: '€' });
        const tot = pick([20, 25, 40, 50, 200]),
          part = (tot * p) / 100;
        if (!Number.isInteger(part)) return this.main(tier);
        return ML.qn(ML.fp('P5', t, tot, part), `Dans une classe de ${tot} élèves, ${part} font du sport. Quel pourcentage cela représente-t-il ?`, p, `${part}/${tot} = ${f(part / tot)} = ${p} %.`, 'Écris la fraction, puis ramène-la sur 100.', { unit: '%' });
      },
      defi() {
        const p = pick([10, 20, 25, 30, 40, 50, 60, 5, 15]);
        const res = (1 + p / 100) * (1 - p / 100);
        return ML.qn(ML.fp('P5d', p), `Un prix de 100 € augmente de ${p} %, puis baisse de ${p} %. Quel est le prix final ?`, rd(100 * res), `100 → ${100 + p} → ${100 + p} − ${f(((100 + p) * p) / 100)} = ${f(rd(100 * res))} €. On ne revient pas à 100 € : la baisse s’applique à un prix plus grand.`, 'Calcule chaque étape sur le nouveau prix.', { unit: '€' });
      },
    },
    ML.lesson(
      [['La carte au trésor', 'Sur une carte à l’échelle 1/100 000, 1 cm représente 1 km en vrai.'], ['Les soldes', '« −30 % » : combien vais-je vraiment payer ?']],
      [['L’échelle', '1/50 000 : 1 cm sur la carte = 50 000 cm = 500 m en vrai.'], ['Un pourcentage', '20 % de 80 = 80 × 20 ÷ 100 = 16.'], ['Réduction et hausse', 'Prix − réduction, ou prix + hausse. 80 € à −20 % : 80 − 16 = 64 €.']],
      'Une hausse de 50 % puis une baisse de 50 % ne ramènent pas au prix de départ : 100 → 150 → 75 !'
    )
  );

  ML.add(
    { code: 'P7', domain: 'P', title: 'Moyenne, médiane, étendue', short: 'Moyenne', level: '4e', prereq: ['P6', 'F8'] },
    {
      main(tier) {
        const n = tier === 1 ? R(3, 5) : R(5, 9);
        const xs = Array.from({ length: n }, () => R(tier === 1 ? 5 : 0, 20));
        const t = pick(tier === 1 ? ['moy', 'etendue'] : tier === 2 ? ['moy', 'med', 'etendue'] : ['med', 'moyDec', 'manque']);
        const s = xs.reduce((a, b) => a + b, 0);
        const fp = ML.fp('P7', t, xs.join());
        if (t === 'moy') {
          const fix = (n - (s % n)) % n;
          xs[0] += fix;
          return ML.qn(ML.fp('P7', t, xs.join()), `Notes : ${xs.join(' ; ')}. Quelle est la moyenne ?`, (s + fix) / n, `Somme : ${s + fix}. ${s + fix} ÷ ${n} = ${(s + fix) / n}.`, 'Additionne toutes les valeurs, puis divise par leur nombre.');
        }
        if (t === 'moyDec') return ML.qn(fp, `Notes : ${xs.join(' ; ')}. Quelle est la moyenne, arrondie au dixième ?`, rd(s / n, 1), `${s} ÷ ${n} ≈ ${f(rd(s / n, 1))}.`, 'Somme ÷ nombre de valeurs, puis arrondis.', { accept: (r) => Math.abs(num(r) - s / n) <= 0.051 });
        if (t === 'etendue') return ML.qn(fp, `Valeurs : ${xs.join(' ; ')}. Quelle est l’étendue ?`, Math.max(...xs) - Math.min(...xs), `${Math.max(...xs)} − ${Math.min(...xs)} = ${Math.max(...xs) - Math.min(...xs)}.`, 'Étendue = plus grande valeur − plus petite valeur.');
        if (t === 'med') {
          const so = [...xs].sort((a, b) => a - b);
          const m = n % 2 ? so[(n - 1) / 2] : (so[n / 2 - 1] + so[n / 2]) / 2;
          return ML.qn(fp, `Valeurs : ${xs.join(' ; ')}. Quelle est la médiane ?`, m, `Rangées : ${so.join(' ; ')}. ${n % 2 ? `La valeur du milieu est ${m}.` : `Les deux du milieu sont ${so[n / 2 - 1]} et ${so[n / 2]} : médiane ${f(m)}.`}`, 'Range d’abord les valeurs dans l’ordre, puis prends celle du milieu.');
        }
        const target = R(10, 16),
          k = 4,
          ys = Array.from({ length: k - 1 }, () => R(6, 20));
        const need = target * k - ys.reduce((a, b) => a + b, 0);
        if (need < 0 || need > 20) return this.main(tier);
        return ML.qn(ML.fp('P7', t, ys.join(), target), `${ML.nom()} a eu ${ys.join(', ')} à ses trois premiers contrôles. Quelle note lui faut-il au 4e pour avoir ${target} de moyenne ?`, need, `Il faut un total de ${target} × 4 = ${target * 4}. Il a déjà ${ys.reduce((a, b) => a + b, 0)} : il manque ${need}.`, 'Calcule le total nécessaire pour cette moyenne.');
      },
      defi() {
        const n = R(4, 8),
          m = R(8, 15),
          x = R(0, 20);
        return ML.qn(ML.fp('P7d', n, m, x), `La moyenne de ${n} nombres est ${m}. On ajoute le nombre ${x}. Quelle est la nouvelle moyenne ? (arrondie au dixième)`, rd((n * m + x) / (n + 1), 1), `Ancien total : ${n * m}. Nouveau : ${n * m + x} pour ${n + 1} nombres → ${f(rd((n * m + x) / (n + 1), 1))}.`, 'Retrouve d’abord le total.', { accept: (r) => Math.abs(num(r) - (n * m + x) / (n + 1)) <= 0.051 });
      },
    },
    ML.lesson(
      [['Le bulletin', 'Ta moyenne en maths, c’est comme si toutes tes notes étaient égales.'], ['Le milieu', 'Dans une file rangée par taille, l’enfant du milieu donne la taille médiane.']],
      [['La moyenne', 'Somme des valeurs ÷ nombre de valeurs. 12, 15, 9 : 36 ÷ 3 = 12.'], ['La médiane', 'On range les valeurs ; la médiane est au milieu (moitié en dessous, moitié au-dessus).'], ['L’étendue', 'Plus grande − plus petite : elle mesure l’écart entre les extrêmes.']],
      'Si un milliardaire entre dans un café, le revenu moyen des clients explose, mais pas le revenu médian. C’est pour cela que les statisticiens aiment la médiane.'
    )
  );

  ML.add(
    { code: 'P8', domain: 'P', title: 'Probabilités', short: 'Probabilités', level: '5e', prereq: ['F11'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['urne', 'vocab'] : tier === 2 ? ['urne', 'de', 'contraire'] : ['deux', 'contraire', 'urne2']);
        if (t === 'vocab') {
          const [txt, right] = pick([['Obtenir 7 avec un dé à 6 faces', 'impossible'], ['Obtenir un nombre entre 1 et 6 avec un dé', 'certain'], ['Obtenir pile en lançant une pièce', 'une chance sur deux'], ['Tirer une boule rouge dans un sac de boules toutes rouges', 'certain'], ['Tirer un as dans un jeu de 32 cartes', 'peu probable'], ['Qu’il fasse jour à midi demain', 'certain']]);
          return ML.qc(ML.fp('P8', t, txt), `${txt} : c’est…`, right, ['impossible', 'peu probable', 'une chance sur deux', 'certain'], `C’est ${right}.`, 'Impossible : probabilité 0. Certain : probabilité 1.');
        }
        if (t === 'urne' || t === 'urne2') {
          const r = R(1, 9),
            b = R(1, 9),
            v = t === 'urne2' ? R(1, 9) : 0;
          const tot = r + b + v,
            w = pick(['rouge', 'bleue']);
          const k = w === 'rouge' ? r : b;
          return fq(ML.fp('P8', t, r, b, v, w), `Un sac contient ${r} boule${r > 1 ? 's' : ''} rouge${r > 1 ? 's' : ''}, ${b} bleue${b > 1 ? 's' : ''}${v ? ` et ${v} verte${v > 1 ? 's' : ''}` : ''}. On tire une boule au hasard. Quelle est la probabilité qu’elle soit ${w} ?`, k, tot, `${k} boule${k > 1 ? 's' : ''} ${w}${k > 1 ? 's' : ''} sur ${tot} en tout : ${k}/${tot}.`, 'Probabilité = nombre de cas favorables ÷ nombre total de cas.', { neg: false });
        }
        if (t === 'de') {
          const [txt, k] = pick([['un 6', 1], ['un nombre pair', 3], ['un nombre supérieur à 4', 2], ['un multiple de 3', 2], ['un nombre premier', 3], ['un nombre inférieur à 3', 2]]);
          return fq(ML.fp('P8', t, txt), `On lance un dé à 6 faces. Quelle est la probabilité d’obtenir ${txt} ?`, k, 6, `${k} face${k > 1 ? 's' : ''} sur 6 : ${fr(k, 6)}.`, 'Liste les faces qui conviennent.', { neg: false });
        }
        if (t === 'contraire') {
          const n = R(1, 9),
            d = R(n + 1, 12);
          return fq(ML.fp('P8', t, n, d), `La probabilité qu’il pleuve demain est ${fr(n, d)}. Quelle est la probabilité qu’il ne pleuve pas ?`, d - n, d, `1 − ${fr(n, d)} = ${fr(d - n, d)}.`, 'Un événement et son contraire ont des probabilités qui font 1 en tout.', { neg: false });
        }
        const s = R(2, 12);
        let k = 0;
        for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (i + j === s) k++;
        return fq(ML.fp('P8', t, s), `On lance deux dés. Quelle est la probabilité que la somme fasse ${s} ?`, k, 36, `Il y a 36 couples possibles, dont ${k} donnent ${s} : ${fr(k, 36)}.`, 'Fais un tableau 6 × 6 des sommes.', { neg: false });
      },
      defi() {
        const n = R(2, 6);
        if (A.chance(0.5)) return fq(ML.fp('P8d2', n), `On lance ${n} pièces. Quelle est la probabilité d’obtenir au moins un « face » ?`, 2 ** n - 1, 2 ** n, `Le contraire, « que des pile », a une probabilité de 1/${2 ** n}. Donc 1 − 1/${2 ** n} = ${2 ** n - 1}/${2 ** n}.`, 'Pense à l’événement contraire.', { neg: false });
        return fq(ML.fp('P8d', n), `On lance ${n} pièces. Quelle est la probabilité de n’obtenir que des « pile » ?`, 1, 2 ** n, `Chaque pièce : 1 chance sur 2. Pour ${n} pièces : 1/${2 ** n} (${2 ** n} issues possibles).`, 'Fais un arbre : chaque pièce double le nombre d’issues.', { neg: false });
      },
    },
    ML.lesson(
      [['Le jeu de dés', 'Avec un dé, as-tu plus de chances d’avoir 6 ou un nombre pair ?'], ['La météo', '« 70 % de risque de pluie » : c’est une probabilité !']],
      [['La probabilité', 'Un nombre entre 0 (impossible) et 1 (certain).'], ['Calculer', 'Cas favorables ÷ cas possibles. Dé : P(6) = 1/6 ; P(pair) = 3/6 = 1/2.'], ['Le contraire', 'P(ne pas avoir 6) = 1 − 1/6 = 5/6.']],
      'Les probabilités sont nées en 1654 d’une question sur les jeux de hasard posée à Blaise Pascal, qui en discuta par lettres avec Pierre de Fermat.'
    )
  );
})(typeof window !== 'undefined' ? window : globalThis);
