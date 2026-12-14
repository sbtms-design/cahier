/* Module Anglais : domaines, notions, lexique, voix anglaise, générateurs et leçons (premier lot : 11 notions, du CE2 au CM1). */
(function (g) {
  const A = g.A;
  const { R, pick, shuffle } = A;
  const fpTag = (...p) => p.join('|');

  /* ===================== Domaines, notions, programme complet ===================== */
  const domains = [
    { id: 'P', name: 'Parler et dialoguer', color: '--mes' },
    { id: 'E', name: 'Écouter et prononcer', color: '--geo' },
    { id: 'V', name: 'Vocabulaire', color: '--calc' },
    { id: 'G', name: 'Grammaire', color: '--num' },
    { id: 'L', name: 'Lire et écrire', color: '--frac' },
    { id: 'C', name: 'Culture', color: '--prob' },
  ];
  const notions = [
    { code: 'EP1', domain: 'P', title: 'Saluer et se présenter', short: 'Hello !', level: 'CE2', prereq: [] },
    { code: 'EE1', domain: 'E', title: 'L’alphabet et l’épellation', short: 'L’alphabet', level: 'CE2', prereq: [] },
    { code: 'EV1', domain: 'V', title: 'Les nombres de 0 à 100', short: 'Les nombres', level: 'CE2', prereq: [] },
    { code: 'EV2', domain: 'V', title: 'Les couleurs', short: 'Les couleurs', level: 'CE2', prereq: [] },
    { code: 'EV3', domain: 'V', title: 'Les animaux', short: 'Les animaux', level: 'CE2', prereq: ['EV2'] },
    { code: 'EV4', domain: 'V', title: 'La famille', short: 'La famille', level: 'CE2', prereq: ['EP1'] },
    { code: 'EV5', domain: 'V', title: 'Le corps', short: 'Le corps', level: 'CM1', prereq: ['EV1'] },
    { code: 'EV6', domain: 'V', title: 'Les jours, les mois et les saisons', short: 'Jours et mois', level: 'CM1', prereq: ['EV1'] },
    { code: 'EG1', domain: 'G', title: 'Le verbe be : I am, you are, he is…', short: 'Le verbe be', level: 'CM1', prereq: ['EP1'] },
    { code: 'EG2', domain: 'G', title: 'have got et like', short: 'have got, like', level: 'CM1', prereq: ['EG1', 'EV3'] },
    { code: 'EE2', domain: 'E', title: 'Comprendre une phrase à l’oral', short: 'Écoute de phrases', level: 'CM1', prereq: ['EV2', 'EV3'] },
  ];
  // Le reste du programme, du CE2 à la 3e (cycle 3 puis cycle 4, niveaux A1 à A2+), par domaine.
  const upcoming = {
    P: ['Demander son chemin', 'Faire des achats', 'Raconter sa journée', 'Donner son avis', 'Débattre'],
    E: ['Comprendre une consigne', 'Chansons et comptines', 'Comprendre une histoire', 'Documents audio authentiques'],
    V: ['La maison', 'L’école', 'La nourriture', 'Les vêtements', 'Le temps qu’il fait', 'Sports et loisirs', 'La ville', 'Les métiers'],
    G: ['can / can’t', 'Le présent simple', 'Le présent en -ing', 'Le prétérit', 'Les comparatifs', 'Le futur', 'Le present perfect', 'Les modaux'],
    L: ['Lire une carte postale', 'Écrire un message', 'Lire un récit', 'Écrire un récit au passé'],
    C: ['Londres et le Royaume-Uni', 'Halloween, Thanksgiving…', 'Les pays anglophones', 'Grands personnages'],
  };
  const sub = A.subject('anglais') || (A.SUBJECTS.push({ id: 'anglais', name: 'Anglais' }), A.subject('anglais'));
  Object.assign(sub, { active: true, domains, notions, upcoming, tint: { bg: 'var(--num)', sh: '#6d47a3' } });

  // Cadeau de badge pour la chambre
  A.CATALOG && A.CATALOG.push({ id: 'fanions-uk', name: 'Fanions de Londres', price: 0, model: 'fanions', kind: 'wall', color: '#c8102e', badge: 'globe-trotter' });
  // Badges de l'anglais (ajoutés à la liste générale par app.js)
  const st = (p, c) => (p.notions[c] && p.notions[c].stars) || 0;
  A.BADGES_EXTRA = (A.BADGES_EXTRA || []).concat([
    { id: 'hello', name: 'Hello !', desc: 'Réussir une première notion d’anglais', test: (p) => notions.some((n) => st(p, n.code) >= 1) },
    { id: 'globe-trotter', name: 'Globe-trotter', desc: '5 notions d’anglais réussies', gift: 'fanions-uk', test: (p) => notions.filter((n) => st(p, n.code) >= 1).length >= 5 },
    { id: 'zoo', name: 'Gardien du zoo', desc: 'Les animaux en anglais à 2 étoiles', test: (p) => st(p, 'EV3') >= 2 },
    { id: 'speller', name: 'Champion d’épellation', desc: 'L’alphabet anglais à 3 étoiles', test: (p) => st(p, 'EE1') >= 3 },
  ]);

  /* ===================== Voix anglaise ===================== */
  // L'anglais est encadré par deux « word joiners » invisibles (U+2060) : on le voit « dog », la voix le lit en anglais.
  const J = '⁠';
  const SLOW = '⁢'; // en tête du texte : lecture lente
  const en = (s) => `« ${J}${s}${J} »`;
  const enRaw = (s) => J + s + J;
  A.en = en;
  let enVoice = null,
    frVoice = null;
  const pickVoices = () => {
    try {
      const vs = speechSynthesis.getVoices();
      enVoice = vs.find((v) => /^en(-|_)GB/i.test(v.lang)) || vs.find((v) => /^en(-|_)(US|AU|IE)/i.test(v.lang)) || vs.find((v) => /^en/i.test(v.lang)) || null;
      frVoice = vs.find((v) => /^fr(-|_)FR/i.test(v.lang)) || vs.find((v) => /^fr/i.test(v.lang)) || null;
    } catch (e) {}
  };
  try {
    pickVoices();
    speechSynthesis.addEventListener('voiceschanged', pickVoices);
  } catch (e) {}
  // découpe un texte en morceaux français et anglais
  A.enSegments = (t) => {
    const out = [];
    String(t)
      .split(J)
      .forEach((s, i) => {
        if (i % 2) out.push({ en: true, t: s });
        else {
          const f = s.replace(/[«»]/g, ' ').replace(/ /g, ' ');
          if (f.replace(/[\s.,:;!?]/g, '')) out.push({ en: false, t: f });
        }
      });
    return out;
  };
  const baseSpeak = A.speak;
  A.speak = (t) => {
    t = String(t);
    if (!t.includes(J)) return baseSpeak(t);
    const slow = t.startsWith(SLOW);
    try {
      speechSynthesis.cancel();
      for (const s of A.enSegments(t.replace(SLOW, ''))) {
        const u = new SpeechSynthesisUtterance(s.en ? s.t : A.sayify(s.t));
        u.lang = s.en ? 'en-GB' : 'fr-FR';
        const v = s.en ? enVoice : frVoice;
        if (v) u.voice = v;
        u.rate = s.en ? (slow ? 0.55 : 0.8) : 0.95;
        speechSynthesis.speak(u);
      }
    } catch (e) {}
  };

  /* ===================== Outils de correction ===================== */
  const clean = (s) =>
    String(s == null ? '' : s)
      .replace(new RegExp(`[${J}${SLOW}«»"“”]`, 'g'), '')
      .replace(/[’‘`´]/g, "'")
      .replace(/ /g, ' ')
      .replace(/-/g, ' ')
      .replace(/\s+([,.!?])/g, '$1')
      .replace(/[.!?]+\s*$/, '')
      .replace(/\s+/g, ' ')
      .trim();
  const lev = (a, b) => {
    const m = a.length,
      n = b.length;
    const d = Array.from({ length: m + 1 }, (_, i) => [i]);
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  };
  // fautes d'orthographe plausibles (à la française, lettres muettes, doubles consonnes…) pour les pièges
  const MIS = [
    [/ee/, 'ea'], [/ea/, 'ee'], [/oo/, 'ou'], [/ou/, 'ow'], [/ow/, 'ou'], [/th/, 'f'], [/th/, 't'], [/wh/, 'w'], [/^kn/, 'n'], [/igh/, 'ai'], [/gh/, ''], [/ph/, 'f'], [/ck/, 'k'],
    [/ie/, 'ei'], [/ei/, 'ie'], [/([^aeiou])er$/, '$1re'], [/y$/, 'i'], [/y$/, 'ie'], [/([^aeiou][aeiouy][^aeiouy])e$/, '$1'], [/([bcdfglmnprstz])\1/, '$1'], [/([aeiou])([bcdfglmnprt])([aeiouy])/, '$1$2$2$3'],
    [/u/, 'ou'], [/i([^aeiou])e$/, 'ai$1'], [/c(?!h)/, 'k'], [/w(?!h)/, 'v'], [/a/, 'e'], [/e(?!$)/, 'a'], [/dn/, 'n'], [/a(?=[^aeiou]e)/, 'ai'],
  ];
  const misspell = (w) => {
    const ws = String(w).split(' ');
    const k = ws.reduce((m, x, i) => (x.length > ws[m].length ? i : m), 0);
    const base = ws[k];
    const out = new Set();
    for (const [re, rep] of shuffle(MIS)) {
      const v = base.replace(re, rep);
      if (v !== base && v.length >= 2) out.add(v);
    }
    // en dernier recours seulement : deux lettres inversées
    for (let i = 1; i < base.length - 2 && out.size < 6; i++) out.add(base.slice(0, i) + base[i + 1] + base[i] + base.slice(i + 2));
    // mots courts : une voyelle changée, une consonne doublée, un e muet ajouté
    if (out.size < 6) {
      const V = 'aeiou';
      base.split('').forEach((ch, i) => {
        if (V.includes(ch)) for (const r of shuffle(V.split('')).slice(0, 2)) if (r !== ch) out.add(base.slice(0, i) + r + base.slice(i + 1));
      });
      if (/[bcdfgklmnprst]$/.test(base)) out.add(base + base.slice(-1)), out.add(base + 'e');
    }
    return [...out].filter((v) => v.toLowerCase() !== base.toLowerCase()).map((v) => ws.map((x, i) => (i === k ? v : x)).join(' '));
  };
  // autrefois « écris en anglais » : maintenant on choisit la bonne écriture parmi des pièges.
  // goods : réponses justes (la première est montrée). o.traps : pièges choisis en priorité. o.caps : majuscule exigée. o.fr : le mot français (piège).
  const typed = (code, key, text, goods, o = {}) => {
    goods = [].concat(goods);
    const main = goods[0];
    const n = o.n || 5;
    const eqI = (r) => goods.some((x) => clean(r).toLowerCase() === clean(x).toLowerCase());
    const isGood = (r) => (o.caps ? goods.some((x) => clean(r) === clean(x)) : eqI(r));
    const uniq = (xs) => {
      const seen = new Set(goods.map((x) => clean(x)));
      return xs.filter((x) => {
        const c = clean(x);
        if (!c || seen.has(c) || isGood(x)) return false;
        seen.add(c);
        return true;
      });
    };
    const first = uniq([...(o.caps ? [main.toLowerCase()] : []), ...(o.fr ? [o.fr] : []), ...(o.traps || [])]);
    const more = uniq(misspell(main));
    // o.grammar : seulement les pièges de grammaire donnés ; sinon on garde au moins une faute d'orthographe
    const nFirst = o.grammar ? first.length : Math.min(first.length, n - 2);
    const picked = [...first.slice(0, nFirst)];
    for (const x of [...more, ...first.slice(nFirst)]) if (picked.length < n - 1 && !picked.includes(x)) picked.push(x);
    const choices = shuffle([main, ...picked]);
    return {
      form: 'qcm',
      lang: 'en',
      fp: fpTag(code, key),
      text,
      say: o.say,
      visual: o.visual,
      choices,
      answer: choices.indexOf(main),
      answerText: en(main),
      hint: o.hint,
      solution: o.solution,
      diagnose: (i) => {
        const r = choices[i];
        const v = clean(r).toLowerCase();
        if (o.caps && eqI(r)) return { key: 'majuscule', msg: o.capsMsg || 'Presque ! En anglais, ce mot prend une majuscule.' };
        if (o.fr && v === clean(o.fr).toLowerCase()) return { key: 'francais', msg: 'Ça, c’est le mot en français. Il faut le choisir en anglais !' };
        if (o.diag) {
          const d = o.diag(v);
          if (d) return d;
        }
        if (goods.some((x) => lev(v, clean(x).toLowerCase()) <= Math.max(1, Math.floor(clean(x).length / 4)))) return { key: 'orthographe', msg: 'Presque ! Il y a une petite erreur d’orthographe. Compare lettre par lettre.' };
        return null;
      },
    };
  };
  // QCM ; o.enChoices : les choix sont en anglais (la réponse est alors lue en anglais)
  const qcm = (code, key, text, good, others, o = {}) => {
    const choices = shuffle([good, ...shuffle([...new Set(others)].filter((x) => x !== good)).slice(0, (o.n || 4) - 1)]);
    return {
      form: 'qcm',
      lang: 'en',
      fp: fpTag(code, key),
      text,
      say: o.say,
      visual: o.visual,
      listen: o.listen,
      bigChoices: o.big,
      choices,
      answer: choices.indexOf(good),
      answerText: o.enChoices ? en(good) : good,
      hint: o.hint,
      solution: o.solution,
      diagnose: o.diagnose ? (i) => o.diagnose(choices[i]) : undefined,
    };
  };
  // bouton « Écouter » (et lentement) pour les questions d'écoute
  const listenBox = (s, extra = '') =>
    `<div class="enl" style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:6px 0">${extra}<button class="btn" type="button" data-act="say" data-arg="${A.esc(en(s))}">Écouter</button><button class="btn ghost" type="button" data-act="say" data-arg="${A.esc(SLOW + en(s))}">Lentement</button></div>`;
  const bigPic = (t) => `<div style="font-size:84px;line-height:1.1;text-align:center" aria-hidden="true">${t}</div>`;
  const bigTxt = (t) => `<div style="font-family:'Baloo 2';font-size:64px;font-weight:800;text-align:center;line-height:1.1">${A.esc(t)}</div>`;
  const swatch = (hex) => `<div style="width:120px;height:120px;margin:4px auto;border-radius:26px;background:${hex};border:3px solid var(--line2);box-shadow:0 4px 0 var(--line2)" aria-hidden="true"></div>`;
  const capE = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  /* ===================== EP1 : saluer et se présenter ===================== */
  const GREET = [
    ['Hello!', 'Bonjour ! (ou salut !)'],
    ['Goodbye!', 'Au revoir !'],
    ['Thank you!', 'Merci !'],
    ['Please', 'S’il te plaît'],
    ['Yes', 'Oui'],
    ['No', 'Non'],
    ['Sorry!', 'Pardon ! (ou désolé !)'],
    ['Good morning!', 'Bonjour ! (le matin)'],
    ['Good night!', 'Bonne nuit !'],
    ['Good evening!', 'Bonsoir !'],
    ['See you!', 'À bientôt !'],
    ['How are you?', 'Comment vas-tu ?'],
    ['What’s your name?', 'Comment t’appelles-tu ?'],
    ['My name is Tom.', 'Je m’appelle Tom.'],
    ['How old are you?', 'Quel âge as-tu ?'],
    ['I’m nine.', 'J’ai neuf ans.'],
    ['I’m fine, thank you.', 'Je vais bien, merci.'],
    ['Nice to meet you!', 'Enchanté !'],
    ['Where do you live?', 'Où habites-tu ?'],
    ['I live in Lyon.', 'J’habite à Lyon.'],
  ];
  const SITU = [
    ['Tu arrives à l’école le matin et tu vois ta maîtresse d’anglais.', 'Good morning!'],
    ['Tu quittes ton ami à la fin de la journée.', 'Goodbye!'],
    ['Quelqu’un t’offre un cadeau.', 'Thank you!'],
    ['Tu marches sur le pied de quelqu’un sans faire exprès.', 'Sorry!'],
    ['Tu vas te coucher.', 'Good night!'],
    ['Il est 20 h, tu arrives chez tes voisins anglais.', 'Good evening!'],
    ['Tu veux savoir comment s’appelle un nouvel élève.', 'What’s your name?'],
    ['Tu veux savoir si ton ami va bien.', 'How are you?'],
    ['Tu veux savoir l’âge de ton correspondant.', 'How old are you?'],
    ['Tu rencontres quelqu’un pour la première fois.', 'Nice to meet you!'],
  ];
  const SITU_ALL = [...new Set(SITU.map((s) => s[1]).concat(['Hello!', 'Please', 'See you!']))];
  const NAMES = ['Tom', 'Lucy', 'Leo', 'Emma', 'Sam', 'Lily', 'Jack', 'Mia', 'Ben', 'Amy'];
  const CITIES = ['London', 'Paris', 'Lyon', 'Nantes', 'Dublin', 'New York', 'Lille', 'Bordeaux'];
  const NUMW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  const TENS = { 20: 'twenty', 30: 'thirty', 40: 'forty', 50: 'fifty', 60: 'sixty', 70: 'seventy', 80: 'eighty', 90: 'ninety' };
  const numW = (n) => (n <= 20 ? NUMW[n] : n === 100 ? 'one hundred' : n % 10 === 0 ? TENS[n] : TENS[n - (n % 10)] + '-' + NUMW[n % 10]);
  const dialog = () => {
    const nm = pick(NAMES),
      age = R(7, 12),
      city = pick(CITIES);
    return pick([
      ['What’s your name?', `My name is ${nm}.`, [`I’m ${age}.`, `I live in ${city}.`, 'I’m fine, thank you.', 'Goodbye!']],
      ['How old are you?', `I’m ${numW(age)}.`, [`My name is ${nm}.`, `I live in ${city}.`, 'I’m fine, thank you.', `I have ${numW(age)} years.`]],
      ['How are you?', 'I’m fine, thank you.', [`My name is ${nm}.`, `I’m ${numW(age)}.`, 'Good night!', 'Yes, please.']],
      ['Where do you live?', `I live in ${city}.`, [`My name is ${nm}.`, `I’m ${numW(age)}.`, 'I’m fine, thank you.', 'Thank you!']],
      ['Thank you!', 'You’re welcome!', ['Good morning!', 'Sorry!', 'Please', 'How are you?']],
      ['Nice to meet you!', 'Nice to meet you too!', ['Good night!', 'I’m nine.', 'Sorry!', 'Please']],
    ]);
  };
  // les pièges du français (défi)
  const TRAPS = [
    ['J’ai neuf ans.', 'I’m nine.', ['I have nine years.', 'I am nine years.', 'I have got nine.']],
    ['Comment t’appelles-tu ?', 'What’s your name?', ['How is your name?', 'How do you call you?', 'What your name is?']],
    ['Je m’appelle Lucy.', 'My name is Lucy.', ['I call me Lucy.', 'Me name is Lucy.', 'I am call Lucy.']],
    ['Comment vas-tu ?', 'How are you?', ['How go you?', 'How you are?', 'What are you?']],
    ['Où habites-tu ?', 'Where do you live?', ['Where you live?', 'Where are you live?', 'Where do you lives?']],
    ['J’habite à Londres.', 'I live in London.', ['I live at London.', 'I am live in London.', 'I living in London.']],
    ['J’ai faim.', 'I’m hungry.', ['I have hungry.', 'I have hunger.', 'I am hunger.']],
  ];
  A.GEN.EP1 = {
    main(tier) {
      if (tier === 1) {
        const pool = GREET.slice(0, 11);
        const [e, f] = pick(pool);
        if (A.chance(0.5))
          return qcm('EP1', 'ef|' + e, `Que veut dire ${en(e)} ?`, f, pool.map((x) => x[1]), { n: 3, hint: 'Écoute bien le mot. Pense à la situation où on le dit.', solution: `${en(e)} veut dire « ${f} ».` });
        return qcm('EP1', 'fe|' + e, `Comment dit-on « ${f} » en anglais ?`, e, pool.map((x) => x[0]), { n: 3, enChoices: true, hint: 'Touche le haut-parleur pour entendre la question.', solution: `« ${f} » se dit ${en(e)}.` });
      }
      if (tier === 2) {
        if (A.chance(0.5)) {
          const [s, e] = pick(SITU);
          return qcm('EP1', 'sit|' + e, `${s} Que dis-tu ?`, e, SITU_ALL, { enChoices: true, hint: 'Good morning, c’est le matin ; good evening, le soir ; good night, au moment d’aller dormir.', solution: `On dit ${en(e)}.` });
        }
        const [qq, good, bad] = dialog();
        return qcm('EP1', 'dia|' + qq + good, `On te demande ${en(qq)} Que réponds-tu ?`, good, bad, { enChoices: true, hint: 'Écoute bien le premier mot de la question : what (quoi), how (comment), where (où), how old (quel âge).', solution: `${en(qq)} → ${en(good)}` });
      }
      // palier 3 : compléter en écrivant
      const nm = pick(NAMES),
        age = R(7, 12),
        city = pick(CITIES);
      const T3 = [
        [`My ___ is ${nm}.`, 'name', 'Je m’appelle…', `My name is ${nm}.`, ['nom', 'names', 'game']],
        ['How ___ you?', 'are', 'Comment vas-tu ?', 'How are you?', ['is', 'am', 'old']],
        ['I’m ___, thank you.', 'fine', 'Je vais bien, merci.', 'I’m fine, thank you.', ['fin', 'good', 'nine']],
        ['___ old are you?', 'How', 'Quel âge as-tu ?', 'How old are you?', ['What', 'Who', 'Hou']],
        [`I ___ in ${city}.`, 'live', `J’habite à ${city}.`, `I live in ${city}.`, ['leave', 'life', 'lives']],
        ['Good ___!', 'night', 'Bonne nuit !', 'Good night!', ['nigth', 'morning', 'evening']],
        ['Good ___!', 'morning', 'Bonjour ! (le matin)', 'Good morning!', ['night', 'mourning', 'evening']],
        [`I’m ___.`, numW(age), `J’ai ${age} ans.`, `I’m ${numW(age)}.`, [numW(age + 1), numW(age - 1), numW(age + 10)]],
        ['Thank ___!', 'you', 'Merci !', 'Thank you!', ['your', 'yu', 'to']],
        ['What’s your ___?', 'name', 'Comment t’appelles-tu ?', 'What’s your name?', ['nom', 'age', 'naim']],
      ];
      const [t, w, f, full, tr] = pick(T3);
      return typed('EP1', 't3|' + t + w, `Complète en anglais (« ${f} ») : ${en(t)}`, w, { traps: tr, hint: 'Lis la phrase en français : elle t’aide à trouver le mot qui manque.', solution: `${en(full)}`, say: `Complète en anglais : ${f}` });
    },
    defi() {
      const [f, good, bad] = pick(TRAPS);
      return qcm('EP1', 'trap|' + good, `Attention, piège ! Comment dit-on « ${f} » ?`, good, bad, { enChoices: true, hint: 'On ne traduit pas mot à mot : chaque langue a ses façons de dire.', solution: `On dit ${en(good)}. ${good.includes('nine') ? 'En anglais, on « est » son âge : I am nine.' : good.includes('hungry') ? 'En anglais, on « est » affamé : I am hungry.' : 'C’est la formule anglaise, même si elle ne ressemble pas au français.'}` });
    },
  };

  /* ===================== EE1 : l'alphabet ===================== */
  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  // sons proches, pour des pièges utiles
  const CONF = { A: 'EHIR', E: 'IAY', I: 'EYA', G: 'JZ', J: 'GY', R: 'AH', Y: 'IWE', H: 'AR', W: 'UVY', U: 'WQY', Q: 'UK', V: 'BWZ', B: 'PVD', P: 'BT', K: 'QC', C: 'SK', S: 'CZX', Z: 'SGX', X: 'SZ', O: 'UA', D: 'TB', T: 'DP', M: 'N', N: 'M', F: 'S', L: 'EN' };
  const SOUND = { A: 'eï', E: 'i', I: 'aï', G: 'dji', J: 'djeï', R: 'ar', Y: 'ouaï', H: 'eïtch', U: 'you', W: 'dabeul-you', O: 'ôou', Q: 'kiou', Z: 'zèd', K: 'keï', C: 'si', X: 'èx', V: 'vi', B: 'bi' };
  const confOf = (L) => (CONF[L] || '').split('').concat(shuffle(LETTERS)).filter((x, i, a) => x !== L && a.indexOf(x) === i);
  const SPELL = {
    3: ['dog', 'cat', 'pig', 'cow', 'red', 'hen', 'bee', 'fox', 'owl', 'sun', 'hat', 'bus', 'yes', 'egg', 'box', 'six', 'ten', 'arm', 'leg', 'eye', 'bed', 'cup', 'jam', 'key'],
    4: ['blue', 'pink', 'fish', 'duck', 'bear', 'frog', 'lion', 'nose', 'hand', 'foot', 'head', 'five', 'nine', 'four', 'book', 'cake', 'milk', 'tree', 'girl', 'baby', 'game', 'jump', 'wolf', 'zero'],
    5: ['green', 'white', 'brown', 'horse', 'mouse', 'sheep', 'tiger', 'zebra', 'snake', 'mouth', 'seven', 'eight', 'three', 'uncle', 'happy', 'apple', 'house', 'water', 'pizza', 'juice', 'queen', 'yellow', 'monkey', 'purple', 'orange', 'rabbit', 'sister', 'mother', 'father', 'brother', 'giraffe', 'Monday', 'Friday', 'elephant', 'thirteen'],
  };
  const spellOut = (w) => w.toUpperCase().split('').join(', ');
  const sameLen = (w) => Object.values(SPELL).flat().filter((x) => x.length === w.length && x !== w && x.toLowerCase() !== w.toLowerCase());
  A.GEN.EE1 = {
    main(tier) {
      if (tier === 1) {
        const L = pick(A.chance(0.6) ? Object.keys(CONF) : LETTERS);
        if (SOUND[L] && A.chance(0.35)) {
          const good = `comme « ${SOUND[L]} »`;
          const others = Object.keys(SOUND).filter((k) => k !== L).map((k) => `comme « ${SOUND[k]} »`);
          return qcm('EE1', 'son|' + L, `Comment se prononce la lettre ${L} en anglais ?`, good, others, { n: 3, say: `Comment se prononce la lettre ${L} en anglais ?`, visual: listenBox(L), hint: 'Touche « Écouter » pour entendre la lettre en anglais.', solution: `En anglais, ${L} se dit ${en(L)}, à peu près « ${SOUND[L]} ».` });
        }
        return qcm('EE1', 'lettre|' + L, 'Écoute la lettre, puis touche-la.', L, confOf(L), { n: 3, say: `Écoute la lettre : ${en(L)}`, listen: true, visual: listenBox(L), hint: 'En anglais, E se dit « i », I se dit « aï », et A se dit « eï ».', solution: `C’était ${L}${SOUND[L] ? `, qui se dit à peu près « ${SOUND[L]} »` : ''}.` });
      }
      const w = pick(SPELL[tier === 2 ? pick([3, 3, 4]) : pick([4, 5])]);
      const sp = spellOut(w);
      if (tier === 2)
        return qcm('EE1', 'mot|' + w, 'Écoute le mot épelé, lettre par lettre. Quel mot est-ce ?', w, sameLen(w), { enChoices: true, say: `Écoute : ${en(sp)}`, listen: true, visual: listenBox(sp), hint: 'Écoute chaque lettre. Attention à E (« i ») et I (« aï »), G (« dji ») et J (« djeï »).', solution: `${sp} : ${en(w)}.` });
      return typed('EE1', 'ecr|' + w, 'Écoute le mot épelé, lettre par lettre. Quelle est la bonne écriture ?', w, { traps: sameLen(w).slice(0, 1), say: `Écoute : ${en(sp)}`, visual: listenBox(sp), hint: 'Écoute lentement : note chaque lettre au fur et à mesure.', solution: `${sp} : ${en(w)}.`, caps: /^[A-Z]/.test(w), capsMsg: 'Bien entendu ! Mais les jours de la semaine prennent une majuscule en anglais.' });
    },
    defi() {
      // épeler soi-même : quelle suite de lettres correspond au mot ?
      const w = pick(SPELL[5].filter((x) => x.length >= 5));
      const s = (x) => x.toUpperCase().split('').join('-');
      const W = w.toUpperCase();
      const swaps = new Set();
      for (let k = 0; k < 30 && swaps.size < 3; k++) {
        const i = R(0, W.length - 1);
        const L = W[i];
        const c = pick(confOf(L).slice(0, 3));
        swaps.add(s(W.slice(0, i) + c + W.slice(i + 1)));
      }
      return qcm('EE1', 'defi|' + w, `Ton correspondant te demande d’épeler ${en(w)}. Quelle épellation est juste ?`, s(w), [...swaps], { enChoices: true, hint: 'Épelle le mot dans ta tête lettre par lettre, puis compare.', solution: `${en(w)} s’épelle ${s(w)}.` });
    },
  };

  /* ===================== EV1 : les nombres ===================== */
  const near = (n, max) => {
    const c = new Set();
    const add = (x) => x >= 0 && x <= max && x !== n && c.add(x);
    if (n >= 13 && n <= 19) add((n - 10) * 10);
    if (n >= 30 && n <= 90 && n % 10 === 0) add(n / 10 + 10);
    add(n + 1), add(n - 1), add(n + 10), add(n - 10), add(Number(String(n).split('').reverse().join('')));
    while (c.size < 6) add(R(0, max));
    return [...c];
  };
  A.GEN.EV1 = {
    main(tier) {
      const max = tier === 1 ? 12 : tier === 2 ? 20 : 100;
      let n = R(0, max);
      if (tier === 2 && A.chance(0.4)) n = pick([20, 30, 40, 50, 60, 70, 80, 90, 13, 14, 15, 16, 17, 18, 19]);
      if (tier === 3 && A.chance(0.7)) n = R(21, 99);
      const w = numW(n);
      const k = R(0, 2);
      if (tier === 3 && k === 0)
        return typed('EV1', 'ecr|' + n, `Comment s’écrit ce nombre en lettres, en anglais ? ${n}`, [w, w.replace('-', ' '), ...(n === 100 ? ['a hundred'] : [])], {
          traps: [
            w.replace('forty', 'fourty').replace('fifty', 'fivety').replace('ninety', 'ninty').replace('eighteen', 'eightteen').replace('twelve', 'twelf').replace('three', 'tree').replace('eight', 'eigth'),
            ...(n >= 13 && n <= 19 ? [numW((n - 10) * 10)] : n >= 30 && n % 10 === 0 && n < 100 ? [numW(n / 10 + 10)] : []),
            numW(Number(String(n).split('').reverse().join('')) % 100 || n + 1),
            numW(n > 10 && n < 100 ? n + (n % 10 === 9 ? -1 : 1) : Math.max(0, n - 1)),
          ],
          visual: bigTxt(String(n)),
          hint: n > 20 ? 'Dis d’abord les dizaines (twenty, thirty, forty…) puis l’unité, avec un tiret : twenty-one.' : 'Pense aux mots de 0 à 20.',
          solution: `${n} se dit ${en(w)}.`,
          diag: (v) => (/fourty/.test(v) ? { key: 'forty', msg: 'Attention : 40 s’écrit « forty », sans u (alors que 4 s’écrit four).' } : null),
        });
      if (k === 1 || (tier === 3 && k === 2))
        return qcm('EV1', 'ecoute|' + n, 'Écoute le nombre, puis touche-le.', String(n), near(n, max).map(String), {
          say: `Écoute : ${en(w)}`,
          listen: true,
          visual: listenBox(w),
          hint: 'Écoute la fin du mot : -teen (13 à 19) est long et appuyé, -ty (20, 30…) est court.',
          solution: `${en(w)}, c’est ${n}.`,
          diagnose: (c) => (/teen/.test(w) && Number(c) === (n - 10) * 10 ? { key: 'teen-ty', msg: `-teen, c’est de 13 à 19 ; -ty, ce sont les dizaines (20, 30…). ${w} = ${n}.` } : /ty$/.test(w) && Number(c) === n / 10 + 10 ? { key: 'teen-ty', msg: `-ty, ce sont les dizaines : ${w} = ${n}. Le nombre ${c}, c’est ${numW(Number(c))}.` } : null),
        });
      return qcm('EV1', 'lire|' + n, `Comment dit-on ${n} en anglais ?`, w, near(n, max).map(numW), { n: tier === 1 ? 3 : 4, enChoices: true, visual: bigTxt(String(n)), hint: 'Compte dans ta tête en anglais : one, two, three…', solution: `${n} se dit ${en(w)}.` });
    },
    defi() {
      const a = R(2, 12),
        b = R(2, 9),
        plus = A.chance(0.6);
      const r = plus ? a + b : a * b <= 100 ? a * b : a + b;
      const op = plus || a * b > 100 ? 'plus' : 'times';
      const qq = `What is ${numW(a)} ${op} ${numW(b)}?`;
      return qcm('EV1', 'calc|' + qq, `Calcul en anglais : ${en(qq)}`, numW(r), near(r, 100).map(numW), { enChoices: true, hint: '« plus » veut dire plus, « times » veut dire fois.', solution: `${a} ${op === 'plus' ? '+' : '×'} ${b} = ${r} : ${en(numW(r))}.` });
    },
  };

  /* ===================== EV2 : les couleurs ===================== */
  // fr : [masc, fém, masc pl, fém pl]
  const COL = [
    { en: 'red', fr: 'rouge rouge rouges rouges', hex: '#e53935' },
    { en: 'blue', fr: 'bleu bleue bleus bleues', hex: '#1e6fd6' },
    { en: 'green', fr: 'vert verte verts vertes', hex: '#3fa14a' },
    { en: 'yellow', fr: 'jaune jaune jaunes jaunes', hex: '#fdd835' },
    { en: 'orange', fr: 'orange orange orange orange', hex: '#fb8c00' },
    { en: 'pink', fr: 'rose rose roses roses', hex: '#f48fb1' },
    { en: 'purple', fr: 'violet violette violets violettes', hex: '#8e24aa' },
    { en: 'black', fr: 'noir noire noirs noires', hex: '#222222' },
    { en: 'white', fr: 'blanc blanche blancs blanches', hex: '#ffffff' },
    { en: 'brown', fr: 'marron marron marron marron', hex: '#7a4e2d' },
    { en: 'grey', fr: 'gris grise gris grises', hex: '#9e9e9e', alt: 'gray' },
  ].map((c) => ({ ...c, f: c.fr.split(' ') }));
  const colFr = (c, gg, n) => c.f[(gg === 'f' ? 1 : 0) + (n === 'p' ? 2 : 0)];
  const OBJ = [
    ['car', 'une voiture', 'f'], ['ball', 'un ballon', 'm'], ['hat', 'un chapeau', 'm'], ['bike', 'un vélo', 'm'], ['kite', 'un cerf-volant', 'm'],
    ['flower', 'une fleur', 'f'], ['door', 'une porte', 'f'], ['book', 'un livre', 'm'], ['pencil', 'un crayon', 'm'], ['bag', 'un sac', 'm'], ['house', 'une maison', 'f'], ['T-shirt', 'un tee-shirt', 'm'],
  ];
  const MIX = [
    ['red', 'yellow', 'orange'], ['blue', 'yellow', 'green'], ['red', 'white', 'pink'], ['red', 'blue', 'purple'], ['black', 'white', 'grey'],
  ];
  A.GEN.EV2 = {
    main(tier) {
      const c = pick(COL);
      const others = COL.map((x) => x.en);
      if (tier === 1) {
        if (A.chance(0.5)) return qcm('EV2', 'vue|' + c.en, 'Quelle est cette couleur en anglais ?', c.en, others, { n: 3, enChoices: true, visual: swatch(c.hex), hint: 'Dis la couleur en français, puis cherche son nom anglais.', solution: `${en(c.en)} veut dire ${c.f[0]}.` });
        return qcm('EV2', 'ecoute|' + c.en, 'Écoute la couleur, puis touche le mot français.', c.f[0], COL.map((x) => x.f[0]), { n: 3, say: `Écoute : ${en(c.en)}`, listen: true, visual: listenBox(c.en), hint: 'Touche « Lentement » pour bien entendre.', solution: `${en(c.en)} veut dire ${c.f[0]}.` });
      }
      if (tier === 2) {
        if (A.chance(0.5)) return qcm('EV2', 'fe|' + c.en, `Comment dit-on « ${c.f[0]} » en anglais ?`, c.en, others, { enChoices: true, hint: 'Certaines couleurs se ressemblent dans les deux langues, d’autres pas du tout !', solution: `« ${c.f[0]} » se dit ${en(c.en)}.` });
        const [o, of, gg] = pick(OBJ);
        const good = `a ${c.en} ${o}`;
        const fr = `${of} ${colFr(c, gg, 's')}`;
        return qcm('EV2', 'ordre|' + good, `Comment dit-on « ${fr} » en anglais ?`, good, [`a ${o} ${c.en}`, `${c.en} a ${o}`, `a ${o} of ${c.en}`], { enChoices: true, hint: 'En anglais, la couleur se place avant le nom !', solution: `${en(good)} : en anglais, l’adjectif se met devant le nom.`, diagnose: (ch) => (ch === `a ${o} ${c.en}` ? { key: 'ordre-adj', msg: 'En anglais, l’adjectif de couleur se place AVANT le nom : a red car, a blue ball.' } : null) });
      }
      if (A.chance(0.5))
        return typed('EV2', 'ecr|' + c.en, 'Comment s’écrit le nom de cette couleur en anglais ?', [c.en, ...(c.alt ? [c.alt] : [])], { visual: swatch(c.hex), fr: c.f[0], hint: `Elle commence par ${c.en[0]}.`, solution: `${en(c.en)} (${c.f[0]}).` });
      const [o, of, gg] = pick(OBJ);
      const good = `a ${c.en} ${o}`;
      return typed('EV2', 'gn|' + good, `Comment dit-on en anglais : « ${of} ${colFr(c, gg, 's')} » ?`, [good, ...(c.alt ? [`a ${c.alt} ${o}`] : [])], {
        traps: [`a ${o} ${c.en}`, `a ${pick(misspell(c.en))} ${o}`, ...(/^[aeiou]/.test(c.en) ? [] : [`an ${c.en} ${o}`]), `a ${o} of ${c.en}`],
        hint: `« ${of.split(' ')[1]} » se dit ${en(o)}. N’oublie pas : la couleur se place avant le nom.`,
        solution: `${en(good)}`,
        diag: (v) => (v === `a ${o} ${c.en}`.toLowerCase() ? { key: 'ordre-adj', msg: 'Les bons mots, mais pas dans le bon ordre : en anglais, la couleur se place avant le nom.' } : null),
      });
    },
    defi() {
      const [a, b, r] = pick(MIX);
      const qq = `${capE(a)} and ${b} make…`;
      return qcm('EV2', 'mix|' + r, `Mélange de peintures : ${en(qq)}`, r, COL.map((x) => x.en).filter((x) => x !== a && x !== b), { enChoices: true, visual: `<div style="display:flex;justify-content:center;align-items:center;gap:8px">${swatch(COL.find((x) => x.en === a).hex)}<b style="font-size:40px">+</b>${swatch(COL.find((x) => x.en === b).hex)}</div>`, hint: 'Imagine que tu mélanges les deux peintures.', solution: `${en(a)} + ${en(b)} = ${en(r)}.` });
    },
  };

  /* ===================== EV3 : les animaux ===================== */
  // en, pluriel, emoji, nom français (sing, plur, genre, article)
  const AN = (e, ep, pic, fs, fp, gg, art, easy) => ({ en: e, ep: ep || e + 's', pic, fs, fp: fp || fs + 's', g: gg, art, easy });
  const ANIMALS = [
    AN('dog', 0, '🐶', 'chien', 0, 'm', 'le', 1), AN('cat', 0, '🐱', 'chat', 0, 'm', 'le', 1), AN('bird', 0, '🐦', 'oiseau', 'oiseaux', 'm', 'l’', 1), AN('fish', 'fish', '🐟', 'poisson', 0, 'm', 'le', 1),
    AN('horse', 0, '🐴', 'cheval', 'chevaux', 'm', 'le', 1), AN('cow', 0, '🐮', 'vache', 0, 'f', 'la', 1), AN('pig', 0, '🐷', 'cochon', 0, 'm', 'le', 1), AN('duck', 0, '🦆', 'canard', 0, 'm', 'le', 1),
    AN('rabbit', 0, '🐰', 'lapin', 0, 'm', 'le', 1), AN('mouse', 'mice', '🐭', 'souris', 'souris', 'f', 'la', 1), AN('lion', 0, '🦁', 'lion', 0, 'm', 'le', 1), AN('bear', 0, '🐻', 'ours', 'ours', 'm', 'l’', 1),
    AN('sheep', 'sheep', '🐑', 'mouton', 0, 'm', 'le'), AN('tiger', 0, '🐯', 'tigre', 0, 'm', 'le'), AN('elephant', 0, '🐘', 'éléphant', 0, 'm', 'l’'), AN('monkey', 0, '🐵', 'singe', 0, 'm', 'le'),
    AN('frog', 0, '🐸', 'grenouille', 0, 'f', 'la'), AN('snake', 0, '🐍', 'serpent', 0, 'm', 'le'), AN('hen', 0, '🐔', 'poule', 0, 'f', 'la'), AN('giraffe', 0, '🦒', 'girafe', 0, 'f', 'la'),
    AN('zebra', 0, '🦓', 'zèbre', 0, 'm', 'le'), AN('wolf', 'wolves', '🐺', 'loup', 0, 'm', 'le'), AN('fox', 'foxes', '🦊', 'renard', 0, 'm', 'le'), AN('owl', 0, '🦉', 'hibou', 'hiboux', 'm', 'le'),
    AN('turtle', 0, '🐢', 'tortue', 0, 'f', 'la'), AN('bee', 0, '🐝', 'abeille', 0, 'f', 'l’'), AN('shark', 0, '🦈', 'requin', 0, 'm', 'le'), AN('penguin', 0, '🐧', 'manchot', 0, 'm', 'le'), AN('spider', 0, '🕷️', 'araignée', 0, 'f', 'l’'),
  ];
  const frArt = (a) => (a.art === 'l’' ? 'l’' : a.art + ' ') + a.fs;
  const anim = (e) => ANIMALS.find((a) => a.en === e);
  const RIDDLES = [
    ['It is big and grey. It has got a long nose.', 'elephant'], ['It is orange and black. It is a big cat.', 'tiger'], ['It is small and grey. It likes cheese.', 'mouse'],
    ['It is green. It can jump. It lives near water.', 'frog'], ['It has got a very long neck.', 'giraffe'], ['It is black and white. It looks like a horse.', 'zebra'],
    ['It can fly. It sees at night.', 'owl'], ['It is pink. It lives on a farm.', 'pig'], ['It gives milk. It lives on a farm.', 'cow'], ['It is the king of the jungle.', 'lion'],
    ['It has got eight legs.', 'spider'], ['It makes honey.', 'bee'], ['It has got no legs. It is very long.', 'snake'], ['It is very slow. It has got a shell.', 'turtle'],
    ['It is black and white. It can swim, but it can’t fly.', 'penguin'], ['It likes bananas. It lives in the trees.', 'monkey'], ['It likes carrots. It has got long ears.', 'rabbit'],
    ['It says “woof”.', 'dog'], ['It says “quack”.', 'duck'], ['It says “moo”.', 'cow'], ['It says “baa”.', 'sheep'], ['It is red. It is clever. It has got a long tail.', 'fox'],
  ];
  A.GEN.EV3 = {
    main(tier) {
      const pool = tier === 1 ? ANIMALS.filter((a) => a.easy) : ANIMALS;
      const a = pick(pool);
      const k = R(0, 1);
      if (tier === 1) {
        if (k === 0) return qcm('EV3', 'vue|' + a.en, 'Quel est cet animal en anglais ?', a.en, pool.map((x) => x.en), { n: 3, enChoices: true, visual: bigPic(a.pic), hint: 'Dis d’abord son nom en français.', solution: `${a.pic} ${en(a.en)} : ${frArt(a)}.` });
        return qcm('EV3', 'ecoute|' + a.en, 'Écoute, puis touche le bon animal.', a.pic, pool.map((x) => x.pic), { n: 4, big: true, say: `Écoute : ${en(a.en)}`, listen: true, visual: listenBox(a.en), hint: 'Touche « Lentement » pour bien entendre.', solution: `${en(a.en)}, c’est ${frArt(a)} ${a.pic}.` });
      }
      if (tier === 2) {
        if (k === 0) return qcm('EV3', 'fe|' + a.en, `Comment dit-on « ${frArt(a)} » en anglais ?`, a.en, pool.map((x) => x.en), { enChoices: true, hint: 'Certains noms se ressemblent : lion, tiger (tigre), elephant…', solution: `« ${frArt(a)} » se dit ${en(a.en)}.` });
        // pluriel
        const n = R(2, 6);
        const b = pick(ANIMALS.filter((x) => x.ep !== x.en + 's' || A.chance(0.3)));
        const good = `${numW(n)} ${b.ep}`;
        const bad = [`${numW(n)} ${b.en}`, `${numW(n)} ${b.en}s`, `${numW(n)} ${b.en}es`, `${numW(n)} ${b.ep}s`];
        return qcm('EV3', 'pl|' + good, `Comment dit-on « ${n} ${b.fp} » en anglais ?`, good, bad, { enChoices: true, visual: bigPic(b.pic.repeat(n)), hint: 'Au pluriel, on ajoute souvent un s. Mais attention aux exceptions : mouse → mice, sheep et fish ne changent pas, wolf → wolves, fox → foxes.', solution: `${en(good)}.` });
      }
      return typed('EV3', 'ecr|' + a.en, 'Comment s’écrit le nom de cet animal en anglais ?', a.en, { visual: bigPic(a.pic), fr: a.fs, hint: `Il commence par ${a.en[0]} et a ${a.en.length} lettres.`, solution: `${en(a.en)} : ${frArt(a)}.` });
    },
    defi() {
      const [r, e] = pick(RIDDLES);
      const a = anim(e);
      return qcm('EV3', 'devinette|' + r, `Devinette ! ${en(r)} What is it?`, a.pic, ANIMALS.map((x) => x.pic), { big: true, say: `Devinette ! ${en(r + ' What is it?')}`, hint: 'Cherche les mots que tu connais : les couleurs, big (grand), small (petit), legs (pattes)…', solution: `${en(r)} → ${en(a.en)} ${a.pic}.` });
    },
  };

  /* ===================== EV4 : la famille ===================== */
  const FAM = [
    ['mother', 'la mère', ['mum', 'mom']], ['father', 'le père', ['dad']], ['sister', 'la sœur'], ['brother', 'le frère'], ['grandmother', 'la grand-mère', ['grandma', 'granny']],
    ['grandfather', 'le grand-père', ['grandpa']], ['baby', 'le bébé'], ['aunt', 'la tante'], ['uncle', 'l’oncle'], ['cousin', 'le cousin (ou la cousine)'], ['parents', 'les parents'], ['grandparents', 'les grands-parents'],
    ['son', 'le fils'], ['daughter', 'la fille (de quelqu’un)'],
  ];
  const FAMLOGIC = [
    ['My mum’s mother is my…', 'grandmother'], ['My dad’s father is my…', 'grandfather'], ['My dad’s sister is my…', 'aunt'], ['My mum’s brother is my…', 'uncle'],
    ['My uncle’s son is my…', 'cousin'], ['My brother’s mum is my…', 'mother'], ['My grandma’s son is my dad or my…', 'uncle'], ['My parents’ daughter is my…', 'sister'],
  ];
  const KIDS = [['Tom', 'm'], ['Leo', 'm'], ['Sam', 'm'], ['Jack', 'm'], ['Lucy', 'f'], ['Emma', 'f'], ['Lily', 'f'], ['Mia', 'f']];
  A.GEN.EV4 = {
    main(tier) {
      const pool = tier === 1 ? FAM.slice(0, 7) : FAM;
      const [e, f, alt] = pick(pool);
      if (tier === 1) {
        if (A.chance(0.5)) return qcm('EV4', 'fe|' + e, `Comment dit-on « ${f} » en anglais ?`, e, pool.map((x) => x[0]), { n: 3, enChoices: true, hint: 'Brother ressemble à « frère »… avec un peu d’imagination !', solution: `« ${f} » se dit ${en(e)}${alt ? ` (ou ${en(alt[0])}, plus familier)` : ''}.` });
        return qcm('EV4', 'ecoute|' + e, 'Écoute le mot, puis touche sa traduction.', f, pool.map((x) => x[1]), { n: 3, say: `Écoute : ${en(e)}`, listen: true, visual: listenBox(e), hint: 'Touche « Lentement » pour bien entendre.', solution: `${en(e)} veut dire « ${f} ».` });
      }
      if (tier === 2) {
        // le génitif 's
        const [nm] = pick(KIDS);
        const [w, fw] = pick(FAM.filter((x) => !/parents/.test(x[0])));
        const good = `${nm}’s ${w}`;
        const fr = fw + ` de ${nm}`;
        return qcm('EV4', 'gen|' + good, `Comment dit-on « ${fr} » en anglais ?`, good, [`${w}’s ${nm}`, `the ${w} ${nm}`, `${nm} ${w}’s`, `${w} of ${nm}’s`], { enChoices: true, hint: 'En anglais, on met d’abord le propriétaire avec ’s, puis la personne : Tom’s sister = la sœur de Tom.', solution: `${en(good)} : d’abord ${nm}, puis ’s, puis ${en(w)}.` });
      }
      if (A.chance(0.5)) {
        // his / her
        const [nm, gg] = pick(KIDS);
        const [w, fw] = pick(FAM.slice(0, 7));
        const poss = gg === 'f' ? 'her' : 'his';
        const sa = fw.replace(/^la /, 'sa ').replace(/^le /, 'son ').replace(/^l’/, 'son ');
        return qcm('EV4', 'poss|' + nm + w, `Il s’agit de ${nm}. Comment dit-on « ${sa} » (${fw} de ${nm}) ?`, `${poss} ${w}`, [`${gg === 'f' ? 'his' : 'her'} ${w}`, `its ${w}`, `my ${w}`], { enChoices: true, hint: 'his pour un garçon, her pour une fille. C’est le propriétaire qui compte, pas la personne qui suit !', solution: `${nm} est ${gg === 'f' ? 'une fille' : 'un garçon'} : ${en(poss + ' ' + w)}.` });
      }
      return typed('EV4', 'ecr|' + e, `Comment s’écrit « ${f} » en anglais ?`, [e, ...(alt || [])], { fr: f.replace(/^(les|la|le|l’) ?/, ''), hint: `Il commence par ${e[0]}.`, solution: `${en(e)}${alt ? ` (ou ${en(alt[0])})` : ''}.` });
    },
    defi() {
      const [qq, r] = pick(FAMLOGIC);
      return qcm('EV4', 'logique|' + qq, `Réfléchis ! ${en(qq)}`, r, FAM.map((x) => x[0]).filter((x) => !/parents/.test(x)), { enChoices: true, hint: 'Traduis mot à mot : mum’s mother = la mère de maman.', solution: `${en(qq.replace('…', ' ' + r + '.'))}` });
    },
  };

  /* ===================== EV5 : le corps ===================== */
  const BODY = [
    ['head', 'la tête', '🙂'], ['eyes', 'les yeux', '👀'], ['ear', 'l’oreille', '👂'], ['nose', 'le nez', '👃'], ['mouth', 'la bouche', '👄'], ['hair', 'les cheveux', '💇'],
    ['hand', 'la main', '✋'], ['arm', 'le bras', '💪'], ['leg', 'la jambe', '🦵'], ['foot', 'le pied', '🦶'], ['teeth', 'les dents', '🦷'], ['tongue', 'la langue', '👅'],
    ['finger', 'le doigt'], ['knee', 'le genou'], ['back', 'le dos'], ['neck', 'le cou'], ['shoulder', 'l’épaule'], ['face', 'le visage'], ['tummy', 'le ventre'],
  ];
  const PL = [['foot', 'feet', 'pied'], ['tooth', 'teeth', 'dent'], ['hand', 'hands', 'main'], ['eye', 'eyes', 'œil'], ['ear', 'ears', 'oreille'], ['arm', 'arms', 'bras'], ['leg', 'legs', 'jambe'], ['knee', 'knees', 'genou']];
  A.GEN.EV5 = {
    main(tier) {
      const pics = BODY.filter((b) => b[2]);
      if (tier === 1) {
        const [e, f, p] = pick(pics);
        if (A.chance(0.5)) return qcm('EV5', 'vue|' + e, 'Comment dit-on cette partie du corps en anglais ?', e, pics.map((x) => x[0]), { n: 3, enChoices: true, visual: bigPic(p), hint: 'Touche ton propre corps en disant le mot !', solution: `${p} ${en(e)} : ${f}.` });
        return qcm('EV5', 'fe|' + e, `Comment dit-on « ${f} » en anglais ?`, e, BODY.map((x) => x[0]), { n: 3, enChoices: true, hint: 'Pense à la chanson « Head, shoulders, knees and toes ».', solution: `« ${f} » se dit ${en(e)}.` });
      }
      if (tier === 2) {
        if (A.chance(0.5)) {
          const [e, f, p] = pick(pics);
          const qq = `Simon says: touch your ${e}!`;
          return qcm('EV5', 'simon|' + e, 'Jeu de Jacques a dit ! Écoute l’ordre, puis touche la bonne image.', p, pics.map((x) => x[2]), { big: true, say: `Écoute : ${en(qq)}`, listen: true, visual: listenBox(qq), hint: '« Touch your… » veut dire « touche ton… ». Écoute bien le dernier mot.', solution: `${en(qq)} : touche ${f.replace(/^(les|la|le|l’) ?/, (m) => ({ 'la ': 'ta ', 'le ': 'ton ', 'l’': 'ton ', 'les ': 'tes ' }[m]))}. ${p}` });
        }
        const [s, pl, f] = pick(A.chance(0.6) ? PL.slice(0, 2) : PL);
        const n = R(2, 5);
        return qcm('EV5', 'pl|' + s + n, `One ${s}, ${numW(n)}… ? Comment dit-on « ${n} ${f === 'œil' ? 'yeux' : f + (/[sx]$/.test(f) ? '' : f === 'genou' ? 'x' : 's')} » ?`, `${numW(n)} ${pl}`, (pl === s + 's' ? [`${numW(n)} ${s}`, `${numW(n)} ${s}es`] : [`${numW(n)} ${s}`, `${numW(n)} ${s}s`, `${numW(n)} ${pl}s`]), { enChoices: true, hint: 'Deux mots sont irréguliers : foot devient feet, tooth devient teeth.', solution: `${en(`one ${s}, ${numW(n)} ${pl}`)}.` });
      }
      const [e, f] = pick(BODY);
      if (A.chance(0.35)) {
        const [s, pl] = pick(PL.slice(0, 2));
        return typed('EV5', 'plu|' + s, `Quel est le pluriel ? ${en('one ' + s)} → two…`, pl, { traps: [s + 's', pl + 's', pl.replace('ee', 'ea'), s], hint: 'Ce pluriel est irrégulier : on change les voyelles.', solution: `${en('one ' + s + ', two ' + pl)}.`, diag: (v) => (v === s + 's' ? { key: 'pluriel-irr', msg: `${s} a un pluriel irrégulier : on ne dit pas « ${s}s » mais on change les voyelles oo en ee.` } : null) });
      }
      return typed('EV5', 'ecr|' + e, `Comment s’écrit « ${f} » en anglais ?`, e, { fr: f.replace(/^(les|la|le|l’) ?/, ''), hint: `Il commence par ${e[0]}.`, solution: `${en(e)} : ${f}.` });
    },
    defi() {
      const parts = [['eyes', 'yeux', '👀'], ['arms', 'bras', '💪'], ['legs', 'jambes', '🦵'], ['noses', 'nez', '👃'], ['ears', 'oreilles', '👂'], ['heads', 'têtes', '🙂']];
      const [e, f] = pick(parts);
      const n = R(3, 9);
      const qq = `My monster has got ${numW(n)} ${e}.`;
      return qcm('EV5', 'monstre|' + qq, `Écoute la description du monstre. Combien a-t-il ${/^[aeiouy]/.test(f) ? 'd’' : 'de '}${f} ?`, String(n), near(n, 12).map(String), { say: `Écoute : ${en(qq)} Combien a-t-il ${/^[aeiouy]/.test(f) ? 'd’' : 'de '}${f} ?`, listen: true, visual: listenBox(qq), hint: 'Écoute le nombre, juste avant la partie du corps.', solution: `${en(qq)} : ${n} ${f}.` });
    },
  };

  /* ===================== EV6 : jours, mois, saisons ===================== */
  const DAYS = [['Monday', 'lundi'], ['Tuesday', 'mardi'], ['Wednesday', 'mercredi'], ['Thursday', 'jeudi'], ['Friday', 'vendredi'], ['Saturday', 'samedi'], ['Sunday', 'dimanche']];
  const MONTHS = [['January', 'janvier'], ['February', 'février'], ['March', 'mars'], ['April', 'avril'], ['May', 'mai'], ['June', 'juin'], ['July', 'juillet'], ['August', 'août'], ['September', 'septembre'], ['October', 'octobre'], ['November', 'novembre'], ['December', 'décembre']];
  const SEASONS = [['spring', 'le printemps'], ['summer', 'l’été'], ['autumn', 'l’automne'], ['winter', 'l’hiver']];
  const CAPS = 'En anglais, les jours et les mois prennent toujours une majuscule : Monday, January.';
  A.GEN.EV6 = {
    main(tier) {
      if (tier === 1) {
        const [e, f] = pick(DAYS);
        if (A.chance(0.5)) return qcm('EV6', 'fe|' + e, `Comment dit-on « ${f} » en anglais ?`, e, DAYS.map((x) => x[0]), { n: 3, enChoices: true, hint: 'Monday commence comme « moon » (la lune), comme lundi !', solution: `« ${f} » se dit ${en(e)}.` });
        return qcm('EV6', 'ecoute|' + e, 'Écoute le jour, puis touche sa traduction.', f, DAYS.map((x) => x[1]), { n: 3, say: `Écoute : ${en(e)}`, listen: true, visual: listenBox(e), hint: 'Tous les jours finissent par -day, écoute bien le début.', solution: `${en(e)} veut dire ${f}.` });
      }
      if (tier === 2) {
        const k = R(0, 2);
        if (k === 0) {
          const i = R(0, 6);
          const after = A.chance(0.6);
          const qq = after ? `What day comes after ${DAYS[i][0]}?` : `What day comes before ${DAYS[i][0]}?`;
          const r = DAYS[(i + (after ? 1 : 6)) % 7][0];
          return qcm('EV6', 'suite|' + qq, en(qq), r, DAYS.map((x) => x[0]), { enChoices: true, hint: 'after = après, before = avant. Récite la semaine : Monday, Tuesday, Wednesday…', solution: `${en(qq)} → ${en(r)}.` });
        }
        if (k === 1) {
          const [e, f] = pick(MONTHS);
          return qcm('EV6', 'mois|' + e, `Comment dit-on « ${f} » en anglais ?`, e, MONTHS.map((x) => x[0]), { enChoices: true, hint: 'Beaucoup de mois ressemblent au français, mais avec une majuscule.', solution: `« ${f} » se dit ${en(e)}.` });
        }
        const [e, f] = pick(SEASONS);
        return qcm('EV6', 'saison|' + e, `Comment dit-on « ${f} » en anglais ?`, e, SEASONS.map((x) => x[0]), { enChoices: true, hint: 'summer, c’est la saison des vacances ; winter, celle de la neige.', solution: `« ${f} » se dit ${en(e)}.` });
      }
      const [e, f] = A.chance(0.5) ? pick(DAYS) : pick(MONTHS);
      return typed('EV6', 'ecr|' + e, `Comment s’écrit « ${f} » en anglais ?`, e, { traps: e === 'Wednesday' ? ['Wensday'] : [], caps: true, capsMsg: 'Le mot est juste, mais il faut une majuscule : ' + CAPS, fr: f, hint: `${CAPS} Il commence par ${e[0]}.`, solution: `${en(e)} (avec une majuscule).`, diag: (v) => (v === 'wensday' || v === 'wenesday' ? { key: 'wednesday', msg: 'Piège : Wednesday s’écrit avec un d qu’on n’entend pas : Wed-nes-day.' } : null) });
    },
    defi() {
      if (A.chance(0.5)) {
        const i = R(0, 6);
        const qq = `Yesterday was ${DAYS[i][0]}. What day is it today?`;
        const r = DAYS[(i + 1) % 7][0];
        return qcm('EV6', 'hier|' + i, en(qq), r, DAYS.map((x) => x[0]), { enChoices: true, hint: 'yesterday = hier, today = aujourd’hui.', solution: `Hier, c’était ${DAYS[i][1]}, donc aujourd’hui c’est ${DAYS[(i + 1) % 7][1]} : ${en(r)}.` });
      }
      const ev = pick([['Christmas is in…', 'December'], ['Halloween is in…', 'October'], ['Bastille Day is in…', 'July'], ['New Year’s Day is in…', 'January'], ['April Fools’ Day is in…', 'April'], ['Valentine’s Day is in…', 'February']]);
      return qcm('EV6', 'fete|' + ev[1], en(ev[0]), ev[1], MONTHS.map((x) => x[0]), { enChoices: true, hint: 'Christmas = Noël, Bastille Day = le 14 juillet, New Year = le Nouvel An.', solution: `${en(ev[0].replace('…', ' ' + ev[1] + '.'))}` });
    },
  };

  /* ===================== EG1 : le verbe be ===================== */
  const BE = { I: 'am', you: 'are', he: 'is', she: 'is', it: 'is', we: 'are', they: 'are' };
  const SHORT = { 'I am': 'I’m', 'you are': 'you’re', 'he is': 'he’s', 'she is': 'she’s', 'it is': 'it’s', 'we are': 'we’re', 'they are': 'they’re', 'is not': 'isn’t', 'are not': 'aren’t' };
  const ADJE = [['happy', 'content'], ['sad', 'triste'], ['tall', 'grand'], ['small', 'petit'], ['tired', 'fatigué'], ['hungry', 'affamé'], ['ready', 'prêt'], ['late', 'en retard'], ['cold', 'froid'], ['funny', 'drôle'], ['clever', 'malin']];
  const SUBJ = [
    ['Tom', 'he'], ['Lucy', 'she'], ['My dad', 'he'], ['My sister', 'she'], ['The cat', 'it'], ['The dog', 'it'], ['Tom and Lucy', 'they'], ['My friends', 'they'], ['The cats', 'they'], ['My brother and I', 'we'], ['You and Sam', 'you'],
  ];
  A.GEN.EG1 = {
    main(tier) {
      const [adj] = pick(ADJE);
      if (tier === 1) {
        const p = pick(Object.keys(BE));
        const qq = `${p === 'I' ? 'I' : capE(p)} ___ ${adj}.`;
        return qcm('EG1', 'be|' + p + adj, `Complète : ${en(qq)}`, BE[p], ['am', 'is', 'are'], { n: 3, enChoices: true, hint: 'I am ; you, we, they are ; he, she, it is.', solution: `${en(`${p === 'I' ? 'I' : capE(p)} ${BE[p]} ${adj}.`)}`, diagnose: (c) => ({ key: 'be-' + p, msg: `Avec « ${p} », on dit ${BE[p]} : ${p} ${BE[p]}.` }) });
      }
      if (tier === 2) {
        const [s, pr] = pick(SUBJ);
        if (A.chance(0.5)) return qcm('EG1', 'pron|' + s, `Quel pronom remplace ${en(s)} ?`, pr, ['he', 'she', 'it', 'we', 'they', 'you'], { enChoices: true, hint: 'he = un garçon ou un homme, she = une fille ou une femme, it = un animal ou une chose, they = plusieurs.', solution: `${en(s)} → ${en(pr)}.` });
        const neg = A.chance(0.4);
        const v = BE[pr];
        const good = neg ? (v === 'is' ? 'isn’t' : 'aren’t') : v;
        const qq = `${s} ___ ${adj}.`;
        return qcm('EG1', 'sujet|' + s + adj + neg, `Complète${neg ? ' (à la forme négative)' : ''} : ${en(qq)}`, good, neg ? ['isn’t', 'aren’t', 'am not', 'not is'] : ['am', 'is', 'are'], { enChoices: true, n: neg ? 4 : 3, hint: `Remplace ${en(s)} par un pronom (he, she, it, they…) : il te dit la bonne forme.`, solution: `${en(s)} = ${pr} → ${en(`${s} ${good} ${adj}.`)}` });
      }
      if (A.chance(0.5)) {
        const full = pick(['I am', 'you are', 'he is', 'she is', 'it is', 'we are', 'they are']);
        return typed('EG1', 'court|' + full, `Quelle est la forme courte de ${en(full)} ?`, [SHORT[full], SHORT[full].replace('’', "'")], {
          grammar: true,
          traps: [SHORT[full].replace('’', ''), full.replace(' ', '’'), full.replace(/ (\w)/, '$1’'), { 'you are': 'your', 'it is': 'its', 'we are': 'were', 'they are': 'their', 'he is': 'his', 'she is': 'she’is', 'I am': 'I’ma' }[full]], hint: 'L’apostrophe remplace la lettre qui disparaît : I am → I’m.', solution: `${en(full)} → ${en(SHORT[full])}.` });
      }
      const [s, pr] = pick(SUBJ);
      const qq = `${s} ___ ${adj}.`;
      return typed('EG1', 'ecr|' + s + adj, `Quelle forme du verbe be manque ? ${en(qq)}`, BE[pr], { n: 4, grammar: true, traps: ['am', 'is', 'are', 'be'], hint: `Quel pronom remplace ${en(s)} ?`, solution: `${en(`${s} ${BE[pr]} ${adj}.`)}`, diag: (v) => (['am', 'is', 'are'].includes(v) ? { key: 'be-accord', msg: `${en(s)}, c’est « ${pr} » : avec ${pr}, on dit « ${BE[pr]} ».` } : null) });
    },
    defi() {
      const D = [
        ['Es-tu prêt ?', 'Are you ready?', ['You are ready?', 'Is you ready?', 'Are ready you?']],
        ['Est-elle ta sœur ?', 'Is she your sister?', ['She is your sister?', 'Are she your sister?', 'Is your sister she?']],
        ['J’ai faim.', 'I’m hungry.', ['I have hungry.', 'I’m hunger.', 'I has hungry.']],
        ['J’ai froid.', 'I’m cold.', ['I have cold.', 'I’m colds.', 'I is cold.']],
        ['Ils ne sont pas fatigués.', 'They aren’t tired.', ['They isn’t tired.', 'They not are tired.', 'They aren’t tireds.']],
        ['Nous sommes en retard !', 'We’re late!', ['We is late!', 'We’re lates!', 'Us are late!']],
        ['Le chat est noir.', 'The cat is black.', ['The cat are black.', 'The cat is blacks.', 'The black is cat.']],
      ];
      const [f, good, bad] = pick(D);
      return qcm('EG1', 'defi|' + good, `Comment dit-on « ${f} » ?`, good, bad, { enChoices: true, hint: 'Pour poser une question, on met le verbe be en premier : Are you…? Et en anglais, on « est » affamé ou froid.', solution: `${en(good)}` });
    },
  };

  /* ===================== EG2 : have got et like ===================== */
  const FOOD = [['pizza', 'la pizza'], ['chocolate', 'le chocolat'], ['apples', 'les pommes'], ['carrots', 'les carottes'], ['ice cream', 'la glace'], ['bananas', 'les bananes'], ['cheese', 'le fromage'], ['milk', 'le lait'], ['cake', 'le gâteau'], ['spinach', 'les épinards']];
  const PETS = ['dog', 'cat', 'rabbit', 'fish', 'bird', 'mouse'];
  const S3 = [['I', 1], ['You', 1], ['We', 1], ['They', 1], ['He', 3], ['She', 3], ['Tom', 3], ['My sister', 3], ['Lucy and Sam', 1]];
  const thirdP = (s) => S3.find((x) => x[0] === s)[1] === 3;
  A.GEN.EG2 = {
    main(tier) {
      const [s, k] = pick(S3);
      const third = k === 3;
      if (tier === 1) {
        if (A.chance(0.5)) {
          const pet = pick(PETS);
          const qq = `${s} ___ got a ${pet}.`;
          return qcm('EG2', 'got|' + s + pet, `Complète : ${en(qq)}`, third ? 'has' : 'have', ['have', 'has'], { n: 2, enChoices: true, hint: 'he, she, it (une seule personne qui n’est ni moi ni toi) : has got. Les autres : have got.', solution: `${en(`${s} ${third ? 'has' : 'have'} got a ${pet}.`)}` });
        }
        const [fd] = pick(FOOD);
        const qq = `${s} ___ ${fd}.`;
        return qcm('EG2', 'like|' + s + fd, `Complète : ${en(qq)}`, third ? 'likes' : 'like', ['like', 'likes'], { n: 2, enChoices: true, hint: 'Avec he, she, it ou un prénom, le verbe prend un s : she likes.', solution: `${en(`${s} ${third ? 'likes' : 'like'} ${fd}.`)}` });
      }
      if (tier === 2) {
        const [fd, ff] = pick(FOOD);
        if (A.chance(0.5)) {
          const qq = `Do you like ${fd}?`;
          const yes = A.chance(0.5);
          return qcm('EG2', 'rep|' + fd + yes, `On te demande ${en(qq)} Tu ${yes ? 'adores' : 'détestes'} ${ff}. Que réponds-tu ?`, yes ? 'Yes, I do.' : 'No, I don’t.', ['Yes, I like.', 'No, I not like.', 'Yes, I am.', 'No, I doesn’t.', yes ? 'No, I don’t.' : 'Yes, I do.'], { enChoices: true, hint: 'À une question en Do you…?, on répond court : Yes, I do. ou No, I don’t.', solution: `${en(qq)} → ${en(yes ? 'Yes, I do.' : 'No, I don’t.')}` });
        }
        const neg = third ? 'doesn’t' : 'don’t';
        const qq = `${s} ___ like ${fd}.`;
        return qcm('EG2', 'neg|' + s + fd, `Complète à la forme négative (« ne… pas ») : ${en(qq)}`, neg, ['don’t', 'doesn’t', 'not', 'isn’t'], { enChoices: true, hint: 'I, you, we, they : don’t. He, she, it : doesn’t (et like ne prend plus de s).', solution: `${en(`${s} ${neg} like ${fd}.`)}` });
      }
      if (A.chance(0.5)) {
        const [fd] = pick(FOOD);
        const qq = `${s} ___ ${fd}. (like)`;
        return typed('EG2', 'ecrl|' + s + fd, `Quelle est la bonne forme du verbe like ? ${en(qq)}`, third ? 'likes' : 'like', { n: 4, grammar: true, traps: [third ? 'like' : 'likes', 'is like', 'liking'], hint: 'N’oublie pas le s avec he, she, it ou un prénom.', solution: `${en(`${s} ${third ? 'likes' : 'like'} ${fd}.`)}`, diag: (v) => (v === 'like' && third ? { key: 's3', msg: `Avec ${en(s)}, une seule personne : on ajoute un s → likes.` } : v === 'likes' && !third ? { key: 's3', msg: `Avec ${en(s)}, pas de s : like.` } : null) });
      }
      const pet = pick(PETS);
      const qq = `${s} ___ got a ${pet}.`;
      return typed('EG2', 'ecrg|' + s + pet, `Quel mot manque ? ${en(qq)}`, third ? 'has' : 'have', { n: 4, grammar: true, traps: [third ? 'have' : 'has', 'is', 'haves'], hint: 'have ou has ?', solution: `${en(`${s} ${third ? 'has' : 'have'} got a ${pet}.`)}`, diag: (v) => (['have', 'has'].includes(v) ? { key: 'have-has', msg: third ? `Avec ${en(s)}, on dit has got.` : `Avec ${en(s)}, on dit have got.` } : null) });
    },
    defi() {
      const D = [
        ['Est-ce qu’il aime les bananes ?', 'Does he like bananas?', ['Do he like bananas?', 'Does he likes bananas?', 'He likes bananas?']],
        ['Elle n’aime pas le lait.', 'She doesn’t like milk.', ['She doesn’t likes milk.', 'She don’t like milk.', 'She not likes milk.']],
        ['As-tu un chien ?', 'Have you got a dog?', ['Has you got a dog?', 'You have got a dog?', 'Have got you a dog?']],
        ['Mon frère a un vélo rouge.', 'My brother has got a red bike.', ['My brother have got a red bike.', 'My brother has got a bike red.', 'My brother is got a red bike.']],
        ['Tom aime la pizza.', 'Tom likes pizza.', ['Tom like pizza.', 'Tom likes the pizza.', 'Tom is like pizza.']],
      ];
      const [f, good, bad] = pick(D);
      return qcm('EG2', 'defi|' + good, `Comment dit-on « ${f} » ?`, good, bad, { enChoices: true, hint: 'Avec does ou doesn’t, le verbe perd son s : does he like (et pas likes).', solution: `${en(good)}` });
    },
  };

  /* ===================== EE2 : comprendre une phrase à l'oral ===================== */
  const EASYC = COL.filter((c) => !['orange', 'brown'].includes(c.en) || A.chance(0.5));
  const EARS = ANIMALS.filter((a) => a.easy);
  const frNum = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix'];
  const indef = (a) => (a.g === 'f' ? 'une' : 'un');
  // une phrase anglaise et sa traduction ; o.vary permet de fabriquer des traductions presque justes
  function earSentence(tier) {
    const a = pick(EARS),
      c = pick(EASYC);
    if (tier === 1) {
      const e = `a ${c.en} ${a.en}`;
      const fr = (aa, cc) => `${indef(aa)} ${aa.fs} ${colFr(cc, aa.g, 's')}`;
      const bad = [fr(a, pick(COL.filter((x) => x !== c))), fr(pick(EARS.filter((x) => x !== a)), c), fr(pick(EARS.filter((x) => x !== a)), pick(COL.filter((x) => x !== c)))];
      return { e: capE(e), fr: capE(fr(a, c)), bad: bad.map(capE), key: e };
    }
    if (tier === 2) {
      if (A.chance(0.5)) {
        const e = `The ${a.en} is ${c.en}.`;
        const fr = (aa, cc) => `${capE(aa.art === 'l’' ? 'l’' + aa.fs : aa.art + ' ' + aa.fs)} est ${colFr(cc, aa.g, 's')}.`;
        const bad = [fr(a, pick(COL.filter((x) => x !== c))), fr(pick(EARS.filter((x) => x !== a)), c), fr(pick(EARS.filter((x) => x !== a)), pick(COL.filter((x) => x !== c)))];
        return { e, fr: fr(a, c), bad, key: e };
      }
      const n = R(2, 6);
      const e = `I have got ${numW(n)} ${a.ep}.`;
      const fr = (nn, aa) => `J’ai ${frNum[nn]} ${aa.fp}.`;
      const bad = [fr(n === 2 ? 3 : n - 1, a), fr(n, pick(EARS.filter((x) => x !== a))), `J’aime les ${a.fp}.`];
      return { e, fr: fr(n, a), bad, key: e };
    }
    const kids = pick(KIDS);
    const [nm, gg] = kids;
    const fam = pick([['sister', 'sœur', 'f'], ['brother', 'frère', 'm'], ['cousin', 'cousin', 'm'], ['grandma', 'grand-mère', 'f']]);
    const e = `${nm}’s ${fam[0]} has got a ${c.en} ${a.en}.`;
    const fr = (ff, cc, aa) => `${ff[2] === 'f' ? 'La' : 'Le'} ${ff[1]} de ${nm} a ${indef(aa)} ${aa.fs} ${colFr(cc, aa.g, 's')}.`;
    const ofam = pick([['sister', 'sœur', 'f'], ['brother', 'frère', 'm'], ['grandma', 'grand-mère', 'f']].filter((x) => x[0] !== fam[0]));
    const bad = [fr(ofam, c, a), fr(fam, pick(COL.filter((x) => x !== c)), a), fr(fam, c, pick(EARS.filter((x) => x !== a))), `${nm} a ${indef(a)} ${a.fs} ${colFr(c, a.g, 's')}.`];
    void gg;
    return { e, fr: fr(fam, c, a), bad, key: e };
  }
  A.GEN.EE2 = {
    main(tier) {
      const s = earSentence(tier);
      return qcm('EE2', 'ear' + tier + '|' + s.key, 'Écoute la phrase en anglais. Que veut-elle dire ?', s.fr, s.bad, { say: `Écoute : ${en(s.e)}`, listen: true, visual: listenBox(s.e), hint: 'Écoute plusieurs fois, lentement si besoin. Repère les mots que tu connais : couleurs, animaux, nombres.', solution: `${en(s.e)} = « ${s.fr} »` });
    },
    defi() {
      const [a, b] = shuffle(EARS).slice(0, 2);
      const n1 = R(2, 5),
        n2 = R(1, 4);
      const nm = pick(NAMES);
      const e = `${nm} has got ${numW(n1)} ${a.ep} and ${n2 === 1 ? `a ${b.en}` : `${numW(n2)} ${b.ep}`}. How many animals has ${nm} got?`;
      const r = n1 + n2;
      return qcm('EE2', 'combien|' + e, 'Écoute bien et calcule.', String(r), near(r, 12).map(String), { say: `Écoute : ${en(e)}`, listen: true, visual: listenBox(e), hint: 'How many = combien. Additionne les deux nombres que tu entends.', solution: `${en(e)} → ${n1} + ${n2} = ${r}.` });
    },
  };

  /* ===================== Leçons ===================== */
  // [[mot]] dans le texte d'une leçon = de l'anglais, affiché « mot » et lu par la voix anglaise
  const L = (s) => s.replace(/\[\[(.+?)\]\]/g, (_, w) => en(w));
  const lesson = (o) => ({
    hooks: o.hooks.map((h) => ({ title: L(h.title), text: L(h.text) })),
    screens: o.screens.map((x) => (typeof x === 'string' ? x : { title: L(x.title), text: L(x.text), visual: x.visual })),
    plus: { title: 'Pour aller plus loin', text: L(o.plus) },
  });
  A.LESSONS.EP1 = lesson({
    hooks: [
      { title: 'Un nouvel ami à Londres', text: 'Imagine : tu arrives dans une école à Londres. Un garçon te sourit et te dit [[Hello! What’s your name?]] Que lui réponds-tu ?' },
      { title: 'Le piège de l’âge', text: 'En français, on « a » 9 ans. En anglais, on « est » 9 ans ! On dit [[I’m nine.]] Les langues ne se traduisent pas mot à mot.' },
    ],
    screens: [
      { title: 'Dire bonjour et au revoir', text: '[[Hello!]] ou [[Hi!]] : bonjour, salut. [[Good morning!]] le matin, [[Good evening!]] le soir, [[Good night!]] avant d’aller dormir. Pour partir : [[Goodbye!]] ou [[Bye!]], et [[See you!]] pour « à bientôt ».' },
      { title: 'La politesse', text: '[[Please]] : s’il te plaît. [[Thank you!]] : merci. On répond [[You’re welcome!]] : de rien. [[Sorry!]] : pardon, désolé.' },
      { title: 'Se présenter', text: '[[What’s your name?]] Comment t’appelles-tu ? On répond [[My name is Leo.]] ou [[I’m Leo.]] Puis [[Nice to meet you!]] : enchanté !' },
      { title: 'Âge, humeur, ville', text: '[[How old are you?]] Quel âge as-tu ? [[I’m nine.]] — [[How are you?]] Comment vas-tu ? [[I’m fine, thank you.]] — [[Where do you live?]] Où habites-tu ? [[I live in Lyon.]]' },
      'ex',
      'check',
    ],
    plus: 'Le mot [[hello]] est assez récent : il s’est répandu avec l’invention du téléphone, vers 1880. Thomas Edison le recommandait pour décrocher ! Et [[goodbye]] vient d’une vieille formule : « God be with you », que Dieu soit avec toi, raccourcie au fil des siècles.',
  });
  A.LESSONS.EE1 = lesson({
    hooks: [
      { title: 'Les lettres déguisées', text: 'En anglais, les lettres ont les mêmes formes, mais pas les mêmes noms ! La lettre E se dit [[E]], comme notre « i ». Et la lettre I se dit [[I]], « aï ».' },
      { title: 'Épelle ton prénom', text: 'Au téléphone, les Anglais demandent souvent [[How do you spell it?]] Comment ça s’écrit ? Il faut savoir épeler, lettre par lettre.' },
    ],
    screens: [
      { title: 'Les voyelles', text: 'Les cinq voyelles sont les plus traîtresses : A se dit [[A]] (« eï »), E se dit [[E]] (« i »), I se dit [[I]] (« aï »), O se dit [[O]] (« ôou ») et U se dit [[U]] (« you »).' },
      { title: 'Les jumelles G et J', text: 'G se dit [[G]] (« dji ») et J se dit [[J]] (« djeï »). C’est presque l’inverse du français ! R se dit [[R]] (« ar ») et Y se dit [[Y]] (« ouaï »).' },
      { title: 'Les lettres longues', text: 'H se dit [[H]] (« eïtch »). W se dit [[W]] : « double u », car autrefois on l’écrivait avec deux u. Z se dit [[Z]] en Angleterre, et « zi » aux États-Unis.' },
      { title: 'Épeler un mot', text: 'Pour épeler, on dit chaque lettre, l’une après l’autre : [[D, O, G]] : dog. Écoute bien, et note chaque lettre au fur et à mesure.' },
      'ex',
      'check',
    ],
    plus: 'Les Anglais organisent de grands concours d’épellation, les « spelling bees ». Aux États-Unis, la finale nationale passe même à la télévision ! Les enfants doivent épeler des mots très difficiles, comme [[onomatopoeia]] (onomatopée). Pourquoi est-ce si dur ? Parce qu’en anglais, beaucoup de mots ne s’écrivent pas comme ils se prononcent.',
  });
  A.LESSONS.EV1 = lesson({
    hooks: [
      { title: 'Compte comme un Anglais', text: '[[One, two, three!]] Tu connais peut-être déjà le début. Mais sauras-tu compter jusqu’à cent en anglais ?' },
      { title: 'Treize ou trente ?', text: '[[thirteen]] et [[thirty]] se ressemblent beaucoup ! L’un vaut 13, l’autre 30. Comment les distinguer ? Écoute bien la fin du mot.' },
    ],
    screens: [
      { title: 'De 0 à 12', text: '[[zero, one, two, three, four, five, six, seven, eight, nine, ten]]. Puis deux nombres spéciaux : [[eleven]] (11) et [[twelve]] (12).' },
      { title: 'De 13 à 19 : -teen', text: 'Ils finissent tous par -teen, qu’on prononce long et appuyé : [[thirteen, fourteen, fifteen, sixteen, seventeen, eighteen, nineteen]]. Attention : 13 et 15 changent un peu (thir-, fif-).' },
      { title: 'Les dizaines : -ty', text: '[[twenty, thirty, forty, fifty, sixty, seventy, eighty, ninety]]. -ty est court. Piège : 40 s’écrit forty, sans u ! Et 100 se dit [[one hundred]].' },
      { title: 'Les autres nombres', text: 'C’est simple : dizaine + unité, avec un tiret. 21 = [[twenty-one]], 47 = [[forty-seven]], 99 = [[ninety-nine]]. Pas de « soixante-dix » ni de « quatre-vingts » : 70 = [[seventy]], 80 = [[eighty]].' },
      'ex',
      'check',
    ],
    plus: 'En anglais, « teen » a donné le mot [[teenager]] : un adolescent, quelqu’un qui a entre thirteen et nineteen ans. Et le chiffre 13 porte malheur dans beaucoup de pays anglophones : certains immeubles n’ont pas de 13e étage, on passe directement du 12e au 14e !',
  });
  A.LESSONS.EV2 = lesson({
    hooks: [
      { title: 'L’arc-en-ciel', text: 'Les Anglais retiennent les couleurs de l’arc-en-ciel avec une phrase : « Richard Of York Gave Battle In Vain ». Chaque initiale est une couleur : [[red, orange, yellow, green, blue, indigo, violet]].' },
      { title: 'Une voiture rouge… à l’envers', text: 'En français : une voiture rouge. En anglais : [[a red car]]. La couleur passe devant ! C’est la règle pour tous les adjectifs.' },
    ],
    screens: [
      { title: 'Les couleurs vives', text: '[[red]] : rouge. [[blue]] : bleu. [[green]] : vert. [[yellow]] : jaune. [[orange]] : orange (comme en français, mais prononcé à l’anglaise).' },
      { title: 'Les autres couleurs', text: '[[pink]] : rose. [[purple]] : violet. [[brown]] : marron. [[grey]] : gris. [[black]] : noir. [[white]] : blanc.' },
      { title: 'La couleur avant le nom', text: 'En anglais, l’adjectif se place devant le nom : [[a blue ball]] (un ballon bleu), [[a black cat]] (un chat noir). Et il ne s’accorde jamais : [[two black cats]], sans s à black !' },
      { title: 'Poser la question', text: '[[What colour is it?]] De quelle couleur est-ce ? On répond [[It’s green.]] C’est vert. Les Américains écrivent color et gray, sans u et avec un a.' },
      'ex',
      'check',
    ],
    plus: 'Le mot [[orange]] désignait d’abord le fruit, venu d’Asie. Avant, les Anglais n’avaient pas de nom pour cette couleur : ils disaient « jaune-rouge » ! C’est pour ça que les rouges-gorges s’appellent [[robin redbreast]], « poitrine rouge », alors que leur poitrine est plutôt orange.',
  });
  A.LESSONS.EV3 = lesson({
    hooks: [
      { title: 'Le zoo de Londres', text: 'Bienvenue au zoo ! Ici, tout le monde parle anglais : le chien, c’est [[dog]], le chat, [[cat]]. Et ce gros animal gris au long nez ?' },
      { title: 'Des pluriels farceurs', text: 'Une souris, [[a mouse]]. Deux souris ? Pas « mouses », mais [[two mice]] ! Certains animaux ont un pluriel très bizarre.' },
    ],
    screens: [
      { title: 'À la maison et à la ferme', text: '[[dog]] : chien. [[cat]] : chat. [[fish]] : poisson. [[bird]] : oiseau. [[rabbit]] : lapin. [[horse]] : cheval. [[cow]] : vache. [[pig]] : cochon. [[duck]] : canard. [[sheep]] : mouton.' },
      { title: 'Les animaux sauvages', text: '[[lion]], [[tiger]] (tigre), [[elephant]], [[giraffe]] : presque comme en français, mais prononcés à l’anglaise ! [[monkey]] : singe. [[bear]] : ours. [[snake]] : serpent. [[frog]] : grenouille.' },
      { title: 'Le pluriel', text: 'On ajoute un s : [[two dogs]], [[three cats]]. Exceptions : [[mouse, mice]] ; [[wolf, wolves]] ; [[fox, foxes]] ; et [[sheep]] et [[fish]] ne changent pas : [[two sheep]], [[three fish]].' },
      { title: 'Les cris', text: 'Les animaux anglais ne crient pas comme les nôtres ! Le chien fait [[woof]], le canard [[quack]], la vache [[moo]], le mouton [[baa]], et le coq [[cock-a-doodle-doo]].' },
      'ex',
      'check',
    ],
    plus: 'En anglais, la viande ne porte souvent pas le même nom que l’animal : [[pig]] mais [[pork]], [[cow]] mais [[beef]], [[sheep]] mais [[mutton]]. Pourquoi ? Il y a mille ans, des seigneurs normands parlant français ont conquis l’Angleterre. Les paysans anglais élevaient les animaux, les seigneurs mangeaient la viande : porc, bœuf, mouton !',
  });
  A.LESSONS.EV4 = lesson({
    hooks: [
      { title: 'Ta famille en anglais', text: 'Maman se dit [[mum]], papa se dit [[dad]]. Sais-tu dire frère, sœur ou grand-mère ?' },
      { title: 'Le petit ’s magique', text: 'Pour dire « la sœur de Tom », les Anglais n’utilisent pas « de ». Ils ajoutent juste ’s : [[Tom’s sister]].' },
    ],
    screens: [
      { title: 'Les parents', text: '[[mother]] ou [[mum]] : la mère, maman. [[father]] ou [[dad]] : le père, papa. Ensemble : [[parents]]. Les Américains disent [[mom]].' },
      { title: 'Frères, sœurs et bébés', text: '[[brother]] : frère. [[sister]] : sœur. [[baby]] : bébé. [[son]] : fils. [[daughter]] : fille (de quelqu’un).' },
      { title: 'La grande famille', text: '[[grandmother]] ou [[grandma]] : grand-mère. [[grandfather]] ou [[grandpa]] : grand-père. [[aunt]] : tante. [[uncle]] : oncle. [[cousin]] : cousin ou cousine.' },
      { title: 'Le ’s et his / her', text: '[[Tom’s sister]] : la sœur de Tom. On parle de Tom ? [[his sister]]. De Lucy ? [[her brother]]. his pour un garçon, her pour une fille : c’est le propriétaire qui compte.' },
      'ex',
      'check',
    ],
    plus: 'En anglais, un seul mot, [[cousin]], sert pour les garçons et les filles. Et pour les frères et sœurs ensemble, il existe un mot que le français n’a pas : [[siblings]]. La famille royale britannique est sans doute la famille la plus célèbre du monde : le roi s’appelle [[the King]].',
  });
  A.LESSONS.EV5 = lesson({
    hooks: [
      { title: 'Head, shoulders, knees and toes', text: 'C’est la comptine préférée des petits Anglais : on chante en touchant sa tête, ses épaules, ses genoux et ses orteils. [[Head, shoulders, knees and toes!]]' },
      { title: 'Jacques a dit… en anglais', text: 'En Angleterre, Jacques s’appelle Simon ! [[Simon says: touch your nose!]] Touche ton nez ! Mais si Simon ne l’a pas dit, ne bouge pas !' },
    ],
    screens: [
      { title: 'La tête', text: '[[head]] : la tête. [[hair]] : les cheveux. [[face]] : le visage. [[eyes]] : les yeux. [[ears]] : les oreilles. [[nose]] : le nez. [[mouth]] : la bouche. [[teeth]] : les dents.' },
      { title: 'Le reste du corps', text: '[[arm]] : le bras. [[hand]] : la main. [[finger]] : le doigt. [[leg]] : la jambe. [[foot]] : le pied. [[knee]] : le genou. [[back]] : le dos. [[tummy]] : le ventre.' },
      { title: 'Deux pluriels bizarres', text: 'Un pied, [[one foot]], deux pieds, [[two feet]]. Une dent, [[one tooth]], des dents, [[teeth]]. On change oo en ee, sans ajouter de s.' },
      { title: 'Dire ce qu’on a', text: '[[I have got two hands.]] J’ai deux mains. [[My monster has got three eyes!]] Mon monstre a trois yeux ! Pour toucher : [[Touch your…]]' },
      'ex',
      'check',
    ],
    plus: 'Le pied anglais, [[foot]], est aussi une unité de mesure : environ 30 centimètres. Aux États-Unis, on mesure encore sa taille en feet et en inches (pouces) ! Un adulte de 1,80 m mesure à peu près 5 feet 11. Et un avion vole à 30 000 feet, environ 9 kilomètres.',
  });
  A.LESSONS.EV6 = lesson({
    hooks: [
      { title: 'Les jours des dieux', text: '[[Sunday]], c’est le jour du soleil (sun). [[Monday]], le jour de la lune (moon). Et derrière les autres jours se cachent de vieux dieux vikings !' },
      { title: 'Des majuscules partout', text: 'En français : lundi, janvier, sans majuscule. En anglais, c’est obligatoire : [[Monday]], [[January]]. Un mois sans majuscule, c’est une faute !' },
    ],
    screens: [
      { title: 'Les jours', text: '[[Monday]] lundi, [[Tuesday]] mardi, [[Wednesday]] mercredi, [[Thursday]] jeudi, [[Friday]] vendredi, [[Saturday]] samedi, [[Sunday]] dimanche. Piège : Wednesday a un d muet !' },
      { title: 'Les mois', text: '[[January, February, March, April, May, June]], [[July, August, September, October, November, December]]. Ils ressemblent au français : cherche les ressemblances !' },
      { title: 'Les saisons', text: '[[spring]] : le printemps. [[summer]] : l’été. [[autumn]] : l’automne (les Américains disent [[fall]], car les feuilles tombent). [[winter]] : l’hiver.' },
      { title: 'Avant, après, hier', text: '[[What day is it today?]] Quel jour sommes-nous ? [[It’s Monday.]] — [[yesterday]] : hier, [[tomorrow]] : demain, [[before]] : avant, [[after]] : après.' },
      'ex',
      'check',
    ],
    plus: 'Tuesday vient de Tyr, dieu viking de la guerre. Wednesday, de Woden (ou Odin), le roi des dieux. Thursday, de Thor, le dieu du tonnerre avec son marteau ! Friday, de Frigg, la déesse de l’amour. Et Saturday, de Saturne, un dieu romain. En français, mardi vient de Mars, et jeudi de Jupiter.',
  });
  A.LESSONS.EG1 = lesson({
    hooks: [
      { title: 'Le verbe le plus utilisé', text: '[[to be]], c’est le verbe être. On l’entend partout : [[I am happy]], [[she is my sister]], [[it is red]]. Il n’a que trois formes : am, is, are.' },
      { title: 'J’ai faim… ou je suis faim ?', text: 'En anglais, on ne « a » pas faim : on « est » affamé ! [[I am hungry.]] Pareil pour le froid : [[I am cold.]] Et pour l’âge : [[I am nine.]]' },
    ],
    screens: [
      { title: 'Les trois formes', text: '[[I am]]. [[you are]]. [[he is]], [[she is]], [[it is]]. [[we are]]. [[they are]]. Retiens : I → am ; une seule autre personne → is ; tous les autres → are.' },
      { title: 'Les pronoms', text: '[[he]] : un garçon ou un homme. [[she]] : une fille ou une femme. [[it]] : un animal ou une chose. [[they]] : plusieurs. Tom → he, the cat → it, Tom and Lucy → they.' },
      { title: 'Les formes courtes', text: 'À l’oral, on raccourcit : [[I’m]], [[you’re]], [[he’s]], [[she’s]], [[it’s]], [[we’re]], [[they’re]]. L’apostrophe remplace la lettre qui disparaît.' },
      { title: 'Négation et question', text: 'Négation : on ajoute not → [[isn’t]], [[aren’t]], [[I’m not]]. Question : on met le verbe en premier ! [[You are ready.]] → [[Are you ready?]]' },
      'ex',
      'check',
    ],
    plus: 'Shakespeare, le plus célèbre écrivain anglais, a écrit la phrase la plus connue avec ce verbe : [[To be or not to be, that is the question.]] Être ou ne pas être, telle est la question. C’est Hamlet, un prince du Danemark, qui se la pose. On la cite encore aujourd’hui, plus de 400 ans après !',
  });
  A.LESSONS.EG2 = lesson({
    hooks: [
      { title: 'Le s qui voyage', text: '[[I like pizza.]] Mais : [[Tom likes pizza.]] Un s est apparu ! Avec he, she ou it, le verbe prend un s au présent.' },
      { title: 'Posséder, à l’anglaise', text: 'Pour dire « j’ai un chien », les Anglais disent souvent [[I have got a dog.]] Ce petit got ne se traduit pas : il fait partie de l’expression.' },
    ],
    screens: [
      { title: 'have got', text: '[[I have got]], [[you have got]], [[we have got]], [[they have got]]. Mais [[he has got]], [[she has got]], [[it has got]]. En version courte : [[I’ve got]], [[he’s got]].' },
      { title: 'like et le s', text: '[[I like]], [[you like]], [[we like]], [[they like]]. Avec he, she, it ou un prénom : [[he likes]], [[Lucy likes]]. C’est le s de la troisième personne.' },
      { title: 'Ne pas aimer', text: '[[I don’t like spinach.]] Je n’aime pas les épinards. Avec he ou she : [[she doesn’t like milk]]. Attention, après doesn’t, plus de s : doesn’t like, pas doesn’t likes.' },
      { title: 'Questions et réponses courtes', text: '[[Do you like cake?]] [[Yes, I do.]] ou [[No, I don’t.]] — [[Have you got a pet?]] [[Yes, I have.]] ou [[No, I haven’t.]]' },
      'ex',
      'check',
    ],
    plus: 'Les Britanniques disent [[I have got a dog]], les Américains disent plutôt [[I have a dog]]. Les deux sont justes ! Et [[pet]], c’est un animal de compagnie : au Royaume-Uni, presque une famille sur deux en a un. Le plus courant ? Le chien, devant le chat.',
  });
  A.LESSONS.EE2 = lesson({
    hooks: [
      { title: 'Comprendre sans tout comprendre', text: 'Quand on écoute une langue étrangère, on ne comprend pas tous les mots. Ce n’est pas grave ! Le secret : repérer les mots qu’on connaît.' },
      { title: 'Détective de l’oreille', text: '[[The dog is brown.]] Tu entends dog ? Tu sais que c’est un chien. Brown ? C’est marron. Tu as compris la phrase !' },
    ],
    screens: [
      { title: 'Écoute plusieurs fois', text: 'Première écoute : laisse-toi porter, tu attrapes une idée générale. Deuxième écoute : repère les mots connus. Troisième écoute, lentement : vérifie les détails.' },
      { title: 'Les mots-clés', text: 'Repère les couleurs, les animaux, les nombres, les personnes ([[Tom’s sister]], la sœur de Tom). Les petits mots comme [[the]] ou [[a]] sont moins importants.' },
      { title: 'L’ordre anglais', text: 'Souviens-toi : l’adjectif est devant le nom. [[a white rabbit]] = un lapin blanc. Et ’s indique à qui c’est : [[Lucy’s cat]] = le chat de Lucy.' },
      { title: 'Méfie-toi des pièges', text: 'Les réponses proposées se ressemblent : une seule a la bonne couleur, le bon animal, le bon nombre et la bonne personne. Vérifie chaque détail avant de valider.' },
      'ex',
      'check',
    ],
    plus: 'L’anglais est parlé comme langue officielle dans plus de 50 pays : le Royaume-Uni, les États-Unis, le Canada, l’Australie, l’Inde, l’Afrique du Sud… Et chaque pays a son accent ! Un Écossais, un Texan et un Australien ne prononcent pas du tout pareil. Ta tablette parle avec l’accent britannique.',
  });
})(typeof window !== 'undefined' ? window : globalThis);
