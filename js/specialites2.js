/* Spécialités, suite : Mécanique, Bricolage et Finance. Mêmes outils que la Cuisine (voir specialites.js). */
(function (g) {
  const A = g.A;
  const { R, pick, shuffle } = A;
  const { subject, pickFact, num, mix, L, H, V } = A.MAT;
  const { add, picks, order, zones, namePic, K, k } = A.SP;
  const nt = (code, domain, title, short, lv, prereq = []) => ({ code, domain, title, short, level: 'CE2', lv, prereq });
  const row = (ids, s = 64) => `<div class="toksx">${ids.map((x) => A.pic(x, s)).join(' ')}</div>`;
  // une notion : des générateurs pesés, et une version « défi » sans les plus faciles
  const gen = (code, list, hard) => (A.GEN[code] = { main: (t) => mix(list.map(([w, f]) => [w, () => f(t)])), defi: () => mix((hard || list).map(([w, f]) => [w, () => f(3)])) });
  const facts = (code, bank) => () => pickFact(code, 'f', bank);
  const steps = (code, bank) => () => { const s = pick(bank); return order(code, 'et', s[0], s[1], s[2]); };
  // « quel outil sert à… ? » : [usage, bonne image, explication, images ambiguës à éviter]
  const uses = (code, N, bank, text) => (t) => {
    const [w, id, sol, no = []] = pick(bank);
    return picks(code, 'use', text(w), [id], shuffle(Object.keys(N).filter((x) => x !== id && !no.includes(x))).slice(0, t === 1 ? 3 : 5), N, sol, 'Imagine le geste.');
  };
  const badge = (id, name, word) => ({ id: 'diplome-' + id, name: 'Diplômé en ' + word, desc: '10 étoiles en ' + name, test: (p) => A.specStars(p, id) >= 10 });

  /* ---------- images ---------- */
  add({
    pneu: `<circle cx="30" cy="30" r="24" fill="#3a3f46" ${K}/><circle cx="30" cy="30" r="12" fill="#c8d2dc" ${K}/><circle cx="30" cy="30" r="4" fill="#fff" ${K}/><path d="M30 6v6M30 48v6M6 30h6M48 30h6M13 13l4 4M43 43l4 4M47 13l-4 4M17 43l-4 4" stroke="#8a96a3" stroke-width="3"/>`,
    bidonhuile: `<path d="M14 20h22l12 10v24H14z" fill="#f2bb33" ${K}/><path d="M18 20v-8h14v8M36 14l10 2" ${k}/><path d="M30 32c-5 7-6 9-6 12a6 6 0 0 0 12 0c0-3-1-5-6-12z" fill="#6b3f26" ${K}/>`,
    batterie: `<rect x="8" y="20" width="44" height="32" rx="4" fill="#4a525c" ${K}/><path d="M14 20v-7h9v7M37 20v-7h9v7" fill="#c8d2dc" ${K}/><path d="M14 34h9M37 34h10M42 29v10" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`,
    ampoule: `<path d="M20 40c0-6-8-9-8-19a18 18 0 0 1 36 0c0 10-8 13-8 19z" fill="#ffe14a" ${K}/><path d="M21 40h18v9H21zM25 49h10v5H25z" fill="#c8d2dc" ${K}/><path d="M25 26l5 6 5-6M30 32v8" ${k}/>`,
    essuieglace: `<path d="M8 44C16 14 44 14 52 44z" fill="#bfe2ff" ${K}/><path d="M30 50L17 26" stroke="#2b2420" stroke-width="4" stroke-linecap="round"/><path d="M12 34l12-16" stroke="#3a3f46" stroke-width="6" stroke-linecap="round"/><circle cx="30" cy="50" r="4" fill="#c8d2dc" ${K}/>`,
    marteau: `<path d="M27 24h7v30h-7z" fill="#d9a066" ${K}/><path d="M12 10h30l8 8-8 6H12z" fill="#7b8794" ${K}/>`,
    vis: `<path d="M18 8h24v8H18z" fill="#c8d2dc" ${K}/><path d="M25 16h10v26l-5 12-5-12z" fill="#a9b4c0" ${K}/><path d="M23 24l14-4M23 32l14-4M23 40l14-4M30 8v5" ${k}/>`,
    clou: `<path d="M20 8h20v5H20z" fill="#c8d2dc" ${K}/><path d="M27 13h6v32l-3 10-3-10z" fill="#a9b4c0" ${K}/>`,
    cheville: `<path d="M22 6h16v6H22z" fill="#8a96a3" ${K}/><path d="M24 12h12v36l-6 6-6-6z" fill="#e0675a" ${K}/><path d="M30 24v28M24 20h5M24 28h5M24 36h5M31 20h5M31 28h5M31 36h5" ${k}/>`,
    pinceau: `<path d="M26 32h8v22h-8z" fill="#d9a066" ${K}/><path d="M18 22h24v10H18z" fill="#c8d2dc" ${K}/><path d="M18 22c0-10 4-10 6-16 4 6 8 0 12 0 2 6 6 8 6 16z" fill="#5a8fd6" ${K}/>`,
    tournevis: `<path d="M22 32h16v22H22z" fill="#e0675a" ${K}/><path d="M27 10h6v22h-6zM26 5h8v6h-8z" fill="#a9b4c0" ${K}/><path d="M27 38v12M33 38v12" ${k}/>`,
    metre: `<rect x="8" y="14" width="34" height="34" rx="8" fill="#f2bb33" ${K}/><circle cx="25" cy="30" r="8" fill="#fff" ${K}/><path d="M34 40h22v8H34z" fill="#fff6c8" ${K}/><path d="M40 40v4M45 40v4M50 40v4" ${k}/>`,
    scie: `<path d="M20 20l36 14-2 6-6-1-2 3-5-3-3 3-4-4-4 2-3-4-5 2z" fill="#c8d2dc" ${K}/><path d="M6 14l14 4 4 18c-6 6-16 2-18-4z" fill="#d9a066" ${K}/><path d="M12 22l5 1 1 7-5-1z" fill="#fff" ${K}/>`,
    niveau: `<rect x="4" y="20" width="52" height="20" rx="3" fill="#f2bb33" ${K}/><rect x="20" y="24" width="20" height="11" rx="5" fill="#c9f07a" ${K}/><ellipse cx="30" cy="29" rx="4" ry="3" fill="#fff" ${K}/>`,
    pince: `<path d="M27 26L18 54M33 26l9 28" stroke="#e0675a" stroke-width="7" stroke-linecap="round"/><path d="M24 6c-8 6-6 18 6 24 12-6 14-18 6-24l-4 14h-4z" fill="#a9b4c0" ${K}/><circle cx="30" cy="25" r="2.5" fill="#fff" ${K}/>`,
    cleplate: `<path d="M12 6l3 9 7 2 6-5c4 6 2 11-1 13l22 22c4 4-2 10-6 6L21 31c-4 3-10 2-13-3s-1-16 4-22z" fill="#a9b4c0" ${K}/>`,
    perceuse: `<path d="M12 14h28v14H12z" fill="#4f9a63" ${K}/><path d="M16 28h12l-3 18H13z" fill="#2f3338" ${K}/><path d="M9 46h22v8H9z" fill="#4f9a63" ${K}/><path d="M40 17h7v8h-7z" fill="#a9b4c0" ${K}/><path d="M47 21h10" stroke="#2b2420" stroke-width="4" stroke-linecap="round"/>`,
    papierverre: `<path d="M8 14h36c6 0 8 4 8 8v28H16V22c0-6-8-8-8-8z" fill="#c98a52" ${K}/><path d="M24 24h.1M32 28h.1M40 23h.1M26 34h.1M36 36h.1M44 33h.1M24 43h.1M33 44h.1M43 43h.1" stroke="#6b3f26" stroke-width="3" stroke-linecap="round"/>`,
    rouleaupeint: `<rect x="8" y="8" width="36" height="16" rx="5" fill="#5a8fd6" ${K}/><path d="M44 16h8v14H30v8" ${k}/><path d="M26 38h8v17h-8z" fill="#d9a066" ${K}/>`,
    lunettes: `<path d="M6 22h48v10c0 6-4 9-10 9s-10-3-14-8c-4 5-8 8-14 8S6 38 6 32z" fill="#bfe2ff" ${K}/><path d="M12 28l6-3" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
    gants: `<path d="M18 54V34l-9-8c-3-4 2-8 5-5l5 4V10c0-5 6-5 6 0v10-13c0-5 7-5 7 0v13-11c0-5 6-5 6 0v14-8c0-5 6-5 6 0v24l-4 15z" fill="#f2bb33" ${K}/><path d="M19 46h20" ${k}/>`,
    masque: `<path d="M12 24c10-8 26-8 36 0v14c-8 14-28 14-36 0z" fill="#fff" ${K}/><path d="M12 26L3 22M48 26l9-4M12 36l-8 4M48 36l8 4M20 32h20" ${k}/>`,
    casqueaudio: `<path d="M12 36C10 4 50 4 48 36" fill="none" stroke="#2b2420" stroke-width="5"/><rect x="6" y="30" width="13" height="20" rx="5" fill="#e0675a" ${K}/><rect x="41" y="30" width="13" height="20" rx="5" fill="#e0675a" ${K}/>`,
    echelle: `<path d="M20 6L12 54M40 6l8 48" stroke="#d9a066" stroke-width="5" stroke-linecap="round"/><path d="M19 16h22M17 26h26M16 36h28M14 46h32" stroke="#b5794a" stroke-width="4"/>`,
    // voyants
    vhuile: `<circle cx="30" cy="30" r="26" fill="#2f3338" ${K}/><path d="M14 28h8l3-4h12l9-5-6 17H20zM26 24v-5h7v5M46 28c-2 3-3 4-3 6" fill="none" stroke="#ff5a4e" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`,
    vbatt: `<circle cx="30" cy="30" r="26" fill="#2f3338" ${K}/><path d="M14 23h32v18H14zM19 23v-5h6v5M35 23v-5h6v5M19 32h6M35 32h6M38 29v6" fill="none" stroke="#ff5a4e" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`,
    vtemp: `<circle cx="30" cy="30" r="26" fill="#2f3338" ${K}/><path d="M30 12v20M30 18h7M30 25h7M15 42c4-4 7 4 11 0s7 4 11 0 6 1 8 0" fill="none" stroke="#ff5a4e" stroke-width="3" stroke-linecap="round"/><circle cx="30" cy="35" r="4" fill="#ff5a4e"/>`,
    vceint: `<circle cx="30" cy="30" r="26" fill="#2f3338" ${K}/><circle cx="30" cy="16" r="5" fill="#ff5a4e"/><path d="M22 46V30c0-8 16-8 16 0v16M23 26l15 18" fill="none" stroke="#ff5a4e" stroke-width="3.5" stroke-linecap="round"/>`,
    vess: `<circle cx="30" cy="30" r="26" fill="#2f3338" ${K}/><path d="M18 44V17h15v27M15 44h21M22 22h7v7h-7zM33 28h4v11c0 4 5 4 5 0V24l-5-5" fill="none" stroke="#ffb82e" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`,
    vfrein: `<circle cx="30" cy="30" r="26" fill="#2f3338" ${K}/><circle cx="30" cy="30" r="11" fill="none" stroke="#ff5a4e" stroke-width="3"/><path d="M30 23v8M30 36h.1M15 18c-6 8-6 16 0 24M45 18c6 8 6 16 0 24" fill="none" stroke="#ff5a4e" stroke-width="3.5" stroke-linecap="round"/>`,
    // argent
    billet: `<rect x="4" y="16" width="52" height="28" rx="3" fill="#f0a3a0" ${K}/><circle cx="42" cy="30" r="7" fill="#fff" ${K}/><text x="18" y="37" font-size="17" font-weight="800" text-anchor="middle" fill="#2b2420">10</text>`,
    pieces: `<circle cx="23" cy="36" r="17" fill="#ffd23f" ${K}/><circle cx="23" cy="36" r="10" fill="#e8edf2" ${K}/><circle cx="43" cy="21" r="12" fill="#e2a04e" ${K}/>`,
    carte: `<rect x="5" y="13" width="50" height="34" rx="5" fill="#5a8fd6" ${K}/><path d="M5 21h50" stroke="#2b2420" stroke-width="6"/><rect x="11" y="30" width="10" height="8" rx="2" fill="#ffd23f" ${K}/><path d="M28 40h20" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
    livret: `<path d="M10 10h20v42H10zM30 10h20v42H30z" fill="#fff7e0" ${K}/><path d="M15 20h10M15 27h10M15 34h10M35 42l4-8 4 4 4-12" ${k}/>`,
    coffre: `<rect x="7" y="9" width="46" height="40" rx="4" fill="#8a96a3" ${K}/><circle cx="30" cy="29" r="11" fill="#dfe6ec" ${K}/><path d="M30 18v22M19 29h22" ${k}/><path d="M13 49v6M47 49v6" stroke="#2b2420" stroke-width="5"/>`,
    // besoins et envies
    maison: `<path d="M8 28L30 9l22 19v25H8z" fill="#ffd9a8" ${K}/><path d="M4 30L30 7l26 23" fill="none" stroke="#c0583f" stroke-width="5" stroke-linecap="round"/><path d="M24 53V37h12v16" fill="#8a5a3c" ${K}/>`,
    manteau: `<path d="M22 8h16l14 12-5 12-5-3v25H18V29l-5 3-5-12z" fill="#5a8fd6" ${K}/><path d="M22 8l8 9 8-9M30 17v37" ${k}/>`,
    chaussures: `<path d="M8 22h14c2 10 12 12 24 14 6 1 7 5 6 11H8z" fill="#e0675a" ${K}/><path d="M8 42h44" stroke="#fff" stroke-width="4"/><path d="M26 28l-4 5M32 32l-4 5" ${k}/>`,
    medicament: `<rect x="14" y="20" width="32" height="34" rx="4" fill="#fff" ${K}/><path d="M17 9h26v11H17z" fill="#8fc7f0" ${K}/><path d="M30 28v16M22 36h16" stroke="#4f9a63" stroke-width="6" stroke-linecap="round"/>`,
    manette: `<path d="M16 20h28c10 0 14 26 6 28-6 1-7-8-12-8H22c-5 0-6 9-12 8-8-2-4-28 6-28z" fill="#7c6bd6" ${K}/><path d="M18 27v8M14 31h8M40 28h.1M44 33h.1" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
    ballon: `<circle cx="30" cy="30" r="24" fill="#fff" ${K}/><path d="M30 20l9 7-3 11H24l-3-11z" fill="#2b2420"/><path d="M30 20V7M39 27l13-4M36 38l8 11M24 38l-8 11M21 27L8 23" ${k}/>`,
    bonbon: `<path d="M18 22L6 14v32l12-8zM42 22l12-8v32l-12-8z" fill="#ffb8d0" ${K}/><circle cx="30" cy="30" r="14" fill="#e5434d" ${K}/><path d="M22 24c6 2 10 8 12 18" fill="none" stroke="#fff" stroke-width="4"/>`,
    autocollant: `<path d="M8 8h44v30L38 52H8z" fill="#ffe14a" ${K}/><path d="M52 38H38v14" fill="#fff" ${K}/><path d="M27 16l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#e0675a" ${K}/>`,
  });

  /* ===================================================== MÉCANIQUE ===================================================== */
  subject('mecanique', 'Mécanique', {
    spec: true, shop: 'garage', tint: { bg: '#2f6fb0', sh: '#1d4a7a' },
    domains: [{ id: 'V', name: 'La voiture', color: '--calc' }, { id: 'E', name: 'Entretenir', color: '--mes' }, { id: 'P', name: 'Aller plus loin', color: '--geo' }],
    upcoming: { V: ['La boîte de vitesses'], E: ['Lire une panne'], P: ['Les avions et les trains'] },
    notions: [
      nt('ME1', 'V', 'Les pièces de la voiture', 'Montre-moi la voiture', 'Apprenti'),
      nt('ME2', 'V', 'Sous le capot', 'Sous le capot', 'Apprenti'),
      nt('ME3', 'V', 'Comment marche un moteur', 'Le moteur', 'Confirmé', ['ME2']),
      nt('ME4', 'E', 'Les roues et les pneus', 'La roue', 'Apprenti'),
      nt('ME5', 'E', 'Les voyants du tableau de bord', 'Les voyants', 'Confirmé'),
      nt('ME6', 'P', 'Le vélo', 'Le vélo', 'Apprenti'),
      nt('ME7', 'P', 'Vitesse et consommation', 'Les calculs du garage', 'Confirmé'),
    ],
  });
  const svg = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" role="img">${body}</svg>`;
  const T = (ids) => (id, body) => (ids.includes(id) ? `<g data-t="${ids.indexOf(id)}">${body}</g>` : body);
  const CAR = {
    moteur: ['le moteur', 'Sur la plupart des voitures, il est à l’avant, sous le capot. C’est lui qui fait tourner les roues.', 'Il est caché sous le capot.'],
    roue: ['une roue', 'Une jante en métal entourée d’un pneu en caoutchouc.', 'Il y en a quatre.'],
    phare: ['un phare', 'Il éclaire la route la nuit et permet d’être vu.', 'Il est à l’avant, et il éclaire.'],
    parebrise: ['le pare-brise', 'La grande vitre avant. Elle protège du vent et de la pluie.', 'C’est une grande vitre, à l’avant.'],
    volant: ['le volant', 'Le conducteur le tourne pour diriger les roues avant.', 'Le conducteur le tient dans ses mains.'],
    portiere: ['la portière', 'On l’ouvre pour monter dans la voiture.', 'On passe par là pour monter.'],
    coffre: ['le coffre', 'Il est à l’arrière : on y range les bagages.', 'On y met les valises.'],
    retro: ['le rétroviseur', 'Un petit miroir pour voir derrière soi sans se retourner.', 'C’est un petit miroir.'],
    echappement: ['le pot d’échappement', 'Les gaz du moteur sortent par ce tuyau, à l’arrière.', 'C’est un tuyau, tout en bas à l’arrière.'],
    plaque: ['la plaque d’immatriculation', 'Des lettres et des chiffres : chaque voiture a les siens.', 'On y lit des lettres et des chiffres.'],
  };
  const carQ = () => {
    const ids = Object.keys(CAR), t = T(ids);
    const wheel = (x) => `<circle cx="${x}" cy="196" r="37" fill="#3a3f46" ${K}/><circle cx="${x}" cy="196" r="19" fill="#c8d2dc" ${K}/><circle cx="${x}" cy="196" r="6" fill="#fff" ${K}/>`;
    const s = svg(480, 260, `<rect width="480" height="260" fill="#e6f1fa"/><path d="M0 226h480v34H0z" fill="#b9c0c7"/>`
      + t('echappement', `<path d="M420 205h44v12h-44z" fill="#8a96a3" ${K}/><circle cx="462" cy="211" r="14" fill="transparent"/>`)
      + `<path d="M24 196v-46c0-14 12-22 30-26l84-12 50-54c6-6 12-8 22-8h100c14 0 22 4 30 14l38 46 62 8c14 2 20 10 20 24v54z" fill="#e0675a" ${K}/>`
      + t('coffre', `<path d="M382 112l58 6c14 2 20 10 20 22h-84z" fill="#c94f43" ${K}/>`)
      + `<path d="M276 64h32c10 0 16 4 22 12l30 36h-84z" fill="#bfe2ff" ${K}/>`
      + t('portiere', `<path d="M168 112h100v80h-90c0-20-10-30-10-40z" fill="#ec7d70" ${K}/><path d="M244 130h16" stroke="#2b2420" stroke-width="5" stroke-linecap="round"/>`)
      + `<path d="M200 112l14-40c2-6 6-8 12-8h42v48z" fill="#bfe2ff" ${K}/>`
      + t('parebrise', `<path d="M146 112l48-50h20l-20 50z" fill="#8fd0f7" ${K}/>`)
      + t('volant', `<ellipse cx="222" cy="100" rx="7" ry="17" fill="#fff" stroke="#2b2420" stroke-width="5" transform="rotate(-20 222 100)"/>`)
      + t('retro', `<path d="M184 100h-18c-6 0-6 16 0 16h18z" fill="#f2bb33" ${K}/>`)
      + t('moteur', `<path d="M66 128h70v30H66z" fill="#8a96a3" ${K}/><path d="M72 128v-6h12v6M92 128v-6h12v6M112 128v-6h12v6" fill="#c8d2dc" ${K}/><path d="M76 138h50M76 148h50" ${k}/>`)
      + t('phare', `<ellipse cx="38" cy="152" rx="13" ry="12" fill="#ffe14a" ${K}/>`)
      + t('plaque', `<path d="M16 180h34v15H16z" fill="#fff" ${K}/><path d="M22 188h5M31 188h5M40 188h5" stroke="#2b2420" stroke-width="4"/>`)
      + t('roue', wheel(110) + wheel(376)));
    return zones('ME1', 'auto', s, CAR, ids);
  };
  gen('ME1', [[7, carQ], [3, facts('ME1', [
    ['À quoi sert le volant ?', 'à diriger les roues avant', ['à freiner', 'à démarrer le moteur', 'à allumer la radio'], 'Quand on tourne le volant, les roues avant tournent.'],
    ['Combien de pédales y a-t-il dans une voiture à boîte manuelle ?', '3', ['1', '2', '5'], 'L’embrayage à gauche, le frein au milieu, l’accélérateur à droite. Une voiture automatique n’en a que deux.'],
    ['À quoi sert le clignotant ?', 'à prévenir qu’on va tourner', ['à éclairer la route', 'à remercier', 'à freiner'], 'Il clignote du côté où l’on va tourner.'],
    ['De quelle couleur s’allument les feux quand on freine ?', 'rouge', ['blanc', 'vert', 'bleu'], 'Les feux stop, à l’arrière, sont rouges. Ils préviennent celui qui suit.'],
    ['De quelle couleur est la lumière qui s’allume quand une voiture recule ?', 'blanche', ['rouge', 'verte', 'orange'], 'Le feu de recul est blanc. Quand tu le vois, éloigne-toi : la voiture va reculer.'],
    ['Comment s’appelle l’ensemble en métal de la voiture, portières et toit compris ?', 'la carrosserie', ['la cabine', 'la coque de noix', 'la remorque'], 'Le carrossier répare les bosses de la carrosserie.'],
    ['Que protège la ceinture de sécurité ?', 'les passagers, en cas de choc', ['les sièges', 'le moteur', 'les bagages'], 'Elle retient le corps. On l’attache à toutes les places, même pour un petit trajet.'],
  ])]]);

  const HOOD = {
    moteur: ['le moteur', 'La grosse pièce du milieu. Il est lourd et très chaud quand on vient de rouler.', 'C’est la plus grosse pièce, au milieu.'],
    batterie: ['la batterie', 'Un bloc avec deux bornes, + et −. Elle donne l’électricité pour démarrer.', 'Cherche les signes + et −.'],
    lave: ['le réservoir de lave-glace', 'Son bouchon bleu porte un dessin de pare-brise. On peut le remplir soi-même.', 'Le bouchon est bleu.'],
    jauge: ['la jauge d’huile', 'Une tige avec un anneau jaune : on la sort pour voir s’il reste assez d’huile.', 'Un petit anneau jaune qu’on tire.'],
    radiateur: ['le radiateur', 'Tout devant, avec ses fines lames : l’air qui passe refroidit le liquide du moteur.', 'Il est tout devant, avec des lames fines.'],
    filtre: ['le filtre à air', 'Dans sa grosse boîte noire, il retient la poussière avant que l’air entre dans le moteur.', 'C’est la boîte noire d’où part un gros tuyau.'],
  };
  const hoodQ = () => {
    const ids = Object.keys(HOOD), t = T(ids);
    const s = svg(480, 300, `<rect width="480" height="300" rx="18" fill="#c94f43"/><path d="M36 30h408l18 226H18z" fill="#4a525c" ${K}/>`
      + t('radiateur', `<path d="M90 222h300v34H90z" fill="#a9b4c0" ${K}/>${Array.from({ length: 18 }, (_, i) => `<path d="M${104 + i * 16} 224v30" stroke="#5c6670" stroke-width="2.5"/>`).join('')}`)
      + `<path d="M176 88c-26 0-30 0-46 0" fill="none" stroke="#2b2420" stroke-width="20"/><path d="M176 88c-26 0-30 0-46 0" fill="none" stroke="#6b7580" stroke-width="14"/>`
      + t('moteur', `<rect x="172" y="66" width="146" height="132" rx="10" fill="#c8d2dc" ${K}/><path d="M186 84h118v30H186z" fill="#e0675a" ${K}/><path d="M192 136h106M192 154h106M192 172h106" ${k}/>`)
      + t('filtre', `<rect x="46" y="58" width="92" height="68" rx="8" fill="#2f3338" ${K}/><path d="M58 74h68M58 90h68M58 106h68" stroke="#6b7580" stroke-width="3"/>`)
      + t('batterie', `<rect x="344" y="56" width="90" height="62" rx="5" fill="#23272c" ${K}/><rect x="354" y="64" width="22" height="16" fill="#e0675a" ${K}/><rect x="402" y="64" width="22" height="16" fill="#8fb8d8" ${K}/><path d="M358 100h14M365 93v14M406 100h14" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`)
      + t('lave', `<rect x="350" y="140" width="70" height="62" rx="10" fill="#eef4f8" ${K}/><circle cx="385" cy="160" r="15" fill="#3f8fe0" ${K}/><path d="M377 164c2-9 14-9 16 0z" fill="none" stroke="#fff" stroke-width="2.5"/>`)
      + t('jauge', `<path d="M150 206l16-40" stroke="#a9b4c0" stroke-width="5"/><circle cx="146" cy="196" r="24" fill="transparent"/><circle cx="146" cy="202" r="11" fill="none" stroke="#2b2420" stroke-width="9"/><circle cx="146" cy="202" r="11" fill="none" stroke="#ffd23f" stroke-width="5"/>`));
    return zones('ME2', 'capot', s, HOOD, ids);
  };
  gen('ME2', [[6, hoodQ], [4, facts('ME2', [
    ['Avant d’ouvrir le capot, il faut…', 'arrêter le moteur et le laisser refroidir', ['accélérer', 'ouvrir le coffre', 'gonfler les pneus'], 'Un moteur qui vient de tourner peut brûler. Et c’est toujours avec un adulte.'],
    ['À quoi sert l’huile dans le moteur ?', 'à faire glisser les pièces sans qu’elles s’usent', ['à le faire sentir bon', 'à nettoyer les vitres', 'à refroidir les passagers'], 'Sans huile, les pièces de métal frottent, chauffent et se cassent.'],
    ['À quoi sert le liquide de refroidissement ?', 'à empêcher le moteur de trop chauffer', ['à laver le pare-brise', 'à gonfler les pneus', 'à remplacer l’essence'], 'Il circule dans le moteur, prend la chaleur, puis la laisse dans le radiateur.'],
    ['Que donne la batterie ?', 'de l’électricité', ['de l’essence', 'de l’huile', 'de l’air'], 'Elle démarre le moteur et alimente les phares.'],
    ['Quand vérifie-t-on le niveau d’huile ?', 'moteur froid, voiture à plat', ['en roulant', 'en montée', 'juste après une longue route'], 'Sinon l’huile n’est pas redescendue et la mesure est fausse.'],
    ['Que se passe-t-il si la batterie est vide ?', 'la voiture ne démarre pas', ['les pneus se dégonflent', 'la voiture va plus vite', 'le toit s’ouvre'], 'On peut la recharger, ou l’aider avec la batterie d’une autre voiture.'],
    ['Pourquoi ne faut-il jamais ouvrir le bouchon du radiateur à chaud ?', 'le liquide brûlant peut jaillir', ['le moteur s’envole', 'la batterie se vide', 'l’huile gèle'], 'Le liquide est sous pression : il sort d’un coup, très chaud.'],
  ])]]);

  gen('ME3', [[3, steps('ME3', [
    ['Remets les 4 temps du moteur à essence dans l’ordre.', ['L’air et l’essence entrent', 'Le piston monte et les serre', 'L’étincelle les enflamme et pousse le piston', 'Les gaz brûlés sortent'], 'Admission, compression, explosion, échappement : quatre temps qui recommencent sans arrêt.'],
    ['Remets le chemin du mouvement dans l’ordre.', ['L’essence brûle dans le moteur', 'Le piston descend', 'Le vilebrequin tourne', 'La boîte de vitesses transmet', 'Les roues tournent'], 'Le piston va de haut en bas. Le vilebrequin transforme ce va-et-vient en rotation.'],
    ['Remets le chemin de l’essence dans l’ordre.', ['La pompe de la station remplit le réservoir', 'La pompe de la voiture l’envoie vers le moteur', 'Elle est pulvérisée en fines gouttes', 'Elle brûle dans le cylindre', 'Les gaz sortent par le pot d’échappement'], 'Du réservoir au moteur, puis du moteur à l’échappement.'],
  ])], [5, facts('ME3', [
    ['Quelle pièce monte et descend dans le cylindre ?', 'le piston', ['le volant', 'le pneu', 'le phare'], 'Il est poussé par l’explosion du mélange d’air et d’essence.'],
    ['Quelle pièce fait l’étincelle dans un moteur à essence ?', 'la bougie', ['la bobine de fil', 'l’ampoule', 'la clé'], 'La bougie d’allumage fait une petite étincelle des dizaines de fois par seconde.'],
    ['Combien de temps y a-t-il dans le cycle d’un moteur de voiture classique ?', '4', ['1', '12', '100'], 'Admission, compression, explosion, échappement.'],
    ['Quelle pièce transforme le va-et-vient des pistons en rotation ?', 'le vilebrequin', ['le pare-chocs', 'le radiateur', 'le rétroviseur'], 'Comme la jambe et la pédale d’un vélo : on pousse droit, et ça tourne.'],
    ['Que stocke une voiture électrique à la place de l’essence ?', 'de l’électricité dans une grosse batterie', ['de l’air chaud', 'de l’eau', 'du charbon'], 'On la recharge avec une prise ou une borne.'],
    ['Qu’est-ce qu’une voiture hybride ?', 'une voiture avec un moteur à essence et un moteur électrique', ['une voiture à trois roues', 'une voiture sans moteur', 'une voiture qui flotte'], 'Les deux moteurs travaillent chacun leur tour ou ensemble.'],
    ['À quoi sert la boîte de vitesses ?', 'à adapter la force et la vitesse du moteur', ['à ranger des outils', 'à compter les kilomètres', 'à klaxonner'], 'Première pour démarrer avec force, cinquième ou sixième pour rouler vite.'],
    ['Que faut-il pour que l’essence brûle dans le moteur ?', 'de l’air', ['de l’eau', 'du sable', 'du savon'], 'Pour brûler, il faut toujours de l’oxygène, et il y en a dans l’air.'],
  ])]]);

  gen('ME4', [[4, steps('ME4', [
    ['Remets dans l’ordre : changer une roue crevée.', ['Se garer à l’abri et mettre le gilet jaune', 'Desserrer un peu les écrous', 'Lever la voiture avec le cric', 'Enlever la roue et poser l’autre', 'Redescendre et bien serrer les écrous'], 'On desserre AVANT de lever : en l’air, la roue tournerait dans le vide.'],
    ['Remets dans l’ordre : gonfler un pneu.', ['Lire la bonne pression sur l’étiquette de la portière', 'Dévisser le petit bouchon de la valve', 'Brancher le gonfleur', 'Ajouter de l’air jusqu’au bon chiffre', 'Remettre le bouchon'], 'L’étiquette est souvent collée dans l’ouverture de la portière du conducteur.'],
    ['Remets dans l’ordre : réparer une chambre à air de vélo.', ['Démonter le pneu avec les démonte-pneus', 'Trouver le trou en plongeant la chambre dans l’eau', 'Sécher et gratter autour du trou', 'Coller la rustine', 'Remonter le pneu et gonfler'], 'Dans l’eau, les bulles montrent le trou.'],
  ])], [5, facts('ME4', [
    ['En quoi est fait un pneu ?', 'en caoutchouc', ['en bois', 'en verre', 'en papier'], 'Du caoutchouc, renforcé à l’intérieur par des fils de textile et d’acier.'],
    ['À quoi servent les rainures d’un pneu ?', 'à chasser l’eau pour ne pas glisser', ['à faire joli', 'à rouler plus lentement', 'à ranger des cailloux'], 'Sans rainures, la voiture glisse sur l’eau : c’est l’aquaplaning.'],
    ['Avec quel outil lève-t-on la voiture ?', 'un cric', ['un marteau', 'une scie', 'un niveau'], 'On le place à l’endroit prévu, sous la voiture, sur un sol dur et plat.'],
    ['Dans quel ordre serre-t-on les écrous d’une roue ?', 'en croix, l’un puis celui d’en face', ['tous du même côté', 'un seul suffit', 'peu importe'], 'La roue se pose ainsi bien à plat.'],
    ['Que mesure-t-on en « bars » dans un pneu ?', 'la pression de l’air', ['la température', 'la vitesse', 'le prix'], 'Souvent entre 2 et 3 bars pour une voiture.'],
    ['Que se passe-t-il si un pneu n’est pas assez gonflé ?', 'il s’use plus vite et la voiture consomme plus', ['la voiture va plus vite', 'rien du tout', 'il devient carré'], 'Le pneu s’écrase, frotte et chauffe.'],
    ['À quoi servent les pneus d’hiver ?', 'à mieux accrocher sur la neige et par temps froid', ['à faire fondre la neige', 'à rouler sans moteur', 'à faire moins de bruit la nuit'], 'Leur gomme reste souple par grand froid.'],
    ['Combien d’écrous faut-il remettre sur une roue ?', 'tous ceux qu’on a enlevés', ['la moitié', 'un seul', 'aucun'], 'Un écrou qui manque, et la roue peut se desserrer en roulant.'],
  ])]]);

  const VOY = { vhuile: 'l’huile du moteur', vbatt: 'la batterie', vtemp: 'la température du moteur', vceint: 'la ceinture', vess: 'le carburant', vfrein: 'les freins' };
  const VS = { vhuile: 'Une petite burette d’huile avec une goutte : il faut s’arrêter et couper le moteur.', vbatt: 'Un bloc avec + et − : la batterie ne se recharge plus.', vtemp: 'Un thermomètre dans l’eau : le moteur a trop chaud, on s’arrête.', vceint: 'Une personne attachée : quelqu’un n’a pas mis sa ceinture.', vess: 'Une pompe : il faut bientôt faire le plein.', vfrein: 'Un point d’exclamation dans un cercle : frein à main serré, ou liquide de frein trop bas.' };
  const voyQ = (t) => {
    const ids = Object.keys(VOY), id = pick(ids);
    return picks('ME5', 'voy', `Touche le voyant qui parle de ${VOY[id]}.`, [id], shuffle(ids.filter((x) => x !== id)).slice(0, t === 1 ? 3 : 5), VOY, VS[id], 'Regarde ce que le dessin représente.');
  };
  gen('ME5', [[4, voyQ], [3, () => { const id = pick(Object.keys(VOY)), q = namePic('ME5', 'nom', VOY, Object.keys(VOY), 'De quoi parle ce voyant ?', (x) => VS[x]); return q; }], [4, facts('ME5', [
    ['Un voyant rouge s’allume en roulant. Que fait-on ?', 'on s’arrête dès que possible, à l’abri', ['on accélère', 'on met la musique plus fort', 'on attend la semaine prochaine'], 'Rouge : danger, on s’arrête. Orange : à vérifier bientôt.'],
    ['Que veut dire un voyant orange ?', 'il faut vérifier bientôt', ['tout va bien', 'il faut sauter de la voiture', 'c’est l’heure du goûter'], 'Orange prévient, rouge ordonne de s’arrêter.'],
    ['Que veut dire un voyant vert ou bleu ?', 'quelque chose est allumé et marche, comme les phares', ['une panne grave', 'plus d’essence', 'un pneu crevé'], 'Vert ou bleu : une simple information.'],
    ['Que mesure le compteur de vitesse ?', 'les kilomètres par heure', ['les litres d’essence', 'la température', 'le nombre de passagers'], 'À 50 km/h, on ferait 50 kilomètres en une heure.'],
    ['Qu’est-ce que le compte-tours mesure ?', 'la vitesse à laquelle tourne le moteur', ['le nombre de virages', 'les tours de manège', 'le prix de l’essence'], 'En milliers de tours par minute.'],
    ['Quel contrôle est obligatoire régulièrement pour les voitures en France ?', 'le contrôle technique', ['le contrôle de maths', 'le contrôle du coffre', 'le contrôle des couleurs'], 'Le premier a lieu dans les 6 mois avant les 4 ans de la voiture, puis tous les 2 ans.'],
    ['Qui répare le moteur d’une voiture ?', 'le mécanicien', ['le carreleur', 'le pâtissier', 'le notaire'], 'Il cherche la panne, change la pièce et vérifie que tout marche.'],
  ])]]);

  const BIKE = {
    guidon: ['le guidon', 'On le tient à deux mains pour se diriger.', 'On le tient avec les mains.'], selle: ['la selle', 'On s’y assoit. Bien réglée, la jambe est presque tendue en bas.', 'On s’y assoit.'],
    pedale: ['une pédale', 'Le pied appuie dessus pour faire tourner le pédalier.', 'On pousse avec le pied.'], chaine: ['la chaîne', 'Elle transmet la force du pédalier à la roue arrière. Il faut la graisser.', 'Elle relie les pédales à la roue arrière.'],
    cadre: ['le cadre', 'Les gros tubes qui tiennent tout le vélo.', 'Les gros tubes au milieu.'], frein: ['un frein', 'Les patins serrent la jante et le vélo ralentit.', 'Il serre la roue pour ralentir.'], phare: ['le phare avant', 'Blanc ou jaune à l’avant, rouge à l’arrière : obligatoire la nuit.', 'Il éclaire devant.'],
  };
  const bikeQ = () => {
    const ids = Object.keys(BIKE), t = T(ids), wh = (x) => `<circle cx="${x}" cy="184" r="62" fill="none" stroke="#2f3338" stroke-width="9"/><path d="M${x} 126v116M${x - 58} 184h116M${x - 41} 143l82 82M${x + 41} 143l-82 82" stroke="#a9b4c0" stroke-width="2"/><circle cx="${x}" cy="184" r="7" fill="#c8d2dc" ${K}/>`;
    const tube = (d, c = '#4f9a63') => `<path d="${d}" fill="none" stroke="#2b2420" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
    const s = svg(480, 270, `<rect width="480" height="270" fill="#e6f1fa"/><path d="M0 248h480v22H0z" fill="#b9cf9a"/>` + wh(110) + wh(366)
      + t('cadre', tube('M366 184L322 92H188L230 184zM188 92L110 184H230L322 92'))
      + t('chaine', `<path d="M110 172L230 162M110 196L230 206" fill="none" stroke="#2b2420" stroke-width="6" stroke-dasharray="7 4"/><path d="M110 172h120v34H110z" fill="transparent"/>`)
      + `<circle cx="230" cy="184" r="22" fill="#c8d2dc" ${K}/>`
      + t('pedale', `<path d="M230 184l24 38" stroke="#2b2420" stroke-width="7" stroke-linecap="round"/><rect x="236" y="218" width="42" height="13" rx="4" fill="#f2bb33" ${K}/>`)
      + t('selle', `<path d="M188 92l-6-24" stroke="#2b2420" stroke-width="8"/><path d="M146 56c20-8 44 0 66 2 6 8-6 12-22 12-22 2-40 4-44-14z" fill="#8a5a3c" ${K}/>`)
      + t('guidon', `<path d="M322 92l-8-34h-26c-14 0-14 18 0 18" fill="none" stroke="#2b2420" stroke-width="10" stroke-linecap="round"/><path d="M294 76h-10" stroke="#e0675a" stroke-width="11" stroke-linecap="round"/>`)
      + t('phare', `<path d="M322 80h20l12-7v26l-12-7h-20z" fill="#ffe14a" ${K}/>`)
      + t('frein', `<path d="M342 112h24v24h-24z" fill="#e0675a" ${K}/><circle cx="354" cy="124" r="22" fill="transparent"/>`));
    return zones('ME6', 'velo', s, BIKE, ids);
  };
  gen('ME6', [[6, bikeQ], [4, facts('ME6', [
    ['Quel équipement est obligatoire à vélo en France pour les moins de 12 ans ?', 'le casque', ['les palmes', 'la cravate', 'le parapluie'], 'Obligatoire avant 12 ans, conseillé à tout âge.'],
    ['À quoi sert la chaîne ?', 'à transmettre la force des pédales à la roue arrière', ['à attacher le vélo', 'à freiner', 'à faire du bruit'], 'Les pédales font tourner un plateau, la chaîne entraîne un pignon.'],
    ['Que met-on sur la chaîne pour qu’elle glisse bien ?', 'un peu de lubrifiant', ['du sable', 'de la colle', 'de l’eau salée'], 'L’eau salée la ferait rouiller.'],
    ['Pour monter une côte, on choisit une vitesse…', 'facile : on pédale vite, sans forcer', ['très dure', 'sans chaîne', 'en marche arrière'], 'Petit plateau devant, grand pignon derrière.'],
    ['Pour freiner sans passer par-dessus le guidon, on utilise…', 'les deux freins ensemble', ['le frein avant tout seul et très fort', 'les pieds', 'la sonnette'], 'Le frein avant est puissant : seul et trop fort, il bloque la roue.'],
    ['De quelle couleur est la lumière arrière d’un vélo ?', 'rouge', ['blanche', 'verte', 'bleue'], 'Blanc ou jaune devant, rouge derrière.'],
    ['Que fait-on avant de partir à vélo ?', 'on vérifie les freins et les pneus', ['on démonte la selle', 'on enlève la chaîne', 'on ferme les yeux'], 'Dix secondes suffisent : on serre les freins et on appuie sur les pneus.'],
  ])]]);

  const calcM = (t) => {
    const w = R(0, t === 1 ? 2 : 5);
    if (w === 0) { const v = pick([50, 80, 90, 100, 110, 130]), h = pick([2, 3, 4]); return num('ME7', 'v', `Une voiture roule à ${v} km/h pendant ${h} heures. Quelle distance parcourt-elle ?`, v * h, 'km', `${v} km chaque heure : ${v} × ${h} = ${v * h} km.`, 'Chaque heure, elle fait la même distance.'); }
    if (w === 1) { const p = pick([60, 75, 80, 90, 110]), n = pick([2, 4]); return num('ME7', 'p', `Un pneu coûte ${p} €. Combien coûtent ${n} pneus ?`, p * n, '€', `${n} × ${p} = ${p * n} €.`, `C’est ${n} fois ${p}.`); }
    if (w === 2) { const a = pick([12500, 34800, 48200, 61000]), d = pick([250, 400, 620, 1200]); return num('ME7', 'c', `Le compteur affiche ${A.fmt ? A.fmt(a) : a} km. La voiture roule encore ${d} km. Qu’affiche le compteur ?`, a + d, 'km', `${a} + ${d} = ${a + d} km.`, 'On ajoute la distance.'); }
    if (w === 3) { const c = pick([5, 6, 7, 8]), d = pick([200, 300, 400, 500]); return num('ME7', 'l', `Une voiture consomme ${c} litres aux 100 km. Combien de litres pour ${d} km ?`, (c * d) / 100, 'L', `${d} km, c’est ${d / 100} fois 100 km : ${c} × ${d / 100} = ${(c * d) / 100} L.`, `Combien de fois 100 dans ${d} ?`); }
    if (w === 4) { const h = pick([1, 2, 3]), p = pick([50, 60, 70]), q = pick([35, 80, 120]); return num('ME7', 'f', `Réparation : ${h} h de travail à ${p} € l’heure, et ${q} € de pièces. Quel est le total ?`, h * p + q, '€', `Travail : ${h} × ${p} = ${h * p} €. Avec les pièces : ${h * p} + ${q} = ${h * p + q} €.`, 'Calcule d’abord le travail, puis ajoute les pièces.'); }
    const l = pick([20, 30, 40, 50]), r = pick([5, 8, 10, 12]); return num('ME7', 'r', `Le réservoir contient ${l + r} litres quand il est plein. Il reste ${r} litres. Combien de litres faut-il ajouter pour faire le plein ?`, l, 'L', `${l + r} − ${r} = ${l} L.`, 'Ce qu’il manque pour arriver au plein.');
  };
  gen('ME7', [[5, calcM], [2, facts('ME7', [
    ['Que veut dire « 90 km/h » ?', '90 kilomètres en une heure', ['90 kilomètres en une minute', '90 heures par kilomètre', '90 mètres en une heure'], 'km/h se lit « kilomètres par heure ».'],
    ['Sur une route mouillée, la distance pour s’arrêter…', 'devient plus longue', ['devient plus courte', 'ne change pas', 'disparaît'], 'Les pneus accrochent moins. On ralentit et on laisse plus de place.'],
    ['Quelle est la vitesse maximale habituelle en ville, en France ?', '50 km/h', ['130 km/h', '90 km/h', '5 km/h'], 'Et souvent 30 km/h près des écoles.'],
    ['Quelle est la vitesse maximale sur autoroute, par temps sec, en France ?', '130 km/h', ['50 km/h', '200 km/h', '80 km/h'], 'Et 110 km/h quand il pleut.'],
  ])]], [[1, calcM]]);

  L('ME1', [H('Montre-moi le moteur', 'Une voiture a des milliers de pièces. Combien peux-tu en nommer ?'), H('À quoi ça sert ?', 'Volant, phares, rétroviseur : que se passerait-il s’il en manquait un ?')], [
    H('Dehors', 'La carrosserie, les portières, le pare-brise, les phares devant, le coffre derrière. Quatre roues touchent le sol.'),
    H('Dedans', 'Le volant dirige les roues avant. Trois pédales : embrayage, frein, accélérateur. Les rétroviseurs montrent ce qui se passe derrière.'),
    H('Caché', 'Le moteur est presque toujours à l’avant, sous le capot. Ses gaz sortent par le pot d’échappement, à l’arrière.'),
  ], H('Pour aller plus loin', 'La première voiture à essence, celle de Carl Benz en 1886, n’avait que trois roues et roulait à environ 16 km/h.'));
  L('ME2', [H('Ouvre le capot', 'Un bouchon bleu, un anneau jaune, un bloc avec + et −. Qui fait quoi ?'), H('Le sang de la voiture', 'Sans ce liquide, un moteur se casse en quelques minutes. Lequel ?')], [
    V('Ce qui donne l’énergie', 'La batterie donne l’électricité du démarrage. Le moteur brûle l’essence.', () => row(['batterie', 'bidonhuile'])),
    H('Les liquides', 'L’huile fait glisser les pièces. Le liquide de refroidissement emporte la chaleur vers le radiateur. Le lave-glace nettoie le pare-brise.'),
    H('Prudence', 'Moteur arrêté et froid, avec un adulte. On n’ouvre jamais le bouchon du radiateur à chaud.'),
  ], H('Pour aller plus loin', 'Sur certaines voitures de sport, le moteur est au milieu, juste derrière les sièges : la voiture est mieux équilibrée dans les virages.'));
  L('ME3', [H('Des explosions sous le capot', 'Un moteur, c’est des centaines de petites explosions par minute. Comment font-elles tourner les roues ?'), H('Quatre temps', 'Entre, serre, brûle, sort. Et on recommence !')], [
    H('Les quatre temps', '1. L’air et l’essence entrent. 2. Le piston les serre. 3. La bougie fait une étincelle : ça pousse le piston. 4. Les gaz sortent.'),
    H('Du piston à la roue', 'Le piston monte et descend. Le vilebrequin change ce mouvement en rotation, comme ta jambe sur une pédale. La boîte de vitesses l’envoie aux roues.'),
    H('Sans essence', 'La voiture électrique a une grosse batterie et un moteur qui tourne directement. L’hybride a les deux.'),
  ], H('Pour aller plus loin', 'Une étincelle doit jaillir exactement au bon moment. À 3 000 tours par minute, il y en a 25 par seconde pour chaque cylindre !'));
  L('ME4', [H('Crevé !', 'Un clou sur la route, et le pneu se vide. Par quoi commences-tu ?'), H('L’erreur du débutant', 'Il lève la voiture, puis essaie de desserrer la roue. Pourquoi ça ne marche pas ?')], [
    V('Le pneu', 'Du caoutchouc rempli d’air. Ses rainures chassent l’eau. On vérifie la pression une fois par mois.', () => row(['pneu', 'pneu'])),
    H('Changer une roue', 'Se mettre à l’abri. Desserrer un peu. Lever avec le cric. Changer. Redescendre. Serrer en croix.'),
    H('Pourquoi en croix ?', 'Si on serre tous les écrous du même côté, la roue se pose de travers.'),
  ], H('Pour aller plus loin', 'Le vétérinaire John Dunlop a inventé un pneu gonflable en 1888 pour le tricycle de son fils, qui était trop secoué sur les pavés.'));
  L('ME5', [H('Le tableau parle', 'Des petits dessins rouges, orange ou verts. La voiture t’envoie des messages !'), H('Rouge ou orange ?', 'L’un dit « arrête-toi », l’autre dit « pense à moi bientôt ».')], [
    H('Les couleurs', 'Rouge : on s’arrête à l’abri. Orange : on vérifie bientôt. Vert ou bleu : une simple information.'),
    V('Les plus connus', 'L’huile, la batterie, la température.', () => row(['vhuile', 'vbatt', 'vtemp'])),
    V('Encore trois', 'La ceinture, le carburant, les freins.', () => row(['vceint', 'vess', 'vfrein'])),
  ], H('Pour aller plus loin', 'Ces dessins sont les mêmes dans le monde entier : pas besoin de parler la langue pour comprendre sa voiture.'));
  L('ME6', [H('Sans moteur', 'Le moteur du vélo, c’est toi. Par où passe ta force, du pied jusqu’à la roue ?'), H('Vingt secondes avant de partir', 'Que vérifies-tu sur ton vélo ?')], [
    H('De la pédale à la roue', 'Tu pousses la pédale, elle tourne le plateau, la chaîne entraîne le pignon et la roue arrière tourne.'),
    H('Les vitesses', 'En côte : une vitesse facile. Sur le plat : une vitesse plus dure pour avancer davantage à chaque tour.'),
    H('En sécurité', 'Casque attaché, freins qui serrent, pneus gonflés, lumière blanche devant et rouge derrière.'),
  ], H('Pour aller plus loin', 'Le vélo est l’un des moyens de transport les plus efficaces : avec le même effort, on va environ trois fois plus vite qu’à pied.'));
  L('ME7', [H('Quand arrive-t-on ?', '200 kilomètres à 100 km/h : combien de temps ?'), H('La facture', 'Le garagiste compte son temps et les pièces. Et toi, sais-tu vérifier ?')], [
    H('La vitesse', '90 km/h : 90 kilomètres en une heure. En 2 heures, 2 fois plus.'),
    H('La consommation', '« 6 litres aux 100 » : 6 litres pour 100 km. Pour 300 km, 3 fois plus : 18 litres.'),
    H('La facture', 'Main-d’œuvre : heures × prix d’une heure. Puis on ajoute les pièces.'),
  ], H('Pour aller plus loin', 'À 50 km/h, une voiture parcourt environ 14 mètres chaque seconde. Le temps de dire « attention », elle a déjà traversé la classe.'));

  /* ===================================================== BRICOLAGE ===================================================== */
  subject('bricolage', 'Bricolage', {
    spec: true, shop: 'quincaillerie', tint: { bg: '#a86a12', sh: '#74480a' },
    domains: [{ id: 'O', name: 'Les outils', color: '--calc' }, { id: 'T', name: 'Les travaux', color: '--mes' }, { id: 'P', name: 'Comme un pro', color: '--geo' }],
    upcoming: { O: ['Les machines d’atelier'], T: ['Monter un meuble', 'La plomberie'], P: ['Dessiner un plan'] },
    notions: [
      nt('BR1', 'O', 'Les outils et leur usage', 'Les outils', 'Apprenti'),
      nt('BR2', 'O', 'Clous, vis, chevilles, mèches et forets', 'Clous, vis et forets', 'Apprenti'),
      nt('BR3', 'T', 'Accrocher un cadre, poser une étagère', 'Accrocher un cadre', 'Apprenti', ['BR1']),
      nt('BR4', 'T', 'Mesurer juste', 'Mesurer', 'Confirmé'),
      nt('BR5', 'T', 'Peindre une pièce', 'Peindre', 'Confirmé'),
      nt('BR6', 'P', 'Bricoler en sécurité', 'La sécurité', 'Apprenti'),
      nt('BR7', 'P', 'Bois, métal, brique, plâtre : choisir la matière', 'Les matières', 'Confirmé'),
    ],
  });
  const O = { marteau: 'le marteau', tournevis: 'le tournevis', scie: 'la scie', metre: 'le mètre ruban', niveau: 'le niveau à bulle', pince: 'la pince', cleplate: 'la clé plate', perceuse: 'la perceuse', papierverre: 'le papier de verre', pinceau: 'le pinceau', rouleaupeint: 'le rouleau à peinture', echelle: 'l’échelle' };
  const OU = [
    ['enfoncer un clou', 'marteau', 'On tient le manche au bout, et on tape bien droit.'], ['serrer une vis', 'tournevis', 'On tourne à droite pour serrer, à gauche pour desserrer.', ['perceuse', 'pince', 'cleplate']], ['couper une planche', 'scie', 'Ses dents arrachent un peu de bois à chaque passage.'],
    ['mesurer un mur', 'metre', 'Le ruban se déroule, puis rentre tout seul.', ['niveau']], ['vérifier qu’une étagère est bien droite', 'niveau', 'Quand la bulle est entre les deux traits, c’est horizontal.', ['metre']], ['arracher un vieux clou', 'pince', 'On serre la tête du clou et on fait levier.', ['marteau']],
    ['serrer un écrou', 'cleplate', 'Ses deux bras plats tiennent les côtés de l’écrou.', ['pince']], ['faire un trou dans un mur', 'perceuse', 'Le foret tourne très vite. Toujours avec un adulte.', ['marteau']], ['rendre le bois tout lisse', 'papierverre', 'Des grains durs usent les petites bosses. On frotte dans le sens du bois.'],
    ['peindre un petit coin précis', 'pinceau', 'Le pinceau passe là où le rouleau ne va pas.', ['rouleaupeint']], ['peindre vite un grand mur', 'rouleaupeint', 'Il couvre une large bande à chaque passage.', ['pinceau']], ['atteindre le plafond', 'echelle', 'Sur un sol plat, et quelqu’un la tient en bas.'],
  ];
  gen('BR1', [[5, uses('BR1', O, OU, (w) => `Quel outil sert à ${w} ?`)], [2, () => namePic('BR1', 'nom', O, Object.keys(O), 'Comment s’appelle cet outil ?')], [3, facts('BR1', [
    ['Dans quel sens tourne-t-on une vis pour la serrer ?', 'à droite, comme les aiguilles d’une montre', ['à gauche', 'vers le haut', 'on ne la tourne pas'], 'À droite on serre, à gauche on desserre.'],
    ['Comment s’appelle un tournevis dont le bout fait une croix ?', 'un tournevis cruciforme', ['un tournevis carré', 'un tournevis plat', 'un tournevis rond'], '« Cruciforme » veut dire « en forme de croix ».'],
    ['Où tient-on le marteau pour taper avec le plus de force ?', 'au bout du manche', ['près de la tête', 'par la tête', 'avec deux doigts'], 'Plus le manche est long, plus la tête prend de la vitesse.'],
    ['Que veut dire « poncer » ?', 'frotter pour rendre lisse', ['peindre en blanc', 'couper en deux', 'coller'], 'On ponce avec du papier de verre, du plus gros grain au plus fin.'],
    ['Papier de verre : le grain 40 et le grain 240. Lequel est le plus doux ?', 'le 240', ['le 40', 'ils sont pareils', 'aucun des deux'], 'Plus le nombre est grand, plus les grains sont fins.'],
    ['Que montre le niveau à bulle quand la bulle est au milieu ?', 'que c’est bien droit', ['qu’il va pleuvoir', 'que c’est trop lourd', 'que la pile est vide'], 'Horizontal ou vertical, selon la petite fenêtre qu’on regarde.'],
  ])]]);

  const FX = { clou: 'le clou', vis: 'la vis', cheville: 'la cheville' };
  const DR = {
    foret: ['le foret', 'La tige en spirale qui creuse le trou. Pour le bois, on dit souvent « la mèche ».', 'Il est pointu et en spirale.'], mandrin: ['le mandrin', 'Il serre le foret pour qu’il ne bouge pas.', 'Il tient le foret.'],
    gachette: ['la gâchette', 'On appuie dessus : la perceuse tourne. On relâche : elle s’arrête.', 'C’est là qu’appuie le doigt.'], poignee: ['la poignée', 'On la serre bien, avec l’autre main en soutien.', 'On la tient dans la main.'], accu: ['la batterie', 'Elle donne l’électricité. On l’enlève avant de changer de foret.', 'Elle est tout en bas.'],
  };
  const drillQ = () => {
    const ids = Object.keys(DR), t = T(ids);
    const s = svg(480, 280, `<rect width="480" height="280" fill="#fbf0dc"/><path d="M70 56c0-10 8-16 18-16h170c14 0 26 10 26 26v34c0 14-10 22-24 22H88c-12 0-18-8-18-18z" fill="#4f9a63" ${K}/>`
      + t('poignee', `<path d="M100 122h78l-16 92H92z" fill="#2f3338" ${K}/><path d="M112 146h42M110 164h42M108 182h42" stroke="#6b7580" stroke-width="4" stroke-linecap="round"/>`)
      + t('gachette', `<path d="M178 124h24c0 20-8 32-28 34z" fill="#e0675a" ${K}/><circle cx="188" cy="140" r="22" fill="transparent"/>`)
      + t('accu', `<rect x="66" y="212" width="120" height="44" rx="8" fill="#f2bb33" ${K}/><path d="M118 220l-10 16h14l-8 14" ${k}/>`)
      + t('mandrin', `<path d="M284 54l44 10v36l-44 10z" fill="#8a96a3" ${K}/><path d="M296 60v44M308 62v40" ${k}/>`)
      + t('foret', `<path d="M328 74h104l20 8-20 8H328z" fill="#c8d2dc" ${K}/><path d="M344 90l12-16M364 90l12-16M384 90l12-16M404 90l12-16M424 90l8-12" ${k}/><path d="M328 60h124v44H328z" fill="transparent"/>`));
    return zones('BR2', 'perc', s, DR, ids);
  };
  gen('BR2', [[3, drillQ], [1, () => namePic('BR2', 'nom', { ...FX, marteau: 'le marteau', tournevis: 'le tournevis' }, Object.keys(FX), 'Comment s’appelle cet objet ?')], [6, facts('BR2', [
    ['Qu’est-ce qu’un foret ?', 'la tige en spirale qui perce les trous', ['une petite forêt', 'une sorte de clou', 'un marteau en bois'], 'Il se fixe au bout de la perceuse. Sans accent sur le e : la forêt, elle, a des arbres !'],
    ['Comment appelle-t-on souvent un foret pour le bois ?', 'une mèche', ['une natte', 'une bougie', 'une équerre'], 'La mèche à bois a une petite pointe au centre pour bien viser.'],
    ['À quoi sert une cheville ?', 'à faire tenir une vis dans un mur', ['à couper le bois', 'à peindre', 'à mesurer'], 'Quand on visse, la cheville s’écarte et se bloque dans le trou.'],
    ['Dans quel mur faut-il une cheville pour visser ?', 'en brique, en béton ou en plâtre', ['en bois massif', 'aucun mur', 'en carton'], 'Le bois tient la vis tout seul ; le plâtre et la brique s’effritent.'],
    ['Qu’est-ce qui tient le mieux et peut se démonter ?', 'une vis', ['un clou', 'du ruban adhésif', 'un trombone'], 'Le filet en spirale de la vis s’accroche dans la matière. Et on peut la dévisser.'],
    ['Quel foret faut-il pour percer du béton ?', 'un foret à béton, avec une perceuse à percussion', ['une mèche à bois', 'un tournevis', 'une aiguille'], 'Son bout très dur casse le béton pendant que la perceuse tape et tourne.'],
    ['On veut poser une cheville de 6 mm. Quel foret choisit-on ?', '6 mm', ['2 mm', '12 mm', '60 mm'], 'Même diamètre pour le foret et la cheville : elle entre en forçant à peine.'],
    ['Pourquoi fait-on parfois un petit trou avant de visser dans le bois ?', 'pour que le bois ne se fende pas', ['pour l’aérer', 'pour y mettre de l’eau', 'pour le peindre'], 'Cela s’appelle un avant-trou.'],
    ['Comment s’appelle la spirale autour d’une vis ?', 'le filet', ['la ficelle', 'la mèche', 'le collier'], 'On dit que la vis est « filetée ».'],
  ])]]);

  gen('BR3', [[5, steps('BR3', [
    ['Remets dans l’ordre : accrocher un cadre avec un clou.', ['Choisir l’endroit et faire une petite croix au crayon', 'Vérifier qu’aucun fil ni tuyau ne passe là', 'Planter le clou, un peu penché vers le haut', 'Accrocher le cadre', 'Le mettre bien droit avec le niveau'], 'On marque avant de planter, et on règle le niveau à la fin.'],
    ['Remets dans l’ordre : poser une vis dans un mur en brique.', ['Marquer l’endroit au crayon', 'Percer le trou', 'Enlever la poussière du trou', 'Enfoncer la cheville', 'Visser'], 'Trou, cheville, vis : toujours dans cet ordre.'],
    ['Remets dans l’ordre : poser une étagère.', ['Mesurer et marquer la première équerre', 'Tracer un trait droit avec le niveau', 'Percer et mettre les chevilles', 'Visser les deux équerres', 'Poser la planche dessus'], 'Les deux équerres doivent être à la même hauteur : c’est le rôle du niveau.'],
    ['Remets dans l’ordre : changer une ampoule.', ['Éteindre la lumière et couper le courant', 'Laisser l’ampoule refroidir', 'Dévisser la vieille ampoule', 'Visser la neuve', 'Remettre le courant et essayer'], 'Le courant d’abord, toujours. Et avec un adulte.'],
    ['Remets dans l’ordre : réparer un petit trou dans un mur.', ['Gratter et enlever la poussière', 'Remplir le trou avec de l’enduit', 'Laisser sécher', 'Poncer pour que ce soit lisse', 'Repeindre'], 'Si on ponce avant que ce soit sec, tout s’arrache.'],
  ])], [4, facts('BR3', [
    ['Pour qu’un cadre soit bien droit, on utilise…', 'un niveau à bulle', ['un marteau', 'une passoire', 'un thermomètre'], 'La bulle au milieu : le cadre est horizontal.'],
    ['Pourquoi plante-t-on le clou un peu penché vers le haut ?', 'pour que le cadre ne glisse pas', ['pour faire joli', 'pour le voir de loin', 'pour économiser le clou'], 'Le poids tire vers le bas : le clou penché le retient mieux.'],
    ['Où ne faut-il jamais percer sans vérifier ?', 'au-dessus ou en dessous d’une prise électrique', ['au milieu d’une planche', 'dans un arbre mort', 'dans du carton'], 'Les fils passent souvent dans le mur, tout droit au-dessus ou en dessous.'],
    ['Un cadre très lourd : clou ou cheville et vis ?', 'cheville et vis', ['un petit clou', 'du scotch', 'une punaise'], 'La cheville se bloque dans le mur et supporte bien plus de poids.'],
    ['Pour deux cadres côte à côte à la même hauteur, on trace…', 'un trait horizontal au crayon', ['un rond au feutre', 'une croix à la peinture', 'rien du tout'], 'Un trait léger au crayon s’efface ensuite.'],
    ['À quelle hauteur accroche-t-on en général un tableau ?', 'à peu près à hauteur des yeux', ['au ras du sol', 'collé au plafond', 'derrière la porte'], 'Les musées placent le milieu du tableau vers 1,50 m.'],
  ])]]);

  const mB = (t) => {
    const w = R(0, t === 1 ? 2 : 5);
    if (w === 0) { const m = pick([1, 2, 3, 4]), c = pick([5, 20, 35, 40, 50, 75]); return num('BR4', 'm', `Une planche mesure ${m} m et ${c} cm. Combien de centimètres ?`, m * 100 + c, 'cm', `1 m = 100 cm, donc ${m * 100} + ${c} = ${m * 100 + c} cm.`, '1 m = 100 cm.'); }
    if (w === 1) { const c = pick([3, 5, 8, 12, 15, 24]); return num('BR4', 'mm', `Combien de millimètres font ${c} cm ?`, c * 10, 'mm', `1 cm = 10 mm, donc ${c} × 10 = ${c * 10} mm.`, '1 cm = 10 mm.'); }
    if (w === 2) { const a = pick([200, 240, 180, 150]), b = pick([35, 60, 75, 80, 45]); return num('BR4', 'coupe', `Une planche de ${a} cm. On en coupe un morceau de ${b} cm. Combien reste-t-il ?`, a - b, 'cm', `${a} − ${b} = ${a - b} cm. (En vrai, la scie mange encore 2 ou 3 mm.)`, 'On enlève le morceau.'); }
    if (w === 3) { const n = pick([3, 4, 5, 6]), l = pick([30, 40, 45, 60]); return num('BR4', 'etag', `Il faut ${n} étagères de ${l} cm. Quelle longueur de planche faut-il en tout ?`, n * l, 'cm', `${n} × ${l} = ${n * l} cm.`, `${n} fois ${l} cm.`); }
    if (w === 4) { const W = pick([300, 260, 340, 400]), c = pick([60, 80, 100]); return num('BR4', 'milieu', `Un mur mesure ${W} cm. On centre un cadre de ${c} cm. Combien de centimètres de mur reste-t-il de chaque côté ?`, (W - c) / 2, 'cm', `Reste : ${W} − ${c} = ${W - c} cm, à partager en deux : ${(W - c) / 2} cm de chaque côté.`, 'Enlève le cadre, puis partage en deux.'); }
    const a = pick([3, 4, 5, 6]), b = pick([2, 3, 4]); return num('BR4', 'peri', `Une pièce mesure ${a} m sur ${b} m. Quelle longueur de plinthe pour en faire le tour ?`, 2 * (a + b), 'm', `${a} + ${b} + ${a} + ${b} = ${2 * (a + b)} m. C’est le périmètre.`, 'Fais le tour : deux longueurs et deux largeurs.');
  };
  gen('BR4', [[5, mB], [2, facts('BR4', [
    ['Que dit le proverbe du menuisier ?', 'mesurer deux fois, couper une fois', ['couper d’abord, mesurer après', 'plus c’est court, mieux c’est', 'jamais deux sans trois'], 'Une planche coupée trop court ne se rallonge pas !'],
    ['Avec quel outil vérifie-t-on un angle droit ?', 'une équerre', ['un compas', 'une boussole', 'un pinceau'], 'Son coin fait exactement 90 degrés.'],
    ['Sur les outils et les forets, les diamètres sont écrits en…', 'millimètres', ['mètres', 'litres', 'grammes'], 'Un foret de 8, c’est 8 mm.'],
    ['Pour tracer un trait qu’on pourra effacer, on prend…', 'un crayon à papier', ['un feutre indélébile', 'un clou', 'de la peinture'], 'Un trait fin est aussi plus précis.'],
  ])]], [[1, mB]]);

  const pB = (t) => {
    const w = R(0, t === 1 ? 1 : 3);
    if (w === 0) { const a = pick([3, 4, 5, 6]), b = pick([2, 3]); return num('BR5', 'aire', `Un mur mesure ${a} m de long et ${b} m de haut. Combien de mètres carrés à peindre ?`, a * b, 'm²', `${a} × ${b} = ${a * b} m².`, 'Aire = longueur × hauteur.'); }
    if (w === 1) { const n = pick([2, 3, 4]), p = pick([18, 25, 30, 35]); return num('BR5', 'prix', `Un pot de peinture coûte ${p} €. Il en faut ${n}. Combien paie-t-on ?`, n * p, '€', `${n} × ${p} = ${n * p} €.`, `${n} fois ${p} €.`); }
    if (w === 2) { const s = pick([20, 30, 40]), c = 2; return num('BR5', 'litres', `Un litre de peinture couvre 10 m². Combien de litres pour peindre ${s} m² avec deux couches ?`, (s * c) / 10, 'L', `Deux couches : ${s} × 2 = ${s * 2} m². Puis ${s * 2} ÷ 10 = ${(s * c) / 10} L.`, 'Deux couches, c’est deux fois la surface.'); }
    const a = pick([4, 5, 6]), d = 2; return num('BR5', 'porte', `Un mur de ${a} m sur 3 m, avec une porte de ${d} m² qu’on ne peint pas. Combien de mètres carrés à peindre ?`, a * 3 - d, 'm²', `Mur : ${a} × 3 = ${a * 3} m². On enlève la porte : ${a * 3} − ${d} = ${a * 3 - d} m².`, 'Calcule le mur entier, puis enlève la porte.');
  };
  gen('BR5', [[3, steps('BR5', [
    ['Remets dans l’ordre : peindre une chambre.', ['Protéger le sol et les meubles', 'Boucher les trous et laver les murs', 'Peindre les coins au pinceau', 'Peindre le reste au rouleau', 'Laisser sécher et passer une deuxième couche'], 'La préparation prend plus de temps que la peinture, et c’est elle qui fait un beau mur.'],
    ['Remets dans l’ordre : repeindre une chaise en bois.', ['Poncer le bois', 'Enlever la poussière', 'Passer une sous-couche', 'Passer la peinture', 'Laisser sécher avant de s’asseoir'], 'La peinture accroche bien sur un bois poncé et propre.'],
    ['Remets dans l’ordre : ranger après la peinture.', ['Refermer le pot', 'Essuyer le pinceau sur du papier', 'Laver le pinceau', 'Le laisser sécher à plat', 'Retirer les bâches quand c’est sec'], 'Un pinceau oublié devient dur comme une pierre.'],
  ])], [3, pB], [4, facts('BR5', [
    ['Par quoi commence-t-on : le plafond ou les murs ?', 'le plafond', ['les murs', 'le sol', 'la poignée de porte'], 'Les gouttes tombent : on peint donc du haut vers le bas.'],
    ['Pourquoi colle-t-on du ruban de masquage ?', 'pour faire des bords bien nets', ['pour réparer le mur', 'pour décorer', 'pour tenir le pinceau'], 'On l’enlève avant que la peinture soit tout à fait sèche.'],
    ['Avec quoi lave-t-on un pinceau de peinture à l’eau ?', 'de l’eau et du savon', ['de l’huile', 'du jus de citron', 'rien'], 'Peinture à l’eau (acrylique) : eau. Peinture à l’huile : il faut un produit spécial.'],
    ['Pourquoi ouvre-t-on la fenêtre quand on peint ?', 'pour ne pas respirer les vapeurs', ['pour voir dehors', 'pour faire entrer les oiseaux', 'pour refroidir le pot'], 'L’air frais aide aussi la peinture à sécher.'],
    ['À quoi sert la sous-couche ?', 'à bien faire tenir la peinture', ['à la rendre plus chère', 'à la faire couler', 'à la parfumer'], 'Elle bouche les pores et rend le mur uniforme.'],
    ['Quand passe-t-on la deuxième couche ?', 'quand la première est sèche', ['tout de suite', 'dix ans après', 'jamais'], 'Sinon la première s’arrache avec le rouleau.'],
  ])]]);

  const PR = { lunettes: 'les lunettes de protection', gants: 'les gants', masque: 'le masque', casqueaudio: 'le casque antibruit', marteau: 'le marteau', pinceau: 'le pinceau', metre: 'le mètre ruban', vis: 'la vis' };
  const PU = [['les yeux quand on perce', 'lunettes', 'Des éclats volent : les lunettes sont obligatoires.'], ['les oreilles d’un bruit très fort', 'casqueaudio', 'Une perceuse à percussion abîme l’oreille, et une oreille ne se répare pas.'], ['les poumons de la poussière', 'masque', 'Poncer du bois ou du plâtre envoie une poussière très fine dans l’air.'], ['les mains quand on porte du bois brut', 'gants', 'Contre les échardes et les coupures.']];
  gen('BR6', [[3, uses('BR6', PR, PU, (w) => `Que met-on pour protéger ${w} ?`)], [1, () => picks('BR6', 'tous', 'Touche les 4 équipements qui protègent le corps.', ['lunettes', 'gants', 'masque', 'casqueaudio'], ['marteau', 'pinceau', 'metre', 'vis'].slice(0, R(2, 4)), PR, 'Yeux, mains, poumons, oreilles : quatre protections.')], [6, facts('BR6', [
    ['Avant de toucher à une lampe ou à une prise, un adulte doit…', 'couper le courant au disjoncteur', ['se laver les mains', 'mettre de la musique', 'ouvrir la fenêtre'], 'Éteindre l’interrupteur ne suffit pas toujours.'],
    ['L’eau et l’électricité ensemble, c’est…', 'très dangereux', ['très pratique', 'sans danger', 'amusant'], 'L’eau conduit l’électricité jusqu’au corps. Jamais d’appareil branché près de l’eau.'],
    ['Comment donne-t-on un outil pointu à quelqu’un ?', 'le manche vers lui', ['la pointe vers lui', 'en le lançant', 'en le posant sur sa tête'], 'Il l’attrape par le manche, sans se blesser.'],
    ['Qu’enlève-t-on avant d’utiliser une perceuse ?', 'une écharpe ou un cordon qui pend', ['un tee-shirt', 'un col', 'des cheveux courts'], 'Ils peuvent s’enrouler dans la machine. On attache aussi les cheveux longs.'],
    ['Qui peut utiliser une perceuse ou une scie électrique ?', 'un adulte, et toi seulement avec lui', ['un enfant tout seul', 'le chat', 'n’importe qui les yeux fermés'], 'Toi, tu peux mesurer, tracer, tenir le niveau, visser à la main.'],
    ['Où pose-t-on une échelle ?', 'sur un sol plat et stable', ['sur une table', 'sur un tapis qui glisse', 'devant une porte qui s’ouvre'], 'Et quelqu’un la tient en bas.'],
    ['Que fait-on des outils quand on a fini ?', 'on les range hors de portée des petits', ['on les laisse par terre', 'on les cache sous un tapis', 'on les met dans le lit'], 'Un outil rangé, c’est un outil qu’on retrouve et qui ne blesse personne.'],
    ['Quel numéro appelle-t-on en France pour les pompiers ?', 'le 18', ['le 36', 'le 1', 'le 100'], 'Le 18 pour les pompiers, le 15 pour le SAMU, et le 112 partout en Europe.'],
  ])]]);

  gen('BR7', [[1, facts('BR7', [
    ['De quel arbre vient un bois tendre, facile à scier ?', 'le pin', ['le chêne', 'le hêtre', 'l’ébène'], 'Le pin est léger et tendre. Le chêne est dur et lourd.'],
    ['Qu’est-ce que le contreplaqué ?', 'des feuilles de bois collées en couches croisées', ['du plastique peint', 'du métal plié', 'du papier mouillé'], 'Comme les fibres se croisent, la planche ne se tord presque pas.'],
    ['Quel métal rouille ?', 'le fer', ['l’or', 'l’aluminium', 'le cuivre'], 'Avec l’eau et l’air, le fer devient rouille. Le cuivre, lui, devient vert.'],
    ['Comment protège-t-on le fer de la rouille ?', 'avec de la peinture', ['avec de l’eau salée', 'en le laissant dehors', 'avec du sable'], 'La peinture empêche l’eau et l’air de le toucher.'],
    ['Lequel de ces matériaux laisse le mieux passer l’électricité ?', 'le cuivre', ['le bois sec', 'le plastique', 'le verre'], 'C’est pourquoi les fils sont en cuivre, dans une gaine en plastique.'],
    ['Quel matériau garde le mieux la chaleur dans une maison ?', 'la laine de verre', ['le métal', 'le verre fin', 'le carrelage'], 'Elle emprisonne de l’air, qui laisse mal passer la chaleur : c’est un isolant.'],
    ['Avec quoi colle-t-on deux morceaux de bois ?', 'de la colle à bois, bien serrée le temps de sécher', ['de l’eau', 'de la peinture', 'du sable'], 'On serre avec des serre-joints : le collage devient très solide.'],
    ['De quoi est fait le béton ?', 'de ciment, d’eau, de sable et de gravier', ['de farine et d’eau', 'de verre fondu', 'de bois écrasé'], 'Le mélange durcit en quelques heures, puis pendant des semaines.'],
    ['Que met-on entre les carreaux d’une salle de bains ?', 'du joint', ['du papier', 'du beurre', 'des clous'], 'Il empêche l’eau de passer derrière les carreaux.'],
    ['Quel matériau choisir pour une table de jardin qui reste sous la pluie ?', 'du bois traité ou du métal peint', ['du carton', 'du plâtre', 'du papier mâché'], 'Le plâtre et le carton boivent l’eau et s’abîment.'],
    ['Quel mur sonne creux quand on tape dessus ?', 'une cloison en plaques de plâtre', ['un mur en pierre', 'un mur en béton', 'un rocher'], 'Il y a du vide derrière la plaque : il faut des chevilles spéciales.'],
    ['Que veut dire « recycler » une vieille planche ?', 'la réutiliser pour fabriquer autre chose', ['la jeter par terre', 'la brûler dehors', 'la cacher'], 'Une palette devient une étagère, une porte devient une table.'],
  ])]]);

  L('BR1', [H('Un outil, un travail', 'On pourrait planter un clou avec une chaussure. Mais pourquoi le marteau fait-il mieux ?'), H('À droite ou à gauche ?', 'Une vis refuse de sortir. Dans quel sens faut-il tourner ?')], [
    V('Frapper, visser, serrer', 'Le marteau pour les clous, le tournevis pour les vis, la clé pour les écrous, la pince pour tenir et arracher.', () => row(['marteau', 'tournevis', 'cleplate', 'pince'])),
    V('Mesurer et couper', 'Le mètre pour la longueur, le niveau pour être droit, la scie pour couper.', () => row(['metre', 'niveau', 'scie'])),
    V('Finir', 'Le papier de verre rend lisse, le pinceau et le rouleau donnent la couleur.', () => row(['papierverre', 'pinceau', 'rouleaupeint'])),
  ], H('Pour aller plus loin', 'Le marteau est un des plus vieux outils du monde : les premiers étaient de simples pierres, il y a plus de trois millions d’années.'));
  L('BR2', [H('Clou ou vis ?', 'Les deux tiennent deux planches ensemble. Mais un seul peut se démonter facilement. Lequel ?'), H('Mèche ou foret ?', 'Ces mots-là n’ont rien à voir avec les cheveux ni avec les arbres…')], [
    V('Clou, vis, cheville', 'Le clou s’enfonce au marteau. La vis tourne et s’accroche. La cheville tient la vis dans un mur.', () => row(['clou', 'vis', 'cheville'])),
    H('Mèche et foret', 'Tous deux sont des tiges en spirale qui percent. On dit plutôt mèche pour le bois, foret pour le métal et le béton. Chaque matière a le sien.'),
    H('La bonne taille', 'Cheville de 6 : foret de 6. Trop petit, la cheville n’entre pas. Trop grand, elle tourne dans le vide.'),
  ], H('Pour aller plus loin', 'La cheville en plastique que l’on connaît a été inventée en 1958 par Artur Fischer, un Allemand qui a déposé plus de mille brevets.'));
  L('BR3', [H('Le cadre penché', 'Tout le monde a déjà vu un cadre de travers. Comment l’accrocher bien droit du premier coup ?'), H('Que cache le mur ?', 'Avant de percer, il faut penser à ce qu’on ne voit pas.')], [
    H('Préparer', 'On choisit l’endroit, on mesure, on marque au crayon. Jamais juste au-dessus ou en dessous d’une prise : des fils passent là.'),
    V('Fixer', 'Cadre léger : un clou un peu penché vers le haut. Cadre lourd : trou, cheville, vis.', () => row(['clou', 'cheville', 'vis'])),
    V('Vérifier', 'On pose le niveau dessus : la bulle au milieu, c’est droit.', () => row(['niveau'], 90)),
  ], H('Pour aller plus loin', 'Pour un grand cadre, on met deux crochets : il ne penche plus quand on claque la porte.'));
  L('BR4', [H('Trop court !', 'Une planche coupée 1 cm trop court, et tout est à refaire. Comment font les menuisiers ?'), H('Au milieu', 'Comment mettre un cadre pile au milieu d’un mur ?')], [
    H('Les unités', '1 m = 100 cm. 1 cm = 10 mm. Les menuisiers comptent souvent en millimètres.'),
    H('Centrer', 'On enlève la largeur du cadre à celle du mur, puis on partage en deux. C’est ce qu’il faut laisser de chaque côté.'),
    V('Deux fois', 'On mesure deux fois, on coupe une fois. Et on trace un trait fin.', () => row(['metre', 'scie'])),
  ], H('Pour aller plus loin', 'Le crochet au bout du mètre ruban bouge un peu : c’est fait exprès ! Il compense sa propre épaisseur quand on pousse ou quand on tire.'));
  L('BR5', [H('Combien de pots ?', 'Un mur, deux couches, un pot qui couvre 10 mètres carrés par litre. Combien faut-il en acheter ?'), H('Du haut vers le bas', 'Pourquoi peint-on le plafond en premier ?')], [
    H('Préparer', 'On protège le sol, on bouche les trous, on ponce, on lave. C’est le plus long, et le plus important.'),
    V('Peindre', 'Le plafond d’abord. Au pinceau dans les coins, au rouleau partout ailleurs. Deux couches, en laissant sécher entre les deux.', () => row(['pinceau', 'rouleaupeint'])),
    H('Calculer', 'Aire d’un mur = longueur × hauteur. Deux couches : on compte deux fois l’aire.'),
  ], H('Pour aller plus loin', 'À Lascaux, il y a environ 20 000 ans, des artistes peignaient déjà les parois avec des poudres de roche et du charbon.'));
  L('BR6', [H('Les quatre gardiens', 'Yeux, oreilles, poumons, mains : chacun a sa protection. Lesquelles ?'), H('Jamais tout seul', 'Quels outils peux-tu utiliser, et lesquels attendent un adulte ?')], [
    V('Se protéger', 'Lunettes, casque antibruit, masque, gants.', () => row(['lunettes', 'casqueaudio', 'masque', 'gants'])),
    H('L’électricité', 'On coupe le courant au disjoncteur. Jamais d’eau près d’un appareil branché. C’est un travail d’adulte.'),
    H('Ta place', 'Mesurer, tracer, tenir le niveau, poncer, visser à la main : tu peux faire tout cela avec un adulte à côté.'),
  ], H('Pour aller plus loin', 'En cas d’accident, le 112 est le numéro d’urgence qui marche dans toute l’Europe, même sans crédit sur le téléphone.'));
  L('BR7', [H('Toc, toc', 'Tape doucement sur les murs de la maison. Certains sonnent creux. Pourquoi ?'), H('Bois, métal, plastique', 'Pourquoi un fil électrique mélange-t-il deux matières ?')], [
    H('Le bois', 'Tendre comme le pin, dur comme le chêne. Il craint l’eau : on le vernit ou on le peint.'),
    H('Le métal', 'Le fer est solide mais il rouille. L’aluminium est léger. Le cuivre laisse très bien passer l’électricité.'),
    H('Les murs', 'Le béton : ciment, eau, sable, gravier. La brique : de l’argile cuite. La plaque de plâtre sonne creux.'),
  ], H('Pour aller plus loin', 'Le Panthéon de Rome a une coupole en béton de 43 mètres de large. Elle a presque 1 900 ans et tient toujours, sans une seule barre de fer.'));

  /* ===================================================== FINANCE ===================================================== */
  subject('finance', 'Finance', {
    spec: true, shop: 'banque', tint: { bg: '#2f7a4a', sh: '#1d5230' },
    domains: [{ id: 'A', name: 'Mon argent', color: '--calc' }, { id: 'B', name: 'Bien acheter', color: '--mes' }, { id: 'P', name: 'Entreprendre', color: '--geo' }],
    upcoming: { A: ['Prêter et emprunter'], B: ['Lire une étiquette'], P: ['Le salaire', 'La Bourse'] },
    notions: [
      nt('FI1', 'A', 'Payer et rendre la monnaie', 'La monnaie', 'Apprenti'),
      nt('FI2', 'A', 'Besoins, envies et budget', 'Besoin ou envie ?', 'Apprenti'),
      nt('FI3', 'A', 'Épargner pour un projet', 'Épargner', 'Apprenti'),
      nt('FI4', 'B', 'Comparer les prix et les promotions', 'Les promotions', 'Confirmé', ['FI1']),
      nt('FI5', 'B', 'La banque et la carte', 'La banque', 'Confirmé'),
      nt('FI6', 'P', 'Vendre et faire un bénéfice', 'Le bénéfice', 'Confirmé'),
      nt('FI7', 'P', 'Les impôts et les arnaques', 'Impôts et arnaques', 'Confirmé'),
    ],
  });
  const coins = (n) => { const o = []; for (const c of [20, 10, 5, 2, 1]) while (n >= c) (o.push(c), (n -= c)); return o; };
  const money = (l) => `<div class="toksx">${l.map((c) => (c >= 5 ? `<svg viewBox="0 0 74 44" width="74" height="44"><rect x="2" y="4" width="70" height="36" rx="4" fill="${c === 5 ? '#c9d2cf' : c === 10 ? '#f0a3a0' : '#9cc3ee'}" ${K}/><text x="37" y="30" font-size="20" font-weight="800" text-anchor="middle" fill="#2b2420">${c} €</text></svg>` : `<svg viewBox="0 0 50 50" width="50" height="50"><circle cx="25" cy="25" r="21" fill="${c === 2 ? '#e8edf2' : '#ffd23f'}" ${K}/><circle cx="25" cy="25" r="14" fill="${c === 2 ? '#ffd23f' : '#e8edf2'}" ${K}/><text x="25" y="31" font-size="14" font-weight="800" text-anchor="middle" fill="#2b2420">${c} €</text></svg>`)).join('')}</div>`;
  const chQ = (t) => {
    const w = R(0, t === 1 ? 2 : 3);
    if (w === 0) { const n = R(6, t === 1 ? 28 : 59), l = shuffle(coins(n)); return { ...num('FI1', 'compte', `Combien d’argent y a-t-il ? (${l.join(' + ')})`, n, '€', `${coins(n).join(' + ')} = ${n} €.`, 'Commence par les plus gros.'), text: 'Combien d’argent y a-t-il ?', visual: money(l) }; }
    if (w === 1) { const b = pick([10, 20, 50]), p = R(b === 50 ? 21 : b / 2 - 2, b - 1); return num('FI1', 'rendu', `Un client achète pour ${p} € et te donne un billet de ${b} €. Combien lui rends-tu ?`, b - p, '€', `${b} − ${p} = ${b - p} €. En caisse, on compte en montant : de ${p} jusqu’à ${b}.`, `De ${p} jusqu’à ${b}, combien faut-il ajouter ?`); }
    if (w === 2) { const a = R(2, 12), b = R(3, 15), c = R(1, 9); return num('FI1', 'total', `Tu achètes trois objets : ${a} €, ${b} € et ${c} €. Combien paies-tu ?`, a + b + c, '€', `${a} + ${b} + ${c} = ${a + b + c} €.`, 'Additionne les trois prix.'); }
    const e = R(1, 8), c = pick([20, 50, 80, 25, 75]); return num('FI1', 'cts', `Combien de centimes font ${e} € et ${c} centimes ?`, e * 100 + c, 'c', `1 € = 100 centimes, donc ${e * 100} + ${c} = ${e * 100 + c} centimes.`, '1 € = 100 centimes.');
  };
  gen('FI1', [[6, chQ], [3, facts('FI1', [
    ['Quelle est la monnaie utilisée en France ?', 'l’euro', ['le dollar', 'le franc', 'la livre'], 'Depuis 2002, les pièces et billets en euros ont remplacé le franc.'],
    ['Lequel de ces billets existe ?', 'le billet de 20 €', ['le billet de 3 €', 'le billet de 15 €', 'le billet de 30 €'], 'Billets en circulation : 5, 10, 20, 50, 100, 200 €, et encore quelques anciens 500 €.'],
    ['Quelle pièce n’existe pas ?', 'la pièce de 5 €', ['la pièce de 2 €', 'la pièce de 50 centimes', 'la pièce de 1 centime'], 'Pour 5 €, c’est un billet. Les pièces vont de 1 centime à 2 €.'],
    ['Combien de centimes y a-t-il dans 1 euro ?', '100', ['10', '50', '1 000'], '« Centime » vient de cent.'],
    ['Que fait-on quand on reçoit sa monnaie ?', 'on la recompte tout de suite', ['on la jette', 'on la laisse', 'on attend une semaine'], 'Une erreur se corrige facilement devant la caisse, pas le lendemain.'],
    ['Que prouve le ticket de caisse ?', 'ce qu’on a acheté et le prix payé', ['l’âge du vendeur', 'la météo', 'le poids du sac'], 'Il sert à échanger ou à rendre un objet.'],
  ])]], [[1, chQ]]);

  const BN = { eau: 'l’eau', pain: 'le pain', maison: 'un logement', manteau: 'un manteau pour l’hiver', chaussures: 'des chaussures à sa taille', medicament: 'un médicament prescrit', manette: 'une console de jeux', ballon: 'un nouveau ballon', bonbon: 'des bonbons', autocollant: 'des autocollants' };
  const need = ['eau', 'pain', 'maison', 'manteau', 'chaussures', 'medicament'], want = ['manette', 'ballon', 'bonbon', 'autocollant'];
  const bnQ = (t) => {
    const b = A.chance ? A.chance(0.5) : Math.random() < 0.5, n = t === 1 ? 2 : 3, a = shuffle(b ? need : want).slice(0, n), z = shuffle(b ? want : need).slice(0, n);
    return picks('FI2', b ? 'bes' : 'env', b ? `Touche les ${n} besoins : ce dont on ne peut pas se passer.` : `Touche les ${n} envies : ce qui fait plaisir, mais dont on peut se passer.`, a, z, BN, 'Un besoin : manger, boire, se loger, se soigner, s’habiller. Une envie : ce qui fait plaisir en plus. Les envies ne sont pas mal, elles passent après.');
  };
  const buQ = () => {
    if (R(0, 1)) { const a = pick([20, 25, 30, 40]), b = R(5, 9), c = R(3, 8); return num('FI2', 'reste', `Tu as ${a} €. Tu dépenses ${b} € pour un livre et ${c} € pour un goûter. Combien te reste-t-il ?`, a - b - c, '€', `${b} + ${c} = ${b + c} €, puis ${a} − ${b + c} = ${a - b - c} €.`, 'Additionne les dépenses, puis enlève-les.'); }
    const g0 = pick([1500, 1800, 2000, 2400]), l = pick([600, 700, 800]), n = pick([300, 400, 500]); return num('FI2', 'fam', `Une famille gagne ${g0} € par mois. Elle paie ${l} € de loyer et ${n} € de courses. Combien reste-t-il pour le reste ?`, g0 - l - n, '€', `${g0} − ${l} − ${n} = ${g0 - l - n} €. Il faut encore payer l’électricité, les transports, les loisirs…`, 'Enlève les deux dépenses.');
  };
  gen('FI2', [[4, bnQ], [3, buQ], [4, facts('FI2', [
    ['Qu’est-ce qu’un budget ?', 'un plan de ce qui entre et de ce qui sort', ['un petit bijou', 'une sorte de banque', 'un cadeau'], 'On écrit ses recettes et ses dépenses : on voit tout de suite s’il reste quelque chose.'],
    ['Comment appelle-t-on l’argent qui entre ?', 'les recettes', ['les dépenses', 'les dettes', 'les tickets'], 'Oui, le même mot qu’en cuisine ! Ce qui sort, ce sont les dépenses.'],
    ['Si on dépense plus que ce qu’on gagne, que se passe-t-il ?', 'on a des dettes', ['on devient riche', 'rien', 'on gagne un prix'], 'Une dette, c’est de l’argent qu’on doit rendre.'],
    ['Que paie-t-on d’abord dans un budget ?', 'les besoins : logement, nourriture', ['les bonbons', 'les jeux', 'les cadeaux pour soi'], 'Les besoins d’abord, puis l’épargne et les envies avec ce qui reste.'],
    ['Tu as très envie d’un jouet vu dans une publicité. Bonne idée ?', 'attendre quelques jours et voir si l’envie reste', ['l’acheter tout de suite', 'emprunter à tout le monde', 'pleurer très fort'], 'Beaucoup d’envies s’en vont toutes seules au bout de quelques jours.'],
    ['À quoi sert une publicité ?', 'à donner envie d’acheter', ['à dire toute la vérité', 'à apprendre à lire', 'à rendre service sans rien vendre'], 'Elle montre le plus beau côté. À toi de chercher le reste.'],
  ])]]);

  const epQ = (t) => {
    const w = R(0, t === 1 ? 1 : 3);
    if (w === 0) { const s = pick([2, 3, 4, 5]), n = R(4, 10); return num('FI3', 'sem', `Tu épargnes ${s} € par semaine. Tu veux un jeu à ${s * n} €. Combien de semaines faut-il ?`, n, 'semaines', `${s * n} ÷ ${s} = ${n} semaines.`, `Combien de fois ${s} dans ${s * n} ?`); }
    if (w === 1) { const s = pick([5, 10, 15, 20]), n = pick([3, 4, 6, 12]); return num('FI3', 'an', `Tu mets ${s} € de côté chaque mois. Combien as-tu au bout de ${n} mois ?`, s * n, '€', `${s} × ${n} = ${s * n} €.`, `${n} fois ${s} €.`); }
    if (w === 2) { const p = pick([60, 80, 100, 120]), a = pick([15, 25, 35, 40]); return num('FI3', 'manque', `Un vélo d’occasion coûte ${p} €. Tu as déjà ${a} €. Combien te manque-t-il ?`, p - a, '€', `${p} − ${a} = ${p - a} €.`, 'De ce que tu as jusqu’au prix.'); }
    const c = pick([100, 200, 300, 500]), r = pick([2, 3, 5]); return num('FI3', 'int', `Un livret rapporte ${r} € par an pour 100 € déposés. Tu déposes ${c} €. Combien d’intérêts en un an ?`, (c / 100) * r, '€', `${c} €, c’est ${c / 100} fois 100 € : ${c / 100} × ${r} = ${(c / 100) * r} €.`, `Combien de fois 100 € dans ${c} € ?`);
  };
  gen('FI3', [[5, epQ], [4, facts('FI3', [
    ['Que veut dire « épargner » ?', 'mettre de l’argent de côté', ['tout dépenser', 'emprunter', 'jeter'], 'Pour un projet, ou pour un imprévu.'],
    ['Comment appelle-t-on l’argent que la banque ajoute sur un livret d’épargne ?', 'les intérêts', ['les impôts', 'les amendes', 'les soldes'], 'La banque te remercie de lui confier ton argent.'],
    ['Pourquoi garder un peu d’argent pour les imprévus ?', 'parce qu’une panne ou un accident peut arriver', ['parce que c’est obligatoire', 'pour le montrer', 'pour l’oublier'], 'La machine à laver ne prévient pas avant de tomber en panne !'],
    ['Quel livret d’épargne célèbre peut-on ouvrir à tout âge en France ?', 'le Livret A', ['le livret de famille', 'le livret scolaire', 'le livret de chants'], 'Il a été créé en 1818. Même un bébé peut en avoir un.'],
    ['Quelle est la meilleure façon d’épargner régulièrement ?', 'mettre une petite somme de côté dès qu’on reçoit de l’argent', ['attendre qu’il en reste à la fin', 'tout cacher et l’oublier', 'emprunter'], 'À la fin du mois, il ne reste souvent rien. Alors on commence par épargner.'],
    ['Épargner 1 € par jour pendant un an, cela fait…', '365 €', ['12 €', '52 €', '1 000 €'], 'Il y a 365 jours dans une année. Les petites sommes comptent !'],
  ])]]);

  const prQ = (t) => {
    const w = R(0, t === 1 ? 1 : 4);
    if (w === 0) { const p = pick([10, 20, 30, 40, 60, 80, 100]); return num('FI4', 'moitie', `Un jeu à ${p} € est à −50 %. Combien coûte-t-il ?`, p / 2, '€', `−50 %, c’est la moitié : ${p} ÷ 2 = ${p / 2} €.`, '50 %, c’est la moitié.'); }
    if (w === 1) { const p = pick([10, 20, 30, 50, 70, 100]); return num('FI4', 'dix', `Un pull à ${p} € est à −10 %. Combien d’euros enlève-t-on ?`, p / 10, '€', `10 %, c’est un dixième : ${p} ÷ 10 = ${p / 10} €.`, '10 %, c’est diviser par 10.'); }
    if (w === 2) { const p = pick([20, 30, 40, 50, 100]), r = pick([20, 30]); return num('FI4', 'red', `Des baskets à ${p} € sont à −${r} %. Quel est le nouveau prix ?`, p - (p * r) / 100, '€', `10 % de ${p}, c’est ${p / 10} €. Donc ${r} %, c’est ${(p * r) / 100} €. ${p} − ${(p * r) / 100} = ${p - (p * r) / 100} €.`, `Calcule d’abord 10 %, puis ${r} %, puis enlève.`); }
    if (w === 3) { const u = pick([2, 3, 4]), n = pick([3, 4, 5]); return num('FI4', 'unit', `Un lot de ${n} cahiers coûte ${n * u} €. Combien coûte un seul cahier ?`, u, '€', `${n * u} ÷ ${n} = ${u} €.`, 'Partage le prix par le nombre de cahiers.'); }
    const u = pick([2, 3, 4, 5]); return num('FI4', '3p2', `« 3 pour le prix de 2 ». Un savon coûte ${u} €. Combien paies-tu pour 3 savons ?`, 2 * u, '€', `On paie seulement 2 savons : 2 × ${u} = ${2 * u} €.`, 'Le troisième est offert.');
  };
  const cmpQ = () => {
    const a = pick([2, 3, 4]), na = pick([2, 3]), nb = na + pick([1, 2, 3]), d = pick([-1, 1]), pa = a * na, pb = (a + d) * nb;
    const good = d < 0 ? 1 : 0, ch = [`${na} bouteilles pour ${pa} €`, `${nb} bouteilles pour ${pb} €`];
    return { form: 'qcm', fp: ['FI4', 'cmp', na, pa, nb, pb].join('|'), text: 'Quelle offre donne la bouteille la moins chère ?', choices: ch, answer: good, solution: `${pa} ÷ ${na} = ${a} € la bouteille. ${pb} ÷ ${nb} = ${a + d} € la bouteille.`, hint: 'Calcule le prix d’une seule bouteille dans chaque offre.' };
  };
  gen('FI4', [[5, prQ], [2, cmpQ], [3, facts('FI4', [
    ['Une promotion est une bonne affaire si…', 'on avait vraiment besoin de l’objet', ['l’affiche est rouge', 'le magasin est grand', 'il y a de la musique'], 'Un objet inutile à moitié prix, c’est encore trop cher.'],
    ['Pour comparer deux paquets de tailles différentes, on regarde…', 'le prix au kilo ou au litre', ['la couleur du paquet', 'le dessin dessus', 'la taille du magasin'], 'Il est écrit en petit sur l’étiquette du rayon.'],
    ['Un prix à 9,99 €, c’est presque…', '10 €', ['9 €', '5 €', '100 €'], 'Les magasins savent qu’on lit surtout le premier chiffre.'],
    ['Que veut dire « d’occasion » ?', 'qui a déjà servi à quelqu’un', ['tout neuf', 'gratuit', 'cassé'], 'Moins cher, et bon pour la planète. On vérifie l’état avant d’acheter.'],
    ['Que sont les soldes ?', 'une période où les magasins baissent les prix pour vider leurs stocks', ['des jours fériés', 'des pièces en or', 'des impôts'], 'En France, il y en a deux fois par an : en hiver et en été.'],
  ])]], [[3, prQ], [2, cmpQ]]);

  gen('FI5', [[3, uses('FI5', { billet: 'un billet', pieces: 'des pièces', carte: 'une carte bancaire', livret: 'un livret d’épargne', coffre: 'un coffre' }, [
    ['payer sans billets, avec un code secret', 'carte', 'Le code ne se dit à personne, même pas à un ami.', ['coffre']], ['mettre de l’argent de côté pour gagner des intérêts', 'livret', 'L’argent du livret rapporte un petit peu chaque année.', ['coffre']], ['enfermer des objets précieux', 'coffre', 'Dans une salle très bien gardée de la banque.', ['livret']], ['rendre 3 € de monnaie', 'pieces', 'Une pièce de 2 € et une pièce de 1 €.', ['billet']], ['payer 10 € d’un seul coup, en argent liquide', 'billet', 'Un billet de 10 €. « Argent liquide » veut dire pièces et billets.', ['pieces', 'carte']],
  ], (w) => `Qu’utilise-t-on pour ${w} ?`)], [7, facts('FI5', [
    ['À qui peut-on donner le code de sa carte bancaire ?', 'à personne', ['à son voisin', 'au vendeur', 'à celui qui le demande par téléphone'], 'Une vraie banque ne demande JAMAIS le code.'],
    ['Que fait la banque avec l’argent qu’on lui confie ?', 'elle en prête une partie à d’autres personnes', ['elle le mange', 'elle le brûle', 'elle le donne au hasard'], 'Ceux qui empruntent paient des intérêts : la banque vit de cela.'],
    ['Qu’est-ce qu’un crédit ?', 'de l’argent prêté, à rendre avec un supplément', ['un cadeau', 'une pièce rare', 'une réduction'], 'On rend plus que ce qu’on a emprunté : la différence, ce sont les intérêts.'],
    ['Qu’est-ce qu’être « à découvert » ?', 'avoir dépensé plus que ce qu’il y a sur son compte', ['ne pas avoir de chapeau', 'trouver un trésor', 'perdre sa carte'], 'La banque fait alors payer des frais.'],
    ['Qu’est-ce qu’un virement ?', 'de l’argent envoyé d’un compte à un autre', ['une voiture qui tourne', 'un retrait au distributeur', 'un achat au marché'], 'Les salaires arrivent le plus souvent par virement.'],
    ['Que fait-on si on perd sa carte bancaire ?', 'on appelle tout de suite pour la bloquer', ['on attend un mois', 'on en parle à personne', 'on déménage'], 'C’est ce qu’on appelle « faire opposition ».'],
    ['Où retire-t-on des billets avec une carte ?', 'au distributeur', ['à la bibliothèque', 'à la boîte aux lettres', 'au feu rouge'], 'On cache le clavier avec sa main quand on tape le code.'],
    ['Que dépose-t-on sur un compte en banque ?', 'de l’argent', ['des livres', 'des clés', 'des vêtements'], 'Le relevé de compte montre tout ce qui entre et tout ce qui sort.'],
  ])]]);

  const beQ = (t) => {
    const w = R(0, t === 1 ? 1 : 3);
    if (w === 0) { const a = R(2, 9), b = R(2, 8); return num('FI6', 'ben', `Tu fabriques un bracelet pour ${a} € et tu le vends ${a + b} €. Quel est ton bénéfice ?`, b, '€', `${a + b} − ${a} = ${b} €.`, 'Bénéfice = prix de vente − ce que ça a coûté.'); }
    if (w === 1) { const p = pick([2, 3, 4, 5]), n = R(5, 12); return num('FI6', 'ca', `Tu vends ${n} parts de gâteau à ${p} €. Combien d’argent entre dans la caisse ?`, n * p, '€', `${n} × ${p} = ${n * p} €. C’est le chiffre d’affaires, pas encore le bénéfice.`, `${n} fois ${p} €.`); }
    if (w === 2) { const n = pick([10, 20, 30]), p = pick([2, 3]), c = pick([8, 12, 15]); return num('FI6', 'stand', `Au stand de limonade : ${n} verres vendus à ${p} €. Les citrons et le sucre ont coûté ${c} €. Quel est le bénéfice ?`, n * p - c, '€', `Ventes : ${n} × ${p} = ${n * p} €. Moins les dépenses : ${n * p} − ${c} = ${n * p - c} €.`, 'D’abord les ventes, puis enlève les dépenses.'); }
    const c = pick([20, 30, 40, 60]), b = pick([2, 5]); return num('FI6', 'seuil', `Ton stand a coûté ${c} €. Chaque vente te rapporte ${b} €. Combien de ventes pour rembourser le stand ?`, c / b, 'ventes', `${c} ÷ ${b} = ${c / b} ventes. Après, tu gagnes vraiment de l’argent.`, `Combien de fois ${b} dans ${c} ?`);
  };
  gen('FI6', [[5, beQ], [4, facts('FI6', [
    ['Qu’est-ce qu’un bénéfice ?', 'ce qui reste quand on a payé toutes les dépenses', ['tout l’argent de la caisse', 'une dette', 'un impôt'], 'Bénéfice = ventes − dépenses.'],
    ['Si les dépenses sont plus grandes que les ventes, on fait…', 'une perte', ['un bénéfice', 'une promotion', 'une épargne'], 'Le commerce perd de l’argent : il faut vendre plus, ou dépenser moins.'],
    ['Que doit payer un boulanger avant de gagner de l’argent ?', 'la farine, le loyer, l’électricité, les salaires', ['rien du tout', 'seulement le pain', 'les courses de ses clients'], 'Toutes ces dépenses s’appellent des charges.'],
    ['Comment s’appelle une personne qui crée son entreprise ?', 'un entrepreneur ou une entrepreneuse', ['un entremetteur', 'un consommateur', 'un épargnant'], 'Il prend un risque : si ça marche, il gagne ; sinon, il peut perdre son argent.'],
    ['Comment attirer des clients dans son commerce ?', 'un bon accueil, de bons produits et une jolie boutique', ['fermer la porte', 'cacher les prix', 'ne jamais répondre'], 'Un client content revient, et il en parle autour de lui.'],
    ['Qu’appelle-t-on « le stock » ?', 'les produits qu’on a en réserve', ['le nombre de clients', 'la vitrine', 'le salaire'], 'Trop de stock : ça coûte et ça s’abîme. Pas assez : on ne peut plus vendre.'],
    ['Quand il fait très chaud, tout le monde veut des glaces. Que se passe-t-il souvent ?', 'les vendeurs en commandent davantage', ['plus personne n’en vend', 'les glaces deviennent chaudes', 'les magasins ferment'], 'Quand la demande monte, l’offre suit, et parfois les prix montent aussi.'],
  ])]], [[1, beQ]]);

  gen('FI7', [[1, facts('FI7', [
    ['À quoi servent les impôts ?', 'à payer les écoles, les hôpitaux, les routes, les pompiers', ['à enrichir les magasins', 'à acheter des bonbons', 'à rien'], 'Chacun participe, et tout le monde en profite.'],
    ['Qu’est-ce que la TVA ?', 'un impôt compris dans le prix de ce qu’on achète', ['une chaîne de télévision', 'une carte de fidélité', 'une pièce'], 'Taxe sur la valeur ajoutée. Même un enfant la paie quand il achète un jouet.'],
    ['Tu reçois : « Bravo, tu as gagné un téléphone ! Clique ici ». Que fais-tu ?', 'je ne clique pas et je le montre à un adulte', ['je clique vite', 'je donne mon adresse', 'j’envoie le lien à mes amis'], 'On ne gagne pas à un jeu auquel on n’a pas joué.'],
    ['Quelqu’un te demande le code de carte de tes parents dans un jeu. Que fais-tu ?', 'je refuse et j’en parle à un parent', ['je le donne', 'je l’écris dans le jeu', 'je l’invente'], 'Personne n’a le droit de demander un code.'],
    ['« Donne 10 € aujourd’hui, tu en auras 1 000 demain ! » C’est…', 'une arnaque', ['une bonne affaire', 'un livret d’épargne', 'un impôt'], 'Quand c’est trop beau pour être vrai, ce n’est pas vrai.'],
    ['Dans un jeu gratuit, comment le créateur gagne-t-il souvent de l’argent ?', 'avec la publicité et les achats dans le jeu', ['il n’en gagne jamais', 'avec les impôts', 'en vendant des tablettes'], '« Gratuit » ne veut pas toujours dire que ça ne coûte rien.'],
    ['Un mot de passe solide, c’est…', 'long, avec des lettres, des chiffres et des signes', ['son prénom', '1234', 'le mot « secret »'], 'Et un mot de passe différent pour chaque site.'],
    ['Qui décide de l’utilisation de l’argent des impôts de l’État ?', 'les députés et les sénateurs votent le budget', ['un seul marchand', 'le hasard', 'les banques'], 'Chaque année, le Parlement vote le budget de la France.'],
    ['Que paient aussi les gens qui travaillent, pour la santé et la retraite ?', 'des cotisations', ['des pourboires', 'des amendes', 'des soldes'], 'Elles servent à rembourser les soins et à payer les retraites.'],
    ['Quel signe doit te mettre en garde dans un message ?', 'on te presse : « vite, il ne reste que 5 minutes ! »', ['il est bien écrit', 'il vient de ta grand-mère que tu entends au téléphone', 'il ne demande rien'], 'Les arnaqueurs pressent les gens pour les empêcher de réfléchir.'],
    ['Avant d’acheter sur un site inconnu, on…', 'demande à un adulte et on lit les avis', ['paie tout de suite', 'donne son mot de passe', 'envoie de l’argent dans une enveloppe'], 'On vérifie aussi l’adresse du site et les conditions de retour.'],
    ['Acheter dans un jeu avec de « fausses pièces » payées en vrai argent…', 'c’est dépenser du vrai argent', ['c’est gratuit', 'ça ne compte pas', 'ça rapporte des intérêts'], 'Les pièces du jeu font oublier le prix en euros. On demande toujours avant.'],
  ])]]);

  L('FI1', [H('Le client attend', 'Il achète pour 13 € et donne 20 €. Combien lui rends-tu, sans calculatrice ?'), H('Pièce ou billet ?', 'De la plus petite pièce au plus gros billet : les connais-tu tous ?')], [
    V('L’euro', '1 € = 100 centimes. Pièces : de 1 centime à 2 €. Billets : 5, 10, 20, 50, 100, 200 €.', () => money([20, 10, 5, 2, 1])),
    H('Rendre la monnaie', 'On compte en montant. De 13 à 15 : 2. De 15 à 20 : 5. On rend 7 €.'),
    H('Vérifier', 'On recompte sa monnaie devant la caisse, et on garde le ticket.'),
  ], H('Pour aller plus loin', 'Les premières pièces connues datent d’environ 600 ans avant J.-C., en Lydie, dans la Turquie d’aujourd’hui. Avant, on échangeait des objets : c’est le troc.'));
  L('FI2', [H('Indispensable ou pas ?', 'De l’eau, un manteau, une console. Lequel pourrais-tu laisser ?'), H('Où est passé mon argent ?', 'En fin de mois, il ne reste rien. Comment le savoir à l’avance ?')], [
    V('Les besoins', 'Boire, manger, se loger, se soigner, s’habiller.', () => row(['eau', 'pain', 'maison', 'manteau'])),
    V('Les envies', 'Ce qui fait plaisir en plus. Elles ont leur place, mais après les besoins.', () => row(['manette', 'ballon', 'bonbon'])),
    H('Le budget', 'Ce qui entre : les recettes. Ce qui sort : les dépenses. On compare avant de dépenser.'),
  ], H('Pour aller plus loin', 'Un même objet peut être un besoin pour l’un et une envie pour l’autre. Des chaussures à ta taille : un besoin. La cinquième paire : une envie !'));
  L('FI3', [H('Petit à petit', '1 € par jour, ce n’est rien. Et au bout d’un an ?'), H('L’argent qui travaille', 'Comment 100 € peuvent-ils devenir un peu plus, sans rien faire ?')], [
    H('Un projet', 'On choisit un but et on calcule : prix ÷ épargne par semaine = nombre de semaines.'),
    V('Le livret', 'La banque ajoute des intérêts chaque année.', () => row(['livret', 'pieces'])),
    H('L’imprévu', 'On garde toujours une petite réserve, au cas où.'),
  ], H('Pour aller plus loin', 'La tirelire en forme de cochon vient peut-être d’une vieille argile anglaise appelée « pygg », avec laquelle on faisait des pots à pièces.'));
  L('FI4', [H('Moins 50 % !', 'Une affiche rouge, un prix barré. Bonne affaire ou piège ?'), H('Le grand ou le petit ?', 'Le gros paquet est-il toujours le moins cher ? Pas forcément !')], [
    H('Les pourcentages utiles', '50 % : la moitié. 25 % : le quart. 10 % : on divise par 10. 20 % : deux fois 10 %.'),
    H('Comparer', 'On cherche le prix d’UN objet, ou le prix au kilo. C’est le seul moyen juste.'),
    H('La bonne question', 'Est-ce que je l’aurais acheté sans la promotion ? Si non, ce n’est pas une économie.'),
  ], H('Pour aller plus loin', 'Le mot « solde » est masculin quand on parle des soldes du magasin : on dit « des soldes intéressants ».'));
  L('FI5', [H('Derrière le guichet', 'La banque garde l’argent… mais elle ne le laisse pas dormir. Où va-t-il ?'), H('Quatre chiffres', 'Ils valent très cher, et tu ne dois jamais les dire. Que sont-ils ?')], [
    V('Le compte et la carte', 'Le salaire arrive sur le compte. La carte permet de payer, avec un code secret.', () => row(['carte', 'billet'])),
    H('Prêter', 'La banque prête à ceux qui achètent une maison ou ouvrent un commerce. Ils rendent l’argent avec des intérêts.'),
    H('Se protéger', 'Le code : à personne. Carte perdue : on la bloque tout de suite.'),
  ], H('Pour aller plus loin', 'La carte à puce a été inventée par un Français, Roland Moreno, en 1974.'));
  L('FI6', [H('Le stand de limonade', '30 € dans la caisse ! Mais as-tu vraiment gagné 30 € ?'), H('Le secret du commerçant', 'Il vend plus cher que ce que ça lui coûte. De combien ?')], [
    H('Le bénéfice', 'Ventes − dépenses = bénéfice. Si c’est moins que zéro, c’est une perte.'),
    H('Les charges', 'Le loyer, l’électricité, les matières, les salaires : on les paie même quand il n’y a pas de client.'),
    H('Faire venir les clients', 'Bon produit, juste prix, bel endroit, bon accueil.'),
  ], H('Pour aller plus loin', 'Les Romains avaient déjà des rues entières de boutiques. Les marchés de Trajan, à Rome, en comptaient environ 150, il y a 1 900 ans.'));
  L('FI7', [H('Qui paie l’école ?', 'Tu ne donnes pas d’argent en entrant en classe. Alors, qui paie ?'), H('Trop beau pour être vrai', 'Un message promet un cadeau. Comment reconnaître le piège ?')], [
    H('Les impôts', 'Chacun donne une part. L’État et les villes paient avec cela les écoles, les hôpitaux, les routes, les pompiers.'),
    H('La TVA', 'Elle est déjà dans le prix affiché. Tout le monde la paie en achetant.'),
    H('Les arnaques', 'On te presse, on te promet beaucoup, on te demande un code. Trois signes : on s’arrête et on en parle à un adulte.'),
  ], H('Pour aller plus loin', 'Au Moyen Âge, l’impôt sur le sel s’appelait la gabelle. Des contrebandiers, les faux-sauniers, passaient du sel en cachette.'));

  A.BADGES_EXTRA = (A.BADGES_EXTRA || []).concat([badge('mecanique', 'Mécanique', 'mécanique'), badge('bricolage', 'Bricolage', 'bricolage'), badge('finance', 'Finance', 'finance')]);
})(typeof window !== 'undefined' ? window : globalThis);
