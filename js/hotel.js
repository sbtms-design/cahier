/* Hôtel des Étoiles : moteur pixel art isométrique (canvas) + hall d'accueil.
   Les dessins viennent des modèles SVG de house.js, rastérisés sans anticrénelage puis détourés,
   et affichés agrandis pixel par pixel. Univers et dessins originaux. */
(function (g) {
  const A = g.A;
  const K = () => A.house._k;

  /* ===================== Rastérisation des sprites ===================== */
  const cache = new Map();
  let readyHook = null; // appelé quand un sprite vient d'être prêt
  const OUT = '#1d1a2b'; // couleur du contour

  function rasterize(svg, x0, y0, w, h, outline) {
    return new Promise((res) => {
      const img = new Image();
      img.onload = () => {
        const pad = outline ? 1 : 0;
        const cv = document.createElement('canvas');
        cv.width = w + pad * 2;
        cv.height = h + pad * 2;
        const c = cv.getContext('2d');
        if (outline) {
          // silhouette sombre décalée d'un pixel dans les 4 directions = contour
          const sil = document.createElement('canvas');
          sil.width = w;
          sil.height = h;
          const s = sil.getContext('2d');
          s.drawImage(img, 0, 0);
          s.globalCompositeOperation = 'source-in';
          s.fillStyle = OUT;
          s.fillRect(0, 0, w, h);
          for (const [dx, dy] of [[0, 1], [2, 1], [1, 0], [1, 2]]) c.drawImage(sil, dx, dy);
        }
        c.drawImage(img, pad, pad);
        res(cv);
      };
      img.onerror = () => res(null);
      const doc = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x0} ${y0} ${w} ${h}" shape-rendering="crispEdges" text-rendering="optimizeSpeed">${svg}</svg>`;
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(doc);
    });
  }
  // build() -> { svg, x0, y0, w, h, outline } ; renvoie le sprite s'il est prêt, sinon null (et le prépare)
  function sprite(key, build) {
    let e = cache.get(key);
    if (!e) {
      const b = build();
      const x0 = Math.floor(b.x0),
        y0 = Math.floor(b.y0);
      e = { ready: false, x0, y0, pad: b.outline === false ? 0 : 1 };
      e.p = rasterize(b.svg, x0, y0, Math.ceil(b.w), Math.ceil(b.h), b.outline !== false).then((cv) => {
        e.cv = cv;
        e.ready = !!cv;
        if (readyHook) readyHook();
        return e;
      });
      cache.set(key, e);
      if (cache.size > 900) for (const k of [...cache.keys()].slice(0, 200)) cache.delete(k);
    }
    return e.ready ? e : null;
  }

  /* ===================== Géométrie ===================== */
  const TWH = 32,
    THH = 16; // demi-case
  // emprise d'un objet du catalogue, rotation comprise
  const dims = (p, it) => (p.r % 2 ? [it.d, it.w] : [it.w, it.d]);
  const tShift = (x, y) => [(x - y) * TWH, (x + y) * THH];

  // sprite d'un objet posé au sol, dessiné à l'origine puis décalé
  function itemSprite(it, w, d, c) {
    const k = K();
    return sprite(`it|${it.model}|${w}|${d}|${c}`, () => {
      const [ox, oy] = k.P(0, 0);
      return { svg: k.M[it.model](0, 0, w, d, c), x0: ox - d * TWH - 30, y0: oy - 230, w: (w + d) * TWH + 60, h: 230 + (w + d) * THH + 14 };
    });
  }
  function persoKey(pe) {
    return [pe.skin, pe.hair, pe.style, pe.shirt, pe.pants, pe.hat, pe.top || '', pe.shoes || ''].join('.');
  }
  const persoSprite = (pe, dir, frame) => A.avatar.sprite(pe, dir, frame);

  /* ===================== Dessin du fond (murs + sol + portes) ===================== */
  function wallQuad(side, a0, a1, z0, z1) {
    const P = K().P;
    return side === 'L' ? [P(a0, 0, z1), P(a1, 0, z1), P(a1, 0, z0), P(a0, 0, z0)] : [P(0, a0, z1), P(0, a1, z1), P(0, a1, z0), P(0, a0, z0)];
  }
  const wq = (side, a0, a1, z0, z1, fill, extra) => K().poly(wallQuad(side, a0, a1, z0, z1), fill, extra);

  function background(def) {
    const { P, poly, shade, ell } = K();
    const nx = def.nx,
      ny = def.ny,
      H = def.wallH;
    const wall = def.wall,
      floor = def.floor;
    let s = '';
    const T = 10; // épaisseur des murs
    if (def.out && def.night) {
      // ciel étoilé et parapet du toit
      s += poly([P(0, 0, H), P(nx, 0, H), P(nx, 0, 0), P(0, 0, 0)], '#1d2350') + poly([P(0, 0, H), P(0, ny, H), P(0, ny, 0), P(0, 0, 0)], '#182046');
      for (let i = 0; i < 46; i++) {
        const u = (i * 37) % 100 / 100,
          z = 40 + ((i * 53) % 70);
        const [sx, sy] = i % 2 ? P(u * nx, 0, z) : P(0, u * ny, z);
        s += `<rect x="${sx.toFixed(0)}" y="${sy.toFixed(0)}" width="${i % 5 ? 1 : 2}" height="${i % 5 ? 1 : 2}" fill="${i % 3 ? '#fff' : '#ffe98a'}"/>`;
      }
      const moon = P(nx - 1.6, 0, H - 24);
      s += `<circle cx="${moon[0]}" cy="${moon[1]}" r="12" fill="#fff6c9"/><circle cx="${moon[0] + 6}" cy="${moon[1] - 3}" r="10" fill="#1d2350"/>`;
      s += poly([P(0, 0, 26), P(nx, 0, 26), P(nx, 0, 0), P(0, 0, 0)], '#8a8f98') + poly([P(0, 0, 26), P(0, ny, 26), P(0, ny, 0), P(0, 0, 0)], '#7b8089');
      s += poly([P(0, 0, 30), P(nx, 0, 30), P(nx, 0, 26), P(0, 0, 26)], '#b0b5bd') + poly([P(0, 0, 30), P(0, ny, 30), P(0, ny, 26), P(0, 0, 26)], '#a2a7af');
    } else if (def.out) {
      // ciel et haie
      s += poly([P(0, 0, H), P(nx, 0, H), P(nx, 0, 0), P(0, 0, 0)], '#9fd4ec') + poly([P(0, 0, H), P(0, ny, H), P(0, ny, 0), P(0, 0, 0)], '#8cc8e3');
      s += ell(2, 0, H - 30, 26, 9, '#fff') + ell(2.8, 0, H - 25, 18, 8, '#fff') + ell(0, ny * 0.6, H - 20, 24, 8, '#fff');
      const sun = P(nx - 1.4, 0, H - 22);
      s += `<circle cx="${sun[0]}" cy="${sun[1]}" r="13" fill="#ffd23f"/>`;
      s += poly([P(0, 0, 36), P(nx, 0, 36), P(nx, 0, 0), P(0, 0, 0)], '#3f8a4f') + poly([P(0, 0, 36), P(0, ny, 36), P(0, ny, 0), P(0, 0, 0)], '#357a44');
      for (let i = 0; i < nx * 2; i++) s += ell(i / 2 + 0.25, 0, 36, 10, 6, '#4a9a5a');
      for (let i = 0; i < ny * 2; i++) s += ell(0, i / 2 + 0.25, 36, 10, 6, '#418c50');
    } else {
      // dessus des murs (épaisseur), puis murs
      const a = P(-0.0, 0, H),
        L1 = P(nx, 0, H),
        R1 = P(0, ny, H);
      s += `<polygon points="${a[0]},${a[1] - T / 2} ${L1[0] + T},${L1[1] - T / 2} ${L1[0]},${L1[1]} ${a[0]},${a[1]} ${R1[0]},${R1[1]} ${R1[0] - T},${R1[1] - T / 2}" fill="${shade(wall.a, 1.12)}"/>`;
      s += poly([P(0, 0, H), P(nx, 0, H), P(nx, 0, 0), P(0, 0, 0)], wall.a);
      s += poly([P(0, 0, H), P(0, ny, H), P(0, ny, 0), P(0, 0, 0)], wall.b);
      // tranches des murs
      s += `<polygon points="${L1[0]},${L1[1]} ${L1[0] + T},${L1[1] - T / 2} ${L1[0] + T},${L1[1] - T / 2 + H + 8} ${L1[0]},${L1[1] + H + 8}" fill="${shade(wall.a, 0.7)}"/>`;
      s += `<polygon points="${R1[0]},${R1[1]} ${R1[0] - T},${R1[1] - T / 2} ${R1[0] - T},${R1[1] - T / 2 + H + 8} ${R1[0]},${R1[1] + H + 8}" fill="${shade(wall.b, 0.6)}"/>`;
      if (wall.stripes)
        for (let i = 0; i < Math.max(nx, ny) * 3; i++)
          if (i % 2) {
            if (i / 3 < nx) s += poly([P(i / 3, 0, H), P((i + 1) / 3, 0, H), P((i + 1) / 3, 0, 0), P(i / 3, 0, 0)], wall.stripes, 'opacity=".45"');
            if (i / 3 < ny) s += poly([P(0, i / 3, H), P(0, (i + 1) / 3, H), P(0, (i + 1) / 3, 0), P(0, i / 3, 0)], wall.stripes, 'opacity=".35"');
          }
      if (wall.bricks)
        for (let z = 10; z < H; z += 12) {
          s += `<polyline points="${K().pts([P(0, 0, z), P(nx, 0, z)])}" stroke="${shade(wall.a, 0.8)}" stroke-width="1" fill="none"/><polyline points="${K().pts([P(0, 0, z), P(0, ny, z)])}" stroke="${shade(wall.b, 0.8)}" stroke-width="1" fill="none"/>`;
          for (let u = (z / 12) % 2 ? 0.25 : 0.5; u < Math.max(nx, ny); u += 0.5) {
            if (u < nx) s += `<polyline points="${K().pts([P(u, 0, z), P(u, 0, z + 12)])}" stroke="${shade(wall.a, 0.8)}" stroke-width="1" fill="none"/>`;
            if (u < ny) s += `<polyline points="${K().pts([P(0, u, z), P(0, u, z + 12)])}" stroke="${shade(wall.b, 0.8)}" stroke-width="1" fill="none"/>`;
          }
        }
      if (wall.panel) {
        // soubassement en bois (hall)
        s += poly([P(0, 0, 44), P(nx, 0, 44), P(nx, 0, 0), P(0, 0, 0)], wall.panel) + poly([P(0, 0, 44), P(0, ny, 44), P(0, ny, 0), P(0, 0, 0)], shade(wall.panel, 0.88));
        s += poly([P(0, 0, 47), P(nx, 0, 47), P(nx, 0, 44), P(0, 0, 44)], wall.trim) + poly([P(0, 0, 47), P(0, ny, 47), P(0, ny, 44), P(0, 0, 44)], shade(wall.trim, 0.85));
        for (let i = 0.5; i < nx; i += 1) s += poly([P(i - 0.3, 0, 38), P(i + 0.3, 0, 38), P(i + 0.3, 0, 8), P(i - 0.3, 0, 8)], shade(wall.panel, 1.08));
        for (let i = 0.5; i < ny; i += 1) s += poly([P(0, i - 0.3, 38), P(0, i + 0.3, 38), P(0, i + 0.3, 8), P(0, i - 0.3, 8)], shade(wall.panel, 0.95));
        s += poly([P(0, 0, H), P(nx, 0, H), P(nx, 0, H - 6), P(0, 0, H - 6)], wall.trim) + poly([P(0, 0, H), P(0, ny, H), P(0, ny, H - 6), P(0, 0, H - 6)], shade(wall.trim, 0.85));
      }
    }
    // dalle du sol (épaisseur à l'avant)
    const FT = 8;
    s += poly([P(0, ny), P(nx, ny), [P(nx, ny)[0], P(nx, ny)[1] + FT], [P(0, ny)[0], P(0, ny)[1] + FT]], shade(floor.a, 0.62));
    s += poly([P(nx, 0), P(nx, ny), [P(nx, ny)[0], P(nx, ny)[1] + FT], [P(nx, 0)[0], P(nx, 0)[1] + FT]], shade(floor.a, 0.5));
    for (let x = 0; x < nx; x++)
      for (let y = 0; y < ny; y++) {
        let col = def.tile ? def.tile(x, y) : null;
        if (!col) col = (x + y) % 2 ? floor.b : floor.a;
        s += poly([P(x, y), P(x + 1, y), P(x + 1, y + 1), P(x, y + 1)], col);
        if (floor.flowers && (x * 7 + y * 3) % 5 === 0) s += ell(x + 0.5, y + 0.5, 1, 2.5, 2.5, ['#fff', '#ffd23f', '#ff8fa3'][(x + y) % 3]);
      }
    if (!def.out && !wall.panel) s += poly([P(0, 0, 6), P(nx, 0, 6), P(nx, 0, 0), P(0, 0, 0)], shade(wall.a, 0.8)) + poly([P(0, 0, 6), P(0, ny, 6), P(0, ny, 0), P(0, 0, 0)], shade(wall.b, 0.8));
    if (def.extra) s += def.extra();
    // objets muraux posés
    if (!def.out)
      for (const p of def.wallItems || []) {
        const it = A.item(p.id);
        if (it && K().W[it.model]) s += K().W[it.model](p.side, p.s, p.c || it.color);
      }
    const L = P(0, ny),
      R = P(nx, 0),
      top = P(0, 0, H + 12);
    return { svg: s, x0: L[0] - 14, y0: top[1] - 8, w: R[0] - L[0] + 28, h: P(nx, ny)[1] + FT + 4 - (top[1] - 8), outline: false };
  }

  /* ===================== Tri en profondeur ===================== */
  function depthSort(list) {
    const rest = list.slice().sort((a, b) => a.x + a.y + (a.w + a.d) / 2 - (b.x + b.y + (b.w + b.d) / 2));
    const out = [];
    const behind = (a, b) => a.x + a.w <= b.x + 1e-6 || a.y + a.d <= b.y + 1e-6; // a est derrière b
    while (rest.length) {
      let i = rest.findIndex((e) => !rest.some((f) => f !== e && behind(f, e) && !behind(e, f)));
      if (i < 0) i = 0;
      out.push(rest.splice(i, 1)[0]);
    }
    return out;
  }

  /* ===================== Scène ===================== */
  const scenes = new Set();
  readyHook = () => {
    for (const sc of scenes) sc.dirty = true;
    requestAnimationFrame(() => scenes.forEach((sc) => sc.dirty && sc.draw()));
  };

  // def : { nx, ny, wallH, wall, floor, out, tile(x,y), extra(), wallItems, items, props, actors, spots, key }
  function mount(host, def, opts = {}) {
    const k = K();
    const bgB = background(def);
    const cx0 = bgB.x0,
      cy0 = bgB.y0 - (def.topPad || 0),
      W = Math.ceil(bgB.w),
      Hh = Math.ceil(bgB.h + (def.topPad || 0));
    host.classList.add('pxwrap');
    host.innerHTML = `<canvas class="pxcv"></canvas><div class="pxov"></div>`;
    const cv = host.querySelector('canvas'),
      ov = host.querySelector('.pxov');
    const ctx = cv.getContext('2d');
    const sc = {
      def,
      host,
      dirty: true,
      S: 1,
      dpr: 1,
      cx0,
      cy0,
      W,
      H: Hh,
      actors: def.actors || [],
    };
    const bgKey = 'bg|' + (def.key || '') + '|' + JSON.stringify([def.nx, def.ny, def.wallH, def.wall, def.floor, def.out, def.wallItems || []]);
    const bgSprite = () => sprite(bgKey, () => bgB);

    function fit() {
      const dpr = Math.max(1, Math.min(3, g.devicePixelRatio || 1));
      const avail = Math.max(200, (host.parentElement || host).clientWidth || 600);
      const availH = opts.maxH ? opts.maxH() : 1e9;
      // échelle entière en pixels écran (ou demi-pas si la place manque)
      const raw = (Math.min(avail, (availH * W) / Hh) * dpr) / W;
      let S = Math.max(1, Math.floor(raw));
      if (raw - S >= 0.5) S += 0.5;
      if (opts.maxScale) S = Math.min(S, Math.round(opts.maxScale * dpr));
      sc.dpr = dpr;
      sc.zoomed = !!(opts.zoom && opts.zoom());
      if (opts.zoom && opts.maxH) {
        // caméra : la scène remplit toute la zone (bord à bord) et suit le personnage
        const vw = avail,
          vh = availH;
        // vue d'ensemble : remplit la largeur, sans trop rogner en hauteur (téléphone : pièce entière)
        const wr = (vw * dpr) / W,
          hr = (vh * dpr) / Hh;
        const half = (v) => Math.max(1, Math.floor(v * 2) / 2);
        const cover = Math.max(half(Math.min(wr, hr)), Math.min(half(wr * 1.06), half(hr * 1.35)));
        S = sc.zoomed ? Math.max(cover + 1, Math.floor((vh * dpr) / 290)) : cover;
        sc.vw = Math.ceil((vw * dpr) / S);
        sc.vh = Math.ceil((vh * dpr) / S);
        sc.cam = true;
        sc.S = S;
        cv.width = sc.vw * S;
        cv.height = sc.vh * S;
        cv.style.width = (sc.vw * S) / dpr + 'px';
        cv.style.height = (sc.vh * S) / dpr + 'px';
        host.style.width = cv.style.width;
      } else {
        sc.cam = false;
        sc.S = S;
        sc.ox = cx0;
        sc.oy = cy0;
        cv.width = Math.round(W * S);
        cv.height = Math.round(Hh * S);
        cv.style.width = (W * S) / dpr + 'px';
        cv.style.height = (Hh * S) / dpr + 'px';
        host.style.width = (W * S) / dpr + 'px';
      }
      sc.dirty = true;
    }
    // position de la caméra (coin haut gauche, repère des dessins)
    function camera() {
      if (!sc.cam) return;
      const a = sc.actors[0];
      let fx = cx0 + W / 2,
        fy = cy0 + Hh / 2;
      if (a) {
        const p = k.P(a.fx + 0.5, a.fy + 0.5);
        fx = p[0];
        fy = p[1] - 30;
      }
      const clamp = (v, lo, span, view) => (span <= view ? lo - (view - span) / 2 : Math.max(lo, Math.min(lo + span - view, v)));
      sc.ox = Math.round(clamp(fx - sc.vw / 2, cx0, W, sc.vw));
      sc.oy = Math.round(clamp(fy - sc.vh / 2, cy0, Hh, sc.vh));
    }
    sc.fit = fit;
    // coordonnées : repère house.P -> pixels CSS
    sc.toCss = (px, py) => [((px - sc.ox) * sc.S) / sc.dpr, ((py - sc.oy) * sc.S) / sc.dpr];
    sc.fromEvent = (e) => {
      const r = cv.getBoundingClientRect();
      return [((e.clientX - r.left) * sc.dpr) / sc.S + sc.ox, ((e.clientY - r.top) * sc.dpr) / sc.S + sc.oy];
    };
    sc.tileAt = (px, py) => {
      const u = (px - k.OX) / TWH,
        v = (py - k.OY) / THH;
      return [Math.floor((u + v) / 2), Math.floor((v - u) / 2)];
    };

    // entités au sol
    function entities() {
      const list = [];
      (def.items || []).forEach((p, idx) => {
        const it = A.item(p.id);
        if (!it || it.kind !== 'floor') return;
        const [w, d] = dims(p, it);
        list.push({ type: 'item', idx, p, it, x: p.x, y: p.y, w, d, flat: !!it.flat });
      });
      for (const pr of def.props || []) list.push({ type: 'prop', pr, x: pr.x, y: pr.y, w: pr.w, d: pr.d, flat: !!pr.flat });
      for (const a of sc.actors) {
        const cxx = a.depth ? a.depth[0] : Math.round(a.fx),
          cyy = a.depth ? a.depth[1] : Math.round(a.fy);
        list.push({ type: 'actor', a, x: cxx, y: cyy, w: 1, d: 1 });
      }
      return list;
    }
    sc.entities = entities;

    function blit(e, ox, oy) {
      if (!e) return false;
      ctx.drawImage(e.cv, (e.x0 - e.pad - sc.ox + ox) * sc.S, (e.y0 - e.pad - sc.oy + oy) * sc.S, e.cv.width * sc.S, e.cv.height * sc.S);
      return true;
    }
    function draw() {
      sc.dirty = false;
      camera();
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, cv.width, cv.height);
      blit(bgSprite(), 0, 0);
      const ents = entities();
      const flat = ents.filter((e) => e.flat),
        solid = depthSort(ents.filter((e) => !e.flat));
      for (const e of [...flat, ...solid]) {
        if (e.type === 'item') {
          const [tx, ty] = tShift(e.x, e.y);
          if (opts.ghost && opts.ghost(e)) ctx.globalAlpha = 0.45;
          blit(itemSprite(e.it, e.w, e.d, e.p.c || e.it.color), tx, ty);
          ctx.globalAlpha = 1;
          if (opts.sel === e.idx || (opts.selFn && opts.selFn() === e.idx)) markTiles(e, '#ffd23f');
        } else if (e.type === 'prop') {
          const [tx, ty] = tShift(e.x, e.y);
          blit(sprite('pr|' + e.pr.key, () => {
            const [ox, oy] = k.P(0, 0);
            const hh = e.pr.h || 230;
            return { svg: e.pr.svg(), x0: ox - e.d * TWH - 30, y0: oy - hh, w: (e.w + e.d) * TWH + 60, h: hh + (e.w + e.d) * THH + 14 };
          }), tx, ty);
        } else {
          const a = e.a;
          const [hx, hy] = k.P(a.fx + 0.5, a.fy + 0.5);
          const frame = a.walking ? Math.floor((a.ph || 0) * 4) % 4 : 0;
          blit(persoSprite(a.perso, a.dir || 0, frame), Math.round(hx), Math.round(hy - (a.jump || 0)));
        }
      }
      if (opts.overlay) opts.overlay(sc, ctx);
      for (const a of sc.actors)
        if (a.emo) {
          const [hx, hy] = k.P(a.fx + 0.5, a.fy + 0.5);
          blit(A.avatar.emote(a.emo), Math.round(hx), Math.round(hy - 60 - (a.jump || 0)));
        }
      bubbles();
    }
    function markTiles(e, col) {
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = Math.max(1, sc.S / 1.5);
      ctx.beginPath();
      const P = k.P;
      const c = [P(e.x, e.y), P(e.x + e.w, e.y), P(e.x + e.w, e.y + e.d), P(e.x, e.y + e.d)];
      c.forEach(([px, py], i) => ctx[i ? 'lineTo' : 'moveTo']((px - sc.ox) * sc.S, (py - sc.oy) * sc.S));
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }
    sc.markTiles = markTiles;
    sc.ctx = ctx;
    // étiquettes et bulles (DOM, nettes)
    function bubbles() {
      let h = '';
      for (const sp of def.spots || []) {
        if (!sp.label) continue;
        const [lx, ly] = sc.toCss(...k.P(...sp.labelAt));
        h += `<button class="pxlabel ${sp.cls || ''}" style="left:${lx.toFixed(0)}px;top:${ly.toFixed(0)}px" data-spot="${sp.id}">${sp.label}</button>`;
      }
      for (const a of sc.actors) {
        const [hx, hy] = k.P(a.fx + 0.5, a.fy + 0.5);
        const [bx, by] = sc.toCss(hx, hy - 78 - (a.jump || 0));
        if (a.bubble) h += `<div class="pxbub" style="left:${bx.toFixed(0)}px;top:${by.toFixed(0)}px">${A.esc(a.bubble)}</div>`;
        if (a.name) {
          const [nx2, ny2] = sc.toCss(hx, hy + 8);
          h += `<div class="pxname" style="left:${nx2.toFixed(0)}px;top:${ny2.toFixed(0)}px">${A.esc(a.name)}</div>`;
        }
      }
      if (ov.innerHTML !== h) ov.innerHTML = h;
    }
    sc.draw = draw;

    /* ----- Cases bloquées et déplacements ----- */
    sc.blocked = () => {
      const b = new Set();
      for (const e of entities()) if (e.type !== 'actor' && !e.flat && !(e.pr && e.pr.walk)) for (let i = 0; i < e.w; i++) for (let j = 0; j < e.d; j++) b.add(e.x + i + ',' + (e.y + j));
      for (const c of def.blockCells || []) b.add(c);
      return b;
    };
    sc.path = (from, to) => {
      const b = sc.blocked();
      const key = (p) => p[0] + ',' + p[1];
      b.delete(key(from));
      if (b.has(key(to))) return null;
      const prev = new Map([[key(from), null]]);
      const q = [from];
      const free = (x, y) => x >= 0 && y >= 0 && x < def.nx && y < def.ny && !b.has(x + ',' + y);
      while (q.length) {
        const c = q.shift();
        if (c[0] === to[0] && c[1] === to[1]) {
          const out = [];
          for (let kk = key(c); kk; kk = prev.get(kk)) out.unshift(kk.split(',').map(Number));
          return out;
        }
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
          const n = [c[0] + dx, c[1] + dy];
          if (!free(n[0], n[1]) || prev.has(key(n))) continue;
          if (dx && dy && (!free(c[0] + dx, c[1]) || !free(c[0], c[1] + dy))) continue;
          prev.set(key(n), key(c));
          q.push(n);
        }
      }
      return null;
    };
    const dirOf = (dx, dy) => (dx > 0 && dy <= 0 ? (dy < 0 ? 0 : 0) : dx === 0 && dy > 0 ? 1 : dx < 0 && dy >= 0 ? (dy > 0 ? 1 : 2) : dx > 0 && dy > 0 ? 0 : dx === 0 && dy < 0 ? 3 : dx < 0 && dy < 0 ? 2 : 0);
    sc.dirOf = dirOf;
    // le personnage marche jusqu'à (x,y) puis then()
    sc.walkTo = (a, x, y, then) => {
      const path = sc.path([Math.round(a.fx), Math.round(a.fy)], [x, y]);
      if (!path) return false;
      a.walkId = (a.walkId || 0) + 1;
      const id = a.walkId;
      let i = 1,
        t0 = performance.now();
      a.walking = path.length > 1;
      if (!a.walking) {
        if (then) then();
        return true;
      }
      const SPD = 210; // ms par case
      const step = (t) => {
        if (a.walkId !== id || !host.isConnected) return;
        const [x0, y0] = path[i - 1],
          [x1, y1] = path[i];
        const diag = x0 !== x1 && y0 !== y1;
        const kk = Math.min(1, (t - t0) / (SPD * (diag ? 1.3 : 1)));
        a.fx = x0 + (x1 - x0) * kk;
        a.fy = y0 + (y1 - y0) * kk;
        a.depth = [Math.max(x0, x1), Math.max(y0, y1)];
        a.dir = dirOf(x1 - x0, y1 - y0);
        a.ph = (a.ph || 0) + 0.06;
        if (kk >= 1) {
          i++;
          t0 = t;
          if (i >= path.length) {
            a.walking = false;
            a.depth = null;
            a.fx = x1;
            a.fy = y1;
            a.ph = 0;
            draw();
            if (opts.onArrive) opts.onArrive(a);
            if (then) then();
            return;
          }
        }
        draw();
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      return true;
    };
    sc.emote = (a, name, ms = 1800) => {
      a.emo = name || A.pick(A.avatar.EMOTES.slice(0, 4));
      clearTimeout(a.bubT);
      const t0 = performance.now();
      const hop = (t) => {
        const kk = (t - t0) / 420;
        a.jump = kk < 1 ? Math.round(Math.sin(kk * Math.PI) * 12) : 0;
        draw();
        if (kk < 1 && host.isConnected) requestAnimationFrame(hop);
      };
      requestAnimationFrame(hop);
      a.bubT = setTimeout(() => {
        a.emo = '';
        if (host.isConnected) draw();
      }, ms);
    };

    /* ----- Toucher ----- */
    function prismHit(e, px, py, h) {
      const P = k.P;
      const pts = [P(e.x, e.y, 0), P(e.x + e.w, e.y, 0), P(e.x + e.w, e.y + e.d, 0), P(e.x, e.y + e.d, 0), P(e.x, e.y + e.d, h), P(e.x, e.y, h), P(e.x + e.w, e.y, h)];
      // enveloppe : polygone hexagonal
      const hull = [pts[1], pts[2], pts[3], pts[4], pts[5], pts[6]];
      let inside = false;
      for (let i = 0, j = hull.length - 1; i < hull.length; j = i++) {
        const [xi, yi] = hull[i],
          [xj, yj] = hull[j];
        if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    }
    sc.hit = (px, py) => {
      // du plus proche au plus lointain
      const ents = depthSort(entities().filter((e) => !e.flat)).reverse();
      for (const e of ents) {
        if (e.type === 'actor') {
          const [hx, hy] = k.P(e.a.fx + 0.5, e.a.fy + 0.5);
          if (Math.abs(px - hx) < 13 && py < hy + 4 && py > hy - 62) return e;
        } else if (prismHit(e, px, py, e.pr ? e.pr.hh || 40 : e.it.hh || 46)) return e;
      }
      const [tx, ty] = sc.tileAt(px, py);
      const flat = entities().filter((e) => e.flat && tx >= e.x && ty >= e.y && tx < e.x + e.w && ty < e.y + e.d);
      if (flat.length) return { ...flat[flat.length - 1], tile: [tx, ty] };
      if (tx >= 0 && ty >= 0 && tx < def.nx && ty < def.ny) return { type: 'tile', x: tx, y: ty };
      // murs
      const u = (px - k.OX) / TWH;
      if (u >= 0 && u < def.nx) {
        const z = k.OY + u * THH - py;
        if (z > 0 && z < def.wallH) return { type: 'wall', side: 'L', a: u, z };
      } else if (u < 0 && -u < def.ny) {
        const z = k.OY - u * THH - py;
        if (z > 0 && z < def.wallH) return { type: 'wall', side: 'R', a: -u, z };
      }
      return null;
    };
    cv.addEventListener('click', (e) => {
      const [px, py] = sc.fromEvent(e);
      if (opts.onHit) opts.onHit(sc.hit(px, py), px, py);
    });
    ov.addEventListener('click', (e) => {
      const b = e.target.closest('[data-spot]');
      if (b && opts.onSpot) opts.onSpot((def.spots || []).find((s) => s.id === b.dataset.spot));
    });
    sc.destroy = () => scenes.delete(sc);
    scenes.add(sc);
    // nettoyage des scènes détachées
    for (const s2 of scenes) if (!s2.host.isConnected && s2 !== sc) scenes.delete(s2);
    fit();
    draw();
    const onR = () => {
      if (!host.isConnected) return g.removeEventListener('resize', onR);
      fit();
      draw();
    };
    g.addEventListener('resize', onR);
    return sc;
  }

  /* ===================== Définition d'une pièce de l'hôtel ===================== */
  function roomDef(room, actors = []) {
    const k = K();
    const rt = A.roomType(room.type);
    const N = A.house.N;
    const wall = A.WALLS.find((w) => w.id === room.wall) || A.WALLS[0];
    const floor = A.FLOORS.find((f) => f.id === room.floor) || A.FLOORS[0];
    const out = !!rt.out;
    return {
      key: 'room',
      nx: N,
      ny: N,
      wallH: k.WALL,
      topPad: 20,
      wall,
      floor,
      out,
      night: !!rt.night,
      extra: out ? null : () => wq('R', N - 2.4, N - 0.8, 52, 100, '#fff') + wq('R', N - 2.3, N - 0.9, 56, 96, '#bfe3f0') + wq('R', N - 1.63, N - 1.57, 56, 96, '#fff'),
      wallItems: out ? [] : room.placed.filter((p) => A.item(p.id) && A.item(p.id).kind === 'wall'),
      items: room.placed,
      actors,
    };
  }
  // vignette pixel d'un espace vide
  function roomThumb(type) {
    const rt = A.roomType(type);
    const def = roomDef({ type, placed: [], wall: rt.wall, floor: rt.floor });
    return previewCanvas(() => entry('thumb|' + type, () => background(def)), 'pxprev room');
  }

  /* ===================== Petit sprite isolé (aperçus du catalogue) ===================== */
  // <canvas data-px="..."> remplis après coup
  const PV = new Map();
  let pvN = 0;
  function previewCanvas(make, cls = 'pxprev') {
    const id = 'pv' + ++pvN;
    PV.set(id, make);
    return `<canvas class="${cls}" data-pv="${id}"></canvas>`;
  }
  function hydrate(root = document) {
    for (const c of root.querySelectorAll('canvas[data-pv]')) {
      const make = PV.get(c.dataset.pv);
      if (!make) continue;
      const paint = (e) => {
        if (!e || !c.isConnected) return;
        const S = c.dataset.s ? Number(c.dataset.s) : 2;
        c.width = e.cv.width * S;
        c.height = e.cv.height * S;
        const x = c.getContext('2d');
        x.imageSmoothingEnabled = false;
        x.drawImage(e.cv, 0, 0, c.width, c.height);
        c.style.aspectRatio = e.cv.width + '/' + e.cv.height;
      };
      const e = make();
      if (e && e.ready) paint(e);
      else if (e && e.p) e.p.then(paint);
      PV.delete(c.dataset.pv);
    }
  }
  // sprite recadré sur son contenu (aperçus)
  function tightSprite(key, svg, x0, y0, w, h) {
    sprite(key, () => ({ svg, x0, y0, w, h }));
    return cache.get(key);
  }

  // entrée du cache (prête ou en cours)
  const entry = (key, build) => (sprite(key, build), cache.get(key));
  // aperçu pixel d'un objet du catalogue
  function itemPreview(id, color) {
    const k = K();
    const it = A.item(id);
    const c = color || it.color;
    if (it.kind === 'wall') {
      return previewCanvas(() =>
        entry(`pvw|${id}|${c}`, () => {
          const [x0, y0] = k.P(0, 0, 112);
          return { svg: wq('L', -0.05, 1.05, 30, 112, '#f2e3c6') + k.W[it.model]('L', 0, c), x0: x0 - 4, y0: y0 - 4, w: 1.1 * TWH + 10, h: 112 - 30 + THH * 1.1 + 12 };
        })
      );
    }
    const w = it.w,
      d = it.d,
      hh = Math.max(70, (it.hh || 60) + 26);
    return previewCanvas(() =>
      entry(`pvi|${id}|${c}`, () => {
        const [ox, oy] = k.P(0, 0);
        return { svg: k.M[it.model](0, 0, w, d, c), x0: ox - d * TWH - 6, y0: oy - hh, w: (w + d) * TWH + 12, h: hh + (w + d) * THH + 6 };
      })
    );
  }
  function persoPreview(pe, cls = 'pxprev perso') {
    return previewCanvas(() => A.avatar.sprite(pe, 0, 0), cls);
  }
  A.px = { itemPreview, persoPreview, roomDef, roomThumb, background, entry, sprite, mount, itemSprite, persoSprite, previewCanvas, hydrate, tightSprite, wq, wallQuad, depthSort, dims, cache };
})(typeof window !== 'undefined' ? window : globalThis);
