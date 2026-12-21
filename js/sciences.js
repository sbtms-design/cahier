/* Module Sciences et technologie, du CE2 au CM2 : plantes, alimentation, chaînes alimentaires, matériaux, électricité, mécanismes, énergie, météo et saisons, volcans et séismes. (Les animaux, le corps humain, l'eau et le système solaire sont dans la culture générale.) */
(function (g) {
  const A = g.A;
  const { R, pick, shuffle } = A;
  const { subject, qcm, pickFact, trueFalse, sortQ, oddQ, mix, L, H, V, T, fp } = A.MAT;

  const domains = [
    { id: 'V', name: 'Le vivant', color: '--geo' },
    { id: 'M', name: 'Matière et énergie', color: '--frac' },
    { id: 'T', name: 'Objets techniques', color: '--mes' },
    { id: 'P', name: 'La planète Terre', color: '--calc' },
  ];
  const notions = [
    { code: 'ST1', domain: 'V', title: 'Les plantes : besoins et cycle de vie', short: 'Les plantes', level: 'CE2', prereq: [] },
    { code: 'ST2', domain: 'T', title: 'Les matériaux et leurs propriétés', short: 'Les matériaux', level: 'CE2', prereq: [] },
    { code: 'ST3', domain: 'M', title: 'L’électricité : les circuits simples', short: 'L’électricité', level: 'CE2', prereq: [] },
    { code: 'ST4', domain: 'V', title: 'Bien manger et digérer', short: 'L’alimentation', level: 'CM1', prereq: ['ST1'] },
    { code: 'ST5', domain: 'V', title: 'Les chaînes alimentaires', short: 'Qui mange qui ?', level: 'CM1', prereq: ['ST1'] },
    { code: 'ST6', domain: 'T', title: 'Leviers, engrenages et mécanismes', short: 'Les mécanismes', level: 'CM1', prereq: ['ST2'] },
    { code: 'ST7', domain: 'P', title: 'La météo, le climat et les saisons', short: 'Météo et saisons', level: 'CM1', prereq: [] },
    { code: 'ST8', domain: 'M', title: 'L’énergie : renouvelable ou pas ?', short: 'L’énergie', level: 'CM2', prereq: ['ST3'] },
    { code: 'ST9', domain: 'P', title: 'Volcans et séismes', short: 'Volcans et séismes', level: 'CM2', prereq: ['ST7'] },
  ];
  const upcoming = {
    V: ['La reproduction des animaux', 'Les fossiles et l’évolution'],
    M: ['La lumière et les ombres', 'Le mouvement et la vitesse'],
    T: ['Programmer un robot', 'Comment marche un ordinateur ?'],
    P: ['Préserver la biodiversité'],
  };
  subject('sciences', 'Sciences', { domains, notions, upcoming, tint: { bg: '#2e8b57', sh: '#1d5e3a' } });

  const st = (p, c) => ((p.notions || {})[c] || {}).stars || 0;
  A.BADGES_EXTRA = (A.BADGES_EXTRA || []).concat([
    { id: 'electricien', name: 'Électricien', desc: 'L’électricité à 3 étoiles', test: (p) => st(p, 'ST3') >= 3 },
    { id: 'jardinier', name: 'Jardinier', desc: 'Plantes et chaînes alimentaires réussies', test: (p) => st(p, 'ST1') >= 1 && st(p, 'ST5') >= 1 },
    { id: 'volcanologue', name: 'Volcanologue', desc: 'Volcans et séismes à 2 étoiles', test: (p) => st(p, 'ST9') >= 2 },
  ]);
  const W = (x) => x.charAt(0).toUpperCase() + x.slice(1);

  /* ===================== ST1 : les plantes ===================== */
  const PARTS = ['les racines', 'la tige', 'une feuille', 'la fleur', 'un fruit'];
  function plantSVG(hl) {
    const c = (i, col) => (hl === i ? '#ff8a00' : col);
    let s = '<svg viewBox="0 0 240 230" role="img" aria-label="Plante" style="max-width:240px"><rect x="0" y="160" width="240" height="70" fill="#c89f74"/>';
    s += `<path d="M120 165 l-22 40 M120 165 l-4 50 M120 165 l20 38 M108 188 l-14 8 M132 190 l14 10" stroke="${c(0, '#7a5232')}" stroke-width="${hl === 0 ? 6 : 4}" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M120 165 V58" stroke="${c(1, '#3f8f3a')}" stroke-width="${hl === 1 ? 9 : 7}" stroke-linecap="round"/>`;
    s += `<path d="M120 130 q-48 -10 -58 -36 q38 0 58 36z" fill="${c(2, '#5cb85c')}"/><path d="M120 108 q44 -6 54 -32 q-36 2 -54 32z" fill="#5cb85c"/>`;
    s += `<path d="M120 145 q30 6 38 22" stroke="#3f8f3a" stroke-width="4" fill="none"/><circle cx="160" cy="170" r="11" fill="${c(4, '#e0473c')}"/><path d="M160 159 v-5" stroke="#3f8f3a" stroke-width="3"/>`;
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; s += `<ellipse cx="${120 + 16 * Math.cos(a)}" cy="${44 + 16 * Math.sin(a)}" rx="12" ry="8" transform="rotate(${(a * 180) / Math.PI} ${120 + 16 * Math.cos(a)} ${44 + 16 * Math.sin(a)})" fill="${c(3, '#f4a6c8')}"/>`; }
    s += `<circle cx="120" cy="44" r="9" fill="#ffd23f"/>`;
    if (hl != null) { const pos = [[96, 200], [126, 75], [80, 105], [120, 44], [160, 170]][hl]; s += `<circle cx="${pos[0]}" cy="${pos[1]}" r="26" fill="none" stroke="#ff8a00" stroke-width="4" stroke-dasharray="6 4"/>`; }
    return s + '</svg>';
  }
  const partQ = () => {
    const i = R(0, 4);
    return qcm('ST1', 'part' + i, 'Comment s’appelle la partie de la plante entourée en orange ?', PARTS[i], PARTS, `C’est ${PARTS[i]}.`, 'De bas en haut : les racines dans la terre, la tige, les feuilles, la fleur. Le fruit naît de la fleur.', { visual: plantSVG(i) });
  };
  const ROLES = [
    ['les racines', 'à puiser l’eau et les sels minéraux dans le sol'], ['la tige', 'à transporter la sève et à porter les feuilles'],
    ['les feuilles', 'à fabriquer la nourriture de la plante grâce à la lumière'], ['la fleur', 'à se reproduire : elle deviendra un fruit'], ['le fruit', 'à contenir et protéger les graines'],
  ];
  const roleQ = () => { const i = R(0, 4); return qcm('ST1', 'role' + i, `À quoi ${/^les /.test(ROLES[i][0]) ? 'servent' : 'sert'} ${ROLES[i][0]} ?`, ROLES[i][1], ROLES.map((r) => r[1]), `${W(ROLES[i][0])} ${/^les /.test(ROLES[i][0]) ? 'servent' : 'sert'} ${ROLES[i][1]}.`, 'Racines : boire. Tige : transporter. Feuilles : fabriquer la nourriture. Fleur : se reproduire. Fruit : protéger les graines.'); };
  const ST1_FACTS = [
    ['De quoi une plante verte a-t-elle besoin pour grandir ?', 'd’eau, de lumière, d’air et de sels minéraux', ['de sucre et de lait', 'seulement d’eau', 'de noir et de froid'], 'Sans lumière, une plante jaunit et finit par mourir. Sans eau, elle se dessèche.'],
    ['Qu’est-ce que la germination ?', 'la graine qui se réveille et donne une petite plante', ['la plante qui fane', 'la fleur qui s’ouvre', 'la chute des feuilles'], 'Avec de l’eau, de l’air et une bonne température, la graine germe : une racine puis une tige sortent.'],
    ['Une graine a-t-elle besoin de lumière pour germer ?', 'non, il lui faut surtout de l’eau, de l’air et de la chaleur', ['oui, absolument', 'oui, et du sucre', 'non, il lui faut du froid'], 'Une graine germe même dans le noir, sous la terre ! C’est ensuite la jeune plante qui a besoin de lumière.'],
    ['Quel insecte aide les fleurs à devenir des fruits en transportant le pollen ?', 'l’abeille', ['la fourmi', 'le moustique', 'la puce'], 'En butinant, l’abeille transporte le pollen d’une fleur à l’autre : c’est la pollinisation.'],
    ['D’où vient un fruit ?', 'd’une fleur', ['d’une racine', 'd’une feuille', 'de la terre directement'], 'Après la pollinisation, la fleur se fane et une partie se transforme en fruit, avec les graines dedans.'],
    ['La tomate est-elle un fruit, pour un scientifique ?', 'oui, car elle vient d’une fleur et contient des graines', ['non, c’est une racine', 'non, c’est une tige', 'non, c’est une feuille'], 'Pour les botanistes, un fruit vient d’une fleur et porte les graines : tomate, courgette, poivron sont des fruits !'],
    ['Comment les graines du pissenlit voyagent-elles ?', 'avec le vent, grâce à leurs petits parachutes', ['dans la poche des jardiniers seulement', 'en roulant', 'elles ne bougent jamais'], 'Le vent emporte les graines du pissenlit très loin. D’autres voyagent grâce aux animaux, ou à l’eau comme la noix de coco.'],
    ['Que fabriquent les feuilles grâce à la lumière du soleil ?', 'la nourriture de la plante (des sucres)', ['de l’eau salée', 'des graines', 'du bois mort'], 'C’est la photosynthèse : avec la lumière, l’eau et le gaz carbonique de l’air, la feuille fabrique des sucres et rejette de l’oxygène.'],
    ['Quel gaz les plantes rejettent-elles le jour, et que nous respirons ?', 'l’oxygène', ['la fumée', 'la vapeur de sel', 'le gaz carbonique seulement'], 'Les plantes produisent de l’oxygène : les forêts et les algues des océans sont nos « poumons verts ».'],
    ['Dans quel ordre se passe la vie d’une plante à fleurs ?', 'graine, germination, plante, fleur, fruit', ['fleur, graine, racine, tige', 'fruit, feuille, racine, graine', 'tige, fleur, racine, graine'], 'C’est un cycle : le fruit contient des graines, qui donneront de nouvelles plantes.'],
    ['Comment s’appelle le liquide qui circule dans la plante ?', 'la sève', ['le sang', 'la lave', 'le miel'], 'La sève transporte l’eau, les sels minéraux et les sucres dans toute la plante.'],
  ];
  A.GEN.ST1 = {
    main: (tier) => mix([[2, partQ], [tier >= 2 ? 2 : 1, roleQ], [4, () => pickFact('ST1', 'f', tier === 1 ? ST1_FACTS.slice(0, 6) : ST1_FACTS)]]),
    defi: () => mix([[1, roleQ], [3, () => pickFact('ST1', 'f', ST1_FACTS.slice(4))]]),
  };

  /* ===================== ST2 : les matériaux ===================== */
  const MADE = {
    'le bois': ['une table de pique-nique', 'un crayon à papier', 'une cuillère de cuisine en bois', 'un tonneau'],
    'le métal': ['une casserole', 'un trombone', 'une clé', 'une canette'],
    'le verre': ['une vitre', 'un pot de confiture', 'une bouteille de vin', 'des lunettes de vue'],
    'le plastique': ['une brosse à dents', 'une bouteille d’eau', 'une règle transparente souple', 'un seau de plage'],
    'le tissu': ['un tee-shirt', 'un drap', 'un rideau', 'une chaussette'],
  };
  const magnetQ = () => {
    const yes = ['un clou en fer', 'un trombone en acier', 'une vis en acier', 'une aiguille en acier'];
    const no = ['une canette en aluminium', 'un bouchon en liège', 'une gomme', 'une bille en verre', 'une règle en plastique', 'un fil de cuivre', 'une bague en or'];
    const good = A.chance(0.5);
    const item = pick(good ? yes : no);
    const choices = ['oui', 'non'];
    return { form: 'qcm', fp: fp('ST2', 'aimant', item), text: `Un aimant attire-t-il ${item} ?`, choices, answer: good ? 0 : 1, solution: good ? 'Oui : l’aimant attire le fer et l’acier (l’acier est fait surtout de fer).' : `Non : un aimant attire le fer et l’acier, mais pas ${item}.`, hint: 'Un aimant n’attire pas tous les métaux : surtout le fer et l’acier.' };
  };
  const ST2_FACTS = [
    ['Quel matériau est transparent ?', 'le verre', ['le bois', 'le carton', 'la pierre'], 'On voit à travers le verre : c’est pour ça qu’on en fait des fenêtres.'],
    ['Avec quoi fabrique-t-on le papier et le carton ?', 'avec du bois', ['avec du sable', 'avec du pétrole', 'avec de la laine'], 'On broie le bois pour en faire une pâte, qu’on étale et qu’on sèche : c’est le papier. On peut aussi recycler les vieux papiers.'],
    ['Avec quoi fabrique-t-on la plupart des plastiques ?', 'avec du pétrole', ['avec du bois', 'avec du sable', 'avec du lait'], 'Le plastique est un matériau fabriqué par l’homme, surtout à partir du pétrole.'],
    ['Avec quoi fabrique-t-on le verre ?', 'avec du sable chauffé très fort', ['avec de l’eau gelée', 'avec du plastique', 'avec du sel'], 'Le sable, fondu vers 1 500 °C, devient du verre. On peut lui donner toutes les formes quand il est chaud.'],
    ['Quel matériau peut être recyclé à l’infini ?', 'le verre', ['le papier', 'le bois', 'les épluchures'], 'Une bouteille en verre peut être fondue et refaite autant de fois qu’on veut, sans perdre en qualité.'],
    ['Dans quelle poubelle jette-t-on une bouteille en verre ?', 'dans le conteneur à verre', ['dans le compost', 'dans les toilettes', 'par terre'], 'Le verre se trie à part. Les épluchures vont au compost, les emballages dans la poubelle de tri.'],
    ['Pourquoi les casseroles ont-elles souvent un manche en plastique ou en bois ?', 'parce que ces matériaux laissent mal passer la chaleur', ['pour faire joli', 'pour qu’elles soient lourdes', 'pour qu’elles flottent'], 'Le métal conduit bien la chaleur (il chauffe vite), le bois et le plastique beaucoup moins : on ne se brûle pas.'],
    ['Quel matériau est d’origine naturelle ?', 'la laine', ['le plastique', 'le béton', 'le nylon'], 'La laine vient du mouton, le coton d’une plante, le bois des arbres. Le plastique et le nylon sont fabriqués par l’homme.'],
    ['Pourquoi construit-on des bateaux en bois depuis très longtemps ?', 'parce que le bois flotte', ['parce que le bois est transparent', 'parce que le bois est magnétique', 'parce que le bois coule'], 'Le bois est plus léger que l’eau : il flotte. Les grands bateaux en acier flottent grâce à leur forme creuse remplie d’air.'],
    ['Combien de temps une bouteille en plastique met-elle à disparaître dans la nature ?', 'plusieurs centaines d’années', ['une semaine', 'un mois', 'un an'], 'Le plastique se dégrade très lentement : c’est pour ça qu’il faut le trier et le recycler, pas le jeter dans la nature.'],
  ];
  A.GEN.ST2 = {
    main: (tier) => mix([
      [3, () => sortQ('ST2', 'mat', MADE, (x) => `En quel matériau est le plus souvent fabriqué(e) ${x} ?`, (x, c) => `${W(x)} est le plus souvent en ${c.replace(/^le /, '')}.`, 'Pense à l’objet dans ta main : est-il lourd et froid (métal), transparent (verre), souple (plastique, tissu) ?')],
      [tier >= 2 ? 2 : 1, magnetQ],
      [3, () => pickFact('ST2', 'f', tier === 1 ? ST2_FACTS.slice(0, 6) : ST2_FACTS)],
    ]),
    defi: () => mix([[2, magnetQ], [1, () => oddQ('ST2', 'odd', MADE, (c) => `Trois de ces objets sont souvent en ${c.replace(/^le /, '')}. Lequel ne l’est pas ?`)], [3, () => pickFact('ST2', 'f', ST2_FACTS.slice(4))]]),
  };

  /* ===================== ST3 : l'électricité ===================== */
  const COND = ['un clou en fer', 'une cuillère en métal', 'un trombone', 'une feuille d’aluminium', 'une clé'];
  const ISOL = ['une gomme', 'un bâton en bois', 'une règle en plastique', 'un élastique', 'un bouchon en liège', 'un morceau de verre', 'une feuille de papier'];
  // Circuit : pile à gauche, ampoule en haut, interrupteur à droite, objet (ou fil) en bas
  function circuitSVG(o) {
    const on = o.light;
    let s = '<svg viewBox="0 0 300 220" role="img" aria-label="Circuit électrique" style="max-width:320px">';
    const wire = (d) => `<path d="${d}" stroke="#c0392b" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += wire('M60 95 V40 H130') + wire('M170 40 H240 V80') + wire('M240 140 V180 H190') + wire('M110 180 H60 V125');
    // pile
    s += '<rect x="38" y="95" width="44" height="30" rx="4" fill="#2b2b2b"/><rect x="38" y="95" width="44" height="12" rx="4" fill="#e2a400"/>' + T(70, 118, '−', { c: '#fff', s: 14 }) + T(50, 105, '+', { c: '#2b2b2b', s: 12 });
    // ampoule
    if (on) s += '<circle cx="150" cy="32" r="30" fill="#fff3a0" opacity=".8"/>';
    s += `<circle cx="150" cy="30" r="16" fill="${on ? '#ffe14d' : '#e8eef0'}" stroke="#7a8b90" stroke-width="3"/><rect x="140" y="44" width="20" height="10" fill="#9aa"/><path d="M130 40 H140 M160 40 H170" stroke="#c0392b" stroke-width="5"/>`;
    // interrupteur
    s += '<circle cx="240" cy="82" r="5" fill="#333"/><circle cx="240" cy="138" r="5" fill="#333"/>';
    s += o.open ? '<path d="M240 138 L272 92" stroke="#333" stroke-width="6" stroke-linecap="round"/>' : '<path d="M240 138 L240 82" stroke="#333" stroke-width="6" stroke-linecap="round"/>';
    s += T(230, 114, o.open ? 'ouvert' : 'fermé', { s: 13, a: 'end' });
    // objet entre les pinces
    if (o.obj) s += `<rect x="108" y="168" width="84" height="24" rx="6" fill="${o.cond ? '#b9c4c9' : '#f2d7a6'}" stroke="#7a8b90" stroke-width="2"/>` + T(150, 212, o.obj, { s: 13, w: 700 });
    else s += wire('M110 180 H190');
    return s + '</svg>';
  }
  function circuitQ(tier) {
    const open = A.chance(tier === 1 ? 0.5 : 0.35);
    const hasObj = tier >= 2 && A.chance(0.7);
    const cond = hasObj && A.chance(0.5);
    const obj = hasObj ? pick(cond ? COND : ISOL) : null;
    const light = !open && (!hasObj || cond);
    const choices = ['oui, elle s’allume', 'non, elle reste éteinte'];
    const why = open ? 'L’interrupteur est ouvert : le circuit est coupé, le courant ne passe pas.' : hasObj ? (cond ? `L’interrupteur est fermé et ${obj} est en métal : il conduit l’électricité, le circuit est fermé.` : `${W(obj)} est un isolant : le courant ne passe pas, même si l’interrupteur est fermé.`) : 'L’interrupteur est fermé : le circuit fait une boucle complète, le courant passe.';
    return { form: 'qcm', fp: fp('ST3', 'circ', open, obj), text: 'Dans ce circuit, l’ampoule s’allume-t-elle ?', choices, answer: light ? 0 : 1, solution: why, hint: 'Le courant doit pouvoir faire tout le tour, de la pile à la pile, sans être coupé.', visual: circuitSVG({ open, obj, cond, light: false }) };
  }
  const condQ = () => {
    const c = A.chance(0.5);
    const item = pick(c ? COND : ISOL);
    return qcm('ST3', 'cond-' + item, `${W(item)} : conducteur ou isolant ?`, c ? 'conducteur : le courant passe' : 'isolant : le courant ne passe pas', ['conducteur : le courant passe', 'isolant : le courant ne passe pas'], c ? `${W(item)} est en métal : les métaux conduisent l’électricité.` : `${W(item)} n’est pas en métal : c’est un isolant.`, 'Les métaux sont conducteurs. Le bois, le plastique, le verre, le caoutchouc, le papier sont isolants.', { n: 2, keepOrder: ['conducteur : le courant passe', 'isolant : le courant ne passe pas'] });
  };
  const ST3_FACTS = [
    ['Pour qu’une ampoule s’allume, comment doit être le circuit ?', 'fermé : une boucle sans coupure', ['ouvert', 'coupé au milieu', 'sans pile'], 'Le courant circule seulement dans un circuit fermé : de la pile, par les fils et l’ampoule, et retour à la pile.'],
    ['À quoi sert un interrupteur ?', 'à ouvrir ou fermer le circuit', ['à fabriquer l’électricité', 'à rendre l’ampoule plus jolie', 'à refroidir les fils'], 'Interrupteur fermé : le courant passe. Interrupteur ouvert : le circuit est coupé.'],
    ['Combien de bornes a une pile plate ?', '2 : une borne + et une borne −', ['1', '3', '10'], 'La pile a deux bornes. Il faut relier chacune à un côté de l’ampoule pour fermer le circuit.'],
    ['Pourquoi ne faut-il jamais toucher une prise électrique avec un objet ?', 'parce que le courant du secteur peut tuer', ['parce que la prise est fragile', 'parce que ça fait du bruit', 'parce que ça use la prise'], 'Le courant des prises (230 volts) est très dangereux. Les piles de l’école (4,5 V) ne sont pas dangereuses.'],
    ['Pourquoi ne faut-il pas utiliser un appareil électrique dans le bain ?', 'parce que l’eau conduit l’électricité', ['parce que l’eau éteint l’électricité', 'parce que l’appareil va rouiller', 'parce que c’est interdit le dimanche'], 'L’eau du robinet conduit le courant : on risque l’électrocution.'],
    ['Pourquoi les fils électriques sont-ils entourés de plastique ?', 'le plastique est isolant : il nous protège', ['pour que les fils soient plus solides', 'pour la couleur', 'pour que le courant aille plus vite'], 'Le métal à l’intérieur conduit le courant, la gaine en plastique isolant empêche de prendre une décharge.'],
    ['Qu’est-ce qu’un court-circuit ?', 'quand on relie directement les deux bornes de la pile', ['quand l’ampoule est trop petite', 'quand le fil est trop long', 'quand on éteint la lumière'], 'Le courant ne passe plus par l’ampoule : la pile chauffe et s’use très vite. Avec le secteur, ça peut provoquer un incendie.'],
    ['Qui a inventé l’ampoule électrique qui dure longtemps, en 1879 ?', 'Thomas Edison', ['Louis Pasteur', 'Gustave Eiffel', 'Jules Verne'], 'Edison a mis au point une ampoule à filament qui brillait de longues heures.'],
    ['Le corps humain conduit-il l’électricité ?', 'oui, c’est pour ça que c’est dangereux', ['non, jamais', 'seulement les cheveux', 'seulement quand on dort'], 'Notre corps contient beaucoup d’eau salée : il laisse passer le courant. C’est pour ça que le secteur est dangereux.'],
  ];
  A.GEN.ST3 = {
    main: (tier) => mix([[4, () => circuitQ(tier)], [tier >= 2 ? 2 : 1, condQ], [3, () => pickFact('ST3', 'f', tier === 1 ? ST3_FACTS.slice(0, 6) : ST3_FACTS)]]),
    defi: () => mix([[3, () => circuitQ(3)], [1, condQ], [2, () => pickFact('ST3', 'f', ST3_FACTS.slice(4))]]),
  };

  /* ===================== ST4 : bien manger et digérer ===================== */
  const FOODS = {
    'les fruits et légumes': ['une pomme', 'des carottes', 'des haricots verts', 'une banane', 'une salade'],
    'les féculents': ['du pain', 'des pâtes', 'du riz', 'des pommes de terre', 'des lentilles'],
    'les produits laitiers': ['un yaourt', 'du fromage', 'du lait'],
    'viande, poisson et œufs': ['un steak', 'du poisson pané', 'un œuf dur', 'du poulet'],
    'les produits sucrés': ['des bonbons', 'du soda', 'de la confiture', 'un gâteau'],
  };
  const TEETH = [['les incisives', 'couper les aliments'], ['les canines', 'déchirer les aliments'], ['les molaires', 'broyer et écraser les aliments']];
  const teethQ = () => { const i = R(0, 2); return qcm('ST4', 'dent' + i, `À quoi servent ${TEETH[i][0]} ?`, `à ${TEETH[i][1]}`, TEETH.map((t) => `à ${t[1]}`), `${W(TEETH[i][0])} servent à ${TEETH[i][1]}.`, 'Devant : couper. Les pointues : déchirer. Au fond : broyer.', { keepOrder: TEETH.map((t) => `à ${t[1]}`), n: 3 }); };
  const ORGANS = ['la bouche', 'l’œsophage', 'l’estomac', 'l’intestin grêle', 'le gros intestin'];
  const organQ = () => {
    const i = R(0, 3);
    return qcm('ST4', 'org' + i, `Pendant la digestion, où vont les aliments après ${ORGANS[i]} ?`, ORGANS[i + 1], ORGANS.filter((_, k) => k !== i), `Le trajet : ${ORGANS.join(', ')}. Après ${ORGANS[i]}, c’est ${ORGANS[i + 1]}.`, 'Bouche, œsophage, estomac, intestin grêle, gros intestin.');
  };
  const ST4_FACTS = [
    ['Quelle est la seule boisson indispensable ?', 'l’eau', ['le soda', 'le jus de fruits', 'le sirop'], 'L’eau est la seule boisson dont le corps a vraiment besoin. Les sodas sont pleins de sucre.'],
    ['Combien de portions de fruits et légumes conseille-t-on par jour ?', 'au moins 5', ['1', 'aucune', '20'], 'Le conseil « 5 fruits et légumes par jour » aide à rester en bonne santé : vitamines, fibres…'],
    ['À quoi servent surtout les féculents (pain, pâtes, riz) ?', 'à donner de l’énergie pour toute la journée', ['à rendre les dents blanches', 'à fabriquer les os', 'à rien'], 'Les féculents donnent une énergie qui dure : idéal avant de courir ou de réfléchir.'],
    ['À quoi servent surtout les produits laitiers ?', 'à apporter du calcium pour les os et les dents', ['à voir dans le noir', 'à donner des muscles en un jour', 'à faire pousser les cheveux'], 'Le lait, le yaourt et le fromage apportent du calcium, qui rend les os solides.'],
    ['Quel est le repas le plus important pour bien commencer la journée ?', 'le petit-déjeuner', ['le goûter', 'le dîner', 'le grignotage'], 'Après la nuit, le corps a besoin d’énergie : un bon petit-déjeuner aide à bien travailler le matin.'],
    ['Combien d’heures un enfant de ton âge doit-il dormir environ ?', 'environ 10 heures', ['3 heures', '5 heures', '15 heures'], 'Entre 6 et 12 ans, on conseille 9 à 12 heures de sommeil. Le sommeil aide à grandir et à retenir ce qu’on apprend.'],
    ['Où les aliments sont-ils brassés avec un liquide acide ?', 'dans l’estomac', ['dans la bouche', 'dans les poumons', 'dans le cœur'], 'L’estomac malaxe les aliments avec le suc gastrique, très acide, pendant plusieurs heures.'],
    ['Où les nutriments passent-ils dans le sang ?', 'dans l’intestin grêle', ['dans l’œsophage', 'dans les dents', 'dans le nez'], 'L’intestin grêle, long de 6 à 7 mètres, laisse passer les nutriments dans le sang.'],
    ['Pourquoi faut-il se brosser les dents après les repas ?', 'pour éviter les caries', ['pour avoir faim', 'pour digérer plus vite', 'pour grandir'], 'Les bactéries de la bouche mangent les restes de sucre et attaquent les dents : ce sont les caries.'],
    ['Combien de dents de lait un enfant a-t-il ?', '20', ['32', '10', '50'], 'Un enfant a 20 dents de lait. Un adulte en a jusqu’à 32.'],
  ];
  A.GEN.ST4 = {
    main: (tier) => mix([
      [3, () => sortQ('ST4', 'fam', FOODS, (x) => `Dans quelle famille d’aliments ranges-tu ${x} ?`, (x, c) => `${W(x)} : c’est dans ${c}.`, 'Fruits et légumes, féculents, produits laitiers, viande-poisson-œufs, produits sucrés.')],
      [1, teethQ],
      [tier >= 2 ? 1 : 0, organQ],
      [3, () => pickFact('ST4', 'f', tier === 1 ? ST4_FACTS.slice(0, 6) : ST4_FACTS)],
    ]),
    defi: () => mix([[2, organQ], [1, () => oddQ('ST4', 'odd', FOODS, (c) => `Trois de ces aliments sont dans « ${c} ». Lequel est l’intrus ?`)], [3, () => pickFact('ST4', 'f', ST4_FACTS.slice(5))]]),
  };

  /* ===================== ST5 : les chaînes alimentaires ===================== */
  const CHAINS = [
    ['l’herbe', 'le lapin', 'le renard'], ['les feuilles de chêne', 'la chenille', 'la mésange', 'l’épervier'], ['les algues', 'le petit poisson', 'le phoque', 'l’ours polaire'],
    ['le blé', 'la souris', 'la chouette'], ['la salade', 'l’escargot', 'le hérisson'], ['le plancton végétal', 'le krill', 'la baleine bleue'], ['l’herbe', 'le zèbre', 'le lion'], ['les graines', 'le mulot', 'la couleuvre', 'l’aigle'],
  ];
  const ROLE = {
    'un producteur (végétal)': ['l’herbe', 'les algues', 'le chêne', 'le blé', 'la salade'],
    'un herbivore': ['le lapin', 'la chenille', 'le zèbre', 'l’escargot', 'la vache'],
    'un carnivore': ['le renard', 'le lion', 'la chouette', 'l’aigle', 'le requin'],
    'un décomposeur': ['le ver de terre', 'le champignon', 'le cloporte'],
  };
  const chainTxt = (c) => c.join(' → ');
  function chainQ(tier) {
    const c = pick(tier === 1 ? CHAINS.filter((x) => x.length === 3) : CHAINS);
    const i = R(0, c.length - 1);
    const pool = [...new Set(CHAINS.flat())].filter((x) => !c.includes(x) || x === c[i]);
    const shown = c.map((x, k) => (k === i ? '?' : x));
    return qcm('ST5', 'ch-' + c[0] + i, `Complète la chaîne alimentaire : ${chainTxt(shown)}`, c[i], pool, `La chaîne complète : ${chainTxt(c)}. La flèche veut dire « est mangé par ».`, i === 0 ? 'Une chaîne commence toujours par un végétal.' : 'La flèche veut dire « est mangé par ». Qui mange celui d’avant ?');
  }
  function eatsQ() {
    const c = pick(CHAINS);
    const i = R(1, c.length - 1);
    const pool = [...new Set(CHAINS.flat())].filter((x) => !c.includes(x) || x === c[i - 1]);
    return qcm('ST5', 'mange-' + c[i], `Dans la chaîne « ${chainTxt(c)} », que mange ${c[i]} ?`, c[i - 1], pool, `La flèche va de celui qui est mangé vers celui qui mange : ${c[i]} mange ${c[i - 1]}.`, 'Regarde ce qui est juste avant, à gauche de la flèche.');
  }
  const ST5_FACTS = [
    ['Par quoi commence toujours une chaîne alimentaire ?', 'par un végétal', ['par un carnivore', 'par un champignon', 'par l’homme'], 'Les végétaux fabriquent leur nourriture grâce au soleil : ce sont les producteurs. Tous les animaux en dépendent.'],
    ['Que veut dire la flèche dans une chaîne alimentaire ?', 'est mangé par', ['mange', 'est plus grand que', 'habite avec'], 'Herbe → lapin se lit : l’herbe est mangée par le lapin.'],
    ['Comment appelle-t-on un animal qui mange uniquement des végétaux ?', 'un herbivore', ['un carnivore', 'un omnivore', 'un décomposeur'], 'Le lapin, la vache, la chenille sont herbivores.'],
    ['Comment appelle-t-on un animal qui mange de tout (végétaux et animaux) ?', 'un omnivore', ['un herbivore', 'un carnivore', 'un insectivore'], 'L’ours, le sanglier, la poule… et l’être humain sont omnivores.'],
    ['À quoi servent les vers de terre et les champignons dans la nature ?', 'ils décomposent les restes et enrichissent le sol', ['ils mangent les lions', 'ils fabriquent de l’oxygène', 'ils ne servent à rien'], 'Les décomposeurs transforment feuilles mortes et cadavres en sels minéraux, qui nourrissent les plantes.'],
    ['Que se passerait-il si tous les renards disparaissaient d’une forêt ?', 'les lapins seraient beaucoup plus nombreux', ['les lapins disparaîtraient aussi', 'l’herbe pousserait plus', 'rien du tout'], 'Sans prédateur, les lapins se multiplient… et mangent beaucoup plus d’herbe. Tout est lié !'],
    ['Comment appelle-t-on un animal qui en chasse un autre pour le manger ?', 'un prédateur', ['une proie', 'un producteur', 'un herbivore'], 'Le renard est le prédateur du lapin. Le lapin est sa proie.'],
    ['Qu’est-ce qu’un écosystème ?', 'un milieu de vie et tous les êtres vivants qui l’habitent', ['un animal rare', 'une machine à recycler', 'un type de nuage'], 'Une mare, une forêt, un récif de corail sont des écosystèmes : les êtres vivants y dépendent les uns des autres.'],
  ];
  A.GEN.ST5 = {
    main: (tier) => mix([
      [3, () => chainQ(tier)],
      [tier >= 2 ? 2 : 1, eatsQ],
      [2, () => sortQ('ST5', 'role', ROLE, (x) => `Dans une chaîne alimentaire, ${x} est…`, (x, c) => `${W(x)} est ${c}.`, 'Producteur : végétal. Herbivore : mange des végétaux. Carnivore : mange des animaux. Décomposeur : recycle les restes.', { keepOrder: true })],
      [2, () => pickFact('ST5', 'f', tier === 1 ? ST5_FACTS.slice(0, 5) : ST5_FACTS)],
    ]),
    defi: () => mix([[2, () => chainQ(3)], [1, eatsQ], [2, () => pickFact('ST5', 'f', ST5_FACTS.slice(3))]]),
  };

  /* ===================== ST6 : leviers, engrenages et mécanismes ===================== */
  const CW = 'dans le sens des aiguilles d’une montre', CCW = 'dans le sens inverse des aiguilles d’une montre';
  function gearSVG(n) {
    const r = 30, step = 64;
    const w = 40 + step * (n - 1) + 2 * r;
    let s = `<svg viewBox="0 0 ${w} 130" role="img" aria-label="Engrenages" style="max-width:${Math.min(w, 460)}px">`;
    const cols = ['#e2a400', '#2f9c95', '#9a6fd0', '#ff6b4a', '#2f6fd6'];
    for (let i = 0; i < n; i++) {
      const cx = 20 + r + step * i, cy = 62;
      const off = i % 2 ? Math.PI / 10 : 0;
      const pts = [];
      for (let k = 0; k < 20; k++) { const a = (k / 20) * 2 * Math.PI + off, rr = k % 2 ? r - 2 : r + 6; pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`); }
      s += `<polygon points="${pts.join(' ')}" fill="${cols[i]}" stroke="#1a2b30" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="6" fill="#1a2b30"/>`;
      s += T(cx, 124, i === 0 ? 'A' : String.fromCharCode(65 + i), { s: 16 });
    }
    // flèche sur A : sens des aiguilles d'une montre
    const cx = 20 + r;
    s += `<path d="M${cx - 22} ${18} A 40 40 0 0 1 ${cx + 22} 18" fill="none" stroke="#d9534f" stroke-width="4"/><polygon points="${cx + 22},10 ${cx + 30},22 ${cx + 16},24" fill="#d9534f"/>`;
    return s + '</svg>';
  }
  function gearQ(tier) {
    const n = tier === 1 ? pick([2, 3]) : R(2, 5);
    const last = String.fromCharCode(64 + n);
    const good = n % 2 ? CW : CCW;
    return qcm('ST6', 'eng' + n, `La roue A tourne ${CW} (flèche rouge). Dans quel sens tourne la roue ${last} ?`, good, [CW, CCW], `Deux roues dentées qui se touchent tournent en sens inverse. A et ${last} : ${n} roues, donc ${last} tourne ${good}.`, 'Chaque roue tourne dans le sens contraire de sa voisine : un sens sur deux.', { n: 2, keepOrder: [CW, CCW], visual: gearSVG(n) });
  }
  const MECA = {
    'un levier': ['une brouette', 'un décapsuleur', 'une balançoire à bascule', 'des ciseaux', 'un pied-de-biche'],
    'une roue dentée (engrenage)': ['une horloge mécanique', 'un batteur à œufs à manivelle', 'une boîte à musique'],
    'une poulie': ['une grue de chantier', 'un puits avec une corde', 'un mât de drapeau'],
  };
  const ST6_FACTS = [
    ['Avec un levier, comment soulever une charge lourde plus facilement ?', 'appuyer loin du point d’appui', ['appuyer tout près du point d’appui', 'tirer vers le haut', 'retirer le point d’appui'], 'Plus on appuie loin du point d’appui, moins il faut de force. « Donnez-moi un point d’appui et je soulèverai le monde », disait Archimède.'],
    ['Sur une balançoire à bascule, où doit s’asseoir l’enfant le plus lourd pour équilibrer ?', 'plus près du milieu', ['tout au bout', 'debout', 'sur le côté'], 'Le plus lourd se rapproche du point d’appui, le plus léger s’en éloigne : la bascule s’équilibre.'],
    ['Une petite roue dentée entraîne une grande roue. Laquelle tourne le plus vite ?', 'la petite roue', ['la grande roue', 'elles tournent à la même vitesse', 'aucune ne tourne'], 'La petite roue fait plusieurs tours pendant que la grande n’en fait qu’un.'],
    ['Sur un vélo, qu’est-ce qui transmet le mouvement des pédales à la roue arrière ?', 'la chaîne', ['le guidon', 'la selle', 'la sonnette'], 'Le pédalier (grande roue dentée) entraîne la chaîne, qui fait tourner le pignon (petite roue dentée) de la roue arrière.'],
    ['À quoi sert une poulie ?', 'à soulever une charge plus facilement avec une corde', ['à éclairer', 'à freiner un vélo', 'à mesurer la température'], 'Sur un chantier, la grue utilise des poulies : on tire vers le bas pour faire monter la charge.'],
    ['Quel objet ancien a été remplacé par l’ampoule électrique ?', 'la lampe à huile ou la bougie', ['le réfrigérateur', 'la télévision', 'la trottinette'], 'Les objets évoluent : bougie, lampe à huile, lampe à gaz, ampoule à filament, puis ampoule LED qui consomme très peu.'],
    ['Qu’est-ce qu’un « objet technique » ?', 'un objet fabriqué par l’homme pour répondre à un besoin', ['un objet trouvé dans la nature', 'un animal domestique', 'un jouet cassé'], 'Une paire de ciseaux répond au besoin de couper, un vélo à celui de se déplacer.'],
    ['Comment s’appelle un document qui explique comment monter un objet, étape par étape ?', 'une notice de montage', ['une recette', 'une carte routière', 'un bulletin météo'], 'La notice montre les pièces et l’ordre des étapes, souvent avec des dessins.'],
  ];
  A.GEN.ST6 = {
    main: (tier) => mix([
      [3, () => gearQ(tier)],
      [2, () => sortQ('ST6', 'meca', MECA, (x) => `Quel mécanisme utilise ${x} ?`, (x, c) => `${W(x)} fonctionne avec ${c}.`, 'Levier : une barre qui pivote. Engrenage : des roues dentées. Poulie : une roue et une corde.', { n: 3, keepOrder: true })],
      [3, () => pickFact('ST6', 'f', tier === 1 ? ST6_FACTS.slice(0, 5) : ST6_FACTS)],
    ]),
    defi: () => mix([[3, () => gearQ(3)], [2, () => pickFact('ST6', 'f', ST6_FACTS.slice(2))]]),
  };

  /* ===================== ST7 : météo, climat et saisons ===================== */
  const TOOLS = [['le thermomètre', 'la température'], ['le pluviomètre', 'la quantité de pluie'], ['l’anémomètre', 'la vitesse du vent'], ['la girouette', 'la direction du vent'], ['le baromètre', 'la pression de l’air']];
  const toolQ = (tier) => {
    const set = tier === 1 ? TOOLS.slice(0, 4) : TOOLS;
    const i = R(0, set.length - 1);
    if (A.chance(0.5)) return qcm('ST7', 'outil' + i, `Que mesure ${set[i][0]} ?`, set[i][1], set.map((t) => t[1]), `${W(set[i][0])} mesure ${set[i][1]}.`, 'Thermo = chaleur, pluvio = pluie, anémo = vent.');
    return qcm('ST7', 'outil-r' + i, `Quel instrument mesure ${set[i][1]} ?`, set[i][0], set.map((t) => t[0]), `Pour mesurer ${set[i][1]}, on utilise ${set[i][0]}.`, 'Thermo = chaleur, pluvio = pluie, anémo = vent.');
  };
  const SEASONS = [['le 20 ou 21 mars', 'le printemps'], ['le 20 ou 21 juin', 'l’été'], ['le 22 ou 23 septembre', 'l’automne'], ['le 21 ou 22 décembre', 'l’hiver']];
  const seasonQ = () => { const i = R(0, 3); return qcm('ST7', 'sais' + i, `En France, quelle saison commence ${SEASONS[i][0]} ?`, SEASONS[i][1], SEASONS.map((x) => x[1]), `${W(SEASONS[i][1])} commence ${SEASONS[i][0]}.`, 'Les saisons changent vers le 21 de mars, juin, septembre et décembre.', { keepOrder: SEASONS.map((x) => x[1]) }); };
  const ST7_FACTS = [
    ['Pourquoi y a-t-il des saisons ?', 'parce que l’axe de la Terre est penché', ['parce que la Terre s’éloigne beaucoup du Soleil en hiver', 'parce que le Soleil s’éteint un peu', 'à cause de la Lune'], 'L’axe de la Terre est incliné : pendant notre été, nous recevons les rayons du Soleil plus droits et plus longtemps.'],
    ['Quel est le jour le plus long de l’année en France ?', 'le 20 ou 21 juin (le solstice d’été)', ['le 25 décembre', 'le 1er janvier', 'le 14 juillet'], 'Au solstice d’été, le Soleil reste plus de 16 heures dans le ciel à Paris. Au solstice d’hiver, à peine 8 heures.'],
    ['Quand c’est l’été en France, quelle saison est-ce en Australie ?', 'l’hiver', ['l’été aussi', 'le printemps', 'il n’y a pas de saisons'], 'L’Australie est dans l’hémisphère sud : les saisons y sont inversées. Le père Noël y arrive en plein été !'],
    ['Quelle est la différence entre la météo et le climat ?', 'la météo, c’est le temps de quelques jours ; le climat, le temps habituel sur de longues années', ['c’est la même chose', 'la météo ne parle que de la pluie', 'le climat change tous les jours'], 'Un jour de neige, c’est la météo. Des hivers doux depuis 30 ans, c’est le climat.'],
    ['Quel climat trouve-t-on au bord de la Méditerranée ?', 'des étés chauds et secs, des hivers doux', ['de la neige toute l’année', 'de la pluie tous les jours', 'une chaleur humide toute l’année'], 'Le climat méditerranéen est très ensoleillé, avec des pluies surtout à l’automne.'],
    ['Qu’est-ce que le réchauffement climatique ?', 'la hausse de la température moyenne de la Terre', ['un été un peu plus chaud que d’habitude', 'le chauffage des maisons', 'un volcan qui se réveille'], 'Les gaz rejetés en brûlant du pétrole, du charbon et du gaz retiennent la chaleur : la Terre se réchauffe.'],
    ['Comment se forme un orage ?', 'quand l’air chaud et humide monte très vite et forme de gros nuages', ['quand la Lune est pleine', 'quand il fait très froid et sec', 'quand le vent s’arrête'], 'Dans les gros nuages d’orage (cumulonimbus), l’électricité s’accumule et produit les éclairs.'],
    ['On voit l’éclair, puis on entend le tonnerre. Pourquoi ?', 'la lumière va beaucoup plus vite que le son', ['l’éclair arrive avant le tonnerre', 'nos oreilles sont lentes', 'le tonnerre fait un détour'], 'Le son parcourt environ 1 km en 3 secondes. Compte les secondes entre l’éclair et le tonnerre, divise par 3 : tu as la distance en km.'],
  ];
  A.GEN.ST7 = {
    main: (tier) => mix([[3, () => toolQ(tier)], [2, seasonQ], [3, () => pickFact('ST7', 'f', tier === 1 ? ST7_FACTS.slice(0, 5) : ST7_FACTS)]]),
    defi: () => mix([[1, () => toolQ(3)], [3, () => pickFact('ST7', 'f', ST7_FACTS.slice(2))]]),
  };

  /* ===================== ST8 : l'énergie ===================== */
  const NRJ = {
    'renouvelable': ['le soleil', 'le vent', 'l’eau des rivières', 'la chaleur de la Terre (géothermie)', 'le bois des forêts gérées'],
    'pas renouvelable': ['le pétrole', 'le charbon', 'le gaz naturel', 'l’uranium des centrales nucléaires'],
  };
  const PLANTS = [['une éolienne', 'le vent'], ['un panneau solaire', 'la lumière du soleil'], ['un barrage hydroélectrique', 'l’eau qui tombe'], ['une centrale nucléaire', 'l’uranium'], ['une centrale à charbon', 'le charbon']];
  const plantQ = () => { const i = R(0, PLANTS.length - 1); return qcm('ST8', 'centr' + i, `Quelle source d’énergie utilise ${PLANTS[i][0]} pour produire de l’électricité ?`, PLANTS[i][1], PLANTS.map((p) => p[1]), `${W(PLANTS[i][0])} utilise ${PLANTS[i][1]}.`, 'Éolienne : vent. Panneau : soleil. Barrage : eau. Centrales : combustible.'); };
  const ST8_FACTS = [
    ['Qu’est-ce qu’une énergie renouvelable ?', 'une énergie qui ne s’épuise pas, comme le soleil ou le vent', ['une énergie qu’on achète deux fois', 'une énergie qui vient du pétrole', 'une énergie qui ne marche que la nuit'], 'Le soleil, le vent, l’eau se renouvellent sans cesse. Le pétrole et le charbon, eux, finiront par s’épuiser.'],
    ['Comment se sont formés le pétrole et le charbon ?', 'avec des restes d’êtres vivants enfouis pendant des millions d’années', ['dans des usines', 'avec de l’eau de mer gelée', 'en une seule nuit'], 'Ce sont des énergies « fossiles » : il faut des millions d’années pour les former, on les utilise bien plus vite.'],
    ['Quelle est la principale source d’électricité en France ?', 'le nucléaire', ['le charbon', 'les éoliennes', 'le bois'], 'Environ deux tiers de l’électricité française viennent des centrales nucléaires.'],
    ['Pourquoi brûler du pétrole pose-t-il problème pour la planète ?', 'cela rejette du gaz carbonique qui réchauffe le climat', ['cela refroidit la Terre', 'cela fait pousser les arbres', 'cela n’a aucun effet'], 'Le gaz carbonique (CO₂) retient la chaleur autour de la Terre : c’est l’effet de serre.'],
    ['Quel geste permet d’économiser l’énergie ?', 'éteindre la lumière en quittant une pièce', ['laisser la télé allumée', 'ouvrir la fenêtre avec le chauffage allumé', 'prendre des bains très longs'], 'Éteindre, baisser un peu le chauffage, prendre une douche courte, marcher ou faire du vélo : chaque geste compte.'],
    ['De quelle énergie a besoin ton corps pour bouger ?', 'de l’énergie apportée par les aliments', ['de l’électricité', 'de l’essence', 'de l’énergie du vent'], 'Nos aliments sont notre « carburant ». Les plantes, elles, utilisent l’énergie du soleil.'],
    ['Quel moyen de transport n’utilise pas de pétrole ?', 'le vélo', ['la voiture à essence', 'l’avion', 'le bateau à moteur diesel'], 'Le vélo fonctionne grâce à l’énergie de tes muscles : pas de pollution !'],
  ];
  A.GEN.ST8 = {
    main: (tier) => mix([
      [3, () => sortQ('ST8', 'nrj', NRJ, (x) => `${W(x)} : est-ce une source d’énergie renouvelable ?`, (x, c) => `${W(x)} : énergie ${c}.`, 'Renouvelable : elle ne s’épuise pas (soleil, vent, eau). Pas renouvelable : il y en a une quantité limitée sous terre.', { n: 2, keepOrder: true })],
      [2, plantQ],
      [3, () => pickFact('ST8', 'f', tier === 1 ? ST8_FACTS.slice(0, 5) : ST8_FACTS)],
    ]),
    defi: () => mix([[1, plantQ], [3, () => pickFact('ST8', 'f', ST8_FACTS.slice(2))]]),
  };

  /* ===================== ST9 : volcans et séismes ===================== */
  const VPARTS = ['le cratère', 'la cheminée', 'la chambre magmatique', 'une coulée de lave', 'le panache de cendres'];
  function volcanSVG(hl) {
    let s = '<svg viewBox="0 0 300 220" role="img" aria-label="Volcan" style="max-width:320px"><rect width="300" height="220" fill="#cfe8f5"/>';
    s += '<path d="M150 18 q-30 -10 -20 -16 q20 -4 30 6 q20 -10 30 4 q10 14 -16 16z" fill="#8a8f96"/>';
    s += '<polygon points="20,170 128,52 172,52 280,170" fill="#8b6a4e"/><rect x="0" y="170" width="300" height="50" fill="#6b5240"/>';
    s += '<path d="M143 52 V170" stroke="#e8542c" stroke-width="12"/><ellipse cx="150" cy="190" rx="60" ry="18" fill="#e8542c"/>';
    s += '<path d="M150 54 q-10 20 -26 40 q-10 14 -18 40 q-4 18 -16 30" stroke="#ff7a2c" stroke-width="10" fill="none" stroke-linecap="round"/>';
    s += '<path d="M128 52 q22 -10 44 0" stroke="#4a3a2c" stroke-width="4" fill="none"/>';
    if (hl != null) { const pos = [[150, 50, 26], [150, 130, 22], [150, 190, 40], [110, 130, 24], [150, 14, 26]][hl]; s += `<circle cx="${pos[0]}" cy="${pos[1]}" r="${pos[2]}" fill="none" stroke="#ff2" stroke-width="4" stroke-dasharray="6 4"/>`; }
    return s + '</svg>';
  }
  const vpartQ = () => { const i = R(0, 4); return qcm('ST9', 'vp' + i, 'Comment s’appelle la partie du volcan entourée en jaune ?', VPARTS[i], VPARTS, `C’est ${VPARTS[i]}.`, 'Le magma attend dans la chambre magmatique, monte par la cheminée et sort par le cratère.', { visual: volcanSVG(i) }); };
  const ST9_FACTS = [
    ['Comment appelle-t-on la roche fondue sous la terre ?', 'le magma', ['la lave', 'le sable', 'la boue'], 'Sous terre, c’est du magma. Quand il sort du volcan, on l’appelle la lave.'],
    ['Quelle température peut atteindre la lave ?', 'plus de 1 000 °C', ['50 °C', '100 °C', '0 °C'], 'La lave peut dépasser 1 000 °C : elle fait fondre presque tout sur son passage.'],
    ['Quel volcan très actif se trouve sur l’île de La Réunion ?', 'le piton de la Fournaise', ['le Vésuve', 'l’Etna', 'le mont Blanc'], 'Le piton de la Fournaise entre en éruption presque chaque année. Sa lave est fluide : on dit qu’il est effusif.'],
    ['Quelle ville romaine a été ensevelie par le Vésuve en 79 ?', 'Pompéi', ['Rome', 'Lutèce', 'Athènes'], 'Les cendres du Vésuve ont recouvert Pompéi : les archéologues y retrouvent des maisons intactes.'],
    ['Dans quelle région de France trouve-t-on la chaîne des Puys, des volcans endormis ?', 'en Auvergne', ['en Bretagne', 'en Alsace', 'en Normandie'], 'La chaîne des Puys compte environ 80 volcans. Le dernier s’est réveillé il y a environ 6 700 ans.'],
    ['Qu’est-ce qu’un séisme ?', 'un tremblement de terre', ['une tempête de neige', 'une éruption de volcan', 'une marée très haute'], 'Les plaques qui forment la surface de la Terre bougent. Quand elles se décrochent brusquement, le sol tremble.'],
    ['Avec quel appareil enregistre-t-on les séismes ?', 'un sismographe', ['un thermomètre', 'un télescope', 'une boussole'], 'Le sismographe trace les vibrations du sol. On mesure ensuite la magnitude du séisme.'],
    ['Comment appelle-t-on la vague géante provoquée par un séisme sous la mer ?', 'un tsunami', ['un cyclone', 'une avalanche', 'un geyser'], 'Un tsunami peut traverser un océan entier et faire des dégâts très loin du séisme.'],
    ['Que doit-on faire à l’intérieur pendant un tremblement de terre ?', 'se mettre sous une table solide et protéger sa tête', ['courir dans l’escalier', 'prendre l’ascenseur', 'se mettre près des fenêtres'], 'On s’abrite sous un meuble solide, loin des vitres, et on sort seulement quand le sol ne tremble plus.'],
    ['Pourquoi les volcans et les séismes sont-ils nombreux au Japon ?', 'parce que le Japon est à la frontière de plusieurs plaques', ['parce qu’il y fait chaud', 'parce que le pays est petit', 'parce qu’il y a beaucoup de montagnes de neige'], 'Les séismes et les volcans se trouvent surtout là où les plaques de la Terre se rencontrent.'],
  ];
  A.GEN.ST9 = {
    main: (tier) => mix([[3, vpartQ], [4, () => pickFact('ST9', 'f', tier === 1 ? ST9_FACTS.slice(0, 6) : ST9_FACTS)]]),
    defi: () => mix([[1, vpartQ], [3, () => pickFact('ST9', 'f', ST9_FACTS.slice(3))]]),
  };

  /* ===================== Leçons ===================== */
  L('ST1',
    [H('Le haricot magique', 'Pose une graine de haricot sur du coton mouillé. Quelques jours plus tard, surprise : une racine, puis une tige ! Que s’est-il passé ?'), H('Une usine verte', 'Une plante ne mange pas et ne bouge pas. Pourtant elle grandit. Où trouve-t-elle sa nourriture ?')],
    [
      V('Les parties de la plante', 'Les racines puisent l’eau et les sels minéraux. La tige transporte la sève. Les feuilles fabriquent la nourriture grâce à la lumière. La fleur devient un fruit qui contient les graines.', () => plantSVG()),
      H('Les besoins', 'Pour germer, une graine a besoin d’eau, d’air et de chaleur. Pour grandir ensuite, la plante a besoin de lumière, d’eau, d’air et de sels minéraux.'),
      H('Le cycle de vie', 'Graine → germination → jeune plante → fleur → pollinisation (souvent par les abeilles) → fruit avec des graines → nouvelles plantes.'),
      H('Les graines voyagent', 'Grâce au vent (pissenlit, érable), aux animaux (glands, fruits mangés par les oiseaux) ou à l’eau (noix de coco), les graines vont pousser plus loin.'),
    ],
    H('Pour aller plus loin', 'La plus vieille graine qu’on ait fait germer avait environ 2 000 ans : c’était une graine de palmier dattier retrouvée en Israël. Elle a donné un palmier qu’on a surnommé Mathusalem !')
  );
  L('ST2',
    [H('De quoi est faite ta trousse ?', 'Ta règle, ta gomme, ton crayon, ta trousse : chaque objet est fabriqué avec un matériau différent. Pourquoi ?'), H('Le test de l’aimant', 'Approche un aimant d’un trombone, d’une gomme, d’une canette. Lesquels sont attirés ? Pas forcément ceux qu’on croit !')],
    [
      H('Des matériaux', 'Le bois, le métal, le verre, le plastique, le tissu, le papier… Certains sont naturels (bois, laine, coton, pierre), d’autres fabriqués par l’homme (plastique, verre, béton).'),
      H('Leurs propriétés', 'Le verre est transparent. Le métal est solide et conduit la chaleur et l’électricité. Le bois flotte. Le plastique est léger et imperméable. On choisit le matériau selon l’usage.'),
      H('L’aimant', 'Un aimant attire le fer et l’acier, mais pas l’aluminium, le cuivre, l’or, le bois ou le plastique.'),
      H('Trier et recycler', 'Verre, papier, carton, métal et plastique se recyclent. Le verre peut être recyclé à l’infini. Une bouteille plastique jetée dans la nature reste des centaines d’années.'),
    ],
    H('Pour aller plus loin', 'Avec 27 bouteilles en plastique recyclées, on peut fabriquer un pull en polaire !')
  );
  L('ST3',
    [H('Allumer une ampoule', 'Tu as une pile, une ampoule et des fils. Comment les relier pour que l’ampoule s’allume ? Ce n’est pas si simple !'), H('Le chemin du courant', 'L’électricité ne va pas n’importe où. Elle a besoin d’un chemin bien fermé, comme une course en circuit.')],
    [
      V('Le circuit fermé', 'Le courant part d’une borne de la pile, passe par les fils et l’ampoule, et revient à l’autre borne. Si le circuit est coupé (interrupteur ouvert), l’ampoule s’éteint.', () => circuitSVG({ open: false, light: true })),
      V('Conducteurs et isolants', 'Les métaux laissent passer le courant : ce sont des conducteurs. Le plastique, le bois, le verre, le caoutchouc, le papier ne le laissent pas passer : ce sont des isolants.', () => circuitSVG({ open: false, obj: 'une gomme', cond: false })),
      H('Les dangers', 'Les piles de l’école ne sont pas dangereuses, mais le courant des prises (230 volts) peut tuer. Jamais d’objet dans une prise, jamais d’appareil électrique près de l’eau.'),
    ],
    H('Pour aller plus loin', 'L’anguille électrique peut produire une décharge de plus de 600 volts pour assommer ses proies : presque trois fois le courant d’une prise !')
  );
  L('ST4',
    [H('Le voyage d’une pomme', 'Tu croques une pomme. Où va-t-elle ensuite ? Son voyage dans ton corps dure plus d’une journée !'), H('Le carburant du corps', 'Une voiture a besoin d’essence. Toi, tu as besoin d’aliments variés. Mais lesquels, et combien ?')],
    [
      H('Les familles d’aliments', 'Fruits et légumes (vitamines), féculents (énergie), produits laitiers (calcium), viande-poisson-œufs (pour construire les muscles), et un peu de matières grasses et de sucre. À boire : de l’eau.'),
      H('Un repas équilibré', 'On mange de tout, en quantité raisonnable, au moins 5 fruits et légumes par jour, et on évite de grignoter. Le petit-déjeuner donne l’énergie du matin.'),
      H('Les dents', 'Les incisives coupent, les canines déchirent, les molaires broient. On se brosse les dents après les repas pour éviter les caries.'),
      H('La digestion', 'Bouche → œsophage → estomac (où les aliments sont malaxés) → intestin grêle (où les nutriments passent dans le sang) → gros intestin.'),
    ],
    H('Pour aller plus loin', 'Déplié, ton intestin grêle mesure 6 à 7 mètres : plus que la longueur d’une voiture ! Il est replié dans ton ventre comme un tuyau d’arrosage enroulé.')
  );
  L('ST5',
    [H('Qui mange qui ?', 'Le lapin mange l’herbe, le renard mange le lapin. Et qui mange le renard ? Et que deviennent les restes ?'), H('Tout est lié', 'Si on supprime un seul animal d’une forêt, tous les autres peuvent en être touchés. Pourquoi ?')],
    [
      H('La chaîne alimentaire', 'Herbe → lapin → renard. La flèche veut dire « est mangé par ». Une chaîne commence toujours par un végétal.'),
      H('Les rôles', 'Les végétaux sont les producteurs. Les herbivores mangent des végétaux, les carnivores mangent des animaux, les omnivores mangent de tout.'),
      H('Les décomposeurs', 'Vers de terre, champignons et bactéries transforment les feuilles mortes et les cadavres en sels minéraux qui nourrissent les plantes. La boucle est bouclée !'),
      H('L’équilibre', 'Si les renards disparaissent, les lapins se multiplient et mangent trop d’herbe. Chaque être vivant compte dans un écosystème.'),
    ],
    H('Pour aller plus loin', 'La baleine bleue, le plus gros animal ayant jamais existé, se nourrit de krill, de minuscules crevettes. Elle peut en avaler près de 4 tonnes par jour !')
  );
  L('ST6',
    [H('Plus fort que toi', 'Comment un enfant peut-il soulever un adulte ? Avec une balançoire à bascule et un peu d’astuce !'), H('Les roues qui se touchent', 'Dans une horloge, des dizaines de roues dentées tournent ensemble. Dans quel sens tourne chacune ?')],
    [
      H('Le levier', 'Une barre qui pivote sur un point d’appui. Plus on appuie loin du point d’appui, moins il faut de force. Brouette, ciseaux, décapsuleur sont des leviers.'),
      V('Les engrenages', 'Deux roues dentées qui se touchent tournent en sens inverse. La plus petite tourne plus vite que la grande.', () => gearSVG(3)),
      H('Chaînes et poulies', 'Sur un vélo, la chaîne transmet le mouvement du pédalier à la roue. La poulie aide à soulever une charge avec une corde.'),
      H('Les objets évoluent', 'Pour s’éclairer : bougie, lampe à huile, ampoule à filament, puis LED. Chaque objet technique répond à un besoin et s’améliore avec le temps.'),
    ],
    H('Pour aller plus loin', 'Les Égyptiens n’avaient ni grue ni moteur pour construire les pyramides. Ils utilisaient des rampes (des plans inclinés), des leviers et des traîneaux en bois sur du sable mouillé.')
  );
  L('ST7',
    [H('Quel temps fera-t-il ?', 'Chaque soir, la météo annonce le temps du lendemain. Comment les météorologues font-ils pour le savoir ?'), H('Noël en maillot de bain', 'En Australie, on fête Noël à la plage, en plein été. Comment est-ce possible ?')],
    [
      H('Mesurer le temps qu’il fait', 'Le thermomètre mesure la température, le pluviomètre la pluie, l’anémomètre la vitesse du vent, la girouette sa direction, le baromètre la pression de l’air.'),
      H('Les saisons', 'L’axe de la Terre est penché. En tournant autour du Soleil, chaque moitié de la Terre reçoit plus ou moins de lumière : ce sont les saisons, inversées entre le nord et le sud.'),
      H('Météo et climat', 'La météo, c’est le temps de quelques jours. Le climat, c’est le temps habituel d’une région sur 30 ans : océanique en Bretagne, méditerranéen à Marseille, montagnard dans les Alpes.'),
      H('Le climat change', 'En brûlant du pétrole, du charbon et du gaz, l’homme rejette des gaz qui retiennent la chaleur : la Terre se réchauffe, ce qui provoque plus de sécheresses et de canicules.'),
    ],
    H('Pour aller plus loin', 'Le record de froid sur Terre a été mesuré en Antarctique : −89 °C ! Le record de chaleur : environ 57 °C dans la vallée de la Mort, aux États-Unis.')
  );
  L('ST8',
    [H('Sans électricité', 'Imagine une journée sans électricité : pas de lumière, pas de frigo, pas de tablette… D’où vient l’électricité de ta maison ?'), H('Une réserve qui s’épuise', 'Le pétrole met des millions d’années à se former, et nous le brûlons en quelques années. Que fera-t-on quand il n’y en aura plus ?')],
    [
      H('Les sources d’énergie', 'Le soleil, le vent, l’eau, le bois, mais aussi le pétrole, le charbon, le gaz et l’uranium. On les transforme en électricité, en chaleur ou en mouvement.'),
      H('Renouvelable ou pas', 'Le soleil, le vent, l’eau et la chaleur de la Terre ne s’épuisent pas : ce sont des énergies renouvelables. Le pétrole, le charbon, le gaz et l’uranium finiront par manquer.'),
      H('Produire l’électricité', 'Les éoliennes utilisent le vent, les panneaux solaires la lumière, les barrages l’eau. En France, la plus grande partie vient des centrales nucléaires.'),
      H('Économiser', 'Éteindre la lumière, ne pas laisser les appareils en veille, baisser un peu le chauffage, marcher ou pédaler : moins d’énergie gaspillée, c’est mieux pour la planète.'),
    ],
    H('Pour aller plus loin', 'En une heure, le Soleil envoie sur la Terre plus d’énergie que toute l’humanité n’en consomme en une année entière !')
  );
  L('ST9',
    [H('Une montagne qui crache du feu', 'Des fontaines de lave, des nuages de cendres… Que se passe-t-il sous un volcan ?'), H('Quand le sol tremble', 'Certains pays connaissent des tremblements de terre chaque semaine. Pourquoi la Terre bouge-t-elle ?')],
    [
      V('Le volcan', 'Le magma, de la roche fondue, attend dans la chambre magmatique. Il monte par la cheminée et sort par le cratère : c’est l’éruption. Dehors, on l’appelle la lave.', () => volcanSVG()),
      H('Deux sortes d’éruptions', 'Lave fluide qui coule en rivières (le piton de la Fournaise, à La Réunion) ou explosions avec nuages de cendres (le Vésuve, qui a détruit Pompéi en 79).'),
      H('Les plaques', 'La surface de la Terre est faite de grandes plaques qui bougent très lentement. Là où elles se rencontrent, il y a beaucoup de volcans et de séismes, comme au Japon.'),
      H('Se protéger', 'Pendant un séisme, on s’abrite sous une table solide, loin des fenêtres. Près de la mer, un séisme peut provoquer un tsunami : on monte vers les hauteurs.'),
    ],
    H('Pour aller plus loin', 'Le plus grand volcan connu n’est pas sur Terre : c’est Olympus Mons, sur Mars. Il mesure environ 22 km de haut, presque trois fois l’Everest !')
  );
})(typeof window !== 'undefined' ? window : globalThis);
