/* Module EPS, du CE2 au CM2 : quiz sur les règles des sports (football, basket, handball, rugby, volley, raquettes, natation, athlétisme, Jeux olympiques) et sur le fair-play et la santé. */
(function (g) {
  const A = g.A;
  const { R, pick, shuffle } = A;
  const { subject, qcm, pickFact, trueFalse, sortQ, oddQ, num, mix, L, H, V, T, fp } = A.MAT;

  const domains = [
    { id: 'C', name: 'Sports collectifs', color: '--calc' },
    { id: 'I', name: 'Sports individuels', color: '--mes' },
    { id: 'S', name: 'Esprit sportif', color: '--geo' },
  ];
  const notions = [
    { code: 'SP1', domain: 'C', title: 'Les règles du football', short: 'Le football', level: 'CE2', prereq: [] },
    { code: 'SP2', domain: 'C', title: 'Le basket et le handball', short: 'Basket et handball', level: 'CE2', prereq: [] },
    { code: 'SP3', domain: 'I', title: 'La natation et la sécurité dans l’eau', short: 'La natation', level: 'CE2', prereq: [] },
    { code: 'SP4', domain: 'C', title: 'Le rugby et le volley', short: 'Rugby et volley', level: 'CM1', prereq: ['SP2'] },
    { code: 'SP5', domain: 'I', title: 'Tennis, badminton et tennis de table', short: 'Les raquettes', level: 'CM1', prereq: [] },
    { code: 'SP6', domain: 'I', title: 'L’athlétisme et les Jeux olympiques', short: 'Athlétisme et JO', level: 'CM2', prereq: ['SP3'] },
    { code: 'SP7', domain: 'S', title: 'Fair-play, arbitrage et santé', short: 'Fair-play et santé', level: 'CM2', prereq: ['SP1'] },
  ];
  const upcoming = {
    C: ['Le hockey et le baseball'],
    I: ['Le judo et les sports de combat', 'La gymnastique', 'Le cyclisme et le Tour de France'],
    S: ['Les grands champions'],
  };
  subject('eps', 'Sport', { domains, notions, upcoming, tint: { bg: '#e67e22', sh: '#a3561a' } });

  const st = (p, c) => ((p.notions || {})[c] || {}).stars || 0;
  A.BADGES_EXTRA = (A.BADGES_EXTRA || []).concat([
    { id: 'arbitre', name: 'Arbitre', desc: 'Football, basket-handball et rugby-volley réussis', test: (p) => st(p, 'SP1') >= 1 && st(p, 'SP2') >= 1 && st(p, 'SP4') >= 1 },
    { id: 'olympien', name: 'Olympien', desc: 'Athlétisme et JO à 3 étoiles', test: (p) => st(p, 'SP6') >= 3 },
  ]);
  const W = (x) => x.charAt(0).toUpperCase() + x.slice(1);

  // Nombre de joueurs sur le terrain, par équipe
  const PLAYERS = [['au football', 11], ['au basket', 5], ['au handball', 7], ['au rugby à XV', 15], ['au volley', 6]];
  const playersQ = (code, keys) => {
    const set = PLAYERS.filter((p) => keys.includes(p[0]));
    const [s, n] = pick(set);
    return num(code, 'nb' + s, `Combien de joueurs par équipe sont sur le terrain ${s} (gardien compris) ?`, n, 'joueurs', `${W(s)}, chaque équipe a ${n} joueurs sur le terrain.`, 'Football 11, rugby 15, handball 7, volley 6, basket 5.');
  };

  /* ===================== SP1 : le football ===================== */
  const SP1_FACTS = [
    ['Combien de temps dure un match de football chez les adultes ?', '2 mi-temps de 45 minutes', ['2 mi-temps de 20 minutes', '4 quarts-temps de 10 minutes', '1 heure sans pause'], 'Un match dure 90 minutes, plus le temps additionnel ajouté par l’arbitre. Chez les enfants, les matchs sont plus courts.'],
    ['Quel joueur a le droit de toucher le ballon avec les mains ?', 'le gardien, dans sa surface de réparation', ['tous les joueurs', 'le capitaine', 'personne, jamais'], 'Le gardien peut prendre le ballon à la main, mais seulement dans sa surface de réparation.'],
    ['Que montre l’arbitre pour exclure un joueur du match ?', 'un carton rouge', ['un carton jaune', 'un carton vert', 'un drapeau bleu'], 'Le carton jaune est un avertissement. Deux cartons jaunes = un carton rouge : le joueur quitte le terrain.'],
    ['Comment remet-on le ballon en jeu quand il sort sur le côté du terrain ?', 'par une touche, à deux mains, au-dessus de la tête', ['au pied', 'avec une seule main', 'l’arbitre le lance en l’air'], 'Pour la touche, le joueur garde les deux pieds au sol et lance le ballon des deux mains, par-dessus sa tête.'],
    ['À combien de mètres du but tire-t-on un penalty ?', '11 mètres', ['5 mètres', '30 mètres', '1 mètre'], 'Le penalty est sifflé quand une faute a lieu dans la surface de réparation. Seul le gardien défend.'],
    ['Quand l’arbitre siffle-t-il un corner ?', 'quand un défenseur fait sortir le ballon derrière sa propre ligne de but', ['quand un but est marqué', 'à la mi-temps', 'quand un joueur tombe'], 'Le corner se tire depuis le coin du terrain, près du petit drapeau.'],
    ['Qu’est-ce que le hors-jeu, en gros ?', 'recevoir le ballon en étant plus près du but adverse que l’avant-dernier défenseur', ['sortir du terrain pour boire', 'tirer trop fort', 'jouer sans chaussures'], 'Au moment de la passe, l’attaquant doit avoir au moins deux adversaires (souvent le gardien et un défenseur) entre lui et la ligne de but.'],
    ['Combien de fois l’équipe de France a-t-elle gagné la Coupe du monde masculine ?', '2 fois (1998 et 2018)', ['jamais', '5 fois', '10 fois'], 'La France a gagné en 1998 à domicile, puis en 2018 en Russie.'],
    ['Que fait l’arbitre quand il laisse jouer malgré une faute, parce que l’équipe touchée a le ballon ?', 'il applique l’avantage', ['il arrête le match', 'il donne un penalty', 'il change de camp'], 'L’arbitre tend les bras vers l’avant : le jeu continue, car siffler pénaliserait l’équipe qui a subi la faute.'],
    ['Que se passe-t-il au football quand le ballon franchit entièrement la ligne de but, entre les poteaux et sous la barre ?', 'un but est marqué', ['c’est un corner', 'c’est une touche', 'le match s’arrête'], 'Le ballon doit avoir complètement franchi la ligne. Aujourd’hui, une montre électronique prévient l’arbitre.'],
    ['Au football, combien de remplaçants peuvent entrer en jeu dans un match officiel d’adultes ?', '5', ['1', '11', 'autant qu’on veut'], 'Depuis 2020, chaque équipe peut faire 5 changements pendant le match.'],
  ];
  const SP1_TF = [
    ['Au football, un joueur de champ peut faire une passe avec la tête.', true, 'La tête, la poitrine, les pieds, les genoux : tout sauf les bras et les mains.'],
    ['Deux cartons jaunes dans le même match donnent un carton rouge.', true, 'Le joueur doit alors quitter le terrain sans être remplacé.'],
    ['Le gardien peut prendre le ballon à la main partout sur le terrain.', false, 'Seulement dans sa surface de réparation.'],
    ['La touche se joue au pied.', false, 'La touche se joue à deux mains, au-dessus de la tête.'],
    ['Un penalty se tire face au gardien, sans mur de défenseurs.', true, 'Le tireur est seul face au gardien, à 11 mètres.'],
  ];
  A.GEN.SP1 = {
    main: (tier) => mix([[1, () => playersQ('SP1', ['au football', 'au basket', 'au handball'])], [2, () => trueFalse('SP1', 'vf', SP1_TF)], [4, () => pickFact('SP1', 'f', tier === 1 ? SP1_FACTS.slice(0, 7) : SP1_FACTS)]]),
    defi: () => mix([[1, () => trueFalse('SP1', 'vf', SP1_TF)], [3, () => pickFact('SP1', 'f', SP1_FACTS.slice(3))]]),
  };

  /* ===================== SP2 : basket et handball ===================== */
  function basketQ(tier) {
    let a, b, c;
    do { a = R(0, tier === 1 ? 4 : 8); b = R(0, tier === 1 ? 2 : 5); c = R(0, tier === 1 ? 0 : 4); } while (a + b + c < 2);
    const tot = 2 * a + 3 * b + c;
    const parts = [a && `${a} panier${a > 1 ? 's' : ''} à 2 points`, b && `${b} panier${b > 1 ? 's' : ''} à 3 points`, c && `${c} lancer${c > 1 ? 's' : ''} franc${c > 1 ? 's' : ''} réussi${c > 1 ? 's' : ''}`].filter(Boolean);
    return num('SP2', 'pts' + a + b + c, `Au basket, Léo marque ${parts.join(', ').replace(/, ([^,]*)$/, ' et $1')}. Combien de points marque-t-il ?`, tot, 'points', `${[a && `${a} × 2 = ${2 * a}`, b && `${b} × 3 = ${3 * b}`, c && `${c} × 1 = ${c}`].filter(Boolean).join(' ; ')}. Total : ${tot} points.`, 'Panier normal : 2 points. Derrière la ligne à 3 points : 3 points. Lancer franc : 1 point.');
  }
  const SP2_FACTS = [
    ['Au basket, combien vaut un panier marqué de loin, derrière la grande ligne ?', '3 points', ['2 points', '1 point', '5 points'], 'Derrière la ligne à 3 points (6,75 m), le panier vaut 3 points. Plus près : 2 points. Le lancer franc : 1 point.'],
    ['Au basket, que se passe-t-il si tu fais plus de deux pas avec le ballon dans les mains sans dribbler ?', 'c’est un « marcher » : le ballon va à l’autre équipe', ['tu marques un point', 'rien, c’est permis', 'tu dois sortir du match'], 'Pour avancer, il faut dribbler. Arrêter son dribble puis recommencer est aussi interdit : c’est la « reprise de dribble ».'],
    ['À quelle hauteur est le panier de basket chez les adultes ?', '3,05 mètres', ['1,50 mètre', '10 mètres', '2 mètres'], 'Le cercle est à 3,05 m, soit 10 pieds. Chez les petits, on baisse souvent le panier.'],
    ['Au basket, combien de fautes personnelles faut-il pour être exclu du match ?', '5', ['1', '3', '10'], 'À la 5e faute personnelle, le joueur doit quitter le terrain (il peut être remplacé).'],
    ['Au handball, qui a le droit d’entrer dans la zone des 6 mètres ?', 'seulement le gardien', ['tous les joueurs', 'seulement les attaquants', 'l’entraîneur'], 'Les joueurs de champ peuvent sauter au-dessus de la zone pour tirer, mais pas y poser le pied.'],
    ['Au handball, combien de temps peut-on garder le ballon en main sans le faire rebondir ni le passer ?', '3 secondes', ['10 secondes', '1 minute', 'autant qu’on veut'], 'Règle des « 3 » : 3 secondes maximum avec le ballon, et 3 pas maximum sans dribbler.'],
    ['Au handball, comment s’appelle le tir accordé après une grosse faute près du but ?', 'le jet de 7 mètres', ['le penalty de 11 mètres', 'le lancer franc', 'le corner'], 'Le tireur est seul face au gardien, à 7 mètres du but.'],
    ['Combien de temps dure un match de handball chez les adultes ?', '2 mi-temps de 30 minutes', ['2 mi-temps de 45 minutes', '4 quarts-temps de 10 minutes', '3 tiers-temps de 20 minutes'], 'Le handball se joue en 2 × 30 minutes. Le basket se joue en 4 quarts-temps de 10 minutes.'],
  ];
  A.GEN.SP2 = {
    main: (tier) => mix([[tier >= 2 ? 3 : 2, () => basketQ(tier)], [1, () => playersQ('SP2', ['au basket', 'au handball'])], [4, () => pickFact('SP2', 'f', tier === 1 ? SP2_FACTS.slice(0, 6) : SP2_FACTS)]]),
    defi: () => mix([[2, () => basketQ(3)], [3, () => pickFact('SP2', 'f', SP2_FACTS.slice(2))]]),
  };

  /* ===================== SP3 : natation et sécurité ===================== */
  const FLAGS = [['vert', 'baignade surveillée, sans danger particulier', '#3aa655'], ['jaune', 'baignade surveillée mais dangereuse : prudence', '#ffd23f'], ['rouge', 'baignade interdite', '#e03a3e']];
  const flagSVG = (c) => `<svg viewBox="0 0 120 130" role="img" aria-label="Drapeau de plage" style="max-width:110px"><rect x="20" y="8" width="6" height="118" fill="#7a6a58"/><path d="M26 12 h76 l-10 24 l10 24 h-76z" fill="${c}" stroke="#555" stroke-width="2"/><rect x="0" y="118" width="120" height="12" fill="#e8d3a0"/></svg>`;
  const flagQ = () => { const i = R(0, 2); return qcm('SP3', 'drap' + i, 'À la plage, que veut dire ce drapeau ?', FLAGS[i][1], FLAGS.map((f) => f[1]), `Drapeau ${FLAGS[i][0]} : ${FLAGS[i][1]}.`, 'Comme un feu tricolore : vert ça va, jaune attention, rouge interdit.', { visual: flagSVG(FLAGS[i][2]), keepOrder: FLAGS.map((f) => f[1]) }); };
  const STROKES = { 'le crawl': 'on est sur le ventre et les bras tournent l’un après l’autre', 'la brasse': 'on est sur le ventre, bras et jambes s’ouvrent et se referment comme une grenouille', 'le dos': 'on est sur le dos et les bras tournent vers l’arrière', 'le papillon': 'on est sur le ventre et les deux bras passent ensemble au-dessus de l’eau' };
  const strokeQ = () => { const k = pick(Object.keys(STROKES)); return qcm('SP3', 'nage' + k, `Quelle nage décrit cette phrase : « ${STROKES[k]} » ?`, k, Object.keys(STROKES), `C’est ${k}.`, 'Quatre nages : crawl, brasse, dos, papillon.', { keepOrder: Object.keys(STROKES) }); };
  const SP3_FACTS = [
    ['Que doit-on faire avant d’entrer dans le bassin d’une piscine ?', 'prendre une douche', ['manger un goûter', 'courir autour du bassin', 'mettre de la crème solaire épaisse'], 'La douche et le pédiluve gardent l’eau propre. Dans beaucoup de piscines, le bonnet de bain est aussi obligatoire.'],
    ['Pourquoi est-il interdit de courir au bord de la piscine ?', 'parce que le sol mouillé est glissant', ['pour ne pas réveiller les poissons', 'parce que ça fait des vagues', 'pour ne pas user le carrelage'], 'On peut glisser et se cogner contre le bord : on marche toujours autour du bassin.'],
    ['À la plage, où vaut-il mieux se baigner ?', 'dans la zone surveillée, entre les drapeaux', ['loin de tout le monde', 'près des rochers', 'là où il y a de grosses vagues'], 'Les maîtres-nageurs surveillent la zone délimitée et peuvent intervenir très vite.'],
    ['Que dois-tu faire si un camarade est en difficulté dans l’eau ?', 'alerter tout de suite un adulte ou un maître-nageur', ['plonger le chercher seul', 'attendre de voir', 'te moquer de lui'], 'Un enfant qui plonge seul pour aider peut se noyer aussi. On alerte et on lance un objet qui flotte si possible.'],
    ['Comment s’appelle l’attestation qui montre que tu sais nager en sécurité ?', 'l’attestation du savoir-nager', ['le permis de plongée', 'le diplôme de sauveteur', 'la carte de piscine'], 'À l’école, on apprend à entrer dans l’eau, se déplacer, flotter et s’orienter, puis on passe cette attestation.'],
    ['Que fait un nageur fatigué pour se reposer sans couler ?', 'il fait l’étoile de mer sur le dos', ['il agite très vite les bras', 'il retient sa respiration et plonge', 'il crie'], 'Sur le dos, bras et jambes écartés, poumons remplis d’air, on flotte facilement.'],
    ['Quelle nage est la plus rapide ?', 'le crawl', ['la brasse', 'le dos', 'la nage du petit chien'], 'Dans les courses de « nage libre », presque tous les nageurs choisissent le crawl.'],
  ];
  A.GEN.SP3 = {
    main: (tier) => mix([[2, flagQ], [tier >= 2 ? 2 : 1, strokeQ], [4, () => pickFact('SP3', 'f', tier === 1 ? SP3_FACTS.slice(0, 5) : SP3_FACTS)]]),
    defi: () => mix([[1, strokeQ], [3, () => pickFact('SP3', 'f', SP3_FACTS.slice(2))]]),
  };

  /* ===================== SP4 : rugby et volley ===================== */
  const RUGBY = [['un essai', 5], ['une transformation', 2], ['une pénalité', 3], ['un drop', 3]];
  function rugbyQ(tier) {
    if (tier === 1 || A.chance(0.4)) { const [n, p] = pick(RUGBY); return num('SP4', 'rug' + n, `Au rugby, combien de points rapporte ${n} ?`, p, 'points', `${W(n)} rapporte ${p} points.`, 'Essai 5, transformation 2, pénalité 3, drop 3.'); }
    let e, t, p;
    do { e = R(0, 4); t = R(0, e); p = R(0, 3); } while (e + p < 2);
    const tot = 5 * e + 2 * t + 3 * p;
    const parts = [e && `${e} essai${e > 1 ? 's' : ''}`, t && `${t} transformation${t > 1 ? 's' : ''}`, p && `${p} pénalité${p > 1 ? 's' : ''}`].filter(Boolean);
    return num('SP4', 'score' + e + t + p, `Au rugby, une équipe marque ${parts.join(', ').replace(/, ([^,]*)$/, ' et $1')}. Combien de points a-t-elle ?`, tot, 'points', `${[e && `${e} × 5 = ${5 * e}`, t && `${t} × 2 = ${2 * t}`, p && `${p} × 3 = ${3 * p}`].filter(Boolean).join(' ; ')}. Total : ${tot} points.`, 'Essai 5, transformation 2, pénalité 3.');
  }
  const SP4_FACTS = [
    ['Au rugby, dans quelle direction doit-on faire les passes à la main ?', 'vers l’arrière (ou sur le côté)', ['vers l’avant', 'en l’air uniquement', 'dans n’importe quel sens'], 'Une passe vers l’avant est un « en-avant » : l’arbitre siffle une mêlée pour l’autre équipe.'],
    ['Au rugby, comment marque-t-on un essai ?', 'en posant le ballon au sol derrière la ligne de but adverse', ['en tirant entre les poteaux', 'en lançant le ballon dans un panier', 'en traversant le terrain sans être touché'], 'L’essai vaut 5 points. On peut ensuite le transformer en tapant entre les poteaux, pour 2 points de plus.'],
    ['Quelle est la forme du ballon de rugby ?', 'ovale', ['rond', 'carré', 'plat'], 'Le ballon ovale rebondit de façon imprévisible : c’est tout le sel du rugby !'],
    ['Combien de temps dure un match de rugby chez les adultes ?', '2 mi-temps de 40 minutes', ['2 mi-temps de 45 minutes', '4 quarts-temps de 15 minutes', '1 heure'], 'Le rugby se joue en 80 minutes. Chaque année, la France joue le Tournoi des Six Nations.'],
    ['Au volley, combien de touches de balle une équipe a-t-elle au maximum avant de la renvoyer ?', '3', ['1', '5', 'autant qu’elle veut'], 'Souvent : une réception, une passe, puis une attaque (le smash). Un même joueur ne peut pas toucher deux fois de suite.'],
    ['Au volley, en combien de points se joue un set (sauf le dernier) ?', '25 points, avec 2 points d’écart', ['11 points', '100 points', '15 points sans écart'], 'Il faut gagner 3 sets. S’il faut un 5e set, il se joue en 15 points.'],
    ['Au volley, que se passe-t-il si un joueur touche le filet pendant l’action ?', 'c’est une faute : le point va à l’adversaire', ['rien', 'il marque 2 points', 'le match recommence'], 'On n’a pas le droit de toucher le filet ni de passer sous le filet dans le camp adverse.'],
    ['Au volley, peut-on attraper la balle et la garder dans ses mains ?', 'non, il faut la frapper', ['oui, 3 secondes', 'oui, si on est gardien', 'oui, en sautant'], 'La balle doit être frappée (manchette, passe haute, smash), jamais tenue.'],
  ];
  A.GEN.SP4 = {
    main: (tier) => mix([[3, () => rugbyQ(tier)], [1, () => playersQ('SP4', ['au rugby à XV', 'au volley', 'au football'])], [4, () => pickFact('SP4', 'f', tier === 1 ? SP4_FACTS.slice(0, 6) : SP4_FACTS)]]),
    defi: () => mix([[2, () => rugbyQ(3)], [2, () => pickFact('SP4', 'f', SP4_FACTS.slice(3))]]),
  };

  /* ===================== SP5 : tennis, badminton, tennis de table ===================== */
  const TSCORE = ['0', '15', '30', '40', 'jeu'];
  const tennisQ = () => { const i = R(0, 3); return qcm('SP5', 'score' + i, `Au tennis, un joueur a ${TSCORE[i]} et gagne le point. Combien a-t-il maintenant ?`, TSCORE[i + 1], ['15', '30', '40', '45', 'jeu', '20', '50'].filter((x) => x !== TSCORE[i]), `On compte 0, 15, 30, 40, puis jeu. Après ${TSCORE[i]}, c’est ${TSCORE[i + 1]}.`, 'Le tennis compte bizarrement : 15, 30, 40, jeu.'); };
  const SPORT_OF = {
    'au tennis': ['une balle jaune', 'un court en terre battue', 'le tournoi de Roland-Garros', 'un set en 6 jeux'],
    'au badminton': ['un volant', 'des sets de 21 points', 'un filet à 1,55 m'],
    'au tennis de table': ['une table avec un filet', 'des sets de 11 points', 'une petite balle blanche ou orange'],
  };
  const SP5_FACTS = [
    ['Au tennis, comment appelle-t-on le score quand les deux joueurs ont 40 ?', 'égalité', ['jeu', 'match nul', 'avantage partagé'], 'À égalité, il faut gagner deux points de suite : le premier donne l’« avantage », le second le jeu.'],
    ['Comment s’appelle le grand tournoi de tennis joué à Paris sur terre battue ?', 'Roland-Garros', ['Wimbledon', 'le Tour de France', 'la Ligue des champions'], 'Roland-Garros se joue chaque printemps. Wimbledon, à Londres, se joue sur gazon.'],
    ['Au tennis de table, où doit rebondir la balle au service ?', 'une fois sur ma table, puis une fois sur celle de l’adversaire', ['directement sur la table adverse', 'par terre d’abord', 'sur le filet'], 'Au ping-pong, le service rebondit d’abord de son côté, puis passe au-dessus du filet.'],
    ['Avec quoi joue-t-on au badminton ?', 'un volant', ['une balle de tennis', 'un ballon', 'un palet'], 'Le volant a des plumes (ou une jupe en plastique) : il ralentit très vite en l’air.'],
    ['Au tennis, combien de fois la balle peut-elle rebondir dans ton camp avant que tu la renvoies ?', 'une fois au maximum', ['deux fois', 'trois fois', 'jamais'], 'On peut aussi la reprendre de volée, sans rebond. Après deux rebonds, le point est perdu.'],
    ['Au badminton, le volant peut-il toucher le sol avant d’être renvoyé ?', 'non, jamais', ['oui, une fois', 'oui, deux fois', 'oui, s’il est près du filet'], 'Si le volant touche le sol dans ton terrain, l’adversaire marque le point.'],
  ];
  A.GEN.SP5 = {
    main: (tier) => mix([[2, tennisQ], [2, () => sortQ('SP5', 'sport', SPORT_OF, (x) => `Dans quel sport trouve-t-on ${x} ?`, (x, c) => `On trouve ${x} ${c}.`, 'Tennis : balle jaune et Roland-Garros. Badminton : volant. Tennis de table : une table.', { n: 3, keepOrder: true })], [3, () => pickFact('SP5', 'f', tier === 1 ? SP5_FACTS.slice(0, 4) : SP5_FACTS)]]),
    defi: () => mix([[1, tennisQ], [3, () => pickFact('SP5', 'f', SP5_FACTS)]]),
  };

  /* ===================== SP6 : athlétisme et Jeux olympiques ===================== */
  const ringsSVG = () => {
    const c = [['#0081c8', 40, 40], ['#1a1a1a', 100, 40], ['#ee334e', 160, 40], ['#fcb131', 70, 72], ['#00a651', 130, 72]];
    return `<svg viewBox="0 0 200 115" role="img" aria-label="Anneaux olympiques" style="max-width:220px">${c.map(([col, x, y]) => `<circle cx="${x}" cy="${y}" r="26" fill="none" stroke="${col}" stroke-width="7"/>`).join('')}</svg>`;
  };
  const ATHLE = {
    'une course': ['le 100 mètres', 'le relais 4 × 100 mètres', 'le marathon', 'le 110 mètres haies'],
    'un saut': ['le saut en longueur', 'le saut en hauteur', 'le triple saut', 'le saut à la perche'],
    'un lancer': ['le lancer du poids', 'le lancer du javelot', 'le lancer du disque', 'le lancer du marteau'],
  };
  const SP6_FACTS = [
    ['Tous les combien d’années ont lieu les Jeux olympiques d’été ?', 'tous les 4 ans', ['tous les ans', 'tous les 2 ans', 'tous les 10 ans'], 'Les Jeux d’été et d’hiver ont lieu tous les 4 ans, en alternance tous les 2 ans.'],
    ['Que représentent les 5 anneaux olympiques ?', 'les 5 continents unis par le sport', ['les 5 premiers vainqueurs', 'les 5 sports principaux', 'les 5 médailles'], 'Pierre de Coubertin les a dessinés en 1913 : leurs couleurs et le fond blanc se retrouvent dans les drapeaux du monde entier.', null, ringsSVG()],
    ['Quel Français a fait renaître les Jeux olympiques en 1896 ?', 'Pierre de Coubertin', ['Napoléon', 'Jules Ferry', 'Louis Pasteur'], 'Les premiers Jeux modernes ont eu lieu à Athènes en 1896, en souvenir des Jeux de la Grèce antique.'],
    ['Dans quelle ville ont eu lieu les Jeux olympiques d’été de 2024 ?', 'Paris', ['Londres', 'Tokyo', 'Marseille'], 'Paris a accueilli les Jeux en 1900, 1924 et 2024. Les prochains Jeux d’été auront lieu à Los Angeles en 2028.'],
    ['Quelle distance court-on au marathon ?', '42,195 kilomètres', ['10 kilomètres', '100 mètres', '1 000 kilomètres'], 'La légende raconte qu’un messager grec a couru de Marathon à Athènes pour annoncer une victoire.'],
    ['Dans un relais, que se passent les coureurs ?', 'un bâton appelé le témoin', ['un ballon', 'une médaille', 'une bouteille d’eau'], 'Le témoin doit être transmis dans une zone précise. S’il tombe, l’équipe peut continuer en le ramassant, mais perd du temps.'],
    ['Que se passe-t-il en athlétisme si un coureur part avant le coup de pistolet ?', 'il fait un faux départ et il est disqualifié', ['il gagne 1 seconde', 'rien du tout', 'il recommence seul'], 'Depuis 2010, un seul faux départ suffit pour être éliminé.'],
    ['Comment s’appellent les Jeux réservés aux sportifs en situation de handicap ?', 'les Jeux paralympiques', ['les Jeux de la jeunesse', 'les Jeux d’hiver', 'les Jeux du Commonwealth'], 'Ils ont lieu juste après les Jeux olympiques, dans la même ville.'],
    ['Que reçoit le vainqueur d’une épreuve olympique ?', 'une médaille d’or', ['une médaille d’argent', 'une coupe en bronze', 'une couronne de fleurs seulement'], 'Or pour le 1er, argent pour le 2e, bronze pour le 3e.'],
  ];
  A.GEN.SP6 = {
    main: (tier) => mix([[2, () => sortQ('SP6', 'athle', ATHLE, (x) => `En athlétisme, ${x}, c’est…`, (x, c) => `${W(x)}, c’est ${c}.`, 'Courir, sauter ou lancer : les trois familles de l’athlétisme.', { n: 3, keepOrder: true })], [4, () => pickFact('SP6', 'f', tier === 1 ? SP6_FACTS.slice(0, 6) : SP6_FACTS)]]),
    defi: () => mix([[1, () => oddQ('SP6', 'odd', ATHLE, (c) => `Trois de ces épreuves sont ${c}. Laquelle est l’intrus ?`)], [3, () => pickFact('SP6', 'f', SP6_FACTS.slice(3))]]),
  };

  /* ===================== SP7 : fair-play, arbitrage et santé ===================== */
  const SP7_FACTS = [
    ['Ton équipe vient de perdre. Que fais-tu à la fin du match ?', 'je serre la main des adversaires et je les félicite', ['je pars sans rien dire', 'je critique l’arbitre', 'je jette mon maillot'], 'Le fair-play, c’est respecter les adversaires, l’arbitre et les règles, que l’on gagne ou que l’on perde.'],
    ['L’arbitre prend une décision que tu trouves injuste. Que fais-tu ?', 'je l’accepte et je continue à jouer', ['je lui crie dessus', 'je quitte le terrain', 'je pousse un adversaire'], 'L’arbitre peut se tromper, mais sa décision est finale. Sans arbitre respecté, il n’y a plus de jeu possible.'],
    ['Un adversaire se blesse et tombe. Que fait un joueur fair-play qui a le ballon ?', 'il met le ballon en dehors du terrain pour arrêter le jeu', ['il fonce marquer un but', 'il se moque de lui', 'il continue comme si de rien n’était'], 'Ensuite, l’autre équipe rend le ballon : c’est une belle tradition de fair-play.'],
    ['Pourquoi faut-il s’échauffer avant le sport ?', 'pour préparer ses muscles et éviter de se blesser', ['pour avoir chaud en hiver seulement', 'pour se fatiguer avant de jouer', 'ça ne sert à rien'], 'Quelques minutes de course douce et de mouvements préparent le cœur et les muscles à l’effort.'],
    ['Que faut-il boire pendant et après le sport ?', 'de l’eau', ['du soda', 'du café', 'rien du tout'], 'En transpirant, on perd de l’eau. Il faut boire régulièrement, par petites gorgées.'],
    ['Combien de temps d’activité physique conseille-t-on par jour aux enfants ?', 'au moins 1 heure', ['5 minutes', '10 heures', 'aucune'], 'Courir, jouer dehors, faire du vélo, nager : au moins 60 minutes par jour aident à grandir en bonne santé.'],
    ['Qu’est-ce que le dopage ?', 'prendre des produits interdits pour être plus fort', ['boire de l’eau', 'bien dormir avant un match', 'manger des pâtes'], 'Le dopage est de la triche, et il est dangereux pour la santé. Les sportifs sont contrôlés.'],
    ['Dans une équipe, que veut dire « jouer collectif » ?', 'faire des passes et aider ses coéquipiers', ['garder le ballon tout le temps', 'jouer tout seul pour marquer', 'ne jamais défendre'], 'Une équipe qui se fait des passes est plus forte qu’un joueur seul, même très bon.'],
    ['Que fait l’arbitre quand il siffle la fin du match ?', 'il donne trois coups de sifflet', ['il lance le ballon en l’air', 'il sort un carton vert', 'il serre la main du gagnant seulement'], 'Au football, trois coups de sifflet marquent la fin du match.'],
  ];
  const SP7_TF = [
    ['On a le droit de tricher si l’arbitre ne voit rien.', false, 'Le fair-play compte même quand personne ne regarde : on joue pour le plaisir et le respect.'],
    ['Après l’effort, il est bon de s’étirer doucement et de boire.', true, 'C’est le retour au calme : on aide le corps à récupérer.'],
    ['Un sportif doit respecter les décisions de l’arbitre.', true, 'L’arbitre fait respecter les règles pour tout le monde.'],
    ['Gagner est la seule chose qui compte en sport.', false, 'Progresser, s’amuser et respecter les autres comptent tout autant.'],
  ];
  A.GEN.SP7 = {
    main: (tier) => mix([[4, () => pickFact('SP7', 'f', tier === 1 ? SP7_FACTS.slice(0, 6) : SP7_FACTS)], [2, () => trueFalse('SP7', 'vf', SP7_TF)]]),
    defi: () => mix([[3, () => pickFact('SP7', 'f', SP7_FACTS.slice(3))], [1, () => trueFalse('SP7', 'vf', SP7_TF)]]),
  };

  /* ===================== Leçons ===================== */
  L('SP1',
    [H('Le sport le plus joué', 'Le football se joue dans tous les pays du monde, dans la rue comme dans les grands stades. Mais connais-tu vraiment ses règles ?'), H('L’homme au sifflet', 'Pourquoi l’arbitre siffle-t-il ? Pourquoi un carton jaune, un corner, un penalty ?')],
    [
      H('Le jeu', 'Deux équipes de 11 joueurs, dont un gardien. Il faut mettre le ballon dans le but adverse. Seul le gardien peut le toucher à la main, dans sa surface. Un match dure 2 × 45 minutes.'),
      H('Remettre le ballon en jeu', 'Sur le côté : la touche, à deux mains au-dessus de la tête. Derrière le but : le corner (si un défenseur l’a fait sortir) ou la sortie de but.'),
      H('Les fautes', 'Pousser, faire un croche-pied, toucher le ballon de la main : coup franc. Dans la surface de réparation : penalty, tiré à 11 mètres. Carton jaune = avertissement, carton rouge = exclusion.'),
    ],
    H('Pour aller plus loin', 'Le premier ballon de football était souvent une vessie de cochon gonflée, recouverte de cuir. Aujourd’hui, les ballons des grandes compétitions contiennent parfois une puce électronique !')
  );
  L('SP2',
    [H('Avec les mains', 'Au basket et au handball, on joue à la main. Mais on n’a pas le droit de courir avec le ballon n’importe comment !'), H('Deux, trois ou un point ?', 'Au basket, tous les paniers ne valent pas pareil. Pourquoi ?')],
    [
      H('Le basket', '5 joueurs par équipe. On avance en dribblant. Panier : 2 points, 3 points de loin, 1 point pour un lancer franc. Le panier est à 3,05 m. Plus de deux pas sans dribbler : « marcher ».'),
      H('Le handball', '7 joueurs dont un gardien. Seul le gardien entre dans la zone des 6 mètres. 3 pas et 3 secondes maximum avec le ballon. Grosse faute près du but : jet de 7 mètres.'),
    ],
    H('Pour aller plus loin', 'Le basket a été inventé en 1891 par un professeur canadien, James Naismith. Les premiers paniers étaient de vrais paniers à pêches, sans trou : il fallait une échelle pour récupérer le ballon !')
  );
  L('SP3',
    [H('Savoir nager, c’est vital', 'Nager, c’est un plaisir, mais c’est surtout une question de sécurité. Que faut-il savoir pour profiter de l’eau sans danger ?'), H('Le drapeau de la plage', 'Sur la plage, un drapeau flotte près du poste de secours. Sa couleur change. Que veut-elle dire ?')],
    [
      H('Les quatre nages', 'Le crawl (le plus rapide), la brasse (comme une grenouille), le dos et le papillon (les deux bras ensemble).'),
      H('À la piscine', 'Douche avant de nager, bonnet si demandé, on ne court pas au bord, on ne pousse personne dans l’eau.'),
      V('À la plage', 'On se baigne dans la zone surveillée. Drapeau vert : baignade sans danger particulier. Jaune : prudence. Rouge : interdit.', () => FLAGS.map((f) => flagSVG(f[2])).join('')),
      H('En cas de problème', 'On alerte immédiatement un adulte ou un maître-nageur. Pour se reposer, on flotte sur le dos en faisant l’étoile.'),
    ],
    H('Pour aller plus loin', 'Le nageur américain Michael Phelps a gagné 23 médailles d’or olympiques, un record. Et Léon Marchand, nageur français, a gagné 4 médailles d’or aux Jeux de Paris en 2024 !')
  );
  L('SP4',
    [H('Un ballon pas comme les autres', 'Au rugby, le ballon est ovale et on doit faire les passes… vers l’arrière ! Étrange, non ?'), H('Ne pas laisser tomber', 'Au volley, la balle ne doit jamais toucher le sol de ton camp. Et tu n’as que trois touches pour la renvoyer.')],
    [
      H('Le rugby', '15 joueurs par équipe. Passes à la main vers l’arrière, mais on peut taper au pied vers l’avant. Essai : 5 points, transformation : 2, pénalité ou drop : 3. Un match dure 2 × 40 minutes.'),
      H('Le volley', '6 joueurs par équipe, de chaque côté d’un filet. 3 touches au maximum, on frappe la balle sans la tenir, on ne touche pas le filet. Un set se gagne en 25 points avec 2 points d’écart.'),
    ],
    H('Pour aller plus loin', 'La légende dit que le rugby est né en 1823 dans l’école anglaise de la ville de Rugby, quand un élève, William Webb Ellis, a pris le ballon dans ses mains pendant un match de football.')
  );
  L('SP5',
    [H('15, 30, 40, jeu !', 'Au tennis, on ne compte pas 1, 2, 3. Pourquoi des nombres si bizarres ?'), H('Une raquette, plusieurs sports', 'Tennis, badminton, tennis de table : trois sports de raquette, trois façons de jouer.')],
    [
      H('Le tennis', 'Points : 0, 15, 30, 40, jeu. À 40-40, c’est « égalité » : il faut deux points de suite. 6 jeux font un set. Un seul rebond permis. Roland-Garros se joue sur terre battue à Paris.'),
      H('Le badminton', 'On frappe un volant au-dessus d’un filet, sans qu’il touche le sol. Les sets se jouent en 21 points.'),
      H('Le tennis de table', 'Au service, la balle rebondit d’abord sur sa table, puis sur celle de l’adversaire. Les sets se jouent en 11 points.'),
    ],
    H('Pour aller plus loin', 'Le volant de badminton est le projectile le plus rapide de tous les sports de raquette : au smash, il a dépassé 500 km/h !')
  );
  L('SP6',
    [H('Courir, sauter, lancer', 'L’athlétisme est le plus vieux sport du monde : déjà dans la Grèce antique, on courait et on lançait le disque.'), H('La flamme olympique', 'Tous les 4 ans, une flamme est allumée en Grèce et voyage jusqu’à la ville des Jeux. Pourquoi ?')],
    [
      H('L’athlétisme', 'Des courses (100 m, haies, relais, marathon de 42,195 km), des sauts (longueur, hauteur, triple saut, perche) et des lancers (poids, disque, javelot, marteau).'),
      V('Les Jeux olympiques', 'Ils ont lieu tous les 4 ans. Les 5 anneaux représentent les 5 continents. Pierre de Coubertin les a fait renaître en 1896. Paris les a accueillis en 2024.', ringsSVG),
      H('Les règles', 'Un faux départ, et c’est l’élimination. Au relais, on se passe le témoin dans une zone précise. Au saut en longueur, on ne doit pas mordre la planche.'),
    ],
    H('Pour aller plus loin', 'Le Jamaïcain Usain Bolt a couru le 100 mètres en 9 secondes et 58 centièmes en 2009 : environ 37 km/h de moyenne, avec des pointes à plus de 44 km/h !')
  );
  L('SP7',
    [H('Bien gagner, bien perdre', 'Gagner, c’est super. Mais savoir perdre, c’est aussi important. Qu’est-ce qu’un vrai sportif ?'), H('Le sport, c’est la santé', 'Pourquoi les médecins disent-ils que bouger chaque jour est si important ?')],
    [
      H('Le fair-play', 'Respecter les règles, l’arbitre, ses coéquipiers et ses adversaires. On serre la main à la fin du match, qu’on gagne ou qu’on perde. On ne triche pas.'),
      H('L’arbitre', 'Il fait respecter les règles. Ses décisions s’acceptent, même quand on n’est pas d’accord. Au sport à l’école, chacun peut être arbitre à son tour.'),
      H('La santé', 'On s’échauffe avant l’effort, on boit de l’eau, on s’étire doucement après. Au moins une heure d’activité physique par jour pour les enfants. Le dopage est interdit et dangereux.'),
    ],
    H('Pour aller plus loin', 'Aux Jeux de 1936, l’athlète allemand Luz Long a donné un conseil à son rival américain Jesse Owens au saut en longueur. Owens a gagné l’or, et les deux sont restés amis toute leur vie.')
  );
})(typeof window !== 'undefined' ? window : globalThis);
