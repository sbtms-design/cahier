/* Hôtel des Étoiles : le hall d'accueil (décor, portes des matières, ascenseur, réception). Dessins originaux. */
(function (g) {
  const A = g.A;
  const K = () => A.house._k;

  const HALL = { nx: 11, ny: 9, wallH: 150 };
  const WALLC = { a: '#f4e4c4', b: '#e9d4ad', panel: '#8c3f45', trim: '#d9a441' };
  const FLOORC = { a: '#f1e9da', b: '#ddd0b8' };

  /* ----- Décor mural ----- */
  // texte posé à plat sur un mur
  function wallText(side, a, z, txt, size, fill) {
    const [x, y] = side === 'L' ? K().P(a, 0, z) : K().P(0, a, z);
    const m = side === 'L' ? '1,0.5,0,1' : '1,-0.5,0,1';
    return `<text transform="matrix(${m},${x.toFixed(1)},${y.toFixed(1)})" font-family="Verdana,Arial,sans-serif" font-size="${size}" font-weight="bold" fill="${fill}" text-anchor="middle">${txt}</text>`;
  }
  const subjectLook = {
    maths: { door: '#3d6fc4', icon: 'maths' },
    francais: { door: '#3f9a63', icon: 'livre' },
    anglais: { door: '#c4553d', icon: 'bulle' },
    culture: { door: '#8a5cc4', icon: 'globe' },
  };
  function door(side, a0, col, icon, open, locked) {
    const { shade, poly, P } = K();
    const wq = A.px.wq;
    const a1 = a0 + 1.3;
    let s = wq(side, a0 - 0.08, a1 + 0.08, 0, 92, '#5a3a2a'); // chambranle
    s += wq(side, a0, a1, 0, 86, open ? '#2a2233' : col);
    if (!open) {
      s += wq(side, a0 + 0.1, a0 + 0.6, 50, 78, shade(col, 1.15)) + wq(side, a0 + 0.7, a1 - 0.1, 50, 78, shade(col, 1.15));
      s += wq(side, a0 + 0.1, a0 + 0.6, 8, 42, shade(col, 0.88)) + wq(side, a0 + 0.7, a1 - 0.1, 8, 42, shade(col, 0.88));
      s += wq(side, a0 + 0.62, a0 + 0.68, 0, 86, shade(col, 0.7));
      s += wq(side, a0 + 0.5, a0 + 0.56, 40, 46, '#ffd23f') + wq(side, a0 + 0.74, a0 + 0.8, 40, 46, '#ffd23f');
    }
    // enseigne au-dessus
    s += wq(side, a0 + 0.2, a1 - 0.2, 98, 128, '#2b2440') + wq(side, a0 + 0.25, a1 - 0.25, 101, 125, shade(col, 1.05));
    const m = a0 + 0.65;
    const pt = (u, z) => (side === 'L' ? P(m + u, 0, z) : P(0, m + u, z));
    const pp = (arr) => poly(arr.map(([u, z]) => pt(u, z)), '#fff');
    if (icon === 'maths') s += pp([[-0.25, 115], [-0.05, 115], [-0.05, 112], [-0.25, 112]]) + pp([[-0.165, 119], [-0.135, 119], [-0.135, 108], [-0.165, 108]]) + pp([[0.05, 117], [0.25, 117], [0.25, 114], [0.05, 114]]) + pp([[0.05, 111], [0.25, 111], [0.25, 108], [0.05, 108]]);
    if (icon === 'livre') s += pp([[-0.28, 118], [-0.02, 116], [-0.02, 106], [-0.28, 108]]) + pp([[0.02, 116], [0.28, 118], [0.28, 108], [0.02, 106]]);
    if (icon === 'bulle') s += pp([[-0.25, 120], [0.25, 120], [0.25, 109], [-0.05, 109], [-0.15, 104], [-0.12, 109], [-0.25, 109]]);
    if (icon === 'globe') {
      const c = pt(0, 113);
      s += `<circle cx="${c[0]}" cy="${c[1]}" r="8" fill="#fff"/><ellipse cx="${c[0]}" cy="${c[1]}" rx="3.5" ry="8" fill="none" stroke="${col}" stroke-width="1.5"/><line x1="${c[0] - 8}" y1="${c[1]}" x2="${c[0] + 8}" y2="${c[1]}" stroke="${col}" stroke-width="1.5"/>`;
    }
    if (locked) {
      // planches clouées : bientôt
      s += poly([pt(-0.6, 60), pt(0.6, 30), pt(0.6, 22), pt(-0.6, 52)], '#c99a6b') + poly([pt(-0.6, 30), pt(0.6, 60), pt(0.6, 52), pt(-0.6, 22)], '#b4865a');
    }
    return s;
  }
  function elevator(side, a0) {
    const { shade } = K();
    const wq = A.px.wq;
    const a1 = a0 + 1.6;
    let s = wq(side, a0 - 0.12, a1 + 0.12, 0, 104, '#d9a441') + wq(side, a0, a1, 0, 96, '#5b6b84');
    s += wq(side, a0 + 0.04, a0 + 0.78, 0, 92, '#8fa3bf') + wq(side, a0 + 0.82, a1 - 0.04, 0, 92, '#7d92b0');
    s += wq(side, a0 + 0.1, a0 + 0.7, 70, 86, shade('#8fa3bf', 1.12)) + wq(side, a0 + 0.88, a1 - 0.1, 70, 86, shade('#7d92b0', 1.12));
    // indicateur d'étage
    s += wq(side, a0 + 0.45, a1 - 0.45, 108, 124, '#2b2440');
    const [cx, cy] = side === 'L' ? K().P(a0 + 0.8, 0, 116) : K().P(0, a0 + 0.8, 116);
    s += `<polygon points="${cx - 5},${cy + 3} ${cx + 5},${cy + 3} ${cx},${cy - 4}" fill="#ffd23f"/>`;
    // bouton d'appel
    s += wq(side, a1 + 0.2, a1 + 0.34, 44, 58, '#d9a441') + wq(side, a1 + 0.23, a1 + 0.31, 47, 55, '#ff7a5c');
    return s;
  }
  function windowArch(side, a0, w) {
    const { shade } = K();
    const wq = A.px.wq;
    let s = wq(side, a0 - 0.06, a0 + w + 0.06, 52, 130, '#fff') + wq(side, a0, a0 + w, 56, 126, '#9fd4ec');
    s += wq(side, a0, a0 + w, 56, 76, '#b8e2c4'); // collines
    s += wq(side, a0 + w / 2 - 0.03, a0 + w / 2 + 0.03, 56, 126, '#fff') + wq(side, a0, a0 + w, 89, 93, '#fff');
    s += wq(side, a0 - 0.1, a0 + w + 0.1, 48, 54, shade('#fff', 0.85));
    return s;
  }
  function board(side, a0) {
    const wq = A.px.wq;
    let s = wq(side, a0, a0 + 1.4, 58, 106, '#7a5232') + wq(side, a0 + 0.08, a0 + 1.32, 62, 102, '#c99a6b');
    // feuilles et étoiles
    s += wq(side, a0 + 0.18, a0 + 0.55, 76, 98, '#fff') + wq(side, a0 + 0.65, a0 + 1.0, 70, 92, '#fff6b0') + wq(side, a0 + 0.95, a0 + 1.25, 80, 99, '#cfe3f7');
    s += wq(side, a0 + 0.24, a0 + 0.5, 90, 92, '#5a8fd6') + wq(side, a0 + 0.24, a0 + 0.44, 85, 87, '#5a8fd6') + wq(side, a0 + 0.24, a0 + 0.48, 80, 82, '#5a8fd6');
    s += wq(side, a0 + 0.72, a0 + 0.78, 74, 88, '#4fae7a') + wq(side, a0 + 0.82, a0 + 0.88, 74, 84, '#4fae7a') + wq(side, a0 + 0.92, a0 + 0.98, 74, 80, '#4fae7a');
    return s;
  }
  // portes : celles des enfants portent leur portrait (dessiné par-dessus), les autres un numéro en laiton
  function hallExtra(owners) {
    let s = '';
    const wq = A.px.wq;
    for (let i = 0; i < 4; i++) {
      const o = owners[i];
      const a0 = 0.45 + i * 2.1;
      s += door('R', a0, o ? o.color : '#8a5a3c', null, false, false);
      if (!o) s += wq('R', a0 + 0.5, a0 + 0.8, 106, 118, '#d9a441');
    }
    s += elevator('L', 0.5);
    // tableau
    s += wq('L', 2.75, 4.05, 62, 108, '#d9a441') + wq('L', 2.85, 3.95, 66, 104, '#9fd4ec') + wq('L', 2.85, 3.95, 66, 80, '#7cc08a') + A.px.wq('L', 3.3, 3.6, 80, 92, '#4f9a62');
    // emblème de l'hôtel (sans texte)
    s += wq('L', 5.2, 7.8, 112, 140, '#2b2440') + wq('L', 5.28, 7.72, 115, 137, '#3a3157');
    for (const [a, z, r] of [[6.5, 126, 9], [5.7, 124, 4], [7.3, 124, 4]]) {
      const [x, y] = K().P(a, 0, z);
      s += `<polygon points="${x},${y - r} ${x + r * 0.3},${y - r * 0.3} ${x + r},${y - r * 0.15} ${x + r * 0.35},${y + r * 0.25} ${x + r * 0.55},${y + r} ${x},${y + r * 0.5} ${x - r * 0.55},${y + r} ${x - r * 0.35},${y + r * 0.25} ${x - r},${y - r * 0.15} ${x - r * 0.3},${y - r * 0.3}" fill="#ffd23f"/>`;
    }
    s += windowArch('L', 9.1, 1.3);
    for (const a of [4.6, 8.4]) s += A.px.wq('L', a - 0.08, a + 0.08, 84, 100, '#d9a441') + A.px.wq('L', a - 0.14, a + 0.14, 100, 108, '#fff3c4');
    return s;
  }
  // tapis rouge vers la réception
  const hallTile = (x, y) => {
    if ((x === 5 || x === 6) && y >= 2) return y % 2 ? '#9c3a3f' : '#a8434a';
    if ((x === 4 || x === 7) && y >= 2) return null;
    return null;
  };

  /* ----- Mobilier du hall (dessiné à l'origine) ----- */
  const PROPS = {
    desk: (w, d) => {
      const { box } = K();
      let s = box(0.05, 0.1, 0, w - 0.1, d - 0.2, 36, '#8c3f45');
      s += box(0.05, d - 0.16, 4, w - 0.1, 0.06, 26, '#a54c53');
      s += box(0, 0.05, 36, w, d - 0.1, 4, '#f1e9da');
      s += box(0.05, d - 0.15, 32, w - 0.1, 0.05, 3, '#d9a441');
      s += box(w - 1.1, 0.25, 40, 0.4, 0.3, 3, '#3a3f44') + box(w - 1.05, 0.3, 43, 0.06, 0.25, 16, '#2a2f33') + box(w - 1.0, 0.31, 46, 0.03, 0.22, 11, '#7fd3e6');
      s += K().ell(1.0, 0.5, 40, 6, 3, '#d9a441') + K().ell(1.0, 0.5, 44, 4.5, 4, '#ffd23f');
      return s;
    },
    robot: () => {
      const { box, ell, P } = K();
      let s = box(0.3, 0.3, 0, 0.4, 0.4, 8, '#4a5a6e');
      s += box(0.32, 0.32, 8, 0.36, 0.36, 30, '#7fb6c9') + box(0.3, 0.3, 38, 0.4, 0.4, 24, '#a9d6e2');
      s += box(0.42, 0.7, 44, 0.0, 0.0, 0, '#000');
      const [ex, ey] = P(0.55, 0.7, 50);
      s += `<rect x="${ex - 9}" y="${ey - 6}" width="18" height="9" fill="#1d2a3a"/><rect x="${ex - 6}" y="${ey - 4}" width="3" height="4" fill="#6ff0c8"/><rect x="${ex + 3}" y="${ey - 4}" width="3" height="4" fill="#6ff0c8"/>`;
      s += box(0.48, 0.48, 62, 0.04, 0.04, 10, '#555') + ell(0.5, 0.5, 74, 3, 3, '#ff5c5c');
      return s;
    },
    fountain: (w, d) => {
      const { ell, P } = K();
      const [cx, cy] = P(w / 2, d / 2);
      let s = ell(w / 2, d / 2, 0, 56, 28, '#c9bfae') + `<rect x="${cx - 56}" y="${cy - 14}" width="112" height="14" fill="#c9bfae"/>` + ell(w / 2, d / 2, 14, 56, 28, '#e6ddcb') + ell(w / 2, d / 2, 14, 48, 23, '#5fb6da') + ell(w / 2, d / 2, 15, 36, 17, '#7cc8e6');
      s += `<rect x="${cx - 4}" y="${cy - 44}" width="8" height="30" fill="#e6ddcb"/>` + ell(w / 2, d / 2, 44, 18, 8, '#e6ddcb') + ell(w / 2, d / 2, 45, 14, 6, '#7cc8e6');
      s += `<rect x="${cx - 1}" y="${cy - 64}" width="2" height="18" fill="#bfe9f7"/>` + ell(w / 2, d / 2, 64, 5, 3, '#dff6ff');
      return s;
    },
    vitrine: (w, d) => {
      const { box, ell } = K();
      let s = box(0.1, 0.1, 0, w - 0.2, d - 0.2, 10, '#6e452c') + box(0.12, 0.12, 10, w - 0.24, d - 0.24, 56, '#bfe3f0') + box(0.1, 0.1, 66, w - 0.2, d - 0.2, 5, '#6e452c');
      s += box(0.12, 0.12, 36, w - 0.24, d - 0.24, 2, '#e2d6c0');
      s += ell(0.5, 0.5, 22, 5, 3, '#ffd23f') + ell(0.5, 1.3, 22, 5, 3, '#c0c6cc') + ell(0.5, 0.9, 46, 5, 3, '#d9a441') + ell(0.5, 1.5, 46, 4, 4, '#ff8fa3');
      return s;
    },
    chariot: () => {
      const { box, ell } = K();
      let s = box(0.15, 0.2, 4, 0.7, 0.6, 3, '#d9a441') + box(0.15, 0.2, 7, 0.04, 0.04, 54, '#d9a441') + box(0.81, 0.2, 7, 0.04, 0.04, 54, '#d9a441') + box(0.15, 0.2, 58, 0.7, 0.04, 3, '#d9a441');
      s += box(0.22, 0.3, 7, 0.55, 0.4, 18, '#5a8fd6') + box(0.26, 0.34, 25, 0.45, 0.32, 14, '#e0675a') + box(0.3, 0.4, 39, 0.3, 0.25, 10, '#4fae7a');
      s += ell(0.2, 0.75, 2, 3, 2, '#333') + ell(0.8, 0.75, 2, 3, 2, '#333');
      return s;
    },
  };

  // Définition du hall pour le moteur
  function hallDef(opts = {}) {
    const M = K().M;
    const props = [
      { key: 'desk', x: 4, y: 1, w: 4, d: 1, svg: () => PROPS.desk(4, 1), spot: 'desk', hh: 40 },
      { key: 'robot', x: 6, y: 0, w: 1, d: 1, svg: PROPS.robot, spot: 'desk', hh: 76 },
      { key: 'fountain', x: 2, y: 5, w: 2, d: 2, svg: () => PROPS.fountain(2, 2), hh: 50 },
      { key: 'vitrine', x: 10, y: 2, w: 1, d: 2, svg: () => PROPS.vitrine(1, 2), hh: 72 },
      { key: 'canape1', x: 8, y: 7, w: 2, d: 1, svg: () => M.canape(0, 0, 2, 1, '#2f6f73'), hh: 30 },
      { key: 'plante1', x: 4, y: 0, w: 1, d: 1, svg: () => M.plante(0, 0, 1, 1, '#4fae7a'), hh: 50 },
      { key: 'plante2', x: 10, y: 0, w: 1, d: 1, svg: () => M.plante(0, 0, 1, 1, '#3f9a63'), hh: 50 },
      { key: 'plante3', x: 10, y: 8, w: 1, d: 1, svg: () => M.plante(0, 0, 1, 1, '#4fae7a'), hh: 50 },
      { key: 'chariot', x: 8, y: 0, w: 1, d: 1, svg: PROPS.chariot, hh: 60 },
      { key: 'lampe1', x: 7, y: 7, w: 1, d: 1, svg: () => M.lampe(0, 0, 1, 1, '#fff3c4'), hh: 66 },
    ];
    const owners = opts.owners || [];
    const spots = [];
    for (let i = 0; i < 4; i++) spots.push({ id: 'door:' + i, owner: owners[i] && owners[i].id, tile: [0, 1 + i * 2], wall: ['R', 0.4 + i * 2.1, 1.8 + i * 2.1], plate: [0, 1.1 + i * 2.1, 113] });
    spots.push({ id: 'lift', tile: [1, 0], wall: ['L', 0.4, 2.3] });
    spots.push({ id: 'desk', tile: [6, 2] });
    return {
      key: 'hall|' + owners.map((o) => (o ? o.color : '-')).join(','),
      nx: HALL.nx,
      ny: HALL.ny,
      wallH: HALL.wallH,
      topPad: 26,
      wall: WALLC,
      floor: FLOORC,
      tile: hallTile,
      extra: () => hallExtra(owners),
      props,
      spots,
      actors: opts.actors || [],
    };
  }

  A.hotel = A.hotel || {};
  Object.assign(A.hotel, { hallDef, PROPS, wallText, door });
})(typeof window !== 'undefined' ? window : globalThis);

