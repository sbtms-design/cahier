/* Géographie, deuxième lot (programme du CE2 au CM2) : lire un paysage, le territoire français, les outre-mer, se loger et travailler, se nourrir, se déplacer, communiquer avec Internet, mieux habiter, les inégalités et l'eau douce, l'Union européenne. */
(function (g) {
  const A = g.A;
  const { R, pick, shuffle } = A;
  const { qcm, pickFact, trueFalse, sortQ, mix, L, H, V, T, fp } = A.MAT;
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  const sub = A.subject('geo');
  const add = [
    { code: 'GR3', domain: 'R', title: 'Lire un paysage : les plans et les éléments', short: 'Lire un paysage', level: 'CE2', prereq: ['GP1'] },
    { code: 'GT1', domain: 'F', title: 'Le territoire français : commune, département, région', short: 'Commune, département, région', level: 'CM1', prereq: ['GF3'] },
    { code: 'GH2', domain: 'H', title: 'Se loger, travailler, avoir des loisirs', short: 'Se loger, travailler', level: 'CM1', prereq: ['GP1'] },
    { code: 'GH6', domain: 'H', title: 'Se nourrir : produire et consommer', short: 'Se nourrir', level: 'CM1', prereq: ['GP1'] },
    { code: 'GF4', domain: 'F', title: 'Les outre-mer', short: 'Les outre-mer', level: 'CM2', prereq: ['GT1'] },
    { code: 'GH3', domain: 'H', title: 'Se déplacer en France et dans le monde', short: 'Se déplacer', level: 'CM2', prereq: ['GH2'] },
    { code: 'GH4', domain: 'H', title: 'Communiquer d’un bout à l’autre du monde grâce à Internet', short: 'Internet et le monde', level: 'CM2', prereq: ['GH3'] },
    { code: 'GH5', domain: 'H', title: 'Mieux habiter : le développement durable', short: 'Mieux habiter', level: 'CM2', prereq: ['GH1'] },
    { code: 'GM2', domain: 'M', title: 'Habiter la Terre : l’eau douce et les inégalités', short: 'Eau douce et inégalités', level: 'CM2', prereq: ['GM1'] },
    { code: 'GE2', domain: 'M', title: 'L’Union européenne', short: 'L’Union européenne', level: 'CM2', prereq: ['GE1'] },
  ];
  for (const n of add) if (!sub.notions.some((m) => m.code === n.code)) sub.notions.push(n);
  Object.assign(sub.upcoming, { R: ['Croquis et schémas'], F: [], M: [], H: [] });
  const st = (p, c) => ((p.notions || {})[c] || {}).stars || 0;
  A.BADGES_EXTRA = (A.BADGES_EXTRA || []).concat([
    { id: 'grand-voyageur', name: 'Grand voyageur', desc: 'Outre-mer, Europe et déplacements réussis', test: (p) => ['GF4', 'GE2', 'GH3'].every((c) => st(p, c) >= 1) },
    { id: 'eco-citoyen', name: 'Éco-citoyen', desc: 'Mieux habiter et l’eau douce réussis', test: (p) => st(p, 'GH5') >= 1 && st(p, 'GM2') >= 1 },
  ]);

  const gen = (code, facts, extra = [], easy = 8) => ({
    main: (tier) => mix([[4, () => pickFact(code, 'f', tier <= 1 ? facts.slice(0, easy) : facts)], ...extra.map(([w, f]) => [w, () => f(tier)])]),
    defi: () => mix([[3, () => pickFact(code, 'f', facts.slice(Math.max(0, easy - 3)))], ...extra.map(([w, f]) => [w, () => f(3)])]),
  });

  /* ===================== GR3 : lire un paysage ===================== */
  // Paysage dessiné avec trois plans
  const paysage = (labels) => {
    let s = '<svg viewBox="0 0 600 320" role="img" aria-label="Un paysage"><rect width="600" height="320" fill="#cfeaf7"/>';
    s += '<path d="M0 150 L90 70 L170 130 L260 50 L360 140 L450 60 L600 140 L600 190 L0 190 Z" fill="#9aa9b8"/><path d="M240 68 L260 50 L282 70 L270 66 L260 72 Z M432 76 L450 60 L468 78 L452 74 Z" fill="#fff"/>';
    s += '<rect y="170" width="600" height="80" fill="#a9d18e"/><path d="M0 200 L600 185 L600 200 L0 215 Z" fill="#7fb4d9"/>';
    s += '<rect x="330" y="160" width="28" height="22" fill="#f4e3c3" stroke="#7a5230"/><path d="M326 162 L344 146 L362 162 Z" fill="#c0392b"/><rect x="368" y="150" width="14" height="32" fill="#f4e3c3" stroke="#7a5230"/><path d="M366 152 L375 132 L384 152 Z" fill="#7a5230"/><rect x="390" y="164" width="24" height="18" fill="#f4e3c3" stroke="#7a5230"/><path d="M387 166 L402 152 L417 166 Z" fill="#c0392b"/>';
    s += '<path d="M120 178 h70 v8 h-70 Z" fill="#e7c86b"/><path d="M200 176 h60 v8 h-60 Z" fill="#d9b85a"/>';
    s += '<rect y="240" width="600" height="80" fill="#6fae5a"/><path d="M250 320 L300 240 L330 240 L420 320 Z" fill="#8c8c8c"/><path d="M335 320 L314 240" stroke="#fff" stroke-width="3" stroke-dasharray="12 10"/>';
    s += '<rect x="90" y="215" width="14" height="60" fill="#7a5230"/><circle cx="97" cy="205" r="34" fill="#3f8a3a"/><circle cx="520" cy="268" r="14" fill="#e75480"/><circle cx="540" cy="276" r="10" fill="#f1c40f"/>';
    if (labels) s += T(560, 40, 'arrière-plan', { s: 14, a: 'end', c: '#1a2b30' }) + T(560, 172, 'second plan', { s: 14, a: 'end' }) + T(580, 306, 'premier plan', { s: 14, a: 'end', c: '#fff' });
    return s + '</svg>';
  };
  const PLANS = { 'au premier plan': ['le grand arbre', 'la route', 'les fleurs'], 'au second plan': ['le village et son clocher', 'la rivière', 'les champs'], 'à l’arrière-plan': ['les montagnes enneigées'] };
  const planQ = () => sortQ('GR3', 'plan', PLANS, (it) => `Sur ce paysage, où se trouve ${it} ?`, (it, c) => `${cap(it)} se trouve ${c}. Le premier plan est le plus proche de nous, en bas de l’image ; l’arrière-plan est le plus loin, en haut.`, 'Ce qui est près de toi est en bas de l’image et paraît grand. Ce qui est loin est en haut et paraît petit.', { keepOrder: true, visual: () => paysage(false) });
  const NAT = { 'naturel': ['une rivière', 'une montagne', 'une falaise', 'un lac', 'une plage de sable', 'un volcan'], 'aménagé par l’être humain': ['un pont', 'une route', 'un champ cultivé', 'un barrage', 'un port', 'une voie ferrée', 'un village'] };
  const natQ = () => sortQ('GR3', 'nat', NAT, (it) => `Dans un paysage, ${it}, c’est un élément…`, (it, c) => `${cap(it)} : élément ${c}.`, 'Est-ce que ça existerait sans les êtres humains ?', { keepOrder: true });
  const GR3 = [
    ['Sur une photo de paysage, que trouve-t-on au premier plan ?', 'ce qui est le plus proche de nous', ['ce qui est le plus loin', 'le ciel', 'le titre de la photo'], 'Le premier plan est en bas de l’image : les objets y paraissent grands.'],
    ['Sur une photo de paysage, où se trouve l’arrière-plan ?', 'en haut, le plus loin', ['en bas, le plus près', 'au milieu, à gauche', 'dans la légende'], 'L’arrière-plan est ce qui est le plus éloigné : montagnes, horizon, ciel.'],
    ['Qu’est-ce qu’un paysage ?', 'ce que l’on voit d’un endroit, avec ses éléments naturels et humains', ['seulement la nature, sans maison', 'une carte du monde', 'un tableau de peintre uniquement'], 'Un paysage mélange souvent la nature (relief, eau, végétation) et ce que les humains ont construit.'],
    ['Comment s’appelle une photo prise d’un avion, juste au-dessus du sol ?', 'une vue aérienne verticale', ['un portrait', 'une vue de face', 'un croquis'], 'Vue d’en haut, elle ressemble à un plan. Prise de biais, on parle de vue aérienne oblique.'],
    ['Qu’est-ce qu’un croquis de paysage ?', 'un dessin simplifié avec une légende', ['une photo en couleur', 'un tableau célèbre', 'un texte qui décrit'], 'On ne garde que l’essentiel : les grandes zones, les routes, les villes, avec des couleurs expliquées dans la légende.'],
  ];
  A.GEN.GR3 = gen('GR3', GR3, [[3, planQ], [3, natQ]], 5);

  /* ===================== GT1 : le territoire français ===================== */
  const GT1 = [
    ['Qui dirige la commune ?', 'le maire', ['le préfet', 'le président de la République', 'le directeur d’école'], 'Le maire est élu par le conseil municipal, lui-même élu par les habitants.'],
    ['Combien la France compte-t-elle environ de communes ?', 'près de 35 000', ['environ 100', 'environ 1 000', 'plus d’un million'], 'C’est le pays d’Europe qui a le plus de communes ! Beaucoup sont de petits villages.'],
    ['Combien y a-t-il de départements en France ?', '101', ['13', '27', '1 000'], '96 en métropole et 5 en outre-mer. Chacun a un numéro : 75 pour Paris, 13 pour les Bouches-du-Rhône…'],
    ['Combien y a-t-il de régions en France métropolitaine ?', '13', ['101', '5', '27'], 'Depuis 2016, la métropole compte 13 régions. Avec les 5 régions d’outre-mer, cela fait 18.'],
    ['Quel ordre va du plus petit au plus grand ?', 'commune, département, région, pays', ['région, commune, pays, département', 'département, commune, région, pays', 'pays, région, commune, département'], 'Une commune fait partie d’un département, qui fait partie d’une région, qui fait partie de la France.'],
    ['Comment s’appelle la ville principale d’un département, où se trouve le préfet ?', 'la préfecture', ['la mairie', 'la capitale', 'la commune'], 'Lyon est la préfecture du Rhône, Bordeaux celle de la Gironde.'],
    ['Quand les départements ont-ils été créés ?', 'pendant la Révolution française, en 1790', ['au Moyen Âge', 'sous Louis XIV', 'en 2016'], 'On voulait qu’on puisse aller de n’importe quel point jusqu’au chef-lieu en une journée à cheval.'],
    ['Dans quelle région se trouve Paris ?', 'l’Île-de-France', ['la Bretagne', 'la Normandie', 'l’Occitanie'], 'Paris est la capitale de la France et le chef-lieu de la région Île-de-France.'],
    ['Combien d’habitants la France compte-t-elle environ ?', 'environ 68 millions', ['environ 6 millions', 'environ 680 millions', 'environ 1 milliard'], 'Avec les outre-mer, la France compte un peu plus de 68 millions d’habitants.'],
    ['Où vit la majorité des Français ?', 'en ville et autour des villes', ['à la montagne', 'dans des fermes isolées', 'sur des bateaux'], 'Environ 8 Français sur 10 vivent dans des villes ou dans leurs environs.'],
    ['Quel numéro de département désigne Paris ?', '75', ['01', '13', '69'], 'On le retrouve dans les codes postaux parisiens : 75001, 75015…'],
  ];
  A.GEN.GT1 = gen('GT1', GT1);

  /* ===================== GF4 : les outre-mer ===================== */
  const OCEAN = { 'l’océan Atlantique': ['la Guadeloupe', 'la Martinique', 'la Guyane', 'Saint-Pierre-et-Miquelon'], 'l’océan Indien': ['La Réunion', 'Mayotte'], 'l’océan Pacifique': ['la Polynésie française', 'la Nouvelle-Calédonie', 'Wallis-et-Futuna'] };
  const ocQ = () => sortQ('GF4', 'oc', OCEAN, (it) => `Près de quel océan se trouve ${it} ?`, (it, c) => `${cap(it)} se trouve dans ${c}${/Guadeloupe|Martinique/.test(it) ? ', dans la mer des Caraïbes (les Antilles)' : ''}.`, 'Antilles et Guyane : côté Amérique. La Réunion et Mayotte : près de l’Afrique. Polynésie et Nouvelle-Calédonie : très loin, dans le Pacifique.', { keepOrder: true });
  const GF4 = [
    ['Combien y a-t-il de départements et régions d’outre-mer ?', '5', ['13', '2', '101'], 'La Guadeloupe, la Martinique, la Guyane, La Réunion et Mayotte.'],
    ['Sur quel continent se trouve la Guyane ?', 'l’Amérique du Sud', ['l’Afrique', 'l’Europe', 'l’Océanie'], 'La Guyane est entre le Brésil et le Suriname. C’est le plus grand département français.'],
    ['Quelle forêt couvre presque toute la Guyane ?', 'la forêt amazonienne', ['la forêt de Brocéliande', 'la taïga', 'une forêt de sapins'], 'Une forêt tropicale très riche en animaux et en plantes.'],
    ['Que lance-t-on depuis Kourou, en Guyane ?', 'des fusées', ['des bateaux', 'des cerfs-volants', 'des trains'], 'Le centre spatial guyanais est proche de l’équateur : c’est idéal pour lancer des fusées comme Ariane.'],
    ['Dans quel océan se trouve La Réunion ?', 'l’océan Indien', ['l’océan Atlantique', 'l’océan Pacifique', 'l’océan Arctique'], 'L’île est à l’est de Madagascar.'],
    ['Quel volcan très actif se trouve à La Réunion ?', 'le Piton de la Fournaise', ['le Vésuve', 'l’Etna', 'le mont Blanc'], 'Il entre en éruption presque chaque année.'],
    ['Dans quelle mer se trouvent la Guadeloupe et la Martinique ?', 'la mer des Caraïbes (les Antilles)', ['la mer Méditerranée', 'la Manche', 'la mer du Nord'], 'Ce sont des îles des Antilles, entre l’Amérique du Nord et l’Amérique du Sud.'],
    ['Quel est le climat de la plupart des territoires d’outre-mer ?', 'tropical : chaud toute l’année', ['polaire : très froid', 'montagnard : neige toute l’année', 'continental : hivers très froids'], 'Il fait chaud toute l’année, avec une saison sèche et une saison des pluies, parfois des cyclones.'],
    ['Quel territoire français se trouve tout près du Canada ?', 'Saint-Pierre-et-Miquelon', ['Mayotte', 'La Réunion', 'la Polynésie française'], 'Ces petites îles de l’Atlantique Nord ont un climat froid, contrairement aux autres outre-mer.'],
    ['Pourquoi la France a-t-elle l’un des plus grands espaces maritimes du monde ?', 'grâce à ses territoires d’outre-mer dans tous les océans', ['parce que la France est une île', 'grâce à la Manche', 'parce qu’elle a beaucoup de bateaux'], 'Autour de chaque île, la France contrôle une zone de mer. C’est le 2e espace maritime du monde.'],
    ['Comment s’appelle l’île principale de la Polynésie française ?', 'Tahiti', ['la Corse', 'Madagascar', 'la Sicile'], 'Ses 118 îles sont dispersées sur une surface aussi grande que l’Europe.'],
  ];
  A.GEN.GF4 = gen('GF4', GF4, [[2, ocQ]]);

  /* ===================== GH2 : se loger, travailler, avoir des loisirs ===================== */
  const SECT = { 'l’agriculture et la pêche': ['un agriculteur', 'un éleveur', 'un pêcheur', 'une viticultrice', 'un maraîcher'], 'l’industrie': ['une ouvrière dans une usine de voitures', 'un soudeur sur un chantier naval', 'un ouvrier dans une usine de biscuits'], 'les services': ['une enseignante', 'un médecin', 'une vendeuse', 'un chauffeur de bus', 'une infirmière', 'un coiffeur'] };
  const sectQ = () => sortQ('GH2', 'sect', SECT, (it) => `Dans quel grand secteur travaille ${it} ?`, (it, c) => `${cap(it)} travaille dans ${c}. ${c === 'les services' ? 'Les services rendent un service aux personnes (soigner, enseigner, vendre, transporter) : c’est le secteur où travaillent la plupart des Français.' : c === 'l’industrie' ? 'L’industrie transforme des matières premières en objets, dans des usines.' : 'L’agriculture et la pêche produisent notre nourriture.'}`, 'Produit-il de la nourriture ? Fabrique-t-il des objets dans une usine ? Ou rend-il un service ?', { keepOrder: true });
  const GH2 = [
    ['Dans quel secteur travaillent la plupart des Français ?', 'les services', ['l’agriculture', 'l’industrie', 'la pêche'], 'Plus de 3 actifs sur 4 travaillent dans les services : commerce, santé, enseignement, transports…'],
    ['Comment s’appellent les communes qui entourent une grande ville ?', 'la banlieue', ['le centre-ville', 'la campagne isolée', 'la montagne'], 'La banlieue forme, avec la ville-centre, une agglomération.'],
    ['Comment s’appelle l’espace de maisons et de lotissements, entre la ville et la campagne ?', 'l’espace périurbain', ['le centre historique', 'la haute montagne', 'le littoral'], 'Beaucoup de familles s’y installent pour avoir une maison avec jardin, moins chère qu’en ville.'],
    ['Pourquoi beaucoup d’habitants du périurbain prennent-ils la voiture chaque jour ?', 'leur travail et les magasins sont souvent loin', ['ils aiment les embouteillages', 'il n’y a pas de routes', 'pour aller à la plage'], 'Ces allers-retours quotidiens entre la maison et le travail sont longs et polluants.'],
    ['Quel type de logement trouve-t-on surtout au centre des grandes villes ?', 'des immeubles d’appartements', ['des fermes', 'des châteaux forts', 'des cabanes'], 'Au centre, la place manque : on construit en hauteur.'],
    ['Quel pays reçoit le plus de touristes étrangers au monde ?', 'la France', ['l’Islande', 'le Luxembourg', 'le Groenland'], 'Environ 100 millions de touristes étrangers viennent chaque année en France : Paris, la mer, la montagne, les châteaux.'],
    ['Où les Français partent-ils le plus souvent en vacances l’été ?', 'au bord de la mer', ['dans les usines', 'au pôle Nord', 'dans les mines'], 'Le littoral attire des millions de vacanciers. Certaines stations balnéaires voient leur population multipliée par dix en été.'],
    ['Qu’est-ce qu’une station de ski ?', 'un lieu aménagé en montagne pour les sports d’hiver', ['une gare de trains', 'une usine de skis', 'un port de pêche'], 'Les Alpes françaises comptent parmi les plus grands domaines skiables du monde.'],
  ];
  A.GEN.GH2 = gen('GH2', GH2, [[3, sectQ]]);

  /* ===================== GH6 : se nourrir ===================== */
  const SAISON = { 'en été': ['la tomate', 'la cerise', 'la pêche', 'le melon', 'la courgette', 'l’abricot'], 'en hiver': ['le poireau', 'la clémentine', 'le chou', 'l’endive', 'la mâche'] };
  const saisonQ = () => sortQ('GH6', 'sais', SAISON, (it) => `En France, à quelle saison récolte-t-on ${it} ?`, (it, c) => `${cap(it)} pousse ${c}. Manger de saison et local évite de transporter les aliments de loin ou de les faire pousser sous des serres chauffées.`, 'Les fruits d’été aiment le soleil. Les légumes d’hiver supportent le froid.', { keepOrder: true });
  const GH6 = [
    ['Qu’est-ce qu’un circuit court ?', 'une vente avec au plus un intermédiaire entre le producteur et le client', ['un circuit de voitures', 'un produit importé de loin', 'une course à pied'], 'Au marché ou à la ferme, on achète directement au producteur.'],
    ['D’où viennent les bananes que l’on mange en France ?', 'de pays chauds : Antilles, Afrique, Amérique du Sud', ['de Bretagne', 'des Alpes', 'du Groenland'], 'Le bananier a besoin de chaleur toute l’année. Les bananes voyagent en bateau.'],
    ['Quel aliment ne peut pas pousser en France métropolitaine ?', 'le cacao', ['le blé', 'la pomme', 'la carotte'], 'Le cacaoyer pousse dans les pays tropicaux. Le café et le thé aussi viennent de loin.'],
    ['Quel est le premier pays agricole de l’Union européenne ?', 'la France', ['le Luxembourg', 'Malte', 'l’Irlande'], 'La France produit beaucoup de céréales, de vin, de lait, de viande et de fruits.'],
    ['Où cultive-t-on beaucoup de blé en France ?', 'dans les grandes plaines, comme la Beauce', ['en haute montagne', 'sur les plages', 'dans les centres-villes'], 'Les plaines du Bassin parisien sont plates et fertiles : idéales pour les céréales.'],
    ['Que veut dire « bio » sur un aliment ?', 'cultivé sans pesticides ni engrais chimiques de synthèse', ['fabriqué dans une usine', 'venu de très loin', 'plus sucré'], 'L’agriculture biologique respecte des règles pour protéger le sol, l’eau et les animaux.'],
    ['Combien de nourriture chaque Français jette-t-il environ par an à la maison ?', 'environ 30 kg', ['environ 30 g', 'environ 3 tonnes', 'rien du tout'], 'C’est le gaspillage alimentaire. Pour l’éviter : acheter juste ce qu’il faut et finir les restes.'],
    ['Où la plupart des Français font-ils leurs courses ?', 'dans les supermarchés et hypermarchés', ['directement à la ferme', 'au port de pêche', 'à la boulangerie seulement'], 'Ces grandes surfaces, souvent en périphérie des villes, vendent des produits venus du monde entier.'],
    ['Comment arrivent la plupart des aliments importés de très loin ?', 'en bateau, dans des conteneurs', ['à pied', 'à cheval', 'par Internet'], 'Les porte-conteneurs transportent d’énormes quantités de marchandises entre les continents.'],
  ];
  A.GEN.GH6 = gen('GH6', GH6, [[2, saisonQ]]);

  /* ===================== GH3 : se déplacer ===================== */
  const GH3 = [
    ['Quel moyen de transport les Français utilisent-ils le plus pour aller travailler ?', 'la voiture', ['l’avion', 'le bateau', 'le cheval'], 'Environ 7 actifs sur 10 vont travailler en voiture, surtout hors des grandes villes.'],
    ['Que veut dire TGV ?', 'train à grande vitesse', ['très grand vélo', 'transport gratuit des voyageurs', 'train de grandes vacances'], 'Le premier TGV a relié Paris à Lyon en 1981. Il roule jusqu’à 320 km/h.'],
    ['Pourquoi les autoroutes et les lignes de TGV forment-elles une étoile sur la carte de France ?', 'elles partent presque toutes de Paris', ['pour faire joli', 'parce que la France est ronde', 'à cause des montagnes'], 'Paris est le centre du réseau. Aller d’une ville de province à une autre est parfois plus long.'],
    ['Quel est le plus grand aéroport de France ?', 'Paris-Charles-de-Gaulle (Roissy)', ['l’aéroport de Brest', 'l’aéroport de Kourou', 'l’aéroport d’Ajaccio'], 'Des dizaines de millions de passagers y passent chaque année.'],
    ['Quel tunnel relie la France au Royaume-Uni ?', 'le tunnel sous la Manche', ['le tunnel du Mont-Blanc', 'le tunnel de la Méditerranée', 'le tunnel des Alpes'], 'Ouvert en 1994, il fait environ 50 km, dont près de 40 sous la mer.'],
    ['Quels moyens de transport polluent le moins ?', 'la marche et le vélo', ['l’avion', 'la voiture', 'le paquebot'], 'On parle de mobilités douces. Après eux viennent le train, le tram et le bus.'],
    ['Que transportent surtout les grands porte-conteneurs ?', 'des marchandises', ['des touristes', 'des voitures de course seulement', 'du courrier'], 'Plus des trois quarts des marchandises échangées dans le monde voyagent par la mer.'],
    ['Quel est le premier port de commerce de France ?', 'Marseille', ['Paris', 'Lyon', 'Strasbourg'], 'Le port de Marseille-Fos, sur la Méditerranée. Le Havre est le premier port pour les conteneurs.'],
    ['Pourquoi construit-on des pistes cyclables et des tramways dans les villes ?', 'pour réduire la pollution et les embouteillages', ['pour décorer les rues', 'pour interdire de marcher', 'pour les touristes seulement'], 'Moins de voitures en ville, c’est moins de bruit et un air plus pur.'],
    ['Que permet l’avion par rapport au train ?', 'aller très loin, rapidement, même au-dessus des océans', ['polluer moins', 'transporter plus de marchandises lourdes', 'voyager gratuitement'], 'Mais l’avion est le moyen de transport qui rejette le plus de CO2 par voyageur.'],
  ];
  A.GEN.GH3 = gen('GH3', GH3);

  /* ===================== GH4 : Internet ===================== */
  const GH4 = [
    ['Par où passent la plupart des messages envoyés sur Internet entre les continents ?', 'par des câbles sous-marins', ['par des pigeons voyageurs', 'par la poste', 'par les nuages'], 'Des centaines de câbles posés au fond des océans transportent presque toutes les données entre les continents.'],
    ['Qu’est-ce qu’un « data center » ?', 'un bâtiment rempli d’ordinateurs qui stockent les données d’Internet', ['un centre de loisirs', 'une bibliothèque de papier', 'un magasin d’ordinateurs'], 'Vidéos, photos, messages : tout est stocké sur des serveurs, dans ces immenses bâtiments.'],
    ['Internet consomme-t-il de l’énergie ?', 'oui, beaucoup : serveurs, câbles et appareils ont besoin d’électricité', ['non, c’est gratuit pour la planète', 'seulement la nuit', 'seulement pour les jeux'], 'Les data centers doivent aussi être refroidis en permanence.'],
    ['Qu’est-ce qu’une « zone blanche » ?', 'un endroit où l’on ne capte pas Internet ou le téléphone', ['une zone couverte de neige', 'une zone sans voiture', 'un parking'], 'Il en reste dans certaines zones de montagne ou de campagne isolées.'],
    ['Tout le monde a-t-il accès à Internet dans le monde ?', 'non, environ un tiers de l’humanité n’y a pas accès', ['oui, tout le monde', 'non, seulement les Français', 'seulement les enfants'], 'L’accès est très inégal : il est beaucoup plus difficile dans les pays pauvres et les campagnes isolées.'],
    ['Quel câble permet un Internet très rapide jusqu’aux maisons ?', 'la fibre optique', ['la corde à linge', 'le fil de laine', 'le câble de vélo'], 'La lumière y voyage dans un fil de verre très fin, à très grande vitesse.'],
    ['Comment Internet peut-il arriver dans un endroit très isolé, loin des câbles ?', 'par satellite', ['par bateau', 'par la radio FM', 'par le téléphone fixe uniquement'], 'Une antenne reçoit le signal d’un satellite tournant autour de la Terre.'],
    ['Combien de temps met un message pour aller de France au Japon sur Internet ?', 'moins d’une seconde', ['une semaine', 'un mois', 'une journée'], 'Les signaux voyagent presque à la vitesse de la lumière.'],
  ];
  A.GEN.GH4 = gen('GH4', GH4);

  /* ===================== GH5 : mieux habiter ===================== */
  const ENER = { 'renouvelable': ['le soleil (solaire)', 'le vent (éolien)', 'l’eau des barrages (hydraulique)', 'la chaleur de la Terre (géothermie)'], 'non renouvelable': ['le pétrole', 'le charbon', 'le gaz naturel'] };
  const enerQ = () => sortQ('GH5', 'en', ENER, (it) => `Cette source d’énergie est-elle renouvelable ? ${cap(it)}`, (it, c) => (c === 'renouvelable' ? `${cap(it)} : énergie renouvelable, elle ne s’épuise pas.` : `${cap(it)} : énergie non renouvelable. Elle a mis des millions d’années à se former et s’épuisera ; en brûlant, elle réchauffe le climat.`), 'Une énergie renouvelable se refait sans cesse, comme le soleil ou le vent.', { keepOrder: true });
  const GH5 = [
    ['Que veut dire « développement durable » ?', 'répondre à nos besoins sans abîmer la planète pour les générations futures', ['construire le plus vite possible', 'utiliser toutes les ressources tout de suite', 'ne plus rien construire du tout'], 'On pense à l’environnement, mais aussi à la vie des habitants et à l’économie.'],
    ['Dans quel bac met-on les bouteilles et les pots en verre ?', 'dans le conteneur à verre', ['dans la poubelle des ordures', 'dans le compost', 'dans la nature'], 'Le verre se recycle à l’infini : une bouteille peut redevenir une bouteille.'],
    ['Que met-on dans un composteur ?', 'les épluchures et les restes de fruits et légumes', ['les piles', 'les bouteilles en plastique', 'les canettes'], 'Les déchets se transforment en terre fertile pour le jardin.'],
    ['Qu’est-ce qu’un écoquartier ?', 'un quartier conçu pour respecter l’environnement', ['un quartier sans habitants', 'une usine', 'un parking géant'], 'Maisons bien isolées, panneaux solaires, espaces verts, pistes cyclables, tri des déchets.'],
    ['Pourquoi planter des arbres en ville ?', 'pour rafraîchir l’air, faire de l’ombre et accueillir des animaux', ['pour gêner les voitures', 'pour cacher les maisons', 'pour faire du bruit'], 'Les arbres font baisser la température en été et abritent oiseaux et insectes.'],
    ['Quelle est la meilleure façon de réduire nos déchets ?', 'en produire moins dès le départ', ['tout brûler', 'tout jeter dans la rivière', 'acheter plus d’emballages'], 'Réduire, réutiliser, puis recycler : dans cet ordre.'],
    ['Pourquoi bien isoler une maison ?', 'pour avoir moins besoin de chauffer et consommer moins d’énergie', ['pour qu’elle soit plus lourde', 'pour ne plus voir les voisins', 'pour qu’elle soit plus haute'], 'Une maison bien isolée garde la chaleur en hiver et la fraîcheur en été.'],
    ['Quel gaz, rejeté en brûlant du pétrole ou du charbon, réchauffe le climat ?', 'le dioxyde de carbone (CO2)', ['l’oxygène', 'l’hélium', 'la vapeur de parfum'], 'Avec d’autres gaz à effet de serre, il retient la chaleur autour de la Terre.'],
  ];
  A.GEN.GH5 = gen('GH5', GH5, [[2, enerQ]]);

  /* ===================== GM2 : eau douce et inégalités ===================== */
  const GM2 = [
    ['Quelle part de l’eau de la Terre est de l’eau douce ?', 'environ 3 %', ['environ 50 %', 'environ 97 %', 'toute l’eau'], 'Presque toute l’eau est salée, dans les océans. Et la plupart de l’eau douce est gelée dans les glaciers !'],
    ['À quoi sert surtout l’eau douce dans le monde ?', 'à l’agriculture, pour arroser les cultures', ['à remplir les piscines', 'à laver les voitures', 'aux jeux d’eau'], 'Environ 70 % de l’eau douce utilisée dans le monde sert à irriguer les champs.'],
    ['Combien de personnes dans le monde n’ont pas d’eau potable sûre chez elles ?', 'plus de 2 milliards', ['personne', 'une centaine', 'environ 10 000'], 'Beaucoup d’enfants, surtout des filles, marchent longtemps chaque jour pour aller chercher de l’eau.'],
    ['Combien d’êtres humains vivent sur Terre ?', 'environ 8 milliards', ['environ 8 millions', 'environ 800 000', 'environ 80 milliards'], 'La population mondiale a dépassé 8 milliards en 2022.'],
    ['Quel est le continent le plus peuplé ?', 'l’Asie', ['l’Europe', 'l’Océanie', 'l’Antarctique'], 'Près de 6 humains sur 10 vivent en Asie.'],
    ['Quel est le pays le plus peuplé du monde ?', 'l’Inde', ['la France', 'le Canada', 'l’Australie'], 'L’Inde a dépassé la Chine en 2023 : chacun compte plus de 1,4 milliard d’habitants.'],
    ['Combien d’enfants dans le monde ne vont pas à l’école ?', 'environ 250 millions', ['aucun', 'environ 250', 'environ 2 500'], 'Pauvreté, guerre, travail, éloignement : beaucoup d’enfants n’ont pas cette chance.'],
    ['Qu’est-ce qu’un bidonville ?', 'un quartier d’habitations précaires, souvent sans eau ni électricité', ['un quartier de luxe', 'une ville au bord de l’eau', 'un parc d’attractions'], 'Environ un milliard de personnes vivent dans des bidonvilles, autour des grandes villes des pays pauvres.'],
    ['Que veut dire « eau potable » ?', 'une eau que l’on peut boire sans danger', ['une eau salée', 'une eau gelée', 'une eau de pluie sale'], 'En France, l’eau du robinet est contrôlée et potable.'],
    ['Que peut-on faire pour économiser l’eau ?', 'prendre une douche plutôt qu’un bain, fermer le robinet', ['laisser couler l’eau', 'arroser à midi en plein soleil', 'remplir la piscine chaque jour'], 'Une douche courte utilise 2 à 4 fois moins d’eau qu’un bain.'],
  ];
  A.GEN.GM2 = gen('GM2', GM2);

  /* ===================== GE2 : l’Union européenne ===================== */
  const MAP_EU = ['Suède', 'Espagne', 'Roumanie', 'Portugal', 'Pologne', 'Pays-Bas', 'Italie', 'Irlande', 'Hongrie', 'Grèce', 'Allemagne', 'France', 'Finlande', 'Danemark', 'Tchéquie', 'Croatie', 'Bulgarie', 'Belgique', 'Autriche'];
  const MAP_NO = ['Royaume-Uni', 'Ukraine', 'Suisse', 'Norvège', 'Islande'];
  const NO_WHY = { 'Royaume-Uni': 'Il a quitté l’Union européenne en 2020 : c’est le Brexit.', Ukraine: 'L’Ukraine est candidate pour entrer dans l’Union européenne, mais n’en fait pas encore partie.', Suisse: 'La Suisse travaille beaucoup avec l’Union, mais n’en fait pas partie.', 'Norvège': 'Les Norvégiens ont refusé deux fois d’entrer dans l’Union européenne.', Islande: 'L’Islande n’est pas membre de l’Union européenne.' };
  const ARTC = { 'Royaume-Uni': 'le ', Portugal: 'le ', Danemark: 'le ', 'Pays-Bas': 'les ' };
  const artC = (c) => (ARTC[c] || (/^[AEIOUÉ]/.test(c) ? 'l’' : 'la ')) + c;
  const euMapQ = () => {
    const inEU = A.chance(0.55);
    const c = pick(inEU ? MAP_EU : MAP_NO);
    const nm = artC(c);
    const q = qcm('GE2', 'map' + c, `Ce pays en couleur, ${nm}, fait-il partie de l’Union européenne ?`, inEU ? 'oui' : 'non', ['oui', 'non'], inEU ? `Oui, ${nm} fait partie des 27 pays de l’Union européenne.` : `Non. ${NO_WHY[c]}`, 'Regarde la carte de la leçon et pense au Brexit, à la Suisse et à la Norvège.', { n: 2, keepOrder: ['oui', 'non'] });
    q.visual = A.geoMap ? A.geoMap('europe', { hl: c }) : '';
    return q;
  };
  const notEU = () => { const c = pick(MAP_NO); return qcm('GE2', 'no' + c, 'Lequel de ces pays ne fait pas partie de l’Union européenne ?', c, shuffle(MAP_EU).slice(0, 5), NO_WHY[c], 'Pense au Brexit, à la Suisse et à la Norvège.'); };
  const GE2 = [
    ['Combien de pays font partie de l’Union européenne ?', '27', ['12', '50', '101'], 'Depuis le départ du Royaume-Uni en 2020, l’Union compte 27 pays.'],
    ['Comment est le drapeau européen ?', '12 étoiles jaunes en cercle sur fond bleu', ['27 étoiles blanches sur fond rouge', 'bleu, blanc, rouge', 'une étoile jaune sur fond vert'], 'Les 12 étoiles ne représentent pas les pays : le chiffre 12 symbolise la perfection et l’unité.'],
    ['Quelle est la monnaie de nombreux pays de l’Union européenne ?', 'l’euro', ['le franc', 'le dollar', 'la livre'], 'L’euro est utilisé par 21 pays de l’Union. Les pièces ont une face commune et une face propre à chaque pays.'],
    ['Dans quelle ville française siège le Parlement européen ?', 'Strasbourg', ['Marseille', 'Lille', 'Bordeaux'], 'Les députés européens se réunissent à Strasbourg, mais aussi à Bruxelles.'],
    ['Dans quelle ville se trouve la Commission européenne ?', 'Bruxelles', ['Paris', 'Rome', 'Berlin'], 'Bruxelles, capitale de la Belgique, est souvent appelée la capitale de l’Europe.'],
    ['Quel pays a quitté l’Union européenne en 2020 ?', 'le Royaume-Uni', ['la France', 'l’Allemagne', 'l’Espagne'], 'On a appelé ce départ le Brexit.'],
    ['Combien de pays ont fondé la Communauté européenne en 1957 ?', '6', ['27', '2', '12'], 'France, Allemagne (de l’Ouest), Italie, Belgique, Pays-Bas et Luxembourg, par le traité de Rome.'],
    ['Pourquoi les pays européens se sont-ils unis après 1945 ?', 'pour garder la paix après deux guerres mondiales', ['pour former une seule équipe de football', 'pour parler une seule langue', 'pour supprimer les pays'], 'Les anciens ennemis, comme la France et l’Allemagne, ont choisi de travailler ensemble.'],
    ['Quel est l’hymne européen ?', 'l’Ode à la joie, de Beethoven', ['La Marseillaise', 'Frère Jacques', 'Joyeux anniversaire'], 'C’est une musique sans paroles officielles, pour ne favoriser aucune langue.'],
    ['Que permet l’espace Schengen ?', 'voyager entre de nombreux pays européens sans contrôle à la frontière', ['ne plus payer de pain', 'parler toutes les langues', 'voter dans tous les pays'], 'On peut aller de France en Allemagne ou en Espagne sans passeport à la frontière.'],
    ['Quelle est la devise de l’Union européenne ?', 'Unie dans la diversité', ['Liberté, Égalité, Fraternité', 'Un pour tous, tous pour un', 'Toujours plus loin'], 'Les pays gardent leurs langues et leurs cultures tout en travaillant ensemble.'],
  ];
  A.GEN.GE2 = gen('GE2', GE2, [[2.5, euMapQ], [1, notEU]]);

  /* ===================== Leçons ===================== */
  L('GR3',
    [H('Que vois-tu ?', 'Un paysage, c’est tout ce que tu vois d’un seul coup d’œil. Mais comment le décrire avec précision ?'), H('Près ou loin ?', 'Sur une photo, un petit arbre peut cacher une grande montagne. Tout dépend du plan où il se trouve !')],
    [
      V('Les trois plans', 'Le premier plan est le plus proche (en bas), le second plan au milieu, l’arrière-plan le plus loin (en haut).', () => paysage(true)),
      H('Naturel ou aménagé ?', 'Certains éléments sont naturels : relief, rivières, végétation sauvage. D’autres sont aménagés par les êtres humains : routes, ponts, maisons, champs cultivés, barrages.'),
      H('Photos et croquis', 'Une photo peut être prise du sol, d’avion (vue aérienne oblique ou verticale). Un croquis simplifie le paysage avec des couleurs expliquées dans une légende.'),
    ],
    H('Pour aller plus loin', 'Les géographes comparent des photos d’un même lieu prises à 50 ou 100 ans d’écart : on voit les villes grandir, les forêts reculer ou repousser, les côtes changer.')
  );
  L('GT1',
    [H('Mon adresse', 'Une rue, une commune, un code postal… Ton adresse dit dans quelle commune, quel département et quelle région tu vis.'), H('Le numéro de la plaque', 'Sur les plaques d’immatriculation, on voit souvent un numéro de département. Pourquoi ?')],
    [
      H('La commune', 'C’est la plus petite division. Elle est dirigée par le maire et le conseil municipal. La France compte près de 35 000 communes.'),
      H('Le département', 'La France compte 101 départements, créés en 1790. Chacun a un numéro et une préfecture, la ville où se trouve le préfet, qui représente l’État.'),
      H('La région', 'Les départements sont regroupés en régions : 13 en métropole, 5 en outre-mer. Paris est la capitale de la France et se trouve en Île-de-France.'),
    ],
    H('Pour aller plus loin', 'Certaines communes n’ont plus aucun habitant : ce sont les villages détruits pendant la bataille de Verdun, en 1916. Ils ont quand même un maire, pour garder leur mémoire.')
  );
  L('GF4',
    [H('La France sous les tropiques', 'Une partie de la France est au soleil toute l’année, avec des plages de sable blanc, des volcans et une forêt tropicale. Où ?'), H('Partout sur la planète', 'Quand il est midi à Paris, il est minuit en Nouvelle-Calédonie. La France est présente sur tous les océans !')],
    [
      H('Les 5 départements et régions d’outre-mer', 'La Guadeloupe et la Martinique (Antilles), la Guyane (Amérique du Sud), La Réunion et Mayotte (océan Indien). Leurs habitants sont des Français comme les autres.'),
      H('Les autres territoires', 'La Polynésie française, la Nouvelle-Calédonie, Wallis-et-Futuna (océan Pacifique), Saint-Pierre-et-Miquelon (près du Canada), Saint-Martin et Saint-Barthélemy (Antilles).'),
      H('Des atouts', 'Climat tropical, forêt amazonienne en Guyane, volcan à La Réunion, centre spatial à Kourou, et le 2e espace maritime du monde grâce aux îles dispersées dans tous les océans.'),
    ],
    H('Pour aller plus loin', 'La plus longue frontière terrestre de la France n’est pas avec l’Espagne ou la Belgique : c’est celle de la Guyane avec le Brésil, environ 730 km !')
  );
  L('GH2',
    [H('Maison ou appartement ?', 'Au centre des villes, on vit en appartement. Autour, dans des maisons avec jardin. Pourquoi ?'), H('Que fait-on toute la journée ?', 'Agriculteur, ouvrière, infirmier, vendeuse : les métiers se rangent en trois grands secteurs.')],
    [
      H('Se loger', 'Centre-ville : immeubles. Banlieue : communes autour de la ville. Périurbain : maisons et lotissements entre ville et campagne, d’où l’on fait souvent de longs trajets en voiture.'),
      H('Travailler', 'Trois secteurs : l’agriculture et la pêche (produire la nourriture), l’industrie (fabriquer dans des usines), les services (soigner, enseigner, vendre, transporter). Plus de 3 Français sur 4 travaillent dans les services.'),
      H('Les loisirs', 'Mer, montagne, campagne, villes historiques : la France est le pays qui reçoit le plus de touristes au monde. Le tourisme fait vivre de nombreuses régions.'),
    ],
    H('Pour aller plus loin', 'Il y a 200 ans, la plupart des Français étaient paysans. Aujourd’hui, moins de 2 actifs sur 100 sont agriculteurs, mais ils produisent beaucoup plus, grâce aux machines.')
  );
  L('GH6',
    [H('Le voyage de ton petit-déjeuner', 'Le lait vient peut-être d’une ferme voisine, mais le cacao a traversé l’océan. D’où vient ce que tu manges ?'), H('Des fraises en hiver ?', 'On en trouve au supermarché… mais d’où viennent-elles, et comment ont-elles poussé ?')],
    [
      H('Produire', 'La France est le premier pays agricole de l’Union européenne : céréales dans les plaines (la Beauce), élevage, vignes, fruits et légumes. Certains produits viennent de pays chauds : cacao, café, bananes.'),
      H('Acheter', 'La plupart des courses se font en supermarché. On peut aussi acheter en circuit court, au marché ou à la ferme, directement au producteur.'),
      H('Mieux se nourrir', 'Manger de saison et local, choisir des produits bio, éviter le gaspillage : chaque Français jette environ 30 kg de nourriture par an.'),
    ],
    H('Pour aller plus loin', 'Le marché de Rungis, près de Paris, est le plus grand marché de produits frais du monde : il est plus grand que la principauté de Monaco !')
  );
  L('GH3',
    [H('Le trajet du matin', 'Voiture, bus, vélo, à pied : comment vas-tu à l’école ? Et tes parents au travail ?'), H('Le monde à portée de main', 'En 1900, aller de Paris à New York prenait une semaine en bateau. Aujourd’hui, 8 heures d’avion.')],
    [
      H('En France', 'Routes, autoroutes et lignes de TGV forment une étoile autour de Paris. Le TGV relie les grandes villes à plus de 300 km/h. La voiture reste le moyen le plus utilisé.'),
      H('Dans le monde', 'Les avions transportent les voyageurs loin et vite (aéroport de Roissy). Les porte-conteneurs transportent les marchandises sur les océans (port de Marseille). Le tunnel sous la Manche relie la France au Royaume-Uni.'),
      H('Se déplacer autrement', 'Transports polluants et embouteillages posent problème. Les villes développent tramways, pistes cyclables et transports en commun : ce sont les mobilités douces.'),
    ],
    H('Pour aller plus loin', 'Le plus grand porte-conteneurs du monde mesure environ 400 mètres de long, plus que la tour Eiffel couchée, et transporte plus de 24 000 conteneurs !')
  );
  L('GH4',
    [H('Un message à l’autre bout du monde', 'Tu envoies une photo à ta cousine au Canada. Elle la reçoit en moins d’une seconde. Par où est-elle passée ?'), H('Le nuage… qui n’en est pas un', 'On dit que nos photos sont « dans le cloud ». En réalité, elles sont dans des ordinateurs bien réels !')],
    [
      H('Les réseaux', 'Internet relie des milliards d’appareils grâce à des câbles (fibre optique), des antennes, des satellites et surtout des câbles sous-marins posés au fond des océans.'),
      H('Les data centers', 'Les données sont stockées dans d’immenses bâtiments remplis de serveurs. Ils consomment beaucoup d’électricité et doivent être refroidis.'),
      H('Des inégalités', 'Environ un tiers de l’humanité n’a pas accès à Internet. En France aussi, quelques zones blanches ne captent pas bien.'),
    ],
    H('Pour aller plus loin', 'Au fond des océans, des requins ont déjà mordu des câbles Internet ! Ils sont maintenant protégés par des gaines renforcées.')
  );
  L('GH5',
    [H('La ville de demain', 'Des toits couverts de plantes, des panneaux solaires, des vélos partout : à quoi ressemblera ta ville plus tard ?'), H('Trier, c’est utile ?', 'Une bouteille en verre bien triée peut redevenir une bouteille… à l’infini !')],
    [
      H('Le développement durable', 'Répondre à nos besoins (se loger, se déplacer, se nourrir) sans abîmer la planète pour ceux qui vivront après nous.'),
      H('Les énergies', 'Renouvelables : soleil, vent, eau, chaleur de la Terre. Non renouvelables : pétrole, charbon, gaz, qui réchauffent le climat en brûlant (CO2).'),
      H('Mieux habiter', 'Réduire, réutiliser, recycler les déchets ; composter ; isoler les maisons ; planter des arbres ; construire des écoquartiers.'),
    ],
    H('Pour aller plus loin', 'Avec 27 bouteilles en plastique recyclées, on peut fabriquer un pull en laine polaire !')
  );
  L('GM2',
    [H('La planète bleue… mais assoiffée', 'La Terre est couverte d’eau. Pourtant, des milliards de personnes manquent d’eau potable. Comment est-ce possible ?'), H('8 milliards de voisins', 'Nous sommes 8 milliards sur Terre, mais nous ne vivons pas tous de la même façon.')],
    [
      H('L’eau douce', 'Seulement 3 % de l’eau de la Terre est douce, et la plupart est gelée. Elle sert surtout à l’agriculture. Plus de 2 milliards de personnes n’ont pas d’eau potable sûre chez elles.'),
      H('La population', 'Environ 8 milliards d’humains. L’Asie est le continent le plus peuplé, l’Inde le pays le plus peuplé.'),
      H('Des inégalités', 'Certains vivent dans le confort, d’autres dans des bidonvilles, sans eau ni électricité. Environ 250 millions d’enfants ne vont pas à l’école.'),
    ],
    H('Pour aller plus loin', 'Un Français utilise environ 150 litres d’eau par jour à la maison. Dans certains pays, une famille entière doit vivre avec 20 litres.')
  );
  L('GE2',
    [H('Plus jamais la guerre', 'Après deux guerres mondiales, des pays européens décident de s’unir. Comment des ennemis deviennent-ils partenaires ?'), H('Un drapeau, une monnaie', 'Le drapeau bleu aux étoiles jaunes flotte à côté du drapeau français sur les mairies. Que représente-t-il ?')],
    [
      V('La carte', 'L’Union européenne réunit 27 pays. Ici, quelques pays d’Europe ; la Suisse, la Norvège, le Royaume-Uni, l’Islande et l’Ukraine n’en font pas partie.', () => (A.geoMap ? A.geoMap('europe', { labels: ['France', 'Allemagne', 'Espagne', 'Italie', 'Royaume-Uni', 'Suisse', 'Norvège'] }) : '')),
      H('L’histoire', 'En 1957, six pays fondent la Communauté européenne par le traité de Rome. Elle s’agrandit peu à peu. En 2020, le Royaume-Uni la quitte (le Brexit).'),
      H('Les symboles et les institutions', 'Drapeau à 12 étoiles, hymne (l’Ode à la joie), devise (Unie dans la diversité), monnaie (l’euro, dans 21 pays). Le Parlement siège à Strasbourg et Bruxelles, la Commission à Bruxelles.'),
    ],
    H('Pour aller plus loin', 'Le 9 mai est la Journée de l’Europe. Elle rappelle le discours de Robert Schuman, ministre français, qui a proposé en 1950 d’unir la France et l’Allemagne.')
  );
})(typeof window !== 'undefined' ? window : globalThis);
