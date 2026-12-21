/* Module EMC (enseignement moral et civique), du CE2 au CM2 : respecter autrui, symboles et valeurs de la République, sécurité routière, droits de l'enfant, commune, démocratie, citoyen numérique, Europe et monde. */
(function (g) {
  const A = g.A;
  const { R, pick, shuffle } = A;
  const { subject, qcm, pickFact, trueFalse, sortQ, oddQ, num, mix, L, H, V, T, fp } = A.MAT;

  const domains = [
    { id: 'R', name: 'Vivre ensemble', color: '--geo' },
    { id: 'V', name: 'Les valeurs de la République', color: '--mes' },
    { id: 'C', name: 'Devenir citoyen', color: '--calc' },
  ];
  const notions = [
    { code: 'MC1', domain: 'R', title: 'Respecter les autres et les règles', short: 'Respect et règles', level: 'CE2', prereq: [] },
    { code: 'MC2', domain: 'V', title: 'Les symboles de la République', short: 'Les symboles', level: 'CE2', prereq: [] },
    { code: 'MC3', domain: 'R', title: 'Piéton et cycliste : les panneaux et la sécurité', short: 'Sécurité routière', level: 'CE2', prereq: [] },
    { code: 'MC4', domain: 'V', title: 'Les droits de l’enfant et l’égalité', short: 'Droits de l’enfant', level: 'CM1', prereq: ['MC1'] },
    { code: 'MC5', domain: 'C', title: 'La commune, le maire et les services publics', short: 'La commune', level: 'CM1', prereq: ['MC2'] },
    { code: 'MC6', domain: 'C', title: 'La démocratie : voter, faire la loi', short: 'La démocratie', level: 'CM2', prereq: ['MC5'] },
    { code: 'MC7', domain: 'R', title: 'Internet et les écrans : bien se protéger', short: 'Citoyen numérique', level: 'CM2', prereq: ['MC1'] },
    { code: 'MC8', domain: 'V', title: 'La France, l’Europe et le monde', short: 'Europe et monde', level: 'CM2', prereq: ['MC2'] },
  ];
  const upcoming = {
    R: ['Gérer un conflit sans violence', 'Les gestes de premiers secours'],
    V: ['Le développement durable au quotidien', 'Les grandes dates de la mémoire (11 novembre, 8 mai)'],
    C: ['La justice et les tribunaux', 'S’engager : associations et bénévoles'],
  };
  subject('emc', 'EMC', { domains, notions, upcoming, tint: { bg: '#2f5fb3', sh: '#1f3f7a' } });

  const st = (p, c) => ((p.notions || {})[c] || {}).stars || 0;
  A.BADGES_EXTRA = (A.BADGES_EXTRA || []).concat([
    { id: 'pieton-malin', name: 'Piéton malin', desc: 'Sécurité routière à 3 étoiles', test: (p) => st(p, 'MC3') >= 3 },
    { id: 'petit-citoyen', name: 'Petit citoyen', desc: 'Symboles, commune et démocratie réussis', test: (p) => st(p, 'MC2') >= 1 && st(p, 'MC5') >= 1 && st(p, 'MC6') >= 1 },
  ]);

  /* ===================== MC1 : respecter les autres et les règles ===================== */
  const MC1_FACTS = [
    ['Un camarade fait tomber sa trousse et tout s’éparpille. Que fais-tu ?', 'je l’aide à ramasser', ['je ris avec les autres', 'je marche dessus', 'je fais semblant de ne pas voir'], 'Aider quelqu’un en difficulté, c’est la solidarité. Ça ne coûte rien et ça fait du bien à tout le monde.'],
    ['Deux élèves se disputent le même ballon. Quelle est la meilleure solution ?', 'en parler calmement et trouver un accord, ou demander à un adulte', ['le plus fort le garde', 'se taper dessus', 'le jeter sur le toit'], 'Un conflit se règle par la parole, jamais par la violence. Si on n’y arrive pas, on demande de l’aide à un adulte.'],
    ['Un élève est toujours mis à l’écart et on se moque de lui tous les jours. Comment ça s’appelle ?', 'du harcèlement', ['un jeu', 'une blague', 'de la politesse'], 'Quand les moqueries ou les mises à l’écart se répètent, c’est du harcèlement. Il faut en parler à un adulte, même si on est seulement témoin.'],
    ['Tu es témoin de harcèlement à l’école. Que dois-tu faire ?', 'en parler à un adulte de confiance', ['ne rien dire, ce ne sont pas mes affaires', 'me moquer aussi', 'filmer la scène'], 'Le témoin peut tout changer : en parlant à un adulte (maîtresse, parent, surveillant), il aide la victime.'],
    ['À quoi servent les règles de la classe ?', 'à bien vivre et travailler ensemble', ['à punir les élèves', 'à faire plaisir à la maîtresse', 'à rien'], 'Les règles protègent chacun et permettent d’apprendre dans le calme. Elles sont les mêmes pour tous.'],
    ['Quel mot magique dit-on quand on demande quelque chose ?', 's’il te plaît', ['merci', 'au revoir', 'pardon'], 'On dit « s’il te plaît » pour demander, « merci » pour remercier, « pardon » pour s’excuser.'],
    ['Tu as bousculé quelqu’un sans le faire exprès. Que dis-tu ?', 'pardon, excuse-moi', ['c’est ta faute', 'rien du tout', 'bravo'], 'S’excuser montre qu’on respecte l’autre, même quand on ne l’a pas fait exprès.'],
    ['Qu’est-ce que le règlement intérieur de l’école ?', 'les règles que tout le monde doit respecter à l’école', ['la liste des menus de la cantine', 'le programme de maths', 'le carnet de notes'], 'Le règlement intérieur fixe les droits et les devoirs des élèves, et ce qui se passe si on ne les respecte pas.'],
    ['Que veut dire « respecter quelqu’un » ?', 'le traiter avec politesse et ne pas lui faire de mal', ['faire tout ce qu’il dit', 'avoir peur de lui', 'ne jamais lui parler'], 'Respecter, c’est accepter que l’autre soit différent, l’écouter et ne pas lui faire de mal, ni par des gestes ni par des mots.'],
    ['Un nouvel élève arrive et ne connaît personne. Que peux-tu faire ?', 'lui proposer de jouer avec moi', ['l’ignorer', 'lui cacher son cartable', 'lui dire de repartir'], 'Accueillir quelqu’un, c’est l’aider à trouver sa place. Toi aussi, tu aimerais qu’on le fasse pour toi.'],
    ['À quoi sert le conseil d’élèves (ou conseil de classe) ?', 'à discuter ensemble des problèmes et proposer des idées', ['à punir les mauvais élèves', 'à choisir le menu de la cantine', 'à noter la maîtresse'], 'Au conseil, chacun lève la main, écoute les autres et donne son avis. On cherche ensemble des solutions.'],
    ['Que fait un délégué de classe ?', 'il représente les élèves et porte leurs idées', ['il commande les autres', 'il distribue les punitions', 'il fait les devoirs des autres'], 'Le délégué est élu par la classe. Il parle au nom des élèves, par exemple au conseil d’école.'],
  ];
  const MC1_TF = [
    ['Les insultes, c’est aussi de la violence.', true, 'Les mots peuvent blesser autant que les coups. La violence verbale est interdite.'],
    ['Si c’est pour rire, on a le droit de se moquer de quelqu’un tous les jours.', false, 'Se moquer sans arrêt de quelqu’un, même « pour rire », c’est du harcèlement.'],
    ['Les règles de l’école sont les mêmes pour tous les élèves.', true, 'C’est l’égalité : la même règle s’applique à chacun.'],
    ['Quand quelqu’un parle, on attend son tour pour parler.', true, 'Écouter l’autre jusqu’au bout, c’est le respecter.'],
    ['On peut prendre les affaires d’un camarade sans lui demander.', false, 'Il faut toujours demander : ses affaires lui appartiennent.'],
    ['Un témoin de harcèlement peut aider en parlant à un adulte.', true, 'Les témoins jouent un grand rôle : en parlant, ils protègent la victime.'],
    ['Être différent (taille, accent, couleur de peau…) est une raison de se moquer.', false, 'Nous sommes tous différents, et tous égaux en dignité. Se moquer d’une différence, c’est de la discrimination.'],
  ];
  const MC1_KIND = {
    'respectueux': ['dire bonjour', 'attendre son tour', 'prêter sa gomme', 'écouter celui qui parle', 'aider un camarade', 'ranger le matériel commun'],
    'irrespectueux': ['couper la parole', 'insulter', 'bousculer exprès', 'se moquer d’un camarade', 'casser le matériel', 'mettre quelqu’un à l’écart'],
  };
  A.GEN.MC1 = {
    main(tier) {
      return mix([
        [3, () => pickFact('MC1', 'f', tier === 1 ? MC1_FACTS.slice(0, 7) : MC1_FACTS)],
        [2, () => trueFalse('MC1', 'vf', MC1_TF)],
        [tier >= 2 ? 2 : 1, () => sortQ('MC1', 'kind', MC1_KIND, (x) => `« ${x} » : est-ce un comportement…`, (x, c) => `« ${x} », c’est ${c}.`, 'Demande-toi : est-ce que j’aimerais qu’on me fasse ça ?', { n: 2, keepOrder: true })],
      ]);
    },
    defi: () => mix([[3, () => pickFact('MC1', 'f', MC1_FACTS.slice(6))], [1, () => oddQ('MC1', 'odd', MC1_KIND, (c) => `Trois de ces comportements sont ${c}. Lequel ne l’est pas ?`)]]),
  };

  /* ===================== MC2 : les symboles de la République ===================== */
  const flagSVG = (o = {}) => `<svg viewBox="0 0 240 160" role="img" aria-label="Drapeau" style="max-width:240px"><rect x="20" y="5" width="6" height="150" fill="#7a6a58"/><rect x="26" y="10" width="64" height="90" fill="${o.c ? o.c[0] : '#1f4fa8'}" stroke="#bbb"/><rect x="90" y="10" width="64" height="90" fill="${o.c ? o.c[1] : '#fff'}" stroke="#ccc"/><rect x="154" y="10" width="64" height="90" fill="${o.c ? o.c[2] : '#e03a3e'}" stroke="#bbb"/>${o.q ? [58, 122, 186].map((x) => T(x, 64, '?', { s: 34, c: '#9aa' })).join('') +  T(122, 140, 'Le mât est à gauche', { s: 14, w: 700 }) : ''}</svg>`;
  const SYMBOLS = [
    ['Liberté, Égalité, Fraternité', 'la devise de la République'],
    ['la Marseillaise', 'l’hymne national'],
    ['le drapeau bleu, blanc, rouge', 'l’emblème de la France'],
    ['Marianne', 'la figure qui représente la République'],
    ['le 14 juillet', 'la fête nationale'],
  ];
  function symbolQ() {
    const i = R(0, SYMBOLS.length - 1);
    const rev = A.chance(0.5);
    const [s, m] = SYMBOLS[i];
    if (rev) return qcm('MC2', 'sym-r' + i, `Quel est ${m} ?`, s, SYMBOLS.map((x) => x[0]), `${m.charAt(0).toUpperCase() + m.slice(1)}, c’est ${s}.`, 'Les symboles : une devise, un hymne, un drapeau, Marianne et une fête nationale.');
    return qcm('MC2', 'sym' + i, `Que représente ${s} ?`, m, SYMBOLS.map((x) => x[1]), `${s.charAt(0).toUpperCase() + s.slice(1)}, c’est ${m}.`, 'Les symboles : une devise, un hymne, un drapeau, Marianne et une fête nationale.');
  }
  const ORDERS = ['bleu, blanc, rouge', 'rouge, blanc, bleu', 'blanc, bleu, rouge', 'bleu, rouge, blanc'];
  const flagQ = () => qcm('MC2', 'drapeau', 'Dans quel ordre sont les couleurs du drapeau français, en partant du mât ?', ORDERS[0], ORDERS, 'Le drapeau est bleu, blanc, rouge : le bleu est toujours du côté du mât.', 'Pense au ciel bleu en haut du mât… et récite « bleu, blanc, rouge ».', { visual: flagSVG({ c: ['#fff', '#fff', '#fff'], q: true }) });
  const MC2_FACTS = [
    ['Quelle est la devise de la République française ?', 'Liberté, Égalité, Fraternité', ['Un pour tous, tous pour un', 'Travail, Famille, Patrie', 'Paix et Amour'], 'La devise « Liberté, Égalité, Fraternité » est écrite sur la façade des mairies et des écoles.'],
    ['Comment s’appelle l’hymne national français ?', 'la Marseillaise', ['la Parisienne', 'l’Ode à la joie', 'Frère Jacques'], 'La Marseillaise a été écrite en 1792 par Rouget de Lisle. Elle est devenue l’hymne national.'],
    ['Quand a lieu la fête nationale française ?', 'le 14 juillet', ['le 1er janvier', 'le 11 novembre', 'le 25 décembre'], 'Le 14 juillet rappelle la prise de la Bastille en 1789 et la fête de la Fédération en 1790. Il y a un défilé et des feux d’artifice.'],
    ['Qui est Marianne ?', 'une femme qui représente la République', ['une reine de France', 'la femme du président', 'une chanteuse célèbre'], 'Marianne porte souvent un bonnet phrygien, symbole de liberté. Son buste est dans toutes les mairies et elle est sur les timbres.'],
    ['Sur quels bâtiments la devise est-elle souvent écrite ?', 'les mairies et les écoles', ['les supermarchés', 'les maisons', 'les églises'], 'On la voit au fronton des mairies et des écoles publiques : ce sont des bâtiments de la République.'],
    ['Que porte Marianne sur la tête ?', 'un bonnet phrygien', ['une couronne', 'un casque', 'un chapeau de paille'], 'Le bonnet phrygien, rouge, était porté pendant la Révolution. Il symbolise la liberté.'],
    ['Que rappelle le mot « Égalité » ?', 'tous les citoyens ont les mêmes droits et les mêmes devoirs', ['tout le monde a la même taille', 'tout le monde gagne autant', 'tout le monde pense pareil'], 'Égalité devant la loi : la même loi s’applique à tous, quels que soient l’origine, la religion ou le sexe.'],
    ['Que veut dire « Fraternité » ?', 'être solidaires, s’entraider comme des frères et sœurs', ['avoir beaucoup de frères', 'ne jamais se disputer', 'habiter ensemble'], 'La fraternité, c’est la solidarité entre tous les citoyens, par exemple en aidant les plus fragiles.'],
    ['Quel animal est un symbole populaire de la France ?', 'le coq', ['le lion', 'l’aigle', 'l’ours'], 'Le coq gaulois n’est pas un symbole officiel, mais on le voit sur les maillots des sportifs français.'],
    ['Qu’est-ce que la laïcité ?', 'l’État ne favorise aucune religion et chacun est libre de croire ou de ne pas croire', ['tout le monde doit avoir la même religion', 'les religions sont interdites', 'on doit prier à l’école'], 'Depuis la loi de 1905, l’État est séparé des religions. À l’école publique, on respecte les croyances de chacun.'],
    ['En quelle année la Marseillaise a-t-elle été écrite ?', '1792', ['1515', '1900', '1968'], 'Rouget de Lisle l’a écrite à Strasbourg en 1792. Des soldats venus de Marseille l’ont chantée en arrivant à Paris.'],
  ];
  A.GEN.MC2 = {
    main(tier) {
      return mix([
        [3, symbolQ],
        [1, flagQ],
        [3, () => pickFact('MC2', 'f', tier === 1 ? MC2_FACTS.slice(0, 6) : MC2_FACTS)],
      ]);
    },
    defi: () => mix([[3, () => pickFact('MC2', 'f', MC2_FACTS.slice(5))], [1, symbolQ]]),
  };

  /* ===================== MC3 : sécurité routière ===================== */
  const bike = (c) => `<g fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><circle cx="42" cy="74" r="13"/><circle cx="80" cy="74" r="13"/><path d="M42 74 L56 52 L74 52 L80 74 M56 52 L62 74 L74 52 M52 46 h10 M70 44 l4 8"/></g>`;
  const walker = (c, x = 60, s = 1) => `<g transform="translate(${x} 60) scale(${s}) translate(-60 -60)" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><circle cx="62" cy="30" r="6" fill="${c}"/><path d="M60 42 L56 64 L46 86 M56 64 L68 86 M60 46 L48 58 M60 46 L72 56"/></g>`;
  const SIGNS = {
    stop: { meaning: 'arrêt obligatoire : je m’arrête complètement', fam: 'obligation', svg: '<polygon points="38,8 82,8 112,38 112,82 82,112 38,112 8,82 8,38" fill="#d9262c" stroke="#fff" stroke-width="4"/><text x="60" y="71" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="30" fill="#fff">STOP</text>' },
    cedez: { meaning: 'cédez le passage : je laisse passer les autres', fam: 'danger', svg: '<polygon points="8,14 112,14 60,108" fill="#fff" stroke="#d9262c" stroke-width="10" stroke-linejoin="round"/>' },
    sens: { meaning: 'sens interdit : on ne doit pas entrer dans cette rue', fam: 'interdiction', svg: '<circle cx="60" cy="60" r="52" fill="#d9262c"/><rect x="22" y="50" width="76" height="20" fill="#fff"/>' },
    novelo: { meaning: 'interdit aux vélos', fam: 'interdiction', svg: `<circle cx="60" cy="60" r="50" fill="#fff" stroke="#d9262c" stroke-width="10"/><g transform="translate(-1 -4)">${bike('#1a1a1a')}</g>` },
    nopieton: { meaning: 'interdit aux piétons', fam: 'interdiction', svg: `<circle cx="60" cy="60" r="50" fill="#fff" stroke="#d9262c" stroke-width="10"/>${walker('#1a1a1a')}` },
    piste: { meaning: 'piste cyclable obligatoire pour les vélos', fam: 'obligation', svg: `<circle cx="60" cy="60" r="52" fill="#1f5fbf"/><g transform="translate(-1 -4)">${bike('#fff')}</g>` },
    passage: { meaning: 'ici, un passage pour piétons', fam: 'indication', svg: `<rect x="8" y="8" width="104" height="104" rx="8" fill="#1f5fbf"/><polygon points="60,16 104,100 16,100" fill="#fff"/><g fill="#1a1a1a"><rect x="30" y="92" width="10" height="5"/><rect x="46" y="92" width="10" height="5"/><rect x="62" y="92" width="10" height="5"/><rect x="78" y="92" width="10" height="5"/></g>${walker('#1a1a1a', 60, 0.62).replace('translate(60 60)', 'translate(60 68)')}` },
    dpieton: { meaning: 'attention : passage pour piétons', fam: 'danger', svg: `<polygon points="60,10 112,104 8,104" fill="#fff" stroke="#d9262c" stroke-width="10" stroke-linejoin="round"/>${walker('#1a1a1a', 60, 0.6).replace('translate(60 60)', 'translate(60 70)')}` },
    denfants: { meaning: 'attention : des enfants (école, sortie de jeux)', fam: 'danger', svg: `<polygon points="60,10 112,104 8,104" fill="#fff" stroke="#d9262c" stroke-width="10" stroke-linejoin="round"/>${walker('#1a1a1a', 50, 0.55).replace('translate(50 60)', 'translate(50 72)')}${walker('#1a1a1a', 70, 0.45).replace('translate(70 60)', 'translate(70 76)')}` },
    danger: { meaning: 'attention : un danger', fam: 'danger', svg: '<polygon points="60,10 112,104 8,104" fill="#fff" stroke="#d9262c" stroke-width="10" stroke-linejoin="round"/><rect x="55" y="40" width="10" height="34" rx="4" fill="#1a1a1a"/><circle cx="60" cy="86" r="6" fill="#1a1a1a"/>' },
  };
  const signSVG = (k) => `<svg viewBox="0 0 120 120" role="img" aria-label="Panneau" style="max-width:150px">${SIGNS[k].svg}</svg>`;
  const FAMS = { danger: 'un triangle bordé de rouge', interdiction: 'un rond bordé de rouge', obligation: 'un rond bleu', indication: 'un carré bleu' };
  function signQ(keys) {
    const k = pick(keys || Object.keys(SIGNS));
    return qcm('MC3', 'pan-' + k, 'Que veut dire ce panneau ?', SIGNS[k].meaning, Object.keys(SIGNS).filter((x) => SIGNS[x].fam !== SIGNS[k].fam || A.chance(0.3)).map((x) => SIGNS[x].meaning), `Ce panneau veut dire : ${SIGNS[k].meaning}.`, 'Regarde d’abord la forme et la couleur : triangle = danger, rond rouge = interdit, rond bleu = obligation, carré bleu = indication.', { visual: signSVG(k) });
  }
  function famQ() {
    const k = pick(['sens', 'novelo', 'nopieton', 'piste', 'passage', 'dpieton', 'denfants', 'danger']);
    const f = SIGNS[k].fam;
    return qcm('MC3', 'fam-' + k, 'À quelle famille appartient ce panneau ?', `un panneau ${f === 'danger' ? 'de danger' : f === 'interdiction' ? 'd’interdiction' : f === 'obligation' ? 'd’obligation' : 'd’indication'}`, ['un panneau de danger', 'un panneau d’interdiction', 'un panneau d’obligation', 'un panneau d’indication'], `C’est ${FAMS[f]} : un panneau ${f === 'danger' ? 'de danger' : f === 'interdiction' ? 'd’interdiction' : f === 'obligation' ? 'd’obligation' : 'd’indication'}.`, 'Triangle = danger, rond rouge = interdit, rond bleu = obligation, carré bleu = indication.', { visual: signSVG(k), keepOrder: ['un panneau de danger', 'un panneau d’interdiction', 'un panneau d’obligation', 'un panneau d’indication'] });
  }
  const MC3_FACTS = [
    ['Où dois-tu traverser la rue ?', 'sur le passage pour piétons', ['entre deux voitures garées', 'dans un virage', 'n’importe où si je cours vite'], 'On traverse sur le passage pour piétons, après avoir regardé à gauche, à droite, puis encore à gauche.'],
    ['Le bonhomme du feu pour piétons est rouge. Que fais-tu ?', 'j’attends sur le trottoir', ['je traverse en courant', 'je traverse si aucune voiture ne passe', 'je ferme les yeux'], 'Bonhomme rouge : on attend. Bonhomme vert : on peut traverser, en regardant quand même s’il n’y a pas de danger.'],
    ['Jusqu’à quel âge le casque est-il obligatoire à vélo ?', 'jusqu’à 12 ans', ['jusqu’à 5 ans', 'il n’est jamais obligatoire', 'seulement pour les adultes'], 'En France, le casque attaché est obligatoire à vélo pour les moins de 12 ans, qu’ils pédalent ou soient passagers. Il reste conseillé à tout âge.'],
    ['Que dois-tu porter la nuit pour être bien vu à vélo ?', 'un gilet ou des bandes réfléchissantes', ['des vêtements noirs', 'des lunettes de soleil', 'rien de spécial'], 'Le gilet réfléchissant renvoie la lumière des phares : les conducteurs te voient de loin.'],
    ['Avant de traverser, de quel côté regardes-tu ?', 'à gauche, à droite, puis encore à gauche', ['seulement devant moi', 'seulement à droite', 'je ne regarde pas'], 'En France on roule à droite : les voitures les plus proches arrivent de ta gauche. On regarde donc à gauche, à droite, puis à gauche.'],
    ['Que doit avoir un vélo pour rouler en sécurité ?', 'deux freins, une sonnette et des lumières', ['un panier et des autocollants', 'un porte-bagages', 'des roues de couleur'], 'Un vélo doit avoir deux freins, une sonnette, un éclairage (blanc ou jaune devant, rouge derrière) et des catadioptres.'],
    ['Dans la voiture, où doit s’asseoir un enfant de moins de 10 ans ?', 'à l’arrière, attaché, avec un siège ou un rehausseur adapté', ['devant, à côté du conducteur', 'debout entre les sièges', 'dans le coffre'], 'Avant 10 ans, sauf exception, on voyage à l’arrière, toujours attaché, avec un siège adapté à sa taille.'],
    ['Que veut dire un feu orange pour les voitures ?', 'il faut s’arrêter, sauf si c’est trop dangereux de freiner', ['il faut accélérer', 'on peut passer tranquillement', 'le feu est en panne'], 'Orange : on s’arrête. Le conducteur ne passe que s’il est trop près pour freiner sans danger.'],
    ['Un ballon roule sur la route. Que fais-tu ?', 'je ne cours pas après : je demande à un adulte', ['je cours le chercher tout de suite', 'je plonge pour l’attraper', 'je traverse sans regarder'], 'Beaucoup d’accidents arrivent quand un enfant court après un ballon. On s’arrête et on regarde, ou on demande de l’aide.'],
    ['Sur le trottoir, où vaut-il mieux marcher ?', 'loin du bord de la route', ['sur la bordure', 'sur la route', 'en reculant'], 'On marche du côté des maisons, loin des voitures, et on tient la main d’un adulte quand on est petit.'],
  ];
  A.GEN.MC3 = {
    main(tier) {
      return mix([
        [4, () => signQ(tier === 1 ? ['stop', 'sens', 'passage', 'piste', 'novelo', 'dpieton'] : null)],
        [tier >= 2 ? 2 : 1, famQ],
        [3, () => pickFact('MC3', 'f', tier === 1 ? MC3_FACTS.slice(0, 6) : MC3_FACTS)],
      ]);
    },
    defi: () => mix([[2, famQ], [2, () => signQ()], [2, () => pickFact('MC3', 'f', MC3_FACTS.slice(4))]]),
  };

  /* ===================== MC4 : droits de l'enfant et égalité ===================== */
  const MC4_FACTS = [
    ['Quel texte protège les droits de tous les enfants du monde ?', 'la Convention internationale des droits de l’enfant', ['le règlement de la cantine', 'le Code de la route', 'la Déclaration d’indépendance'], 'Adoptée par l’ONU le 20 novembre 1989, elle a été signée par presque tous les pays du monde.'],
    ['Jusqu’à quel âge est-on un enfant pour la Convention des droits de l’enfant ?', 'jusqu’à 18 ans', ['jusqu’à 10 ans', 'jusqu’à 12 ans', 'jusqu’à 21 ans'], 'Pour la Convention, toute personne de moins de 18 ans est un enfant et a droit à une protection particulière.'],
    ['Quel jour fête-t-on les droits de l’enfant ?', 'le 20 novembre', ['le 14 juillet', 'le 1er mai', 'le 8 mars'], 'Le 20 novembre, jour de l’adoption de la Convention en 1989, est la Journée internationale des droits de l’enfant.'],
    ['Quel numéro gratuit appeler si un enfant est en danger ou maltraité ?', 'le 119', ['le 12', 'le 36 15', 'le 100'], 'Le 119 « Allô enfance en danger » est gratuit, jour et nuit, et n’apparaît pas sur les factures de téléphone.'],
    ['Lequel de ces droits est un droit de l’enfant ?', 'le droit d’aller à l’école', ['le droit de ne jamais se coucher', 'le droit de conduire', 'le droit de voter'], 'Tous les enfants ont droit à l’éducation, à la santé, à un nom, à être protégés, à jouer et à donner leur avis.'],
    ['Qu’est-ce qu’une discrimination ?', 'traiter quelqu’un plus mal à cause de son origine, son sexe, sa religion ou son handicap', ['choisir son dessert', 'faire une erreur de calcul', 'jouer à un jeu de société'], 'La discrimination est interdite par la loi : tout le monde doit être traité de la même façon.'],
    ['« Le foot, c’est pour les garçons ; la danse, c’est pour les filles. » Qu’en penses-tu ?', 'c’est faux : filles et garçons peuvent faire les mêmes activités', ['c’est vrai, c’est la loi', 'c’est vrai seulement à l’école', 'c’est vrai le dimanche'], 'Ce sont des stéréotypes. Filles et garçons sont égaux et libres de choisir leurs activités et leurs métiers.'],
    ['À l’école, un enfant en fauteuil roulant doit pouvoir…', 'aller en classe et participer comme les autres', ['rester chez lui', 'regarder les autres jouer', 'aller dans une autre école sans amis'], 'L’école doit s’adapter (rampes, ascenseur, aide) : c’est l’inclusion des élèves en situation de handicap.'],
    ['Quel est un devoir de l’enfant, en échange de ses droits ?', 'respecter les autres et leurs droits', ['obéir à n’importe qui', 'travailler à l’usine', 'payer des impôts'], 'Avoir des droits implique de respecter ceux des autres : on n’a pas le droit de faire du mal à quelqu’un.'],
    ['Dans certains pays, des enfants ne vont pas à l’école car ils travaillent. Comment s’appelle ce problème ?', 'le travail des enfants', ['les vacances', 'le bénévolat', 'le sport'], 'Des millions d’enfants travaillent encore dans le monde. La Convention leur donne le droit d’être protégés et d’aller à l’école.'],
    ['Que dit l’article 1 de la Déclaration des droits de l’homme de 1789 ?', 'les hommes naissent et demeurent libres et égaux en droits', ['le roi a tous les pouvoirs', 'les enfants doivent travailler', 'chacun fait ce qu’il veut'], 'Cette phrase célèbre est la base de notre République : tous les êtres humains ont les mêmes droits.'],
  ];
  const MC4_TF = [
    ['Les filles et les garçons ont les mêmes droits.', true, 'L’égalité entre les filles et les garçons est inscrite dans la loi.'],
    ['Un enfant a le droit de donner son avis sur ce qui le concerne.', true, 'La Convention dit que l’enfant a le droit d’être entendu sur les décisions qui le concernent.'],
    ['Un enfant n’a pas le droit de jouer.', false, 'Le droit aux loisirs et au jeu est un vrai droit de la Convention (article 31).'],
    ['On peut refuser un enfant à la piscine à cause de sa couleur de peau.', false, 'C’est une discrimination, interdite et punie par la loi.'],
    ['Le 119 est un numéro payant.', false, 'Le 119 est gratuit, 24 heures sur 24, depuis n’importe quel téléphone.'],
  ];
  const RIGHTS = {
    'un droit de l’enfant': ['aller à l’école', 'être soigné', 'avoir un nom et une nationalité', 'jouer et se reposer', 'être protégé de la violence', 'donner son avis'],
    'pas un droit de l’enfant': ['conduire une voiture', 'voter aux élections', 'ne jamais aller à l’école', 'acheter ce qu’il veut', 'se coucher à minuit tous les soirs'],
  };
  A.GEN.MC4 = {
    main(tier) {
      return mix([
        [3, () => pickFact('MC4', 'f', tier === 1 ? MC4_FACTS.slice(0, 6) : MC4_FACTS)],
        [2, () => trueFalse('MC4', 'vf', MC4_TF)],
        [2, () => sortQ('MC4', 'droit', RIGHTS, (x) => `« ${x} » : est-ce un droit de l’enfant ?`, (x, c) => `« ${x} » : c’est ${c}.`, 'Les droits de l’enfant protègent sa santé, son éducation, sa sécurité et ses loisirs.', { n: 2, keepOrder: true })],
      ]);
    },
    defi: () => mix([[3, () => pickFact('MC4', 'f', MC4_FACTS.slice(5))], [1, () => trueFalse('MC4', 'vf', MC4_TF)]]),
  };

  /* ===================== MC5 : la commune ===================== */
  const WHO = {
    'la commune (le maire)': ['des écoles maternelles et élémentaires', 'des mariages et des actes de naissance', 'de la cantine de l’école primaire', 'de l’entretien des rues du village', 'de la bibliothèque municipale'],
    'le département': ['des collèges', 'des routes départementales', 'de l’aide aux personnes âgées'],
    'la région': ['des lycées', 'des trains régionaux (TER)'],
    'l’État': ['de l’armée', 'de la police nationale', 'des programmes scolaires', 'de la justice'],
  };
  function whoQ(tier) {
    const cats = tier === 1 ? { 'la commune (le maire)': WHO['la commune (le maire)'], 'l’État': WHO['l’État'] } : WHO;
    return sortQ('MC5', 'qui', cats, (x) => `Qui s’occupe ${x} ?`, (x, c) => `C’est ${c} qui s’occupe ${x}.`, 'Commune : école primaire et état civil. Département : collèges. Région : lycées. État : armée, police nationale, justice, programmes.', { keepOrder: true });
  }
  const MC5_FACTS = [
    ['Qui dirige la commune ?', 'le maire', ['le président de la République', 'le directeur d’école', 'le préfet'], 'Le maire est à la tête de la commune, avec le conseil municipal. Il travaille à la mairie.'],
    ['Pour combien d’années les conseillers municipaux sont-ils élus ?', '6 ans', ['1 an', '5 ans', '10 ans'], 'Les habitants élisent le conseil municipal pour 6 ans. Ensuite, les conseillers élisent le maire.'],
    ['Qui élit le maire ?', 'le conseil municipal', ['tous les Français', 'le président', 'les enfants de l’école'], 'Les électeurs de la commune élisent les conseillers municipaux, qui choisissent ensuite le maire parmi eux.'],
    ['Combien y a-t-il environ de communes en France ?', 'environ 35 000', ['environ 100', 'environ 1 000', 'environ 1 million'], 'La France compte environ 35 000 communes, des grandes villes comme Paris aux tout petits villages.'],
    ['Où va-t-on pour déclarer une naissance ou se marier ?', 'à la mairie', ['à la boulangerie', 'à la gare', 'à l’hôpital seulement'], 'La mairie tient l’état civil : naissances, mariages, décès. Le maire peut célébrer les mariages.'],
    ['Qu’est-ce qu’un service public ?', 'un service utile à tous, comme l’école, la poste ou les pompiers', ['un magasin privé', 'un jeu vidéo', 'une entreprise qui fait des bénéfices'], 'Les services publics sont au service de tous les habitants, de la même façon pour tout le monde.'],
    ['Avec quel argent la commune paie-t-elle l’école ou la piscine municipale ?', 'avec les impôts des habitants et l’argent de l’État', ['avec l’argent des enfants', 'avec l’argent du maire', 'c’est gratuit pour tout le monde, personne ne paie'], 'Les impôts locaux et l’aide de l’État financent les services de la commune.'],
    ['Qui représente l’État dans le département ?', 'le préfet', ['le maire', 'le pharmacien', 'le facteur'], 'Le préfet est nommé par le gouvernement pour représenter l’État dans chaque département.'],
    ['Qu’est-ce que le conseil municipal des enfants ?', 'des enfants élus qui proposent des projets pour la commune', ['une classe de maths', 'un club de foot', 'le goûter des enfants'], 'Dans beaucoup de communes, des élèves sont élus pour proposer des idées : jeux, propreté, sécurité…'],
  ];
  A.GEN.MC5 = {
    main(tier) {
      return mix([
        [3, () => whoQ(tier)],
        [4, () => pickFact('MC5', 'f', tier === 1 ? MC5_FACTS.slice(0, 6) : MC5_FACTS)],
      ]);
    },
    defi: () => mix([[2, () => whoQ(3)], [2, () => pickFact('MC5', 'f', MC5_FACTS.slice(3))]]),
  };

  /* ===================== MC6 : la démocratie ===================== */
  const NUMS = [
    ['Pour combien d’années élit-on le président de la République ?', 5, 'ans', 'Le président est élu au suffrage universel direct pour 5 ans : c’est le quinquennat.'],
    ['À partir de quel âge peut-on voter en France ?', 18, 'ans', 'On devient électeur à 18 ans, l’âge de la majorité.'],
    ['Combien y a-t-il de députés à l’Assemblée nationale ?', 577, 'députés', 'Les 577 députés sont élus pour 5 ans, chacun dans une circonscription.'],
    ['Pour combien d’années les députés sont-ils élus ?', 5, 'ans', 'Les députés sont élus pour 5 ans par tous les électeurs.'],
    ['Pour combien d’années les sénateurs sont-ils élus ?', 6, 'ans', 'Les sénateurs sont élus pour 6 ans par des « grands électeurs » (surtout des élus locaux).'],
    ['En quelle année les femmes ont-elles obtenu le droit de vote en France ?', 1944, '', 'Les femmes obtiennent le droit de vote en 1944 et votent pour la première fois en 1945.'],
  ];
  const numQ = (tier) => {
    const i = R(0, tier === 1 ? 1 : NUMS.length - 1);
    const [t, a, u, s] = NUMS[i];
    return num('MC6', 'n' + i, t, a, u, s, 'Repense aux nombres de la leçon : 5 ans, 18 ans, 577 députés…');
  };
  const POWERS = {
    'le Parlement (Assemblée et Sénat)': ['voter les lois', 'discuter et modifier les projets de loi', 'contrôler le gouvernement'],
    'le gouvernement': ['faire appliquer les lois', 'proposer des projets de loi', 'diriger les ministères'],
    'la justice (les juges)': ['juger ceux qui ne respectent pas la loi', 'régler les conflits entre personnes', 'punir les délits'],
  };
  const MC6_FACTS = [
    ['Que veut dire « démocratie » ?', 'le pouvoir appartient au peuple', ['le pouvoir appartient au roi', 'le pouvoir appartient à l’armée', 'il n’y a pas de règles'], 'Démocratie vient du grec : « demos » le peuple et « kratos » le pouvoir. Le peuple choisit ses représentants en votant.'],
    ['Qui vote les lois en France ?', 'le Parlement : l’Assemblée nationale et le Sénat', ['le maire', 'le président tout seul', 'les juges'], 'Les députés et les sénateurs discutent et votent les lois.'],
    ['Où se réunissent les députés ?', 'à l’Assemblée nationale, au palais Bourbon', ['à l’Élysée', 'à la tour Eiffel', 'au château de Versailles'], 'L’Assemblée nationale siège au palais Bourbon, à Paris. Le Sénat siège au palais du Luxembourg.'],
    ['Comment s’appelle le palais où habite et travaille le président ?', 'le palais de l’Élysée', ['le palais Bourbon', 'le Louvre', 'Matignon'], 'Le président travaille à l’Élysée. Le Premier ministre, lui, travaille à l’hôtel de Matignon.'],
    ['Qui nomme le Premier ministre ?', 'le président de la République', ['les maires', 'les enfants', 'le Sénat'], 'Le président nomme le Premier ministre, qui dirige le gouvernement avec les ministres.'],
    ['Pourquoi vote-t-on dans un isoloir ?', 'pour que le vote reste secret', ['pour se cacher du froid', 'pour écrire plus vite', 'pour se reposer'], 'Le vote est secret : personne ne doit savoir pour qui tu votes, pour que chacun choisisse librement.'],
    ['Que met-on dans l’urne le jour du vote ?', 'une enveloppe avec son bulletin de vote', ['sa carte d’identité', 'de l’argent', 'une lettre au maire'], 'On prend les bulletins, on passe dans l’isoloir, on met son bulletin dans l’enveloppe, puis dans l’urne transparente, et on signe.'],
    ['Comment s’appelle le texte le plus important de la République, qui fixe ses règles ?', 'la Constitution', ['le dictionnaire', 'le règlement de l’école', 'le journal officiel des sports'], 'La Constitution de la Ve République date de 1958. Toutes les lois doivent la respecter.'],
    ['Que veut dire « suffrage universel » ?', 'tous les citoyens majeurs peuvent voter', ['seuls les riches votent', 'seuls les hommes votent', 'on vote dans le monde entier'], 'Au suffrage universel, chaque citoyen de 18 ans ou plus a une voix, quelle que soit sa fortune ou son sexe.'],
    ['Que se passe-t-il si quelqu’un ne respecte pas la loi ?', 'il peut être jugé et puni par la justice', ['rien du tout', 'il devient président', 'il gagne un prix'], 'Nul n’est au-dessus des lois : la justice juge ceux qui ne les respectent pas.'],
  ];
  A.GEN.MC6 = {
    main(tier) {
      return mix([
        [2, () => numQ(tier)],
        [tier >= 2 ? 2 : 1, () => sortQ('MC6', 'pouvoir', POWERS, (x) => `Qui est chargé de « ${x} » ?`, (x, c) => `« ${x} », c’est le rôle de ${c}.`, 'Trois pouvoirs : le Parlement fait la loi, le gouvernement l’applique, la justice juge.', { n: 3 })],
        [4, () => pickFact('MC6', 'f', tier === 1 ? MC6_FACTS.slice(0, 6) : MC6_FACTS)],
      ]);
    },
    defi: () => mix([[2, () => numQ(3)], [3, () => pickFact('MC6', 'f', MC6_FACTS.slice(4))]]),
  };

  /* ===================== MC7 : citoyen numérique ===================== */
  const MC7_FACTS = [
    ['Un inconnu en ligne te demande ton adresse et ton école. Que fais-tu ?', 'je ne réponds pas et j’en parle à un adulte', ['je lui donne, il a l’air gentil', 'je lui envoie aussi une photo', 'je lui donne seulement mon adresse'], 'On ne donne jamais d’informations personnelles (adresse, école, téléphone, photos) à quelqu’un qu’on ne connaît pas.'],
    ['À qui peux-tu donner ton mot de passe ?', 'à personne, sauf à mes parents', ['à mon meilleur ami', 'à tous ceux qui le demandent', 'à un inconnu sur un jeu'], 'Un mot de passe est secret. Même un ami pourrait l’utiliser sans faire exprès, ou après une dispute.'],
    ['Lequel de ces mots de passe est le plus solide ?', 'Chat!Vert7Lune', ['123456', 'motdepasse', 'Tom'], 'Un bon mot de passe est long, mélange lettres, majuscules, chiffres et signes, et ne contient pas ton prénom.'],
    ['Tu vois une information incroyable sur internet. Que fais-tu avant d’y croire ?', 'je vérifie la source et je cherche si d’autres sites sérieux en parlent', ['je la partage tout de suite', 'j’y crois, c’est écrit', 'je l’envoie à toute la classe'], 'Tout ce qui est sur internet n’est pas vrai. Qui l’a écrit ? Quand ? D’autres sources sérieuses le disent-elles ?'],
    ['Avant de publier une photo d’un camarade, que dois-tu faire ?', 'lui demander son accord', ['rien, c’est ma photo', 'la publier vite avant qu’il voie', 'la modifier pour rire'], 'Chacun a un droit à l’image : on ne publie pas la photo de quelqu’un sans son accord.'],
    ['Quel numéro appeler si tu es victime de harcèlement sur internet ?', 'le 3018', ['le 15', 'le 18', 'le 3615'], 'Le 3018 est le numéro national, gratuit et anonyme, contre le harcèlement à l’école et sur internet.'],
    ['Que faire si tu vois une image qui te choque sur un écran ?', 'je ferme et j’en parle à un adulte', ['je la montre à mes copains', 'je la regarde encore', 'je n’en parle à personne'], 'Tu n’as rien fait de mal : ferme la page et parles-en à un adulte de confiance.'],
    ['Pourquoi est-il conseillé de ne pas avoir d’écran dans sa chambre le soir ?', 'parce que les écrans gênent le sommeil', ['parce que les écrans ont peur du noir', 'pour économiser l’eau', 'parce que c’est interdit par la loi'], 'La lumière des écrans trompe le cerveau, qui croit qu’il fait jour : on s’endort plus tard et on dort moins bien.'],
    ['Qu’est-ce que le cyberharcèlement ?', 'des moqueries ou menaces répétées par messages ou sur les réseaux', ['un jeu vidéo', 'un virus d’ordinateur', 'une panne d’internet'], 'Le cyberharcèlement est puni par la loi. Il faut garder des preuves (captures d’écran) et en parler à un adulte.'],
    ['Que veut dire « une fausse information » (une infox) ?', 'une information inventée ou trompeuse, présentée comme vraie', ['une info trop ancienne', 'une info en anglais', 'une info sur le sport'], 'Les infox se partagent souvent très vite. Avant de partager, on vérifie.'],
  ];
  const MC7_TF = [
    ['Tout ce qui est écrit sur internet est vrai.', false, 'N’importe qui peut écrire sur internet : il faut vérifier les sources.'],
    ['Ce que je publie sur internet peut y rester très longtemps.', true, 'Même effacée, une photo ou un message a pu être copié : internet n’oublie pas.'],
    ['Je peux utiliser le même mot de passe partout.', false, 'Si un seul site se fait voler ses mots de passe, tous tes comptes seraient en danger.'],
    ['Écrire une méchanceté sur internet, c’est moins grave qu’en vrai.', false, 'Derrière l’écran, il y a une vraie personne qui souffre. Les règles du respect sont les mêmes.'],
    ['On peut garder une capture d’écran comme preuve de harcèlement.', true, 'Les captures d’écran aident les adultes et la police à agir.'],
  ];
  A.GEN.MC7 = {
    main(tier) {
      return mix([
        [3, () => pickFact('MC7', 'f', tier === 1 ? MC7_FACTS.slice(0, 7) : MC7_FACTS)],
        [2, () => trueFalse('MC7', 'vf', MC7_TF)],
      ]);
    },
    defi: () => mix([[3, () => pickFact('MC7', 'f', MC7_FACTS.slice(5))], [1, () => trueFalse('MC7', 'vf', MC7_TF)]]),
  };

  /* ===================== MC8 : la France, l'Europe et le monde ===================== */
  const euFlag = () => {
    let s = '<svg viewBox="0 0 240 160" role="img" aria-label="Drapeau européen" style="max-width:240px"><rect width="240" height="160" rx="6" fill="#003399"/>';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 2 * Math.PI;
      const x = 120 + 50 * Math.sin(a), y = 80 - 50 * Math.cos(a);
      const pts = [];
      for (let k = 0; k < 10; k++) {
        const r = k % 2 ? 4 : 10, b = (k / 10) * 2 * Math.PI;
        pts.push(`${(x + r * Math.sin(b)).toFixed(1)},${(y - r * Math.cos(b)).toFixed(1)}`);
      }
      s += `<polygon points="${pts.join(' ')}" fill="#ffcc00"/>`;
    }
    return s + '</svg>';
  };
  const MC8_FACTS = [
    ['Combien de pays font partie de l’Union européenne ?', '27', ['12', '50', '100'], 'Depuis le départ du Royaume-Uni en 2020, l’Union européenne compte 27 pays.'],
    ['Combien d’étoiles y a-t-il sur le drapeau européen ?', '12', ['27', '6', '50'], 'Les 12 étoiles dorées en cercle représentent l’union et l’harmonie entre les peuples d’Europe. Leur nombre ne change pas.', null, euFlag()],
    ['Quelle monnaie utilise-t-on en France et dans 21 pays de l’Union européenne ?', 'l’euro', ['le dollar', 'le franc', 'la livre'], 'L’euro est utilisé en France depuis 2002. Le dernier pays à l’adopter est la Bulgarie, en 2026.'],
    ['Quel est l’hymne européen ?', 'l’Ode à la joie de Beethoven', ['la Marseillaise', 'Frère Jacques', 'Au clair de la lune'], 'L’hymne européen est un extrait de la 9e symphonie de Beethoven, sans paroles officielles.'],
    ['Quel jour fête-t-on l’Europe ?', 'le 9 mai', ['le 14 juillet', 'le 25 décembre', 'le 1er avril'], 'Le 9 mai 1950, Robert Schuman a proposé d’unir les pays d’Europe pour garantir la paix.'],
    ['Pourquoi les pays européens se sont-ils unis après la Seconde Guerre mondiale ?', 'pour garantir la paix entre eux', ['pour faire la guerre ensemble', 'pour avoir le même roi', 'pour parler la même langue'], 'Après deux guerres mondiales, des pays comme la France et l’Allemagne ont décidé de coopérer pour ne plus jamais se faire la guerre.'],
    ['Quelle organisation réunit presque tous les pays du monde pour la paix ?', 'l’ONU (Organisation des Nations unies)', ['la FIFA', 'l’Union européenne', 'la NASA'], 'L’ONU a été créée en 1945. Elle réunit 193 pays et son siège est à New York.'],
    ['Quelle agence de l’ONU s’occupe des enfants dans le monde ?', 'l’UNICEF', ['l’OTAN', 'le Tour de France', 'Interpol'], 'L’UNICEF aide les enfants à être soignés, nourris, protégés et à aller à l’école.'],
    ['Que fait une ONG comme la Croix-Rouge ?', 'elle aide les victimes de guerres et de catastrophes', ['elle vend des voitures', 'elle organise des concerts', 'elle construit des routes'], 'Les ONG (organisations non gouvernementales) sont des associations qui agissent dans le monde entier.'],
    ['Que veut dire être « citoyen européen » pour un Français ?', 'pouvoir vivre, étudier et travailler dans les autres pays de l’Union', ['devoir parler allemand', 'ne plus être Français', 'avoir deux présidents'], 'Les citoyens européens circulent librement dans l’Union et votent aussi pour élire le Parlement européen.'],
  ];
  const euQ = () => qcm('MC8', 'drap', 'Quel est ce drapeau ?', 'le drapeau de l’Union européenne', ['le drapeau de la France', 'le drapeau de l’ONU', 'le drapeau des Jeux olympiques', 'le drapeau des États-Unis'], 'Fond bleu et 12 étoiles dorées en cercle : c’est le drapeau européen.', 'Compte les étoiles : 12 en cercle.', { visual: euFlag() });
  A.GEN.MC8 = {
    main(tier) {
      return mix([
        [1, euQ],
        [5, () => pickFact('MC8', 'f', tier === 1 ? MC8_FACTS.slice(0, 6) : MC8_FACTS)],
      ]);
    },
    defi: () => pickFact('MC8', 'f', MC8_FACTS.slice(3)),
  };

  /* ===================== Leçons ===================== */
  const signsRow = (ks, labels) => `<svg viewBox="0 0 ${ks.length * 130} 150" role="img" aria-label="Panneaux" style="max-width:${ks.length * 120}px">${ks.map((k, i) => `<g transform="translate(${i * 130 + 5} 0)">${SIGNS[k].svg}${T(60, 142, labels ? labels[i] : SIGNS[k].fam, { s: 15 })}</g>`).join('')}</svg>`;
  L('MC1',
    [H('Une classe sans règles ?', 'Imagine une classe où tout le monde parle en même temps, où chacun prend les affaires des autres… Pourrait-on y apprendre quelque chose ?'), H('Ce que je n’aime pas qu’on me fasse', 'Être bousculé, insulté, laissé tout seul à la récré : personne n’aime ça. Alors comment faire pour que chacun se sente bien ?')],
    [
      H('Les règles nous protègent', 'Les règles de la classe et le règlement de l’école disent ce qu’on a le droit de faire et ce qui est interdit. Elles sont les mêmes pour tous, et elles protègent chacun.'),
      H('Respecter les autres', 'Respecter, c’est être poli (bonjour, s’il te plaît, merci, pardon), écouter, attendre son tour et accepter que les autres soient différents de nous.'),
      H('Les conflits', 'Se disputer, ça arrive. Mais on règle un conflit par la parole : on explique, on écoute l’autre, on cherche un accord. Sinon, on demande l’aide d’un adulte. Jamais de coups ni d’insultes.'),
      H('Le harcèlement', 'Quand quelqu’un subit des moqueries, des coups ou une mise à l’écart tous les jours, c’est du harcèlement. La victime et les témoins doivent en parler à un adulte. Numéro gratuit et anonyme : 3018.'),
    ],
    H('Pour aller plus loin', 'Dans beaucoup d’écoles, des élèves sont formés pour devenir « ambassadeurs » contre le harcèlement. Ils repèrent les élèves isolés et les aident à en parler.')
  );
  L('MC2',
    [H('Un drapeau sur la mairie', 'Devant la mairie et l’école flotte un drapeau. Au-dessus de la porte, il y a trois mots gravés. Les as-tu déjà remarqués ?'), H('Le 14 juillet', 'Chaque année, il y a un défilé et des feux d’artifice le 14 juillet. Pourquoi ce jour-là ?')],
    [
      V('Le drapeau', 'Le drapeau français est bleu, blanc, rouge. Le bleu est toujours du côté du mât. Il est né pendant la Révolution.', () => flagSVG()),
      H('La devise', '« Liberté, Égalité, Fraternité ». Liberté : chacun peut penser et agir librement en respectant la loi. Égalité : tous ont les mêmes droits. Fraternité : on s’entraide.'),
      H('L’hymne et la fête', 'L’hymne national est la Marseillaise, écrite en 1792. La fête nationale a lieu le 14 juillet, en souvenir de la prise de la Bastille (1789).'),
      H('Marianne et la laïcité', 'Marianne, avec son bonnet phrygien, représente la République. La République est laïque : elle respecte toutes les croyances et ne favorise aucune religion.'),
    ],
    H('Pour aller plus loin', 'Le visage de Marianne change ! Des sculpteurs ont pris pour modèles des actrices célèbres, comme Brigitte Bardot ou Catherine Deneuve. Et sur les timbres, une nouvelle Marianne est dessinée régulièrement.')
  );
  L('MC3',
    [H('Sur le chemin de l’école', 'À pied ou à vélo, tu croises des voitures, des feux, des panneaux. Les panneaux sont comme des messages : sais-tu les lire ?'), H('Une langue sans mots', 'Un panneau se comprend dans toute l’Europe, sans savoir lire la langue du pays. Le secret : des formes et des couleurs.')],
    [
      V('Les familles de panneaux', 'Triangle bordé de rouge : danger. Rond bordé de rouge : interdiction. Rond bleu : obligation. Carré bleu : indication.', () => signsRow(['danger', 'novelo', 'piste', 'passage'])),
      V('Deux panneaux à part', 'Le STOP (octogone rouge) : on s’arrête complètement. Le triangle pointe en bas : on cède le passage.', () => signsRow(['stop', 'cedez'], ['je m’arrête', 'je laisse passer'])),
      H('Le piéton', 'On marche loin du bord, on traverse sur le passage pour piétons, au feu vert du bonhomme, en regardant à gauche, à droite, puis encore à gauche.'),
      H('Le cycliste', 'Casque obligatoire avant 12 ans. Un vélo en bon état : deux freins, une sonnette, des lumières et des catadioptres. La nuit, un gilet réfléchissant.'),
    ],
    H('Pour aller plus loin', 'Au CM2, beaucoup d’élèves passent l’« attestation de première éducation à la route » (APER). Et avant 8 ans, un enfant a le droit de rouler à vélo sur le trottoir, au pas, sans gêner les piétons.')
  );
  L('MC4',
    [H('Des droits rien que pour toi', 'As-tu le droit d’aller à l’école ? D’être soigné ? De jouer ? Oui ! Et ces droits sont écrits dans un texte signé par presque tous les pays du monde.'), H('Pareil pour tout le monde ?', 'Fille ou garçon, d’ici ou d’ailleurs, en fauteuil ou pas : avons-nous tous les mêmes droits ?')],
    [
      H('La Convention de 1989', 'Le 20 novembre 1989, l’ONU adopte la Convention internationale des droits de l’enfant. Elle protège tous les enfants de moins de 18 ans.'),
      H('Quelques droits', 'Le droit à un nom et une nationalité, à l’éducation, à la santé, à être protégé de la violence et du travail, à jouer, à donner son avis.'),
      H('L’égalité', 'Filles et garçons ont les mêmes droits. La discrimination (traiter quelqu’un moins bien à cause de son origine, sa religion, son sexe ou son handicap) est interdite par la loi.'),
      H('Si un enfant est en danger', 'Il peut parler à un adulte de confiance ou appeler le 119, gratuit, jour et nuit.'),
    ],
    H('Pour aller plus loin', 'Le seul pays membre de l’ONU qui n’a pas ratifié la Convention des droits de l’enfant est… les États-Unis. Ils l’ont signée en 1995, mais ne l’ont jamais approuvée officiellement.')
  );
  L('MC5',
    [H('Qui répare la route du village ?', 'Qui décide de construire une nouvelle école, de réparer la rue ou d’ouvrir une bibliothèque ? Ce n’est pas le président, c’est quelqu’un de beaucoup plus proche !'), H('La mairie', 'Elle a un drapeau, une devise sur sa façade et on y célèbre les mariages. Que s’y passe-t-il d’autre ?')],
    [
      H('La commune', 'La commune est le plus petit territoire de France : un village ou une ville. Il y en a environ 35 000. Elle est dirigée par le maire et le conseil municipal.'),
      H('Les élections municipales', 'Tous les 6 ans, les électeurs élisent le conseil municipal. Les conseillers élisent ensuite le maire parmi eux.'),
      H('Le rôle du maire', 'Il s’occupe des écoles maternelles et élémentaires, de l’état civil (naissances, mariages), des rues, de la propreté, des équipements sportifs et culturels.'),
      H('Qui fait quoi ?', 'Le département s’occupe des collèges, la région des lycées et des trains régionaux, l’État de l’armée, de la police nationale, de la justice et des programmes scolaires.'),
    ],
    H('Pour aller plus loin', 'Il existe des communes avec presque personne : Rochefourchat, dans la Drôme, n’a qu’un seul habitant ! Et six villages détruits pendant la bataille de Verdun ont encore un maire, mais aucun habitant.')
  );
  L('MC6',
    [H('Qui décide ?', 'Dans un pays de 68 millions d’habitants, on ne peut pas tous se réunir pour décider. Alors comment fait-on ?'), H('Le jour des élections', 'As-tu déjà accompagné un adulte au bureau de vote ? Isoloir, enveloppe, urne transparente… À quoi sert tout ça ?')],
    [
      H('La démocratie', 'Le pouvoir appartient au peuple. Les citoyens de 18 ans et plus élisent leurs représentants : c’est le suffrage universel. Le vote est libre et secret.'),
      H('Faire la loi', 'Le Parlement vote les lois : 577 députés à l’Assemblée nationale (élus pour 5 ans) et les sénateurs au Sénat (élus pour 6 ans).'),
      H('Appliquer la loi', 'Le président de la République est élu pour 5 ans. Il nomme le Premier ministre, qui dirige le gouvernement. Le gouvernement fait appliquer les lois.'),
      H('Juger', 'Les juges vérifient que les lois sont respectées et punissent ceux qui les enfreignent. Les trois pouvoirs (faire la loi, l’appliquer, juger) sont séparés.'),
    ],
    H('Pour aller plus loin', 'L’urne est transparente pour que tout le monde voie qu’elle est vide au début du vote : personne ne peut tricher en y glissant des bulletins à l’avance.')
  );
  L('MC7',
    [H('Le monde derrière l’écran', 'Jeux en ligne, vidéos, messages : internet est génial. Mais derrière un pseudo, sais-tu vraiment qui se cache ?'), H('Vrai ou faux ?', '« Un requin géant aperçu dans la Seine ! » Si tu lis ça sur internet, comment savoir si c’est vrai ?')],
    [
      H('Mes informations sont à moi', 'Je ne donne jamais mon nom complet, mon adresse, mon école, mon téléphone ou mes photos à des inconnus. Mon mot de passe est secret.'),
      H('Vérifier avant de croire', 'Qui a écrit l’information ? Est-ce un site sérieux ? D’autres sources en parlent-elles ? Une infox se partage très vite : on vérifie avant de partager.'),
      H('Le respect en ligne', 'On ne publie pas la photo de quelqu’un sans son accord. Insulter ou se moquer sur internet, c’est aussi grave qu’en vrai : le cyberharcèlement est puni par la loi.'),
      H('Si quelque chose ne va pas', 'Une image choquante, un message qui fait peur : on ferme et on en parle à un adulte. Contre le cyberharcèlement : le 3018, gratuit et anonyme.'),
    ],
    H('Pour aller plus loin', 'Chaque jour, plus de 500 heures de vidéos sont mises en ligne sur YouTube… chaque minute ! Personne ne peut tout vérifier : c’est à chacun d’avoir l’esprit critique.')
  );
  L('MC8',
    [H('Un drapeau bleu étoilé', 'À côté du drapeau français, on voit souvent un drapeau bleu avec des étoiles jaunes. Que représente-t-il ?'), H('Jamais plus la guerre', 'Après deux terribles guerres mondiales, des pays ennemis ont décidé de travailler ensemble. Comment ont-ils fait ?')],
    [
      V('L’Union européenne', 'L’Union européenne réunit 27 pays, dont la France. Son drapeau a 12 étoiles dorées, son hymne est l’Ode à la joie de Beethoven, et sa fête a lieu le 9 mai.', () => euFlag()),
      H('L’euro et la libre circulation', 'Dans 21 pays de l’Union, on paie en euros. Les citoyens européens peuvent voyager, étudier et travailler librement dans tous les pays de l’Union.'),
      H('L’ONU', 'Créée en 1945, l’Organisation des Nations unies réunit 193 pays pour préserver la paix et défendre les droits humains. L’UNICEF, une de ses agences, protège les enfants.'),
      H('La solidarité', 'Des associations (ONG) comme la Croix-Rouge ou Médecins sans frontières aident les victimes de guerres, de famines ou de catastrophes partout dans le monde.'),
    ],
    H('Pour aller plus loin', 'Le Parlement européen se réunit à Strasbourg, en France. Ses 720 députés, venus des 27 pays, parlent 24 langues différentes : des interprètes traduisent tout en direct !')
  );
})(typeof window !== 'undefined' ? window : globalThis);
