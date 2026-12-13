/* Personnages de l'hôtel : pixel art dessiné pixel par pixel (canvas), 4 directions, 4 images de marche.
   Peau, coiffures, hauts, bas, chaussures et accessoires sont des calques avec ombrage et contour automatiques. */
(function (g) {
  const A = g.A;
  const SW = 30,
    SH = 74,
    FX = 15,
    FY = 66; // pieds en (FX, FY)
  const D = 8; // décalage vertical (place pour les grands chapeaux)

  const hex = (c) => {
    if (c.length === 4) c = '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3];
    const n = parseInt(c.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const mix = (c, k) => {
    const [r, gg, b] = hex(c);
    const f = (v) => Math.max(0, Math.min(255, Math.round(k >= 1 ? v + (255 - v) * (k - 1) : v * k)));
    return '#' + ((1 << 24) | (f(r) << 16) | (f(gg) << 8) | f(b)).toString(16).slice(1);
  };
  const blend = (a, b, t) => {
    const x = hex(a),
      y = hex(b);
    return '#' + ((1 << 24) | (Math.round(x[0] + (y[0] - x[0]) * t) << 16) | (Math.round(x[1] + (y[1] - x[1]) * t) << 8) | Math.round(x[2] + (y[2] - x[2]) * t)).toString(16).slice(1);
  };

  /* ----- Grille de pixels ----- */
  function Grid() {
    this.p = new Array(SW * SH).fill(null);
  }
  Grid.prototype.set = function (x, y, c) {
    y += D;
    if (x >= 0 && y >= 0 && x < SW && y < SH) this.p[y * SW + x] = c;
  };
  Grid.prototype.get = function (x, y) {
    y += D;
    return x >= 0 && y >= 0 && x < SW && y < SH ? this.p[y * SW + x] : null;
  };
  // spans : [[y, x0, x1], ...] -> ensemble de pixels
  const spans = (list, dx = 0, dy = 0) => {
    const out = [];
    for (const [y, a, b] of list) for (let x = a; x <= b; x++) out.push([x + dx, y + dy]);
    return out;
  };
  const rect = (x0, y0, w, h) => {
    const out = [];
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) out.push([x, y]);
    return out;
  };
  // peint un calque avec ombrage : haut éclairé, droite et bas dans l'ombre
  function paint(G, px, base, o = {}) {
    const S = new Set(px.map(([x, y]) => x + ',' + y));
    const hi = mix(base, o.hi || 1.18),
      lo = mix(base, o.lo || 0.8);
    for (const [x, y] of px) {
      let c = base;
      if (o.flat) c = base;
      else if (!S.has(x + ',' + (y - 1))) c = hi;
      else if (!S.has(x + 1 + ',' + y) || !S.has(x + ',' + (y + 1))) c = lo;
      if (o.tex && o.tex(x, y)) c = o.tex(x, y) === 2 ? hi : lo;
      G.set(x, y, c);
    }
  }
  const dot = (G, list, c) => list.forEach(([x, y]) => G.set(x, y, c));

  /* ----- Palette et garde-robe ----- */
  const P0 = () => A.PERSO;
  const WARDROBE = {
    tops: [
      { id: 'tshirt', name: 'T-shirt', price: 0 },
      { id: 'sweat', name: 'Sweat à capuche', price: 60 },
      { id: 'chemise', name: 'Chemise', price: 60 },
      { id: 'raye', name: 'Pull rayé', price: 80 },
      { id: 'maillot', name: 'Maillot de sport', price: 90 },
      { id: 'veste', name: 'Veste ouverte', price: 120 },
    ],
    bottoms: [
      { id: 'jean', name: 'Pantalon', price: 0 },
      { id: 'short', name: 'Short', price: 40 },
      { id: 'jogging', name: 'Jogging', price: 50 },
    ],
    shoes: ['#2a2f33', '#ffffff', '#e0675a', '#5a8fd6', '#4fae7a', '#e2b33b', '#9a6fd0'],
  };

  /* ----- Coiffures (vue de face / de dos) ----- */
  const HAIR = {
    court: {
      f: [[4, 11, 18], [5, 9, 20], [6, 8, 21], [7, 7, 22], [8, 7, 22], [9, 7, 22], [10, 7, 22], [11, 7, 14], [11, 20, 22], [12, 7, 10], [12, 21, 22], [13, 7, 8], [14, 7, 8]],
      b: [[4, 11, 18], [5, 9, 20], [6, 8, 21], ...[7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map((y) => [y, 7, 22]), [18, 8, 21]],
    },
    meche: {
      f: [[4, 10, 18], [5, 8, 21], [6, 7, 22], [7, 7, 22], [8, 7, 22], [9, 7, 22], [10, 7, 22], [11, 7, 21], [12, 7, 9], [12, 14, 21], [13, 7, 8], [13, 18, 20], [14, 7, 8]],
      b: [[4, 10, 18], [5, 8, 21], [6, 7, 22], ...[7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map((y) => [y, 7, 22]), [18, 8, 21]],
    },
    pics: {
      f: [[0, 10, 10], [0, 16, 16], [1, 10, 11], [1, 15, 16], [1, 20, 20], [2, 9, 12], [2, 14, 17], [2, 19, 20], [3, 8, 21], [4, 8, 22], [5, 7, 22], [6, 7, 22], [7, 7, 22], [8, 7, 22], [9, 7, 22], [10, 7, 22], [11, 7, 9], [11, 11, 13], [11, 16, 18], [11, 21, 22], [12, 7, 8], [12, 21, 22], [13, 7, 8]],
      b: [[0, 10, 10], [0, 16, 16], [1, 10, 11], [1, 15, 16], [1, 20, 20], [2, 9, 12], [2, 14, 17], [2, 19, 20], [3, 8, 21], [4, 8, 22], ...[5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map((y) => [y, 7, 22]), [18, 8, 21]],
    },
    long: {
      f: [[4, 10, 19], [5, 8, 21], [6, 7, 22], [7, 6, 23], [8, 6, 23], [9, 6, 23], [10, 6, 23], [11, 6, 15], [11, 19, 23], [12, 6, 9], [12, 21, 23], ...[13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23].map((y) => [y, 6, 8]), ...[13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23].map((y) => [y, 21, 23])],
      b: [[4, 10, 19], [5, 8, 21], [6, 7, 22], ...[7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22].map((y) => [y, 6, 23]), [23, 7, 22]],
    },
    boucles: {
      f: [[2, 11, 18], [3, 9, 20], [4, 7, 22], [5, 6, 23], [6, 6, 23], [7, 6, 23], [8, 6, 23], [9, 6, 23], [10, 6, 23], [11, 6, 10], [11, 13, 15], [11, 19, 23], [12, 6, 8], [12, 21, 23], [13, 6, 8], [13, 21, 23], [14, 6, 7], [14, 22, 23], [15, 6, 7]],
      b: [[2, 11, 18], [3, 9, 20], [4, 7, 22], ...[5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map((y) => [y, 6, 23]), [18, 7, 22], [19, 9, 20]],
      tex: (x, y) => ((x + y * 2) % 4 === 0 ? 2 : (x * 3 + y) % 5 === 0 ? 1 : 0),
    },
    rase: {
      f: [[5, 10, 19], [6, 8, 21], [7, 7, 22], [8, 7, 22], [9, 7, 22], [10, 7, 8], [10, 21, 22], [11, 7, 7], [11, 22, 22]],
      b: [[5, 10, 19], [6, 8, 21], ...[7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map((y) => [y, 7, 22])],
      light: true,
    },
    crete: {
      f: [[0, 13, 16], [1, 12, 17], [2, 12, 17], [3, 12, 17], [4, 12, 17], [5, 12, 17], [6, 12, 17], [7, 12, 17], [8, 12, 17], [9, 13, 16]],
      b: [[0, 13, 16], [1, 12, 17], [2, 12, 17], [3, 12, 17], [4, 12, 17], [5, 12, 17], [6, 12, 17], [7, 12, 17], [8, 12, 17], [9, 12, 17], [10, 13, 16], [11, 13, 16], [12, 13, 16]],
      under: 'rase',
    },
  };
  const STYLES = [['court', 'Court'], ['meche', 'Mèche'], ['pics', 'En pics'], ['long', 'Long'], ['boucles', 'Bouclé'], ['rase', 'Très court'], ['crete', 'Crête']];

  /* ----- Dessin d'un personnage ----- */
  // dir 0 : face, regard vers la droite ; 1 : face, vers la gauche ; 2 : dos, vers la gauche ; 3 : dos, vers la droite
  function drawGrid(pe, dir, frame) {
    const G = new Grid();
    const p0 = P0();
    const skin = p0.skin[pe.skin] || p0.skin[0],
      hair = p0.hair[pe.hair] || p0.hair[0],
      top = p0.shirt[pe.shirt] || p0.shirt[0],
      bot = p0.pants[pe.pants] || p0.pants[0],
      shoe = WARDROBE.shoes[pe.shoes || 0] || WARDROBE.shoes[0];
    const back = dir >= 2;
    const topS = pe.top || 'tshirt',
      botS = pe.bottom || 'jean';
    // marche : jambe avant / arrière
    const f = frame % 4;
    const lx = f === 1 ? -1 : f === 3 ? 1 : 0,
      rx = -lx;
    const lLift = f === 3 ? 1 : 0,
      rLift = f === 1 ? 1 : 0;
    const armL = f === 1 ? 1 : f === 3 ? -1 : 0,
      armR = -armL;
    const bob = f === 1 || f === 3 ? 1 : 0;

    /* jambes */
    const legL = rect(10 + lx, 38, 5, 15 - lLift),
      legR = rect(15 + rx, 38, 5, 15 - rLift);
    const isShort = botS === 'short';
    if (isShort) {
      paint(G, legL.filter(([, y]) => y >= 45), skin);
      paint(G, legR.filter(([, y]) => y >= 45), mix(skin, 0.92));
      dot(G, rect(10 + lx, 50 - lLift, 5, 3), '#f4f1ea');
      dot(G, rect(15 + rx, 50 - rLift, 5, 3), '#e6e1d6');
      paint(G, legL.filter(([, y]) => y < 45), bot);
      paint(G, legR.filter(([, y]) => y < 45), mix(bot, 0.9));
    } else {
      paint(G, legL, bot);
      paint(G, legR, mix(bot, 0.9));
      if (botS === 'jogging') {
        dot(G, rect(10 + lx, 39, 1, 12 - lLift), '#ffffff');
        dot(G, rect(19 + rx, 39, 1, 12 - rLift), '#e8e8e8');
        dot(G, rect(10 + lx, 51 - lLift, 5, 2), mix(bot, 0.7));
        dot(G, rect(15 + rx, 51 - rLift, 5, 2), mix(bot, 0.65));
      } else dot(G, [[back ? 15 : 14 + (dir === 0 ? 1 : 0), 40]], mix(bot, 0.75));
    }
    // hanches
    paint(G, rect(9, 35, 12, 4), bot, { lo: 0.85 });
    if (!isShort) dot(G, rect(9, 35, 12, 1), mix(bot, 0.7));
    if (botS === 'jean' && !back) dot(G, [[15, 35], [14, 35]], '#e2b33b');
    /* chaussures (pointe vers le regard) */
    const toe = back ? 0 : 1;
    const shoeAt = (x0, lift, k) => {
      const y0 = 53 - lift;
      const px = [...rect(x0, y0, 5, 3), ...rect(x0 + (toe ? 5 : -1), y0 + 1, 1, 2)];
      paint(G, px, mix(shoe, k));
      dot(G, rect(x0, y0 + 3, toe ? 6 : 5, 1), shoe === '#ffffff' ? '#cfd3d6' : '#f2efe8');
    };
    shoeAt(10 + lx, lLift, 1);
    shoeAt(15 + rx, rLift, 0.9);

    /* bras (derrière) */
    const longSleeve = topS !== 'tshirt' && topS !== 'maillot';
    const arm = (x0, dy, k) => {
      const a = rect(x0, 23 + dy + bob, 3, 11);
      const sleeve = longSleeve ? a : a.filter(([, y]) => y < 27 + dy + bob);
      const bare = longSleeve ? [] : a.filter(([, y]) => y >= 27 + dy + bob);
      paint(G, sleeve, mix(topS === 'veste' ? top : top, k));
      if (bare.length) paint(G, bare, mix(skin, k));
      if (topS === 'maillot') dot(G, rect(x0, 26 + dy + bob, 3, 1), '#ffffff');
      if (topS === 'raye') for (let y = 25; y < 34; y += 3) dot(G, rect(x0, y + dy + bob, 3, 1), mix(top, 1.45));
      paint(G, rect(x0, 34 + dy + bob, 3, 2), mix(skin, k)); // main
    };
    arm(6, armL, 0.92);
    arm(21, armR, 0.85);

    /* buste */
    const torso = [...spans([[22, 10, 19]]), ...rect(9, 23, 12, 12)].map(([x, y]) => [x, y + bob]);
    paint(G, torso, top);
    const T = (list, c) => dot(G, list.map(([x, y]) => [x, y + bob]), c);
    if (topS === 'raye') for (let y = 24; y < 35; y += 3) T(rect(9, y, 12, 1), mix(top, 1.45));
    if (topS === 'maillot') {
      T(rect(9, 23, 1, 12), '#ffffff');
      T(rect(20, 23, 1, 12), '#ffffff');
      if (!back) T([[14, 26], [15, 26], [16, 26], [16, 27], [15, 28], [15, 29], [14, 30], [14, 31]], '#ffffff');
      else T([[13, 26], [14, 26], [15, 26], [16, 26], [14, 27], [15, 27], [14, 28], [15, 28], [14, 29], [15, 29], [14, 30], [15, 30]], '#ffffff');
    }
    if (topS === 'sweat') {
      if (!back) {
        T(rect(11, 30, 8, 3), mix(top, 0.82));
        T([[13, 23], [13, 24], [13, 25], [16, 23], [16, 24], [16, 25]], '#ffffff');
      } else T([...spans([[22, 11, 18], [23, 11, 18], [24, 12, 17], [25, 13, 16]])], mix(top, 0.8));
    }
    if (topS === 'chemise' && !back) {
      T([[12, 22], [13, 22], [13, 23], [16, 22], [17, 22], [16, 23]], '#ffffff');
      T([[15, 25], [15, 28], [15, 31]], mix(top, 1.5));
      T(rect(15, 23, 1, 12).filter(([, y]) => y % 3 !== 1), mix(top, 0.85));
    }
    if (topS === 'veste' && !back) {
      T(rect(13, 22, 4, 13), '#f4f1ea');
      T([[12, 23], [12, 24], [17, 23], [17, 24]], mix(top, 0.7));
    }
    if (topS === 'tshirt' && !back) T(rect(13, 22, 4, 1), mix(top, 0.78));
    /* cou et tête */
    paint(G, rect(13, 21, 4, 1), mix(skin, 0.82), { flat: true });
    const head = [[7, 10, 19], [8, 9, 20], ...[9, 10, 11, 12, 13, 14, 15, 16, 17, 18].map((y) => [y, 8, 21]), [19, 9, 20], [20, 10, 19]];
    paint(G, spans(head), skin, { hi: 1.06, lo: 0.9 });
    // oreilles
    if (!back) paint(G, rect(7, 14, 1, 3), mix(skin, 0.92), { flat: true });
    else {
      paint(G, rect(7, 14, 1, 3), mix(skin, 0.9), { flat: true });
      paint(G, rect(22, 14, 1, 3), mix(skin, 0.85), { flat: true });
    }
    // visage
    if (!back) {
      const eye = '#2b1d16';
      dot(G, [[12, 14], [12, 15], [13, 14], [13, 15], [17, 14], [17, 15], [18, 14], [18, 15]], eye);
      dot(G, [[13, 14], [18, 14]], '#ffffff');
      dot(G, [[12, 12], [13, 12], [17, 12], [18, 12]], mix(hair, 0.85));
      dot(G, [[20, 16]], mix(skin, 0.85));
      dot(G, [[14, 17], [15, 18], [16, 18], [17, 17]], '#9c3b2e');
      dot(G, [[11, 17], [19, 17]], blend(skin, '#ff6f7d', 0.35));
    }
    /* cheveux */
    const st = HAIR[pe.style] ? pe.style : 'court';
    const hs = HAIR[st];
    const hatId = pe.hat || 'aucun';
    const coversHair = ['bonnet', 'pirate', 'magicien', 'casquette'].includes(hatId);
    const noHair = hatId === 'astro';
    const drawHair = (def, colr) => {
      let px = spans(back ? def.b : def.f);
      if (coversHair) px = px.filter(([, y]) => y >= 9);
      paint(G, px, colr, { tex: def.tex });
    };
    if (!noHair && hs.under) drawHair(HAIR[hs.under], blend(hair, skin, 0.45));
    if (!noHair) drawHair(hs, hs.light ? blend(hair, skin, 0.35) : hair);

    /* accessoires */
    const H = (list, c, o) => paint(G, spans(list), c, o);
    if (hatId === 'casquette') {
      H([[3, 10, 19], [4, 8, 21], [5, 7, 22], [6, 7, 22], [7, 7, 22], [8, 7, 22]], '#e0675a');
      if (!back) H([[9, 13, 25], [10, 16, 25]], '#b8432a');
      else H([[9, 8, 21]], '#b8432a');
      dot(G, [[14, 4], [15, 4]], '#ffffff');
    }
    if (hatId === 'bonnet') {
      H([[0, 13, 16], [1, 12, 17], [2, 13, 16]], '#ffffff');
      H([[3, 10, 19], [4, 8, 21], [5, 7, 22], [6, 7, 22], [7, 7, 22], [8, 7, 22]], '#5a8fd6', { tex: (x) => (x % 2 ? 0 : 1) });
      H([[9, 6, 23], [10, 6, 23]], '#f4f1ea');
    }
    if (hatId === 'lunettes' && !back) {
      dot(G, [...rect(11, 13, 4, 3), ...rect(16, 13, 4, 3), [15, 13], [10, 13], [20, 13]], '#1d2226');
      dot(G, [[12, 13], [17, 13]], '#6f8fa8');
    }
    if (hatId === 'casque') {
      H([[3, 10, 19], [4, 8, 9], [4, 20, 21], [5, 7, 8], [5, 21, 22], [6, 7, 7], [6, 22, 22]], '#2a2f33');
      H([[11, 5, 7], [12, 5, 7], [13, 5, 7], [14, 5, 7], [15, 5, 7], [16, 5, 7]], '#e0675a');
      H([[11, 22, 24], [12, 22, 24], [13, 22, 24], [14, 22, 24], [15, 22, 24], [16, 22, 24]], '#e0675a');
    }
    if (hatId === 'pirate') {
      H([[-2, 13, 16], [-1, 10, 19], [0, 8, 21], [1, 7, 22], [2, 7, 22], [3, 7, 22], [4, 3, 26], [5, 5, 24]], '#1d2226', { hi: 1.6 });
      dot(G, [[14, 0], [15, 0], [14, 1], [15, 1], [13, 2], [16, 2]], '#ffffff');
      dot(G, [[8, 4], [21, 4]], '#e2b33b');
    }
    if (hatId === 'magicien') {
      H([[-8, 18, 19], [-7, 17, 19], [-6, 16, 18], [-5, 15, 18], [-4, 14, 18], [-3, 13, 18], [-2, 12, 18], [-1, 11, 18], [0, 11, 19], [1, 10, 19], [2, 10, 20], [3, 9, 20], [4, 9, 21]], '#2f3b5c', { hi: 1.3 });
      H([[5, 4, 25], [6, 5, 24]], '#4a5a85');
      dot(G, [[14, -2], [16, 1], [12, 2], [17, -5]], '#ffd23f');
    }
    if (hatId === 'couronne') {
      H([[1, 9, 9], [1, 14, 15], [1, 20, 20], [2, 9, 10], [2, 13, 16], [2, 19, 20], [3, 9, 20], [4, 9, 20], [5, 9, 20]], '#ffd23f', { lo: 0.75 });
      dot(G, [[14, 4], [15, 4]], '#e0675a');
      dot(G, [[11, 4], [18, 4]], '#5a8fd6');
    }
    if (hatId === 'bandeau') H([[9, 7, 22], [10, 7, 22]], '#ffffff', { lo: 0.85 }), dot(G, rect(8, 9, 14, 1), '#e0675a');
    if (hatId === 'astro') {
      H([[2, 10, 19], [3, 8, 21], [4, 7, 22], [5, 6, 23], [6, 6, 23], [7, 6, 23], [8, 6, 23], [9, 6, 23], [10, 6, 23], [11, 6, 23], [12, 6, 23], [13, 6, 23], [14, 6, 23], [15, 6, 23], [16, 6, 23], [17, 6, 23], [18, 7, 22], [19, 8, 21], [20, 10, 19]], '#f1f3f6', { lo: 0.82 });
      if (!back) {
        H([[8, 10, 20], [9, 9, 21], [10, 9, 21], [11, 9, 21], [12, 9, 21], [13, 9, 21], [14, 9, 21], [15, 9, 21], [16, 10, 20]], '#2f4d7a', { hi: 1.5 });
        dot(G, [[11, 9], [12, 9], [11, 10]], '#bfe3f0');
      }
      dot(G, [[15, 1], [15, 0]], '#9aa0a8');
      dot(G, [[15, -1]], '#e0675a');
    }
    // miroir
    if (dir === 1 || dir === 3) {
      const m = new Grid();
      for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) m.p[y * SW + (SW - 1 - x)] = G.p[y * SW + x];
      // décalage pour garder les pieds au centre
      return m;
    }
    return G;
  }

  // contour : couleur sombre dérivée du pixel voisin
  function toCanvas(G, withShadow = true) {
    const cv = document.createElement('canvas');
    cv.width = SW;
    cv.height = SH;
    const c = cv.getContext('2d');
    const out = G.p.slice();
    for (let y = 0; y < SH; y++)
      for (let x = 0; x < SW; x++) {
        if (G.p[y * SW + x]) continue;
        let n = null;
        for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
          const xx = x + dx,
            yy = y + dy;
          if (xx >= 0 && yy >= 0 && xx < SW && yy < SH && G.p[yy * SW + xx]) {
            n = G.p[yy * SW + xx];
            break;
          }
        }
        if (n) out[y * SW + x] = blend(mix(n, 0.35), '#1d1a2b', 0.45);
      }
    if (withShadow) {
      c.fillStyle = 'rgba(20,16,40,.22)';
      for (const [w, dy] of [[10, -1], [14, 0], [16, 1], [14, 2], [8, 3]]) c.fillRect(FX - w / 2, FY - 1 + dy, w, 1);
    }
    for (let i = 0; i < out.length; i++)
      if (out[i]) {
        c.fillStyle = out[i];
        c.fillRect(i % SW, (i / SW) | 0, 1, 1);
      }
    return cv;
  }

  const cache = new Map();
  const keyOf = (pe) => [pe.skin, pe.hair, pe.style, pe.shirt, pe.pants, pe.hat, pe.top || '', pe.bottom || '', pe.shoes || 0].join('.');
  // entrée compatible avec le moteur (x0,y0 relatifs aux pieds)
  function sprite(pe, dir = 0, frame = 0) {
    const key = keyOf(pe) + '|' + dir + '|' + frame;
    let e = cache.get(key);
    if (!e) {
      const cv = toCanvas(drawGrid(pe, dir, frame));
      e = { cv, ready: true, x0: -FX, y0: -FY, pad: 0 };
      e.p = Promise.resolve(e);
      cache.set(key, e);
    }
    return e;
  }

  /* ----- Émoticônes (sans texte) ----- */
  const EMO = {
    coeur: ['.rr.rr.', 'rRrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'],
    etoile: ['...y...', '..yYy..', 'yyyyyyy', '.yyyyy.', '.yy.yy.', 'y.....y'],
    note: ['..bbbb', '..b..b', '..b..b', '.bb.bb', 'bbbbbb', 'bb.bb.'],
    rire: ['.yyyyy.', 'yykykyy', 'yyyyyyy', 'ykyyyky', 'yykkkyy', '.yyyyy.'],
    zut: ['..o..', '..o..', '..o..', '..o..', '.....', '..o..'],
  };
  const EMOC = { r: '#ff5c6c', R: '#ffc2c8', y: '#ffd23f', Y: '#fff3b0', b: '#5a8fd6', k: '#5a3a1a', o: '#ff7a5c' };
  function emote(name) {
    const key = 'emo|' + name;
    let e = cache.get(key);
    if (!e) {
      const rows = EMO[name] || EMO.coeur;
      const w = rows[0].length + 6,
        h = rows.length + 6;
      const G = { p: new Array(w * h).fill(null) };
      // bulle ronde blanche
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!((x === 0 || x === w - 1) && (y === 0 || y === h - 1))) G.p[y * w + x] = '#ffffff';
      rows.forEach((r, y) => [...r].forEach((ch, x) => ch !== '.' && (G.p[(y + 3) * w + x + 3] = EMOC[ch])));
      const cv = document.createElement('canvas');
      cv.width = w + 2;
      cv.height = h + 3;
      const c = cv.getContext('2d');
      c.fillStyle = '#1d1a2b';
      c.fillRect(1, 0, w, h + 2);
      c.fillRect(0, 1, w + 2, h);
      c.fillRect(Math.floor(w / 2) - 1, h + 1, 3, 2);
      for (let i = 0; i < G.p.length; i++)
        if (G.p[i]) {
          c.fillStyle = G.p[i];
          c.fillRect((i % w) + 1, ((i / w) | 0) + 1, 1, 1);
        }
      c.fillStyle = '#ffffff';
      c.fillRect(Math.floor(w / 2), h + 1, 1, 1);
      e = { cv, ready: true, x0: -Math.floor((w + 2) / 2), y0: -(h + 3), pad: 0 };
      cache.set(key, e);
    }
    return e;
  }

  A.avatar = { sprite, emote, WARDROBE, STYLES, HAIR, SW, SH, FX, FY, EMOTES: Object.keys(EMO) };
})(typeof window !== 'undefined' ? window : globalThis);