/* ===================== Espaces de l'hôtel : nouveaux objets, murs, sols, espaces ===================== */
(function (g) {
  const A = g.A;
  const k = A.house._k;
  const { box, ell, shade, P, poly } = k;
  const wq = (side, s, u0, u1, z0, z1, c) => A.px.wq(side, s + u0, s + u1, z0, z1, c);
  const legs = (x, y, w, d, h, c, inset = 0.12) => [[inset, inset], [w - inset - 0.06, inset], [inset, d - inset - 0.06], [w - inset - 0.06, d - inset - 0.06]].map(([a, b]) => box(x + a, y + b, 0, 0.06, 0.06, h, c)).join('');
  const rect = (cx, cy, w, h, c) => `<rect x="${(cx - w / 2).toFixed(1)}" y="${(cy - h).toFixed(1)}" width="${w}" height="${h}" fill="${c}"/>`;

  Object.assign(k.M, {
    /* --- Salle de sport --- */
    tapiscourse: (x, y, w, d, c) => {
      const rot = w < d;
      const L = rot ? d : w;
      const bx = (a, b, z, ww, dd, h, col) => (rot ? box(x + b, y + a, z, dd, ww, h, col) : box(x + a, y + b, z, ww, dd, h, col));
      return bx(0.1, 0.2, 0, L - 0.2, 0.6, 8, '#3a3f44') + bx(0.2, 0.25, 8, L - 0.5, 0.5, 2, '#22262a') + bx(L - 0.3, 0.2, 8, 0.06, 0.06, 50, '#6b7178') + bx(L - 0.3, 0.74, 8, 0.06, 0.06, 50, '#6b7178') + bx(L - 0.36, 0.18, 52, 0.18, 0.64, 12, c) + bx(L - 0.3, 0.3, 58, 0.04, 0.4, 6, '#6ff0c8');
    },
    halteres: (x, y, w, d, c) => {
      let s = box(x + 0.15, y + 0.3, 0, 0.7, 0.4, 8, '#3a3f44') + box(x + 0.2, y + 0.35, 8, 0.6, 0.3, 26, '#555b62') + box(x + 0.18, y + 0.33, 34, 0.64, 0.34, 3, '#3a3f44');
      for (const [z, u] of [[12, 0.3], [12, 0.55], [26, 0.3], [26, 0.55], [38, 0.42]]) s += ell(x + u, y + 0.5, z, 4, 4, c) + ell(x + u + 0.15, y + 0.5, z, 4, 4, c);
      return s;
    },
    velo: (x, y, w, d, c) => box(x + 0.2, y + 0.4, 0, 0.6, 0.2, 4, '#3a3f44') + box(x + 0.25, y + 0.45, 4, 0.12, 0.1, 30, c) + box(x + 0.6, y + 0.45, 4, 0.12, 0.1, 40, c) + box(x + 0.2, y + 0.42, 32, 0.2, 0.16, 4, '#222') + box(x + 0.58, y + 0.35, 44, 0.16, 0.3, 3, '#555') + ell(x + 0.45, y + 0.5, 14, 8, 8, '#2a2f33') + ell(x + 0.45, y + 0.5, 14, 4, 4, '#888'),
    banc_muscu: (x, y, w, d, c) => {
      const rot = w < d;
      return legs(x, y, w, d, 14, '#3a3f44', 0.3) + box(x + 0.2, y + 0.3, 14, w - 0.4, d - 0.6, 6, c) + (rot ? box(x + 0.15, y + 0.4, 20, w - 0.3, 0.04, 40, '#6b7178') + box(x + 0.05, y + 0.38, 54, w - 0.1, 0.08, 3, '#9aa0a8') + box(x + 0.05, y + 0.32, 50, 0.08, 0.2, 12, '#222') + box(x + w - 0.13, y + 0.32, 50, 0.08, 0.2, 12, '#222') : box(x + 0.4, y + 0.15, 20, 0.04, d - 0.3, 40, '#6b7178') + box(x + 0.38, y + 0.05, 54, 0.08, d - 0.1, 3, '#9aa0a8') + box(x + 0.32, y + 0.05, 50, 0.2, 0.08, 12, '#222') + box(x + 0.32, y + d - 0.13, 50, 0.2, 0.08, 12, '#222'));
    },
    sacfrappe: (x, y, w, d, c) => box(x + 0.3, y + 0.3, 0, 0.4, 0.4, 4, '#3a3f44') + box(x + 0.47, y + 0.47, 4, 0.06, 0.06, 90, '#6b7178') + box(x + 0.35, y + 0.35, 28, 0.3, 0.3, 46, c) + box(x + 0.33, y + 0.33, 72, 0.34, 0.34, 4, shade(c, 0.7)),
    gymball: (x, y, w, d, c) => ell(x + 0.5, y + 0.5, 0, 14, 6, 'rgba(0,0,0,.18)') + ell(x + 0.5, y + 0.5, 17, 17, 17, c) + ell(x + 0.42, y + 0.42, 24, 6, 5, shade(c, 1.25)),
    tapisgym: (x, y, w, d, c) => box(x + 0.05, y + 0.05, 0, w - 0.1, d - 0.1, 3, c) + box(x + 0.15, y + 0.15, 3, w - 0.3, d - 0.3, 0.5, shade(c, 1.12)),
    ring: (x, y, w, d, c) => {
      let s = box(x + 0.05, y + 0.05, 0, w - 0.1, d - 0.1, 10, '#3a3f44') + box(x + 0.1, y + 0.1, 10, w - 0.2, d - 0.2, 2, '#e9e4da');
      for (const [a, b] of [[0.1, 0.1], [w - 0.18, 0.1], [0.1, d - 0.18], [w - 0.18, d - 0.18]]) s += box(x + a, y + b, 12, 0.08, 0.08, 40, a < 0.2 && b < 0.2 ? '#5a8fd6' : '#c0392b');
      for (const z of [24, 34, 46]) s += box(x + 0.13, y + 0.13, z, w - 0.26, 0.02, 2, c) + box(x + 0.13, y + 0.13, z, 0.02, d - 0.26, 2, c);
      return s;
    },
    /* --- Piscine --- */
    bassin: (x, y, w, d, c) => {
      let s = box(x + 0.02, y + 0.02, 0, w - 0.04, d - 0.04, 10, c) + box(x + 0.22, y + 0.22, 0, w - 0.44, d - 0.44, 9, '#3fa9d4') + box(x + 0.22, y + 0.22, 9, w - 0.44, d - 0.44, 0.5, '#6cc7ea');
      for (let i = 0; i < 4; i++) s += ell(x + 0.6 + i * ((w - 1.2) / 3), y + d / 2 + (i % 2 ? 0.25 : -0.2), 10, 7, 2, '#bfeaf8');
      s += box(x + w - 0.5, y + 0.1, 10, 0.04, 0.04, 22, '#c0c6cc') + box(x + w - 0.3, y + 0.1, 10, 0.04, 0.04, 22, '#c0c6cc');
      return s;
    },
    transat: (x, y, w, d, c) => {
      const rot = w < d;
      return (rot ? legs(x, y, w, d - 0.5, 8, '#c0c6cc', 0.2) : legs(x, y, w - 0.5, d, 8, '#c0c6cc', 0.2)) + (rot ? box(x + 0.25, y + 0.15, 8, w - 0.5, d - 0.7, 3, c) + box(x + 0.25, y + d - 0.6, 8, w - 0.5, 0.15, 26, shade(c, 0.9)) : box(x + 0.15, y + 0.25, 8, w - 0.7, d - 0.5, 3, c) + box(x + w - 0.6, y + 0.25, 8, 0.15, d - 0.5, 26, shade(c, 0.9)));
    },
    parasol: (x, y, w, d, c) => {
      const [cx, cy] = P(x + 0.5, y + 0.5, 70);
      return box(x + 0.4, y + 0.4, 0, 0.2, 0.2, 4, '#c0c6cc') + box(x + 0.48, y + 0.48, 4, 0.04, 0.04, 70, '#eee') + `<polygon points="${cx - 34},${cy + 14} ${cx},${cy - 8} ${cx + 34},${cy + 14} ${cx},${cy + 22}" fill="${c}"/><polygon points="${cx - 12},${cy + 18} ${cx},${cy - 8} ${cx + 12},${cy + 18}" fill="#fff"/>`;
    },
    plongeoir: (x, y, w, d, c) => box(x + 0.2, y + 0.3, 0, 0.6, 0.4, 30, '#c0c6cc') + box(x + 0.25, y + 0.1, 30, 0.5, 0.85, 3, c) + box(x + 0.25, y + 0.3, 8, 0.04, 0.04, 22, '#888'),
    bouee: (x, y, w, d, c) => ell(x + 0.5, y + 0.5, 0, 16, 8, 'rgba(0,0,0,.15)') + ell(x + 0.5, y + 0.5, 6, 17, 9, c) + ell(x + 0.5, y + 0.5, 8, 7, 4, '#2a6f8c') + ell(x + 0.7, y + 0.3, 14, 5, 6, '#ffd23f') + ell(x + 0.78, y + 0.26, 16, 2, 1.5, '#e0675a'),
    douche: (x, y, w, d, c) => box(x + 0.15, y + 0.15, 0, 0.7, 0.7, 3, '#dfe6ea') + box(x + 0.45, y + 0.2, 3, 0.06, 0.06, 80, '#c0c6cc') + box(x + 0.35, y + 0.2, 80, 0.3, 0.3, 4, c) + box(x + 0.48, y + 0.25, 30, 0.02, 0.02, 40, '#9fd8ea'),
    toboggan: (x, y, w, d, c) => {
      const rot = w < d;
      const [a, b] = rot ? [P(x + 0.5, y + 0.2, 50), P(x + 0.5, y + d - 0.1, 4)] : [P(x + 0.2, y + 0.5, 50), P(x + w - 0.1, y + 0.5, 4)];
      return box(x + 0.1, y + 0.1, 0, 0.5, 0.5, 50, '#c0c6cc') + box(x + 0.1, y + 0.1, 50, 0.5, 0.5, 3, '#9aa0a8') + `<polygon points="${a[0] - 10},${a[1]} ${a[0] + 10},${a[1] - 2} ${b[0] + 10},${b[1] - 2} ${b[0] - 10},${b[1]}" fill="${c}"/><polygon points="${a[0] - 6},${a[1] + 2} ${a[0] + 6},${a[1]} ${b[0] + 6},${b[1]} ${b[0] - 6},${b[1] + 2}" fill="${shade(c, 1.25)}"/>`;
    },
    /* --- Cinéma --- */
    ecran: (x, y, w, d, c) => {
      const rot = w < d;
      return rot ? box(x + 0.1, y + 0.1, 0, 0.2, d - 0.2, 100, '#1d1a2b') + box(x + 0.3, y + 0.2, 20, 0.02, d - 0.4, 74, c) + box(x + 0.1, y + 0.05, 0, 0.3, 0.08, 100, '#7a1f2a') + box(x + 0.1, y + d - 0.13, 0, 0.3, 0.08, 100, '#7a1f2a') : box(x + 0.1, y + 0.1, 0, w - 0.2, 0.2, 100, '#1d1a2b') + box(x + 0.2, y + 0.3, 20, w - 0.4, 0.02, 74, c) + box(x + 0.05, y + 0.1, 0, 0.08, 0.3, 100, '#7a1f2a') + box(x + w - 0.13, y + 0.1, 0, 0.08, 0.3, 100, '#7a1f2a');
    },
    sieges: (x, y, w, d, c) => {
      const rot = w < d;
      const n = Math.max(w, d) * 2;
      let s = '';
      for (let i = 0; i < n; i++) {
        const u = 0.05 + i * 0.5;
        s += rot ? box(x + 0.15, y + u, 0, 0.7, 0.42, 14, shade(c, 0.85)) + box(x + 0.15, y + u, 14, 0.18, 0.42, 22, c) : box(x + u, y + 0.15, 0, 0.42, 0.7, 14, shade(c, 0.85)) + box(x + u, y + 0.15, 14, 0.42, 0.18, 22, c);
      }
      return s;
    },
    popcorn: (x, y, w, d, c) => box(x + 0.2, y + 0.2, 0, 0.6, 0.6, 30, c) + box(x + 0.22, y + 0.22, 30, 0.56, 0.56, 34, '#cfeef7') + box(x + 0.25, y + 0.25, 30, 0.5, 0.5, 16, '#fff3b0') + box(x + 0.2, y + 0.2, 64, 0.6, 0.6, 8, c) + ell(x + 0.5, y + 0.5, 72, 8, 4, '#ffd23f'),
    projecteur: (x, y, w, d, c) => legs(x, y, w, d, 30, '#3a3f44', 0.3) + box(x + 0.25, y + 0.25, 30, 0.5, 0.5, 18, c) + ell(x + 0.7, y + 0.7, 39, 6, 6, '#fff6b0') + ell(x + 0.35, y + 0.35, 52, 7, 7, '#3a3f44'),
    affiche: null,
    /* --- Observatoire --- */
    grandtelescope: (x, y, w, d, c) => {
      const [a] = [P(x + w / 2, y + d / 2, 26)];
      return box(x + 0.4, y + 0.4, 0, w - 0.8, d - 0.8, 26, '#5b6b84') + `<polygon points="${a[0] - 10},${a[1]} ${a[0] + 8},${a[1] - 6} ${a[0] + 52},${a[1] - 76} ${a[0] + 36},${a[1] - 86}" fill="${c}"/><polygon points="${a[0] + 36},${a[1] - 86} ${a[0] + 52},${a[1] - 76} ${a[0] + 56},${a[1] - 82} ${a[0] + 40},${a[1] - 92}" fill="#ffd23f"/>` + ell(x + w / 2, y + d / 2, 26, 14, 7, '#3a3f44');
    },
    globe: (x, y, w, d, c) => box(x + 0.35, y + 0.35, 0, 0.3, 0.3, 6, '#6e452c') + box(x + 0.48, y + 0.48, 6, 0.04, 0.04, 22, '#d9a441') + ell(x + 0.5, y + 0.5, 42, 16, 16, c) + ell(x + 0.44, y + 0.46, 46, 6, 4, '#4fae7a') + ell(x + 0.58, y + 0.56, 36, 4, 3, '#4fae7a'),
    planetes: (x, y, w, d, c) => {
      let s = box(x + 0.35, y + 0.35, 0, 0.3, 0.3, 4, '#3a3f44') + box(x + 0.48, y + 0.48, 4, 0.04, 0.04, 40, '#888') + ell(x + 0.5, y + 0.5, 44, 9, 9, '#ffd23f');
      const pl = [['#5a8fd6', 0.15, 0.5, 40], ['#e0675a', 0.85, 0.5, 48], ['#9a6fd0', 0.5, 0.12, 36], [c, 0.5, 0.88, 52]];
      for (const [col, u, v, z] of pl) s += ell(x + u, y + v, z, 4, 4, col);
      return s;
    },
    lunette: (x, y, w, d, c) => {
      const a = P(x + 0.5, y + 0.5, 0),
        t = P(x + 0.5, y + 0.5, 34);
      return `<g stroke="#444" stroke-width="3"><line x1="${a[0] - 10}" y1="${a[1] + 4}" x2="${t[0]}" y2="${t[1]}"/><line x1="${a[0] + 10}" y1="${a[1] + 4}" x2="${t[0]}" y2="${t[1]}"/></g><polygon points="${t[0] - 14},${t[1] + 4} ${t[0] - 8},${t[1] + 10} ${t[0] + 16},${t[1] - 12} ${t[0] + 10},${t[1] - 18}" fill="${c}"/>`;
    },
    feu: (x, y, w, d, c) => {
      const [cx, cy] = P(x + 0.5, y + 0.5);
      return ell(x + 0.5, y + 0.5, 0, 18, 9, '#6b7178') + ell(x + 0.5, y + 0.5, 2, 12, 6, '#3a3f44') + `<polygon points="${cx - 9},${cy - 2} ${cx},${cy - 30} ${cx + 9},${cy - 2}" fill="${c}"/><polygon points="${cx - 5},${cy - 2} ${cx},${cy - 18} ${cx + 5},${cy - 2}" fill="#ffd23f"/>`;
    },
  });
  delete k.M.affiche;
  Object.assign(k.W, {
    espalier: (side, s, c) => {
      let o = '';
      o += wq(side, s, 0.12, 0.2, 4, 104, c) + wq(side, s, 0.8, 0.88, 4, 104, c);
      for (let z = 14; z < 104; z += 12) o += wq(side, s, 0.2, 0.8, z, z + 3, shade(c, 1.15));
      return o;
    },
    affiche: (side, s, c) => wq(side, s, 0.15, 0.85, 40, 100, '#1d1a2b') + wq(side, s, 0.2, 0.8, 44, 96, c) + wq(side, s, 0.3, 0.7, 70, 88, '#ffd23f') + wq(side, s, 0.25, 0.75, 52, 58, '#fff'),
    cartecielm: (side, s, c) => {
      let o = wq(side, s, 0.1, 0.9, 46, 102, '#d9a441') + wq(side, s, 0.14, 0.86, 49, 99, c);
      for (const [u, z] of [[0.25, 90], [0.4, 70], [0.55, 84], [0.7, 60], [0.78, 92], [0.3, 56]]) o += wq(side, s, u, u + 0.04, z, z + 3, '#fff');
      return o;
    },
    chrono: (side, s, c) => wq(side, s, 0.15, 0.85, 72, 96, '#1d1a2b') + wq(side, s, 0.2, 0.8, 76, 92, c) + wq(side, s, 0.26, 0.36, 79, 89, '#1d1a2b') + wq(side, s, 0.42, 0.52, 79, 89, '#1d1a2b') + wq(side, s, 0.6, 0.7, 79, 89, '#1d1a2b'),
    bouee_mur: (side, s, c) => {
      const [x, y] = side === 'L' ? P(s + 0.5, 0, 72) : P(0, s + 0.5, 72);
      return `<ellipse cx="${x}" cy="${y}" rx="11" ry="14" fill="${c}"/><ellipse cx="${x}" cy="${y}" rx="5" ry="7" fill="${side === 'L' ? '#cfe8f2' : '#bfe0ee'}"/><rect x="${x - 11}" y="${y - 2}" width="22" height="4" fill="#fff"/>`;
    },
  });

  const vif = ['#e0675a', '#5a8fd6', '#4fae7a', '#e2b33b', '#9a6fd0'];
  const NEW = [
    { id: 'tapiscourse', name: 'Tapis de course', price: 220, model: 'tapiscourse', kind: 'floor', w: 2, d: 1, color: '#e0675a', colors: vif, cat: 'sport', hh: 60 },
    { id: 'halteres', name: 'Râtelier d’haltères', price: 140, model: 'halteres', kind: 'floor', w: 1, d: 1, color: '#e0675a', colors: vif, cat: 'sport' },
    { id: 'velo', name: 'Vélo d’appartement', price: 180, model: 'velo', kind: 'floor', w: 1, d: 1, color: '#5a8fd6', colors: vif, cat: 'sport' },
    { id: 'banc_muscu', name: 'Banc de musculation', price: 200, model: 'banc_muscu', kind: 'floor', w: 2, d: 1, color: '#2f3b5c', colors: ['#2f3b5c', '#e0675a', '#4fae7a'], cat: 'sport' },
    { id: 'sacfrappe', name: 'Sac de frappe', price: 150, model: 'sacfrappe', kind: 'floor', w: 1, d: 1, color: '#c0392b', colors: ['#c0392b', '#2f3b5c', '#4fae7a'], cat: 'sport', hh: 90 },
    { id: 'gymball', name: 'Ballon de gym', price: 40, model: 'gymball', kind: 'floor', w: 1, d: 1, color: '#9a6fd0', colors: vif, cat: 'sport' },
    { id: 'tapisgym', name: 'Tapis de gym', price: 50, model: 'tapisgym', kind: 'floor', w: 2, d: 1, color: '#5a8fd6', colors: vif, cat: 'sport', flat: true },
    { id: 'ring', name: 'Ring de boxe', price: 600, model: 'ring', kind: 'floor', w: 3, d: 3, color: '#e0675a', colors: ['#e0675a', '#fff', '#ffd23f'], cat: 'sport', hh: 50 },
    { id: 'espalier', name: 'Espalier', price: 120, model: 'espalier', kind: 'wall', color: '#c99a6b', colors: ['#c99a6b', '#e0675a', '#5a8fd6'], cat: 'sport' },
    { id: 'chrono', name: 'Chronomètre géant', price: 80, model: 'chrono', kind: 'wall', color: '#ff7a5c', colors: ['#ff7a5c', '#6ff0c8', '#ffd23f'], cat: 'sport' },
    { id: 'bassin', name: 'Grand bassin', price: 700, model: 'bassin', kind: 'floor', w: 3, d: 2, color: '#f1ede4', colors: ['#f1ede4', '#d8d2c6', '#ffd6a0'], cat: 'piscine', hh: 14 },
    { id: 'transat', name: 'Transat', price: 90, model: 'transat', kind: 'floor', w: 2, d: 1, color: '#ffd23f', colors: ['#ffd23f', '#e0675a', '#5a8fd6', '#4fae7a'], cat: 'piscine' },
    { id: 'parasol', name: 'Parasol', price: 80, model: 'parasol', kind: 'floor', w: 1, d: 1, color: '#e0675a', colors: vif, cat: 'piscine', hh: 80 },
    { id: 'plongeoir', name: 'Plongeoir', price: 250, model: 'plongeoir', kind: 'floor', w: 1, d: 1, color: '#5a8fd6', colors: ['#5a8fd6', '#e0675a', '#fff'], cat: 'piscine' },
    { id: 'bouee', name: 'Bouée canard', price: 60, model: 'bouee', kind: 'floor', w: 1, d: 1, color: '#ffd23f', colors: ['#ffd23f', '#ff8fa3', '#4fae7a'], cat: 'piscine' },
    { id: 'douche', name: 'Douche de piscine', price: 110, model: 'douche', kind: 'floor', w: 1, d: 1, color: '#c0c6cc', colors: ['#c0c6cc', '#ffd23f'], cat: 'piscine', hh: 84 },
    { id: 'toboggan', name: 'Toboggan', price: 450, model: 'toboggan', kind: 'floor', w: 2, d: 1, color: '#e0675a', colors: ['#e0675a', '#ffd23f', '#4fae7a', '#9a6fd0'], cat: 'piscine', hh: 56 },
    { id: 'bouee_mur', name: 'Bouée de sauvetage', price: 50, model: 'bouee_mur', kind: 'wall', color: '#e0675a', colors: ['#e0675a', '#ffd23f'], cat: 'piscine' },
    { id: 'ecran', name: 'Grand écran', price: 450, model: 'ecran', kind: 'floor', w: 3, d: 1, color: '#dfe9f5', colors: ['#dfe9f5', '#8fd3e8', '#ffd6a0'], cat: 'cinema', hh: 100 },
    { id: 'sieges', name: 'Rangée de fauteuils', price: 260, model: 'sieges', kind: 'floor', w: 2, d: 1, color: '#c0392b', colors: ['#c0392b', '#2f3b5c', '#9a6fd0'], cat: 'cinema' },
    { id: 'popcorn', name: 'Machine à pop-corn', price: 200, model: 'popcorn', kind: 'floor', w: 1, d: 1, color: '#e0675a', colors: ['#e0675a', '#5a8fd6'], cat: 'cinema', hh: 76 },
    { id: 'projecteur', name: 'Projecteur', price: 180, model: 'projecteur', kind: 'floor', w: 1, d: 1, color: '#3a3f44', colors: ['#3a3f44', '#e2b33b'], cat: 'cinema' },
    { id: 'affiche', name: 'Affiche de film', price: 60, model: 'affiche', kind: 'wall', color: '#5a8fd6', colors: vif, cat: 'cinema' },
    { id: 'grandtelescope', name: 'Grand télescope', price: 650, model: 'grandtelescope', kind: 'floor', w: 2, d: 2, color: '#f1ede4', colors: ['#f1ede4', '#5a8fd6', '#e0675a'], cat: 'ciel', hh: 100 },
    { id: 'globe', name: 'Globe terrestre', price: 140, model: 'globe', kind: 'floor', w: 1, d: 1, color: '#5a8fd6', colors: ['#5a8fd6', '#2f9c95'], cat: 'ciel', hh: 60 },
    { id: 'planetes', name: 'Maquette des planètes', price: 220, model: 'planetes', kind: 'floor', w: 1, d: 1, color: '#4fae7a', cat: 'ciel', hh: 56 },
    { id: 'lunette', name: 'Lunette d’astronome', price: 160, model: 'lunette', kind: 'floor', w: 1, d: 1, color: '#2f3b5c', colors: ['#2f3b5c', '#e0675a', '#e2b33b'], cat: 'ciel' },
    { id: 'feu', name: 'Brasero', price: 120, model: 'feu', kind: 'floor', w: 1, d: 1, color: '#ff7a5c', cat: 'ciel' },
    { id: 'cartecielm', name: 'Carte du ciel', price: 70, model: 'cartecielm', kind: 'wall', color: '#1d2350', cat: 'ciel' },
  ];
  for (const it of NEW) if (!A.item(it.id)) A.CATALOG.push(it);
  // étiquettes de catégories
  const cats = [['sport', 'Sport'], ['piscine', 'Piscine'], ['cinema', 'Cinéma'], ['ciel', 'Étoiles']];
  for (const c of cats) if (!A.SHOPCATS.some((x) => x[0] === c[0])) A.SHOPCATS.splice(A.SHOPCATS.length - 2, 0, c);

  const add = (list, arr) => arr.forEach((x) => !list.some((y) => y.id === x.id) && list.push(x));
  add(A.WALLS, [
    { id: 'w12', name: 'Velours rouge', price: 90, a: '#7a2633', b: '#6b202c' },
    { id: 'w13', name: 'Béton', price: 60, a: '#c3c6ca', b: '#b4b8bd' },
    { id: 'w14', name: 'Faïence piscine', price: 80, a: '#e3f4f8', b: '#d2ecf2', stripes: '#9fd8ea' },
  ]);
  add(A.FLOORS, [
    { id: 'f10', name: 'Sol sportif', price: 70, a: '#e39a54', b: '#d98e48' },
    { id: 'f11', name: 'Mosaïque', price: 80, a: '#bfe8f2', b: '#a8dcea' },
    { id: 'f12', name: 'Moquette de cinéma', price: 70, a: '#4a2d5c', b: '#432852' },
    { id: 'g4', name: 'Toit-terrasse', price: 0, a: '#a2a6ad', b: '#979ba2', out: true },
  ]);
  const addRoom = (r) => !A.ROOMTYPES.some((x) => x.type === r.type) && A.ROOMTYPES.push(r);
  addRoom({ type: 'sport', name: 'Salle de sport', price: 500, wall: 'w13', floor: 'f10' });
  addRoom({ type: 'cinema', name: 'Cinéma', price: 600, wall: 'w12', floor: 'f12' });
  addRoom({ type: 'piscine', name: 'Piscine', price: 700, wall: 'w14', floor: 'f11' });
  addRoom({ type: 'observatoire', name: 'Observatoire sur le toit', price: 900, wall: 'w4', floor: 'g4', out: true, night: true });
  // catégorie de boutique conseillée pour chaque espace
  for (const h of [{ id: 'bandeau', name: 'Bandeau de sport', price: 30 }, { id: 'astro', name: 'Casque d’astronaute', price: 300 }]) if (!A.PERSO.hats.some((x) => x.id === h.id)) A.PERSO.hats.push(h);
  if (A.avatar) A.PERSO.styles = A.avatar.STYLES;
  /* ----- Salle de bain (lavabo, toilettes, baignoire) ----- */
  Object.assign(k.M, {
    lavabo: (x, y, w, d, c) => k.box(x + 0.42, y + 0.4, 0, 0.16, 0.2, 34, '#f1ede4') + k.box(x + 0.15, y + 0.2, 34, 0.7, 0.6, 9, c) + k.box(x + 0.25, y + 0.3, 41, 0.5, 0.4, 3, '#9fd8ea') + k.box(x + 0.47, y + 0.22, 43, 0.06, 0.06, 12, '#adb5bd'),
    toilettes: (x, y, w, d, c) => k.box(x + 0.3, y + 0.32, 0, 0.36, 0.36, 22, '#f6f3ee') + k.ell(x + 0.48, y + 0.5, 22, 13, 8, c) + k.ell(x + 0.48, y + 0.5, 23, 8, 5, '#dfe6ea') + k.box(x + 0.15, y + 0.25, 0, 0.18, 0.5, 46, '#f6f3ee') + k.box(x + 0.14, y + 0.24, 46, 0.2, 0.52, 3, c),
    baignoire: (x, y, w, d, c) => k.box(x + 0.05, y + 0.05, 0, w - 0.1, d - 0.1, 30, c) + k.box(x + 0.15, y + 0.15, 28, w - 0.3, d - 0.3, 3, '#9fd8ea') + k.ell(x + w * 0.35, y + d * 0.45, 32, 7, 4, '#ffffff') + k.ell(x + w * 0.55, y + d * 0.55, 32, 9, 5, '#ffffff') + k.box(x + 0.08, y + d / 2 - 0.05, 30, 0.06, 0.1, 14, '#adb5bd'),
  });
  for (const it of [
    { id: 'lavabo', name: 'Lavabo', price: 120, model: 'lavabo', kind: 'floor', w: 1, d: 1, color: '#f6f3ee', colors: ['#f6f3ee', '#9fd8ea', '#ff8fa3'], cat: 'bain', hh: 60 },
    { id: 'toilettes', name: 'Toilettes', price: 120, model: 'toilettes', kind: 'floor', w: 1, d: 1, color: '#f6f3ee', colors: ['#f6f3ee', '#5a8fd6', '#e2b33b'], cat: 'bain', hh: 50 },
    { id: 'baignoire', name: 'Baignoire', price: 260, model: 'baignoire', kind: 'floor', w: 2, d: 1, color: '#f6f3ee', colors: ['#f6f3ee', '#ff8fa3', '#5a8fd6'], cat: 'bain', hh: 40 },
  ])
    if (!A.item(it.id)) A.CATALOG.push(it);
  if (!A.SHOPCATS.some((x) => x[0] === 'bain')) A.SHOPCATS.splice(A.SHOPCATS.length - 2, 0, ['bain', 'Salle de bain']);
  addRoom({ type: 'bain', name: 'Salle de bain', price: 350, wall: 'w14', floor: 'f7' });
  A.hotel.ROOMCAT = { chambre: 'chambre', salon: 'salon', cuisine: 'cuisine', jeux: 'jeux', jardin: 'jardin', grenier: 'tout', sport: 'sport', cinema: 'cinema', piscine: 'piscine', observatoire: 'ciel', bain: 'bain' };
})(typeof window !== 'undefined' ? window : globalThis);
