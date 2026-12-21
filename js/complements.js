/* Compléments du programme (CE2 au CM2) pour l'EMC, les sciences, la musique, les arts et le sport : premiers secours, conflits, justice, engagement ; reproduction, fossiles, lumière, mouvement, robots, ordinateur, biodiversité ; silences et mesures, musiques du monde, chansons ; perspective, affiches, photo et animation, frise des arts ; hockey et baseball, judo, gymnastique, cyclisme, grands champions. */
(function (g) {
  const A = g.A;
  const { R, pick, shuffle } = A;
  const { qcm, pickFact, trueFalse, sortQ, num, mix, L, H, V, T, fp } = A.MAT;
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  const addTo = (id, list, upcoming) => {
    const sub = A.subject(id);
    for (const n of list) if (!sub.notions.some((m) => m.code === n.code)) sub.notions.push({ prereq: [], ...n });
    Object.assign(sub.upcoming, upcoming);
  };
  const gen = (code, facts, extra = [], easy = 7) => ({
    main: (tier) => mix([[4, () => pickFact(code, 'f', tier <= 1 ? facts.slice(0, easy) : facts)], ...extra.map(([w, f]) => [w, () => f(tier)])]),
    defi: () => mix([[3, () => pickFact(code, 'f', facts.slice(Math.max(0, easy - 3)))], ...extra.map(([w, f]) => [w, () => f(3)])]),
  });
  const st = (p, c) => ((p.notions || {})[c] || {}).stars || 0;
  A.BADGES_EXTRA = (A.BADGES_EXTRA || []).concat([
    { id: 'secouriste', name: 'Petit secouriste', desc: 'Les gestes de premiers secours à 3 étoiles', test: (p) => st(p, 'MC10') >= 3 },
    { id: 'programmeur', name: 'Programmeur', desc: 'Robots et ordinateurs réussis', test: (p) => st(p, 'ST14') >= 1 && st(p, 'ST15') >= 1 },
  ]);
  // Ordre chronologique : [texte, année]
  const orderQ = (code, evs, tier) => {
    let ev;
    for (let k = 0; k < 40; k++) { ev = shuffle(evs).slice(0, tier <= 1 ? 3 : 4); const ys = ev.map((e) => e[1]).sort((a, b) => a - b); if (ys.every((y, i) => !i || y - ys[i - 1] >= 50)) break; }
    const recent = A.chance(0.4);
    const good = ev.reduce((a, b) => ((recent ? b[1] > a[1] : b[1] < a[1]) ? b : a));
    const choices = shuffle(ev.map((e) => e[0]));
    const yr = (y) => (y < 0 ? `vers ${-y} av. J.-C.` : y < 1000 ? `vers ${y}` : String(y));
    return { form: 'qcm', fp: fp(code, 'ordre', recent, ev.map((e) => e[0]).sort().join()), text: recent ? 'Quelle œuvre est la plus récente ?' : 'Quelle œuvre est la plus ancienne ?', choices, answer: choices.indexOf(good[0]), solution: 'Dans l’ordre : ' + ev.slice().sort((a, b) => a[1] - b[1]).map((e) => `${e[0]} (${yr(e[1])})`).join(', ') + '.', hint: 'Pense à la frise de la leçon : de la Préhistoire à aujourd’hui.' };
  };

  /* =============================== EMC =============================== */
  addTo('emc', [
    { code: 'MC9', domain: 'R', title: 'Gérer un conflit sans violence', short: 'Gérer un conflit', level: 'CE2' },
    { code: 'MC10', domain: 'R', title: 'Porter secours : protéger, alerter, secourir', short: 'Premiers secours', level: 'CM1' },
    { code: 'MC11', domain: 'C', title: 'La justice et les tribunaux', short: 'La justice', level: 'CM2' },
    { code: 'MC12', domain: 'C', title: 'S’engager : associations, bénévoles, délégués', short: 'S’engager', level: 'CM2' },
  ], { R: [], V: [], C: [] });
  const MC9 = [
    ['Un camarade te bouscule exprès. Que faire en premier ?', 'te calmer, respirer, avant de répondre', ['le pousser plus fort', 'l’insulter', 'casser son crayon'], 'Quand on est en colère, on dit et on fait des choses que l’on regrette. Se calmer d’abord, c’est se donner une chance de régler le problème.'],
    ['Qu’est-ce qu’un « message clair » ?', 'dire calmement ce qui s’est passé, ce que je ressens, et ce que je demande', ['crier très fort pour être entendu', 'écrire un mot méchant', 'ne plus jamais parler à l’autre'], 'Par exemple : « Quand tu as pris mon ballon, je me suis senti triste. Je voudrais que tu me le rendes. »'],
    ['Lequel de ces messages est un « message clair » ?', '« Quand tu te moques de moi, je suis triste. Arrête, s’il te plaît. »', ['« T’es nul, laisse-moi ! »', '« Je vais le dire à tout le monde ! »', '« Tu vas voir à la récré ! »'], 'Il commence par « je », dit ce que l’on ressent, sans insulter, et fait une demande.'],
    ['Que fait un élève médiateur ?', 'il aide deux camarades à trouver ensemble une solution', ['il punit celui qui a tort', 'il choisit un gagnant', 'il se bat à la place des autres'], 'Le médiateur ne juge pas : il écoute chacun et aide à trouver un accord.'],
    ['Si le conflit ne se règle pas ou devient dangereux, que faire ?', 'demander de l’aide à un adulte', ['se venger plus tard', 'garder tout pour soi', 'demander à des copains de frapper'], 'Les adultes de l’école sont là pour aider et protéger. Demander de l’aide n’est pas « rapporter ».'],
    ['Pourquoi est-il important d’écouter l’autre pendant un conflit ?', 'pour comprendre son point de vue', ['pour préparer une insulte', 'pour gagner du temps', 'ce n’est pas important'], 'Souvent, un conflit vient d’un malentendu. En écoutant, on découvre ce que l’autre a ressenti.'],
    ['Quelle est une bonne fin pour un conflit ?', 'une solution qui convient aux deux', ['un gagnant et un perdant', 'une bagarre', 'ne plus jamais se parler'], 'On dit « gagnant-gagnant » : chacun repart content.'],
  ];
  const RESP = { 'Je reste calme.': 'bonne', 'Je respire profondément.': 'bonne', 'J’explique ce que je ressens.': 'bonne', 'Je demande de l’aide à un adulte.': 'bonne', 'Je donne un coup.': 'mauvaise', 'J’insulte.': 'mauvaise', 'Je me venge plus tard.': 'mauvaise', 'Je casse ses affaires.': 'mauvaise' };
  const respQ = () => { const k = pick(Object.keys(RESP)); return qcm('MC9', 'r' + k, `Pendant un conflit : « ${k} » Est-ce une bonne ou une mauvaise réaction ?`, RESP[k] === 'bonne' ? 'une bonne réaction' : 'une mauvaise réaction', ['une bonne réaction', 'une mauvaise réaction'], RESP[k] === 'bonne' ? 'Cette réaction aide à régler le conflit sans violence.' : 'La violence (coups, insultes, vengeance) aggrave toujours le conflit.', 'La violence ne règle jamais un problème : elle en crée d’autres.', { n: 2, keepOrder: ['une bonne réaction', 'une mauvaise réaction'] }); };
  A.GEN.MC9 = gen('MC9', MC9, [[2, respQ]]);

  const NUMS = { '15': 'le SAMU (urgence médicale)', '18': 'les pompiers', '17': 'la police ou la gendarmerie', '112': 'le numéro d’urgence européen', '114': 'les urgences par SMS (personnes sourdes ou malentendantes)', '119': 'Allô Enfance en danger' };
  const numQ = (tier) => { const keys = tier <= 1 ? ['15', '18', '17', '112'] : Object.keys(NUMS); const k = pick(keys); return A.chance(0.5) ? qcm('MC10', 'n' + k, `Qui répond quand on appelle le ${k} ?`, NUMS[k], keys.map((x) => NUMS[x]), `Le ${k} : ${NUMS[k]}. Ces appels sont gratuits, même sans crédit.`, '15 : SAMU ; 18 : pompiers ; 17 : police ; 112 : urgences partout en Europe.') : qcm('MC10', 'm' + k, `Quel numéro appeler pour joindre ${NUMS[k]} ?`, k, keys, `${cap(NUMS[k])} : ${k}.`, '15 : SAMU ; 18 : pompiers ; 17 : police ; 112 : urgences partout en Europe.'); };
  const MC10 = [
    ['Quelles sont les trois étapes pour porter secours ?', 'protéger, alerter, secourir', ['courir, crier, pleurer', 'regarder, filmer, partager', 'secourir, protéger, partir'], 'D’abord éviter un sur-accident (protéger), puis appeler les secours (alerter), enfin faire les gestes que l’on sait faire (secourir).'],
    ['Au téléphone avec les secours, que faut-il dire ?', 'qui je suis, où je suis, ce qui s’est passé', ['seulement mon prénom', 'une blague pour me calmer', 'rien, il faut raccrocher vite'], 'Il faut aussi répondre aux questions et ne jamais raccrocher le premier : c’est le secouriste qui le dit.'],
    ['Qui doit raccrocher en premier lors d’un appel aux secours ?', 'la personne des secours', ['moi, dès que j’ai dit mon nom', 'n’importe qui', 'personne, on laisse le téléphone'], 'Les secours peuvent avoir encore des questions ou des conseils à te donner.'],
    ['Une personne saigne beaucoup. Que faire ?', 'appuyer sur la plaie avec un tissu propre et alerter', ['laver la plaie à l’eau de Javel', 'lui donner à boire', 'la faire courir'], 'Appuyer fort arrête le saignement. Si possible, on se protège les mains avec un gant ou un sac plastique.'],
    ['Tu t’es brûlé la main avec de l’eau chaude. Que faire ?', 'la passer sous l’eau tempérée pendant au moins 10 minutes', ['mettre du beurre', 'souffler dessus', 'mettre de la glace directement'], 'L’eau refroidit la brûlure et limite les dégâts. Si la brûlure est grande, on alerte les secours.'],
    ['Que veut dire « protéger » avant de secourir ?', 'éviter qu’un autre accident arrive, à la victime ou à moi', ['protéger son téléphone', 'cacher la victime', 'mettre un casque'], 'Par exemple : ne pas traverser une route pour aller vers un blessé sans regarder.'],
    ['Dans quelle position met-on une personne inconsciente qui respire ?', 'la position latérale de sécurité (sur le côté)', ['debout', 'sur le ventre', 'assise sur une chaise'], 'Sur le côté, la personne respire bien et ne s’étouffe pas si elle vomit. On l’apprend avec un adulte formé.'],
    ['Qui peut porter secours ?', 'tout le monde, même un enfant, en alertant les secours', ['seulement les médecins', 'seulement les adultes', 'seulement les pompiers'], 'À ton âge, le geste le plus important est d’alerter : il peut sauver une vie.'],
  ];
  A.GEN.MC10 = gen('MC10', MC10, [[3, numQ]]);

  const MC11 = [
    ['Qui décide de la sanction lors d’un procès ?', 'le juge', ['l’avocat', 'la victime', 'le public'], 'Le juge applique la loi, après avoir écouté toutes les parties.'],
    ['Quel est le rôle de l’avocat ?', 'défendre une personne et l’aider à faire valoir ses droits', ['punir les coupables', 'écrire les lois', 'arrêter les voleurs'], 'Toute personne a le droit d’être défendue par un avocat.'],
    ['Où se déroulent les procès ?', 'au tribunal', ['à la mairie', 'à l’école', 'au commissariat'], 'Le tribunal est le lieu où l’on rend la justice.'],
    ['Qui vote les lois en France ?', 'le Parlement (députés et sénateurs)', ['les juges', 'les avocats', 'les policiers'], 'Le Parlement vote les lois ; les juges les appliquent ; la police les fait respecter.'],
    ['Quel est le symbole de la justice ?', 'une balance', ['une couronne', 'un marteau de chantier', 'une étoile'], 'La balance représente l’équilibre : on pèse les arguments de chacun.'],
    ['Que veut dire « présomption d’innocence » ?', 'on est considéré comme innocent tant que la justice n’a pas prouvé le contraire', ['tout le monde est coupable', 'on peut punir sans preuve', 'seuls les enfants sont innocents'], 'C’est un droit important, inscrit dans la Déclaration des droits de l’homme de 1789.'],
    ['Peut-on se faire justice soi-même, par exemple en se vengeant ?', 'non, c’est le rôle de la justice', ['oui, toujours', 'oui, si on est plus fort', 'oui, le week-end'], 'Dans un pays de droit, c’est la justice, indépendante et impartiale, qui tranche les conflits.'],
    ['Qui juge les mineurs (les moins de 18 ans) ?', 'le juge des enfants', ['le maire', 'le directeur d’école', 'les parents'], 'Pour les enfants, la justice cherche surtout à éduquer et à protéger.'],
    ['Quel texte international protège les droits des enfants depuis 1989 ?', 'la Convention internationale des droits de l’enfant', ['le Code de la route', 'le règlement de la cantine', 'la Constitution américaine'], 'Elle dit notamment que chaque enfant a droit à l’éducation, à la santé et à la protection.'],
  ];
  A.GEN.MC11 = gen('MC11', MC11);

  const MC12 = [
    ['Qu’est-ce qu’un bénévole ?', 'une personne qui aide les autres sans être payée', ['une personne très riche', 'un policier', 'un élève puni'], 'En France, des millions de bénévoles donnent de leur temps dans les associations.'],
    ['Qu’est-ce qu’une association ?', 'un groupe de personnes réunies pour un projet commun, sans chercher à gagner de l’argent', ['une entreprise', 'un magasin', 'un parti politique uniquement'], 'Club de sport, aide aux personnes, protection des animaux… Elles existent grâce à la loi de 1901.'],
    ['Quelle association distribue des repas aux personnes dans le besoin, fondée par Coluche ?', 'les Restos du Cœur', ['la SPA', 'la Croix-Rouge', 'le WWF'], 'Créés en 1985, les Restos du Cœur aident des centaines de milliers de personnes chaque hiver.'],
    ['Quelle organisation, fondée par Henry Dunant, aide les blessés et les victimes de catastrophes ?', 'la Croix-Rouge', ['les Restos du Cœur', 'la SPA', 'l’ONU'], 'Henry Dunant a eu l’idée après avoir vu les blessés d’une bataille, en 1859.'],
    ['Quelle association protège les animaux abandonnés ?', 'la SPA', ['les Restos du Cœur', 'la Croix-Rouge', 'Médecins sans frontières'], 'La Société protectrice des animaux recueille chiens et chats abandonnés.'],
    ['À l’école, comment peut-on s’engager ?', 'en devenant délégué de classe ou éco-délégué', ['en faisant les devoirs des autres', 'en ne venant plus', 'en décidant seul des règles'], 'Le délégué porte la parole de la classe. L’éco-délégué agit pour l’environnement.'],
    ['Que fait un conseil municipal des enfants ?', 'des enfants élus proposent des projets pour leur commune', ['des enfants remplacent le maire', 'des enfants votent les lois', 'des enfants jugent les adultes'], 'Aire de jeux, piste cyclable, fête du quartier : les jeunes élus ont des idées !'],
    ['Comment élit-on un délégué de classe ?', 'par un vote à bulletin secret', ['le plus grand est choisi', 'le maître choisit seul', 'par un tirage au sort de cartes'], 'Le vote secret permet à chacun de choisir librement.'],
  ];
  A.GEN.MC12 = gen('MC12', MC12);

  /* =============================== Sciences =============================== */
  addTo('sciences', [
    { code: 'ST12', domain: 'M', title: 'La lumière et les ombres', short: 'Lumière et ombres', level: 'CE2' },
    { code: 'ST10', domain: 'V', title: 'La reproduction et le développement des animaux', short: 'La reproduction', level: 'CM1' },
    { code: 'ST14', domain: 'T', title: 'Programmer un robot : les algorithmes', short: 'Programmer un robot', level: 'CM1' },
    { code: 'ST11', domain: 'V', title: 'Les fossiles et l’évolution', short: 'Fossiles et évolution', level: 'CM2' },
    { code: 'ST13', domain: 'M', title: 'Le mouvement et la vitesse', short: 'Mouvement et vitesse', level: 'CM2' },
    { code: 'ST15', domain: 'T', title: 'Comment marche un ordinateur ?', short: 'L’ordinateur', level: 'CM2' },
    { code: 'ST16', domain: 'P', title: 'Préserver la biodiversité', short: 'La biodiversité', level: 'CM2' },
  ], { V: [], M: [], T: [], P: [] });

  const OVI = { 'ovipare (pond des œufs)': ['la poule', 'la tortue', 'le crocodile', 'la grenouille', 'le saumon', 'le serpent', 'l’abeille'], 'vivipare (le petit se développe dans le ventre de sa mère)': ['le chien', 'la vache', 'le dauphin', 'la baleine', 'le chat', 'l’éléphant', 'le lapin'] };
  const oviQ = () => sortQ('ST10', 'ovi', OVI, (it) => `${cap(it)} : ovipare ou vivipare ?`, (it, c) => `${cap(it)} : ${c}.${/dauphin|baleine/.test(it) ? ' C’est un mammifère marin : il allaite ses petits.' : ''}`, 'Presque tous les mammifères sont vivipares. Les oiseaux, les reptiles, les amphibiens, la plupart des poissons et des insectes pondent des œufs.', { keepOrder: true });
  const META = [['la grenouille', 'œuf → têtard → grenouille', ['œuf → chenille → grenouille', 'têtard → œuf → grenouille', 'grenouille → têtard → œuf']], ['le papillon', 'œuf → chenille → chrysalide → papillon', ['œuf → chrysalide → chenille → papillon', 'chenille → œuf → papillon', 'œuf → têtard → papillon']], ['la coccinelle', 'œuf → larve → nymphe → coccinelle', ['œuf → coccinelle → larve', 'larve → œuf → coccinelle', 'œuf → têtard → coccinelle']]];
  const metaQ = () => { const [a, gd, bd] = pick(META); return qcm('ST10', 'meta' + a, `Dans quel ordre se développe ${a} ?`, gd, bd, `${cap(a)} : ${gd}. On parle de métamorphose : l’animal change complètement de forme.`, 'Ça commence toujours par un œuf.'); };
  const ST10 = [
    ['Que faut-il pour qu’un nouvel animal naisse, chez la plupart des animaux ?', 'un mâle et une femelle', ['une seule femelle', 'de l’eau seulement', 'un œuf de poule'], 'La cellule du mâle et celle de la femelle s’unissent : c’est la fécondation.'],
    ['Comment appelle-t-on le changement de forme du têtard en grenouille ?', 'la métamorphose', ['la mue', 'l’hibernation', 'la migration'], 'La chenille qui devient papillon fait aussi une métamorphose.'],
    ['De quoi se nourrissent les bébés mammifères ?', 'du lait de leur mère', ['de graines', 'd’insectes', 'd’herbe dès la naissance'], 'C’est ce qui définit les mammifères : les mamelles produisent du lait.'],
    ['Que se passe-t-il quand un serpent ou un crabe grandit ?', 'il change de peau ou de carapace : c’est la mue', ['il pond une carapace', 'il rétrécit', 'il devient un papillon'], 'Sa vieille peau ou carapace devient trop petite : il s’en débarrasse.'],
    ['Combien de temps le bébé éléphant reste-t-il dans le ventre de sa mère ?', 'environ 22 mois', ['9 jours', '3 semaines', '10 ans'], 'C’est le record chez les mammifères terrestres ! Chez l’humain, c’est 9 mois.'],
    ['Comment s’appelle le petit de la grenouille ?', 'le têtard', ['le poussin', 'la chenille', 'le faon'], 'Il vit dans l’eau et respire avec des branchies, comme un poisson.'],
    ['Qu’est-ce qu’une chrysalide ?', 'l’étape où la chenille se transforme en papillon, enfermée', ['un œuf de poule', 'une sorte de fleur', 'un papillon adulte'], 'Dans la chrysalide, le corps de la chenille se transforme complètement.'],
  ];
  A.GEN.ST10 = gen('ST10', ST10, [[2, oviQ], [1.5, metaQ]]);

  const ST11 = [
    ['Qu’est-ce qu’un fossile ?', 'une trace ou un reste d’être vivant très ancien conservé dans la roche', ['un caillou rond', 'un animal en plastique', 'une plante d’aujourd’hui'], 'Os, coquilles, empreintes de feuilles ou de pas : ils nous racontent la vie d’autrefois.'],
    ['Comment s’appelle le scientifique qui étudie les fossiles ?', 'le paléontologue', ['l’astronome', 'le vétérinaire', 'le géographe'], 'Il fouille la roche avec patience, puis étudie et compare les fossiles.'],
    ['Il y a combien de temps les grands dinosaures ont-ils disparu ?', 'environ 66 millions d’années', ['environ 2 000 ans', 'environ 66 ans', 'ils vivent encore'], 'Une météorite géante est sans doute en partie responsable. Les oiseaux sont leurs descendants !'],
    ['Quel animal actuel descend des dinosaures ?', 'les oiseaux', ['les chats', 'les poissons rouges', 'les escargots'], 'Certains dinosaures avaient déjà des plumes.'],
    ['Qu’est-ce qu’une ammonite ?', 'un animal marin à coquille enroulée, disparu, que l’on trouve en fossile', ['une pierre précieuse', 'un dinosaure volant', 'une plante'], 'Les ammonites vivaient dans les mers à l’époque des dinosaures.'],
    ['Qui est « Lucy » ?', 'une australopithèque qui vivait il y a environ 3,2 millions d’années', ['une reine d’Égypte', 'la première astronaute', 'un dinosaure'], 'Son squelette a été découvert en Éthiopie en 1974. Elle marchait déjà debout.'],
    ['Comment se forme souvent un fossile ?', 'l’être vivant est recouvert de sable ou de boue qui devient roche', ['il est congelé dans un frigo', 'il est peint par des artistes', 'il est fabriqué en usine'], 'Au fil de millions d’années, les couches de sédiments durcissent et gardent la forme de l’animal.'],
    ['Que veut dire « évolution » des espèces ?', 'les espèces changent très lentement au fil des générations', ['les animaux changent d’espèce en une nuit', 'rien ne change jamais', 'les plantes deviennent des animaux'], 'Charles Darwin a expliqué cette idée en 1859.'],
  ];
  A.GEN.ST11 = gen('ST11', ST11);

  const SRC = { 'une source de lumière (elle produit sa lumière)': ['le Soleil', 'une lampe allumée', 'la flamme d’une bougie', 'un écran allumé', 'une étoile'], 'un objet éclairé (il renvoie la lumière reçue)': ['la Lune', 'un miroir', 'une table', 'un livre', 'un vélo'] };
  const srcQ = () => sortQ('ST12', 'src', SRC, (it) => `${cap(it)} : est-ce une source de lumière ou un objet éclairé ?`, (it, c) => `${cap(it)} : ${c}.${it === 'la Lune' ? ' La Lune brille parce qu’elle est éclairée par le Soleil !' : ''}`, 'Dans le noir complet, la verrais-tu quand même ?', { keepOrder: true });
  const MAT = { transparent: ['le verre d’une fenêtre', 'l’eau claire', 'une bouteille d’eau en plastique'], translucide: ['le papier calque', 'une vitre dépolie de salle de bains', 'du papier sulfurisé'], opaque: ['le bois', 'le carton', 'une brique', 'le métal'] };
  const matQ = () => sortQ('ST12', 'mat', MAT, (it) => `${cap(it)} : transparent, translucide ou opaque ?`, (it, c) => `${cap(it)} : ${c}. ${c === 'transparent' ? 'La lumière passe et on voit à travers.' : c === 'translucide' ? 'La lumière passe, mais on ne voit pas nettement à travers.' : 'La lumière ne passe pas : cela fait de l’ombre.'}`, 'Transparent : on voit à travers. Translucide : la lumière passe un peu. Opaque : rien ne passe.', { keepOrder: true });
  const ST12 = [
    ['Comment se propage la lumière ?', 'en ligne droite', ['en zigzag', 'en rond', 'elle ne bouge pas'], 'C’est pour cela qu’on ne voit pas derrière un mur, et que les ombres ont la forme des objets.'],
    ['Où se trouve l’ombre d’un objet ?', 'du côté opposé à la source de lumière', ['toujours devant l’objet', 'du même côté que la lumière', 'au-dessus de l’objet'], 'L’objet arrête la lumière : derrière lui, il fait sombre.'],
    ['À quel moment de la journée les ombres sont-elles les plus courtes ?', 'vers midi, quand le Soleil est le plus haut', ['le matin très tôt', 'le soir au coucher du Soleil', 'la nuit'], 'Le matin et le soir, le Soleil est bas : les ombres sont très longues.'],
    ['Pourquoi la Lune brille-t-elle la nuit ?', 'elle renvoie la lumière du Soleil', ['elle produit sa propre lumière', 'elle est en feu', 'elle est couverte d’ampoules'], 'La Lune n’est pas une source de lumière : c’est un objet éclairé.'],
    ['Que se passe-t-il si on rapproche un objet de la lampe ?', 'son ombre devient plus grande', ['son ombre disparaît', 'son ombre rapetisse', 'rien ne change'], 'C’est le principe du théâtre d’ombres !'],
    ['Peut-on regarder le Soleil directement ?', 'non, jamais, c’est dangereux pour les yeux', ['oui, avec des lunettes de soleil ordinaires', 'oui, si on cligne des yeux', 'oui, à midi'], 'Même quelques secondes peuvent abîmer la rétine pour toujours.'],
  ];
  A.GEN.ST12 = gen('ST12', ST12, [[2, srcQ], [2, matQ]], 6);

  const speedQ = (tier) => { const v = pick(tier <= 2 ? [10, 20, 30, 50, 60] : [15, 45, 70, 80, 90]); const h = R(2, tier <= 2 ? 3 : 4); const who = pick(['Une voiture', 'Un train régional', 'Un cycliste', 'Un bus']); const vv = who === 'Un cycliste' ? Math.min(v, 30) : v; return num('ST13', 'v' + who + vv + h, `${who} roule toujours à la même vitesse. Il parcourt ${vv * h} km en ${h} heures. Quelle est sa vitesse ?`, vv, 'km/h', `En 1 heure, il parcourt ${vv * h} ÷ ${h} = ${vv} km : sa vitesse est ${vv} km/h.`, 'La vitesse, c’est la distance parcourue en 1 heure : divise la distance par le nombre d’heures.'); };
  const distQ = () => { const v = pick([4, 5, 20, 60, 90]); const h = R(2, 4); const who = v <= 5 ? 'Un marcheur' : v === 20 ? 'Un cycliste' : 'Une voiture'; return num('ST13', 'd' + v + h, `${who} avance à ${v} km/h pendant ${h} heures. Quelle distance parcourt-${who === 'Une voiture' ? 'elle' : 'il'} ?`, v * h, 'km', `${v} km en 1 heure, donc ${v} × ${h} = ${v * h} km en ${h} heures.`, `${v} km/h veut dire ${v} km en 1 heure.`); };
  const TRAJ = { rectiligne: ['une bille qui roule sur une table bien droite', 'un ascenseur qui monte', 'une pomme qui tombe de l’arbre'], circulaire: ['la pointe d’une aiguille de montre', 'un enfant sur un manège', 'la valve d’une roue de vélo (vue du vélo)'] };
  const trajQ = () => sortQ('ST13', 'traj', TRAJ, (it) => `Quelle est la trajectoire ${/^(un|une) /.test(it) ? 'd’' + it : /^le /.test(it) ? 'du ' + it.slice(3) : /^les /.test(it) ? 'des ' + it.slice(4) : 'de ' + it} ?`, (it, c) => `Trajectoire ${c} : ${c === 'rectiligne' ? 'en ligne droite' : 'en cercle'}.`, 'Rectiligne : en ligne droite. Circulaire : en rond.', { keepOrder: true });
  const ST13 = [
    ['Que veut dire « 50 km/h » ?', 'on parcourt 50 km en 1 heure', ['on parcourt 1 km en 50 heures', 'on roule pendant 50 heures', 'la route fait 50 km'], 'C’est la vitesse maximale en ville pour les voitures (parfois 30 km/h).'],
    ['Quel est l’animal terrestre le plus rapide ?', 'le guépard', ['le cheval', 'le lion', 'l’autruche'], 'Il dépasse les 100 km/h sur de courtes distances.'],
    ['Pourquoi voit-on l’éclair avant d’entendre le tonnerre ?', 'la lumière va beaucoup plus vite que le son', ['l’éclair arrive avant', 'le tonnerre est timide', 'nos oreilles sont lentes'], 'La lumière va presque instantanément, le son parcourt environ 1 km en 3 secondes.'],
    ['Dans un train qui roule, ton sac posé sur le siège est-il en mouvement ?', 'immobile par rapport au train, mais en mouvement par rapport aux arbres', ['toujours immobile', 'toujours en mouvement', 'ni l’un ni l’autre'], 'Le mouvement dépend de ce que l’on prend comme repère.'],
    ['Comment s’appelle le chemin suivi par un objet qui bouge ?', 'sa trajectoire', ['sa vitesse', 'sa masse', 'son ombre'], 'Elle peut être rectiligne (droite) ou circulaire (en rond).'],
  ];
  A.GEN.ST13 = gen('ST13', ST13, [[2, speedQ], [1.5, distQ], [1.5, trajQ]], 5);

  // Robot sur un quadrillage, tourné vers la droite au départ
  const grid = (dx, dy) => {
    const c = 50, n = 5;
    let s = '';
    for (let i = 0; i <= n; i++) s += `<line x1="${10 + i * c}" y1="10" x2="${10 + i * c}" y2="${10 + n * c}" stroke="#c9d6da" stroke-width="2"/><line x1="10" y1="${10 + i * c}" x2="${10 + n * c}" y2="${10 + i * c}" stroke="#c9d6da" stroke-width="2"/>`;
    s += `<text x="${35}" y="${46}" text-anchor="middle" font-size="30">🤖</text><path d="M48 35 l12 0 l-5 -6 M60 35 l-5 6" stroke="#c0392b" stroke-width="3" fill="none"/>`;
    s += `<text x="${35 + dx * c}" y="${46 + dy * c}" text-anchor="middle" font-size="30">⭐</text>`;
    return `<svg viewBox="0 0 270 270" width="100%" style="max-width:260px" role="img" aria-label="quadrillage avec un robot et une étoile">${s}</svg>`;
  };
  const robotQ = () => {
    const dx = R(1, 4), dy = R(1, 4);
    const good = `Avance de ${dx}, tourne à droite, avance de ${dy}.`;
    const bad = [`Avance de ${dx}, tourne à gauche, avance de ${dy}.`, `Avance de ${dy}, tourne à droite, avance de ${dx}.`, `Tourne à droite, avance de ${dx}, avance de ${dy}.`, `Avance de ${dx + 1}, tourne à droite, avance de ${dy}.`];
    return qcm('ST14', 'rob' + dx + dy, 'Le robot regarde vers la droite (flèche rouge). Quel programme l’amène sur l’étoile ?', good, bad, `${good} Le robot va d’abord vers la droite, puis tourne à sa droite pour descendre.`, 'Fais-le avec ton doigt, case par case. Attention : « tourner à droite » se fait du point de vue du robot.', { visual: grid(dx, dy) });
  };
  const loopQ = () => { const n = pick([3, 4, 5, 6]); const shape = n === 4 ? 'un carré' : n === 3 ? 'un triangle' : n === 5 ? 'un pentagone' : 'un hexagone'; return qcm('ST14', 'loop' + n, `Un robot dessinateur exécute : « Répète ${n} fois : avance de 10, tourne de ${360 / n}° ». Que dessine-t-il ?`, shape, ['un carré', 'un triangle', 'un pentagone', 'un hexagone', 'un cercle'], `Il trace ${n} côtés égaux en tournant ${n} fois : c’est ${shape}.`, 'Compte combien de côtés il trace.'); };
  const ST14 = [
    ['Qu’est-ce qu’un algorithme ?', 'une suite d’instructions précises pour réaliser une tâche', ['un robot en métal', 'un jeu vidéo', 'une sorte de calculatrice'], 'Une recette de cuisine est un algorithme : on suit les étapes dans l’ordre.'],
    ['À quoi sert une boucle « répète 4 fois » dans un programme ?', 'à refaire plusieurs fois les mêmes instructions sans les réécrire', ['à arrêter le programme', 'à effacer le programme', 'à faire tourner l’ordinateur'], 'Les boucles rendent les programmes plus courts.'],
    ['Comment appelle-t-on une erreur dans un programme ?', 'un bug', ['un byte', 'un clic', 'un pixel'], 'Corriger un bug, c’est « déboguer ». On cherche l’instruction qui ne fait pas ce qu’on voulait.'],
    ['Avec quel logiciel peut-on programmer en assemblant des blocs colorés ?', 'Scratch', ['un traitement de texte', 'une calculatrice', 'un navigateur'], 'On emboîte des blocs comme un puzzle pour faire bouger des personnages.'],
    ['Que fait un robot si le programme contient une erreur ?', 'il exécute quand même exactement ce qui est écrit', ['il corrige l’erreur tout seul', 'il devine ce qu’on voulait', 'il refuse de bouger'], 'Un robot ne réfléchit pas : il suit les instructions à la lettre.'],
  ];
  A.GEN.ST14 = gen('ST14', ST14, [[3, robotQ], [1, loopQ]], 5);

  const IO = { 'un périphérique d’entrée (on donne des informations à l’ordinateur)': ['le clavier', 'la souris', 'le micro', 'la webcam', 'le scanner'], 'un périphérique de sortie (l’ordinateur nous donne des informations)': ['l’écran', 'l’imprimante', 'les haut-parleurs', 'le casque audio'] };
  const ioQ = () => sortQ('ST15', 'io', IO, (it) => `${cap(it)} : périphérique d’entrée ou de sortie ?`, (it, c) => `${cap(it)} : ${c}.`, 'Est-ce que ça envoie quelque chose vers l’ordinateur, ou est-ce que ça nous montre ou nous fait entendre quelque chose ?', { keepOrder: true });
  const ST15 = [
    ['Quel composant est le « cerveau » de l’ordinateur, qui fait les calculs ?', 'le processeur', ['l’écran', 'la souris', 'le câble'], 'Il réalise des milliards d’opérations chaque seconde.'],
    ['Avec quels chiffres l’ordinateur code-t-il toutes les informations ?', '0 et 1', ['de 1 à 100', 'avec des lettres seulement', '5 et 10'], 'C’est le langage binaire : textes, images et sons sont transformés en suites de 0 et de 1.'],
    ['Où l’ordinateur garde-t-il les fichiers, même éteint ?', 'dans le disque dur ou la mémoire de stockage', ['dans l’écran', 'dans la prise électrique', 'dans le clavier'], 'La mémoire vive, elle, s’efface quand on éteint.'],
    ['Qu’est-ce qu’un programme (ou logiciel) ?', 'des instructions qui disent à l’ordinateur quoi faire', ['un câble', 'un écran tactile', 'un fichier photo'], 'Jeux, traitement de texte, navigateur : ce sont des programmes.'],
    ['Quel est un bon mot de passe ?', 'une longue phrase secrète avec des lettres, des chiffres et des signes', ['ton prénom', '123456', 'le nom de ton chien'], 'Un bon mot de passe est long, difficile à deviner, et on ne le partage pas.'],
    ['L’ordinateur peut-il réfléchir comme un humain ?', 'non, il suit des programmes écrits par des humains', ['oui, il a des émotions', 'oui, il rêve la nuit', 'oui, il choisit ce qu’il veut'], 'Même les intelligences artificielles fonctionnent avec des calculs et des données.'],
  ];
  A.GEN.ST15 = gen('ST15', ST15, [[3, ioQ]], 5);

  const MEN = { 'une menace pour la biodiversité': ['détruire les haies et les forêts', 'jeter des déchets dans la nature', 'polluer les rivières', 'utiliser beaucoup de pesticides', 'pêcher trop de poissons'], 'une action pour la protéger': ['planter des haies', 'installer un hôtel à insectes', 'créer une mare', 'laisser des coins d’herbes folles', 'protéger des espaces naturels'] };
  const menQ = () => sortQ('ST16', 'men', MEN, (it) => `« ${cap(it)} » : est-ce une menace ou une action pour protéger la biodiversité ?`, (it, c) => `${cap(it)} : ${c}.`, 'Est-ce que cela aide les plantes et les animaux à vivre, ou est-ce que cela leur nuit ?', { keepOrder: true });
  const ST16 = [
    ['Que veut dire « biodiversité » ?', 'la diversité de tous les êtres vivants et des milieux', ['le nombre de magasins bio', 'un seul animal rare', 'la météo'], 'Plantes, animaux, champignons, micro-organismes… et les liens entre eux.'],
    ['Pourquoi les abeilles sont-elles si importantes ?', 'elles pollinisent les fleurs, ce qui permet d’avoir des fruits', ['elles mangent les moustiques', 'elles chassent les oiseaux', 'elles produisent de l’électricité'], 'Sans pollinisateurs, beaucoup de fruits et légumes ne pousseraient plus.'],
    ['Qu’est-ce qu’une espèce invasive ?', 'une espèce venue d’ailleurs qui prend la place des espèces locales', ['une espèce en voie de disparition', 'un animal domestique', 'une plante qui ne pousse pas'], 'Le frelon asiatique, par exemple, attaque les abeilles.'],
    ['Combien de parcs nationaux la France compte-t-elle ?', '11', ['1', '100', '1 000'], 'Ils protègent des milieux exceptionnels : Cévennes, Pyrénées, Calanques, Guyane…'],
    ['Pourquoi ne faut-il pas cueillir les fleurs protégées en montagne ?', 'pour qu’elles puissent faire des graines et ne disparaissent pas', ['parce qu’elles sont empoisonnées', 'parce qu’elles coûtent cher', 'pour qu’elles restent propres'], 'Certaines, comme l’edelweiss, sont rares et protégées par la loi.'],
    ['Qu’est-ce qu’une chaîne alimentaire ?', 'une suite d’êtres vivants où chacun mange le précédent', ['une chaîne de magasins', 'un collier de fruits', 'un rayon du supermarché'], 'Herbe → lapin → renard. Si un maillon disparaît, toute la chaîne est touchée.'],
  ];
  A.GEN.ST16 = gen('ST16', ST16, [[3, menQ]], 5);

  /* =============================== Musique =============================== */
  addTo('musique', [
    { code: 'MU9', domain: 'C', title: 'Comptines et chansons françaises célèbres', short: 'Chansons françaises', level: 'CE2' },
    { code: 'MU7', domain: 'L', title: 'Les silences et les mesures', short: 'Silences et mesures', level: 'CM1' },
    { code: 'MU8', domain: 'C', title: 'Les musiques du monde', short: 'Musiques du monde', level: 'CM2' },
  ], { L: [], C: [] });
  const SIL = [['le soupir', 1, 'la noire'], ['le demi-soupir', '1/2', 'la croche'], ['la demi-pause', 2, 'la blanche'], ['la pause', 4, 'la ronde']];
  const silQ = () => { const [s, v, n] = pick(SIL); return A.chance(0.5) ? qcm('MU7', 's' + s, `Combien de temps dure ${s} ?`, `${v} temps`, SIL.map((x) => `${x[1]} temps`), `${cap(s)} dure ${v} temps, comme ${n}.`, 'Le soupir vaut une noire (1 temps). La pause vaut une ronde (4 temps).') : qcm('MU7', 'e' + s, `Quel silence a la même durée que ${n} ?`, s, SIL.map((x) => x[0]), `${cap(n)} et ${s} durent ${v} temps.`, 'Chaque note a son silence : noire et soupir, croche et demi-soupir, blanche et demi-pause, ronde et pause.'); };
  const DUR = { ronde: 4, blanche: 2, noire: 1 };
  const mesQ = () => { const m = pick([2, 3, 4]); const n = pick(Object.keys(DUR)); const k = m / DUR[n]; if (!Number.isInteger(k) || k < 1) return mesQ(); return num('MU7', 'm' + m + n, `Dans une mesure à ${m} temps, combien peut-on mettre de ${n}s ?`, k, '', `${m} temps ÷ ${DUR[n]} temps par ${n} = ${k} ${n}${k > 1 ? 's' : ''}.`, 'Ronde : 4 temps. Blanche : 2 temps. Noire : 1 temps.'); };
  const MU7 = [
    ['Qu’est-ce qu’un silence en musique ?', 'un moment où l’on ne joue pas, qui dure un temps précis', ['une note très douce', 'la fin du morceau', 'une erreur du musicien'], 'Les silences s’écrivent sur la portée et se comptent, comme les notes.'],
    ['À quoi servent les barres de mesure sur la portée ?', 'à découper la musique en mesures qui ont le même nombre de temps', ['à séparer les instruments', 'à indiquer les notes aiguës', 'à décorer la partition'], 'On compte : 1, 2, 3, 4 | 1, 2, 3, 4…'],
    ['Combien de temps compte une mesure de valse ?', '3', ['2', '4', '5'], 'La valse se danse à 3 temps : UN-deux-trois, UN-deux-trois.'],
    ['Que veut dire le chiffre 4 en haut, au début d’une partition en 4/4 ?', 'il y a 4 temps par mesure', ['il faut jouer 4 fois', 'il y a 4 musiciens', 'le morceau dure 4 minutes'], 'C’est la mesure la plus courante dans les chansons.'],
    ['Quel est le temps fort dans une mesure ?', 'le premier temps, que l’on marque un peu plus', ['le dernier temps', 'aucun', 'le temps le plus long'], 'On le sent naturellement : c’est souvent là que l’on frappe du pied.'],
  ];
  A.GEN.MU7 = gen('MU7', MU7, [[3, silQ], [2, mesQ]], 5);

  const WORLD = { 'le Brésil': ['la samba'], 'l’Espagne': ['le flamenco'], 'la Jamaïque': ['le reggae'], 'les États-Unis': ['le jazz', 'le rock’n’roll'], 'l’Argentine': ['le tango'] };
  const INSTR = { 'l’Australie': ['le didgeridoo'], 'l’Afrique de l’Ouest': ['le djembé', 'la kora'], 'l’Inde': ['le sitar'], 'l’Écosse': ['la cornemuse'], 'la Russie': ['la balalaïka'], 'le Japon': ['le koto'] };
  const worldQ = () => { const src = A.chance(0.5) ? WORLD : INSTR; const c = pick(Object.keys(src)); const it = pick(src[c]); return qcm('MU8', 'w' + it, `D’où vient ${it} ?`, c, Object.keys(src), `${cap(it)} vient de ${c}.`, 'Pense à la leçon : danses, rythmes et instruments de chaque région du monde.'); };
  const MU8 = [
    ['Dans quelle ville américaine le jazz est-il né, vers 1900 ?', 'La Nouvelle-Orléans', ['New York', 'Los Angeles', 'Chicago'], 'Le jazz mélange des musiques africaines, européennes et américaines.'],
    ['Qu’est-ce qu’un djembé ?', 'un tambour d’Afrique de l’Ouest joué avec les mains', ['une flûte', 'une guitare', 'une trompette'], 'Il est taillé dans un tronc d’arbre et couvert d’une peau de chèvre.'],
    ['Quel instrument australien est un long tube de bois creusé par les termites ?', 'le didgeridoo', ['la cornemuse', 'le sitar', 'la kora'], 'Les Aborigènes en jouent depuis très longtemps, avec un souffle continu.'],
    ['Avec quoi souffle-t-on dans une cornemuse ?', 'dans un sac d’air que l’on presse sous le bras', ['dans un tuyau d’eau', 'dans une trompette', 'on ne souffle pas'], 'La cornemuse est célèbre en Écosse, mais aussi en Bretagne (le biniou).'],
    ['Quelle fête brésilienne est célèbre pour ses défilés de samba ?', 'le carnaval de Rio', ['Halloween', 'la fête de la Musique', 'Thanksgiving'], 'Des écoles de samba préparent leurs costumes et leurs chars toute l’année.'],
  ];
  A.GEN.MU8 = gen('MU8', MU8, [[3, worldQ]], 5);

  const MU9 = [
    ['Dans quelle comptine chante-t-on « Dormez-vous ? Sonnez les matines » ?', 'Frère Jacques', ['Au clair de la lune', 'Sur le pont d’Avignon', 'Il était un petit navire'], 'On peut la chanter en canon : chaque groupe commence un peu après le précédent.'],
    ['Dans quelle chanson « on y danse, tous en rond » ?', 'Sur le pont d’Avignon', ['Frère Jacques', 'Au clair de la lune', 'À la claire fontaine'], 'Le pont Saint-Bénézet, à Avignon, existe vraiment, mais il est coupé au milieu du Rhône !'],
    ['Quelle comptine demande « prête-moi ta plume, pour écrire un mot » ?', 'Au clair de la lune', ['Frère Jacques', 'Une souris verte', 'Sur le pont d’Avignon'], 'Elle date du XVIIIe siècle. Un des plus anciens enregistrements de voix connus, en 1860, chante ses premières notes !'],
    ['Quelle chanteuse française est célèbre pour « La Vie en rose » ?', 'Édith Piaf', ['Céline Dion', 'Marie Curie', 'Simone Veil'], 'Surnommée « la Môme Piaf », elle est connue dans le monde entier.'],
    ['Qui a écrit et chanté « La Mer » ?', 'Charles Trenet', ['Jacques Brel', 'Victor Hugo', 'Claude Debussy'], 'Il l’aurait écrite en voyant la mer depuis un train, en 1943.'],
    ['Quel chanteur belge a écrit « Ne me quitte pas » ?', 'Jacques Brel', ['Charles Aznavour', 'Georges Brassens', 'Édith Piaf'], 'Brel chantait avec beaucoup d’émotion, en français.'],
    ['Quel chanteur à la moustache et à la guitare a écrit « Les Copains d’abord » ?', 'Georges Brassens', ['Jacques Brel', 'Charles Trenet', 'Johnny Hallyday'], 'Il a mis en musique de nombreux poèmes.'],
    ['Qui a écrit les paroles et la musique de la Marseillaise, en 1792 ?', 'Rouget de Lisle', ['Napoléon', 'Mozart', 'Louis XIV'], 'C’est l’hymne national de la France depuis 1879.'],
  ];
  A.GEN.MU9 = gen('MU9', MU9);

  /* =============================== Arts =============================== */
  addTo('arts', [
    { code: 'AP9', domain: 'H', title: 'La photographie et le cinéma d’animation', short: 'Photo et animation', level: 'CM1' },
    { code: 'AP7', domain: 'P', title: 'La perspective : dessiner la profondeur', short: 'La perspective', level: 'CM1' },
    { code: 'AP8', domain: 'O', title: 'Lire une affiche et une image publicitaire', short: 'Affiches et publicités', level: 'CM2' },
    { code: 'AP10', domain: 'H', title: 'L’art de la Préhistoire à nos jours', short: 'Frise des arts', level: 'CM2' },
  ], { P: [], O: [], H: [] });
  const persp = () => {
    let s = '<rect width="400" height="260" fill="#dff0fa"/><rect y="110" width="400" height="150" fill="#b8dc9a"/><line x1="0" y1="110" x2="400" y2="110" stroke="#1a2b30" stroke-width="2" stroke-dasharray="6 5"/>';
    s += '<path d="M60 260 L196 110 L204 110 L340 260 Z" fill="#9b9b9b"/><path d="M200 112 L200 260" stroke="#fff" stroke-width="3" stroke-dasharray="14 10"/>';
    for (const [x, y, h] of [[40, 250, 90], [100, 190, 50], [140, 150, 26], [170, 128, 12], [360, 250, 90], [300, 190, 50], [260, 150, 26], [230, 128, 12]]) s += `<rect x="${x - h / 14}" y="${y - h}" width="${h / 7}" height="${h}" fill="#7a5230"/><circle cx="${x}" cy="${y - h}" r="${h / 3}" fill="#3f8a3a"/>`;
    s += T(200, 100, 'A', { s: 18, c: '#c0392b' }) + `<circle cx="200" cy="110" r="5" fill="#c0392b"/>` + T(200, 245, 'B', { s: 18, c: '#c0392b' }) + T(330, 40, 'C', { s: 18, c: '#c0392b' });
    return `<svg viewBox="0 0 400 260" width="100%" style="max-width:420px" role="img" aria-label="Une route en perspective">${s}</svg>`;
  };
  const vpQ = () => qcm('AP7', 'vp', 'Sur ce dessin, où se trouve le point de fuite, là où la route semble disparaître ?', 'au point A, sur la ligne d’horizon', ['au point B, au premier plan', 'au point C, dans le ciel', 'il n’y en a pas'], 'Les bords de la route se rejoignent au point A, sur la ligne d’horizon : c’est le point de fuite.', 'Suis les bords de la route : où se rejoignent-ils ?', { visual: persp(), n: 3 });
  const AP7 = [
    ['En perspective, comment dessine-t-on un objet qui est loin ?', 'plus petit', ['plus grand', 'de la même taille', 'en rouge'], 'Les arbres au fond du paysage sont dessinés plus petits que ceux du premier plan.'],
    ['Comment s’appelle la ligne où le ciel semble toucher la terre ou la mer ?', 'la ligne d’horizon', ['la ligne de fuite', 'l’équateur', 'la ligne d’arrivée'], 'Elle est à la hauteur de nos yeux.'],
    ['Comment s’appelle le point où les lignes parallèles semblent se rejoindre au loin ?', 'le point de fuite', ['le point final', 'le point cardinal', 'le centre du cercle'], 'Les rails d’un train semblent se rejoindre au loin : c’est le point de fuite.'],
    ['À quelle époque les peintres ont-ils perfectionné la perspective ?', 'à la Renaissance', ['à la Préhistoire', 'au XXIe siècle', 'chez les Gaulois'], 'L’architecte italien Brunelleschi l’a étudiée au XVe siècle.'],
    ['Pour montrer qu’une montagne est très loin, le peintre la peint souvent…', 'plus pâle et plus bleutée', ['plus foncée et plus nette', 'en noir', 'plus grosse'], 'L’air entre elle et nous rend les couleurs plus claires : on parle de perspective atmosphérique.'],
  ];
  A.GEN.AP7 = gen('AP7', AP7, [[2, vpQ]], 5);

  const AP8 = [
    ['À quoi sert d’abord une publicité ?', 'à donner envie d’acheter un produit ou un service', ['à informer sans rien vendre', 'à raconter une histoire vraie', 'à décorer les rues'], 'Elle utilise des images, des couleurs et des mots choisis pour nous convaincre.'],
    ['Qu’est-ce qu’un slogan ?', 'une phrase courte et facile à retenir', ['le prix du produit', 'le nom du photographe', 'une longue histoire'], 'Il est souvent drôle ou rythmé pour rester dans la tête.'],
    ['Qu’est-ce qu’un logo ?', 'un petit dessin ou symbole qui représente une marque', ['une affiche de film', 'un prix', 'un slogan'], 'On le reconnaît au premier coup d’œil.'],
    ['Quelles informations trouve-t-on sur une affiche de spectacle ?', 'le titre, la date, le lieu', ['la météo', 'le menu de la cantine', 'les résultats sportifs'], 'L’affiche doit dire l’essentiel en un coup d’œil.'],
    ['Que veut dire « la cible » d’une publicité ?', 'les personnes à qui elle s’adresse', ['l’endroit où on la colle', 'un jeu de fléchettes', 'le prix du produit'], 'Une publicité pour des jouets vise les enfants, une autre pour des voitures vise les adultes.'],
    ['Les photos des publicités montrent-elles toujours la réalité ?', 'non, elles sont souvent retouchées pour embellir le produit', ['oui, toujours', 'oui, c’est interdit de les modifier', 'seulement le dimanche'], 'Il faut garder un esprit critique : le hamburger de la photo est rarement aussi beau en vrai !'],
    ['Pourquoi utilise-t-on souvent de grosses lettres et des couleurs vives sur une affiche ?', 'pour attirer le regard de loin', ['pour économiser l’encre', 'parce que c’est obligatoire', 'pour qu’on ne la lise pas'], 'Une affiche est vue en passant : elle doit capter l’attention très vite.'],
  ];
  A.GEN.AP8 = gen('AP8', AP8);

  const AP9 = [
    ['Qui a présenté la première séance publique de cinéma, en 1895 ?', 'les frères Lumière', ['les frères Grimm', 'Gustave Eiffel', 'Louis Pasteur'], 'Le 28 décembre 1895, à Paris, avec leur « cinématographe ».'],
    ['Qui a réalisé l’une des plus anciennes photographies connues, vers 1827 ?', 'Nicéphore Niépce', ['Léonard de Vinci', 'Claude Monet', 'Thomas Edison'], 'Il a fallu plusieurs heures de pose pour fixer l’image de la vue depuis sa fenêtre.'],
    ['Comment fabrique-t-on un dessin animé ?', 'en faisant défiler très vite des images qui changent un tout petit peu', ['en filmant de vrais animaux', 'en peignant un seul grand tableau', 'en enregistrant des voix'], 'Au cinéma, 24 images défilent chaque seconde : notre œil voit un mouvement.'],
    ['Combien d’images par seconde fait-on défiler au cinéma ?', '24', ['1', '1 000', '3'], 'Nos yeux et notre cerveau ne voient plus les images une à une : ils voient un mouvement continu.'],
    ['Qu’est-ce qu’un folioscope (flip book) ?', 'un petit carnet de dessins qui semblent bouger quand on le feuillette vite', ['un appareil photo', 'un livre de recettes', 'un film en noir et blanc'], 'C’est le dessin animé le plus simple à fabriquer soi-même !'],
    ['Qu’est-ce que l’animation « image par image » (stop motion) ?', 'on photographie des figurines en les bougeant un peu entre chaque photo', ['on filme en accéléré', 'on dessine sur ordinateur seulement', 'on filme des acteurs déguisés'], 'C’est ainsi que sont faits les films en pâte à modeler.'],
    ['Qu’est-ce qu’un gros plan, en photo ou au cinéma ?', 'une image très rapprochée, par exemple d’un visage', ['une image d’un paysage entier', 'une photo floue', 'une photo prise de très loin'], 'Le gros plan montre les émotions. Le plan large montre le lieu.'],
  ];
  A.GEN.AP9 = gen('AP9', AP9);

  const ART_EV = [['la grotte Chauvet', -36000], ['la grotte de Lascaux', -18000], ['les pyramides de Gizeh', -2500], ['le Parthénon d’Athènes', -440], ['la cathédrale Notre-Dame de Paris', 1163], ['la Joconde', 1503], ['le château de Versailles', 1661], ['les Nymphéas de Monet', 1914], ['Guernica de Picasso', 1937], ['la pyramide du Louvre', 1989]];
  const ERA = { 'la Préhistoire': ['les peintures de Lascaux', 'les mains peintes de la grotte Chauvet'], 'l’Antiquité': ['les pyramides d’Égypte', 'le Parthénon', 'le Colisée de Rome'], 'le Moyen Âge': ['les cathédrales gothiques', 'la tapisserie de Bayeux'], 'les Temps modernes': ['la Joconde', 'le château de Versailles'], 'l’époque contemporaine': ['les Nymphéas de Monet', 'la tour Eiffel', 'les tableaux cubistes de Picasso'] };
  const eraQ = () => sortQ('AP10', 'era', ERA, (it) => `De quelle période ${/^les /.test(it) ? 'datent' : 'date'} ${it} ?`, (it, c) => `${cap(it)} : ${c}.`, 'Préhistoire, Antiquité, Moyen Âge, Temps modernes, époque contemporaine : remets-les sur la frise.', { keepOrder: true });
  const AP10 = [
    ['Quelles sont parmi les plus anciennes œuvres d’art connues en France ?', 'les peintures des grottes préhistoriques', ['les vitraux des cathédrales', 'les tableaux de Monet', 'les affiches de cinéma'], 'La grotte Chauvet a environ 36 000 ans ! Les hommes peignaient des chevaux, des lions, des mammouths.'],
    ['Comment s’appelle le style des grandes cathédrales du Moyen Âge, hautes et lumineuses ?', 'le style gothique', ['le style cubiste', 'le style impressionniste', 'le style préhistorique'], 'Grâce aux arcs-boutants, les murs ont de grands vitraux colorés.'],
    ['Quel mouvement de peinture, au XIXe siècle, peint la lumière en plein air, par petites touches ?', 'l’impressionnisme', ['le cubisme', 'le gothique', 'la Renaissance'], 'Claude Monet, Auguste Renoir, Berthe Morisot en font partie.'],
    ['Quel peintre a inventé le cubisme avec Georges Braque ?', 'Pablo Picasso', ['Léonard de Vinci', 'Claude Monet', 'Vincent van Gogh'], 'Ils montrent les objets sous plusieurs angles à la fois, avec des formes géométriques.'],
    ['Qu’est-ce que le street art ?', 'de l’art réalisé dans la rue, sur les murs', ['de l’art des grottes', 'de la sculpture en marbre', 'de la musique de rue'], 'Graffitis, fresques, pochoirs : certains artistes comme Banksy sont mondialement connus.'],
  ];
  A.GEN.AP10 = gen('AP10', AP10, [[2, eraQ], [2, (t) => orderQ('AP10', ART_EV, t)]], 5);

  /* =============================== Sport =============================== */
  addTo('eps', [
    { code: 'SP9', domain: 'I', title: 'Le judo et les sports de combat', short: 'Judo et combat', level: 'CE2' },
    { code: 'SP10', domain: 'I', title: 'La gymnastique', short: 'La gymnastique', level: 'CE2' },
    { code: 'SP11', domain: 'I', title: 'Le cyclisme et le Tour de France', short: 'Le Tour de France', level: 'CM1' },
    { code: 'SP8', domain: 'C', title: 'Le hockey et le baseball', short: 'Hockey et baseball', level: 'CM1' },
    { code: 'SP12', domain: 'S', title: 'Les grands champions', short: 'Grands champions', level: 'CM2' },
  ], { C: [], I: [], S: [] });
  const SP8 = [
    ['Comment s’appelle le disque noir que l’on pousse au hockey sur glace ?', 'le palet', ['la balle', 'le volant', 'le ballon'], 'Il est en caoutchouc dur et glisse très vite sur la glace.'],
    ['Avec quoi frappe-t-on le palet au hockey ?', 'une crosse', ['une raquette', 'une batte', 'le pied'], 'Le gardien a une crosse plus large.'],
    ['Combien de joueurs par équipe sont sur la glace au hockey ?', '6, dont le gardien', ['11', '5, sans gardien', '15'], '5 joueurs de champ et 1 gardien. Les remplacements se font sans arrêter le jeu.'],
    ['Combien de joueurs par équipe au hockey sur gazon ?', '11', ['6', '5', '9'], 'Comme au football ! On joue avec une balle et une crosse.'],
    ['Avec quoi frappe-t-on la balle au baseball ?', 'une batte', ['une crosse', 'une raquette', 'la main'], 'Le lanceur envoie la balle, le batteur essaie de la frapper.'],
    ['Combien de bases y a-t-il sur un terrain de baseball ?', '4, en comptant le marbre', ['2', '6', '10'], 'Le batteur court de base en base pour revenir au marbre et marquer un point.'],
    ['Qu’est-ce qu’un « home run » au baseball ?', 'une frappe qui permet de faire le tour des bases d’un coup', ['une faute', 'un arrêt du gardien', 'la fin du match'], 'Souvent, la balle sort du terrain : le batteur fait tranquillement le tour !'],
    ['Combien de joueurs par équipe sur le terrain au baseball ?', '9', ['11', '6', '15'], 'Une équipe attaque (batte), l’autre défend sur le terrain, puis on échange.'],
    ['Au baseball, combien de « prises » (strikes) avant que le batteur soit éliminé ?', '3', ['1', '5', '10'], 'Une prise, c’est une balle bien lancée que le batteur n’a pas frappée correctement.'],
  ];
  A.GEN.SP8 = gen('SP8', SP8);
  const SP9 = [
    ['De quel pays vient le judo ?', 'du Japon', ['de la Chine', 'du Brésil', 'de la France'], 'Il a été créé en 1882 par Jigoro Kano. « Judo » veut dire « la voie de la souplesse ».'],
    ['Comment s’appelle la tenue du judoka ?', 'le judogi (kimono)', ['le maillot', 'la combinaison', 'le survêtement'], 'Elle est solide car on attrape la veste de l’adversaire.'],
    ['Sur quoi pratique-t-on le judo ?', 'sur un tatami', ['sur un ring', 'sur la glace', 'sur un terrain de sable'], 'C’est un tapis qui amortit les chutes.'],
    ['Quelle est la couleur de la première ceinture au judo ?', 'blanche', ['noire', 'rouge', 'verte'], 'Puis jaune, orange, verte, bleue, marron, et enfin noire.'],
    ['Que veut dire « ippon » au judo ?', 'une victoire immédiate, par une projection parfaite par exemple', ['une faute grave', 'le début du combat', 'une pause'], 'Le combat s’arrête : le judoka a gagné.'],
    ['Que fait-on toujours au début et à la fin d’un combat de judo ?', 'on salue son adversaire', ['on crie', 'on change de ceinture', 'on serre les poings'], 'Le respect est une valeur essentielle du code moral du judo.'],
    ['Donne-t-on des coups de poing au judo ?', 'non, on projette et on immobilise, sans frapper', ['oui, c’est le but', 'oui, mais seulement avec des gants', 'seulement au début'], 'Le judo utilise la force de l’adversaire pour le déséquilibrer.'],
    ['Avec quoi combat-on en escrime ?', 'une arme : fleuret, épée ou sabre', ['une raquette', 'les poings', 'une crosse'], 'Les escrimeurs portent un masque et une veste qui détecte les touches.'],
  ];
  A.GEN.SP9 = gen('SP9', SP9);
  const AGR = { 'les femmes': ['la poutre', 'les barres asymétriques'], 'les hommes': ['le cheval d’arçons', 'les anneaux', 'les barres parallèles', 'la barre fixe'], 'les femmes et les hommes': ['le sol', 'le saut'] };
  const agrQ = () => sortQ('SP10', 'agr', AGR, (it) => `En gymnastique artistique, qui pratique ${it} en compétition ?`, (it, c) => `${cap(it)} : ${c}. Les femmes ont 4 agrès, les hommes 6.`, 'Femmes : sol, saut, poutre, barres asymétriques. Hommes : sol, saut, cheval d’arçons, anneaux, barres parallèles, barre fixe.', { keepOrder: true });
  const SP10 = [
    ['Combien d’agrès les gymnastes femmes utilisent-elles en compétition ?', '4', ['6', '2', '10'], 'Le saut, les barres asymétriques, la poutre et le sol.'],
    ['Combien d’agrès les gymnastes hommes utilisent-ils en compétition ?', '6', ['4', '3', '8'], 'Sol, cheval d’arçons, anneaux, saut, barres parallèles, barre fixe.'],
    ['Que veut dire ATR en gymnastique ?', 'appui tendu renversé : l’équilibre sur les mains', ['attrape ta raquette', 'arrêt total rapide', 'aller très rapidement'], 'Le corps est bien droit, la tête en bas, sur les mains.'],
    ['Pourquoi les gymnastes mettent-ils de la magnésie (poudre blanche) sur leurs mains ?', 'pour ne pas glisser', ['pour se maquiller', 'pour avoir plus chaud', 'pour faire joli'], 'Elle absorbe la transpiration.'],
    ['Qui donne les notes en gymnastique ?', 'des juges', ['le public', 'l’entraîneur', 'les autres gymnastes'], 'Ils notent la difficulté des figures et la qualité de l’exécution.'],
    ['Quelle figure consiste à rouler sur le dos en boule ?', 'la roulade', ['la roue', 'le grand écart', 'le saut de mains'], 'On rentre bien le menton pour protéger la nuque.'],
  ];
  A.GEN.SP10 = gen('SP10', SP10, [[2, agrQ]], 5);
  const MAILLOT = { jaune: 'le premier du classement général (le plus rapide au total)', 'à pois rouges': 'le meilleur grimpeur', vert: 'le meilleur sprinteur (classement par points)', blanc: 'le meilleur jeune coureur' };
  const mailQ = () => { const k = pick(Object.keys(MAILLOT)); return qcm('SP11', 'm' + k, `Sur le Tour de France, qui porte le maillot ${k} ?`, MAILLOT[k], Object.values(MAILLOT), `Le maillot ${k} : ${MAILLOT[k]}.`, 'Jaune : le leader. Pois : la montagne. Vert : le sprint. Blanc : le meilleur jeune.'); };
  const SP11 = [
    ['En quelle année le premier Tour de France a-t-il eu lieu ?', '1903', ['1789', '1950', '2000'], 'Il a été créé par un journal, L’Auto, pour vendre plus d’exemplaires.'],
    ['Combien de temps dure le Tour de France ?', 'environ 3 semaines', ['1 journée', '1 an', '2 heures'], 'Il compte 21 étapes, avec seulement 2 jours de repos.'],
    ['Comment appelle-t-on le gros groupe de coureurs qui roulent ensemble ?', 'le peloton', ['l’équipe', 'la cordée', 'le troupeau'], 'Rouler en groupe protège du vent et fatigue moins.'],
    ['Qu’est-ce qu’un contre-la-montre ?', 'une course où chaque coureur part seul et roule contre le chronomètre', ['une course en descente', 'une course de nuit', 'une course à reculons'], 'Le plus rapide sur la distance gagne l’étape.'],
    ['En France, jusqu’à quel âge le casque est-il obligatoire à vélo ?', 'moins de 12 ans', ['moins de 5 ans', 'il n’est jamais obligatoire', 'moins de 3 ans'], 'Mais il est conseillé à tout âge : il protège la tête en cas de chute.'],
    ['Où le Tour de France se termine-t-il le plus souvent ?', 'à Paris, sur les Champs-Élysées', ['à Marseille, au Vieux-Port', 'au sommet du mont Blanc', 'à Londres'], 'Depuis 1975, l’arrivée finale a lieu presque chaque année sur les Champs-Élysées.'],
  ];
  A.GEN.SP11 = gen('SP11', SP11, [[3, mailQ]], 5);
  const CHAMP = [['Teddy Riner', 'le judo'], ['Léon Marchand', 'la natation'], ['Kylian Mbappé', 'le football'], ['Zinédine Zidane', 'le football'], ['Antoine Dupont', 'le rugby'], ['Tony Parker', 'le basket'], ['Martin Fourcade', 'le biathlon'], ['Marie-José Pérec', 'l’athlétisme'], ['Rafael Nadal', 'le tennis'], ['Usain Bolt', 'l’athlétisme'], ['Simone Biles', 'la gymnastique'], ['Michael Phelps', 'la natation']];
  const champQ = () => { const [n, s] = pick(CHAMP); return qcm('SP12', 'c' + n, `Dans quel sport ${n} est-il devenu${/Marie|Simone/.test(n) ? 'e' : ''} un grand champion ?`.replace('est-il devenue', 'est-elle devenue'), s, CHAMP.map((x) => x[1]), `${n} : ${s}.`, 'Repense à la leçon et aux grands moments du sport.'); };
  const SP12 = [
    ['Quel nageur français a gagné 4 médailles d’or aux Jeux olympiques de Paris 2024 ?', 'Léon Marchand', ['Teddy Riner', 'Kylian Mbappé', 'Tony Parker'], 'Il a gagné le 400 m 4 nages, le 200 m papillon, le 200 m brasse et le 200 m 4 nages.'],
    ['Quel judoka français a gagné 11 titres de champion du monde ?', 'Teddy Riner', ['Léon Marchand', 'Antoine Dupont', 'Zinédine Zidane'], 'Il est aussi triple champion olympique en individuel (2012, 2016, 2024).'],
    ['Quel joueur a marqué deux buts de la tête en finale de la Coupe du monde 1998 ?', 'Zinédine Zidane', ['Kylian Mbappé', 'Tony Parker', 'Antoine Dupont'], 'La France a battu le Brésil 3 à 0 et a gagné sa première Coupe du monde.'],
    ['Quel sprinteur détient le record du monde du 100 m en 9 secondes 58 ?', 'Usain Bolt', ['Michael Phelps', 'Rafael Nadal', 'Teddy Riner'], 'Le Jamaïcain a réalisé ce record en 2009, à Berlin.'],
    ['Quel nageur américain a gagné 23 médailles d’or olympiques, un record ?', 'Michael Phelps', ['Usain Bolt', 'Léon Marchand', 'Tony Parker'], 'Il a participé à 5 Jeux olympiques, de 2000 à 2016.'],
    ['Quel joueur a gagné 14 fois le tournoi de Roland-Garros ?', 'Rafael Nadal', ['Zinédine Zidane', 'Usain Bolt', 'Teddy Riner'], 'L’Espagnol est surnommé « le roi de la terre battue ».'],
    ['Quelle athlète française a été trois fois championne olympique, sur 400 m et 200 m ?', 'Marie-José Pérec', ['Simone Biles', 'Simone Veil', 'Marie Curie'], 'En 1992 et 1996, avec un doublé 200 m - 400 m à Atlanta.'],
    ['Que montrent les grands champions au-delà de leurs victoires ?', 'le travail, la persévérance et le respect des autres', ['qu’on peut gagner sans s’entraîner', 'qu’il faut tricher', 'qu’on ne perd jamais'], 'Tous ont connu des défaites. Ils ont continué à s’entraîner.'],
  ];
  A.GEN.SP12 = gen('SP12', SP12, [[2, champQ]]);

  /* =============================== Leçons =============================== */
  L('MC9', [H('Ça s’énerve !', 'Une bousculade dans le rang, un ballon pris sans demander : les conflits arrivent à tout le monde. Comment les régler ?'), H('Le message clair', 'Il existe une façon de parler qui calme tout le monde. Laquelle ?')], [H('D’abord se calmer', 'Respirer, s’éloigner un instant, compter jusqu’à 10. La colère est normale, mais on ne frappe pas et on n’insulte pas.'), H('Le message clair', 'Je dis ce qui s’est passé, ce que je ressens, et ce que je demande : « Quand tu as pris mon ballon, j’étais en colère. Je voudrais que tu me le rendes. »'), H('Trouver une solution ensemble', 'On écoute l’autre, on cherche une solution qui convient aux deux. Si ça ne marche pas : un médiateur ou un adulte peut aider.')], H('Pour aller plus loin', 'Dans beaucoup d’écoles, des élèves sont formés pour être médiateurs dans la cour. Ils portent parfois un brassard ou un gilet de couleur.'));
  L('MC10', [H('Un accident', 'Ta grand-mère tombe et ne se relève pas. Que fais-tu ? Même un enfant peut sauver une vie.'), H('Les bons numéros', '15, 18, 17, 112 : qui répond à chacun ?')], [H('Protéger, alerter, secourir', 'Protéger : éviter un autre accident. Alerter : appeler les secours. Secourir : faire les gestes simples que l’on connaît.'), H('Les numéros d’urgence', '15 : SAMU. 18 : pompiers. 17 : police. 112 : urgences dans toute l’Europe. 114 : par SMS. 119 : enfance en danger. Ils sont gratuits.'), H('Bien alerter', 'Dire qui je suis, où je suis, ce qui s’est passé, combien il y a de blessés. Répondre aux questions. Ne jamais raccrocher le premier.'), H('Quelques gestes', 'Saignement : appuyer avec un tissu propre. Brûlure : eau tempérée au moins 10 minutes. Personne inconsciente qui respire : position latérale de sécurité.')], H('Pour aller plus loin', 'À l’école, tu peux passer l’attestation « Apprendre à porter secours ». Au collège, on peut se former aux premiers secours (PSC1).'));
  L('MC11', [H('Qui a raison ?', 'Deux voisins se disputent à propos d’une haie. Qui va trancher ? Pas le plus fort : la justice.'), H('Le palais de justice', 'Juge, avocat, greffier : qui fait quoi dans un tribunal ?')], [H('La loi', 'Le Parlement vote les lois. Elles s’appliquent à tous, de la même façon. La police les fait respecter.'), H('Le procès', 'Au tribunal, le juge écoute chaque partie et leurs avocats, puis décide en appliquant la loi. Toute personne est présumée innocente tant que sa culpabilité n’est pas prouvée.'), H('Les enfants et la justice', 'Le juge des enfants protège et éduque. La Convention internationale des droits de l’enfant (1989) protège tous les enfants.')], H('Pour aller plus loin', 'La statue de la Justice a souvent les yeux bandés : cela veut dire qu’elle juge tout le monde pareil, sans regarder qui est riche ou célèbre.'));
  L('MC12', [H('Donner de son temps', 'Entraîner l’équipe de foot des petits, distribuer des repas, soigner des animaux : des millions de Français le font… sans être payés !'), H('Délégué de classe', 'Tu as envie de représenter ta classe ? C’est une façon de s’engager.')], [H('Les associations', 'Des personnes se réunissent pour un projet commun, sans chercher à gagner de l’argent : clubs de sport, Restos du Cœur, Croix-Rouge, SPA…'), H('Les bénévoles', 'Ils donnent de leur temps gratuitement pour aider les autres ou défendre une cause.'), H('À l’école et dans la commune', 'Délégués de classe et éco-délégués élus à bulletin secret. Conseils municipaux d’enfants qui proposent des projets.')], H('Pour aller plus loin', 'Coluche a lancé les Restos du Cœur en 1985 avec une simple annonce à la radio. Ils devaient durer un seul hiver… ils existent toujours !'));
  L('ST10', [H('L’œuf ou la poule ?', 'Certains animaux pondent des œufs, d’autres donnent naissance à des petits déjà formés. Comment les ranger ?'), H('Une transformation magique', 'Une chenille qui devient papillon, un têtard qui devient grenouille : comment est-ce possible ?')], [H('Ovipares et vivipares', 'Ovipares : ils pondent des œufs (oiseaux, reptiles, amphibiens, la plupart des poissons et des insectes). Vivipares : le petit se développe dans le ventre de sa mère (presque tous les mammifères).'), H('Mâle et femelle', 'Chez la plupart des animaux, il faut un mâle et une femelle : c’est la fécondation. Les mammifères allaitent ensuite leurs petits.'), H('Grandir en changeant', 'Métamorphose : œuf → têtard → grenouille ; œuf → chenille → chrysalide → papillon. Mue : le serpent ou le crabe changent de peau ou de carapace.')], H('Pour aller plus loin', 'L’ornithorynque est un mammifère… qui pond des œufs ! Il vit en Australie et allaite quand même ses petits.'));
  L('ST11', [H('Des os dans la pierre', 'Dans une carrière, on trouve une coquille enroulée dans la roche. Elle a plus de 100 millions d’années !'), H('Les dinosaures ont-ils disparu ?', 'Pas tous… Leurs descendants chantent peut-être dans ton jardin !')], [H('Les fossiles', 'Un être vivant recouvert de sable ou de boue peut, en millions d’années, laisser une trace dans la roche : os, coquille, empreinte. Le paléontologue les étudie.'), H('Une très longue histoire', 'Les grands dinosaures ont disparu il y a 66 millions d’années. Les oiseaux sont leurs descendants. Lucy, une australopithèque, vivait il y a 3,2 millions d’années.'), H('L’évolution', 'Les espèces changent très lentement, au fil de milliers de générations. Charles Darwin a expliqué cette idée en 1859.')], H('Pour aller plus loin', 'En France, à Angeac-Charente, on a découvert des centaines d’os de dinosaures, dont un fémur de plus de 2 mètres !'));
  L('ST12', [H('Théâtre d’ombres', 'Avec une lampe et tes mains, tu peux faire apparaître un loup ou un lapin sur le mur. Comment ça marche ?'), H('La Lune brille-t-elle vraiment ?', 'La nuit, la Lune éclaire le paysage. Pourtant, elle ne produit aucune lumière !')], [H('Sources et objets éclairés', 'Une source produit sa lumière : Soleil, lampe, flamme. Un objet éclairé renvoie la lumière reçue : la Lune, un livre, un miroir.'), H('La lumière va tout droit', 'Elle se propage en ligne droite. Un objet opaque l’arrête : derrière lui, il y a une ombre. Transparent : on voit à travers. Translucide : la lumière passe un peu.'), H('L’ombre change', 'L’ombre est toujours du côté opposé à la lumière. Plus la source est basse (matin, soir), plus l’ombre est longue.')], H('Pour aller plus loin', 'Les cadrans solaires donnent l’heure grâce à l’ombre d’une tige : elle tourne avec le Soleil au fil de la journée.'));
  L('ST13', [H('Qui va le plus vite ?', 'Un escargot, un cycliste, un TGV, la lumière : comment comparer leurs vitesses ?'), H('Bouger ou pas ?', 'Assis dans un train, tu ne bouges pas… et pourtant tu avances à 300 km/h !')], [H('La trajectoire', 'C’est le chemin suivi par un objet : rectiligne (en ligne droite) ou circulaire (en rond).'), H('La vitesse', 'Elle se mesure souvent en km/h : la distance parcourue en 1 heure. 120 km en 2 heures, c’est 60 km/h. À 60 km/h pendant 3 heures, on parcourt 180 km.'), H('Tout dépend du repère', 'Un objet peut être immobile par rapport à toi et en mouvement par rapport au sol.')], H('Pour aller plus loin', 'La lumière parcourt environ 300 000 km en une seconde : elle pourrait faire 7 fois le tour de la Terre pendant que tu claques des doigts !'));
  L('ST14', [H('Un robot obéissant', 'Un robot ne devine rien : il fait exactement ce qu’on lui dit. Si on se trompe, il se trompe aussi !'), H('La recette', 'Une recette de crêpes, c’est déjà un programme : des étapes, dans l’ordre.')], [H('Un algorithme', 'C’est une suite d’instructions précises : avance, tourne à droite, avance… On l’écrit pour un robot ou un ordinateur : c’est programmer.'), V('Se repérer', 'Attention : « tourne à droite » se fait du point de vue du robot, pas du tien.', () => grid(2, 2)), H('Boucles et bugs', 'Une boucle répète des instructions (« répète 4 fois »). Une erreur s’appelle un bug : on la cherche et on la corrige.')], H('Pour aller plus loin', 'Le premier « bug » informatique était… un vrai insecte ! En 1947, une mite coincée dans un ordinateur l’empêchait de fonctionner.'));
  L('ST15', [H('Qu’y a-t-il dans la boîte ?', 'Sous le clavier et derrière l’écran, que se passe-t-il quand tu cliques ?'), H('Des 0 et des 1', 'Ta photo préférée, pour l’ordinateur, c’est une immense suite de 0 et de 1 !')], [H('Entrées et sorties', 'Entrées : clavier, souris, micro, webcam (on donne des informations). Sorties : écran, imprimante, haut-parleurs (l’ordinateur nous répond).'), H('À l’intérieur', 'Le processeur calcule, la mémoire vive travaille, le stockage garde les fichiers. Tout est codé en binaire, avec des 0 et des 1.'), H('Les programmes', 'Un logiciel est une suite d’instructions écrites par des humains. L’ordinateur ne réfléchit pas : il les exécute très vite. Protège tes comptes avec un bon mot de passe.')], H('Pour aller plus loin', 'Le premier ordinateur électronique, l’ENIAC (1946), pesait 30 tonnes et occupait une grande salle. Un téléphone d’aujourd’hui est des millions de fois plus puissant !'));
  L('ST16', [H('La vie partout', 'Dans une simple poignée de terre de jardin, il y a des milliers d’êtres vivants : vers, insectes, champignons, bactéries…'), H('Les abeilles en danger', 'Sans elles, pas de pommes, de fraises ni de cerises. Pourquoi disparaissent-elles ?')], [H('La biodiversité', 'C’est la variété des êtres vivants et des milieux, et tous les liens entre eux, comme dans les chaînes alimentaires.'), H('Les menaces', 'Destruction des forêts et des haies, pollution, pesticides, espèces invasives, surpêche, réchauffement climatique.'), H('Agir', 'Planter des haies, créer une mare, installer un hôtel à insectes, laisser des herbes folles, ne pas cueillir les fleurs protégées. La France a 11 parcs nationaux.')], H('Pour aller plus loin', 'Un seul chêne peut abriter plus de 300 espèces d’insectes, d’oiseaux, de mousses et de champignons !'));
  L('MU7', [H('Chut !', 'En musique, se taire au bon moment est aussi important que jouer. Les silences s’écrivent !'), H('UN-deux-trois', 'Pourquoi la valse donne-t-elle envie de tourner ? Parce qu’elle se compte à 3 temps.')], [H('Les silences', 'Le soupir dure 1 temps (comme la noire). Le demi-soupir : ½ temps (la croche). La demi-pause : 2 temps (la blanche). La pause : 4 temps (la ronde).'), H('Les mesures', 'Les barres de mesure découpent la musique en mesures de même durée : 2, 3 ou 4 temps. Le premier temps est le temps fort.'), H('Remplir une mesure', 'Dans une mesure à 4 temps : 4 noires, ou 2 blanches, ou 1 ronde… ou des silences !')], H('Pour aller plus loin', 'Le compositeur John Cage a écrit en 1952 un morceau, « 4′33″ », où le pianiste ne joue… aucune note pendant 4 minutes 33 secondes !'));
  L('MU8', [H('Le tour du monde en musique', 'Samba, flamenco, reggae, jazz : chaque pays a ses rythmes et ses danses.'), H('Des instruments étonnants', 'Un tube de bois creusé par les termites, un sac d’air sous le bras : quels sont ces instruments ?')], [H('Des danses et des styles', 'La samba (Brésil), le flamenco (Espagne), le reggae (Jamaïque), le tango (Argentine), le jazz (États-Unis, né à La Nouvelle-Orléans).'), H('Des instruments', 'Le djembé et la kora (Afrique de l’Ouest), le didgeridoo (Australie), le sitar (Inde), la cornemuse (Écosse), la balalaïka (Russie), le koto (Japon).')], H('Pour aller plus loin', 'Le 21 juin, c’est la fête de la Musique, créée en France en 1982. Elle est aujourd’hui fêtée dans plus de 100 pays !'));
  L('MU9', [H('Les chansons de nos grands-parents', 'Certaines comptines ont plus de 200 ans et sont encore chantées dans toutes les écoles !'), H('Les grandes voix', 'Édith Piaf, Charles Trenet, Jacques Brel : leurs chansons ont fait le tour du monde.')], [H('Les comptines', 'Frère Jacques (que l’on chante en canon), Au clair de la lune, Sur le pont d’Avignon, À la claire fontaine.'), H('Les grands chanteurs', 'Édith Piaf (La Vie en rose), Charles Trenet (La Mer), Jacques Brel (Ne me quitte pas), Georges Brassens (Les Copains d’abord).'), H('L’hymne national', 'La Marseillaise a été écrite par Rouget de Lisle en 1792. Elle est l’hymne de la France depuis 1879.')], H('Pour aller plus loin', '« Frère Jacques » est connu dans le monde entier : on le chante en anglais (« Are you sleeping, Brother John? »), en allemand, en chinois…'));
  L('AP7', [H('Le tableau qui creuse le mur', 'Certains tableaux donnent l’impression qu’on pourrait entrer dedans. Quel est leur secret ?'), H('Les rails qui se rejoignent', 'Regarde une longue route droite : ses bords semblent se toucher au loin. Pourtant, ils sont parallèles !')], [V('Ligne d’horizon et point de fuite', 'L’horizon est à hauteur des yeux. Les lignes parallèles qui s’éloignent se rejoignent en un point de fuite, sur l’horizon.', persp), H('Loin = petit', 'Plus un objet est loin, plus il est dessiné petit et près de l’horizon. Les couleurs lointaines sont plus pâles et bleutées.'), H('Une invention de la Renaissance', 'Au XVe siècle, en Italie, Brunelleschi et les peintres de la Renaissance perfectionnent ces règles.')], H('Pour aller plus loin', 'Des artistes s’amusent à tromper l’œil avec la perspective : ce sont les « trompe-l’œil », peints sur les murs des villes, qui semblent ouvrir des fenêtres ou des escaliers.'));
  L('AP8', [H('Achète-moi !', 'Dans la rue, à la télé, sur Internet : chaque jour, tu vois des centaines de publicités. Comment fonctionnent-elles ?'), H('Une affiche en un clin d’œil', 'Une affiche doit être comprise en quelques secondes, même en passant à vélo.')], [H('Les éléments', 'L’image, le slogan (phrase courte), le logo (symbole de la marque), les couleurs et la taille des lettres.'), H('Le but', 'Une publicité veut convaincre une cible précise (enfants, parents, sportifs) d’acheter. Une affiche de spectacle informe : titre, date, lieu.'), H('L’esprit critique', 'Les images sont souvent retouchées. Demande-toi : qui parle ? à qui ? pour obtenir quoi ?')], H('Pour aller plus loin', 'Les affiches de Toulouse-Lautrec, pour le Moulin-Rouge vers 1890, sont devenues des œuvres d’art exposées dans les musées.'));
  L('AP9', [H('Des images qui bougent', 'Dessine un bonhomme sur chaque page d’un carnet, en changeant un peu sa jambe : feuillette vite… il marche !'), H('Le premier film', 'En 1895, des spectateurs auraient eu peur d’un train qui arrivait vers eux… sur l’écran !')], [H('La photographie', 'Vers 1827, Nicéphore Niépce fixe l’une des premières photographies. Il a fallu des heures de pose ! Aujourd’hui, une photo se prend en un millième de seconde.'), H('Le cinéma', 'En 1895, les frères Lumière présentent leur cinématographe à Paris. 24 images par seconde donnent l’illusion du mouvement.'), H('L’animation', 'Dessins animés, folioscope, image par image avec de la pâte à modeler ou des figurines : on bouge un peu le personnage entre chaque image.')], H('Pour aller plus loin', 'Pour un long dessin animé, il faut plus de 100 000 dessins ! Aujourd’hui, les ordinateurs aident les animateurs à calculer les images intermédiaires.'));
  L('AP10', [H('36 000 ans d’art', 'Des chevaux peints dans une grotte aux tags sur les murs des villes : l’art accompagne l’humanité depuis toujours.'), H('Une frise des chefs-d’œuvre', 'Saurais-tu ranger Lascaux, la Joconde et les Nymphéas dans l’ordre ?')], [H('De la Préhistoire au Moyen Âge', 'Préhistoire : grottes Chauvet et Lascaux. Antiquité : pyramides, Parthénon, Colisée. Moyen Âge : cathédrales gothiques, vitraux, tapisserie de Bayeux.'), H('Des Temps modernes à aujourd’hui', 'Renaissance : la Joconde. XVIIe siècle : Versailles. XIXe siècle : l’impressionnisme (Monet). XXe siècle : le cubisme (Picasso). Aujourd’hui : street art, art numérique.')], H('Pour aller plus loin', 'La grotte de Lascaux est fermée au public pour protéger les peintures. Les visiteurs découvrent une copie parfaite, Lascaux IV, réalisée au millimètre près.'));
  L('SP8', [H('Des sports venus d’Amérique', 'Le hockey sur glace est roi au Canada, le baseball aux États-Unis. Connais-tu leurs règles ?'), H('Crosse, batte, palet', 'Chaque sport a son matériel. Ne confonds pas !')], [H('Le hockey', 'Sur glace : 6 joueurs par équipe (dont le gardien), une crosse, un palet. Sur gazon : 11 joueurs, une crosse et une balle.'), H('Le baseball', '9 joueurs par équipe, une batte, une balle, 4 bases. Le batteur frappe et court de base en base. 3 prises et il est éliminé. Le home run : le tour complet d’un coup !')], H('Pour aller plus loin', 'Le hockey sur glace est l’un des sports d’équipe les plus rapides : le palet peut dépasser 150 km/h !'));
  L('SP9', [H('La voie de la souplesse', 'Au judo, un petit peut faire tomber un grand. Comment ? En utilisant la force de l’adversaire !'), H('Le salut', 'Avant et après chaque combat, les judokas se saluent. Pourquoi ?')], [H('Le judo', 'Né au Japon en 1882. On porte un judogi, on combat sur un tatami. On projette et on immobilise, sans frapper. Ippon = victoire immédiate.'), H('Les ceintures', 'Blanche, jaune, orange, verte, bleue, marron, puis noire. Le code moral : politesse, respect, courage, contrôle de soi…'), H('D’autres sports de combat', 'Boxe (avec des gants), karaté, lutte, escrime (fleuret, épée, sabre). Toujours avec des règles strictes pour se protéger.')], H('Pour aller plus loin', 'La France est l’un des pays où l’on pratique le plus le judo au monde, avec plus de 500 000 licenciés.'));
  L('SP10', [H('Voler sur la poutre', 'Sauts, équilibres, rotations : les gymnastes semblent défier la pesanteur.'), H('Des agrès différents', 'Les filles ont la poutre, les garçons les anneaux… qui pratique quoi ?')], [H('Les agrès', 'Femmes (4) : saut, barres asymétriques, poutre, sol. Hommes (6) : sol, cheval d’arçons, anneaux, saut, barres parallèles, barre fixe.'), H('Les figures', 'Roulade, roue, ATR (appui tendu renversé), saut de mains… Des juges notent la difficulté et la perfection. La magnésie évite de glisser.')], H('Pour aller plus loin', 'En 1976, la Roumaine Nadia Comaneci a obtenu le premier 10 parfait de l’histoire. Le tableau d’affichage n’était pas prévu pour : il a affiché 1,00 !'));
  L('SP11', [H('La Grande Boucle', 'Chaque été, des millions de spectateurs se pressent au bord des routes pour voir passer le Tour de France.'), H('Les maillots', 'Jaune, vert, blanc, à pois : chaque couleur raconte quelque chose.')], [H('Le Tour', 'Créé en 1903, il dure environ 3 semaines et compte 21 étapes. Arrivée le plus souvent à Paris, sur les Champs-Élysées.'), H('Les maillots', 'Jaune : premier du classement général. À pois rouges : meilleur grimpeur. Vert : meilleur sprinteur. Blanc : meilleur jeune.'), H('À vélo en sécurité', 'Le casque est obligatoire pour les moins de 12 ans. Des freins qui marchent, un éclairage, et le respect du code de la route.')], H('Pour aller plus loin', 'Le maillot jaune a cette couleur car le journal qui organisait le Tour, L’Auto, était imprimé sur du papier jaune.'));
  L('SP12', [H('Les héros du sport', 'Riner, Marchand, Zidane, Bolt : ils ont fait vibrer des millions de personnes.'), H('Le secret des champions', 'Talent ? Surtout du travail, de la persévérance… et beaucoup de défaites avant les victoires.')], [H('Champions français', 'Teddy Riner (judo, 11 titres mondiaux), Léon Marchand (natation, 4 titres olympiques à Paris 2024), Zinédine Zidane (football, Coupe du monde 1998), Marie-José Pérec (athlétisme), Antoine Dupont (rugby).'), H('Champions du monde entier', 'Usain Bolt (100 m en 9″58), Michael Phelps (23 médailles d’or olympiques), Rafael Nadal (14 Roland-Garros), Simone Biles (gymnastique).')], H('Pour aller plus loin', 'Aux Jeux paralympiques, des athlètes en situation de handicap réalisent des performances extraordinaires. Marie-Amélie Le Fur, par exemple, a été plusieurs fois championne paralympique.'));
})(typeof window !== 'undefined' ? window : globalThis);
