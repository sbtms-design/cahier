/* Histoire du CM1 au CM2 (ajoutée au domaine Histoire de la culture générale) : Renaissance et grandes découvertes, Henri IV et Louis XIV, Napoléon, la IIIe République, l'âge industriel, les deux guerres mondiales et la France depuis 1945. */
(function (g) {
  const A = g.A;
  const { R, pick, shuffle } = A;
  const { qcm, pickFact, mix, L, H, V, T, fp } = A.MAT;
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  const sub = A.subject('culture');
  const add = [
    { code: 'CH7', domain: 'H', title: 'La Renaissance et les grandes découvertes', short: 'Grandes découvertes', level: 'CM1', prereq: ['CH5'] },
    { code: 'CH8', domain: 'H', title: 'Henri IV, Louis XIV et la monarchie absolue', short: 'Louis XIV et Versailles', level: 'CM1', prereq: ['CH7'] },
    { code: 'CH9', domain: 'H', title: 'Napoléon et l’Empire', short: 'Napoléon', level: 'CM2', prereq: ['CH6'] },
    { code: 'CH10', domain: 'H', title: 'La IIIe République et l’école de Jules Ferry', short: 'La République s’installe', level: 'CM2', prereq: ['CH9'] },
    { code: 'CH11', domain: 'H', title: 'L’âge industriel : usines, trains et ouvriers', short: 'L’âge industriel', level: 'CM2', prereq: ['CH9'] },
    { code: 'CH12', domain: 'H', title: 'La Première Guerre mondiale', short: 'La Grande Guerre', level: 'CM2', prereq: ['CH10'] },
    { code: 'CH13', domain: 'H', title: 'La Seconde Guerre mondiale', short: 'La Seconde Guerre mondiale', level: 'CM2', prereq: ['CH12'] },
    { code: 'CH14', domain: 'H', title: 'La France depuis 1945', short: 'La France depuis 1945', level: 'CM2', prereq: ['CH13'] },
  ];
  for (const n of add) if (!sub.notions.some((m) => m.code === n.code)) sub.notions.push(n);
  sub.upcoming.H = ['L’Égypte des pharaons', 'Les Grecs et les dieux de l’Olympe'];
  sub.upcoming.D = ['L’aventure spatiale'];
  const st = (p, c) => ((p.notions || {})[c] || {}).stars || 0;
  A.BADGES_EXTRA = (A.BADGES_EXTRA || []).concat([
    { id: 'memoire', name: 'Gardien de la mémoire', desc: 'Les deux guerres mondiales réussies', test: (p) => st(p, 'CH12') >= 1 && st(p, 'CH13') >= 1 },
    { id: 'grand-historien', name: 'Grand historien', desc: 'Toute l’histoire, de la Préhistoire à aujourd’hui, réussie', test: (p) => ['CH3', 'CH4', 'CH5', 'CH6', 'CH7', 'CH8', 'CH9', 'CH10', 'CH11', 'CH12', 'CH13', 'CH14'].every((c) => st(p, c) >= 1) },
  ]);

  // Frise à l'échelle entre deux années, avec des repères [texte court, année]
  function frise(from, to, evs, col) {
    const W = 600, x0 = 30, x1 = W - 30;
    const X = (y) => x0 + ((y - from) / (to - from)) * (x1 - x0);
    let s = `<svg viewBox="0 0 ${W} 170" role="img" aria-label="Frise chronologique"><rect x="${x0 - 10}" y="78" width="${x1 - x0 + 20}" height="14" rx="7" fill="${col}"/><polygon points="${x1 + 22},85 ${x1 + 8},75 ${x1 + 8},95" fill="${col}"/>`;
    evs.forEach(([t, y], i) => {
      const up = i % 2 === 0, x = X(y);
      s += `<line x1="${x}" y1="${up ? 52 : 92}" x2="${x}" y2="${up ? 78 : 118}" stroke="#1a2b30" stroke-width="2"/><circle cx="${x}" cy="85" r="5" fill="#fff" stroke="#1a2b30" stroke-width="2"/>`;
      const tx = Math.max(60, Math.min(W - 60, x));
      s += T(tx, up ? 26 : 138, A.esc(t), { s: 13, w: 700 }) + T(tx, up ? 44 : 156, String(y), { s: 14, c: '#c0392b' });
    });
    return s + '</svg>';
  }

  // Générateur commun : faits, ordre chronologique, année d'un événement
  function orderQ(code, evs, tier) {
    const gap = tier >= 3 ? 1 : 3;
    let ev;
    for (let k = 0; k < 60; k++) {
      ev = shuffle(evs).slice(0, tier <= 1 ? 3 : 4);
      const ys = ev.map((e) => e[1]).sort((a, b) => a - b);
      if (ys.every((y, i) => !i || y - ys[i - 1] >= gap)) break;
    }
    const recent = A.chance(0.4);
    const good = ev.reduce((a, b) => ((recent ? b[1] > a[1] : b[1] < a[1]) ? b : a));
    const sorted = ev.slice().sort((a, b) => a[1] - b[1]);
    const choices = shuffle(ev.map((e) => e[0]));
    return { form: 'qcm', fp: fp(code, 'ordre', recent, ev.map((e) => e[0]).sort().join()), text: recent ? 'Quel événement est le plus récent ?' : 'Quel événement s’est passé en premier ?', choices, answer: choices.indexOf(good[0]), solution: 'Dans l’ordre : ' + sorted.map((e) => `${e[0]} (${e[1]})`).join(', ') + '.', hint: 'Repense à la frise de la leçon : le plus ancien est à gauche, le plus récent à droite.' };
  }
  function yearQ(code, evs) {
    const [t, y, long] = pick(evs);
    const near = shuffle([...new Set(evs.map((e) => e[1]).filter((x) => x !== y))]).slice(0, 2);
    const bad = [...near, ...[y - 10, y + 10, y - 20, y + 20].filter((x) => x < 2026)];
    return qcm(code, 'an' + t, `En quelle année : ${long || t} ?`, String(y), bad.map(String), `En ${y}, ${long || t}.`, 'Repense à la frise de la leçon et à l’ordre des événements.');
  }
  const gen = (code, facts, evs, easy = 8) => ({
    main: (tier) => mix([[5, () => pickFact(code, 'f', tier <= 1 ? facts.slice(0, easy) : facts)], [tier >= 2 ? 1.5 : 0.7, () => orderQ(code, evs, tier)], [tier >= 2 ? 1.5 : 0, () => yearQ(code, evs)]]),
    defi: () => mix([[3, () => pickFact(code, 'f', facts.slice(easy - 3))], [1, () => orderQ(code, evs, 3)], [1, () => yearQ(code, evs)]]),
  });

  /* ===================== CH7 : Renaissance et grandes découvertes ===================== */
  const CH7_EV = [['l’imprimerie de Gutenberg', 1450, 'l’invention de l’imprimerie par Gutenberg'], ['Colomb arrive en Amérique', 1492, 'Christophe Colomb arrive en Amérique'], ['Vasco de Gama atteint l’Inde', 1498, 'Vasco de Gama atteint l’Inde par la mer'], ['victoire de Marignan', 1515, 'François Ier gagne la bataille de Marignan'], ['départ de Magellan', 1519, 'l’expédition de Magellan part faire le tour du monde'], ['Jacques Cartier au Canada', 1534, 'Jacques Cartier explore le Canada']];
  const CH7 = [
    ['En quelle année Christophe Colomb arrive-t-il en Amérique ?', '1492', ['1515', '1789', '1066'], 'Le 12 octobre 1492, Colomb accoste sur une île des Bahamas. C’est aussi la date qui marque la fin du Moyen Âge.'],
    ['Que cherchait Christophe Colomb en naviguant vers l’ouest ?', 'une nouvelle route vers l’Asie (les Indes)', ['l’Amérique, qu’il connaissait déjà', 'le pôle Nord', 'un trésor de pirates'], 'Colomb pensait que la Terre étant ronde, il atteindrait l’Asie par l’ouest. Il ne savait pas qu’un continent était sur son chemin !'],
    ['Pour quel royaume Christophe Colomb navigue-t-il ?', 'l’Espagne', ['la France', 'l’Angleterre', 'le Portugal'], 'Colomb était né à Gênes, en Italie, mais ce sont les souverains d’Espagne qui ont financé son voyage.'],
    ['Sur quels bateaux naviguent les grands explorateurs ?', 'des caravelles', ['des paquebots', 'des drakkars', 'des sous-marins'], 'La caravelle est un navire léger et rapide, capable de remonter le vent.'],
    ['Quel instrument aide les marins à garder leur direction ?', 'la boussole', ['le sablier', 'le télescope', 'le thermomètre'], 'L’aiguille aimantée de la boussole indique toujours le nord.'],
    ['Qui a peint la Joconde ?', 'Léonard de Vinci', ['Michel-Ange', 'Claude Monet', 'Pablo Picasso'], 'Léonard de Vinci était peintre, ingénieur et inventeur : un génie de la Renaissance. La Joconde est au Louvre.'],
    ['Quel roi de France a fait construire le château de Chambord et invité Léonard de Vinci ?', 'François Ier', ['Louis XIV', 'Henri IV', 'Charlemagne'], 'François Ier admirait l’Italie. Léonard de Vinci a fini sa vie en France, au Clos Lucé, près d’Amboise.'],
    ['Que veut dire « Renaissance » ?', 'une nouvelle naissance des arts et des sciences, inspirée de l’Antiquité', ['la naissance d’un nouveau roi', 'la fin des guerres', 'le retour des dinosaures'], 'Aux XVe et XVIe siècles, les artistes et savants redécouvrent les Grecs et les Romains.'],
    ['Quel navigateur portugais atteint l’Inde en contournant l’Afrique, en 1498 ?', 'Vasco de Gama', ['Christophe Colomb', 'Jacques Cartier', 'Marco Polo'], 'En passant au sud de l’Afrique, il ouvre la route maritime des épices.'],
    ['Quelle expédition réalise le premier tour du monde, de 1519 à 1522 ?', 'celle de Magellan', ['celle de Christophe Colomb', 'celle de Jacques Cartier', 'celle de Vasco de Gama'], 'Magellan meurt en chemin, aux Philippines. Seul un de ses cinq navires revient en Espagne, commandé par Elcano.'],
    ['Quel explorateur français, parti de Saint-Malo, explore le Canada à partir de 1534 ?', 'Jacques Cartier', ['Christophe Colomb', 'Magellan', 'Napoléon'], 'Jacques Cartier prend possession du Canada au nom du roi François Ier, puis remonte le fleuve Saint-Laurent en 1535.'],
    ['Quels peuples vivaient en Amérique à l’arrivée des Européens ?', 'les Aztèques, les Incas, les Mayas', ['les Gaulois et les Romains', 'les Vikings', 'les Égyptiens'], 'Ces peuples avaient de grandes villes, des temples et des calendriers très précis.'],
    ['Qu’ont rapporté les Européens d’Amérique ?', 'la tomate, la pomme de terre, le maïs, le cacao', ['le blé et le riz', 'le thé et la soie', 'les olives et le raisin'], 'Ces plantes inconnues en Europe ont changé notre alimentation.'],
    ['Que s’est-il passé pour beaucoup d’Amérindiens après l’arrivée des Européens ?', 'ils sont morts de guerres et de maladies venues d’Europe', ['ils sont tous partis en Europe', 'ils sont devenus rois d’Espagne', 'rien n’a changé pour eux'], 'Les conquistadors ont soumis les Aztèques et les Incas. Les maladies comme la variole ont tué des millions de personnes.'],
    ['Quelle invention, vers 1450, aide à faire connaître les idées de la Renaissance ?', 'l’imprimerie', ['le téléphone', 'la machine à vapeur', 'la radio'], 'Grâce à Gutenberg, les livres sont imprimés en grand nombre, et les idées voyagent plus vite.'],
  ];
  A.GEN.CH7 = gen('CH7', CH7, CH7_EV);

  /* ===================== CH8 : Henri IV et Louis XIV ===================== */
  const CH8_EV = [['édit de Nantes', 1598, 'Henri IV signe l’édit de Nantes'], ['Louis XIV devient roi', 1643, 'Louis XIV devient roi, à 4 ans'], ['la cour s’installe à Versailles', 1682, 'Louis XIV installe la cour à Versailles'], ['révocation de l’édit de Nantes', 1685, 'Louis XIV révoque l’édit de Nantes'], ['mort de Louis XIV', 1715, 'Louis XIV meurt']];
  const CH8 = [
    ['Quel roi était surnommé le Roi-Soleil ?', 'Louis XIV', ['Louis XVI', 'Henri IV', 'François Ier'], 'Louis XIV a pris le soleil comme emblème : tout tourne autour de lui, comme les planètes autour du Soleil.'],
    ['Quel château Louis XIV a-t-il fait agrandir pour y installer la cour ?', 'Versailles', ['Chambord', 'le Louvre', 'Fontainebleau'], 'En 1682, la cour quitte Paris pour Versailles. Des milliers d’ouvriers y ont travaillé pendant des années.'],
    ['Qu’est-ce qu’une monarchie absolue ?', 'un régime où le roi a tous les pouvoirs', ['un pays sans roi', 'un pays où le peuple vote les lois', 'un roi qui ne décide de rien'], 'Le roi fait les lois, rend la justice, décide de la guerre et des impôts. Il dit tenir son pouvoir de Dieu.'],
    ['Combien de temps Louis XIV a-t-il régné ?', '72 ans', ['7 ans', '20 ans', '150 ans'], 'De 1643 à 1715 : c’est le plus long règne de l’histoire de France.'],
    ['À quel âge Louis XIV devient-il roi ?', '4 ans', ['18 ans', '40 ans', '12 ans'], 'Trop jeune pour gouverner, il est aidé par sa mère, Anne d’Autriche, et le cardinal Mazarin.'],
    ['Comment s’appelle la grande salle aux 357 miroirs de Versailles ?', 'la galerie des Glaces', ['la salle du Trône', 'la chambre du Roi', 'la Bastille'], 'Les miroirs coûtaient très cher : la galerie montrait la richesse et la puissance du roi.'],
    ['Pourquoi Louis XIV fait-il vivre les nobles à Versailles ?', 'pour les surveiller et les garder près de lui', ['pour qu’ils travaillent aux champs', 'parce que leurs châteaux avaient brûlé', 'pour leur apprendre à lire'], 'Occupés par les fêtes et les cérémonies, les nobles ne complotent plus contre le roi.'],
    ['Quel auteur de théâtre jouait ses comédies devant Louis XIV ?', 'Molière', ['Victor Hugo', 'Jules Verne', 'Charles Perrault'], 'Molière a écrit « Le Bourgeois gentilhomme » ou « Le Malade imaginaire ». Il jouait aussi dans ses pièces.'],
    ['Pourquoi y a-t-il eu des guerres de Religion en France au XVIe siècle ?', 'catholiques et protestants s’affrontaient', ['les Gaulois attaquaient les Romains', 'la France était envahie par les Vikings', 'le roi voulait conquérir l’Amérique'], 'Catholiques et protestants sont tous chrétiens, mais pratiquent leur religion différemment. Ils se sont combattus pendant plus de 30 ans.'],
    ['Quel roi signe l’édit de Nantes en 1598 ?', 'Henri IV', ['Louis XIV', 'François Ier', 'Louis XVI'], 'Henri IV, ancien protestant devenu catholique, veut ramener la paix entre les deux religions.'],
    ['Que permet l’édit de Nantes ?', 'aux protestants de pratiquer leur religion', ['aux paysans de ne plus payer d’impôts', 'aux femmes de voter', 'de construire Versailles'], 'C’est un édit de tolérance : les protestants peuvent prier librement, dans certains lieux.'],
    ['Que fait Louis XIV en 1685 avec l’édit de Nantes ?', 'il le supprime (le révoque)', ['il le signe', 'il le fait traduire', 'il l’affiche à Versailles'], 'Louis XIV veut une seule religion dans le royaume. Beaucoup de protestants doivent fuir la France.'],
    ['Quel jardinier a dessiné les jardins à la française de Versailles ?', 'André Le Nôtre', ['Léonard de Vinci', 'Gustave Eiffel', 'Claude Monet'], 'Des allées droites, des bassins, des parterres bien taillés : la nature est mise en ordre, comme le royaume.'],
    ['Quel ministre de Louis XIV a développé les manufactures et la marine ?', 'Colbert', ['Jules Ferry', 'Mazarin', 'Napoléon'], 'Colbert veut rendre la France riche : il crée des manufactures (comme les Gobelins pour les tapisseries) et des ports.'],
  ];
  A.GEN.CH8 = gen('CH8', CH8, CH8_EV);

  /* ===================== CH9 : Napoléon ===================== */
  const CH9_EV = [['coup d’État de Bonaparte', 1799, 'Bonaparte prend le pouvoir par un coup d’État'], ['sacre de Napoléon', 1804, 'Napoléon est sacré empereur'], ['Austerlitz', 1805, 'Napoléon remporte la bataille d’Austerlitz'], ['campagne de Russie', 1812, 'l’armée de Napoléon part en Russie'], ['Waterloo', 1815, 'Napoléon est battu à Waterloo']];
  const CH9 = [
    ['En quelle année Napoléon Bonaparte devient-il empereur ?', '1804', ['1789', '1815', '1715'], 'Le 2 décembre 1804, il est sacré empereur des Français à Notre-Dame de Paris.'],
    ['Sur quelle île Napoléon Bonaparte est-il né ?', 'la Corse', ['la Sicile', 'Sainte-Hélène', 'la Martinique'], 'Il est né à Ajaccio en 1769, un an après que la Corse est devenue française.'],
    ['Quel était le métier de Bonaparte avant de gouverner ?', 'général', ['boulanger', 'professeur', 'médecin'], 'Jeune général, il remporte de grandes victoires en Italie, ce qui le rend très populaire.'],
    ['Comment Bonaparte prend-il le pouvoir en 1799 ?', 'par un coup d’État', ['par une élection', 'en héritant du trône', 'en gagnant un concours'], 'Il prend le pouvoir par la force, avec l’aide de l’armée, et devient Premier consul.'],
    ['Quel recueil de lois créé par Napoléon en 1804 existe encore aujourd’hui ?', 'le Code civil', ['le Code de la route', 'la Déclaration des droits de l’homme', 'l’édit de Nantes'], 'Le Code civil réunit les règles de la vie de tous les jours : mariage, famille, propriété.'],
    ['Quelle décoration Bonaparte crée-t-il en 1802 pour récompenser les meilleurs citoyens ?', 'la Légion d’honneur', ['la médaille d’or olympique', 'le prix Nobel', 'la Palme d’or'], 'Elle est toujours remise aujourd’hui à des personnes qui ont rendu de grands services au pays.'],
    ['Quelles écoles Napoléon crée-t-il pour former les futurs dirigeants ?', 'les lycées', ['les écoles maternelles', 'les crèches', 'les universités en ligne'], 'Les lycées sont créés en 1802. Ils formaient les officiers et les fonctionnaires.'],
    ['Qui représente l’État dans chaque département depuis Napoléon ?', 'le préfet', ['le maire', 'le roi', 'le directeur d’école'], 'Napoléon crée les préfets en 1800. Ils appliquent les décisions du gouvernement dans les départements.'],
    ['Quelle grande victoire Napoléon remporte-t-il en 1805 ?', 'Austerlitz', ['Waterloo', 'Marignan', 'Alésia'], 'À Austerlitz, il bat les armées russe et autrichienne. Une gare de Paris porte ce nom.'],
    ['Quelle défaite met fin à l’Empire en 1815 ?', 'Waterloo', ['Austerlitz', 'Verdun', 'Marignan'], 'Battu à Waterloo, en Belgique, par les Anglais et les Prussiens, Napoléon doit abdiquer.'],
    ['Sur quelle île Napoléon meurt-il en exil, en 1821 ?', 'Sainte-Hélène', ['la Corse', 'l’île d’Elbe', 'la Réunion'], 'Sainte-Hélène est une petite île perdue au milieu de l’océan Atlantique, sous contrôle anglais.'],
    ['Quelle campagne militaire tourne au désastre en 1812, à cause du froid ?', 'la campagne de Russie', ['la campagne d’Égypte', 'la campagne d’Italie', 'la conquête de la Gaule'], 'La Grande Armée arrive à Moscou, mais doit repartir en plein hiver. Des centaines de milliers de soldats meurent.'],
    ['Quel monument de Paris Napoléon fait-il construire pour célébrer ses victoires ?', 'l’Arc de triomphe', ['la tour Eiffel', 'Notre-Dame', 'le château de Versailles'], 'Commencé en 1806, il n’a été terminé qu’en 1836. Aujourd’hui, la tombe du Soldat inconnu s’y trouve.'],
    ['Quel peintre a représenté le sacre de Napoléon dans un immense tableau ?', 'Jacques-Louis David', ['Léonard de Vinci', 'Claude Monet', 'Pablo Picasso'], 'Le tableau mesure près de 10 mètres de large. On peut le voir au Louvre.'],
  ];
  A.GEN.CH9 = gen('CH9', CH9, CH9_EV);

  /* ===================== CH10 : la IIIe République ===================== */
  const CH10_EV = [['suffrage universel masculin', 1848, 'tous les hommes obtiennent le droit de vote'], ['IIIe République', 1870, 'la IIIe République est proclamée'], ['14 juillet fête nationale', 1880, 'le 14 juillet devient la fête nationale'], ['lois de Jules Ferry', 1882, 'l’école devient obligatoire et laïque'], ['tour Eiffel', 1889, 'la tour Eiffel est construite'], ['loi de séparation', 1905, 'la loi sépare les Églises et l’État']];
  const CH10 = [
    ['Quel ministre a rendu l’école gratuite, laïque et obligatoire ?', 'Jules Ferry', ['Jules Verne', 'Jules César', 'Louis Pasteur'], 'Par les lois de 1881 et 1882, l’école devient obligatoire pour les filles et les garçons de 6 à 13 ans.'],
    ['Quelles sont les trois caractéristiques de l’école de Jules Ferry ?', 'gratuite, laïque et obligatoire', ['payante, religieuse et facultative', 'gratuite, religieuse et facultative', 'payante, laïque et obligatoire'], 'Gratuite : on ne paie pas. Laïque : aucune religion n’y est imposée. Obligatoire : tous les enfants doivent s’instruire.'],
    ['Que veut dire « laïque » pour l’école publique ?', 'aucune religion n’y est enseignée ni imposée', ['on y prie tous les matins', 'seuls les garçons y vont', 'elle est fermée le dimanche'], 'L’école laïque accueille tous les enfants, quelle que soit leur religion, et respecte la liberté de chacun.'],
    ['Depuis 1880, quel jour est la fête nationale ?', 'le 14 juillet', ['le 11 novembre', 'le 1er mai', 'le 25 décembre'], 'La République choisit le 14 juillet en souvenir de 1789 et de la fête de la Fédération de 1790.'],
    ['En quelle année la IIIe République est-elle proclamée ?', '1870', ['1789', '1804', '1958'], 'Après la défaite de l’empereur Napoléon III contre la Prusse, la République est proclamée le 4 septembre 1870.'],
    ['En 1848, qui obtient le droit de vote (suffrage universel) ?', 'tous les hommes de 21 ans et plus', ['les femmes et les hommes', 'seulement les nobles', 'seulement les rois'], 'En 1848, tous les hommes peuvent voter. Les femmes devront attendre 1944.'],
    ['Pourquoi la République veut-elle que tous les enfants aillent à l’école ?', 'pour former des citoyens qui savent lire, écrire et réfléchir', ['pour qu’ils travaillent à l’usine', 'pour qu’ils deviennent tous soldats', 'pour fermer les églises'], 'Pour voter et participer à la vie du pays, il faut être instruit.'],
    ['Quel monument est construit pour l’Exposition universelle de 1889 ?', 'la tour Eiffel', ['l’Arc de triomphe', 'le château de Versailles', 'Notre-Dame de Paris'], 'Elle devait être démontée après 20 ans ! Elle a été sauvée grâce aux antennes de radio.'],
    ['Que décide la loi de 1905 ?', 'la séparation des Églises et de l’État', ['l’école obligatoire', 'le droit de vote des femmes', 'la fin de l’esclavage'], 'Depuis 1905, l’État ne paie et ne favorise aucune religion, et garantit la liberté de croire ou de ne pas croire.'],
    ['Quel bâtiment, dans chaque commune, porte la devise de la République ?', 'la mairie', ['la boulangerie', 'la gare', 'le stade'], 'Sur la mairie et l’école, on lit « Liberté, Égalité, Fraternité » et on voit le drapeau tricolore.'],
    ['À l’école de Jules Ferry, quelle langue tous les élèves devaient-ils parler ?', 'le français', ['le breton', 'le latin', 'l’anglais'], 'La République voulait que tous les Français parlent la même langue : les élèves qui parlaient breton ou occitan en classe étaient souvent punis. Aujourd’hui, les langues régionales sont protégées et enseignées.'],
  ];
  A.GEN.CH10 = gen('CH10', CH10, CH10_EV);

  /* ===================== CH11 : l’âge industriel ===================== */
  const CH11_EV = [['machine à vapeur de Watt', 1769, 'James Watt améliore la machine à vapeur'], ['première ligne de train en France', 1827, 'la première ligne de chemin de fer française ouvre'], ['loi sur le travail des enfants', 1841, 'une loi interdit le travail des enfants de moins de 8 ans'], ['Germinal de Zola', 1885, 'Émile Zola publie « Germinal »'], ['tour Eiffel', 1889, 'la tour Eiffel est construite']];
  const CH11 = [
    ['Quelle machine est au cœur de la révolution industrielle ?', 'la machine à vapeur', ['l’ordinateur', 'le moulin à vent', 'la charrue'], 'Elle transforme la chaleur en mouvement : elle fait tourner les usines et avancer les trains.'],
    ['Quel combustible fait fonctionner les machines à vapeur ?', 'le charbon', ['le pétrole', 'le vent', 'l’électricité'], 'On brûle du charbon pour faire bouillir l’eau. La vapeur pousse les pièces de la machine.'],
    ['Où les mineurs extraient-ils le charbon ?', 'dans des mines, sous la terre', ['dans les forêts', 'au fond de la mer', 'dans les nuages'], 'Les mineurs descendaient parfois à des centaines de mètres de profondeur, dans des galeries dangereuses.'],
    ['Quel moyen de transport se développe au XIXe siècle ?', 'le train (chemin de fer)', ['l’avion', 'la fusée', 'la trottinette'], 'Les locomotives à vapeur relient les villes. Un voyage qui durait des jours ne prend plus que quelques heures.'],
    ['Pourquoi beaucoup de paysans partent-ils vivre en ville ?', 'pour trouver du travail dans les usines', ['pour aller en vacances', 'parce que les villes étaient plus calmes', 'pour devenir rois'], 'On appelle ce mouvement l’exode rural.'],
    ['Comment appelle-t-on le départ des habitants des campagnes vers les villes ?', 'l’exode rural', ['la Renaissance', 'la Révolution', 'la colonisation'], 'Les villes grandissent très vite, avec de nouveaux quartiers ouvriers.'],
    ['Au XIXe siècle, des enfants travaillaient-ils dans les usines et les mines ?', 'oui, parfois dès 8 ans, plus de 10 heures par jour', ['non, jamais', 'seulement le mercredi', 'seulement pendant les vacances'], 'En 1841, une loi interdit de faire travailler les enfants de moins de 8 ans. L’école obligatoire de 1882 les protège davantage.'],
    ['Que réclament les ouvriers quand ils font grève ?', 'de meilleurs salaires et de meilleures conditions de travail', ['plus d’heures de travail', 'la fermeture des écoles', 'un nouveau roi'], 'Les ouvriers s’unissent dans des syndicats pour défendre leurs droits.'],
    ['Quel écrivain raconte la vie difficile des mineurs dans « Germinal » ?', 'Émile Zola', ['Victor Hugo', 'Jules Verne', 'Molière'], 'Zola est même descendu dans une mine pour préparer son roman, publié en 1885.'],
    ['Quelle énergie nouvelle éclaire les villes à la fin du XIXe siècle ?', 'l’électricité', ['la bougie', 'la vapeur', 'le charbon de bois'], 'Les lampes électriques remplacent peu à peu les becs de gaz dans les rues.'],
    ['Comment s’appellent les patrons qui possèdent les usines ?', 'des industriels', ['des chevaliers', 'des seigneurs', 'des pharaons'], 'Certains, comme la famille Schneider au Creusot, emploient des milliers d’ouvriers.'],
    ['Qu’est-ce qu’une usine ?', 'un grand bâtiment où l’on fabrique des objets en grande quantité avec des machines', ['une ferme', 'un château', 'une école'], 'Avant, les artisans fabriquaient à la main. Avec les machines, on produit beaucoup plus, beaucoup plus vite.'],
  ];
  A.GEN.CH11 = gen('CH11', CH11, CH11_EV);

  /* ===================== CH12 : la Première Guerre mondiale ===================== */
  const CH12_EV = [['début de la guerre', 1914, 'la Première Guerre mondiale commence'], ['bataille de Verdun', 1916, 'la bataille de Verdun a lieu'], ['les États-Unis entrent en guerre', 1917, 'les États-Unis entrent en guerre'], ['armistice', 1918, 'l’armistice met fin aux combats']];
  const CH12 = [
    ['En quelles années a lieu la Première Guerre mondiale ?', 'de 1914 à 1918', ['de 1939 à 1945', 'de 1789 à 1799', 'de 1870 à 1871'], 'Elle dure plus de quatre ans. On l’a appelée la « Grande Guerre ».'],
    ['Comment appelle-t-on les soldats français de 1914-1918 ?', 'les poilus', ['les mousquetaires', 'les chevaliers', 'les légionnaires romains'], 'Ils ne pouvaient pas se raser souvent dans les tranchées : on les surnommait les poilus.'],
    ['Que sont les tranchées ?', 'de longs fossés creusés dans la terre pour se protéger', ['des châteaux forts', 'des trains blindés', 'des abris dans les arbres'], 'Les soldats y vivaient dans la boue, le froid et le danger, face aux tranchées ennemies.'],
    ['Que fête-t-on le 11 novembre ?', 'l’armistice de 1918, la fin des combats', ['la prise de la Bastille', 'la fin de la Seconde Guerre mondiale', 'Noël'], 'Le 11 novembre 1918 à 11 heures, les clairons sonnent le cessez-le-feu. C’est un jour férié en France.'],
    ['Contre quel pays principal la France se bat-elle en 1914 ?', 'l’Allemagne', ['l’Angleterre', 'l’Espagne', 'les États-Unis'], 'L’Allemagne et l’Autriche-Hongrie affrontent la France, le Royaume-Uni et la Russie, puis les États-Unis à partir de 1917.'],
    ['Quelle terrible bataille de 1916 est devenue le symbole de la Grande Guerre en France ?', 'Verdun', ['Waterloo', 'Alésia', 'Marignan'], 'La bataille de Verdun a duré près de 10 mois. Des centaines de milliers de soldats y sont morts ou blessés.'],
    ['Que trouve-t-on dans presque chaque commune de France en souvenir de cette guerre ?', 'un monument aux morts', ['une tour Eiffel', 'un arc de triomphe', 'un château fort'], 'On y a gravé les noms des soldats du village morts pendant la guerre. On s’y rassemble chaque 11 novembre.'],
    ['Pourquoi dit-on que cette guerre est « mondiale » ?', 'des pays du monde entier y ont participé', ['elle a eu lieu sur toute la Terre en même temps', 'elle a duré mille ans', 'tout le monde y était d’accord'], 'Des soldats venus d’Afrique, d’Asie, d’Amérique et d’Océanie ont combattu, souvent en Europe.'],
    ['Combien de soldats français sont morts pendant la Première Guerre mondiale ?', 'environ 1,4 million', ['environ 100', 'environ 10 000', 'environ 50 millions'], 'Et des millions de blessés, les « gueules cassées ». Presque chaque famille a perdu quelqu’un.'],
    ['Pendant la guerre, qui remplace les hommes dans les champs et les usines ?', 'les femmes', ['les robots', 'les chevaliers', 'les soldats allemands'], 'Les femmes font tourner le pays : elles fabriquent des obus dans les usines (les « munitionnettes »), labourent, soignent.'],
    ['Quelles nouvelles armes terribles apparaissent pendant cette guerre ?', 'les gaz de combat, les chars et les avions', ['les arcs et les flèches', 'les catapultes', 'les épées'], 'C’est la première guerre industrielle : les usines fabriquent des armes en masse.'],
    ['Qui repose sous l’Arc de triomphe, à Paris, depuis 1921 ?', 'le Soldat inconnu', ['Napoléon', 'Louis XIV', 'Jules Ferry'], 'C’est un soldat mort à la guerre dont on ne connaît pas le nom. Il représente tous les morts. Une flamme y brûle chaque soir.'],
  ];
  A.GEN.CH12 = gen('CH12', CH12, CH12_EV);

  /* ===================== CH13 : la Seconde Guerre mondiale ===================== */
  const CH13_EV = [['début de la guerre', 1939, 'la Seconde Guerre mondiale commence'], ['appel du 18 juin', 1940, 'le général de Gaulle lance l’appel du 18 juin'], ['rafle du Vel d’Hiv', 1942, 'la rafle du Vel d’Hiv a lieu à Paris'], ['débarquement en Normandie', 1944, 'les Alliés débarquent en Normandie'], ['fin de la guerre en Europe', 1945, 'la guerre se termine en Europe']];
  const CH13 = [
    ['En quelles années a lieu la Seconde Guerre mondiale ?', 'de 1939 à 1945', ['de 1914 à 1918', 'de 1870 à 1871', 'de 1789 à 1799'], 'Elle commence quand l’Allemagne envahit la Pologne, en septembre 1939.'],
    ['Qui dirige l’Allemagne nazie ?', 'Adolf Hitler', ['Napoléon', 'Louis XIV', 'Charles de Gaulle'], 'Hitler est un dictateur. Son parti, le parti nazi, est raciste et veut dominer l’Europe.'],
    ['Qui lance un appel à continuer le combat depuis Londres, le 18 juin 1940 ?', 'le général de Gaulle', ['le maréchal Pétain', 'Napoléon', 'Jules Ferry'], 'À la radio anglaise, la BBC, il appelle les Français à ne pas accepter la défaite.'],
    ['Comment appelle-t-on les Français qui combattent en secret l’occupant allemand ?', 'les résistants', ['les poilus', 'les mousquetaires', 'les chevaliers'], 'Ils sabotent des trains, cachent des personnes, transmettent des messages, au péril de leur vie.'],
    ['Quel héros a réuni les mouvements de la Résistance avant d’être arrêté en 1943 ?', 'Jean Moulin', ['Jules Verne', 'Victor Hugo', 'Louis Pasteur'], 'Envoyé par de Gaulle, Jean Moulin a uni la Résistance. Arrêté et torturé, il est mort sans parler. Il repose au Panthéon.'],
    ['Que se passe-t-il en France en 1940 ?', 'l’armée allemande est victorieuse et occupe une partie du pays', ['la France gagne la guerre', 'la France devient un empire', 'Louis XIV revient au pouvoir'], 'La France est coupée en deux : une zone occupée par l’Allemagne au nord, une zone dite « libre » au sud, jusqu’en 1942.'],
    ['Qui dirige le gouvernement de Vichy, qui collabore avec l’Allemagne nazie ?', 'le maréchal Pétain', ['le général de Gaulle', 'Jean Moulin', 'Jules Ferry'], 'Pétain remplace la République par « l’État français » et collabore avec les nazis.'],
    ['Qu’est-ce que la Shoah ?', 'l’extermination de millions de Juifs d’Europe par les nazis', ['une bataille navale', 'un traité de paix', 'une fête juive'], 'Environ six millions de Juifs, dont un million et demi d’enfants, ont été assassinés. Les Tsiganes ont aussi été persécutés.'],
    ['Que s’est-il passé à Paris lors de la rafle du Vel d’Hiv, en juillet 1942 ?', 'la police française a arrêté plus de 13 000 Juifs, dont des milliers d’enfants', ['un grand match de football', 'les Alliés ont libéré Paris', 'le général de Gaulle a parlé à la radio'], 'Enfermés au Vélodrome d’Hiver, ils ont ensuite été déportés vers les camps d’extermination. Presque aucun n’est revenu.'],
    ['Quel signe les nazis obligeaient-ils les Juifs à porter sur leurs vêtements ?', 'une étoile jaune', ['un drapeau blanc', 'un brassard vert', 'une médaille'], 'C’était pour les reconnaître et les exclure. En France, elle est imposée en zone occupée à partir de 1942.'],
    ['Quelle jeune fille juive a écrit un journal pendant qu’elle se cachait à Amsterdam ?', 'Anne Frank', ['Jeanne d’Arc', 'Marie Curie', 'Simone Veil'], 'Anne Frank s’est cachée deux ans avec sa famille. Arrêtée, elle est morte en déportation en 1945. Son journal est lu dans le monde entier.'],
    ['Où les Alliés débarquent-ils le 6 juin 1944 ?', 'en Normandie', ['en Provence', 'en Bretagne', 'à Paris'], 'C’est le Jour J : des milliers de soldats américains, britanniques, canadiens et français débarquent sur les plages normandes.'],
    ['Quand la guerre se termine-t-elle en Europe ?', 'le 8 mai 1945', ['le 11 novembre 1918', 'le 14 juillet 1789', 'le 6 juin 1944'], 'L’Allemagne capitule. Le 8 mai est un jour férié en France.'],
    ['Quelle organisation est créée en 1945 pour préserver la paix dans le monde ?', 'l’ONU (Organisation des Nations unies)', ['l’Empire romain', 'la Ligue des chevaliers', 'le Code civil'], 'Presque tous les pays du monde en font partie aujourd’hui. Son siège est à New York.'],
  ];
  A.GEN.CH13 = gen('CH13', CH13, CH13_EV);

  /* ===================== CH14 : la France depuis 1945 ===================== */
  const CH14_EV = [['les femmes votent', 1945, 'les femmes votent pour la première fois'], ['traité de Rome', 1957, 'le traité de Rome lance la construction européenne'], ['Ve République', 1958, 'la Ve République est créée'], ['premier pas sur la Lune', 1969, 'un homme marche sur la Lune'], ['vote à 18 ans', 1974, 'on peut voter à partir de 18 ans'], ['abolition de la peine de mort', 1981, 'la peine de mort est abolie en France'], ['arrivée de l’euro', 2002, 'les pièces et billets en euros arrivent']];
  const CH14 = [
    ['En quelle année les femmes votent-elles pour la première fois en France ?', '1945', ['1789', '1848', '1981'], 'Elles obtiennent le droit de vote en 1944 et votent pour la première fois en avril 1945.'],
    ['Comment s’appelle la République dans laquelle nous vivons depuis 1958 ?', 'la Ve République', ['la Ire République', 'la IIIe République', 'l’Empire'], 'Sa Constitution, voulue par Charles de Gaulle, est adoptée en 1958.'],
    ['Qui est le premier président de la Ve République ?', 'Charles de Gaulle', ['Napoléon', 'Jules Ferry', 'Louis XIV'], 'Le héros de la France libre devient président en 1959.'],
    ['Que permet la Sécurité sociale, créée en 1945 ?', 'être soigné et aidé même si l’on manque d’argent', ['voyager gratuitement', 'ne plus aller à l’école', 'avoir une voiture'], 'Elle rembourse les médicaments et les soins, et verse des aides aux familles et aux retraités.'],
    ['Quel traité de 1957 lance la construction européenne ?', 'le traité de Rome', ['l’édit de Nantes', 'le Code civil', 'le traité de Versailles'], 'Six pays, dont la France et l’Allemagne, s’unissent pour ne plus jamais se faire la guerre.'],
    ['Depuis quelle année utilise-t-on des pièces et des billets en euros ?', '2002', ['1945', '1789', '2020'], 'Le 1er janvier 2002, l’euro remplace le franc.'],
    ['Que veut dire « décolonisation » ?', 'l’indépendance des pays qui étaient des colonies', ['la construction de nouvelles colonies', 'la fin des écoles', 'le retour des rois'], 'Après 1945, les peuples colonisés réclament leur liberté. La plupart des colonies françaises deviennent indépendantes vers 1960.'],
    ['Quel pays devient indépendant en 1962, après une longue guerre avec la France ?', 'l’Algérie', ['le Canada', 'l’Espagne', 'le Japon'], 'La guerre d’Algérie a duré de 1954 à 1962.'],
    ['Quel appareil entre dans presque tous les foyers dans les années 1960-1970 ?', 'la télévision', ['le smartphone', 'la machine à vapeur', 'l’imprimerie'], 'On regarde ensemble les informations, les jeux et, en 1969, le premier pas sur la Lune.'],
    ['En quelle année la peine de mort est-elle abolie en France ?', '1981', ['1789', '1945', '2002'], 'Grâce au ministre de la Justice Robert Badinter. Aujourd’hui, elle est interdite par la Constitution.'],
    ['Depuis 1974, à partir de quel âge peut-on voter en France ?', '18 ans', ['21 ans', '16 ans', '25 ans'], 'Avant 1974, il fallait avoir 21 ans.'],
    ['Quelle femme, rescapée de la Shoah, a fait voter une loi importante pour les droits des femmes en 1975 ?', 'Simone Veil', ['Marie Curie', 'Anne Frank', 'Jeanne d’Arc'], 'Simone Veil a aussi été la première présidente du Parlement européen élu, en 1979. Elle repose au Panthéon.'],
    ['Quel réseau mondial se répand dans les foyers à partir des années 1990-2000 ?', 'Internet', ['le télégraphe', 'le chemin de fer', 'la radio à galène'], 'Internet relie des milliards d’ordinateurs et de téléphones dans le monde.'],
  ];
  A.GEN.CH14 = gen('CH14', CH14, CH14_EV);

  /* ===================== Leçons ===================== */
  const fr7 = () => frise(1440, 1545, [['Imprimerie', 1450], ['Colomb', 1492], ['Marignan', 1515], ['Cartier', 1534]], '#8fc3e6');
  const fr8 = () => frise(1590, 1720, [['Édit de Nantes', 1598], ['Louis XIV roi', 1643], ['Versailles', 1682], ['Mort du roi', 1715]], '#8fc3e6');
  const fr9 = () => frise(1795, 1825, [['Coup d’État', 1799], ['Sacre', 1804], ['Russie', 1812], ['Waterloo', 1815], ['Mort', 1821]], '#c9a6e8');
  const fr10 = () => frise(1845, 1910, [['Vote des hommes', 1848], ['IIIe République', 1870], ['Jules Ferry', 1882], ['Tour Eiffel', 1889], ['Loi de 1905', 1905]], '#c9a6e8');
  const fr11 = () => frise(1760, 1900, [['Machine à vapeur', 1769], ['1er train', 1827], ['Loi enfants', 1841], ['Germinal', 1885]], '#c9a6e8');
  const fr12 = () => frise(1913, 1920, [['Début', 1914], ['Verdun', 1916], ['États-Unis', 1917], ['Armistice', 1918]], '#c9a6e8');
  const fr13 = () => frise(1938, 1946, [['Début', 1939], ['Appel du 18 juin', 1940], ['Étoile jaune', 1942], ['Débarquement', 1944], ['8 mai', 1945]], '#c9a6e8');
  const fr14 = () => frise(1940, 2010, [['Vote des femmes', 1945], ['Ve République', 1958], ['Lune', 1969], ['Peine de mort abolie', 1981], ['Euro', 2002]], '#c9a6e8');

  L('CH7',
    [H('Un monde qui s’agrandit', 'En 1490, les Européens ne connaissent ni l’Amérique, ni l’océan Pacifique. Cinquante ans plus tard, des navires ont fait le tour de la Terre !'), H('Le génie aux mille idées', 'Peintre de la Joconde, inventeur de machines volantes, ingénieur : qui était Léonard de Vinci ?')],
    [
      V('La frise', 'Les grandes découvertes et la Renaissance se passent aux XVe et XVIe siècles, au début des Temps modernes.', fr7),
      H('Les grandes découvertes', 'Pour trouver une route vers les épices d’Asie, les Européens partent sur des caravelles, avec la boussole. Colomb arrive en Amérique en 1492, Vasco de Gama en Inde en 1498, l’expédition de Magellan fait le tour du monde (1519-1522).'),
      H('La rencontre des mondes', 'En Amérique vivaient les Aztèques, les Mayas et les Incas. Les conquérants européens les soumettent ; les guerres et les maladies tuent des millions d’Amérindiens. L’Europe découvre la tomate, le maïs, la pomme de terre, le cacao.'),
      H('La Renaissance', 'Grâce à l’imprimerie, les idées circulent. Artistes et savants s’inspirent de l’Antiquité : Léonard de Vinci, Michel-Ange. François Ier, vainqueur à Marignan en 1515, fait construire Chambord.'),
    ],
    H('Pour aller plus loin', 'Le continent américain ne porte pas le nom de Colomb, mais celui d’Amerigo Vespucci, un navigateur italien qui a compris le premier qu’il s’agissait d’un « nouveau monde ».')
  );
  L('CH8',
    [H('Le roi, c’est l’État', 'Un roi qui se lève devant des centaines de courtisans, qui décide de tout, qui choisit le soleil pour emblème : bienvenue chez Louis XIV !'), H('La paix des religions', 'Comment un roi a-t-il mis fin à plus de 30 ans de guerres entre Français ?')],
    [
      V('La frise', 'Aux XVIe et XVIIe siècles, deux rois marquent l’histoire : Henri IV et Louis XIV.', fr8),
      H('Henri IV et l’édit de Nantes', 'Au XVIe siècle, catholiques et protestants se font la guerre : ce sont les guerres de Religion. En 1598, Henri IV signe l’édit de Nantes, qui permet aux protestants de pratiquer leur religion.'),
      H('Louis XIV, roi absolu', 'Roi à 4 ans, Louis XIV règne 72 ans (1643-1715). Il a tous les pouvoirs : c’est la monarchie absolue. En 1685, il supprime l’édit de Nantes.'),
      H('Versailles', 'Louis XIV fait de Versailles le plus beau palais d’Europe : galerie des Glaces, jardins de Le Nôtre. Il y installe la cour en 1682 pour surveiller les nobles. Molière y joue ses pièces.'),
    ],
    H('Pour aller plus loin', 'À Versailles, tout était cérémonie : le lever et le coucher du roi avaient lieu devant des courtisans. Avoir le droit de tenir la chandelle du roi était un immense honneur !')
  );
  L('CH9',
    [H('De la Corse au trône', 'Un jeune officier né en Corse devient général, puis empereur des Français. Comment est-ce possible ?'), H('Des traces partout', 'Lycées, préfets, Code civil, Légion d’honneur : Napoléon a créé des choses qui existent encore aujourd’hui.')],
    [
      V('La frise', 'Napoléon gouverne la France de 1799 à 1815, après la Révolution.', fr9),
      H('La prise du pouvoir', 'Général couvert de victoires, Bonaparte prend le pouvoir par un coup d’État en 1799. En 1804, il se fait sacrer empereur à Notre-Dame : c’est le Premier Empire.'),
      H('Ce qu’il a créé', 'Le Code civil (1804), les préfets dans chaque département, les lycées, la Légion d’honneur, la Banque de France. Il garde certaines idées de la Révolution, mais gouverne seul et sans liberté de la presse.'),
      H('Les guerres', 'Napoléon conquiert une grande partie de l’Europe (Austerlitz, 1805). Mais la campagne de Russie (1812) est un désastre. Battu à Waterloo en 1815, il meurt en exil à Sainte-Hélène en 1821.'),
    ],
    H('Pour aller plus loin', 'Au moment du sacre, Napoléon a pris la couronne des mains du pape et l’a posée lui-même sur sa tête, pour montrer qu’il ne devait son pouvoir à personne.')
  );
  L('CH10',
    [H('Gratuite, laïque, obligatoire', 'L’école où tu vas a été inventée il y a environ 140 ans. Qui a eu cette idée ?'), H('La République s’installe', 'Après des rois et deux empereurs, la France devient durablement une République en 1870.')],
    [
      V('La frise', 'Entre 1848 et 1905, la République s’installe et donne de nouveaux droits.', fr10),
      H('Voter', 'En 1848, tous les hommes obtiennent le droit de vote : c’est le suffrage universel masculin. Les femmes devront attendre 1944.'),
      H('La IIIe République', 'Proclamée en 1870, elle adopte la Marseillaise, le 14 juillet comme fête nationale (1880), la devise sur les mairies. En 1905, une loi sépare les Églises et l’État.'),
      H('L’école de Jules Ferry', 'En 1881-1882, l’école devient gratuite, laïque et obligatoire de 6 à 13 ans, pour les filles et les garçons. On y apprend à lire, écrire, compter et à devenir citoyen.'),
    ],
    H('Pour aller plus loin', 'À la fin de l’école primaire, les meilleurs élèves passaient le « certificat d’études ». L’avoir était une grande fierté pour toute la famille !')
  );
  L('CH11',
    [H('Fumée et vapeur', 'Au XIXe siècle, de hautes cheminées d’usines apparaissent, et des trains crachent de la vapeur. Le monde change plus vite que jamais.'), H('Le travail des enfants', 'Il y a 180 ans, des enfants de ton âge travaillaient dans les mines. Comment vivaient-ils ?')],
    [
      V('La frise', 'L’âge industriel commence au XVIIIe siècle en Angleterre et transforme la France au XIXe siècle.', fr11),
      H('Machines et charbon', 'La machine à vapeur, qui brûle du charbon, fait tourner les usines et avancer les locomotives. Les mineurs extraient le charbon sous terre. Les chemins de fer relient les villes.'),
      H('Les ouvriers', 'Beaucoup de paysans partent travailler en ville : c’est l’exode rural. Les ouvriers, et même des enfants, travaillent plus de 10 heures par jour. Ils se regroupent en syndicats et font grève pour obtenir des droits.'),
      H('Un monde nouveau', 'À la fin du siècle, l’électricité éclaire les villes, la tour Eiffel (1889) montre la puissance du fer. Émile Zola raconte la vie des mineurs dans « Germinal ».'),
    ],
    H('Pour aller plus loin', 'Dans les mines, on emmenait des canaris en cage : s’ils s’évanouissaient, c’est qu’il y avait un gaz dangereux, le grisou. Il fallait vite remonter !')
  );
  L('CH12',
    [H('Le 11 novembre', 'Chaque année, devant le monument aux morts, on lit des noms et on garde une minute de silence. Pour qui ?'), H('La Grande Guerre', 'Elle devait durer quelques semaines. Elle a duré plus de quatre ans.')],
    [
      V('La frise', 'La Première Guerre mondiale dure de 1914 à 1918.', fr12),
      H('Une guerre mondiale', 'La France, le Royaume-Uni et la Russie (puis les États-Unis) combattent l’Allemagne et l’Autriche-Hongrie. Des soldats du monde entier y participent.'),
      H('La vie des poilus', 'Les soldats vivent dans des tranchées, dans la boue, le froid et la peur. Avions, chars et gaz de combat font d’immenses ravages. À Verdun, en 1916, on se bat pendant près de 10 mois.'),
      H('Se souvenir', 'L’armistice du 11 novembre 1918 arrête les combats. Environ 1,4 million de soldats français sont morts. Chaque commune a son monument aux morts ; le Soldat inconnu repose sous l’Arc de triomphe.'),
    ],
    H('Pour aller plus loin', 'Pour Noël 1914, à certains endroits du front, des soldats ennemis ont arrêté de se battre, ont chanté ensemble et échangé des cadeaux. On l’appelle la « trêve de Noël ».')
  );
  L('CH13',
    [H('Le 8 mai', 'C’est un jour férié. Que s’est-il passé le 8 mai 1945 ?'), H('Résister', 'En 1940, la France est vaincue et occupée. Des femmes et des hommes refusent d’abandonner. Qui sont-ils ?')],
    [
      V('La frise', 'La Seconde Guerre mondiale dure de 1939 à 1945.', fr13),
      H('La guerre et l’Occupation', 'L’Allemagne nazie d’Adolf Hitler envahit l’Europe. En 1940, la France est vaincue et occupée. Le maréchal Pétain dirige le régime de Vichy, qui collabore avec les nazis.'),
      H('La Résistance', 'Le 18 juin 1940, depuis Londres, le général de Gaulle appelle à continuer le combat. En France, des résistants comme Jean Moulin agissent en secret.'),
      H('La Shoah et la Libération', 'Les nazis persécutent et assassinent environ six millions de Juifs : c’est la Shoah. Le 6 juin 1944, les Alliés débarquent en Normandie. Le 8 mai 1945, l’Allemagne capitule.'),
    ],
    H('Pour aller plus loin', 'Pour garder le secret, la radio de Londres envoyait des « messages personnels » à la Résistance, comme « Les sanglots longs des violons de l’automne », qui annonçaient le Débarquement.')
  );
  L('CH14',
    [H('Le monde de tes grands-parents', 'Pas de téléphone portable, pas d’Internet, la télévision en noir et blanc… Que s’est-il passé depuis 1945 ?'), H('Plus jamais la guerre', 'Après deux guerres terribles, la France et l’Allemagne décident de construire ensemble la paix. Comment ?')],
    [
      V('La frise', 'Depuis 1945, la France a beaucoup changé.', fr14),
      H('De nouveaux droits', 'En 1945, les femmes votent pour la première fois et la Sécurité sociale est créée. En 1974, on peut voter à 18 ans. En 1981, la peine de mort est abolie.'),
      H('La Ve République et l’Europe', 'En 1958, Charles de Gaulle crée la Ve République, dans laquelle nous vivons encore. En 1957, le traité de Rome lance la construction européenne ; l’euro arrive en 2002.'),
      H('Un monde qui change', 'Les colonies deviennent indépendantes (l’Algérie en 1962). La télévision, les voitures, puis les ordinateurs et Internet changent la vie quotidienne.'),
    ],
    H('Pour aller plus loin', 'En 1945, beaucoup de Français n’avaient ni salle de bains ni réfrigérateur. Il a fallu reconstruire des villes entières, comme Le Havre ou Brest, détruites par les bombardements.')
  );
})(typeof window !== 'undefined' ? window : globalThis);
