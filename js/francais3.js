/* Module Français, troisième lot : orthographe (lettres qui changent de son, pluriels, féminin, homophones, participe passé, mots invariables), grammaire (types de phrases, compléments, attribut, pronoms, propositions), plus-que-parfait, genres littéraires et écriture (ponctuation, enrichir une phrase). */
(function (g) {
  const A = g.A;
  const { R, pick, shuffle } = A;
  const { qcm, pickFact, trueFalse, num, mix, L, H, fp } = A.MAT;
  const conj = A.frConj;
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const VOW = /^[aeiouyàâéèêëîïôöùûh]/i;

  const sub = A.subject('francais');
  const add = [
    { code: 'FO3', domain: 'O', title: 'Les lettres qui changent de son : g / ge / gu, c / ç, s / ss', short: 'g / ge, c / ç, s / ss', level: 'CE2', prereq: [] },
    { code: 'FO4', domain: 'O', title: 'Le pluriel des noms en -eau, -ou, -al, -ail', short: 'Pluriels en -x, -al, -ail', level: 'CE2', prereq: ['FO2'] },
    { code: 'FO5', domain: 'O', title: 'Le féminin des noms et des adjectifs', short: 'Féminin', level: 'CE2', prereq: ['FG1'] },
    { code: 'FO9', domain: 'O', title: 'Les mots invariables à connaître par cœur', short: 'Mots invariables', level: 'CE2', prereq: [] },
    { code: 'FO6', domain: 'O', title: 'Homophones : ces / ses, ce / se, c’est / s’est', short: 'ces / ses, c’est / s’est', level: 'CM1', prereq: ['FO1'] },
    { code: 'FO7', domain: 'O', title: 'Participe passé ou infinitif : é, er ou ez ?', short: 'é, er ou ez ?', level: 'CM1', prereq: ['FC3'] },
    { code: 'FO8', domain: 'O', title: 'Homophones : leur / leurs, quel / qu’elle', short: 'leur / leurs, quel…', level: 'CM2', prereq: ['FO6'] },
    { code: 'FG3', domain: 'G', title: 'Les types et les formes de phrases', short: 'Types de phrases', level: 'CE2', prereq: [] },
    { code: 'FG4', domain: 'G', title: 'Les compléments du verbe : COD et COI', short: 'COD et COI', level: 'CM1', prereq: ['FG2'] },
    { code: 'FG5', domain: 'G', title: 'Les compléments circonstanciels : lieu, temps, manière, cause', short: 'Compléments circonstanciels', level: 'CM1', prereq: ['FG2'] },
    { code: 'FG7', domain: 'G', title: 'Les pronoms personnels', short: 'Pronoms', level: 'CM1', prereq: ['FG2'] },
    { code: 'FG6', domain: 'G', title: 'L’attribut du sujet', short: 'Attribut du sujet', level: 'CM2', prereq: ['FG4'] },
    { code: 'FG8', domain: 'G', title: 'Phrase simple et phrase complexe', short: 'Propositions', level: 'CM2', prereq: ['FG2'] },
    { code: 'FC7', domain: 'C', title: 'Le plus-que-parfait', short: 'Plus-que-parfait', level: 'CM2', prereq: ['FC3'] },
    { code: 'FL3', domain: 'L', title: 'Contes, fables, poésie, théâtre : reconnaître les genres', short: 'Contes, fables, théâtre', level: 'CM1', prereq: ['FL1'] },
    { code: 'FE1', domain: 'E', title: 'La ponctuation et les majuscules', short: 'Ponctuation', level: 'CE2', prereq: [] },
    { code: 'FE2', domain: 'E', title: 'Enrichir une phrase : adjectifs et compléments du nom', short: 'Enrichir une phrase', level: 'CM1', prereq: ['FG1'] },
  ];
  for (const n of add) if (!sub.notions.some((m) => m.code === n.code)) sub.notions.push(n);
  Object.assign(sub.upcoming, { O: [], G: [], C: [], V: [], L: [], E: ['Écrire un récit'] });
  const st = (p, c) => ((p.notions || {})[c] || {}).stars || 0;
  A.BADGES_EXTRA = (A.BADGES_EXTRA || []).concat([
    { id: 'as-grammaire', name: 'As de la grammaire', desc: 'Toutes les notions de grammaire réussies', test: (p) => ['FG1', 'FG2', 'FG3', 'FG4', 'FG5', 'FG6', 'FG7', 'FG8'].every((c) => st(p, c) >= 1) },
    { id: 'zero-faute', name: 'Zéro faute', desc: 'Toutes les notions d’orthographe réussies', test: (p) => ['FO1', 'FO2', 'FO3', 'FO4', 'FO5', 'FO6', 'FO7', 'FO8', 'FO9'].every((c) => st(p, c) >= 1) },
  ]);

  // Phrase affichée, avec un groupe surligné
  const box = (html) => `<div class="exq" style="text-align:center;line-height:1.6;font-size:21px;padding:14px 16px;background:#fffaf0;border-radius:12px;border:2px solid #ead9b8;max-width:640px;margin:0 auto">${html}</div>`;
  const mark = (s) => `<mark style="background:#ffe28a;border-radius:6px;padding:0 4px;font-weight:800">${A.esc(s)}</mark>`;
  // « avant [groupe] après » → visuel surligné et texte simple
  const parseB = (s) => { const m = s.match(/^(.*)\[(.+)\](.*)$/); return { pre: m[1], grp: m[2], post: m[3], plain: m[1] + m[2] + m[3], html: box(A.esc(m[1]) + mark(m[2]) + A.esc(m[3])) }; };
  // Phrase à trou : remplace ___ et met la majuscule si le trou ouvre la phrase
  const fill = (s, w) => (s.startsWith('___') ? s.replace('___', cap(w)) : s.replace('___', w));
  const holeBox = (s) => box(A.esc(s).replace('___', '<b style="letter-spacing:2px;color:#0f7f8c">_____</b>'));

  /* ===================== FO3 : g / ge / gu, c / ç, s / ss ===================== */
  // [début, bonne graphie, fin, groupe]
  const SON = [
    ['un gar', 'ç', 'on', 'c'], ['une le', 'ç', 'on', 'c'], ['un ma', 'ç', 'on', 'c'], ['il a re', 'ç', 'u', 'c'], ['un gla', 'ç', 'on', 'c'], ['nous commen', 'ç', 'ons', 'c'], ['une fa', 'ç', 'ade', 'c'],
    ['la gla', 'c', 'e', 'c'], ['mer', 'c', 'i', 'c'], ['une pu', 'c', 'e', 'c'], ['un pou', 'c', 'e', 'c'], ['un ca', 'c', 'tus', 'c'],
    ['il man', 'ge', 'ait', 'g'], ['un pi', 'ge', 'on', 'g'], ['nous na', 'ge', 'ons', 'g'], ['il bou', 'ge', 'ait', 'g'], ['un plon', 'ge', 'oir', 'g'],
    ['une oran', 'g', 'e', 'g'], ['une bou', 'g', 'ie', 'g'], ['la ma', 'g', 'ie', 'g'], ['une ba', 'gu', 'e', 'g'], ['la lan', 'gu', 'e', 'g'], ['une gui', 't', 'are', null], ['un ba', 'g', 'age', 'g'], ['une ba', 'gu', 'ette', 'g'], ['un ma', 'g', 'asin', 'g'],
    ['une ro', 's', 'e', 's'], ['la mai', 's', 'on', 's'], ['un oi', 's', 'eau', 's'], ['une chai', 's', 'e', 's'], ['du poi', 's', 'on', 's'], ['un dé', 's', 'ert', 's'],
    ['un poi', 'ss', 'on', 's'], ['une cai', 'ss', 'e', 's'], ['une bro', 'ss', 'e', 's'], ['un de', 'ss', 'ert', 's'], ['une ta', 'ss', 'e', 's'], ['un cou', 'ss', 'in', 's'],
  ].filter((x) => x[3]);
  const OPTS = { c: ['c', 'ç', 'ss'], g: ['g', 'ge', 'gu', 'j'], s: ['s', 'ss', 'z'] };
  const RULE = {
    c: 'Devant a, o, u, le c fait [k] (un cadeau). Pour entendre [s], on met une cédille : ç (un garçon). Devant e et i, le c fait déjà [s] : pas de cédille (merci).',
    g: 'Devant a, o, u, le g fait [g] (un gâteau). Pour entendre [j], on ajoute un e : ge (un pigeon). Devant e et i, le g fait déjà [j] (la magie). Pour entendre [g] devant e ou i, on ajoute un u : gu (une bague).',
    s: 'Entre deux voyelles, un seul s fait [z] : une rose, du poison. Pour entendre [s] entre deux voyelles, on double : ss (un poisson, une caisse).',
  };
  const sonQ = (tier) => {
    const pool = tier <= 1 ? SON.filter((x) => x[3] !== 'g' || !/gu/.test(x[1])) : SON;
    const i = R(0, pool.length - 1);
    const [a, good, b, grp] = pool[i];
    const word = a + good + b;
    return qcm('FO3', 'son' + word, `Complète le mot : « ${a}…${b} »`, good, OPTS[grp], `On écrit « ${word} ». ${RULE[grp]}`, 'Regarde la lettre qui vient juste après le trou : a, o, u, ou bien e, i ?', { n: OPTS[grp].length, keepOrder: OPTS[grp] });
  };
  const SONW = [
    ['Quel mot est bien écrit ?', 'un garçon', ['un garcon', 'un garsson', 'un garçcon']],
    ['Quel mot est bien écrit ?', 'nous mangeons', ['nous mangons', 'nous manjons', 'nous mangeont']],
    ['Quel mot est bien écrit ?', 'une bague', ['une bage', 'une bagge', 'une bacgue']],
    ['Quel mot est bien écrit ?', 'un poisson', ['un poison d’eau', 'un poiçon', 'un poisçon']],
    ['Quel mot est bien écrit ?', 'un glaçon', ['un glacon', 'un glasson', 'un glaceon']],
    ['Quel mot est bien écrit ?', 'un pigeon', ['un pigon', 'un pijon', 'un piggon']],
  ];
  const sonW = () => { const i = R(0, SONW.length - 1); const [q, gd, bd] = SONW[i]; return qcm('FO3', 'w' + i, q, gd, bd, `On écrit « ${gd} ».`, 'Lis chaque mot à voix haute avec les règles : ça, ço, çu ; gea, geo ; gue, gui ; s entre deux voyelles = [z].'); };
  A.GEN.FO3 = { main: (t) => mix([[4, () => sonQ(t)], [1, sonW]]), defi: () => sonQ(3) };

  /* ===================== FO4 : pluriels en -x, -al, -ail ===================== */
  // [singulier, pluriel, règle]
  const PLU = [
    ['un gâteau', 'des gâteaux', 'eau'], ['un château', 'des châteaux', 'eau'], ['un bateau', 'des bateaux', 'eau'], ['un oiseau', 'des oiseaux', 'eau'], ['un cadeau', 'des cadeaux', 'eau'],
    ['un cheveu', 'des cheveux', 'eu'], ['un jeu', 'des jeux', 'eu'], ['un feu', 'des feux', 'eu'], ['un neveu', 'des neveux', 'eu'], ['un pneu', 'des pneus', 'eu!'], ['un bleu', 'des bleus', 'eu!'],
    ['un clou', 'des clous', 'ou'], ['un trou', 'des trous', 'ou'], ['un kangourou', 'des kangourous', 'ou'], ['un bisou', 'des bisous', 'ou'], ['un cou', 'des cous', 'ou'],
    ['un bijou', 'des bijoux', 'ou!'], ['un caillou', 'des cailloux', 'ou!'], ['un chou', 'des choux', 'ou!'], ['un genou', 'des genoux', 'ou!'], ['un hibou', 'des hiboux', 'ou!'], ['un joujou', 'des joujoux', 'ou!'], ['un pou', 'des poux', 'ou!'],
    ['un nez', 'des nez', 'sxz'], ['une souris', 'des souris', 'sxz'], ['une noix', 'des noix', 'sxz'], ['un bras', 'des bras', 'sxz'],
    ['un cheval', 'des chevaux', 'al'], ['un journal', 'des journaux', 'al'], ['un animal', 'des animaux', 'al'], ['un hôpital', 'des hôpitaux', 'al'], ['un canal', 'des canaux', 'al'], ['un signal', 'des signaux', 'al'],
    ['un bal', 'des bals', 'al!'], ['un carnaval', 'des carnavals', 'al!'], ['un festival', 'des festivals', 'al!'], ['un chacal', 'des chacals', 'al!'],
    ['un rail', 'des rails', 'ail'], ['un détail', 'des détails', 'ail'], ['un éventail', 'des éventails', 'ail'], ['un portail', 'des portails', 'ail'],
    ['un travail', 'des travaux', 'ail!'], ['un vitrail', 'des vitraux', 'ail!'], ['un corail', 'des coraux', 'ail!'], ['un émail', 'des émaux', 'ail!'],
  ];
  const PLRULE = {
    eau: 'Les noms en -eau prennent un x au pluriel.', eu: 'Les noms en -eu prennent un x au pluriel.', 'eu!': 'Les noms en -eu prennent un x… sauf pneu et bleu, qui prennent un s.',
    ou: 'Les noms en -ou prennent un s, sauf sept : bijou, caillou, chou, genou, hibou, joujou, pou.', 'ou!': 'C’est l’un des sept noms en -ou qui prennent un x : bijou, caillou, chou, genou, hibou, joujou, pou.',
    sxz: 'Un nom qui finit déjà par s, x ou z ne change pas au pluriel.',
    al: 'Les noms en -al font leur pluriel en -aux.', 'al!': 'Les noms en -al font -aux… sauf bal, carnaval, chacal, festival, récital, régal, qui prennent un s.',
    ail: 'Les noms en -ail prennent un s.', 'ail!': 'Les noms en -ail prennent un s… sauf quelques-uns qui font -aux : travail, vitrail, corail, émail, bail, soupirail, vantail.',
  };
  const pluQ = (tier) => {
    const pool = PLU.filter((x) => (tier <= 1 ? /^(eau|eu|ou|sxz)$/.test(x[2]) : tier === 2 ? !/!/.test(x[2]) || /^ou/.test(x[2]) : true));
    const [sg, pl, rule] = pick(pool);
    const w = sg.replace(/^une? /, '');
    const alts = [w + 's', w + 'x', w.replace(/al$/, 'aux').replace(/ail$/, 'aux'), w.replace(/al$/, 'als').replace(/ail$/, 'ails'), w.replace(/s$|x$|z$/, '') + 's'].map((x) => 'des ' + x);
    return qcm('FO4', 'pl' + sg, `Quel est le pluriel de « ${sg} » ?`, pl, alts.filter((x) => x !== pl), `${cap(sg)}, ${pl}. ${PLRULE[rule]}`, rule.startsWith('al') || rule.startsWith('ail') ? 'Cheval, journal → -aux. Mais bal, festival, carnaval → -s. Travail, vitrail, corail → -aux, mais les autres en -ail → -s.' : 'Bijou, caillou, chou, genou, hibou, joujou, pou : ces sept-là prennent un x !');
  };
  const SEPT = () => { const gd = pick(['genou', 'caillou', 'hibou', 'bijou', 'chou']); return qcm('FO4', 'sept' + gd, 'Lequel de ces noms en -ou prend un x au pluriel ?', gd, ['clou', 'trou', 'kangourou', 'bisou', 'cou', 'fou'], 'Sept noms en -ou prennent un x : bijou, caillou, chou, genou, hibou, joujou, pou. Les autres prennent un s.', 'Récite la liste : bijou, caillou, chou, genou, hibou, joujou, pou.'); };
  A.GEN.FO4 = { main: (t) => mix([[5, () => pluQ(t)], [1, SEPT]]), defi: () => pluQ(3) };

  /* ===================== FO5 : le féminin ===================== */
  // [masculin, féminin, nom|adjectif, intrus en plus]
  const FEM = [
    ['grand', 'grande', 'a'], ['petit', 'petite', 'a'], ['joli', 'jolie', 'a'], ['ami', 'amie', 'n'], ['cousin', 'cousine', 'n'],
    ['boulanger', 'boulangère', 'n'], ['léger', 'légère', 'a'], ['premier', 'première', 'a'], ['fermier', 'fermière', 'n'],
    ['chanteur', 'chanteuse', 'n'], ['menteur', 'menteuse', 'a'], ['coiffeur', 'coiffeuse', 'n'], ['danseur', 'danseuse', 'n'],
    ['acteur', 'actrice', 'n'], ['directeur', 'directrice', 'n'], ['dessinateur', 'dessinatrice', 'n'],
    ['chien', 'chienne', 'n'], ['gardien', 'gardienne', 'n'], ['musicien', 'musicienne', 'n'], ['ancien', 'ancienne', 'a'],
    ['bon', 'bonne', 'a'], ['lion', 'lionne', 'n'], ['mignon', 'mignonne', 'a'], ['cruel', 'cruelle', 'a'], ['naturel', 'naturelle', 'a'], ['muet', 'muette', 'a'], ['cadet', 'cadette', 'n'],
    ['sportif', 'sportive', 'a'], ['neuf', 'neuve', 'a'], ['vif', 'vive', 'a'], ['heureux', 'heureuse', 'a'], ['jaloux', 'jalouse', 'a'], ['joyeux', 'joyeuse', 'a'], ['peureux', 'peureuse', 'a'],
    ['beau', 'belle', 'a', ['beaue', 'beausse']], ['vieux', 'vieille', 'a', ['vieuse', 'vieuxe']], ['blanc', 'blanche', 'a', ['blance', 'blanque']], ['doux', 'douce', 'a', ['douse', 'douxe']], ['gentil', 'gentille', 'a', ['gentile']], ['fou', 'folle', 'a', ['foue', 'fouse']], ['roux', 'rousse', 'a', ['rouse', 'rouxe']],
    ['roi', 'reine', 'n', ['roie', 'roise']], ['coq', 'poule', 'n', ['coque', 'coquesse']], ['oncle', 'tante', 'n', ['onclesse', 'oncle']], ['frère', 'sœur', 'n', ['frèresse', 'frèrine']], ['neveu', 'nièce', 'n', ['neveuse', 'neveue']], ['prince', 'princesse', 'n', ['princesse', 'princette', 'princienne']],
  ];
  const femFake = (m) => [m + 'e', m.replace(/er$/, 'ère'), m.replace(/eur$/, 'euse'), m.replace(/eur$/, 'rice'), m.replace(/(en|on|el|et)$/, (x) => x + x.slice(-1) + 'e'), m.replace(/f$/, 've'), m.replace(/x$/, 'se'), ...(/[aeiouy]$/.test(m) ? [m + 'sse', m + 'ette'] : /r$/.test(m) ? [] : [m + 'esse'])].filter((x) => x !== m);
  const femQ = (tier) => {
    const pool = tier <= 1 ? FEM.slice(0, 27) : FEM;
    const [m, f, kind, extra] = pick(pool);
        const text = kind === 'n' ? `Quel est le féminin de « un ${m} » ?` : `Il est ${m}. Elle est…`;
    return qcm('FO5', 'f' + m, text, f, [...(extra || []), ...femFake(m)], `${cap(m)} → ${f}.${/eur$/.test(m) ? (/teur$/.test(m) && /rice$/.test(f) ? ' Beaucoup de noms en -teur font -trice.' : ' Les mots en -eur font souvent -euse.') : /x$/.test(m) && /se$/.test(f) ? ' Les mots en -x font -se.' : /f$/.test(m) ? ' Les mots en -f font -ve.' : /(en|on|el|et)$/.test(m) ? ' On double la consonne finale avant le e.' : /er$/.test(m) ? ' Les mots en -er font -ère, avec un accent grave.' : extra ? ' C’est un féminin particulier : il faut le connaître par cœur.' : ' On ajoute simplement un e.'}`, 'Souvent on ajoute un e. Mais regarde la fin du mot : -er → -ère, -eur → -euse, -f → -ve, -x → -se, -en → -enne, -on → -onne.');
  };
  A.GEN.FO5 = { main: (t) => femQ(t), defi: () => femQ(3) };

  /* ===================== FO9 : mots invariables ===================== */
  const INV = [
    ['toujours', ['toujour', 'toujoure', 'tousjours'], 'Mon chat dort ___ sur mon lit.'],
    ['beaucoup', ['beaucou', 'bocoup', 'beaucoupe'], 'J’aime ___ les crêpes.'],
    ['aujourd’hui', ['aujourdui', 'aujour d’hui', 'aujourd’huit'], '___, il fait beau.'],
    ['longtemps', ['lontemps', 'longtemp', 'longtant'], 'Nous avons marché ___.'],
    ['maintenant', ['maintenent', 'maintenan', 'mintenant'], 'Range ta chambre ___ !'],
    ['depuis', ['depui', 'depuit', 'dépuis'], 'Il pleut ___ ce matin.'],
    ['pendant', ['pendent', 'pandant', 'pendan'], 'Il a dormi ___ le film.'],
    ['souvent', ['souvant', 'souven', 'souvents'], 'Nous allons ___ à la piscine.'],
    ['jamais', ['jamai', 'jamè', 'jamait'], 'Je n’ai ___ vu la neige.'],
    ['dehors', ['dehor', 'deors', 'dehore'], 'Les enfants jouent ___.'],
    ['parce que', ['parceque', 'par ce que', 'parse que'], 'Je mets mon manteau ___ il fait froid.'],
    ['assez', ['asser', 'assé', 'assée'], 'As-tu ___ mangé ?'],
    ['hier', ['hièr', 'yer', 'hiere'], '___, nous sommes allés au cinéma.'],
    ['demain', ['demin', 'deumain', 'demein'], 'À ___ !'],
    ['avec', ['avek', 'avecque', 'avèc'], 'Viens ___ moi.'],
    ['ensuite', ['ansuite', 'ensuitte', 'ensuit'], 'Lave-toi les mains, ___ passe à table.'],
    ['autour', ['autoure', 'otour', 'autours'], 'Les planètes tournent ___ du Soleil.'],
    ['devant', ['devent', 'devan', 'deuvant'], 'Attends-moi ___ l’école.'],
    ['derrière', ['derière', 'derriére', 'dèrrière'], 'Le chat se cache ___ le rideau.'],
    ['beaucoup trop', ['beaucou trop', 'beaucoup tro', 'bocoup trop'], 'Ce sac est ___ lourd.'],
    ['peut-être', ['peut être', 'peutêtre', 'peu-être'], 'Il viendra ___ demain.'],
    ['quelquefois', ['quelque-fois', 'quelquesfois', 'quelqufois'], 'Je vais ___ chez ma tante.'],
  ];
  const invQ = () => {
    const i = R(0, INV.length - 1);
    const [w, bad, s] = INV[i];
    return qcm('FO9', 'inv' + i, 'Quelle est la bonne orthographe pour compléter la phrase ?', s.startsWith('___') ? cap(w) : w, bad.map((b) => (s.startsWith('___') ? cap(b) : b)), `On écrit : ${fill(s, w)} « ${w} » est un mot invariable : il s’écrit toujours de la même façon.`, 'Les mots invariables ne changent jamais : il faut les apprendre par cœur, comme une photo.', { visual: holeBox(s) });
  };
  const INVTF = [
    ['« Toujours » s’écrit toujours avec un s à la fin.', true, 'Toujours, avec un s, même au singulier.'],
    ['« Beaucoup » prend un s quand il y a beaucoup de choses.', false, 'Beaucoup est invariable : jamais de s.'],
    ['« Parce que » s’écrit en deux mots.', true, 'Parce que : deux mots.'],
    ['« Longtemps » se termine par -ps, comme « temps ».', true, 'Long + temps = longtemps.'],
    ['Un mot invariable change au pluriel.', false, 'Invariable veut dire : qui ne change pas.'],
  ];
  A.GEN.FO9 = { main: () => mix([[5, invQ], [1, () => trueFalse('FO9', 'tf', INVTF)]]), defi: invQ };

  /* ===================== FO6 : ces / ses, ce / se, c’est / s’est ===================== */
  const HOMO = {
    ces: [['Regarde ___ beaux nuages !', 'ces'], ['Tu vois ___ montagnes, au loin ?', 'ces'], ['___ gâteaux-ci sont au chocolat.', 'ces'], ['J’aime beaucoup ___ deux chansons-là.', 'ces'], ['Qui a dessiné ___ jolis bateaux, au tableau ?', 'ces'],
      ['Chaque matin, Léa brosse ___ dents.', 'ses'], ['Le chat lèche ___ pattes.', 'ses'], ['L’oiseau ouvre ___ ailes.', 'ses'], ['Le bébé tend ___ petits bras vers sa maman.', 'ses'], ['Hugo met ___ bottes pour sortir dans la boue.', 'ses']],
    ce: [['Le chat ___ cache sous le lit.', 'se'], ['Mon frère ___ lève tôt.', 'se'], ['Les enfants ___ lavent les mains.', 'se'], ['Elle ___ promène au parc.', 'se'], ['Le soleil ___ couche derrière la colline.', 'se'],
      ['___ matin, il pleut.', 'ce'], ['Regarde ___ château !', 'ce'], ['Je n’aime pas ___ film.', 'ce'], ['___ chien est très gentil.', 'ce'], ['Dis-moi ___ que tu veux.', 'ce']],
    'c’est': [['___ mon meilleur ami.', 'c’est'], ['___ l’heure de manger !', 'c’est'], ['___ trop difficile !', 'c’est'], ['Ouvre, ___ moi !', 'c’est'], ['___ un très bon livre.', 'c’est'],
      ['Il ___ blessé au genou.', 's’est'], ['Le chat ___ endormi au soleil.', 's’est'], ['Léo ___ caché derrière l’arbre.', 's’est'], ['Elle ___ trompée de chemin.', 's’est'], ['Le vase ___ cassé en tombant.', 's’est']],
  };
  const PAIR = { ces: ['ces', 'ses'], ce: ['ce', 'se'], 'c’est': ['c’est', 's’est'] };
  const HSOL = {
    ces: 'Ces montre quelque chose (ces nuages-là ; au singulier : ce nuage). Ses veut dire « les siens, les siennes » (ses dents = les dents de Léa ; au singulier : sa dent).',
    ses: 'Ses veut dire « les siens, les siennes » (au singulier : son, sa). Ces montre quelque chose (au singulier : ce, cette).',
    ce: 'Ce est placé devant un nom pour le montrer (ce chien), ou devant « que, qui ». Se est placé devant un verbe : il se cache, elle se promène (on peut dire « je me cache »).',
    se: 'Se est placé devant un verbe : il se cache (je me cache, tu te caches). Ce est placé devant un nom (ce chien) ou devant « que, qui ».',
    'c’est': 'C’est veut dire « cela est » : on peut dire « cela est mon ami ». S’est est suivi d’un participe passé : il s’est blessé (je me suis blessé).',
    's’est': 'S’est est suivi d’un participe passé : il s’est blessé (au présent : il se blesse ; avec je : je me suis blessé). C’est veut dire « cela est ».',
  };
  const homoQ = (tier) => {
    const fam = pick(Object.keys(HOMO));
    const [s, good] = pick(HOMO[fam]);
    const all = ['ces', 'ses', 'ce', 'se', 'c’est', 's’est'];
    const opts = tier >= 3 ? all : PAIR[fam];
    const c = (w) => (s.startsWith('___') ? cap(w) : w);
    return qcm('FO6', 'h' + s, 'Choisis le bon mot pour compléter la phrase.', c(good), opts.map(c), `${fill(s, good)} ${HSOL[good]}`, fam === 'ces' ? 'Remplace par le singulier : si tu peux dire « sa » ou « son », c’est ses. Si tu peux dire « ce » ou « cette », c’est ces.' : fam === 'ce' ? 'Le mot suivant est-il un nom ou un verbe ? Devant un verbe : se.' : 'Peux-tu dire « cela est » ? Alors c’est « c’est ».', { visual: holeBox(s), n: Math.min(4, opts.length), keepOrder: tier >= 3 ? null : opts.map(c) });
  };
  A.GEN.FO6 = { main: (t) => homoQ(t), defi: () => homoQ(3) };

  /* ===================== FO7 : é, er ou ez ===================== */
  const VERB1 = [['manger', 'une pomme'], ['jouer', 'au ballon'], ['chanter', 'une chanson'], ['regarder', 'les étoiles'], ['ranger', 'la chambre'], ['dessiner', 'un chat'], ['écouter', 'de la musique'], ['laver', 'la voiture'], ['gagner', 'le match'], ['préparer', 'le goûter'], ['ramasser', 'les feuilles'], ['décorer', 'le sapin']];
  const CTX = {
    é: [(v, c) => `Hier, Tom a ___ ${c}.`, (v, c) => `Nous avons ___ ${c}.`, (v, c) => `Léa a déjà ___ ${c}.`, (v, c) => `Tu as ___ ${c} ?`, (v, c) => `Ils ont ___ ${c} ensemble.`],
    er: [(v, c) => `Tom va ___ ${c}.`, (v, c) => `Il faut ___ ${c}.`, (v, c) => `Nous voulons ___ ${c}.`, (v, c) => `Léa aime ___ ${c}.`, (v, c) => `Il est parti pour ___ ${c}.`, (v, c) => `Je dois ___ ${c}.`],
    ez: [(v, c) => `Vous ___ ${c} tous les jours.`, (v, c) => `Est-ce que vous ___ ${c} ?`, (v, c) => `Ce soir, vous ___ ${c}.`],
  };
  const pp = (v) => v.slice(0, -2) + 'é';
  const vz = (v) => conj(v, 'pres', 4);
  const eeQ = (tier) => {
    const [v, c] = pick(VERB1);
    const end = pick(['é', 'é', 'er', 'er', 'ez']);
    const s = pick(CTX[end])(v, c);
    const forms = [pp(v), v, vz(v)];
    const good = end === 'é' ? forms[0] : end === 'er' ? forms[1] : forms[2];
    const sol = end === 'é' ? `Après « avoir » (a, as, avons, ont), c’est le participe passé : ${pp(v)}. Avec « vendre », on dirait « vendu ».` : end === 'er' ? `Après un verbe comme « aller, falloir, vouloir, aimer, devoir » ou après « pour », c’est l’infinitif : ${v}. Avec « vendre », on dirait « vendre ».` : `Avec « vous », la terminaison est -ez : vous ${vz(v)}. Avec « vendre », on dirait « vous vendez ».`;
    return qcm('FO7', 'e' + s, `Complète avec le verbe « ${v} » : é, er ou ez ?`, good, forms, `${fill(s, good)} ${sol}`, 'Remplace par le verbe « vendre » ou « prendre » : vendu / pris → é ; vendre / prendre → er ; vendez / prenez → ez.', { visual: holeBox(s), n: 3, keepOrder: forms });
  };
  const ETRE = [['Les filles sont ___ à l’heure.', 'arriver', 'f', 'p'], ['Ma sœur est ___ dans l’escalier.', 'tomber', 'f', 's'], ['Mes cousins sont ___ en vacances.', 'partir', 'm', 'p'], ['Léa et Zoé sont ___ à la maison.', 'rester', 'f', 'p'], ['Le train est ___ en gare.', 'entrer', 'm', 's'], ['Les feuilles sont ___ de l’arbre.', 'tomber', 'f', 'p']];
  const agr = (b, gg, n) => b + (gg === 'f' ? 'e' : '') + (n === 'p' ? 's' : '');
  const etreQ = () => {
    const [s, v, gg, n] = pick(ETRE);
    const b = conj(v, 'pc', 0)[1];
    const good = agr(b, gg, n);
    const forms = [...new Set([agr(b, 'm', 's'), agr(b, 'f', 's'), agr(b, 'm', 'p'), agr(b, 'f', 'p'), v])];
    return qcm('FO7', 'ag' + s, `Complète avec le verbe « ${v} ».`, good, forms, `${fill(s, good)} Avec l’auxiliaire être, le participe passé s’accorde avec le sujet (${gg === 'f' ? 'féminin' : 'masculin'} ${n === 'p' ? 'pluriel' : 'singulier'}).`, 'Avec être, le participe s’accorde comme un adjectif : cherche qui est … (le sujet).', { visual: holeBox(s) });
  };
  A.GEN.FO7 = { main: (t) => (t >= 3 && A.chance(0.35) ? etreQ() : eeQ(t)), defi: () => mix([[2, () => eeQ(3)], [1, etreQ]]) };

  /* ===================== FO8 : leur / leurs, quel / qu’elle ===================== */
  const LEUR = [
    ['Les enfants rangent ___ cartables.', 'leurs', 'déterminant devant un nom pluriel (les cartables à eux)'], ['Les oiseaux construisent ___ nids.', 'leurs', 'déterminant devant un nom pluriel'], ['Mes voisins promènent ___ deux chiens.', 'leurs', 'déterminant devant un nom pluriel'],
    ['Les voisins promènent ___ chien.', 'leur', 'déterminant devant un nom singulier (un seul chien à eux)'], ['Les élèves écoutent ___ maîtresse.', 'leur', 'déterminant devant un nom singulier'], ['Les joueurs saluent ___ entraîneur.', 'leur', 'déterminant devant un nom singulier'],
    ['Je ___ donne un bonbon.', 'leur', 'pronom placé devant le verbe (je donne à eux) : il ne prend jamais de s'], ['Mes parents ? Je ___ ai téléphoné.', 'leur', 'pronom devant le verbe (téléphoné à eux) : jamais de s'], ['La maîtresse ___ explique la leçon.', 'leur', 'pronom devant le verbe (explique à eux) : jamais de s'], ['Dis-___ de venir.', 'leur', 'pronom après le verbe (dis à eux) : jamais de s'],
  ];
  const QUEL = [
    ['___ heure est-il ?', 'quelle'], ['___ jour sommes-nous ?', 'quel'], ['___ beaux dessins !', 'quels'], ['___ histoires as-tu lues ?', 'quelles'], ['___ film veux-tu voir ?', 'quel'], ['___ jolie robe !', 'quelle'],
    ['Je pense ___ viendra demain.', 'qu’elle'], ['Il faut ___ se dépêche.', 'qu’elle'], ['Maman dit ___ est fatiguée.', 'qu’elle'], ['Je crois ___ sont parties.', 'qu’elles'], ['Les filles disent ___ ont gagné.', 'qu’elles'],
  ];
  const leurQ = () => {
    const [s, good, why] = pick(LEUR);
    return qcm('FO8', 'l' + s, 'Leur ou leurs ?', good, ['leur', 'leurs'], `${fill(s, good)} Ici, c’est un ${why}.`, 'Devant un verbe, « leur » ne prend jamais de s. Devant un nom, regarde s’il y en a un ou plusieurs.', { visual: holeBox(s), n: 2, keepOrder: ['leur', 'leurs'] });
  };
  const quelQ = () => {
    const [s, good] = pick(QUEL);
    const c = (w) => (s.startsWith('___') ? cap(w) : w);
    const qu = /qu’/.test(good);
    return qcm('FO8', 'q' + s, 'Choisis le bon mot pour compléter la phrase.', c(good), ['quel', 'quelle', 'quels', 'quelles', 'qu’elle', 'qu’elles'].map(c), `${fill(s, good)} ${qu ? `On peut dire « qu’il${good.endsWith('s') ? 's' : ''} » à la place : c’est « que + elle${good.endsWith('s') ? 's' : ''} ».` : `« ${good} » s’accorde avec le nom qui suit${s.includes('heure') ? ' (une heure : féminin singulier)' : ''}.`}`, 'Remplace par « qu’il » : si ça marche, écris « qu’elle ». Sinon, accorde « quel » avec le nom.', { visual: holeBox(s) });
  };
  A.GEN.FO8 = { main: () => mix([[1, leurQ], [1, quelQ]]), defi: () => mix([[1, leurQ], [1, quelQ]]) };

  /* ===================== FG3 : types et formes de phrases ===================== */
  const TYPES = {
    déclarative: ['Le chat dort sur le canapé.', 'Demain, nous irons à la piscine.', 'Mon frère n’aime pas les épinards.', 'Il fait beau aujourd’hui.', 'La Terre tourne autour du Soleil.'],
    interrogative: ['Est-ce que tu viens jouer ?', 'Où as-tu caché le trésor ?', 'Viens-tu avec nous ?', 'Quelle heure est-il ?', 'Pourquoi le ciel est-il bleu ?'],
    exclamative: ['Quel beau gâteau !', 'Comme il fait chaud !', 'Que tu cours vite !', 'Qu’il est drôle, ce clown !', 'Comme ce chaton est mignon !'],
    impérative: ['Range ta chambre.', 'Ferme la porte, s’il te plaît.', 'Ne cours pas dans le couloir.', 'Prenez vos cahiers.', 'Viens ici tout de suite !'],
  };
  const TSOL = { déclarative: 'Elle donne une information et finit par un point.', interrogative: 'Elle pose une question et finit par un point d’interrogation.', exclamative: 'Elle exprime une émotion (joie, surprise, colère) et finit par un point d’exclamation.', impérative: 'Elle donne un ordre ou un conseil. Le verbe est à l’impératif, sans sujet.' };
  const FORMES = { affirmative: ['Tu ranges ta chambre.', 'Elle a toujours raison.', 'Le chien aboie.', 'Nous aimons le chocolat.', 'Il reste du pain.'], négative: ['Je ne veux pas dormir.', 'Il n’a jamais vu la mer.', 'Personne n’est venu.', 'Nous ne mangeons plus de bonbons.', 'Il ne reste rien.'] };
  const NEG = [
    ['Tom aime le chocolat.', 'Tom n’aime pas le chocolat.', ['Tom aime pas le chocolat.', 'Tom ne aime pas le chocolat.', 'Tom n’aime le chocolat pas.']],
    ['Il pleut.', 'Il ne pleut pas.', ['Il pleut pas.', 'Il ne pas pleut.', 'Ne il pleut pas.']],
    ['Elle est contente.', 'Elle n’est pas contente.', ['Elle est pas contente.', 'Elle ne est pas contente.', 'Elle n’est contente pas.']],
    ['Nous jouons au foot.', 'Nous ne jouons pas au foot.', ['Nous jouons pas au foot.', 'Nous ne pas jouons au foot.', 'Ne nous jouons pas au foot.']],
    ['Tu as fini.', 'Tu n’as pas fini.', ['Tu as pas fini.', 'Tu n’as fini pas.', 'Tu ne as pas fini.']],
    ['J’entends le bruit.', 'Je n’entends pas le bruit.', ['J’entends pas le bruit.', 'Je ne entends pas le bruit.', 'Je n’entends le bruit pas.']],
  ];
  // Variante qui montre la phrase dans un cadre
  const withBox = (q, s) => Object.assign(q, { visual: box(A.esc(s).replace(/\n/g, '<br>')) });
  const typeBox = () => { const c = pick(Object.keys(TYPES)); const s = pick(TYPES[c]); return withBox(qcm('FG3', 'ty' + s, 'De quel type est cette phrase ?', c, Object.keys(TYPES), `C’est une phrase ${c}. ${TSOL[c]}`, 'Regarde le point final, puis demande-toi : la phrase informe, questionne, s’exclame ou ordonne ?', { keepOrder: Object.keys(TYPES) }), s); };
  const formeQ = () => { const c = pick(Object.keys(FORMES)); const s = pick(FORMES[c]); return withBox(qcm('FG3', 'fo' + s, 'Cette phrase est-elle à la forme affirmative ou négative ?', c, ['affirmative', 'négative'], c === 'négative' ? 'Elle contient deux mots de négation : ne… pas, ne… jamais, ne… plus, ne… rien, personne ne…' : 'Elle ne contient pas de négation (ne… pas, ne… jamais…).', 'Cherche le petit mot « ne » ou « n’ ».', { n: 2, keepOrder: ['affirmative', 'négative'] }), s); };
  const negQ = () => { const i = R(0, NEG.length - 1); const [s, gd, bd] = NEG[i]; return withBox(qcm('FG3', 'neg' + i, 'Quelle est la forme négative de cette phrase ?', gd, bd, `${gd} La négation a deux morceaux, « ne » et « pas », de chaque côté du verbe conjugué. Devant une voyelle, ne devient n’.`, 'La négation entoure le verbe : ne + verbe + pas.'), s); };
  A.GEN.FG3 = { main: (t) => (t <= 1 ? typeBox() : t === 2 ? mix([[2, typeBox], [2, formeQ]]) : mix([[1, typeBox], [1, formeQ], [2, negQ]])), defi: () => mix([[1, typeBox], [1, negQ]]) };

  /* ===================== FG4 : COD et COI ===================== */
  const FCT = {
    COD: ['Léa mange [une pomme].', 'Le chat attrape [la souris].', 'Nous regardons [un dessin animé].', 'Tom lit [un livre de pirates].', 'Maman prépare [le dîner].', 'J’écoute [la radio].', 'Le facteur apporte [une lettre].'],
    COI: ['Hugo pense [à ses vacances].', 'Ce livre appartient [à Zoé].', 'Je parle [de mon chien].', 'Elle obéit [à ses parents].', 'Nous jouons [aux cartes].', 'Il téléphone [à sa grand-mère].', 'Tu te souviens [de cette histoire] ?'],
    sujet: ['[Le chien] aboie fort.', '[Mes cousins] arrivent demain.', '[La maîtresse] ouvre la fenêtre.'],
    'complément circonstanciel': ['Nous partons [demain matin].', 'Le chat dort [sur le canapé].', 'Il marche [lentement].'],
  };
  const FSOL = {
    COD: 'C’est un COD : il complète le verbe directement, sans petit mot entre les deux. On le trouve avec « qui ? » ou « quoi ? » après le verbe.',
    COI: 'C’est un COI : il complète le verbe avec un petit mot (à, de, aux, du). On le trouve avec « à qui ? à quoi ? de qui ? de quoi ? ».',
    sujet: 'C’est le sujet : c’est lui qui fait l’action. On le trouve avec « qui est-ce qui ? » devant le verbe.',
    'complément circonstanciel': 'C’est un complément circonstanciel : il dit où, quand ou comment. On peut le déplacer ou le supprimer.',
  };
  const fctQ = (tier) => {
    const cats = tier >= 3 ? Object.keys(FCT) : ['COD', 'COI'];
    const c = pick(cats);
    const b = parseB(pick(FCT[c]));
    const q = qcm('FG4', 'fc' + b.plain, 'Quelle est la fonction du groupe surligné ?', c, cats, `« ${b.grp} » : ${FSOL[c].charAt(0).toLowerCase() + FSOL[c].slice(1)}`, 'Pose la question après le verbe : « quoi ? » sans petit mot → COD ; « à quoi ? de quoi ? » → COI.', { n: cats.length, keepOrder: cats });
    q.visual = b.html;
    return q;
  };
  const CODF = [
    ['Quelle question pose-t-on après le verbe pour trouver le COD ?', 'qui ? ou quoi ?', ['où ? ou quand ?', 'qui est-ce qui ?', 'à qui ? ou de quoi ?'], 'Léa mange quoi ? Une pomme : c’est le COD.'],
    ['Quelle question pose-t-on après le verbe pour trouver le COI ?', 'à qui ? à quoi ? de qui ? de quoi ?', ['qui ? ou quoi ?', 'où ? ou quand ?', 'comment ?'], 'Hugo pense à quoi ? À ses vacances : c’est le COI.'],
    ['Que veut dire COD ?', 'complément d’objet direct', ['complément obligatoire du dimanche', 'complément d’objet difficile', 'complément de date'], 'Direct : il suit le verbe sans petit mot.'],
    ['Peut-on supprimer ou déplacer un COD ?', 'non, en général', ['oui, toujours', 'oui, au début de la phrase', 'seulement le dimanche'], 'Le COD est un complément du verbe : on ne peut ni le déplacer, ni (souvent) le supprimer.'],
  ];
  A.GEN.FG4 = { main: (t) => mix([[5, () => fctQ(t)], [1, () => pickFact('FG4', 'f', CODF)]]), defi: () => fctQ(3) };

  /* ===================== FG5 : compléments circonstanciels ===================== */
  const CC = {
    'de lieu (où ?)': ['Les enfants jouent [dans la cour].', '[Sous le lit], le chat se cache.', 'Nous pique-niquons [au bord de la rivière].', 'Mon oncle habite [à Marseille].', 'Les vaches broutent [dans le pré].'],
    'de temps (quand ?)': ['[Chaque matin], je bois du lait.', 'Nous partirons [après le goûter].', '[Hier], il a neigé.', 'Le spectacle commence [à huit heures].', '[En hiver], les ours dorment.'],
    'de manière (comment ?)': ['La tortue avance [lentement].', 'Léa chante [avec joie].', 'Il a ouvert la porte [sans bruit].', 'Tom écrit [soigneusement].', 'Le chien court [à toute vitesse].'],
    'de cause (pourquoi ?)': ['Il est resté au lit [à cause de sa fièvre].', 'La route est fermée [parce qu’il a neigé].', '[Grâce à ton aide], j’ai réussi.', 'Elle tremble [de peur].'],
  };
  const ccQ = (tier) => {
    const cats = tier <= 1 ? Object.keys(CC).slice(0, 3) : Object.keys(CC);
    const c = pick(cats);
    const b = parseB(pick(CC[c]));
    const q = qcm('FG5', 'cc' + b.plain, 'Quel complément circonstanciel est surligné ?', c, cats, `« ${b.grp} » répond à la question « ${c.match(/\((.+)\)/)[1]} » : c’est un complément circonstanciel ${c.replace(/ \(.+\)/, '')}.`, 'Pose les questions : où ? quand ? comment ? pourquoi ?', { n: cats.length, keepOrder: cats });
    q.visual = b.html;
    return q;
  };
  const ccMove = () => {
    const s = pick([['Le matin, Léa promène son chien.', 'Le matin', ['son chien', 'Léa', 'promène']], ['Le chat dort sur le canapé.', 'sur le canapé', ['Le chat', 'dort', 'Le chat dort']], ['Hugo mange une pomme dans le jardin.', 'dans le jardin', ['une pomme', 'Hugo', 'mange']], ['Pendant la nuit, la chouette chasse les souris.', 'Pendant la nuit', ['les souris', 'la chouette', 'chasse']]]);
    return withBox(qcm('FG5', 'mv' + s[0], 'Quel groupe peut être déplacé ou supprimé ?', s[1], s[2], `« ${s[1]} » est un complément circonstanciel : on peut le déplacer ou l’enlever, la phrase a encore du sens.`, 'Essaie d’enlever chaque groupe : la phrase veut-elle encore dire quelque chose ?'), s[0]);
  };
  A.GEN.FG5 = { main: (t) => mix([[4, () => ccQ(t)], [1, ccMove]]), defi: () => ccQ(3) };

  /* ===================== FG7 : pronoms personnels ===================== */
  const PRON = [
    ['[Les filles] chantent.', 'Elles chantent.', ['Ils chantent.', 'Elle chante.', 'Les chantent.']],
    ['[Tom et moi] jouons au foot.', 'Nous jouons au foot.', ['Vous jouons au foot.', 'Ils jouons au foot.', 'Eux jouons au foot.']],
    ['[Ta sœur et toi] êtes en retard.', 'Vous êtes en retard.', ['Nous êtes en retard.', 'Elles êtes en retard.', 'Tu êtes en retard.']],
    ['[Le vent] souffle fort.', 'Il souffle fort.', ['Elle souffle fort.', 'Le souffle fort.', 'Lui souffle fort.']],
    ['[Les chiens et les chattes] dorment.', 'Ils dorment.', ['Elles dorment.', 'Il dort.', 'Leur dorment.']],
    ['[Papa] lit le journal.', 'Il lit le journal.', ['Elle lit le journal.', 'Ils lisent le journal.', 'Lui lit le journal.']],
    ['[Ma tante] arrive ce soir.', 'Elle arrive ce soir.', ['Il arrive ce soir.', 'Elles arrivent ce soir.', 'La arrive ce soir.']],
    ['[Les bateaux] flottent sur l’eau.', 'Ils flottent sur l’eau.', ['Elles flottent sur l’eau.', 'Il flotte sur l’eau.', 'Les flottent sur l’eau.']],
    ['Je regarde [la lune].', 'Je la regarde.', ['Je lui regarde.', 'Je regarde la.', 'Je les regarde.']],
    ['Léa range [ses livres].', 'Léa les range.', ['Léa leur range.', 'Léa range les.', 'Léa la range.']],
    ['Tom attend [son frère].', 'Tom l’attend.', ['Tom lui attend.', 'Tom attend le.', 'Tom leur attend.']],
    ['Je parle [à Léa].', 'Je lui parle.', ['Je la parle.', 'Je parle lui.', 'Je leur parle.']],
    ['Il donne un os [aux chiens].', 'Il leur donne un os.', ['Il les donne un os.', 'Il lui donne un os.', 'Il leurs donne un os.']],
    ['Nous écrivons [à nos grands-parents].', 'Nous leur écrivons.', ['Nous les écrivons.', 'Nous lui écrivons.', 'Nous écrivons leur.']],
    ['Maman achète [des fraises].', 'Maman en achète.', ['Maman les achète.', 'Maman leur achète.', 'Maman y achète.']],
  ];
  const pronQ = (tier) => {
    const pool = tier <= 1 ? PRON.slice(0, 8) : PRON;
    const i = R(0, pool.length - 1);
    const [s, gd, bd] = pool[i];
    const b = parseB(s);
    const q = qcm('FG7', 'p' + i, 'Remplace le groupe surligné par un pronom. Quelle phrase est correcte ?', gd, bd, `${gd} Le pronom remplace « ${b.grp} » pour éviter de le répéter.${i >= 8 ? ' Les pronoms compléments (le, la, les, lui, leur, en) se placent devant le verbe.' : ''}`, 'Le groupe est-il masculin ou féminin, singulier ou pluriel ? Est-il sujet ou complément ?');
    q.visual = b.html;
    return q;
  };
  const ANT = [
    ['Léa a un chat. Elle le caresse.', 'le', 'le chat', ['Léa', 'la caresse', 'un câlin']],
    ['Les enfants ont vu les clowns. Ils les ont applaudis.', 'les', 'les clowns', ['les enfants', 'les mains', 'les parents']],
    ['Tom a écrit à Zoé. Il lui raconte ses vacances.', 'lui', 'Zoé', ['Tom', 'les vacances', 'la lettre']],
    ['Mes grands-parents habitent loin. Je leur téléphone le dimanche.', 'leur', 'mes grands-parents', ['les dimanches', 'les voisins', 'moi']],
    ['Hugo cherche sa balle. Il la trouve sous le lit.', 'la', 'sa balle', ['Hugo', 'le lit', 'la chambre']],
  ];
  const antQ = () => { const i = R(0, ANT.length - 1); const [s, p, gd, bd] = ANT[i]; return withBox(qcm('FG7', 'a' + i, `Dans la deuxième phrase, que remplace le pronom « ${p} » ?`, gd, bd, `« ${p} » remplace « ${gd} », pour ne pas le répéter.`, 'Remets le groupe à la place du pronom : la phrase doit garder son sens.'), s); };
  A.GEN.FG7 = { main: (t) => mix([[3, () => pronQ(t)], [t >= 2 ? 1 : 0, antQ]]), defi: () => mix([[2, () => pronQ(3)], [1, antQ]]) };

  /* ===================== FG6 : l’attribut du sujet ===================== */
  const ATTR = [['Le ciel devient gris.', 'gris'], ['Ma sœur est infirmière.', 'infirmière'], ['Ces fruits semblent mûrs.', 'mûrs'], ['Le chat paraît fatigué.', 'fatigué'], ['Les élèves restent calmes.', 'calmes'], ['Mon frère deviendra pompier.', 'pompier'], ['La mer était calme.', 'calme'], ['Ce film paraît long.', 'long'], ['Ces chaussures sont neuves.', 'neuves']];
  const STOP = /^(le|la|les|ma|mon|ces|ce|des)$/i;
  const attrQ = () => {
    const i = R(0, ATTR.length - 1);
    const [s, a] = ATTR[i];
    const words = s.replace(/[.]/g, '').split(' ').filter((w) => !STOP.test(w));
    return withBox(qcm('FG6', 'at' + i, 'Quel mot est l’attribut du sujet ?', a, words, `« ${a} » est l’attribut du sujet : il donne une qualité au sujet, grâce au verbe d’état. Il s’accorde avec le sujet.`, 'Trouve d’abord le verbe d’état (être, devenir, sembler, paraître, rester), puis le mot qui dit comment est le sujet.'), s);
  };
  const ETATS = ['être', 'devenir', 'sembler', 'paraître', 'rester', 'avoir l’air'];
  const ACTS = ['manger', 'courir', 'lancer', 'écrire', 'construire', 'regarder', 'nager'];
  const etatQ = () => { const gd = pick(ETATS); return qcm('FG6', 'et' + gd, 'Lequel de ces verbes est un verbe d’état ?', gd, ACTS, `« ${gd} » est un verbe d’état : il ne décrit pas une action, mais la façon d’être du sujet. Les verbes d’état : être, devenir, sembler, paraître, rester, avoir l’air.`, 'Peux-tu le remplacer par « être » ? Si oui, c’est un verbe d’état.'); };
  const AVC = [['Tom mange [une glace].', 'COD'], ['Tom est [un champion].', 'attribut du sujet'], ['Le chien semble [malade].', 'attribut du sujet'], ['Le chien mord [le bâton].', 'COD'], ['Elle reste [sage].', 'attribut du sujet'], ['Elle range [sa trousse].', 'COD'], ['Léa devient [pilote].', 'attribut du sujet'], ['Léa regarde [le pilote].', 'COD']];
  const avcQ = () => { const [s, c] = pick(AVC); const b = parseB(s); const q = qcm('FG6', 'ac' + s, 'Le groupe surligné est-il un COD ou un attribut du sujet ?', c, ['COD', 'attribut du sujet'], c === 'COD' ? `« ${b.grp} » est un COD : le verbe est un verbe d’action, et le COD est une autre personne ou chose que le sujet.` : `« ${b.grp} » est un attribut du sujet : le verbe est un verbe d’état, et le groupe désigne le sujet lui-même.`, 'Regarde le verbe : action (mange, mord, range) ou état (est, semble, reste, devient) ?', { n: 2, keepOrder: ['COD', 'attribut du sujet'] }); q.visual = b.html; return q; };
  A.GEN.FG6 = { main: (t) => mix([[3, attrQ], [2, etatQ], [t >= 2 ? 2 : 0, avcQ]]), defi: () => mix([[1, attrQ], [1, avcQ]]) };

  /* ===================== FG8 : phrase simple et phrase complexe ===================== */
  // [phrase, nombre de verbes conjugués, liaison]
  const PROP = [
    ['Le chat dort près du feu.', 1], ['Les enfants jouent dans la cour pendant la récréation.', 1], ['Nous avons mangé une glace au chocolat.', 1, null, 'avons mangé est un seul verbe conjugué, au passé composé.'], ['Il faut partir maintenant.', 1, null, 'partir est à l’infinitif : il n’est pas conjugué.'], ['Elle aime chanter et danser.', 1, null, 'chanter et danser sont à l’infinitif : seul aime est conjugué.'],
    ['Le soleil brille, les oiseaux chantent.', 2, 'j'], ['Il pleut, nous restons à la maison.', 2, 'j'], ['La cloche sonne, les élèves rentrent en classe.', 2, 'j'],
    ['Tom court vite mais il perd la course.', 2, 'c'], ['J’ai faim et je mange une pomme.', 2, 'c'], ['Il fait froid donc je mets mon bonnet.', 2, 'c'],
    ['Léa lit le livre que sa mamie lui a offert.', 2, 's'], ['Quand il neige, nous faisons un bonhomme.', 2, 's'], ['Je pense que tu as raison.', 2, 's'],
    ['Le chien aboie, le chat s’enfuit et la poule caquette.', 3],
  ];
  const LIEN = { j: 'juxtaposées : séparées par une virgule', c: 'coordonnées : reliées par mais, ou, et, donc, or, ni, car', s: 'subordonnée : introduite par un mot comme que, qui, quand' };
  const nbQ = () => { const i = R(0, PROP.length - 1); const [s, n, , why] = PROP[i]; return withBox(num('FG8', 'n' + i, 'Combien y a-t-il de verbes conjugués dans cette phrase ?', n, '', `Il y a ${n} verbe${n > 1 ? 's' : ''} conjugué${n > 1 ? 's' : ''}, donc ${n} proposition${n > 1 ? 's' : ''}. ${why || ''}`.trim(), 'Cherche les verbes qui changent avec le sujet. Un infinitif (manger, partir) ne compte pas.'), s); };
  const scQ = () => { const i = R(0, PROP.length - 1); const [s, n] = PROP[i]; const c = n > 1 ? 'complexe' : 'simple'; return withBox(qcm('FG8', 's' + i, 'Cette phrase est-elle simple ou complexe ?', c, ['simple', 'complexe'], n > 1 ? `Elle a ${n} verbes conjugués : c’est une phrase complexe, avec ${n} propositions.` : 'Elle n’a qu’un verbe conjugué : c’est une phrase simple.', 'Compte les verbes conjugués : un seul → simple ; plusieurs → complexe.', { n: 2, keepOrder: ['simple', 'complexe'] }), s); };
  const lienQ = () => { const pool = PROP.filter((p) => p[2]); const i = R(0, pool.length - 1); const [s, , l] = pool[i]; const ks = Object.keys(LIEN); return withBox(qcm('FG8', 'l' + s, 'Comment les deux propositions sont-elles reliées ?', LIEN[l], ks.map((k) => LIEN[k]), `Les propositions sont ${LIEN[l]}.`, 'Regarde ce qu’il y a entre les deux verbes : une virgule, un petit mot comme « et, mais, donc », ou « que, quand » ?', { n: 3, keepOrder: ks.map((k) => LIEN[k]) }), s); };
  A.GEN.FG8 = { main: (t) => (t <= 1 ? mix([[1, nbQ], [1, scQ]]) : mix([[2, nbQ], [1, scQ], [t >= 3 ? 2 : 1, lienQ]])), defi: () => mix([[1, nbQ], [1, lienQ]]) };

  /* ===================== FC7 : plus-que-parfait ===================== */
  const PQ_AV = [['finir', 'ses devoirs'], ['manger', 'tout le gâteau'], ['préparer', 'le repas'], ['ranger', 'la cuisine'], ['prendre', 'le bus'], ['faire', 'son lit'], ['lire', 'le journal'], ['oublier', 'la clé']];
  const PQ_ET = [['partir', ''], ['arriver', ''], ['rentrer', ''], ['sortir', '']];
  const SUBJ = [['je', 0, 'm', 's'], ['tu', 1, 'm', 's'], ['Tom', 2, 'm', 's'], ['Léa', 2, 'f', 's'], ['nous', 3, 'm', 'p'], ['vous', 4, 'm', 'p'], ['mes parents', 5, 'm', 'p'], ['les filles', 5, 'f', 'p']];
  const pqpQ = (tier) => {
    const etre = tier >= 2 && A.chance(0.35);
    const [inf, compl] = pick(etre ? PQ_ET : PQ_AV);
    const subs = etre ? SUBJ.filter((s) => s[1] === 2 || s[1] === 5) : SUBJ;
    const [S, p, gg, n] = pick(subs);
    const aux = etre ? 'être' : 'avoir';
    const ppx = (inf === 'rentrer' ? 'rentré' : conj(inf, 'pc', 0)[1]);
    const ppG = etre ? ppx + (gg === 'f' ? 'e' : '') + (n === 'p' ? 's' : '') : ppx;
    const good = `${conj(aux, 'imp', p)} ${ppG}`;
    const bad = [`${conj(aux, 'pres', p)} ${ppG}`, `${conj(aux, 'imp', (p + 2) % 6)} ${ppG}`, `${conj(etre ? 'avoir' : 'être', 'imp', p)} ${ppx}`, `${conj(aux, 'fut', p)} ${ppG}`];
    const subj = S === 'je' && VOW.test(good) ? 'j’' : S + ' ';
    const s = etre ? `Quand nous sommes arrivés, ${subj}___ depuis longtemps. (${inf})` : `Quand nous sommes arrivés, ${subj}___ ${compl}. (${inf})`;
    return qcm('FC7', 'q' + s, 'Conjugue au plus-que-parfait.', good, bad.filter((b) => b !== good), `${cap(subj)}${good}${compl ? ' ' + compl : ' depuis longtemps'}. Plus-que-parfait = auxiliaire avoir ou être à l’imparfait + participe passé. L’action s’est passée avant une autre action passée.`, 'C’est comme le passé composé, mais l’auxiliaire est à l’imparfait : j’avais, tu avais… ou j’étais, tu étais…', { visual: holeBox(s) });
  };
  const PQF = [
    ['Comment forme-t-on le plus-que-parfait ?', 'auxiliaire à l’imparfait + participe passé', ['auxiliaire au présent + participe passé', 'radical + -ait', 'auxiliaire au futur + participe passé'], 'J’avais fini, il était parti.'],
    ['À quel temps est « nous avions joué » ?', 'au plus-que-parfait', ['au passé composé', 'à l’imparfait', 'au futur'], 'Avions (imparfait de avoir) + joué.'],
    ['À quel temps est « elle est venue » ?', 'au passé composé', ['au plus-que-parfait', 'à l’imparfait', 'au présent'], 'Est (présent de être) + venue : passé composé.'],
    ['À quel temps est « ils étaient partis » ?', 'au plus-que-parfait', ['au passé composé', 'à l’imparfait', 'au passé simple'], 'Étaient (imparfait de être) + partis.'],
  ];
  A.GEN.FC7 = { main: (t) => mix([[4, () => pqpQ(t)], [1, () => pickFact('FC7', 'f', PQF)]]), defi: () => pqpQ(3) };

  /* ===================== FL3 : les genres ===================== */
  const GENRE = {
    conte: ['Il était une fois une princesse qui vivait dans un château enchanté…', 'Le loup souffla, souffla, mais la maison de briques ne bougea pas.', 'La fée toucha la citrouille de sa baguette et elle devint un carrosse.'],
    fable: ['Le renard flatta le corbeau, qui laissa tomber son fromage. Morale : méfie-toi des flatteurs.', 'Le lièvre se moquait de la tortue. Pourtant, c’est elle qui gagna la course. Rien ne sert de courir…'],
    poème: ['Le soleil se couche, / La lune se mouche, / Et dans le ciel bleu, / S’allument mille feux.', 'Petite pluie fine / Sur la colline, / Chante, chante encore / Dans les arbres d’or.'],
    'pièce de théâtre': ['LE ROI (en colère) : Qui a mangé mes tartes ? / LE VALET (tremblant) : Pas moi, Majesté !', 'MARIE : Tu viens ? / PAUL (il se cache) : Chut ! Ils vont nous entendre.'],
  };
  const GSOL = { conte: 'C’est un conte : « il était une fois », de la magie, des personnages comme les fées, les loups, les princesses.', fable: 'C’est une fable : une courte histoire, souvent avec des animaux, qui se termine par une leçon, la morale.', poème: 'C’est un poème : il est écrit en vers (des lignes courtes), souvent avec des rimes.', 'pièce de théâtre': 'C’est une pièce de théâtre : le nom du personnage, puis ce qu’il dit (la réplique). Les indications entre parenthèses sont les didascalies.' };
  const genreQ = () => { const c = pick(Object.keys(GENRE)); const s = pick(GENRE[c]); return withBox(qcm('FL3', 'g' + s, 'De quel genre de texte vient cet extrait ?', c, Object.keys(GENRE), GSOL[c], 'Regarde la forme (lignes courtes ? noms de personnages ?) et les indices (il était une fois, morale).', { keepOrder: Object.keys(GENRE) }), s.replace(/ \/ /g, '\n')); };
  const GF = [
    ['Comment appelle-t-on la leçon à la fin d’une fable ?', 'la morale', ['la rime', 'la réplique', 'le titre'], 'La Fontaine termine souvent ses fables par une morale.'],
    ['Qui a écrit « Le Corbeau et le Renard » ?', 'Jean de La Fontaine', ['Charles Perrault', 'Victor Hugo', 'Molière'], 'La Fontaine a écrit 243 fables au XVIIe siècle.'],
    ['Qui a écrit « Le Petit Chaperon rouge » et « Cendrillon » ?', 'Charles Perrault', ['Jean de La Fontaine', 'Molière', 'Jules Verne'], 'Perrault a publié ses Contes en 1697. Les frères Grimm en ont écrit d’autres versions.'],
    ['Au théâtre, comment appelle-t-on les indications de jeu, souvent entre parenthèses ?', 'les didascalies', ['les rimes', 'les strophes', 'les morales'], 'Elles disent comment jouer : (en colère), (il sort).'],
    ['Comment appelle-t-on une ligne d’un poème ?', 'un vers', ['une réplique', 'une morale', 'un paragraphe'], 'Plusieurs vers forment une strophe.'],
    ['Quel auteur célèbre a écrit des pièces de théâtre comme « Le Malade imaginaire » ?', 'Molière', ['Charles Perrault', 'Jean de La Fontaine', 'Jules Verne'], 'Molière était à la fois auteur et comédien, au XVIIe siècle.'],
    ['Par quelle formule commencent souvent les contes ?', '« Il était une fois… »', ['« Morale : … »', '« Acte I, scène 1 »', '« Cher ami, … »'], 'Et ils finissent souvent par « Ils vécurent heureux… ».'],
  ];
  A.GEN.FL3 = { main: () => mix([[3, genreQ], [2, () => pickFact('FL3', 'f', GF)]]), defi: () => mix([[1, genreQ], [1, () => pickFact('FL3', 'f', GF)]]) };

  /* ===================== FE1 : ponctuation et majuscules ===================== */
  const PONCT = [['Est-ce que tu as faim', '?'], ['Quel beau dessin', '!'], ['Le train part à midi', '.'], ['Où sont mes chaussures', '?'], ['Comme tu as grandi', '!'], ['Nous allons au marché', '.'], ['Combien coûte ce livre', '?'], ['Que ce gâteau est bon', '!'], ['Les feuilles tombent en automne', '.'], ['Veux-tu jouer avec moi', '?']];
  const PNAME = { '.': 'le point', '?': 'le point d’interrogation', '!': 'le point d’exclamation' };
  const pQ = () => { const [s, m] = pick(PONCT); return withBox(qcm('FE1', 'p' + s, 'Quel signe faut-il mettre à la fin de cette phrase ?', PNAME[m], Object.values(PNAME), `${s}${m === '.' ? '' : ' '}${m} ${m === '?' ? 'La phrase pose une question.' : m === '!' ? 'La phrase exprime une émotion.' : 'La phrase donne une information.'}`, 'La phrase pose-t-elle une question ? Exprime-t-elle une émotion ? Ou donne-t-elle une information ?', { n: 3, keepOrder: Object.values(PNAME) }), s + ' …'); };
  const WELL = [
    ['Le chat dort.', ['le chat dort.', 'Le chat dort', 'le Chat dort.']],
    ['Nous habitons à Lyon.', ['nous habitons à lyon.', 'Nous habitons à lyon.', 'Nous habitons à Lyon']],
    ['J’ai acheté des pommes, des poires et des bananes.', ['J’ai acheté des pommes des poires et des bananes.', 'J’ai acheté, des pommes, des poires, et, des bananes.', 'J’ai acheté des pommes. des poires et des bananes.']],
    ['Lundi, Paul ira à Paris.', ['lundi, Paul ira à Paris.', 'Lundi, paul ira à paris.', 'Lundi, Paul ira à paris']],
    ['Tom demande : « Tu viens ? »', ['Tom demande « tu viens ».', 'Tom demande : Tu viens ?', 'tom demande : « Tu viens ? »']],
  ];
  const wellQ = () => { const i = R(0, WELL.length - 1); const [gd, bd] = WELL[i]; return qcm('FE1', 'w' + i, 'Quelle phrase est bien écrite ?', gd, bd, `${gd} Une phrase commence par une majuscule et finit par un point. Les noms propres (Paul, Lyon) prennent aussi une majuscule. La virgule sépare les mots d’une liste.`, 'Vérifie la majuscule du début, les noms propres, et le signe de la fin.'); };
  const PF = [
    ['À quoi servent les guillemets « » ?', 'à montrer les paroles de quelqu’un', ['à poser une question', 'à finir une phrase', 'à faire une liste'], 'Tom demande : « Tu viens ? »'],
    ['Dans un dialogue, que signale le tiret (–) ?', 'qu’un autre personnage parle', ['la fin de l’histoire', 'une question', 'un mot important'], 'Chaque nouveau tiret = un changement de personnage qui parle.'],
    ['Quel signe annonce une liste ou des paroles ?', 'les deux-points', ['le point', 'la virgule', 'le tiret'], 'Les deux-points annoncent : « Il a acheté : du pain, du lait… »'],
  ];
  A.GEN.FE1 = { main: (t) => mix([[3, pQ], [t >= 2 ? 2 : 1, wellQ], [t >= 2 ? 1 : 0, () => pickFact('FE1', 'f', PF)]]), defi: () => mix([[1, pQ], [1, wellQ]]) };

  /* ===================== FE2 : enrichir une phrase ===================== */
  const ADJ = [['Le ___ chien aboie.', 'petit', ['lentement', 'courir', 'les']], ['Une ___ tempête arrive.', 'terrible', ['vite', 'manger', 'des']], ['Le chat ___ dort.', 'noir', ['dormir', 'souvent', 'un']], ['J’ai vu un oiseau ___.', 'magnifique', ['chanter', 'hier', 'le']], ['La ___ maison est vide.', 'vieille', ['partir', 'demain', 'cette']]];
  const adjQ = () => { const i = R(0, ADJ.length - 1); const [s, gd, bd] = ADJ[i]; return qcm('FE2', 'a' + i, 'Quel mot peut enrichir le nom dans cette phrase ?', gd, bd, `${fill(s, gd)} « ${gd} » est un adjectif : il précise le nom.`, 'Pour enrichir un nom, on ajoute un adjectif : un mot qui dit comment il est.', { visual: holeBox(s) }); };
  const CDN = [['une tarte aux pommes', 'aux pommes'], ['un pull en laine', 'en laine'], ['la maison de mes grands-parents', 'de mes grands-parents'], ['une tasse à café', 'à café'], ['un sac à dos', 'à dos'], ['le vélo de Tom', 'de Tom'], ['une robe à fleurs', 'à fleurs'], ['un bateau à voile', 'à voile']];
  const cdnQ = () => { const i = R(0, CDN.length - 1); const [gn, c] = CDN[i]; const noun = gn.replace(' ' + c, ''); const others = CDN.filter((_, k) => k !== i).map((x) => x[1]); return withBox(qcm('FE2', 'c' + i, 'Quel est le complément du nom dans ce groupe ?', c, [noun, ...shuffle(others).slice(0, 2)], `« ${c} » est le complément du nom : il est relié au nom par un petit mot (de, à, en) et le précise.`, 'Cherche le petit mot (de, à, en, aux) après le nom : le complément du nom commence là.'), gn); };
  const RICH = [
    ['Le petit chat roux dort sur le canapé du salon.', ['Le chat dort.', 'Le chat dort sur le canapé.', 'Le petit chat dort.']],
    ['Une énorme baleine bleue nage dans l’océan glacé.', ['Une baleine nage.', 'Une baleine bleue nage.', 'Une baleine nage dans l’océan.']],
    ['Mon vieux vélo rouge est rangé dans le garage de papi.', ['Mon vélo est rangé.', 'Mon vélo rouge est rangé.', 'Mon vélo est rangé dans le garage.']],
  ];
  const richQ = () => { const i = R(0, RICH.length - 1); const [gd, bd] = RICH[i]; return qcm('FE2', 'r' + i, 'Quelle phrase est la plus enrichie, la plus précise ?', gd, bd, `${gd} Les adjectifs et les compléments du nom permettent au lecteur de mieux imaginer.`, 'Compte les détails : comment est-il ? de quoi ? où ?'); };
  A.GEN.FE2 = { main: (t) => mix([[2, adjQ], [t >= 2 ? 2 : 1, cdnQ], [1, richQ]]), defi: () => mix([[1, cdnQ], [1, richQ]]) };

  /* ===================== Leçons ===================== */
  L('FO3',
    [H('Le garçon et le gâteau', '« Garcon » sans cédille se lirait « gar-kon ». Une toute petite virgule sous le c change tout. Laquelle ?'), H('Poison ou poisson ?', 'Un seul s de différence… et le poisson devient du poison ! Comment savoir quand doubler le s ?')],
    [
      H('c ou ç', 'Devant a, o, u, le c fait [k] : un cadeau, un cobaye. Pour entendre [s], on ajoute une cédille : ça, ço, çu (un garçon, un glaçon, reçu). Devant e et i, pas besoin : merci, une puce.'),
      H('g, ge ou gu', 'Devant a, o, u, le g fait [g] : un gâteau. Pour entendre [j], on ajoute un e : gea, geo (nous mangeons, un pigeon). Devant e et i, le g fait déjà [j] : la magie. Pour entendre [g] devant e ou i : gue, gui (une bague).'),
      H('s ou ss', 'Entre deux voyelles, un s seul se prononce [z] : une rose, une maison. Pour garder le son [s], on double : un poisson, une caisse, un dessert.'),
    ],
    H('Pour aller plus loin', 'La cédille vient de l’espagnol « cedilla », qui veut dire « petit z ». Avant, on écrivait un petit z sous le c pour dire qu’il se prononçait [s] !')
  );
  L('FO4',
    [H('Des chevals ?', 'Un cheval, deux… chevals ? Non ! Pourquoi certains mots changent-ils au pluriel ?'), H('Le club des sept', 'Bijou, caillou, chou, genou, hibou, joujou, pou : ces sept mots ont un secret au pluriel. Lequel ?')],
    [
      H('La règle générale', 'Au pluriel, on ajoute un s : un livre, des livres. Les noms qui finissent déjà par s, x ou z ne changent pas : une souris, des souris ; un nez, des nez.'),
      H('-eau, -eu, -ou', 'Les noms en -eau et -eu prennent un x : des gâteaux, des jeux (sauf pneus, bleus). Les noms en -ou prennent un s (des clous), sauf les sept : bijoux, cailloux, choux, genoux, hiboux, joujoux, poux.'),
      H('-al et -ail', 'Les noms en -al font -aux : un cheval, des chevaux (sauf bals, carnavals, festivals, chacals). Les noms en -ail prennent un s : des rails, des détails (sauf travaux, vitraux, coraux, émaux).'),
    ],
    H('Pour aller plus loin', 'Pourquoi un x ? Au Moyen Âge, les copistes écrivaient « -us » avec un petit signe qui ressemblait à un x. Petit à petit, on a pris ce signe pour un vrai x !')
  );
  L('FO5',
    [H('Un lion, une…', 'Une lionne, avec deux n ! Et un acteur, une… actrice. Le féminin n’est pas toujours un simple e.'), H('Les cas spéciaux', 'Un coq et une poule, un roi et une reine : parfois le mot change complètement !')],
    [
      H('On ajoute un e', 'Le plus souvent, on ajoute un e : grand → grande, un ami → une amie, un cousin → une cousine.'),
      H('La fin du mot change', '-er → -ère (boulangère), -eur → -euse (chanteuse), -teur → -trice (actrice), -f → -ve (sportive), -x → -se (heureuse).'),
      H('On double la consonne', '-en → -enne (chienne), -on → -onne (bonne), -el → -elle (cruelle), -et → -ette (muette).'),
      H('Les mots à part', 'Beau → belle, vieux → vieille, blanc → blanche, doux → douce, fou → folle. Et des noms différents : roi / reine, frère / sœur, oncle / tante, coq / poule.'),
    ],
    H('Pour aller plus loin', 'Certains noms de métiers ont un féminin récent : une autrice, une pompière, une cheffe. La langue change avec la société !')
  );
  L('FO9',
    [H('Des mots qui ne bougent pas', 'Toujours, beaucoup, longtemps… Ces mots ne changent jamais : ni au pluriel, ni au féminin.'), H('La photo dans la tête', 'Pas de règle pour eux : il faut les « photographier » pour les écrire sans faute.')],
    [
      H('Qu’est-ce qu’un mot invariable ?', 'C’est un mot qui s’écrit toujours de la même façon : toujours, jamais, souvent, beaucoup, avec, dans, pendant, depuis, hier, demain, aujourd’hui…'),
      H('Les pièges', 'Toujours prend toujours un s. Beaucoup ne prend jamais de s. Longtemps finit comme temps. Aujourd’hui a une apostrophe. Parce que s’écrit en deux mots.'),
      H('Comment les apprendre ?', 'Lis le mot, cache-le, écris-le, puis vérifie. Recommence chaque jour avec quelques mots : c’est la meilleure méthode.'),
    ],
    H('Pour aller plus loin', '« Aujourd’hui » veut dire « au jour de hui », et « hui » voulait déjà dire « aujourd’hui » en ancien français ! On le dit donc deux fois.')
  );
  L('FO6',
    [H('Les mots qui se prononcent pareil', 'Ces et ses, ce et se, c’est et s’est : à l’oral, impossible de les distinguer. À l’écrit, il faut choisir !'), H('Une astuce par paire', 'Pour chaque paire, il existe un petit test pour ne jamais se tromper.')],
    [
      H('ces ou ses', 'Ses = les siens, les siennes (au singulier : son, sa) : Léa brosse ses dents → sa dent. Ces sert à montrer (au singulier : ce, cette) : regarde ces nuages → ce nuage.'),
      H('ce ou se', 'Se est devant un verbe : il se cache (je me cache). Ce est devant un nom : ce chien, ou devant que, qui : ce que tu veux.'),
      H('c’est ou s’est', 'C’est = cela est : c’est mon ami. S’est est suivi d’un participe passé : il s’est blessé (je me suis blessé).'),
    ],
    H('Pour aller plus loin', 'Le français a beaucoup d’homophones : vers, verre, vert, ver et vair (une fourrure, celle de la pantoufle de Cendrillon selon certains) !')
  );
  L('FO7',
    [H('Trois façons d’écrire [é]', 'Mangé, manger, mangez : on entend la même chose. Comment choisir ?'), H('Le truc du verbe « vendre »', 'Il suffit de remplacer par un verbe qui ne finit pas en -er, et on entend la différence !')],
    [
      H('-é : le participe passé', 'Après l’auxiliaire avoir ou être : il a mangé, elle est tombée. Avec vendre : il a vendu.'),
      H('-er : l’infinitif', 'Après un autre verbe (aller, vouloir, aimer, falloir, devoir) ou après à, de, pour, sans : il va manger, pour jouer. Avec vendre : il va vendre.'),
      H('-ez : avec vous', 'Vous mangez, vous jouez. Avec vendre : vous vendez.'),
      H('L’accord avec être', 'Avec l’auxiliaire être, le participe s’accorde avec le sujet : les filles sont arrivées, Léa est tombée.'),
    ],
    H('Pour aller plus loin', 'Tu peux aussi remplacer par « prendre » : pris / prendre / prenez. Ou par « mordre » : mordu / mordre / mordez. Choisis celui que tu préfères !')
  );
  L('FO8',
    [H('Leur ou leurs ?', '« Je leur donne leurs cadeaux. » Pourquoi un s au deuxième et pas au premier ?'), H('Quelle ou qu’elle ?', '« Quelle chance qu’elle soit là ! » Même son, deux mots différents.')],
    [
      H('leur devant un verbe', 'Leur est un pronom quand il est près d’un verbe : je leur parle (= je parle à eux). Il ne prend jamais de s.'),
      H('leur / leurs devant un nom', 'Devant un nom, c’est un déterminant : leur chien (un seul chien à eux), leurs chiens (plusieurs). Il s’accorde avec le nom.'),
      H('quel ou qu’elle', 'Quel s’accorde avec le nom qui suit : quel jour, quelle heure, quels livres, quelles fleurs. Qu’elle = que + elle : on peut dire qu’il à la place (je pense qu’elle viendra → qu’il viendra).'),
    ],
    H('Pour aller plus loin', 'Leur vient du latin « illorum », qui voulait dire « d’eux ». Au Moyen Âge, il ne prenait jamais de s, même devant un nom pluriel !')
  );
  L('FG3',
    [H('Quatre façons de parler', 'Informer, demander, s’exclamer, ordonner : à chaque intention, son type de phrase.'), H('Oui ou non ?', '« Je mange » ou « je ne mange pas » : la forme d’une phrase dit si l’on affirme ou si l’on nie.')],
    [
      H('Les quatre types', 'Déclarative : elle informe (point). Interrogative : elle pose une question (?). Exclamative : elle exprime une émotion (!). Impérative : elle donne un ordre ou un conseil, sans sujet (Range ta chambre.).'),
      H('Deux formes', 'Affirmative : Je mange. Négative : Je ne mange pas. La négation a deux mots autour du verbe : ne… pas, ne… jamais, ne… plus, ne… rien.'),
      H('Bien écrire la négation', 'N’oublie jamais le « ne » à l’écrit : on dit souvent « j’aime pas », mais on écrit « je n’aime pas ». Devant une voyelle, ne devient n’.'),
    ],
    H('Pour aller plus loin', 'Une phrase peut combiner type et forme : « Ne cours pas ! » est impérative et négative. « N’es-tu pas content ? » est interrogative et négative.')
  );
  L('FG4',
    [H('Le verbe a besoin d’aide', '« Léa mange. » Elle mange quoi ? Le complément du verbe répond à cette question.'), H('Direct ou indirect ?', '« Je regarde la lune. » « Je pense à la lune. » Quelle différence entre les deux ?')],
    [
      H('Le COD', 'Le complément d’objet direct suit le verbe sans petit mot. On le trouve avec « qui ? » ou « quoi ? » : Léa mange quoi ? une pomme.'),
      H('Le COI', 'Le complément d’objet indirect est relié au verbe par un petit mot : à, de, au, aux, du. On le trouve avec « à qui ? à quoi ? de qui ? de quoi ? » : Hugo pense à quoi ? à ses vacances.'),
      H('On ne le déplace pas', 'Le COD et le COI font partie du groupe verbal : on ne peut pas les déplacer en début de phrase.'),
    ],
    H('Pour aller plus loin', 'Certains verbes ont deux compléments : « Je donne un os (COD) au chien (COI). » On parle alors de COS, complément d’objet second.')
  );
  L('FG5',
    [H('Où ? Quand ? Comment ?', '« Le chat dort. » Où ? Quand ? Comment ? Les compléments circonstanciels racontent les circonstances.'), H('Les compléments qui bougent', 'Certains groupes peuvent changer de place ou disparaître sans que la phrase perde son sens. Lesquels ?')],
    [
      H('Lieu, temps, manière', 'Lieu : où ? (dans la cour). Temps : quand ? (chaque matin). Manière : comment ? (lentement, avec joie).'),
      H('Cause', 'Au CM2, on ajoute la cause : pourquoi ? (à cause de sa fièvre, parce qu’il a neigé, grâce à ton aide).'),
      H('Le test', 'Un complément circonstanciel peut être déplacé (Chaque matin, je bois du lait → Je bois du lait chaque matin) ou supprimé (Je bois du lait).'),
    ],
    H('Pour aller plus loin', 'Il en existe d’autres : le but (pour gagner), le moyen (en bus), l’accompagnement (avec ses amis)… Tu les verras au collège !')
  );
  L('FG7',
    [H('Le chat, le chat, le chat…', '« Léa a un chat. Le chat est roux. Léa caresse le chat. » Pas très joli ! Comment éviter la répétition ?'), H('De petits remplaçants', 'Il, elle, le, la, lui, leur… Les pronoms prennent la place des noms.')],
    [
      H('Les pronoms sujets', 'je, tu, il, elle, on, nous, vous, ils, elles. Les filles chantent → Elles chantent. Tom et moi → Nous.'),
      H('Les pronoms compléments', 'le, la, l’, les remplacent un COD : je regarde la lune → je la regarde. Lui, leur remplacent un COI avec « à » : je parle à Léa → je lui parle.'),
      H('Leur place', 'Les pronoms compléments se placent devant le verbe : je la regarde, il leur donne un os. Pas : je regarde la !'),
    ],
    H('Pour aller plus loin', 'Les pronoms « en » et « y » remplacent un groupe avec « de » ou « à » : j’achète des fraises → j’en achète ; je vais à Paris → j’y vais.')
  );
  L('FG6',
    [H('Être ou faire ?', '« Léa devient pilote » et « Léa regarde le pilote » : le pilote est-il Léa dans les deux phrases ?'), H('Les verbes d’état', 'Être, sembler, devenir, paraître, rester : ces verbes ne décrivent pas une action.')],
    [
      H('Les verbes d’état', 'Être, devenir, sembler, paraître, rester, avoir l’air. Ils relient le sujet à une qualité. Test : on peut les remplacer par « être ».'),
      H('L’attribut du sujet', 'C’est le mot ou le groupe qui donne une qualité au sujet après un verbe d’état : Le ciel devient gris. Gris = le ciel.'),
      H('Il s’accorde', 'L’attribut s’accorde avec le sujet, comme un adjectif : Les élèves restent calmes. Ces chaussures sont neuves.'),
    ],
    H('Pour aller plus loin', 'Attention au piège : « Tom est dans le jardin » : « dans le jardin » n’est pas un attribut, c’est un complément de lieu !')
  );
  L('FG8',
    [H('Combien de verbes ?', '« Le soleil brille, les oiseaux chantent. » Une phrase, mais deux verbes conjugués !'), H('Des phrases en morceaux', 'Chaque verbe conjugué forme une proposition. Comment sont-elles collées ensemble ?')],
    [
      H('Simple ou complexe', 'Une phrase simple a un seul verbe conjugué. Une phrase complexe en a plusieurs. Attention : un infinitif (manger) ne compte pas, et « avons mangé » est un seul verbe.'),
      H('Juxtaposées ou coordonnées', 'Juxtaposées : séparées par une virgule ou un point-virgule (Il pleut, je reste). Coordonnées : reliées par mais, ou, et, donc, or, ni, car.'),
      H('Subordonnée', 'Une proposition peut dépendre d’une autre, introduite par que, qui, quand… : Je pense que tu as raison. Quand il neige, nous jouons.'),
    ],
    H('Pour aller plus loin', 'Pour retenir les conjonctions de coordination : « Mais où est donc Ornicar ? » (mais, ou, et, donc, or, ni, car).')
  );
  L('FC7',
    [H('Avant le passé', '« Quand nous sommes arrivés, le film avait commencé. » Le film a commencé encore avant notre arrivée !'), H('Le cousin du passé composé', 'Il ressemble beaucoup au passé composé… avec un auxiliaire à l’imparfait.')],
    [
      H('À quoi sert-il ?', 'Il raconte une action passée qui a eu lieu avant une autre action passée : Il avait fini ses devoirs quand sa mère est rentrée.'),
      H('Comment le former ?', 'Auxiliaire avoir ou être à l’imparfait + participe passé : j’avais fini, tu avais pris, il était parti, nous étions arrivés.'),
      H('Avec être', 'Comme au passé composé, le participe s’accorde avec le sujet quand l’auxiliaire est être : elles étaient parties.'),
    ],
    H('Pour aller plus loin', '« Plus-que-parfait » veut dire « plus que terminé » : en grammaire, « parfait » signifie « achevé ». L’action est encore plus loin dans le passé.')
  );
  L('FL3',
    [H('Il était une fois…', 'Ces trois mots suffisent à savoir quel genre d’histoire commence. Lequel ?'), H('Lire, dire, jouer', 'Un poème se dit, une pièce de théâtre se joue, une fable donne une leçon. Chaque genre a ses règles.')],
    [
      H('Le conte', 'Il commence souvent par « Il était une fois ». On y trouve de la magie, des fées, des ogres, des princesses. Charles Perrault et les frères Grimm en ont écrit beaucoup.'),
      H('La fable', 'Une courte histoire, souvent avec des animaux qui parlent, qui se termine par une leçon : la morale. Jean de La Fontaine est le plus célèbre.'),
      H('Le poème et le théâtre', 'Le poème est écrit en vers, souvent avec des rimes. Au théâtre, on lit le nom du personnage puis ses paroles (les répliques) ; les didascalies disent comment jouer.'),
    ],
    H('Pour aller plus loin', 'La Fontaine a repris beaucoup d’histoires d’Ésope, un Grec qui a vécu il y a 2 600 ans. Le lièvre et la tortue faisaient déjà la course dans l’Antiquité !')
  );
  L('FE1',
    [H('Mangeons les enfants', '« Mangeons, les enfants ! » et « Mangeons les enfants ! » Une virgule peut sauver des vies !'), H('Le point final', 'Point, point d’interrogation ou point d’exclamation : la fin d’une phrase dit comment la lire.')],
    [
      H('Majuscule et point', 'Une phrase commence par une majuscule et finit par un point (. ? ! ou …). Les noms propres ont aussi une majuscule : Paul, Lyon, la France.'),
      H('Les trois points', 'Le point termine une information. Le point d’interrogation termine une question. Le point d’exclamation exprime une émotion ou un ordre.'),
      H('Virgule et dialogue', 'La virgule sépare les éléments d’une liste et marque une pause. Les deux-points annoncent des paroles ou une liste. Les guillemets « » et le tiret encadrent les paroles.'),
    ],
    H('Pour aller plus loin', 'Pendant longtemps, on écrivait sans ponctuation ni espaces entre les mots ! C’est au Moyen Âge que les moines ont commencé à ponctuer pour lire à voix haute plus facilement.')
  );
  L('FE2',
    [H('Le chat dort', 'Trois mots, ça marche. Mais quel chat ? Où ? Comment ? Enrichir une phrase, c’est aider le lecteur à imaginer.'), H('Une tarte… aux pommes !', 'Certains groupes précisent un nom. Comment s’appellent-ils ?')],
    [
      H('L’adjectif', 'Il se place près du nom et dit comment il est : un petit chat, une tempête terrible. Il s’accorde avec le nom.'),
      H('Le complément du nom', 'Il est relié au nom par un petit mot (de, à, en, aux) : une tarte aux pommes, un pull en laine, le vélo de Tom.'),
      H('D’autres ajouts', 'On peut aussi ajouter des compléments circonstanciels (où, quand, comment) : Le petit chat roux dort sur le canapé du salon.'),
    ],
    H('Pour aller plus loin', 'Au CM2, on découvre aussi la proposition relative : « le chat qui dort sur le canapé ». Elle enrichit le nom avec une petite phrase.')
  );
})(typeof window !== 'undefined' ? window : globalThis);
