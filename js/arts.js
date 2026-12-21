/* Module Arts plastiques et histoire des arts, du CE2 au CM2 : couleurs, outils et techniques, genres (portrait, paysage, nature morte, abstrait), grands peintres, mouvements, sculpture et architecture. */
(function (g) {
  const A = g.A;
  const { R, pick, shuffle } = A;
  const { subject, qcm, pickFact, trueFalse, sortQ, oddQ, mix, L, H, V, T, fp } = A.MAT;

  const domains = [
    { id: 'P', name: 'Pratiquer', color: '--frac' },
    { id: 'O', name: 'Regarder les œuvres', color: '--prob' },
    { id: 'H', name: 'Histoire des arts', color: '--num' },
  ];
  const notions = [
    { code: 'AP1', domain: 'P', title: 'Les couleurs : primaires, secondaires, chaudes et froides', short: 'Les couleurs', level: 'CE2', prereq: [] },
    { code: 'AP2', domain: 'P', title: 'Outils et techniques de l’artiste', short: 'Outils et techniques', level: 'CE2', prereq: [] },
    { code: 'AP3', domain: 'O', title: 'Portrait, paysage, nature morte, abstrait', short: 'Les genres', level: 'CM1', prereq: ['AP1'] },
    { code: 'AP4', domain: 'O', title: 'Grands peintres et tableaux célèbres', short: 'Les grands peintres', level: 'CM1', prereq: ['AP3'] },
    { code: 'AP5', domain: 'H', title: 'Les mouvements artistiques', short: 'Les mouvements', level: 'CM2', prereq: ['AP4'] },
    { code: 'AP6', domain: 'H', title: 'Sculpture, architecture et musées', short: 'Sculpture et architecture', level: 'CM2', prereq: ['AP2'] },
  ];
  const upcoming = {
    P: ['La perspective : dessiner la profondeur'],
    O: ['Lire une affiche et une image publicitaire'],
    H: ['La photographie et le cinéma d’animation', 'L’art de la Préhistoire à nos jours'],
  };
  subject('arts', 'Arts plastiques', { domains, notions, upcoming, tint: { bg: '#d4547a', sh: '#963652' } });

  const st = (p, c) => ((p.notions || {})[c] || {}).stars || 0;
  A.BADGES_EXTRA = (A.BADGES_EXTRA || []).concat([
    { id: 'coloriste', name: 'Coloriste', desc: 'Les couleurs à 3 étoiles', test: (p) => st(p, 'AP1') >= 3 },
    { id: 'conservateur', name: 'Conservateur de musée', desc: 'Peintres, mouvements et sculpture réussis', test: (p) => st(p, 'AP4') >= 1 && st(p, 'AP5') >= 1 && st(p, 'AP6') >= 1 },
  ]);
  const W = (x) => x.charAt(0).toUpperCase() + x.slice(1);

  /* ===================== AP1 : les couleurs ===================== */
  const COL = { rouge: '#e03a3e', jaune: '#ffd23f', bleu: '#2f6fd6', orange: '#ff8c1a', vert: '#3aa655', violet: '#8e44ad', rose: '#f7a1b5', marron: '#8b5a2b', gris: '#9aa3a8', blanc: '#ffffff', noir: '#1a1a1a', 'bleu ciel': '#9fd4ec', 'vert foncé': '#1f5e30' };
  const MIXES = [['rouge', 'jaune', 'orange'], ['jaune', 'bleu', 'vert'], ['rouge', 'bleu', 'violet'], ['rouge', 'blanc', 'rose'], ['noir', 'blanc', 'gris'], ['bleu', 'blanc', 'bleu ciel'], ['vert', 'noir', 'vert foncé']];
  const blob = (x, c, lbl) => `<circle cx="${x}" cy="50" r="34" fill="${COL[c]}" stroke="#1a2b30" stroke-width="2"/>` + (lbl ? T(x, 104, c, { s: 15 }) : '');
  const mixSVG = (a, b) => `<svg viewBox="0 0 300 112" role="img" aria-label="Mélange de couleurs" style="max-width:300px">${blob(45, a, 1)}${T(105, 60, '+', { s: 34 })}${blob(165, b, 1)}${T(225, 60, '=', { s: 34 })}${T(270, 64, '?', { s: 40, c: '#9aa' })}</svg>`;
  function mixQ(tier) {
    const i = R(0, tier === 1 ? 2 : MIXES.length - 1);
    const [a, b, c] = MIXES[i];
    const [x, y] = A.chance(0.5) ? [a, b] : [b, a];
    return qcm('AP1', 'mix' + i, `Quelle couleur obtient-on en mélangeant du ${x} et du ${y} ?`, c, ['orange', 'vert', 'violet', 'rose', 'gris', 'marron', 'bleu ciel', 'vert foncé'], `${W(x)} + ${y} = ${c}.`, 'Les trois couleurs primaires (rouge, jaune, bleu) mélangées deux à deux donnent orange, vert et violet. Le blanc éclaircit, le noir assombrit.', { visual: mixSVG(x, y) });
  }
  const TEMP = { 'une couleur chaude': ['rouge', 'orange', 'jaune'], 'une couleur froide': ['bleu', 'vert', 'violet'] };
  const tempQ = () => sortQ('AP1', 'temp', TEMP, (x) => `Le ${x}, est-ce une couleur chaude ou froide ?`, (x, c) => `Le ${x} est ${c} : ${c.includes('chaude') ? 'elle rappelle le feu et le soleil' : 'elle rappelle l’eau, la glace et l’ombre'}.`, 'Chaudes : les couleurs du feu. Froides : les couleurs de l’eau et de la glace.', { n: 2, keepOrder: true, visual: (x) => `<svg viewBox="0 0 120 90" style="max-width:120px">${blob(60, x)}</svg>` });
  const COMP = [['rouge', 'vert'], ['bleu', 'orange'], ['jaune', 'violet']];
  function compQ() {
    const [a, b] = pick(COMP);
    const [x, y] = A.chance(0.5) ? [a, b] : [b, a];
    return qcm('AP1', 'comp' + x, `Quelle est la couleur complémentaire du ${x} ?`, y, ['rouge', 'vert', 'bleu', 'orange', 'jaune', 'violet'].filter((c) => c !== x), `Le ${x} et le ${y} sont complémentaires : côte à côte, ils se font ressortir l’un l’autre.`, 'La complémentaire d’une couleur primaire est le mélange des deux autres primaires.');
  }
  const PRIM = { 'une couleur primaire': ['rouge', 'jaune', 'bleu'], 'une couleur secondaire': ['orange', 'vert', 'violet'] };
  const primQ = () => sortQ('AP1', 'prim', PRIM, (x) => `En peinture, le ${x} est…`, (x, c) => `Le ${x} est ${c}.`, 'Primaires : on ne peut pas les fabriquer par mélange (rouge, jaune, bleu). Secondaires : mélange de deux primaires.', { n: 2, keepOrder: true });
  A.GEN.AP1 = {
    main: (tier) => mix([[4, () => mixQ(tier)], [2, tempQ], [2, primQ], [tier >= 2 ? 2 : 0, compQ]]),
    defi: () => mix([[3, () => mixQ(3)], [2, compQ], [1, primQ]]),
  };

  /* ===================== AP2 : outils et techniques ===================== */
  const TOOLS = {
    'pour peindre': ['un pinceau', 'de la gouache', 'de l’aquarelle', 'un couteau à peindre', 'une palette'],
    'pour dessiner': ['un fusain', 'un crayon à papier', 'des pastels', 'un feutre', 'une craie grasse'],
    'pour sculpter ou modeler': ['de l’argile', 'de la pâte à modeler', 'un ciseau de sculpteur', 'un ébauchoir', 'un bloc de pierre'],
  };
  const AP2_FACTS = [
    ['Qu’est-ce qu’un collage ?', 'une œuvre faite en collant des papiers, tissus ou images', ['un dessin au crayon', 'une sculpture en pierre', 'une photo'], 'Picasso, Braque et Matisse ont beaucoup utilisé le collage : papiers découpés, journaux, tissus…'],
    ['Avec quoi dilue-t-on l’aquarelle ?', 'avec de l’eau', ['avec de l’huile', 'avec du lait', 'avec de la colle'], 'L’aquarelle est une peinture transparente : plus on ajoute d’eau, plus la couleur est légère.'],
    ['Le fusain est un bâton de…', 'bois brûlé (charbon de bois)', ['craie colorée', 'pâte à modeler', 'cire de bougie'], 'Le fusain donne des traits noirs qu’on peut estomper avec le doigt.'],
    ['Comment appelle-t-on une œuvre en relief qu’on peut regarder en tournant autour ?', 'une sculpture', ['un tableau', 'une affiche', 'une photographie'], 'Une sculpture a trois dimensions. On peut la tailler (pierre, bois), la modeler (argile) ou l’assembler.'],
    ['Qu’est-ce que la gravure ?', 'creuser un dessin dans une plaque pour l’imprimer plusieurs fois', ['peindre sur un mur', 'coller des photos', 'sculpter de la glace'], 'On encre la plaque gravée (bois, métal, lino) et on la presse sur du papier : on obtient une estampe.'],
    ['Comment s’appelle la planche où le peintre mélange ses couleurs ?', 'la palette', ['le chevalet', 'la toile', 'le cadre'], 'Le peintre pose ses couleurs sur la palette, et sa toile sur un chevalet.'],
    ['Qu’est-ce qu’une fresque ?', 'une peinture faite sur un mur, quand l’enduit est encore frais', ['une peinture sur toile', 'une sculpture en bois', 'un dessin au fusain'], 'Michel-Ange a peint la célèbre fresque du plafond de la chapelle Sixtine, à Rome, couché sur un échafaudage !'],
    ['Que fait un photographe pour qu’une photo soit plus claire ?', 'il laisse entrer plus de lumière', ['il ferme l’objectif', 'il recule de dix mètres', 'il prend la photo la nuit'], 'Photographier, c’est « écrire avec la lumière » en grec. Plus de lumière, image plus claire.'],
    ['Qu’est-ce que le premier plan dans une image ?', 'ce qui est le plus proche de nous, en bas et en grand', ['ce qui est le plus loin', 'le ciel', 'le cadre du tableau'], 'Premier plan devant, arrière-plan au fond : les objets lointains paraissent plus petits.'],
  ];
  A.GEN.AP2 = {
    main: (tier) => mix([
      [3, () => sortQ('AP2', 'outil', TOOLS, (x) => `À quoi sert surtout ${x} ?`, (x, c) => `${W(x)} sert surtout ${c}.`, 'Peindre : pinceau et couleurs. Dessiner : crayons, fusain, pastels. Sculpter : argile, pierre, ciseau.', { n: 3, keepOrder: true })],
      [4, () => pickFact('AP2', 'f', tier === 1 ? AP2_FACTS.slice(0, 6) : AP2_FACTS)],
    ]),
    defi: () => mix([[1, () => oddQ('AP2', 'odd', TOOLS, (c) => `Trois de ces outils servent ${c}. Lequel est l’intrus ?`)], [3, () => pickFact('AP2', 'f', AP2_FACTS.slice(3))]]),
  };

  /* ===================== AP3 : les genres ===================== */
  const GENRES = ['un portrait', 'un paysage', 'une nature morte', 'une œuvre abstraite'];
  const frame = (inner) => `<svg viewBox="0 0 220 170" role="img" aria-label="Tableau" style="max-width:240px"><rect x="4" y="4" width="212" height="162" rx="4" fill="#b8863b"/><defs><clipPath id="apfr"><rect x="16" y="16" width="188" height="138"/></clipPath></defs><rect x="16" y="16" width="188" height="138" fill="#fffaf0"/><g clip-path="url(#apfr)">${inner}</g></svg>`;
  function genreSVG(k, seed) {
    const r = (a, b) => a + ((seed * 9301 + 49297 + a * 7 + b * 13) % 233280) / 233280 * (b - a);
    const c1 = pick(['#2f6fd6', '#3aa655', '#8e44ad', '#e03a3e']), c2 = pick(['#ffd23f', '#ff8c1a', '#f7a1b5', '#9fd4ec']);
    if (k === 0) return frame(`<rect x="16" y="16" width="188" height="138" fill="${c2}" opacity=".5"/><path d="M60 154 q50 -60 100 0z" fill="${c1}"/><ellipse cx="110" cy="72" rx="30" ry="36" fill="#f1c9a5"/><path d="M80 62 q30 -40 60 0 q-6 -24 -30 -26 q-24 2 -30 26z" fill="#5a3a2a"/><circle cx="99" cy="72" r="3.5"/><circle cx="121" cy="72" r="3.5"/><path d="M100 90 q10 7 20 0" stroke="#a0442c" stroke-width="3" fill="none"/>`);
    if (k === 1) return frame(`<rect x="16" y="16" width="188" height="80" fill="#9fd4ec"/><circle cx="${160 - (seed % 3) * 40}" cy="44" r="14" fill="#ffd23f"/><path d="M16 110 q50 -40 100 -6 q50 -30 88 0 V154 H16z" fill="#3aa655"/><path d="M16 130 q90 -20 188 6 V154 H16z" fill="#2e8b57"/><rect x="${50 + (seed % 4) * 30}" y="100" width="6" height="24" fill="#7a5232"/><circle cx="${53 + (seed % 4) * 30}" cy="94" r="16" fill="#1f5e30"/>`);
    if (k === 2) return frame(`<rect x="16" y="110" width="188" height="44" fill="#8b5a2b"/><path d="M70 110 q-14 -26 0 -50 h24 q14 24 0 50z" fill="${c1}"/><path d="M82 60 q-6 -20 4 -34 M82 60 q14 -14 24 -16" stroke="#3aa655" stroke-width="3" fill="none"/><circle cx="86" cy="26" r="9" fill="${c2}"/><circle cx="106" cy="44" r="8" fill="#e03a3e"/><circle cx="140" cy="100" r="13" fill="#e03a3e"/><circle cx="162" cy="102" r="11" fill="#ffd23f"/><ellipse cx="150" cy="88" rx="12" ry="9" fill="#3aa655"/>`);
    let s = '';
    const cols = shuffle(['#e03a3e', '#ffd23f', '#2f6fd6', '#1a1a1a', '#ff8c1a', '#3aa655']);
    for (let i = 0; i < 6; i++) {
      const x = 20 + ((seed * (i + 3) * 37) % 160), y = 20 + ((seed * (i + 5) * 53) % 110);
      s += i % 3 === 0 ? `<circle cx="${x}" cy="${y}" r="${12 + (i * 7) % 20}" fill="${cols[i]}"/>` : i % 3 === 1 ? `<rect x="${x}" y="${y}" width="${20 + (i * 11) % 40}" height="${14 + (i * 13) % 30}" fill="${cols[i]}" transform="rotate(${(seed * i * 17) % 60} ${x} ${y})"/>` : `<path d="M${x} ${y} l${30 + i * 5} ${20 - i * 6}" stroke="${cols[i]}" stroke-width="6"/>`;
    }
    return frame(s);
  }
  function genreQ() {
    const k = R(0, 3), seed = R(1, 50);
    return qcm('AP3', 'genre' + k + '-' + seed, 'Quel genre de tableau est-ce ?', GENRES[k], GENRES, [`C’est un portrait : il représente une personne.`, `C’est un paysage : il représente la nature, la campagne ou une ville.`, `C’est une nature morte : des objets immobiles, des fleurs, des fruits.`, `C’est une œuvre abstraite : des formes et des couleurs qui ne représentent rien de réel.`][k], 'Une personne : portrait. La nature : paysage. Des objets posés : nature morte. Des formes sans sujet reconnaissable : abstrait.', { keepOrder: GENRES, visual: genreSVG(k, seed) });
  }
  const AP3_FACTS = [
    ['Comment appelle-t-on le portrait qu’un artiste fait de lui-même ?', 'un autoportrait', ['une nature morte', 'un paysage', 'une caricature'], 'Van Gogh a peint plus de 35 autoportraits ! Frida Kahlo aussi s’est beaucoup peinte elle-même.'],
    ['Comment appelle-t-on un paysage de mer, avec des bateaux et des vagues ?', 'une marine', ['une nature morte', 'un portrait', 'une fresque'], 'Les marines étaient très appréciées aux Pays-Bas, grand pays de navigateurs.'],
    ['Qu’est-ce qu’une caricature ?', 'un portrait qui exagère les traits pour faire rire', ['un paysage de nuit', 'une sculpture de cheval', 'un tableau abstrait'], 'Le caricaturiste agrandit le nez, les oreilles ou le menton : on reconnaît la personne, en plus drôle.'],
    ['Quel genre de tableau représente des fruits, des fleurs ou des objets posés sur une table ?', 'la nature morte', ['le portrait', 'le paysage', 'la marine'], 'On dit « nature morte » car les objets ne bougent pas. Cézanne a peint beaucoup de pommes !'],
    ['Qu’est-ce que l’art abstrait ?', 'des formes et des couleurs qui ne représentent pas d’objet réel', ['des dessins très petits', 'des photos en noir et blanc', 'des tableaux de rois'], 'Kandinsky est l’un des premiers peintres abstraits, vers 1910.'],
    ['Que représente une scène de genre ?', 'des gens dans leur vie de tous les jours', ['des dieux et des héros', 'seulement des animaux', 'des formes géométriques'], 'Une femme qui verse du lait, des enfants qui jouent : Vermeer et Bruegel ont peint de belles scènes de genre.'],
  ];
  A.GEN.AP3 = {
    main: (tier) => mix([[5, genreQ], [2, () => pickFact('AP3', 'f', tier === 1 ? AP3_FACTS.slice(0, 4) : AP3_FACTS)]]),
    defi: () => mix([[2, genreQ], [3, () => pickFact('AP3', 'f', AP3_FACTS.slice(1))]]),
  };

  /* ===================== AP4 : grands peintres ===================== */
  const PAINT = [
    ['Léonard de Vinci', 'la Joconde'], ['Vincent van Gogh', 'la Nuit étoilée'], ['Claude Monet', 'Impression, soleil levant'], ['Pablo Picasso', 'Guernica'],
    ['Johannes Vermeer', 'la Jeune Fille à la perle'], ['Georges Seurat', 'Un dimanche après-midi à l’île de la Grande Jatte'], ['Katsushika Hokusai', 'la Grande Vague de Kanagawa'],
    ['Salvador Dalí', 'la Persistance de la mémoire (les montres molles)'], ['Edvard Munch', 'le Cri'], ['Sandro Botticelli', 'la Naissance de Vénus'],
  ];
  const paintQ = (tier) => {
    const set = tier === 1 ? PAINT.slice(0, 5) : PAINT;
    const i = R(0, set.length - 1);
    if (A.chance(0.5)) return qcm('AP4', 'qui' + i, `Qui a peint « ${set[i][1]} » ?`, set[i][0], set.map((p) => p[0]), `« ${W(set[i][1])} » est une œuvre de ${set[i][0]}.`, 'Repense aux tableaux de la leçon.');
    return qcm('AP4', 'quoi' + i, `Quel tableau célèbre a peint ${set[i][0]} ?`, set[i][1], set.map((p) => p[1]), `${set[i][0]} a peint « ${set[i][1]} ».`, 'Repense aux tableaux de la leçon.');
  };
  const AP4_FACTS = [
    ['Quel peintre néerlandais a peint des tournesols et s’est coupé l’oreille ?', 'Vincent van Gogh', ['Claude Monet', 'Pablo Picasso', 'Léonard de Vinci'], 'Van Gogh a peint plus de 800 tableaux en 10 ans, mais n’en a presque pas vendu de son vivant.'],
    ['Quel peintre a créé des visages entièrement faits de fruits et de légumes ?', 'Giuseppe Arcimboldo', ['Henri Matisse', 'Paul Cézanne', 'Edgar Degas'], 'Au 16e siècle, Arcimboldo peignait des têtes avec des poires, des raisins, des choux… pour l’empereur d’Autriche.'],
    ['Quel peintre a peint de nombreuses danseuses de l’Opéra de Paris ?', 'Edgar Degas', ['Frida Kahlo', 'Vincent van Gogh', 'Hokusai'], 'Degas observait les danseuses pendant leurs répétitions et a aussi sculpté la Petite Danseuse de quatorze ans.'],
    ['Quelle peintre mexicaine est célèbre pour ses autoportraits colorés ?', 'Frida Kahlo', ['Camille Claudel', 'Berthe Morisot', 'Niki de Saint Phalle'], 'Blessée dans un accident de bus, Frida Kahlo a commencé à peindre dans son lit, avec un miroir au-dessus d’elle.'],
    ['Quel peintre a peint des nymphéas dans son jardin de Giverny ?', 'Claude Monet', ['Pablo Picasso', 'Salvador Dalí', 'Andy Warhol'], 'Monet a peint environ 250 tableaux de nymphéas, les fleurs de l’étang de son jardin, en Normandie.'],
    ['Quel artiste a fait, à la fin de sa vie, des œuvres en papiers peints découpés aux ciseaux ?', 'Henri Matisse', ['Léonard de Vinci', 'Vermeer', 'Botticelli'], 'Malade et ne pouvant plus peindre debout, Matisse « dessinait avec des ciseaux » dans du papier coloré.'],
    ['Léonard de Vinci n’était pas que peintre. Qu’était-il aussi ?', 'inventeur et ingénieur', ['footballeur', 'astronaute', 'chanteur de rock'], 'Léonard a dessiné des machines volantes, un char d’assaut, un scaphandre… plus de 400 ans avant leur invention !'],
    ['Dans quel pays a vécu le peintre japonais Hokusai ?', 'au Japon', ['en Chine', 'en Italie', 'au Mexique'], 'Hokusai a réalisé des estampes, des images imprimées à partir de planches de bois gravées.'],
  ];
  A.GEN.AP4 = {
    main: (tier) => mix([[3, () => paintQ(tier)], [3, () => pickFact('AP4', 'f', tier === 1 ? AP4_FACTS.slice(0, 6) : AP4_FACTS)]]),
    defi: () => mix([[2, () => paintQ(3)], [2, () => pickFact('AP4', 'f', AP4_FACTS.slice(2))]]),
  };

  /* ===================== AP5 : les mouvements ===================== */
  const MOVES = {
    'l’impressionnisme': ['Claude Monet', 'Auguste Renoir', 'Berthe Morisot', 'Alfred Sisley'],
    'le cubisme': ['Pablo Picasso', 'Georges Braque', 'Juan Gris'],
    'le surréalisme': ['Salvador Dalí', 'René Magritte', 'Joan Miró'],
    'le pop art': ['Andy Warhol', 'Roy Lichtenstein', 'Keith Haring'],
  };
  const IDEA = [
    ['l’impressionnisme', 'peindre dehors la lumière et les impressions du moment, par petites touches'],
    ['le pointillisme', 'peindre avec de tout petits points de couleur pure'],
    ['le cubisme', 'montrer un objet sous plusieurs angles à la fois, avec des formes géométriques'],
    ['le surréalisme', 'peindre des rêves et des choses impossibles'],
    ['le pop art', 'utiliser les images de la publicité, des BD et des objets de tous les jours'],
    ['l’art abstrait', 'composer avec des formes et des couleurs sans représenter d’objet'],
    ['le street art', 'créer des œuvres dans la rue, sur les murs de la ville'],
  ];
  const ideaQ = (tier) => {
    const set = tier === 1 ? IDEA.slice(0, 4) : IDEA;
    const i = R(0, set.length - 1);
    if (A.chance(0.5)) return qcm('AP5', 'idee' + i, `Quel mouvement a cherché à ${set[i][1]} ?`, set[i][0], set.map((x) => x[0]), `${W(set[i][0])} : ${set[i][1]}.`, 'Repense à l’idée principale de chaque mouvement.');
    return qcm('AP5', 'idee-r' + i, `Quelle était l’idée de ${set[i][0]} ?`, set[i][1], set.map((x) => x[1]), `${W(set[i][0])} : ${set[i][1]}.`, 'Repense à l’idée principale de chaque mouvement.');
  };
  const AP5_FACTS = [
    ['D’où vient le mot « impressionnisme » ?', 'd’un tableau de Monet appelé « Impression, soleil levant »', ['d’une imprimerie', 'du nom d’un roi', 'd’une ville d’Italie'], 'En 1874, un critique s’est moqué de ce tableau en traitant ses peintres d’« impressionnistes ». Le nom est resté !'],
    ['Quel artiste du pop art a répété des portraits de Marilyn Monroe et des boîtes de soupe ?', 'Andy Warhol', ['Claude Monet', 'Léonard de Vinci', 'Georges Seurat'], 'Warhol imprimait ses images en série, comme dans une usine, qu’il appelait d’ailleurs « la Factory ».'],
    ['Quel peintre surréaliste a peint une pipe avec la phrase « Ceci n’est pas une pipe » ?', 'René Magritte', ['Pablo Picasso', 'Vincent van Gogh', 'Henri Matisse'], 'Magritte nous fait réfléchir : ce n’est pas une vraie pipe, c’est seulement l’image d’une pipe !'],
    ['Quel artiste de street art reste anonyme : personne ne connaît son vrai visage ?', 'Banksy', ['Picasso', 'Warhol', 'Monet'], 'Banksy peint au pochoir sur les murs du monde entier, souvent la nuit, et ne révèle jamais son identité.'],
    ['Pourquoi les impressionnistes peignaient-ils souvent dehors ?', 'pour saisir la lumière naturelle qui change', ['parce qu’ils n’avaient pas de maison', 'parce que c’était interdit à l’intérieur', 'pour aller plus vite'], 'L’invention des tubes de peinture leur a permis d’emporter facilement leurs couleurs en plein air.'],
    ['Qui a inventé le cubisme avec Pablo Picasso, vers 1907 ?', 'Georges Braque', ['Claude Monet', 'Andy Warhol', 'Salvador Dalí'], 'Picasso et Braque travaillaient côte à côte, à Paris, et se lançaient des défis.'],
  ];
  A.GEN.AP5 = {
    main: (tier) => mix([
      [3, () => ideaQ(tier)],
      [2, () => sortQ('AP5', 'mvt', MOVES, (x) => `À quel mouvement appartient ${x} ?`, (x, c) => `${x} fait partie de ${c}.`, 'Impressionnisme : Monet, Renoir. Cubisme : Picasso, Braque. Surréalisme : Dalí, Magritte. Pop art : Warhol.', { keepOrder: true })],
      [2, () => pickFact('AP5', 'f', tier === 1 ? AP5_FACTS.slice(0, 4) : AP5_FACTS)],
    ]),
    defi: () => mix([[2, () => ideaQ(3)], [1, () => oddQ('AP5', 'odd', MOVES, (c) => `Trois de ces artistes appartiennent à ${c}. Lequel est l’intrus ?`)], [2, () => pickFact('AP5', 'f', AP5_FACTS.slice(2))]]),
  };

  /* ===================== AP6 : sculpture, architecture, musées ===================== */
  const STYLE = {
    'roman': ['des murs très épais', 'de petites fenêtres', 'des arcs arrondis (en plein cintre)', 'un intérieur sombre'],
    'gothique': ['de grands vitraux colorés', 'des arcs brisés (en ogive)', 'des arcs-boutants à l’extérieur', 'une nef très haute et lumineuse'],
  };
  const MUSEE = [['le Louvre', 'la Joconde et la Vénus de Milo'], ['le musée d’Orsay, une ancienne gare', 'les grands tableaux impressionnistes'], ['le Centre Pompidou', 'l’art moderne et contemporain'], ['le musée Rodin', 'le Penseur et les sculptures de Rodin']];
  const museeQ = () => { const i = R(0, 3); return qcm('AP6', 'musee' + i, `À Paris, que peut-on surtout admirer dans ${MUSEE[i][0]} ?`, MUSEE[i][1], MUSEE.map((m) => m[1]), `${W(MUSEE[i][0])} : ${MUSEE[i][1]}.`, 'Le Louvre : les chefs-d’œuvre anciens. Orsay : les impressionnistes. Pompidou : l’art moderne.'); };
  const AP6_FACTS = [
    ['Quel sculpteur a créé « le Penseur » ?', 'Auguste Rodin', ['Pablo Picasso', 'Claude Monet', 'Gustave Eiffel'], 'Le Penseur, assis le menton sur la main, a été créé par Rodin vers 1880.'],
    ['Quelle sculptrice, élève de Rodin, a créé « la Valse » ?', 'Camille Claudel', ['Frida Kahlo', 'Marie Curie', 'Berthe Morisot'], 'Camille Claudel était une immense sculptrice. Un musée lui est consacré à Nogent-sur-Seine.'],
    ['Quelle artiste a créé les « Nanas », de grandes sculptures de femmes très colorées ?', 'Niki de Saint Phalle', ['Camille Claudel', 'Frida Kahlo', 'Marie Laurencin'], 'Avec Jean Tinguely, elle a aussi créé la fontaine Stravinsky, à Paris, avec des sculptures qui bougent.'],
    ['De quel style est la cathédrale Notre-Dame de Paris ?', 'gothique', ['roman', 'moderne', 'égyptien'], 'Commencée en 1163, elle a de grands vitraux, des arcs-boutants et des gargouilles. Après l’incendie de 2019, elle a rouvert en décembre 2024.'],
    ['À quoi servent les gargouilles des cathédrales ?', 'à évacuer l’eau de pluie loin des murs', ['à faire peur aux oiseaux seulement', 'à sonner les cloches', 'à éclairer la nuit'], 'L’eau du toit sort par la bouche de ces monstres sculptés : le mot vient de « gargouiller ».'],
    ['Qu’est-ce qu’un vitrail ?', 'une image faite de morceaux de verre colorés', ['une peinture sur toile', 'une statue en bronze', 'une tapisserie'], 'Les morceaux de verre sont assemblés avec du plomb. La lumière qui les traverse colore l’église.'],
    ['Comment s’appelle le plus grand musée du monde, à Paris ?', 'le Louvre', ['le musée d’Orsay', 'le musée Grévin', 'le Centre Pompidou'], 'Le Louvre était un palais des rois. Il expose environ 35 000 œuvres, et sa pyramide de verre date de 1989.'],
    ['Avec quoi sont faites beaucoup de statues qu’on voit dans les jardins publics ?', 'du bronze ou de la pierre', ['du papier', 'de la glace', 'du chocolat'], 'Pour une statue en bronze, on coule le métal fondu dans un moule : c’est la fonte.'],
  ];
  A.GEN.AP6 = {
    main: (tier) => mix([
      [2, () => sortQ('AP6', 'style', STYLE, (x) => `Dans une église du Moyen Âge, « ${x} » : est-ce plutôt roman ou gothique ?`, (x, c) => `« ${x} » : c’est le style ${c}.`, 'Roman : épais, sombre, arcs ronds. Gothique : haut, lumineux, vitraux, arcs pointus.', { n: 2, keepOrder: true })],
      [tier >= 2 ? 2 : 1, museeQ],
      [3, () => pickFact('AP6', 'f', tier === 1 ? AP6_FACTS.slice(0, 6) : AP6_FACTS)],
    ]),
    defi: () => mix([[1, museeQ], [3, () => pickFact('AP6', 'f', AP6_FACTS.slice(2))]]),
  };

  /* ===================== Leçons ===================== */
  const circle3 = () => `<svg viewBox="0 0 300 120" role="img" aria-label="Couleurs primaires et secondaires" style="max-width:320px">${blob(40, 'rouge', 1)}${blob(115, 'jaune', 1)}${blob(190, 'bleu', 1)}</svg><svg viewBox="0 0 300 120" style="max-width:320px">${blob(40, 'orange', 1)}${blob(115, 'vert', 1)}${blob(190, 'violet', 1)}</svg>`;
  L('AP1',
    [H('Trois tubes seulement', 'Avec seulement trois tubes de peinture, on peut fabriquer presque toutes les couleurs. Lesquels choisir ?'), H('Un tableau qui réchauffe', 'Certains tableaux donnent une impression de chaleur, d’autres de fraîcheur. Ce n’est pas le sujet qui fait ça : ce sont les couleurs !')],
    [
      V('Primaires et secondaires', 'Les couleurs primaires sont le rouge, le jaune et le bleu. En les mélangeant deux à deux, on obtient les secondaires : orange (rouge + jaune), vert (jaune + bleu), violet (rouge + bleu).', circle3),
      H('Éclaircir, assombrir', 'Le blanc éclaircit une couleur (rouge + blanc = rose). Le noir l’assombrit. Noir + blanc = gris.'),
      H('Chaudes et froides', 'Rouge, orange, jaune : les couleurs chaudes, celles du feu et du soleil. Bleu, vert, violet : les couleurs froides, celles de l’eau et de la glace.'),
      H('Les complémentaires', 'Rouge et vert, bleu et orange, jaune et violet sont complémentaires : placées côte à côte, elles se font briller l’une l’autre.'),
    ],
    H('Pour aller plus loin', 'Sur un écran de tablette, les couleurs primaires ne sont pas les mêmes ! Chaque point de l’écran mélange de la lumière rouge, verte et bleue. Approche une loupe de l’écran pour le voir.')
  );
  L('AP2',
    [H('La boîte à outils de l’artiste', 'Pinceau, fusain, argile, ciseaux, colle… Chaque outil donne un résultat différent. Lequel choisir ?'), H('Peindre sans pinceau', 'Certains artistes peignent avec les doigts, une éponge, un couteau ou même en lançant la peinture sur la toile !')],
    [
      H('Peindre', 'La gouache couvre bien, l’aquarelle est transparente et se dilue avec beaucoup d’eau, la peinture à l’huile sèche lentement. On mélange les couleurs sur une palette.'),
      H('Dessiner', 'Crayon à papier, feutres, pastels, craies grasses et fusain (du charbon de bois), qu’on peut estomper avec le doigt.'),
      H('Sculpter et modeler', 'On peut tailler (pierre, bois), modeler (argile, pâte à modeler) ou assembler des objets. Une sculpture se regarde en tournant autour.'),
      H('Coller et imprimer', 'Le collage assemble papiers, tissus et images. La gravure permet d’imprimer une image plusieurs fois.'),
    ],
    H('Pour aller plus loin', 'L’artiste américain Jackson Pollock posait ses toiles par terre et faisait couler, goutter et projeter la peinture en dansant autour : c’est le « dripping ».')
  );
  L('AP3',
    [H('Que représente ce tableau ?', 'Une personne, une forêt, un bol de fruits, des taches de couleurs… Les tableaux se rangent en grandes familles. Lesquelles ?'), H('Le musée en famille', 'Dans un musée, les tableaux sont souvent regroupés : portraits d’un côté, paysages de l’autre. Comment les reconnaître ?')],
    [
      V('Le portrait', 'Il représente une personne. Quand l’artiste se peint lui-même, c’est un autoportrait.', () => genreSVG(0, 7)),
      V('Le paysage', 'Il représente la nature, la campagne, une ville. Un paysage de mer s’appelle une marine.', () => genreSVG(1, 7)),
      V('La nature morte', 'Elle représente des objets immobiles : fruits, fleurs, vases, instruments…', () => genreSVG(2, 7)),
      V('L’art abstrait', 'Des formes, des lignes, des couleurs qui ne représentent rien de réel. On regarde l’émotion qu’elles donnent.', () => genreSVG(3, 7)),
    ],
    H('Pour aller plus loin', 'La Joconde est le portrait le plus célèbre du monde. Elle est protégée par une vitre blindée, et des millions de visiteurs viennent la voir chaque année au Louvre.')
  );
  L('AP4',
    [H('Des tableaux qu’on reconnaît partout', 'Un sourire mystérieux, une nuit pleine de tourbillons, une vague géante… Ces tableaux sont imprimés sur des tasses, des affiches et des tee-shirts. Qui les a peints ?'), H('Des vies d’artistes', 'Certains peintres sont devenus célèbres de leur vivant, d’autres seulement après leur mort. Leurs vies sont parfois de vrais romans !')],
    [
      H('Avant 1800', 'Botticelli : la Naissance de Vénus. Léonard de Vinci : la Joconde. Arcimboldo : des visages faits de fruits. Vermeer : la Jeune Fille à la perle.'),
      H('Au 19e siècle', 'Hokusai (Japon) : la Grande Vague. Monet : Impression, soleil levant et les Nymphéas. Degas : les danseuses. Van Gogh : les Tournesols et la Nuit étoilée.'),
      H('Au 20e siècle', 'Munch : le Cri. Picasso : Guernica. Matisse : ses papiers découpés. Dalí : les montres molles. Frida Kahlo : ses autoportraits.'),
    ],
    H('Pour aller plus loin', 'En 1911, la Joconde a été volée au Louvre par un ouvrier italien, qui l’a cachée deux ans sous son lit ! C’est ce vol qui l’a rendue si célèbre.')
  );
  L('AP5',
    [H('Des artistes qui font équipe', 'À certaines époques, des artistes ont eu les mêmes idées et ont peint de façon semblable. On les regroupe en mouvements.'), H('Un nom donné par moquerie', 'Le mot « impressionniste » était au départ une moquerie d’un critique. Aujourd’hui, ce sont les tableaux les plus admirés !')],
    [
      H('L’impressionnisme et le pointillisme', 'Vers 1870, Monet, Renoir, Berthe Morisot peignent dehors la lumière, par petites touches. Puis Seurat peint avec de minuscules points de couleur.'),
      H('Le cubisme et l’abstrait', 'Vers 1907, Picasso et Braque montrent les objets sous plusieurs angles à la fois. Vers 1910, Kandinsky invente des tableaux abstraits.'),
      H('Le surréalisme', 'Dans les années 1920, Dalí, Magritte et Miró peignent des rêves et des choses impossibles.'),
      H('Le pop art et le street art', 'Vers 1960, Andy Warhol utilise les images de la publicité. Aujourd’hui, des artistes comme Banksy créent dans la rue.'),
    ],
    H('Pour aller plus loin', 'Le tableau « Un dimanche après-midi à l’île de la Grande Jatte » de Seurat est fait de millions de petits points. Il lui a fallu environ deux ans pour le terminer !')
  );
  L('AP6',
    [H('Des pierres qui racontent', 'Une église du Moyen Âge, une statue dans un parc, une pyramide de verre : l’art est aussi dans la rue. Sais-tu le reconnaître ?'), H('Roman ou gothique ?', 'Deux églises du Moyen Âge : l’une sombre et trapue, l’autre immense et pleine de lumière. Pourquoi sont-elles si différentes ?')],
    [
      H('Roman et gothique', 'Le roman (vers l’an 1000) : murs épais, petites fenêtres, arcs arrondis. Le gothique (à partir de 1150) : très haut, arcs pointus, grands vitraux, arcs-boutants, comme Notre-Dame de Paris.'),
      H('Des sculpteurs', 'Auguste Rodin (le Penseur), Camille Claudel (la Valse), Bartholdi (la statue de la Liberté), Niki de Saint Phalle (les Nanas colorées).'),
      H('Les musées', 'À Paris : le Louvre (la Joconde, la Vénus de Milo), le musée d’Orsay, une ancienne gare (les impressionnistes), le Centre Pompidou (l’art moderne).'),
    ],
    H('Pour aller plus loin', 'Pour reconstruire la charpente de Notre-Dame de Paris après l’incendie de 2019, les charpentiers ont utilisé environ 1 000 chênes, travaillés à la main comme au Moyen Âge.')
  );
})(typeof window !== 'undefined' ? window : globalThis);
