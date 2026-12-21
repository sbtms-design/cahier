/* Module Anglais, second lot (CE2 au CM2) : vocabulaire (maison, école, nourriture, vêtements, météo, loisirs, ville, métiers), can / can't, présent simple, présent en -ing, consignes, histoires à écouter, chemin, achats, journée, avis, lecture, et culture des pays anglophones. */
(function (g) {
  const A = g.A;
  const { R, pick, shuffle } = A;
  const { qcm, typed, listenBox, bigPic, bigTxt, en, numW, lesson, capE } = A.EN;

  const sub = A.subject('anglais');
  const add = [
    { code: 'EE3', domain: 'E', title: 'Comprendre les consignes de la classe', short: 'Les consignes', level: 'CE2', prereq: [] },
    { code: 'EV8', domain: 'V', title: 'L’école et la trousse', short: 'L’école', level: 'CE2', prereq: [] },
    { code: 'EV9', domain: 'V', title: 'La nourriture', short: 'La nourriture', level: 'CE2', prereq: [] },
    { code: 'EV7', domain: 'V', title: 'La maison', short: 'La maison', level: 'CE2', prereq: [] },
    { code: 'EV10', domain: 'V', title: 'Les vêtements', short: 'Les vêtements', level: 'CM1', prereq: ['EV2'] },
    { code: 'EV11', domain: 'V', title: 'Le temps qu’il fait', short: 'La météo', level: 'CM1', prereq: ['EV6'] },
    { code: 'EV12', domain: 'V', title: 'Sports et loisirs', short: 'Sports et loisirs', level: 'CM1', prereq: [] },
    { code: 'EG3', domain: 'G', title: 'can / can’t : savoir, pouvoir', short: 'can / can’t', level: 'CM1', prereq: ['EG1'] },
    { code: 'EP3', domain: 'P', title: 'Faire des achats : prix et politesse', short: 'Faire des achats', level: 'CM1', prereq: ['EV1'] },
    { code: 'EC1', domain: 'C', title: 'Londres et le Royaume-Uni', short: 'Londres et le Royaume-Uni', level: 'CM1', prereq: [] },
    { code: 'EC2', domain: 'C', title: 'Les fêtes : Halloween, Christmas, Thanksgiving…', short: 'Les fêtes', level: 'CM1', prereq: [] },
    { code: 'EL1', domain: 'L', title: 'Lire un court texte : carte postale, message, récit', short: 'Lire un texte', level: 'CM1', prereq: ['EG2'] },
    { code: 'EV13', domain: 'V', title: 'La ville', short: 'La ville', level: 'CM2', prereq: [] },
    { code: 'EV14', domain: 'V', title: 'Les métiers', short: 'Les métiers', level: 'CM2', prereq: [] },
    { code: 'EG4', domain: 'G', title: 'Le présent simple : I play, she plays', short: 'Le présent simple', level: 'CM2', prereq: ['EG2'] },
    { code: 'EG5', domain: 'G', title: 'Le présent en -ing : I am playing', short: 'Le présent en -ing', level: 'CM2', prereq: ['EG1'] },
    { code: 'EP2', domain: 'P', title: 'Demander et indiquer son chemin', short: 'Demander son chemin', level: 'CM2', prereq: ['EV13'] },
    { code: 'EP4', domain: 'P', title: 'L’heure et ma journée', short: 'Raconter sa journée', level: 'CM2', prereq: ['EV1'] },
    { code: 'EP5', domain: 'P', title: 'Dire ce que l’on aime et donner son avis', short: 'Donner son avis', level: 'CM2', prereq: ['EG2'] },
    { code: 'EE4', domain: 'E', title: 'Comprendre une petite histoire à l’oral', short: 'Écouter une histoire', level: 'CM2', prereq: ['EE2', 'EL1'] },
    { code: 'EC3', domain: 'C', title: 'Les pays anglophones', short: 'Les pays anglophones', level: 'CM2', prereq: ['EC1'] },
  ];
  for (const n of add) if (!sub.notions.some((m) => m.code === n.code)) sub.notions.push(n);
  Object.assign(sub.upcoming, { P: [], E: ['Chansons et comptines'], V: [], G: [], L: ['Écrire un message'], C: [] });
  const st = (p, c) => ((p.notions || {})[c] || {}).stars || 0;
  A.BADGES_EXTRA = (A.BADGES_EXTRA || []).concat([
    { id: 'london', name: 'London calling', desc: 'Londres, les fêtes et les pays anglophones réussis', test: (p) => ['EC1', 'EC2', 'EC3'].every((c) => st(p, c) >= 1) },
    { id: 'wordbook', name: 'Dictionnaire vivant', desc: 'Les 8 nouveaux thèmes de vocabulaire réussis', test: (p) => ['EV7', 'EV8', 'EV9', 'EV10', 'EV11', 'EV12', 'EV13', 'EV14'].every((c) => st(p, c) >= 1) },
  ]);

  const W = (e, f, pic, alt) => ({ e, f, pic, alt });
  const lc = (f) => f.replace(/^(le |la |les |l’|un |une |des )/, '');
  /* ===================== Vocabulaire : générateur commun ===================== */
  // Une liste de mots [anglais, français avec article, emoji ?] ; palier 1 : image ou écoute ; 2 : français → anglais ; 3 : écrire
  function vocab(code, words) {
    const withPic = words.filter((w) => w.pic);
    const picQ = () => { const w = pick(withPic); return qcm(code, 'vue|' + w.e, 'Comment dit-on cela en anglais ?', w.e, withPic.map((x) => x.e), { n: 3, enChoices: true, visual: bigPic(w.pic), hint: 'Dis d’abord le mot en français, puis cherche-le en anglais.', solution: `${w.pic} ${en(w.e)} : ${w.f}.` }); };
    const earQ = () => { const w = pick(withPic); return qcm(code, 'ecoute|' + w.e, 'Écoute, puis touche la bonne image.', w.pic, withPic.map((x) => x.pic), { n: 4, big: true, say: `Écoute : ${en(w.e)}`, listen: true, visual: listenBox(w.e), hint: 'Touche « Lentement » pour bien entendre.', solution: `${en(w.e)}, c’est ${w.f} ${w.pic}.` }); };
    const frQ = () => { const w = pick(words); return qcm(code, 'fe|' + w.e, `Comment dit-on « ${w.f} » en anglais ?`, w.e, words.map((x) => x.e), { enChoices: true, hint: 'Pense à la leçon. Certains mots ressemblent au français, d’autres pas du tout !', solution: `« ${w.f} » se dit ${en(w.e)}.` }); };
    const efQ = () => { const w = pick(words); return qcm(code, 'ef|' + w.e, `Que veut dire ${en(w.e)} ?`, w.f, words.map((x) => x.f), { say: `Que veut dire ${en(w.e)} ?`, hint: 'Écoute le mot et cherche s’il ressemble à un mot français.', solution: `${en(w.e)} veut dire « ${w.f} ».` }); };
    const typQ = () => { const w = pick(words.filter((x) => x.e.length <= 12)); return typed(code, 'ecr|' + w.e, `Comment s’écrit « ${w.f} » en anglais ?`, [w.e, ...(w.alt || [])], { visual: w.pic ? bigPic(w.pic) : bigTxt(lc(w.f)), fr: lc(w.f), hint: `Il commence par ${w.e[0]} et a ${w.e.replace(/ /g, '').length} lettres.`, solution: `${en(w.e)} : ${w.f}.` }); };
    A.GEN[code] = {
      main: (tier) => (tier <= 1 ? (A.chance(0.5) ? picQ() : earQ()) : tier === 2 ? (A.chance(0.6) ? frQ() : efQ()) : A.chance(0.6) ? typQ() : frQ()),
      defi: () => (A.chance(0.5) ? typQ() : efQ()),
    };
  }
  const vlesson = (code, hooks, words, extra, plus) => {
    const list = (ws) => ws.map((w) => `${w.pic ? w.pic + ' ' : ''}[[${w.e}]] : ${w.f}`).join(' · ');
    const half = Math.ceil(words.length / 2);
    A.LESSONS[code] = lesson({ hooks, screens: [{ title: 'Les mots (1)', text: list(words.slice(0, half)) }, { title: 'Les mots (2)', text: list(words.slice(half)) }, ...extra, 'ex', 'check'], plus });
  };

  const HOUSE = [W('house', 'la maison', '🏠'), W('door', 'la porte', '🚪'), W('window', 'la fenêtre', '🪟'), W('chair', 'la chaise', '🪑'), W('bed', 'le lit', '🛏️'), W('sofa', 'le canapé', '🛋️'), W('bath', 'la baignoire', '🛁'), W('toilet', 'les toilettes', '🚽'), W('key', 'la clé', '🔑'), W('mirror', 'le miroir', '🪞'), W('clock', 'l’horloge', '🕰️'), W('kitchen', 'la cuisine'), W('bedroom', 'la chambre'), W('bathroom', 'la salle de bains'), W('living room', 'le salon'), W('garden', 'le jardin'), W('table', 'la table')];
  vocab('EV7', HOUSE);
  const SCHOOL = [W('pencil', 'le crayon', '✏️'), W('pen', 'le stylo', '🖊️'), W('book', 'le livre', '📕'), W('ruler', 'la règle', '📏'), W('scissors', 'les ciseaux', '✂️'), W('schoolbag', 'le cartable', '🎒'), W('notebook', 'le cahier', '📓'), W('computer', 'l’ordinateur', '💻'), W('teacher', 'le maître, la maîtresse', '🧑‍🏫'), W('rubber', 'la gomme', null, ['eraser']), W('glue', 'la colle'), W('pencil case', 'la trousse'), W('board', 'le tableau'), W('classroom', 'la salle de classe'), W('desk', 'le bureau, la table d’écolier')];
  vocab('EV8', SCHOOL);
  const FOOD = [W('apple', 'la pomme', '🍎'), W('banana', 'la banane', '🍌'), W('bread', 'le pain', '🍞'), W('cheese', 'le fromage', '🧀'), W('egg', 'l’œuf', '🥚'), W('milk', 'le lait', '🥛'), W('cake', 'le gâteau', '🍰'), W('chicken', 'le poulet', '🍗'), W('carrot', 'la carotte', '🥕'), W('strawberry', 'la fraise', '🍓'), W('pizza', 'la pizza', '🍕'), W('chips', 'les frites', '🍟'), W('ice cream', 'la glace', '🍦'), W('tomato', 'la tomate', '🍅'), W('rice', 'le riz', '🍚'), W('water', 'l’eau', '💧'), W('juice', 'le jus de fruits'), W('breakfast', 'le petit-déjeuner'), W('lunch', 'le déjeuner'), W('dinner', 'le dîner')];
  vocab('EV9', FOOD);
  const CLOTHES = [W('T-shirt', 'le tee-shirt', '👕'), W('trousers', 'le pantalon', '👖', ['pants']), W('dress', 'la robe', '👗'), W('shoes', 'les chaussures', '👞'), W('hat', 'le chapeau', '🎩'), W('cap', 'la casquette', '🧢'), W('scarf', 'l’écharpe', '🧣'), W('gloves', 'les gants', '🧤'), W('coat', 'le manteau', '🧥'), W('socks', 'les chaussettes', '🧦'), W('boots', 'les bottes', '👢'), W('shorts', 'le short', '🩳'), W('glasses', 'les lunettes', '👓'), W('skirt', 'la jupe'), W('jumper', 'le pull', null, ['sweater'])];
  vocab('EV10', CLOTHES);
  const WEATHER = [W('It’s sunny.', 'Il fait soleil.', '☀️'), W('It’s raining.', 'Il pleut.', '🌧️'), W('It’s snowing.', 'Il neige.', '❄️'), W('It’s windy.', 'Il y a du vent.', '🌬️'), W('It’s cloudy.', 'C’est nuageux.', '☁️'), W('It’s hot.', 'Il fait chaud.', '🥵'), W('It’s cold.', 'Il fait froid.', '🥶'), W('It’s stormy.', 'Il y a de l’orage.', '⛈️'), W('It’s foggy.', 'Il y a du brouillard.', '🌫️')];
  const wxPic = () => { const w = pick(WEATHER); return qcm('EV11', 'wx|' + w.e, `What’s the weather like? Quel temps fait-il ?`, w.e, WEATHER.map((x) => x.e), { enChoices: true, say: `${en('What’s the weather like?')}`, visual: bigPic(w.pic), hint: 'sun = soleil, rain = pluie, snow = neige, wind = vent, cloud = nuage.', solution: `${w.pic} ${en(w.e)} : ${w.f}` }); };
  const wxEar = () => { const w = pick(WEATHER); return qcm('EV11', 'wxe|' + w.e, 'Écoute la météo, puis touche la bonne image.', w.pic, WEATHER.map((x) => x.pic), { n: 4, big: true, say: `Écoute : ${en(w.e)}`, listen: true, visual: listenBox(w.e), hint: 'Repère le mot important : sunny, raining, snowing, windy…', solution: `${en(w.e)} : ${w.f} ${w.pic}` }); };
  const wxFr = () => { const w = pick(WEATHER); return qcm('EV11', 'wxf|' + w.e, `Comment dit-on « ${w.f} » en anglais ?`, w.e, WEATHER.map((x) => x.e), { enChoices: true, hint: 'It’s… : c’est le début de presque toutes les phrases de météo.', solution: `« ${w.f} » se dit ${en(w.e)}` }); };
  const SEAS = [['spring', 'le printemps'], ['summer', 'l’été'], ['autumn', 'l’automne'], ['winter', 'l’hiver']];
  const wxSeason = () => { const [s, f] = pick(SEAS); return qcm('EV11', 'sea|' + s, `Que veut dire ${en(s)} ?`, f, SEAS.map((x) => x[1]), { say: `Que veut dire ${en(s)} ?`, hint: 'winter : il neige ; summer : il fait chaud.', solution: `${en(s)} : ${f}. En anglais américain, l’automne se dit aussi ${en('fall')}.` }); };
  A.GEN.EV11 = { main: (t) => (t <= 1 ? (A.chance(0.5) ? wxPic() : wxEar()) : A.chance(0.6) ? wxFr() : t >= 3 ? wxSeason() : wxPic()), defi: () => (A.chance(0.5) ? wxFr() : wxSeason()) };
  const SPORT = [W('football', 'le football', '⚽'), W('tennis', 'le tennis', '🎾'), W('basketball', 'le basket', '🏀'), W('swimming', 'la natation', '🏊'), W('cycling', 'le vélo', '🚴'), W('running', 'la course à pied', '🏃'), W('skiing', 'le ski', '⛷️'), W('horse riding', 'l’équitation', '🏇'), W('dancing', 'la danse', '💃'), W('reading', 'la lecture', '📖'), W('painting', 'la peinture', '🎨'), W('video games', 'les jeux vidéo', '🎮'), W('music', 'la musique', '🎵')];
  vocab('EV12', SPORT);
  const TOWN = [W('school', 'l’école', '🏫'), W('hospital', 'l’hôpital', '🏥'), W('bakery', 'la boulangerie', '🥖'), W('supermarket', 'le supermarché', '🛒'), W('library', 'la bibliothèque', '📚'), W('post office', 'la poste', '🏤'), W('station', 'la gare', '🚉'), W('museum', 'le musée', '🏛️'), W('church', 'l’église', '⛪'), W('cinema', 'le cinéma', '🎦'), W('bank', 'la banque', '🏦'), W('park', 'le parc'), W('street', 'la rue'), W('town hall', 'la mairie'), W('swimming pool', 'la piscine')];
  vocab('EV13', TOWN);
  const JOBS = [W('doctor', 'le médecin', '🧑‍⚕️'), W('farmer', 'l’agriculteur', '🧑‍🌾'), W('cook', 'le cuisinier', '🧑‍🍳'), W('firefighter', 'le pompier', '🧑‍🚒'), W('police officer', 'le policier', '👮'), W('pilot', 'le pilote', '🧑‍✈️'), W('astronaut', 'l’astronaute', '🧑‍🚀'), W('singer', 'le chanteur', '🧑‍🎤'), W('mechanic', 'le mécanicien', '🧑‍🔧'), W('scientist', 'le scientifique', '🧑‍🔬'), W('artist', 'l’artiste', '🧑‍🎨'), W('nurse', 'l’infirmier, l’infirmière'), W('vet', 'le vétérinaire'), W('baker', 'le boulanger'), W('dentist', 'le dentiste')];
  vocab('EV14', JOBS);

  /* ===================== EE3 : consignes ===================== */
  const CONS = [W('Listen!', 'Écoute !', '👂'), W('Look!', 'Regarde !', '👀'), W('Sit down!', 'Assieds-toi !', '🪑'), W('Stand up!', 'Lève-toi !', '🧍'), W('Open your book!', 'Ouvre ton livre !', '📖'), W('Close the door!', 'Ferme la porte !', '🚪'), W('Be quiet!', 'Silence !', '🤫'), W('Raise your hand!', 'Lève la main !', '✋'), W('Repeat!', 'Répète !', '🔁'), W('Write!', 'Écris !', '✍️'), W('Draw!', 'Dessine !', '🖍️'), W('Cut!', 'Découpe !', '✂️'), W('Read!', 'Lis !', '📚'), W('Come here!', 'Viens ici !', '👋')];
  const consEar = (tier) => { const pool = tier <= 1 ? CONS.slice(0, 8) : CONS; const w = pick(pool); return qcm('EE3', 'ce|' + w.e, 'Écoute la consigne. Que dois-tu faire ?', w.f, pool.map((x) => x.f), { say: `Écoute : ${en(w.e)}`, listen: true, visual: listenBox(w.e), hint: 'Écoute plusieurs fois. Quel mot reconnais-tu ?', solution: `${en(w.e)} : ${w.f} ${w.pic}` }); };
  const consPic = () => { const w = pick(CONS); return qcm('EE3', 'cp|' + w.e, 'Quelle consigne correspond à l’image ?', w.e, CONS.map((x) => x.e), { n: 3, enChoices: true, visual: bigPic(w.pic), hint: 'Regarde bien le dessin, puis lis chaque consigne à voix haute.', solution: `${w.pic} ${en(w.e)} : ${w.f}` }); };
  const CLASSQ = [['Can you repeat, please?', 'Tu peux répéter, s’il te plaît ?'], ['I don’t understand.', 'Je ne comprends pas.'], ['How do you say “chien” in English?', 'Comment dit-on « chien » en anglais ?'], ['Can I go to the toilet, please?', 'Je peux aller aux toilettes, s’il te plaît ?'], ['I’ve finished!', 'J’ai fini !']];
  const classQ = () => { const [e, f] = pick(CLASSQ); return qcm('EE3', 'cq|' + e, `Que veut dire ${en(e)} ?`, f, CLASSQ.map((x) => x[1]), { say: `Que veut dire ${en(e)} ?`, hint: 'Repère les mots que tu connais : please, understand, English…', solution: `${en(e)} : ${f}` }); };
  A.GEN.EE3 = { main: (t) => (t <= 1 ? consEar(1) : t === 2 ? (A.chance(0.5) ? consPic() : consEar(2)) : A.chance(0.5) ? classQ() : consEar(3)), defi: () => (A.chance(0.5) ? classQ() : consPic()) };

  /* ===================== EG3 : can / can’t ===================== */
  // [sujet, action, peut ?, emoji]
  const CAN = [['A bird', 'fly', 1, '🐦'], ['A fish', 'swim', 1, '🐟'], ['A fish', 'walk', 0, '🐟'], ['A penguin', 'fly', 0, '🐧'], ['A penguin', 'swim', 1, '🐧'], ['A snake', 'run', 0, '🐍'], ['A kangaroo', 'jump', 1, '🦘'], ['A dog', 'talk', 0, '🐶'], ['A monkey', 'climb trees', 1, '🐵'], ['An elephant', 'fly', 0, '🐘'], ['A parrot', 'talk', 1, '🦜'], ['A horse', 'run fast', 1, '🐴'], ['A turtle', 'run fast', 0, '🐢'], ['A duck', 'swim', 1, '🦆'], ['A cat', 'read', 0, '🐱']];
  const canQ = () => { const [s, v, ok, pic] = pick(CAN); const good = ok ? 'can' : 'can’t'; return qcm('EG3', 'c|' + s + v, `Complète : ${en(`${s} ___ ${v}.`)}`, good, ['can', 'can’t'], { say: `Complète : ${en(`${s} … ${v}.`)}`, visual: bigPic(pic), hint: 'can = peut, sait faire ; can’t (cannot) = ne peut pas.', solution: `${en(`${s} ${good} ${v}.`)} ${ok ? '' : 'can’t = cannot : ne peut pas.'}`.trim() }); };
  const CANS = [['I can swim.', 'Je sais nager.', ['Je nage.', 'Je ne sais pas nager.', 'Tu sais nager.']], ['She can’t ride a bike.', 'Elle ne sait pas faire de vélo.', ['Elle sait faire du vélo.', 'Il ne sait pas faire de vélo.', 'Elle fait du vélo.']], ['Can you play the piano?', 'Tu sais jouer du piano ?', ['Je sais jouer du piano.', 'Tu joues du piano maintenant ?', 'Il sait jouer du piano.']], ['We can play football.', 'Nous savons jouer au football.', ['Nous ne savons pas jouer au football.', 'Vous savez jouer au football.', 'Ils jouent au football.']], ['Can I open the window?', 'Est-ce que je peux ouvrir la fenêtre ?', ['Ouvre la fenêtre !', 'Tu peux ouvrir la fenêtre.', 'Je ne peux pas ouvrir la fenêtre.']]];
  const canTr = () => { const [e, f, b] = pick(CANS); return qcm('EG3', 't|' + e, `Que veut dire ${en(e)} ?`, f, b, { say: `Que veut dire ${en(e)} ?`, hint: 'Regarde le sujet (I, you, she, we) et cherche can ou can’t.', solution: `${en(e)} : ${f}` }); };
  const ANSW = [['Can you swim?', 'Yes, I can.', ['Yes, I am.', 'Yes, I have.', 'Yes, I swim.']], ['Can he dance?', 'No, he can’t.', ['No, he isn’t.', 'No, he don’t.', 'No, I can’t.']], ['Can they sing?', 'Yes, they can.', ['Yes, they are.', 'Yes, he can.', 'Yes, they have got.']]];
  const canAns = () => { const [q, gd, bd] = pick(ANSW); return qcm('EG3', 'a|' + q, `Quelle réponse va avec ${en(q)} ?`, gd, bd, { enChoices: true, say: `Quelle réponse va avec ${en(q)} ?`, hint: 'On répond avec le même petit mot que dans la question : Can…? → Yes, … can.', solution: `${en(q)} → ${en(gd)}` }); };
  A.GEN.EG3 = { main: (t) => (t <= 1 ? canQ() : t === 2 ? (A.chance(0.5) ? canQ() : canTr()) : pick([canQ, canTr, canAns])()), defi: () => (A.chance(0.5) ? canAns() : canTr()) };

  /* ===================== EG4 : présent simple ===================== */
  const PS = [['play', 'plays', 'football on Saturdays'], ['like', 'likes', 'pizza'], ['eat', 'eats', 'an apple every day'], ['read', 'reads', 'books in the evening'], ['watch', 'watches', 'TV after school'], ['drink', 'drinks', 'milk at breakfast'], ['go', 'goes', 'to school by bus'], ['live', 'lives', 'in London'], ['speak', 'speaks', 'English at home'], ['have', 'has', 'a dog']];
  const SUBS = [['I', 0], ['You', 0], ['We', 0], ['They', 0], ['He', 1], ['She', 1], ['Tom', 1], ['My sister', 1]];
  const ing = (v) => (/e$/.test(v) && !/ee$/.test(v) ? v.slice(0, -1) + 'ing' : /^(run|swim|sit|get)$/.test(v) ? v + v.slice(-1) + 'ing' : v + 'ing');
  const psQ = () => {
    const [v, v3, o] = pick(PS);
    const [s, third] = pick(SUBS);
    const good = third ? v3 : v;
    const sent = `${s} ___ ${o}.`;
    return qcm('EG4', 'p|' + s + v, `Complète : ${en(sent)}`, good, [v, v3, ing(v), (third ? 'is ' : 'are ') + ing(v)], { enChoices: true, say: `Complète : ${en(`${s} … ${o}.`)}`, hint: 'Au présent simple, on ajoute un s avec he, she, it (ou un prénom). Avec I, you, we, they : pas de s.', solution: `${en(`${s} ${good} ${o}.`)} ${third ? `Avec he, she (ou un prénom), ${v3 === 'has' ? 'have devient has' : v3 === v + 'es' ? 'on ajoute -es' : 'on ajoute -s'}.` : 'Pas de s avec I, you, we, they.'}` });
  };
  const negQ = () => {
    const [s, third] = pick(SUBS);
    const good = third ? 'doesn’t' : 'don’t';
    const o = pick(['like spinach', 'eat meat', 'play the guitar', 'watch TV in the morning']);
    return qcm('EG4', 'n|' + s + o, `Complète à la forme négative : ${en(`${s} ___ ${o}.`)}`, good, ['don’t', 'doesn’t', 'isn’t', 'not'], { enChoices: true, n: 4, hint: 'Négation au présent simple : don’t (do not) + verbe, ou doesn’t (does not) avec he, she, it.', solution: `${en(`${s} ${good} ${o}.`)}` });
  };
  const doQ = () => {
    const [s, third] = pick(SUBS.filter((x) => x[0] !== 'I'));
    const good = third ? 'Does' : 'Do';
    const o = pick(['like chocolate', 'play tennis', 'live in Paris', 'have a cat']);
    const sj = /^(You|We|They|He|She)$/.test(s) ? s.toLowerCase() : s.replace(/^My/, 'your');
    return qcm('EG4', 'q|' + s + o, `Complète la question : ${en(`___ ${sj} ${o}?`)}`, good, ['Do', 'Does', 'Is', 'Are'], { enChoices: true, n: 4, hint: 'Pour poser une question : Do… ? ou Does… ? avec he, she, it.', solution: `${en(`${good} ${sj} ${o}?`)}` });
  };
  A.GEN.EG4 = { main: (t) => (t <= 1 ? psQ() : t === 2 ? (A.chance(0.6) ? psQ() : negQ()) : pick([psQ, negQ, doQ])()), defi: () => pick([negQ, doQ])() };

  /* ===================== EG5 : présent en -ing ===================== */
  const ING = [['run', '🏃'], ['swim', '🏊'], ['dance', '💃'], ['sit', '🪑'], ['write', '✍️'], ['play', '⚽'], ['eat', '🍽️'], ['read', '📖'], ['sleep', '😴'], ['jump', '🦘'], ['sing', '🎤'], ['cook', '🧑‍🍳']];
  const BE = [['I', 'am'], ['You', 'are'], ['He', 'is'], ['She', 'is'], ['The dog', 'is'], ['We', 'are'], ['They', 'are'], ['My friends', 'are']];
  const ingQ = (tier) => {
    const [v, pic] = pick(ING);
    const [s, be] = pick(BE);
    const good = `${be} ${ing(v)}`;
    const other = be === 'am' ? 'is' : be === 'is' ? 'are' : 'is';
    const bad = [`${other} ${ing(v)}`, ing(v), `${be} ${v}`, `${be} ${v}ing`, `${be} ${v}s`];
    return qcm('EG5', 'i|' + s + v, `Look! Complète : ${en(`${s} ___ now.`)} (${v})`, good, bad, { enChoices: true, visual: bigPic(pic), hint: 'Présent en -ing = am / is / are + verbe en -ing. Attention : run → running, swim → swimming, dance → dancing.', solution: `${en(`${s} ${good} now.`)} ${ing(v) !== v + 'ing' ? `On écrit ${en(ing(v))}.` : ''}`.trim() });
  };
  const ingSpell = () => { const [v] = pick(ING.filter((x) => ing(x[0]) !== x[0] + 'ing' || A.chance(0.3))); const good = ing(v); return qcm('EG5', 's|' + v, `Comment s’écrit ${en(v)} avec -ing ?`, good, [v + 'ing', v + v.slice(-1) + 'ing', v.replace(/e$/, '') + 'ing', v + 'eing'], { enChoices: true, hint: 'Un e final disparaît (dance → dancing). Une seule voyelle + une consonne : on double (swim → swimming).', solution: `${en(v)} → ${en(good)}` }); };
  const whatQ = () => { const [v, pic] = pick(ING); return qcm('EG5', 'w|' + v, `${en('What are you doing?')} Réponds pour l’image.`, `I’m ${ing(v)}.`, ING.map((x) => `I’m ${ing(x[0])}.`), { n: 3, enChoices: true, say: en('What are you doing?'), visual: bigPic(pic), hint: 'What are you doing? = Que fais-tu (en ce moment) ? On répond I’m + verbe en -ing.', solution: `${pic} ${en(`I’m ${ing(v)}.`)}` }); };
  A.GEN.EG5 = { main: (t) => (t <= 1 ? whatQ() : t === 2 ? (A.chance(0.6) ? ingQ(2) : whatQ()) : A.chance(0.6) ? ingQ(3) : ingSpell()), defi: () => (A.chance(0.5) ? ingQ(3) : ingSpell()) };

  /* ===================== EP2 : le chemin ===================== */
  const DIR = [W('Turn left.', 'Tourne à gauche.', '⬅️'), W('Turn right.', 'Tourne à droite.', '➡️'), W('Go straight on.', 'Va tout droit.', '⬆️'), W('Stop!', 'Arrête-toi !', '🛑'), W('Cross the street.', 'Traverse la rue.', '🚸')];
  const PREP = [['next to', 'à côté de'], ['opposite', 'en face de'], ['between', 'entre'], ['behind', 'derrière'], ['in front of', 'devant'], ['on the corner', 'au coin de la rue']];
  const dirQ = () => { const w = pick(DIR); return qcm('EP2', 'd|' + w.e, 'Quelle phrase correspond à la flèche ?', w.e, DIR.map((x) => x.e), { n: 3, enChoices: true, visual: bigPic(w.pic), hint: 'left = gauche, right = droite, straight on = tout droit.', solution: `${w.pic} ${en(w.e)} : ${w.f}` }); };
  const dirEar = () => { const w = pick(DIR); return qcm('EP2', 'de|' + w.e, 'Écoute l’indication, puis touche la bonne flèche.', w.pic, DIR.map((x) => x.pic), { n: 4, big: true, say: `Écoute : ${en(w.e)}`, listen: true, visual: listenBox(w.e), hint: 'left = gauche, right = droite.', solution: `${en(w.e)} : ${w.f} ${w.pic}` }); };
  const prepQ = () => { const [e, f] = pick(PREP); const place = pick(['bank', 'station', 'museum', 'bakery', 'library']); const sent = e === 'between' ? `The school is between the ${place} and the park.` : e === 'on the corner' ? `The school is on the corner of the street.` : `The school is ${e} the ${place}.`; return qcm('EP2', 'p|' + e, `${en(sent)} Que veut dire ${en(e)} ?`, f, PREP.map((x) => x[1]), { say: en(sent), hint: 'Pense aux prépositions de la leçon : next to, opposite, between…', solution: `${en(e)} : ${f}` }); };
  const askQ = () => qcm('EP2', 'ask', 'Comment demander poliment où est la gare ?', 'Excuse me, where is the station, please?', ['Where station?', 'Give me the station!', 'Excuse me, what is your name?', 'The station is here.'], { enChoices: true, hint: 'Excuse me = Excusez-moi ; where = où ; please = s’il vous plaît.', solution: en('Excuse me, where is the station, please?') });
  A.GEN.EP2 = { main: (t) => (t <= 1 ? (A.chance(0.5) ? dirQ() : dirEar()) : t === 2 ? pick([dirQ, dirEar, prepQ])() : pick([prepQ, askQ, dirEar])()), defi: () => pick([prepQ, askQ])() };

  /* ===================== EP3 : faire des achats ===================== */
  const priceTxt = (p, c) => (c === 0 ? `${numW(p)} ${p === 1 ? 'pound' : 'pounds'}` : `${numW(p)} ${p === 1 ? 'pound' : 'pounds'} ${numW(c)}`);
  const priceQ = (tier) => {
    const p = R(1, tier <= 1 ? 10 : 20), c = tier <= 1 ? pick([0, 50]) : pick([0, 20, 30, 40, 50, 60, 75, 80, 90]);
    const fmt = (a, b) => `£${a}${b ? '.' + String(b).padStart(2, '0') : ''}`;
    const good = fmt(p, c);
    const bad = [fmt(p, c === 0 ? 20 : 0), fmt(p + 1, c), fmt(Math.max(1, p - 1), c), c ? fmt(c > 20 ? Math.min(20, Math.floor(c / 10)) : 2, p % 10 * 10) : fmt(p * 10, 0)];
    const s = `It’s ${priceTxt(p, c)}.`;
    return qcm('EP3', 'pr|' + good, 'Écoute le prix. Combien ça coûte ?', good, bad, { say: `Écoute : ${en(s)}`, listen: true, visual: listenBox(s), hint: 'pound = livre (£). Le premier nombre, ce sont les livres ; le second, les pence.', solution: `${en(s)} = ${good}` });
  };
  const SHOP = [['How much is it?', 'C’est combien ?', ['Comment ça va ?', 'Où est-ce ?', 'Quelle heure est-il ?']], ['Can I have an apple, please?', 'Je voudrais une pomme, s’il vous plaît.', ['J’ai une pomme.', 'Tu veux une pomme ?', 'Combien coûte la pomme ?']], ['Here you are.', 'Voici.', ['Tu es là.', 'Au revoir.', 'Combien ?']], ['Thank you. Goodbye!', 'Merci. Au revoir !', ['Bonjour, merci !', 'S’il vous plaît.', 'De rien.']], ['Anything else?', 'Autre chose ?', ['C’est tout.', 'C’est cher.', 'Rien du tout.']]];
  const shopQ = () => { const [e, f, b] = pick(SHOP); return qcm('EP3', 's|' + e, `Que veut dire ${en(e)} ?`, f, b, { say: `Que veut dire ${en(e)} ?`, hint: 'please = s’il vous plaît ; how much = combien (pour un prix).', solution: `${en(e)} : ${f}` }); };
  const curQ = () => pick([() => qcm('EP3', 'cur', 'Quelle est la monnaie du Royaume-Uni ?', 'la livre sterling (£)', ['l’euro (€)', 'le dollar ($)', 'le franc'], { hint: 'Son symbole est £.', solution: 'Au Royaume-Uni, on paie en livres sterling (pounds). 1 livre = 100 pence.' }), () => qcm('EP3', 'cur2', 'Combien de pence y a-t-il dans une livre ?', '100', ['10', '12', '1 000'], { hint: 'Comme les centimes dans un euro.', solution: '1 pound = 100 pence.' })])();
  A.GEN.EP3 = { main: (t) => (t <= 1 ? (A.chance(0.6) ? shopQ() : priceQ(1)) : A.chance(0.5) ? priceQ(t) : A.chance(0.7) ? shopQ() : curQ()), defi: () => (A.chance(0.6) ? priceQ(3) : curQ()) };

  /* ===================== EP4 : l’heure et la journée ===================== */
  const CLK = ['🕐', '🕑', '🕒', '🕓', '🕔', '🕕', '🕖', '🕗', '🕘', '🕙', '🕚', '🕛'];
  const CLKH = ['🕜', '🕝', '🕞', '🕟', '🕠', '🕡', '🕢', '🕣', '🕤', '🕥', '🕦', '🕧'];
  const timeQ = (tier) => {
    const h = R(1, 12), half = tier >= 2 && A.chance(0.5);
    const good = half ? `It’s half past ${numW(h)}.` : `It’s ${numW(h)} o’clock.`;
    const h2 = (h % 12) + 1;
    const bad = half ? [`It’s half past ${numW(h2)}.`, `It’s ${numW(h)} o’clock.`, `It’s half past ${numW(h === 1 ? 12 : h - 1)}.`] : [`It’s ${numW(h2)} o’clock.`, `It’s half past ${numW(h)}.`, `It’s ${numW(h === 1 ? 12 : h - 1)} o’clock.`];
    return qcm('EP4', 't|' + good, `${en('What time is it?')} Quelle heure est-il ?`, good, bad, { enChoices: true, say: en('What time is it?'), visual: bigPic((half ? CLKH : CLK)[h - 1]), hint: 'o’clock = heure pile ; half past = et demie.', solution: `${en(good)}` });
  };
  const DAY = [['I get up.', 'Je me lève.', 1], ['I have a shower.', 'Je prends une douche.', 2], ['I have breakfast.', 'Je prends mon petit-déjeuner.', 3], ['I go to school.', 'Je vais à l’école.', 4], ['I have lunch.', 'Je déjeune.', 5], ['I go home.', 'Je rentre à la maison.', 6], ['I do my homework.', 'Je fais mes devoirs.', 7], ['I have dinner.', 'Je dîne.', 8], ['I brush my teeth.', 'Je me brosse les dents.', 9], ['I go to bed.', 'Je vais me coucher.', 10]];
  const dayQ = () => { const [e, f] = pick(DAY); return qcm('EP4', 'd|' + e, `Que veut dire ${en(e)} ?`, f, DAY.map((x) => x[1]), { say: `Que veut dire ${en(e)} ?`, hint: 'get up = se lever ; have = prendre (un repas, une douche) ; go = aller.', solution: `${en(e)} : ${f}` }); };
  const orderQ = () => {
    const four = shuffle(DAY.filter((x) => ![2, 9].includes(x[2]))).slice(0, 4);
    const first = four.reduce((a, b) => (b[2] < a[2] ? b : a));
    const last = four.reduce((a, b) => (b[2] > a[2] ? b : a));
    const late = A.chance(0.4);
    const good = late ? last : first;
    return qcm('EP4', 'o|' + late + four.map((x) => x[0]).sort().join(), late ? 'Dans une journée, que fais-tu en dernier ?' : 'Dans une journée, que fais-tu en premier ?', good[0], four.map((x) => x[0]), { enChoices: true, hint: 'Imagine ta journée, du matin au soir.', solution: four.slice().sort((a, b) => a[2] - b[2]).map((x) => en(x[0])).join(' → ') });
  };
  A.GEN.EP4 = { main: (t) => (t <= 1 ? (A.chance(0.5) ? timeQ(1) : dayQ()) : pick([() => timeQ(t), dayQ, orderQ])()), defi: () => (A.chance(0.5) ? timeQ(3) : orderQ()) };

  /* ===================== EP5 : donner son avis ===================== */
  const OPIN = [['I love', 'adore', '😍'], ['I like', 'aime bien', '🙂'], ['I don’t like', 'n’aime pas', '🙁'], ['I hate', 'déteste', '😖']];
  const THINGS = [['spinach', 'les épinards'], ['football', 'le football'], ['chocolate', 'le chocolat'], ['rainy days', 'les jours de pluie'], ['maths', 'les maths'], ['cats', 'les chats'], ['pizza', 'la pizza'], ['homework', 'les devoirs']];
  const NAMESO = ['Tom', 'Emma', 'Jack', 'Lily', 'Sam', 'Mia'];
  const opQ = () => { const [o, f, pic] = pick(OPIN); const [t, tf] = pick(THINGS); const nm = pick(NAMESO); const e = `${o} ${t}.`; return qcm('EP5', 'o|' + e, `${nm} dit : ${en(e)} Que pense ${nm} ?`, `${nm} ${f} ${tf}.`, OPIN.map((x) => `${nm} ${x[1]} ${tf}.`), { n: 4, say: `${nm} dit : ${en(e)}`, hint: 'love = adorer, like = aimer, don’t like = ne pas aimer, hate = détester.', solution: `${pic} ${en(e)} : ${nm} ${f} ${tf}.` }); };
  const ADJ = [['great', 'génial'], ['boring', 'ennuyeux'], ['funny', 'drôle'], ['scary', 'effrayant'], ['easy', 'facile'], ['difficult', 'difficile'], ['beautiful', 'beau'], ['delicious', 'délicieux']];
  const adjQ = () => { const [a, f] = pick(ADJ); const e = `I think it’s ${a}.`; return qcm('EP5', 'a|' + a, `Que veut dire ${en(e)} ?`, `Je pense que c’est ${f}.`, ADJ.map((x) => `Je pense que c’est ${x[1]}.`), { say: `Que veut dire ${en(e)} ?`, hint: 'I think = je pense. Cherche l’adjectif : great, boring, funny…', solution: `${en(e)} : je pense que c’est ${f}.` }); };
  const FAV = [['What’s your favourite colour?', 'My favourite colour is blue.', ['I am blue.', 'I have got a blue.', 'Yes, I do.']], ['Do you like football?', 'Yes, I do. I love it!', ['Yes, I am.', 'Yes, I can.', 'I am football.']], ['What’s your favourite animal?', 'My favourite animal is the cat.', ['I am a cat.', 'Yes, I like.', 'It’s two o’clock.']]];
  const favQ = () => { const [q, gd, bd] = pick(FAV); return qcm('EP5', 'f|' + q, `Quelle réponse va avec ${en(q)} ?`, gd, bd, { enChoices: true, say: `Quelle réponse va avec ${en(q)} ?`, hint: 'favourite = préféré. Do you like…? → Yes, I do. / No, I don’t.', solution: `${en(q)} → ${en(gd)}` }); };
  A.GEN.EP5 = { main: (t) => (t <= 1 ? opQ() : pick([opQ, adjQ, favQ])()), defi: () => pick([adjQ, favQ])() };

  /* ===================== EL1 et EE4 : textes ===================== */
  const TEXTS = [
    ['A postcard from London', 'Dear Grandma, I am in London with Mum and Dad. It’s sunny today! We are visiting Big Ben and the Tower of London. I love the red buses. See you soon! Love, Emma',
      [['Où est Emma ?', 'à Londres', ['à Paris', 'chez sa grand-mère', 'à New York']], ['Quel temps fait-il ?', 'il fait soleil', ['il pleut', 'il neige', 'il y a du vent']], ['Avec qui est Emma ?', 'avec sa mère et son père', ['avec sa grand-mère', 'avec sa classe', 'toute seule']], ['Qu’est-ce qu’Emma adore ?', 'les bus rouges', ['les taxis noirs', 'la pluie', 'le thé']]]],
    ['My pet', 'Hi! My name is Jack. I am ten. I have got a dog. His name is Max. He is brown and white. He likes balls and he can run very fast. He doesn’t like cats!',
      [['Quel âge a Jack ?', '10 ans', ['8 ans', '12 ans', '9 ans']], ['Comment s’appelle le chien ?', 'Max', ['Jack', 'Brown', 'Ball']], ['De quelle couleur est le chien ?', 'marron et blanc', ['noir et blanc', 'tout blanc', 'gris']], ['Qu’est-ce que le chien n’aime pas ?', 'les chats', ['les balles', 'courir', 'Jack']]]],
    ['A message', 'Hello Lily! It’s my birthday on Saturday. Can you come to my party? It’s at my house at three o’clock. We can play games and eat cake. Bring your swimsuit: we have got a pool! Sam',
      [['Pourquoi Sam écrit-il ?', 'pour inviter Lily à son anniversaire', ['pour dire au revoir', 'pour demander un gâteau', 'pour annuler une fête']], ['Quel jour est la fête ?', 'samedi', ['dimanche', 'lundi', 'mercredi']], ['À quelle heure ?', 'à 3 heures', ['à 10 heures', 'à midi', 'à 4 heures et demie']], ['Que doit apporter Lily ?', 'son maillot de bain', ['un gâteau', 'un jeu', 'son vélo']]]],
    ['The little cat', 'It’s winter. It’s cold and it’s snowing. A little black cat is sitting in the garden. It is hungry. Mia opens the door. She gives the cat some milk. Now the cat is happy. It is sleeping near the fire.',
      [['En quelle saison se passe l’histoire ?', 'en hiver', ['en été', 'au printemps', 'en automne']], ['De quelle couleur est le chat ?', 'noir', ['blanc', 'roux', 'gris']], ['Que donne Mia au chat ?', 'du lait', ['de l’eau', 'du poisson', 'une couverture']], ['Où dort le chat à la fin ?', 'près du feu', ['dans le jardin', 'sous la neige', 'sur le lit']]]],
    ['My day', 'I get up at seven o’clock. I have breakfast with my brother: we eat toast and drink orange juice. I go to school by bus. At school, I like English and sport, but I don’t like maths. I go to bed at nine o’clock.',
      [['À quelle heure se lève l’enfant ?', 'à 7 heures', ['à 9 heures', 'à 8 heures', 'à 6 heures']], ['Comment va-t-il à l’école ?', 'en bus', ['à pied', 'à vélo', 'en voiture']], ['Quelle matière n’aime-t-il pas ?', 'les maths', ['l’anglais', 'le sport', 'la musique']], ['Que boit-il au petit-déjeuner ?', 'du jus d’orange', ['du lait', 'du chocolat chaud', 'du thé']]]],
  ];
  const textBox = (t, tx) => `<div class="exq" style="text-align:left;line-height:1.55;font-size:18px;padding:14px 16px;background:#fffaf0;border-radius:12px;border:2px solid #ead9b8;max-width:640px;margin:0 auto"><b style="display:block;margin-bottom:4px">${A.esc(en(t))}</b>${A.esc(en(tx))}</div>`;
  const readQ = (code, listen) => {
    const ti = R(0, TEXTS.length - 1);
    const [t, tx, qs] = TEXTS[ti];
    const k = R(0, qs.length - 1);
    const [q, gd, bd] = qs[k];
    return qcm(code, `t${ti}q${k}`, listen ? `Écoute l’histoire. ${q}` : q, gd, bd, listen ? { say: `Écoute : ${en(tx)}`, listen: true, visual: listenBox(tx), hint: 'Écoute plusieurs fois, lentement si besoin. Cherche les mots que tu connais.', solution: `${en(tx)}` } : { visual: textBox(t, tx), hint: 'Relis le texte et cherche les mots de la question : nombres, couleurs, jours…', solution: `Réponse : ${gd}.` });
  };
  A.GEN.EL1 = { main: () => readQ('EL1', false), defi: () => readQ('EL1', false) };
  A.GEN.EE4 = { main: () => readQ('EE4', true), defi: () => readQ('EE4', true) };

  /* ===================== Culture ===================== */
  const fact = (code) => (bank) => { const i = R(0, bank.length - 1); const [q, gd, bd, sol] = bank[i]; return qcm(code, 'f' + i, q, gd, bd, { solution: sol, hint: 'Repense à la leçon. Élimine d’abord les réponses impossibles.' }); };
  const EC1 = [
    ['Quelle est la capitale du Royaume-Uni ?', 'Londres', ['Dublin', 'Édimbourg', 'New York'], 'Londres (London), traversée par la Tamise (the Thames).'],
    ['Quels sont les quatre pays du Royaume-Uni ?', 'Angleterre, Écosse, pays de Galles, Irlande du Nord', ['Angleterre, Irlande, Canada, Australie', 'Londres, Paris, Dublin, Berlin', 'Angleterre, France, Espagne, Italie'], 'England, Scotland, Wales et Northern Ireland forment le Royaume-Uni.'],
    ['Comment s’appelle la célèbre cloche de l’horloge du Parlement à Londres ?', 'Big Ben', ['Tower Bridge', 'London Eye', 'Buckingham'], 'Big Ben est le surnom de la grosse cloche, dans la tour Elizabeth.'],
    ['De quelle couleur sont les bus à deux étages de Londres ?', 'rouges', ['jaunes', 'bleus', 'verts'], 'Les célèbres « double-decker buses » sont rouges.'],
    ['Où vit le roi à Londres ?', 'à Buckingham Palace', ['à la tour Eiffel', 'à Big Ben', 'au London Eye'], 'Le roi Charles III règne depuis 2022, après sa mère, la reine Elizabeth II.'],
    ['De quel côté de la route roule-t-on au Royaume-Uni ?', 'à gauche', ['à droite', 'au milieu', 'on ne roule pas'], 'Au Royaume-Uni, on roule à gauche. Les volants sont à droite !'],
    ['Comment appelle-t-on le drapeau du Royaume-Uni ?', 'l’Union Jack', ['le drapeau tricolore', 'la bannière étoilée', 'la feuille d’érable'], 'Il mélange les croix de l’Angleterre, de l’Écosse et de l’Irlande.'],
    ['Quel plat est typique au Royaume-Uni ?', 'le fish and chips', ['la paella', 'la pizza', 'les sushis'], 'Du poisson pané et des frites, souvent avec du vinaigre !'],
    ['Quelle boisson les Britanniques boivent-ils beaucoup, souvent avec du lait ?', 'le thé', ['le café au lait', 'le jus de tomate', 'le chocolat'], 'Le « tea time » est une tradition célèbre.'],
    ['Quel pont de Londres s’ouvre pour laisser passer les bateaux ?', 'Tower Bridge', ['le pont Neuf', 'le Golden Gate', 'le pont du Gard'], 'Ses deux parties se lèvent au-dessus de la Tamise.'],
  ];
  const EC2 = [
    ['Quel jour fête-t-on Halloween ?', 'le 31 octobre', ['le 25 décembre', 'le 14 juillet', 'le 1er janvier'], 'Les enfants se déguisent et disent « Trick or treat! » pour avoir des bonbons.'],
    ['Que disent les enfants à Halloween en sonnant aux portes ?', 'Trick or treat!', ['Happy birthday!', 'Merry Christmas!', 'Good night!'], '« Un bonbon ou une farce ! »'],
    ['Que mange-t-on traditionnellement à Thanksgiving, aux États-Unis ?', 'de la dinde', ['des escargots', 'des crêpes', 'du couscous'], 'Thanksgiving a lieu le 4e jeudi de novembre : on remercie pour l’année écoulée.'],
    ['Comment dit-on « Joyeux Noël » en anglais ?', 'Merry Christmas!', ['Happy Easter!', 'Happy New Year!', 'Trick or treat!'], 'Et le Père Noël s’appelle Father Christmas ou Santa Claus.'],
    ['Où les enfants britanniques trouvent-ils leurs cadeaux de Noël ?', 'dans une chaussette (a stocking)', ['dans leurs chaussures', 'dans le jardin', 'à l’école'], 'Les cadeaux sont aussi sous le sapin. Le 26 décembre, c’est Boxing Day.'],
    ['Que fête-t-on le 5 novembre au Royaume-Uni, avec des feux d’artifice ?', 'Bonfire Night (Guy Fawkes Night)', ['Halloween', 'Thanksgiving', 'la fête nationale'], 'En 1605, Guy Fawkes a voulu faire sauter le Parlement. Il a échoué : on fête cela avec des feux de joie.'],
    ['Quelle couleur porte-t-on à la Saint-Patrick, le 17 mars ?', 'le vert', ['le rouge', 'le noir', 'le violet'], 'Saint Patrick est le saint patron de l’Irlande. Son symbole est le trèfle (shamrock).'],
    ['Que cherchent les enfants à Pâques (Easter) ?', 'des œufs en chocolat', ['des citrouilles', 'des sapins', 'des feux d’artifice'], 'Dans les pays anglophones, c’est l’Easter Bunny, le lapin de Pâques, qui les apporte.'],
    ['Que fêtent les Américains le 4 juillet ?', 'l’indépendance des États-Unis', ['Noël', 'Halloween', 'la fin de l’école'], 'Le 4 juillet 1776, les États-Unis ont déclaré leur indépendance.'],
  ];
  const EC3 = [
    ['Quelle est la capitale des États-Unis ?', 'Washington', ['New York', 'Los Angeles', 'Londres'], 'Washington, D.C. La Maison-Blanche (the White House) s’y trouve.'],
    ['Combien d’États y a-t-il aux États-Unis ?', '50', ['13', '27', '100'], 'Il y a 50 étoiles sur le drapeau, une par État.'],
    ['Quelles langues officielles parle-t-on au Canada ?', 'l’anglais et le français', ['l’anglais et l’espagnol', 'seulement l’anglais', 'le français et l’allemand'], 'Au Québec, on parle surtout français.'],
    ['Quelle feuille est sur le drapeau du Canada ?', 'une feuille d’érable', ['une feuille de chêne', 'un trèfle', 'une feuille de palmier'], 'Le sirop d’érable est une spécialité canadienne.'],
    ['Quels animaux sont typiques de l’Australie ?', 'le kangourou et le koala', ['le lion et le zèbre', 'l’ours polaire et le phoque', 'le panda et le tigre'], 'L’Australie est un continent-île, avec des animaux uniques au monde.'],
    ['Quel monument célèbre a été offert par la France aux États-Unis ?', 'la statue de la Liberté', ['la Maison-Blanche', 'le Golden Gate', 'Big Ben'], 'Offerte en 1886, elle accueille les bateaux dans le port de New York. Gustave Eiffel a conçu sa structure.'],
    ['Quelle est la capitale de l’Irlande ?', 'Dublin', ['Londres', 'Belfast', 'Édimbourg'], 'L’Irlande fait partie de l’Union européenne. On y parle anglais et irlandais.'],
    ['Dans quel pays se trouve l’opéra de Sydney ?', 'en Australie', ['aux États-Unis', 'au Canada', 'en Irlande'], 'Ses toits ressemblent à des voiles de bateau.'],
    ['Dans combien de pays environ l’anglais est-il langue officielle ?', 'plus de 50', ['2', '5', '200'], 'Royaume-Uni, États-Unis, Canada, Australie, Inde, Irlande, Nouvelle-Zélande, Afrique du Sud…'],
    ['Quel oiseau est le symbole de la Nouvelle-Zélande ?', 'le kiwi', ['l’aigle', 'le coq', 'le perroquet'], 'C’est un oiseau qui ne vole pas. Les Néo-Zélandais sont même surnommés les « Kiwis » !'],
  ];
  A.GEN.EC1 = { main: (t) => fact('EC1')(t <= 1 ? EC1.slice(0, 7) : EC1), defi: () => fact('EC1')(EC1.slice(4)) };
  A.GEN.EC2 = { main: (t) => fact('EC2')(t <= 1 ? EC2.slice(0, 5) : EC2), defi: () => fact('EC2')(EC2.slice(3)) };
  A.GEN.EC3 = { main: (t) => fact('EC3')(t <= 1 ? EC3.slice(0, 6) : EC3), defi: () => fact('EC3')(EC3.slice(4)) };

  /* ===================== Leçons ===================== */
  const H = (title, text) => ({ title, text });
  vlesson('EV7', [H('Welcome home!', 'Imagine que tu fais visiter ta maison à un ami anglais. Comment dire « la cuisine » ou « ma chambre » ?'), H('Des mots cousins', 'Certains mots ressemblent au français : [[table]], [[sofa]], [[mirror]]… d’autres pas du tout !')], HOUSE, [H('Dire où l’on est', '[[I am in the kitchen.]] = Je suis dans la cuisine. [[My bedroom is big.]] = Ma chambre est grande.')], 'Dans les maisons anglaises, il y a souvent de la moquette partout, même dans la salle de bains, et deux robinets séparés : un pour l’eau chaude, un pour l’eau froide !');
  vlesson('EV8', [H('Ma trousse', 'Que trouve-t-on dans ta trousse ? En anglais, ta trousse se dit [[pencil case]] : la boîte à crayons !'), H('Back to school!', 'Les élèves britanniques portent souvent un uniforme. Et toi, que mets-tu dans ton cartable ?')], SCHOOL, [H('Demander', '[[Can I have a pencil, please?]] = Je peux avoir un crayon, s’il te plaît ? [[Here you are.]] = Voici.')], 'Au Royaume-Uni, la gomme se dit [[rubber]], mais aux États-Unis on dit [[eraser]]. Les deux sont justes !');
  vlesson('EV9', [H('Miam !', 'Pizza, sandwich, cake : tu connais déjà des mots anglais de la cuisine sans le savoir !'), H('Le petit-déjeuner anglais', 'Œufs, bacon, saucisses, haricots à la tomate : le [[full English breakfast]] est très copieux !')], FOOD, [H('Dire ce qu’on aime', '[[I like apples.]] = J’aime les pommes. [[I don’t like cheese.]] = Je n’aime pas le fromage.')], 'Attention : en anglais britannique, [[chips]] sont des frites, et les chips se disent [[crisps]] ! Aux États-Unis, les frites sont des [[French fries]].');
  vlesson('EV10', [H('Qu’est-ce que je mets ?', 'Il pleut, il fait froid, il fait chaud : chaque temps a ses vêtements.'), H('Des mots au pluriel', '[[trousers]], [[shorts]], [[glasses]] : en anglais, ces mots sont toujours au pluriel, car ils ont deux jambes ou deux verres !')], CLOTHES, [H('Décrire', '[[I am wearing a red T-shirt.]] = Je porte un tee-shirt rouge. La couleur se place avant le vêtement.')], 'Aux États-Unis, le pantalon se dit [[pants]]… mais au Royaume-Uni, [[pants]] veut dire le slip ! Attention aux malentendus.');
  A.LESSONS.EV11 = lesson({ hooks: [H('La météo britannique', 'On dit qu’au Royaume-Uni il peut faire soleil, pleuvoir et venter dans la même journée ! Les Anglais parlent souvent du temps.'), H('It’s…', 'Pour parler du temps, presque toutes les phrases commencent par [[It’s]].')], screens: [{ title: 'Quel temps fait-il ?', text: WEATHER.map((w) => `${w.pic} [[${w.e}]] : ${w.f}`).join(' · ') }, { title: 'Les saisons', text: SEAS.map(([s, f]) => `[[${s}]] : ${f}`).join(' · ') + '. La question : [[What’s the weather like?]] = Quel temps fait-il ?' }, 'ex', 'check'], plus: 'Il existe un dicton anglais : [[It’s raining cats and dogs!]] Mot à mot : « Il pleut des chats et des chiens », c’est-à-dire : il pleut des cordes !' });
  vlesson('EV12', [H('Tes loisirs', 'Que fais-tu le mercredi ou le week-end ? Du sport, de la musique, du dessin ?'), H('Des mots en -ing', '[[swimming]], [[running]], [[dancing]] : beaucoup de loisirs finissent par -ing.')], SPORT, [H('Dire ce qu’on fait', '[[I play football.]] = Je joue au football. [[I like swimming.]] = J’aime la natation. [[I go cycling.]] = Je fais du vélo.')], 'Le football s’appelle [[soccer]] aux États-Unis, car là-bas [[football]] désigne le football américain, joué avec un ballon ovale !');
  vlesson('EV13', [H('En ville', 'Tu visites une ville anglaise et tu cherches la gare, le musée ou la boulangerie. Comment demander ?'), H('Des cousins faciles', '[[hospital]], [[museum]], [[restaurant]] ressemblent au français. Mais [[library]] n’est pas une librairie : c’est une bibliothèque !')], TOWN, [H('Où est… ?', '[[Where is the station?]] = Où est la gare ? [[It’s in Green Street.]] = C’est dans la rue Green.')], 'Un faux ami célèbre : [[library]] = bibliothèque, alors qu’une librairie se dit [[bookshop]].');
  vlesson('EV14', [H('Plus tard…', '[[What do you want to be?]] Que veux-tu faire plus tard ? Pompier, astronaute, vétérinaire ?'), H('Un article devant', 'En anglais, on met [[a]] devant le métier : [[I am a teacher.]] Je suis professeur.')], JOBS, [H('Parler des métiers', '[[My mum is a doctor.]] = Ma mère est médecin. [[I want to be a pilot.]] = Je veux être pilote.')], 'En anglais, beaucoup de métiers ont un seul mot pour les femmes et les hommes : [[a doctor]], [[a teacher]], [[a pilot]], [[a firefighter]].');
  A.LESSONS.EE3 = lesson({ hooks: [H('En classe d’anglais', 'Ta maîtresse dit [[Stand up!]] Que dois-tu faire ? Les consignes sont les premiers mots à comprendre.'), H('Mimer pour retenir', 'Chaque consigne a son geste : la main à l’oreille pour [[Listen!]], le doigt sur la bouche pour [[Be quiet!]].')], screens: [{ title: 'Les consignes (1)', text: CONS.slice(0, 7).map((w) => `${w.pic} [[${w.e}]] : ${w.f}`).join(' · ') }, { title: 'Les consignes (2)', text: CONS.slice(7).map((w) => `${w.pic} [[${w.e}]] : ${w.f}`).join(' · ') }, { title: 'Pour demander', text: CLASSQ.map(([e, f]) => `[[${e}]] : ${f}`).join(' · ') }, 'ex', 'check'], plus: 'Dans les écoles britanniques, on appelle la maîtresse [[Miss]] et le maître [[Sir]] : [[Yes, Miss!]], [[Thank you, Sir!]]' });
  A.LESSONS.EG3 = lesson({ hooks: [H('Super-pouvoirs', '[[I can fly!]] dit le super-héros. Et toi, que sais-tu faire ? Nager, jongler, siffler ?'), H('Un seul mot pour tout le monde', 'Bonne nouvelle : [[can]] ne change jamais, quel que soit le sujet !')], screens: [{ title: 'can', text: '[[can]] = pouvoir, savoir faire. [[I can swim.]] = Je sais nager. [[A bird can fly.]] = Un oiseau peut voler. Le verbe qui suit reste simple : pas de s, pas de to.' }, { title: 'can’t', text: '[[can’t]] (ou [[cannot]]) = ne pas pouvoir. [[A fish can’t walk.]] = Un poisson ne peut pas marcher.' }, { title: 'Questions et réponses', text: '[[Can you swim?]] → [[Yes, I can.]] ou [[No, I can’t.]] On inverse le sujet et can pour poser la question.' }, 'ex', 'check'], plus: 'On utilise aussi [[can]] pour demander poliment : [[Can I have some water, please?]] = Je peux avoir de l’eau, s’il vous plaît ?' });
  A.LESSONS.EG4 = lesson({ hooks: [H('Tous les jours', '[[I play football every day.]] Le présent simple sert à parler des habitudes et des goûts.'), H('Le s magique', 'Avec he, she, it, le verbe prend un s : [[she plays]]. C’est le piège préféré des Français !')], screens: [{ title: 'La forme', text: '[[I play]], [[you play]], [[we play]], [[they play]]… mais [[he plays]], [[she plays]], [[it plays]], [[Tom plays]].' }, { title: 'Les cas spéciaux', text: 'Après -ch, -sh, -o : on ajoute -es ([[watches]], [[goes]]). [[have]] devient [[has]] : [[she has a dog]].' }, { title: 'Négation et question', text: '[[I don’t like spinach.]] / [[She doesn’t like spinach.]] (plus de s au verbe !). Question : [[Do you like pizza?]] / [[Does he like pizza?]]' }, 'ex', 'check'], plus: 'Un moyen de retenir : « he, she, it, le s est dans le lit ! »' });
  A.LESSONS.EG5 = lesson({ hooks: [H('En ce moment', '[[Look! The dog is running!]] Pour dire ce qui se passe maintenant, l’anglais a un temps spécial.'), H('What are you doing?', 'Que fais-tu en ce moment ? [[I’m reading!]]')], screens: [{ title: 'La forme', text: 'be (am, is, are) + verbe en -ing : [[I am eating]], [[she is sleeping]], [[they are playing]].' }, { title: 'L’orthographe', text: 'Un e final disparaît : [[dance]] → [[dancing]], [[write]] → [[writing]]. On double la consonne après une seule voyelle : [[run]] → [[running]], [[swim]] → [[swimming]], [[sit]] → [[sitting]].' }, { title: 'Présent simple ou -ing ?', text: 'Habitude : [[I play tennis every Saturday.]] En ce moment : [[I am playing tennis now.]]' }, 'ex', 'check'], plus: 'Les mots [[now]] (maintenant) et [[Look!]] (regarde !) annoncent presque toujours le présent en -ing.' });
  A.LESSONS.EP2 = lesson({ hooks: [H('Perdu à Londres', 'Tu cherches la gare. Comment demander ton chemin poliment ?'), H('Gauche ou droite ?', '[[left]] et [[right]] : les deux mots les plus importants pour trouver ton chemin.')], screens: [{ title: 'Demander', text: '[[Excuse me, where is the station, please?]] = Excusez-moi, où est la gare, s’il vous plaît ?' }, { title: 'Indiquer', text: DIR.map((w) => `${w.pic} [[${w.e}]] : ${w.f}`).join(' · ') }, { title: 'Situer', text: PREP.map(([e, f]) => `[[${e}]] : ${f}`).join(' · ') }, 'ex', 'check'], plus: 'Pour remercier : [[Thank you very much!]] On te répondra : [[You’re welcome!]] = Je vous en prie !' });
  A.LESSONS.EP3 = lesson({ hooks: [H('Au marché de Londres', 'Tu veux acheter des pommes et une glace. Que dire au vendeur ?'), H('Des livres pour payer', 'Au Royaume-Uni, on ne paie pas en euros mais en livres : [[pounds]] (£).')], screens: [{ title: 'Les phrases utiles', text: SHOP.map(([e, f]) => `[[${e}]] : ${f}`).join(' · ') }, { title: 'Les prix', text: '£1 = [[one pound]], £5 = [[five pounds]], £2.50 = [[two pounds fifty]], 50p = [[fifty pence]]. 1 livre = 100 pence.' }, 'ex', 'check'], plus: 'Sur les billets britanniques, on voit le portrait du roi ou de la reine, et de grands personnages comme Winston Churchill ou Jane Austen.' });
  A.LESSONS.EP4 = lesson({ hooks: [H('Quelle heure est-il ?', '[[What time is it?]] Avec [[o’clock]] et [[half past]], tu peux déjà dire beaucoup d’heures.'), H('Ma journée', 'Se lever, déjeuner, aller à l’école… raconte ta journée en anglais !')], screens: [{ title: 'L’heure', text: '🕖 [[It’s seven o’clock.]] = Il est 7 heures. 🕢 [[It’s half past seven.]] = Il est 7 heures et demie.' }, { title: 'Le matin', text: DAY.slice(0, 5).map(([e, f]) => `[[${e}]] : ${f}`).join(' · ') }, { title: 'L’après-midi et le soir', text: DAY.slice(5).map(([e, f]) => `[[${e}]] : ${f}`).join(' · ') }, 'ex', 'check'], plus: 'Les Anglais n’utilisent pas souvent l’heure « 18 h » : ils disent [[six o’clock]] et ajoutent [[a.m.]] (le matin) ou [[p.m.]] (l’après-midi).' });
  A.LESSONS.EP5 = lesson({ hooks: [H('J’adore ou je déteste ?', '[[I love chocolate!]] [[I hate spinach!]] Quatre petites expressions suffisent pour dire ce que tu aimes.'), H('À ton avis ?', '[[I think it’s great!]] Je pense que c’est génial ! Comment donner son avis ?')], screens: [{ title: 'Aimer… ou pas', text: '😍 [[I love]] : j’adore · 🙂 [[I like]] : j’aime bien · 🙁 [[I don’t like]] : je n’aime pas · 😖 [[I hate]] : je déteste' }, { title: 'Donner son avis', text: '[[I think it’s…]] = Je pense que c’est… ' + ADJ.map(([e, f]) => `[[${e}]] (${f})`).join(', ') + '.' }, { title: 'Le préféré', text: '[[My favourite colour is blue.]] = Ma couleur préférée est le bleu. [[Do you like…?]] → [[Yes, I do.]] / [[No, I don’t.]]' }, 'ex', 'check'], plus: 'Les Britanniques écrivent [[favourite]] et [[colour]] avec un u, les Américains [[favorite]] et [[color]] sans u.' });
  A.LESSONS.EL1 = lesson({ hooks: [H('Une carte postale', 'Ta correspondante anglaise t’envoie une carte. Tu ne comprends pas tous les mots… mais tu peux comprendre l’essentiel !'), H('Les mots-clés', 'Nombres, couleurs, jours, prénoms : ces mots t’aident à trouver les réponses.')], screens: [{ title: 'Comment lire', text: 'Lis d’abord la question en français, puis cherche dans le texte les mots qui y répondent : un nombre, une couleur, un lieu, une heure.' }, { title: 'Les mots utiles', text: '[[Dear]] = Cher, Chère. [[Love,]] = Bisous. [[See you soon!]] = À bientôt ! [[Can you come?]] = Peux-tu venir ?' }, 'ex', 'check'], plus: 'Pour écrire une adresse au Royaume-Uni, on met le numéro de la maison avant la rue, et le code postal mélange lettres et chiffres, comme SW1A 1AA pour Buckingham Palace !' });
  A.LESSONS.EE4 = lesson({ hooks: [H('Il était une fois…', '[[Once upon a time…]] Écouter une histoire en anglais, c’est possible même sans comprendre chaque mot.'), H('Écouter plusieurs fois', 'La première fois, écoute tout. La deuxième fois, cherche la réponse.')], screens: [{ title: 'Comment écouter', text: 'Lis la question avant d’écouter. Repère les mots que tu connais : couleurs, nombres, animaux, saisons. Utilise le bouton « Lentement ».' }, { title: 'Les mots des histoires', text: '[[Once upon a time]] = Il était une fois. [[Now]] = Maintenant. [[The end.]] = Fin.' }, 'ex', 'check'], plus: 'Beaucoup de contes que tu connais viennent d’Angleterre : Alice au pays des merveilles, Peter Pan, Winnie l’Ourson, Harry Potter…' });
  A.LESSONS.EC1 = lesson({ hooks: [H('God save the King', 'Au Royaume-Uni, il y a encore un roi. Il habite à Londres, dans un immense palais.'), H('Un pays, quatre nations', 'L’Angleterre n’est qu’une partie du Royaume-Uni ! Quelles sont les autres ?')], screens: [{ title: 'Le Royaume-Uni', text: 'Quatre nations : l’Angleterre ([[England]]), l’Écosse ([[Scotland]]), le pays de Galles ([[Wales]]) et l’Irlande du Nord ([[Northern Ireland]]). Le drapeau : l’Union Jack.' }, { title: 'Londres', text: 'La capitale, sur la Tamise : Big Ben, Tower Bridge, Buckingham Palace (le palais du roi Charles III), les bus rouges à deux étages.' }, { title: 'Traditions', text: 'On roule à gauche, on paie en livres, on boit du thé, on mange du fish and chips.' }, 'ex', 'check'], plus: 'Le tunnel sous la Manche relie la France à l’Angleterre en 35 minutes de train environ.' });
  A.LESSONS.EC2 = lesson({ hooks: [H('Trick or treat!', 'Le 31 octobre, des sorcières et des fantômes sonnent aux portes. Que veulent-ils ?'), H('Toute l’année', 'Halloween, Bonfire Night, Thanksgiving, Christmas, Easter : chaque saison a sa fête.')], screens: [{ title: 'L’automne', text: 'Halloween (31 octobre) : déguisements et citrouilles. Bonfire Night (5 novembre) : feux de joie et feux d’artifice. Thanksgiving (4e jeudi de novembre, aux États-Unis) : repas de dinde en famille.' }, { title: 'L’hiver et le printemps', text: 'Christmas : [[Merry Christmas!]], cadeaux dans une chaussette, Boxing Day le 26 décembre. Saint Patrick (17 mars) : tout en vert. Easter : chasse aux œufs.' }, { title: 'L’été', text: 'Le 4 juillet, les Américains fêtent leur indépendance (1776) avec des défilés et des feux d’artifice.' }, 'ex', 'check'], plus: 'À Noël, les Britanniques tirent des [[crackers]] : des tubes en carton qui font « pop » et cachent une blague, un petit jouet et une couronne en papier !' });
  A.LESSONS.EC3 = lesson({ hooks: [H('Une langue mondiale', 'L’anglais est parlé sur tous les continents. Dans combien de pays ?'), H('Le tour du monde anglophone', 'Des gratte-ciel de New York aux kangourous d’Australie, voyageons !')], screens: [{ title: 'L’Amérique', text: 'Les États-Unis : 50 États, capitale Washington, la statue de la Liberté (offerte par la France). Le Canada : capitale Ottawa, anglais et français, la feuille d’érable.' }, { title: 'L’Océanie et l’Europe', text: 'L’Australie : kangourous, koalas, l’opéra de Sydney. La Nouvelle-Zélande : le kiwi. L’Irlande : capitale Dublin.' }, { title: 'Et ailleurs', text: 'L’anglais est langue officielle dans plus de 50 pays, comme l’Inde, l’Afrique du Sud ou la Jamaïque.' }, 'ex', 'check'], plus: 'La capitale de l’Australie n’est pas Sydney mais Canberra, une ville construite exprès pour être la capitale !' });
})(typeof window !== 'undefined' ? window : globalThis);
