/* Module Géographie : domaines, notions, cartes à toucher (monde, France, Europe), plan du quartier, générateurs de questions et leçons (premier lot : 10 notions, du CE2 à la 6e). */
(function (g) {
  const A = g.A;
  const { R, pick, shuffle } = A;
  const esc = A.esc;
  const fp = (...p) => p.join('|');

  /* ===================== Domaines, notions, programme complet ===================== */
  const domains = [
    { id: 'R', name: 'Se repérer', color: '--mes' },
    { id: 'F', name: 'La France', color: '--calc' },
    { id: 'M', name: 'L’Europe et le monde', color: '--geo' },
    { id: 'H', name: 'Habiter', color: '--frac' },
  ];
  const notions = [
    { code: 'GR1', domain: 'R', title: 'Se repérer : les points cardinaux', short: 'Points cardinaux', level: 'CE2', prereq: [] },
    { code: 'GR2', domain: 'R', title: 'Lire un plan et une carte : légende et échelle', short: 'Légende et échelle', level: 'CE2', prereq: ['GR1'] },
    { code: 'GM1', domain: 'M', title: 'Les continents et les océans', short: 'Continents et océans', level: 'CE2', prereq: [] },
    { code: 'GF1', domain: 'F', title: 'Le relief et les mers de France', short: 'Montagnes et mers', level: 'CE2', prereq: [] },
    { code: 'GF2', domain: 'F', title: 'Les grands fleuves de France', short: 'Les fleuves', level: 'CE2', prereq: ['GF1'] },
    { code: 'GP1', domain: 'H', title: 'Les paysages : ville, campagne, montagne, littoral', short: 'Les paysages', level: 'CE2', prereq: [] },
    { code: 'GF3', domain: 'F', title: 'Les régions et les grandes villes de France', short: 'Régions et villes', level: 'CM1', prereq: ['GF2'] },
    { code: 'GH1', domain: 'H', title: 'Consommer en France : l’eau et l’énergie', short: 'L’eau et l’énergie', level: 'CM1', prereq: ['GP1'] },
    { code: 'GE1', domain: 'M', title: 'Les pays d’Europe et leurs capitales', short: 'Pays d’Europe', level: 'CM2', prereq: ['GM1'] },
    { code: 'GM2', domain: 'M', title: 'Le monde habité : où vivent les hommes ?', short: 'Le monde habité', level: '6e', prereq: ['GM1'] },
  ];
  // Le reste du programme, du CE2 à la 3e (aperçu sur la carte, débloqué par vagues).
  const upcoming = {
    R: ['Lire un paysage sur une photo', 'Croquis et schémas', 'Latitude et longitude'],
    F: ['Les outre-mer', 'Les aires urbaines', 'Les espaces productifs', 'Aménager le territoire'],
    M: ['L’Union européenne', 'La croissance de la population', 'Les ressources limitées', 'Le changement climatique', 'Les villes du monde', 'Les migrations', 'La mondialisation'],
    H: ['Se loger, travailler, se cultiver', 'Se déplacer', 'Communiquer d’un bout à l’autre du monde', 'Mieux habiter : le développement durable', 'Habiter une métropole', 'Habiter les littoraux', 'Habiter un espace de faible densité'],
  };
  const sub = { id: 'geo', name: 'Géographie', active: true, domains, notions, upcoming, tint: { bg: 'var(--geo)', sh: '#1d6b66' } };
  // Place la géographie avant la « Culture générale » (encore à venir), sinon à la fin.
  if (!A.subject('geo')) {
    const i = A.SUBJECTS.findIndex((s) => s.id === 'culture');
    i >= 0 ? A.SUBJECTS.splice(i, 0, sub) : A.SUBJECTS.push(sub);
  }
  const cult = A.subject('culture');
  if (cult && !cult.active && /monde/.test(cult.note || '')) cult.note = 'Histoire, sciences';

  // Badges de géographie (ajoutés à la liste générale par app.js)
  const starsOf = (p, c) => ((p.notions || {})[c] || {}).stars || 0;
  A.BADGES_EXTRA = (A.BADGES_EXTRA || []).concat([
    { id: 'explorateur', name: 'Explorateur', desc: 'Continents, océans et fleuves de France à 2 étoiles', test: (p) => starsOf(p, 'GM1') >= 2 && starsOf(p, 'GF2') >= 2 },
    { id: 'cartographe', name: 'Cartographe', desc: 'Points cardinaux, légende et échelle à 2 étoiles', test: (p) => starsOf(p, 'GR1') >= 2 && starsOf(p, 'GR2') >= 2 },
    { id: 'voyageur-europe', name: 'Voyageur d’Europe', desc: 'Les pays d’Europe à 2 étoiles', test: (p) => starsOf(p, 'GE1') >= 2 },
  ]);

  /* ===================== Styles des cartes ===================== */
  const CSS = `
.gmap{position:relative;flex:1 1 auto;width:100%;max-width:min(640px,calc((100svh - 250px) * var(--ar,1)));min-width:min(100%,300px);margin:0 auto;border-radius:16px;overflow:hidden;touch-action:manipulation;-webkit-tap-highlight-color:transparent;box-shadow:0 2px 0 var(--line2,#d9cdb8)}
.gmap svg{display:block;width:100%;height:auto}
.gmap .gtap{position:absolute;inset:0;height:100%;z-index:2;pointer-events:none}
.gmap .gtap circle{fill:transparent;pointer-events:all;cursor:pointer}
.gmap.tap [data-c]{cursor:pointer}
.g-sea0{fill:#cfe7f3}.g-sphere{fill:#cfe7f3;stroke:#9cc4d8;stroke-width:1.5}
.g-land{fill:#efe3bf;stroke:#a8946a;stroke-width:.9}
.g-back{fill:#e8e4da;stroke:#bdb6a5;stroke-width:1}
.g-reg{fill:#f3e7c3;stroke:#fff;stroke-width:2.2}
.g-out{fill:none;stroke:#8f7d55;stroke-width:1.6}
.g-ocean{fill:transparent}
.gmap.tap .g-ocean{fill:#b9dcee;stroke:#fff;stroke-width:1.2}
.g-zone{fill:transparent}.g-zone.t{fill:#b3d7ec;stroke:#fff;stroke-width:2;stroke-dasharray:6 5}
.g-mnt{fill:#b07a4f;fill-opacity:.55;stroke:#8a5a35;stroke-width:1.5}
.g-riv{fill:none;stroke:#2a6fd6;stroke-width:4.5;stroke-linecap:round;stroke-linejoin:round}
.g-rhit{fill:none;stroke:transparent;stroke-width:30;stroke-linecap:round;stroke-linejoin:round;pointer-events:stroke}
.g-dot{fill:#1a2b30;stroke:#fff;stroke-width:2.5}
.g-cap{fill:#c0392b;stroke:#fff;stroke-width:2}
.g-lab{font:800 24px Nunito,system-ui,sans-serif;fill:#1a2b30;paint-order:stroke;stroke:#fff;stroke-width:5px;stroke-linejoin:round;pointer-events:none}
.g-lab.s{font-size:21px}.g-lab.xs{font-size:17px;stroke-width:4px}
.g-place rect{fill:#fff;stroke:#7a8b90;stroke-width:2.5}.g-place text{font:800 15px Nunito,system-ui,sans-serif;fill:#1a2b30;pointer-events:none}
.g-place.ref rect{fill:#ffe9a8!important;stroke:#c99700}.g-place.hl rect{fill:#ffd2c4!important;stroke:#ff6b4a}
.gmap .on.g-land,.gmap .on.g-reg,.gmap .on.g-back,.gmap.tap .on.g-ocean,.gmap .on.g-zone.t,.gmap .on.g-mnt{fill:#ffcf4a;fill-opacity:1}
.gmap .on.g-riv{stroke:#ff8a00;stroke-width:9}.gmap .on.g-dot,.gmap .on.g-cap{fill:#ff8a00}.g-place.on rect{fill:#ffcf4a!important;stroke:#c99700}
.gmap .hl.g-land,.gmap .hl.g-reg,.gmap .hl.g-back,.gmap .hl.g-ocean,.gmap .hl.g-zone,.gmap .hl.g-mnt{fill:#ff8a4a;fill-opacity:1}
.gmap .hl.g-riv{stroke:#ff6b1a;stroke-width:9}.gmap .hl.g-dot,.gmap .hl.g-cap{fill:#ff6b1a}
.gmap .good.g-land,.gmap .good.g-reg,.gmap .good.g-back,.gmap .good.g-ocean,.gmap .good.g-zone,.gmap .good.g-mnt,.g-place.good rect{fill:#5fd08a!important;fill-opacity:1}
.gmap .good.g-riv{stroke:#1f9d55;stroke-width:10}.gmap .good.g-dot,.gmap .good.g-cap{fill:#1f9d55}
.qcard:has(.gmap.tap) .inp{display:none}
.g-rule text{font:800 15px Nunito,system-ui,sans-serif;fill:#1a2b30}
`;
  try {
    if (g.document && !g.document.getElementById('geo-css')) {
      const st = g.document.createElement('style');
      st.id = 'geo-css';
      st.textContent = CSS;
      g.document.head.appendChild(st);
    }
  } catch (e) {}

  /* ===================== Noms, articles, indices ===================== */
  const ART = {
    // continents et océans
    Afrique: 'l’Afrique', Asie: 'l’Asie', Europe: 'l’Europe', 'Amérique du Nord': 'l’Amérique du Nord', 'Amérique du Sud': 'l’Amérique du Sud', Océanie: 'l’Océanie', Antarctique: 'l’Antarctique',
    Pacifique: 'l’océan Pacifique', Atlantique: 'l’océan Atlantique', Indien: 'l’océan Indien', Arctique: 'l’océan Arctique', Austral: 'l’océan Austral',
    // relief, mers, fleuves
    Alpes: 'les Alpes', Pyrénées: 'les Pyrénées', 'Massif central': 'le Massif central', Jura: 'le Jura', Vosges: 'les Vosges',
    Manche: 'la Manche', 'Mer du Nord': 'la mer du Nord', 'Océan Atlantique': 'l’océan Atlantique', 'Mer Méditerranée': 'la mer Méditerranée',
    Seine: 'la Seine', Loire: 'la Loire', Garonne: 'la Garonne', Rhône: 'le Rhône', Rhin: 'le Rhin',
    // régions
    Bretagne: 'la Bretagne', Normandie: 'la Normandie', 'Hauts-de-France': 'les Hauts-de-France', 'Île-de-France': 'l’Île-de-France', 'Grand Est': 'le Grand Est', 'Pays de la Loire': 'les Pays de la Loire',
    'Centre-Val de Loire': 'le Centre-Val de Loire', 'Bourgogne-Franche-Comté': 'la Bourgogne-Franche-Comté', 'Nouvelle-Aquitaine': 'la Nouvelle-Aquitaine', Occitanie: 'l’Occitanie',
    'Auvergne-Rhône-Alpes': 'l’Auvergne-Rhône-Alpes', 'Provence-Alpes-Côte d’Azur': 'la Provence-Alpes-Côte d’Azur', Corse: 'la Corse',
    // pays
    France: 'la France', Allemagne: 'l’Allemagne', Espagne: 'l’Espagne', Italie: 'l’Italie', 'Royaume-Uni': 'le Royaume-Uni', Portugal: 'le Portugal', Belgique: 'la Belgique', 'Pays-Bas': 'les Pays-Bas',
    Suisse: 'la Suisse', Pologne: 'la Pologne', Grèce: 'la Grèce', Suède: 'la Suède', Norvège: 'la Norvège', Irlande: 'l’Irlande', Autriche: 'l’Autriche', Danemark: 'le Danemark', Finlande: 'la Finlande',
    Roumanie: 'la Roumanie', Hongrie: 'la Hongrie', Tchéquie: 'la Tchéquie', Ukraine: 'l’Ukraine', Islande: 'l’Islande', Luxembourg: 'le Luxembourg', Croatie: 'la Croatie', Bulgarie: 'la Bulgarie',
  };
  const art = (n) => ART[n] || n;
  const deArt = (n) => art(n).replace(/^le /, 'du ').replace(/^les /, 'des ').replace(/^la /, 'de la ').replace(/^l’/, 'de l’');
  const enArt = (n) => art(n).replace(/^l’/, 'en ').replace(/^la /, 'en ').replace(/^le /, 'dans le ').replace(/^les /, 'dans les ');
  const Art = (n) => art(n).charAt(0).toUpperCase() + art(n).slice(1);
  const NAME = { Pacifique: 'océan Pacifique', Atlantique: 'océan Atlantique', Indien: 'océan Indien', Arctique: 'océan Arctique', Austral: 'océan Austral', 'Mer du Nord': 'mer du Nord', 'Mer Méditerranée': 'mer Méditerranée', 'Océan Atlantique': 'océan Atlantique', Clermont: 'Clermont-Ferrand' };
  const nm = (id) => NAME[id] || id;
  const CLUE = {
    Afrique: 'L’Afrique est au sud de l’Europe, de l’autre côté de la Méditerranée.',
    Asie: 'L’Asie est le plus grand continent, à l’est de l’Europe.',
    Europe: 'L’Europe est le petit continent de la France, au nord de l’Afrique.',
    'Amérique du Nord': 'L’Amérique du Nord est à gauche, en haut : le Canada, les États-Unis, le Mexique.',
    'Amérique du Sud': 'L’Amérique du Sud est à gauche, en bas : elle a la forme d’un cornet de glace.',
    Océanie: 'L’Océanie est en bas à droite : l’Australie et des milliers d’îles.',
    Antarctique: 'L’Antarctique est tout en bas, autour du pôle Sud, couvert de glace.',
    Pacifique: 'Le Pacifique est le plus grand océan : il est des deux côtés de la carte, entre l’Amérique et l’Asie.',
    Atlantique: 'L’Atlantique sépare l’Amérique de l’Europe et de l’Afrique.',
    Indien: 'L’océan Indien est au sud de l’Asie, entre l’Afrique et l’Australie.',
    Arctique: 'L’océan Arctique est tout en haut, autour du pôle Nord.',
    Austral: 'L’océan Austral entoure l’Antarctique, tout en bas.',
    Alpes: 'Les Alpes sont à l’est, à la frontière avec l’Italie et la Suisse.',
    Pyrénées: 'Les Pyrénées forment la frontière avec l’Espagne, au sud-ouest.',
    'Massif central': 'Le Massif central est au centre-sud de la France.',
    Jura: 'Le Jura est à l’est, le long de la Suisse, au nord des Alpes.',
    Vosges: 'Les Vosges sont au nord-est, près de l’Alsace et du Rhin.',
    Manche: 'La Manche est au nord-ouest, entre la France et l’Angleterre.',
    'Mer du Nord': 'La mer du Nord est tout au nord, près de Dunkerque et de la Belgique.',
    'Océan Atlantique': 'L’océan Atlantique borde toute la côte ouest.',
    'Mer Méditerranée': 'La Méditerranée est au sud, de Perpignan à Nice, et entoure la Corse.',
    Seine: 'La Seine traverse Paris et se jette dans la Manche, au Havre.',
    Loire: 'La Loire est le plus long fleuve : elle passe au centre, par Orléans et Tours, et se jette dans l’Atlantique après Nantes.',
    Garonne: 'La Garonne coule au sud-ouest, par Toulouse et Bordeaux.',
    Rhône: 'Le Rhône descend vers le sud par Lyon et Avignon jusqu’à la Méditerranée.',
    Rhin: 'Le Rhin coule au nord-est, le long de la frontière avec l’Allemagne, à Strasbourg.',
    Bretagne: 'La Bretagne est la pointe tout à l’ouest.',
    Normandie: 'La Normandie est au nord-ouest, au bord de la Manche.',
    'Hauts-de-France': 'Les Hauts-de-France sont tout au nord, avec Lille.',
    'Île-de-France': 'L’Île-de-France est la petite région autour de Paris.',
    'Grand Est': 'Le Grand Est est au nord-est, avec Strasbourg et Metz.',
    'Pays de la Loire': 'Les Pays de la Loire sont à l’ouest, juste au sud de la Bretagne, avec Nantes.',
    'Centre-Val de Loire': 'Le Centre-Val de Loire est au sud de Paris, avec Orléans et Tours.',
    'Bourgogne-Franche-Comté': 'La Bourgogne-Franche-Comté est à l’est, avec Dijon, le long de la Suisse.',
    'Nouvelle-Aquitaine': 'La Nouvelle-Aquitaine est la plus grande région, au sud-ouest, avec Bordeaux.',
    Occitanie: 'L’Occitanie est au sud, le long des Pyrénées, avec Toulouse et Montpellier.',
    'Auvergne-Rhône-Alpes': 'L’Auvergne-Rhône-Alpes est au centre-est, avec Lyon et les Alpes.',
    'Provence-Alpes-Côte d’Azur': 'La Provence-Alpes-Côte d’Azur est au sud-est, avec Marseille et Nice.',
    Corse: 'La Corse est l’île dans la Méditerranée.',
    France: 'La France est à l’ouest, entre l’océan Atlantique et la Méditerranée.',
    Allemagne: 'L’Allemagne est au centre de l’Europe, à l’est de la France.',
    Espagne: 'L’Espagne est au sud-ouest, de l’autre côté des Pyrénées.',
    Italie: 'L’Italie a la forme d’une botte, dans la Méditerranée.',
    'Royaume-Uni': 'Le Royaume-Uni est la grande île au nord-ouest, de l’autre côté de la Manche.',
    Portugal: 'Le Portugal est tout à l’ouest, à côté de l’Espagne, au bord de l’Atlantique.',
    Belgique: 'La Belgique est juste au nord de la France.',
    'Pays-Bas': 'Les Pays-Bas sont au nord de la Belgique, au bord de la mer du Nord.',
    Suisse: 'La Suisse est un petit pays de montagnes, à l’est de la France, sans accès à la mer.',
    Pologne: 'La Pologne est à l’est de l’Allemagne.',
    Grèce: 'La Grèce est tout au sud-est, avec beaucoup d’îles.',
    Suède: 'La Suède est au nord, entre la Norvège et la Finlande.',
    Norvège: 'La Norvège est tout au nord-ouest, le long de l’océan.',
    Irlande: 'L’Irlande est l’île à l’ouest du Royaume-Uni.',
    Autriche: 'L’Autriche est au centre, à l’est de la Suisse.',
    Danemark: 'Le Danemark est la petite presqu’île au nord de l’Allemagne.',
    Finlande: 'La Finlande est tout au nord-est, à côté de la Suède.',
    Roumanie: 'La Roumanie est à l’est, au bord de la mer Noire.',
    Hongrie: 'La Hongrie est au centre-est, au sud de la Slovaquie.',
    Tchéquie: 'La Tchéquie est au centre, entre l’Allemagne et la Pologne.',
    Ukraine: 'L’Ukraine est le grand pays tout à l’est.',
    Islande: 'L’Islande est l’île tout au nord-ouest, au milieu de l’Atlantique.',
    Luxembourg: 'Le Luxembourg est tout petit, entre la France, la Belgique et l’Allemagne.',
    Croatie: 'La Croatie est au bord de l’Adriatique, en face de l’Italie.',
    Bulgarie: 'La Bulgarie est au sud-est, au bord de la mer Noire.',
  };

  /* ===================== Dessin des cartes ===================== */
  const M = () => A.GEO_MAPS;
  const lab = (id, p, size, dy = 0) => `<text class="g-lab${size ? ' ' + size : ''}" x="${p[0]}" y="${p[1] + dy}" text-anchor="middle">${esc(nm(id))}</text>`;
  // o.layer : couche à toucher ; o.tap : identifiants dans l'ordre des choix ; o.hl : élément surligné ; o.labels : true ou liste d'identifiants à nommer
  function mapHTML(kind, o = {}) {
    const m = M()[kind];
    const [W, H] = m.vb;
    const tap = o.tap || [];
    const dc = (id) => (tap.indexOf(id) >= 0 ? ` data-c="${tap.indexOf(id)}"` : '');
    const cl = (base, id, t) => `${base}${t ? ' t' : ''}${o.hl === id ? ' hl' : ''}`;
    const wantLab = (id) => o.labels === true || (Array.isArray(o.labels) && o.labels.includes(id));
    let base = '',
      marks = '',
      labs = '';
    const mark = (id, pts, r) => {
      if (tap.indexOf(id) < 0) return;
      for (const p of pts) marks += `<circle cx="${p[0]}" cy="${p[1]}" r="${r}"${dc(id)}/>`;
    };
    if (kind === 'monde') {
      base += `<path class="g-sphere" d="${m.sphere}"/>`;
      const oc = o.layer === 'oceans';
      for (const x of m.oceans) {
        base += `<path class="${cl('g-ocean', x.id)}" d="${x.d}"${oc ? dc(x.id) : ''}/>`;
        if (oc) mark(x.id, x.m, 26);
        if (wantLab(x.id)) labs += lab(x.id, x.m[0], 's');
      }
      for (const x of m.conts) {
        base += `<path class="${cl('g-land', x.id)}" d="${x.d}"${o.layer === 'conts' ? dc(x.id) : ''}/>`;
        if (o.layer === 'conts') mark(x.id, [x.m], 24);
        if (wantLab(x.id)) labs += lab(x.id, x.m, 's');
      }
    } else if (kind === 'france') {
      base += `<rect class="g-sea0" width="${W}" height="${H}"/><path class="g-back" d="${m.neigh}"/>`;
      for (const x of m.seas) {
        const t = o.layer === 'seas';
        base += `<path class="${cl('g-zone', x.id, t)}" d="${x.d}"${t ? dc(x.id) : ''}/>`;
        if (t) mark(x.id, [x.m], 24);
        if (wantLab(x.id)) labs += lab(x.id, x.m, 's');
      }
      for (const x of m.regions) {
        base += `<path class="${cl('g-reg', x.id)}" d="${x.d}"${o.layer === 'regions' ? dc(x.id) : ''}/>`;
        if (o.layer === 'regions') mark(x.id, [x.m], x.id === 'Île-de-France' ? 16 : 22);
        if (wantLab(x.id)) labs += lab(x.id, x.m, 'xs');
      }
      base += `<path class="g-out" d="${m.outline}"/>`;
      if (o.layer === 'mounts' || o.mounts)
        for (const x of m.mounts) {
          base += `<path class="${cl('g-mnt', x.id)}" d="${x.d}"${o.layer === 'mounts' ? dc(x.id) : ''}/>`;
          if (o.layer === 'mounts') mark(x.id, [x.m], 22);
          if (wantLab(x.id)) labs += lab(x.id, x.m, 's', -14);
        }
      if (o.layer === 'rivers' || o.rivers)
        for (const x of m.rivers) {
          const t = o.layer === 'rivers';
          if (t) base += `<path class="g-rhit" d="${x.d}"${dc(x.id)}/>`;
          base += `<path class="${cl('g-riv', x.id)}" d="${x.d}"${t ? dc(x.id) : ''}/>`;
          if (t) mark(x.id, [x.m], 22);
          if (wantLab(x.id)) labs += lab(x.id, x.m, 's', -12);
        }
      for (const c of o.cities || []) {
        const p = m.cities[c];
        const t = o.layer === 'cities';
        base += `<circle class="${cl('g-dot', c)}" cx="${p[0]}" cy="${p[1]}" r="${t ? 10 : 7}"${t ? dc(c) : ''}/>`;
        if (t) mark(c, [p], 22);
        if (!t || wantLab(c)) labs += lab(c, p, 'xs', -13);
      }
      if (o.scale) {
        const x0 = 30,
          y0 = H - 40,
          w = m.px100;
        base += `<g class="g-rule"><rect x="${x0 - 10}" y="${y0 - 30}" width="${2 * w + 90}" height="52" rx="10" fill="#fff" opacity=".9"/><rect x="${x0}" y="${y0}" width="${w}" height="9" fill="#1a2b30"/><rect x="${x0 + w}" y="${y0}" width="${w}" height="9" fill="#fff" stroke="#1a2b30" stroke-width="2"/><text x="${x0}" y="${y0 - 8}">0</text><text x="${x0 + w}" y="${y0 - 8}" text-anchor="middle">100</text><text x="${x0 + 2 * w}" y="${y0 - 8}" text-anchor="middle">200 km</text></g>`;
      }
    } else if (kind === 'europe') {
      base += `<rect class="g-sea0" width="${W}" height="${H}"/><path class="g-back" d="${m.back}"/>`;
      for (const x of m.countries) {
        base += `<path class="${cl('g-reg', x.id)}" d="${x.d}"${o.layer === 'countries' ? dc(x.id) : ''}/>`;
        if (o.layer === 'countries') mark(x.id, [x.m], ['Luxembourg', 'Belgique', 'Pays-Bas', 'Suisse'].includes(x.id) ? 9 : 16);
      }
      for (const x of m.countries) {
        if (o.caps && o.caps.includes(x.cap)) {
          const t = o.layer === 'caps';
          base += `<rect class="${cl('g-cap', x.cap)}" x="${x.cp[0] - 7}" y="${x.cp[1] - 7}" width="14" height="14"${t ? dc(x.cap) : ''}/>`;
          if (t) mark(x.cap, [x.cp], 16);
          if (!t || wantLab(x.cap)) labs += lab(x.cap, x.cp, 'xs', -12);
        }
        if (wantLab(x.id)) labs += lab(x.id, x.m, 'xs', 5);
      }
    }
    return `<div class="gmap${tap.length ? ' tap' : ''}" style="--ar:${(W / H).toFixed(3)}"><svg class="gtap" viewBox="0 0 ${W} ${H}" aria-hidden="true">${marks}</svg><svg class="gbase" viewBox="0 0 ${W} ${H}" role="img" aria-label="carte">${base}${labs}</svg></div>`;
  }
  A.geoMap = mapHTML;
  const items = (kind, layer) => {
    const m = M()[kind];
    if (layer === 'cities') return Object.keys(m.cities);
    if (layer === 'caps') return m.countries.map((x) => x.cap);
    return m[{ conts: 'conts', oceans: 'oceans', regions: 'regions', rivers: 'rivers', mounts: 'mounts', seas: 'seas', countries: 'countries' }[layer]].map((x) => x.id);
  };

  /* ===================== Fabriques de questions ===================== */
  const markGood = (i) =>
    setTimeout(() => {
      try {
        g.document.querySelectorAll(`.gmap [data-c="${i}"]`).forEach((e) => e.classList.add('good'));
      } catch (e) {}
    }, 0);
  // « Touche … sur la carte » : choix cachés, on répond en touchant la carte
  function tapQ(code, kind, layer, ids, ans, text, o = {}) {
    const choices = ids.map(nm);
    const answer = ids.indexOf(ans);
    const mo = { ...(o.map || {}), layer, tap: ids };
    const q = {
      form: 'qcm',
      fp: fp(code, 'tap', layer, ans, o.tag || ''),
      text: text || `Touche ${art(ans)} sur la carte.`,
      choices,
      answer,
      answerText: nm(ans),
      visual: mapHTML(kind, mo),
      exHTML: mapHTML(kind, { ...(o.map || {}), layer: o.exLayer || '', hl: ans, labels: [ans] }),
      hint: o.hint || CLUE[ans],
      solution: o.solution || CLUE[ans] || '',
    };
    q.diagnose = (r) => (r === null || r === undefined || r === answer ? null : { key: 'tap-' + ans, msg: `Ça, c’est ${art(ids[r])}. ${o.hint || CLUE[ans] || ''}` });
    q.fbHTML = (r, final) => {
      if (final) {
        markGood(answer);
        return `<p><b>La bonne réponse : ${esc(nm(ans))}</b> (en vert sur la carte).</p><p>${esc(q.solution)}</p>`;
      }
      const e = q.diagnose(r);
      return `<p class="hint"><b>Indice :</b> ${esc(e ? e.msg : q.hint)}</p>`;
    };
    return q;
  }
  // « Comment s'appelle … en orange ? » : carte surlignée, choix écrits
  function nameQ(code, kind, layer, pool, ans, text, o = {}) {
    const others = shuffle(pool.filter((x) => x !== ans)).slice(0, (o.n || 4) - 1);
    const ids = shuffle([ans, ...others]);
    const map = { ...(o.map || {}), hl: ans };
    if (layer === 'rivers') map.rivers = true;
    if (layer === 'mounts') map.mounts = true;
    return {
      form: 'qcm',
      fp: fp(code, 'name', layer, ans),
      text,
      choices: ids.map(nm),
      answer: ids.indexOf(ans),
      visual: mapHTML(kind, map),
      hint: o.hint || 'Regarde où se trouve la partie en orange : au nord, au sud, à l’est ou à l’ouest ?',
      solution: CLUE[ans] || '',
      diagnose: () => ({ key: 'nom-' + ans, msg: (o.hint || 'Regarde bien où se trouve la partie en orange.') }),
    };
  }
  // Question de connaissance à choix : [question, bonne réponse, [mauvaises], explication, indice]
  function factQ(code, tag, f, o = {}) {
    const [text, good, bad, sol, hint] = f;
    const choices = shuffle([good, ...shuffle(bad).slice(0, (o.n || 4) - 1)]);
    return { form: 'qcm', fp: fp(code, tag, text), text, choices, answer: choices.indexOf(good), solution: sol || '', hint: hint || 'Élimine d’abord les réponses impossibles, puis repense à la leçon.', visual: o.visual };
  }
  const pickFact = (code, tag, bank, o = {}) => {
    const i = R(0, bank.length - 1);
    return factQ(code, tag + i, bank[i], o);
  };
  const numQ = (code, tag, text, answer, unit, sol, hint, o = {}) => ({ form: 'num', fp: fp(code, tag, text), text, answer, unit, solution: sol, hint, visual: o.visual, diagnose: o.diagnose });

  /* ===================== GR1 : points cardinaux ===================== */
  const PLACES = [
    ['École', '#ffe2b8'], ['Mairie', '#d7e6ff'], ['Boulangerie', '#ffd9c7'], ['Parc', '#c9efc9'], ['Piscine', '#c4e8f5'], ['Gare', '#e5d9f5'],
    ['Église', '#efe6d2'], ['Stade', '#d4f0d0'], ['Poste', '#fff2a8'], ['Bibliothèque', '#f5d6e6'], ['Marché', '#ffe7c2'], ['Pharmacie', '#d2f2e6'],
  ];
  const DIRS = ['nord', 'nord-est', 'est', 'sud-est', 'sud', 'sud-ouest', 'ouest', 'nord-ouest'];
  const DIR_ART = (d) => (/^[eo]/.test(d) ? 'à l’' + d : 'au ' + d);
  // direction de b vue depuis a ; rot = angle (degrés, sens des aiguilles) de la flèche du nord sur le dessin
  function dirOf(a, b, rot = 0, strict = true) {
    const dx = b.c - a.c,
      dy = b.r - a.r;
    const t = (rot * Math.PI) / 180;
    const n = Math.round(dx * Math.sin(t) - dy * Math.cos(t)),
      e = Math.round(dx * Math.cos(t) + dy * Math.sin(t));
    if (!n && !e) return null;
    if (strict && n && e && Math.abs(n) !== Math.abs(e)) return null;
    if (!strict && n && e && (Math.abs(n) > 2 * Math.abs(e) || Math.abs(e) > 2 * Math.abs(n))) return null;
    const ns = n > 0 ? 'nord' : n < 0 ? 'sud' : '',
      ew = e > 0 ? 'est' : e < 0 ? 'ouest' : '';
    return ns && ew ? ns + '-' + ew : ns || ew;
  }
  function town(nPlaces) {
    const cells = shuffle(Array.from({ length: 25 }, (_, i) => i)).slice(0, nPlaces);
    return shuffle(PLACES)
      .slice(0, nPlaces)
      .map((p, i) => ({ name: p[0], col: p[1], r: Math.floor(cells[i] / 5), c: cells[i] % 5 }));
  }
  function townSVG(pl, o = {}) {
    const S = 92,
      X0 = 16,
      Y0 = 16,
      rot = o.rot || 0;
    let s = `<rect fill="#e7f2dd" width="640" height="${5 * S + 32}"/>`;
    for (let i = 0; i <= 5; i++) {
      s += `<line x1="${X0 + i * S}" y1="${Y0}" x2="${X0 + i * S}" y2="${Y0 + 5 * S}" stroke="#cfd8c4" stroke-width="10"/><line x1="${X0}" y1="${Y0 + i * S}" x2="${X0 + 5 * S}" y2="${Y0 + i * S}" stroke="#cfd8c4" stroke-width="10"/>`;
    }
    pl.forEach((p) => {
      const t = o.tap ? o.tap.indexOf(p.name) : -1;
      const cls = `g-place${o.ref === p.name ? ' ref' : ''}${o.hl === p.name ? ' hl' : ''}`;
      const fs = p.name.length > 9 ? 12.5 : 15;
      s += `<g class="${cls}"${t >= 0 ? ` data-c="${t}"` : ''}><rect x="${X0 + p.c * S + 9}" y="${Y0 + p.r * S + 20}" width="${S - 18}" height="${S - 40}" rx="9" style="fill:${o.ref === p.name || o.hl === p.name ? '' : p.col}"/><text x="${X0 + p.c * S + S / 2}" y="${Y0 + p.r * S + S / 2 + 5}" text-anchor="middle" style="font-size:${fs}px">${esc(p.name)}</text></g>`;
    });
    // rose des vents
    const cx = 565,
      cy = 90;
    s += `<g transform="rotate(${rot} ${cx} ${cy})"><circle cx="${cx}" cy="${cy}" r="58" fill="#fff" stroke="#7a8b90" stroke-width="2"/><path d="M${cx} ${cy - 50}L${cx + 11} ${cy}L${cx} ${cy + 50}L${cx - 11} ${cy}Z" fill="#9aa8ac"/><path d="M${cx} ${cy - 50}L${cx + 11} ${cy}L${cx - 11} ${cy}Z" fill="#d9534f"/><path d="M${cx - 50} ${cy}L${cx} ${cy - 9}L${cx + 50} ${cy}L${cx} ${cy + 9}Z" fill="#c3ccce"/>`;
    for (const [l, dx, dy] of [['N', 0, -70], ['E', 70, 0], ['S', 0, 70], ['O', -70, 0]])
      s += `<text x="${cx + dx}" y="${cy + dy + 7}" text-anchor="middle" transform="rotate(${-rot} ${cx + dx} ${cy + dy})" style="font:800 20px Nunito,system-ui,sans-serif;fill:${l === 'N' ? '#d9534f' : '#1a2b30'}">${l}</text>`;
    s += '</g>';
    return `<div class="gmap${o.tap ? ' tap' : ''}" style="--ar:${(640 / (5 * S + 32)).toFixed(3)}"><svg class="gbase" viewBox="0 0 640 ${5 * S + 32}" role="img" aria-label="plan du quartier">${s}</svg></div>`;
  }
  const GR1_FACTS = [
    ['Le soleil se lève à…', 'l’est', ['l’ouest', 'le nord', 'le sud'], 'Le soleil se lève à l’est et se couche à l’ouest. À midi, en France, il est au sud.'],
    ['Le soleil se couche à…', 'l’ouest', ['l’est', 'le nord', 'le sud'], 'Le soleil se couche à l’ouest : « le soir, à l’ouest ».'],
    ['Sur une carte, le nord est presque toujours…', 'en haut', ['en bas', 'à droite', 'à gauche'], 'Par habitude, on dessine les cartes avec le nord en haut. Une flèche ou une rose des vents le rappelle.'],
    ['Sur une carte avec le nord en haut, l’est est…', 'à droite', ['à gauche', 'en bas', 'en haut'], 'Nord en haut, sud en bas, est à droite, ouest à gauche. Une astuce : « O » comme « Où est la gauche ? ».'],
    ['Quel est le contraire du nord-est ?', 'le sud-ouest', ['le nord-ouest', 'le sud-est', 'le sud'], 'Pour trouver le contraire, on inverse les deux : nord devient sud, est devient ouest.'],
    ['Quel est le contraire du sud-est ?', 'le nord-ouest', ['le nord-est', 'le sud-ouest', 'l’ouest'], 'Sud devient nord, est devient ouest : nord-ouest.'],
    ['Quel objet indique toujours le nord ?', 'la boussole', ['la montre', 'la règle', 'le thermomètre'], 'L’aiguille aimantée de la boussole pointe toujours vers le nord.'],
    ['Entre le nord et l’est, on trouve…', 'le nord-est', ['le sud-ouest', 'le nord-ouest', 'le sud-est'], 'Les directions intermédiaires se forment avec les deux voisines : nord + est = nord-est.'],
    ['À midi, en France, le soleil est…', 'au sud', ['au nord', 'à l’est', 'à l’ouest'], 'En France, à midi, le soleil est au sud : ton ombre pointe alors vers le nord.'],
    ['Comment s’appelle le dessin qui montre les points cardinaux ?', 'la rose des vents', ['la légende', 'l’échelle', 'le plan'], 'La rose des vents montre le nord, le sud, l’est et l’ouest, et souvent les directions intermédiaires.'],
  ];
  function gr1Dir(tier, rot = 0) {
    for (let k = 0; k < 200; k++) {
      const pl = town(6);
      const [a, b] = shuffle(pl);
      const d = dirOf(a, b, rot, tier < 3 || rot !== 0);
      if (!d) continue;
      if (tier === 1 && d.includes('-')) continue;
      if (tier >= 2 && !d.includes('-') && A.chance(0.6)) continue;
      const opts = tier === 1 ? ['nord', 'sud', 'est', 'ouest'] : shuffle(DIRS.filter((x) => x !== d)).slice(0, 3).concat(d);
      const choices = tier === 1 ? opts : shuffle(opts);
      const text = `${cap(lieu(b.name))} est dans quelle direction par rapport ${aux(a.name)} ?`;
      return {
        form: 'qcm',
        fp: fp('GR1', 'dir', rot, pl.map((p) => p.name + p.r + p.c).join(','), a.name, b.name),
        text: rot ? 'Attention, regarde bien la rose des vents ! ' + text : text,
        choices,
        answer: choices.indexOf(d),
        visual: townSVG(pl, { ref: a.name, hl: b.name, rot }),
        exHTML: townSVG(pl, { ref: a.name, hl: b.name, rot }),
        answerText: d,
        hint: rot ? 'La flèche rouge du nord ne pointe pas vers le haut : tourne la tête (ou la tablette) pour la mettre en haut, puis cherche.' : `Mets ton doigt sur ${lieu(a.name)} (en jaune), puis regarde où est ${lieu(b.name)} (en rose) : plus haut, c’est le nord ; à droite, c’est l’est.`,
        solution: `${cap(lieu(b.name))} est ${DIR_ART(d)} ${de(a.name)}.`,
      };
    }
  }
  const DET = { École: 'l’', Église: 'l’' };
  ['Boulangerie', 'Gare', 'Poste', 'Bibliothèque', 'Pharmacie', 'Piscine', 'Mairie'].forEach((n) => (DET[n] = 'la '));
  ['Parc', 'Stade', 'Marché'].forEach((n) => (DET[n] = 'le '));
  const lieu = (n) => DET[n] + n.toLowerCase();
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const de = (n) => (DET[n] === 'le ' ? 'du ' + n.toLowerCase() : 'de ' + lieu(n));
  const aux = (n) => (DET[n] === 'le ' ? 'au ' + n.toLowerCase() : 'à ' + lieu(n));
  function gr1Tap(tier) {
    for (let k = 0; k < 300; k++) {
      const pl = town(tier === 1 ? 5 : 7);
      const a = pick(pl);
      const want = pick(tier === 1 ? ['nord', 'sud', 'est', 'ouest'] : DIRS);
      const hits = pl.filter((b) => b !== a && dirOf(a, b) === want);
      if (hits.length !== 1) continue;
      const b = hits[0];
      const ids = pl.map((p) => p.name);
      const q = {
        form: 'qcm',
        fp: fp('GR1', 'tap', pl.map((p) => p.name + p.r + p.c).join(','), a.name, want),
        text: `Touche le lieu qui se trouve ${DIR_ART(want)} ${de(a.name)}.`,
        choices: ids,
        answer: ids.indexOf(b.name),
        answerText: b.name,
        visual: townSVG(pl, { ref: a.name, tap: ids }),
        exHTML: townSVG(pl, { ref: a.name, hl: b.name }),
        hint: `Pars ${de(a.name)} (en jaune). Regarde la rose des vents : le nord est en haut, l’est à droite.`,
        solution: `${cap(lieu(b.name))} est ${DIR_ART(want)} ${de(a.name)}.`,
      };
      q.fbHTML = (r, final) => (final ? (markGood(q.answer), `<p><b>La bonne réponse : ${esc(b.name)}</b> (en vert).</p><p>${esc(q.solution)}</p>`) : `<p class="hint"><b>Indice :</b> ${esc(q.hint)}</p>`);
      q.diagnose = (r) => (r == null || r === q.answer ? null : { key: 'dir-' + want, msg: `${cap(lieu(ids[r]))} est ${dirOf(a, pl[r]) ? DIR_ART(dirOf(a, pl[r], 0, false) || dirOf(a, pl[r])) : 'ailleurs'}. ${q.hint}` });
      return q;
    }
  }
  A.GEN.GR1 = {
    main(tier) {
      const r = Math.random();
      if (r < 0.2) return pickFact('GR1', 'f', tier === 1 ? GR1_FACTS.slice(0, 6) : GR1_FACTS);
      if (r < 0.55) return gr1Tap(tier);
      return gr1Dir(tier);
    },
    defi() {
      return A.chance(0.7) ? gr1Dir(2, pick([90, 180, -90])) : pickFact('GR1', 'f', GR1_FACTS.slice(4));
    },
  };

  /* ===================== GR2 : légende et échelle ===================== */
  const LEG = [
    ['la forêt', '<rect x="0" y="-11" width="34" height="22" rx="4" fill="#5fb36a"/><circle cx="9" cy="0" r="5" fill="#2f7a3b"/><circle cx="23" cy="-3" r="5" fill="#2f7a3b"/>'],
    ['la rivière', '<path d="M0 0 C8 -10 16 10 34 0" stroke="#2a6fd6" stroke-width="5" fill="none"/>'],
    ['l’autoroute', '<line x1="0" y1="0" x2="34" y2="0" stroke="#d9534f" stroke-width="7"/><line x1="0" y1="0" x2="34" y2="0" stroke="#ffd34a" stroke-width="2"/>'],
    ['la voie ferrée', '<line x1="0" y1="0" x2="34" y2="0" stroke="#1a2b30" stroke-width="5"/><line x1="0" y1="0" x2="34" y2="0" stroke="#fff" stroke-width="3" stroke-dasharray="5 4"/>'],
    ['la ville', '<rect x="9" y="-8" width="16" height="16" fill="#1a2b30"/>'],
    ['le lac', '<ellipse cx="17" cy="0" rx="16" ry="10" fill="#7fbfe8" stroke="#2a6fd6" stroke-width="2"/>'],
    ['le sommet', '<path d="M2 10 L17 -11 L32 10 Z" fill="#b07a4f"/>'],
    ['l’aéroport', '<circle cx="17" cy="0" r="11" fill="#5a6b7a"/><path d="M17 -8 L19 -1 L26 2 L19 2 L18 7 L16 7 L15 2 L8 2 L15 -1 Z" fill="#fff"/>'],
  ];
  function legendSVG(sel) {
    const L = ['A', 'B', 'C', 'D', 'E'];
    let s = '';
    sel.forEach((k, i) => {
      s += `<g transform="translate(${20 + (i % 3) * 200} ${36 + Math.floor(i / 3) * 56})"><text x="0" y="7" style="font:800 22px Nunito,system-ui,sans-serif;fill:#1a2b30">${L[i]}</text><g transform="translate(34 0) scale(1.3)">${LEG[k][1]}</g></g>`;
    });
    return `<div class="gmap"><svg viewBox="0 0 620 ${sel.length > 3 ? 130 : 74}" role="img" aria-label="légende">${`<rect width="620" height="${sel.length > 3 ? 130 : 74}" fill="#fff"/>`}${s}</svg></div>`;
  }
  function legendQ(tier) {
    const sel = shuffle(Array.from({ length: LEG.length }, (_, i) => i)).slice(0, tier === 1 ? 3 : 5);
    const k = pick(sel);
    const choices = ['A', 'B', 'C', 'D', 'E'].slice(0, sel.length);
    return { form: 'qcm', fp: fp('GR2', 'leg', sel.join(), k), text: `Dans cette légende, quelle lettre montre ${LEG[k][0]} ?`, choices, answer: sel.indexOf(k), visual: legendSVG(sel), hint: 'Imagine la chose en vrai : de quelle couleur est-elle ? quelle forme a-t-elle ?', solution: `La légende explique les symboles de la carte : ici, ${LEG[k][0]} est le symbole ${choices[sel.indexOf(k)]}.` };
  }
  function ruleSVG(n, k, unit) {
    const w = 60;
    let s = `<rect width="${n * w + 120}" height="110" fill="#fff"/><circle cx="40" cy="30" r="9" fill="#1a2b30"/><circle cx="${40 + n * w}" cy="30" r="9" fill="#1a2b30"/><text x="40" y="16" text-anchor="middle">A</text><text x="${40 + n * w}" y="16" text-anchor="middle">B</text><line x1="40" y1="30" x2="${40 + n * w}" y2="30" stroke="#ff6b4a" stroke-width="3" stroke-dasharray="6 5"/>`;
    s += `<rect x="30" y="52" width="${n * w + 20}" height="40" rx="4" fill="#ffe9a8" stroke="#c99700"/>`;
    for (let i = 0; i <= n; i++) s += `<line x1="${40 + i * w}" y1="52" x2="${40 + i * w}" y2="68" stroke="#1a2b30" stroke-width="2"/><text x="${40 + i * w}" y="86" text-anchor="middle">${i}</text>`;
    s += `<text x="${n * w + 70}" y="86">cm</text>`;
    return `<div class="gmap"><svg class="g-rule" viewBox="0 0 ${n * w + 120} 110" role="img" aria-label="règle de ${n} centimètres">${s}</svg></div>`;
  }
  const kmTxt = (v) => String(v).replace('.', ',');
  function scaleQ(tier) {
    if (tier === 1 || (tier === 2 && A.chance(0.5))) {
      const k = tier === 1 ? pick([1, 2, 5, 10]) : pick([10, 20, 25, 50, 100]);
      const n = R(2, tier === 1 ? 6 : 8);
      return numQ('GR2', 'ech1', `Sur cette carte, 1 cm représente ${k} km en vrai. Les villes A et B sont à ${n} cm l’une de l’autre. Quelle est la vraie distance ?`, n * k, 'km', `${n} cm × ${k} km = ${n * k} km. Chaque centimètre de la carte vaut ${k} km.`, `Chaque centimètre vaut ${k} km. Compte de ${k} en ${k}, ${n} fois.`, {
        visual: ruleSVG(n, k),
        diagnose: (r) => (A.num(r) === n ? { key: 'ech-cm', msg: `${n}, c’est la distance sur la carte. En vrai, chaque centimètre vaut ${k} km : il faut multiplier.` } : A.num(r) === n + k ? { key: 'ech-add', msg: 'Il ne faut pas ajouter, mais multiplier : chaque centimètre vaut le même nombre de kilomètres.' } : null),
      });
    }
    if (tier === 2) {
      const k = pick([5, 10, 20, 50]);
      const n = R(2, 9);
      return numQ('GR2', 'ech2', `Sur une carte, 1 cm représente ${k} km. Deux villes sont à ${n * k} km l’une de l’autre en vrai. Combien de centimètres les séparent sur la carte ?`, n, 'cm', `${n * k} km ÷ ${k} km = ${n} cm.`, `Cherche combien de fois ${k} km tient dans ${n * k} km.`, {
        diagnose: (r) => (A.num(r) === n * k * k ? { key: 'ech-inv', msg: 'Ici, on cherche la distance sur la carte : elle est plus petite. Il faut diviser.' } : null),
      });
    }
    // palier 3 : échelles numériques
    const [den, per, u] = pick([[100000, 1, 'km'], [25000, 250, 'm'], [50000, 500, 'm'], [1000000, 10, 'km'], [10000, 100, 'm']]);
    const n = R(2, 8);
    const denTxt = den.toLocaleString('fr-FR').replace(/\s/g, ' ');
    return numQ('GR2', 'ech3', `Sur une carte à l’échelle 1/${denTxt}, deux points sont à ${n} cm. Quelle est la vraie distance, en ${u === 'km' ? 'kilomètres' : 'mètres'} ?`, n * per, u, `1/${denTxt} veut dire : 1 cm sur la carte = ${denTxt} cm en vrai = ${per} ${u}. Donc ${n} cm = ${n * per} ${u}.`, `1/${denTxt} : 1 cm sur la carte vaut ${denTxt} cm en vrai. Convertis d’abord en ${u === 'km' ? 'kilomètres (100 000 cm = 1 km)' : 'mètres (100 cm = 1 m)'}.`);
  }
  function distQ() {
    const F = M().france;
    const C = Object.keys(F.cities).filter((c) => c !== 'Ajaccio');
    for (let k = 0; k < 50; k++) {
      const [a, b] = shuffle(C);
      const [x1, y1] = F.cities[a],
        [x2, y2] = F.cities[b];
      const km = (Math.hypot(x2 - x1, y2 - y1) / F.px100) * 100;
      if (km < 250 || km > 900) continue;
      const good = Math.round(km / 100) * 100;
      const choices = shuffle([good, good - 200, good + 200, good * 2].filter((v, i, s) => v > 0 && s.indexOf(v) === i)).map((v) => v + ' km');
      return {
        form: 'qcm',
        fp: fp('GR2', 'dist', a, b),
        text: `Avec l’échelle, estime la distance à vol d’oiseau entre ${nm(a)} et ${nm(b)}.`,
        choices,
        answer: choices.indexOf(good + ' km'),
        visual: mapHTML('france', { cities: [a, b], scale: true }),
        hint: 'Le segment noir de l’échelle mesure 100 km. Compte combien de fois il tient entre les deux villes (tu peux utiliser tes doigts).',
        solution: `L’échelle tient environ ${Math.round(km / 100)} fois entre les deux villes : environ ${good} km à vol d’oiseau. Par la route, c’est un peu plus.`,
      };
    }
  }
  const GR2_FACTS = [
    ['À quoi sert la légende d’une carte ?', 'à expliquer les couleurs et les symboles', ['à donner le nom de l’auteur', 'à montrer le nord', 'à mesurer les distances'], 'La légende est le « dictionnaire » de la carte : elle explique chaque couleur et chaque symbole.'],
    ['À quoi sert l’échelle d’une carte ?', 'à calculer les vraies distances', ['à montrer le nord', 'à expliquer les couleurs', 'à donner le titre'], 'L’échelle dit combien vaut 1 cm de la carte en vrai, pour calculer les distances.'],
    ['Un plan de quartier, c’est un dessin vu…', 'du dessus', ['de côté', 'de dessous', 'de loin, en perspective'], 'Un plan ou une carte montre les lieux vus du dessus, comme un oiseau ou un satellite.'],
    ['Sur les cartes, de quelle couleur est souvent l’eau ?', 'bleu', ['vert', 'rouge', 'jaune'], 'Par convention, l’eau est en bleu, les forêts en vert, les montagnes en marron.'],
    ['Sur une carte du relief, les hautes montagnes sont souvent en…', 'marron', ['bleu', 'vert clair', 'rose'], 'Plus c’est haut, plus c’est foncé : vert pour les plaines, jaune puis marron pour les montagnes.'],
    ['Quel document montre la plus petite surface, avec le plus de détails ?', 'le plan de mon quartier', ['la carte de France', 'la carte du monde', 'la carte de l’Europe'], 'Plus l’espace représenté est petit, plus on peut montrer de détails : rues, maisons, écoles.'],
    ['On veut trouver une rue précise dans une ville. On prend…', 'un plan de la ville', ['une carte du monde', 'un globe', 'une carte de l’Europe'], 'Le plan de ville montre chaque rue, avec un index pour les retrouver.'],
    ['Un globe terrestre, c’est…', 'une maquette de la Terre en forme de boule', ['une carte plate du monde', 'une photo prise d’avion', 'un plan de ville'], 'Le globe est la représentation la plus fidèle : la Terre est ronde. Les cartes, elles, l’aplatissent.'],
  ];
  A.GEN.GR2 = {
    main(tier) {
      const r = Math.random();
      if (tier === 3 && r < 0.3) return distQ();
      if (r < 0.25) return legendQ(tier);
      if (r < 0.45) return pickFact('GR2', 'f', GR2_FACTS);
      return scaleQ(tier);
    },
    defi() {
      return A.chance(0.5) ? distQ() : scaleQ(3);
    },
  };

  /* ===================== GM1 : continents et océans ===================== */
  const CONTS = ['Afrique', 'Asie', 'Europe', 'Amérique du Nord', 'Amérique du Sud', 'Océanie', 'Antarctique'];
  const OCEANS = ['Pacifique', 'Atlantique', 'Indien', 'Arctique', 'Austral'];
  const COUNTRY_CONT = [['le Brésil', 'Amérique du Sud'], ['la Chine', 'Asie'], ['l’Égypte', 'Afrique'], ['le Canada', 'Amérique du Nord'], ['l’Australie', 'Océanie'], ['l’Inde', 'Asie'], ['le Maroc', 'Afrique'], ['le Mexique', 'Amérique du Nord'], ['le Japon', 'Asie'], ['l’Argentine', 'Amérique du Sud'], ['le Kenya', 'Afrique'], ['l’Italie', 'Europe'], ['les États-Unis', 'Amérique du Nord'], ['le Sénégal', 'Afrique'], ['le Pérou', 'Amérique du Sud'], ['la Nouvelle-Zélande', 'Océanie'], ['l’Allemagne', 'Europe'], ['l’Espagne', 'Europe'], ['le Vietnam', 'Asie'], ['Madagascar', 'Afrique']];
  const GM1_FACTS = [
    ['Quel est le plus grand océan ?', 'l’océan Pacifique', ['l’océan Atlantique', 'l’océan Indien', 'l’océan Arctique'], 'Le Pacifique est immense : il couvre presque un tiers de la planète, plus que toutes les terres réunies !'],
    ['Quel est le plus grand continent ?', 'l’Asie', ['l’Afrique', 'l’Amérique du Nord', 'l’Europe'], 'L’Asie est le plus grand continent, et aussi le plus peuplé.'],
    ['Sur quel continent se trouve la France ?', 'l’Europe', ['l’Afrique', 'l’Asie', 'l’Amérique du Nord'], 'La France est en Europe, à l’ouest du continent.'],
    ['Quel océan borde l’ouest de la France ?', 'l’océan Atlantique', ['l’océan Pacifique', 'l’océan Indien', 'l’océan Arctique'], 'L’Atlantique borde la France à l’ouest, de la Bretagne au Pays basque.'],
    ['Quel continent est presque entièrement couvert de glace ?', 'l’Antarctique', ['l’Océanie', 'l’Europe', 'l’Asie'], 'L’Antarctique, autour du pôle Sud, est couvert d’une couche de glace de plus de 2 km d’épaisseur en moyenne.'],
    ['Combien y a-t-il d’océans sur la Terre ?', '5', ['3', '7', '10'], 'On compte 5 océans : Pacifique, Atlantique, Indien, Arctique et Austral. En fait, ils communiquent tous entre eux.'],
    ['Quelle part de la Terre est couverte par les océans ?', 'environ 7 dixièmes', ['environ la moitié', 'environ 1 dixième', 'presque tout'], 'Environ 70 % de la surface de la Terre est couverte d’eau : c’est la « planète bleue ».'],
    ['Quel océan se trouve autour du pôle Nord ?', 'l’océan Arctique', ['l’océan Austral', 'l’océan Indien', 'l’océan Pacifique'], 'L’océan Arctique est au nord, en grande partie gelé. Au sud, c’est l’Antarctique, un continent.'],
    ['Quel continent n’a pas d’habitants permanents ?', 'l’Antarctique', ['l’Océanie', 'l’Afrique', 'l’Amérique du Sud'], 'Il fait trop froid en Antarctique : seuls des scientifiques y vivent quelques mois dans des bases.'],
    ['Quelle ligne imaginaire partage la Terre en hémisphère Nord et hémisphère Sud ?', 'l’équateur', ['le méridien', 'le tropique', 'la frontière'], 'L’équateur fait le tour de la Terre en son milieu. La France est dans l’hémisphère Nord.'],
  ];
  function contOfQ() {
    const [c, ct] = pick(COUNTRY_CONT);
    const choices = shuffle([ct, ...shuffle(CONTS.filter((x) => x !== ct && x !== 'Antarctique')).slice(0, 3)]).map(art);
    return { form: 'qcm', fp: fp('GM1', 'pays', c), text: `Sur quel continent se trouve ${c} ?`, choices, answer: choices.indexOf(art(ct)), hint: 'Pense à la carte du monde : où se trouve ce pays ?', solution: `${cap(c)} se trouve ${enArt(ct)}.`, visual: mapHTML('monde', { labels: true }) };
  }
  A.GEN.GM1 = {
    main(tier) {
      const r = Math.random();
      if (tier === 1) return r < 0.7 ? tapQ('GM1', 'monde', 'conts', CONTS, pick(CONTS.filter((c) => c !== 'Antarctique' || A.chance(0.3))), '') : pickFact('GM1', 'f', GM1_FACTS.slice(0, 5));
      if (r < 0.35) {
        const o = pick(OCEANS);
        return tapQ('GM1', 'monde', 'oceans', OCEANS, o, `Touche ${art(o)} sur la carte.`);
      }
      if (r < 0.55) {
        const c = pick(CONTS);
        return tapQ('GM1', 'monde', 'conts', CONTS, c, `Touche ${art(c)} sur la carte.`);
      }
      if (r < 0.75) return contOfQ();
      if (tier === 3 && r < 0.85) {
        const o = pick(OCEANS);
        return nameQ('GM1', 'monde', 'oceans', OCEANS.map((x) => x), o, 'Comment s’appelle l’océan en orange ?');
      }
      return pickFact('GM1', 'f', GM1_FACTS);
    },
    defi() {
      const r = Math.random();
      if (r < 0.5) return contOfQ();
      return pickFact('GM1', 'f', GM1_FACTS.slice(5));
    },
  };
  /* ===================== GF1 : relief et mers ===================== */
  const MOUNTS = ['Alpes', 'Pyrénées', 'Massif central', 'Jura', 'Vosges'];
  const SEAS = ['Manche', 'Mer du Nord', 'Océan Atlantique', 'Mer Méditerranée'];
  const GF1_FACTS = [
    ['Dans quel massif se trouve le mont Blanc, le plus haut sommet de France ?', 'les Alpes', ['les Pyrénées', 'le Massif central', 'les Vosges'], 'Le mont Blanc, dans les Alpes, culmine à environ 4 800 m. C’est le plus haut sommet d’Europe de l’Ouest.'],
    ['Quelle montagne forme la frontière entre la France et l’Espagne ?', 'les Pyrénées', ['les Alpes', 'le Jura', 'les Vosges'], 'Les Pyrénées s’étendent de l’Atlantique à la Méditerranée, le long de la frontière espagnole.'],
    ['Quel massif est célèbre pour ses anciens volcans, comme le puy de Dôme ?', 'le Massif central', ['les Alpes', 'les Pyrénées', 'le Jura'], 'Le Massif central compte des dizaines de volcans endormis, les puys, près de Clermont-Ferrand.'],
    ['Les montagnes jeunes ont des sommets…', 'hauts et pointus', ['bas et arrondis', 'plats', 'sous la mer'], 'Les Alpes et les Pyrénées sont des montagnes jeunes : hautes et pointues. Le Massif central et les Vosges, plus vieux, ont été usés et arrondis.'],
    ['Quelle mer borde Marseille et Nice ?', 'la mer Méditerranée', ['la Manche', 'la mer du Nord', 'l’océan Atlantique'], 'Marseille, Nice, Montpellier et la Corse sont au bord de la Méditerranée.'],
    ['Quelle mer sépare la France de l’Angleterre ?', 'la Manche', ['la mer du Nord', 'la Méditerranée', 'l’océan Atlantique'], 'La Manche sépare la France du Royaume-Uni. Un tunnel passe dessous !'],
    ['Brest et La Rochelle sont au bord de…', 'l’océan Atlantique', ['la Manche', 'la mer Méditerranée', 'la mer du Nord'], 'La côte ouest de la France, de la Bretagne au Pays basque, borde l’océan Atlantique.'],
    ['Combien de mers et d’océans bordent la France métropolitaine ?', '4', ['2', '3', '6'], 'La France est bordée par la mer du Nord, la Manche, l’océan Atlantique et la mer Méditerranée.'],
    ['Une grande étendue plate et basse s’appelle…', 'une plaine', ['un massif', 'une vallée', 'une falaise'], 'Une plaine est plate et basse. La plus grande de France est le Bassin parisien.'],
    ['Le creux entre deux montagnes, où coule souvent une rivière, s’appelle…', 'une vallée', ['une plaine', 'un plateau', 'un sommet'], 'Une vallée est un creux allongé, souvent creusé par une rivière ou un glacier.'],
    ['Quel massif longe la frontière avec la Suisse, au nord des Alpes ?', 'le Jura', ['les Vosges', 'le Massif central', 'les Pyrénées'], 'Le Jura a donné son nom à une période des dinosaures : le Jurassique !'],
    ['Une étendue plate, mais en hauteur, s’appelle…', 'un plateau', ['une plaine', 'une vallée', 'un col'], 'Un plateau est plat comme une plaine, mais en altitude, souvent entouré de pentes.'],
  ];
  A.GEN.GF1 = {
    main(tier) {
      const r = Math.random();
      const mp = tier === 1 ? MOUNTS.slice(0, 3) : MOUNTS;
      if (r < 0.35) return tapQ('GF1', 'france', 'mounts', MOUNTS, pick(mp), '');
      if (r < 0.6) return tapQ('GF1', 'france', 'seas', SEAS, pick(SEAS), '');
      if (tier >= 2 && r < 0.75) return nameQ('GF1', 'france', 'mounts', MOUNTS, pick(MOUNTS), 'Comment s’appelle le massif en orange ?');
      return pickFact('GF1', 'f', tier === 1 ? GF1_FACTS.slice(0, 8) : GF1_FACTS);
    },
    defi() {
      return A.chance(0.5) ? pickFact('GF1', 'f', GF1_FACTS.slice(3)) : nameQ('GF1', 'france', 'mounts', MOUNTS, pick(['Jura', 'Vosges', 'Massif central']), 'Comment s’appelle le massif en orange ?', { n: 5 });
    },
  };

  /* ===================== GF2 : fleuves ===================== */
  const RIVERS = ['Seine', 'Loire', 'Garonne', 'Rhône', 'Rhin'];
  const CITY_RIVER = { Paris: 'Seine', Rouen: 'Seine', 'Le Havre': 'Seine', Orléans: 'Loire', Tours: 'Loire', Nantes: 'Loire', Lyon: 'Rhône', Avignon: 'Rhône', Bordeaux: 'Garonne', Toulouse: 'Garonne', Strasbourg: 'Rhin' };
  const MOUTH = { Seine: 'Manche', Loire: 'Océan Atlantique', Garonne: 'Océan Atlantique', Rhône: 'Mer Méditerranée', Rhin: 'Mer du Nord' };
  const GF2_FACTS = [
    ['Quel est le plus long fleuve de France ?', 'la Loire', ['la Seine', 'le Rhône', 'la Garonne'], 'La Loire mesure environ 1 000 km. Elle prend sa source dans le Massif central.'],
    ['Quelle est la différence entre un fleuve et une rivière ?', 'le fleuve se jette dans la mer', ['le fleuve est toujours plus court', 'la rivière est salée', 'la rivière coule à l’envers'], 'Un fleuve se jette dans la mer ou l’océan. Une rivière se jette dans un autre cours d’eau.'],
    ['L’endroit où un fleuve se jette dans la mer s’appelle…', 'l’embouchure', ['la source', 'l’affluent', 'le méandre'], 'La source est le début du cours d’eau, l’embouchure est sa fin, dans la mer.'],
    ['Une rivière qui se jette dans un fleuve s’appelle…', 'un affluent', ['une embouchure', 'un estuaire', 'un delta'], 'La Saône est un affluent du Rhône : elle le rejoint à Lyon. La Marne est un affluent de la Seine.'],
    ['Le Rhône prend sa source…', 'dans un glacier des Alpes suisses', ['dans le Massif central', 'dans les Pyrénées', 'dans la mer'], 'Le Rhône naît du glacier du Rhône, en Suisse, traverse le lac Léman, puis la France.'],
    ['À Lyon, le Rhône reçoit une rivière. Laquelle ?', 'la Saône', ['la Marne', 'la Dordogne', 'la Moselle'], 'Lyon est au confluent du Rhône et de la Saône.'],
    ['Comment s’appelle le grand estuaire formé par la Garonne et la Dordogne ?', 'la Gironde', ['la Camargue', 'la Manche', 'le Léman'], 'La Garonne et la Dordogne se rejoignent pour former l’estuaire de la Gironde, le plus grand d’Europe de l’Ouest.'],
    ['Le Rhône se termine par un delta. Comment s’appelle cette région ?', 'la Camargue', ['la Gironde', 'la Beauce', 'la Bretagne'], 'Avant la mer, le Rhône se divise en deux bras : entre eux, c’est la Camargue, avec ses chevaux blancs et ses flamants roses.'],
    ['Quel fleuve sert de frontière entre la France et l’Allemagne ?', 'le Rhin', ['la Seine', 'la Loire', 'le Rhône'], 'Le Rhin forme une partie de la frontière avec l’Allemagne, près de Strasbourg.'],
  ];
  function cityRiverQ() {
    const c = pick(Object.keys(CITY_RIVER));
    const rv = CITY_RIVER[c];
    const choices = shuffle(RIVERS.filter((x) => x !== rv)).slice(0, 3).concat(rv);
    const ch = shuffle(choices).map(art);
    return { form: 'qcm', fp: fp('GF2', 'ville', c), text: `Quel fleuve traverse ${nm(c)} ?`, choices: ch, answer: ch.indexOf(art(rv)), visual: mapHTML('france', { rivers: true, cities: [c] }), hint: 'Regarde quel trait bleu passe par le point de la ville.', solution: `${nm(c)} est au bord ${deArt(rv)}. ${CLUE[rv]}` };
  }
  function mouthQ() {
    const rv = pick(RIVERS);
    const choices = shuffle(SEAS).map(art);
    return { form: 'qcm', fp: fp('GF2', 'mer', rv), text: `Où se jette ${art(rv)} ?`, choices, answer: choices.indexOf(art(MOUTH[rv])), visual: mapHTML('france', { rivers: true, hl: rv, labels: [rv] }), hint: 'Suis le fleuve en orange jusqu’à son bout : quelle mer touche-t-il ?', solution: `${Art(rv)} se jette dans ${art(MOUTH[rv])}.` };
  }
  A.GEN.GF2 = {
    main(tier) {
      const r = Math.random();
      const pool = tier === 1 ? RIVERS.slice(0, 4) : RIVERS;
      if (r < (tier === 1 ? 0.6 : 0.35)) return tapQ('GF2', 'france', 'rivers', RIVERS, pick(pool), '', { map: { cities: tier === 1 ? ['Paris', 'Lyon', 'Bordeaux', 'Nantes'] : [] } });
      if (r < 0.55) return nameQ('GF2', 'france', 'rivers', RIVERS, pick(pool), 'Comment s’appelle le fleuve en orange ?');
      if (r < 0.75) return tier === 1 ? mouthQ() : cityRiverQ();
      if (r < 0.85) return mouthQ();
      return pickFact('GF2', 'f', tier === 1 ? GF2_FACTS.slice(0, 4) : GF2_FACTS);
    },
    defi() {
      return A.chance(0.5) ? cityRiverQ() : pickFact('GF2', 'f', GF2_FACTS.slice(3));
    },
  };

  /* ===================== GF3 : régions et villes ===================== */
  const REGIONS = () => items('france', 'regions');
  const REG_EASY = ['Bretagne', 'Corse', 'Île-de-France', 'Occitanie', 'Nouvelle-Aquitaine', 'Grand Est', 'Hauts-de-France', 'Provence-Alpes-Côte d’Azur', 'Normandie'];
  const CITY_REG = { Paris: 'Île-de-France', Lyon: 'Auvergne-Rhône-Alpes', Marseille: 'Provence-Alpes-Côte d’Azur', Toulouse: 'Occitanie', Bordeaux: 'Nouvelle-Aquitaine', Lille: 'Hauts-de-France', Nantes: 'Pays de la Loire', Strasbourg: 'Grand Est', Nice: 'Provence-Alpes-Côte d’Azur', Rennes: 'Bretagne', Montpellier: 'Occitanie', Rouen: 'Normandie', Orléans: 'Centre-Val de Loire', Dijon: 'Bourgogne-Franche-Comté', Ajaccio: 'Corse', Brest: 'Bretagne', Clermont: 'Auvergne-Rhône-Alpes', Grenoble: 'Auvergne-Rhône-Alpes', 'Le Havre': 'Normandie', Avignon: 'Provence-Alpes-Côte d’Azur', Metz: 'Grand Est', Tours: 'Centre-Val de Loire', Limoges: 'Nouvelle-Aquitaine', Caen: 'Normandie' };
  const BIG = ['Paris', 'Lyon', 'Marseille', 'Toulouse', 'Bordeaux', 'Lille', 'Nantes', 'Strasbourg', 'Nice', 'Rennes', 'Montpellier'];
  const GF3_FACTS = [
    ['Quelle est la capitale de la France ?', 'Paris', ['Lyon', 'Marseille', 'Bordeaux'], 'Paris est la capitale : le président de la République, le gouvernement et le Parlement y siègent.'],
    ['Combien de régions compte la France métropolitaine (sans l’outre-mer) ?', '13', ['5', '22', '101'], 'Depuis 2016, la France métropolitaine compte 13 régions. Avec les 5 régions d’outre-mer, cela fait 18.'],
    ['Quelle est la deuxième plus grande ville de France par le nombre d’habitants ?', 'Marseille', ['Lyon', 'Toulouse', 'Lille'], 'Marseille est la deuxième commune de France, après Paris, devant Lyon et Toulouse.'],
    ['Quelle région est une île ?', 'la Corse', ['la Bretagne', 'la Normandie', 'l’Occitanie'], 'La Corse, l’« île de Beauté », est dans la Méditerranée. Ajaccio et Bastia sont ses villes principales.'],
    ['Quelle est la plus grande région de France métropolitaine ?', 'la Nouvelle-Aquitaine', ['l’Île-de-France', 'la Bretagne', 'la Corse'], 'La Nouvelle-Aquitaine, au sud-ouest, est plus grande que l’Autriche !'],
    ['Quelle région est la plus peuplée ?', 'l’Île-de-France', ['la Corse', 'la Bretagne', 'le Grand Est'], 'Environ 12 millions de personnes vivent en Île-de-France, autour de Paris : près d’un Français sur cinq.'],
    ['La France est découpée en régions, et les régions en…', 'départements', ['pays', 'continents', 'quartiers'], 'Chaque région contient plusieurs départements, et chaque département de nombreuses communes. Il y a 101 départements.'],
    ['Combien la France compte-t-elle d’habitants, à peu près ?', '68 millions', ['6 millions', '680 millions', '8 milliards'], 'La France compte environ 68 millions d’habitants. 8 milliards, c’est le monde entier !'],
  ];
  function cityRegQ() {
    const c = pick(Object.keys(CITY_REG));
    const rg = CITY_REG[c];
    const ch = shuffle([rg, ...shuffle(REGIONS().filter((x) => x !== rg)).slice(0, 3)]).map(art);
    return { form: 'qcm', fp: fp('GF3', 'reg', c), text: `Dans quelle région se trouve ${nm(c)} ?`, choices: ch, answer: ch.indexOf(art(rg)), visual: mapHTML('france', { cities: [c] }), hint: 'Regarde où est le point sur la carte, puis pense aux régions : nord, sud, est, ouest ?', solution: `${nm(c)} est ${enArt(rg)}. ${CLUE[rg]}` };
  }
  function cityTapQ(tier) {
    const pool = tier === 3 ? Object.keys(CITY_REG) : BIG;
    const shown = shuffle(pool).slice(0, tier === 1 ? 4 : 6);
    const c = pick(shown);
    const ids = shown;
    const q = tapQ('GF3', 'france', 'cities', ids, c, `Touche la ville de ${nm(c)}.`, { map: { cities: shown }, hint: `${nm(c)} est ${enArt(CITY_REG[c])}. ${CLUE[CITY_REG[c]]}` });
    q.fp = fp('GF3', 'ville', shown.join(','), c);
    // les noms des villes ne sont pas écrits sur la carte : il faut les reconnaître
    q.visual = mapHTML('france', { cities: shown, layer: 'cities', tap: ids, labels: [] });
    q.exHTML = mapHTML('france', { cities: [c] });
    return q;
  }
  A.GEN.GF3 = {
    main(tier) {
      const r = Math.random();
      if (r < 0.4) return tapQ('GF3', 'france', 'regions', REGIONS(), pick(tier === 1 ? REG_EASY : REGIONS()), '');
      if (r < 0.6) return cityTapQ(tier);
      if (r < 0.8) return tier === 1 ? pickFact('GF3', 'f', GF3_FACTS.slice(0, 4)) : cityRegQ();
      return tier >= 2 && A.chance(0.5) ? nameQ('GF3', 'france', 'regions', REGIONS(), pick(REGIONS()), 'Comment s’appelle la région en orange ?') : pickFact('GF3', 'f', GF3_FACTS);
    },
    defi() {
      return A.chance(0.5) ? cityTapQ(3) : nameQ('GF3', 'france', 'regions', REGIONS(), pick(REGIONS().filter((x) => !REG_EASY.includes(x))), 'Comment s’appelle la région en orange ?');
    },
  };

  /* ===================== GE1 : pays d'Europe et capitales ===================== */
  const EU = () => M().europe.countries;
  const EU_EASY = ['France', 'Espagne', 'Italie', 'Allemagne', 'Royaume-Uni', 'Portugal', 'Belgique', 'Suisse'];
  const capOf = (c) => EU().find((x) => x.id === c).cap;
  const GE1_FACTS = [
    ['Lequel de ces pays n’est PAS voisin de la France ?', 'le Portugal', ['l’Espagne', 'la Belgique', 'la Suisse', 'l’Italie', 'l’Allemagne', 'le Luxembourg'], 'La France a 8 voisins en Europe : Belgique, Luxembourg, Allemagne, Suisse, Italie, Monaco, Andorre et Espagne. Le Portugal est derrière l’Espagne.'],
    ['Lequel de ces pays n’est PAS voisin de la France ?', 'l’Autriche', ['l’Espagne', 'la Belgique', 'la Suisse', 'l’Italie', 'l’Allemagne'], 'L’Autriche est à l’est de la Suisse : elle ne touche pas la France.'],
    ['Quel pays a la forme d’une botte ?', 'l’Italie', ['la Grèce', 'la Norvège', 'l’Espagne'], 'L’Italie ressemble à une botte qui donne un coup de pied à la Sicile !'],
    ['Quel est le plus grand pays d’Europe entièrement situé en Europe ?', 'l’Ukraine', ['la France', 'l’Allemagne', 'l’Espagne'], 'La Russie est plus grande, mais elle est aussi en Asie. Juste après l’Ukraine vient la France.'],
    ['Quelle monnaie utilise-t-on en France, en Allemagne ou en Espagne ?', 'l’euro', ['le dollar', 'la livre', 'le franc'], 'L’euro est la monnaie d’une vingtaine de pays de l’Union européenne.'],
    ['Quel tunnel relie la France au Royaume-Uni ?', 'le tunnel sous la Manche', ['le tunnel du Mont-Blanc', 'le tunnel du Rhin', 'il n’y en a pas'], 'Depuis 1994, le tunnel sous la Manche relie Calais à Folkestone : 50 km dont près de 40 sous la mer.'],
    ['Combien de pays font partie de l’Union européenne ?', '27', ['12', '50', '100'], 'L’Union européenne compte 27 pays depuis le départ du Royaume-Uni en 2020.'],
  ];
  function capQ(tier) {
    const pool = tier === 1 ? EU_EASY : EU().map((x) => x.id);
    const c = pick(pool);
    const good = capOf(c);
    const ch = shuffle([good, ...shuffle(EU().map((x) => x.cap).filter((x) => x !== good)).slice(0, 3)]);
    return { form: 'qcm', fp: fp('GE1', 'cap', c), text: `Quelle est la capitale ${deArt(c)} ?`, choices: ch, answer: ch.indexOf(good), visual: mapHTML('europe', { hl: c }), hint: 'La capitale est la ville où siège le gouvernement, souvent la plus grande du pays.', solution: `La capitale ${deArt(c)} est ${good}.` };
  }
  function capTapQ() {
    const shown = shuffle(EU().map((x) => x.cap)).slice(0, 6);
    const c = pick(shown);
    const ctry = EU().find((x) => x.cap === c).id;
    const q = tapQ('GE1', 'europe', 'caps', shown, c, `Touche ${c}, la capitale ${deArt(ctry)}.`, { hint: CLUE[ctry] });
    q.fp = fp('GE1', 'captap', shown.join(), c);
    q.visual = mapHTML('europe', { caps: shown, layer: 'caps', tap: shown, labels: [] });
    q.exHTML = mapHTML('europe', { caps: [c], hl: ctry });
    return q;
  }
  A.GEN.GE1 = {
    main(tier) {
      const r = Math.random();
      if (r < 0.45) return tapQ('GE1', 'europe', 'countries', EU().map((x) => x.id), pick(tier === 1 ? EU_EASY : EU().map((x) => x.id)), '');
      if (r < 0.7) return capQ(tier);
      if (tier >= 2 && r < 0.85) return nameQ('GE1', 'europe', 'countries', EU().map((x) => x.id), pick(EU().map((x) => x.id)), 'Comment s’appelle le pays en orange ?');
      if (tier === 3 && r < 0.92) return capTapQ();
      return pickFact('GE1', 'f', GE1_FACTS);
    },
    defi() {
      return A.chance(0.5) ? capTapQ() : capQ(3);
    },
  };

  /* ===================== GP1 : paysages ===================== */
  const LAND = ['un paysage de ville', 'un paysage de campagne', 'un paysage de montagne', 'un paysage de littoral'];
  const GP1_DESC = [
    ['Des immeubles, des rues pleines de voitures, des magasins, un métro.', 0],
    ['Une grande place, une mairie, des bus, des tours de bureaux.', 0],
    ['Des embouteillages, des feux rouges, beaucoup de monde sur les trottoirs.', 0],
    ['Des champs de blé, une ferme, des vaches dans un pré, un petit village.', 1],
    ['Des vignes, un tracteur, quelques maisons autour d’un clocher.', 1],
    ['Des haies, des chemins de terre, des vergers et un moulin.', 1],
    ['Des sommets enneigés, des pentes raides, des sapins, un télésiège.', 2],
    ['Un col, une route en lacets, des chalets, un glacier au loin.', 2],
    ['Une vallée encaissée, des alpages avec des vaches, des torrents.', 2],
    ['Une plage, des falaises, un phare, des bateaux dans un port.', 3],
    ['Des dunes de sable, des vagues, des surfeurs, des campings.', 3],
    ['Un port de pêche, des mouettes, la marée basse, une digue.', 3],
  ];
  const GP1_FACTS = [
    ['Le littoral, c’est…', 'la zone de contact entre la terre et la mer', ['le sommet d’une montagne', 'le centre d’une ville', 'une grande forêt'], 'Le littoral est le bord de mer : plages, falaises, ports, marais.'],
    ['Une haute paroi de roche au bord de la mer s’appelle…', 'une falaise', ['une dune', 'une plage', 'une digue'], 'Les falaises d’Étretat, en Normandie, sont célèbres dans le monde entier.'],
    ['La partie d’un fleuve qui s’élargit en arrivant à la mer s’appelle…', 'un estuaire', ['une source', 'un col', 'une baie'], 'L’estuaire de la Seine (au Havre) ou de la Loire (à Saint-Nazaire) accueillent de grands ports.'],
    ['Les quartiers et les communes autour d’une grande ville s’appellent…', 'la banlieue', ['la campagne', 'le littoral', 'le centre-ville'], 'La banlieue entoure la ville-centre. Beaucoup de gens y habitent et vont travailler en ville.'],
    ['Un passage entre deux sommets, en montagne, s’appelle…', 'un col', ['un pic', 'une plaine', 'un estuaire'], 'Les routes franchissent les montagnes par les cols, comme le col du Galibier, célèbre au Tour de France.'],
    ['Pourquoi a-t-on construit des stations de ski en montagne ?', 'pour le tourisme et les sports d’hiver', ['pour cultiver du blé', 'pour pêcher', 'pour construire des usines'], 'Le tourisme a transformé la montagne : stations, remontées mécaniques, hôtels. Il fait vivre beaucoup d’habitants.'],
    ['Dans quel paysage y a-t-il le plus d’habitants au km² ?', 'en ville', ['à la campagne', 'en haute montagne', 'dans le désert'], 'La ville est un espace dense : beaucoup de gens sur une petite surface. On dit que la campagne est peu dense.'],
    ['Que veut dire « rural » ?', 'qui concerne la campagne', ['qui concerne la ville', 'qui concerne la mer', 'qui concerne la montagne'], 'Rural vient du latin « rus », la campagne. Le contraire est « urbain », de « urbs », la ville.'],
    ['Que veut dire « urbain » ?', 'qui concerne la ville', ['qui concerne la campagne', 'qui concerne la forêt', 'qui concerne la mer'], 'Urbain vient du latin « urbs », la ville.'],
    ['Quand une ville s’agrandit en construisant toujours plus loin sur la campagne, on parle…', 'd’étalement urbain', ['de littoral', 'de désert', 'de marée'], 'L’étalement urbain grignote les champs : lotissements, zones commerciales, routes.'],
  ];
  A.GEN.GP1 = {
    main(tier) {
      if (tier === 1 || A.chance(0.4)) {
        const i = R(0, GP1_DESC.length - 1);
        const [d, k] = GP1_DESC[i];
        return { form: 'qcm', fp: fp('GP1', 'desc', i), text: `On voit : ${d.charAt(0).toLowerCase() + d.slice(1)} Quel est ce paysage ?`, choices: LAND.slice(), answer: k, hint: 'Cherche l’indice le plus fort : des immeubles, des champs, des sommets ou la mer ?', solution: `C’est ${LAND[k]} : ${['les immeubles, les rues et la foule montrent la ville', 'les champs, les fermes et les villages montrent la campagne', 'les sommets, les pentes et les chalets montrent la montagne', 'la mer, les plages et les ports montrent le littoral'][k]}.` };
      }
      return pickFact('GP1', 'f', tier === 2 ? GP1_FACTS.slice(0, 7) : GP1_FACTS);
    },
    defi() {
      return pickFact('GP1', 'f', GP1_FACTS.slice(5));
    },
  };

  /* ===================== GH1 : l'eau et l'énergie ===================== */
  const GH1_FACTS = [
    ['D’où vient l’eau du robinet ?', 'des rivières, des lacs et des nappes sous la terre', ['directement de la mer', 'des nuages, sans traitement', 'des usines qui la fabriquent'], 'On pompe l’eau dans les rivières ou les nappes souterraines, puis on la rend potable dans une usine de traitement.'],
    ['Que fait une station d’épuration ?', 'elle nettoie les eaux usées avant de les rendre à la nature', ['elle fabrique de l’électricité', 'elle rend l’eau de mer potable', 'elle stocke l’eau en hauteur'], 'Après la douche ou la vaisselle, l’eau sale part à la station d’épuration, qui la nettoie avant de la rejeter dans une rivière.'],
    ['À quoi sert un château d’eau ?', 'à stocker l’eau en hauteur pour qu’elle arrive au robinet', ['à fabriquer de l’eau', 'à nettoyer les eaux sales', 'à faire de l’électricité'], 'Grâce à la hauteur, l’eau descend dans les tuyaux avec assez de pression pour sortir du robinet.'],
    ['Une eau « potable », c’est une eau…', 'que l’on peut boire sans danger', ['salée', 'gazeuse', 'très froide'], 'Une eau potable a été traitée et contrôlée : on peut la boire sans être malade.'],
    ['Quelle énergie est renouvelable ?', 'le vent', ['le pétrole', 'le charbon', 'le gaz naturel'], 'Le vent, le soleil, l’eau des barrages ne s’épuisent pas : ce sont des énergies renouvelables.'],
    ['Quelle énergie est renouvelable ?', 'le soleil', ['le charbon', 'le pétrole', 'l’uranium'], 'Les panneaux solaires transforment la lumière du soleil en électricité.'],
    ['Quelle énergie n’est PAS renouvelable ?', 'le pétrole', ['le vent', 'le soleil', 'la force de l’eau'], 'Le pétrole s’est formé en des millions d’années : quand on l’a brûlé, il n’y en a plus.'],
    ['En France, la plus grande partie de l’électricité vient…', 'des centrales nucléaires', ['des éoliennes', 'des panneaux solaires', 'des centrales à charbon'], 'Environ deux tiers de l’électricité française viennent des centrales nucléaires, le reste surtout des barrages, des éoliennes et du solaire.'],
    ['Une éolienne transforme…', 'la force du vent en électricité', ['le soleil en chaleur', 'l’eau en pétrole', 'le charbon en vent'], 'Le vent fait tourner les pales, qui entraînent un alternateur, comme la dynamo d’un vélo.'],
    ['Un barrage produit de l’électricité grâce…', 'à la force de l’eau qui tombe', ['au soleil', 'au charbon', 'au vent'], 'L’eau retenue derrière le barrage tombe dans des turbines qui produisent de l’électricité : c’est l’hydroélectricité.'],
    ['Quel geste économise de l’eau ?', 'prendre une douche plutôt qu’un bain', ['laisser couler l’eau en se brossant les dents', 'laver la voiture tous les jours', 'remplir la baignoire à ras bord'], 'Une douche de 5 minutes utilise environ 60 litres, un bain environ 150 litres.'],
    ['Quel geste économise l’énergie ?', 'éteindre la lumière en quittant une pièce', ['laisser la télé en veille', 'ouvrir la fenêtre avec le chauffage allumé', 'laisser le frigo ouvert'], 'Les petits gestes comptent : éteindre, baisser le chauffage d’un degré, fermer les fenêtres en hiver.'],
    ['Dans le cycle de l’eau, que se passe-t-il quand le soleil chauffe la mer ?', 'l’eau s’évapore et monte former des nuages', ['l’eau gèle', 'l’eau devient salée', 'l’eau disparaît pour toujours'], 'Évaporation, nuages, pluie, rivières, mer… et ça recommence : c’est le cycle de l’eau.'],
  ];
  function waterCalcQ(tier) {
    if (tier <= 2) {
      const d = R(3, 8) * 12,
        b = 150;
      return numQ('GH1', 'eau', `Une douche utilise ${d} litres d’eau, un bain ${b} litres. Combien de litres économise-t-on en prenant une douche au lieu d’un bain ?`, b - d, 'L', `${b} − ${d} = ${b - d} litres économisés.`, 'Fais la différence entre le bain et la douche : une soustraction.');
    }
    const l = pick([6, 8, 10, 12]),
      m = R(2, 4),
      j = pick([7, 30]);
    return numQ('GH1', 'robinet', `Un robinet qui coule pendant le brossage des dents gaspille ${l} litres par minute. Si on se brosse les dents ${m} minutes, ${j === 7 ? 'chaque jour pendant une semaine' : 'chaque jour pendant 30 jours'}, combien de litres gaspille-t-on ?`, l * m * j, 'L', `${l} × ${m} = ${l * m} litres par jour, puis × ${j} = ${l * m * j} litres.`, 'Calcule d’abord pour un jour, puis multiplie par le nombre de jours.');
  }
  A.GEN.GH1 = {
    main(tier) {
      if (A.chance(tier === 1 ? 0.15 : 0.3)) return waterCalcQ(tier);
      return pickFact('GH1', 'f', tier === 1 ? GH1_FACTS.slice(0, 7) : GH1_FACTS);
    },
    defi() {
      return A.chance(0.5) ? waterCalcQ(3) : pickFact('GH1', 'f', GH1_FACTS.slice(7));
    },
  };

  /* ===================== GM2 : le monde habité ===================== */
  const GM2_FACTS = [
    ['Combien d’êtres humains vivent sur la Terre, à peu près ?', '8 milliards', ['8 millions', '800 millions', '80 milliards'], 'Nous sommes un peu plus de 8 milliards depuis 2022. En 1900, nous n’étions que 1,6 milliard.'],
    ['Quel continent est le plus peuplé ?', 'l’Asie', ['l’Afrique', 'l’Europe', 'l’Amérique du Nord'], 'Près de 6 humains sur 10 vivent en Asie, surtout en Chine et en Inde.'],
    ['Quels sont les deux pays les plus peuplés du monde ?', 'l’Inde et la Chine', ['la France et l’Allemagne', 'les États-Unis et le Canada', 'le Brésil et l’Argentine'], 'L’Inde et la Chine ont chacune plus de 1,4 milliard d’habitants. L’Inde est passée première en 2023.'],
    ['Où vit la majorité des humains aujourd’hui ?', 'en ville', ['à la campagne', 'en montagne', 'dans le désert'], 'Depuis 2007, plus de la moitié de l’humanité vit en ville. On parle d’urbanisation.'],
    ['Pourquoi y a-t-il très peu d’habitants dans le Sahara ?', 'il fait trop chaud et il n’y a presque pas d’eau', ['il fait trop froid', 'il y a trop de forêts', 'c’est interdit'], 'Les déserts chauds manquent d’eau. Les hommes vivent dans les oasis ou le long du Nil.'],
    ['Pourquoi y a-t-il très peu d’habitants dans le nord du Canada ?', 'il fait trop froid', ['il fait trop chaud', 'il n’y a pas de mer', 'il y a trop de villes'], 'Le grand Nord est un désert froid : le sol gèle presque toute l’année.'],
    ['Quels sont les trois grands foyers de peuplement du monde ?', 'l’Asie de l’Est, l’Asie du Sud et l’Europe', ['le Sahara, l’Amazonie et la Sibérie', 'l’Australie, le Canada et le Groenland', 'l’Antarctique, l’Arctique et l’Océanie'], 'Ces trois foyers regroupent plus de la moitié de l’humanité : des plaines fertiles, des fleuves, un climat favorable.'],
    ['Une très grande ville de plusieurs millions d’habitants s’appelle…', 'une métropole', ['un village', 'une commune rurale', 'un hameau'], 'Une métropole concentre habitants, entreprises, universités, aéroports. Paris, Tokyo, New York sont des métropoles mondiales.'],
    ['Quelle est l’une des plus grandes agglomérations du monde ?', 'Tokyo', ['Lyon', 'Genève', 'Brest'], 'L’agglomération de Tokyo compte environ 37 millions d’habitants, plus de la moitié de la France !'],
    ['Que mesure la densité de population ?', 'le nombre d’habitants par km²', ['la taille des maisons', 'la hauteur des immeubles', 'le nombre de pays'], 'Densité = nombre d’habitants ÷ superficie en km². En France, environ 120 habitants par km².'],
    ['Sur quel continent la population augmente-t-elle le plus vite ?', 'l’Afrique', ['l’Europe', 'l’Amérique du Nord', 'l’Océanie'], 'L’Afrique est le continent le plus jeune : sa population pourrait doubler d’ici 2050.'],
    ['Pourquoi beaucoup d’hommes vivent-ils près des côtes et des fleuves ?', 'pour l’eau, les cultures, la pêche et le commerce', ['parce qu’il y fait toujours froid', 'parce qu’il n’y a pas de routes ailleurs', 'parce que c’est obligatoire'], 'Les littoraux et les vallées offrent de l’eau, des terres fertiles et des voies de transport.'],
  ];
  function densQ(tier) {
    const d = tier === 3 ? pick([25, 40, 75, 120, 250, 400]) : pick([10, 20, 50, 100, 200]);
    const s = tier === 3 ? pick([8, 12, 16, 24, 30]) : pick([2, 4, 5, 10]);
    const pop = d * s;
    return numQ('GM2', 'dens', `Une commune de ${pop.toLocaleString('fr-FR').replace(/\s/g, ' ')} habitants a une superficie de ${s} km². Quelle est sa densité, en habitants par km² ?`, d, 'hab/km²', `${pop} ÷ ${s} = ${d} habitants par km².`, 'Densité = nombre d’habitants ÷ superficie. C’est une division.', {
      diagnose: (r) => (A.num(r) === pop * s ? { key: 'dens-mult', msg: 'Il ne faut pas multiplier : on partage les habitants entre les km². C’est une division.' } : null),
    });
  }
  A.GEN.GM2 = {
    main(tier) {
      const r = Math.random();
      if (r < 0.2) return tapQ('GM2', 'monde', 'conts', CONTS, 'Asie', 'Touche le continent le plus peuplé du monde.', { hint: 'Près de 6 humains sur 10 vivent sur ce continent, où sont la Chine et l’Inde.', solution: 'L’Asie est le continent le plus peuplé : la Chine, l’Inde, le Japon, l’Indonésie…' });
      if (tier >= 2 && r < 0.35) return densQ(tier);
      if (tier >= 2 && r < 0.45) return tapQ('GM2', 'monde', 'conts', CONTS, 'Afrique', 'Touche le continent dont la population augmente le plus vite.', { hint: 'C’est le continent le plus jeune, au sud de l’Europe.', solution: 'L’Afrique : sa population grandit très vite et pourrait doubler d’ici 2050.' });
      return pickFact('GM2', 'f', tier === 1 ? GM2_FACTS.slice(0, 6) : GM2_FACTS);
    },
    defi() {
      return A.chance(0.5) ? densQ(3) : pickFact('GM2', 'f', GM2_FACTS.slice(6));
    },
  };

  /* ===================== Leçons ===================== */
  const L = (code, hooks, screens, plus) => (A.LESSONS[code] = { hooks, screens: [...screens, 'ex', 'check'], plus });
  const H = (title, text) => ({ title, text });
  const V = (title, text, visual) => ({ title, text, get visual() { return typeof visual === 'function' ? visual() : visual; } });
  const sampleTown = () => {
    const pl = [{ name: 'École', col: '#ffe2b8', r: 2, c: 2 }, { name: 'Parc', col: '#c9efc9', r: 0, c: 2 }, { name: 'Gare', col: '#e5d9f5', r: 2, c: 4 }, { name: 'Piscine', col: '#c4e8f5', r: 4, c: 2 }, { name: 'Marché', col: '#ffe7c2', r: 2, c: 0 }, { name: 'Stade', col: '#d4f0d0', r: 0, c: 4 }];
    return townSVG(pl, { ref: 'École' });
  };
  L('GR1',
    [H('Perdu dans la forêt', 'Pas de téléphone, pas de panneau. Comment savoir où aller ? Les marins et les explorateurs utilisaient le soleil, les étoiles… et une boussole.'), H('Le soleil, une boussole géante', 'Chaque matin, le soleil se lève du même côté : l’est. Le soir, il se couche à l’ouest. Avec ça, tu peux déjà t’orienter !')],
    [
      V('Les quatre points cardinaux', 'Le nord, le sud, l’est et l’ouest. Sur une carte, le nord est en haut, le sud en bas, l’est à droite, l’ouest à gauche.', sampleTown),
      H('La rose des vents', 'Ce dessin montre les points cardinaux. Entre deux points, il y a les directions intermédiaires : nord-est, sud-est, sud-ouest, nord-ouest. Exemple : entre le nord et l’est, c’est le nord-est.'),
      V('Se repérer sur un plan', 'Sur ce plan, pars de l’école (en jaune). Le parc est au-dessus : il est au nord de l’école. La gare est à droite : elle est à l’est. Le stade est en haut à droite : au nord-est.', sampleTown),
      H('Une astuce pour l’ouest', 'Le soleil se lève à l’est et se couche à l’ouest. Pour retenir la rose des vents dans l’ordre, en tournant : « Ne Mange Pas Six Oranges » → Nord, Est, Sud, Ouest… avec Est et Ouest bien placés ! Ou plus simple : jamais le nord en bas.'),
    ],
    H('Pour aller plus loin', 'La boussole a été inventée en Chine il y a environ 1 000 ans. Son aiguille aimantée pointe vers le nord magnétique, qui bouge un peu chaque année ! La nuit, dans l’hémisphère Nord, l’étoile Polaire indique toujours le nord : on la trouve en prolongeant la Grande Ourse.')
  );
  L('GR2',
    [H('Toute la France dans une page', 'La France mesure près de 1 000 km de large. Comment la faire tenir sur une feuille ? En la réduisant des millions de fois. C’est le travail de l’échelle.'), H('Le dictionnaire de la carte', 'Des traits bleus, des points noirs, des taches vertes… Sans légende, impossible de savoir ce qu’ils veulent dire !')],
    [
      V('La légende', 'La légende explique les couleurs et les symboles de la carte. Ici, A montre la forêt, B la rivière et C la ville.', () => legendSVG([0, 1, 4])),
      H('Le titre et l’orientation', 'Une carte a toujours un titre (ce qu’elle montre), une légende, une échelle et une orientation : une flèche qui indique le nord.'),
      V('L’échelle', 'L’échelle dit ce que vaut 1 cm de la carte en vrai. Si 1 cm représente 10 km, alors 3 cm représentent 3 × 10 = 30 km.', () => ruleSVG(3, 10)),
      V('Mesurer avec la barre d’échelle', 'Souvent, l’échelle est une petite barre : ici, chaque morceau noir ou blanc vaut 100 km. On compte combien de fois elle tient entre deux villes.', () => mapHTML('france', { cities: ['Paris', 'Lyon'], scale: true })),
    ],
    H('Pour aller plus loin', 'L’échelle peut s’écrire comme une fraction : 1/100 000 veut dire que 1 cm sur la carte vaut 100 000 cm en vrai, c’est-à-dire 1 km. Les cartes de randonnée sont au 1/25 000 : 1 cm = 250 m, assez précis pour voir chaque chemin.')
  );
  L('GM1',
    [H('Vue de l’espace', 'Les astronautes appellent la Terre « la planète bleue ». Pourquoi bleue ? Parce que l’eau couvre presque les trois quarts de sa surface !'), H('Le tour du monde', 'Si tu partais de France vers l’ouest en bateau, quel océan traverserais-tu ? Et quel continent trouverais-tu au bout ?')],
    [
      V('Les continents', 'Les grandes étendues de terre s’appellent des continents : l’Europe, l’Asie, l’Afrique, l’Amérique du Nord, l’Amérique du Sud, l’Océanie et l’Antarctique.', () => mapHTML('monde', { labels: CONTS })),
      V('Les océans', 'Les grandes étendues d’eau salée sont les océans : le Pacifique (le plus grand), l’Atlantique, l’océan Indien, l’océan Arctique au nord et l’océan Austral au sud.', () => mapHTML('monde', { layer: 'x', labels: OCEANS })),
      H('Et nous ?', 'La France est en Europe, à l’ouest du continent. Elle est bordée par l’océan Atlantique. L’Asie est le plus grand continent, l’Antarctique le plus froid.'),
    ],
    H('Pour aller plus loin', 'Il y a 200 millions d’années, tous les continents étaient collés en un seul : la Pangée. Ils se déplacent encore aujourd’hui, de quelques centimètres par an, à peu près la vitesse à laquelle poussent tes ongles ! Regarde l’Afrique et l’Amérique du Sud : elles s’emboîtent comme un puzzle.')
  );
  L('GF1',
    [H('Du sommet à la plage', 'En France, on peut skier sur un glacier le matin et se baigner dans la mer le soir. Quel pays de contrastes !'), H('Le toit de l’Europe', 'Le mont Blanc dépasse 4 800 m. Il est si haut que sa neige ne fond jamais, même en plein été.')],
    [
      V('Les montagnes', 'Les montagnes sont surtout à l’est et au sud : les Alpes et le Jura à l’est, les Pyrénées au sud, les Vosges au nord-est, le Massif central au centre.', () => mapHTML('france', { mounts: true, labels: MOUNTS })),
      H('Jeunes et vieilles montagnes', 'Les Alpes et les Pyrénées sont jeunes : leurs sommets sont hauts et pointus. Le Massif central et les Vosges sont très vieux : usés par le temps, ils sont plus bas et arrondis.'),
      H('Les plaines', 'Au nord et à l’ouest, le relief est plus bas et plat : ce sont des plaines, comme le grand Bassin parisien ou le Bassin aquitain.'),
      V('Les mers et l’océan', 'La France est bordée par quatre mers et océan : la mer du Nord, la Manche, l’océan Atlantique et la mer Méditerranée.', () => mapHTML('france', { layer: 'seas', labels: SEAS })),
    ],
    H('Pour aller plus loin', 'Les Alpes continuent de monter d’environ 1 mm par an, car l’Afrique pousse contre l’Europe ! Mais la pluie, le gel et les glaciers les usent presque aussi vite. Le Massif central, lui, a eu des volcans actifs il y a seulement quelques milliers d’années.')
  );
  L('GF2',
    [H('Des autoroutes d’eau', 'Avant les trains, les marchandises voyageaient sur les fleuves, en bateau. C’est pour ça que tant de grandes villes sont construites au bord de l’eau.'), H('De la goutte à la mer', 'Une goutte de pluie tombe dans le Massif central. Plusieurs semaines plus tard, elle arrive dans l’océan, après 1 000 km. Quel fleuve a-t-elle suivi ?')],
    [
      V('Les cinq grands fleuves', 'La Seine, la Loire, la Garonne, le Rhône et le Rhin sont les grands fleuves de France.', () => mapHTML('france', { rivers: true, labels: RIVERS })),
      H('Fleuve ou rivière ?', 'Un fleuve se jette dans la mer : c’est son embouchure. Une rivière se jette dans un autre cours d’eau : c’est un affluent. Le début d’un cours d’eau s’appelle la source.'),
      V('Où vont-ils ?', 'La Seine se jette dans la Manche. La Loire et la Garonne dans l’océan Atlantique. Le Rhône dans la Méditerranée. Le Rhin dans la mer du Nord, aux Pays-Bas.', () => mapHTML('france', { rivers: true, layer: 'seas', labels: [...RIVERS, ...SEAS] })),
      V('Les villes au bord de l’eau', 'Paris et Rouen sont sur la Seine ; Orléans, Tours et Nantes sur la Loire ; Toulouse et Bordeaux sur la Garonne ; Lyon et Avignon sur le Rhône ; Strasbourg sur le Rhin.', () => mapHTML('france', { rivers: true, cities: ['Paris', 'Nantes', 'Bordeaux', 'Lyon', 'Strasbourg'] })),
    ],
    H('Pour aller plus loin', 'La Loire est appelée le « dernier fleuve sauvage d’Europe » : on ne l’a presque pas canalisée, ses bancs de sable bougent sans cesse. Les rois de France y ont fait construire des dizaines de châteaux, comme Chambord. Le Rhin, lui, est l’un des fleuves les plus fréquentés du monde par les bateaux de marchandises.')
  );
  L('GF3',
    [H('Un puzzle de 13 pièces', 'La France métropolitaine est découpée en 13 régions, comme un puzzle. Chacune a sa capitale, son caractère, ses paysages. Sais-tu dans laquelle tu habites ?'), H('Paris, et les autres', 'Paris est la plus grande ville. Mais Marseille, Lyon, Toulouse, Nice, Nantes… sont aussi de grandes villes. Où sont-elles sur la carte ?')],
    [
      V('Les 13 régions', 'Voici les 13 régions de la France métropolitaine. Les plus faciles à repérer : la Bretagne (la pointe à l’ouest), la Corse (l’île), l’Île-de-France (la petite au centre-nord, autour de Paris).', () => mapHTML('france', { labels: true })),
      V('Les grandes villes', 'Paris est la capitale. Les plus grandes villes ensuite sont Marseille, Lyon, Toulouse, Nice, Nantes, Montpellier, Strasbourg, Bordeaux et Lille.', () => mapHTML('france', { cities: BIG })),
      H('Région, département, commune', 'La France est découpée en régions, les régions en départements (il y en a 101, avec l’outre-mer), et les départements en communes : ta ville ou ton village.'),
    ],
    H('Pour aller plus loin', 'Il existe aussi 5 régions d’outre-mer, très loin : la Guadeloupe et la Martinique (dans la mer des Caraïbes), la Guyane (en Amérique du Sud), La Réunion et Mayotte (dans l’océan Indien). Quand il est midi à Paris, il est 6 h du matin en Guadeloupe !')
  );
  L('GE1',
    [H('Un continent, plein de pays', 'L’Europe est petite, mais elle compte une quarantaine de pays, et des dizaines de langues ! En train, on peut traverser trois pays dans la journée.'), H('Une monnaie en commun', 'Avec un billet de 10 €, tu peux acheter une glace à Paris, à Rome, à Berlin ou à Madrid. C’est la même monnaie : l’euro.')],
    [
      V('Les voisins de la France', 'La France touche la Belgique, le Luxembourg, l’Allemagne, la Suisse, l’Italie, l’Espagne, et deux tout petits pays : Monaco et Andorre. Le Royaume-Uni est juste de l’autre côté de la Manche.', () => mapHTML('europe', { labels: ['France', 'Belgique', 'Luxembourg', 'Allemagne', 'Suisse', 'Italie', 'Espagne', 'Royaume-Uni'] })),
      V('Quelques capitales', 'Chaque pays a sa capitale : Paris pour la France, Madrid pour l’Espagne, Rome pour l’Italie, Berlin pour l’Allemagne, Londres pour le Royaume-Uni, Bruxelles pour la Belgique.', () => mapHTML('europe', { caps: ['Paris', 'Madrid', 'Rome', 'Berlin', 'Londres', 'Bruxelles'] })),
      H('L’Union européenne', '27 pays d’Europe ont décidé de travailler ensemble : c’est l’Union européenne. Ses habitants peuvent voyager, étudier et travailler librement dans tous ces pays.'),
    ],
    H('Pour aller plus loin', 'Le Vatican, à Rome, est le plus petit pays du monde : moins d’un demi-kilomètre carré, à peine 800 habitants ! À l’inverse, la Russie, à cheval entre l’Europe et l’Asie, est le plus grand pays du monde.')
  );
  L('GP1',
    [H('Un seul pays, mille paysages', 'Des gratte-ciel de la Défense aux champs de lavande de Provence, en passant par les falaises d’Étretat : la France change de visage tous les 100 km.'), H('Ouvre l’œil', 'Regarde par la fenêtre de l’école : vois-tu des immeubles, des champs, des montagnes ou la mer ? Tu viens de lire un paysage !')],
    [
      H('Le paysage de ville', 'En ville (on dit aussi « paysage urbain »), il y a beaucoup de bâtiments, de rues, de commerces et d’habitants sur une petite surface. Autour, la banlieue.'),
      H('Le paysage de campagne', 'À la campagne (le « paysage rural »), on voit des champs, des prairies, des fermes, des forêts et des villages. Il y a peu d’habitants.'),
      H('La montagne et le littoral', 'En montagne : sommets, pentes, vallées, stations de ski. Au bord de la mer, le littoral : plages, falaises, ports, dunes. Ces deux paysages attirent beaucoup de touristes.'),
    ],
    H('Pour aller plus loin', 'Les paysages ne sont presque jamais « naturels » en France : les champs, les haies, les forêts plantées, les ports, tout a été transformé par les hommes depuis des milliers d’années. Le géographe étudie justement comment les hommes habitent et transforment leur espace.')
  );
  L('GH1',
    [H('D’où vient l’eau du robinet ?', 'Tu ouvres le robinet, l’eau coule. Mais avant d’arriver chez toi, elle a fait un long voyage : rivière, usine, château d’eau, tuyaux…'), H('Le courant, d’où vient-il ?', 'Quand tu allumes la lumière, l’électricité vient de très loin : d’une centrale, d’un barrage ou d’une éolienne.')],
    [
      H('Le voyage de l’eau', 'On pompe l’eau dans une rivière ou une nappe souterraine. Une usine la rend potable. Elle est stockée dans un château d’eau, puis arrive au robinet. Après usage, la station d’épuration la nettoie avant de la rendre à la rivière.'),
      H('Les énergies', 'Pour s’éclairer, se chauffer, se déplacer, on utilise de l’énergie. Certaines sont renouvelables : le soleil, le vent, l’eau. D’autres s’épuisent : le pétrole, le gaz, le charbon, l’uranium.'),
      H('L’électricité en France', 'En France, environ deux tiers de l’électricité vient des centrales nucléaires. Le reste vient surtout des barrages, des éoliennes et des panneaux solaires.'),
      H('Consommer moins', 'Prendre une douche plutôt qu’un bain, fermer le robinet en se brossant les dents, éteindre la lumière : chaque geste préserve l’eau et l’énergie.'),
    ],
    H('Pour aller plus loin', 'Toute l’eau de la Terre tient dans une boule de 1 400 km de diamètre. Mais l’eau douce liquide, celle qu’on peut boire, n’est qu’une toute petite bille de 270 km ! C’est pour ça qu’il faut la protéger.')
  );
  L('GM2',
    [H('8 milliards', 'Si on comptait les habitants de la Terre, un par seconde, sans dormir, il faudrait plus de 250 ans ! Mais où vivent-ils tous ?'), H('Des terres pleines, des terres vides', 'Certains endroits sont noirs de monde, comme Tokyo. D’autres sont presque vides, comme le Sahara ou le Groenland. Pourquoi ?')],
    [
      H('Les foyers de peuplement', 'Plus de la moitié des humains vivent dans trois grands foyers : l’Asie de l’Est (Chine, Japon), l’Asie du Sud (Inde) et l’Europe. Ce sont des plaines, près des fleuves et des côtes.'),
      H('Les déserts humains', 'Il y a peu d’habitants là où il fait trop chaud et sec (le Sahara), trop froid (le Grand Nord, l’Antarctique), trop haut (les grandes montagnes) ou dans les forêts très denses (l’Amazonie).'),
      H('La densité', 'La densité, c’est le nombre d’habitants par km². On la calcule en divisant le nombre d’habitants par la superficie. 1 000 habitants sur 10 km² : 1 000 ÷ 10 = 100 habitants par km².'),
      H('Un monde de villes', 'Aujourd’hui, plus de la moitié des humains vivent en ville. Les plus grandes villes du monde, comme Tokyo, Delhi ou Shanghai, comptent plus de 25 millions d’habitants.'),
    ],
    H('Pour aller plus loin', 'Monaco est le pays le plus dense du monde : plus de 18 000 habitants par km² ! À l’opposé, la Mongolie compte à peine 2 habitants par km², et le Groenland moins de 1. La France est autour de 120.')
  );
})(typeof window !== 'undefined' ? window : globalThis);
