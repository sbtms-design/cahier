/* Module Français, deuxième lot : conjugaison (passé composé, passé simple, impératif, conditionnel), vocabulaire (dictionnaire, synonymes et contraires, familles, préfixes et suffixes, sens propre et figuré) et lecture-compréhension (textes courts). */
(function (g) {
  const A = g.A;
  const { R, pick, shuffle } = A;
  const { qcm, pickFact, trueFalse, mix, L, H, V, fp } = A.MAT;
  const conj = A.frConj;
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const VOW = /^[aeiouyàâéèêëîïôöùûh]/i;
  const jeE = (s, f) => (s === 'je' && VOW.test(f) ? 'j’' : s + ' ');

  const sub = A.subject('francais');
  const add = [
    { code: 'FC3', domain: 'C', title: 'Le passé composé', short: 'Passé composé', level: 'CE2', prereq: ['FC1'] },
    { code: 'FC4', domain: 'C', title: 'Le passé simple (il, ils)', short: 'Passé simple', level: 'CM1', prereq: ['FC3'] },
    { code: 'FC5', domain: 'C', title: 'L’impératif présent', short: 'Impératif', level: 'CM1', prereq: ['FC1'] },
    { code: 'FC6', domain: 'C', title: 'Le conditionnel présent', short: 'Conditionnel', level: 'CM2', prereq: ['FC2'] },
    { code: 'FV1', domain: 'V', title: 'L’ordre alphabétique et le dictionnaire', short: 'Ordre alphabétique', level: 'CE2', prereq: [] },
    { code: 'FV2', domain: 'V', title: 'Synonymes et contraires', short: 'Synonymes, contraires', level: 'CE2', prereq: [] },
    { code: 'FV3', domain: 'V', title: 'Les familles de mots', short: 'Familles de mots', level: 'CE2', prereq: ['FV1'] },
    { code: 'FV4', domain: 'V', title: 'Préfixes et suffixes', short: 'Préfixes, suffixes', level: 'CM1', prereq: ['FV3'] },
    { code: 'FV5', domain: 'V', title: 'Sens propre et sens figuré', short: 'Sens figuré', level: 'CM2', prereq: ['FV2'] },
    { code: 'FL1', domain: 'L', title: 'Comprendre un texte : trouver les informations', short: 'Comprendre un texte', level: 'CE2', prereq: [] },
    { code: 'FL2', domain: 'L', title: 'Lire entre les lignes : déduire', short: 'Lire entre les lignes', level: 'CM1', prereq: ['FL1'] },
  ];
  for (const n of add) if (!sub.notions.some((m) => m.code === n.code)) sub.notions.push(n);
  sub.upcoming.C = ['Plus-que-parfait'];
  sub.upcoming.V = [];
  sub.upcoming.L = ['Contes, fables, théâtre'];
  const st = (p, c) => ((p.notions || {})[c] || {}).stars || 0;
  A.BADGES_EXTRA = (A.BADGES_EXTRA || []).concat([
    { id: 'maitre-conjugaison', name: 'Maître de la conjugaison', desc: 'Les 7 notions de conjugaison réussies', test: (p) => ['FC1', 'FC2', 'FC3', 'FC4', 'FC5', 'FC6', 'FC7'].every((c) => st(p, c) >= 1) },
    { id: 'lecteur', name: 'Grand lecteur', desc: 'Lecture et vocabulaire réussis', test: (p) => ['FL1', 'FL2', 'FV1', 'FV2'].every((c) => st(p, c) >= 1) },
  ]);

  /* ===================== FC3 : le passé composé ===================== */
  const PC_AV = [['manger', 'une pomme'], ['regarder', 'un film'], ['jouer', 'au ballon'], ['chanter', 'une chanson'], ['finir', 'ses devoirs'], ['choisir', 'un livre'], ['faire', 'un gâteau'], ['prendre', 'le bus'], ['voir', 'la mer'], ['lire', 'une histoire'], ['écrire', 'une lettre'], ['dormir', 'dans la tente'], ['courir', 'dans le parc'], ['avoir', 'de la chance'], ['être', 'malade']];
  const PC_ET = [['aller', 'à la piscine'], ['venir', 'à la fête'], ['partir', 'en vacances'], ['arriver', 'à l’école'], ['rester', 'à la maison'], ['tomber', 'dans la neige'], ['entrer', 'dans la classe']];
  // sujets : [texte, personne, genre, nombre]
  const SUBJ = [['je', 0, 'm', 's'], ['tu', 1, 'm', 's'], ['Hugo', 2, 'm', 's'], ['Léa', 2, 'f', 's'], ['il', 2, 'm', 's'], ['elle', 2, 'f', 's'], ['nous', 3, 'm', 'p'], ['vous', 4, 'm', 'p'], ['Hugo et Tom', 5, 'm', 'p'], ['Léa et Zoé', 5, 'f', 'p'], ['Léa et Hugo', 5, 'm', 'p'], ['ils', 5, 'm', 'p'], ['elles', 5, 'f', 'p']];
  const ppAgree = (pp, gg, n) => pp + (gg === 'f' ? 'e' : '') + (n === 'p' ? 's' : '');
  function pcQ(tier) {
    const etre = tier >= 2 && A.chance(0.45);
    const [inf, compl] = pick(etre ? PC_ET : PC_AV);
    const subs = etre ? SUBJ.filter((s) => s[1] === 2 || s[1] === 5) : SUBJ;
    const [S, p, gg, n] = pick(subs);
    const [aux, pp] = conj(inf, 'pc', p);
    const ppG = etre ? ppAgree(pp, gg, n) : pp;
    const good = `${aux} ${ppG}`;
    const otherAux = conj(etre ? 'avoir' : 'être', 'pres', p);
    const wrongPP = /é$/.test(pp) ? [pp.slice(0, -1) + 'er', pp.slice(0, -1) + 'ez'] : [inf, /[st]$/.test(pp) ? pp.slice(0, -1) + (/s$/.test(pp) ? 't' : 's') : pp + 's'];
    const bad = [`${otherAux} ${pp}`, ...wrongPP.map((w) => `${aux} ${w}`), `${conj(etre ? 'être' : 'avoir', 'pres', (p + 3) % 6)} ${ppG}`];
    if (etre) bad.push(`${aux} ${ppAgree(pp, gg === 'f' ? 'm' : 'f', n)}`, `${aux} ${ppAgree(pp, gg, n === 'p' ? 's' : 'p')}`);
    const start = A.chance(0.5) ? 'Hier' : 'Samedi dernier';
    const shown = `${start}, ${S === 'je' && VOW.test(aux) ? 'j’' : S + ' '}___ ${compl}. (${inf})`;
    return qcm('FC3', 'pc', `Conjugue au passé composé : ${shown}`, good, bad.filter((b) => b !== good), `${cap(S === 'je' && VOW.test(aux) ? 'j’' : S + ' ')}${good} ${compl}. ${etre ? `Avec l’auxiliaire être, le participe s’accorde avec le sujet (${gg === 'f' ? 'féminin' : 'masculin'} ${n === 'p' ? 'pluriel' : 'singulier'}).` : 'Avec l’auxiliaire avoir, le participe ne s’accorde pas avec le sujet.'}`, 'Passé composé = auxiliaire être ou avoir au présent + participe passé. Aller, venir, partir, arriver, rester, tomber, entrer se conjuguent avec être.');
  }
  const AUXQ = [...PC_AV.slice(0, 13).map((v) => [v[0], 'avoir']), ...PC_ET.map((v) => [v[0], 'être'])];
  const auxQ = () => { const [inf, a] = pick(AUXQ); return qcm('FC3', 'aux' + inf, `Au passé composé, quel auxiliaire utilise le verbe « ${inf} » ?`, a, ['avoir', 'être'], `On dit « j’${a === 'avoir' ? 'ai' : 'e'} »… : ${inf} se conjugue avec ${a}.`.replace('j’e »…', 'je suis »…'), 'La plupart des verbes prennent avoir. Les verbes de mouvement comme aller, venir, partir, arriver, tomber, rester prennent être.', { n: 2, keepOrder: ['avoir', 'être'] }); };
  const PPQ = [['finir', 'fini'], ['prendre', 'pris'], ['faire', 'fait'], ['voir', 'vu'], ['lire', 'lu'], ['écrire', 'écrit'], ['venir', 'venu'], ['courir', 'couru'], ['être', 'été'], ['avoir', 'eu'], ['manger', 'mangé'], ['mettre', 'mis'], ['dire', 'dit'], ['boire', 'bu'], ['vouloir', 'voulu'], ['pouvoir', 'pu']];
  const ppQ = () => { const [inf, pp] = pick(PPQ); const fakes = [inf, /[st]$/.test(pp) ? pp.slice(0, -1) + (/s$/.test(pp) ? 't' : 's') : /é$/.test(pp) ? pp.slice(0, -1) + 'er' : pp + 't', ...shuffle(PPQ.filter((x) => x[1] !== pp).map((x) => x[1])).slice(0, 2)]; return qcm('FC3', 'pp' + inf, `Quel est le participe passé du verbe « ${inf} » ?`, pp, fakes, `Le participe passé de ${inf} est « ${pp} » : j’ai ${pp}${inf === 'venir' ? ' (ou je suis venu)' : ''}.`.replace(`j’ai venu (ou je suis venu)`, 'je suis venu'), 'Pour trouver la dernière lettre muette, mets le participe au féminin : prise → pris, faite → fait, écrite → écrit.'); };
  A.GEN.FC3 = {
    main: (tier) => mix([[5, () => pcQ(tier)], [tier >= 2 ? 1 : 2, auxQ], [2, ppQ]]),
    defi: () => mix([[3, () => pcQ(3)], [1, ppQ]]),
  };

  /* ===================== FC4 : le passé simple ===================== */
  const PS = { être: ['fut', 'furent'], avoir: ['eut', 'eurent'], aller: ['alla', 'allèrent'], faire: ['fit', 'firent'], prendre: ['prit', 'prirent'], venir: ['vint', 'vinrent'], voir: ['vit', 'virent'], dire: ['dit', 'dirent'], pouvoir: ['put', 'purent'], partir: ['partit', 'partirent'], finir: ['finit', 'finirent'] };
  const psOf = (inf, pl) => {
    if (PS[inf]) return PS[inf][pl ? 1 : 0];
    const st = inf.slice(0, -2);
    if (pl) return st + 'èrent';
    return (/g$/.test(st) ? st + 'e' : /c$/.test(st) ? st.slice(0, -1) + 'ç' : st) + 'a';
  };
  const PS_V = [['marcher', 'longtemps dans la forêt'], ['arriver', 'devant le château'], ['chanter', 'une vieille chanson'], ['manger', 'un morceau de pain'], ['commencer', 'le voyage'], ['regarder', 'le ciel'], ['partir', 'à l’aube'], ['prendre', 'son épée'], ['voir', 'un dragon'], ['faire', 'un grand feu'], ['avoir', 'très peur'], ['aller', 'au marché'], ['venir', 'au château'], ['dire', 'merci'], ['finir', 'son repas'], ['pouvoir', 'enfin s’enfuir']];
  const PS_S = [['le chevalier', 0], ['la princesse', 0], ['le loup', 0], ['la vieille femme', 0], ['les soldats', 1], ['les enfants', 1], ['les paysans', 1], ['les deux frères', 1]];
  function psQ(tier) {
    const [inf, c] = pick(tier === 1 ? PS_V.filter((v) => !PS[v[0]]) : PS_V);
    const [s, pl] = pick(PS_S);
    const f = psOf(inf, pl);
    const bad = [psOf(inf, !pl), conj(inf, 'imp', pl ? 5 : 2), conj(inf, 'fut', pl ? 5 : 2), conj(inf, 'pres', pl ? 5 : 2)];
    return qcm('FC4', 'ps', `Conjugue au passé simple : Il y a très longtemps, ${s} ___ ${c}. (${inf})`, f, bad, `${cap(s)} ${f} ${c}. Au passé simple : ${pl ? 'ils ' + psOf(inf, 1) : 'il ' + psOf(inf, 0)}.`, '1er groupe : il chanta, ils chantèrent. 2e groupe et beaucoup d’autres : il finit, ils finirent. Être : il fut. Avoir : il eut. Faire : il fit. Venir : il vint.');
  }
  function psRecoQ() {
    const [inf] = pick(PS_V);
    const pl = A.chance(0.5);
    const t = pick(['ps', 'ps', 'imp', 'pc', 'fut']);
    const p = pl ? 5 : 2;
    const form = t === 'ps' ? psOf(inf, pl) : t === 'pc' ? conj(inf, 'pc', p).join(' ') : conj(inf, t, p);
    const lab = { ps: 'passé simple', imp: 'imparfait', pc: 'passé composé', fut: 'futur' };
    const ch = ['passé simple', 'imparfait', 'passé composé', 'futur'];
    return qcm('FC4', 'reco' + inf + t + pl, `« ${pl ? 'Ils' : 'Il'} ${form} » : à quel temps est ce verbe ?`, lab[t], ch, `« ${pl ? 'Ils' : 'Il'} ${form} » est au ${lab[t]} (${inf}).`, 'Passé simple : -a, -èrent, -it, -irent, -ut, -urent. Imparfait : -ait, -aient. Passé composé : deux mots.', { keepOrder: ch });
  }
  A.GEN.FC4 = {
    main: (tier) => mix([[4, () => psQ(tier)], [2, psRecoQ]]),
    defi: () => mix([[3, () => psQ(3)], [1, psRecoQ]]),
  };

  /* ===================== FC5 : l'impératif ===================== */
  const IMPV = { être: ['sois', 'soyons', 'soyez'], avoir: ['aie', 'ayons', 'ayez'], aller: ['va', 'allons', 'allez'], faire: ['fais', 'faisons', 'faites'], prendre: ['prends', 'prenons', 'prenez'], venir: ['viens', 'venons', 'venez'], finir: ['finis', 'finissons', 'finissez'], choisir: ['choisis', 'choisissons', 'choisissez'] };
  const impOf = (inf, k) => (IMPV[inf] ? IMPV[inf][k] : inf.slice(0, -2) + ['e', 'ons', 'ez'][k]);
  const IMP_V = [['fermer', 'la porte'], ['ranger', 'ta chambre', 'notre chambre', 'votre chambre'], ['écouter', 'la maîtresse'], ['regarder', 'le tableau'], ['manger', 'ta soupe', 'notre soupe', 'votre soupe'], ['finir', 'ton travail', 'notre travail', 'votre travail'], ['choisir', 'un livre'], ['être', 'sage', 'sages', 'sages'], ['avoir', 'confiance'], ['aller', 'au lit'], ['faire', 'attention'], ['prendre', 'ton manteau', 'notre manteau', 'votre manteau'], ['venir', 'ici']];
  const WHO = ['tu', 'nous', 'vous'];
  function impQ(tier) {
    const v = pick(tier === 1 ? IMP_V.filter((x) => !IMPV[x[0]] || x[0] === 'finir') : IMP_V);
    const k = R(0, 2);
    const f = impOf(v[0], k);
    const c = v[1 + k] || v[1];
    const bad = [impOf(v[0], (k + 1) % 3), impOf(v[0], (k + 2) % 3), conj(v[0], 'pres', [1, 3, 4][k]), v[0]];
    if (k === 0 && /e$/.test(f)) bad.push(f + 's');
    const ctx = ['On parle à un ami (tu)', 'On parle à toute la bande, en se comptant dedans (nous)', 'On parle à plusieurs personnes (vous)'][k];
    return qcm('FC5', 'imp', `Mets le verbe à l’impératif. ${ctx} : « ___ ${c} ! » (${v[0]})`, f, bad.filter((b) => b !== f), `« ${cap(f)} ${c} ! » L’impératif n’a pas de sujet écrit.${k === 0 && /e$/.test(f) ? ' Avec tu, les verbes en -er ne prennent pas de s : « range », « mange ».' : ''}`, 'À l’impératif, il n’y a que 3 personnes (tu, nous, vous) et pas de sujet. 1er groupe : range, rangeons, rangez (pas de s avec tu).');
  }
  const impRecoQ = () => {
    const list = [['Range ta chambre !', 'impératif'], ['Tu ranges ta chambre.', 'présent'], ['Écoutez bien !', 'impératif'], ['Vous écoutez bien.', 'présent'], ['Sois prudent !', 'impératif'], ['Allons au parc !', 'impératif'], ['Nous allons au parc.', 'présent'], ['Tu rangeras ta chambre.', 'futur'], ['Fais attention !', 'impératif'], ['Tu fais attention.', 'présent']];
    const i = R(0, list.length - 1);
    return qcm('FC5', 'reco' + i, `« ${list[i][0]} » : à quel mode ou temps est le verbe ?`, list[i][1], ['impératif', 'présent', 'futur'], list[i][1] === 'impératif' ? 'C’est un ordre ou un conseil, sans sujet : c’est l’impératif.' : `Il y a un sujet : ce n’est pas l’impératif, c’est le ${list[i][1]}.`, 'L’impératif sert à donner un ordre ou un conseil, et il n’a pas de sujet.', { keepOrder: ['impératif', 'présent', 'futur'], n: 3 });
  };
  A.GEN.FC5 = {
    main: (tier) => mix([[4, () => impQ(tier)], [2, impRecoQ]]),
    defi: () => impQ(3),
  };

  /* ===================== FC6 : le conditionnel ===================== */
  const condOf = (inf, p) => conj(inf, 'fut', 0).replace(/ai$/, '') + ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'][p];
  const COND_V = [['voler', 'au-dessus des nuages'], ['manger', 'des glaces tous les jours'], ['jouer', 'toute la journée'], ['visiter', 'le monde entier'], ['finir', 'mes devoirs plus vite'], ['être', 'très content'], ['avoir', 'un grand jardin'], ['aller', 'sur la Lune'], ['faire', 'le tour du monde'], ['venir', 'au zoo plus souvent'], ['voir', 'des baleines'], ['prendre', 'l’avion']];
  const IFS = ['Avec une baguette magique', 'S’il faisait beau demain', 'Si c’était les vacances', 'Avec beaucoup de temps libre', 'Dans un monde idéal'];
  const SP = [['je', 0], ['tu', 1], ['il', 2], ['elle', 2], ['nous', 3], ['vous', 4], ['ils', 5]];
  function condQ(tier) {
    const [inf, c] = pick(tier === 1 ? COND_V.filter((v) => !['être', 'avoir', 'aller', 'faire', 'venir', 'voir', 'prendre'].includes(v[0])) : COND_V);
    const [s, p] = pick(tier === 1 ? SP.filter((x) => [0, 2, 3].includes(x[1])) : SP);
    const f = condOf(inf, p);
    const cc = c.replace('mes devoirs', p === 3 ? 'nos devoirs' : p === 4 ? 'vos devoirs' : p === 1 ? 'tes devoirs' : p === 0 ? 'mes devoirs' : 'ses devoirs').replace('très content', p >= 3 ? 'très contents' : 'très content');
    const bad = [conj(inf, 'fut', p), conj(inf, 'imp', p), condOf(inf, (p + 2) % 6), conj(inf, 'pres', p)];
    if (p === 0) bad.push(conj(inf, 'fut', 0));
    return qcm('FC6', 'cond', `Conjugue au conditionnel présent : ${pick(IFS)}, ${s === 'je' ? '___' : s + ' ___'} ${cc}. (${inf})`, f, bad.filter((b) => b !== f), `… ${jeE(s, f)}${f} ${cc}. Conditionnel = radical du futur + terminaisons de l’imparfait.`, 'Conditionnel : comme le futur, avec les terminaisons de l’imparfait : -rais, -rais, -rait, -rions, -riez, -raient. Attention : je chanterai (futur), je chanterais (conditionnel).');
  }
  const futCondQ = () => {
    const [inf] = pick(COND_V);
    const cond = A.chance(0.5);
    const f = cond ? condOf(inf, 0) : conj(inf, 'fut', 0);
    const s = VOW.test(f) ? 'j’' : 'je ';
    return qcm('FC6', 'fc' + inf + cond, `« ${cap(s)}${f} » : futur ou conditionnel ?`, cond ? 'conditionnel' : 'futur', ['futur', 'conditionnel'], cond ? `-rais : c’est le conditionnel (on imagine). Le futur serait « ${s}${conj(inf, 'fut', 0)} ».` : `-rai sans s : c’est le futur (ce qui va arriver). Le conditionnel serait « ${s}${condOf(inf, 0)} ».`, 'Astuce : remplace par « il ». Il chantera → futur (je chanterai). Il chanterait → conditionnel (je chanterais).', { n: 2, keepOrder: ['futur', 'conditionnel'] });
  };
  A.GEN.FC6 = {
    main: (tier) => mix([[4, () => condQ(tier)], [2, futCondQ]]),
    defi: () => mix([[3, () => condQ(3)], [1, futCondQ]]),
  };

  /* ===================== FV1 : ordre alphabétique ===================== */
  const WORDS = 'abeille arbre avion balle banane bateau cabane carotte chat château citron dauphin dragon école éléphant étoile fleur forêt fusée girafe glace gomme hibou histoire île jardin journal kiwi lapin livre loup maison mouton musique nuage orange ours panda pirate plage pomme quille radis renard robot sable salade serpent tambour tigre tortue usine vache vélo wagon yaourt zèbre'.split(' ');
  const norm = (w) => w.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const firstQ = (tier) => {
    let ws;
    if (tier === 1) ws = shuffle(WORDS.filter((w, i, a) => a.findIndex((x) => x[0] === w[0]) === i)).slice(0, 4);
    else {
      const letters = [...new Set(WORDS.map((w) => norm(w)[0]))].filter((l) => WORDS.filter((w) => norm(w)[0] === l).length >= 3);
      const l = pick(letters);
      ws = shuffle(WORDS.filter((w) => norm(w)[0] === l)).slice(0, 3);
      ws.push(pick(WORDS.filter((w) => norm(w)[0] !== l)));
      ws = shuffle(ws);
    }
    const sorted = [...ws].sort((a, b) => norm(a).localeCompare(norm(b)));
    const last = A.chance(0.3);
    const good = last ? sorted[3] : sorted[0];
    return qcm('FV1', 'ordre' + ws.join(), `Dans le dictionnaire, quel mot vient en ${last ? 'dernier' : 'premier'} ?`, good, ws, `Dans l’ordre alphabétique : ${sorted.join(', ')}.`, 'Compare la première lettre. Si elle est pareille, compare la deuxième, puis la troisième…', { keepOrder: ws });
  };
  const betweenQ = () => {
    const pairs = [['balle', 'bateau', ['banane', 'cabane', 'avion', 'bébé']], ['lapin', 'loup', ['livre', 'lune', 'arbre', 'mouton']], ['salade', 'serpent', ['sable', 'sapin', 'tigre', 'souris']], ['carotte', 'citron', ['chat', 'cube', 'balle', 'crabe']], ['pirate', 'pomme', ['plage', 'poule', 'panda', 'renard']], ['tambour', 'tortue', ['tigre', 'tuyau', 'taupe', 'vache']]];
    const [a, b, opts] = pick(pairs);
    const good = opts.find((w) => norm(w) > norm(a) && norm(w) < norm(b));
    return qcm('FV1', 'entre' + a, `Quel mot peut se ranger entre « ${a} » et « ${b} » dans le dictionnaire ?`, good, opts, `${a} < ${good} < ${b} : compare lettre par lettre.`, 'Regarde la 2e lettre, puis la 3e…');
  };
  const FV1_FACTS = [
    ['Dans un dictionnaire, à quoi servent les mots-repères en haut des pages ?', 'à indiquer le premier et le dernier mot de la page', ['à donner le titre du livre', 'à écrire le numéro de page', 'à rien'], 'En lisant les mots-repères, on sait tout de suite si le mot cherché est sur la page.'],
    ['Que veut dire l’abréviation « n. m. » dans un dictionnaire ?', 'nom masculin', ['nombre magique', 'nouveau mot', 'nom de métier'], 'Le dictionnaire indique la nature du mot : n. m. (nom masculin), n. f. (nom féminin), adj. (adjectif), v. (verbe).'],
    ['Sous quelle forme cherche-t-on un verbe conjugué comme « ils mangeaient » dans le dictionnaire ?', 'à l’infinitif : manger', ['à « mangeaient »', 'à « ils »', 'à « mange »'], 'Les verbes sont rangés à l’infinitif, les noms au singulier, les adjectifs au masculin singulier.'],
    ['Sous quel mot cherche-t-on « belles » dans le dictionnaire ?', 'beau', ['belles', 'belle', 'bel'], 'Les adjectifs sont au masculin singulier : beau.'],
    ['Combien de lettres compte l’alphabet français ?', '26', ['24', '30', '20'], 'De A à Z, il y a 26 lettres : 6 voyelles (a, e, i, o, u, y) et 20 consonnes.'],
  ];
  A.GEN.FV1 = {
    main: (tier) => mix([[4, () => firstQ(tier)], [tier >= 2 ? 2 : 0, betweenQ], [2, () => pickFact('FV1', 'f', FV1_FACTS)]]),
    defi: () => mix([[3, () => firstQ(3)], [2, betweenQ]]),
  };

  /* ===================== FV2 : synonymes et contraires ===================== */
  const SYN = [['content', 'joyeux'], ['rapide', 'vite'], ['effrayé', 'apeuré'], ['commencer', 'débuter'], ['maison', 'demeure'], ['beau', 'joli'], ['peur', 'frayeur'], ['parler', 'discuter'], ['regarder', 'observer'], ['grand', 'immense'], ['triste', 'malheureux'], ['finir', 'terminer'], ['habiter', 'vivre'], ['crier', 'hurler'], ['un ami', 'un copain'], ['facile', 'simple'], ['gentil', 'aimable'], ['un vélo', 'une bicyclette']];
  const ANT = [['grand', 'petit'], ['chaud', 'froid'], ['rapide', 'lent'], ['ouvrir', 'fermer'], ['monter', 'descendre'], ['jour', 'nuit'], ['gagner', 'perdre'], ['plein', 'vide'], ['propre', 'sale'], ['lourd', 'léger'], ['riche', 'pauvre'], ['allumer', 'éteindre'], ['avant', 'après'], ['entrer', 'sortir'], ['joyeux', 'triste'], ['facile', 'difficile'], ['possible', 'impossible'], ['aimer', 'détester'], ['toujours', 'jamais'], ['dur', 'mou']];
  const NAT = {"grand": "a", "chaud": "a", "rapide": "a", "plein": "a", "propre": "a", "lourd": "a", "riche": "a", "joyeux": "a", "facile": "a", "possible": "a", "dur": "a", "content": "a", "effrayé": "a", "beau": "a", "triste": "a", "gentil": "a", "ouvrir": "v", "monter": "v", "gagner": "v", "allumer": "v", "entrer": "v", "aimer": "v", "commencer": "v", "parler": "v", "regarder": "v", "finir": "v", "habiter": "v", "crier": "v", "jour": "n", "maison": "n", "peur": "n", "un ami": "n", "un vélo": "n", "avant": "x", "toujours": "x"};
  const natOf = (w) => { for (const [x, y] of [...SYN, ...ANT]) { if (x === w || y === w) return NAT[x] || NAT[y] || 'x'; } return 'x'; };
  const clus = (w) => { const c = new Set([w]); for (const [x, y] of SYN) { if (x === w) c.add(y); if (y === w) c.add(x); } return c; };
  function synQ(tier) {
    const ant = A.chance(0.5);
    const bank = ant ? ANT : SYN;
    const i = R(0, bank.length - 1);
    const [a, b] = A.chance(0.5) ? bank[i] : [bank[i][1], bank[i][0]];
    const ok = ant ? clus(b) : clus(a);
    const banned = new Set([...ok, ...clus(a), a, b]);
    // les autres contraires de a sont aussi justes : on les écarte
    if (ant) for (const [x, y] of ANT) { if (clus(x).has(a) || x === a) clus(y).forEach((w) => banned.add(w)); if (clus(y).has(a) || y === a) clus(x).forEach((w) => banned.add(w)); }
    const pool = [...SYN.flat(), ...ANT.flat()].filter((w) => !banned.has(w) && natOf(w) === natOf(a));
    const trap = tier >= 2 && ant ? [...clus(a)].find((w) => w !== a) : null;
    const choices = [...(trap && !banned.has(trap) ? [trap] : trap ? [trap] : []), ...shuffle([...new Set(pool)]).slice(0, 3)].filter((w) => w !== b).slice(0, 3);
    return qcm('FV2', (ant ? 'ant' : 'syn') + a, `Quel est ${ant ? 'le contraire' : 'un synonyme'} de « ${a} » ?`, b, choices, `${ant ? 'Le contraire' : 'Un synonyme'} de « ${a} », c’est « ${b} ».`, 'Synonyme : un mot qui veut dire presque la même chose. Contraire : un mot qui veut dire l’inverse.');
  }
  A.GEN.FV2 = {
    main: (tier) => synQ(tier),
    defi: () => synQ(3),
  };

  /* ===================== FV3 : familles de mots ===================== */
  const FAM = [
    ['dent', ['dentiste', 'dentifrice', 'dentier']], ['terre', ['terrain', 'atterrir', 'enterrer', 'terrier']], ['jardin', ['jardiner', 'jardinier', 'jardinage']], ['lait', ['laitier', 'laiterie', 'allaiter']],
    ['mer', ['marin', 'marée', 'maritime']], ['fleur', ['fleuriste', 'fleurir', 'floral']], ['dent', ['édenté', 'dentition']], ['chant', ['chanter', 'chanteur', 'chanson']], ['long', ['longueur', 'allonger', 'longtemps']],
    ['pain', ['boulanger']], ['bois', ['boiser', 'boisé', 'déboiser']], ['froid', ['refroidir', 'froideur', 'froidement']], ['nuit', ['nocturne', 'minuit']],
  ].filter((f) => f[1].length >= 3);
  const FAUX = { dent: 'dentelle', terre: 'terrible', jardin: 'jardinière (une plante ?)', lait: 'laid', mer: 'mercredi', fleur: 'flûte', chant: 'champ', long: 'longe', bois: 'boisson', froid: 'froissé' };
  const famQ = () => {
    const i = R(0, FAM.length - 1);
    const [root, mem] = FAM[i];
    const odd = FAUX[root] && !FAUX[root].includes('(') && A.chance(0.6) ? FAUX[root] : pick(FAM.filter((_, k) => k !== i).flatMap((f) => f[1]));
    const three = shuffle(mem).slice(0, 3);
    const choices = shuffle([...three, odd]);
    return { form: 'qcm', fp: fp('FV3', 'fam', root, three.slice().sort().join(), odd), text: `Trois de ces mots sont de la famille de « ${root} ». Lequel est l’intrus ?`, choices, answer: choices.indexOf(odd), solution: `${three.join(', ')} viennent de « ${root} ». « ${odd} » n’a pas le même sens, même s’il lui ressemble parfois.`, hint: 'Les mots d’une même famille ont un radical commun ET un lien de sens.' };
  };
  const radQ = () => { const i = R(0, FAM.length - 1); const [root, mem] = FAM[i]; const w = pick(mem); return qcm('FV3', 'rad' + w, `De quel mot vient « ${w} » ?`, root, FAM.map((f) => f[0]), `« ${w} » est de la famille de « ${root} ».`, 'Cherche le mot plus simple caché dedans, qui a le même sens.'); };
  A.GEN.FV3 = {
    main: (tier) => mix([[3, famQ], [2, radQ]]),
    defi: famQ,
  };

  /* ===================== FV4 : préfixes et suffixes ===================== */
  const PRE = [['re-', 'refaire', 'de nouveau'], ['dé-', 'défaire', 'le contraire'], ['in-', 'invisible', 'pas, le contraire'], ['im-', 'impossible', 'pas, le contraire'], ['pré-', 'préhistoire', 'avant'], ['para-', 'parapluie', 'contre, qui protège de'], ['mini-', 'minibus', 'petit'], ['télé-', 'télécommande', 'à distance']];
  const preQ = () => { const i = R(0, PRE.length - 1); const [p, ex, s] = PRE[i]; return qcm('FV4', 'pre' + i, `Dans « ${ex} », que veut dire le préfixe « ${p} » ?`, s, PRE.map((x) => x[2]), `« ${p} » veut dire « ${s} » : ${ex}.`, 'Le préfixe se place au début du mot et change son sens.'); };
  const CONTR = [['possible', 'impossible'], ['visible', 'invisible'], ['faire', 'défaire'], ['monter', 'démonter'], ['poli', 'impoli'], ['connu', 'inconnu'], ['patient', 'impatient'], ['coller', 'décoller'], ['habiller', 'déshabiller'], ['content', 'mécontent'], ['heureux', 'malheureux'], ['juste', 'injuste']];
  const contrQ = () => { const i = R(0, CONTR.length - 1); const [w, c] = CONTR[i]; const fakes = ['in' + w, 'im' + w, 'dé' + w, 'mal' + w, 'mé' + w].filter((x) => x !== c); return qcm('FV4', 'contr' + w, `Ajoute un préfixe pour former le contraire de « ${w} ».`, c, fakes, `Le contraire de « ${w} » est « ${c} ».${/^im/.test(c) ? ' Devant m, b, p, « in- » devient « im- ».' : ''}`, 'Les préfixes in-, im-, dé-, mal-, mé- servent souvent à former des contraires.'); };
  const SUF = [['-eur', 'chanteur', 'celui qui fait l’action'], ['-ette', 'fillette', 'petit'], ['-ier', 'pommier', 'l’arbre qui porte le fruit'], ['-ment', 'doucement', 'de quelle manière'], ['-able', 'lavable', 'qu’on peut'], ['-erie', 'boulangerie', 'le lieu, le magasin']];
  const sufQ = () => { const i = R(0, SUF.length - 1); const [sx, ex, s] = SUF[i]; return qcm('FV4', 'suf' + i, `Dans « ${ex} », quel sens donne le suffixe « ${sx} » ?`, s, SUF.map((x) => x[2]), `« ${sx} » : ${s}. Exemple : ${ex}.`, 'Le suffixe se place à la fin du mot.'); };
  A.GEN.FV4 = {
    main: (tier) => mix([[2, preQ], [3, contrQ], [tier >= 2 ? 2 : 1, sufQ]]),
    defi: () => mix([[1, preQ], [2, contrQ], [2, sufQ]]),
  };

  /* ===================== FV5 : sens propre et sens figuré ===================== */
  const FIG = [
    ['Il a un cœur de pierre.', 'figuré', 'il n’a pas de pitié'], ['Le maçon taille une pierre.', 'propre', ''], ['Elle a la tête dans les nuages.', 'figuré', 'elle est distraite, elle rêve'], ['Un gros nuage cache le soleil.', 'propre', ''],
    ['Il pleut des cordes.', 'figuré', 'il pleut très fort'], ['Le marin attache le bateau avec une corde.', 'propre', ''], ['Tom a une faim de loup.', 'figuré', 'il a très faim'], ['Le loup hurle dans la forêt.', 'propre', ''],
    ['Léa est rouge de colère.', 'figuré', 'elle est très en colère'], ['Il coûte les yeux de la tête.', 'figuré', 'c’est très cher'], ['Elle a les yeux bleus.', 'propre', ''], ['Il a un poil dans la main.', 'figuré', 'il est paresseux'],
    ['Le chat perd ses poils.', 'propre', ''], ['Ils sont serrés comme des sardines.', 'figuré', 'ils sont très serrés'], ['J’ai mangé des sardines.', 'propre', ''], ['Ça me casse les oreilles !', 'figuré', 'c’est trop bruyant'],
  ];
  const figQ = () => { const i = R(0, FIG.length - 1); const [s, k, m] = FIG[i]; return qcm('FV5', 'fig' + i, `« ${s} » : le sens est-il propre ou figuré ?`, `sens ${k}`, ['sens propre', 'sens figuré'], k === 'figuré' ? `Sens figuré : ${m}. Ce n’est pas à prendre au pied de la lettre.` : 'Sens propre : les mots veulent dire exactement ce qu’ils disent.', 'Sens propre : le sens premier, concret. Sens figuré : une image, une façon de parler.', { n: 2, keepOrder: ['sens propre', 'sens figuré'] }); };
  const EXPR = FIG.filter((f) => f[1] === 'figuré');
  const exprQ = () => { const i = R(0, EXPR.length - 1); const [s, , m] = EXPR[i]; return qcm('FV5', 'expr' + i, `Que veut dire : « ${s} » ?`, m, EXPR.map((e) => e[2]), `« ${s} » veut dire : ${m}.`, 'Imagine la scène : ce serait impossible pour de vrai. Quel est le message caché ?'); };
  A.GEN.FV5 = {
    main: (tier) => mix([[3, figQ], [tier >= 2 ? 3 : 1, exprQ]]),
    defi: exprQ,
  };

  /* ===================== FL1 / FL2 : lecture-compréhension ===================== */
  // Chaque texte : titre, texte, questions [question, bonne réponse, intrus, explication, type] (type 'e' explicite, 'i' implicite)
  const TEXTS = [
    ['Le gâteau de Mamie', 'Dimanche matin, Nina se réveille avec une bonne odeur de chocolat. Elle descend l’escalier en courant. Dans la cuisine, Mamie sort un gâteau du four. « Il est pour ton anniversaire, mais tu dois attendre ce soir ! » dit-elle. Nina soupire et regarde l’horloge : il est seulement neuf heures.',
      [['Quel jour se passe l’histoire ?', 'dimanche', ['samedi', 'lundi', 'mercredi'], 'Le texte commence par « Dimanche matin ».', 'e'], ['Que sort Mamie du four ?', 'un gâteau', ['une tarte', 'du pain', 'une pizza'], '« Mamie sort un gâteau du four ».', 'e'], ['Que fête-t-on ce jour-là ?', 'l’anniversaire de Nina', ['Noël', 'la fête des mères', 'la rentrée'], 'Mamie dit : « Il est pour ton anniversaire ».', 'e'], ['Pourquoi Nina soupire-t-elle ?', 'parce qu’elle trouve que ce soir, c’est loin', ['parce qu’elle n’aime pas le chocolat', 'parce qu’elle est malade', 'parce que le gâteau est raté'], 'Il n’est que neuf heures : elle devra attendre toute la journée.', 'i'], ['Comment Nina sait-elle qu’il y a un gâteau avant de le voir ?', 'grâce à l’odeur de chocolat', ['Mamie l’a appelée', 'elle a lu une lettre', 'elle l’a rêvé'], 'Elle se réveille « avec une bonne odeur de chocolat ».', 'i']]],
    ['La tempête', 'Le vent soufflait si fort que les volets claquaient. Paul s’était caché sous sa couette. Soudain, toutes les lumières s’éteignirent. Papa entra avec une lampe de poche et une bougie. « Ce n’est rien, juste une panne. Viens, on va raconter des histoires dans le salon. » Paul sortit de son lit, un peu rassuré.',
      [['Pourquoi les volets claquent-ils ?', 'à cause du vent', ['à cause d’un voleur', 'parce que Paul joue', 'à cause de la pluie seulement'], '« Le vent soufflait si fort que les volets claquaient ».', 'e'], ['Qu’apporte Papa ?', 'une lampe de poche et une bougie', ['un livre et du chocolat', 'une couverture', 'un parapluie'], 'C’est écrit dans le texte.', 'e'], ['Pourquoi les lumières s’éteignent-elles ?', 'il y a une panne d’électricité', ['Paul les a éteintes', 'c’est l’heure de dormir', 'Papa joue un tour'], 'Papa dit : « juste une panne ».', 'e'], ['Comment se sentait Paul au début ?', 'il avait peur', ['il était joyeux', 'il s’ennuyait', 'il était en colère'], 'Il s’était caché sous sa couette : on se cache quand on a peur. Ensuite, il est « un peu rassuré ».', 'i'], ['Pourquoi Papa propose-t-il de raconter des histoires ?', 'pour que Paul pense à autre chose qu’à la tempête', ['parce qu’il doit réparer la télé', 'pour l’endormir tout de suite', 'parce qu’il fait jour'], 'Papa veut rassurer Paul en l’occupant.', 'i']]],
    ['Le chien perdu', 'En rentrant de l’école, Inès trouva un petit chien qui tremblait sous un banc. Il n’avait pas de collier, mais il remuait la queue. Inès l’enveloppa dans son écharpe et l’emmena chez le vétérinaire du quartier. Grâce à une puce sous la peau, le vétérinaire trouva le nom du propriétaire : un vieux monsieur qui habitait la rue d’à côté.',
      [['Où Inès trouve-t-elle le chien ?', 'sous un banc', ['dans la cour de l’école', 'dans un jardin', 'devant sa maison'], '« un petit chien qui tremblait sous un banc ».', 'e'], ['Comment le vétérinaire trouve-t-il le propriétaire ?', 'grâce à une puce sous la peau', ['grâce au collier', 'en appelant la police', 'grâce à une affiche'], 'Le chien n’avait pas de collier, mais une puce.', 'e'], ['Où habite le propriétaire ?', 'dans la rue d’à côté', ['dans une autre ville', 'à l’école', 'chez le vétérinaire'], 'C’est écrit à la fin du texte.', 'e'], ['Pourquoi le chien tremble-t-il sans doute ?', 'il a froid et il a peur', ['il est en colère', 'il joue', 'il danse'], 'Il est perdu, dehors : Inès l’enveloppe dans son écharpe pour le réchauffer.', 'i'], ['Que montre le geste d’Inès ?', 'elle est généreuse et attentionnée', ['elle veut garder le chien pour elle', 'elle a peur des chiens', 'elle est pressée'], 'Elle prend soin du chien et cherche son maître.', 'i']]],
    ['Au marché', 'Chaque samedi, Hugo accompagne son grand-père au marché. Ils achètent des tomates chez le maraîcher, du fromage chez la fromagère et du pain à la boulangerie. Aujourd’hui, il pleut. Les marchands ont tendu des bâches au-dessus des étals. Le grand-père d’Hugo a oublié son parapluie, mais pas sa liste de courses.',
      [['Avec qui Hugo va-t-il au marché ?', 'avec son grand-père', ['avec sa mère', 'avec son frère', 'tout seul'], 'Le texte le dit dans la première phrase.', 'e'], ['Où achètent-ils les tomates ?', 'chez le maraîcher', ['chez la fromagère', 'à la boulangerie', 'au supermarché'], '« des tomates chez le maraîcher ».', 'e'], ['Quel temps fait-il aujourd’hui ?', 'il pleut', ['il neige', 'il fait très chaud', 'il y a du vent'], '« Aujourd’hui, il pleut ».', 'e'], ['Pourquoi les marchands ont-ils tendu des bâches ?', 'pour protéger leurs produits de la pluie', ['pour faire de l’ombre', 'pour décorer', 'pour cacher les prix'], 'Il pleut : les bâches servent de toit.', 'i'], ['Hugo et son grand-père vont-ils être mouillés ?', 'oui, sans doute, car le grand-père a oublié son parapluie', ['non, ils ont deux parapluies', 'non, il fait beau', 'on ne peut rien savoir du tout'], 'Il pleut et il a oublié son parapluie.', 'i']]],
    ['La classe de découverte', 'Les élèves de CM1 sont partis trois jours à la montagne. Le premier jour, ils ont marché jusqu’à un lac où ils ont pique-niqué. Le deuxième jour, un guide leur a montré des marmottes avec des jumelles. Le dernier soir, ils ont préparé un spectacle pour leurs accompagnateurs. Dans le car du retour, presque tout le monde s’est endormi.',
      [['Combien de jours dure la classe de découverte ?', 'trois jours', ['une semaine', 'deux jours', 'un mois'], '« partis trois jours à la montagne ».', 'e'], ['Qu’ont-ils vu avec des jumelles ?', 'des marmottes', ['des aigles', 'des ours', 'des chamois'], 'Le guide leur a montré des marmottes.', 'e'], ['Qu’ont-ils fait le dernier soir ?', 'un spectacle', ['un pique-nique', 'une randonnée', 'un feu d’artifice'], '« ils ont préparé un spectacle ».', 'e'], ['Pourquoi presque tout le monde s’endort-il dans le car ?', 'parce qu’ils sont fatigués par ces trois jours', ['parce que le voyage est ennuyeux', 'parce qu’il fait nuit', 'parce qu’ils sont malades'], 'Marche, découvertes, spectacle : ils sont épuisés.', 'i'], ['Dans quelle classe sont ces élèves ?', 'en CM1', ['en CE2', 'en CM2', 'en 6e'], 'Le texte commence par « Les élèves de CM1 ».', 'e']]],
    ['Le potager', 'Au printemps, Zoé a planté des graines de radis dans le potager de l’école. Elle les arrosait tous les deux jours. Trois semaines plus tard, de petites feuilles vertes sortaient de terre. Quand Zoé tira sur la première, un radis rouge et rond apparut. Elle le croqua aussitôt et fit la grimace : il piquait !',
      [['Qu’a planté Zoé ?', 'des graines de radis', ['des tomates', 'des fleurs', 'des carottes'], 'C’est écrit dans la première phrase.', 'e'], ['Où se trouve le potager ?', 'à l’école', ['chez sa grand-mère', 'sur son balcon', 'dans un parc'], '« le potager de l’école ».', 'e'], ['Combien de temps a-t-il fallu pour voir les feuilles ?', 'trois semaines', ['deux jours', 'un an', 'une nuit'], '« Trois semaines plus tard ».', 'e'], ['Pourquoi Zoé fait-elle la grimace ?', 'le goût du radis la surprend, il est piquant', ['elle n’a plus faim', 'le radis est pourri', 'elle s’est fait mal'], 'Le texte dit : « il piquait ! ».', 'i'], ['En quelle saison Zoé a-t-elle semé ?', 'au printemps', ['en hiver', 'en automne', 'en été'], 'Le texte commence par « Au printemps ».', 'e']]],
    ['Le match', 'Il restait une minute de jeu. Les Bleus perdaient deux buts à un. Malik récupéra le ballon au milieu du terrain, dribbla deux adversaires et passa à Sarah, seule devant le but. Sarah tira de toutes ses forces. Le gardien plongea… trop tard ! Dans les tribunes, les parents se levèrent en criant. L’arbitre siffla la fin du match.',
      [['Quel était le score avant le dernier tir ?', 'deux à un pour l’équipe adverse', ['un à zéro pour les Bleus', 'zéro à zéro', 'trois à un'], '« Les Bleus perdaient deux buts à un ».', 'e'], ['Qui marque le but ?', 'Sarah', ['Malik', 'le gardien', 'l’arbitre'], 'Sarah tire et le gardien plonge trop tard.', 'i'], ['Quel est le score final ?', 'deux à deux', ['deux à un pour les Bleus', 'trois à un', 'un à un'], 'Les Bleus marquent : 2 à 2. L’arbitre siffle juste après.', 'i'], ['Pourquoi les parents crient-ils ?', 'parce qu’ils sont heureux que les Bleus égalisent', ['parce qu’ils sont fâchés', 'parce qu’il pleut', 'parce que le match commence'], 'Ils se lèvent en criant de joie après le but.', 'i'], ['Qui fait la passe décisive ?', 'Malik', ['Sarah', 'le gardien', 'un parent'], 'Malik passe à Sarah.', 'e']]],
    ['La lettre', 'Chère Louise, je t’écris depuis la Bretagne. Ici, la mer est grise mais je me baigne quand même ! Hier, avec Papa, nous avons pêché des crevettes dans les rochers. Ce soir, on mange des crêpes. Tu me manques. J’ai hâte de te raconter tout ça à la rentrée. Gros bisous, Chloé.',
      [['Qui écrit la lettre ?', 'Chloé', ['Louise', 'Papa', 'la maîtresse'], 'La lettre est signée « Chloé ».', 'e'], ['Où est Chloé ?', 'en Bretagne', ['à la montagne', 'à Paris', 'en Espagne'], '« je t’écris depuis la Bretagne ».', 'e'], ['Qu’ont-ils pêché ?', 'des crevettes', ['des poissons', 'des crabes', 'des moules'], '« nous avons pêché des crevettes ».', 'e'], ['Qui est sans doute Louise ?', 'une amie de classe de Chloé', ['sa grand-mère', 'sa maîtresse', 'sa sœur qui est avec elle'], 'Chloé lui racontera tout « à la rentrée » : elles vont à la même école.', 'i'], ['À quelle période Chloé écrit-elle ?', 'pendant les vacances', ['pendant un jour d’école', 'à Noël', 'le jour de la rentrée'], 'Elle se baigne et parle de la rentrée à venir : ce sont les vacances.', 'i']]],
  ];
  const textBox = (t, tx) => `<div class="exq" style="text-align:left;line-height:1.55;font-size:17px;padding:14px 16px;background:#fffaf0;border-radius:12px;border:2px solid #ead9b8;max-width:640px;margin:0 auto"><b style="display:block;margin-bottom:4px">${A.esc(t)}</b>${A.esc(tx)}</div>`;
  function readQ(code, type) {
    const ti = R(0, TEXTS.length - 1);
    const [title, tx, qs] = TEXTS[ti];
    const cand = qs.map((q, k) => [q, k]).filter(([q]) => (type === 'i' ? q[4] === 'i' : q[4] === 'e'));
    const [[q, g0, bad, sol], k] = pick(cand.length ? cand : qs.map((q, k2) => [q, k2]));
    return qcm(code, `t${ti}q${k}`, q, g0, bad, sol, type === 'i' ? 'La réponse n’est pas écrite mot pour mot : cherche les indices dans le texte et réfléchis.' : 'Relis le texte : la réponse y est écrite. Cherche les mots de la question.', { visual: textBox(title, tx) });
  }
  A.GEN.FL1 = { main: () => readQ('FL1', 'e'), defi: () => readQ('FL1', A.chance(0.5) ? 'i' : 'e') };
  A.GEN.FL2 = { main: () => readQ('FL2', 'i'), defi: () => readQ('FL2', 'i') };

  /* ===================== Leçons ===================== */
  L('FC3',
    [H('Raconter ce qui s’est passé', '« Hier, j’ai mangé une glace et je suis allé au parc. » Pour raconter, on utilise souvent le passé composé. Mais pourquoi « j’ai » d’un côté et « je suis » de l’autre ?'), H('Un temps en deux mots', 'Le passé composé est un temps spécial : le verbe s’écrit en deux morceaux. Lesquels ?')],
    [
      H('Deux morceaux', 'Passé composé = auxiliaire (avoir ou être) au présent + participe passé. J’ai chanté, tu as fini, il a pris, nous sommes partis.'),
      H('Avoir ou être ?', 'La plupart des verbes prennent avoir. Les verbes comme aller, venir, partir, arriver, entrer, rester, tomber prennent être.'),
      H('L’accord avec être', 'Avec être, le participe s’accorde avec le sujet, comme un adjectif : Léa est partie, Hugo et Tom sont partis, Léa et Zoé sont parties. Avec avoir, pas d’accord avec le sujet : elles ont mangé.'),
      H('Le participe passé', '1er groupe : -é (chanté). 2e groupe : -i (fini). Les autres : pris, fait, vu, lu, écrit, venu, eu, été… Pour la lettre muette, pense au féminin : prise → pris.'),
    ],
    H('Pour aller plus loin', 'On l’appelle passé « composé » parce qu’il est composé de deux mots. Les temps en un seul mot (présent, imparfait, futur, passé simple) sont des temps « simples ».')
  );
  L('FC4',
    [H('Il était une fois…', 'Dans les contes, on lit : « Le prince monta sur son cheval et partit. » Ces verbes sont au passé simple, le temps des histoires.'), H('Un temps de livre', 'On n’utilise presque jamais le passé simple pour parler, mais on le trouve partout dans les livres. Sauras-tu le reconnaître ?')],
    [
      H('À quoi il sert', 'Le passé simple raconte les actions principales d’un récit au passé, celles qui font avancer l’histoire. L’imparfait, lui, décrit le décor.'),
      H('1er groupe', 'Il chanta, il marcha, il mangea. Ils chantèrent, ils marchèrent, ils mangèrent.'),
      H('Les autres verbes', 'Il finit, ils finirent. Il partit, ils partirent. Il prit, il fit, il vit, il dit. Être : il fut, ils furent. Avoir : il eut, ils eurent. Venir : il vint, ils vinrent.'),
    ],
    H('Pour aller plus loin', '« Il finit » peut être au présent ou au passé simple : c’est la même écriture ! C’est le reste de la phrase qui permet de savoir de quel temps il s’agit.')
  );
  L('FC5',
    [H('Des ordres !', '« Range ta chambre ! Mettez vos manteaux ! Partons ! » Ces phrases donnent des ordres ou des conseils. Remarques-tu ce qui manque ?'), H('Le mode des recettes', 'Dans une recette de cuisine, on lit : « Cassez les œufs, ajoutez le sucre, mélangez. » C’est l’impératif.')],
    [
      H('Sans sujet', 'L’impératif sert à donner un ordre, un conseil ou une consigne. Il n’a que trois personnes (tu, nous, vous), et on n’écrit pas le sujet.'),
      H('1er groupe', 'Range, rangeons, rangez. Attention : avec tu, pas de s à la fin des verbes en -er : « Range ta chambre », « Mange ta soupe ».'),
      H('Les autres verbes', 'Finis, finissons, finissez. Fais, faisons, faites. Prends, prenons, prenez. Va, allons, allez. Sois, soyons, soyez. Aie, ayons, ayez.'),
    ],
    H('Pour aller plus loin', 'On ajoute un s à « va » ou « mange » quand ils sont suivis de « y » ou « en », pour que ça sonne mieux : « Vas-y ! », « Manges-en ! ».')
  );
  L('FC6',
    [H('Et si…', '« Si j’avais une baguette magique, je transformerais mon frère en grenouille ! » Pour imaginer, on utilise le conditionnel.'), H('Être poli', '« Je voudrais un croissant, s’il vous plaît. » Le conditionnel sert aussi à demander poliment.')],
    [
      H('À quoi il sert', 'Le conditionnel exprime ce qui pourrait arriver sous une condition (avec « si »), un souhait, ou une demande polie.'),
      H('Comment le former', 'On prend le radical du futur et les terminaisons de l’imparfait : je chanterais, tu chanterais, il chanterait, nous chanterions, vous chanteriez, ils chanteraient.'),
      H('Futur ou conditionnel ?', 'Je chanterai (futur, sans s) / je chanterais (conditionnel). Astuce : remplace par « il » : il chantera (futur), il chanterait (conditionnel).'),
      H('Les irréguliers', 'Ils gardent le radical du futur : je serais, j’aurais, j’irais, je ferais, je viendrais, je verrais, je prendrais.'),
    ],
    H('Pour aller plus loin', 'Après « si », on ne met jamais le conditionnel, mais l’imparfait : « Si j’avais (et pas si j’aurais) des ailes, je volerais. »')
  );
  L('FV1',
    [H('Un gros livre rangé', 'Un dictionnaire contient des dizaines de milliers de mots. Pourtant, on trouve n’importe lequel en quelques secondes. Quel est le secret ?'), H('A, B, C…', 'Comment sait-on que « chat » vient avant « chien » dans le dictionnaire ?')],
    [
      H('L’ordre alphabétique', 'Les mots sont rangés selon l’alphabet : on compare la première lettre. Si elle est pareille, on compare la deuxième, puis la troisième… chat (a) vient avant chien (i).'),
      H('Les mots-repères', 'En haut de chaque page, deux mots-repères indiquent le premier et le dernier mot de la page.'),
      H('Chercher un mot', 'On cherche les verbes à l’infinitif (mangeaient → manger), les noms au singulier, les adjectifs au masculin singulier (belles → beau).'),
    ],
    H('Pour aller plus loin', 'Chaque année, le dictionnaire ajoute de nouveaux mots. En 2024, on y a vu arriver par exemple « cheffe », « wokisme » ou « méga-incendie ». Les langues vivent et changent !')
  );
  L('FV2',
    [H('Le même… en mieux', '« Le loup est grand. La forêt est grande. Le château est grand. » Pas très joli ! Comment éviter de répéter toujours le même mot ?'), H('Le monde à l’envers', 'Chaud / froid, jour / nuit, gagner / perdre : certains mots vont par paires opposées.')],
    [
      H('Les synonymes', 'Des mots de même sens, ou presque : content et joyeux, finir et terminer, un vélo et une bicyclette. Ils évitent les répétitions.'),
      H('Les contraires', 'Des mots de sens opposé : grand et petit, ouvrir et fermer, toujours et jamais. On les appelle aussi antonymes.'),
      H('Même nature', 'Un synonyme ou un contraire a la même nature que le mot : un adjectif pour un adjectif (rapide / lent), un verbe pour un verbe (monter / descendre).'),
    ],
    H('Pour aller plus loin', 'Le mot « dire » a plus de 50 synonymes : répondre, murmurer, crier, chuchoter, annoncer, expliquer, raconter… Les écrivains les adorent !')
  );
  L('FV3',
    [H('Une famille de mots', 'Dentiste, dentifrice, dentier… Quel mot se cache dans chacun d’eux ?'), H('Faux cousins', '« Dentelle » contient « dent ». Pourtant, ce n’est pas un mot de sa famille. Pourquoi ?')],
    [
      H('Le radical', 'Les mots d’une même famille sont construits à partir du même mot de base, le radical : jardin → jardiner, jardinier, jardinage.'),
      H('Un lien de sens', 'Il faut aussi un lien de sens : « terrible » ressemble à « terre » mais n’a rien à voir. Ce n’est pas de la même famille.'),
      H('Une aide pour l’orthographe', 'La famille aide à trouver les lettres muettes : le t de « lait » (laitier), le d de « grand » (grande), le p de « camp » (camper).'),
    ],
    H('Pour aller plus loin', 'Parfois le radical change de forme : « mer » donne « marin », « nuit » donne « nocturne », car ces mots viennent du latin « mare » et « nox ».')
  );
  L('FV4',
    [H('Des mots en kit', '« Impossible » = im + possible. « Chanteur » = chant + eur. Beaucoup de mots sont fabriqués avec des petits morceaux. Lesquels ?'), H('Le pouvoir des préfixes', 'Avec deux lettres, on transforme un mot en son contraire : visible → invisible. Comment ?')],
    [
      H('Le préfixe', 'Il se place devant le radical et change le sens : re- (de nouveau : refaire), dé- (le contraire : défaire), in-, im- (pas : impossible), pré- (avant : préhistoire).'),
      H('Le suffixe', 'Il se place après le radical : -eur (celui qui : chanteur), -ette (petit : fillette), -ier (l’arbre : pommier), -ment (la manière : doucement).'),
      H('Former des contraires', 'in- devant la plupart des mots (inconnu), im- devant m, b, p (impoli, impossible), dé- devant les verbes (décoller), mal- ou mé- (malheureux, mécontent).'),
    ],
    H('Pour aller plus loin', 'Le mot « anticonstitutionnellement » se construit avec un préfixe (anti-), un radical (constitution) et plusieurs suffixes (-el, -le, -ment). Avec 25 lettres, c’est l’un des plus longs mots français !')
  );
  L('FV5',
    [H('Il pleut des cordes !', 'As-tu déjà vu tomber des cordes du ciel ? Non ? Pourtant on dit bien « il pleut des cordes ». Que veut dire cette expression ?'), H('Une faim de loup', 'Quand tu as « une faim de loup », tu ne vas pas manger un mouton cru ! Les mots peuvent avoir un sens caché.')],
    [
      H('Le sens propre', 'C’est le sens premier, concret, du mot : « Le loup hurle dans la forêt. » « Il a les yeux bleus. »'),
      H('Le sens figuré', 'C’est une image, une façon de parler : « avoir une faim de loup » (très faim), « coûter les yeux de la tête » (très cher), « avoir la tête dans les nuages » (rêver).'),
      H('Comment savoir', 'Imagine la scène pour de vrai. Si c’est impossible ou absurde, c’est sans doute le sens figuré.'),
    ],
    H('Pour aller plus loin', 'En anglais, on ne dit pas « il pleut des cordes » mais « il pleut des chats et des chiens » (it’s raining cats and dogs) !')
  );
  L('FL1',
    [H('Un détective du texte', 'Lire, ce n’est pas seulement déchiffrer les mots : c’est comprendre l’histoire. Qui ? Où ? Quand ? Quoi ? Pourquoi ?'), H('La réponse est dans le texte', 'Pour beaucoup de questions, la réponse est écrite noir sur blanc. Encore faut-il la trouver !')],
    [
      H('Lire la question d’abord', 'Lis bien la question et repère son mot important : qui, où, quand, quoi, combien, pourquoi.'),
      H('Retourner au texte', 'Cherche dans le texte les mots de la question. La réponse est souvent juste à côté.'),
      H('Vérifier', 'Relis ta réponse avec la question : est-ce que ça répond vraiment ? Une réponse « où » doit être un lieu, une réponse « quand » un moment.'),
    ],
    H('Pour aller plus loin', 'Les bons lecteurs se font un « film » dans leur tête en lisant. Essaie : imagine les personnages, le décor, les bruits… Tu retiendras bien mieux l’histoire.')
  );
  L('FL2',
    [H('Ce qui n’est pas écrit', '« Paul s’était caché sous sa couette. » Le texte ne dit pas que Paul a peur… mais on le comprend. Comment ?'), H('Les indices', 'Comme un détective, le lecteur rassemble les indices pour comprendre ce que l’auteur ne dit pas directement.')],
    [
      H('Déduire', 'Certaines réponses ne sont pas écrites : il faut les déduire à partir d’indices (un geste, une émotion, un moment, un lieu).'),
      H('Les sentiments', 'Un personnage qui se cache a peur, un personnage qui soupire est impatient ou déçu. Les gestes révèlent les sentiments.'),
      H('Justifier', 'Pour être sûr, retrouve la phrase qui t’a donné l’indice. Si tu ne la trouves pas, ta réponse est peut-être inventée.'),
    ],
    H('Pour aller plus loin', 'Les auteurs de romans policiers cachent des indices tout au long de l’histoire. Les lecteurs les plus attentifs trouvent le coupable avant la fin !')
  );
})(typeof window !== 'undefined' ? window : globalThis);
