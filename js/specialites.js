/* Spécialités (cuisine, mécanique, bricolage, finance) : le deuxième groupe de matières, à côté du programme scolaire.
   Elles donnent des étoiles (le « diplôme » qui ouvre un commerce) mais presque pas de pièces.
   Ici : les outils communs (images, questions à toucher, étapes à remettre dans l'ordre) et la Cuisine. */
(function (g) {
  const A = g.A;
  const { R, pick, shuffle } = A;
  const { subject, pickFact, trueFalse, num, mix, L, H, V } = A.MAT;
  const K = 'stroke="#2b2420" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';
  const k = 'fill="none" ' + K;

  /* ---------- images (60 × 60) ---------- */
  const PIC = (A.PIC = {});
  const add = (o) => Object.assign(PIC, o);
  A.pic = (id, s = 60) => `<svg viewBox="0 0 60 60" width="${s}" height="${s}" aria-hidden="true">${PIC[id] || ''}</svg>`;
  add({
    farine: `<path d="M14 18h32l4 36H10z" fill="#f7efe0" ${K}/><path d="M14 18l4-8h24l4 8z" fill="#e8d9b8" ${K}/><circle cx="30" cy="36" r="9" fill="#e2b33b" ${K}/>`,
    oeufs: `<ellipse cx="21" cy="36" rx="12" ry="16" fill="#f6dcc0" ${K}/><ellipse cx="40" cy="38" rx="12" ry="16" fill="#fff3e2" ${K}/>`,
    poisson: `<path d="M6 31c10-16 28-16 38 0-10 16-28 16-38 0z" fill="#8fb8d8" ${K}/><path d="M42 31l13-12v24z" fill="#8fb8d8" ${K}/><circle cx="16" cy="28" r="2.4" fill="#2b2420"/>`,
    chocolat: `<rect x="12" y="10" width="36" height="44" rx="4" fill="#6b3f26" ${K}/><path d="M30 10v44M12 24h36M12 39h36" ${k}/>`,
    moutarde: `<rect x="15" y="20" width="30" height="34" rx="6" fill="#f0c02e" ${K}/><rect x="17" y="9" width="26" height="11" rx="3" fill="#c94f43" ${K}/>`,
    beurre: `<path d="M8 28l34-6 10 6v16l-34 8-10-8z" fill="#ffe48a" ${K}/><path d="M8 28l10 7 34-7M18 35v17" ${k}/>`,
    oignon: `<path d="M30 6c0 10 20 12 20 29 0 12-9 18-20 18S10 47 10 35C10 18 30 16 30 6z" fill="#d79a5b" ${K}/><path d="M30 14c-9 12-9 28 0 38M30 14c9 12 9 28 0 38" ${k}/>`,
    sucre: `<path d="M10 24h40l-5 30H15z" fill="#cfe3f7" ${K}/><path d="M12 24c4-14 32-14 36 0z" fill="#fff" ${K}/>`,
    riz: `<path d="M8 32h44c0 14-8 22-22 22S8 46 8 32z" fill="#e0675a" ${K}/><path d="M10 32c4-18 36-18 40 0z" fill="#fff" ${K}/>`,
    lait: `<path d="M18 22h24v32H18z" fill="#fff" ${K}/><path d="M18 22l6-14h12l6 14z" fill="#8fc7f0" ${K}/><path d="M18 34h24v10H18z" fill="#8fc7f0" ${K}/>`,
    levure: `<path d="M14 14h32v36H14z" fill="#ffb8c6" ${K}/><path d="M14 14l3 4 3-4 3 4 3-4 4 4 3-4 3 4 3-4 3 4 4-4" ${k}/><circle cx="24" cy="38" r="4" fill="#fff" ${K}/><circle cx="35" cy="34" r="6" fill="#fff" ${K}/>`,
    sel: `<path d="M20 22h20l4 32H16z" fill="#eaf1f6" ${K}/><path d="M20 22c0-14 20-14 20 0z" fill="#b8c4cf" ${K}/><path d="M26 15h.1M30 13h.1M34 15h.1" ${k}/>`,
    pomme: `<path d="M30 20c-6-6-20-4-20 12 0 12 8 22 14 22 3 0 4-1 6-1s3 1 6 1c6 0 14-10 14-22 0-16-14-18-20-12z" fill="#e0504a" ${K}/><path d="M30 20c0-6 2-10 6-13" ${k}/><path d="M33 13c6-5 11-3 12-2-3 5-8 6-12 2z" fill="#5fae4e" ${K}/>`,
    banane: `<path d="M12 12c0 24 14 38 38 36 2-4 0-7-3-8C32 40 22 30 20 11c-2-3-6-3-8 1z" fill="#ffd84a" ${K}/>`,
    tomate: `<circle cx="30" cy="35" r="19" fill="#e5483d" ${K}/><path d="M30 20l-9-5 6-1 3-6 3 6 6 1z" fill="#5fae4e" ${K}/>`,
    carotte: `<path d="M20 20c8-6 18 2 16 10L14 54c-4 2-6 0-4-4z" fill="#f08a3c" ${K}/><path d="M30 18c0-8 4-12 8-12M34 22c6-6 12-6 16-4" fill="none" stroke="#5fae4e" stroke-width="4" stroke-linecap="round"/><path d="M22 34l5 3M18 42l4 3" ${k}/>`,
    fromage: `<path d="M6 34L44 14c6 4 10 10 10 18v14H6z" fill="#ffcf4a" ${K}/><path d="M6 34h48" ${k}/><circle cx="20" cy="41" r="3" fill="#e2a92e" ${K}/><circle cx="38" cy="39" r="3.5" fill="#e2a92e" ${K}/>`,
    pates: `<path d="M10 14l14 10-14 10V14zM38 14v20L24 24z" fill="#ffd98a" ${K}/><path d="M22 38l14 9-14 9V38zM50 38v18L36 47z" fill="#ffd98a" ${K}/>`,
    pain: `<path d="M8 40C4 32 40 6 50 12s-26 44-34 40c-4-2-6-6-8-12z" fill="#d79a4e" ${K}/><path d="M20 34l6 6M28 26l7 7M37 19l6 6" fill="none" stroke="#fbe3b8" stroke-width="4" stroke-linecap="round"/>`,
    citron: `<path d="M8 30c2-4 4-14 22-14 16 0 18 8 23 11 3 2 3 4 0 6-5 3-7 13-23 13C12 46 10 36 8 33c-1-1-1-2 0-3z" fill="#ffe14a" ${K}/>`,
    huile: `<path d="M25 8h10v10c8 4 9 10 9 16v20H16V34c0-6 1-12 9-16z" fill="#c9d65a" ${K}/><rect x="16" y="34" width="28" height="12" fill="#fff" ${K}/>`,
    eau: `<path d="M16 12h28l-4 42H20z" fill="#e8f6ff" ${K}/><path d="M18 26h24l-3 28H20z" fill="#7cc4f0" ${K}/>`,
    fraise: `<path d="M30 54C16 48 8 34 12 22c8-6 28-6 36 0 4 12-4 26-18 32z" fill="#e5434d" ${K}/><path d="M14 20l8-1 2-9 6 7 6-7 2 9 8 1-10 5H22z" fill="#5fae4e" ${K}/><path d="M22 34h.1M30 40h.1M38 34h.1M30 30h.1" stroke="#ffe9a8" stroke-width="3.5" stroke-linecap="round"/>`,
    miel: `<path d="M14 20h32v28c0 4-3 6-6 6H20c-3 0-6-2-6-6z" fill="#f2a72e" ${K}/><rect x="16" y="10" width="28" height="10" rx="3" fill="#e8d9b8" ${K}/><path d="M23 36l7-5 7 5v7H23z" fill="#fff3c4" ${K}/>`,
    jambon: `<path d="M10 32c0-14 12-20 24-20s18 8 18 18-8 20-22 20S10 44 10 32z" fill="#f5a3a8" ${K}/><path d="M14 36c2-14 14-18 24-16" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="40" cy="34" r="4" fill="#fff" ${K}/>`,
    salade: `<path d="M8 34c-2-10 6-14 8-14 0-8 10-12 14-8 6-4 14 0 14 8 6 0 10 8 8 14-4 14-14 18-22 18S12 48 8 34z" fill="#7cc55a" ${K}/><path d="M30 50V24M30 38l-9-9M30 34l9-8" ${k}/>`,
    yaourt: `<path d="M14 20h32l-4 34H18z" fill="#fff" ${K}/><path d="M12 14h36v6H12z" fill="#8fc7f0" ${K}/><circle cx="30" cy="38" r="7" fill="#e5434d" ${K}/>`,
    creme: `<path d="M16 22h28v26c0 4-4 6-8 6H24c-4 0-8-2-8-6z" fill="#cfe3f7" ${K}/><path d="M16 22c2-10 8-6 9-12 6 4 4 8 10 6 6-2 9 2 9 6z" fill="#fff" ${K}/>`,
    // ustensiles
    fouet: `<path d="M30 30v24" stroke="#2b2420" stroke-width="7" stroke-linecap="round"/><path d="M30 32C10 24 16 6 30 6s20 18 0 26zM30 32c-8-8-6-24 0-26 6 2 8 18 0 26zM30 32V6" ${k}/>`,
    rouleau: `<path d="M8 46l6 6M46 8l6 6" stroke="#2b2420" stroke-width="7" stroke-linecap="round"/><path d="M12 40L40 12l8 8-28 28z" fill="#e2b98a" ${K}/>`,
    casserole: `<path d="M8 24h32v18c0 4-3 6-6 6H14c-3 0-6-2-6-6z" fill="#a9b4c0" ${K}/><path d="M40 28h16" stroke="#2b2420" stroke-width="6" stroke-linecap="round"/>`,
    poele: `<ellipse cx="22" cy="34" rx="17" ry="12" fill="#4a525c" ${K}/><ellipse cx="22" cy="32" rx="12" ry="7" fill="#6b7580"/><path d="M38 30l18-10" stroke="#2b2420" stroke-width="6" stroke-linecap="round"/>`,
    moule: `<path d="M8 24h44l-6 24H14z" fill="#c98a52" ${K}/><path d="M18 24l2 24M28 24l1 24M40 24l-2 24" ${k}/><path d="M8 24c4-6 40-6 44 0" fill="#e2b98a" ${K}/>`,
    louche: `<path d="M34 34L46 6" stroke="#2b2420" stroke-width="5" stroke-linecap="round"/><path d="M10 34h28c0 10-6 16-14 16s-14-6-14-16z" fill="#a9b4c0" ${K}/>`,
    passoire: `<path d="M8 24h40c0 16-8 26-20 26S8 40 8 24z" fill="#c8d2dc" ${K}/><path d="M48 24h8" stroke="#2b2420" stroke-width="5" stroke-linecap="round"/><path d="M18 31h.1M28 31h.1M38 31h.1M22 39h.1M33 39h.1" stroke="#2b2420" stroke-width="4" stroke-linecap="round"/>`,
    saladier: `<path d="M6 26h48c0 16-10 26-24 26S6 42 6 26z" fill="#8fc7f0" ${K}/><path d="M12 34c4 8 8 11 12 12" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
    rape: `<path d="M18 16h24l6 38H12z" fill="#c8d2dc" ${K}/><path d="M24 16c0-10 12-10 12 0" ${k}/><path d="M22 26h4M32 26h4M20 35h4M30 35h4M40 35h.1M19 44h4M30 44h4M40 44h.1" ${k}/>`,
    couteau: `<path d="M8 40L40 8c6 6 4 14-2 20L20 46z" fill="#dfe6ec" ${K}/><path d="M12 42l-4 10 12-6z" fill="#8a5a3c" ${K}/>`,
    spatule: `<path d="M28 28L12 54" stroke="#b5794a" stroke-width="6" stroke-linecap="round"/><path d="M26 10l20 12-8 14-18-10z" fill="#e0675a" ${K}/>`,
    balance: `<path d="M10 40h40v12H10z" fill="#e0675a" ${K}/><path d="M12 18h36c0 8-6 12-18 12s-18-4-18-12z" fill="#dfe6ec" ${K}/><path d="M30 30v10" ${k}/><rect x="22" y="43" width="16" height="6" fill="#dff5e0" ${K}/>`,
    verredoseur: `<path d="M12 12h32l-4 42H18z" fill="#e8f6ff" ${K}/><path d="M44 20c12 0 12 18-2 18" ${k}/><path d="M17 32h22l-2 22H18z" fill="#7cc4f0"/><path d="M18 24h6M18 32h8M19 40h6" ${k}/>`,
    four: `<rect x="8" y="8" width="44" height="46" rx="4" fill="#dfe6ec" ${K}/><rect x="14" y="24" width="32" height="22" rx="3" fill="#ffb04a" ${K}/><path d="M16 16h.1M24 16h.1M36 16h8" stroke="#2b2420" stroke-width="4" stroke-linecap="round"/>`,
    planche: `<rect x="8" y="20" width="36" height="28" rx="4" fill="#d9a066" ${K}/><path d="M44 30h8v8h-8" fill="#d9a066" ${K}/><path d="M14 28h20M14 36h24" stroke="#b5794a" stroke-width="2"/>`,
  });

  /* ---------- questions en images ---------- */
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const uniq = (a) => [...new Set(a)];
  // toucher toutes les bonnes images. good/bad : identifiants ; N : leurs noms
  function picks(code, tag, text, good, bad, N, sol, hint) {
    const ids = shuffle([...good, ...bad]);
    const answer = ids.map((x, i) => (good.includes(x) ? i : -1)).filter((i) => i >= 0);
    return {
      form: 'pick', cards: true, fp: [code, tag, [...ids].sort().join()].join('|'), text, say: `${text} ${ids.map((x) => N[x]).join(', ')}.`,
      toks: ids.map((x) => cap(N[x])), pics: ids, clickable: ids.map(() => true), answer, single: good.length === 1,
      answerText: answer.map((i) => N[ids[i]]).join(', '), solution: sol || '', hint: hint || `Il y en a ${good.length}.`,
      exHTML: `<div class="toksx">${good.map((x) => A.pic(x, 50)).join(' ')}</div>`,
      accept: (r) => r.length === answer.length && r.every((x) => answer.includes(x)),
      respText: (r) => (r && r.length ? r.map((i) => N[ids[i]]).join(', ') : '—'),
      diagnose: (r) => {
        const w = r.filter((i) => !answer.includes(i));
        return w.length ? { key: 'intrus', msg: `Regarde encore : ${N[ids[w[0]]]}, ce n’est pas ça.` } : { key: 'oubli', msg: `Il en manque : il y en a ${answer.length} en tout.` };
      },
    };
  }
  // remettre des étapes dans l'ordre (on les touche une par une)
  function order(code, tag, text, steps, sol, hint) {
    let ids;
    do ids = shuffle(steps.map((_, i) => i)); while (ids.every((x, i) => x === i));
    const answer = steps.map((_, i) => ids.indexOf(i));
    return {
      form: 'pick', steps: true, order: true, fp: [code, tag, steps.join()].join('|'), text, say: `${text} ${ids.map((i) => steps[i]).join('. ')}.`,
      toks: ids.map((i) => steps[i]), clickable: ids.map(() => true), answer, answerText: steps.map((s, i) => `${i + 1}. ${s}`).join(' · '), solution: sol || '', hint: hint || 'Demande-toi ce qu’on ne peut pas faire tant que le reste n’est pas prêt.',
      exHTML: `<ol class="stepx">${steps.map((s) => `<li>${A.esc(s)}</li>`).join('')}</ol>`,
      accept: (r) => r.length === answer.length && r.every((x, i) => x === answer[i]),
      respText: (r) => (r && r.length ? r.map((i, n) => `${n + 1}. ${steps[ids[i]]}`).join(' · ') : '—'),
      diagnose: (r) => {
        if (r.length < answer.length) return { key: 'oubli', msg: 'Touche toutes les étapes, une par une.' };
        const i = r.findIndex((x, n) => x !== answer[n]);
        return { key: 'ordre', msg: i === 0 ? 'La première étape n’est pas la bonne.' : `Les ${i} première${i > 1 ? 's' : ''} étape${i > 1 ? 's sont bonnes' : ' est bonne'}. Regarde la suite.` };
      },
    };
  }
  // « montre-moi… » : une image avec des zones ; Z : { id: [nom, explication] } ; draw(ids) rend le dessin avec data-t
  function zones(code, tag, scene, Z, ids, only, textFn) {
    const id = pick(only || ids), answer = [ids.indexOf(id)];
    return {
      form: 'pick', scene, fp: [code, tag, id].join('|'), text: textFn ? textFn(Z[id][0]) : `Montre-moi ${Z[id][0]}.`, toks: ids.map((x) => Z[x][0]), clickable: ids.map(() => true), answer, single: true,
      answerText: Z[id][0], solution: Z[id][1], hint: Z[id][2] || Z[id][1], exHTML: `<div class="zscene ex">${scene.replace(`data-t="${answer[0]}"`, `data-t="${answer[0]}" class="good"`)}</div>`,
      accept: (r) => r.length === 1 && r[0] === answer[0],
      respText: (r) => (r && r.length ? Z[ids[r[0]]][0] : '—'),
      diagnose: (r) => ({ key: 'zone', msg: `Ça, c’est ${Z[ids[r[0]]][0]}. ${Z[id][2] || ''}` }),
    };
  }
  // une image, quel est son nom ?
  function namePic(code, tag, N, ids, text, solOf) {
    const id = pick(ids), others = shuffle(ids.filter((x) => x !== id)).slice(0, 3), ch = shuffle([id, ...others]);
    return { form: 'qcm', fp: [code, tag, id].join('|'), text, choices: ch.map((x) => cap(N[x])), answer: ch.indexOf(id), solution: solOf ? solOf(id) : `C’est ${N[id]}.`, hint: 'Regarde bien sa forme.', visual: A.pic(id, 120) };
  }
  A.SP = { add, picks, order, zones, namePic, cap, uniq, K, k };

  /* ===================================================== CUISINE ===================================================== */
  const domains = [
    { id: 'B', name: 'Les bases', color: '--calc' },
    { id: 'G', name: 'Les gestes', color: '--mes' },
    { id: 'P', name: 'Comme un pro', color: '--geo' },
  ];
  const nt = (code, domain, title, short, lv, prereq = []) => ({ code, domain, title, short, level: 'CE2', lv, prereq });
  subject('cuisine', 'Cuisine', {
    spec: true, shop: 'boulangerie', tint: { bg: '#c2571a', sh: '#8a3b0f' }, domains,
    upcoming: { B: ['Les épices du monde'], G: ['Les sauces'], P: ['La carte d’un restaurant'] },
    notions: [
      nt('CU1', 'B', 'Quels ingrédients pour quelle recette ?', 'Les ingrédients', 'Apprenti'),
      nt('CU2', 'B', 'Les ustensiles et leur usage', 'Les ustensiles', 'Apprenti'),
      nt('CU3', 'G', 'Suivre une recette dans l’ordre', 'Suivre une recette', 'Apprenti'),
      nt('CU4', 'G', 'Peser, mesurer, doubler une recette', 'Peser et mesurer', 'Confirmé'),
      nt('CU5', 'G', 'Les cuissons et le temps', 'Les cuissons', 'Confirmé'),
      nt('CU6', 'P', 'Hygiène et sécurité en cuisine', 'Hygiène et sécurité', 'Apprenti'),
      nt('CU7', 'P', 'Le métier de boulanger', 'Le pain', 'Confirmé', ['CU1']),
    ],
  });
  const I = {
    farine: 'la farine', oeufs: 'les œufs', poisson: 'le poisson', chocolat: 'le chocolat', moutarde: 'la moutarde', beurre: 'le beurre', oignon: 'l’oignon', sucre: 'le sucre', riz: 'le riz', lait: 'le lait', levure: 'la levure', sel: 'le sel', pomme: 'les pommes', banane: 'la banane', tomate: 'les tomates', carotte: 'les carottes', fromage: 'le fromage', pates: 'les pâtes', pain: 'le pain', citron: 'le citron', huile: 'l’huile', eau: 'l’eau', fraise: 'les fraises', miel: 'le miel', jambon: 'le jambon', salade: 'la salade', yaourt: 'le yaourt', creme: 'la crème',
  };
  const REC = [
    ['du gâteau au chocolat', ['farine', 'oeufs', 'chocolat', 'beurre', 'sucre'], 'Chocolat et beurre fondus, œufs, sucre et un peu de farine : la base de presque tous les gâteaux au chocolat.'],
    ['de la pâte à crêpes', ['farine', 'oeufs', 'lait'], 'Farine, œufs et lait. On peut ajouter une pincée de sel et un peu de beurre fondu.'],
    ['de l’omelette au fromage', ['oeufs', 'fromage', 'beurre'], 'On bat les œufs, on les verse dans une poêle beurrée et on ajoute le fromage.'],
    ['du pain', ['farine', 'eau', 'sel', 'levure'], 'Quatre ingrédients seulement : farine, eau, sel et levure (ou levain).'],
    ['de la tarte aux pommes', ['farine', 'beurre', 'pomme', 'sucre'], 'Farine et beurre pour la pâte, pommes et sucre pour la garniture.'],
    ['de la crème chantilly', ['creme', 'sucre'], 'De la crème bien froide et du sucre, fouettés longtemps : l’air reste prisonnier dans la crème.'],
    ['de la mayonnaise', ['oeufs', 'moutarde', 'huile'], 'Un jaune d’œuf, de la moutarde, et l’huile versée tout doucement en fouettant.'],
    ['de la salade de fruits', ['pomme', 'banane', 'fraise', 'citron'], 'Des fruits coupés, et du jus de citron pour qu’ils ne brunissent pas.'],
    ['des pâtes à la sauce tomate', ['pates', 'tomate', 'oignon', 'huile'], 'L’oignon dore dans l’huile, puis les tomates mijotent avant de rejoindre les pâtes.'],
    ['de la vinaigrette simple à la moutarde et au citron', ['huile', 'moutarde', 'citron', 'sel'], 'Du gras (l’huile), de l’acide (le citron), du sel et de la moutarde pour les lier.'],
  ];
  const recQ = (tier) => {
    const [n, good, sol] = pick(tier === 1 ? REC.slice(0, 5) : REC);
    const avoid = { 'du gâteau au chocolat': ['lait', 'levure', 'sel', 'creme', 'yaourt', 'huile', 'banane'], 'de la pâte à crêpes': ['sel', 'beurre', 'sucre', 'huile', 'eau'], 'de l’omelette au fromage': ['sel', 'lait', 'creme', 'huile', 'jambon', 'oignon', 'tomate'], 'du pain': ['huile', 'sucre', 'lait', 'beurre', 'miel'], 'de la tarte aux pommes': ['sel', 'eau', 'oeufs', 'lait', 'creme', 'citron', 'miel'], 'de la crème chantilly': ['miel', 'fraise', 'chocolat', 'lait'], 'de la mayonnaise': ['sel', 'citron', 'eau'], 'de la salade de fruits': ['sucre', 'miel', 'eau', 'yaourt', 'creme'], 'des pâtes à la sauce tomate': ['sel', 'eau', 'fromage', 'sucre', 'carotte', 'beurre', 'jambon', 'creme'], 'de la vinaigrette simple à la moutarde et au citron': ['miel', 'yaourt', 'oignon', 'eau', 'creme'] }[n] || [];
    const bad = shuffle(Object.keys(I).filter((x) => x !== 'pain' && !good.includes(x) && !avoid.includes(x))).slice(0, 9 - good.length - (tier === 1 ? 2 : 0));
    return picks('CU1', 'rec' + n, `Touche les ${good.length} ingrédients ${n}.`, good, bad, I, sol, `Il y en a ${good.length}. Imagine que tu prépares la recette.`);
  };
  const CU1F = [
    ['Quel ingrédient fait gonfler le pain ?', 'la levure', ['le sel', 'le beurre', 'le poivre'], 'La levure est vivante : elle mange le sucre de la farine et rejette un gaz qui fait des bulles dans la pâte.'],
    ['Avec quoi fabrique-t-on la farine blanche du pain ?', 'des grains de blé écrasés', ['du lait séché', 'des pommes de terre', 'du sucre en poudre'], 'On écrase les grains de blé dans un moulin, puis on tamise.'],
    ['D’où vient le beurre ?', 'de la crème du lait qu’on a battue', ['d’une plante', 'des œufs', 'de l’huile gelée'], 'Quand on bat longtemps la crème, le gras se rassemble : c’est le beurre.'],
    ['À quoi sert le jus de citron sur des pommes coupées ?', 'à les empêcher de brunir', ['à les cuire', 'à les sucrer', 'à les colorer en rouge'], 'L’acide du citron ralentit la réaction avec l’air qui fait brunir les fruits.'],
    ['Quel ingrédient vient de la fève du cacaoyer ?', 'le chocolat', ['le café', 'la vanille', 'le caramel'], 'Les fèves de cacao sont séchées, grillées puis broyées pour faire le chocolat.'],
    ['Que fabriquent les abeilles et qu’on utilise pour sucrer ?', 'le miel', ['le sirop d’érable', 'le sucre roux', 'la confiture'], 'Le sirop d’érable vient d’un arbre ; le miel vient des abeilles.'],
    ['Lequel de ces aliments est une céréale ?', 'le riz', ['la carotte', 'la lentille', 'la noix'], 'Riz, blé, maïs, avoine sont des céréales. La lentille est un légume sec.'],
  ];
  A.GEN.CU1 = { main: (t) => mix([[5, () => recQ(t)], [3, () => pickFact('CU1', 'f', CU1F)]]), defi: () => mix([[3, () => recQ(3)], [1, () => pickFact('CU1', 'f', CU1F)]]) };

  const U = { fouet: 'le fouet', rouleau: 'le rouleau à pâtisserie', casserole: 'la casserole', poele: 'la poêle', moule: 'le moule', louche: 'la louche', passoire: 'la passoire', saladier: 'le saladier', rape: 'la râpe', couteau: 'le couteau', spatule: 'la spatule', balance: 'la balance', verredoseur: 'le verre doseur', four: 'le four', planche: 'la planche à découper' };
  const USE = [
    ['battre des œufs en neige', 'fouet', 'Le fouet fait entrer de l’air dans les blancs : ils gonflent.'], ['étaler une pâte', 'rouleau', 'On roule du centre vers les bords, avec un peu de farine pour que ça ne colle pas.'], ['égoutter des pâtes', 'passoire', 'L’eau passe par les trous, les pâtes restent. Attention à la vapeur !'], ['servir de la soupe', 'louche', 'Sa grande cuillère creuse garde le liquide.'], ['faire du fromage ou des carottes en petits filaments', 'rape', 'On frotte en gardant les doigts loin de la lame.'], ['peser 200 g de farine', 'balance', 'La balance mesure la masse, en grammes.'], ['mesurer 25 cL de lait', 'verredoseur', 'Le verre doseur mesure les liquides : on lit le trait à hauteur des yeux.'], ['faire cuire un gâteau', 'four', 'La chaleur entoure le gâteau, qui cuit doucement de tous les côtés.'], ['faire sauter des crêpes', 'poele', 'Large et plate : la pâte s’étale bien.'], ['faire bouillir de l’eau', 'casserole', 'Ses bords hauts gardent le liquide.'], ['donner sa forme à un gâteau', 'moule', 'On le beurre d’abord pour que le gâteau se démoule.'], ['mélanger une salade ou une pâte', 'saladier', 'Il est grand et profond : rien ne déborde.'], ['couper sans abîmer la table', 'planche', 'La planche protège la table et garde bien le couteau.'], ['racler le fond du bol sans rien laisser', 'spatule', 'Elle est souple et suit la forme du bol.'],
  ];
  const useQ = (t) => {
    const [w, id, sol] = pick(t === 1 ? USE.slice(0, 9) : USE), bad = shuffle(Object.keys(U).filter((x) => x !== id && !(id === 'saladier' && x === 'moule') && !(id === 'spatule' && x === 'louche'))).slice(0, t === 1 ? 3 : 5);
    return picks('CU2', 'use', `Quel ustensile sert à ${w} ?`, [id], bad, U, sol, 'Imagine le geste.');
  };
  const CU2F = [
    ['Pourquoi beurre-t-on un moule avant d’y verser la pâte ?', 'pour que le gâteau ne colle pas', ['pour le refroidir', 'pour le rendre plus lourd', 'pour laver le moule'], 'Le gras fait une fine couche entre le moule et le gâteau.'],
    ['Comment pose-t-on le manche d’une casserole sur le feu ?', 'tourné vers l’intérieur', ['qui dépasse vers l’avant', 'au-dessus d’une autre flamme', 'peu importe'], 'Un manche qui dépasse, on l’accroche en passant : c’est une cause fréquente de brûlures.'],
    ['Que met-on sous une planche à découper qui glisse ?', 'un torchon humide', ['de l’huile', 'de la farine', 'une assiette'], 'Le torchon humide accroche : la planche ne bouge plus.'],
    ['Pour mélanger dans une poêle antiadhésive, on choisit plutôt…', 'une spatule en bois ou en silicone', ['une fourchette en métal', 'un couteau', 'une râpe'], 'Le métal raye le revêtement.'],
    ['À quoi sert de tamiser la farine ?', 'à enlever les grumeaux', ['à la sucrer', 'à la cuire', 'à la rendre plus lourde'], 'La farine passe dans une fine passoire et devient légère.'],
  ];
  A.GEN.CU2 = { main: (t) => mix([[4, () => useQ(t)], [2, () => namePic('CU2', 'nom', U, Object.keys(U), 'Comment s’appelle cet ustensile ?')], [2, () => pickFact('CU2', 'f', CU2F)]]), defi: () => mix([[3, () => useQ(3)], [2, () => pickFact('CU2', 'f', CU2F)]]) };

  const STEPS = [
    ['du gâteau au chocolat', ['Faire fondre le chocolat et le beurre', 'Ajouter les œufs, le sucre et la farine', 'Verser la pâte dans le moule', 'Mettre au four', 'Laisser refroidir et démouler'], 'On fond, on mélange, on verse, on cuit, on démoule.'],
    ['des crêpes', ['Mettre la farine dans un saladier', 'Ajouter les œufs et le lait', 'Laisser reposer la pâte', 'Verser une louche dans la poêle chaude', 'Retourner la crêpe'], 'On fait la pâte, elle repose, puis on cuit un côté et l’autre.'],
    ['des pâtes', ['Remplir une casserole d’eau', 'Attendre que l’eau bouille', 'Saler et verser les pâtes', 'Laisser cuire en remuant', 'Égoutter dans la passoire'], 'Les pâtes se jettent dans une eau déjà bouillante.'],
    ['d’une salade verte', ['Se laver les mains', 'Laver les feuilles de salade', 'Les essorer', 'Verser la vinaigrette', 'Mélanger et servir'], 'La vinaigrette vient au dernier moment, sinon la salade ramollit.'],
    ['du pain', ['Mélanger farine, eau, sel et levure', 'Pétrir la pâte', 'La laisser lever', 'Former le pain', 'Le cuire dans un four très chaud'], 'La pâte doit gonfler avant d’être cuite.'],
    ['d’une omelette', ['Casser les œufs dans un bol', 'Les battre à la fourchette', 'Faire fondre le beurre dans la poêle', 'Verser les œufs', 'Replier l’omelette'], 'On bat les œufs avant, et la poêle est chaude quand on les verse.'],
    ['d’une recette, quand on commence', ['Lire toute la recette', 'Se laver les mains', 'Sortir et peser les ingrédients', 'Préparer et cuire', 'Ranger et nettoyer'], 'Lire d’abord évite les mauvaises surprises en plein milieu.'],
  ];
  const CU3F = [
    ['Que fait-on en premier devant une nouvelle recette ?', 'on la lit en entier', ['on allume le four', 'on casse les œufs', 'on goûte'], 'On vérifie ainsi qu’on a tous les ingrédients, le matériel et le temps.'],
    ['Que veut dire « préchauffer le four » ?', 'l’allumer avant pour qu’il soit déjà chaud', ['le nettoyer', 'y mettre le gâteau tout de suite', 'l’éteindre avant la fin'], 'Un gâteau mis dans un four froid gonfle mal.'],
    ['Que veut dire « une pincée de sel » ?', 'ce qu’on prend entre deux ou trois doigts', ['une cuillère à soupe', 'un verre', '100 grammes'], 'C’est une toute petite quantité, moins d’un gramme.'],
    ['Que veut dire « laisser reposer la pâte » ?', 'attendre sans y toucher', ['la remuer très vite', 'la mettre à la poubelle', 'la cuire doucement'], 'La farine absorbe le liquide : la pâte devient plus lisse.'],
    ['Que veut dire « émincer » un oignon ?', 'le couper en tranches très fines', ['le faire bouillir', 'l’écraser', 'l’éplucher seulement'], 'Émincer : tranches fines. Hacher : tout petits morceaux.'],
    ['Que veut dire « incorporer délicatement les blancs en neige » ?', 'les mélanger doucement, de bas en haut', ['les fouetter très fort', 'les cuire à part', 'les laisser au-dessus'], 'Si on mélange trop fort, les bulles d’air éclatent et le gâteau est plat.'],
    ['Comment sait-on qu’un gâteau est cuit ?', 'la pointe d’un couteau en ressort sèche', ['il est encore liquide', 'il sent le brûlé', 'le four est éteint'], 'S’il reste de la pâte sur la lame, on remet quelques minutes.'],
  ];
  const stepQ = (t) => { const s = pick(t === 1 ? STEPS.slice(0, 4) : STEPS); return order('CU3', 'et', `Remets les étapes ${s[0]} dans l’ordre.`, s[1], s[2]); };
  A.GEN.CU3 = { main: (t) => mix([[4, () => stepQ(t)], [4, () => pickFact('CU3', 'f', CU3F)]]), defi: () => mix([[2, () => stepQ(3)], [1, () => pickFact('CU3', 'f', CU3F)]]) };

  const mesQ = (t) => {
    const w = R(0, t === 1 ? 2 : 5);
    if (w === 0) { const p = pick([2, 3, 4]), q = pick([100, 150, 200, 250]); return num('CU4', 'x' + p, `Une recette pour 1 gâteau demande ${q} g de farine. Combien de farine faut-il pour ${p} gâteaux ?`, p * q, 'g', `${p} × ${q} = ${p * q} g.`, `${p} gâteaux : ${p} fois plus.`); }
    if (w === 1) { const q = pick([200, 300, 400, 120, 80, 60]); return num('CU4', 'demi', `La recette est pour 8 personnes et demande ${q} g de sucre. Vous êtes 4. Combien de sucre faut-il ?`, q / 2, 'g', `4, c’est la moitié de 8 : ${q} ÷ 2 = ${q / 2} g.`, '4 personnes, c’est la moitié de 8.'); }
    if (w === 2) { const a = pick([125, 150, 200, 225, 75]), b = pick([50, 100, 25]); return num('CU4', 'add', `Sur la balance, le bol vide pèse ${b} g. Avec la farine, elle affiche ${a + b} g. Combien pèse la farine ?`, a, 'g', `${a + b} − ${b} = ${a} g. On peut aussi remettre la balance à zéro avec le bol dessus.`, 'Enlève la masse du bol.'); }
    if (w === 3) { const kg = pick([1, 2, 3]), gg = pick([200, 250, 500, 750]); return num('CU4', 'kg', `Combien de grammes font ${kg} kg et ${gg} g ?`, kg * 1000 + gg, 'g', `1 kg = 1 000 g, donc ${kg} kg ${gg} g = ${kg * 1000 + gg} g.`, '1 kg = 1 000 g.'); }
    if (w === 4) { const c = pick([25, 50, 75, 20, 10]); return num('CU4', 'cl', `Combien de millilitres font ${c} cL de lait ?`, c * 10, 'mL', `1 cL = 10 mL, donc ${c} cL = ${c * 10} mL.`, '1 cL = 10 mL.'); }
    const o = pick([2, 3, 4]), p = pick([6, 9, 12].filter((x) => x % 3 === 0)); return num('CU4', 'prop', `Pour 3 personnes, il faut ${o} œufs. Combien d’œufs pour ${p} personnes ?`, (o * p) / 3, 'œufs', `${p} personnes, c’est ${p / 3} fois plus que 3 : ${o} × ${p / 3} = ${(o * p) / 3}.`, `Combien de fois 3 dans ${p} ?`);
  };
  const CU4F = [
    ['Avec quoi mesure-t-on 250 g de farine le plus précisément ?', 'une balance', ['un verre doseur', 'une cuillère', 'une règle'], 'Les grammes mesurent une masse : on pèse.'],
    ['Avec quoi mesure-t-on 25 cL d’eau ?', 'un verre doseur', ['un mètre ruban', 'une fourchette', 'un thermomètre'], 'Les centilitres mesurent un volume de liquide.'],
    ['Combien pèse environ un œuf moyen ?', '60 g', ['5 g', '500 g', '2 kg'], 'Entre 53 et 63 g pour un œuf « moyen ».'],
    ['1 litre d’eau pèse…', '1 kilogramme', ['100 grammes', '10 kilogrammes', '1 gramme'], 'Pratique : 100 mL d’eau pèsent 100 g.'],
    ['Dans une recette, « cs » veut dire…', 'cuillère à soupe', ['centilitre de sirop', 'casserole', 'cuire sans sel'], 'cs : cuillère à soupe (15 mL). cc : cuillère à café (5 mL).'],
    ['Combien de cuillères à café dans une cuillère à soupe ?', '3', ['1', '10', '20'], 'Cuillère à soupe 15 mL, cuillère à café 5 mL.'],
  ];
  A.GEN.CU4 = { main: (t) => mix([[5, () => mesQ(t)], [2, () => pickFact('CU4', 'f', CU4F)]]), defi: () => mesQ(3) };

  const CU5F = [
    ['À quelle température l’eau bout-elle ?', '100 °C', ['37 °C', '60 °C', '200 °C'], 'De grosses bulles montent. En haute montagne, elle bout un peu avant.'],
    ['Quelle cuisson se fait dans de l’eau qui bout ?', 'cuire à l’eau', ['rôtir', 'griller', 'frire'], 'Pâtes, riz, pommes de terre : à l’eau bouillante.'],
    ['Quelle cuisson se fait dans un bain d’huile très chaude ?', 'frire', ['bouillir', 'cuire à la vapeur', 'mijoter'], 'Les frites et les beignets. L’huile atteint 170 à 180 °C : jamais sans un adulte.'],
    ['Que veut dire « mijoter » ?', 'cuire longtemps à feu très doux', ['cuire très vite à feu fort', 'congeler', 'couper en dés'], 'Les plats en sauce mijotent : le goût se développe et la viande devient tendre.'],
    ['À quelle température cuit-on en général un gâteau ?', 'environ 180 °C', ['environ 50 °C', 'environ 500 °C', 'environ 20 °C'], '180 °C, c’est la température la plus courante. Le pain et la pizza aiment plus chaud : 230 °C et plus.'],
    ['Quelle cuisson garde le mieux les vitamines des légumes ?', 'la vapeur', ['la friture', 'le barbecue', 'une très longue cuisson à l’eau'], 'Les légumes ne trempent pas dans l’eau : leurs vitamines ne s’y perdent pas.'],
    ['Pourquoi met-on un minuteur ?', 'pour ne pas oublier ce qui cuit', ['pour chauffer plus vite', 'pour refroidir le plat', 'pour peser'], 'Quelques minutes de trop suffisent à brûler un gâteau.'],
    ['Comment appelle-t-on la cuisson du chocolat dans un bol posé sur de l’eau chaude ?', 'le bain-marie', ['le barbecue', 'le wok', 'la friture'], 'La chaleur est douce : le chocolat fond sans brûler.'],
  ];
  const tQ = (t) => {
    const h = R(9, 18), m = pick([0, 5, 10, 15, 20, 30, 40]), d = pick(t === 1 ? [10, 15, 20] : [25, 35, 45, 50]);
    const e = h * 60 + m + d;
    return { form: 'multi', fp: ['CU5', 'h', h, m, d].join('|'), text: `Tu mets un gâteau au four à ${h} h${m ? ' ' + String(m).padStart(2, '0') : ''}. Il cuit ${d} minutes. À quelle heure le sors-tu ?`, fields: [{ label: 'h', answer: Math.floor(e / 60) }, { label: 'min', answer: e % 60 }], solution: `${h} h ${String(m).padStart(2, '0')} + ${d} min = ${Math.floor(e / 60)} h ${String(e % 60).padStart(2, '0')}.`, hint: '60 minutes font une heure.' };
  };
  A.GEN.CU5 = { main: (t) => mix([[5, () => pickFact('CU5', 'f', t === 1 ? CU5F.slice(0, 6) : CU5F)], [3, () => tQ(t)]]), defi: () => mix([[1, () => tQ(3)], [1, () => pickFact('CU5', 'f', CU5F.slice(3))]]) };

  const CU6F = [
    ['Que fait-on toujours avant de cuisiner ?', 'se laver les mains', ['mettre la musique', 'goûter le sucre', 'ouvrir la fenêtre'], '30 secondes avec du savon. On recommence après avoir touché de la viande crue ou des œufs.'],
    ['Quelle est la bonne température d’un réfrigérateur ?', 'environ 4 °C', ['environ 20 °C', 'environ −18 °C', 'environ 12 °C'], '4 °C dans le réfrigérateur, −18 °C dans le congélateur.'],
    ['Tu te brûles un peu le doigt. Que fais-tu d’abord ?', 'je le passe sous l’eau fraîche pendant au moins 10 minutes', ['je mets du beurre dessus', 'je souffle dessus et je continue', 'je mets un glaçon directement'], 'De l’eau fraîche qui coule doucement, puis on prévient un adulte. Jamais de beurre, jamais de glaçon sur la peau.'],
    ['Que veut dire « À consommer jusqu’au… » sur un yaourt ou de la viande ?', 'après cette date, on ne le mange plus', ['c’est la date de fabrication', 'c’est meilleur après', 'c’est le jour des soldes'], 'C’est la date limite. « À consommer de préférence avant » est différent : après, le goût change mais ce n’est pas dangereux.'],
    ['Pourquoi change-t-on de planche entre la viande crue et la salade ?', 'pour ne pas passer de microbes sur la salade', ['pour faire joli', 'pour gagner du temps', 'parce que la salade est lourde'], 'La salade ne sera pas cuite : les microbes ne seraient pas détruits.'],
    ['Une poêle d’huile prend feu. Que ne faut-il jamais faire ?', 'jeter de l’eau dessus', ['prévenir un adulte', 'éteindre le feu', 'poser un couvercle dessus'], 'L’eau fait exploser l’huile en flammes. Un adulte éteint et couvre avec un couvercle.'],
    ['Avec quoi prend-on un plat qui sort du four ?', 'des maniques ou des gants épais et secs', ['un torchon mouillé', 'les mains nues', 'une feuille de papier'], 'Un torchon mouillé laisse passer la chaleur : il brûle.'],
    ['Comment tient-on l’aliment qu’on coupe ?', 'les doigts repliés « en griffe »', ['les doigts bien tendus', 'avec les dents', 'en l’air'], 'La lame glisse contre les phalanges : le bout des doigts est protégé.'],
  ];
  const CU6T = [
    ['On peut recongeler un aliment cru qu’on a décongelé.', false, 'Non : les microbes se sont réveillés et multipliés. On peut le recongeler seulement une fois cuit.'],
    ['Un aliment allergène, c’est un aliment qui peut rendre certaines personnes malades.', true, 'Arachides, œufs, lait, blé, noix… On demande toujours avant de cuisiner pour quelqu’un.'],
    ['Les fruits se lavent avant d’être mangés.', true, 'L’eau enlève la terre, la poussière et une partie des produits.'],
    ['Un couteau qui tombe se rattrape au vol.', false, 'Jamais ! On recule les mains et les pieds, et on le ramasse après.'],
    ['Le congélateur tue tous les microbes.', false, 'Il les endort seulement. Ils se réveillent quand l’aliment dégèle.'],
  ];
  A.GEN.CU6 = { main: () => mix([[3, () => pickFact('CU6', 'f', CU6F)], [2, () => trueFalse('CU6', 'vf', CU6T)]]), defi: () => mix([[2, () => pickFact('CU6', 'f', CU6F)], [1, () => trueFalse('CU6', 'vf', CU6T)]]) };

  const CU7F = [
    ['À quoi sert le pétrissage ?', 'à rendre la pâte lisse et élastique', ['à la cuire', 'à la refroidir', 'à la sucrer'], 'En étirant et repliant la pâte, on forme un filet élastique, le gluten, qui retient les bulles.'],
    ['Que se passe-t-il pendant que la pâte « lève » ?', 'la levure fabrique du gaz et la pâte gonfle', ['la pâte sèche', 'la pâte cuit', 'le sel fond'], 'Ce gaz, c’est le gaz carbonique. Il fait les trous de la mie.'],
    ['Pourquoi le boulanger se lève-t-il si tôt ?', 'parce que la pâte demande plusieurs heures avant la cuisson', ['parce que le four ne marche que la nuit', 'parce que la farine est livrée le soir', 'par habitude seulement'], 'Pétrir, laisser lever, façonner, laisser lever encore, cuire : il faut 4 heures ou plus.'],
    ['Combien pèse une baguette classique ?', 'environ 250 g', ['environ 25 g', 'environ 1 kg', 'environ 750 g'], 'Et elle mesure à peu près 65 cm.'],
    ['Pourquoi le boulanger fait-il des entailles sur la baguette ?', 'pour que le gaz s’échappe sans déchirer le pain', ['pour la couper plus vite', 'pour mettre du beurre', 'pour la peser'], 'On les appelle des grignes. C’est un peu la signature du boulanger.'],
    ['Comment s’appelle la partie dorée et croustillante du pain ?', 'la croûte', ['la mie', 'le levain', 'le son'], 'Dehors la croûte, dedans la mie.'],
    ['Qu’est-ce que le levain ?', 'un mélange de farine et d’eau où vivent des levures naturelles', ['une sorte de sel', 'un four à bois', 'un gâteau'], 'On le nourrit tous les jours avec de la farine et de l’eau. Il donne un goût un peu acide.'],
    ['La baguette française a été reconnue en 2022 par…', 'l’UNESCO, comme patrimoine de l’humanité', ['les Jeux olympiques', 'la Coupe du monde', 'la NASA'], 'C’est le savoir-faire des artisans et la culture de la baguette qui sont reconnus.'],
    ['Avec quoi fait-on un croissant ?', 'de la pâte et du beurre pliés plusieurs fois', ['de la pâte à crêpes', 'du riz', 'de la pâte à pizza et du fromage'], 'Le beurre fait des couches très fines : c’est la pâte feuilletée levée.'],
  ];
  const clientQ = (t) => {
    const P = [['baguettes', 1.1], ['croissants', 1.2], ['pains au chocolat', 1.3], ['tartelettes', 2.5]].map(([n, p]) => [n, Math.round(p * 100)]);
    const [n, p] = pick(P), q = R(2, t === 1 ? 3 : 5), tot = p * q;
    if (t < 3) return num('CU7', 'cl' + n, `Un client achète ${q} ${n} à ${A.eur(p)} l’une. Combien doit-il payer ?`.replace(/(croissants|pains au chocolat)(.*)l’une/, '$1$2l’un'), tot / 100, '€', `${q} × ${A.eur(p)} = ${A.eur(tot)}.`, 'Multiplie le prix par le nombre.');
    const b = tot < 1000 ? 1000 : 2000;
    return num('CU7', 'rd' + n, `Un client achète pour ${A.eur(tot)} et donne un billet de ${b / 100} €. Combien lui rends-tu ?`, (b - tot) / 100, '€', `${b / 100} € − ${A.eur(tot)} = ${A.eur(b - tot)}.`, 'Compte de la somme à payer jusqu’au billet.');
  };
  A.GEN.CU7 = { main: (t) => mix([[4, () => pickFact('CU7', 'f', t === 1 ? CU7F.slice(0, 6) : CU7F)], [2, () => clientQ(t)], [1, () => order('CU7', 'pain', 'Remets le travail du boulanger dans l’ordre.', STEPS[4][1], STEPS[4][2])]]), defi: () => mix([[1, () => clientQ(3)], [1, () => pickFact('CU7', 'f', CU7F.slice(4))]]) };

  const row = (ids, s = 56) => `<div class="toksx">${ids.map((x) => A.pic(x, s)).join(' ')}</div>`;
  L('CU1', [H('Le secret des recettes', 'Avec les mêmes trois ingrédients, on peut faire des crêpes, des gaufres ou un gâteau. Lesquels ?'), H('Un ingrédient vivant', 'Dans le pain, il y a un ingrédient vivant. Il mange, il respire, et il fait gonfler la pâte !')], [
    V('La base sucrée', 'Farine, œufs, sucre, beurre : on les retrouve dans presque tous les gâteaux. La farine donne la forme, les œufs lient, le sucre adoucit, le beurre rend moelleux.', () => row(['farine', 'oeufs', 'sucre', 'beurre'])),
    V('La pâte à crêpes', 'Trois ingrédients suffisent : farine, œufs et lait.', () => row(['farine', 'oeufs', 'lait'])),
    V('Le pain', 'Farine, eau, sel et levure. C’est tout ! La levure fait gonfler la pâte.', () => row(['farine', 'eau', 'sel', 'levure'])),
  ], H('Pour aller plus loin', 'En pâtisserie, un « quatre-quarts » contient quatre ingrédients en quantités égales : autant de farine que de sucre, de beurre et d’œufs. Son nom est sa recette !'));
  L('CU2', [H('Le bon outil', 'Un chef a des dizaines d’ustensiles. Chacun a son travail. Sauras-tu choisir le bon ?'), H('Battre ou étaler ?', 'Avec quoi fait-on monter des blancs en neige ? Avec quoi étale-t-on une pâte ?')], [
    V('Mélanger et préparer', 'Le saladier pour mélanger, le fouet pour battre, la spatule pour racler, le rouleau pour étaler.', () => row(['saladier', 'fouet', 'spatule', 'rouleau'])),
    V('Mesurer', 'La balance pèse en grammes. Le verre doseur mesure les liquides en centilitres ou en millilitres.', () => row(['balance', 'verredoseur'])),
    V('Cuire', 'La casserole pour l’eau et les soupes, la poêle pour les crêpes et les omelettes, le moule pour les gâteaux au four.', () => row(['casserole', 'poele', 'moule', 'four'])),
  ], H('Pour aller plus loin', 'Le tablier d’un chef croise deux épaisseurs de tissu sur la poitrine : elles protègent de la chaleur, et on peut les inverser quand il y a une tache !'));
  L('CU3', [H('Une recette, c’est un programme', 'Comme un robot, tu suis des instructions dans l’ordre. Si tu en inverses deux, tout peut rater !'), H('Le gâteau tout plat', 'Léo a mis son gâteau dans un four froid. Il n’a pas gonflé. Pourquoi ?')], [
    H('Avant de commencer', 'On lit toute la recette. On se lave les mains. On sort et on pèse tous les ingrédients. Le chef appelle cela « la mise en place ».'),
    H('Les mots des recettes', 'Préchauffer : allumer le four à l’avance. Émincer : couper en tranches fines. Laisser reposer : attendre. Une pincée : ce que tiennent deux doigts.'),
    H('À la fin', 'On vérifie la cuisson avec la pointe d’un couteau. Puis on range et on nettoie : cela fait partie de la recette !'),
  ], H('Pour aller plus loin', 'Le plus vieux livre de recettes connu a presque 4 000 ans : il est gravé sur des tablettes d’argile, en Mésopotamie !'));
  L('CU4', [H('Un gâteau pour toute la classe', 'La recette est pour 4 personnes. Vous êtes 8. Que fais-tu ?'), H('Le bol qui triche', 'Tu poses un bol sur la balance : elle affiche déjà 300 g. Comment peser la farine ?')], [
    V('Peser et mesurer', 'Le solide se pèse : grammes et kilogrammes. 1 kg = 1 000 g. Le liquide se mesure : 1 L = 100 cL = 1 000 mL.', () => row(['balance', 'verredoseur'])),
    H('Doubler ou diviser', 'Deux fois plus de monde : on double tout. Moitié moins de monde : on divise tout par 2. Tous les ingrédients changent ensemble.'),
    H('La tare', 'On pose le bol vide, on remet la balance à zéro (c’est la tare), puis on verse. Sans ce bouton, on soustrait le poids du bol.'),
  ], H('Pour aller plus loin', 'Les Américains mesurent la farine avec des tasses, les « cups ». Une cup fait environ 240 mL, soit à peu près 125 g de farine.'));
  L('CU5', [H('Cru, cuit, grillé', 'La même pomme de terre peut être bouillie, frite, rôtie ou en purée. La cuisson change tout !'), H('Chaud devant', 'L’eau ne dépasse jamais 100 °C dans une casserole. Et l’huile ?')], [
    H('Les cuissons', 'À l’eau : dans l’eau qui bout, à 100 °C. À la vapeur : au-dessus. Au four : l’air chaud entoure le plat. Frire : dans l’huile à 180 °C, avec un adulte.'),
    H('Doux ou fort ?', 'Mijoter, c’est cuire longtemps à feu doux. Saisir, c’est cuire vite à feu fort. Au bain-marie, le bol est posé sur l’eau chaude : le chocolat fond sans brûler.'),
    H('Le temps', 'On note l’heure de départ, on ajoute la durée, on met un minuteur. 60 minutes font 1 heure.'),
  ], H('Pour aller plus loin', 'La croûte dorée du pain et l’odeur du steak grillé viennent de la même réaction chimique, décrite par le chimiste français Louis-Camille Maillard en 1912.'));
  L('CU6', [H('Des ennemis invisibles', 'Des milliers de microbes vivent sur nos mains. La plupart sont gentils, mais pas tous. Que faire ?'), H('Le bon réflexe', 'Tu touches un plat brûlant. Tu as dix secondes pour faire le bon geste. Lequel ?')], [
    H('Propre', 'On se lave les mains 30 secondes avec du savon. On lave les fruits et les légumes. On change de planche entre la viande crue et le reste.'),
    H('Au froid', 'Réfrigérateur : 4 °C. Congélateur : −18 °C. On regarde les dates, et on ne recongèle pas un aliment cru décongelé.'),
    H('Sans danger', 'Manches des casseroles vers l’intérieur. Doigts en griffe pour couper. Une brûlure : 10 minutes sous l’eau fraîche. Le feu et les couteaux, c’est avec un adulte.'),
  ], H('Pour aller plus loin', 'Louis Pasteur a montré vers 1860 que ce sont des microbes qui font tourner le lait. En le chauffant un moment, on les détruit : c’est la pasteurisation.'));
  L('CU7', [H('Debout à 3 heures', 'Quand tu dors encore, le boulanger pétrit. Pourquoi si tôt ?'), H('Des trous dans le pain', 'Qui a fait les trous de la mie ?')], [
    V('Quatre ingrédients', 'Farine, eau, sel, levure. En France, la baguette « de tradition » ne contient presque rien d’autre.', () => row(['farine', 'eau', 'sel', 'levure'])),
    H('Le travail', 'On pétrit pour rendre la pâte élastique. On la laisse lever : la levure fait du gaz. On donne la forme, on entaille, on cuit très chaud, vers 250 °C.'),
    V('La boutique', 'Le boulanger vend, compte, rend la monnaie. Dehors la croûte, dedans la mie.', () => row(['pain'], 90)),
  ], H('Pour aller plus loin', 'Le mot « copain » vient du pain ! À l’origine, c’est celui avec qui on partage son pain.'));

  const st = (p, c) => ((p.notions || {})[c] || {}).stars || 0;
  A.specStars = (p, id) => (A.subject(id) ? A.subject(id).notions.reduce((n, x) => n + st(p, x.code), 0) : 0);
  A.BADGES_EXTRA = (A.BADGES_EXTRA || []).concat([{ id: 'diplome-cuisine', name: 'Diplômé en cuisine', desc: '10 étoiles en Cuisine', test: (p) => A.specStars(p, 'cuisine') >= 10 }]);
})(typeof window !== 'undefined' ? window : globalThis);
/* ===================== Les commerces de la ville ===================== */
(function (g) {
  const A = g.A;
  const { K } = A.SP;
  A.SP.add({
    baguette: `<path d="M8 50C4 44 42 6 50 10s-34 46-42 40z" fill="#d79a4e" ${K}/><path d="M18 40l5 4M26 31l5 4M34 23l5 4" fill="none" stroke="#fbe3b8" stroke-width="3.5" stroke-linecap="round"/>`,
    croissant: `<path d="M8 40C6 20 20 10 30 10s24 10 22 30c-2 6-8 4-9 0-1-8-5-14-13-14s-12 6-13 14c-1 4-7 6-9 0z" fill="#e2a04e" ${K}/><path d="M22 12l3 15M38 12l-3 15M11 24l9 8M49 24l-9 8" fill="none" ${K}/>`,
    gateau: `<path d="M10 30h40v20H10z" fill="#f7c6d0" ${K}/><path d="M10 30c0-8 40-8 40 0 0 6-6 8-8 3-2 5-8 5-10 0-2 5-8 5-10 0-3 5-12 3-12-3z" fill="#fff" ${K}/><path d="M30 24V14" ${K}/><circle cx="30" cy="11" r="3" fill="#ffd23f" ${K}/>`,
    tarte: `<path d="M8 30h44l-6 18H14z" fill="#d79a4e" ${K}/><path d="M6 30c4-14 44-14 48 0z" fill="#e5434d" ${K}/><path d="M18 26h.1M30 22h.1M42 26h.1" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
    brioche: `<path d="M14 34h32l-5 18H19z" fill="#c98a52" ${K}/><path d="M10 34c0-12 9-14 12-14 2-10 14-10 16 0 5 0 12 4 12 14z" fill="#e8a94e" ${K}/>`,
  });
  // cols : couleurs du store ; goods : ce que demandent les clients ; starter : offert à l'ouverture
  A.SHOPS = [
    { id: 'boulangerie', spec: 'cuisine', name: 'La boulangerie', job: 'boulanger', sign: 'pain', cols: ['#e0675a', '#fff6e6'], wall: '#f2d3b0', roof: '#b5533c', starter: ['caisseenr', 'fourpain'], goods: [['baguette', 'une baguette'], ['croissant', 'un croissant'], ['gateau', 'un gâteau'], ['tarte', 'une tarte aux fraises'], ['brioche', 'une brioche']] },
    { id: 'garage', spec: 'mecanique', name: 'Le garage', job: 'mécanicien', sign: 'cle', cols: ['#5a8fd6', '#fff6e6'], wall: '#cfdbe6', roof: '#5c6670', starter: ['caisseenr', 'etabli'], goods: [['pneu', 'un pneu neuf'], ['bidonhuile', 'un bidon d’huile'], ['batterie', 'une batterie'], ['ampoule', 'une ampoule de phare'], ['essuieglace', 'des essuie-glaces']] },
    { id: 'quincaillerie', spec: 'bricolage', name: 'La quincaillerie', job: 'quincaillier', sign: 'vis', cols: ['#f2bb33', '#fff6e6'], wall: '#e6dcc2', roof: '#7a5a3a', starter: ['caisseenr', 'rayonvis'], goods: [['marteau', 'un marteau'], ['vis', 'des vis'], ['pinceau', 'un pinceau'], ['tournevis', 'un tournevis'], ['metre', 'un mètre ruban']] },
    { id: 'banque', spec: 'finance', name: 'La banque', job: 'banquier', sign: 'euro', cols: ['#4f9a63', '#fff6e6'], wall: '#e9e4d8', roof: '#4f5d55', starter: ['caisseenr', 'guichet'], goods: [['billet', 'un billet de 10 €'], ['pieces', 'de la monnaie'], ['carte', 'une carte bancaire'], ['livret', 'un livret d’épargne'], ['coffre', 'une place au coffre']] },
  ];
  A.SHOPPRICE = [3000, 6000, 10000, 15000];
  A.DIPLOMA = 10;
  A.shopDef = (id) => A.SHOPS.find((s) => s.id === id);
  A.shopNext = (p) => A.SHOPPRICE[Math.min(A.SHOPPRICE.length - 1, Object.keys(p.shops3d || {}).length)];
  // la beauté d'un commerce, de 1 à 5 cœurs : son mobilier, la variété, la déco ; dix fois le même objet ne compte qu'une fois
  const STEP = [0, 45, 90, 150, 220];
  A.shopScore = (h) => {
    const seen = new Set();
    let n = 0;
    for (const r of h.rooms) {
      if (r.yard) continue;
      for (const o of r.placed) {
        const it = A.item(o.id);
        if (!it || seen.has(it.id)) continue;
        seen.add(it.id);
        n += (it.pro ? 12 : 5) + Math.min(10, it.price / 50);
      }
    }
    const b = h.rooms[0], t = A.roomType(b.type);
    if (b.wall && b.wall !== t.wall) n += 6;
    if (b.floor && b.floor !== t.floor) n += 6;
    return Math.round(n);
  };
  A.shopHearts = (h) => {
    const n = A.shopScore(h);
    return STEP.reduce((k, t, i) => (n >= t ? i + 1 : k), 1);
  };
  A.shopNextAt = (h) => ({ n: A.shopScore(h), at: STEP[A.shopHearts(h)] || null, from: STEP[A.shopHearts(h) - 1] });
  A.shopClients = (k) => [3, 4, 5, 6, 8][k - 1];
  // chaque exercice scolaire réussi amène un groupe de clients ; ils attendent sans limite de temps
  A.shopArrive = (p, base) => {
    if (!(base > 0)) return 0;
    let k = 0;
    for (const s of Object.values(p.shops3d || {})) {
      s.wait = s.wait || [];
      if (s.wait.length >= 6) s.wait[s.wait.length - 1].base += base;
      else s.wait.push({ base });
      k++;
    }
    return k;
  };
  A.newShop = (id) => {
    const d = A.shopDef(id), t = A.roomType('boutique'), h = A.house.newHouse();
    h.rooms = [{ type: 'boutique', placed: [], wall: t.wall, floor: t.floor, g: { lvl: 0, x: 0, z: 0, w: 14, d: 12 } }];
    for (const [k, v] of [['walls', t.wall], ['floors', t.floor]]) if (!h[k].includes(v)) h[k].push(v);
    h.stock = {};
    h.sky = 'jour';
    for (const i of d.starter) h.stock[i] = 1;
    return { house: h, wait: [], served: 0, earned: 0 };
  };
})(typeof window !== 'undefined' ? window : globalThis);
