/* Module Français : domaines, notions, moteur de phrases, générateurs, dictées corrigées par règles et leçons (premier lot : 7 notions). */
(function (g) {
  const A = g.A;
  const { R, pick, shuffle } = A;
  const fpTag = (...p) => p.join('|');

  /* ===================== Domaines, notions, programme complet ===================== */
  const domains = [
    { id: 'D', name: 'Dictées', color: '--prob' },
    { id: 'O', name: 'Orthographe', color: '--calc' },
    { id: 'G', name: 'Grammaire', color: '--num' },
    { id: 'C', name: 'Conjugaison', color: '--mes' },
    { id: 'V', name: 'Vocabulaire', color: '--geo' },
    { id: 'L', name: 'Lecture et compréhension', color: '--frac' },
    { id: 'E', name: 'Écriture', color: '--alg' },
  ];
  const notions = [
    { code: 'FD1', domain: 'D', title: 'Dictée de phrases', short: 'Dictée', level: 'CE2', prereq: [], sizes: { train: 3, test: [1, 2, 2, 3, 3], review: 3, seance: 4 } },
    { code: 'FO1', domain: 'O', title: 'Homophones : a / à, et / est, on / ont, son / sont', short: 'a / à, et / est…', level: 'CE2', prereq: [] },
    { code: 'FO2', domain: 'O', title: 'Les accords dans le groupe nominal', short: 'Accords du nom', level: 'CE2', prereq: ['FG1'] },
    { code: 'FG1', domain: 'G', title: 'La nature des mots : nom, verbe, adjectif, déterminant', short: 'Nature des mots', level: 'CE2', prereq: [] },
    { code: 'FG2', domain: 'G', title: 'Le verbe et son sujet', short: 'Verbe et sujet', level: 'CE2', prereq: ['FG1'] },
    { code: 'FC1', domain: 'C', title: 'Le présent de l’indicatif', short: 'Le présent', level: 'CE2', prereq: ['FG2'] },
    { code: 'FC2', domain: 'C', title: 'L’imparfait et le futur', short: 'Imparfait et futur', level: 'CE2', prereq: ['FC1'] },
  ];
  // Le reste du programme, du CE2 à la 3e, par domaine (aperçu sur la carte, débloqué par vagues).
  const upcoming = {
    D: ['Dictées de textes courts', 'Dictées préparées par thème', 'Autodictée de poésies', 'Dictées type brevet'],
    O: ['g / ge, c / ç, s / ss', 'Pluriels en -x, -al, -ail', 'Féminin des noms et adjectifs', 'ces / ses, ce / se, c’est / s’est', 'Accord du participe passé', 'leur / leurs, quel / qu’elle', 'Mots invariables'],
    G: ['Types et formes de phrases', 'Compléments du verbe', 'Compléments circonstanciels', 'Attribut du sujet', 'Pronoms', 'Propositions', 'Voix passive', 'Discours rapporté'],
    C: ['Passé composé', 'Passé simple', 'Impératif', 'Plus-que-parfait', 'Conditionnel', 'Subjonctif', 'Concordance des temps'],
    V: ['Ordre alphabétique', 'Synonymes et contraires', 'Familles de mots', 'Préfixes et suffixes', 'Sens propre, sens figuré', 'Racines latines et grecques'],
    L: ['Comprendre un texte', 'Lire entre les lignes', 'Contes, fables, théâtre', 'Figures de style', 'Mythes et grands textes'],
    E: ['Ponctuation', 'Enrichir une phrase', 'Écrire un récit', 'Argumenter'],
  };
  const sub = A.subject('francais');
  Object.assign(sub, { active: true, domains, notions, upcoming, tint: { bg: 'var(--mes)', sh: '#1d4f9e' } });

  // Cadeau de badge pour la chambre
  A.CATALOG && A.CATALOG.push({ id: 'plume', name: 'Bibliothèque dorée', price: 0, model: 'etagere', kind: 'floor', w: 1, d: 1, color: '#e2b33b', badge: 'plume-or' });

  /* ===================== Outils de texte ===================== */
  const VOWEL = /^[aeiouyàâäéèêëîïôöùûüœh]/i;
  const ASPIRE = new Set(['hibou', 'hiboux', 'héros', 'haricot', 'haricots', 'hamster', 'hamsters']);
  const startsVowel = (w) => VOWEL.test(w) && !ASPIRE.has(w.toLowerCase());
  const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
  const deacc = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
  A.normFr = (s) =>
    String(s || '')
      .normalize('NFC')
      .replace(/[’`´‘]/g, "'")
      .replace(/œ/g, 'oe')
      .replace(/Œ/g, 'Oe')
      .replace(/\s+/g, ' ')
      .replace(/\s+([,.])/g, '$1')
      .replace(/'\s+/g, "'")
      .trim();
  const tokenize = (s) => A.normFr(s).match(/[A-Za-zÀ-ÖØ-öø-ÿ0-9-]+'?|[.,!?;:]/g) || [];
  const lev = (a, b) => {
    const m = a.length,
      n = b.length;
    const d = Array.from({ length: m + 1 }, (_, i) => [i]);
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  };
  const joinToks = (ts) => {
    let s = '';
    for (const t of ts) {
      if (!s) s = t.w;
      else if (/^[,.]$/.test(t.w) || /’$/.test(s)) s += t.w;
      else s += ' ' + t.w;
    }
    return s;
  };

  /* ===================== Lexique ===================== */
  // nom : s = singulier, p = pluriel, g = genre, c = catégorie, a = adjectifs qui vont bien avec ce nom
  const N = (s, gg, c, p, a) => ({ s, p: p || s + 's', g: gg, c, a: a ? a.split(' ') : null });
  const PERS_ADJ = 'petit grand gentil sage curieux courageux nouveau joyeux prudent malin';
  const NOUNS = [
    // personnes
    N('garçon', 'm', 'pers', 0, PERS_ADJ), N('fille', 'f', 'pers', 0, PERS_ADJ), N('enfant', 'm', 'pers', 0, PERS_ADJ), N('voisin', 'm', 'pers', 0, PERS_ADJ), N('voisine', 'f', 'pers', 0, PERS_ADJ),
    N('cousin', 'm', 'pers', 0, PERS_ADJ), N('cousine', 'f', 'pers', 0, PERS_ADJ), N('élève', 'm', 'pers', 0, PERS_ADJ), N('ami', 'm', 'pers', 0, PERS_ADJ), N('amie', 'f', 'pers', 0, PERS_ADJ),
    N('sœur', 'f', 'pers', 0, PERS_ADJ), N('frère', 'm', 'pers', 0, PERS_ADJ), N('maîtresse', 'f', 'pers', 0, 'gentil nouveau joyeux'),
    // animaux
    N('chat', 'm', 'anim', 0, 'petit gros noir blanc curieux joli malin'), N('chien', 'm', 'anim', 0, 'petit gros noir blanc gentil joyeux fidèle'), N('cheval', 'm', 'anim', 'chevaux', 'grand beau blanc noir rapide'),
    N('oiseau', 'm', 'anim', 'oiseaux', 'petit joli bleu jaune'), N('lapin', 'm', 'anim', 0, 'petit blanc gris rapide'), N('souris', 'f', 'anim', 'souris', 'petit gris curieux rapide'),
    N('poule', 'f', 'anim', 0, 'gros blanc noir'), N('vache', 'f', 'anim', 0, 'gros noir blanc'), N('renard', 'm', 'anim', 0, 'malin roux rapide'), N('tortue', 'f', 'anim', 0, 'petit vert prudent'),
    N('écureuil', 'm', 'anim', 0, 'petit roux curieux rapide'), N('hibou', 'm', 'anim', 'hiboux', 'grand gris'), N('loup', 'm', 'anim', 0, 'grand gris noir'), N('chèvre', 'f', 'anim', 0, 'petit blanc curieux'),
    N('hamster', 'm', 'anim', 0, 'petit gros curieux'), N('canard', 'm', 'anim', 0, 'petit jaune blanc'), N('poisson', 'm', 'anim', 0, 'petit rouge jaune bleu'),
    // objets
    N('livre', 'm', 'obj', 0, 'nouveau gros petit beau'), N('cahier', 'm', 'obj', 0, 'nouveau bleu rouge petit'), N('ballon', 'm', 'obj', 0, 'rouge bleu gros nouveau'), N('vélo', 'm', 'obj', 0, 'nouveau rouge bleu beau'),
    N('cartable', 'm', 'obj', 0, 'lourd nouveau bleu gros'), N('crayon', 'm', 'obj', 0, 'rouge bleu vert petit nouveau'), N('jeu', 'm', 'obj', 'jeux', 'nouveau'), N('bateau', 'm', 'obj', 'bateaux', 'petit beau blanc'),
    N('lettre', 'f', 'obj', 0, 'long petit joli'), N('image', 'f', 'obj', 0, 'joli beau'), N('photo', 'f', 'obj', 0, 'joli beau'), N('clé', 'f', 'obj', 0, 'petit gros'), N('boîte', 'f', 'obj', 0, 'petit gros lourd rouge'),
    N('chaussure', 'f', 'obj', 0, 'nouveau rouge bleu petit'), N('cadeau', 'm', 'obj', 'cadeaux', 'gros beau petit'), N('journal', 'm', 'obj', 'journaux', ''), N('carte', 'f', 'obj', 0, 'joli beau grand'),
    N('valise', 'f', 'obj', 0, 'lourd gros rouge bleu'), N('trousse', 'f', 'obj', 0, 'nouveau bleu rouge'), N('robe', 'f', 'obj', 0, 'joli beau rouge bleu nouveau'), N('drapeau', 'm', 'obj', 'drapeaux', 'bleu rouge grand'),
    N('caillou', 'm', 'obj', 'cailloux', 'petit gros lourd blanc'), N('sac', 'm', 'obj', 0, 'lourd gros rouge nouveau'), N('fleur', 'f', 'obj', 0, 'joli rouge jaune beau'), N('dessin', 'm', 'obj', 0, 'joli beau grand'),
    N('voiture', 'f', 'obj', 0, 'rouge bleu nouveau petit'), N('feuille', 'f', 'obj', 0, 'jaune rouge vert sec'),
    // nourriture
    N('pomme', 'f', 'food', 0, 'rouge vert gros petit'), N('gâteau', 'm', 'food', 'gâteaux', 'gros délicieux sucré petit'), N('soupe', 'f', 'food', 0, 'chaud délicieux'), N('tarte', 'f', 'food', 0, 'délicieux gros sucré'),
    N('carotte', 'f', 'food', 0, 'gros petit'), N('bonbon', 'm', 'food', 0, 'sucré rouge petit'), N('fraise', 'f', 'food', 0, 'rouge sucré gros'), N('salade', 'f', 'food', 0, 'vert frais'),
    N('fromage', 'm', 'food', 0, 'gros délicieux'), N('orange', 'f', 'food', 0, 'gros sucré'), N('cerise', 'f', 'food', 0, 'rouge sucré'), N('crêpe', 'f', 'food', 0, 'chaud sucré délicieux'), N('noix', 'f', 'food', 'noix', 'gros petit'),
  ];
  const nounByS = (s) => NOUNS.find((n) => n.s === s);
  const DISH = new Set(['gâteau', 'soupe', 'tarte', 'salade', 'crêpe']);
  const nounsOf = (cls) => NOUNS.filter((n) => (Array.isArray(cls) ? cls : [cls]).includes(n.c));
  // adjectif : formes [ms, fs, mp, fp], pre = placé avant le nom, at = utilisable comme attribut d'une personne ou d'un animal
  const ADJ = (f, pre, c, at) => {
    const [ms, fs, mp, fp] = f.split(' ');
    return { ms, fs: fs || ms + 'e', mp: mp || ms + 's', fp: fp || (fs || ms + 'e') + 's', pre, c, at };
  };
  const ADJS = [
    ADJ('petit', true), ADJ('grand', true), ADJ('gros grosse gros grosses', true), ADJ('joli', true), ADJ('beau belle beaux belles', true), ADJ('nouveau nouvelle nouveaux nouvelles', true),
    ADJ('noir'), ADJ('blanc blanche blancs blanches'), ADJ('bleu'), ADJ('rouge rouge'), ADJ('vert'), ADJ('jaune jaune'), ADJ('gris grise gris grises'), ADJ('roux rousse roux rousses'),
    ADJ('gentil gentille', false, 0, true), ADJ('curieux curieuse curieux curieuses', false, 0, true), ADJ('courageux courageuse courageux courageuses', false, 0, true), ADJ('sage sage', false, 0, true),
    ADJ('délicieux délicieuse délicieux délicieuses'), ADJ('sucré'), ADJ('chaud'), ADJ('frais fraîche frais fraîches'), ADJ('sec sèche secs sèches'), ADJ('lourd'), ADJ('long longue'), ADJ('fidèle fidèle'),
    ADJ('fatigué', false, 0, true), ADJ('content', false, 0, true), ADJ('heureux heureuse heureux heureuses', false, 0, true), ADJ('joyeux joyeuse joyeux joyeuses', false, 0, true),
    ADJ('prudent', false, 0, true), ADJ('rapide rapide'), ADJ('malin maligne', false, 0, true),
  ];
  const adjByMs = (ms) => ADJS.find((a) => a.ms === ms);
  const adjsFor = (noun) => (noun.a || []).map(adjByMs).filter(Boolean);
  const adjForm = (a, gg, n) => a[(gg === 'f' ? 'f' : 'm') + (n === 'p' ? 'p' : 's')];
  const SPECIAL_PRE = new Set(['beau', 'nouveau']); // formes « bel », « nouvel » : évitées devant voyelle
  const PRENOMS_M = ['Hugo', 'Nathan', 'Malo', 'Sacha', 'Noah', 'Adam', 'Tom', 'Yanis', 'Gabriel', 'Liam', 'Ethan', 'Arthur', 'Jules', 'Paul', 'Lucas', 'Robin', 'Oscar', 'Timéo'];
  const PRENOMS_F = ['Léa', 'Inès', 'Jade', 'Lina', 'Chloé', 'Zoé', 'Emma', 'Manon', 'Louise', 'Rose', 'Alice', 'Lou', 'Nina', 'Mia', 'Sofia', 'Anna', 'Elsa', 'Maëlle'];
  const FAMILY = ['sœur', 'frère', 'cousin', 'cousine', 'ami', 'amie', 'voisin', 'voisine'];

  /* ===================== Conjugaison ===================== */
  const PERS = ['je', 'tu', 'il', 'nous', 'vous', 'ils'];
  const PERS_LABEL = ['1re personne du singulier', '2e personne du singulier', '3e personne du singulier', '1re personne du pluriel', '2e personne du pluriel', '3e personne du pluriel'];
  const TENSE_LABEL = { pres: 'présent', imp: 'imparfait', fut: 'futur', pc: 'passé composé' };
  const AU = { pres: 'au présent', imp: 'à l’imparfait', fut: 'au futur', pc: 'au passé composé' };
  const IRR = {
    être: { pres: 'suis es est sommes êtes sont', imp: 'étais étais était étions étiez étaient', fut: 'serai seras sera serons serez seront', pp: 'été', aux: 'avoir' },
    avoir: { pres: 'ai as a avons avez ont', imp: 'avais avais avait avions aviez avaient', fut: 'aurai auras aura aurons aurez auront', pp: 'eu', aux: 'avoir' },
    aller: { pres: 'vais vas va allons allez vont', imp: 'allais allais allait allions alliez allaient', fut: 'irai iras ira irons irez iront', pp: 'allé', aux: 'être' },
    venir: { pres: 'viens viens vient venons venez viennent', imp: 'venais venais venait venions veniez venaient', fut: 'viendrai viendras viendra viendrons viendrez viendront', pp: 'venu', aux: 'être' },
    partir: { pres: 'pars pars part partons partez partent', imp: 'partais partais partait partions partiez partaient', fut: 'partirai partiras partira partirons partirez partiront', pp: 'parti', aux: 'être' },
    dormir: { pres: 'dors dors dort dormons dormez dorment', imp: 'dormais dormais dormait dormions dormiez dormaient', fut: 'dormirai dormiras dormira dormirons dormirez dormiront', pp: 'dormi', aux: 'avoir' },
    courir: { pres: 'cours cours court courons courez courent', imp: 'courais courais courait courions couriez couraient', fut: 'courrai courras courra courrons courrez courront', pp: 'couru', aux: 'avoir' },
    prendre: { pres: 'prends prends prend prenons prenez prennent', imp: 'prenais prenais prenait prenions preniez prenaient', fut: 'prendrai prendras prendra prendrons prendrez prendront', pp: 'pris', aux: 'avoir' },
    voir: { pres: 'vois vois voit voyons voyez voient', imp: 'voyais voyais voyait voyions voyiez voyaient', fut: 'verrai verras verra verrons verrez verront', pp: 'vu', aux: 'avoir' },
    lire: { pres: 'lis lis lit lisons lisez lisent', imp: 'lisais lisais lisait lisions lisiez lisaient', fut: 'lirai liras lira lirons lirez liront', pp: 'lu', aux: 'avoir' },
    écrire: { pres: 'écris écris écrit écrivons écrivez écrivent', imp: 'écrivais écrivais écrivait écrivions écriviez écrivaient', fut: 'écrirai écriras écrira écrirons écrirez écriront', pp: 'écrit', aux: 'avoir' },
    faire: { pres: 'fais fais fait faisons faites font', imp: 'faisais faisais faisait faisions faisiez faisaient', fut: 'ferai feras fera ferons ferez feront', pp: 'fait', aux: 'avoir' },
  };
  const AUX_ETRE = new Set(['aller', 'venir', 'partir', 'arriver', 'rester', 'tomber', 'entrer', 'rentrer']);
  const group = (inf) => (IRR[inf] ? 3 : /er$/.test(inf) ? 1 : 2);
  // Conjugue : renvoie une forme simple, ou [auxiliaire, participe] au passé composé (participe non accordé).
  const conj = (inf, tense, p) => {
    if (tense === 'pc') {
      const aux = AUX_ETRE.has(inf) ? 'être' : 'avoir';
      return [conj(aux, 'pres', p), ppOf(inf)];
    }
    if (IRR[inf]) return IRR[inf][tense].split(' ')[p];
    if (group(inf) === 1) {
      const st = inf.slice(0, -2);
      if (tense === 'fut') return inf + ['ai', 'as', 'a', 'ons', 'ez', 'ont'][p];
      const end = tense === 'pres' ? ['e', 'es', 'e', 'ons', 'ez', 'ent'][p] : ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'][p];
      let s2 = st;
      if (/^[ao]/.test(end)) {
        if (/g$/.test(st)) s2 = st + 'e';
        else if (/c$/.test(st)) s2 = st.slice(0, -1) + 'ç';
      }
      return s2 + end;
    }
    const st = inf.slice(0, -2); // 2e groupe : finir
    if (tense === 'fut') return inf + ['ai', 'as', 'a', 'ons', 'ez', 'ont'][p];
    if (tense === 'pres') return st + ['is', 'is', 'it', 'issons', 'issez', 'issent'][p];
    return st + 'iss' + ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'][p];
  };
  const ppOf = (inf) => (IRR[inf] ? IRR[inf].pp : group(inf) === 1 ? inf.slice(0, -2) + 'é' : inf.slice(0, -2) + 'i');
  A.frConj = conj;

  /* ===================== Verbes et constructions ===================== */
  const PLACES = {
    jeu: ['dans le jardin', 'au parc', 'dans la cour', 'sur la plage', 'dans la neige', 'chez les voisins'],
    eau: ['à la piscine', 'dans la mer', 'dans le lac', 'dans la rivière'],
    dest: ['à la piscine', 'à l’école', 'au marché', 'à la montagne', 'au cinéma', 'chez Mamie', 'à la bibliothèque', 'au zoo'],
    dodo: ['dans la chambre', 'sous la tente', 'chez Mamie'],
    work: ['à l’école', 'dans la classe', 'à la bibliothèque'],
    chant: ['à la fête', 'sous la douche', 'dans la chorale', 'dans la voiture'],
    danse: ['à la fête', 'dans le salon', 'sur la scène'],
    run: ['dans le parc', 'sur la plage', 'dans la forêt', 'dans le jardin'],
    come: ['à la maison', 'à la fête', 'au marché'],
    arrive: ['à l’école', 'à la gare', 'au marché', 'à la maison'],
    leave: ['à la montagne', 'à la mer', 'en vacances', 'en voyage'],
    stay: ['à la maison', 'chez Mamie', 'au lit'],
    fall: ['dans la neige', 'dans la boue', 'dans l’herbe'],
  };
  // Chaque construction dit qui peut faire l'action (s : 'P' = une personne, ou une liste d'animaux),
  // sur quoi (o : liste de noms), et où (pl : lieux qui vont avec). Ainsi la phrase a toujours un sens.
  const L = (s) => s.split(',').map((x) => x.trim());
  const TR = [
    { v: 'manger', s: 'P', o: L('pomme, gâteau, tarte, crêpe, soupe, fraise, cerise, salade, fromage, orange'), pl: L('dans la cuisine, à la cantine, sous l’arbre, au goûter') },
    { v: 'manger', s: L('lapin'), o: L('carotte, salade'), pl: L('dans le jardin, dans le pré') },
    { v: 'manger', s: L('souris'), o: L('fromage'), pl: L('dans la cuisine, sous la table') },
    { v: 'manger', s: L('écureuil'), o: L('noix'), pl: L('dans l’arbre, dans la forêt') },
    { v: 'manger', s: L('cheval, chèvre, vache'), o: L('carotte, pomme, salade'), pl: L('dans le pré, à la ferme') },
    { v: 'préparer', s: 'P', o: L('gâteau, tarte, soupe, salade, crêpe'), pl: L('dans la cuisine, pour la fête') },
    { v: 'faire', s: 'P', o: L('gâteau, tarte, soupe, crêpe, dessin'), pl: L('dans la cuisine, pour la fête') },
    { v: 'ranger', s: 'P', o: L('livre, cahier, crayon, jeu, trousse, chaussure, robe, dessin'), pl: L('dans le cartable, dans la boîte, dans la chambre, dans le placard'), own: 1 },
    { v: 'chercher', s: 'P', o: L('clé, ballon, crayon, chaussure, livre, chat, chien, trousse'), pl: L('dans le jardin, sous le lit, dans la maison, dans la cour'), own: 1 },
    { v: 'trouver', s: 'P', o: L('clé, caillou, feuille, ballon, crayon, photo, lettre'), pl: L('dans le jardin, sous le lit, sur la plage, dans la cour') },
    { v: 'regarder', s: 'P', o: L('oiseau, bateau, photo, image, dessin'), pl: L('par la fenêtre, dans le salon') },
    { v: 'regarder', s: 'P', o: L('cheval, poisson, canard, oiseau'), pl: L('au zoo, à la ferme, dans le parc') },
    { v: 'regarder', s: L('chat'), o: L('oiseau, poisson, souris'), pl: L('par la fenêtre, dans le jardin') },
    { v: 'porter', s: 'P', o: L('cartable, valise, sac, cadeau, boîte'), pl: L('à l’école, à la gare, à la maison'), own: 1 },
    { v: 'dessiner', s: 'P', o: L('cheval, chat, bateau, oiseau, fleur, voiture'), pl: L('en classe, sur le cahier, au tableau') },
    { v: 'laver', s: 'P', o: L('vélo, chien, voiture, robe'), pl: L('dans le jardin, dans la cour'), own: 1 },
    { v: 'caresser', s: 'P', o: L('chat, chien, lapin, cheval, chèvre'), pl: L('à la ferme, dans le jardin, dans le pré') },
    { v: 'nourrir', s: 'P', o: L('chat, chien, lapin, poule, canard, poisson, cheval, chèvre'), pl: L('à la ferme, dans le jardin') },
    { v: 'lancer', s: 'P', o: L('ballon, caillou'), pl: L('dans la cour, dans le lac, sur la plage') },
    { v: 'choisir', s: 'P', o: L('livre, gâteau, robe, jeu, carte, fleur'), pl: [] },
    { v: 'prendre', s: 'P', o: L('ballon, sac, livre, pomme, vélo'), pl: [], own: 1 },
    { v: 'voir', s: 'P', o: L('renard, écureuil, loup, hibou'), pl: L('dans la forêt') },
    { v: 'voir', s: 'P', o: L('bateau, canard, poisson'), pl: L('sur le lac, dans le port, sur la rivière') },
    { v: 'lire', s: 'P', o: L('livre, journal, lettre, carte'), pl: L('dans la chambre, à la bibliothèque, dans le salon') },
    { v: 'écrire', s: 'P', o: L('lettre, carte'), pl: L('dans la chambre, en classe') },
    { v: 'finir', s: 'P', o: L('soupe, gâteau, tarte, dessin'), pl: [], own: 1 },
    { v: 'aimer', s: 'P', o: L('chat, chien, cheval, gâteau, fraise, crêpe, fleur'), pl: [], det: 'defp' },
    { v: 'aimer', s: L('chat'), o: L('poisson'), pl: [], det: 'defp' },
  ];
  const IN = [
    { v: 'jouer', s: 'P', pl: PLACES.jeu }, { v: 'jouer', s: L('chat, chien'), pl: L('dans le jardin, sur le tapis, dans la cour') },
    { v: 'travailler', s: 'P', pl: PLACES.work }, { v: 'chanter', s: 'P', pl: PLACES.chant }, { v: 'chanter', s: L('oiseau'), pl: L('dans l’arbre, dans le jardin') },
    { v: 'danser', s: 'P', pl: PLACES.danse }, { v: 'nager', s: 'P', pl: PLACES.eau }, { v: 'nager', s: L('poisson, canard'), pl: L('dans le lac, dans la rivière, dans le bassin') },
    { v: 'courir', s: 'P', pl: PLACES.run }, { v: 'courir', s: L('chien, cheval, lapin'), pl: L('dans le pré, dans le jardin, sur la plage') },
    { v: 'dormir', s: 'P', pl: PLACES.dodo }, { v: 'dormir', s: L('chat'), pl: L('sur le lit, sur le canapé, au soleil') }, { v: 'dormir', s: L('hibou'), pl: L('dans le grenier, dans l’arbre') },
    { v: 'aller', s: 'P', pl: PLACES.dest }, { v: 'venir', s: 'P', pl: PLACES.come }, { v: 'arriver', s: 'P', pl: PLACES.arrive }, { v: 'partir', s: 'P', pl: PLACES.leave }, { v: 'rester', s: 'P', pl: PLACES.stay },
    { v: 'tomber', s: 'P', pl: PLACES.fall }, { v: 'tomber', s: L('feuille'), pl: L('dans le jardin, sur le chemin, dans la cour') },
  ];
  const DI = [
    { v: 'donner', o: L('cadeau, livre, fleur, pomme, gâteau') }, { v: 'prêter', o: L('vélo, crayon, livre, ballon, jeu') }, { v: 'montrer', o: L('photo, dessin, image, cahier') },
    { v: 'apporter', o: L('gâteau, tarte, cadeau, fleur') }, { v: 'écrire', o: L('lettre, carte') },
  ];
  const SIMPLE_VERBS = new Set(['regarder', 'chercher', 'porter', 'dessiner', 'ranger', 'manger', 'aimer', 'laver', 'trouver', 'caresser', 'préparer', 'jouer', 'travailler', 'chanter', 'danser', 'nager', 'aller', 'arriver', 'rester', 'tomber', 'donner', 'montrer']);
  const TIMES = {
    pres: [[['chaque', 'det'], ['matin', 'nom']], [['aujourd’hui', 'adv']], [['le', 'det'], ['mercredi', 'nom']], [['souvent', 'adv']], [['le', 'det'], ['soir', 'nom']]],
    imp: [[['autrefois', 'adv']], [['chaque', 'det'], ['été', 'nom']], [['à', 'prep'], ['cette', 'det'], ['époque', 'nom']], [['le', 'det'], ['dimanche', 'nom']], [['avant', 'adv']]],
    fut: [[['demain', 'adv']], [['la', 'det'], ['semaine', 'nom'], ['prochaine', 'adj']], [['bientôt', 'adv']], [['plus', 'adv'], ['tard', 'adv']], [['dans', 'prep'], ['deux', 'det'], ['jours', 'nom']]],
    pc: [[['hier', 'adv']], [['ce', 'det'], ['matin', 'nom']], [['samedi', 'nom'], ['dernier', 'adj']], [['la', 'det'], ['semaine', 'nom'], ['dernière', 'adj']], [['hier', 'adv'], ['soir', 'nom']]],
  };

  /* ===================== Explications (homophones et catégories d'erreurs) ===================== */
  const HOMO = [['a', 'à', 'as'], ['et', 'est', 'es'], ['on', 'ont'], ['son', 'sont'], ['ces', 'ses', 'c’est', 's’est'], ['ce', 'se'], ['ou', 'où'], ['la', 'là', 'l’a'], ['mais', 'mes', 'met', 'mets']];
  const homoGroup = (w) => HOMO.find((gr) => gr.includes(w.toLowerCase().replace(/'/g, '’')));
  const HOMO_WHY = {
    a: '« a » est le verbe avoir : on peut le remplacer par « avait ».',
    à: '« à » avec un accent est un petit mot invariable : on ne peut pas dire « avait » à sa place.',
    et: '« et » relie deux mots ou deux idées : on peut le remplacer par « et puis ».',
    est: '« est » est le verbe être : on peut le remplacer par « était ».',
    on: '« on » est un pronom sujet : on peut le remplacer par « il ».',
    ont: '« ont » est le verbe avoir : on peut le remplacer par « avaient ».',
    son: '« son » est un déterminant : on peut dire « mon » ou « ton » à sa place.',
    sont: '« sont » est le verbe être : on peut le remplacer par « étaient ».',
    ses: '« ses » veut dire « les siens » : on peut dire « mes ».',
    ces: '« ces » montre quelque chose : on peut dire « ce, cette » au singulier.',
  };
  const CAT = {
    conjugaison: { label: 'Conjugaison', tip: 'Trouve le sujet de chaque verbe et vérifie la terminaison.', notion: 'FC1', parent: 'Terminaisons des verbes (accord avec le sujet)' },
    accord: { label: 'Accords', tip: 'Cherche les mots au pluriel ou au féminin : les mots qui vont avec eux s’accordent.', notion: 'FO2', parent: 'Accords dans le groupe nominal (pluriel, féminin)' },
    homophone: { label: 'Homophones', tip: 'Fais le test du remplacement : a → avait, est → était, sont → étaient, ont → avaient.', notion: 'FO1', parent: 'Homophones (a / à, et / est, on / ont, son / sont…)' },
    usage: { label: 'Mots à retenir', tip: 'Un mot est mal écrit : regarde-le bien, lettre par lettre.', notion: null, parent: 'Orthographe des mots (à mémoriser)' },
    accents: { label: 'Accents', tip: 'Vérifie les accents : é, è, ê, à, ç…', notion: null, parent: 'Accents oubliés ou en trop' },
    majuscule: { label: 'Majuscules', tip: 'Une phrase commence par une majuscule, les prénoms aussi.', notion: null, parent: 'Majuscules' },
    ponctuation: { label: 'Ponctuation', tip: 'Une phrase se termine par un point.', notion: null, parent: 'Ponctuation' },
    oubli: { label: 'Mot oublié', tip: 'Il manque un mot : réécoute la phrase.', notion: null, parent: 'Mots oubliés' },
    ajout: { label: 'Mot en trop', tip: 'Un mot est en trop : compare avec la phrase entendue.', notion: null, parent: 'Mots ajoutés' },
  };
  A.FR_CAT = CAT;
  const CAT_ORDER = ['conjugaison', 'accord', 'homophone', 'usage', 'oubli', 'ajout', 'accents', 'majuscule', 'ponctuation'];
  const VERB_NOTION = { pres: 'FC1', imp: 'FC2', fut: 'FC2', pc: 'FC1' };

  /* ===================== Moteur de phrases ===================== */
  const T = (w, pos, extra) => ({ w, pos, ...extra });
  const phraseToks = (s) =>
    s.split(' ').flatMap((w) => {
      if (/’/.test(w) && !/’$/.test(w)) {
        const [a, b] = w.split('’');
        return [T(a + '’', 'det'), T(b, 'nom')];
      }
      if (['dans', 'sur', 'sous', 'chez', 'en', 'près', 'de', 'par', 'pour'].includes(w)) return [T(w, 'prep')];
      if (w === 'à') return [T(w, 'prep', { cat: 'homophone', why: HOMO_WHY['à'], notion: 'FO1' })];
      if (['le', 'la', 'les', 'au', 'aux'].includes(w)) return [T(w, w.startsWith('a') ? 'detc' : 'det')];
      return [T(w, 'nom')];
    });

  // Groupe nominal. o.nouns : noms permis ; o.owner : personne du possesseur (pour mon / ton / son / notre / votre / leur)
  const POSS = [['mon', 'ma', 'mes'], ['ton', 'ta', 'tes'], ['son', 'sa', 'ses'], ['notre', 'notre', 'nos'], ['votre', 'votre', 'vos'], ['leur', 'leur', 'leurs']];
  function makeGN(cls, o = {}) {
    let pool = o.noun ? [o.noun] : o.nouns ? o.nouns.map(nounByS).filter(Boolean) : nounsOf(cls).filter((n) => !o.only || o.only.includes(n.s));
    const noun = pick(pool);
    const n = o.n || (A.chance(o.pPlural ?? 0.4) ? 'p' : 's');
    const gg = noun.g;
    let kind = o.det || pick(['def', 'def', 'indef', 'poss', 'dem']);
    if (kind === 'defp') kind = 'def';
    const D = { def: ['le', 'la', 'les'], indef: ['un', 'une', 'des'], poss: POSS[o.owner ?? 2], poss1: ['mon', 'ma', 'mes'], dem: ['ce', 'cette', 'ces'] }[kind];
    let det = n === 'p' ? D[2] : gg === 'f' ? D[1] : D[0];
    const nounW = n === 'p' ? noun.p : noun.s;
    let adj = null;
    if (o.adj && A.chance(o.adj)) {
      const base = noun.a ? adjsFor(noun) : [];
      const cands = base.filter((a) => !(a.pre && SPECIAL_PRE.has(a.ms) && startsVowel(nounW)));
      if (cands.length) adj = pick(cands);
    }
    if (det === 'des' && adj && adj.pre) det = 'de';
    const toks = [];
    const detTok = T(det, 'det', { el: ['le', 'la', 'de'].includes(det), mod: kind, g: gg, n });
    if (det === 'de') detTok.tip = 'Devant un adjectif au pluriel, « des » devient « de » : de beaux jouets.';
    if (['son', 'ses', 'ces'].includes(det)) Object.assign(detTok, { cat: 'homophone', why: HOMO_WHY[det], notion: 'FO1' });
    if (det === 'leurs') Object.assign(detTok, { cat: 'accord', why: '« leurs » prend un s quand ils ont plusieurs choses : leurs livres.', notion: 'FO2' });
    if (det === 'leur' && o.owner === 5) detTok.tip = '« leur » sans s : ils ont une seule chose chacun.';
    toks.push(detTok);
    const nounTok = T(nounW, 'nom', { head: true });
    if (n === 'p' && noun.p !== noun.s) Object.assign(nounTok, { cat: 'accord', why: `« ${det} » annonce un pluriel : on écrit « ${nounW} »${/x$/.test(nounW) ? ', avec un x' : ', avec un s'}.`, notion: 'FO2' });
    if (n === 'p' && noun.p === noun.s) Object.assign(nounTok, { tip: `« ${noun.s} » s’écrit de la même façon au singulier et au pluriel.` });
    let adjTok = null;
    if (adj) {
      const aw = adjForm(adj, gg, n);
      adjTok = T(aw, 'adj');
      if (aw !== adj.ms) Object.assign(adjTok, { cat: 'accord', why: `L’adjectif s’accorde avec « ${nounW} » (${gg === 'f' ? 'féminin' : 'masculin'} ${n === 'p' ? 'pluriel' : 'singulier'}) : « ${aw} ».`, notion: 'FO2' });
    }
    if (adjTok && adj.pre) toks.push(adjTok, nounTok);
    else {
      toks.push(nounTok);
      if (adjTok) toks.push(adjTok);
    }
    return { toks, g: gg, n, noun, person: n === 'p' ? 5 : 2, text: null, adj };
  }

  // Sujet. o.animals : liste d'animaux permis (sinon une personne)
  function makeSubject(o = {}) {
    if (o.animals) {
      const living = o.animals.every((x) => (nounByS(x) || {}).c === 'anim');
      const gn = makeGN('anim', { nouns: o.animals, adj: o.adj, det: living ? pick(['def', 'def', 'poss1', 'dem']) : pick(['def', 'def', 'dem']), pPlural: o.pPlural });
      gn.toks.forEach((t) => (t.subj = true));
      return { toks: gn.toks, person: gn.person, g: gn.g, n: gn.n, kind: 'gn', gn };
    }
    const r = Math.random();
    const allowPron = o.pron !== false;
    if (allowPron && r < (o.pPron ?? 0.4)) {
      const opts = o.persons || [0, 1, 2, 3, 4, 5];
      const p = pick(opts);
      let w = PERS[p],
        gg = 'm';
      if (p === 2) w = pick(['il', 'elle', 'on']);
      if (p === 5) w = pick(['ils', 'elles']);
      if (w === 'elle' || w === 'elles') gg = 'f';
      const tok = T(w, 'pronom', { el: w === 'je', subj: true });
      if (w === 'on') Object.assign(tok, { cat: 'homophone', why: HOMO_WHY.on, notion: 'FO1' });
      return { toks: [tok], person: p, g: gg, n: p >= 3 ? 'p' : 's', kind: 'pron', w };
    }
    if (r < (o.pPron ?? 0.4) + 0.25) {
      // prénom(s)
      if (o.pairs && A.chance(0.5)) {
        const a = pick([...PRENOMS_M, ...PRENOMS_F]);
        let b = pick([...PRENOMS_M, ...PRENOMS_F]);
        while (b === a) b = pick([...PRENOMS_M, ...PRENOMS_F]);
        const gg = PRENOMS_M.includes(a) || PRENOMS_M.includes(b) ? 'm' : 'f';
        return { toks: [T(a, 'nom', { proper: true, subj: true }), T('et', 'conj', { cat: 'homophone', why: HOMO_WHY.et, notion: 'FO1', subj: true }), T(b, 'nom', { proper: true, subj: true })], person: 5, g: gg, n: 'p', kind: 'names' };
      }
      const f = A.chance(0.5);
      const nm = pick(f ? PRENOMS_F : PRENOMS_M);
      return { toks: [T(nm, 'nom', { proper: true, subj: true })], person: 2, g: f ? 'f' : 'm', n: 's', kind: 'name' };
    }
    // une personne : « mon frère », « la maîtresse », « ces enfants »…
    const fam = A.chance(0.5);
    const gn = makeGN('pers', { nouns: fam ? FAMILY : ['garçon', 'fille', 'enfant', 'élève', 'maîtresse', 'voisin', 'voisine'], adj: o.adj, det: fam ? pick(['poss1', 'poss1', 'def']) : pick(['def', 'def', 'dem']), pPlural: o.pPlural });
    gn.toks.forEach((t) => (t.subj = true));
    return { toks: gn.toks, person: gn.person, g: gn.g, n: gn.n, kind: 'gn', gn };
  }
  const subjText = (s) => joinToks(s.toks.map((t) => ({ w: t.w })));

  // Groupe verbal conjugué (avec négation éventuelle)
  function verbToks(inf, tense, S, neg) {
    const p = S.person;
    const out = [];
    const sj = subjText(S);
    const tl = TENSE_LABEL[tense];
    const notion = VERB_NOTION[tense];
    const ne = () => T('ne', 'adv', { el: true, neg: true });
    const pas = () => T('pas', 'adv', { neg: true });
    if (tense === 'pc') {
      const [aux, pp0] = conj(inf, 'pc', p);
      const etre = AUX_ETRE.has(inf);
      let pp = pp0;
      if (etre) pp = pp0 + (S.g === 'f' ? 'e' : '') + (S.n === 'p' ? 's' : '');
      const auxTok = T(aux, 'verbe', { verb: true, aux: true, cat: 'conjugaison', inf: etre ? 'être' : 'avoir', why: `Au passé composé, « ${inf} » se conjugue avec l’auxiliaire ${etre ? 'être' : 'avoir'} : « ${sj} ${aux} ».`, notion });
      if (['a', 'est', 'ont', 'sont'].includes(aux)) Object.assign(auxTok, { homo: true });
      const ppTok = T(pp, 'verbe', { verb: true, pp: true, inf, cat: etre && pp !== pp0 ? 'accord' : 'conjugaison', why: etre ? `Avec l’auxiliaire être, le participe passé s’accorde avec le sujet « ${sj} » : « ${pp} ».` : `Le participe passé de « ${inf} » est « ${pp} ». Avec avoir, il ne s’accorde pas avec le sujet.`, notion: etre ? 'FO2' : notion });
      if (neg) out.push(ne(), auxTok, pas(), ppTok);
      else out.push(auxTok, ppTok);
      return out;
    }
    const f = conj(inf, tense, p);
    const vt = T(f, 'verbe', { verb: true, inf, cat: 'conjugaison', why: `Le sujet est « ${sj} » (${PERS_LABEL[p]}) : ${AU[tense]}, « ${inf} » donne « ${f} ».`, notion });
    if (['a', 'est', 'ont', 'sont'].includes(f)) vt.homo = true;
    if (neg) out.push(ne(), vt, pas());
    else out.push(vt);
    return out;
  }

  // Élisions et contractions, puis majuscule initiale
  function finalize(toks) {
    for (let i = 0; i < toks.length - 1; i++) {
      const t = toks[i],
        nx = toks[i + 1];
      if (!nx || /^[,.]$/.test(nx.w)) continue;
      const v = startsVowel(nx.w);
      if (t.w === 'à' && nx.pos === 'det' && (nx.w === 'le' || nx.w === 'les') && !startsVowel(toks[i + 2] ? toks[i + 2].w : '')) {
        t.w = nx.w === 'le' ? 'au' : 'aux';
        t.pos = 'detc';
        delete t.cat;
        toks.splice(i + 1, 1);
        continue;
      }
      if (t.w === 'à' && nx.pos === 'det' && nx.w === 'les') {
        t.w = 'aux';
        t.pos = 'detc';
        delete t.cat;
        toks.splice(i + 1, 1);
        continue;
      }
      if (t.w === 'de' && t.pos === 'prep' && nx.pos === 'det' && ['le', 'les', 'un', 'une', 'des', 'de'].includes(nx.w)) {
        // « pas de » après une négation
        toks.splice(i + 1, 1);
        i--;
        continue;
      }
      if (t.el && v) t.w = t.w.charAt(0) + '’';
      else if (t.w === 'ce' && t.pos === 'det' && v) t.w = 'cet';
      else if (['ma', 'ta', 'sa'].includes(t.w) && t.pos === 'det' && v) {
        t.w = { ma: 'mon', ta: 'ton', sa: 'son' }[t.w];
        if (t.w === 'son') Object.assign(t, { cat: 'homophone', why: HOMO_WHY.son, notion: 'FO1' });
      }
    }
    toks[0].w = cap(toks[0].w);
    toks[0].first = true;
    return toks;
  }

  // Construit une phrase complète, avec ses groupes (pour la lecture lente) et ses annotations.
  const ANIM_ATTR = ['content', 'fatigué', 'joyeux', 'curieux'];
  const PERS_ATTR = ADJS.filter((a) => a.at);
  function sentence(o) {
    const tense = o.tense || 'pres';
    const kind = o.kind || pick(['trans', 'trans', 'intr', 'attr', ...(o.tier >= 3 ? ['indir'] : [])]);
    const pool = (arr) => (o.simple ? arr.filter((x) => SIMPLE_VERBS.has(x.v)) : arr);
    const frIn = kind === 'intr' ? pick(pool(IN)) : null;
    const frTr = kind === 'trans' ? pick(pool(TR)) : null;
    const fr0 = frIn || frTr;
    let animals = fr0 && fr0.s !== 'P' ? fr0.s : null;
    if (kind === 'attr' && A.chance(0.3)) animals = L('chat, chien, cheval, lapin, oiseau, renard, écureuil, chèvre, hamster');
    const S = makeSubject({ adj: o.adj, pPron: o.pPron, pairs: o.pairs, pPlural: o.pPlural, persons: o.persons, animals, pron: !(tense === 'pc' && kind === 'intr') || undefined });
    // passé composé + être : pas de « je », « tu », « nous », « vous », « on » (genre inconnu)
    if (tense === 'pc' && S.kind === 'pron' && kind === 'intr') return sentence(o);
    const groups = [];
    let toks = [];
    if (o.time && A.chance(o.time)) {
      const time = pick(TIMES[tense]).map(([w, pos]) => T(w, pos));
      toks.push(...time, T(',', 'ponct'));
      groups.push(time.map((t) => t.w).join(' '));
    }
    toks.push(...S.toks);
    groups.push(S.toks.map((t) => t.w).join(' '));
    const neg = o.neg && A.chance(o.neg);
    let inf,
      vt,
      rest = [];
    const owner = S.person;
    if (kind === 'attr') {
      inf = 'être';
      const t2 = tense === 'pc' ? 'imp' : tense;
      vt = verbToks('être', t2, S, neg);
      const cands = S.gn && S.gn.noun.c === 'anim' ? [...new Set([...adjsFor(S.gn.noun), ...ANIM_ATTR.map(adjByMs)])].filter((a) => !S.gn.adj || a !== S.gn.adj) : PERS_ATTR.filter((a) => !S.gn || a !== S.gn.adj);
      const a1 = pick(cands);
      const mk = (a) => {
        const w = adjForm(a, S.g, S.n);
        const t = T(w, 'adj', { attr: true });
        if (w !== a.ms) Object.assign(t, { cat: 'accord', why: `Après le verbe être, l’adjectif s’accorde avec le sujet « ${subjText(S)} » : « ${w} ».`, notion: 'FO2' });
        return t;
      };
      rest.push(mk(a1));
      if (o.tier >= 2 && cands.length > 1 && A.chance(0.5)) {
        let a2 = pick(cands);
        while (a2 === a1) a2 = pick(cands);
        rest.push(T('et', 'conj', { cat: 'homophone', why: HOMO_WHY.et, notion: 'FO1' }), mk(a2));
      }
      return finish(toks, vt, rest, groups, S, t2, inf, neg, kind, o);
    }
    if (kind === 'intr') {
      inf = frIn.v;
      vt = verbToks(inf, tense, S, neg);
      rest.push(...phraseToks(pick(frIn.pl)));
      return finish(toks, vt, rest, groups, S, tense, inf, neg, kind, o);
    }
    if (kind === 'indir') {
      const fr = pick(DI);
      inf = fr.v;
      vt = verbToks(inf, tense, S, neg);
      const obj = makeGN('obj', { nouns: fr.o, adj: o.adj, det: neg ? 'indef' : pick(['indef', 'indef', 'poss']), owner, pPlural: 0.3 });
      if (neg && obj.toks[0].mod === 'indef') obj.toks.unshift(T('de', 'prep', { el: true }));
      const rec = A.chance(0.7) || (S.gn && S.gn.noun.c === 'pers' && !FAMILY.includes(S.gn.noun.s)) ? makeGN('pers', { nouns: FAMILY, det: 'poss', owner, pPlural: 0.3 }) : makeGN('pers', { nouns: ['maîtresse', 'voisin', 'voisine'], det: 'def', n: 's' });
      rest.push(...obj.toks, T('à', 'prep', { cat: 'homophone', why: HOMO_WHY['à'], notion: 'FO1' }), ...rec.toks);
      return finish(toks, vt, rest, groups, S, tense, inf, neg, kind, o);
    }
    // transitif
    inf = frTr.v;
    vt = verbToks(inf, tense, S, neg);
    let det, n;
    if (frTr.det === 'defp') (det = 'def'), (n = 'p');
    else det = neg ? 'indef' : pick(frTr.own ? ['poss', 'poss', 'def', 'indef'] : ['def', 'indef', 'indef', 'dem']);
    const obj = makeGN('obj', { nouns: frTr.o, adj: o.adj, det, n, owner, pPlural: o.pPlural ?? 0.4 });
    if (neg && obj.toks[0].mod === 'indef') obj.toks.unshift(T('de', 'prep', { el: true }));
    rest.push(...obj.toks);
    if (frTr.pl.length && o.place && A.chance(o.place)) rest.push(...phraseToks(pick(frTr.pl)));
    return finish(toks, vt, rest, groups, S, tense, inf, neg, kind, o);
  }
  function finish(toks, vt, rest, groups, S, tense, inf, neg, kind, o) {
    toks.push(...vt, ...rest, T('.', 'ponct'));
    finalize(toks);
    // groupes de lecture : sujet | verbe + suite courte | compléments
    const words = toks.filter((t) => t.pos !== 'ponct');
    const subjIdx = toks.findIndex((t) => t.subj);
    const vIdx = toks.findIndex((t) => t.verb || t.neg);
    const pre = toks.slice(0, vIdx).filter((t) => t.pos !== 'ponct');
    const after = toks.slice(vIdx).filter((t) => t.pos !== 'ponct');
    const gr = [];
    const commaAt = toks.findIndex((t) => t.w === ',');
    if (commaAt > 0) {
      gr.push(joinToks(toks.slice(0, commaAt)));
      gr.push(joinToks(toks.slice(commaAt + 1, vIdx)));
    } else gr.push(joinToks(pre));
    const vEnd = after.findIndex((t, i) => i > 0 && !t.verb && !t.neg);
    const vPart = vEnd < 0 ? after : after.slice(0, vEnd);
    const rPart = vEnd < 0 ? [] : after.slice(vEnd);
    gr.push(joinToks(vPart));
    if (rPart.length) gr.push(joinToks(rPart));
    const text = joinToks(toks);
    return { toks, text, groups: gr.filter(Boolean), S, tense, inf, neg, kind, words, subjIdx };
  }
  A.frSentence = sentence;

  /* ===================== Dictée : comparaison et classement des erreurs ===================== */
  function analyse(sen, typed) {
    const exp = sen.toks;
    const E = exp.map((t) => A.normFr(t.w));
    const C = tokenize(typed);
    const lc = (s) => s.toLowerCase();
    const sim = (a, b) => {
      if (a === b) return 0;
      if (/^[.,!?;:]$/.test(a) !== /^[.,!?;:]$/.test(b)) return 9;
      if (lc(a) === lc(b)) return 0.1;
      if (deacc(lc(a)) === deacc(lc(b))) return 0.3;
      const d = lev(lc(a), lc(b));
      if (d <= Math.max(1, Math.floor(Math.max(a.length, b.length) / 3))) return 0.6;
      return 1;
    };
    const m = E.length,
      n = C.length;
    const D = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    for (let i = 1; i <= m; i++) D[i][0] = i * 0.7;
    for (let j = 1; j <= n; j++) D[0][j] = j * 0.7;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) D[i][j] = Math.min(D[i - 1][j] + 0.7, D[i][j - 1] + 0.7, D[i - 1][j - 1] + sim(E[i - 1], C[j - 1]));
    const ops = [];
    let i = m,
      j = n;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && Math.abs(D[i][j] - (D[i - 1][j - 1] + sim(E[i - 1], C[j - 1]))) < 1e-9) {
        ops.push({ e: i - 1, c: j - 1 });
        i--;
        j--;
      } else if (i > 0 && Math.abs(D[i][j] - (D[i - 1][j] + 0.7)) < 1e-9) {
        ops.push({ e: i - 1, c: null });
        i--;
      } else {
        ops.push({ e: null, c: j - 1 });
        j--;
      }
    }
    ops.reverse();
    const errs = [];
    for (const op of ops) {
      if (op.e !== null && op.c !== null) {
        if (E[op.e] === C[op.c]) continue;
        const t = exp[op.e],
          got = C[op.c];
        errs.push({ ...classify(t, got, E[op.e]), e: op.e, c: op.c, got });
      } else if (op.e !== null) {
        const t = exp[op.e];
        if (t.pos === 'ponct') errs.push({ key: 'ponctuation', msg: t.w === '.' ? 'Il manque le point à la fin de la phrase.' : `Il manque la virgule après « ${exp[op.e - 1] ? exp[op.e - 1].w : ''} ».`, e: op.e, c: null });
        else errs.push({ key: 'oubli', msg: `Il manque le mot « ${t.w} ».`, e: op.e, c: null, notion: null });
      } else {
        const got = C[op.c];
        errs.push({ key: /^[.,!?;:]$/.test(got) ? 'ponctuation' : 'ajout', msg: /^[.,!?;:]$/.test(got) ? `Le signe « ${got} » est en trop.` : `Le mot « ${got} » est en trop.`, e: null, c: op.c });
      }
    }
    for (const e of errs) if (e.notion === undefined) e.notion = CAT[e.key].notion;
    return { ops, errs, C };
  }
  function classify(t, got, want) {
    const lw = want.toLowerCase(),
      lg = got.toLowerCase();
    if (t.pos === 'ponct' || /^[.,!?;:]$/.test(got)) return { key: 'ponctuation', msg: t.w === '.' ? 'Une phrase se termine par un point.' : `Ponctuation : « ${t.w} ».` };
    if (lw === lg) return { key: 'majuscule', msg: t.first ? `Une phrase commence par une majuscule : « ${t.w} ».` : t.proper ? `Un prénom prend toujours une majuscule : « ${t.w} ».` : `Pas de majuscule ici : « ${t.w} ».` };
    const gr = homoGroup(lw);
    if (gr && gr.includes(lg.replace(/'/g, '’'))) return { key: 'homophone', msg: HOMO_WHY[lw.replace(/'/g, '’')] || `Homophone : ici, on écrit « ${t.w} ».`, notion: 'FO1' };
    if (t.pos === 'det' && t.n === 'p') return { key: 'accord', msg: `Le groupe est au pluriel : le déterminant s’écrit « ${t.w.toLowerCase()} ».${t.tip ? ' ' + t.tip : ''}`, notion: 'FO2' };
    if (t.pos === 'det' && t.tip) return { key: 'usage', msg: t.tip };
    if (t.cat === 'conjugaison' || (t.verb && t.cat !== 'accord')) {
      if (deacc(lg) === deacc(lw)) return { key: 'accents', msg: `Accent : on écrit « ${t.w} ».` };
      return { key: 'conjugaison', msg: t.why, notion: t.notion || 'FC1' };
    }
    const stem = (s) => s.replace(/(es|s|x|e)$/, '');
    if (t.cat === 'accord' && (stem(lg) === stem(lw) || lg === stem(lw) || stem(lg) === lw || lev(lg, lw) <= 2)) {
      if (deacc(lg) === deacc(lw)) return { key: 'accents', msg: `Accent : on écrit « ${t.w} ».` };
      return { key: 'accord', msg: t.why, notion: t.notion || 'FO2' };
    }
    if (deacc(lg) === deacc(lw)) return { key: 'accents', msg: `Accent : on écrit « ${t.w} ».` };
    return { key: 'usage', msg: `Mot à retenir : « ${t.w} »${t.tip ? '. ' + t.tip : '.'}` };
  }
  const W8 = { majuscule: 0.5, ponctuation: 0.5, accents: 0.5 };
  const errWeight = (errs) => errs.reduce((s, e) => s + (W8[e.key] || 1), 0);

  /* ===================== Dictée à choix : 4 ou 5 écritures par mot ===================== */
  // Pièges de son : chaque règle transforme une écriture juste en écriture fausse qui se prononce pareil (ou presque).
  const PHON = [
    [/eau/, 'au'], [/eau/, 'o'], [/au/, 'o'], [/o$/, 'au'], [/ss/, 's'], [/([aeiouyéè])s([aeiouyéè])/, '$1ss$2'], [/ç/, 'c'], [/ç/, 'ss'], [/c(?=[eéèiy])/, 's'],
    [/qu/, 'k'], [/ph/, 'f'], [/ll/, 'l'], [/mm/, 'm'], [/nn/, 'n'], [/tt/, 't'], [/pp/, 'p'], [/rr/, 'r'], [/([aeiou])l([aeiou])/, '$1ll$2'], [/([aeiou])t([aeiou])/, '$1tt$2'],
    [/an/, 'en'], [/en/, 'an'], [/am/, 'en'], [/em/, 'am'], [/ain/, 'in'], [/in/, 'ain'], [/ai/, 'è'], [/è/, 'ai'], [/ê/, 'è'], [/é$/, 'er'], [/é$/, 'ez'], [/er$/, 'é'], [/ez$/, 'é'],
    [/g(?=[eé])/, 'j'], [/ge(?=[ao])/, 'j'], [/oi/, 'oa'], [/eu$/, 'eux'], [/x$/, 's'], [/(au|eu|ou)s$/, '$1x'], [/([^e])t$/, '$1'], [/d$/, ''], [/([^aeiouy])e$/, '$1'], [/œ/, 'e'], [/^h/, ''],
    [/ill/, 'y'], [/y/, 'ill'], [/gn/, 'ni'], [/ch/, 'sh'], [/ou/, 'oo'], [/é/, 'è'], [/è/, 'é'], [/â/, 'a'], [/î/, 'i'], [/ô/, 'o'], [/û/, 'u'], [/ï/, 'i'],
  ];
  const DET_ALT = {
    et: ['est', 'es', 'ai', 'é'], à: ['a', 'as', 'ah', 'ha'], deux: ['de', 'deu', 'deus', 'd’eux'], on: ['ont', 'om', 'hon', 'an'], plus: ['plu', 'plut', 'plue'], tard: ['tare', 'tar', 'tart'],
    le: ['la', 'les', 'leu'], la: ['là', 'le', 'las'], les: ['le', 'lé', 'lès'], 'l’': ['le', 'la', 'les', 'l’a'], un: ['une', 'un’', 'hun'], une: ['un', 'unes', 'hune'], des: ['de', 'dé', 'dès'],
    ce: ['se', 'ces', 'ceux'], cet: ['cette', 'set', 'ce'], cette: ['cet', 'sète', 'cete'], ces: ['ses', 'c’est', 'ce'], mon: ['mont', 'mom', 'ma'], ma: ['mat', 'mas', 'mon'], mes: ['mais', 'mé', 'met'],
    son: ['sont', 'sons', 'sa', 'sonts'], sa: ['ça', 'çà', 'son'], ses: ['ces', 'c’est', 'sait'], au: ['aux', 'o', 'haut', 'eau'], aux: ['au', 'os', 'eaux', 'aus'], 'd’': ['de', 'des', 'dé'], de: ['des', 'deux', 'deu', 'd’'], 'j’': ['je', 'jeu', 'gé'], 'n’': ['ne', 'nœud', 'neu'],
    ne: ['ne’', 'neu', 'nœud'], pas: ['pa', 'pât', 'pats'], dans: ['dent', 'd’an', 'dan'], sur: ['sûr', 'sure', 'surt'], sous: ['sou', 'soue', 'soûl'], chez: ['ché', 'chés', 'chait'], en: ['an', 'ent', 'han'],
    je: ['jeu', 'j’', 'jeux', 'geu'], tu: ['tue', 'tus', 'tut'], il: ['ils', 'île', 'ile'], elle: ['elles', 'aile', 'el'], ils: ['il', 'île', 'ile', 'hils'], elles: ['elle', 'ailes', 'els'], nous: ['nou', 'noue', 'noux'], vous: ['vou', 'voue', 'voux'],
  };
  const dedupe = (arr, w) => [...new Set(arr)].filter((x) => x && x !== w && !/\s/.test(x));
  function variants(t, sen) {
    const w = t.w;
    const low = w.toLowerCase();
    const capIt = (x) => (t.first || t.proper ? cap(x) : x);
    const strong = []; // erreurs de grammaire : les plus utiles
    const gr = homoGroup(low);
    if (gr) strong.push(...gr.map(capIt));
    if (DET_ALT[low]) strong.push(...DET_ALT[low].map(capIt));
    if (t.verb && t.inf && !t.aux) {
      const tense = sen.tense === 'pc' || t.pp ? null : sen.tense;
      if (t.pp) {
        const base = ppOf(t.inf);
        strong.push(base, base + 'e', base + 's', base + 'es', t.inf, base.replace(/é$/, 'ez'), base.replace(/é$/, 'ait'), base.replace(/i$/, 'it'), base.replace(/i$/, 'is'));
      } else {
        const tt = t.inf === 'être' && sen.tense === 'pc' ? 'imp' : sen.tense === 'pc' ? 'pres' : sen.tense;
        for (const k of [0, 1, 2, 3, 4, 5]) strong.push(conj(t.inf, tt, k));
        if (/er$/.test(t.inf)) strong.push(t.inf, ppOf(t.inf), t.inf.slice(0, -2) + 'ez');
      }
    } else if (t.verb && t.aux) {
      strong.push(...['a', 'as', 'à', 'ont', 'on', 'est', 'es', 'et', 'sont', 'son', 'ai'].filter((x) => x !== low));
    }
    if (t.cat === 'accord' || t.pos === 'nom' || t.pos === 'adj') {
      const st = low.replace(/(es|s|x)$/, '');
      const st2 = st.replace(/e$/, '');
      strong.push(st, st + 's', st + 'e', st + 'es', st2, st2 + 's', st2 + 'es');
      if (/(au|eu|ou)$/.test(st)) strong.push(st + 'x', st + 's');
      if (/x$/.test(low)) strong.push(st + 's', st + 'se');
      if (/aux$/.test(low)) strong.push(low.replace(/aux$/, 'als'), low.replace(/aux$/, 'al'));
      if (/eaux?$/.test(low)) strong.push(low.replace(/eaux?$/, 'eaus'));
      strong.splice(0, strong.length, ...strong.map(capIt));
    }
    const soft = [];
    for (const [re, to] of shuffle(PHON)) {
      if (re.test(low)) soft.push(capIt(low.replace(re, to)));
      if (soft.length > 8) break;
    }
    // consonne doublée ou simplifiée
    const dbl = low.replace(/([aeiouéè])([bcdfglmnprt])([aeiouéè])/, '$1$2$2$3');
    if (dbl !== low) soft.push(capIt(dbl));
    if (t.first || t.proper) soft.unshift(low); // la majuscule oubliée
    else if (!/’$/.test(w) && A.chance(0.25)) soft.push(cap(low)); // une majuscule en trop
    soft.push(capIt(deacc(low)));
    // pas de mots trop courts ni de suites de lettres impossibles
    const okW = (x) => (x.length >= 2 || w.length <= 1) && !/(xe|xs|xx|sx|ée[ée]|[^aeiouyéèêàâîôû’]{4})/i.test(x) && !/([^é]ees?|ss|aue|[^aeiouyéèêàâîôû’][bcdfgklmnpqrv]|[bcfgkmnpqv]s|[^aeiouyéèêàâîôû’][lr]s)$/i.test(x) && !/^[^aeiouyéèêàâîôûœ]+$/i.test(x);
    return { strong: dedupe(strong, w).filter(okW), soft: dedupe(soft, w).filter(okW) };
  }
  function makeSlots(sen, nChoices) {
    return sen.toks.map((t) => {
      if (t.pos === 'ponct') return null;
      const { strong, soft } = variants(t, sen);
      const pickN = (arr, n) => shuffle(arr).slice(0, n);
      // au moins une erreur de grammaire s'il y en a, puis des pièges de son
      let wrong = pickN(strong, Math.min(strong.length, t.cat || t.verb || homoGroup(t.w) ? nChoices - 2 : 1));
      wrong = dedupe([...wrong, ...pickN(soft.filter((x) => !wrong.includes(x)), nChoices - 1 - wrong.length)], t.w);
      if (wrong.length < nChoices - 1) wrong = dedupe([...wrong, ...strong, ...soft], t.w).slice(0, nChoices - 1);
      return { w: t.w, choices: shuffle([t.w, ...wrong.slice(0, nChoices - 1)]) };
    });
  }
  // texte reconstitué à partir des mots choisis (la ponctuation est déjà placée)
  const slotsText = (sen, slots, r) => {
    const ts = sen.toks.map((t, i) => ({ w: slots[i] ? (r[i] == null ? '…' : r[i]) : t.w }));
    return joinToks(ts);
  };

  function dicteeQuestion(sen, code, tag, extra = {}) {
    const target = sen.text;
    const tokNorm = tokenize(target);
    const watch = sen.toks.filter((t) => t.why && t.cat);
    const pts = [...new Map(watch.map((t) => [t.w, t])).values()].slice(0, 4);
    const q = {
      form: 'dictee',
      fp: fpTag(code, tag, A.normFr(target)),
      text: extra.text || 'Dictée : écoute la phrase, puis choisis la bonne écriture de chaque mot.',
      say: target,
      dict: target,
      groups: extra.groups || sen.groups,
      answerText: target,
      solution: pts.length ? 'Les pièges : ' + pts.map((t) => t.why).join(' ') : 'Relis-toi en vérifiant les majuscules et le point.',
      hint: 'Réécoute la phrase lentement, puis relis-toi trois fois : les mots, les accords, les majuscules et les points.',
      sen,
    };
    // une case par mot (null pour la ponctuation), 4 propositions au palier 1, 5 ensuite
    q.slots = makeSlots(sen, extra.n || (tag === 't1' ? 4 : 5));
    const asText = (r) => (Array.isArray(r) ? slotsText(sen, q.slots, r) : r);
    q.asText = asText;
    q.accept = (r) => {
      const a = tokenize(asText(r));
      return a.length === tokNorm.length && a.every((x, i) => x === tokNorm[i]);
    };
    q.analyse = (r) => analyse(sen, asText(r));
    q.part = (r) => Math.max(0, 1 - 0.25 * errWeight(analyse(sen, asText(r)).errs));
    // indices (dans sen.toks) des mots faux
    q.wrongSlots = (r) => q.slots.map((s, i) => (s && r[i] !== s.w ? i : -1)).filter((i) => i >= 0);
    q.diagnose = (r) => {
      const { errs } = analyse(sen, asText(r));
      if (!errs.length) return null;
      const keys = [...new Set(errs.map((e) => e.key))].sort((a, b) => CAT_ORDER.indexOf(a) - CAT_ORDER.indexOf(b));
      const nE = errs.length;
      return {
        key: keys[0],
        msg: `${nE} erreur${nE > 1 ? 's' : ''} : corrige les mots surlignés. ${keys.map((k) => CAT[k].tip).join(' ')}`,
        all: errs.map((e) => ({ key: e.key, msg: CAT[e.key].parent, notion: e.notion })),
      };
    };
    q.fbHTML = (r, final) => dicteeHTML(q, asText(r), final);
    q.respText = (r) => asText(r);
    return q;
  }
  function dicteeHTML(q, typed, final) {
    const { ops, errs, C } = q.analyse(typed);
    const esc = A.esc;
    const errByC = new Map(),
      errByE = new Map();
    errs.forEach((e) => {
      if (e.c !== null) errByC.set(e.c, e);
      if (e.e !== null) errByE.set(e.e, e);
    });
    // phrase de l'enfant, erreurs surlignées
    let mine = '';
    for (const op of ops) {
      if (op.c !== null) {
        const w = C[op.c];
        const sp = /^[,.]$/.test(w) || /'$/.test(mine.replace(/<[^>]+>/g, '')) ? '' : ' ';
        mine += sp + (errByC.has(op.c) ? `<mark>${esc(w)}</mark>` : esc(w));
      } else mine += ' <span class="miss" title="mot oublié">‸</span>';
    }
    const nE = errs.length;
    if (!final) {
      const keys = [...new Set(errs.map((e) => e.key))].sort((a, b) => CAT_ORDER.indexOf(a) - CAT_ORDER.indexOf(b));
      return `<div class="dfb"><p class="hint"><b>${nE} erreur${nE > 1 ? 's' : ''}.</b> Touche les mots en orange et choisis une autre écriture.</p><ul class="dtips">${keys.map((k) => `<li><b>${CAT[k].label} :</b> ${esc(CAT[k].tip)}</li>`).join('')}</ul></div>`;
    }
    // correction finale : phrase juste avec les mots corrigés en gras, puis explications
    const good = q.sen.toks.map((t, i) => ({ w: errByE.has(i) ? `<b class="fix">${esc(t.w)}</b>` : esc(t.w) }));
    let html = '';
    good.forEach((t, i) => {
      const raw = q.sen.toks[i].w;
      if (!html) html = t.w;
      else if (/^[,.]$/.test(raw) || /’$/.test(q.sen.toks[i - 1].w)) html += t.w;
      else html += ' ' + t.w;
    });
    const lines = [...new Map(errs.map((e) => [e.msg, e])).values()];
    return `<div class="dfb"><p class="small">Ta phrase :</p><p class="dmine">${mine.trim()}</p><p class="small">La phrase juste :</p><p class="dgood">${html}</p>${nE ? `<ul class="dwhy">${lines.map((e) => `<li><span class="tag">${CAT[e.key].label}</span> ${esc(e.msg)}</li>`).join('')}</ul>` : ''}</div>`;
  }

  /* ===================== Questions à « toucher les mots » et « trous » ===================== */
  const POS_LABEL = { nom: 'nom', verbe: 'verbe', adj: 'adjectif', det: 'déterminant', pronom: 'pronom' };
  const POS_PLURAL = { nom: 'les noms', verbe: 'le verbe', adj: 'les adjectifs', det: 'les déterminants', pronom: 'le pronom' };
  const POS_TIP = {
    nom: 'Le nom désigne une personne, un animal, une chose ou une idée. On peut mettre « le », « la » ou « un » devant.',
    verbe: 'Le verbe dit ce que fait le sujet ou ce qu’il est. Il change quand on change le temps : hier, aujourd’hui, demain.',
    adj: 'L’adjectif dit comment est le nom : sa couleur, sa taille, son caractère.',
    det: 'Le déterminant est le petit mot juste avant le nom : le, la, les, un, une, des, mon, ce…',
    pronom: 'Le pronom remplace un nom : je, tu, il, elle, on, nous, vous, ils, elles.',
  };
  const posOf = (t) => (t.pos === 'verbe' ? 'verbe' : t.pos === 'detc' ? 'det' : t.pos);
  function pickQuestion(sen, code, tag, wanted, text, o = {}) {
    const toks = sen.toks;
    const answer = toks.map((t, i) => (wanted(t, i) ? i : -1)).filter((i) => i >= 0);
    const words = answer.map((i) => toks[i].w);
    const q = {
      form: 'pick',
      fp: fpTag(code, tag, sen.text),
      text,
      say: text + ' ' + sen.text,
      toks: toks.map((t) => t.w),
      clickable: toks.map((t) => t.pos !== 'ponct'),
      answer,
      single: o.single || answer.length === 1,
      answerText: words.join(', '),
      solution: o.solution || '',
      hint: o.hint,
    };
    q.exHTML = `<p class="toksx">${toks.map((t, i) => (answer.includes(i) ? `<b class="hl">${A.esc(t.w)}</b>` : A.esc(t.w))).reduce((s, w, i) => (i === 0 ? w : /^[,.]$/.test(toks[i].w) || /’$/.test(toks[i - 1].w) ? s + w : s + ' ' + w), '')}</p>`;
    q.accept = (r) => r.length === answer.length && r.every((x) => answer.includes(x));
    q.respText = (r) => (r && r.length ? r.map((i) => toks[i].w).join(', ') : '—');
    q.diagnose = (r) => {
      const wrong = r.filter((i) => !answer.includes(i));
      if (wrong.length) {
        const t = toks[wrong[0]];
        const p = posOf(t);
        if (o.diagWrong) return o.diagWrong(t);
        return { key: 'confond-' + p, msg: `« ${t.w} » n’est pas ${o.what || 'ce qu’on cherche'} : c’est ${p === 'adj' ? 'un adjectif' : p === 'det' ? 'un déterminant' : p === 'pronom' ? 'un pronom' : p === 'verbe' ? 'un verbe' : p === 'nom' ? 'un nom' : 'un petit mot'}. ${POS_TIP[p] || ''}` };
      }
      return { key: 'oubli', msg: `Il en manque : il y en a ${answer.length}. ${o.hint || ''}` };
    };
    return q;
  }
  // Phrase à trous : chaque trou propose 2 à 4 mots
  function gapsQuestion(parts, code, tag, o = {}) {
    // parts : tableau de chaînes et de trous { choices, answer, why }
    const gaps = parts.filter((p) => typeof p !== 'string');
    const full = parts.map((p) => (typeof p === 'string' ? p : p.choices[p.answer])).join('');
    const q = {
      form: 'gaps',
      fp: fpTag(code, tag, full),
      text: o.text || (gaps.length > 1 ? 'Choisis le bon mot dans chaque trou.' : 'Choisis le bon mot.'),
      say: (o.text || 'Choisis le bon mot.') + ' ' + parts.map((p) => (typeof p === 'string' ? p : ' ' + p.choices.join(' ou ') + ' ')).join(''),
      parts,
      answer: gaps.map((g2) => g2.answer),
      answerText: full,
      solution: gaps.map((g2) => g2.why).filter(Boolean).join(' '),
      hint: o.hint || 'Essaie de remplacer : a → avait, est → était, sont → étaient, ont → avaient.',
    };
    q.accept = (r) => r.every((x, i) => x === q.answer[i]);
    q.respText = (r) => {
      let k = -1;
      return parts.map((p) => (typeof p === 'string' ? p : (k++, r && r[k] != null ? p.choices[r[k]] : '…'))).join('');
    };
    q.diagnose = (r) => {
      const i = r.findIndex((x, k) => x !== q.answer[k]);
      if (i < 0) return null;
      const gp = gaps[i];
      const chosen = gp.choices[r[i]];
      const lc0 = String(chosen).toLowerCase();
      return { key: 'homo-' + gp.choices.join('/').toLowerCase(), msg: gp.trap && gp.trap[lc0] ? gp.trap[lc0] : gp.why };
    };
    return q;
  }

  /* ===================== FG1 : nature des mots ===================== */
  const noPlaceAu = (sen) => !sen.toks.some((t) => t.pos === 'detc' || t.w === 'chez' || t.w === 'en');
  const senFor = (o, ok = noPlaceAu) => {
    for (let i = 0; i < 40; i++) {
      const s = sentence(o);
      if (ok(s)) return s;
    }
    return sentence(o);
  };
  A.GEN.FG1 = {
    main(tier) {
      if (tier === 1) {
        const sen = senFor({ tense: 'pres', adj: 0, pPron: 0, kind: pick(['trans', 'intr']), simple: true });
        const target = pick(['nom', 'nom', 'verbe']);
        return pickQuestion(sen, 'FG1', 't1' + target, (t) => posOf(t) === target, target === 'nom' ? 'Touche tous les noms.' : 'Touche le verbe.', { what: target === 'nom' ? 'un nom' : 'le verbe', hint: POS_TIP[target], solution: POS_TIP[target] });
      }
      if (tier === 2) {
        const sen = senFor({ tense: pick(['pres', 'imp']), adj: 0.9, pPron: 0, kind: pick(['trans', 'attr', 'intr']) }, (s) => noPlaceAu(s) && s.toks.some((t) => t.pos === 'adj'));
        const target = pick(['adj', 'det', 'nom', 'adj'].filter((x) => sen.toks.some((t) => posOf(t) === x)));
        const lab = { adj: 'Touche tous les adjectifs.', det: 'Touche tous les déterminants.', nom: 'Touche tous les noms.' }[target];
        return pickQuestion(sen, 'FG1', 't2' + target, (t) => posOf(t) === target, lab, { what: { adj: 'un adjectif', det: 'un déterminant', nom: 'un nom' }[target], hint: POS_TIP[target], solution: POS_TIP[target] });
      }
      // palier 3 : nature d'un mot précis (QCM)
      const sen = senFor({ tense: pick(['pres', 'imp', 'fut']), adj: 0.8, pPron: 0.4, kind: pick(['trans', 'attr', 'intr']), time: 0.4 });
      const cands = sen.toks.map((t, i) => [t, i]).filter(([t]) => ['nom', 'verbe', 'adj', 'det', 'pronom'].includes(posOf(t)) && !t.proper && !t.aux && !/’$/.test(t.w));
      const [t, i] = pick(cands);
      const p = posOf(t);
      const choices = ['nom', 'verbe', 'adjectif', 'déterminant', 'pronom'];
      const ans = choices.indexOf(POS_LABEL[p]);
      return {
        form: 'qcm',
        fp: fpTag('FG1', 't3', sen.text, i),
        text: `Dans « ${sen.text} », quelle est la nature du mot « ${t.w.toLowerCase()} » ?`,
        choices,
        answer: ans,
        hint: 'Essaie les tests : peut-on mettre « le » devant ? Change-t-il avec le temps ? Dit-il comment est quelque chose ?',
        solution: `« ${t.w.toLowerCase()} » est un ${POS_LABEL[p]}. ${POS_TIP[p]}`,
        diagnose: (r) => ({ key: 'nature-' + p + '-' + choices[r], msg: `Ce n’est pas un ${choices[r]}. ${POS_TIP[p]}` }),
      };
    },
    defi() {
      // l'intrus
      const t = pick(['nom', 'verbe', 'adj']);
      const nouns = shuffle(NOUNS).slice(0, 6).map((n) => n.s);
      const verbs = shuffle([...new Set([...TR, ...IN].map((x) => x.v))]).slice(0, 6);
      const adjs = shuffle(ADJS).slice(0, 6).map((a) => a.ms);
      const pools = { nom: nouns, verbe: verbs, adj: adjs };
      const others = ['nom', 'verbe', 'adj'].filter((x) => x !== t);
      const intrusPos = pick(others);
      const intrus = pools[intrusPos][0];
      const three = pools[t].slice(0, 3);
      const choices = shuffle([...three, intrus]);
      return {
        form: 'qcm',
        fp: fpTag('FG1', 'intrus', choices.join(',')),
        text: 'Trouve l’intrus : trois mots ont la même nature, pas le quatrième.',
        choices,
        answer: choices.indexOf(intrus),
        hint: 'Demande-toi pour chaque mot : peut-on mettre « le » devant ? peut-on le conjuguer ?',
        solution: `« ${intrus} » est un ${POS_LABEL[intrusPos]}, les autres sont des ${POS_LABEL[t]}s.`,
      };
    },
  };

  /* ===================== FG2 : le verbe et son sujet ===================== */
  const PRON_FOR = (S) => {
    if (S.kind === 'pron') return S.w;
    if (S.n === 's') return S.g === 'f' ? 'elle' : 'il';
    return S.g === 'f' ? 'elles' : 'ils';
  };
  A.GEN.FG2 = {
    main(tier) {
      if (tier === 1) {
        const sen = senFor({ tense: 'pres', adj: 0.3, pPron: 0.2, simple: true, kind: pick(['trans', 'intr']) });
        return pickQuestion(sen, 'FG2', 'verbe', (t) => t.verb, 'Touche le verbe conjugué.', { single: true, what: 'le verbe', hint: 'Change le temps de la phrase : « hier… », « demain… ». Le mot qui change, c’est le verbe.', solution: 'Le verbe change quand on dit la phrase hier ou demain.' });
      }
      if (tier === 2) {
        const sen = senFor({ tense: pick(['pres', 'imp', 'fut']), adj: 0.5, pPron: 0, time: 0.6, pairs: true, kind: pick(['trans', 'intr']) });
        const v = sen.toks.find((t) => t.verb && !t.aux) || sen.toks.find((t) => t.verb);
        return pickQuestion(sen, 'FG2', 'sujet', (t) => t.subj, `Touche tous les mots du sujet du verbe « ${v.w} ».`, {
          what: 'dans le sujet',
          hint: `Pose la question « Qui est-ce qui ${v.w} ? » : la réponse, c’est le sujet.`,
          solution: `Qui est-ce qui ${v.w} ? ${subjText(sen.S)}. C’est le sujet.`,
        });
      }
      const tq = pick(['pron', 'inf', 'inf', 'pron']);
      if (tq === 'pron') {
        const sen = senFor({ tense: pick(['pres', 'imp', 'fut']), adj: 0.5, pPron: 0, pairs: true, time: 0.3 });
        const good = PRON_FOR(sen.S);
        const choices = shuffle(['il', 'elle', 'ils', 'elles']);
        return { form: 'qcm', fp: fpTag('FG2', 'pron', sen.text), text: `Par quel pronom peut-on remplacer le sujet « ${subjText(sen.S)} » ?`, say: `Par quel pronom peut-on remplacer le sujet : ${subjText(sen.S)} ? Dans la phrase : ${sen.text}`, visual: `<p class="toksx">${A.esc(sen.text)}</p>`, choices, answer: choices.indexOf(good), hint: 'Le sujet est-il masculin ou féminin ? Singulier ou pluriel ?', solution: `« ${subjText(sen.S)} » est ${sen.S.g === 'f' ? 'féminin' : 'masculin'} ${sen.S.n === 'p' ? 'pluriel' : 'singulier'} : on dit « ${good} ».` };
      }
      const sen = senFor({ tense: pick(['pres', 'imp', 'fut']), adj: 0.5, pPron: 0.3, time: 0.3, kind: pick(['trans', 'intr', 'indir']) }, (s) => noPlaceAu(s) && s.tense !== 'pc');
      const v = sen.toks.find((t) => t.verb && t.inf);
      // l'infinitif parmi des pièges : le verbe tel qu'il est conjugué, les homophones en -é / -ez / -ait, la mauvaise terminaison
      const inf = v.inf;
      const vw = v.w.toLowerCase();
      const stem = inf.replace(/(er|ir|re|oir)$/, '');
      const traps = [];
      if (vw !== inf) traps.push(vw);
      if (/er$/.test(inf)) traps.push(stem + 'é', stem + 'ez', stem + 'ait', stem + 'ir');
      else if (/oir$/.test(inf)) traps.push(stem + 'oire', stem + 'oit', stem + 'u', stem + 'er');
      else if (/re$/.test(inf)) traps.push(stem + 'rer', stem + 'r', stem + 'e', stem + 'er');
      else traps.push(stem + 'it', stem + 'ire', stem + 'is', stem + 'er');
      const pool = [...new Set(traps)].filter((x) => x && x !== inf);
      const nC = tier >= 3 ? 5 : 4;
      const choices = shuffle([inf, ...pool.slice(0, 1), ...shuffle(pool.slice(1)).slice(0, nC - 2)]);
      return {
        form: 'qcm',
        fp: fpTag('FG2', 'inf', sen.text),
        text: `Quel est l’infinitif du verbe « ${v.w} » ?`,
        say: `Quel est l'infinitif du verbe ${v.w} ? Dans la phrase : ${sen.text}`,
        visual: `<p class="toksx">${A.esc(sen.text)}</p>`,
        choices,
        answer: choices.indexOf(inf),
        answerText: inf,
        hint: 'L’infinitif, c’est le nom du verbe : on peut dire « il faut… » devant. Il finit par -er, -ir, -re ou -oir.',
        solution: `On dit « il faut ${inf} » : l’infinitif est « ${inf} ».`,
        diagnose: (i) => {
          const r = choices[i];
          if (r === vw) return { key: 'inf-conj', msg: 'Ça, c’est le verbe conjugué. L’infinitif, c’est sa forme « nom » : il faut…' };
          if (/(é|ez|ait)$/.test(r) && /er$/.test(inf)) return { key: 'inf-homophone', msg: `« ${r} » se prononce presque pareil, mais ce n’est pas l’infinitif. Remplace par « prendre » ou « mordre » : on entendrait « il faut prendre », donc on écrit -er.` };
          return { key: 'inf-terminaison', msg: `Dis « il faut… » devant : on ne dit pas « il faut ${r} ».` };
        },
      };
    },
    defi() {
      // sujet composé avec « moi » / « toi »
      const pair = pick([['moi', 3, 'nous'], ['toi', 4, 'vous']]);
      const other = pick([...PRENOMS_F, ...PRENOMS_M]);
      const fr = pick(IN.filter((x) => x.s === 'P' && SIMPLE_VERBS.has(x.v) && !AUX_ETRE.has(x.v)));
      const tense = pick(['pres', 'imp', 'fut']);
      const f = conj(fr.v, tense, pair[1]);
      const place = pick(fr.pl);
      const wrong = [conj(fr.v, tense, 5), conj(fr.v, tense, 2), conj(fr.v, tense, pair[1] === 3 ? 4 : 3)];
      const choices = shuffle([f, ...new Set(wrong)].filter((x, i, a) => a.indexOf(x) === i)).slice(0, 4);
      if (!choices.includes(f)) choices[0] = f;
      return { form: 'qcm', fp: fpTag('FG2', 'moi', other, pair[0], fr.v, tense), text: `${other} et ${pair[0]} ___ ${place}.`, choices, answer: choices.indexOf(f), hint: `« ${other} et ${pair[0]} », c’est comme « ${pair[2]} ».`, solution: `« ${other} et ${pair[0]} » = « ${pair[2]} » : ${pair[2]} ${f}.` };
    },
  };

  /* ===================== FO1 : homophones ===================== */
  const GAP = {
    a: { choices: ['a', 'à'], answer: 0, why: HOMO_WHY.a, trap: { à: '« à » ne peut pas se remplacer par « avait ». Ici on peut dire « avait » : c’est le verbe avoir, sans accent.' } },
    à: { choices: ['a', 'à'], answer: 1, why: HOMO_WHY['à'], trap: { a: 'Essaie de dire « avait » à la place : ça ne marche pas. C’est donc « à » avec un accent.' } },
    et: { choices: ['et', 'est'], answer: 0, why: HOMO_WHY.et, trap: { est: 'Essaie « était » : ça ne marche pas. Essaie « et puis » : ça marche ! C’est « et ».' } },
    est: { choices: ['et', 'est'], answer: 1, why: HOMO_WHY.est, trap: { et: 'Essaie « était » à la place : ça marche ! C’est le verbe être, « est ».' } },
    on: { choices: ['on', 'ont'], answer: 0, why: HOMO_WHY.on, trap: { ont: 'Essaie « avaient » : ça ne marche pas. Essaie « il » : ça marche, c’est le pronom « on ».' } },
    ont: { choices: ['on', 'ont'], answer: 1, why: HOMO_WHY.ont, trap: { on: 'Essaie « avaient » à la place : ça marche ! C’est le verbe avoir, « ont ».' } },
    son: { choices: ['son', 'sont'], answer: 0, why: HOMO_WHY.son, trap: { sont: 'Essaie « étaient » : ça ne marche pas. Essaie « mon » : ça marche, c’est le déterminant « son ».' } },
    sont: { choices: ['son', 'sont'], answer: 1, why: HOMO_WHY.sont, trap: { son: 'Essaie « étaient » à la place : ça marche ! C’est le verbe être, « sont ».' } },
  };
  // Phrases modèles avec trous, générées à partir du lexique
  const isProper = (s) => PRENOMS_F.includes(s.split(' ')[0]) || PRENOMS_M.includes(s.split(' ')[0]);
  const lowerFirst = (s) => (isProper(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
  const gnStr = (G) => lowerFirst(joinToks(finalize(G.toks.map((t) => ({ ...t })).concat([T('.', 'ponct')]))).replace(/\.$/, ''));
  const gn = (cls, o) => gnStr(makeGN(cls, o));
  // quelqu'un : { s : texte, g : genre }, au singulier ou au pluriel
  const someone = (n) => {
    if (A.chance(0.45)) {
      if (n === 'p') {
        const a = pick(PRENOMS_F),
          b = pick(PRENOMS_M);
        return A.chance(0.5) ? { s: `${a} et ${b}`, g: 'm' } : { s: `${a} et ${pick(PRENOMS_F.filter((x) => x !== a))}`, g: 'f' };
      }
      const f = A.chance(0.5);
      return { s: pick(f ? PRENOMS_F : PRENOMS_M), g: f ? 'f' : 'm' };
    }
    const G = makeGN(n === 'p' ? 'pers' : ['pers', 'anim'], { n, det: pick(['def', 'poss1']), adj: 0.3 });
    return { s: gnStr(G), g: G.g };
  };
  const capS = (s) => cap(s);
  const attrAdj = () => pick(ADJS.filter((x) => x.at));
  const agreePP = (pp, gg, n) => pp + (gg === 'f' ? 'e' : '') + (n === 'p' ? 's' : '');
  const MINE = ['livre', 'cahier', 'vélo', 'ballon', 'sac', 'cartable', 'crayon', 'jeu'];
  const HOMO_TEMPLATES = {
    a: () => [capS(someone('s').s) + ' ', GAP.a, ' ' + gn('obj', { det: 'indef', adj: 0.5 }) + '.'],
    a2: () => [capS(someone('s').s) + ' ', GAP.a, ' ' + pick(['rangé', 'trouvé', 'cherché', 'perdu', 'oublié']) + ' ' + gn('obj', { nouns: [...MINE, 'trousse', 'clé'], det: 'poss', adj: 0.3 }) + '.'],
    à: () => [capS(someone('s').s) + ' ' + conj(pick(['aller', 'arriver', 'rester']), 'pres', 2) + ' ', GAP['à'], ' ' + pick(['la piscine', 'la maison', 'la montagne', 'la bibliothèque', 'l’école', 'la fête']) + '.'],
    à2: () => {
      const fr = pick(DI.slice(0, 4));
      return [capS(someone('s').s) + ' ' + conj(fr.v, 'pres', 2) + ' ' + gn('obj', { nouns: fr.o, det: 'indef' }) + ' ', GAP['à'], ' ' + pick(['sa sœur', 'son frère', 'la voisine', 'sa cousine', 'son ami']) + '.'];
    },
    et: () => [pick(PRENOMS_F) + ' ', GAP.et, ' ' + pick(PRENOMS_M) + ' ' + conj(pick(['jouer', 'chanter', 'danser']), 'pres', 5) + ' ' + pick(['dans le jardin', 'dans la cour', 'sur la plage', 'à la fête']) + '.'],
    et2: () => [capS(someone('s').s) + ' mange ' + gn('food', { det: 'indef', n: 's' }) + ' ', GAP.et, ' ' + gn('food', { det: 'indef', n: 's' }) + '.'],
    est: () => {
      const S = someone('s'),
        a = attrAdj();
      return [capS(S.s) + ' ', GAP.est, ' ' + adjForm(a, S.g, 's') + '.'];
    },
    est2: () => [capS(someone('s').s) + ' ', GAP.est, ' ' + pick(['dans le jardin', 'à la piscine', 'chez Mamie', 'dans la cour', 'au parc']) + '.'],
    on: () => {
      const [pre, tense] = pick([['', 'pres'], ['Ce soir, ', 'fut'], ['Demain, ', 'fut'], ['Le mercredi, ', 'pres'], ['Autrefois, ', 'imp']]);
      const gp = pre ? GAP.on : { ...GAP.on, choices: ['On', 'Ont'] };
      return [pre, gp, ' ' + conj(pick(['jouer', 'chanter', 'danser', 'travailler', 'nager']), tense, 2) + ' ' + pick(['dans le jardin', 'dans la cour', 'à la maison', 'au parc']) + '.'];
    },
    ont: () => [capS(someone('p').s) + ' ', GAP.ont, ' ' + gn(pick(['obj', 'anim']), { det: 'indef', adj: 0.4 }) + '.'],
    ont2: () => [capS(someone('p').s) + ' ', GAP.ont, ' ' + pick(['mangé', 'préparé', 'choisi', 'fini']) + ' ' + gn('food', { det: 'def', adj: 0.3 }) + '.'],
    son: () => [capS(someone('s').s) + ' ' + conj(pick(['ranger', 'chercher', 'laver', 'prendre']), 'pres', 2) + ' ', GAP.son, ' ' + pick(MINE) + '.'],
    sont: () => {
      const S = someone('p'),
        a = attrAdj();
      return [capS(S.s) + ' ', GAP.sont, ' ' + adjForm(a, S.g, 'p') + '.'];
    },
    sont2: () => [capS(someone('p').s) + ' ', GAP.sont, ' ' + pick(['dans le jardin', 'à la piscine', 'chez Mamie', 'dans la cour', 'au parc', 'en vacances']) + '.'],
  };
  const fixStart = (parts) => parts.filter((p) => p !== '');
  const T1_KEYS = ['a', 'à', 'et', 'est', 'a2', 'à2', 'et2', 'est2'];
  const ALL_KEYS = Object.keys(HOMO_TEMPLATES);
  // Phrases à plusieurs trous (palier 3)
  const MULTI = [
    () => [capS(someone('s').s) + ' ', GAP.a, ' ' + pick(['donné', 'prêté', 'montré']) + ' ' + gn('obj', { det: 'poss', n: 's' }) + ' ', GAP['à'], ' ' + pick(['sa sœur', 'son frère', 'la voisine', 'sa cousine']) + '.'],
    () => {
      const S = someone('s');
      const a = attrAdj();
      let b = attrAdj();
      while (b === a) b = attrAdj();
      return [capS(S.s) + ' ', GAP.est, ' ' + adjForm(a, S.g, 's') + ' ', GAP.et, ' ' + adjForm(b, S.g, 's') + '.'];
    },
    () => {
      const S = someone('p');
      return [capS(S.s) + ' ', GAP.sont, ' ' + agreePP(pick(['parti', 'arrivé', 'allé']), S.g, 'p') + ' ', GAP['à'], ' ' + pick(['la piscine', 'la montagne', 'la fête', 'l’école']) + '.'];
    },
    () => {
      const S = someone('p');
      return [capS(S.s) + ' ', GAP.ont, ' ' + pick(['rangé', 'cherché', 'lavé']) + ' leur ' + pick(MINE) + ' ', GAP.et, ' ', GAP.sont, ' ' + agreePP(pick(['parti', 'sorti', 'rentré']), S.g, 'p') + '.'];
    },
    () => [capS(someone('s').s) + ' ' + conj(pick(['prendre', 'chercher', 'ranger']), 'pres', 2) + ' ', GAP.son, ' ' + pick(MINE) + ' ', GAP.et, ' ', GAP.son, ' ' + pick(MINE) + '.'],
    () => [{ ...GAP.on, choices: ['On', 'Ont'] }, ' ' + conj(pick(['jouer', 'travailler', 'chanter']), 'pres', 2) + ' ', GAP['à'], ' ' + pick(['la maison', 'la piscine', 'la fête']) + ' ', GAP.et, ' ' + pick(['on rit', 'on chante', 'on danse']) + '.'],
    () => {
      const S = someone('s');
      return [capS(S.s) + ' ', GAP.a, ' ' + gn('anim', { det: 'indef', n: 's' }) + ' ', GAP.et, ' ' + (S.g === 'f' ? 'elle' : 'il') + ' ', GAP.est, ' ' + adjForm(attrAdj(), S.g, 's') + '.'];
    },
  ];
  A.GEN.FO1 = {
    main(tier) {
      if (tier === 3) {
        const parts = fixStart(pick(MULTI)());
        return gapsQuestion(parts, 'FO1', 'm', { text: 'Choisis le bon mot dans chaque trou.' });
      }
      const k = pick(tier === 1 ? T1_KEYS : ALL_KEYS);
      const parts = fixStart(HOMO_TEMPLATES[k]());
      return gapsQuestion(parts, 'FO1', k);
    },
    defi() {
      const t = pick(['na', 'ontsont']);
      if (t === 'na') {
        const obj = pick(nounsOf(['food', 'obj']));
        const pl = obj.p;
        const choices = shuffle([`On n’a pas de ${pl}.`, `On a pas de ${pl}.`, `On n’ont pas de ${pl}.`, `Ont n’a pas de ${pl}.`]);
        return { form: 'qcm', fp: fpTag('FO1', 'na', pl), text: 'Une seule phrase est bien écrite. Laquelle ?', choices, answer: choices.indexOf(`On n’a pas de ${pl}.`), hint: 'Dans une phrase négative, il faut « ne… pas ». Ici, on n’entend pas le « n’ » : c’est le piège !', solution: 'Remplace « on » par « il » : « il n’a pas ». Le « n’ » ne s’entend pas à cause de la liaison, mais il faut l’écrire.' };
      }
      const etre = A.chance(0.5);
      const pp = etre ? pick(['partis', 'arrivés', 'tombés', 'restés', 'venus']) : pick(['mangé', 'joué', 'dessiné', 'rangé', 'chanté', 'fini']);
      const subj = capS(someone('p').s);
      const choices = ['ont', 'sont'];
      return { form: 'qcm', fp: fpTag('FO1', 'os', subj, pp), text: `${subj} ___ ${pp}.`, choices, answer: etre ? 1 : 0, hint: 'Au passé composé, certains verbes se conjuguent avec être, d’autres avec avoir. Le participe en -s est un indice !', solution: etre ? `On dit « ils sont ${pp} » : ce verbe se conjugue avec être (et le participe s’accorde).` : `On dit « ils ont ${pp} » : ce verbe se conjugue avec avoir.` };
    },
  };

  /* ===================== FO2 : accords dans le groupe nominal ===================== */
  const gnText = (gnObj) => joinToks(finalize(gnObj.toks.map((t) => ({ ...t })).concat([T('.', 'ponct')]))).replace(/\.$/, '').replace(/^./, (c) => c.toLowerCase());
  // variantes fausses d'un GN (pour les QCM)
  const gnVariants = (G) => {
    const out = new Set();
    const ws = G.toks.map((t) => t.w);
    const iN = G.toks.findIndex((t) => t.pos === 'nom');
    const iA = G.toks.findIndex((t) => t.pos === 'adj');
    const noun = G.noun,
      adj = G.adj;
    const mk = (nw, aw) => {
      const c = ws.slice();
      c[iN] = nw;
      if (iA >= 0) c[iA] = aw;
      return c.join(' ').replace(/’ /g, '’');
    };
    const nForms = [noun.s, noun.p, noun.s + 's'];
    const aForms = adj ? [adj.ms, adj.fs, adj.mp, adj.fp] : [null];
    for (const nw of nForms) for (const aw of aForms) out.add(mk(nw, aw));
    return [...out];
  };
  A.GEN.FO2 = {
    main(tier) {
      if (tier === 1 || tier === 2) {
        const G = makeGN(tier === 1 ? ['anim', 'obj', 'food'] : ['anim', 'obj', 'food', 'pers'], { n: A.chance(0.75) ? 'p' : 's', adj: tier === 1 ? 0.3 : 1, det: pick(['def', 'indef', 'dem', 'poss']) });
        finalize(G.toks);
        G.toks[0].w = G.toks[0].w.toLowerCase();
        const good = G.toks.map((t) => t.w).join(' ').replace(/’ /g, '’');
        let vars = gnVariants(G).filter((v) => v !== good);
        vars = shuffle(vars).slice(0, tier === 1 ? 2 : 3);
        const choices = shuffle([good, ...vars]);
        const why = G.toks.filter((t) => t.why).map((t) => t.why).join(' ') || `Au singulier : « ${good} ».`;
        return { form: 'qcm', fp: fpTag('FO2', 'q' + tier, good), text: 'Quelle est la bonne écriture ?', choices, answer: choices.indexOf(good), hint: 'Regarde le déterminant : il dit si c’est singulier ou pluriel, masculin ou féminin. Les autres mots suivent.', solution: why, diagnose: (r) => ({ key: 'accord-' + (G.n === 'p' ? 'pluriel' : 'singulier'), msg: G.n === 'p' ? `« ${G.toks[0].w} » annonce un pluriel : le nom et l’adjectif prennent la marque du pluriel (souvent s, parfois x).` : `« ${G.toks[0].w} » est au singulier : pas de s au nom ni à l’adjectif.` }) };
      }
      // palier 3 : écrire au pluriel (ou au singulier)
      const G = makeGN(['anim', 'obj', 'food', 'pers'], { n: 's', adj: 1, det: pick(['indef', 'def', 'poss', 'dem']) });
      const kind = G.toks[0].mod;
      const D = { def: 'les', indef: 'des', poss: 'ses', poss1: 'mes', dem: 'ces' }[kind];
      const adj = G.adj;
      const pW = (adj && adj.pre ? [D, adjForm(adj, G.g, 'p'), G.noun.p] : [D, G.noun.p].concat(adj ? [adjForm(adj, G.g, 'p')] : [])).join(' ');
      const sW = gnText(G);
      const toPl = A.chance(0.7);
      const from = toPl ? sW : pW,
        to = toPl ? pW : sW;
      // le sens « pluriel → singulier » a deux réponses possibles pour un/des… on garde le déterminant correspondant
      // choix multiples : la bonne écriture parmi des accords oubliés ou en trop
      const reEsc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const swap = (str, a, b) => (a && b && a !== b ? str.replace(new RegExp('(^|[\\s’])' + reEsc(a) + '(?=$|\\s)'), '$1' + b) : str);
      const nS = G.noun.s,
        nP = G.noun.p;
      const aS = adj ? adjForm(adj, G.g, 's') : null,
        aP = adj ? adjForm(adj, G.g, 'p') : null;
      const og = G.g === 'f' ? 'm' : 'f';
      const sDet = (sW.match(/^[^\s’]+(’|\s)/) || [''])[0];
      const traps = [];
      if (toPl) {
        traps.push(swap(pW, nP, nS));
        if (adj) traps.push(swap(pW, aP, aS), swap(pW, aP, adjForm(adj, og, 'p')), swap(swap(pW, nP, nS), aP, aS));
        if (nP !== nS + 's' && !/[sxz]$/.test(nS)) traps.push(swap(pW, nP, nS + 's'));
        else if (/(ou|o|eu|au|i|u)$/.test(nS)) traps.push(swap(pW, nP, nS + 'x'));
        if (sDet) traps.push(sDet + pW.slice(D.length + 1));
      } else {
        traps.push(swap(sW, nS, nP));
        if (adj) traps.push(swap(sW, aS, aP), swap(sW, aS, adjForm(adj, og, 's')), swap(swap(sW, nS, nP), aS, aP));
        if (sDet) traps.push(D + ' ' + sW.slice(sDet.length));
      }
      const pool = [...new Set(traps)].filter((x) => x && x !== to && x !== from);
      const choices = shuffle([to, ...shuffle(pool).slice(0, 4)]);
      return {
        form: 'qcm',
        fp: fpTag('FO2', 't3', from),
        text: `Mets au ${toPl ? 'pluriel' : 'singulier'} : « ${from} ». Quelle est la bonne écriture ?`,
        say: `Mets au ${toPl ? 'pluriel' : 'singulier'} : ${from}`,
        choices,
        answer: choices.indexOf(to),
        answerText: to,
        hint: toPl ? 'Change le déterminant, puis ajoute la marque du pluriel au nom et à l’adjectif. Attention aux pluriels en -x !' : 'Change le déterminant, puis enlève la marque du pluriel au nom et à l’adjectif.',
        solution: `${from} → ${to}.${/x\b/.test(pW) ? ' Les mots en -eau, -eu (et quelques mots en -ou ou -al) font leur pluriel en x.' : ''}`,
        diagnose: (i) => {
          const a = choices[i].split(/[\s’]+/),
            b = to.split(/[\s’]+/);
          const k = a.findIndex((w, j) => w !== b[j]);
          return { key: 'accord-t3', msg: `Regarde le mot « ${a[k] || a[0]} » : est-il bien ${toPl ? 'au pluriel' : 'au singulier'}${G.g === 'f' ? ' et au féminin' : ''} ?` };
        },
      };
    },
    defi() {
      // trouve l'erreur d'accord dans la phrase
      for (let k = 0; k < 30; k++) {
        const sen = sentence({ tense: pick(['pres', 'imp']), adj: 1, pPron: 0, pPlural: 0.9, kind: pick(['trans', 'attr']), tier: 2 });
        const cands = sen.toks.map((t, i) => [t, i]).filter(([t]) => t.cat === 'accord' && !t.verb);
        if (!cands.length) continue;
        const [t, i] = pick(cands);
        const wrongW = t.w.replace(/(es|s|x|e)$/, '') || t.w;
        if (wrongW === t.w) continue;
        const toks = sen.toks.map((x) => ({ ...x }));
        toks[i].w = wrongW;
        const fake = { ...sen, toks, text: joinToks(toks) };
        const q = pickQuestion(fake, 'FO2', 'err', (_, j) => j === i, 'Une erreur d’accord s’est cachée dans cette phrase. Touche le mot mal écrit.', { single: true, hint: 'Cherche les pluriels et les féminins, puis vérifie chaque mot qui va avec.', solution: t.why });
        q.answerText = `${wrongW} → ${t.w}`;
        return q;
      }
      return A.GEN.FO2.main(3);
    },
  };

  /* ===================== FC1 / FC2 : conjugaison ===================== */
  const PRESENT_SET = ['regarder', 'chanter', 'jouer', 'danser', 'manger', 'ranger', 'nager', 'aimer', 'travailler', 'porter', 'lancer', 'avancer', 'finir', 'choisir', 'grandir', 'être', 'avoir', 'aller'];
  const PRESENT_IRR = ['faire', 'prendre', 'venir', 'voir', 'partir', 'dormir', 'courir'];
  // sujet pour une personne donnée : { s, g }
  const subjObj = (p) => {
    if (p === 2) {
      const k = R(0, 4);
      if (k === 0) return { s: 'il', g: 'm' };
      if (k === 1) return { s: 'elle', g: 'f' };
      if (k === 2) return { s: 'on', g: 'm' };
      return someone('s');
    }
    if (p === 5) {
      const k = R(0, 3);
      if (k === 0) return { s: 'ils', g: 'm' };
      if (k === 1) return { s: 'elles', g: 'f' };
      return someone('p');
    }
    return { s: PERS[p], g: 'm' };
  };
  const COMPL = {
    regarder: 'les étoiles', chanter: 'une chanson', jouer: 'au ballon', danser: 'dans le salon', manger: 'une pomme', ranger: 'la chambre', nager: 'dans la mer', aimer: 'les gâteaux', travailler: 'en classe', porter: 'un sac', lancer: 'le ballon', avancer: 'doucement',
    finir: 'les devoirs', choisir: 'un livre', grandir: 'vite', être: 'content', avoir: 'un vélo', aller: 'à la piscine', faire: 'un gâteau', prendre: 'le bus', venir: 'à la fête', voir: 'la mer', partir: 'en vacances', dormir: 'bien', courir: 'vite',
  };
  const complFor = (inf, p, S) => (inf === 'être' ? adjForm(attrAdj(), S.g, p >= 3 ? 'p' : 's') : COMPL[inf]);
  const jeE = (s, f) => (s === 'je' && startsVowel(f) ? 'j’' : s + ' ');
  function conjQuestion(code, tenses, verbs, tier, mode) {
    const tense = pick(tenses);
    const inf = pick(verbs);
    const p = R(0, 5);
    const S = subjObj(p);
    const sS = S.s;
    const f = conj(inf, tense, p);
    const compl = complFor(inf, p, S);
    const cue = mode === 'cue' ? pick(TIMES[tense]).map(([w]) => w).join(' ') : null;
    const shown = cue ? `${cap(cue)}, ${sS} (${inf}) ${compl}.` : `${cap(sS)} (${inf}) ${compl}.`;
    const full = cue ? `${cap(cue)}, ${jeE(sS, f)}${f} ${compl}.` : `${cap(jeE(sS, f))}${f} ${compl}.`;
    const others = [0, 1, 2, 3, 4, 5].map((k) => conj(inf, tense, k));
    const otherT = ['pres', 'imp', 'fut'].filter((t) => t !== tense).map((t) => conj(inf, t, p));
    const tl = TENSE_LABEL[tense];
    const auT = tense === 'imp' ? 'à l’imparfait' : 'au ' + tl;
    const diag = (r) => {
      const v = A.normFr(String(r)).toLowerCase();
      const k = others.indexOf(v);
      if (k >= 0 && others[k] !== f) return { key: 'personne', msg: `« ${v} » va avec « ${PERS[k]} ». Ici le sujet est « ${sS} » : c’est la ${PERS_LABEL[p]}.` };
      const kt = otherT.indexOf(v);
      if (kt >= 0) return { key: 'temps', msg: `« ${v} », c’est un autre temps. Ici, il faut conjuguer ${auT}${cue ? ` : « ${cue} » est un indice` : ''}.` };
      if (/s$/.test(v) && /nt$/.test(f)) return { key: 'ent', msg: 'Avec « ils », « elles » ou un sujet au pluriel, la terminaison est souvent -ent (qui ne s’entend pas).' };
      return null;
    };
    const tip = {
      pres: 'Présent, 1er groupe : -e, -es, -e, -ons, -ez, -ent. 2e groupe (finir) : -is, -is, -it, -issons, -issez, -issent.',
      imp: 'Imparfait : -ais, -ais, -ait, -ions, -iez, -aient, pour tous les verbes.',
      fut: 'Futur : l’infinitif + -ai, -as, -a, -ons, -ez, -ont (attention aux verbes irréguliers : irai, serai, aurai, ferai, viendrai, verrai).',
    }[tense];
    const base = {
      fp: fpTag(code, mode, tense, inf, p, sS, cue || ''),
      say: `${cue ? cue + ', ' : ''}${sS}, verbe ${inf}, ${auT}.`,
      answerText: f,
      hint: tip,
      solution: `${full} (${inf}, ${tl}, ${PERS_LABEL[p]})`,
    };
    // toujours des choix : la bonne forme parmi les autres personnes, les autres temps et les homophones (-er/-é/-ez, -ai/-ais/-ait…)
    const sound = [];
    const er1 = /er$/.test(inf) && inf !== 'aller';
    if (er1 && f === inf.slice(0, -2) + 'ez') sound.push(inf, inf.slice(0, -2) + 'é');
    if (er1 && /ent$/.test(f) && !/aient$/.test(f)) sound.push(f.replace(/ent$/, 'e'), f.replace(/ent$/, 'es'));
    if (/aient$/.test(f)) sound.push(f.replace(/aient$/, 'ait'), f.replace(/aient$/, 'ais'));
    if (/ais$/.test(f)) sound.push(f.replace(/ais$/, 'ait'), f.replace(/ais$/, 'ai'));
    if (/ait$/.test(f)) sound.push(f.replace(/ait$/, 'ais'), f.replace(/ait$/, 'aient'));
    if (/ai$/.test(f)) sound.push(f + 's', f + 't');
    if (/ont$/.test(f)) sound.push(f.replace(/ont$/, 'on'));
    if (/e$/.test(f) && er1) sound.push(f + 's', f + 'nt');
    if (/es$/.test(f) && er1) sound.push(f.replace(/es$/, 'e'), f.replace(/es$/, 'ent'));
    if (/is$/.test(f)) sound.push(f.replace(/is$/, 'it'));
    if (/it$/.test(f)) sound.push(f.replace(/it$/, 'is'));
    const nC = mode === 'qcm' ? 4 : 5;
    const fresh = (xs) => [...new Set(xs)].filter((x) => x && x !== f);
    const sw = fresh(sound);
    // « le soir », « chaque été »… marchent au présent comme à l'imparfait : on n'en fait pas un piège
    const habitual = mode === 'cue' && ['pres', 'imp'].includes(tense) && !/^(aujourd’hui|autrefois|à cette époque|avant)$/.test(cue);
    const amb = habitual ? conj(inf, tense === 'pres' ? 'imp' : 'pres', p) : null;
    const pool = fresh([...others, ...otherT]).filter((x) => !sw.includes(x) && x !== amb);
    const picked = [...shuffle(sw).slice(0, mode === 'qcm' ? 1 : 2)];
    const rest = shuffle(pool).filter((x) => !picked.includes(x));
    const choices = shuffle([f, ...picked, ...rest].slice(0, nC));
    return {
      ...base,
      form: 'qcm',
      text: mode === 'cue' ? `Conjugue le verbe au bon temps : ${shown}` : `Conjugue ${auT} : ${shown}`,
      choices,
      answer: choices.indexOf(f),
      diagnose: (i) => diag(choices[i]) || { key: 'terminaison', msg: `« ${choices[i]} » se prononce peut-être pareil, mais la terminaison n’est pas la bonne. ${tip}` },
    };
  }
  A.GEN.FC1 = {
    main(tier) {
      if (tier === 1) return conjQuestion('FC1', ['pres'], ['regarder', 'chanter', 'jouer', 'danser', 'aimer', 'porter', 'être', 'avoir'], 1, 'qcm');
      if (tier === 2) return conjQuestion('FC1', ['pres'], PRESENT_SET, 2, 'choix5');
      return conjQuestion('FC1', ['pres'], [...PRESENT_SET, ...PRESENT_IRR, ...PRESENT_IRR], 3, 'choix5');
    },
    defi() {
      // trouve tous les sujets possibles : un seul convient
      const inf = pick(['finir', 'choisir', 'manger', 'lancer', 'aller', 'faire', 'prendre', 'venir']);
      const p = pick([3, 4, 5, 1]);
      const f = conj(inf, 'pres', p);
      const choices = ['Nous', 'Vous', 'Ils', 'Tu'];
      const good = { 3: 'Nous', 4: 'Vous', 5: 'Ils', 1: 'Tu' }[p];
      return { form: 'qcm', fp: fpTag('FC1', 'sujet', inf, p), text: `Quel sujet va avec ce verbe ? « ___ ${f} ${COMPL[inf]}. »`, choices, answer: choices.indexOf(good), hint: 'Regarde la terminaison : -ons va avec nous, -ez avec vous, -ent avec ils.', solution: `${good} ${f} : c’est la terminaison qui le dit.` };
    },
  };
  A.GEN.FC2 = {
    main(tier) {
      if (tier === 1) {
        if (A.chance(0.5)) {
          // reconnaître le temps
          const tense = pick(['pres', 'imp', 'fut']);
          const inf = pick(PRESENT_SET);
          const p = R(0, 5);
          const f = conj(inf, tense, p);
          const s = PERS[p] === 'je' && startsVowel(f) ? 'j’' : PERS[p] + ' ';
          const choices = ['présent', 'imparfait', 'futur'];
          return { form: 'qcm', fp: fpTag('FC2', 'quel', inf, p, tense), text: `« ${s}${f} » : à quel temps est ce verbe ?`, say: `${s.replace('’', "'")}${f} : à quel temps est ce verbe ?`, choices, answer: choices.indexOf(TENSE_LABEL[tense]), hint: 'Imparfait : -ais, -ait, -ions, -aient. Futur : on entend l’infinitif, puis -ai, -as, -a, -ons, -ez, -ont.', solution: `« ${s}${f} » est au ${TENSE_LABEL[tense]} (${inf}).` };
        }
        return conjQuestion('FC2', ['imp', 'fut'], ['regarder', 'chanter', 'jouer', 'danser', 'aimer', 'finir', 'être', 'avoir'], 1, 'qcm');
      }
      if (tier === 2) return conjQuestion('FC2', ['imp', 'fut'], PRESENT_SET, 2, 'choix5');
      return conjQuestion('FC2', ['imp', 'fut', 'pres'], [...PRESENT_SET, ...PRESENT_IRR], 3, 'cue');
    },
    defi() {
      const t = pick(['voy', 'mang']);
      if (t === 'voy') {
        const good = pick([['nous', 'voyions', 'imparfait'], ['nous', 'voyons', 'présent'], ['vous', 'voyiez', 'imparfait'], ['vous', 'voyez', 'présent']]);
        const cue = good[2] === 'imparfait' ? pick(['Autrefois', 'Chaque été', 'À cette époque']) : pick(['Aujourd’hui', 'Chaque matin', 'Maintenant']);
        const choices = good[0] === 'nous' ? ['voyons', 'voyions'] : ['voyez', 'voyiez'];
        return { form: 'qcm', fp: fpTag('FC2', 'voy', good[0], good[1], cue), text: `${cue}, ${good[0]} ___ la mer depuis la fenêtre.`, choices, answer: choices.indexOf(good[1]), hint: 'À l’imparfait, « nous » finit toujours par -ions et « vous » par -iez, même si on entend presque la même chose.', solution: `${cue} → ${good[2]} : ${good[0]} ${good[1]}.` };
      }
      const inf = pick(['manger', 'nager', 'ranger', 'lancer', 'avancer']);
      const p = pick([0, 2, 5, 3]);
      const tense = p === 3 ? 'pres' : 'imp';
      const f = conj(inf, tense, p);
      const wrong = f.replace('ge', 'g').replace('ç', 'c');
      const choices = shuffle([f, wrong]);
      const s = PERS[p];
      return { form: 'qcm', fp: fpTag('FC2', 'gec', inf, p), text: `${tense === 'imp' ? 'Autrefois' : 'Aujourd’hui'}, ${s} ___ (${inf}).`, choices, answer: choices.indexOf(f), hint: 'Devant a et o, le g a besoin d’un e (ge) et le c d’une cédille (ç) pour garder le même son.', solution: `${s} ${f} : on garde le son « je » ou « se » grâce au e ou à la cédille.` };
    },
  };

  /* ===================== FD1 : dictées ===================== */
  const DICT = {
    1: () => sentence({ tense: 'pres', adj: 0.2, pPron: 0.35, simple: true, kind: pick(['trans', 'intr', 'attr']), tier: 1, pPlural: 0.35 }),
    2: () => sentence({ tense: pick(['pres', 'pres', 'imp', 'fut']), adj: 0.6, pPron: 0.3, time: 0.4, place: 0.4, neg: 0.15, pairs: true, tier: 2 }),
    3: () => sentence({ tense: pick(['pres', 'imp', 'fut', 'pc', 'pc']), adj: 0.8, pPron: 0.25, time: 0.7, place: 0.5, neg: 0.25, pairs: true, tier: 3, kind: pick(['trans', 'intr', 'intr', 'attr', 'indir']) }),
  };
  A.GEN.FD1 = {
    main(tier) {
      const sen = DICT[tier]();
      return dicteeQuestion(sen, 'FD1', 't' + tier);
    },
    defi() {
      // deux phrases liées : la seconde reprend le sujet par un pronom
      let s1;
      for (let k = 0; k < 20; k++) {
        s1 = DICT[3]();
        if (s1.S.kind !== 'pron') break;
      }
      const pron = PRON_FOR(s1.S);
      const t2 = s1.tense === 'pc' ? 'imp' : s1.tense;
      const S2 = { toks: [T(pron, 'pronom', { subj: true })], person: s1.S.person, g: s1.S.g, n: s1.S.n, kind: 'pron', w: pron };
      const a = pick(ADJS.filter((x) => x.at));
      const vt = verbToks('être', t2, S2, false);
      const aw = adjForm(a, S2.g, S2.n);
      const toks2 = finalize([...S2.toks, ...vt, T(aw, 'adj', aw !== a.ms ? { cat: 'accord', why: `« ${aw} » s’accorde avec « ${pron} », qui remplace « ${subjText(s1.S)} ».`, notion: 'FO2' } : {}), T('.', 'ponct')]);
      const toks = [...s1.toks, ...toks2];
      const text = s1.text + ' ' + joinToks(toks2);
      const sen = { ...s1, toks, text };
      return dicteeQuestion(sen, 'FD1', 'defi', { text: 'Dictée défi : deux phrases. Écoute bien, puis choisis la bonne écriture de chaque mot.', groups: [...s1.groups, joinToks(toks2)] });
    },
  };

  /* ===================== Leçons ===================== */
  A.LESSONS.FD1 = {
    hooks: [
      { title: 'L’oreille ne suffit pas', text: '« Les chats noirs dorment. » On entend « lé cha noir dor ». Pourtant, il faut écrire trois lettres qu’on n’entend pas ! Lesquelles ?' },
      { title: 'Un détective de la phrase', text: 'Faire une dictée, ce n’est pas seulement écrire ce qu’on entend. C’est mener l’enquête : qui fait l’action ? Combien sont-ils ?' },
    ],
    screens: [
      { title: 'Comment ça marche', text: 'La tablette lit la phrase. Tu peux l’écouter autant de fois que tu veux, et aussi lentement, morceau par morceau. Pour chaque mot, plusieurs écritures te sont proposées : une seule est juste. Choisis-la, puis passe au mot suivant.' },
      { title: 'Les lettres muettes', text: 'Beaucoup de lettres ne s’entendent pas : le s du pluriel (les chats), le -ent des verbes (ils dorment), le e du féminin (une amie). C’est la grammaire qui te dit de les écrire.' },
      { title: 'Les trois relectures', text: 'Avant de valider, relis ta phrase trois fois. 1 : les accords (cherche les pluriels et les féminins). 2 : les verbes (trouve le sujet de chacun). 3 : les petits mots qui se ressemblent (a ou à, et ou est), les majuscules et les accents.' },
      { title: 'Si tu te trompes', text: 'L’appli colore les mots à corriger, sans donner la réponse : tu as une deuxième chance. Ensuite, elle t’explique chaque erreur et te propose des exercices pour progresser.' },
      'ex',
      'check',
    ],
    plus: { title: 'Pour aller plus loin', text: 'En 1868, l’écrivain Prosper Mérimée inventa une dictée remplie de pièges pour l’empereur Napoléon III et sa cour. L’empereur fit 75 fautes ! Le français s’écrit avec des lettres muettes parce qu’il garde la trace du latin : « temps » vient de « tempus », et son p ne se prononce plus depuis des siècles.' },
  };
  A.LESSONS.FO1 = {
    hooks: [
      { title: 'Des jumeaux', text: '« Léo a un vélo » et « Léo va à la piscine » : on entend deux fois « a ». Pourtant, on ne l’écrit pas pareil. Comment savoir ?' },
      { title: 'Le test magique', text: 'Il existe un truc pour ne plus jamais confondre « et » et « est ». Il suffit de changer de temps…' },
    ],
    screens: [
      { title: 'Des homophones', text: 'Des homophones sont des mots qui se prononcent pareil mais s’écrivent différemment, car ils n’ont pas le même rôle dans la phrase.' },
      { title: 'a ou à ?', text: '« a » est le verbe avoir. On peut le remplacer par « avait » : Léo a (avait) un vélo. Si ça ne marche pas, c’est « à » avec un accent : Léo va à la piscine.' },
      { title: 'et ou est ?', text: '« est » est le verbe être : on peut dire « était ». Le chat est (était) noir. « et » relie deux mots : on peut dire « et puis ». Léa et (et puis) Hugo.' },
      { title: 'on / ont, son / sont', text: '« ont » et « sont » sont des verbes : on peut dire « avaient » et « étaient ». « on » se remplace par « il ». « son » se remplace par « mon » : il range son (mon) cahier.' },
      'ex',
      'check',
    ],
    plus: { title: 'Pour aller plus loin', text: 'Pourquoi un accent sur « à » ? Il vient du latin « ad » (vers), alors que « a » vient du verbe « habere » (avoir). L’accent a été ajouté pour les distinguer à l’écrit. Le français a des centaines d’homophones : vert, verre, vers, ver et vair ! Sauras-tu inventer une phrase avec les cinq ?' },
  };
  A.LESSONS.FO2 = {
    hooks: [
      { title: 'Les mots font équipe', text: '« les petits chats noirs » : un seul petit mot, « les », oblige trois mots à porter un s. Qui commande dans ce groupe ?' },
      { title: 'Le piège du x', text: 'Un oiseau, des oiseaux. Un jeu, des jeux. Un cheval, des chevaux. Le pluriel ne prend pas toujours un s !' },
    ],
    screens: [
      { title: 'Le groupe nominal', text: 'Un groupe nominal, c’est un nom avec ses amis : le déterminant devant, et parfois un adjectif. Exemple : une petite souris grise.' },
      { title: 'Le chef, c’est le nom', text: 'Le nom donne son genre (masculin ou féminin) et son nombre (singulier ou pluriel) au déterminant et à l’adjectif. Ils s’accordent avec lui.' },
      { title: 'Le pluriel', text: 'Au pluriel, on ajoute souvent un s : des pommes rouges. Les mots en -eau et -eu prennent un x : des gâteaux, des jeux. Les mots en -al font -aux : des chevaux. Les mots finissant déjà par s ou x ne changent pas : des souris, des noix.' },
      { title: 'Le féminin', text: 'Au féminin, l’adjectif prend souvent un e : un chat noir, une chatte noire. Parfois il change plus : blanc devient blanche, gentil devient gentille, heureux devient heureuse.' },
      'ex',
      'check',
    ],
    plus: { title: 'Pour aller plus loin', text: 'Le x du pluriel vient d’une abréviation du Moyen Âge : les copistes écrivaient « x » pour « us » à la fin des mots. « Chevaus » est devenu « chevaux ». Sept mots en -ou prennent aussi un x : bijou, caillou, chou, genou, hibou, joujou, pou. Une phrase pour les retenir : « Viens mon chou, mon bijou, mon joujou, sur mes genoux, et jette des cailloux à ce hibou plein de poux ».' },
  };
  A.LESSONS.FG1 = {
    hooks: [
      { title: 'Chaque mot a un métier', text: 'Dans « Le petit chien mange », chaque mot fait un travail différent : l’un annonce, l’un nomme, l’un décrit, l’un agit. Sauras-tu les reconnaître ?' },
      { title: 'Le jeu des étiquettes', text: 'Si on mélange « mange », « chien », « le », « petit », la phrase ne veut plus rien dire. Chaque mot a sa place parce qu’il a une nature.' },
    ],
    screens: [
      { title: 'Le nom', text: 'Le nom désigne une personne, un animal, une chose ou une idée : chien, Léa, ballon, joie. On peut mettre « le », « la » ou « un » devant. Les prénoms sont des noms propres, avec une majuscule.' },
      { title: 'Le verbe', text: 'Le verbe dit ce que fait le sujet ou ce qu’il est : mange, joue, est. Le test : il change quand on dit la phrase « hier » ou « demain ».' },
      { title: 'Le déterminant et l’adjectif', text: 'Le déterminant est juste avant le nom : le, la, les, un, une, des, mon, ce. L’adjectif dit comment est le nom : petit, rouge, gentil.' },
      { title: 'Le pronom', text: 'Le pronom remplace un nom pour ne pas le répéter : je, tu, il, elle, on, nous, vous, ils, elles. « Léa joue. Elle rit. » Ici, « elle » remplace Léa.' },
      'ex',
      'check',
    ],
    plus: { title: 'Pour aller plus loin', text: 'Un même mot peut changer de nature ! « La porte est ouverte » : « porte » est un nom. « Il porte un sac » : « porte » est un verbe. C’est le rôle dans la phrase qui compte. Les grammairiens grecs classaient déjà les mots il y a plus de 2 000 ans, et nos mots « nom » et « verbe » viennent du latin « nomen » et « verbum ».' },
  };
  A.LESSONS.FG2 = {
    hooks: [
      { title: 'Qui fait quoi ?', text: '« Chaque matin, les petits oiseaux chantent. » Qui chante ? C’est la question qui permet de trouver le sujet.' },
      { title: 'Le moteur de la phrase', text: 'Sans verbe, pas de phrase : « Les enfants… dans le jardin. » Il manque quelque chose ! Le verbe est le moteur, le sujet le conducteur.' },
    ],
    screens: [
      { title: 'Trouver le verbe', text: 'Le verbe change quand on change le temps : « Aujourd’hui, Léa joue. Hier, Léa jouait. Demain, Léa jouera. » Le mot qui change, c’est le verbe. On peut aussi l’encadrer par « ne… pas ».' },
      { title: 'Trouver le sujet', text: 'On pose la question « Qui est-ce qui… ? » devant le verbe. « Les enfants jouent. » Qui est-ce qui joue ? Les enfants : c’est le sujet.' },
      { title: 'Sujet et pronom', text: 'On peut remplacer le sujet par un pronom : « Les petites filles » → elles, « Léa et Hugo » → ils, « mon frère » → il.' },
      { title: 'L’infinitif', text: 'L’infinitif, c’est le nom du verbe, comme dans le dictionnaire : « jouent » vient de jouer, « finissait » de finir, « prendra » de prendre. On peut dire « il faut… » devant.' },
      'ex',
      'check',
    ],
    plus: { title: 'Pour aller plus loin', text: 'Le sujet n’est pas toujours au début ! « Dans la forêt vivent des loups. » Qui est-ce qui vit ? Des loups : le sujet est après le verbe. Les poètes adorent ce désordre. Et « Léa et moi », c’est comme « nous » : Léa et moi jouons.' },
  };
  A.LESSONS.FC1 = {
    hooks: [
      { title: 'Des terminaisons muettes', text: '« Il chante », « ils chantent » : on entend la même chose. Pourtant, il faut ajouter -nt. Comment le savoir ? Grâce au sujet !' },
      { title: 'Le roi des verbes', text: 'Être, avoir, aller : ces trois verbes ne ressemblent à aucun autre. Et ce sont les plus utilisés de la langue française.' },
    ],
    screens: [
      { title: 'Le présent', text: 'Le présent dit ce qui se passe maintenant, ou ce qui se passe toujours : « Je mange. Le soleil brille. »' },
      { title: 'Les verbes en -er', text: 'Pour les verbes en -er, on garde le radical et on ajoute : je chante, tu chantes, il chante, nous chantons, vous chantez, ils chantent. Attention : nous mangeons, nous lançons, pour garder le son.' },
      { title: 'Les verbes comme finir', text: 'Je finis, tu finis, il finit, nous finissons, vous finissez, ils finissent. Pareil pour choisir, grandir, nourrir.' },
      { title: 'Être, avoir, aller', text: 'Être : je suis, tu es, il est, nous sommes, vous êtes, ils sont. Avoir : j’ai, tu as, il a, nous avons, vous avez, ils ont. Aller : je vais, tu vas, il va, nous allons, vous allez, ils vont.' },
      'ex',
      'check',
    ],
    plus: { title: 'Pour aller plus loin', text: 'Le français a environ 12 000 verbes, et presque tous les nouveaux sont en -er : on dit « surfer », « cliquer », « zoomer ». Quand un mot arrive dans la langue, il prend le chemin le plus simple ! Les verbes irréguliers sont souvent les plus anciens et les plus utilisés : à force de les dire, on les a usés.' },
  };
  A.LESSONS.FC2 = {
    hooks: [
      { title: 'Voyage dans le temps', text: '« Autrefois, les enfants jouaient aux billes. Demain, nous jouerons au foot. » Deux mots changent tout : autrefois, demain. Que devient le verbe ?' },
      { title: 'Le futur cache l’infinitif', text: 'Écoute bien : « je chanterai », « nous finirons ». L’infinitif est caché dedans ! Mais certains verbes le déguisent.' },
    ],
    screens: [
      { title: 'L’imparfait', text: 'L’imparfait raconte le passé, surtout les habitudes et les descriptions : « Autrefois, je jouais dehors. » Ses terminaisons sont les mêmes pour tous les verbes : -ais, -ais, -ait, -ions, -iez, -aient.' },
      { title: 'Le futur', text: 'Le futur dit ce qui arrivera : « Demain, je jouerai. » On prend l’infinitif et on ajoute : -ai, -as, -a, -ons, -ez, -ont. Je finirai, tu chanteras, ils mangeront.' },
      { title: 'Les futurs déguisés', text: 'Certains verbes changent au futur : je serai (être), j’aurai (avoir), j’irai (aller), je ferai (faire), je viendrai (venir), je verrai (voir), je courrai (courir, avec deux r !).' },
      { title: 'Les mots indices', text: 'Hier, autrefois, à cette époque → passé. Demain, bientôt, la semaine prochaine → futur. Aujourd’hui, chaque matin → présent. Repère l’indice avant de conjuguer.' },
      'ex',
      'check',
    ],
    plus: { title: 'Pour aller plus loin', text: 'Le futur français est né d’une périphrase latine : « cantare habeo », « j’ai à chanter ». Avec le temps, les deux mots se sont collés : « chanter-ai ». C’est pour ça que les terminaisons du futur ressemblent au verbe avoir : ai, as, a, (av)ons, (av)ez, ont !' },
  };
})(typeof window !== 'undefined' ? window : globalThis);
