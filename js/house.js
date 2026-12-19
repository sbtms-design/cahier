/* Maison isométrique : une pièce à meubler avec les pièces gagnées. Dessin original, en SVG. */
(function (g) {
  const A = g.A;
  const N = 8; // pièce de 8 × 8 cases (hôtel ; les anciennes pièces 6 × 6 y tiennent)
  const TW = 64,
    TH = 32,
    WALL = 120;
  const OX = N * (TW / 2) + 10,
    OY = WALL + 14;
  const P = (x, y, z = 0) => [OX + ((x - y) * TW) / 2, OY + ((x + y) * TH) / 2 - z];
  const pts = (arr) => arr.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');
  const poly = (arr, fill, extra = '') => `<polygon points="${pts(arr)}" fill="${fill}" ${extra}/>`;

  const shade = (hex, k) => {
    if (hex.length === 4) hex = '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255,
      gg = (n >> 8) & 255,
      b = n & 255;
    r = Math.max(0, Math.min(255, Math.round(r * k)));
    gg = Math.max(0, Math.min(255, Math.round(gg * k)));
    b = Math.max(0, Math.min(255, Math.round(b * k)));
    return '#' + ((1 << 24) | (r << 16) | (gg << 8) | b).toString(16).slice(1);
  };
  // pavé : coin (x,y) au sol, hauteur de base z, taille w (axe x), d (axe y), h
  const box = (x, y, z, w, d, h, col) => {
    const top = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)];
    const left = [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)];
    const right = [P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)];
    return poly(left, shade(col, 0.78)) + poly(right, shade(col, 0.62)) + poly(top, col);
  };
  const ell = (x, y, z, rx, ry, col, extra = '') => {
    const [cx, cy] = P(x, y, z);
    return `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rx}" ry="${ry}" fill="${col}" ${extra}/>`;
  };

  /* ----- Modèles d'objets. (x,y) = coin de la case, w,d = emprise (déjà tournée) ----- */
  const M = {
    lit: (x, y, w, d, c) => {
      const rot = w < d; // tête de lit contre le fond (côté x ou y le plus petit)
      return (
        box(x + 0.05, y + 0.05, 0, w - 0.1, d - 0.1, 14, '#8a5a3c') +
        (rot ? box(x + 0.05, y + 0.05, 0, w - 0.1, 0.12, 42, '#6e452c') : box(x + 0.05, y + 0.05, 0, 0.12, d - 0.1, 42, '#6e452c')) +
        box(x + 0.17, y + 0.1, 14, w - 0.27, d - 0.2, 8, '#f4f1ea') +
        (rot ? box(x + 0.2, y + 0.22, 22, w - 0.4, 0.4, 6, '#ffffff') : box(x + 0.22, y + 0.2, 22, 0.4, d - 0.4, 6, '#ffffff')) +
        (rot ? box(x + 0.1, y + 0.75, 14, w - 0.2, d - 0.85, 10, c) : box(x + 0.75, y + 0.1, 14, w - 0.85, d - 0.2, 10, c))
      );
    },
    canape: (x, y, w, d, c) => {
      const rot = w < d;
      return (
        box(x + 0.1, y + 0.1, 0, w - 0.2, d - 0.2, 16, c) +
        (rot ? box(x + 0.1, y + 0.1, 16, 0.25, d - 0.2, 18, shade(c, 0.9)) : box(x + 0.1, y + 0.1, 16, w - 0.2, 0.25, 18, shade(c, 0.9))) +
        (rot ? box(x + 0.1, y + 0.1, 16, w - 0.2, 0.2, 9, shade(c, 0.85)) + box(x + 0.1, y + d - 0.3, 16, w - 0.2, 0.2, 9, shade(c, 0.85)) : box(x + 0.1, y + 0.1, 16, 0.2, d - 0.2, 9, shade(c, 0.85)) + box(x + w - 0.3, y + 0.1, 16, 0.2, d - 0.2, 9, shade(c, 0.85)))
      );
    },
    fauteuil: (x, y, w, d, c) => box(x + 0.15, y + 0.15, 0, 0.7, 0.7, 14, c) + box(x + 0.15, y + 0.15, 14, 0.7, 0.2, 18, shade(c, 0.9)) + box(x + 0.15, y + 0.15, 14, 0.15, 0.7, 9, shade(c, 0.85)),
    bureau: (x, y, w, d, c) => {
      let s = '';
      for (const [a, b] of [[0.1, 0.1], [w - 0.18, 0.1], [0.1, d - 0.18], [w - 0.18, d - 0.18]]) s += box(x + a, y + b, 0, 0.08, 0.08, 26, '#5b4a3f');
      return s + box(x + 0.05, y + 0.05, 26, w - 0.1, d - 0.1, 4, c) + box(x + 0.3, y + 0.25, 30, 0.45, 0.3, 3, '#3a3f44') + box(x + 0.3, y + 0.25, 33, 0.05, 0.3, 16, '#2a2f33');
    },
    chaise: (x, y, w, d, c) => {
      let s = '';
      for (const [a, b] of [[0.25, 0.25], [0.65, 0.25], [0.25, 0.65], [0.65, 0.65]]) s += box(x + a, y + b, 0, 0.07, 0.07, 16, '#4a3a30');
      return s + box(x + 0.22, y + 0.22, 16, 0.55, 0.55, 3, c) + box(x + 0.22, y + 0.22, 19, 0.55, 0.07, 20, c);
    },
    etagere: (x, y, w, d, c) => {
      let s = box(x + 0.05, y + 0.1, 0, 0.9, 0.35, 70, c);
      const bc = ['#e0675a', '#5a8fd6', '#e2b33b', '#4fae7a', '#9a6fd0'];
      for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) s += box(x + 0.1 + i * 0.16, y + 0.45, 6 + r * 22, 0.12, 0.04, 14 - (i % 2) * 3, bc[(i + r) % 5]);
      return s;
    },
    plante: (x, y, w, d, c) => box(x + 0.35, y + 0.35, 0, 0.3, 0.3, 14, '#c7743f') + ell(x + 0.5, y + 0.5, 34, 15, 15, c) + ell(x + 0.42, y + 0.45, 44, 10, 10, shade(c, 1.15)) + ell(x + 0.6, y + 0.55, 26, 11, 9, shade(c, 0.85)),
    cactus: (x, y, w, d, c) => box(x + 0.38, y + 0.38, 0, 0.24, 0.24, 10, '#e2b33b') + box(x + 0.44, y + 0.44, 10, 0.12, 0.12, 30, c) + box(x + 0.3, y + 0.46, 20, 0.14, 0.08, 12, c),
    lampe: (x, y, w, d, c) => box(x + 0.4, y + 0.4, 0, 0.2, 0.2, 3, '#444') + box(x + 0.48, y + 0.48, 3, 0.04, 0.04, 50, '#555') + box(x + 0.3, y + 0.3, 50, 0.4, 0.4, 16, c),
    tapis: (x, y, w, d, c) => box(x + 0.1, y + 0.1, 0, w - 0.2, d - 0.2, 1.5, c) + box(x + 0.35, y + 0.35, 1.5, w - 0.7, d - 0.7, 0.5, shade(c, 1.2)),
    aquarium: (x, y, w, d, c) => box(x + 0.1, y + 0.2, 0, 0.8, 0.6, 22, '#5b4a3f') + box(x + 0.12, y + 0.22, 22, 0.76, 0.56, 26, '#8fd3e8') + ell(x + 0.5, y + 0.55, 32, 6, 3, '#ff8c42') + ell(x + 0.35, y + 0.45, 40, 4, 2, '#ffd23f'),
    telescope: (x, y, w, d, c) => {
      const [a] = [P(x + 0.5, y + 0.5, 0)];
      const [t] = [P(x + 0.5, y + 0.5, 34)];
      return `<g stroke="#444" stroke-width="3"><line x1="${a[0] - 10}" y1="${a[1] + 4}" x2="${t[0]}" y2="${t[1]}"/><line x1="${a[0] + 10}" y1="${a[1] + 4}" x2="${t[0]}" y2="${t[1]}"/><line x1="${a[0]}" y1="${a[1] + 8}" x2="${t[0]}" y2="${t[1]}"/></g><line x1="${t[0] - 16}" y1="${t[1] + 8}" x2="${t[0] + 18}" y2="${t[1] - 18}" stroke="${c}" stroke-width="9" stroke-linecap="round"/>`;
    },
    tele: (x, y, w, d, c) => {
      const rot = w < d;
      return box(x + 0.1, y + 0.2, 0, w - 0.2, d - 0.4, 18, '#6e452c') + (rot ? box(x + 0.4, y + 0.2, 18, 0.08, d - 0.4, 34, '#1d2226') : box(x + 0.2, y + 0.4, 18, w - 0.4, 0.08, 34, '#1d2226')) + (rot ? '' : box(x + 0.25, y + 0.47, 22, w - 0.5, 0.02, 26, c));
    },
    pouf: (x, y, w, d, c) => ell(x + 0.5, y + 0.5, 0, 22, 11, shade(c, 0.7)) + `<rect x="${P(x + 0.5, y + 0.5)[0] - 22}" y="${P(x + 0.5, y + 0.5)[1] - 16}" width="44" height="16" fill="${shade(c, 0.8)}"/>` + ell(x + 0.5, y + 0.5, 16, 22, 11, c),
    coffre: (x, y, w, d, c) => box(x + 0.15, y + 0.25, 0, 0.7, 0.5, 18, c) + box(x + 0.13, y + 0.23, 18, 0.74, 0.54, 6, shade(c, 0.85)) + box(x + 0.45, y + 0.75, 8, 0.1, 0.02, 8, '#e2b33b'),
    tresor: (x, y, w, d, c) => box(x + 0.15, y + 0.25, 0, 0.7, 0.5, 18, '#8a5a3c') + box(x + 0.13, y + 0.23, 18, 0.74, 0.54, 7, '#6e452c') + box(x + 0.15, y + 0.25, 25, 0.7, 0.5, 2, '#e2b33b') + ell(x + 0.5, y + 0.5, 30, 9, 4, '#ffd23f'),
    trophee: (x, y, w, d, c) => box(x + 0.25, y + 0.3, 0, 0.5, 0.4, 24, '#6e452c') + box(x + 0.42, y + 0.45, 24, 0.16, 0.12, 6, '#e2b33b') + ell(x + 0.5, y + 0.5, 46, 10, 5, '#ffd23f') + box(x + 0.46, y + 0.48, 30, 0.08, 0.06, 14, '#e2b33b'),
    console: (x, y, w, d, c) => box(x + 0.2, y + 0.3, 0, 0.6, 0.4, 8, '#2a2f33') + box(x + 0.25, y + 0.35, 8, 0.5, 0.3, 2, c) + ell(x + 0.7, y + 0.7, 1, 6, 3, '#555'),
  };
  // Objets muraux : dessinés sur le mur de gauche (le long de x, y=0) ou de droite (le long de y, x=0)
  const W = {
    poster: (side, s, c) => {
      const a = side === 'L' ? [P(s + 0.15, 0, 95), P(s + 0.85, 0, 95), P(s + 0.85, 0, 45), P(s + 0.15, 0, 45)] : [P(0, s + 0.15, 95), P(0, s + 0.85, 95), P(0, s + 0.85, 45), P(0, s + 0.15, 45)];
      const b = side === 'L' ? [P(s + 0.25, 0, 88), P(s + 0.75, 0, 88), P(s + 0.75, 0, 60), P(s + 0.25, 0, 60)] : [P(0, s + 0.25, 88), P(0, s + 0.75, 88), P(0, s + 0.75, 60), P(0, s + 0.25, 60)];
      return poly(a, '#fff') + poly(b, c);
    },
    cadre: (side, s, c) => {
      const a = side === 'L' ? [P(s + 0.2, 0, 90), P(s + 0.8, 0, 90), P(s + 0.8, 0, 55), P(s + 0.2, 0, 55)] : [P(0, s + 0.2, 90), P(0, s + 0.8, 90), P(0, s + 0.8, 55), P(0, s + 0.2, 55)];
      const m = side === 'L' ? [P(s + 0.3, 0, 62), P(s + 0.5, 0, 82), P(s + 0.7, 0, 62)] : [P(0, s + 0.3, 62), P(0, s + 0.5, 82), P(0, s + 0.7, 62)];
      return poly(a, '#6e452c') + poly(a.map((p, i) => [p[0] + (i === 0 || i === 3 ? 3 : -3), p[1] + (i < 2 ? 3 : -3)]), '#bfe3f0') + poly(m, c);
    },
    horloge: (side, s, c) => {
      let pts1 = [];
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const u = 0.5 + 0.38 * Math.cos(a),
          z = 72 + 26 * Math.sin(a);
        pts1.push(side === 'L' ? P(s + u, 0, z) : P(0, s + u, z));
      }
      const ctr = side === 'L' ? P(s + 0.5, 0, 72) : P(0, s + 0.5, 72);
      const hh = side === 'L' ? P(s + 0.5, 0, 88) : P(0, s + 0.5, 88);
      const mh = side === 'L' ? P(s + 0.72, 0, 72) : P(0, s + 0.72, 72);
      return poly(pts1, c, 'stroke="#3b2a12" stroke-width="4"') + `<line x1="${ctr[0]}" y1="${ctr[1]}" x2="${hh[0]}" y2="${hh[1]}" stroke="#3b2a12" stroke-width="3"/><line x1="${ctr[0]}" y1="${ctr[1]}" x2="${mh[0]}" y2="${mh[1]}" stroke="#e0675a" stroke-width="3"/>`;
    },
    etoiles: (side, s, c) => {
      let o = '';
      for (const [u, z] of [[0.2, 90], [0.5, 70], [0.8, 95], [0.35, 55], [0.7, 50]]) {
        const p = side === 'L' ? P(s + u, 0, z) : P(0, s + u, z);
        o += `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${c}"/>`;
      }
      return o;
    },
  };


  /* ----- Nouveaux meubles ----- */
  const legs = (x, y, w, d, h, col, m = 0.1) => {
    let s = '';
    for (const [a, b] of [[m, m], [w - m - 0.08, m], [m, d - m - 0.08], [w - m - 0.08, d - m - 0.08]]) s += box(x + a, y + b, 0, 0.08, 0.08, h, col);
    return s;
  };
  const line2 = (p1, p2, col, wd = 2) => `<line x1="${p1[0].toFixed(1)}" y1="${p1[1].toFixed(1)}" x2="${p2[0].toFixed(1)}" y2="${p2[1].toFixed(1)}" stroke="${col}" stroke-width="${wd}" stroke-linecap="round"/>`;
  Object.assign(M, {
    armoire: (x, y, w, d, c) => box(x + 0.08, y + 0.15, 0, 0.84, 0.7, 92, c) + line2(P(x + 0.92, y + 0.5, 8), P(x + 0.92, y + 0.5, 86), shade(c, 0.45)) + box(x + 0.92, y + 0.38, 44, 0.02, 0.05, 8, '#e2b33b') + box(x + 0.92, y + 0.58, 44, 0.02, 0.05, 8, '#e2b33b'),
    commode: (x, y, w, d, c) => {
      let s = box(x + 0.1, y + 0.2, 0, 0.8, 0.6, 40, c);
      for (const z of [8, 21, 34]) s += line2(P(x + 0.9, y + 0.22, z), P(x + 0.9, y + 0.78, z), shade(c, 0.5), 1.5) + box(x + 0.9, y + 0.47, z - 6, 0.02, 0.06, 3, '#e2b33b');
      return s;
    },
    litsup: (x, y, w, d, c) => {
      const rot = w < d;
      const L = rot ? [0.12, d - 0.24] : [w - 0.24, 0.12];
      let s = '';
      for (const [a, b] of [[0.08, 0.08], [w - 0.16, 0.08], [0.08, d - 0.16], [w - 0.16, d - 0.16]]) s += box(x + a, y + b, 0, 0.08, 0.08, 96, '#6e452c');
      for (const z of [6, 52]) s += box(x + 0.1, y + 0.1, z, w - 0.2, d - 0.2, 8, '#8a5a3c') + box(x + 0.14, y + 0.14, z + 8, w - 0.28, d - 0.28, 6, '#f4f1ea') + (rot ? box(x + 0.14, y + 0.6, z + 8, w - 0.28, d - 0.75, 9, c) : box(x + 0.6, y + 0.14, z + 8, w - 0.75, d - 0.28, 9, c));
      return s + (rot ? '' : box(x + L[0], y + d - 0.12, 0, 0.06, 0.04, 70, '#a8754f'));
    },
    tablebasse: (x, y, w, d, c) => legs(x, y, w, d, 12, shade(c, 0.6)) + box(x + 0.05, y + 0.05, 12, w - 0.1, d - 0.1, 4, c) + ell(x + w * 0.35, y + d * 0.5, 18, 7, 3.5, '#fff'),
    table: (x, y, w, d, c) => legs(x, y, w, d, 28, shade(c, 0.6)) + box(x + 0.02, y + 0.02, 28, w - 0.04, d - 0.04, 4, c) + ell(x + w * 0.3, y + d * 0.5, 34, 8, 4, '#fff') + ell(x + w * 0.7, y + d * 0.5, 34, 8, 4, '#fff') + ell(x + w * 0.5, y + d * 0.45, 38, 5, 5, '#e0675a'),
    frigo: (x, y, w, d, c) => box(x + 0.12, y + 0.12, 0, 0.76, 0.76, 100, c) + line2(P(x + 0.88, y + 0.14, 62), P(x + 0.88, y + 0.86, 62), shade(c, 0.6), 1.5) + box(x + 0.88, y + 0.2, 70, 0.02, 0.05, 20, '#888') + box(x + 0.88, y + 0.2, 30, 0.02, 0.05, 20, '#888') + ell(x + 0.88, y + 0.6, 80, 4, 4, '#e0675a'),
    cuisiniere: (x, y, w, d, c) => {
      let s = box(x + 0.08, y + 0.08, 0, 0.84, 0.84, 36, c) + box(x + 0.08, y + 0.08, 36, 0.84, 0.84, 2, '#2a2f33');
      for (const [a, b] of [[0.3, 0.3], [0.7, 0.3], [0.3, 0.7], [0.7, 0.7]]) s += ell(x + a, y + b, 38, 7, 3.5, '#555', 'stroke="#888" stroke-width="1"');
      return s + box(x + 0.92, y + 0.2, 8, 0.01, 0.6, 20, '#2a2f33') + ell(x + 0.7, y + 0.3, 44, 8, 4, '#c0392b');
    },
    evier: (x, y, w, d, c) => box(x + 0.05, y + 0.05, 0, 0.9, 0.9, 36, c) + box(x + 0.05, y + 0.05, 36, 0.9, 0.9, 3, '#e8e4dc') + box(x + 0.25, y + 0.25, 36, 0.5, 0.5, 3.5, '#9fb3c0') + box(x + 0.48, y + 0.1, 39, 0.05, 0.05, 16, '#aaa') + box(x + 0.48, y + 0.1, 55, 0.05, 0.25, 3, '#aaa'),
    plan: (x, y, w, d, c) => box(x + 0.05, y + 0.05, 0, 0.9, 0.9, 36, c) + box(x + 0.05, y + 0.05, 36, 0.9, 0.9, 3, '#e8e4dc') + box(x + 0.25, y + 0.3, 39, 0.45, 0.3, 2, '#c99a6b') + ell(x + 0.7, y + 0.7, 44, 6, 6, '#e0675a') + ell(x + 0.6, y + 0.78, 42, 5, 5, '#4fae7a'),
    piano: (x, y, w, d, c) => {
      const rot = w < d;
      return rot ? box(x + 0.1, y + 0.05, 0, 0.35, d - 0.1, 64, c) + box(x + 0.45, y + 0.05, 30, 0.3, d - 0.1, 5, c) + box(x + 0.46, y + 0.08, 35, 0.22, d - 0.16, 1, '#fff') : box(x + 0.05, y + 0.1, 0, w - 0.1, 0.35, 64, c) + box(x + 0.05, y + 0.45, 30, w - 0.1, 0.3, 5, c) + box(x + 0.08, y + 0.46, 35, w - 0.16, 0.22, 1, '#fff');
    },
    babyfoot: (x, y, w, d, c) => {
      let s = legs(x, y, w, d, 22, '#5b4a3f', 0.15) + box(x + 0.08, y + 0.1, 22, w - 0.16, d - 0.2, 12, c) + box(x + 0.14, y + 0.16, 33, w - 0.28, d - 0.32, 1, '#3f9a63');
      const rot = w < d;
      for (let i = 1; i < 5; i++) s += rot ? line2(P(x - 0.05, y + (i * d) / 5, 40), P(x + w + 0.05, y + (i * d) / 5, 40), '#aaa', 2.5) : line2(P(x + (i * w) / 5, y - 0.05, 40), P(x + (i * w) / 5, y + d + 0.05, 40), '#aaa', 2.5);
      return s;
    },
    pingpong: (x, y, w, d, c) => {
      const rot = w < d;
      return legs(x, y, w, d, 26, '#444', 0.15) + box(x + 0.02, y + 0.05, 26, w - 0.04, d - 0.1, 3, c) + (rot ? box(x + 0.02, y + d / 2 - 0.01, 29, w - 0.04, 0.02, 8, '#eee') : box(x + w / 2 - 0.01, y + 0.05, 29, 0.02, d - 0.1, 8, '#eee')) + (rot ? line2(P(x + w / 2, y + 0.06, 29.5), P(x + w / 2, y + d - 0.06, 29.5), '#fff', 1) : line2(P(x + 0.03, y + d / 2, 29.5), P(x + w - 0.03, y + d / 2, 29.5), '#fff', 1));
    },
    arcade: (x, y, w, d, c) => box(x + 0.15, y + 0.2, 0, 0.7, 0.6, 84, c) + box(x + 0.85, y + 0.28, 46, 0.02, 0.44, 28, '#1d2226') + box(x + 0.86, y + 0.32, 50, 0.01, 0.36, 20, '#6ff0c8') + box(x + 0.85, y + 0.2, 32, 0.15, 0.6, 4, shade(c, 0.8)) + ell(x + 0.93, y + 0.4, 37, 3, 3, '#e0675a') + ell(x + 0.93, y + 0.6, 37, 3, 3, '#ffd23f'),
    robot: (x, y, w, d, c) => box(x + 0.35, y + 0.4, 0, 0.1, 0.1, 14, '#555') + box(x + 0.55, y + 0.4, 0, 0.1, 0.1, 14, '#555') + box(x + 0.3, y + 0.32, 14, 0.4, 0.3, 22, c) + box(x + 0.35, y + 0.35, 36, 0.3, 0.25, 16, shade(c, 1.15)) + ell(x + 0.6, y + 0.62, 46, 2.5, 2.5, '#6ff0c8') + ell(x + 0.45, y + 0.62, 46, 2.5, 2.5, '#6ff0c8') + box(x + 0.48, y + 0.45, 52, 0.04, 0.04, 8, '#555') + ell(x + 0.5, y + 0.47, 61, 3, 3, '#e0675a'),
    fusee: (x, y, w, d, c) => {
      const b = P(x + 0.5, y + 0.5, 0),
        t = P(x + 0.5, y + 0.5, 80);
      return ell(x + 0.5, y + 0.5, 0, 18, 9, '#555') + `<rect x="${b[0] - 11}" y="${t[1] + 20}" width="22" height="${b[1] - t[1] - 24}" rx="8" fill="${c}"/><path d="M${b[0] - 11} ${t[1] + 22} Q${b[0]} ${t[1] - 6} ${b[0] + 11} ${t[1] + 22}Z" fill="#e0675a"/><circle cx="${b[0]}" cy="${t[1] + 38}" r="5" fill="#8fd3e8" stroke="#fff" stroke-width="2"/><path d="M${b[0] - 11} ${b[1] - 18} l-8 12 h8Z M${b[0] + 11} ${b[1] - 18} l8 12 h-8Z" fill="#e0675a"/>`;
    },
    dino: (x, y, w, d, c) => {
      const b = P(x + 0.5, y + 0.5, 0);
      return ell(x + 0.5, y + 0.5, 0, 18, 8, 'rgba(0,0,0,.15)') + `<g fill="${c}"><ellipse cx="${b[0]}" cy="${b[1] - 16}" rx="16" ry="13"/><ellipse cx="${b[0] + 10}" cy="${b[1] - 36}" rx="8" ry="9"/><rect x="${b[0] + 4}" y="${b[1] - 36}" width="8" height="18"/><path d="M${b[0] - 14} ${b[1] - 14} q-14 2 -16 -8 q8 6 16 0Z"/><rect x="${b[0] - 8}" y="${b[1] - 6}" width="6" height="7"/><rect x="${b[0] + 4}" y="${b[1] - 6}" width="6" height="7"/></g><circle cx="${b[0] + 12}" cy="${b[1] - 38}" r="1.8" fill="#222"/><path d="M${b[0] - 8} ${b[1] - 29} l4 -6 l4 6 l4 -6 l4 6" fill="none" stroke="${shade(c, 0.7)}" stroke-width="2.5"/>`;
    },
    ballon: (x, y, w, d, c) => ell(x + 0.5, y + 0.5, 0, 12, 5, 'rgba(0,0,0,.15)') + ell(x + 0.5, y + 0.5, 13, 13, 13, c) + `<path d="M${P(x + 0.5, y + 0.5, 13)[0] - 13} ${P(x + 0.5, y + 0.5, 13)[1]} h26 M${P(x + 0.5, y + 0.5, 13)[0]} ${P(x + 0.5, y + 0.5, 13)[1] - 13} v26" stroke="#222" stroke-width="1.5" fill="none"/>`,
    niche: (x, y, w, d, c) => {
      const s = box(x + 0.15, y + 0.15, 0, 0.7, 0.7, 30, c);
      const roof = [P(x + 0.1, y + 0.1, 30), P(x + 0.1, y + 0.9, 30), P(x + 0.5, y + 0.9, 52), P(x + 0.5, y + 0.1, 52)];
      const roof2 = [P(x + 0.5, y + 0.1, 52), P(x + 0.5, y + 0.9, 52), P(x + 0.9, y + 0.9, 30), P(x + 0.9, y + 0.1, 30)];
      const door = [P(x + 0.85, y + 0.35, 0), P(x + 0.85, y + 0.65, 0), P(x + 0.85, y + 0.65, 18), P(x + 0.85, y + 0.35, 18)];
      return s + poly(roof, '#b5523b') + poly(roof2, '#8f3f2d') + poly(door, '#2a1f18') + ell(x + 0.95, y + 0.7, 4, 7, 5, '#c99a6b') + ell(x + 1.0, y + 0.72, 10, 4, 4, '#c99a6b');
    },
    chat: (x, y, w, d, c) => ell(x + 0.5, y + 0.5, 0, 20, 10, '#e0675a') + ell(x + 0.5, y + 0.5, 4, 17, 8, '#f4a593') + ell(x + 0.5, y + 0.5, 10, 12, 7, c) + ell(x + 0.65, y + 0.45, 15, 6, 5, c) + `<path d="M${P(x + 0.65, y + 0.45, 15)[0] - 5} ${P(x + 0.65, y + 0.45, 15)[1] - 3} l2 -6 l3 4Z M${P(x + 0.65, y + 0.45, 15)[0] + 5} ${P(x + 0.65, y + 0.45, 15)[1] - 3} l-2 -6 l-3 4Z" fill="${c}"/>`,
    arbre: (x, y, w, d, c) => box(x + 0.44, y + 0.44, 0, 0.12, 0.12, 40, '#7a4e2d') + ell(x + 0.5, y + 0.5, 60, 26, 24, c) + ell(x + 0.35, y + 0.55, 50, 16, 14, shade(c, 0.85)) + ell(x + 0.6, y + 0.4, 72, 15, 13, shade(c, 1.15)),
    sapin: (x, y, w, d, c) => {
      const b = P(x + 0.5, y + 0.5, 0);
      let s = box(x + 0.4, y + 0.4, 0, 0.2, 0.2, 10, '#b5523b');
      for (const [z, r] of [[10, 26], [32, 20], [52, 14]]) s += `<path d="M${b[0] - r} ${b[1] - z} L${b[0]} ${b[1] - z - 30} L${b[0] + r} ${b[1] - z}Z" fill="${c}"/>`;
      s += `<path d="M${b[0]} ${b[1] - 92} l3 6 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1Z" fill="#ffd23f"/>`;
      for (const [dx, dy, cc] of [[-10, -20, '#e0675a'], [8, -28, '#5a8fd6'], [-4, -45, '#ffd23f'], [6, -58, '#e0675a'], [-14, -38, '#fff']]) s += `<circle cx="${b[0] + dx}" cy="${b[1] + dy}" r="3" fill="${cc}"/>`;
      return s;
    },
    fleurs: (x, y, w, d, c) => {
      let s = box(x + 0.15, y + 0.3, 0, 0.7, 0.4, 10, '#a8754f');
      for (const [u, v, cc] of [[0.3, 0.45, c], [0.5, 0.5, '#ffd23f'], [0.7, 0.45, c], [0.4, 0.55, '#fff'], [0.6, 0.55, shade(c, 0.8)]]) s += line2(P(x + u, y + v, 10), P(x + u, y + v, 22), '#3f9a63', 2) + ell(x + u, y + v, 24, 5, 5, cc);
      return s;
    },
    banc: (x, y, w, d, c) => {
      const rot = w < d;
      return legs(x, y, w, d, 14, '#444', 0.15) + (rot ? box(x + 0.25, y + 0.1, 14, 0.5, d - 0.2, 3, c) + box(x + 0.25, y + 0.1, 17, 0.08, d - 0.2, 20, c) : box(x + 0.1, y + 0.25, 14, w - 0.2, 0.5, 3, c) + box(x + 0.1, y + 0.25, 17, w - 0.2, 0.08, 20, c));
    },
    barbecue: (x, y, w, d, c) => legs(x, y, 1, 1, 22, '#444', 0.25) + box(x + 0.2, y + 0.2, 22, 0.6, 0.6, 12, c) + box(x + 0.22, y + 0.22, 34, 0.56, 0.56, 1, '#2a2f33') + ell(x + 0.4, y + 0.5, 36, 5, 2.5, '#c0392b') + ell(x + 0.6, y + 0.5, 36, 5, 2.5, '#c0392b') + ell(x + 0.5, y + 0.5, 50, 6, 4, 'rgba(200,200,200,.5)'),
    trampoline: (x, y, w, d, c) => legs(x, y, w, d, 16, '#333', 0.25) + ell(x + w / 2, y + d / 2, 16, 58, 29, c) + ell(x + w / 2, y + d / 2, 17, 48, 24, '#2a2f33'),
    piscine: (x, y, w, d, c) => box(x + 0.05, y + 0.05, 0, w - 0.1, d - 0.1, 16, c) + box(x + 0.2, y + 0.2, 0, w - 0.4, d - 0.4, 14, '#5fc3e4') + ell(x + 0.7, y + 0.9, 15, 8, 4, '#ffd23f') + ell(x + 1.3, y + 1.2, 15, 9, 4, '#e0675a', 'stroke="#fff" stroke-width="2"'),
    tente: (x, y, w, d, c) => {
      const top = P(x + w / 2, y + d / 2, 70);
      const a = P(x + 0.1, y + d - 0.1),
        b = P(x + w - 0.1, y + d - 0.1),
        e = P(x + w - 0.1, y + 0.1),
        f0 = P(x + 0.1, y + 0.1);
      return poly([f0, top, a], shade(c, 0.9)) + poly([e, top, f0], shade(c, 1.1)) + poly([a, top, b], shade(c, 0.8)) + poly([b, top, e], shade(c, 0.65)) + poly([P(x + w * 0.4, y + d - 0.1), top, P(x + w * 0.6, y + d - 0.1)], '#2a1f18');
    },
    balancoire: (x, y, w, d, c) => {
      const rot = w < d;
      const A1 = rot ? [P(x + 0.5, y + 0.1, 0), P(x + 0.5, y + 0.1, 80)] : [P(x + 0.1, y + 0.5, 0), P(x + 0.1, y + 0.5, 80)];
      const A2 = rot ? [P(x + 0.5, y + d - 0.1, 0), P(x + 0.5, y + d - 0.1, 80)] : [P(x + w - 0.1, y + 0.5, 0), P(x + w - 0.1, y + 0.5, 80)];
      const m1 = rot ? P(x + 0.5, y + d / 2 - 0.15, 80) : P(x + w / 2 - 0.15, y + 0.5, 80),
        m2 = rot ? P(x + 0.5, y + d / 2 + 0.15, 80) : P(x + w / 2 + 0.15, y + 0.5, 80);
      const s1 = rot ? P(x + 0.5, y + d / 2 - 0.15, 22) : P(x + w / 2 - 0.15, y + 0.5, 22),
        s2 = rot ? P(x + 0.5, y + d / 2 + 0.15, 22) : P(x + w / 2 + 0.15, y + 0.5, 22);
      return line2(A1[0], A1[1], c, 5) + line2(A2[0], A2[1], c, 5) + line2(A1[1], A2[1], c, 5) + line2(m1, s1, '#555', 1.5) + line2(m2, s2, '#555', 1.5) + line2(s1, s2, '#e0675a', 6);
    },
    cheminee: (x, y, w, d, c) => {
      const rot = w < d;
      return rot ? box(x + 0.05, y + 0.05, 0, 0.5, d - 0.1, 60, c) + box(x + 0.55, y + 0.4, 0, 0.01, d - 0.8, 30, '#2a1f18') + ell(x + 0.56, y + d / 2, 10, 5, 10, '#ff8c42') + ell(x + 0.56, y + d / 2, 8, 3, 6, '#ffd23f') + box(x, y, 60, 0.65, d, 4, shade(c, 0.8)) : box(x + 0.05, y + 0.05, 0, w - 0.1, 0.5, 60, c) + box(x + 0.4, y + 0.55, 0, w - 0.8, 0.01, 30, '#2a1f18') + ell(x + w / 2, y + 0.56, 10, 10, 5, '#ff8c42') + ell(x + w / 2, y + 0.56, 8, 6, 3, '#ffd23f') + box(x, y, 60, w, 0.65, 4, shade(c, 0.8));
    },
    enceinte: (x, y, w, d, c) => box(x + 0.25, y + 0.25, 0, 0.5, 0.5, 46, c) + ell(x + 0.75, y + 0.5, 30, 6, 9, '#2a2f33') + ell(x + 0.75, y + 0.5, 14, 4, 6, '#2a2f33'),
    peluche: (x, y, w, d, c) => {
      const b = P(x + 0.5, y + 0.5, 0);
      return `<g fill="${c}"><circle cx="${b[0] - 9}" cy="${b[1] - 40}" r="5"/><circle cx="${b[0] + 9}" cy="${b[1] - 40}" r="5"/><ellipse cx="${b[0]}" cy="${b[1] - 14}" rx="14" ry="13"/><circle cx="${b[0]}" cy="${b[1] - 33}" r="11"/></g><circle cx="${b[0] - 4}" cy="${b[1] - 34}" r="1.6" fill="#222"/><circle cx="${b[0] + 4}" cy="${b[1] - 34}" r="1.6" fill="#222"/><ellipse cx="${b[0]}" cy="${b[1] - 29}" rx="4" ry="3" fill="#fff"/>`;
    },
    guitare: (x, y, w, d, c) => {
      const b = P(x + 0.5, y + 0.5, 0);
      return `<ellipse cx="${b[0]}" cy="${b[1] - 14}" rx="13" ry="15" fill="${c}"/><ellipse cx="${b[0]}" cy="${b[1] - 34}" rx="10" ry="11" fill="${c}"/><circle cx="${b[0]}" cy="${b[1] - 22}" r="4" fill="#2a1f18"/><rect x="${b[0] - 2.5}" y="${b[1] - 82}" width="5" height="46" fill="#5b3a22"/><rect x="${b[0] - 5}" y="${b[1] - 90}" width="10" height="10" rx="2" fill="#5b3a22"/>`;
    },
    poubelle: (x, y, w, d, c) => box(x + 0.3, y + 0.3, 0, 0.4, 0.4, 26, c) + box(x + 0.27, y + 0.27, 26, 0.46, 0.46, 3, shade(c, 0.8)),
  });

  // Aide pour les objets muraux : quadrilatère sur le mur gauche (L) ou droit (R)
  const wq = (side, s, u0, u1, z0, z1) => (side === 'L' ? [P(s + u0, 0, z1), P(s + u1, 0, z1), P(s + u1, 0, z0), P(s + u0, 0, z0)] : [P(0, s + u0, z1), P(0, s + u1, z1), P(0, s + u1, z0), P(0, s + u0, z0)]);
  const wp = (side, s, u, z) => (side === 'L' ? P(s + u, 0, z) : P(0, s + u, z));
  Object.assign(W, {
    tvmur: (side, s, c) => poly(wq(side, s, 0.05, 0.95, 48, 96), '#1d2226') + poly(wq(side, s, 0.1, 0.9, 52, 92), c),
    tableau: (side, s, c) => poly(wq(side, s, 0.08, 0.92, 50, 96), '#8a5a3c') + poly(wq(side, s, 0.13, 0.87, 54, 92), c) + `<g stroke="#fff" stroke-width="1.5" fill="none" opacity=".85"><polyline points="${[wp(side, s, 0.25, 80), wp(side, s, 0.35, 70), wp(side, s, 0.45, 82)].map((p) => p.join(',')).join(' ')}"/><polyline points="${[wp(side, s, 0.55, 64), wp(side, s, 0.75, 64)].map((p) => p.join(',')).join(' ')}"/><polyline points="${[wp(side, s, 0.55, 74), wp(side, s, 0.7, 74)].map((p) => p.join(',')).join(' ')}"/></g>`,
    carte: (side, s, c) => poly(wq(side, s, 0.05, 0.95, 50, 94), '#cfe8f5') + poly(wq(side, s, 0.15, 0.4, 62, 86), c) + poly(wq(side, s, 0.5, 0.62, 56, 84), c) + poly(wq(side, s, 0.68, 0.88, 66, 88), c),
    guirlande: (side, s, c) => {
      let o = '';
      for (let i = 0; i <= 8; i++) {
        const u = i / 8,
          z = 100 - 10 * Math.sin(u * Math.PI);
        const p = wp(side, s, u, z);
        o += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.5" fill="${['#ffd23f', c, '#6ff0c8', '#ff8fa3'][i % 4]}"/>`;
      }
      return o;
    },
    miroir: (side, s, c) => {
      const pts1 = [];
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        pts1.push(wp(side, s, 0.5 + 0.28 * Math.cos(a), 72 + 30 * Math.sin(a)));
      }
      return poly(pts1, '#d7eef7', `stroke="${c}" stroke-width="5"`) + poly([wp(side, s, 0.4, 88), wp(side, s, 0.5, 92), wp(side, s, 0.35, 70)], 'rgba(255,255,255,.7)');
    },
    basket: (side, s, c) => {
      const r = wp(side, s, 0.5, 58);
      return poly(wq(side, s, 0.15, 0.85, 62, 100), '#fff', 'stroke="#555" stroke-width="2"') + poly(wq(side, s, 0.35, 0.65, 66, 82), 'none', `stroke="${c}" stroke-width="2"`) + `<ellipse cx="${r[0]}" cy="${r[1] + 6}" rx="13" ry="5" fill="none" stroke="${c}" stroke-width="3"/><path d="M${r[0] - 12} ${r[1] + 7} l4 14 h16 l4 -14" fill="none" stroke="#fff" stroke-width="1.2"/>`;
    },
    cible: (side, s, c) => {
      let o = '';
      [[0.36, 30, '#2a2f33'], [0.28, 23, c], [0.18, 15, '#fff'], [0.09, 7, c]].forEach(([ru, rz, cc]) => {
        const pp = [];
        for (let i = 0; i < 20; i++) {
          const a = (i / 20) * Math.PI * 2;
          pp.push(wp(side, s, 0.5 + ru * Math.cos(a), 72 + rz * Math.sin(a)));
        }
        o += poly(pp, cc);
      });
      return o;
    },
    fanions: (side, s, c) => {
      let o = '';
      for (let i = 0; i < 5; i++) o += poly([wp(side, s, i * 0.2, 100), wp(side, s, i * 0.2 + 0.2, 100), wp(side, s, i * 0.2 + 0.1, 84)], i % 2 ? c : '#ffd23f');
      return o;
    },
    etagmur: (side, s, c) => poly(wq(side, s, 0.05, 0.95, 64, 68), c) + poly(wq(side, s, 0.12, 0.3, 68, 84), '#e0675a') + poly(wq(side, s, 0.32, 0.42, 68, 80), '#5a8fd6') + poly(wq(side, s, 0.44, 0.54, 68, 86), '#e2b33b') + `<circle cx="${wp(side, s, 0.75, 76)[0]}" cy="${wp(side, s, 0.75, 76)[1]}" r="7" fill="#4fae7a"/>`,
    fenetre: (side, s, c) => poly(wq(side, s, 0.1, 0.9, 46, 100), '#fff') + poly(wq(side, s, 0.16, 0.84, 50, 96), c) + poly(wq(side, s, 0.48, 0.52, 50, 96), '#fff') + poly(wq(side, s, 0.16, 0.84, 72, 74), '#fff'),
  });

  /* ----- Catalogue ----- */
  const PAL = { bois: ['#c99a6b', '#8a5a3c', '#f1ede4', '#2f3b5c'], vif: ['#e0675a', '#5a8fd6', '#4fae7a', '#e2b33b', '#9a6fd0', '#2f9c95', '#ff8fa3'], doux: ['#5a8fd6', '#e0675a', '#4fae7a', '#9a6fd0', '#e2b33b', '#ff8fa3'] };
  A.CATALOG = [
    { id: 'plante', name: 'Plante verte', price: 30, model: 'plante', kind: 'floor', w: 1, d: 1, color: '#4fae7a', cat: 'deco' },
    { id: 'cactus', name: 'Cactus', price: 30, model: 'cactus', kind: 'floor', w: 1, d: 1, color: '#3f9a63', cat: 'deco' },
    { id: 'poster', name: 'Poster de l’espace', price: 30, model: 'poster', kind: 'wall', color: '#2b3a67', colors: ['#2b3a67', '#e0675a', '#4fae7a', '#9a6fd0'], cat: 'mur' },
    { id: 'fanions', name: 'Fanions', price: 25, model: 'fanions', kind: 'wall', color: '#e0675a', colors: PAL.vif, cat: 'mur' },
    { id: 'etoiles', name: 'Étoiles lumineuses', price: 40, model: 'etoiles', kind: 'wall', color: '#ffd23f', colors: ['#ffd23f', '#6ff0c8', '#ff8fa3', '#fff'], cat: 'mur' },
    { id: 'guirlande', name: 'Guirlande lumineuse', price: 40, model: 'guirlande', kind: 'wall', color: '#e0675a', colors: PAL.vif, cat: 'mur' },
    { id: 'poubelle', name: 'Corbeille', price: 20, model: 'poubelle', kind: 'floor', w: 1, d: 1, color: '#5a8fd6', colors: PAL.vif, cat: 'deco' },
    { id: 'fleurs', name: 'Jardinière de fleurs', price: 35, model: 'fleurs', kind: 'floor', w: 1, d: 1, color: '#ff8fa3', colors: ['#ff8fa3', '#e0675a', '#9a6fd0', '#5a8fd6'], cat: 'jardin' },
    { id: 'ballon', name: 'Ballon', price: 25, model: 'ballon', kind: 'floor', w: 1, d: 1, color: '#fff', colors: ['#fff', '#e0675a', '#e2b33b', '#5a8fd6'], cat: 'jeux' },
    { id: 'lampe', name: 'Lampe', price: 50, model: 'lampe', kind: 'floor', w: 1, d: 1, color: '#ffd23f', colors: ['#ffd23f', '#fff', '#ff8fa3', '#6ff0c8'], cat: 'deco' },
    { id: 'cadre', name: 'Tableau montagne', price: 50, model: 'cadre', kind: 'wall', color: '#4f7cac', colors: ['#4f7cac', '#4fae7a', '#9a6fd0'], cat: 'mur' },
    { id: 'miroir', name: 'Miroir', price: 50, model: 'miroir', kind: 'wall', color: '#e2b33b', colors: ['#e2b33b', '#8a5a3c', '#fff', '#ff8fa3'], cat: 'mur' },
    { id: 'fenetre', name: 'Fenêtre', price: 60, model: 'fenetre', kind: 'wall', color: '#bfe3f0', colors: ['#bfe3f0', '#2f3b5c', '#ffd6a0'], cat: 'mur' },
    { id: 'carte', name: 'Carte du monde', price: 60, model: 'carte', kind: 'wall', color: '#4fae7a', colors: ['#4fae7a', '#e2b33b', '#c99a6b'], cat: 'mur' },
    { id: 'etagmur', name: 'Étagère murale', price: 60, model: 'etagmur', kind: 'wall', color: '#c99a6b', colors: PAL.bois, cat: 'mur' },
    { id: 'tapis', name: 'Grand tapis', price: 60, model: 'tapis', kind: 'floor', w: 2, d: 2, color: '#e0675a', colors: PAL.doux, flat: true, cat: 'deco' },
    { id: 'peluche', name: 'Ours en peluche', price: 60, model: 'peluche', kind: 'floor', w: 1, d: 1, color: '#c99a6b', colors: ['#c99a6b', '#ff8fa3', '#fff', '#9a6fd0'], cat: 'jeux' },
    { id: 'pouf', name: 'Pouf', price: 70, model: 'pouf', kind: 'floor', w: 1, d: 1, color: '#9a6fd0', colors: PAL.doux, cat: 'salon' },
    { id: 'cible', name: 'Cible de fléchettes', price: 70, model: 'cible', kind: 'wall', color: '#e0675a', colors: ['#e0675a', '#4fae7a', '#5a8fd6'], cat: 'jeux' },
    { id: 'chat', name: 'Chat et son panier', price: 80, model: 'chat', kind: 'floor', w: 1, d: 1, color: '#e2a14a', colors: ['#e2a14a', '#555', '#fff', '#9aa3a6'], cat: 'deco' },
    { id: 'chaise', name: 'Chaise', price: 80, model: 'chaise', kind: 'floor', w: 1, d: 1, color: '#e2b33b', colors: PAL.vif, cat: 'salon' },
    { id: 'coffre', name: 'Coffre à jouets', price: 90, model: 'coffre', kind: 'floor', w: 1, d: 1, color: '#4f7cac', colors: PAL.vif, cat: 'jeux' },
    { id: 'tableau', name: 'Tableau noir', price: 90, model: 'tableau', kind: 'wall', color: '#2f4a3a', colors: ['#2f4a3a', '#1d2226'], cat: 'mur' },
    { id: 'basket', name: 'Panier de basket', price: 100, model: 'basket', kind: 'wall', color: '#e0675a', colors: ['#e0675a', '#5a8fd6'], cat: 'jeux' },
    { id: 'console', name: 'Console de jeu', price: 100, model: 'console', kind: 'floor', w: 1, d: 1, color: '#e0675a', colors: PAL.vif, cat: 'jeux' },
    { id: 'poubelle2', hidden: true },
    { id: 'robot', name: 'Robot jouet', price: 100, model: 'robot', kind: 'floor', w: 1, d: 1, color: '#7aa6c9', colors: ['#7aa6c9', '#e0675a', '#e2b33b'], cat: 'jeux' },
    { id: 'dino', name: 'Dinosaure', price: 110, model: 'dino', kind: 'floor', w: 1, d: 1, color: '#4fae7a', colors: ['#4fae7a', '#9a6fd0', '#e0675a'], cat: 'jeux' },
    { id: 'commode', name: 'Commode', price: 110, model: 'commode', kind: 'floor', w: 1, d: 1, color: '#c99a6b', colors: PAL.bois, cat: 'chambre' },
    { id: 'etagere', name: 'Bibliothèque', price: 120, model: 'etagere', kind: 'floor', w: 1, d: 1, color: '#a8754f', colors: PAL.bois, cat: 'salon' },
    { id: 'tablebasse', name: 'Table basse', price: 120, model: 'tablebasse', kind: 'floor', w: 2, d: 1, color: '#c99a6b', colors: PAL.bois, cat: 'salon' },
    { id: 'enceinte', name: 'Enceinte', price: 120, model: 'enceinte', kind: 'floor', w: 1, d: 1, color: '#3a3f44', colors: ['#3a3f44', '#e0675a', '#fff'], cat: 'salon' },
    { id: 'guitare', name: 'Guitare', price: 130, model: 'guitare', kind: 'floor', w: 1, d: 1, color: '#c0392b', colors: ['#c0392b', '#e2b33b', '#2f3b5c'], cat: 'jeux' },
    { id: 'poubelle3', hidden: true },
    { id: 'tvmur', name: 'Télé murale', price: 150, model: 'tvmur', kind: 'wall', color: '#5a8fd6', colors: ['#5a8fd6', '#4fae7a', '#e0675a'], cat: 'salon' },
    { id: 'bureau', name: 'Bureau', price: 150, model: 'bureau', kind: 'floor', w: 2, d: 1, color: '#c99a6b', colors: PAL.bois, cat: 'chambre' },
    { id: 'armoire', name: 'Armoire', price: 150, model: 'armoire', kind: 'floor', w: 1, d: 1, color: '#c99a6b', colors: PAL.bois, cat: 'chambre' },
    { id: 'fauteuil', name: 'Fauteuil', price: 160, model: 'fauteuil', kind: 'floor', w: 1, d: 1, color: '#2f9c95', colors: PAL.doux, cat: 'salon' },
    { id: 'evier', name: 'Évier', price: 160, model: 'evier', kind: 'floor', w: 1, d: 1, color: '#f1ede4', colors: ['#f1ede4', '#5a8fd6', '#4fae7a', '#2f3b5c'], cat: 'cuisine' },
    { id: 'plan', name: 'Plan de travail', price: 120, model: 'plan', kind: 'floor', w: 1, d: 1, color: '#f1ede4', colors: ['#f1ede4', '#5a8fd6', '#4fae7a', '#2f3b5c'], cat: 'cuisine' },
    { id: 'telescope', name: 'Télescope', price: 180, model: 'telescope', kind: 'floor', w: 1, d: 1, color: '#3b4a6b', colors: ['#3b4a6b', '#e0675a', '#fff'], cat: 'jeux' },
    { id: 'table', name: 'Table à manger', price: 180, model: 'table', kind: 'floor', w: 2, d: 1, color: '#c99a6b', colors: PAL.bois, cat: 'cuisine' },
    { id: 'banc', name: 'Banc', price: 90, model: 'banc', kind: 'floor', w: 2, d: 1, color: '#a8754f', colors: ['#a8754f', '#4fae7a', '#5a8fd6'], cat: 'jardin' },
    { id: 'sapin', name: 'Sapin de Noël', price: 120, model: 'sapin', kind: 'floor', w: 1, d: 1, color: '#2f8a4f', cat: 'deco' },
    { id: 'aquarium', name: 'Aquarium', price: 200, model: 'aquarium', kind: 'floor', w: 1, d: 1, color: '#8fd3e8', cat: 'salon' },
    { id: 'frigo', name: 'Réfrigérateur', price: 200, model: 'frigo', kind: 'floor', w: 1, d: 1, color: '#f1ede4', colors: ['#f1ede4', '#e0675a', '#5a8fd6', '#3a3f44'], cat: 'cuisine' },
    { id: 'cuisiniere', name: 'Cuisinière', price: 200, model: 'cuisiniere', kind: 'floor', w: 1, d: 1, color: '#f1ede4', colors: ['#f1ede4', '#3a3f44', '#e0675a'], cat: 'cuisine' },
    { id: 'niche', name: 'Niche et chien', price: 200, model: 'niche', kind: 'floor', w: 1, d: 1, color: '#c99a6b', colors: ['#c99a6b', '#5a8fd6', '#e0675a'], cat: 'jardin' },
    { id: 'arbre', name: 'Arbre', price: 150, model: 'arbre', kind: 'floor', w: 1, d: 1, color: '#4fae7a', colors: ['#4fae7a', '#e2a14a', '#ff8fa3'], cat: 'jardin' },
    { id: 'barbecue', name: 'Barbecue', price: 180, model: 'barbecue', kind: 'floor', w: 1, d: 1, color: '#3a3f44', colors: ['#3a3f44', '#e0675a'], cat: 'jardin' },
    { id: 'tele', name: 'Meuble télé', price: 250, model: 'tele', kind: 'floor', w: 2, d: 1, color: '#5a8fd6', cat: 'salon' },
    { id: 'babyfoot', name: 'Baby-foot', price: 250, model: 'babyfoot', kind: 'floor', w: 2, d: 1, color: '#8a5a3c', colors: PAL.bois, cat: 'jeux' },
    { id: 'balancoire', name: 'Balançoire', price: 250, model: 'balancoire', kind: 'floor', w: 2, d: 1, color: '#5a8fd6', colors: PAL.vif, cat: 'jardin' },
    { id: 'cheminee', name: 'Cheminée', price: 280, model: 'cheminee', kind: 'floor', w: 2, d: 1, color: '#b8a38a', colors: ['#b8a38a', '#f1ede4', '#8a5a3c'], cat: 'salon' },
    { id: 'lit', name: 'Lit douillet', price: 300, model: 'lit', kind: 'floor', w: 2, d: 1, color: '#5a8fd6', colors: PAL.doux, cat: 'chambre' },
    { id: 'canape', name: 'Canapé', price: 300, model: 'canape', kind: 'floor', w: 2, d: 1, color: '#e0675a', colors: PAL.doux, cat: 'salon' },
    { id: 'piano', name: 'Piano', price: 300, model: 'piano', kind: 'floor', w: 2, d: 1, color: '#1d2226', colors: ['#1d2226', '#8a5a3c', '#fff'], cat: 'salon' },
    { id: 'pingpong', name: 'Ping-pong', price: 320, model: 'pingpong', kind: 'floor', w: 2, d: 1, color: '#2f6fd6', colors: ['#2f6fd6', '#3f9a63'], cat: 'jeux' },
    { id: 'arcade', name: 'Borne d’arcade', price: 350, model: 'arcade', kind: 'floor', w: 1, d: 1, color: '#9a6fd0', colors: PAL.vif, cat: 'jeux' },
    { id: 'tente', name: 'Tipi', price: 350, model: 'tente', kind: 'floor', w: 2, d: 2, color: '#e2b33b', colors: ['#e2b33b', '#e0675a', '#4fae7a', '#f1ede4'], cat: 'jeux' },
    { id: 'litsup', name: 'Lits superposés', price: 400, model: 'litsup', kind: 'floor', w: 2, d: 1, color: '#e0675a', colors: PAL.doux, cat: 'chambre' },
    { id: 'trampoline', name: 'Trampoline', price: 400, model: 'trampoline', kind: 'floor', w: 2, d: 2, color: '#5a8fd6', colors: ['#5a8fd6', '#e0675a', '#4fae7a'], cat: 'jardin' },
    { id: 'piscine', name: 'Piscine', price: 500, model: 'piscine', kind: 'floor', w: 2, d: 2, color: '#f1ede4', colors: ['#f1ede4', '#5a8fd6', '#e0675a'], flat: false, cat: 'jardin' },
    { id: 'fusee', name: 'Grande fusée', price: 500, model: 'fusee', kind: 'floor', w: 1, d: 1, color: '#f1ede4', colors: ['#f1ede4', '#5a8fd6', '#e2b33b'], cat: 'jeux' },
    // Objets uniques offerts par les badges
    { id: 'horloge', name: 'Horloge géante', price: 0, model: 'horloge', kind: 'wall', color: '#fff6dd', badge: 'maitre-temps' },
    { id: 'trophee', name: 'Trophée des tables', price: 0, model: 'trophee', kind: 'floor', w: 1, d: 1, color: '#e2b33b', badge: 'roi-tables' },
    { id: 'tresor', name: 'Coffre au trésor', price: 0, model: 'tresor', kind: 'floor', w: 1, d: 1, color: '#e2b33b', badge: 'tresorier' },
  ].filter((c) => !c.hidden);
  A.SHOPCATS = [['tout', 'Tout'], ['chambre', 'Chambre'], ['salon', 'Salon'], ['cuisine', 'Cuisine'], ['jeux', 'Jeux'], ['jardin', 'Jardin'], ['mur', 'Murs'], ['deco', 'Déco']];
  A.WALLS = [
    { id: 'w0', name: 'Mur sable', price: 0, a: '#f2e3c6', b: '#e6d3b0' },
    { id: 'w1', name: 'Mur menthe', price: 40, a: '#cfeee0', b: '#b5e0cc' },
    { id: 'w2', name: 'Mur ciel', price: 40, a: '#cfe3f7', b: '#b6d2ef' },
    { id: 'w3', name: 'Mur corail', price: 40, a: '#ffd6c9', b: '#f8bfae' },
    { id: 'w5', name: 'Mur lavande', price: 40, a: '#e4dcf5', b: '#d3c7ee' },
    { id: 'w6', name: 'Mur citron', price: 40, a: '#fff1b8', b: '#f6e29a' },
    { id: 'w7', name: 'Mur blanc', price: 40, a: '#fbf8f2', b: '#efe9de' },
    { id: 'w4', name: 'Mur nuit', price: 60, a: '#2f3b5c', b: '#26304c' },
    { id: 'w8', name: 'Mur forêt', price: 60, a: '#3f6b55', b: '#355c49' },
    { id: 'w9', name: 'Mur briques', price: 90, a: '#c46a4e', b: '#b25e44', bricks: true },
    { id: 'w10', name: 'Mur rayé', price: 90, a: '#cfe3f7', b: '#b6d2ef', stripes: '#fff' },
    { id: 'w11', name: 'Mur rayé rose', price: 90, a: '#ffd6e0', b: '#f8c3d0', stripes: '#fff' },
  ];
  A.FLOORS = [
    { id: 'f0', name: 'Parquet clair', price: 0, a: '#d9b48a', b: '#cfa77b' },
    { id: 'f1', name: 'Parquet foncé', price: 60, a: '#9c6b45', b: '#8d5f3c' },
    { id: 'f2', name: 'Moquette verte', price: 60, a: '#8cc9a0', b: '#82bf96' },
    { id: 'f4', name: 'Moquette bleue', price: 60, a: '#9cbfe6', b: '#92b5dc' },
    { id: 'f5', name: 'Moquette rose', price: 60, a: '#f5c2cf', b: '#eeb7c5' },
    { id: 'f6', name: 'Parquet gris', price: 70, a: '#b9b3aa', b: '#aea89f' },
    { id: 'f3', name: 'Carrelage damier', price: 80, a: '#f1ede4', b: '#3c4650' },
    { id: 'f7', name: 'Carrelage bleu', price: 80, a: '#e8f1f8', b: '#7fb0d6' },
    { id: 'f8', name: 'Tomettes', price: 80, a: '#c8714e', b: '#b9643f' },
    { id: 'f9', name: 'Marbre', price: 120, a: '#f3f1ee', b: '#e2ded8' },
    { id: 'g0', name: 'Herbe', price: 0, a: '#8cc96b', b: '#80bd5f', out: true },
    { id: 'g1', name: 'Herbe fleurie', price: 50, a: '#8cc96b', b: '#94d174', out: true, flowers: true },
    { id: 'g2', name: 'Terrasse en bois', price: 80, a: '#b98a5e', b: '#ac7d52', out: true },
    { id: 'g3', name: 'Dalles', price: 80, a: '#d8d2c6', b: '#c9c2b5', out: true },
  ];
  A.ROOMTYPES = [
    { type: 'chambre', name: 'Chambre', price: 0, wall: 'w0', floor: 'f0' },
    { type: 'salon', name: 'Salon', price: 250, wall: 'w7', floor: 'f1' },
    { type: 'cuisine', name: 'Cuisine', price: 300, wall: 'w6', floor: 'f7' },
    { type: 'jeux', name: 'Salle de jeux', price: 400, wall: 'w2', floor: 'f4' },
    { type: 'jardin', name: 'Jardin', price: 450, wall: 'w0', floor: 'g0', out: true },
    { type: 'grenier', name: 'Grenier secret', price: 600, wall: 'w4', floor: 'f6' },
  ];
  A.roomType = (t) => A.ROOMTYPES.find((r) => r.type === t) || A.ROOMTYPES[0];
  A.item = (id) => A.CATALOG.find((c) => c.id === id);

  /* ----- Le personnage ----- */
  A.PERSO = {
    skin: ['#f6d2b8', '#e8b48f', '#c98d63', '#8d5a3b', '#5c3a24'],
    hair: ['#3b2a1a', '#7a4e2d', '#e2b33b', '#c0532b', '#1d1d1d', '#9a6fd0', '#2f9c95'],
    styles: [['court', 'Court'], ['pics', 'En pics'], ['long', 'Long'], ['boucles', 'Bouclé'], ['rase', 'Très court']],
    shirt: ['#e0675a', '#5a8fd6', '#4fae7a', '#e2b33b', '#9a6fd0', '#2f3b5c', '#fff', '#ff8fa3'],
    pants: ['#2f3b5c', '#5a8fd6', '#3a3f44', '#8a5a3c', '#4fae7a', '#c99a6b'],
    hats: [
      { id: 'aucun', name: 'Rien', price: 0 },
      { id: 'casquette', name: 'Casquette', price: 40 },
      { id: 'bonnet', name: 'Bonnet', price: 40 },
      { id: 'lunettes', name: 'Lunettes de soleil', price: 50 },
      { id: 'casque', name: 'Casque audio', price: 80 },
      { id: 'pirate', name: 'Chapeau de pirate', price: 120 },
      { id: 'magicien', name: 'Chapeau de magicien', price: 150 },
      { id: 'couronne', name: 'Couronne', price: 250 },
    ],
  };
  const defPerso = () => ({ skin: 0, hair: 0, style: 'court', shirt: 0, pants: 0, hat: 'aucun' });
  // Le personnage, dessiné avec les pieds en (0,0). dir : 0 face-droite, 1 face-gauche, 2 dos-gauche, 3 dos-droite. ph : phase de marche.
  const drawPerso = (pe, dir = 0, ph = 0, extra = {}) => {
    const P0 = A.PERSO;
    const skin = P0.skin[pe.skin] || P0.skin[0],
      hair = P0.hair[pe.hair] || P0.hair[0],
      shirt = P0.shirt[pe.shirt] || P0.shirt[0],
      pants = P0.pants[pe.pants] || P0.pants[0];
    const back = dir >= 2,
      flip = dir === 1 || dir === 2;
    const sw = Math.sin(ph * Math.PI * 2) * 4,
      bob = Math.abs(Math.sin(ph * Math.PI * 2)) * 1.5,
      jump = extra.jump || 0;
    let s = `<ellipse cx="0" cy="0" rx="13" ry="5.5" fill="rgba(0,0,0,.18)"/>`;
    s += `<g transform="translate(0 ${-bob - jump})">`;
    // jambes
    s += `<rect x="${-6 + sw * 0.3}" y="-20" width="5.5" height="19" rx="2.5" fill="${pants}"/><rect x="${0.5 - sw * 0.3}" y="-20" width="5.5" height="19" rx="2.5" fill="${shade(pants, 0.85)}"/>`;
    s += `<ellipse cx="${-3.5 + sw * 0.3}" cy="-1" rx="4" ry="2.4" fill="#2a2f33"/><ellipse cx="${3.5 - sw * 0.3}" cy="-1" rx="4" ry="2.4" fill="#2a2f33"/>`;
    // bras arrière, corps, bras avant
    s += `<rect x="-11" y="${-38 - sw * 0.4}" width="5" height="16" rx="2.5" fill="${shade(shirt, 0.8)}"/>`;
    s += `<rect x="-8" y="-42" width="16" height="23" rx="6" fill="${shirt}"/>`;
    if (!back) s += `<rect x="-3" y="-42" width="6" height="4" rx="2" fill="${shade(shirt, 0.85)}"/>`;
    s += `<rect x="6" y="${-38 + sw * 0.4}" width="5" height="16" rx="2.5" fill="${shade(shirt, 0.9)}"/><circle cx="8.5" cy="${-22 + sw * 0.4}" r="2.6" fill="${skin}"/>`;
    // tête
    s += `<circle cx="0" cy="-53" r="11" fill="${skin}"/>`;
    const st = pe.style;
    if (st === 'long') s += `<path d="M-11 -54 q0 -14 11 -14 q11 0 11 14 v12 h-5 v-9 h-12 v9 h-5Z" fill="${hair}"/>`;
    if (back) s += `<path d="M-11.5 -52 q0 -14 11.5 -14 q11.5 0 11.5 14 q-11 6 -23 0Z" fill="${hair}"/>`;
    else {
      if (st === 'court' || st === 'long') s += `<path d="M-11.5 -53 q0 -15 11.5 -15 q11.5 0 11.5 15 q-4 -7 -11 -7 q-6 0 -12 7Z" fill="${hair}"/>`;
      if (st === 'pics') s += `<path d="M-11 -54 l2 -9 l3 4 l3 -9 l3 7 l3 -9 l3 8 l3 -5 l2 11 q-9 -6 -22 2Z" fill="${hair}"/>`;
      if (st === 'boucles') s += `<g fill="${hair}"><circle cx="-8" cy="-60" r="6"/><circle cx="0" cy="-64" r="6.5"/><circle cx="8" cy="-60" r="6"/><circle cx="-11" cy="-53" r="4"/><circle cx="11" cy="-53" r="4"/></g>`;
      if (st === 'rase') s += `<path d="M-10.5 -56 q1 -11 10.5 -11 q9.5 0 10.5 11 q-10 -5 -21 0Z" fill="${hair}"/>`;
      // visage
      const ex = flip ? -2 : 2;
      s += `<circle cx="${-4 + ex}" cy="-52" r="1.6" fill="#222"/><circle cx="${4 + ex}" cy="-52" r="1.6" fill="#222"/><path d="M${-3 + ex} -46.5 q3 2.5 6 0" fill="none" stroke="#8a3b2b" stroke-width="1.4" stroke-linecap="round"/><circle cx="${-7 + ex}" cy="-48" r="2" fill="#ff8fa3" opacity=".5"/><circle cx="${7 + ex}" cy="-48" r="2" fill="#ff8fa3" opacity=".5"/>`;
    }
    const hat = pe.hat;
    if (hat === 'casquette') s += `<path d="M-11.5 -57 q0 -12 11.5 -12 q11.5 0 11.5 12Z" fill="#e0675a"/>${back ? '' : `<path d="M${flip ? -20 : 2} -58 h18 q0 4 -4 4 h-14Z" fill="#c0392b"/>`}`;
    if (hat === 'bonnet') s += `<path d="M-12 -56 q0 -15 12 -15 q12 0 12 15Z" fill="#5a8fd6"/><rect x="-12.5" y="-58" width="25" height="5" rx="2.5" fill="#fff"/><circle cx="0" cy="-72" r="4" fill="#fff"/>`;
    if (hat === 'lunettes' && !back) s += `<g fill="#1d2226"><rect x="${-9 + (flip ? -2 : 2)}" y="-55" width="7.5" height="5" rx="2"/><rect x="${1.5 + (flip ? -2 : 2)}" y="-55" width="7.5" height="5" rx="2"/><rect x="${-2 + (flip ? -2 : 2)}" y="-54" width="4" height="1.5"/></g>`;
    if (hat === 'casque') s += `<path d="M-12 -52 q0 -17 12 -17 q12 0 12 17" fill="none" stroke="#2a2f33" stroke-width="3"/><rect x="-14" y="-56" width="5" height="9" rx="2" fill="#e0675a"/><rect x="9" y="-56" width="5" height="9" rx="2" fill="#e0675a"/>`;
    if (hat === 'pirate') s += `<path d="M-16 -60 q16 -18 32 0 q-16 -4 -32 0Z" fill="#1d2226"/><circle cx="0" cy="-64" r="2.5" fill="#fff"/>`;
    if (hat === 'magicien') s += `<path d="M-13 -59 h26 l-11 -26 q-2 -3 -4 0Z" fill="#2f3b5c"/><circle cx="-2" cy="-70" r="1.8" fill="#ffd23f"/><circle cx="3" cy="-64" r="1.4" fill="#ffd23f"/><rect x="-14" y="-61" width="28" height="4" rx="2" fill="#4a5a85"/>`;
    if (hat === 'couronne') s += `<path d="M-10 -60 l0 -10 l5 5 l5 -8 l5 8 l5 -5 l0 10Z" fill="#ffd23f" stroke="#e2a400" stroke-width="1"/><circle cx="0" cy="-64" r="1.6" fill="#e0675a"/>`;
    s += '</g>';
    const bub = extra.bubble ? `<g transform="translate(10 -96)"><rect x="0" y="0" width="${extra.bubble.length * 7.4 + 14}" height="24" rx="10" fill="#fff" stroke="#1a2b30" stroke-width="1.5"/><path d="M8 23 l-6 8 l12 -8" fill="#fff" stroke="#1a2b30" stroke-width="1.5"/><text x="7" y="16.5" font-size="13" font-weight="700" fill="#1a2b30">${extra.bubble}</text></g>` : '';
    return `<g transform="scale(${flip ? -1 : 1} 1)">${s}</g>${bub}`;
  };

  /* ----- Rendu ----- */
  const floorTile = (floor, x, y) => {
    if (floor.id === 'f3') return (x + y) % 2 ? floor.b : floor.a;
    if (floor.id === 'f7') return (x + y) % 2 ? floor.b : floor.a;
    return (x + y) % 2 ? floor.b : floor.a;
  };
  const drawWalls = (wall, out) => {
    let s = '';
    if (out) {
      // ciel + haie
      s += poly([P(0, 0, WALL + 10), P(N, 0, WALL + 10), P(N, 0, 0), P(0, 0, 0)], '#bfe3f0') + poly([P(0, 0, WALL + 10), P(0, N, WALL + 10), P(0, N, 0), P(0, 0, 0)], '#a9d6ea');
      s += ell(1.5, 0, 92, 22, 8, '#fff') + ell(2.1, 0, 96, 16, 7, '#fff') + ell(0, 3.4, 100, 20, 7, '#fff');
      const sun = P(4.6, 0, 100);
      s += `<circle cx="${sun[0]}" cy="${sun[1]}" r="12" fill="#ffd23f"/>`;
      s += poly([P(0, 0, 34), P(N, 0, 34), P(N, 0, 0), P(0, 0, 0)], '#3f8a4f') + poly([P(0, 0, 34), P(0, N, 34), P(0, N, 0), P(0, 0, 0)], '#357a44');
      for (let i = 0; i < N * 2; i++) s += ell(i / 2 + 0.25, 0, 34, 10, 6, '#4a9a5a') + ell(0, i / 2 + 0.25, 34, 10, 6, '#418c50');
      return s;
    }
    s += poly([P(0, 0, WALL), P(N, 0, WALL), P(N, 0, 0), P(0, 0, 0)], wall.a);
    s += poly([P(0, 0, WALL), P(0, N, WALL), P(0, N, 0), P(0, 0, 0)], wall.b);
    if (wall.stripes) for (let i = 0; i < N * 3; i++) if (i % 2) s += poly([P(i / 3, 0, WALL), P((i + 1) / 3, 0, WALL), P((i + 1) / 3, 0, 0), P(i / 3, 0, 0)], wall.stripes, 'opacity=".45"') + poly([P(0, i / 3, WALL), P(0, (i + 1) / 3, WALL), P(0, (i + 1) / 3, 0), P(0, i / 3, 0)], wall.stripes, 'opacity=".35"');
    if (wall.bricks)
      for (let z = 10; z < WALL; z += 12) {
        s += `<polyline points="${pts([P(0, 0, z), P(N, 0, z)])}" stroke="${shade(wall.a, 0.8)}" stroke-width="1.2" fill="none"/><polyline points="${pts([P(0, 0, z), P(0, N, z)])}" stroke="${shade(wall.b, 0.8)}" stroke-width="1.2" fill="none"/>`;
        for (let u = (z / 12) % 2 ? 0.25 : 0.5; u < N; u += 0.5) s += `<polyline points="${pts([P(u, 0, z), P(u, 0, z + 12)])}" stroke="${shade(wall.a, 0.8)}" stroke-width="1" fill="none"/><polyline points="${pts([P(0, u, z), P(0, u, z + 12)])}" stroke="${shade(wall.b, 0.8)}" stroke-width="1" fill="none"/>`;
      }
    return s;
  };
  const roomOf = (r) => r; // une pièce : { type, placed, wall, floor }

  A.house = {
    N,
    // outils de dessin partagés avec l'hôtel (hotel.js)
    _k: { P, box, poly, ell, shade, pts, M, W, TW, TH, WALL, OX, OY, floorTile },
    newHouse: () => A.house.norm({}),
    // Convertit une ancienne maison (une seule pièce) au nouveau format, sans rien perdre
    norm(h) {
      if (!h.rooms) {
        h.rooms = [{ type: 'chambre', placed: h.placed || [], wall: h.wall || 'w0', floor: h.floor || 'f0' }];
        delete h.placed;
        delete h.wall;
        delete h.floor;
      }
      h.stock = h.stock || {};
      h.walls = h.walls || ['w0'];
      h.floors = h.floors || ['f0'];
      if (!h.floors.includes('g0')) h.floors.push('g0');
      if (!h.walls.includes('w0')) h.walls.push('w0');
      h.cur = Math.min(h.cur || 0, h.rooms.length - 1);
      h.perso = h.perso || defPerso();
      h.hats = h.hats || ['aucun'];
      return h;
    },
    room: (h) => A.house.norm(h).rooms[h.cur],
    isOut: (room) => !!A.roomType(room.type).out,
    footprint(p) {
      const it = A.item(p.id);
      if (!it || it.kind === 'wall') return [];
      // taille réglable (piscines de l'hôtel 3D)
      const iw = p.sw || it.w,
        id = p.sd || it.d;
      const w = p.r % 2 ? id : iw,
        d = p.r % 2 ? iw : id;
      const cells = [];
      for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) cells.push([p.x + i, p.y + j]);
      return cells;
    },
    canPlace(room, id, x, y, r, ignore = -1) {
      const it = A.item(id);
      const w = r % 2 ? it.d : it.w,
        d = r % 2 ? it.w : it.d;
      if (x < 0 || y < 0 || x + w > N || y + d > N) return false;
      const flat = !!it.flat;
      for (let k = 0; k < room.placed.length; k++) {
        if (k === ignore) continue;
        const o = room.placed[k];
        const oi = A.item(o.id);
        if (!oi || oi.kind === 'wall') continue;
        if (!!oi.flat !== flat) continue; // un tapis peut passer sous un meuble
        for (const [a, b] of this.footprint(o)) if (a >= x && a < x + w && b >= y && b < y + d) return false;
      }
      return true;
    },
    canPlaceWall(room, side, s, ignore = -1) {
      return !room.placed.some((o, k) => k !== ignore && A.item(o.id) && A.item(o.id).kind === 'wall' && o.side === side && o.s === s);
    },
    // cases occupées par un meuble (pas les tapis)
    blocked(room) {
      const b = new Set();
      for (const o of room.placed) {
        const it = A.item(o.id);
        if (it && it.kind === 'floor' && !it.flat) for (const [a, c] of this.footprint(o)) b.add(a + ',' + c);
      }
      return b;
    },
    path(room, from, to) {
      const b = this.blocked(room);
      const key = (p) => p[0] + ',' + p[1];
      if (b.has(key(to))) return null;
      const prev = new Map([[key(from), null]]);
      const q = [from];
      while (q.length) {
        const c = q.shift();
        if (c[0] === to[0] && c[1] === to[1]) {
          const out = [];
          for (let k = key(c); k; k = prev.get(k)) out.unshift(k.split(',').map(Number));
          return out;
        }
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const n = [c[0] + dx, c[1] + dy];
          if (n[0] < 0 || n[1] < 0 || n[0] >= N || n[1] >= N || b.has(key(n)) || prev.has(key(n))) continue;
          prev.set(key(n), key(c));
          q.push(n);
        }
      }
      return null;
    },
    // une case libre pour faire apparaître le personnage
    spawn(room) {
      const b = this.blocked(room);
      const order = [[3, 4], [4, 3], [2, 4], [4, 2], [3, 3], [5, 5], [4, 5], [5, 4], [2, 2], [1, 4], [4, 1]];
      for (const c of order) if (!b.has(c + '')) return c;
      for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) if (!b.has(x + ',' + y)) return [x, y];
      return [3, 3];
    },
    heroScreen: (fx, fy) => P(fx + 0.5, fy + 0.5),
    drawPerso,
    render(room, o = {}) {
      const rt = A.roomType(room.type);
      const wall = A.WALLS.find((w) => w.id === room.wall) || A.WALLS[0];
      const floor = A.FLOORS.find((f) => f.id === room.floor) || A.FLOORS[0];
      let s = drawWalls(wall, rt.out);
      // fenêtre fixe (pièces intérieures)
      if (!rt.out) s += poly([P(0, N - 2.4, 100), P(0, N - 0.8, 100), P(0, N - 0.8, 52), P(0, N - 2.4, 52)], '#fff') + poly([P(0, N - 2.3, 96), P(0, N - 0.9, 96), P(0, N - 0.9, 56), P(0, N - 2.3, 56)], '#bfe3f0') + poly([P(0, N - 1.63, 96), P(0, N - 1.57, 96), P(0, N - 1.57, 56), P(0, N - 1.63, 56)], '#fff');
      // sol
      for (let x = 0; x < N; x++)
        for (let y = 0; y < N; y++) {
          s += poly([P(x, y), P(x + 1, y), P(x + 1, y + 1), P(x, y + 1)], floorTile(floor, x, y), `data-tile="${x},${y}"`);
          if (floor.flowers && (x * 7 + y * 3) % 5 === 0) s += ell(x + 0.5, y + 0.5, 1, 2.5, 2.5, ['#fff', '#ffd23f', '#ff8fa3'][(x + y) % 3], 'pointer-events="none"');
        }
      // plinthes
      if (!rt.out) s += poly([P(0, 0, 6), P(N, 0, 6), P(N, 0, 0), P(0, 0, 0)], shade(wall.a, 0.8)) + poly([P(0, 0, 6), P(0, N, 6), P(0, N, 0), P(0, 0, 0)], shade(wall.b, 0.8));
      // objets muraux
      room.placed.forEach((p, k) => {
        const it = A.item(p.id);
        if (it && it.kind === 'wall' && !rt.out) s += `<g data-k="${k}" class="obj${o.sel === k ? ' sel' : ''}">${W[it.model](p.side, p.s, p.c || it.color)}</g>`;
      });
      // objets au sol, du fond vers l'avant (tapis d'abord), personnage à sa place
      const order = room.placed
        .map((p, k) => ({ p, k, it: A.item(p.id) }))
        .filter((e) => e.it && e.it.kind === 'floor')
        .sort((a, b) => (a.it.flat ? -1 : 0) - (b.it.flat ? -1 : 0) || a.p.x + a.p.y - (b.p.x + b.p.y));
      const hero = o.hero;
      let heroDone = !hero;
      const heroSVG = () => {
        const [hx, hy] = P(hero.fx + 0.5, hero.fy + 0.5);
        return `<g id="hero" class="hero" data-hero="1" transform="translate(${hx.toFixed(1)} ${hy.toFixed(1)})">${drawPerso(hero.perso, hero.dir || 0, hero.ph || 0, hero)}</g>`;
      };
      for (const { p, k, it } of order) {
        const w = p.r % 2 ? it.d : it.w,
          d = p.r % 2 ? it.w : it.d;
        if (!heroDone && !it.flat) {
          const [cx, cy] = hero.depth || [Math.round(hero.fx), Math.round(hero.fy)];
          const behind = p.x + w <= cx || p.y + d <= cy;
          if (!behind) {
            s += heroSVG();
            heroDone = true;
          }
        }
        s += `<g data-k="${k}" class="obj${o.sel === k ? ' sel' : ''}">${M[it.model](p.x, p.y, w, d, p.c || it.color)}</g>`;
      }
      if (!heroDone) s += heroSVG();
      // cibles de placement
      if (o.target) {
        if (o.target === 'floor')
          for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) s += poly([P(x, y), P(x + 1, y), P(x + 1, y + 1), P(x, y + 1)], 'transparent', `class="hit" data-hit="${x},${y}"`);
        else if (!rt.out)
          for (let i = 0; i < N; i++) {
            s += poly([P(i, 0, 104), P(i + 1, 0, 104), P(i + 1, 0, 36), P(i, 0, 36)], 'transparent', `class="hit wall" data-wall="L,${i}"`);
            if (i < N - 3) s += poly([P(0, i, 104), P(0, i + 1, 104), P(0, i + 1, 36), P(0, i, 36)], 'transparent', `class="hit wall" data-wall="R,${i}"`);
          }
      }
      const Wd = OX * 2,
        Hd = OY + N * TH + 12;
      return `<svg class="iso" viewBox="0 0 ${Wd} ${Hd}" role="img" aria-label="${rt.name}">${s}</svg>`;
    },
    preview(id, color) {
      const it = A.item(id);
      if (it.kind === 'wall') {
        const inner = W[it.model]('L', 0, color || it.color);
        return `<svg viewBox="${OX - 6} ${OY - 104} 44 70" class="prev"><rect x="${OX - 6}" y="${OY - 104}" width="44" height="70" fill="#f2e3c6"/>${inner}</svg>`;
      }
      const inner = M[it.model](0, 0, it.w, it.d, color || it.color);
      const c = P(it.w / 2, it.d / 2);
      const big = it.w > 1 && it.d > 1;
      return big ? `<svg viewBox="${c[0] - 82} ${c[1] - 100} 164 140" class="prev">${inner}</svg>` : `<svg viewBox="${c[0] - 62} ${c[1] - 98} 124 128" class="prev">${inner}</svg>`;
    },
    persoPreview: (pe, size = 90) => `<svg viewBox="-30 -100 60 108" width="${size * 0.6}" height="${size}" class="persoPrev" aria-hidden="true">${drawPerso(pe, 0, 0)}</svg>`,
    roomPreview: (type) => {
      const rt = A.roomType(type);
      return A.house.render({ type, placed: [], wall: rt.wall, floor: rt.floor });
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
