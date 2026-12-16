/* Module Culture générale : histoire, sciences, arts et inventions. Domaines, notions, générateurs de questions et leçons (premier lot : 12 notions, du CE2 au CM2). */
(function (g) {
  const A = g.A;
  const { R, pick, shuffle } = A;
  const esc = A.esc;
  const fp = (...p) => p.join('|');
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  /* ===================== Domaines, notions, programme complet ===================== */
  const domains = [
    { id: 'H', name: 'Histoire', color: '--calc' },
    { id: 'S', name: 'Sciences et nature', color: '--geo' },
    { id: 'D', name: 'Arts et inventions', color: '--frac' },
  ];
  const notions = [
    { code: 'CH1', domain: 'H', title: 'Se repérer dans le temps : siècles et frise', short: 'Siècles et frise', level: 'CE2', prereq: [] },
    { code: 'CH2', domain: 'H', title: 'Les grandes périodes de l’histoire', short: 'Les grandes périodes', level: 'CE2', prereq: ['CH1'] },
    { code: 'CS1', domain: 'S', title: 'Les animaux : classer le vivant', short: 'Classer les animaux', level: 'CE2', prereq: [] },
    { code: 'CS2', domain: 'S', title: 'Le corps humain et les cinq sens', short: 'Le corps humain', level: 'CE2', prereq: [] },
    { code: 'CS4', domain: 'S', title: 'L’eau : solide, liquide, gaz', short: 'Les états de l’eau', level: 'CE2', prereq: [] },
    { code: 'CH3', domain: 'H', title: 'La Préhistoire', short: 'La Préhistoire', level: 'CM1', prereq: ['CH2'] },
    { code: 'CH4', domain: 'H', title: 'L’Antiquité : les Gaulois et les Romains', short: 'Gaulois et Romains', level: 'CM1', prereq: ['CH3'] },
    { code: 'CH5', domain: 'H', title: 'Le Moyen Âge : châteaux, chevaliers et rois', short: 'Le Moyen Âge', level: 'CM1', prereq: ['CH4'] },
    { code: 'CS3', domain: 'S', title: 'Le Soleil, la Terre et les planètes', short: 'Le système solaire', level: 'CM1', prereq: [] },
    { code: 'CA1', domain: 'D', title: 'Monuments et chefs-d’œuvre du monde', short: 'Monuments et œuvres', level: 'CM1', prereq: [] },
    { code: 'CH6', domain: 'H', title: 'Des rois à la République : la Révolution française', short: 'La Révolution', level: 'CM2', prereq: ['CH5'] },
    { code: 'CA2', domain: 'D', title: 'Grandes inventions et inventeurs', short: 'Les inventions', level: 'CM2', prereq: ['CH1'] },
  ];
  // Le reste du programme (aperçu sur la carte, débloqué par vagues).
  const upcoming = {
    H: ['L’Égypte des pharaons', 'Les Grecs et les dieux de l’Olympe', 'Les grandes découvertes', 'Louis XIV et Versailles', 'Napoléon', 'La Première Guerre mondiale', 'La Seconde Guerre mondiale', 'Les symboles de la République'],
    S: ['Les plantes et les graines', 'Les chaînes alimentaires', 'Les dinosaures', 'Volcans et séismes', 'L’électricité', 'Bien manger, bien dormir', 'Le climat et les saisons'],
    D: ['Les contes et leurs auteurs', 'Les grands peintres', 'Les instruments de musique', 'Les fables de La Fontaine', 'L’aventure spatiale'],
  };
  const sub = A.subject('culture') || (A.SUBJECTS.push({ id: 'culture', name: 'Culture générale' }), A.subject('culture'));
  Object.assign(sub, { active: true, domains, notions, upcoming, tint: { bg: '#b5651d', sh: '#7f4512' } });

  // Badges de culture générale (ajoutés à la liste générale par app.js)
  const st = (p, c) => ((p.notions || {})[c] || {}).stars || 0;
  A.BADGES_EXTRA = (A.BADGES_EXTRA || []).concat([
    { id: 'historien', name: 'Historien', desc: 'Siècles et grandes périodes à 2 étoiles', test: (p) => st(p, 'CH1') >= 2 && st(p, 'CH2') >= 2 },
    { id: 'chevalier', name: 'Chevalier', desc: 'Le Moyen Âge à 2 étoiles', test: (p) => st(p, 'CH5') >= 2 },
    { id: 'naturaliste', name: 'Naturaliste', desc: 'Animaux, corps humain et eau réussis', test: (p) => st(p, 'CS1') >= 1 && st(p, 'CS2') >= 1 && st(p, 'CS4') >= 1 },
    { id: 'astronaute', name: 'Astronaute', desc: 'Le système solaire à 3 étoiles', test: (p) => st(p, 'CS3') >= 3 },
    { id: 'grand-curieux', name: 'Grand curieux', desc: '6 notions de culture générale réussies', test: (p) => notions.filter((n) => st(p, n.code) >= 1).length >= 6 },
  ]);

  /* ===================== Outils communs ===================== */
  function factQ(code, tag, f, o = {}) {
    const [text, good, bad, sol, hint] = f;
    const choices = shuffle([good, ...shuffle(bad.filter((b) => b !== good)).slice(0, (o.n || 4) - 1)]);
    return { form: 'qcm', fp: fp(code, tag, text), text, choices, answer: choices.indexOf(good), solution: sol || '', hint: hint || 'Élimine d’abord les réponses impossibles, puis repense à la leçon.', visual: o.visual };
  }
  const pickFact = (code, tag, bank, o = {}) => {
    const i = R(0, bank.length - 1);
    return factQ(code, tag + i, bank[i], o);
  };
  // QCM : une bonne réponse et des intrus tirés d'une liste (sans doublon)
  function choiceQ(code, tag, text, good, pool, sol, hint, o = {}) {
    const bad = shuffle([...new Set(pool)].filter((x) => x !== good)).slice(0, (o.n || 4) - 1);
    const choices = o.keepOrder ? pool.filter((x) => x === good || bad.includes(x)) : shuffle([good, ...bad]);
    return { form: 'qcm', fp: fp(code, tag, text), text, choices, answer: choices.indexOf(good), solution: sol, hint, visual: o.visual };
  }
  const numQ = (code, tag, text, answer, unit, sol, hint, o = {}) => ({ form: 'num', fp: fp(code, tag, text), text, answer, unit, solution: sol, hint, visual: o.visual, diagnose: o.diagnose });

  /* ===================== Dates et frise ===================== */
  const yr = (y) => (y < 0 ? `${-y} av. J.-C.` : String(y));
  const enYr = (y) => (y < 0 ? `en ${-y} avant J.-C.` : `en ${y}`);
  const siecle = (y) => Math.floor((y - 1) / 100) + 1;
  const sTxt = (n) => (n === 1 ? '1er siècle' : `${n}e siècle`);
  const ROM = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  const roman = (n) => ROM.reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v; } return s; }, '');
  const sRom = (n) => `${roman(n)}${n === 1 ? 'er' : 'e'} siècle`;

  // Événements datés (servent à la frise, aux siècles, aux périodes et aux inventions)
  const EVENTS = [
    ['la bataille d’Alésia', -52],
    ['le baptême de Clovis', 496],
    ['le sacre de Charlemagne', 800],
    ['Hugues Capet devient roi', 987],
    ['Jeanne d’Arc délivre Orléans', 1429],
    ['l’invention de l’imprimerie par Gutenberg', 1450],
    ['Christophe Colomb arrive en Amérique', 1492],
    ['la bataille de Marignan', 1515],
    ['Louis XIV devient roi', 1643],
    ['le premier vol en montgolfière', 1783],
    ['la prise de la Bastille', 1789],
    ['Napoléon devient empereur', 1804],
    ['l’abolition de l’esclavage en France', 1848],
    ['la construction de la tour Eiffel', 1889],
    ['le premier film des frères Lumière', 1895],
    ['la fin de la Première Guerre mondiale', 1918],
    ['la fin de la Seconde Guerre mondiale', 1945],
    ['le premier pas sur la Lune', 1969],
  ];

  const PERIODS = [
    { name: 'la Préhistoire', short: 'Préhistoire', col: '#d9b38c', start: null, end: -3000, endTxt: 'l’invention de l’écriture, vers 3000 av. J.-C.' },
    { name: 'l’Antiquité', short: 'Antiquité', col: '#f2d17a', start: -3000, end: 476, endTxt: 'la chute de l’Empire romain, en 476' },
    { name: 'le Moyen Âge', short: 'Moyen Âge', col: '#9ccf8f', start: 476, end: 1492, endTxt: 'l’arrivée de Christophe Colomb en Amérique, en 1492' },
    { name: 'les Temps modernes', short: 'Temps modernes', col: '#8fc3e6', start: 1492, end: 1789, endTxt: 'la Révolution française, en 1789' },
    { name: 'l’époque contemporaine', short: 'Époque contemporaine', col: '#c9a6e8', start: 1789, end: null, endTxt: 'aujourd’hui' },
  ];
  const periodOf = (y) => PERIODS.findIndex((p) => (p.start === null || y >= p.start) && (p.end === null || y < p.end));

  // Frise : les 5 périodes (largeurs égales, ce n'est pas à l'échelle) ; o.mark = [texte, année] pour placer un repère
  function friseSVG(o = {}) {
    const W = 600, x0 = 6, w = (W - 26) / 5;
    let s = `<svg viewBox="0 0 ${W} 150" role="img" aria-label="Frise chronologique">`;
    PERIODS.forEach((p, i) => {
      const x = x0 + i * w;
      s += `<rect x="${x}" y="60" width="${w}" height="44" fill="${p.col}" stroke="#fff" stroke-width="3" rx="6"/>`;
      s += `<text x="${x + w / 2}" y="${p.short.length > 12 ? 78 : 87}" text-anchor="middle" font-family="Nunito,system-ui,sans-serif" font-weight="800" font-size="${p.short.length > 12 ? 14 : 15}" fill="#1a2b30">${o.noNames ? String.fromCharCode(65 + i) : esc(p.short.length > 12 ? p.short.split(' ')[0] : p.short)}</text>`;
      if (!o.noNames && p.short.length > 12) s += `<text x="${x + w / 2}" y="96" text-anchor="middle" font-family="Nunito,system-ui,sans-serif" font-weight="800" font-size="14" fill="#1a2b30">${esc(p.short.split(' ').slice(1).join(' '))}</text>`;
      if (i) s += `<line x1="${x}" y1="56" x2="${x}" y2="112" stroke="#1a2b30" stroke-width="2"/><text x="${x}" y="130" text-anchor="middle" font-family="Nunito,system-ui,sans-serif" font-weight="700" font-size="14" fill="#1a2b30">${yr(p.start)}</text>`;
    });
    s += `<polygon points="${W - 2},82 ${W - 14},72 ${W - 14},92" fill="#1a2b30"/>`;
    if (o.mark) {
      const [txt, y] = o.mark;
      const i = periodOf(y), p = PERIODS[i];
      const a = p.start === null ? 0.6 : p.end === null ? Math.min(0.9, (y - p.start) / 260) : (y - p.start) / (p.end - p.start);
      const x = x0 + i * w + Math.max(0.12, Math.min(0.88, a)) * w;
      s += `<line x1="${x}" y1="30" x2="${x}" y2="62" stroke="#c0392b" stroke-width="3"/><circle cx="${x}" cy="62" r="6" fill="#c0392b" stroke="#fff" stroke-width="2"/>`;
      s += `<text x="${Math.max(80, Math.min(W - 80, x))}" y="22" text-anchor="middle" font-family="Nunito,system-ui,sans-serif" font-weight="800" font-size="15" fill="#c0392b">${esc(txt)}</text>`;
    }
    return s + '</svg>';
  }

  /* ===================== CH1 : siècles et frise ===================== */
  const CH1_FACTS = [
    ['Combien d’années y a-t-il dans un siècle ?', '100', ['10', '1 000', '50'], 'Un siècle, c’est 100 ans. Une décennie, 10 ans. Un millénaire, 1 000 ans.'],
    ['Combien d’années y a-t-il dans un millénaire ?', '1 000', ['100', '10', '10 000'], 'Un millénaire, c’est 1 000 ans, donc 10 siècles.'],
    ['Combien d’années y a-t-il dans une décennie ?', '10', ['100', '5', '12'], 'Une décennie, c’est 10 ans.'],
    ['Dans quel siècle vivons-nous ?', 'le 21e siècle', ['le 20e siècle', 'le 19e siècle', 'le 22e siècle'], 'Les années 2001 à 2100 forment le 21e siècle (XXIe). Les années 1900 appartiennent au 20e siècle.', 'Les années 1901 à 2000 forment le 20e siècle. Et après ?'],
    ['Sur une frise chronologique, où sont les événements les plus anciens ?', 'à gauche', ['à droite', 'en haut', 'au milieu'], 'Une frise se lit comme une phrase, de gauche à droite : du plus ancien au plus récent.'],
    ['Que veut dire « av. J.-C. » après une date ?', 'avant la naissance de Jésus-Christ', ['avant le Moyen Âge', 'après Jules César', 'avant les Gaulois'], 'On compte les années à partir de la naissance de Jésus-Christ. Avant elle, on compte à rebours : 52 av. J.-C., c’est 52 ans avant l’an 1.'],
    ['Comment écrit-on souvent les siècles ?', 'en chiffres romains', ['en lettres grecques', 'en chiffres arabes seulement', 'avec des points'], 'On écrit souvent les siècles en chiffres romains : le XVe siècle, le XXIe siècle.'],
    ['Que veut dire XIXe siècle ?', '19e siècle', ['9e siècle', '11e siècle', '21e siècle'], 'X = 10, IX = 9 : XIX = 19. C’est le 19e siècle, les années 1801 à 1900.', 'X vaut 10, I vaut 1, et un I placé avant le X retire 1.'],
    ['Que veut dire XVe siècle ?', '15e siècle', ['5e siècle', '14e siècle', '16e siècle'], 'X = 10, V = 5 : XV = 15. C’est le 15e siècle, les années 1401 à 1500.', 'X vaut 10, V vaut 5.'],
    ['L’an 2000 appartient à quel siècle ?', 'le 20e siècle', ['le 21e siècle', 'le 2e siècle', 'le 19e siècle'], 'Le 20e siècle va de 1901 à 2000 : l’an 2000 en est la dernière année. Le 21e siècle commence en 2001.', 'Un siècle se termine sur une année en « 00 ».'],
  ];
  function siecleQ(tier) {
    let y;
    if (tier === 1) y = pick([R(15, 20) * 100 + R(1, 99), R(11, 21) * 100 + R(10, 90)]);
    else if (tier === 2) y = R(5, 20) * 100 + R(1, 99);
    else y = A.chance(0.4) ? R(10, 20) * 100 : R(2, 20) * 100 + R(1, 99);
    if (y > 2026) y = 2020 + R(0, 5);
    const s = siecle(y);
    const pool = [s - 1, s, s + 1, s + 2, s - 2].filter((x) => x >= 1 && x <= 22);
    const good = sTxt(s);
    const q = choiceQ('CH1', 'siecle', `À quel siècle appartient l’année ${y} ?`, good, [...new Set(pool)].map(sTxt), `${y} est dans le ${sTxt(s)} (${sRom(s)}), qui va de ${(s - 1) * 100 + 1} à ${s * 100}.`, 'Astuce : prends les centaines et ajoute 1. Mais attention : une année en « 00 » termine son siècle.');
    q.diagnose = (r) => (q.choices[r] === sTxt(Math.floor(y / 100)) && y % 100 ? { key: 'siecle-1', msg: `Il faut ajouter 1 aux centaines : les années 1 à 100 forment le 1er siècle, donc ${y} est dans le ${good}.` } : null);
    return q;
  }
  function firstQ(code, tier, bank = EVENTS, inv = false) {
    const gap = tier === 1 ? 150 : tier === 2 ? 60 : 15;
    let ev;
    for (let k = 0; k < 50; k++) {
      ev = shuffle(bank).slice(0, tier === 1 ? 3 : 4);
      const ys = ev.map((e) => e[1]).sort((a, b) => a - b);
      if (ys.every((y, i) => !i || y - ys[i - 1] >= gap)) break;
    }
    const recent = A.chance(0.3);
    const good = ev.reduce((a, b) => ((recent ? b[1] > a[1] : b[1] < a[1]) ? b : a));
    const sorted = ev.slice().sort((a, b) => a[1] - b[1]);
    const choices = shuffle(ev.map((e) => e[0]));
    return { form: 'qcm', fp: fp(code, 'ordre', recent, ev.map((e) => e[0]).sort().join()), text: inv ? (recent ? 'Quelle invention est la plus récente ?' : 'Quelle invention est la plus ancienne ?') : recent ? 'Quel événement est le plus récent ?' : 'Quel événement s’est passé en premier ?', choices, answer: choices.indexOf(good[0]), solution: 'Dans l’ordre : ' + sorted.map((e) => `${e[0]} (${yr(e[1])})`).join(', ') + '.', hint: recent ? 'Le plus récent est le plus proche d’aujourd’hui : il serait tout à droite sur la frise.' : 'Le plus ancien serait tout à gauche sur la frise. Cherche les rois, les Gaulois, les chevaliers…' };
  }
  function ecartQ() {
    const [a, b] = shuffle(EVENTS.filter((e) => e[1] > 0)).slice(0, 2).sort((x, y) => x[1] - y[1]);
    if (a[1] === b[1]) return ecartQ();
    return numQ('CH1', 'ecart', `${cap(a[0])} a eu lieu en ${a[1]} et ${b[0]} en ${b[1]}. Combien d’années les séparent ?`, b[1] - a[1], 'ans', `${b[1]} − ${a[1]} = ${b[1] - a[1]} ans.`, 'Pour trouver un écart entre deux dates, on fait une soustraction : la plus grande moins la plus petite.', {
      diagnose: (r) => (A.num(r) === a[1] + b[1] ? { key: 'ecart-add', msg: 'Il ne faut pas additionner les dates : l’écart se calcule par une soustraction.' } : null),
    });
  }
  A.GEN.CH1 = {
    main(tier) {
      const r = Math.random();
      if (r < 0.4) return siecleQ(tier);
      if (r < 0.65) return firstQ('CH1', tier);
      if (tier === 3 && r < 0.8) return ecartQ();
      return pickFact('CH1', 'f', tier === 1 ? CH1_FACTS.slice(0, 6) : CH1_FACTS);
    },
    defi() {
      const r = Math.random();
      if (r < 0.35) return siecleQ(3);
      if (r < 0.65) return ecartQ();
      return pickFact('CH1', 'f', CH1_FACTS.slice(6));
    },
  };

  /* ===================== CH2 : les grandes périodes ===================== */
  const PERIOD_THINGS = [
    ['les peintures de la grotte de Lascaux', 0], ['les chasseurs de mammouths', 0], ['les premiers outils en pierre taillée', 0], ['les menhirs de Carnac', 0],
    ['les pyramides d’Égypte', 1], ['les Gaulois et Vercingétorix', 1], ['Jules César', 1], ['les premiers Jeux olympiques en Grèce', 1], ['le Colisée de Rome', 1],
    ['les châteaux forts', 2], ['les chevaliers en armure', 2], ['Charlemagne', 2], ['Jeanne d’Arc', 2], ['la construction de Notre-Dame de Paris', 2],
    ['Louis XIV et le château de Versailles', 3], ['Léonard de Vinci et la Joconde', 3], ['le roi François Ier', 3],
    ['la tour Eiffel', 4], ['les premiers avions', 4], ['les premiers pas sur la Lune', 4], ['internet et les téléphones portables', 4], ['les trains à vapeur', 4],
  ];
  const CH2_FACTS = [
    ['Quelle période vient en premier ?', 'la Préhistoire', ['l’Antiquité', 'le Moyen Âge', 'l’époque contemporaine'], 'La Préhistoire est la plus longue et la plus ancienne des périodes : elle commence avec les premiers humains.'],
    ['Quelle invention marque la fin de la Préhistoire ?', 'l’écriture', ['le feu', 'la roue', 'l’imprimerie'], 'Vers 3000 av. J.-C., les hommes inventent l’écriture : c’est le début de l’Antiquité, et de l’« Histoire ».'],
    ['Dans quelle période vivons-nous ?', 'l’époque contemporaine', ['les Temps modernes', 'le Moyen Âge', 'l’Antiquité'], 'L’époque contemporaine a commencé avec la Révolution française, en 1789, et continue aujourd’hui.'],
    ['Quel événement commence l’époque contemporaine ?', 'la Révolution française', ['la chute de l’Empire romain', 'l’invention de l’écriture', 'l’arrivée de Colomb en Amérique'], 'En 1789, la Révolution française change le pays : on entre dans l’époque contemporaine.'],
    ['Combien de grandes périodes compte-t-on en histoire ?', '5', ['3', '4', '10'], 'Préhistoire, Antiquité, Moyen Âge, Temps modernes, époque contemporaine : 5 périodes.'],
    ['Quelle période est la plus longue ?', 'la Préhistoire', ['le Moyen Âge', 'l’Antiquité', 'l’époque contemporaine'], 'La Préhistoire a duré des centaines de milliers d’années ! Les autres périodes durent quelques siècles ou milliers d’années.'],
    ['Quelle période se trouve entre l’Antiquité et les Temps modernes ?', 'le Moyen Âge', ['la Préhistoire', 'l’époque contemporaine', 'la Renaissance des Gaulois'], 'Le Moyen Âge est « l’âge du milieu », entre l’Antiquité et les Temps modernes : de 476 à 1492.'],
    ['En quelle année commence le Moyen Âge ?', '476', ['1492', '1789', '52 av. J.-C.'], 'En 476, l’Empire romain d’Occident s’effondre : c’est la fin de l’Antiquité et le début du Moyen Âge.', 'Elle suit la chute de l’Empire romain.'],
    ['Quel événement termine le Moyen Âge ?', 'Christophe Colomb arrive en Amérique', ['la prise de la Bastille', 'l’invention de l’écriture', 'la tour Eiffel est construite'], 'En 1492, Christophe Colomb atteint l’Amérique : les historiens en font la fin du Moyen Âge.'],
  ];
  function periodThingQ(tier) {
    const [t, i] = pick(PERIOD_THINGS);
    return choiceQ('CH2', 'chose', `${cap(t)} : à quelle période ?`, PERIODS[i].name, PERIODS.map((p) => p.name), `${cap(t)} : ${PERIODS[i].name}.`, 'Pense à la frise : la Préhistoire, puis l’Antiquité, le Moyen Âge, les Temps modernes et aujourd’hui.', { keepOrder: true, n: tier === 1 ? 3 : 4 });
  }
  function periodYearQ(tier) {
    const e = pick(EVENTS);
    const i = periodOf(e[1]);
    return choiceQ('CH2', 'date', `${cap(e[0])} (${yr(e[1])}) : dans quelle période ?`, PERIODS[i].name, PERIODS.map((p) => p.name), `${yr(e[1])} est dans ${PERIODS[i].name}${PERIODS[i].start !== null ? `, qui commence en ${yr(PERIODS[i].start)}` : ''}.`, 'Repères : 476 début du Moyen Âge, 1492 début des Temps modernes, 1789 début de l’époque contemporaine.', { keepOrder: true, n: tier === 3 ? 5 : 4, visual: tier === 1 ? friseSVG() : undefined });
  }
  function nextPeriodQ() {
    const i = R(0, 3);
    const after = A.chance(0.5) || i === 0;
    const k = after ? i : i + 1;
    const good = after ? PERIODS[i + 1].name : PERIODS[i].name;
    return choiceQ('CH2', 'suite', after ? `Quelle période vient juste après ${PERIODS[k].name} ?` : `Quelle période vient juste avant ${PERIODS[k].name} ?`, good, PERIODS.filter((_, j) => j !== k).map((p) => p.name), 'L’ordre : ' + PERIODS.map((p) => p.short).join(', ') + '.', 'Récite l’ordre des périodes, de la plus ancienne à la plus récente.', { keepOrder: true });
  }
  A.GEN.CH2 = {
    main(tier) {
      const r = Math.random();
      if (r < 0.4) return periodThingQ(tier);
      if (tier >= 2 && r < 0.6) return periodYearQ(tier);
      if (r < 0.75) return nextPeriodQ();
      return pickFact('CH2', 'f', tier === 1 ? CH2_FACTS.slice(0, 5) : CH2_FACTS);
    },
    defi() {
      const r = Math.random();
      if (r < 0.5) return periodYearQ(3);
      return pickFact('CH2', 'f', CH2_FACTS.slice(5));
    },
  };

  /* ===================== CH3 : la Préhistoire ===================== */
  const CH3_FACTS = [
    ['Comment se nourrissaient les premiers hommes ?', 'ils chassaient, pêchaient et cueillaient', ['ils allaient au marché', 'ils cultivaient du maïs', 'ils élevaient des poules en ville'], 'Les premiers hommes étaient chasseurs-cueilleurs : ils chassaient, pêchaient et ramassaient fruits, racines et baies.'],
    ['Pourquoi les hommes de la Préhistoire étaient-ils souvent nomades ?', 'ils suivaient les animaux qu’ils chassaient', ['ils aimaient les vacances', 'leurs maisons tombaient', 'les rois les chassaient'], 'Les nomades se déplacent sans cesse, pour suivre les troupeaux de rennes, de bisons et de chevaux.'],
    ['Quelle grande découverte a changé la vie des hommes il y a plus de 400 000 ans ?', 'la maîtrise du feu', ['l’électricité', 'l’écriture', 'la roue'], 'Le feu permet de se chauffer, de s’éclairer, de cuire la viande et d’éloigner les bêtes sauvages.'],
    ['Avec quoi fabriquaient-ils leurs outils ?', 'de la pierre taillée, des os et du bois', ['du plastique', 'de l’acier', 'du verre'], 'Le silex, une pierre très dure, était taillé pour faire des bifaces, des pointes de flèches, des grattoirs.'],
    ['Que trouve-t-on sur les murs de la grotte de Lascaux ?', 'des peintures d’animaux', ['des tableaux de rois', 'des cartes du monde', 'des lettres de l’alphabet'], 'À Lascaux, en Dordogne, des artistes ont peint chevaux, taureaux et cerfs il y a environ 18 000 ans.'],
    ['Avec quoi les hommes préhistoriques peignaient-ils ?', 'des terres colorées, du charbon de bois', ['des feutres', 'de la peinture en tube', 'de l’encre de stylo'], 'Ils écrasaient des terres colorées (ocre) et du charbon, puis soufflaient ou étalaient la couleur avec les doigts.'],
    ['Quel animal disparu chassaient les hommes de la Préhistoire ?', 'le mammouth', ['le tyrannosaure', 'le dragon', 'le diplodocus'], 'Les hommes ont chassé le mammouth laineux. Mais pas les dinosaures : ils avaient disparu 65 millions d’années avant !', 'Attention : les dinosaures ont disparu bien avant l’arrivée des hommes.'],
    ['Les hommes de la Préhistoire ont-ils vu des dinosaures ?', 'non, les dinosaures avaient disparu depuis longtemps', ['oui, ils les chassaient', 'oui, ils les élevaient', 'oui, mais seulement les petits'], 'Les dinosaures ont disparu il y a 66 millions d’années, et les premiers humains sont apparus il y a environ 3 millions d’années.'],
    ['Qu’est-ce qui change au Néolithique, il y a environ 10 000 ans ?', 'les hommes deviennent agriculteurs et éleveurs', ['les hommes inventent la voiture', 'les hommes construisent des châteaux', 'les hommes apprennent à écrire'], 'Au Néolithique, les hommes cultivent des céréales, élèvent des animaux et construisent des villages : ils deviennent sédentaires.'],
    ['Un homme sédentaire, c’est un homme qui…', 'vit toujours au même endroit', ['se déplace tout le temps', 'vit sous l’eau', 'ne mange que des plantes'], 'Les agriculteurs restent près de leurs champs : ils construisent des maisons et des villages. Le contraire, c’est nomade.'],
    ['Que sont les menhirs ?', 'de grandes pierres dressées', ['des maisons en bois', 'des outils de chasse', 'des bateaux'], 'Les menhirs sont de grandes pierres plantées debout. À Carnac, en Bretagne, il y en a près de 3 000 alignés !'],
    ['Quel animal a été domestiqué en premier par l’homme ?', 'le chien', ['le chat', 'le cheval', 'la vache'], 'Le chien descend du loup : il a été apprivoisé il y a plus de 15 000 ans, pour aider à la chasse et garder le camp.'],
  ];
  A.GEN.CH3 = {
    main(tier) {
      return pickFact('CH3', 'f', tier === 1 ? CH3_FACTS.slice(0, 8) : CH3_FACTS);
    },
    defi() {
      return pickFact('CH3', 'f', CH3_FACTS.slice(6));
    },
  };

  /* ===================== CH4 : Gaulois et Romains ===================== */
  const CH4_FACTS = [
    ['Comment s’appelait la France à l’époque des Gaulois ?', 'la Gaule', ['la Francie', 'la Romanie', 'l’Hexagone'], 'Il y a plus de 2 000 ans, le territoire de la France s’appelait la Gaule, partagée entre de nombreux peuples.'],
    ['Qui était Vercingétorix ?', 'un chef gaulois', ['un empereur romain', 'un roi de France', 'un pharaon'], 'Vercingétorix, chef du peuple des Arvernes, a uni les Gaulois contre les Romains.'],
    ['Quel général romain a conquis la Gaule ?', 'Jules César', ['Charlemagne', 'Napoléon', 'Clovis'], 'Jules César a mené la guerre des Gaules pendant plusieurs années, de 58 à 51 av. J.-C.'],
    ['En quelle année a eu lieu la bataille d’Alésia ?', '52 av. J.-C.', ['52 après J.-C.', '1515', '800'], 'En 52 av. J.-C., Vercingétorix est assiégé à Alésia et doit se rendre à Jules César.', 'C’était avant la naissance de Jésus-Christ.'],
    ['Qui a gagné la bataille d’Alésia ?', 'les Romains', ['les Gaulois', 'les Vikings', 'les Grecs'], 'Les Romains de Jules César ont gagné. La Gaule devient romaine : on parle de Gaule romaine, ou gallo-romaine.'],
    ['Comment s’appelait Paris à l’époque gallo-romaine ?', 'Lutèce', ['Lugdunum', 'Rome', 'Alésia'], 'Paris s’appelait Lutèce. Lyon, elle, s’appelait Lugdunum et était la capitale des Gaules.'],
    ['Qu’est-ce que le pont du Gard ?', 'un aqueduc romain', ['un château fort', 'une église', 'un barrage moderne'], 'Le pont du Gard est un aqueduc : un pont qui transportait l’eau jusqu’à la ville de Nîmes. Il a près de 2 000 ans !'],
    ['À quoi servait un aqueduc ?', 'à transporter l’eau jusqu’aux villes', ['à faire passer les chars', 'à défendre la ville', 'à regarder les étoiles'], 'Les aqueducs amenaient l’eau des sources jusqu’aux fontaines et aux thermes des villes romaines.'],
    ['Que regardait-on dans les arènes romaines ?', 'des combats de gladiateurs', ['des matchs de football', 'des films', 'des courses de voitures'], 'Dans les arènes, comme à Nîmes ou au Colisée de Rome, les gladiateurs combattaient devant des milliers de spectateurs.'],
    ['Quelle langue parlaient les Romains ?', 'le latin', ['le grec', 'l’anglais', 'le gaulois'], 'Les Romains parlaient latin. Le français vient du latin : « aqua » a donné « eau », « mater » a donné « mère ».'],
    ['Les thermes romains, c’étaient…', 'des bains publics', ['des temples', 'des écoles', 'des prisons'], 'Aux thermes, on se lavait, on nageait, on se faisait masser et on discutait avec ses amis.'],
    ['Qui étaient les druides ?', 'les prêtres et les savants gaulois', ['les soldats romains', 'les rois gaulois', 'les esclaves'], 'Les druides connaissaient les plantes, les étoiles et les lois. Ils cueillaient le gui avec une faucille d’or.'],
    ['Quelle était la capitale de l’Empire romain ?', 'Rome', ['Paris', 'Athènes', 'Lutèce'], 'Rome, en Italie, était la capitale d’un immense empire autour de la mer Méditerranée.'],
    ['En quelle année se termine l’Antiquité, avec la chute de l’Empire romain ?', '476', ['1492', '52 av. J.-C.', '1789'], 'En 476, le dernier empereur romain d’Occident est renversé : c’est le début du Moyen Âge.'],
  ];
  A.GEN.CH4 = {
    main(tier) {
      return pickFact('CH4', 'f', tier === 1 ? CH4_FACTS.slice(0, 9) : CH4_FACTS);
    },
    defi() {
      return A.chance(0.3) ? firstQ('CH4', 3, EVENTS.filter((e) => e[1] < 1500)) : pickFact('CH4', 'f', CH4_FACTS.slice(5));
    },
  };

  /* ===================== CH5 : le Moyen Âge ===================== */
  const CASTLE = [
    ['le donjon', 200, 66, 'la plus haute tour, le dernier refuge du seigneur'],
    ['le pont-levis', 200, 222, 'le pont qu’on relève pour fermer l’entrée'],
    ['les douves', 318, 222, 'le fossé rempli d’eau autour du château'],
    ['le rempart', 262, 168, 'le haut mur épais qui entoure le château'],
    ['les créneaux', 126, 84, 'les dents en haut des murs, pour tirer à l’abri'],
    ['la tour', 64, 150, 'une tour d’angle, pour surveiller les murs'],
  ];
  // Château fort dessiné, avec des lettres sur ses parties (sel = indices des parties montrées)
  function castleSVG(sel) {
    const crenel = (x0, x1, y) => { let s = ''; for (let x = x0; x < x1 - 4; x += 16) s += `<rect x="${x}" y="${y}" width="10" height="12" fill="#c9b79c" stroke="#8c7a5e" stroke-width="1.5"/>`; return s; };
    let s = `<svg viewBox="0 0 400 260" role="img" aria-label="Château fort"><rect width="400" height="260" fill="#e3f2fb"/>`;
    s += `<rect y="196" width="400" height="64" fill="#a9d18e"/><rect y="208" width="400" height="28" fill="#6fb1e0"/>`;
    s += `<rect x="172" y="30" width="56" height="90" fill="#bfae92" stroke="#8c7a5e" stroke-width="2"/>${crenel(172, 230, 18)}<rect x="193" y="52" width="14" height="22" rx="7" fill="#4a3b2e"/>`;
    s += `<rect x="60" y="110" width="280" height="98" fill="#c9b79c" stroke="#8c7a5e" stroke-width="2"/>${crenel(92, 312, 98)}`;
    for (const x of [36, 314]) s += `<rect x="${x}" y="78" width="50" height="130" fill="#bfae92" stroke="#8c7a5e" stroke-width="2"/>${crenel(x, x + 52, 66)}<rect x="${x + 19}" y="${120}" width="12" height="20" rx="6" fill="#4a3b2e"/>`;
    s += `<path d="M180 208 V176 a20 20 0 0 1 40 0 V208 Z" fill="#3b2c22"/><polygon points="180,208 220,208 226,236 174,236" fill="#8b5a2b" stroke="#5e3a1a" stroke-width="2"/>`;
    s += `<line x1="182" y1="176" x2="176" y2="234" stroke="#333" stroke-width="1.5"/><line x1="218" y1="176" x2="224" y2="234" stroke="#333" stroke-width="1.5"/>`;
    sel.forEach((k, i) => {
      const [, x, y] = CASTLE[k];
      s += `<circle cx="${x}" cy="${y}" r="15" fill="#fff" stroke="#c0392b" stroke-width="3"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-family="Nunito,system-ui,sans-serif" font-weight="800" font-size="17" fill="#c0392b">${String.fromCharCode(65 + i)}</text>`;
    });
    return s + '</svg>';
  }
  function castleQ(tier) {
    const sel = shuffle([0, 1, 2, 3, 4, 5]).slice(0, tier === 1 ? 4 : 6);
    const k = pick(sel);
    const letters = sel.map((_, i) => String.fromCharCode(65 + i));
    const good = letters[sel.indexOf(k)];
    const choices = shuffle([good, ...shuffle(letters.filter((l) => l !== good)).slice(0, 3)]);
    return { form: 'qcm', fp: fp('CH5', 'chateau', sel.join(), k), text: `Sur ce château fort, quelle lettre montre ${CASTLE[k][0]} ?`, choices, answer: choices.indexOf(good), visual: castleSVG(sel), hint: `Cherche ${CASTLE[k][3]}.`, solution: `${cap(CASTLE[k][0])}, c’est ${CASTLE[k][3]} : la lettre ${good}.` };
  }
  const CH5_FACTS = [
    ['Qui était Clovis ?', 'le roi des Francs', ['un chef gaulois', 'un empereur romain', 'un chevalier de la Table ronde'], 'Clovis, roi des Francs, a réuni une grande partie de la Gaule. Il s’est fait baptiser vers 500. Le nom « France » vient des Francs.'],
    ['En quelle année Charlemagne est-il devenu empereur ?', '800', ['1789', '52 av. J.-C.', '1492'], 'Le jour de Noël de l’an 800, Charlemagne est sacré empereur à Rome. Son empire est immense.', 'C’est un nombre rond, au tout début du Moyen Âge.'],
    ['Où vivait le seigneur au Moyen Âge ?', 'dans un château fort', ['dans un immeuble', 'dans une grotte', 'dans un palais romain'], 'Le seigneur vivait dans son château fort et protégeait les paysans de ses terres.'],
    ['À quoi servait le donjon ?', 'c’était la tour la plus solide, le dernier refuge', ['à garder les chevaux', 'à faire la cuisine', 'à prier'], 'Le donjon est la plus haute et la plus solide tour du château. Si l’ennemi entrait, on s’y réfugiait.'],
    ['À quoi servaient les douves ?', 'à empêcher les ennemis d’approcher des murs', ['à pêcher des poissons pour le roi', 'à laver le linge', 'à arroser les champs'], 'Les douves sont un fossé, souvent rempli d’eau, qui entoure le château. On ne les traverse que par le pont-levis.'],
    ['Que faisaient la plupart des gens au Moyen Âge ?', 'ils étaient paysans', ['ils étaient chevaliers', 'ils étaient rois', 'ils étaient moines'], 'Plus de 9 personnes sur 10 étaient des paysans : ils cultivaient la terre du seigneur et lui payaient des taxes.'],
    ['Comment devenait-on chevalier ?', 'après une longue formation, lors de l’adoubement', ['en achetant un cheval', 'en naissant dans une ferme', 'en gagnant une course'], 'Un jeune noble était d’abord page, puis écuyer. Vers 20 ans, le seigneur l’adoubait : il devenait chevalier.'],
    ['Qui était Jeanne d’Arc ?', 'une jeune paysanne qui a combattu les Anglais', ['une reine de France', 'une princesse romaine', 'une savante'], 'Pendant la guerre de Cent Ans, Jeanne d’Arc a délivré Orléans en 1429 et fait sacrer le roi Charles VII.'],
    ['Combien de temps a vraiment duré la guerre de Cent Ans ?', 'plus de 100 ans', ['exactement 100 ans', '10 ans', '1 an'], 'Malgré son nom, elle a duré 116 ans, de 1337 à 1453, avec de longues trêves. Elle opposait la France et l’Angleterre.'],
    ['Qui vivait dans un monastère ?', 'des moines', ['des chevaliers', 'des rois', 'des marchands'], 'Les moines priaient, cultivaient et recopiaient les livres à la main : l’imprimerie n’existait pas encore.'],
    ['Comment fabriquait-on les livres au Moyen Âge ?', 'en les recopiant à la main', ['avec une imprimante', 'avec une photocopieuse', 'en les tapant à la machine'], 'Les moines copistes écrivaient et décoraient chaque page à la main. Un livre pouvait demander des mois de travail.'],
    ['Quelle grande cathédrale a été construite à Paris au Moyen Âge ?', 'Notre-Dame de Paris', ['la tour Eiffel', 'le Sacré-Cœur', 'l’Arc de triomphe'], 'Sa construction a commencé en 1163 et a duré près de 200 ans. Elle a été restaurée après l’incendie de 2019.'],
    ['Que sont les vitraux des églises ?', 'des fenêtres faites de morceaux de verre coloré', ['des statues en bois', 'des cloches', 'des tableaux peints sur les murs'], 'Les vitraux racontent des histoires en images, avec la lumière qui passe à travers le verre coloré.'],
  ];
  A.GEN.CH5 = {
    main(tier) {
      if (A.chance(tier === 1 ? 0.35 : 0.25)) return castleQ(tier);
      return pickFact('CH5', 'f', tier === 1 ? CH5_FACTS.slice(0, 8) : CH5_FACTS);
    },
    defi() {
      return A.chance(0.3) ? castleQ(3) : pickFact('CH5', 'f', CH5_FACTS.slice(6));
    },
  };

  /* ===================== CH6 : la Révolution française ===================== */
  const CH6_FACTS = [
    ['Quel roi était surnommé le Roi-Soleil ?', 'Louis XIV', ['Louis XVI', 'Clovis', 'Charlemagne'], 'Louis XIV a choisi le soleil comme emblème. Il a fait construire le château de Versailles et a régné 72 ans.'],
    ['Quel château Louis XIV a-t-il fait construire ?', 'le château de Versailles', ['le château de Chambord', 'le Louvre', 'le Mont-Saint-Michel'], 'Versailles, près de Paris, est un immense palais avec sa galerie des Glaces et ses jardins à la française.'],
    ['Que s’est-il passé le 14 juillet 1789 ?', 'la prise de la Bastille', ['le sacre de Charlemagne', 'la bataille d’Alésia', 'la construction de la tour Eiffel'], 'Le 14 juillet 1789, les Parisiens prennent la Bastille, une prison symbole du pouvoir du roi. C’est le début de la Révolution.'],
    ['Pourquoi fête-t-on le 14 juillet ?', 'c’est la fête nationale de la France', ['c’est le premier jour de l’été', 'c’est la fin de l’école', 'c’est l’anniversaire du roi'], 'Le 14 juillet rappelle la prise de la Bastille en 1789. On le fête avec un défilé et des feux d’artifice.'],
    ['Qui était roi au moment de la Révolution française ?', 'Louis XVI', ['Louis XIV', 'Napoléon', 'François Ier'], 'Louis XVI régnait en 1789. Il a perdu son pouvoir et a été exécuté en 1793.'],
    ['Quelle est la devise de la République française ?', 'Liberté, Égalité, Fraternité', ['Un pour tous, tous pour un', 'Travail, Famille, Patrie', 'Paix et Amour'], 'Cette devise est née pendant la Révolution. On la voit sur les mairies et les écoles.'],
    ['Quel texte affirme en 1789 que les hommes naissent libres et égaux en droits ?', 'la Déclaration des droits de l’homme et du citoyen', ['le Code de la route', 'les Fables de La Fontaine', 'le règlement de l’école'], 'Adoptée en août 1789, elle dit : « Les hommes naissent et demeurent libres et égaux en droits. »'],
    ['Quel est l’hymne national de la France ?', 'La Marseillaise', ['Frère Jacques', 'Au clair de la lune', 'La Vie en rose'], 'Écrite en 1792 par Rouget de Lisle, elle a été chantée par des soldats venus de Marseille.'],
    ['Quelles sont les couleurs du drapeau français ?', 'bleu, blanc, rouge', ['vert, blanc, rouge', 'bleu, jaune, rouge', 'noir, jaune, rouge'], 'Le drapeau tricolore est né pendant la Révolution : le bleu et le rouge de Paris, le blanc du roi.'],
    ['Qui est Marianne ?', 'le symbole de la République française', ['une reine de France', 'une chanteuse', 'la femme de Napoléon'], 'Marianne représente la République. Son buste est dans les mairies, son visage sur les timbres.'],
    ['Qui est devenu empereur des Français en 1804 ?', 'Napoléon Bonaparte', ['Louis XVI', 'Charlemagne', 'Jules César'], 'Général victorieux, Napoléon Bonaparte se fait sacrer empereur en 1804 à Notre-Dame de Paris.'],
    ['Quel ministre a rendu l’école gratuite et obligatoire en 1881-1882 ?', 'Jules Ferry', ['Jules César', 'Jules Verne', 'Louis Pasteur'], 'Avec les lois de Jules Ferry, l’école devient gratuite, obligatoire et laïque pour les filles et les garçons de 6 à 13 ans.'],
    ['En quelle année l’esclavage a-t-il été aboli pour de bon en France ?', '1848', ['1789', '1515', '1969'], 'Grâce à Victor Schœlcher, l’esclavage est définitivement aboli dans les colonies françaises en 1848.'],
    ['En quelle année les femmes ont-elles obtenu le droit de vote en France ?', '1944', ['1789', '1848', '2000'], 'Les Françaises ont obtenu le droit de vote en 1944 et ont voté pour la première fois en 1945.'],
  ];
  A.GEN.CH6 = {
    main(tier) {
      if (tier >= 2 && A.chance(0.2)) return firstQ('CH6', tier, EVENTS.filter((e) => e[1] > 1400));
      return pickFact('CH6', 'f', tier === 1 ? CH6_FACTS.slice(0, 10) : CH6_FACTS);
    },
    defi() {
      return A.chance(0.3) ? firstQ('CH6', 3, EVENTS.filter((e) => e[1] > 1400)) : pickFact('CH6', 'f', CH6_FACTS.slice(9));
    },
  };

  /* ===================== CS1 : classer les animaux ===================== */
  const CLASSES = {
    mammifère: 'Les mammifères ont des poils et les petits boivent le lait de leur mère.',
    oiseau: 'Les oiseaux ont des plumes, un bec, deux ailes, et pondent des œufs.',
    poisson: 'Les poissons vivent dans l’eau, respirent avec des branchies et ont des nageoires.',
    reptile: 'Les reptiles ont une peau sèche couverte d’écailles et pondent des œufs.',
    amphibien: 'Les amphibiens ont une peau nue et humide ; les petits naissent dans l’eau.',
    insecte: 'Les insectes ont 6 pattes et un corps en 3 parties.',
  };
  const CL = Object.keys(CLASSES);
  const ANIMALS = [
    ['le chat', 'mammifère'], ['le chien', 'mammifère'], ['la vache', 'mammifère'], ['le lion', 'mammifère'], ['l’éléphant', 'mammifère'], ['le lapin', 'mammifère'], ['le kangourou', 'mammifère'], ['la baleine', 'mammifère', 'Elle vit dans l’eau, mais elle respire de l’air et allaite son petit : c’est un mammifère !'], ['le dauphin', 'mammifère', 'Il nage comme un poisson, mais il respire de l’air et allaite : c’est un mammifère.'], ['la chauve-souris', 'mammifère', 'Elle vole, mais elle a des poils et allaite ses petits : c’est un mammifère.'], ['l’ours', 'mammifère'],
    ['l’aigle', 'oiseau'], ['la poule', 'oiseau'], ['le manchot', 'oiseau', 'Il ne vole pas, mais il a des plumes et un bec : c’est un oiseau.'], ['l’autruche', 'oiseau', 'Elle ne vole pas, mais elle a des plumes et pond des œufs : c’est un oiseau.'], ['le hibou', 'oiseau'], ['le perroquet', 'oiseau'],
    ['le requin', 'poisson'], ['le saumon', 'poisson'], ['la truite', 'poisson'], ['le thon', 'poisson'], ['l’hippocampe', 'poisson', 'Avec sa tête de cheval, on ne dirait pas, mais il a des nageoires et des branchies : c’est un poisson.'],
    ['le serpent', 'reptile'], ['le crocodile', 'reptile'], ['la tortue', 'reptile'], ['le lézard', 'reptile'],
    ['la grenouille', 'amphibien'], ['le crapaud', 'amphibien'], ['la salamandre', 'amphibien'], ['le triton', 'amphibien'],
    ['la fourmi', 'insecte'], ['le papillon', 'insecte'], ['l’abeille', 'insecte'], ['la coccinelle', 'insecte'], ['la mouche', 'insecte'], ['la sauterelle', 'insecte'],
  ];
  const UN = { mammifère: 'un mammifère', oiseau: 'un oiseau', poisson: 'un poisson', reptile: 'un reptile', amphibien: 'un amphibien', insecte: 'un insecte' };
  const DIETS = [
    ['la vache', 'herbivore'], ['le lapin', 'herbivore'], ['la girafe', 'herbivore'], ['le cheval', 'herbivore'], ['l’éléphant', 'herbivore'], ['le mouton', 'herbivore'], ['le zèbre', 'herbivore'],
    ['le lion', 'carnivore'], ['le loup', 'carnivore'], ['le tigre', 'carnivore'], ['l’aigle', 'carnivore'], ['le requin', 'carnivore'], ['le crocodile', 'carnivore'],
    ['l’ours brun', 'omnivore'], ['le cochon', 'omnivore'], ['le sanglier', 'omnivore'], ['l’être humain', 'omnivore'],
  ];
  const DIET_TXT = { herbivore: 'il mange des plantes', carnivore: 'il mange d’autres animaux', omnivore: 'il mange de tout, plantes et animaux' };
  function classQ(tier) {
    const pool = tier === 1 ? ANIMALS.filter((a) => !a[2]) : ANIMALS;
    const [a, c, note] = pick(pool);
    const opts = tier === 1 ? ['mammifère', 'oiseau', 'poisson', 'insecte'] : CL;
    return choiceQ('CS1', 'classe', `À quelle famille appartient ${a} ?`, UN[c], (opts.includes(c) ? opts : [...opts, c]).map((x) => UN[x]), note || `${cap(a)} est ${UN[c]}. ${CLASSES[c]}`, 'Regarde son corps : des poils, des plumes, des écailles, des nageoires, 6 pattes ?', { n: 4 });
  }
  function intrusQ(tier) {
    const c = pick(tier === 1 ? ['mammifère', 'oiseau', 'poisson', 'insecte'] : CL);
    const same = shuffle(ANIMALS.filter((a) => a[1] === c)).slice(0, 3);
    const odd = pick(ANIMALS.filter((a) => a[1] !== c && (tier > 1 || !a[2])));
    const choices = shuffle([...same.map((a) => a[0]), odd[0]]);
    return { form: 'qcm', fp: fp('CS1', 'intrus', c, choices.slice().sort().join()), text: `Trouve l’intrus : lequel n’est pas ${UN[c]} ?`, choices, answer: choices.indexOf(odd[0]), solution: `${cap(odd[0])} est ${UN[odd[1]]}. ${odd[2] || CLASSES[odd[1]]}`, hint: CLASSES[c] };
  }
  function dietQ() {
    const [a, d] = pick(DIETS);
    return choiceQ('CS1', 'regime', `Que mange ${a} ? C’est un animal…`, d, ['herbivore', 'carnivore', 'omnivore'], `${cap(a)} est ${d} : ${DIET_TXT[d]}.`, 'Herbivore : des plantes. Carnivore : de la viande. Omnivore : de tout.', { keepOrder: true, n: 3 });
  }
  const CS1_FACTS = [
    ['Combien de pattes a un insecte ?', '6', ['4', '8', '10'], 'Tous les insectes ont 6 pattes : la fourmi, l’abeille, le papillon, la coccinelle…'],
    ['L’araignée est-elle un insecte ?', 'non, elle a 8 pattes', ['oui, comme la fourmi', 'oui, car elle est petite', 'non, c’est un reptile'], 'L’araignée a 8 pattes : ce n’est pas un insecte mais un arachnide, comme le scorpion.'],
    ['Que boivent les bébés mammifères ?', 'le lait de leur mère', ['de l’eau de mer', 'du nectar', 'rien du tout'], 'Les mammifères allaitent leurs petits : c’est même ce qui leur donne leur nom (les mamelles).'],
    ['Avec quoi respirent les poissons ?', 'des branchies', ['des poumons', 'leur peau seulement', 'leurs nageoires'], 'Les branchies prennent l’oxygène dissous dans l’eau. C’est pour ça qu’un poisson ne peut pas vivre hors de l’eau.'],
    ['Qu’ont tous les oiseaux, et aucun autre animal ?', 'des plumes', ['des ailes', 'des œufs', 'des pattes'], 'Les chauves-souris et les insectes ont des ailes, les reptiles pondent des œufs… mais seuls les oiseaux ont des plumes !'],
    ['Que devient un têtard en grandissant ?', 'une grenouille', ['un poisson', 'un serpent', 'un papillon'], 'Le têtard naît dans l’eau avec une queue et des branchies. Il perd sa queue, ses pattes poussent : c’est la métamorphose.'],
    ['Que devient une chenille ?', 'un papillon', ['une abeille', 'un ver de terre', 'une araignée'], 'La chenille fabrique un cocon (la chrysalide) et se transforme en papillon : c’est une métamorphose.'],
    ['Quel est le plus grand animal du monde ?', 'la baleine bleue', ['l’éléphant', 'la girafe', 'le requin blanc'], 'La baleine bleue peut mesurer 30 mètres et peser autant que 30 éléphants. C’est un mammifère.'],
    ['Quel est l’animal terrestre le plus rapide ?', 'le guépard', ['le lion', 'le cheval', 'le lièvre'], 'Le guépard peut courir à plus de 100 km/h, mais seulement sur une courte distance.'],
    ['Un animal ovipare est un animal qui…', 'pond des œufs', ['mange des œufs', 'vit dans l’eau', 'vole'], 'Ovipare vient du latin « ovum », l’œuf. Les oiseaux, la plupart des reptiles, des poissons et des insectes sont ovipares.'],
    ['Un animal vivipare est un animal dont…', 'les petits se développent dans le ventre de la mère', ['les petits sortent d’un œuf', 'le corps est couvert de plumes', 'la vie est très longue'], 'La plupart des mammifères sont vivipares : le bébé grandit dans le ventre de sa mère, puis naît.'],
  ];
  A.GEN.CS1 = {
    main(tier) {
      const r = Math.random();
      if (r < 0.4) return classQ(tier);
      if (r < 0.55) return dietQ();
      if (tier >= 2 && r < 0.7) return intrusQ(tier);
      return pickFact('CS1', 'f', tier === 1 ? CS1_FACTS.slice(0, 7) : CS1_FACTS);
    },
    defi() {
      const r = Math.random();
      if (r < 0.35) return intrusQ(3);
      if (r < 0.6) return classQ(3);
      return pickFact('CS1', 'f', CS1_FACTS.slice(7));
    },
  };

  /* ===================== CS2 : le corps humain ===================== */
  const SENSES = [['la vue', 'les yeux'], ['l’ouïe', 'les oreilles'], ['l’odorat', 'le nez'], ['le goût', 'la langue'], ['le toucher', 'la peau']];
  const ORGANS = [
    ['le cœur', 'pomper le sang dans tout le corps'], ['les poumons', 'respirer, faire entrer l’air'], ['le cerveau', 'penser et commander le corps'], ['l’estomac', 'digérer les aliments'],
    ['les muscles', 'faire bouger le corps'], ['le squelette', 'soutenir et protéger le corps'], ['les dents', 'couper et broyer les aliments'],
  ];
  function senseQ(tier) {
    const [s, o] = pick(SENSES);
    if (A.chance(0.5)) return choiceQ('CS2', 'sens-o', `Quel organe nous sert pour ${s} ?`, o, SENSES.map((x) => x[1]), `On utilise ${o} pour ${s}.`, 'Pense à ce que tu fais : regarder, écouter, sentir, goûter, toucher.', { n: tier === 1 ? 3 : 4 });
    return choiceQ('CS2', 'sens-s', `À quel sens servent ${o} ?`.replace('servent la ', 'sert la ').replace('servent le ', 'sert le '), s, SENSES.map((x) => x[0]), `${cap(o)} ${/^les/.test(o) ? 'servent' : 'sert'} à ${s}.`, 'Il y a 5 sens : la vue, l’ouïe, l’odorat, le goût et le toucher.', { n: tier === 1 ? 3 : 4 });
  }
  function organQ(tier) {
    const [o, f] = pick(ORGANS);
    return choiceQ('CS2', 'organe', `À quoi sert${/^les/.test(o) ? 'ent' : ''} ${o} ?`, f, ORGANS.map((x) => x[1]), `${cap(o)} ${/^les/.test(o) ? 'servent' : 'sert'} à ${f}.`, 'Imagine ce qui se passerait si cet organe s’arrêtait.', { n: tier === 1 ? 3 : 4 });
  }
  const CS2_FACTS = [
    ['Combien avons-nous de sens ?', '5', ['3', '4', '7'], 'La vue, l’ouïe, l’odorat, le goût et le toucher : 5 sens.'],
    ['Combien d’os compte le squelette d’un adulte ?', 'environ 200', ['environ 20', 'environ 2 000', 'environ 50'], 'Un adulte a 206 os. Un bébé en a encore plus, environ 300, qui se soudent en grandissant !'],
    ['Quel os protège le cerveau ?', 'le crâne', ['les côtes', 'le fémur', 'la colonne vertébrale'], 'Le crâne est une boîte osseuse très solide autour du cerveau. Le casque à vélo l’aide en cas de chute.'],
    ['Que protègent les côtes ?', 'le cœur et les poumons', ['le cerveau', 'l’estomac seulement', 'les yeux'], 'Les côtes forment une cage, la cage thoracique, autour du cœur et des poumons.'],
    ['Combien de dents de lait a un enfant ?', '20', ['32', '10', '50'], 'Un enfant a 20 dents de lait. Elles tombent vers 6 ans et sont remplacées : un adulte en a 32.'],
    ['Combien de fois par jour faut-il se brosser les dents ?', 'au moins 2 fois', ['1 fois par semaine', 'jamais', '10 fois'], 'On se brosse les dents matin et soir, pendant 2 minutes, pour éviter les caries.'],
    ['Que transporte le sang ?', 'l’oxygène et la nourriture vers tout le corps', ['seulement de l’eau', 'de l’air pur', 'les pensées'], 'Le sang, poussé par le cœur, apporte l’oxygène et les nutriments à chaque partie du corps.'],
    ['À peu près combien de fois ton cœur bat-il par minute, au repos ?', 'environ 80 fois', ['environ 8 fois', 'environ 800 fois', 'environ 2 fois'], 'Le cœur d’un enfant bat environ 80 à 100 fois par minute au repos, et beaucoup plus vite quand il court.'],
    ['Quel gaz nos poumons prennent-ils dans l’air ?', 'l’oxygène', ['le gaz carbonique', 'l’hélium', 'la vapeur'], 'On inspire de l’air pour son oxygène, et on rejette du gaz carbonique en expirant.'],
    ['Combien d’heures un enfant de ton âge devrait-il dormir chaque nuit ?', 'environ 10 heures', ['environ 3 heures', 'environ 6 heures', 'environ 16 heures'], 'Entre 6 et 12 ans, il faut dormir 9 à 12 heures. Le sommeil aide à grandir et à retenir ce qu’on apprend.'],
    ['Quel est le plus grand organe du corps ?', 'la peau', ['le cœur', 'le foie', 'le cerveau'], 'La peau recouvre tout le corps. Elle protège, sent le chaud, le froid, la douleur… C’est l’organe du toucher.'],
  ];
  A.GEN.CS2 = {
    main(tier) {
      const r = Math.random();
      if (r < 0.3) return senseQ(tier);
      if (r < 0.55) return organQ(tier);
      return pickFact('CS2', 'f', tier === 1 ? CS2_FACTS.slice(0, 7) : CS2_FACTS);
    },
    defi() {
      return A.chance(0.3) ? organQ(3) : pickFact('CS2', 'f', CS2_FACTS.slice(5));
    },
  };

  /* ===================== CS4 : l'eau, solide, liquide, gaz ===================== */
  const STATE = (t) => (t < 0 ? 'solide (de la glace)' : t < 100 ? 'liquide' : 'gazeuse (de la vapeur)');
  function tempQ(tier) {
    const t = tier === 1 ? pick([-20, -10, -5, 20, 37, 60, 120, 150]) : pick([-30, -15, -2, -1, 1, 2, 4, 15, 50, 90, 99, 101, 110, 200]);
    const good = STATE(t);
    const ttxt = String(t).replace('-', '−');
    return { ...choiceQ('CS4', 'temp', `À ${ttxt} °C, sous quelle forme est l’eau pure ?`, good, ['solide (de la glace)', 'liquide', 'gazeuse (de la vapeur)'], `L’eau gèle à 0 °C et bout à 100 °C. À ${ttxt} °C, elle est ${good}.`, 'Deux nombres à retenir : 0 °C (l’eau gèle) et 100 °C (l’eau bout).', { keepOrder: true, n: 3 }), visual: thermoSVG(t) };
  }
  function thermoSVG(t) {
    const y = (v) => 194 - ((v + 40) / 240) * 172;
    const col = t < 0 ? '#5aa9e6' : t < 100 ? '#2a6fd6' : '#d9534f';
    let s = `<svg viewBox="0 0 160 240" role="img" aria-label="Thermomètre" style="max-width:160px"><rect x="62" y="12" width="26" height="202" rx="13" fill="#fff" stroke="#7a8b90" stroke-width="3"/><circle cx="75" cy="218" r="18" fill="${col}" stroke="#7a8b90" stroke-width="3"/>`;
    s += `<rect x="68" y="${y(t)}" width="14" height="${218 - y(t)}" fill="${col}"/>`;
    for (const v of [-40, 0, 50, 100, 150, 200]) s += `<line x1="88" y1="${y(v)}" x2="100" y2="${y(v)}" stroke="#1a2b30" stroke-width="2"/><text x="104" y="${y(v) + 5}" font-family="Nunito,system-ui,sans-serif" font-weight="700" font-size="14" fill="#1a2b30">${String(v).replace('-', '−')}</text>`;
    return s + '</svg>';
  }
  const CHANGES = [
    ['la glace fond et devient de l’eau liquide', 'la fusion'], ['l’eau liquide gèle et devient de la glace', 'la solidification'],
    ['l’eau liquide devient de la vapeur', 'l’évaporation'], ['la vapeur d’eau redevient des gouttes d’eau', 'la condensation'],
  ];
  function changeQ() {
    const [d, n] = pick(CHANGES);
    return choiceQ('CS4', 'chgt', `Quand ${d}, comment s’appelle ce changement ?`, n, CHANGES.map((c) => c[1]), `Quand ${d}, c’est ${n}.`, 'Fusion : on fond. Solidification : on devient solide. Évaporation : on s’envole en vapeur. Condensation : la vapeur redevient eau.', { keepOrder: true });
  }
  const CS4_FACTS = [
    ['À quelle température l’eau gèle-t-elle ?', '0 °C', ['100 °C', '10 °C', '−50 °C'], 'L’eau pure gèle à 0 °C. Au-dessous, elle est solide : c’est de la glace.'],
    ['À quelle température l’eau bout-elle ?', '100 °C', ['0 °C', '50 °C', '1 000 °C'], 'L’eau bout à 100 °C (au bord de la mer). Elle se transforme alors en vapeur.'],
    ['Quels sont les trois états de l’eau ?', 'solide, liquide, gazeux', ['chaud, tiède, froid', 'bleu, blanc, transparent', 'pluie, neige, vent'], 'La glace est solide, l’eau du robinet est liquide, la vapeur d’eau est un gaz.'],
    ['Pourquoi les glaçons flottent-ils dans un verre ?', 'la glace est plus légère que l’eau liquide', ['ils sont creux', 'ils contiennent de l’air chaud', 'ils sont en plastique'], 'En gelant, l’eau prend plus de place : à volume égal, la glace est plus légère. C’est pour ça que les icebergs flottent.'],
    ['Que se passe-t-il quand on met une bouteille d’eau pleine au congélateur ?', 'elle gonfle, car la glace prend plus de place', ['elle rétrécit', 'l’eau disparaît', 'rien du tout'], 'L’eau augmente de volume en gelant : la bouteille peut même éclater !'],
    ['D’où vient la buée sur le miroir après la douche ?', 'la vapeur d’eau se condense sur le miroir froid', ['le miroir transpire', 'l’eau traverse le mur', 'c’est de la poussière'], 'La vapeur d’eau chaude touche le miroir froid et redevient de petites gouttes : c’est la condensation.'],
    ['De quoi sont faits les nuages ?', 'de minuscules gouttes d’eau ou de glace', ['de fumée', 'de coton', 'de vapeur invisible seulement'], 'La vapeur d’eau monte, refroidit en altitude et se condense en gouttelettes : elles forment les nuages.'],
    ['Dans le cycle de l’eau, que se passe-t-il quand le soleil chauffe la mer ?', 'l’eau s’évapore', ['l’eau gèle', 'la mer devient salée', 'il neige'], 'Le soleil chauffe l’eau des mers, des lacs et des plantes : elle s’évapore et monte dans l’air.'],
    ['Comment appelle-t-on la pluie, la neige et la grêle ?', 'les précipitations', ['les évaporations', 'les marées', 'les courants'], 'Quand les gouttes des nuages deviennent trop lourdes, elles tombent : ce sont les précipitations.'],
    ['Quelle part de l’eau de la Terre est de l’eau douce ?', 'une toute petite partie (environ 3 %)', ['la moitié', 'presque toute', 'les trois quarts'], 'Presque toute l’eau de la Terre est salée (les océans). L’eau douce n’en est qu’environ 3 %, et surtout gelée aux pôles.'],
    ['Le sel disparaît dans l’eau quand on mélange. Que s’est-il passé ?', 'il s’est dissous', ['il s’est évaporé', 'il a fondu', 'il a gelé'], 'Le sel se dissout : il est toujours là (l’eau est salée), mais en morceaux trop petits pour être vus.'],
  ];
  A.GEN.CS4 = {
    main(tier) {
      const r = Math.random();
      if (r < 0.35) return tempQ(tier);
      if (tier >= 2 && r < 0.55) return changeQ();
      return pickFact('CS4', 'f', tier === 1 ? CS4_FACTS.slice(0, 6) : CS4_FACTS);
    },
    defi() {
      const r = Math.random();
      if (r < 0.3) return tempQ(3);
      if (r < 0.5) return changeQ();
      return pickFact('CS4', 'f', CS4_FACTS.slice(5));
    },
  };

  /* ===================== CS3 : le système solaire ===================== */
  const PLANETS = [
    ['Mercure', 8, '#a8a29a'], ['Vénus', 13, '#e8c27a'], ['Terre', 14, '#3d8fd6'], ['Mars', 10, '#d0623c'],
    ['Jupiter', 34, '#d8a878'], ['Saturne', 28, '#e6cf8f'], ['Uranus', 19, '#8fd6e0'], ['Neptune', 18, '#4a6fe0'],
  ];
  const ORD = ['1re', '2e', '3e', '4e', '5e', '6e', '7e', '8e'];
  // Le Soleil et les 8 planètes (distances et tailles pas à l'échelle) ; o.labels, o.hl = indice entouré
  function solarSVG(o = {}) {
    let s = `<svg viewBox="0 0 640 170" role="img" aria-label="Système solaire"><rect width="640" height="170" rx="14" fill="#10173a"/>`;
    for (let i = 0; i < 40; i++) s += `<circle cx="${(i * 97) % 640}" cy="${(i * 53) % 170}" r="1" fill="#fff" opacity=".6"/>`;
    s += `<circle cx="-40" cy="80" r="90" fill="#ffcf4a"/>`;
    let x = 78;
    PLANETS.forEach(([n, r, c], i) => {
      x += (i ? PLANETS[i - 1][1] : 0) + r + 14;
      if (n === 'Saturne') s += `<ellipse cx="${x}" cy="80" rx="${r * 1.7}" ry="${r * 0.45}" fill="none" stroke="#cdb57a" stroke-width="5"/>`;
      s += `<circle cx="${x}" cy="80" r="${r}" fill="${c}"/>`;
      if (n === 'Jupiter') s += `<path d="M${x - r + 3} 74 h${2 * r - 6} M${x - r + 2} 86 h${2 * r - 4}" stroke="#b07b52" stroke-width="4"/>`;
      if (o.hl === i) s += `<circle cx="${x}" cy="80" r="${r + 8}" fill="none" stroke="#ff8a00" stroke-width="4" stroke-dasharray="6 4"/>`;
      if (o.labels) s += `<text x="${x}" y="${i % 2 ? 150 : 30}" text-anchor="middle" font-family="Nunito,system-ui,sans-serif" font-weight="800" font-size="15" fill="#fff">${n}</text>`;
    });
    return s + '</svg>';
  }
  function rankQ(tier) {
    const i = tier === 1 ? pick([0, 2, 4, 7]) : R(0, 7);
    const pool = PLANETS.map((p) => p[0]);
    return choiceQ('CS3', 'rang', i === 0 ? 'Quelle planète est la plus proche du Soleil ?' : i === 7 ? 'Quelle planète est la plus éloignée du Soleil ?' : `Quelle est la ${ORD[i]} planète en partant du Soleil ?`, PLANETS[i][0], pool, `En partant du Soleil : ${pool.join(', ')}. ${PLANETS[i][0]} est la ${ORD[i]}.`, 'Phrase magique : « Me Voici Toute Mouillée, Je Suis Une Nageuse » : Mercure, Vénus, Terre, Mars, Jupiter, Saturne, Uranus, Neptune.');
  }
  function closerQ() {
    const [a, b] = shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 2);
    const far = A.chance(0.5);
    const good = far ? Math.max(a, b) : Math.min(a, b);
    const choices = [PLANETS[a][0], PLANETS[b][0]];
    return { form: 'qcm', fp: fp('CS3', 'proche', far, [a, b].sort().join()), text: `Laquelle est la plus ${far ? 'éloignée' : 'proche'} du Soleil : ${PLANETS[a][0]} ou ${PLANETS[b][0]} ?`, choices, answer: choices.indexOf(PLANETS[good][0]), solution: `${PLANETS[good][0]} est la ${ORD[good]} planète, ${PLANETS[a + b - good][0]} la ${ORD[a + b - good]}.`, hint: 'Récite l’ordre des planètes : Mercure, Vénus, Terre, Mars, Jupiter, Saturne, Uranus, Neptune.' };
  }
  function whichQ() {
    const i = pick([2, 3, 4, 5, 0, 7]);
    return choiceQ('CS3', 'quelle', 'Comment s’appelle la planète entourée en orange ?', PLANETS[i][0], PLANETS.map((p) => p[0]), `C’est ${PLANETS[i][0]}, la ${ORD[i]} planète en partant du Soleil.`, 'Compte les planètes depuis le Soleil, à gauche. Les anneaux sont ceux de Saturne.', { visual: solarSVG({ hl: i }) });
  }
  const CS3_FACTS = [
    ['Qu’est-ce que le Soleil ?', 'une étoile', ['une planète', 'un satellite', 'une comète'], 'Le Soleil est une étoile : une énorme boule de gaz brûlant qui produit sa propre lumière.'],
    ['Combien de planètes tournent autour du Soleil ?', '8', ['9', '5', '12'], 'Il y a 8 planètes. Pluton était la 9e, mais depuis 2006 on la classe parmi les planètes naines.'],
    ['Combien de temps met la Terre pour faire un tour sur elle-même ?', 'un jour (24 heures)', ['une heure', 'une semaine', 'un an'], 'En tournant sur elle-même en 24 heures, la Terre nous fait passer du jour (face au Soleil) à la nuit.'],
    ['Combien de temps met la Terre pour faire le tour du Soleil ?', 'un an (365 jours)', ['un jour', 'un mois', '10 ans'], 'La Terre fait le tour du Soleil en un peu plus de 365 jours : c’est une année.'],
    ['Qu’est-ce que la Lune ?', 'le satellite de la Terre', ['une étoile', 'une planète comme Mars', 'un morceau du Soleil'], 'La Lune tourne autour de la Terre en un peu moins d’un mois. Elle ne brille pas : elle renvoie la lumière du Soleil.'],
    ['Quelle est la plus grande planète du système solaire ?', 'Jupiter', ['la Terre', 'Saturne', 'Mars'], 'Jupiter est une géante de gaz : on pourrait y ranger plus de 1 000 Terres !'],
    ['Quelle planète est surnommée la planète rouge ?', 'Mars', ['Vénus', 'Jupiter', 'Mercure'], 'Le sol de Mars est couvert de poussière de rouille, qui lui donne sa couleur rouge.'],
    ['Quelle planète est célèbre pour ses grands anneaux ?', 'Saturne', ['Mars', 'la Terre', 'Mercure'], 'Les anneaux de Saturne sont faits de milliards de morceaux de glace et de roche.'],
    ['Pourquoi fait-il nuit ?', 'notre côté de la Terre ne fait plus face au Soleil', ['le Soleil s’éteint', 'la Lune cache le Soleil', 'les nuages cachent le Soleil'], 'La Terre tourne : la moitié tournée vers le Soleil a le jour, l’autre moitié a la nuit.'],
    ['De quel côté le Soleil se lève-t-il ?', 'à l’est', ['à l’ouest', 'au nord', 'au sud'], 'Le Soleil se lève à l’est et se couche à l’ouest, parce que la Terre tourne sur elle-même.'],
    ['Qui a été le premier homme à marcher sur la Lune, en 1969 ?', 'Neil Armstrong', ['Thomas Pesquet', 'Christophe Colomb', 'Youri Gagarine'], 'Le 21 juillet 1969, Neil Armstrong pose le pied sur la Lune : « Un petit pas pour l’homme, un bond de géant pour l’humanité. »'],
    ['Combien de temps la lumière du Soleil met-elle pour arriver sur Terre ?', 'environ 8 minutes', ['1 seconde', 'une journée', 'un an'], 'La lumière va à 300 000 km par seconde. Le Soleil est si loin (150 millions de km) qu’elle met environ 8 minutes.'],
  ];
  A.GEN.CS3 = {
    main(tier) {
      const r = Math.random();
      if (r < 0.3) return rankQ(tier);
      if (tier >= 2 && r < 0.45) return closerQ();
      if (tier === 3 && r < 0.6) return whichQ();
      return pickFact('CS3', 'f', tier === 1 ? CS3_FACTS.slice(0, 8) : CS3_FACTS);
    },
    defi() {
      const r = Math.random();
      if (r < 0.35) return whichQ();
      if (r < 0.55) return rankQ(3);
      return pickFact('CS3', 'f', CS3_FACTS.slice(6));
    },
  };

  /* ===================== CA1 : monuments et chefs-d'œuvre ===================== */
  const MONUMENTS = [
    ['la tour Eiffel', 'France', 'Paris'], ['le Mont-Saint-Michel', 'France', null], ['le château de Versailles', 'France', null], ['l’Arc de triomphe', 'France', 'Paris'],
    ['le Colisée', 'Italie', 'Rome'], ['la tour de Pise', 'Italie', 'Pise'], ['la statue de la Liberté', 'États-Unis', 'New York'], ['la Grande Muraille', 'Chine', null],
    ['les pyramides de Gizeh', 'Égypte', null], ['le Taj Mahal', 'Inde', null], ['Big Ben', 'Royaume-Uni', 'Londres'], ['la Sagrada Família', 'Espagne', 'Barcelone'],
    ['le Parthénon', 'Grèce', 'Athènes'], ['l’Opéra de Sydney', 'Australie', 'Sydney'], ['le Christ Rédempteur', 'Brésil', 'Rio de Janeiro'], ['le Machu Picchu', 'Pérou', null],
  ];
  const COUNTRIES = [...new Set(MONUMENTS.map((m) => m[1]))];
  function monumentQ(tier) {
    const [m, c] = pick(tier === 1 ? MONUMENTS.slice(0, 12) : MONUMENTS);
    return choiceQ('CA1', 'pays', `Dans quel pays se trouve ${m} ?`, c, COUNTRIES, `${cap(m)} se trouve en ${c}.`.replace('en États-Unis', 'aux États-Unis').replace('en Royaume-Uni', 'au Royaume-Uni').replace('en Brésil', 'au Brésil').replace('en Pérou', 'au Pérou'), 'Imagine le voyage : en Europe, en Asie, en Amérique ?');
  }
  function cityQ() {
    const withCity = MONUMENTS.filter((m) => m[2]);
    const [m, , v] = pick(withCity);
    return choiceQ('CA1', 'ville', `Dans quelle ville se trouve ${m} ?`, v, withCity.map((x) => x[2]), `${cap(m)} se trouve à ${v}.`, 'Pense au pays d’abord, puis à sa ville la plus célèbre.');
  }
  const WORKS = [
    ['la Joconde', 'Léonard de Vinci', 'un tableau'], ['les Tournesols', 'Vincent van Gogh', 'un tableau'], ['les Nymphéas', 'Claude Monet', 'un tableau'], ['Guernica', 'Pablo Picasso', 'un tableau'],
    ['les Misérables', 'Victor Hugo', 'un roman'], ['Vingt mille lieues sous les mers', 'Jules Verne', 'un roman'], ['le Petit Prince', 'Antoine de Saint-Exupéry', 'un livre'], ['le Corbeau et le Renard', 'Jean de La Fontaine', 'une fable'],
    ['le Petit Chaperon rouge', 'Charles Perrault', 'un conte'], ['la Flûte enchantée', 'Wolfgang Amadeus Mozart', 'un opéra'], ['le Penseur', 'Auguste Rodin', 'une sculpture'],
  ];
  function workQ(tier) {
    const [w, a, k] = pick(WORKS);
    const pool = WORKS.map((x) => x[1]);
    return choiceQ('CA1', 'oeuvre', `Qui a créé ${w}, ${k} célèbre ?`, a, tier === 1 ? pool.slice(0, 9) : pool, `${cap(w)} est ${k} de ${a}.`, 'Un tableau : un peintre. Un roman ou un conte : un écrivain. Un opéra : un musicien.');
  }
  const CA1_FACTS = [
    ['Dans quel musée peut-on voir la Joconde ?', 'le Louvre, à Paris', ['le British Museum, à Londres', 'le musée d’Orsay, à Paris', 'le Prado, à Madrid'], 'La Joconde est au Louvre, le musée le plus visité du monde. Elle est protégée derrière une vitre blindée.'],
    ['Pour quelle occasion la tour Eiffel a-t-elle été construite, en 1889 ?', 'l’Exposition universelle', ['le mariage du roi', 'les Jeux olympiques', 'la fin de la guerre'], 'La tour Eiffel a été construite pour l’Exposition universelle de 1889. Elle devait être démontée après 20 ans !'],
    ['Quel pays a offert la statue de la Liberté aux États-Unis ?', 'la France', ['l’Angleterre', 'l’Espagne', 'le Canada'], 'La France l’a offerte en 1886. Elle a été dessinée par Bartholdi, et sa structure par Gustave Eiffel.'],
    ['Qui a fait construire les pyramides d’Égypte ?', 'les pharaons', ['les Romains', 'les Gaulois', 'les chevaliers'], 'Les pyramides étaient les tombeaux des pharaons, les rois d’Égypte. La grande pyramide a plus de 4 500 ans.'],
    ['Que voit-on sur un tableau impressionniste comme ceux de Monet ?', 'des paysages peints par petites touches de couleur', ['des photos', 'des formes en 3D', 'des lettres'], 'Les impressionnistes peignaient dehors, par petites touches, pour montrer la lumière qui change.'],
    ['Quel est le métier de Jean de La Fontaine ?', 'écrivain de fables', ['peintre', 'architecte', 'roi'], 'La Fontaine a écrit des fables en vers, avec des animaux, comme « La Cigale et la Fourmi » ou « Le Lièvre et la Tortue ».'],
    ['Quel musicien a commencé à composer de la musique à 5 ans ?', 'Mozart', ['Picasso', 'Victor Hugo', 'Napoléon'], 'Wolfgang Amadeus Mozart était un enfant prodige : il jouait devant les rois d’Europe dès 6 ans.'],
    ['La Grande Muraille de Chine servait à…', 'protéger la Chine des envahisseurs', ['retenir la mer', 'faire des courses', 'décorer le paysage'], 'Construite et reconstruite pendant des siècles, elle s’étend sur des milliers de kilomètres.'],
    ['Sur quelle île rocheuse se trouve une abbaye célèbre, entourée par la mer à marée haute ?', 'le Mont-Saint-Michel', ['la Corse', 'Belle-Île', 'l’île de Ré'], 'Le Mont-Saint-Michel, en Normandie, est entouré par la mer lors des grandes marées.'],
  ];
  A.GEN.CA1 = {
    main(tier) {
      const r = Math.random();
      if (r < 0.35) return monumentQ(tier);
      if (r < 0.55) return workQ(tier);
      if (tier >= 2 && r < 0.65) return cityQ();
      return pickFact('CA1', 'f', tier === 1 ? CA1_FACTS.slice(0, 6) : CA1_FACTS);
    },
    defi() {
      const r = Math.random();
      if (r < 0.3) return workQ(3);
      if (r < 0.55) return cityQ();
      return pickFact('CA1', 'f', CA1_FACTS.slice(4));
    },
  };

  /* ===================== CA2 : inventions et inventeurs ===================== */
  const INVENTIONS = [
    ['l’imprimerie', 'Gutenberg', 1450], ['l’ampoule électrique', 'Thomas Edison', 1879], ['le téléphone', 'Graham Bell', 1876], ['le vaccin contre la rage', 'Louis Pasteur', 1885],
    ['le cinéma', 'les frères Lumière', 1895], ['la montgolfière', 'les frères Montgolfier', 1783], ['l’écriture pour les aveugles', 'Louis Braille', 1829], ['le premier avion à moteur', 'les frères Wright', 1903],
    ['la photographie', 'Nicéphore Niépce', 1827], ['la lunette pour observer le ciel', 'Galilée', 1609], ['le paratonnerre', 'Benjamin Franklin', 1752], ['le Web (internet)', 'Tim Berners-Lee', 1990],
  ];
  function inventorQ(tier) {
    const pool = tier === 1 ? INVENTIONS.slice(0, 8) : INVENTIONS;
    const [inv, who] = pick(pool);
    if (A.chance(0.5)) return choiceQ('CA2', 'qui', `Qui a inventé ${inv} ?`, who, pool.map((x) => x[1]), `${cap(inv)} : ${who}.`, 'Pense aux histoires de la leçon. Les frères Lumière… pour la lumière de l’écran ?');
    return choiceQ('CA2', 'quoi', `${/^les /.test(who) ? 'Qu’ont' : 'Qu’a'} inventé ${who} ?`, inv, pool.map((x) => x[0]), `${cap(who)} : ${inv}.`, 'Repense à la leçon : chaque inventeur avec son invention.');
  }
  const CA2_FACTS = [
    ['Avant l’imprimerie, comment faisait-on les livres ?', 'on les recopiait à la main', ['on les photocopiait', 'on les imprimait sur ordinateur', 'on n’écrivait rien'], 'Grâce à l’imprimerie de Gutenberg (vers 1450), on peut fabriquer des livres vite et en grand nombre.'],
    ['Quelle savante a reçu deux prix Nobel pour ses travaux sur la radioactivité ?', 'Marie Curie', ['Jeanne d’Arc', 'Marianne', 'Simone Veil'], 'Marie Curie est la première femme prix Nobel (1903), et la seule personne récompensée en physique et en chimie.'],
    ['Qu’a inventé Louis Braille, aveugle depuis l’enfance ?', 'une écriture en points qu’on lit avec les doigts', ['les lunettes', 'la loupe', 'la radio'], 'À seulement 15 ans, Louis Braille invente une écriture faite de points en relief, utilisée dans le monde entier.'],
    ['Quel savant français a inventé le vaccin contre la rage ?', 'Louis Pasteur', ['Louis XIV', 'Victor Hugo', 'Jules Verne'], 'En 1885, Pasteur sauve le petit Joseph Meister, mordu par un chien enragé. Il a aussi inventé la pasteurisation du lait.'],
    ['Les premiers passagers d’une montgolfière, en 1783, étaient…', 'un mouton, un canard et un coq', ['des chats', 'le roi et la reine', 'des enfants'], 'Avant de faire voler des hommes, les frères Montgolfier ont envoyé un mouton, un canard et un coq, à Versailles. Ils sont revenus sains et saufs.'],
    ['Que fait un paratonnerre ?', 'il attire la foudre pour protéger les maisons', ['il fait pleuvoir', 'il chasse les nuages', 'il produit de l’électricité'], 'La pointe métallique attire la foudre et l’envoie dans le sol, sans danger pour la maison.'],
    ['Qui a fait le premier tour de la Terre dans l’espace, en 1961 ?', 'Youri Gagarine', ['Neil Armstrong', 'Christophe Colomb', 'Thomas Pesquet'], 'Le Russe Youri Gagarine est le premier humain à voyager dans l’espace, le 12 avril 1961.'],
    ['Quelle invention a permis aux hommes de faire du feu sans attendre la foudre ?', 'frotter des silex ou du bois', ['l’allumette électrique', 'le briquet à gaz', 'la loupe en plastique'], 'À la Préhistoire, on frappait des pierres (silex et pyrite) ou on frottait du bois pour obtenir des étincelles.'],
  ];
  A.GEN.CA2 = {
    main(tier) {
      const r = Math.random();
      if (r < 0.45) return inventorQ(tier);
      if (tier >= 2 && r < 0.6) return firstQ('CA2', tier, INVENTIONS.map((x) => [x[0], x[2]]), true);
      return pickFact('CA2', 'f', tier === 1 ? CA2_FACTS.slice(0, 5) : CA2_FACTS);
    },
    defi() {
      const r = Math.random();
      if (r < 0.4) return firstQ('CA2', 3, INVENTIONS.map((x) => [x[0], x[2]]), true);
      if (r < 0.6) return inventorQ(3);
      return pickFact('CA2', 'f', CA2_FACTS.slice(4));
    },
  };

  /* ===================== Leçons ===================== */
  const L = (code, hooks, screens, plus) => (A.LESSONS[code] = { hooks, screens: [...screens, 'ex', 'check'], plus });
  const H = (title, text) => ({ title, text });
  const V = (title, text, visual) => ({ title, text, get visual() { return typeof visual === 'function' ? visual() : visual; } });

  L('CH1',
    [H('Le temps d’une vie', 'Tes grands-parents sont nés il y a peut-être 70 ans. Les châteaux forts ont 800 ans. Les pyramides, plus de 4 500 ans ! Comment ranger tout ça ?'), H('Une règle pour le temps', 'Pour mesurer une longueur, on a la règle. Pour ranger les événements dans l’ordre, les historiens ont la frise chronologique.')],
    [
      H('Décennie, siècle, millénaire', 'Une décennie, c’est 10 ans. Un siècle, c’est 100 ans. Un millénaire, c’est 1 000 ans, donc 10 siècles.'),
      V('La frise chronologique', 'Sur une frise, on place les événements dans l’ordre, de gauche à droite : le plus ancien à gauche, le plus récent à droite. Comme une ligne des nombres !', () => friseSVG({ mark: ['La prise de la Bastille, 1789', 1789] })),
      H('Trouver le siècle', 'Le 1er siècle va de l’an 1 à l’an 100, le 2e de 101 à 200… Astuce : prends les centaines et ajoute 1. 1515 → 15 + 1 = 16e siècle. Mais 1900 termine le 19e siècle.'),
      H('Les chiffres romains', 'On écrit souvent les siècles en chiffres romains : I = 1, V = 5, X = 10. XV = 15, XIX = 19, XXI = 21. Nous vivons au XXIe siècle.'),
    ],
    H('Pour aller plus loin', 'Il n’y a pas d’« année zéro » : on passe directement de l’an 1 avant J.-C. à l’an 1 après J.-C. C’est pour ça que le 21e siècle a commencé le 1er janvier 2001, et pas en 2000 comme beaucoup de gens l’ont fêté !')
  );
  L('CH2',
    [H('Cinq grands chapitres', 'L’histoire de l’humanité est si longue que les historiens l’ont découpée en cinq grands chapitres, comme un livre. Chacun commence par un événement important.'), H('Où ranger un chevalier ?', 'Un chevalier, un Gaulois, un astronaute, un chasseur de mammouths : ils n’ont pas vécu en même temps. Sais-tu dans quel ordre les placer ?')],
    [
      V('Les cinq périodes', 'La Préhistoire, l’Antiquité, le Moyen Âge, les Temps modernes et l’époque contemporaine. La frise n’est pas à l’échelle : la Préhistoire est de loin la plus longue !', () => friseSVG()),
      H('Les dates qui changent tout', 'Vers 3000 av. J.-C., l’écriture : fin de la Préhistoire. En 476, la chute de Rome : début du Moyen Âge. En 1492, Colomb en Amérique : Temps modernes. En 1789, la Révolution : époque contemporaine.'),
      H('Un exemple par période', 'Préhistoire : les mammouths et Lascaux. Antiquité : les pyramides et les Gaulois. Moyen Âge : les châteaux forts. Temps modernes : Louis XIV et Versailles. Époque contemporaine : la tour Eiffel, les avions, internet.'),
    ],
    H('Pour aller plus loin', 'Ce découpage a été inventé par des historiens européens. En Chine, on découpe plutôt l’histoire par dynasties, les familles d’empereurs. Et la Préhistoire n’a pas fini partout en même temps : l’écriture est arrivée en Gaule bien après l’Égypte !')
  );
  L('CS1',
    [H('Un drôle de poisson', 'La baleine vit dans l’eau, nage et a une queue. Pourtant, ce n’est pas un poisson ! Comment les scientifiques le savent-ils ?'), H('Le grand rangement', 'Il existe plus d’un million d’espèces d’animaux. Pour s’y retrouver, on les range en familles, selon ce qu’ils ont en commun.')],
    [
      H('Les animaux à poils et à plumes', 'Les mammifères ont des poils et allaitent leurs petits : le chat, la vache, la baleine, toi ! Les oiseaux ont des plumes et un bec, et pondent des œufs.'),
      H('Les écailles et la peau nue', 'Les poissons ont des écailles, des nageoires et des branchies. Les reptiles ont une peau sèche à écailles (serpent, tortue). Les amphibiens ont une peau nue et humide (grenouille).'),
      H('Les petites bêtes', 'Les insectes ont 6 pattes et un corps en 3 parties : la tête, le thorax et l’abdomen. L’araignée a 8 pattes : ce n’est pas un insecte.'),
      H('Ce qu’ils mangent', 'Herbivore : il mange des plantes (la vache). Carnivore : il mange d’autres animaux (le lion). Omnivore : il mange de tout (l’ours, le cochon, l’être humain).'),
    ],
    H('Pour aller plus loin', 'L’ornithorynque, en Australie, est un casse-tête : il a un bec de canard, pond des œufs… mais il a des poils et allaite ses petits. C’est un mammifère ! Quand les savants l’ont vu pour la première fois, ils ont cru à une farce.')
  );
  L('CS2',
    [H('Une machine incroyable', 'En ce moment, sans que tu y penses, ton cœur bat, tes poumons respirent et ton cerveau lit cette phrase. Ton corps travaille tout le temps !'), H('Cinq portes vers le monde', 'Comment sais-tu qu’une tarte sort du four ? Tu la vois, tu la sens, tu la goûtes… Tu utilises tes sens.')],
    [
      H('Les cinq sens', 'La vue (les yeux), l’ouïe (les oreilles), l’odorat (le nez), le goût (la langue) et le toucher (la peau). Les sens envoient des messages au cerveau.'),
      H('Les organes qui te font vivre', 'Le cœur pompe le sang. Les poumons font entrer l’air. L’estomac digère les aliments. Le cerveau pense et commande tout le corps.'),
      H('Le squelette et les muscles', 'Le squelette (environ 206 os) soutient le corps et protège les organes : le crâne protège le cerveau, les côtes le cœur et les poumons. Les muscles tirent sur les os pour bouger.'),
      H('Prendre soin de son corps', 'Bien manger, boire de l’eau, bouger, se brosser les dents matin et soir et dormir environ 10 heures par nuit : voilà ce qui aide ton corps à grandir.'),
    ],
    H('Pour aller plus loin', 'Si on mettait bout à bout tous les vaisseaux sanguins d’un adulte, ils feraient plus de deux fois le tour de la Terre ! Et ton cœur bat plus de 100 000 fois par jour sans jamais prendre de pause.')
  );
  L('CS4',
    [H('Le glaçon qui disparaît', 'Pose un glaçon sur une assiette : il devient de l’eau. Laisse l’assiette au soleil : l’eau disparaît. Où est-elle partie ?'), H('Une seule eau, trois formes', 'La neige, la pluie et la buée de la salle de bains : c’est toujours de l’eau, mais sous trois formes différentes.')],
    [
      V('Solide, liquide, gaz', 'Au-dessous de 0 °C, l’eau est solide : c’est la glace. Entre 0 °C et 100 °C, elle est liquide. À 100 °C, elle bout et devient un gaz invisible : la vapeur d’eau.', () => thermoSVG(20)),
      H('Les changements d’état', 'La glace qui fond : c’est la fusion. L’eau qui gèle : la solidification. L’eau qui devient vapeur : l’évaporation. La vapeur qui redevient gouttes (la buée) : la condensation.'),
      H('Le cycle de l’eau', 'Le soleil chauffe la mer : l’eau s’évapore. En altitude, la vapeur se refroidit et forme des nuages. L’eau retombe en pluie ou en neige, coule dans les rivières… et retourne à la mer.'),
    ],
    H('Pour aller plus loin', 'L’eau que tu bois aujourd’hui a peut-être été bue par un dinosaure ! Depuis des millions d’années, c’est toujours la même eau qui tourne dans le cycle : elle ne se crée pas et ne disparaît pas.')
  );
  L('CH3',
    [H('Avant l’écriture', 'Comment connaître la vie de gens qui ne savaient pas écrire ? Grâce aux traces qu’ils ont laissées : outils, os, foyers, peintures. Les archéologues les étudient comme des détectives.'), H('Trois millions d’années', 'Les premiers humains sont apparus en Afrique il y a environ 3 millions d’années. La Préhistoire est la plus longue période de notre histoire.')],
    [
      H('Chasseurs et cueilleurs', 'Les premiers hommes étaient nomades : ils suivaient les troupeaux de rennes ou de bisons, chassaient, pêchaient et cueillaient des fruits. Ils taillaient des outils en pierre, le silex.'),
      H('Le feu', 'Il y a plus de 400 000 ans, les hommes apprennent à maîtriser le feu. Il chauffe, éclaire, cuit la viande et éloigne les animaux sauvages.'),
      H('Les premiers artistes', 'Il y a environ 18 000 ans, des hommes peignent des chevaux, des taureaux et des cerfs sur les murs de la grotte de Lascaux, en Dordogne, avec des terres colorées et du charbon.'),
      H('Les premiers agriculteurs', 'Il y a environ 10 000 ans, au Néolithique, les hommes cultivent des céréales et élèvent des animaux. Ils deviennent sédentaires et construisent des villages. Ils dressent aussi des menhirs, comme à Carnac.'),
    ],
    H('Pour aller plus loin', 'La grotte de Lascaux a été découverte en 1940 par quatre adolescents qui cherchaient leur chien, Robot, tombé dans un trou ! Pour protéger les peintures, la grotte est fermée : on visite une copie parfaite, Lascaux IV.')
  );
  L('CH4',
    [H('Nos ancêtres les Gaulois ?', 'Il y a plus de 2 000 ans, la France s’appelait la Gaule. Elle était habitée par des dizaines de peuples, souvent rivaux : les Gaulois.'), H('Le choc de deux mondes', 'D’un côté, les Gaulois et leurs villages. De l’autre, Rome, une puissante cité qui a conquis tout le tour de la Méditerranée. Qui va gagner ?')],
    [
      H('Les Gaulois', 'Les Gaulois étaient agriculteurs, éleveurs, et d’excellents artisans : ils ont inventé le tonneau ! Leurs prêtres, les druides, étaient aussi des savants.'),
      H('Vercingétorix contre Jules César', 'Le général romain Jules César envahit la Gaule. Le chef gaulois Vercingétorix unit les peuples contre lui, mais il est vaincu à Alésia, en 52 av. J.-C.'),
      H('La Gaule romaine', 'La Gaule devient romaine. Les Romains construisent des routes, des villes avec des thermes, des arènes et des aqueducs comme le pont du Gard. Lutèce deviendra Paris.'),
      H('Une langue qui reste', 'Les Gaulois adoptent peu à peu le latin, la langue des Romains. Le français vient du latin ! « Aqua » a donné « eau », « mater » a donné « mère ».'),
    ],
    H('Pour aller plus loin', 'On imagine souvent les Gaulois avec un casque à ailes : c’est une invention du 19e siècle ! Et les Gaulois n’étaient pas sales ni barbares : les Romains ont même copié leurs savons et leurs braies, l’ancêtre du pantalon.')
  );
  L('CH5',
    [H('Mille ans de chevaliers', 'Le Moyen Âge dure près de mille ans, de 476 à 1492. C’est l’époque des rois, des châteaux forts, des chevaliers et des grandes cathédrales.'), H('À l’assaut !', 'Des murs épais, un fossé rempli d’eau, un pont qu’on relève… Comment prendre un château fort ? Et comment le défendre ?')],
    [
      H('Des rois puissants', 'Clovis, roi des Francs, est baptisé vers 500. Charlemagne devient empereur en l’an 800. En 987, Hugues Capet devient roi : ses descendants régneront plus de 800 ans.'),
      V('Le château fort', 'Le seigneur vit dans son château fort. A : le donjon, la tour la plus haute. B : le pont-levis, qu’on relève pour fermer l’entrée. C : les douves, le fossé plein d’eau. D : le rempart, le mur épais. E : les créneaux, pour tirer à l’abri.', () => castleSVG([0, 1, 2, 3, 4])),
      H('Ceux qui prient, combattent, travaillent', 'Les moines et les prêtres prient. Les seigneurs et les chevaliers combattent. Les paysans, de loin les plus nombreux, cultivent la terre et paient des taxes au seigneur.'),
      H('Jeanne d’Arc', 'Pendant la guerre de Cent Ans contre les Anglais, une jeune paysanne, Jeanne d’Arc, délivre la ville d’Orléans en 1429 et fait sacrer le roi Charles VII à Reims.'),
    ],
    H('Pour aller plus loin', 'Les premiers châteaux étaient en bois, construits sur une butte de terre : la motte. Ils brûlaient trop facilement ! Vers l’an 1000, on commence à les bâtir en pierre. Une armure de chevalier pesait environ 25 kg, à peu près le poids d’un enfant de 8 ans.')
  );
  L('CS3',
    [H('Notre adresse dans l’espace', 'Tu habites une maison, dans une ville, dans un pays, sur la planète Terre… qui tourne autour d’une étoile, le Soleil. Bienvenue dans le système solaire !'), H('Le jour et la nuit', 'Le Soleil ne se couche jamais vraiment. C’est la Terre qui tourne ! Alors, pourquoi fait-il nuit ?')],
    [
      V('Le Soleil et ses 8 planètes', 'Le Soleil est une étoile. Autour de lui tournent 8 planètes : Mercure, Vénus, la Terre, Mars, Jupiter, Saturne, Uranus et Neptune. Phrase magique : « Me Voici Toute Mouillée, Je Suis Une Nageuse ».', () => solarSVG({ labels: true })),
      H('Petites rocheuses, grosses gazeuses', 'Les 4 premières planètes sont petites et rocheuses. Les 4 suivantes sont des géantes de gaz ou de glace. Jupiter est la plus grande, Saturne a de beaux anneaux, Mars est la planète rouge.'),
      H('Un jour, un an', 'La Terre tourne sur elle-même en 24 heures : le côté face au Soleil a le jour, l’autre la nuit. Elle fait le tour du Soleil en 365 jours : c’est une année.'),
      H('La Lune', 'La Lune est le satellite de la Terre : elle tourne autour de nous en un peu moins d’un mois. Elle ne brille pas toute seule, elle renvoie la lumière du Soleil.'),
    ],
    H('Pour aller plus loin', 'Si le Soleil était un ballon de basket, la Terre serait une tête d’épingle placée à 30 mètres ! Et Neptune serait à presque 1 kilomètre. L’espace est surtout… vide.')
  );
  L('CA1',
    [H('Le tour du monde en monuments', 'Une tour de fer à Paris, une muraille de milliers de kilomètres en Chine, des pyramides dans le désert : partons faire le tour des merveilles du monde !'), H('Le sourire le plus célèbre', 'Chaque année, des millions de visiteurs font la queue au Louvre pour voir un petit tableau de 77 cm. Lequel ?')],
    [
      H('Monuments de France', 'La tour Eiffel (Paris, 1889), le château de Versailles, l’Arc de triomphe et le Mont-Saint-Michel, une abbaye sur une île en Normandie.'),
      H('Merveilles du monde', 'Le Colisée à Rome (Italie), la statue de la Liberté à New York (États-Unis), la Grande Muraille en Chine, les pyramides en Égypte, le Taj Mahal en Inde, Big Ben à Londres.'),
      H('Peintres et sculpteurs', 'La Joconde est de Léonard de Vinci, les Tournesols de Van Gogh, les Nymphéas de Monet, Guernica de Picasso. Le Penseur est une sculpture de Rodin.'),
      H('Écrivains et musiciens', 'Victor Hugo a écrit les Misérables, Jules Verne Vingt mille lieues sous les mers, La Fontaine des fables, Charles Perrault des contes. Mozart a composé la Flûte enchantée.'),
    ],
    H('Pour aller plus loin', 'La tour Eiffel grandit l’été ! Avec la chaleur, le fer se dilate et elle peut prendre jusqu’à 15 cm. Elle est repeinte tous les 7 ans environ, avec 60 tonnes de peinture.')
  );
  L('CH6',
    [H('Le roi, c’est l’État', 'Pendant des siècles, la France est gouvernée par un roi qui a tous les pouvoirs. Louis XIV, le Roi-Soleil, règne 72 ans depuis son château de Versailles.'), H('Le 14 juillet', 'Pourquoi le 14 juillet y a-t-il un défilé et des feux d’artifice ? Que s’est-il passé ce jour-là, il y a plus de 200 ans ?')],
    [
      H('La Révolution de 1789', 'En 1789, le peuple a faim et paie beaucoup d’impôts. Le 14 juillet, les Parisiens prennent la Bastille, une prison du roi. En août, la Déclaration des droits de l’homme dit que les hommes naissent libres et égaux.'),
      H('La fin de la monarchie', 'En 1792, la France devient une République : il n’y a plus de roi. Le roi Louis XVI est exécuté en 1793. Puis, en 1804, Napoléon Bonaparte se fait sacrer empereur.'),
      H('Les symboles de la République', 'La devise : Liberté, Égalité, Fraternité. Le drapeau bleu, blanc, rouge. L’hymne : la Marseillaise. Marianne. Et la fête nationale le 14 juillet.'),
      H('Des droits pour tous', 'En 1848, l’esclavage est aboli. En 1881-1882, Jules Ferry rend l’école gratuite et obligatoire. En 1944, les femmes obtiennent le droit de vote.'),
    ],
    H('Pour aller plus loin', 'Après la prise de la Bastille, la prison a été démolie pierre par pierre. Un entrepreneur malin, Palloy, a taillé des pierres en petites Bastilles miniatures et les a vendues dans toute la France, comme des souvenirs !')
  );
  L('CA2',
    [H('Le monde sans…', 'Imagine un monde sans livres imprimés, sans lumière électrique, sans téléphone ni cinéma. C’était le monde il y a seulement 200 ans !'), H('Des idées qui changent tout', 'Derrière chaque invention, il y a des femmes et des hommes curieux, qui ont essayé, raté, recommencé.')],
    [
      H('Lire et écrire', 'Vers 1450, Gutenberg invente l’imprimerie : les livres deviennent nombreux et moins chers. En 1829, Louis Braille publie une écriture en points pour les aveugles.'),
      H('Voler !', 'En 1783, les frères Montgolfier font voler la première montgolfière. En 1903, les frères Wright font voler le premier avion à moteur. En 1969, l’homme marche sur la Lune.'),
      H('Voir et entendre de loin', 'La photographie (Niépce, 1827), le téléphone (Graham Bell, 1876), l’ampoule électrique (Edison, 1879), le cinéma (les frères Lumière, 1895), le Web (Tim Berners-Lee, 1990).'),
      H('Soigner', 'En 1885, Louis Pasteur invente le vaccin contre la rage. Marie Curie découvre la radioactivité et reçoit deux prix Nobel, en physique (1903) et en chimie (1911).'),
    ],
    H('Pour aller plus loin', 'Beaucoup d’inventions sont nées par hasard ! En 1928, Alexander Fleming part en vacances en laissant traîner des boîtes de culture. À son retour, une moisissure a tué les microbes : c’est la découverte de la pénicilline, le premier antibiotique.')
  );
})(typeof window !== 'undefined' ? window : globalThis);
