/* Maths, vague 1 (CE2 à CM2) : Fractions et décimaux (F) et Mesures (M). */
(function (g) {
  const A = g.A;
  const { R, pick, shuffle, num } = A;
  const ML = A.ML;
  const { f, r: rd } = ML;
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const fr = (n, d) => `${n}/${d}`;

  /* ---------- Dessins ---------- */
  const bar = (n, d, col = 'var(--frac)') => {
    const W = 320,
      w = W / d;
    let s = '';
    for (let i = 0; i < d; i++) s += `<rect x="${4 + i * w}" y="4" width="${w}" height="56" fill="${i < n ? col : 'var(--card)'}" stroke="currentColor" stroke-width="2.5"/>`;
    return `<svg viewBox="0 0 ${W + 8} 64" width="100%" style="max-width:360px" role="img" aria-label="bande partagée en ${d}">${s}</svg>`;
  };
  const pie = (n, d) => {
    let s = '';
    for (let i = 0; i < d; i++) {
      const a0 = (i / d) * 2 * Math.PI - Math.PI / 2,
        a1 = ((i + 1) / d) * 2 * Math.PI - Math.PI / 2;
      const x0 = 70 + 62 * Math.cos(a0),
        y0 = 70 + 62 * Math.sin(a0),
        x1 = 70 + 62 * Math.cos(a1),
        y1 = 70 + 62 * Math.sin(a1);
      s += `<path d="M70 70 L${x0.toFixed(1)} ${y0.toFixed(1)} A62 62 0 ${1 / d > 0.5 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}Z" fill="${i < n ? 'var(--frac)' : 'var(--card)'}" stroke="currentColor" stroke-width="2.5"/>`;
    }
    return `<svg viewBox="0 0 140 140" width="150" role="img" aria-label="disque partagé en ${d}">${s}</svg>`;
  };
  const fracField = (n, d) => [{ label: '/', answer: n }, { label: '', answer: d }];
  const acceptFrac = (n, d) => (r) => num(r[1]) > 0 && Math.abs(num(r[0]) / num(r[1]) - n / d) < 1e-9;

  /* ===================== F1 : fractions simples ===================== */
  ML.add(
    { code: 'F1', domain: 'F', title: 'Fractions simples : demi, tiers, quart', short: 'Fractions simples', level: 'CE2', prereq: ['C8'] },
    {
      main(tier) {
        const d = tier === 1 ? pick([2, 3, 4]) : pick([2, 3, 4, 5, 6, 8, 10]);
        const n = tier === 1 ? 1 : R(1, d - 1);
        const t = pick(tier === 1 ? ['dessin', 'mot', 'part'] : tier === 2 ? ['dessin', 'part', 'mot'] : ['part', 'compare', 'dessin', 'reste']);
        const NAMES = { 2: 'demi', 3: 'tiers', 4: 'quart', 5: 'cinquième', 6: 'sixième', 8: 'huitième', 10: 'dixième' };
        if (t === 'dessin') {
          const vis = A.chance(0.5) ? bar(n, d) : pie(n, d);
          return ML.qm(ML.fp('F1', t, n, d, vis.length % 7), 'Quelle fraction de la figure est coloriée ?', fracField(n, d), `La figure est partagée en ${d} parts égales, ${n} ${n > 1 ? 'sont coloriées' : 'est coloriée'} : ${fr(n, d)}.`, 'En bas : le nombre de parts égales. En haut : le nombre de parts coloriées.', { visual: vis, accept: acceptFrac(n, d), answerText: fr(n, d), diagnose: (r) => (num(r[0]) === d && num(r[1]) === n ? { key: 'inverse', msg: 'Tu as inversé : en bas (dénominateur), on écrit en combien de parts on a coupé ; en haut, combien on en prend.' } : null) });
        }
        if (t === 'mot') {
          const right = fr(1, d);
          return ML.qc(ML.fp('F1', t, d), `Comment écrit-on « un ${NAMES[d]} » ?`, right, [fr(d, 1), fr(1, d + 1), fr(2, d)], `Un ${NAMES[d]}, c’est une part quand on coupe en ${d} : ${right}.`, 'Le nombre du bas dit en combien de parts on coupe.');
        }
        if (t === 'part') {
          const k = R(2, tier === 1 ? 6 : 12);
          const tot = d * k;
          return ML.qn(ML.fp('F1', t, n, d, tot), `Combien font ${n === 1 ? `un ${NAMES[d]}` : fr(n, d)} de ${tot} ?`, n * k, `${tot} ÷ ${d} = ${k}${n > 1 ? `, puis ${k} × ${n} = ${n * k}` : ''}.`, `Partage ${tot} en ${d}, puis prends ${n} part${n > 1 ? 's' : ''}.`, { diagnose: (r) => (num(r) === tot * d || num(r) === tot / n ? { key: 'sens-fraction', msg: `Une fraction de ${tot}, c’est plus petit que ${tot} : on partage d’abord en ${d}.` } : null) });
        }
        if (t === 'compare') {
          const a = R(2, 5),
            b = R(a + 1, 10);
          return ML.qc(ML.fp('F1', t, a, b), `Qu’est-ce qui est le plus grand : ${fr(1, a)} ou ${fr(1, b)} d’une même pizza ?`, fr(1, a), [fr(1, b), 'C’est pareil'], `Plus on coupe en beaucoup de parts, plus chaque part est petite : ${fr(1, a)} > ${fr(1, b)}.`, 'Imagine une pizza coupée en 2, puis en 10.', { diagnose: () => ({ key: 'denominateur', msg: 'Un grand nombre en bas veut dire beaucoup de parts, donc des parts plus petites.' }) });
        }
        // reste
        return ML.qm(ML.fp('F1', t, n, d), `On mange ${fr(n, d)} d’un gâteau. Quelle fraction reste-t-il ?`, fracField(d - n, d), `Le gâteau entier fait ${fr(d, d)}. ${fr(d, d)} − ${fr(n, d)} = ${fr(d - n, d)}.`, `Un gâteau entier, c’est ${fr(d, d)}.`, { accept: acceptFrac(d - n, d), answerText: fr(d - n, d) });
      },
      defi() {
        const d = pick([4, 6, 8, 12]),
          k = d / 2;
        const tot = d * R(2, 5);
        return ML.qn(ML.fp('F1d', d, tot), `${ML.nom()} mange la moitié de ${tot} fraises, puis la moitié de ce qui reste. Combien de fraises reste-t-il ?`, tot / 4, `La moitié de ${tot} = ${tot / 2}, il en reste ${tot / 2}. La moitié de ${tot / 2} = ${tot / 4}, il en reste ${tot / 4}.`, 'Fais-le en deux étapes, ou pense à « un quart ».');
      },
    },
    ML.lesson(
      [['La pizza', 'On coupe une pizza en 4 parts égales et tu en manges une. Quelle part de la pizza as-tu mangée ?', ML.dummy || pie(1, 4)], ['Le partage juste', 'Partager une tablette de chocolat en parts égales, c’est le début des fractions.', bar(1, 3)]],
      [['Les parts égales', 'Pour une fraction, les parts doivent être égales. On a coupé en 4 : chaque part est un quart, on écrit 1/4.', pie(1, 4)], ['Le haut et le bas', 'En bas (le dénominateur) : en combien de parts on a coupé. En haut (le numérateur) : combien de parts on prend. 3/4 = 3 parts sur 4.', pie(3, 4)], ['Une fraction d’un nombre', 'Un quart de 12 : on partage 12 en 4, ça fait 3.']],
      'Les Égyptiens de l’Antiquité n’utilisaient presque que des fractions avec un 1 en haut (1/2, 1/3, 1/4…). Pour écrire 3/4, ils écrivaient 1/2 + 1/4 !'
    )
  );

  /* ===================== F2 : fractions sur la droite graduée ===================== */
  ML.add(
    { code: 'F2', domain: 'F', title: 'Fractions sur la droite graduée, fractions supérieures à 1', short: 'Fractions et droite', level: 'CM1', prereq: ['F1', 'N6'] },
    {
      main(tier) {
        const d = pick(tier === 1 ? [2, 4] : [2, 3, 4, 5, 6]);
        const t = pick(tier === 1 ? ['droite', 'vs1'] : tier === 2 ? ['droite', 'vs1', 'entier'] : ['droite', 'decomp', 'entier']);
        if (t === 'droite') {
          const units = tier === 1 ? 2 : 3;
          const at = R(1, units * d - 1);
          const labels = Array.from({ length: units + 1 }, (_, i) => i * d);
          return ML.qm(ML.fp('F2', t, d, at, units), 'Quelle fraction est marquée par la flèche ?', fracField(at, d), `Chaque unité est partagée en ${d}. La flèche est à ${at} graduations de 0 : ${fr(at, d)}.`, 'Compte en combien de parts chaque unité est coupée (de 0 à 1).', { visual: ML.line(0, 1 / d, units * d, at, labels, (x) => String(Math.round(x))), accept: acceptFrac(at, d), answerText: fr(at, d) });
        }
        if (t === 'vs1') {
          const n = R(1, 3 * d);
          const s = n < d ? 'plus petit que 1' : n === d ? 'égal à 1' : 'plus grand que 1';
          return ML.qc(ML.fp('F2', t, n, d), `La fraction ${fr(n, d)} est :`, s, ['plus petit que 1', 'égal à 1', 'plus grand que 1'], `${fr(d, d)} = 1. Ici ${n} ${n < d ? '<' : n === d ? '=' : '>'} ${d}, donc ${fr(n, d)} est ${s}.`, `Compare le haut et le bas : ${fr(d, d)} = 1.`);
        }
        if (t === 'entier') {
          const k = R(1, 5);
          return ML.qn(ML.fp('F2', t, k, d), `${fr(k * d, d)} = ?`, k, `${d} ${d === 2 ? 'demis' : d === 3 ? 'tiers' : d === 4 ? 'quarts' : 'parts'} font 1, donc ${k * d} font ${k}.`, `Combien de fois ${fr(d, d)} dans ${fr(k * d, d)} ?`);
        }
        const k = R(1, 3),
          n = k * d + R(1, d - 1);
        return ML.qm(ML.fp('F2', t, n, d), `${fr(n, d)} = ? + ?/${d}`, [{ label: '+', answer: k }, { label: `/${d}`, answer: n - k * d }], `${fr(n, d)} = ${fr(k * d, d)} + ${fr(n - k * d, d)} = ${k} + ${fr(n - k * d, d)}.`, `Combien d’unités entières (${fr(d, d)}) dans ${fr(n, d)} ?`);
      },
      defi() {
        const d = pick([3, 4, 5, 6]),
          a = R(1, d - 1),
          b = R(d + 1, 2 * d);
        const between = b - a - 1;
        return ML.qn(ML.fp('F2d', a, b, d), `Combien de fractions avec ${d} en bas sont strictement entre ${fr(a, d)} et ${fr(b, d)} ?`, between, `De ${fr(a + 1, d)} à ${fr(b - 1, d)} : ${between} fractions.`, 'Compare seulement les numérateurs.');
      },
    },
    ML.lesson(
      [['Plus qu’une pizza', 'Si tu manges 5 quarts de pizza, as-tu mangé plus d’une pizza ?'], ['La règle coupée', 'Entre 0 et 1, on peut placer des fractions : 1/2, 1/4, 3/4…']],
      [['Placer une fraction', 'On coupe chaque unité en parts égales. Pour 3/4, on coupe en 4 et on avance de 3 graduations.', ML.line(0, 0.25, 8, 3, [0, 4, 8], (x) => String(Math.round(x)))], ['Égal à 1', '4/4 = 1, 2/2 = 1, 3/3 = 1 : quand le haut et le bas sont égaux, on a une unité entière.'], ['Plus grand que 1', '5/4 = 4/4 + 1/4 = 1 + 1/4. Une fraction dont le haut est plus grand que le bas dépasse 1.']],
      'Sur une partition de musique, une ronde vaut 4 temps, une blanche 2, une noire 1, une croche 1/2 et une double croche 1/4 : les musiciens font des fractions sans le savoir.'
    )
  );

  /* ===================== F3 : fractions décimales ===================== */
  ML.add(
    { code: 'F3', domain: 'F', title: 'Fractions décimales (dixièmes, centièmes)', short: 'Dixièmes, centièmes', level: 'CM1', prereq: ['F2'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['d2c', 'unite'] : tier === 2 ? ['d2c', 'somme', 'unite'] : ['somme', 'decomp', 'c2d']);
        if (t === 'd2c') {
          const a = R(1, 9);
          return ML.qn(ML.fp('F3', t, a), `${fr(a, 10)} = ?/100`, a * 10, `1 dixième = 10 centièmes, donc ${fr(a, 10)} = ${fr(a * 10, 100)}.`, '1/10 = 10/100.');
        }
        if (t === 'unite') {
          const k = pick([10, 100]);
          const u = R(1, 9);
          return ML.qn(ML.fp('F3', t, k, u), `${u} = ?/${k}`, u * k, `1 = ${fr(k, k)}, donc ${u} = ${fr(u * k, k)}.`, `Dans 1 unité, il y a ${k} ${k === 10 ? 'dixièmes' : 'centièmes'}.`);
        }
        if (t === 'somme') {
          const a = R(1, 9),
            b = R(1, 9);
          return ML.qn(ML.fp('F3', t, a, b), `${fr(a, 10)} + ${fr(b, 100)} = ?/100`, a * 10 + b, `${fr(a, 10)} = ${fr(a * 10, 100)}, donc ${a * 10} + ${b} = ${fr(a * 10 + b, 100)}.`, 'Transforme d’abord les dixièmes en centièmes.', { diagnose: (r) => (num(r) === a + b ? { key: 'unites-differentes', msg: 'On ne peut additionner que des parts de même taille : transforme les dixièmes en centièmes d’abord.' } : null) });
        }
        if (t === 'c2d') {
          const n = R(101, 999);
          return ML.qm(ML.fp('F3', t, n), `${fr(n, 100)} = ? + ?/10 + ?/100`, [{ label: '+', answer: Math.floor(n / 100) }, { label: '/10 +', answer: Math.floor(n / 10) % 10 }, { label: '/100', answer: n % 10 }], `${fr(n, 100)} = ${Math.floor(n / 100)} + ${fr(Math.floor(n / 10) % 10, 10)} + ${fr(n % 10, 100)}.`, '100 centièmes = 1 unité, 10 centièmes = 1 dixième.');
        }
        const u = R(1, 9),
          d1 = R(0, 9),
          c = R(1, 9);
        return ML.qn(ML.fp('F3', t, u, d1, c), `${u} + ${fr(d1, 10)} + ${fr(c, 100)} = ?/100`, u * 100 + d1 * 10 + c, `${u} = ${fr(u * 100, 100)}, ${fr(d1, 10)} = ${fr(d1 * 10, 100)}, total ${fr(u * 100 + d1 * 10 + c, 100)}.`, 'Mets tout en centièmes.');
      },
      defi() {
        const a = R(1, 9) * 10 + R(1, 9);
        return ML.qn(ML.fp('F3d', a), `Combien de dixièmes entiers y a-t-il dans ${fr(a * 10 + R(0, 9) * 0, 100)} ?`, Math.floor((a * 10) / 10), `${fr(a * 10, 100)} = ${fr(a, 10)} : ${a} dixièmes.`, '10 centièmes = 1 dixième.');
      },
    },
    ML.lesson(
      [['Le carré de 100', 'Un grand carré est découpé en 100 petits carreaux. Un carreau, c’est un centième.'], ['Le mètre', 'Un centimètre, c’est un centième de mètre : 1 cm = 1/100 m.']],
      [['Dixièmes', 'On coupe l’unité en 10 : chaque part est un dixième, 1/10. Il en faut 10 pour faire 1.'], ['Centièmes', 'On coupe chaque dixième en 10 : on obtient des centièmes, 1/100. 1/10 = 10/100.'], ['Décomposer', '325/100 = 3 + 2/10 + 5/100 : 3 unités, 2 dixièmes, 5 centièmes.']],
      'Ces fractions « décimales » ont été popularisées par le mathématicien flamand Simon Stevin en 1585. Il proposait déjà qu’on les utilise pour la monnaie et les mesures : c’est ce qu’on fait aujourd’hui avec les centimes !'
    )
  );

  /* ===================== F4 : nombres décimaux ===================== */
  const decName = ['dixièmes', 'centièmes', 'millièmes'];
  ML.add(
    { code: 'F4', domain: 'F', title: 'Nombres décimaux : lire, écrire, décomposer', short: 'Nombres décimaux', level: 'CM1', prereq: ['F3'] },
    {
      main(tier) {
        const k = tier === 1 ? 1 : tier === 2 ? 2 : 3;
        const ent = R(0, tier === 3 ? 99 : 20);
        const dec = R(1, 10 ** k - 1);
        const x = rd(ent + dec / 10 ** k);
        const t = pick(['frac', 'chiffre', 'compose', tier === 3 ? 'frac2' : 'chiffre']);
        if (t === 'frac') return ML.qn(ML.fp('F4', t, ent, dec, k), `Écris sous forme de nombre décimal : ${ent} + ${fr(dec, 10 ** k)}`, x, `${fr(dec, 10 ** k)} = ${f(dec / 10 ** k)}, donc ${f(x)}.`, `${fr(1, 10 ** k)} s’écrit ${f(1 / 10 ** k)}.`, { unit: '', diagnose: (r) => (num(r) === ent + dec / 10 ** (k - 1) || num(r) === ent + dec / 10 ** (k + 1) ? { key: 'rang-decimal', msg: `Attention au nombre de chiffres après la virgule : des ${decName[k - 1]}, c’est ${k} chiffre${k > 1 ? 's' : ''} après la virgule.` } : null) });
        if (t === 'frac2') {
          const n = Math.round(x * 10 ** k);
          return ML.qn(ML.fp('F4', t, n, k), `Écris ${fr(n, 10 ** k)} sous forme de nombre décimal.`, x, `${fr(n, 10 ** k)} = ${f(x)} : ${k} chiffre${k > 1 ? 's' : ''} après la virgule.`, `Diviser par ${10 ** k}, c’est décaler la virgule de ${k} rang${k > 1 ? 's' : ''} vers la gauche.`);
        }
        if (t === 'chiffre') {
          const kk = R(1, k);
          const dg = Math.floor(Math.round(x * 10 ** kk)) % 10;
          return ML.qn(ML.fp('F4', t, ent, dec, k, kk), `Dans ${f(x)}, quel est le chiffre des ${decName[kk - 1]} ?`, dg, `Après la virgule : dixièmes, puis centièmes, puis millièmes. Dans ${f(x)}, le chiffre des ${decName[kk - 1]} est ${dg}.`, 'Le premier chiffre après la virgule est celui des dixièmes.');
        }
        const parts = [];
        if (ent) parts.push(`${ent} unité${ent > 1 ? 's' : ''}`);
        const ds = String(dec).padStart(k, '0');
        ds.split('').forEach((c, i) => c !== '0' && parts.push(`${c} ${decName[i]}`));
        return ML.qn(ML.fp('F4', t, ent, dec, k), `Quel nombre fait ${parts.join(' et ')} ?`, x, `${parts.join(' et ')} = ${f(x)}.`, 'Mets un 0 dans les rangs vides.');
      },
      defi() {
        const a = R(1, 9),
          b = R(1, 9);
        return ML.qc(ML.fp('F4d', a, b), `Quelle écriture n’est PAS égale à ${a},${b}0 ?`, `${a},0${b}`, [`${a},${b}`, `${a} + ${fr(b, 10)}`, `${a * 10 + b}/10`], `${a},${b}0 = ${a},${b} = ${a} + ${fr(b, 10)} = ${fr(a * 10 + b, 10)}, mais ${a},0${b} = ${a} + ${fr(b, 100)}.`, 'Les zéros à la fin de la partie décimale ne changent rien ; ceux juste après la virgule, si.');
      },
    },
    ML.lesson(
      [['Le prix', 'Un croissant coûte 1,25 €. Que veut dire le 2 ? Et le 5 ?'], ['Le chronomètre', 'Un sprinteur court en 9,58 secondes. Comment lire ce nombre ?']],
      [['La virgule', 'À gauche de la virgule : la partie entière. À droite : la partie décimale, plus petite que 1.'], ['Les rangs', 'Après la virgule : dixièmes, centièmes, millièmes. 3,47 = 3 + 4/10 + 7/100.'], ['Les zéros', '3,40 = 3,4 (le zéro de la fin ne change rien), mais 3,04 ≠ 3,4 (il n’y a aucun dixième).']],
      'La virgule décimale n’est pas utilisée partout : les Anglais et les Américains écrivent un point (3.47). C’est pour ça que les calculatrices affichent souvent un point.'
    )
  );

  /* ===================== F5 : comparer, ranger, encadrer des décimaux ===================== */
  const trapPair = () => {
    const e = R(0, 20);
    const a = R(1, 9),
      b = R(10, 99);
    return [rd(e + a / 10), rd(e + b / 100)];
  };
  ML.add(
    { code: 'F5', domain: 'F', title: 'Comparer, ranger, encadrer des décimaux', short: 'Comparer des décimaux', level: 'CM1', prereq: ['F4'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['max', 'signe'] : tier === 2 ? ['max', 'signe', 'encadre'] : ['ordre', 'encadre', 'entre', 'signe']);
        if (t === 'signe') {
          let [a, b] = tier === 1 ? [rd(R(10, 99) / 10), rd(R(10, 99) / 10)] : trapPair();
          if (a === b) b = rd(b + 0.1);
          const s = a < b ? '<' : '>';
          return ML.qc(ML.fp('F5', t, a, b), `Quel signe mettre ? ${f(a)} … ${f(b)}`, s, ['<', '>', '='], `On compare la partie entière, puis les dixièmes, puis les centièmes : ${f(a)} ${s} ${f(b)}.`, 'Écris les deux nombres avec autant de chiffres après la virgule (ajoute des zéros).', { diagnose: () => ({ key: 'longueur', msg: 'Un nombre décimal n’est pas plus grand parce qu’il a plus de chiffres : 2,5 = 2,50 > 2,45.' }) });
        }
        if (t === 'max') {
          const e = R(0, 9);
          const ns = [...new Set([rd(e + R(1, 9) / 10), rd(e + R(10, 99) / 100), rd(e + R(1, 9) / 100), rd(e + R(100, 999) / 1000)])];
          const m = Math.max(...ns);
          return ML.qc(ML.fp('F5', t, ...ns.slice().sort()), 'Quel est le plus grand nombre ?', f(m), ns.filter((x) => x !== m).map(f), `${f(m)} est le plus grand : compare chiffre par chiffre après la virgule.`, 'Complète avec des zéros pour avoir le même nombre de chiffres après la virgule.');
        }
        if (t === 'ordre') {
          const e = R(1, 9);
          const ns = [...new Set([rd(e + R(1, 9) / 10), rd(e + R(1, 9) / 100), rd(e + R(10, 99) / 100), rd(e + R(1, 9) / 10 + 0.05)])].slice(0, 4);
          const up = [...ns].sort((x, y) => x - y);
          const right = up.map(f).join(' < ');
          const byLen = [...ns].sort((x, y) => String(x).length - String(y).length || x - y).map(f).join(' < ');
          return ML.qc(ML.fp('F5', t, ...up), 'Quel rangement du plus petit au plus grand est juste ?', right, [byLen, [...up].reverse().map(f).join(' < '), shuffle(up).map(f).join(' < ')], `${right}.`, 'Compare d’abord les dixièmes, puis les centièmes.');
        }
        if (t === 'encadre') {
          const x = rd(R(10, 999) / 100);
          const lo = Math.floor(x),
            hi = lo + 1;
          if (x === lo) return this.main(tier);
          return ML.qm(ML.fp('F5', t, x), `Encadre ${f(x)} entre deux nombres entiers qui se suivent.`, [{ label: `< ${f(x)} <`, answer: lo }, { label: '', answer: hi }], `${lo} < ${f(x)} < ${hi}.`, 'Regarde la partie entière.');
        }
        const a = rd(R(10, 98) / 10);
        const right = rd(a + R(1, 9) / 100);
        return ML.qc(ML.fp('F5', t, a, right), `Quel nombre est compris entre ${f(a)} et ${f(rd(a + 0.1))} ?`, f(right), [f(rd(a + 0.2)), f(rd(a - 0.05)), f(rd(a + 1))], `${f(a)} < ${f(right)} < ${f(rd(a + 0.1))} : il y a des centièmes entre deux dixièmes.`, `Écris ${f(a)} = ${f(a)}0 et ${f(rd(a + 0.1))} = ${f(rd(a + 0.1))}0.`);
      },
      defi() {
        const a = rd(R(10, 98) / 10);
        return ML.vf(ML.fp('F5d', a), `Il n’existe aucun nombre entre ${f(a)} et ${f(rd(a + 0.1))}.`, false, `Faux : ${f(rd(a + 0.01))}, ${f(rd(a + 0.05))}, et même ${f(rd(a + 0.001))}… Entre deux décimaux, il y en a toujours une infinité !`, 'Pense aux centièmes, et même aux millièmes.');
      },
    },
    ML.lesson(
      [['La course de ski', 'Léo fait 2,5 minutes, Inès 2,45 minutes. Qui a gagné ? Attention au piège !'], ['Le plus lourd', 'Un paquet de 1,3 kg et un de 1,25 kg : lequel est le plus lourd ?']],
      [['D’abord la partie entière', '3,9 < 4,1 car 3 < 4, même si 9 est grand.'], ['Puis chiffre par chiffre', '2,5 et 2,45 : même partie entière. Dixièmes : 5 > 4. Donc 2,5 > 2,45.'], ['L’astuce des zéros', 'Écris 2,5 = 2,50. Maintenant 2,50 et 2,45 se comparent comme 250 et 245.']],
      'Entre deux nombres décimaux, il y en a toujours d’autres : entre 2,4 et 2,5, il y a 2,41, 2,45, 2,456… On ne peut jamais dire « le nombre juste après 2,4 » !'
    )
  );

  /* ===================== F6 : additionner, soustraire des décimaux ===================== */
  ML.add(
    { code: 'F6', domain: 'F', title: 'Additionner, soustraire des décimaux', short: 'Calculer avec des décimaux', level: 'CM1', prereq: ['F4', 'C3'] },
    {
      main(tier) {
        const k1 = tier === 1 ? 1 : R(1, 2),
          k2 = tier === 1 ? 1 : tier === 2 ? k1 : 3 - k1;
        const a = rd(R(10, 999) / 10 ** k1),
          b = rd(R(10, 999) / 10 ** k2);
        const op = pick(['+', '−']);
        const [x, y] = op === '−' && b > a ? [b, a] : [a, b];
        const res = op === '+' ? rd(x + y) : rd(x - y);
        const nm = ML.nom();
        const text = A.chance(0.35) ? (op === '+' ? `${nm} achète un livre à ${f(x)} € et un stylo à ${f(y)} €. Combien paie-t-il ?` : `${nm} a ${f(x)} €. Il dépense ${f(y)} €. Combien lui reste-t-il ?`) : `${f(x)} ${op} ${f(y)} = ?`;
        // erreur : chiffres alignés à droite (on ignore la virgule)
        const sx = String(x).split('.'),
          sy = String(y).split('.');
        const dx = (sx[1] || '').length,
          dy = (sy[1] || '').length;
        let wrong = null;
        if (dx !== dy) {
          const m = Math.max(dx, dy);
          const ix = Math.round(x * 10 ** dx),
            iy = Math.round(y * 10 ** dy);
          wrong = rd((op === '+' ? ix + iy : ix - iy) / 10 ** m);
        }
        return ML.qn(ML.fp('F6', x, op, y), text, res, `On aligne les virgules (et on complète avec des zéros) : ${f(x)} ${op} ${f(y)} = ${f(res)}.`, 'Virgule sous virgule ! Complète avec des zéros pour avoir le même nombre de chiffres après la virgule.', { unit: text.includes('€') ? '€' : '', diagnose: (r) => (wrong !== null && Math.abs(num(r) - wrong) < 1e-9 ? { key: 'virgules', msg: 'Il faut aligner les virgules, pas les derniers chiffres : les dixièmes sous les dixièmes, les centièmes sous les centièmes.' } : null) });
      },
      defi() {
        const a = rd(R(10, 99) / 10),
          b = rd(R(100, 999) / 100);
        const s = rd(a + b);
        return ML.qn(ML.fp('F6d', a, b), `Quel nombre faut-il ajouter à ${f(a)} pour obtenir ${f(s)} ?`, b, `${f(s)} − ${f(a)} = ${f(b)}.`, 'Fais une soustraction, ou complète par étapes.');
      },
    },
    ML.lesson(
      [['Les courses', 'Une baguette à 1,20 € et un fromage à 3,85 €. Combien payer ?'], ['Le saut en longueur', 'Ton premier saut : 2,4 m. Le deuxième : 2,75 m. De combien as-tu progressé ?']],
      [['Virgule sous virgule', 'On pose en alignant les virgules : unités sous unités, dixièmes sous dixièmes.'], ['Compléter avec des zéros', '2,75 − 2,4 : on écrit 2,40 pour avoir autant de chiffres. 2,75 − 2,40 = 0,35.'], ['Comme avec les entiers', 'Ensuite, on calcule comme d’habitude, avec les retenues, et on remet la virgule à sa place.']],
      'Les commerçants du Moyen Âge ne connaissaient pas les nombres à virgule : ils comptaient en livres, sous et deniers (1 livre = 20 sous, 1 sou = 12 deniers). Imagine rendre la monnaie avec ça !'
    )
  );

  /* ===================== F7 : multiplier un décimal par un entier ===================== */
  ML.add(
    { code: 'F7', domain: 'F', title: 'Multiplier un décimal par un entier', short: 'Décimal × entier', level: 'CM2', prereq: ['F6', 'C7'] },
    {
      main(tier) {
        const k = tier === 1 ? 1 : 2;
        const a = rd(R(11, tier === 3 ? 999 : 99) / 10 ** k);
        const b = tier === 1 ? R(2, 9) : tier === 2 ? R(2, 12) : pick([10, 100, R(11, 25)]);
        const res = rd(a * b);
        const t = A.chance(0.3) ? `Un ticket coûte ${f(a)} €. Combien coûtent ${b} tickets ?` : `${f(a)} × ${b} = ?`;
        return ML.qn(ML.fp('F7', a, b), t, res, `On calcule ${Math.round(a * 10 ** k)} × ${b} = ${Math.round(a * 10 ** k) * b}, puis on remet ${k} chiffre${k > 1 ? 's' : ''} après la virgule : ${f(res)}.`, 'Multiplie sans la virgule, puis remets autant de chiffres après la virgule qu’il y en avait.', {
          unit: t.includes('€') ? '€' : '',
          diagnose: (r) => {
            const v = num(r);
            return Math.abs(v - res * 10) < 1e-9 || Math.abs(v - res / 10) < 1e-9 || Math.abs(v - res * 100) < 1e-9 ? { key: 'virgule-place', msg: `La virgule est mal placée. Vérifie avec un ordre de grandeur : ${f(a)} ≈ ${Math.round(a)}, et ${Math.round(a)} × ${b} = ${Math.round(a) * b}.` } : null;
          },
        });
      },
      defi() {
        const a = rd(R(101, 999) / 100),
          b = R(3, 9);
        return ML.qc(ML.fp('F7d', a, b), `Sans calculer exactement, ${f(a)} × ${b} est environ :`, f(Math.round(a) * b), [f(Math.round(a) * b * 10), f(rd((Math.round(a) * b) / 10)), f(Math.round(a) + b)], `${f(a)} ≈ ${Math.round(a)}, donc environ ${Math.round(a) * b}.`, 'Arrondis à l’unité.');
      },
    },
    ML.lesson(
      [['Le pique-nique', '4 bouteilles à 1,35 € chacune : combien payer ?'], ['La clôture', '6 planches de 2,5 m mises bout à bout : quelle longueur ?']],
      [['Sans la virgule', '1,35 × 4 : on calcule 135 × 4 = 540.'], ['On remet la virgule', '1,35 a 2 chiffres après la virgule, donc le résultat aussi : 5,40 = 5,4.'], ['Vérifier', '1,35 ≈ 1, et 1 × 4 = 4 : 5,4 est raisonnable. 54 ou 0,54 seraient faux.']],
      'Multiplier par 10, 100 ou 1 000, c’est décaler les chiffres vers la gauche : 3,45 × 10 = 34,5 et 3,45 × 100 = 345. La virgule, elle, ne bouge pas : ce sont les chiffres qui changent de rang.'
    )
  );

  /* ===================== F8 : division décimale ===================== */
  ML.add(
    { code: 'F8', domain: 'F', title: 'Division décimale', short: 'Division décimale', level: 'CM2', prereq: ['F7', 'C9'] },
    {
      main(tier) {
        let a, b, res;
        if (tier === 1) {
          b = pick([2, 4, 5]);
          res = rd(R(11, 99) / (b === 4 ? 4 : 2));
          a = rd(res * b);
          if (Number.isInteger(res)) res = rd(res + (b === 4 ? 0.25 : 0.5)), (a = rd(res * b));
        } else if (tier === 2) {
          b = R(2, 9);
          res = rd(R(11, 999) / 10);
          a = rd(res * b);
        } else {
          b = pick([4, 8, 5, 25, 20]);
          res = rd(R(101, 999) / 100);
          a = rd(res * b);
        }
        const t = A.chance(0.3) ? `${ML.nom()} partage ${f(a)} € entre ${b} amis. Combien chacun reçoit-il ?` : `${f(a)} ÷ ${b} = ?`;
        return ML.qn(ML.fp('F8', a, b), t, res, `${f(a)} ÷ ${b} = ${f(res)}. Vérification : ${f(res)} × ${b} = ${f(a)}.`, 'Pose la division ; quand tu passes la virgule du dividende, mets la virgule au quotient. Ajoute des zéros si besoin.', { unit: t.includes('€') ? '€' : '' });
      },
      defi() {
        const b = pick([3, 6, 7, 9]),
          a = R(1, b - 1);
        const v = Math.floor((a / b) * 100) / 100;
        return ML.qn(ML.fp('F8d', a, b), `Calcule ${a} ÷ ${b} et donne le résultat au centième près (tronqué).`, v, `${a} ÷ ${b} = ${String(a / b).replace('.', ',').slice(0, 8)}… La division ne s’arrête jamais ! Au centième : ${f(v)}.`, `Pose ${a},00 ÷ ${b}.`);
      },
    },
    ML.lesson(
      [['Un partage juste', '7 € pour 2 enfants : chacun reçoit 3 € et… il reste 1 € ! On peut continuer le partage avec les centimes.'], ['Le ruban', 'Un ruban de 9,6 m coupé en 4 morceaux égaux : quelle longueur chacun ?']],
      [['Continuer après la virgule', '7 ÷ 2 : 3, reste 1. On écrit 7,0 : on abaisse le 0, on met la virgule au quotient, 10 ÷ 2 = 5. Résultat : 3,5.'], ['Avec un décimal', '9,6 ÷ 4 : 9 ÷ 4 = 2 reste 1, virgule, on abaisse le 6 : 16 ÷ 4 = 4. Résultat : 2,4.'], ['Vérifier', 'On multiplie : 2,4 × 4 = 9,6.']],
      'Certaines divisions ne s’arrêtent jamais : 1 ÷ 3 = 0,3333… avec des 3 à l’infini. Ce sont des nombres que l’on ne peut pas écrire exactement avec une virgule, mais très facilement avec une fraction : 1/3.'
    )
  );

  /* ===================== F9 : fraction d'une quantité ===================== */
  ML.add(
    { code: 'F9', domain: 'F', title: 'Fraction d’une quantité', short: 'Fraction d’une quantité', level: 'CM2', prereq: ['F2', 'C8'] },
    {
      main(tier) {
        const d = pick(tier === 1 ? [2, 3, 4] : [3, 4, 5, 6, 8, 10]);
        const n = tier === 1 ? R(1, d - 1) : tier === 2 ? R(1, d - 1) : R(d + 1, 2 * d);
        const k = R(2, tier === 1 ? 6 : 15);
        const q = d * k;
        const ctx = pick([['de la classe sont des filles. La classe a', 'élèves', 'filles'], ['du trajet est fait. Le trajet fait', 'km', 'km faits'], ['des billes sont rouges. Il y a', 'billes', 'billes rouges']]);
        const text = tier === 3 ? `Combien font ${fr(n, d)} de ${q} ?` : A.chance(0.5) ? `${fr(n, d)} ${ctx[0]} ${q} ${ctx[1]}. Combien de ${ctx[2]} ?` : `Combien font ${fr(n, d)} de ${q} ?`;
        return ML.qn(ML.fp('F9', n, d, q), text, n * k, `${q} ÷ ${d} = ${k}, puis ${k} × ${n} = ${n * k}.`, `Partage d’abord ${q} en ${d}, puis multiplie par ${n}.`, { diagnose: (r) => (num(r) === k ? { key: 'oubli-numerateur', msg: `${q} ÷ ${d} = ${k}, c’est un seul ${d === 2 ? 'demi' : 'morceau'}. Il en faut ${n} : multiplie par ${n}.` } : null) });
      },
      defi() {
        const d = pick([3, 4, 5]),
          n = R(1, d - 1),
          k = R(3, 12);
        const part = n * k,
          tot = d * k;
        return ML.qn(ML.fp('F9d', n, d, k), `${fr(n, d)} d’un nombre valent ${part}. Quel est ce nombre ?`, tot, `${fr(1, d)} vaut ${part} ÷ ${n} = ${k}, donc le nombre entier vaut ${k} × ${d} = ${tot}.`, `Cherche d’abord ce que vaut ${fr(1, d)}.`);
      },
    },
    ML.lesson(
      [['Le gâteau d’anniversaire', '24 parts de gâteau. Les 3/4 ont été mangés. Combien de parts ?'], ['La collection', 'Tu as 30 cartes, dont 2/5 sont rares. Combien de cartes rares ?']],
      [['Deux étapes', 'Pour 3/4 de 24 : on partage 24 en 4 (= 6), puis on prend 3 parts : 3 × 6 = 18.'], ['Le schéma', 'Dessine une barre de 24 coupée en 4 morceaux de 6. Colorie-en 3.', ''], ['Plus que l’entier', '5/4 de 24 : 24 ÷ 4 = 6, puis 5 × 6 = 30. C’est plus que 24, normal : 5/4 > 1.']],
      'Les cuisiniers utilisent sans cesse des fractions : « 3/4 de litre de lait », « 1/2 sachet de levure ». Pour faire une recette pour moitié moins de personnes, il faut prendre la moitié de chaque fraction !'
    )
  );

  /* ===================== F10 : pourcentages simples ===================== */
  ML.add(
    { code: 'F10', domain: 'F', title: 'Pourcentages simples', short: 'Pourcentages', level: 'CM2', prereq: ['F9'] },
    {
      main(tier) {
        const p = pick(tier === 1 ? [50, 10, 100] : tier === 2 ? [25, 50, 10, 75, 20] : [30, 15, 5, 40, 60, 35]);
        const base = tier === 1 ? R(2, 30) * 10 : R(2, 40) * 20;
        const v = rd((p * base) / 100);
        if (!Number.isInteger(v) && tier < 3) return this.main(tier);
        const ctx = A.chance(0.5) ? `Un jeu coûte ${base} €. Il y a ${p} % de réduction. De combien d’euros est la réduction ?` : `Combien font ${p} % de ${base} ?`;
        const how = { 50: 'la moitié', 25: 'le quart', 10: 'le dixième', 75: 'les trois quarts', 100: 'le tout', 20: 'le cinquième' }[p];
        return ML.qn(ML.fp('F10', p, base), ctx, v, `${p} % de ${base}, c’est ${p}/100 de ${base}${how ? `, donc ${how}` : ''} : ${f(v)}.`, p === 10 ? '10 %, c’est diviser par 10.' : `${p} % = ${p}/100. Tu peux calculer 10 % puis l’adapter.`, { unit: ctx.includes('€') ? '€' : '', diagnose: (r) => (num(r) === base - v ? { key: 'prix-final', msg: 'Tu as calculé le nouveau prix ; la question demande le montant de la réduction.' } : null) });
      },
      defi() {
        const base = R(2, 20) * 20;
        return ML.qn(ML.fp('F10d', base), `Un vélo coûte ${base} €. Son prix baisse de 10 %, puis le nouveau prix baisse encore de 10 %. Quel est le prix final ?`, rd(base * 0.81), `${base} − 10 % = ${f(rd(base * 0.9))} ; puis − 10 % de ${f(rd(base * 0.9))} = ${f(rd(base * 0.81))} €. Ce n’est pas la même chose que − 20 % (${f(rd(base * 0.8))} €) !`, 'La deuxième réduction se calcule sur le nouveau prix.', { unit: '€' });
      },
    },
    ML.lesson(
      [['Les soldes', '« − 50 % sur tout le magasin ! » Qu’est-ce que ça veut dire ?'], ['La batterie', 'Ta tablette affiche 25 % de batterie. Quelle part reste-t-il ?']],
      [['Pour cent', '« Pour cent » veut dire « sur 100 ». 30 % = 30/100.'], ['Les pourcentages faciles', '50 % = la moitié. 25 % = le quart. 10 % = le dixième. 100 % = le tout.'], ['Calculer', '30 % de 80 : 10 % de 80 = 8, donc 30 % = 3 × 8 = 24.']],
      'Le symbole % vient d’une abréviation italienne, « per cento », écrite « p cento » puis « p 0/0 » par les marchands. À force d’être griffonnée, elle est devenue %.'
    )
  );

  /* ===================== Mesures ===================== */
  const hm = A.hm;
  // M3 : durées
  ML.add(
    { code: 'M3', domain: 'M', title: 'Calculer une durée, une heure d’arrivée', short: 'Durées', level: 'CM1', prereq: ['M2', 'C3'] },
    {
      main(tier) {
        const step = tier === 1 ? 15 : tier === 2 ? 5 : 1;
        const h = R(7, 20),
          m = R(0, 59 / step) * step;
        const dur = (tier === 1 ? R(1, 8) * 15 : tier === 2 ? R(5, 40) * 5 : R(20, 200)) + (tier === 3 ? 0 : 0);
        const t2 = h * 60 + m + dur;
        const H2 = Math.floor(t2 / 60) % 24,
          M2 = t2 % 60;
        const ctx = pick(['Le film commence', 'Le train part', 'La séance de piscine commence', 'Le gâteau est mis au four']);
        const durTxt = dur >= 60 ? `${Math.floor(dur / 60)} h ${dur % 60 ? A.pad2(dur % 60) : ''}`.trim() : `${dur} min`;
        if (A.chance(0.5))
          return ML.qm(ML.fp('M3', 'fin', h, m, dur), `${ctx} à ${hm(h, m)} et dure ${durTxt}. À quelle heure se termine-t-il ?`, [{ label: 'h', answer: H2 }, { label: 'min', answer: M2 }], `${hm(h, m)} + ${durTxt} = ${hm(H2, M2)}.`, 'Ajoute d’abord les heures, puis les minutes. 60 minutes font une heure de plus.', { answerText: hm(H2, M2), diagnose: (r) => (num(r[1]) >= 60 ? { key: 'min-sup-60', msg: '60 minutes font 1 heure : il faut moins de 60 dans la case des minutes.' } : num(r[0]) * 100 + num(r[1]) === h * 100 + m + Math.floor(dur / 60) * 100 + (dur % 60) ? { key: 'base100', msg: 'Attention, une heure fait 60 minutes : quand tu dépasses 60 minutes, ajoute 1 heure.' } : null) });
        return ML.qm(ML.fp('M3', 'duree', h, m, dur), `${ctx} à ${hm(h, m)} et se termine à ${hm(H2, M2)}. Combien de temps dure-t-il ?`, [{ label: 'h', answer: Math.floor(dur / 60) }, { label: 'min', answer: dur % 60 }], `De ${hm(h, m)} à ${hm(H2, M2)} : ${Math.floor(dur / 60)} h ${dur % 60} min.`, 'Va jusqu’à l’heure pile suivante, puis compte les heures, puis les minutes restantes.', { accept: (r) => num(r[1]) < 60 && num(r[0]) * 60 + num(r[1]) === dur, answerText: `${Math.floor(dur / 60)} h ${dur % 60} min` });
      },
      defi() {
        const h = R(20, 23),
          m = R(0, 11) * 5,
          dur = R(2, 9) * 60 + R(0, 11) * 5;
        const t2 = (h * 60 + m + dur) % 1440;
        return ML.qm(ML.fp('M3d', h, m, dur), `Un avion décolle à ${hm(h, m)} pour un vol de ${Math.floor(dur / 60)} h ${A.pad2(dur % 60)}. À quelle heure atterrit-il (même fuseau horaire) ?`, [{ label: 'h', answer: Math.floor(t2 / 60) }, { label: 'min', answer: t2 % 60 }], `On passe minuit : ${hm(h, m)} + ${Math.floor(dur / 60)} h ${A.pad2(dur % 60)} = ${hm(Math.floor(t2 / 60), t2 % 60)} le lendemain.`, 'Après 24 h, on repart à 0 h.', { answerText: hm(Math.floor(t2 / 60), t2 % 60) });
      },
    },
    ML.lesson(
      [['Le film', 'Le film commence à 14 h 50 et dure 1 h 25. À quelle heure sortiras-tu du cinéma ?'], ['Le trajet', 'Tu pars à 8 h 40 et tu arrives à 10 h 15. Combien de temps a duré le voyage ?']],
      [['Ajouter une durée', '14 h 50 + 1 h = 15 h 50. Puis + 25 min : 15 h 50 + 10 min = 16 h, et encore 15 min : 16 h 15.'], ['Calculer une durée', 'De 8 h 40 à 9 h : 20 min. De 9 h à 10 h : 1 h. De 10 h à 10 h 15 : 15 min. Total : 1 h 35.'], ['Le piège', 'On ne pose pas 10,15 − 8,40 comme des nombres décimaux : une heure fait 60 minutes, pas 100.']],
      'Pour calculer les durées, les pilotes et les marins utilisent souvent l’heure « UTC », la même partout dans le monde, pour ne pas se tromper avec les fuseaux horaires.'
    )
  );

  // M4 : dates, calendrier, siècles
  const MOIS = [['janvier', 31], ['février', 28], ['mars', 31], ['avril', 30], ['mai', 31], ['juin', 30], ['juillet', 31], ['août', 31], ['septembre', 30], ['octobre', 31], ['novembre', 30], ['décembre', 31]];
  const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
  const romanS = (n) => ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'][n];
  ML.add(
    { code: 'M4', domain: 'M', title: 'Dates, calendrier, siècles', short: 'Dates et siècles', level: 'CE2', prereq: ['N1'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['mois', 'jour', 'semaines'] : tier === 2 ? ['jour', 'siecle', 'ecart', 'mois'] : ['siecle', 'ecart2', 'jour', 'age']);
        if (t === 'mois') {
          const i = R(0, 11);
          return ML.qn(ML.fp('M4', t, i), `Combien de jours y a-t-il en ${MOIS[i][0]} (année non bissextile) ?`, MOIS[i][1], `${MOIS[i][0][0].toUpperCase() + MOIS[i][0].slice(1)} a ${MOIS[i][1]} jours.`, 'Astuce des poings : les bosses des articulations sont les mois de 31 jours.');
        }
        if (t === 'jour') {
          const d = R(0, 6),
            k = tier === 1 ? R(1, 6) : R(8, 40);
          const right = JOURS[(d + k) % 7];
          return ML.qc(ML.fp('M4', t, d, k), `Aujourd’hui, c’est ${JOURS[d]}. Quel jour serons-nous dans ${k} jours ?`, right, JOURS.filter((j) => j !== right).sort(() => Math.random() - 0.5), `${k} = ${Math.floor(k / 7)} semaine${k >= 14 ? 's' : ''} et ${k % 7} jour${k % 7 > 1 ? 's' : ''}. Après ${JOURS[d]}, on avance de ${k % 7} : ${right}.`, 'Une semaine plus tard, c’est le même jour : enlève les semaines entières.');
        }
        if (t === 'semaines') {
          const w = R(2, 9);
          return ML.qn(ML.fp('M4', t, w), `Combien de jours font ${w} semaines ?`, 7 * w, `${w} × 7 = ${7 * w} jours.`, 'Une semaine = 7 jours.');
        }
        if (t === 'siecle') {
          const y = tier === 2 ? R(1001, 2025) : R(101, 2099);
          const s = Math.ceil(y / 100);
          return ML.qn(ML.fp('M4', t, y), `En quel siècle se trouve l’année ${y} ? (écris le numéro)`, s, `Le ${romanS(s)}e siècle va de ${(s - 1) * 100 + 1} à ${s * 100}. L’année ${y} est au ${romanS(s)}e siècle.`, 'Le siècle, c’est le nombre de centaines + 1 (sauf pour les années qui finissent par 00).', { diagnose: (r) => (num(r) === Math.floor(y / 100) ? { key: 'siecle-moins-un', msg: `Le 1er siècle va de l’an 1 à l’an 100. Donc ${y} est au siècle « centaines + 1 ».` } : null) });
        }
        if (t === 'ecart' || t === 'ecart2') {
          const i = R(0, 11);
          const a = R(1, MOIS[i][1] - 5),
            b = t === 'ecart' ? R(a + 2, MOIS[i][1]) : R(1, 20);
          if (t === 'ecart') return ML.qn(ML.fp('M4', t, i, a, b), `Combien de jours y a-t-il du ${a} au ${b} ${MOIS[i][0]} (le ${a} non compris) ?`, b - a, `${b} − ${a} = ${b - a} jours.`, 'Soustrais les deux dates.');
          const j = (i + 1) % 12;
          const n = MOIS[i][1] - a + b;
          return ML.qn(ML.fp('M4', t, i, a, b), `Combien de jours du ${a} ${MOIS[i][0]} au ${b} ${MOIS[j][0]} (le ${a} non compris) ?`, n, `Du ${a} au ${MOIS[i][1]} ${MOIS[i][0]} : ${MOIS[i][1] - a} jours, puis ${b} jours : ${n}.`, `${MOIS[i][0][0].toUpperCase() + MOIS[i][0].slice(1)} a ${MOIS[i][1]} jours.`);
        }
        const by = R(1940, 2015),
          y = R(by + 5, 2030);
        return ML.qn(ML.fp('M4', t, by, y), `Une personne est née en ${by}. Quel âge aura-t-elle à son anniversaire en ${y} ?`, y - by, `${y} − ${by} = ${y - by} ans.`, 'Soustrais les années.');
      },
      defi() {
        const y = pick([1900, 2000, 2024, 2025, 2100, 1996, 2023, 2400]);
        const bis = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
        return ML.vf(ML.fp('M4d', y), `L’année ${y} est bissextile (février a 29 jours).`, bis, `${bis ? 'Vrai' : 'Faux'} : une année est bissextile si elle est divisible par 4, sauf les années en 00 qui doivent être divisibles par 400. ${y} ${bis ? 'l’est' : 'ne l’est pas'}.`, 'Divisible par 4 ? Et si elle finit par 00, divisible par 400 ?');
      },
    },
    ML.lesson(
      [['Ton anniversaire', 'Dans combien de jours est ton anniversaire ? Pour le savoir, il faut connaître le calendrier.'], ['Les châteaux forts', 'On dit que les châteaux forts datent du Moyen Âge, du XIe au XVe siècle. C’est quelles années ?']],
      [['Le calendrier', '1 an = 12 mois = 365 jours (366 les années bissextiles). 1 semaine = 7 jours.'], ['Les mois', 'Mois de 31 jours : janvier, mars, mai, juillet, août, octobre, décembre. Février a 28 ou 29 jours. Les autres, 30.'], ['Les siècles', 'Un siècle = 100 ans. Le XXIe siècle va de 2001 à 2100. Pour 1789 : 17 centaines + 1 = XVIIIe siècle.']],
      'Une année dure en réalité environ 365 jours et 6 heures. Tous les 4 ans, ces 6 heures font un jour entier : c’est le 29 février des années bissextiles. Jules César a inventé ce système il y a plus de 2 000 ans.'
    )
  );

  // Fabrique de conversions (M6, M7, M8, M9)
  const convGen = (code, units, ctxUnits) => ({
    main(tier) {
      const t = pick(tier === 1 ? ['simple', 'simple', 'unite'] : tier === 2 ? ['simple', 'mixte', 'unite', 'versgrand'] : ['mixte', 'versgrand', 'compare', 'simple']);
      // units : liste [nom, valeur en plus petite unité]
      if (t === 'unite') {
        const [obj, right, wrongs] = pick(ctxUnits);
        return ML.qc(ML.fp(code, t, obj), `Quelle unité choisir ? ${obj}`, right, wrongs, `On dit : ${obj.replace('…', right)}.`, 'Imagine l’objet : est-il tout petit, moyen ou très grand ?');
      }
      const i = R(0, units.length - 2);
      const j = tier === 1 ? i + 1 : R(i + 1, Math.min(units.length - 1, i + 2));
      const [bigN, bigV] = units[j],
        [smN, smV] = units[i];
      const ratio = bigV / smV;
      if (t === 'simple') {
        const k = R(2, tier === 1 ? 9 : 25);
        return ML.qn(ML.fp(code, t, bigN, smN, k), `${k} ${bigN} = ? ${smN}`, k * ratio, `1 ${bigN} = ${f(ratio)} ${smN}, donc ${k} ${bigN} = ${f(k * ratio)} ${smN}.`, `1 ${bigN} = ${f(ratio)} ${smN}.`, { unit: smN, diagnose: (r) => (num(r) === k * ratio * 10 || num(r) === (k * ratio) / 10 ? { key: 'zeros', msg: `Vérifie : 1 ${bigN} = ${f(ratio)} ${smN}. Utilise un tableau de conversion.` } : null) });
      }
      if (t === 'versgrand') {
        const k = R(2, 30);
        return ML.qn(ML.fp(code, t, bigN, smN, k), `${f(k * ratio)} ${smN} = ? ${bigN}`, k, `${f(ratio)} ${smN} = 1 ${bigN}, donc ${f(k * ratio)} ${smN} = ${k} ${bigN}.`, `Combien de fois ${f(ratio)} dans ${f(k * ratio)} ?`, { unit: bigN });
      }
      if (t === 'mixte') {
        const a = R(1, 9),
          b = R(1, ratio - 1);
        const tot = a * ratio + b;
        return ML.qm(ML.fp(code, t, bigN, smN, a, b), `${f(tot)} ${smN} = ? ${bigN} ? ${smN}`, [{ label: bigN, answer: a }, { label: smN, answer: b }], `${f(tot)} = ${a} × ${f(ratio)} + ${b}, donc ${a} ${bigN} ${b} ${smN}.`, `Combien de fois ${f(ratio)} ${smN} dans ${f(tot)} ${smN} ?`);
      }
      const a = R(2, 9),
        b = a * ratio + pick([-1, 1]) * R(1, Math.max(1, ratio / 10));
      const right = a * ratio > b ? `${a} ${bigN}` : `${f(b)} ${smN}`;
      return ML.qc(ML.fp(code, t, a, b, bigN), `Qu’est-ce qui est le plus grand : ${a} ${bigN} ou ${f(b)} ${smN} ?`, right, [right === `${a} ${bigN}` ? `${f(b)} ${smN}` : `${a} ${bigN}`, 'C’est pareil'], `${a} ${bigN} = ${f(a * ratio)} ${smN}, à comparer avec ${f(b)} ${smN}. Le plus grand : ${right}.`, 'Convertis dans la même unité.');
    },
    defi() {
      const [a, b, c] = [units[0], units[1], units[units.length - 1]];
      const x = R(1, 9),
        y = R(1, 9),
        z = R(1, 9);
      const tot = x * c[1] + y * b[1] + z * a[1];
      return ML.qn(ML.fp(code + 'd', x, y, z), `${x} ${c[0]} + ${y} ${b[0]} + ${z} ${a[0]} = ? ${a[0]}`, tot / a[1], `${x} ${c[0]} = ${f((x * c[1]) / a[1])} ${a[0]}, ${y} ${b[0]} = ${f((y * b[1]) / a[1])} ${a[0]}, total ${f(tot / a[1])} ${a[0]}.`, `Convertis tout en ${a[0]}.`, { unit: a[0] });
    },
  });
  ML.add(
    { code: 'M6', domain: 'M', title: 'Longueurs (mm, cm, m, km) et conversions', short: 'Longueurs', level: 'CE2', prereq: ['N3'] },
    convGen('M6', [['mm', 1], ['cm', 10], ['dm', 100], ['m', 1000], ['km', 1000000]].filter((u) => u[0] !== 'dm'), [['Une fourmi mesure 5 …', 'mm', ['cm', 'm', 'km']], ['Un crayon mesure 15 …', 'cm', ['mm', 'm', 'km']], ['La distance Paris-Lyon est de 470 …', 'km', ['m', 'cm', 'mm']], ['Une porte mesure 2 … de haut', 'm', ['cm', 'km', 'mm']], ['Ton pouce mesure 2 … de large', 'cm', ['m', 'km', 'mm']]]),
    ML.lesson(
      [['La course', 'Un marathon fait 42 km. Combien de mètres ?'], ['Ta taille', 'Tu mesures environ 1 m 30. Combien de centimètres ?']],
      [['Les unités', 'Du plus petit au plus grand : millimètre (mm), centimètre (cm), mètre (m), kilomètre (km).'], ['Les égalités', '1 cm = 10 mm. 1 m = 100 cm. 1 km = 1 000 m.'], ['Convertir', '3 m = 300 cm. 250 cm = 2 m 50 cm. Vers une plus petite unité, le nombre devient plus grand.']],
      'Le mètre a été défini en 1791 pendant la Révolution française : c’était un dix-millionième de la distance entre le pôle Nord et l’équateur. Des savants ont mesuré pendant 7 ans le méridien entre Dunkerque et Barcelone pour le calculer !'
    )
  );
  ML.add(
    { code: 'M7', domain: 'M', title: 'Masses (g, kg, t)', short: 'Masses', level: 'CE2', prereq: ['M6'] },
    convGen('M7', [['g', 1], ['kg', 1000], ['t', 1000000]], [['Une pomme pèse 150 …', 'g', ['kg', 't']], ['Un éléphant pèse 5 …', 't', ['kg', 'g']], ['Un sac de farine pèse 1 …', 'kg', ['g', 't']], ['Un chat pèse 4 …', 'kg', ['g', 't']], ['Une feuille de papier pèse 5 …', 'g', ['kg', 't']]]),
    ML.lesson(
      [['La balance', 'Un paquet de pâtes : 500 g. Un sac de pommes de terre : 2 kg. Lequel est le plus lourd ?'], ['Le camion', 'Un camion peut porter 12 tonnes. Combien de kilos ?']],
      [['Les unités', 'Le gramme (g) pour les petites choses, le kilogramme (kg) pour nous, la tonne (t) pour les très lourdes.'], ['Les égalités', '1 kg = 1 000 g. 1 t = 1 000 kg.'], ['Convertir', '2 kg 300 g = 2 300 g. 4 500 kg = 4 t 500 kg.']],
      'Pendant plus de 100 ans, le kilogramme était défini par un vrai cylindre de métal gardé dans un coffre près de Paris. Depuis 2019, il est défini grâce à une constante de la physique, plus fiable qu’un objet.'
    )
  );
  ML.add(
    { code: 'M8', domain: 'M', title: 'Contenances (mL, cL, L)', short: 'Contenances', level: 'CM1', prereq: ['M6'] },
    convGen('M8', [['mL', 1], ['cL', 10], ['L', 1000]], [['Une cuillère contient 5 …', 'mL', ['L', 'cL']], ['Une baignoire contient 150 …', 'L', ['cL', 'mL']], ['Une canette contient 33 …', 'cL', ['L', 'mL']], ['Un seau contient 10 …', 'L', ['mL', 'cL']], ['Un verre contient 20 …', 'cL', ['L', 'mL']]]),
    ML.lesson(
      [['La bouteille', 'Une grande bouteille d’eau contient 1,5 L. Une canette, 33 cL. Laquelle contient le plus ?'], ['La recette', 'La recette demande 25 cL de lait. Ton verre doseur est en mL !']],
      [['Les unités', 'Le litre (L), le centilitre (cL), le millilitre (mL).'], ['Les égalités', '1 L = 100 cL = 1 000 mL. 1 cL = 10 mL.'], ['Convertir', '2 L = 200 cL. 350 cL = 3 L 50 cL.']],
      'Un litre, c’est exactement le volume d’un cube de 10 cm de côté. Et un litre d’eau pèse 1 kg : les unités de mesure ont été pensées pour se répondre entre elles.'
    )
  );
  // M9 : conversions avec des décimaux
  ML.add(
    { code: 'M9', domain: 'M', title: 'Conversions avec des décimaux', short: 'Conversions décimales', level: 'CM2', prereq: ['M6', 'F4'] },
    {
      main(tier) {
        const sets = [[['m', 'cm', 100], ['km', 'm', 1000], ['m', 'mm', 1000], ['cm', 'mm', 10]], [['kg', 'g', 1000], ['t', 'kg', 1000]], [['L', 'cL', 100], ['L', 'mL', 1000]]];
        const [big, sm, k] = pick(pick(sets));
        const kd = tier === 1 ? 1 : 2;
        const x = rd(R(11, tier === 3 ? 9999 : 99) / 10 ** kd);
        const down = tier === 3 ? A.chance(0.5) : A.chance(0.7);
        if (down) return ML.qn(ML.fp('M9', big, x), `${f(x)} ${big} = ? ${sm}`, rd(x * k), `1 ${big} = ${f(k)} ${sm}, donc ${f(x)} ${big} = ${f(x)} × ${f(k)} = ${f(rd(x * k))} ${sm}.`, `Multiplie par ${f(k)} : décale les chiffres de ${String(k).length - 1} rangs.`, { unit: sm, diagnose: (r) => (Math.abs(num(r) - x / k) < 1e-9 ? { key: 'sens', msg: 'On passe à une unité plus petite : le nombre doit devenir plus grand.' } : null) });
        const y = R(1, k * 3 - 1);
        return ML.qn(ML.fp('M9', 'up', sm, y), `${f(y)} ${sm} = ? ${big}`, rd(y / k), `${f(k)} ${sm} = 1 ${big}, donc ${f(y)} ${sm} = ${f(y)} ÷ ${f(k)} = ${f(rd(y / k))} ${big}.`, `Divise par ${f(k)}.`, { unit: big, diagnose: (r) => (Math.abs(num(r) - y * k) < 1e-9 ? { key: 'sens', msg: 'On passe à une unité plus grande : le nombre doit devenir plus petit.' } : null) });
      },
      defi() {
        const a = rd(R(11, 99) / 10),
          b = R(100, 900);
        return ML.qn(ML.fp('M9d', a, b), `Un sac pèse ${f(a)} kg. On ajoute ${b} g. Quelle est la nouvelle masse en kg ?`, rd(a + b / 1000), `${b} g = ${f(b / 1000)} kg ; ${f(a)} + ${f(b / 1000)} = ${f(rd(a + b / 1000))} kg.`, 'Mets les deux masses dans la même unité.', { unit: 'kg' });
      },
    },
    ML.lesson(
      [['La course', 'Tu as couru 2,5 km. Combien de mètres ?'], ['Le colis', 'Un colis de 1 250 g : combien de kilos ?']],
      [['Le tableau', 'Place le chiffre des unités dans la colonne de l’unité, puis lis dans l’autre colonne. 2,5 km : 2 sous km, 5 sous hm… donc 2 500 m.'], ['Multiplier ou diviser', 'Vers plus petit : on multiplie (2,5 km × 1 000 = 2 500 m). Vers plus grand : on divise (1 250 g ÷ 1 000 = 1,25 kg).'], ['Vérifier', 'Une unité plus petite donne un nombre plus grand, et inversement.']],
      'En 1999, une sonde spatiale de la NASA s’est écrasée sur Mars parce qu’une équipe calculait en unités anglaises et l’autre en unités métriques. Une erreur de conversion à 125 millions de dollars !'
    )
  );

  // M10 : périmètre
  const rectSVG = (w, h, lw, lh, unit = 'cm') => {
    const S = 220 / Math.max(w, h);
    const W = w * S,
      H = h * S;
    return `<svg viewBox="-40 -30 ${W + 80} ${H + 60}" width="${Math.min(300, W + 80)}" role="img" aria-label="rectangle"><rect x="0" y="0" width="${W}" height="${H}" fill="color-mix(in srgb,var(--mes) 15%,transparent)" stroke="currentColor" stroke-width="3"/><text x="${W / 2}" y="-8" text-anchor="middle" font-size="16" font-weight="700" fill="currentColor">${lw} ${unit}</text><text x="${W + 8}" y="${H / 2 + 5}" font-size="16" font-weight="700" fill="currentColor">${lh} ${unit}</text></svg>`;
  };
  ML.add(
    { code: 'M10', domain: 'M', title: 'Périmètre', short: 'Périmètre', level: 'CM1', prereq: ['M6', 'C2'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['rect', 'carre', 'poly'] : tier === 2 ? ['rect', 'carre', 'poly', 'convert'] : ['cote', 'rect', 'convert', 'cote2']);
        if (t === 'rect') {
          const w = R(3, tier === 1 ? 12 : 40),
            h = R(2, w - 1);
          return ML.qn(ML.fp('M10', t, w, h), 'Quel est le périmètre de ce rectangle ?', 2 * (w + h), `(${w} + ${h}) × 2 = ${2 * (w + h)} cm.`, 'Le périmètre, c’est le tour : additionne les 4 côtés.', { unit: 'cm', visual: rectSVG(w, h, w, h), diagnose: (r) => (num(r) === w + h ? { key: 'deux-cotes', msg: 'Tu n’as compté que deux côtés : un rectangle en a quatre !' } : num(r) === w * h ? { key: 'aire', msg: 'Ça, c’est l’aire (la surface). Le périmètre, c’est la longueur du tour.' } : null) });
        }
        if (t === 'carre') {
          const c = R(2, tier === 1 ? 12 : 45);
          return ML.qn(ML.fp('M10', t, c), `Un carré a des côtés de ${c} cm. Quel est son périmètre ?`, 4 * c, `4 × ${c} = ${4 * c} cm.`, 'Un carré a 4 côtés égaux.', { unit: 'cm', visual: rectSVG(1, 1, c, c) });
        }
        if (t === 'poly') {
          const n = R(3, 6);
          const cs = Array.from({ length: n }, () => R(2, 15));
          const names = { 3: 'triangle', 4: 'quadrilatère', 5: 'pentagone', 6: 'hexagone' };
          return ML.qn(ML.fp('M10', t, ...cs), `Un ${names[n]} a des côtés de ${cs.join(' cm, ')} cm. Quel est son périmètre ?`, cs.reduce((a, b) => a + b, 0), `${cs.join(' + ')} = ${cs.reduce((a, b) => a + b, 0)} cm.`, 'Additionne tous les côtés.', { unit: 'cm' });
        }
        if (t === 'convert') {
          const w = R(1, 5),
            h = R(20, 90);
          return ML.qn(ML.fp('M10', t, w, h), `Un rectangle mesure ${w} m de long et ${h} cm de large. Quel est son périmètre en cm ?`, 2 * (w * 100 + h), `${w} m = ${w * 100} cm ; (${w * 100} + ${h}) × 2 = ${2 * (w * 100 + h)} cm.`, 'Mets les deux longueurs dans la même unité d’abord.', { unit: 'cm', diagnose: (r) => (num(r) === 2 * (w + h) ? { key: 'unites', msg: `Les longueurs ne sont pas dans la même unité : ${w} m = ${w * 100} cm.` } : null) });
        }
        if (t === 'cote') {
          const c = R(3, 40);
          return ML.qn(ML.fp('M10', t, c), `Le périmètre d’un carré est ${4 * c} cm. Combien mesure un côté ?`, c, `${4 * c} ÷ 4 = ${c} cm.`, 'Le tour est fait de 4 côtés égaux.', { unit: 'cm' });
        }
        const w = R(5, 30),
          h = R(2, w - 1);
        return ML.qn(ML.fp('M10', t, w, h), `Un rectangle a un périmètre de ${2 * (w + h)} cm et une longueur de ${w} cm. Quelle est sa largeur ?`, h, `Demi-périmètre : ${w + h} cm ; ${w + h} − ${w} = ${h} cm.`, 'Le demi-périmètre = longueur + largeur.', { unit: 'cm' });
      },
      defi() {
        const a = R(2, 9),
          k = R(2, 6);
        return ML.qn(ML.fp('M10d', a, k), `On colle côte à côte ${k} carrés de ${a} cm de côté, en ligne. Quel est le périmètre de la grande figure ?`, 2 * (k * a + a), `On obtient un rectangle de ${k * a} cm sur ${a} cm : (${k * a} + ${a}) × 2 = ${2 * (k * a + a)} cm.`, 'Dessine la figure : les côtés collés ne font plus partie du tour.', { unit: 'cm' });
      },
    },
    ML.lesson(
      [['La clôture', 'Pour clôturer un jardin rectangulaire de 12 m sur 8 m, combien de mètres de grillage faut-il ?'], ['Le tour du stade', 'Quand tu fais le tour d’un stade, tu parcours son périmètre.']],
      [['Le tour', 'Le périmètre d’une figure, c’est la longueur de son contour.'], ['Le rectangle', 'Périmètre = (longueur + largeur) × 2. Pour 12 m sur 8 m : (12 + 8) × 2 = 40 m.', rectSVG(12, 8, 12, 8, 'm')], ['Le carré', 'Périmètre = côté × 4. Un carré de 5 cm : 20 cm.']],
      'Deux figures peuvent avoir le même périmètre et des aires très différentes : un rectangle de 9 sur 1 et un carré de 5 sur 5 ont le même tour (20), mais le carré est presque 3 fois plus grand à l’intérieur !'
    )
  );

  // M11 : aire
  const gridRect = (w, h) => {
    const s = Math.min(26, 260 / Math.max(w, h));
    let d = '';
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) d += `<rect x="${i * s}" y="${j * s}" width="${s}" height="${s}" fill="color-mix(in srgb,var(--mes) 22%,transparent)" stroke="currentColor" stroke-width="1"/>`;
    return `<svg viewBox="-2 -2 ${w * s + 4} ${h * s + 4}" width="${w * s + 4}" role="img" aria-label="rectangle quadrillé">${d}</svg>`;
  };
  ML.add(
    { code: 'M11', domain: 'M', title: 'Aire : comparer, unités, rectangle, carré', short: 'Aire', level: 'CM2', prereq: ['M10', 'C7'] },
    {
      main(tier) {
        const t = pick(tier === 1 ? ['grille', 'rect'] : tier === 2 ? ['rect', 'carre', 'unite'] : ['cote', 'L', 'rect', 'unite']);
        if (t === 'grille') {
          const w = R(2, 8),
            h = R(2, 6);
          return ML.qn(ML.fp('M11', t, w, h), 'Combien de carreaux recouvrent ce rectangle ?', w * h, `${h} rangées de ${w} carreaux : ${w} × ${h} = ${w * h}.`, 'Compte une rangée, puis multiplie par le nombre de rangées.', { visual: gridRect(w, h) });
        }
        if (t === 'rect') {
          const w = R(3, tier === 1 ? 10 : 25),
            h = R(2, w);
          return ML.qn(ML.fp('M11', t, w, h), 'Quelle est l’aire de ce rectangle ?', w * h, `${w} × ${h} = ${w * h} cm².`, 'Aire du rectangle = longueur × largeur.', { unit: 'cm²', visual: rectSVG(w, h, w, h), diagnose: (r) => (num(r) === 2 * (w + h) ? { key: 'perimetre', msg: 'Ça, c’est le périmètre (le tour). L’aire, c’est la surface : longueur × largeur.' } : null) });
        }
        if (t === 'carre') {
          const c = R(2, 15);
          return ML.qn(ML.fp('M11', t, c), `Quelle est l’aire d’un carré de ${c} cm de côté ?`, c * c, `${c} × ${c} = ${c * c} cm².`, 'Aire du carré = côté × côté.', { unit: 'cm²', diagnose: (r) => (num(r) === 4 * c ? { key: 'perimetre', msg: 'Ça, c’est le périmètre. L’aire : côté × côté.' } : null) });
        }
        if (t === 'unite') {
          const [obj, right, wrongs] = pick([['La surface d’un timbre : 6 …', 'cm²', ['m²', 'km²']], ['La surface d’une chambre : 12 …', 'm²', ['cm²', 'km²']], ['La surface de la France : 550 000 …', 'km²', ['m²', 'cm²']], ['La surface d’une page de cahier : 500 …', 'cm²', ['m²', 'km²']]]);
          return ML.qc(ML.fp('M11', t, obj), `Quelle unité choisir ? ${obj}`, right, wrongs, `On dit : ${obj.replace('…', right)}.`, 'cm² : un petit carré d’1 cm de côté. m² : un carré d’1 m de côté.');
        }
        if (t === 'cote') {
          const w = R(3, 20),
            h = R(2, 15);
          return ML.qn(ML.fp('M11', t, w, h), `Un rectangle a une aire de ${w * h} cm² et une longueur de ${w} cm. Quelle est sa largeur ?`, h, `${w * h} ÷ ${w} = ${h} cm.`, 'Aire = longueur × largeur : cherche le nombre manquant.', { unit: 'cm' });
        }
        const a = R(4, 10),
          b = R(4, 10),
          c = R(1, a - 2),
          d = R(1, b - 2);
        return ML.qn(ML.fp('M11', t, a, b, c, d), `Un rectangle de ${a} cm sur ${b} cm a un coin découpé : un rectangle de ${c} cm sur ${d} cm. Quelle est l’aire de la figure qui reste ?`, a * b - c * d, `${a} × ${b} − ${c} × ${d} = ${a * b} − ${c * d} = ${a * b - c * d} cm².`, 'Calcule la grande aire, puis enlève le morceau découpé.', { unit: 'cm²' });
      },
      defi() {
        if (Math.random() < 0.5) {
          const c = R(2, 9),
            k = pick([2, 3, 4]);
          return ML.qn(ML.fp('M11d2', c, k), `Si on multiplie par ${k} le côté d’un carré de ${c} cm, son aire est multipliée par combien ?`, k * k, `Avant : ${c} × ${c} = ${c * c} cm². Après : ${k * c} × ${k * c} = ${k * k * c * c} cm², soit ${k * k} fois plus.`, 'Calcule l’aire avant et après, puis compare.');
        }
        const p = pick([12, 16, 20, 24, 28, 32, 36, 40]);
        const best = (p / 4) ** 2;
        return ML.qn(ML.fp('M11d', p), `Parmi tous les rectangles de périmètre ${p} cm (côtés entiers), quelle est la plus grande aire possible ?`, best, `Longueur + largeur = ${p / 2}. Le plus grand produit est ${p / 4} × ${p / 4} = ${best} cm² : c’est un carré !`, `Essaie 1 × ${p / 2 - 1}, 2 × ${p / 2 - 2}, 3 × ${p / 2 - 3}…`, { unit: 'cm²' });
      },
    },
    ML.lesson(
      [['La moquette', 'Pour poser de la moquette dans une chambre, faut-il connaître le tour ou la surface ?'], ['Les carreaux', 'Une terrasse est recouverte de carreaux carrés. Combien en faut-il ?', gridRect(6, 4)]],
      [['L’aire', 'L’aire, c’est la surface, ce qu’il y a à l’intérieur. On la mesure en carrés : cm², m², km².'], ['Le rectangle', 'Aire = longueur × largeur. Un rectangle de 6 cm sur 4 cm : 24 cm², soit 24 petits carrés.', gridRect(6, 4)], ['Le carré', 'Aire = côté × côté. Un carré de 5 cm : 25 cm².']],
      'Le m² se lit « mètre carré » parce qu’on multiplie des mètres par des mètres. C’est la même idée que 5 × 5 = 5², « 5 au carré », que tu verras au collège.'
    )
  );
})(typeof window !== 'undefined' ? window : globalThis);
