/* Outils communs aux matières du CE2 au CM2 (EMC, sciences, musique, arts, sport) : création d'une matière, banques de questions, vrai ou faux, classement, intrus, leçons. */
(function (g) {
  const A = g.A;
  const { R, pick, shuffle } = A;
  const fp = (...p) => p.join('|');

  // Déclare (ou complète) une matière active
  function subject(id, name, o) {
    const sub = A.subject(id) || (A.SUBJECTS.push({ id, name }), A.subject(id));
    Object.assign(sub, { name, active: true }, o);
    return sub;
  }

  // QCM : une bonne réponse et des intrus (o.n choix au total, 4 par défaut)
  function qcm(code, tag, text, good, bad, sol, hint, o = {}) {
    const others = shuffle([...new Set(bad)].filter((b) => b !== good)).slice(0, (o.n || 4) - 1);
    const choices = o.keepOrder ? o.keepOrder.filter((x) => x === good || others.includes(x)) : shuffle([good, ...others]);
    return { form: 'qcm', fp: fp(code, tag, text), text, choices, answer: choices.indexOf(good), solution: sol || '', hint: hint || 'Élimine d’abord les réponses impossibles, puis repense à la leçon.', visual: o.visual };
  }
  // Fiche [question, bonne réponse, [intrus], explication, indice?]
  const fact = (code, tag, f, o = {}) => qcm(code, tag, f[0], f[1], f[2], f[3], f[4], o);
  function pickFact(code, tag, bank, o = {}) {
    const i = R(0, bank.length - 1);
    return fact(code, tag + i, bank[i], { ...o, visual: o.visual || bank[i][5] });
  }
  // Vrai ou faux : [affirmation, vrai?, explication]
  function trueFalse(code, tag, bank, hint) {
    const i = R(0, bank.length - 1);
    const [s, ok, sol] = bank[i];
    const choices = ['Vrai', 'Faux'];
    return { form: 'qcm', fp: fp(code, tag + i), text: `Vrai ou faux ? ${s}`, choices, answer: ok ? 0 : 1, solution: sol, hint: hint || 'Lis bien chaque mot de la phrase : un seul mot peut la rendre fausse.' };
  }
  // Classement : un élément, dans quelle famille ? cats = { famille: [éléments] }
  function sortQ(code, tag, cats, textFn, solFn, hint, o = {}) {
    const names = Object.keys(cats);
    const cat = pick(names);
    const item = pick(cats[cat]);
    return qcm(code, tag, textFn(item), cat, names, solFn(item, cat), hint, { n: Math.min(o.n || 4, names.length), keepOrder: o.keepOrder ? names : null, visual: o.visual && o.visual(item, cat) });
  }
  // Intrus : trois éléments d'une famille et un d'une autre
  function oddQ(code, tag, cats, textFn, hint) {
    const names = Object.keys(cats).filter((k) => cats[k].length >= 3);
    const cat = pick(names);
    const other = pick(Object.keys(cats).filter((k) => k !== cat));
    const odd = pick(cats[other]);
    const three = shuffle(cats[cat]).slice(0, 3);
    const choices = shuffle([...three, odd]);
    return { form: 'qcm', fp: fp(code, tag, [...three].sort().join(), odd), text: textFn(cat), choices, answer: choices.indexOf(odd), solution: `${odd.charAt(0).toUpperCase() + odd.slice(1)} fait partie de la famille « ${other} », les trois autres de « ${cat} ».`, hint: hint || 'Cherche ce que trois réponses ont en commun.' };
  }
  const num = (code, tag, text, answer, unit, sol, hint, o = {}) => ({ form: 'num', fp: fp(code, tag, text), text, answer, unit, solution: sol, hint, visual: o.visual });

  // Tirage pondéré : [[poids, fonction], …]
  function mix(list) {
    const tot = list.reduce((s, [w]) => s + w, 0);
    let r = Math.random() * tot;
    for (const [w, f] of list) if ((r -= w) < 0) return f();
    return list[list.length - 1][1]();
  }

  // Leçons : 2 accroches, des écrans, deux exemples et un essai, puis le « pour aller plus loin »
  const L = (code, hooks, screens, plus) => (A.LESSONS[code] = { hooks, screens: [...screens, 'ex', 'check'], plus });
  const H = (title, text) => ({ title, text });
  const V = (title, text, visual) => ({ title, text, get visual() { return typeof visual === 'function' ? visual() : visual; } });

  // Petits dessins
  const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" font-family="Nunito,system-ui,sans-serif" font-weight="${o.w || 800}" font-size="${o.s || 15}" fill="${o.c || '#1a2b30'}">${t}</text>`;

  A.MAT = { subject, qcm, fact, pickFact, trueFalse, sortQ, oddQ, num, mix, L, H, V, T, fp };
})(typeof window !== 'undefined' ? window : globalThis);
