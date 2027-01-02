/* Application : profils, carte, leçons, entraînement, tests, séance du jour, récompenses, maison, tableau de bord, vue parent. */
(function (g) {
  const A = g.A;
  const { esc, today, addDays, daysBetween } = A;
  const $ = (s, r = document) => r.querySelector(s);
  const nb = (t) => String(t).replace(/ ([×−+=:]|h|min|€|c|s) /g, '\u00a0$1\u00a0').replace(/(\d) (h|min|€|c|s)\b/g, '$1\u00a0$2');
  const app = $('#app');

  /* ===================== Stockage local (+ sauvegarde optionnelle) ===================== */
  const KEY = 'appli-garcons.v1';
  let S = { current: null, code: '1234', profiles: {} };
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) S = Object.assign(S, JSON.parse(raw));
  } catch (e) {}
  try {
    navigator.storage && navigator.storage.persist && navigator.storage.persist();
  } catch (e) {}
  let dirty = false;
  const lastJson = {};
  const bodyOf = (p) => JSON.stringify({ ...p, updated: 0 });
  const save = () => {
    // la date de mise à jour ne change que si la progression a vraiment changé
    const p = P();
    if (p) {
      const j = bodyOf(p);
      if (lastJson[p.id] !== undefined && lastJson[p.id] !== j) p.updated = Date.now();
      if (lastJson[p.id] !== j) dirty = true;
      lastJson[p.id] = j;
    }
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch (e) {}
    scheduleCloud();
  };
  const P = () => S.profiles[S.current];

  // Sauvegarde dans le compte (capacité « db » de l'artifact), si elle est disponible.
  let db = null,
    cloudState = 'indisponible',
    cloudTimer = null;
  const dbReady = (async () => {
    try {
      if (g.claude && g.claude.use) {
        db = await g.claude.use('db');
        cloudState = db ? 'prête' : 'indisponible';
        if (db && P()) scheduleCloud();
      }
    } catch (e) {
      db = null;
    }
    return db;
  })();
  const waitDb = (ms) => Promise.race([dbReady, new Promise((r) => setTimeout(() => r(null), ms))]);
  function scheduleCloud() {
    if (!db || !P()) return;
    clearTimeout(cloudTimer);
    cloudTimer = setTimeout(cloudSave, 6000);
  }
  async function cloudSave() {
    if (!db || !P() || !dirty) return;
    const p = P();
    try {
      await db.doc('sauvegardes/' + p.id).set({ data: JSON.stringify(p), at: new Date().toISOString(), pid: p.id, preset: p.preset, name: p.name, avatar: p.avatar, updated: p.updated || 0 });
      dirty = false;
      cloudState = 'sauvegardé à ' + new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      cloudState = 'échec, nouvel essai plus tard';
    }
  }
  async function cloudGet(id) {
    await waitDb(8000);
    if (!db) return null;
    try {
      const snap = await Promise.race([db.doc('sauvegardes/' + id).get(), new Promise((_, rej) => setTimeout(() => rej('délai'), 10000))]);
      return snap && snap.exists ? snap.data() : null;
    } catch (e) {
      return null;
    }
  }

  /* ===================== Profils ===================== */
  const PRESETS = {
    cadet: { label: 'Rythme court', who: 'Séances de 3 minutes, consignes lues, retours animés', cls: 'CE2', set: { seance: 3, autoRead: true, defi: 0.1, fx: 'anime', coinScale: 1 } },
    aine: { label: 'Aller plus loin', who: 'Séances de 5 minutes, défis fréquents', cls: 'CM1', set: { seance: 5, autoRead: false, defi: 0.3, fx: 'sobre', coinScale: 1 } },
    test: { label: 'Profil test', who: 'Pour essayer l’appli sans toucher aux profils des garçons', cls: 'CM1', set: { seance: 5, autoRead: false, defi: 0.2, fx: 'anime', coinScale: 1 } },
  };
  const AVATARS = ['renard', 'hibou', 'robot', 'chat', 'ours', 'dragon'];
  const avatarSVG = (a, size = 44) => {
    const F = {
      renard: `<circle cx="32" cy="34" r="22" fill="#f08a3c"/><path d="M12 14 L22 26 L14 30Z M52 14 L42 26 L50 30Z" fill="#c9602a"/><path d="M18 40 Q32 60 46 40 Q32 46 18 40Z" fill="#fff"/><circle cx="25" cy="32" r="3" fill="#222"/><circle cx="39" cy="32" r="3" fill="#222"/><circle cx="32" cy="45" r="3" fill="#222"/>`,
      hibou: `<circle cx="32" cy="34" r="22" fill="#8a6a4a"/><circle cx="24" cy="30" r="8" fill="#fff"/><circle cx="40" cy="30" r="8" fill="#fff"/><circle cx="24" cy="30" r="4" fill="#222"/><circle cx="40" cy="30" r="4" fill="#222"/><path d="M29 38 L35 38 L32 44Z" fill="#f4b400"/><path d="M14 16 L22 22 M50 16 L42 22" stroke="#5e4630" stroke-width="5" stroke-linecap="round"/>`,
      robot: `<rect x="12" y="16" width="40" height="36" rx="8" fill="#7aa6c9"/><rect x="18" y="24" width="28" height="14" rx="5" fill="#1d2b36"/><circle cx="26" cy="31" r="3.5" fill="#6ff0c8"/><circle cx="38" cy="31" r="3.5" fill="#6ff0c8"/><rect x="24" y="43" width="16" height="4" rx="2" fill="#1d2b36"/><line x1="32" y1="16" x2="32" y2="8" stroke="#7aa6c9" stroke-width="3"/><circle cx="32" cy="7" r="3.5" fill="#ff6b4a"/>`,
      chat: `<circle cx="32" cy="35" r="21" fill="#9aa3a6"/><path d="M13 12 L24 22 L14 28Z M51 12 L40 22 L50 28Z" fill="#9aa3a6"/><circle cx="25" cy="33" r="3" fill="#222"/><circle cx="39" cy="33" r="3" fill="#222"/><path d="M29 41 L35 41 L32 44Z" fill="#ff8fa3"/><path d="M14 40 L24 41 M14 45 L24 43 M50 40 L40 41 M50 45 L40 43" stroke="#555" stroke-width="1.5"/>`,
      ours: `<circle cx="16" cy="18" r="8" fill="#8a5a3c"/><circle cx="48" cy="18" r="8" fill="#8a5a3c"/><circle cx="32" cy="35" r="22" fill="#a8754f"/><ellipse cx="32" cy="43" rx="10" ry="8" fill="#e0c09a"/><circle cx="25" cy="31" r="3" fill="#222"/><circle cx="39" cy="31" r="3" fill="#222"/><circle cx="32" cy="40" r="3.5" fill="#222"/>`,
      dragon: `<circle cx="32" cy="35" r="21" fill="#4fae7a"/><path d="M18 16 L22 26 L14 24Z M46 16 L42 26 L50 24Z" fill="#f4b400"/><ellipse cx="32" cy="44" rx="11" ry="7" fill="#8fd6a8"/><circle cx="24" cy="31" r="4" fill="#fff"/><circle cx="40" cy="31" r="4" fill="#fff"/><circle cx="24" cy="31" r="2" fill="#222"/><circle cx="40" cy="31" r="2" fill="#222"/><circle cx="28" cy="44" r="1.5" fill="#2d6b49"/><circle cx="36" cy="44" r="1.5" fill="#2d6b49"/>`,
    };
    return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" class="av" aria-hidden="true">${F[a] || F.renard}</svg>`;
  };
  const newProfile = (id, preset, name, avatar) => ({
    v: 1, id, preset, name, avatar, cls: PRESETS[preset].cls, created: today(), updated: Date.now(), set: { ...PRESETS[preset].set },
    coins: 0, notions: {}, attempts: [], errors: {}, seen: [], badges: {}, ledger: [], days: {}, train: { day: null, n: 0 },
    house: A.house.newHouse(), plusRead: 0, defiOk: 0, flags: {}, starLog: [], stats: {},
  });
  const NS = (code) => {
    const p = P();
    return (p.notions[code] = p.notions[code] || { lesson: null, ver: 0, plus: false, tier: 1, stars: 0, best: 0, fails: 0, tests: 0, passes: 0, next: null, step: 0, coinDay: null, series: 0, scores: [], firstFail: null });
  };
  const seenSet = () => new Set(P().seen);
  const markSeen = (fp) => {
    const p = P();
    p.seen.push(fp);
    if (p.seen.length > 4000) p.seen.splice(0, p.seen.length - 4000);
  };

  /* ===================== Règles de progression ===================== */
  const maths = A.subject('maths');
  const ACTIVE = () => A.SUBJECTS.filter((s) => s.active && s.notions);
  // programme scolaire d'un côté (séance du jour, pièces, multiplicateur), spécialités de l'autre (étoiles et commerces)
  const SCHOOL = () => ACTIVE().filter((s) => !s.spec);
  const SPECS = () => ACTIVE().filter((s) => s.spec);
  const ALLN = () => SCHOOL().flatMap((s) => s.notions);
  const isSpec = (code) => SPECS().some((s) => s.notions.some((n) => n.code === code));
  const subjOf = (code) => A.SUBJECTS.find((s) => (s.notions || []).some((n) => n.code === code)) || maths;
  let CUR = 'maths'; // matière affichée (carte, tableau de bord)
  const sizeOf = (code, k, def) => {
    const n = A.notion(code);
    return n && n.sizes && n.sizes[k] !== undefined ? n.sizes[k] : def;
  };
  const inProto = (c) => !!A.notion(c);
  const manque = (n) => n.prereq.filter(inProto).filter((c) => NS(c).stars < 1);
  // une notion d'une classe d'avant ne verrouille jamais : un CM2 voit tout de suite les notions de CM2
  const missingPrereq = (n) => (isSpec(n.code) ? manque(n) : manque(n).filter((c) => { const l = A.levelIndex(A.notion(c).level); return l >= clsIdx() && l <= A.levelIndex(n.level); }));
  const prereqOK = (n) => !missingPrereq(n).length;
  const stateOf = (n) => {
    const s = NS(n.code);
    // une notion déjà commencée n'est jamais reverrouillée, même si un nouveau prérequis apparaît
    if (!prereqOK(n) && !(s.stars || s.lesson || s.tests || s.series)) return ilOn() && IL.chant && !isSpec(n.code) ? 'new' : 'locked';
    if (s.stars >= 1 && s.next && s.next <= today()) return 'review';
    if (s.stars >= 1) return 'mastered';
    if (s.lesson || s.tests || s.series) return 'progress';
    return 'new';
  };
  const REVIEW_DAYS = [2, 7, 21, 60];
  let MUET = false; // vrai pendant une réponse qui ne rapporte plus rien (dix bonnes réponses déjà données, depuis le hangar du toboggan)
  const addCoins = (n, why) => {
    const p = P();
    if (!n || (MUET && n > 0)) return 0;
    p.coins += n;
    p.ledger.push({ d: today(), n, why });
    if (p.ledger.length > 500) p.ledger.splice(0, p.ledger.length - 500);
    return n;
  };
  /* ===== Multiplicateur de pièces : les étoiles gagnées font monter un palier qui ne redescend jamais ===== */
  // paliers de plus en plus espacés (+10, +10, +10, +15, +20, +25… étoiles) jusqu'à ×10
  const MULT = [{ m: 1, at: 0 }, { m: 1.5, at: 10 }, { m: 2, at: 20 }, { m: 3, at: 30 }, { m: 4, at: 45 }, { m: 5, at: 65 }, { m: 6, at: 90 }, { m: 7, at: 120 }, { m: 8, at: 155 }, { m: 9, at: 195 }, { m: 10, at: 240 }];
  /* ===== Le chemin des coupes : 15 étoiles sur les notions de sa classe = une coupe = une récompense dans l'île ===== */
  // À chaque coupe, l'enfant choisit dans l'île un objet de son niveau (RECOMP, trois par niveau). Les 12 objets sont à la portée de toutes les classes ;
  // quand il les a tous, une coupe donne des pièces de l'île.
  const PAR_COUPE = 15,
    OR_COUPE = 100;
  const RECOMP = [['guirlande', 'Guirlande lumineuse'], ['but', 'But et ballon'], ['hamac', 'Hamac'], ['robot', 'Robot'], ['popcorn', 'Machine à pop-corn'], ['scooter', 'Scooter'], ['telescope', 'Télescope'], ['arcade', 'Borne d’arcade'], ['cabane', 'Cabane dans l’arbre'], ['dino', 'Dinosaure géant'], ['bulles', 'Bain à bulles'], ['lit', 'Lit king size']];
  const clsIdx = () => Math.max(A.levelIndex('CE2'), A.levelIndex(P().cls)); // les notions commencent au CE2
  const deSaClasse = (n) => A.levelIndex(n.level) === clsIdx() && !isSpec(n.code);
  const parClasse = (a, b) => rang(a) - rang(b); // sa classe, puis celles d'avant, puis celles d'après
  const rang = (n) => { const d = A.levelIndex(n.level) - clsIdx(); return d === 0 ? 0 : d < 0 ? 1 : 2; };
  const etoiles = (n) => Math.max(0, (P().notions[n.code] || {}).stars || 0);
  // s sur m : étoiles des notions de sa classe ; plus : étoiles des autres classes
  const compte = (sub) => {
    const siennes = sub.notions.filter(deSaClasse),
      som = (l) => l.reduce((t, n) => t + etoiles(n), 0),
      s = som(siennes);
    return { s, m: siennes.length * 3, plus: som(sub.notions) - s };
  };
  // une coupe gagnée le reste, même si une révision ratée retire une étoile : profil.chemin garde le plus haut nombre de coupes de chaque classe
  const chemin = () => {
    const p = P(),
      cls = A.LEVELS[clsIdx()],
      T = SCHOOL().map(compte).reduce((t, x) => ({ e: t.e + x.s, m: t.m + x.m }), { e: 0, m: 0 }),
      n = Math.max(Math.floor(T.e / PAR_COUPE), (p.chemin || {})[cls] || 0);
    if (!p.chemin || p.chemin[cls] !== n) p.chemin = { ...p.chemin, [cls]: n };
    // profil.coupes sert à lien.js (liens à couper) ; les versions ile-26 à ile-30 y avaient rangé les coupes par matière
    if (p.coupes && !Array.isArray(p.coupes)) delete p.coupes;
    return { cls, n, e: T.e, m: T.m, max: Math.floor(T.m / PAR_COUPE), l: RECOMP, or: OR_COUPE };
  };
  // la coupe numéro k donnera-t-elle un objet ? non quand ceux qui restent suffisent à peine aux coupes d'avant
  const objetPour = (k) => {
    const i = P().ile || {},
      f = (i.brico || {}).fait || {},
      libres = RECOMP.filter(([r]) => !(r === 'scooter' ? i.scoot : f['cp_' + r])).length;
    return libres > k - 1 - ((i.chem || {})[A.LEVELS[clsIdx()]] || 0);
  };
  const COUPE = '<svg viewBox="0 0 24 24" width="44" height="44" aria-hidden="true"><path fill="currentColor" d="M6 3h12v2h3.500v3c0 2.600-1.900 4.300-4.300 4.600A5.500 5.500 0 0 1 13.300 15v2.500H16V21H8v-3.500h2.700V15a5.500 5.500 0 0 1-3.900-2.400C4.400 12.300 2.500 10.600 2.500 8V5H6zm0 4H4.500v1c0 1.100.6 1.900 1.600 2.300zm12 0v3.300c1-.4 1.500-1.200 1.500-2.300V7z"/></svg>';
  const icoCoupe = (n) => (deSaClasse(n) ? ` <span class="coupe ci" role="img" aria-label="compte pour tes coupes">${COUPE}</span>` : '');
  // une notion bloque : pas encore d'étoile, et deux tests ratés ou des essais depuis plus d'une semaine
  const bloque = (n) => {
    const s = P().notions[n.code];
    return !!s && !(s.stars > 0) && ((s.tests || 0) - (s.passes || 0) >= 2 || !!(s.firstFail && daysBetween(s.firstFail, today()) >= 7));
  };
  const starTotal = () => Object.entries(P().notions).reduce((t, [c, n]) => t + (isSpec(c) ? 0 : Math.max(0, n.stars || 0)), 0);
  const multLvl = () => {
    const p = P();
    const k = MULT.reduce((a, t, i) => (starTotal() >= t.at ? i : a), 0);
    if (!(p.multLvl >= k)) {
      if (p.multLvl !== undefined && k > 0) p.multUp = k;
      p.multLvl = k;
    }
    return p.multLvl;
  };
  const multOf = () => MULT[multLvl()].m;
  const fmtM = (m) => '×' + String(m).replace('.', ',');
  const multLine = (base, m, n) => `${base} pièces ${fmtM(m)} = ${n}`;
  // ajoute des pièces multipliées ; renvoie le total gagné et la ligne « 10 pièces ×2 = 20 »
  const boosted = (base, why) => {
    const m = multOf();
    if (MUET) return { n: 0, line: '' };
    const n = Math.round(base * m);
    addCoins(n, why);
    return { n, line: m > 1 ? multLine(base, m, n) : '' };
  };
  const multBadge = () => `<span class="mult" title="Multiplicateur de pièces">${fmtM(multOf())}</span>`;
  const multNext = () => {
    const k = multLvl();
    const nx = MULT[k + 1];
    return nx ? { m: nx.m, left: Math.max(1, nx.at - starTotal()) } : null;
  };
  const trainCoin = () => {
    const p = P();
    if (p.train.day !== today()) p.train = { day: today(), n: 0 };
    if (p.train.n >= 50) return 0;
    p.train.n++;
    return addCoins(1, 'entraînement');
  };
  const addTime = (sec) => {
    const p = P();
    const d = today();
    p.days[d] = (p.days[d] || 0) + Math.max(0, Math.min(sec, 90));
  };
  const streakInfo = () => {
    const days = Object.keys(P().days).filter((d) => P().days[d] > 0).sort();
    let best = 0,
      cur = 0,
      prev = null;
    for (const d of days) {
      cur = prev && daysBetween(prev, d) === 1 ? cur + 1 : 1;
      best = Math.max(best, cur);
      prev = d;
    }
    const last = days[days.length - 1];
    const current = last && daysBetween(last, today()) <= 1 ? cur : 0;
    return { best, current };
  };
  const logErr = (q, err) => {
    const p = P();
    const st = (p.stats[q.code] = p.stats[q.code] || { ok: 0, ko: 0 });
    if (!err) return;
    // une dictée peut contenir plusieurs erreurs, classées par catégorie
    for (const e of err.all || [err]) {
      const k = q.code + ':' + e.key;
      p.errors[k] = p.errors[k] || { n: 0, code: q.code, msg: e.msg };
      p.errors[k].n++;
    }
  };

  /* ===================== Badges ===================== */
  const BADGES = [
    { id: 'premier-test', name: 'Premier test', desc: 'Réussir un premier test', test: (p) => Object.values(p.notions).some((s) => s.passes > 0) },
    { id: 'roi-tables', name: 'Roi des tables', desc: 'Les tables de 2 à 9 à 2 étoiles', gift: 'trophee', test: () => NS('C4').stars >= 2 && NS('C5').stars >= 2 },
    { id: 'maitre-temps', name: 'Maître du temps', desc: 'L’heure et les durées à 2 étoiles', gift: 'horloge', test: () => NS('M1').stars >= 2 && NS('M2').stars >= 2 },
    { id: 'tresorier', name: 'Trésorier', desc: 'La monnaie à 2 étoiles', gift: 'tresor', test: () => NS('M5').stars >= 2 },
    { id: 'as-retenue', name: 'As de la retenue', desc: 'La soustraction posée à 3 étoiles', test: () => NS('C3').stars >= 3 },
    { id: 'sans-faute', name: 'Sans faute', desc: 'Un test à 100 %', test: (p) => !!p.flags.perfect },
    { id: 'increvable', name: 'Increvable', desc: 'Réussir un test après 3 essais ratés', test: (p) => !!p.flags.tenace },
    { id: 'regulier-3', name: '3 jours d’affilée', desc: 'Au moins une séance 3 jours de suite', test: () => streakInfo().best >= 3 },
    { id: 'regulier-7', name: '7 jours d’affilée', desc: 'Au moins une séance 7 jours de suite', test: () => streakInfo().best >= 7 },
    { id: 'regulier-30', name: '30 jours d’affilée', desc: 'Au moins une séance 30 jours de suite', test: () => streakInfo().best >= 30 },
    { id: 'curieux', name: 'Curieux', desc: 'Lire 4 encadrés « Pour aller plus loin »', test: (p) => p.plusRead >= 4 },
    { id: 'defi-20', name: 'Chercheur', desc: 'Résoudre 20 questions Défi', test: (p) => p.defiOk >= 20 },
    { id: 'en-avance', name: 'En avance', desc: 'Réussir une notion au-dessus de sa classe', test: (p) => ALLN().some((n) => NS(n.code).stars >= 1 && A.levelIndex(n.level) > A.levelIndex(p.cls)) },
    { id: 'plume-or', name: 'Plume d’or', desc: 'La dictée à 2 étoiles', gift: 'plume', test: () => NS('FD1').stars >= 2 },
    { id: 'dictee-10', name: 'Oreille fine', desc: '10 phrases de dictée sans faute du premier coup', test: (p) => (p.flags.dictOk || 0) >= 10 },
    { id: 'detective', name: 'Détective des homophones', desc: 'a / à, et / est… à 2 étoiles', test: () => NS('FO1').stars >= 2 },
    { id: 'grammairien', name: 'Grammairien', desc: 'Nature des mots et sujet du verbe à 2 étoiles', test: () => NS('FG1').stars >= 2 && NS('FG2').stars >= 2 },
    { id: 'conjugueur', name: 'As de la conjugaison', desc: 'Présent, imparfait et futur à 2 étoiles', test: () => NS('FC1').stars >= 2 && NS('FC2').stars >= 2 },
  ];
  // badges apportés par les autres matières (anglais…) : test(p, NS)
  for (const b of A.BADGES_EXTRA || []) if (!BADGES.some((x) => x.id === b.id)) BADGES.push({ ...b, test: (p) => b.test(p, NS) });
  const checkBadges = () => {
    const p = P();
    const got = [];
    for (const b of BADGES)
      if (!p.badges[b.id] && b.test(p)) {
        p.badges[b.id] = today();
        if (b.gift) p.house.stock[b.gift] = (p.house.stock[b.gift] || 0) + 1;
        got.push(b);
      }
    return got;
  };

  /* ===================== Petites aides d'interface ===================== */
  const coinIcon = `<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#f4b400" stroke="#b98500" stroke-width="1.5"/><circle cx="10" cy="10" r="5.5" fill="none" stroke="#b98500" stroke-width="1.2"/></svg>`;
  const starSVG = (on) => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.5 7L12 17.6 5.7 21.1l1.5-7L2 9.3l7-.8z" fill="${on ? '#f4b400' : 'none'}" stroke="${on ? '#b98500' : 'currentColor'}" stroke-width="1.5" opacity="${on ? 1 : 0.35}"/></svg>`;
  const stars = (n) => `<span class="stars" aria-label="${n} étoile${n > 1 ? 's' : ''}">${[1, 2, 3].map((i) => starSVG(i <= n)).join('')}</span>`;
  const speakerBtn = (txt) => `<button class="spk" data-act="say" data-arg="${esc(txt)}" aria-label="Écouter">${`<svg viewBox="0 0 24 24" width="24" height="24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`}</button>`;
  const TIER = ['', 'Découverte', 'Confirmé', 'Expert'];
  let toastT = null;
  const toast = (msg) => {
    let t = $('#toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('on'), 2600);
  };
  const confetti = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = $('#fx');
    const cols = ['#ff6b4a', '#f4b400', '#2f9c95', '#5a8fd6', '#9a6fd0'];
    let h = '';
    for (let i = 0; i < 40; i++) h += `<i style="left:${Math.random() * 100}%;background:${cols[i % 5]};animation-delay:${Math.random() * 0.3}s;transform:rotate(${Math.random() * 360}deg)"></i>`;
    box.innerHTML = h;
    setTimeout(() => (box.innerHTML = ''), 1600);
  };
  let lastTick = Date.now();
  const tick = () => {
    const now = Date.now();
    if (P()) addTime((now - lastTick) / 1000);
    lastTick = now;
  };

  /* ===================== Navigation ===================== */
  let screen = null;
  const ACT = {};
  const go = (fn, ...args) => {
    A.hush();
    if (IL && ileGo(fn)) return;
    if (fn !== scrZoo && g.ZooGame && $('#zoohost')) g.ZooGame.close();
    if (fn !== scrH3D && g.Hotel3D && $('#h3host')) g.Hotel3D.close();
    screen = { fn, args };
    fn(...args);
    window.scrollTo(0, 0);
    save();
  };
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-act]');
    if (!t || t.disabled) return;
    const f = ACT[t.dataset.act];
    if (f) {
      e.preventDefault();
      f(t.dataset.arg, t, e);
    }
  });
  ACT.say = (txt) => A.speak(txt);
  ACT.home = () => go(scrHome);
  ACT.map = (id) => go(scrMap, id || CUR);
  ACT.notion = (c) => go(scrNotion, c);
  ACT.house = () => go(scrHouse);
  ACT.dash = () => go(scrDash);
  ACT.badges = () => go(scrBadges);
  ACT.parent = () => go(scrGate);

  const topbar = (title, back = 'home') => {
    const p = P();
    return `<header class="top">
      <button class="back" data-act="${back}" aria-label="Retour"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <h1>${esc(title)}</h1>
      <span class="who">${avatarSVG(p.avatar, 36)}<b>${esc(p.name)}</b></span>
      ${ilOn() ? `<span class="coins ilec" id="coins" title="Pièces de l’île">${coinIcon}<b>${IL.game.coins()}</b><small>île</small></span>` : `<span class="coins" id="coins">${coinIcon}<b>${p.coins}</b>${multBadge()}</span>`}
    </header>${ilOn() && (back === 'home' || back === 'map') && title !== 'Résultat' ? ilBar() : ''}`;
  };
  const refreshCoins = () => {
    const c = $('#coins b');
    if (c) c.textContent = ilOn() ? IL.game.coins() : P().coins;
  };

  /* ===================== Installation : choix du profil ===================== */
  let setup = { preset: null, name: '', avatar: 'renard', cls: null };
  function scrSetup() {
    app.innerHTML = `<main class="setup">
      <h1 class="big">Nouveau joueur</h1>
      <p class="lead">Choisissez le rythme qui lui convient. Chaque joueur a sa propre progression.</p>
      <div class="presets">${Object.entries(PRESETS)
        .map(([k, v]) => `<button class="preset ${setup.preset === k ? 'on' : ''}" data-act="preset" data-arg="${k}"><b>${v.label}</b><span>${v.who}</span></button>`)
        .join('')}</div>
      ${setup.preset ? `<label class="fld">Prénom<input id="nm" maxlength="16" value="${esc(setup.name)}" autocomplete="off"></label>
      <div class="fld" role="group" aria-label="Classe">Tu es en quelle classe ?<div class="clss">${A.LEVELS.map((l) => `<button class="${setup.cls === l ? 'on' : ''}" data-act="classe" data-arg="${l}" aria-pressed="${setup.cls === l}">${l}</button>`).join('')}</div><small>Un parent peut la changer dans l’espace parents.</small></div>
      <div class="avs">${AVATARS.map((a) => `<button class="avb ${setup.avatar === a ? 'on' : ''}" data-act="avatar" data-arg="${a}" aria-label="${a}">${avatarSVG(a, 56)}</button>`).join('')}</div>
      <button class="btn big" data-act="create">Commencer</button>` : ''}
      <p><button class="btn ghost sm" data-act="who">Retour à « Qui joue ? »</button></p>
      <p class="small">Le code parent par défaut est 1234 ; vous pourrez le changer dans la vue parent.</p>
    </main>`;
    const nm = $('#nm');
    if (nm) nm.addEventListener('input', () => (setup.name = nm.value));
  }
  ACT.preset = (k) => {
    setup.preset = k;
    scrSetup();
  };
  ACT.avatar = (a) => {
    setup.avatar = a;
    scrSetup();
  };
  ACT.classe = (l) => {
    setup.cls = l;
    scrSetup();
  };
  ACT.create = () => {
    if (!setup.cls) return toast('Choisis d’abord ta classe');
    const name = (setup.name || '').trim() || (setup.preset === 'cadet' ? 'Champion' : 'Explorateur');
    // identifiant unique : un nouveau joueur ne reprend jamais la progression d'un autre
    const id = 'j' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    S.profiles[id] = { ...newProfile(id, setup.preset, name, setup.avatar), cls: setup.cls };
    S.current = id;
    save();
    go(scrHome);
  };

  /* ===================== Qui joue ? ===================== */
  // Joueurs de cette tablette + joueurs sauvegardés dans le compte : la progression suit l'enfant d'un appareil à l'autre.
  let cloudList = {},
    whoLoading = true;
  const presetLabel = (k) => (PRESETS[k] ? PRESETS[k].label : '');
  function scrWho() {
    const card = (id, name, avatar, sub) => `<button class="whoc" data-act="pick" data-arg="${esc(id)}">${avatarSVG(avatar, 84)}<b>${esc(name)}</b><span>${esc(sub)}</span></button>`;
    const ids = [...new Set([...Object.keys(S.profiles), ...Object.keys(cloudList)])];
    const list = ids
      .map((id) => {
        const loc = S.profiles[id],
          cl = cloudList[id];
        if (loc) return card(id, loc.name, loc.avatar, `${presetLabel(loc.preset)} · ${loc.coins} pièces`);
        return card(id, cl.name || 'Joueur', cl.avatar || 'renard', `${presetLabel(cl.preset)} · sauvegardé dans le compte`);
      })
      .join('');
    app.innerHTML = `<main class="who-s">
      <h1 class="big">Qui joue ?</h1>
      <div class="whos">${list || (whoLoading ? '' : '<p class="lead">Aucun joueur pour l’instant.</p>')}</div>
      ${whoLoading ? '<p class="small">Recherche des joueurs sauvegardés dans le compte…</p>' : ''}
      <button class="btn ghost" data-act="newplayer">Nouveau joueur</button>
    </main>`;
  }
  ACT.who = () => {
    A.hush();
    screen = { fn: scrWho, args: [] };
    scrWho();
    loadCloudList();
  };
  async function loadCloudList() {
    whoLoading = true;
    await waitDb(8000);
    if (db) {
      try {
        const snap = await Promise.race([db.collection('sauvegardes').get(), new Promise((_, rej) => setTimeout(() => rej('délai'), 10000))]);
        for (const d of snap.docs || []) {
          const v = d.data();
          let pid = v.pid,
            preset = v.preset;
          if (!pid || !preset)
            try {
              const p = JSON.parse(v.data);
              pid = pid || p.id;
              preset = preset || p.preset;
            } catch (e) {}
          if (pid && !v.deleted) cloudList[pid] = { ...v, preset };
        }
      } catch (e) {}
    }
    whoLoading = false;
    if (screen && screen.fn === scrWho) scrWho();
  }
  ACT.newplayer = () => {
    setup = { preset: null, name: '', avatar: 'renard', cls: null };
    go(scrSetup);
  };
  const newer = (cl, loc) => cl && (!loc || (cl.updated || 0) > (loc.updated || 0));
  async function pullCloud(id) {
    const cl = cloudList[id] && !S.profiles[id] ? cloudList[id] : await cloudGet(id);
    if (newer(cl, S.profiles[id])) {
      try {
        const p = JSON.parse(cl.data);
        p.updated = cl.updated || p.updated || 0;
        S.profiles[id] = p;
        lastJson[id] = bodyOf(p);
        return true;
      } catch (e) {}
    }
    return false;
  }
  ACT.pick = async (id) => {
    app.innerHTML = '<main class="who-s"><h1 class="big">Chargement…</h1><p class="small">Je récupère la dernière progression.</p></main>';
    await pullCloud(id);
    if (!S.profiles[id]) return ACT.newplayer();
    S.current = id;
    save();
    go(scrHome);
  };

  /* ===================== Accueil ===================== */
  function scrHome() {
    const p = P();
    const st = streakInfo();
    const due = ALLN().filter((n) => stateOf(n) === 'review').length;
    const nextSubj = A.subject(seanceSubject(false));
    app.innerHTML = `<main class="home">
      <section class="hero">
        <div class="heroTxt">
          <div class="hi">${avatarSVG(p.avatar, 64)}<div><h1 class="big">Salut ${esc(p.name)} !</h1><p>${st.current > 1 ? `${st.current} jours d’affilée, continue !` : 'Prêt pour une petite séance ?'}</p></div></div>
          <button class="btn big go" data-act="seance">Ma séance du jour<small>${p.set.seance} minutes · ${esc(nextSubj.name)}${due ? ' · une révision prévue' : ''}</small></button>
          <div class="hrow"><span class="coins lg">${coinIcon}<b>${p.coins}</b> pièces ${multBadge()}</span><button class="btn ghost" data-act="who">Changer de joueur</button></div>
          <p class="multinfo">${(() => { const nx = multNext(); return `${multBadge()} <span>${starTotal()} étoile${starTotal() > 1 ? 's' : ''} gagnée${starTotal() > 1 ? 's' : ''} · ${nx ? `encore ${nx.left} pour passer à ${fmtM(nx.m)}` : 'multiplicateur maximum !'}</span>`; })()}</p>
        </div>
        <div class="games">
          <button class="game g3d" data-act="h3d"><span class="gimg"${(() => { const u = h3Thumb(); return u ? ` style="background-image:url(${u})"` : ''; })()}></span><b>Ma maison 3D</b></button>
          <button class="game gile" data-act="ile"><span class="gimg"></span><b>L’Île du Phare</b></button>
          <button class="game gile gclair" data-act="clairiere"><span class="gimg"></span><b>La clairière</b></button>
          <button class="game heroHouse" data-act="hotel"><span class="gpx"><div id="hallmini"></div></span><b>L’hôtel</b></button>
          <button class="game gzoo" data-act="zoo"><span class="gimg"></span><b>Le zoo</b></button>
        </div>
      </section>
      <h2>Programme scolaire</h2>
      <div class="subjects">${A.SUBJECTS.filter((s) => !s.spec).map((s) => (s.active ? `<button class="subj on" data-act="map" data-arg="${s.id}"${s.tint ? ` style="background:${s.tint.bg};box-shadow:0 5px 0 ${s.tint.sh}"` : ''}><b>${s.name}</b><span>${s.notions.filter((n) => NS(n.code).stars > 0).length} notions sur ${s.notions.length} réussies</span></button>` : `<div class="subj off"><b>${s.name}</b><span>Bientôt · ${s.note}</span></div>`)).join('')}</div>
      <h2 class="spech">Spécialités<small>10 étoiles : ton diplôme, pour ouvrir un commerce dans ta ville</small></h2>
      <div class="subjects specs">${SPECS().map((s) => { const n = A.specStars(p, s.id); return `<button class="subj on" data-act="map" data-arg="${s.id}" style="background:${s.tint.bg};box-shadow:0 5px 0 ${s.tint.sh}"><b>${s.name}</b><span class="dipl"><i style="width:${Math.min(100, n * 10)}%"></i></span><span>${n >= 10 ? `Diplômé · ${n} étoiles` : `${n} étoile${n > 1 ? 's' : ''} sur 10`}</span></button>`; }).join('')}</div>
      <div class="tiles">
        <button class="tile" data-act="duel"><b>Défi à deux</b><span>Cinq questions chacun, sur cette tablette</span></button>
        <button class="tile" data-act="dash"><b>Mes progrès</b><span>Niveau, courbe, records</span></button>
        <button class="tile" data-act="badges"><b>Mes badges</b><span>${Object.keys(p.badges).length} sur ${BADGES.length}</span></button>
        <button class="tile" data-act="parent"><b>Parents</b><span>Réglages et suivi</span></button>
      </div>
    </main>`;
    mountHallMini();
  }

  /* ===================== Carte des Maths ===================== */
  const STATE_LABEL = { locked: 'Verrouillée', new: 'Nouveau', progress: 'En cours', mastered: 'Maîtrisée', review: 'À réviser' };
  function scrMap(id) {
    const sub = A.subject(id || CUR);
    CUR = sub.id;
    const has = (d) => sub.notions.some((n) => n.domain === d.id);
    const doms = [...sub.domains.filter(has), ...sub.domains.filter((d) => !has(d))];
    app.innerHTML = `${topbar(sub.name)}<main class="map">
      <p class="lead">Touche une case pour voir sa leçon, t’entraîner ou passer le test.</p>
      <div class="regions">${doms
        .map((d) => {
          const ns = sub.notions.filter((n) => n.domain === d.id).sort(sub.spec ? () => 0 : parClasse);
          const up = sub.upcoming[d.id] || [];
          return `<section class="region" style="--dc:var(${d.color})"><h2>${d.name}</h2><div class="cells">${ns
            .map((n) => {
              const s = NS(n.code),
                st = stateOf(n);
              const miss = missingPrereq(n).map((c) => A.notion(c).short);
              const ring = st === 'progress' ? `<span class="ring" style="--p:${Math.min(100, (s.tier - 1) * 33 + (s.lesson ? 20 : 0))}%"></span>` : '';
              return `<button class="cell ${st}" data-act="notion" data-arg="${n.code}"><span class="tag">${st === 'review' ? 'À réviser · ' : st === 'new' ? 'Nouveau · ' : st === 'locked' ? 'Verrouillée · ' : ''}${n.lv || n.level}${icoCoupe(n)}</span><b>${esc(n.short)}</b>${tobPlein(n.code) ? '<small>10 sur 10 : ne rapporte plus de pièces</small>' : ''}${ring}${st === 'mastered' || st === 'review' ? stars(s.stars) : ''}${st === 'locked' ? `<small>Avant : ${esc(miss.join(', '))}</small>` : ''}</button>`;
            })
            .join('')}${up.map((u) => `<div class="cell soon"><span class="tag">Bientôt</span><b>${esc(u)}</b></div>`).join('')}</div></section>`;
        })
        .join('')}</div>
    </main>`;
  }

  /* ===================== Fiche notion ===================== */
  function scrNotion(code) {
    const n = A.notion(code),
      s = NS(code),
      st = stateOf(n),
      p = P();
    const locked = st === 'locked',
      plein = tobPlein(code),
      libre = ilOn() && IL.chant;
    const scores = s.scores.slice(-8);
    const chart = scores.length
      ? `<svg viewBox="0 0 ${scores.length * 34 + 8} 70" class="mini" role="img" aria-label="Scores des derniers tests">${scores.map((v, i) => `<rect x="${6 + i * 34}" y="${66 - v * 0.6}" width="24" height="${v * 0.6}" rx="4" fill="${v >= 70 ? 'var(--teal)' : 'var(--line2)'}"/><text x="${18 + i * 34}" y="${62 - v * 0.6}" font-size="11" text-anchor="middle" fill="currentColor">${v}</text>`).join('')}</svg>`
      : '<p class="small">Pas encore de test.</p>';
    const advice = p.preset === 'cadet' && s.series < 2 && s.stars === 0 ? '<p class="small">Conseil : fais 2 séries d’entraînement avant le test.</p>' : '';
    const sub = subjOf(code);
    CUR = sub.id;
    const dom = sub.domains.find((d) => d.id === n.domain);
    const nTest = sizeOf(code, 'test', [1, 1, 1, 1, 2, 2, 2, 2, 3, 3]).length,
      nTrain = sizeOf(code, 'train', 5),
      nRev = sizeOf(code, 'review', 5);
    app.innerHTML = `${plein ? topbar(n.short, 'map').replace(ilBar(), () => ilBar(true)) : topbar(n.short, 'map')}<main class="notion">
      <section class="nhead" style="--dc:var(${dom.color})">
        <div><span class="tag">${n.lv || n.level} · ${sub.name} · ${dom.name}</span><h1 class="big">${esc(n.title)}</h1>
        <p>${stars(s.stars)} <span class="tier">Palier : ${TIER[s.tier]}</span>${s.next && s.stars ? ` · révision le ${A.frDate(s.next)}` : ''}</p>${sub.spec ? '' : deSaClasse(n) ? `<p class="cpc">${icoCoupe(n)} Compte pour tes coupes</p>` : `<p class="small">Exercice de ${n.level} : tu gagnes des étoiles et des pièces.</p>`}</div>
        <div class="evo"><b>Mes tests</b>${chart}</div>
      </section>
      ${locked ? `<div class="note">Cette notion s’ouvrira quand tu auras réussi : <b>${missingPrereq(n).map((c) => esc(A.notion(c).title)).join(', ')}</b>.</div>` : ''}
      ${ilOn() && IL.game.chantierInfo && comptePour(code) && IL.game.chantierInfo(code) ? `<div class="note"><b>${esc(plein ? `${TOB_FINI} Tu peux continuer pour t’entraîner, ou en choisir une autre.` : IL.game.chantierInfo(code))}</b></div>` : ''}
      <div class="trio">
        <button class="act a1" data-act="lesson" data-arg="${code}" ${locked ? 'disabled' : ''}><b>Leçon</b><span>${s.lesson ? 'Revoir la leçon' : plein ? '2 à 3 minutes' : ilOn() ? `2 à 3 minutes, +${ilLec()} pièces` : '2 à 3 minutes, +5 pièces'}</span></button>
        <button class="act a2" data-act="train" data-arg="${code}" ${locked || (!s.lesson && !libre) ? 'disabled' : ''}><b>Entraînement</b><span>${s.lesson || libre ? `Séries de ${nTrain} questions` : 'Regarde d’abord la leçon'}</span></button>
        <button class="act a3" data-act="test" data-arg="${code}" ${locked ? 'disabled' : ''}><b>Test</b><span>${nTest} questions, gagne des étoiles</span></button>
      </div>
      ${advice}
      <div class="extra">
        ${st === 'review' ? `<button class="btn" data-act="review" data-arg="${code}">Faire la révision (${nRev} questions)</button>` : ''}
      </div>
    </main>`;
  }

  /* ===================== Leçon ===================== */
  let L = null;
  ACT.lesson = (code, _t, _e, then) => {
    const s = NS(code);
    const les = A.LESSONS[code];
    const v = s.ver % 2;
    const seen = seenSet();
    const ex = [A.makeQuestion(code, 1, { seen }), A.makeQuestion(code, 1, { seen })];
    const screens = [les.hooks[v], ...les.screens.map((x) => (x === 'ex' ? { ex } : x === 'check' ? { check: A.makeQuestion(code, 1, { seen }) } : x)), { plus: les.plus }];
    L = { code, i: 0, screens, then };
    go(scrLesson);
  };
  function scrLesson() {
    const n = A.notion(L.code),
      sc = L.screens[L.i],
      p = P();
    const last = L.i === L.screens.length - 1;
    let body = '',
      say = '';
    if (sc.ex) {
      body = `<h2>Deux exemples</h2>${sc.ex
        .map((q) => `<div class="exq"><p class="q">${esc(q.text)}</p>${q.exHTML || q.visual || (q.form === 'posed' ? A.posedHTML(q.a, q.b, q.op || '−', q.answer) : '')}${q.form === 'clockset' ? A.svgClock(Math.floor(q.answer / 60) || 12, q.answer % 60, { size: 150 }) : ''}<p class="sol"><b>Réponse : ${esc(A.answerText(q))}.</b> ${esc(q.solution)}</p></div>`)
        .join('')}`;
      say = sc.ex.map((q) => (q.form === 'dictee' ? 'Exemple de dictée' : q.text) + '. Réponse : ' + A.answerText(q) + '. ' + q.solution).join(' ');
    } else if (sc.check) {
      body = `<h2>À toi !</h2><div id="qz"></div>`;
    } else if (sc.plus) {
      body = `<div class="plus"><h2>${esc(sc.plus.title)}</h2><p>${esc(sc.plus.text)}</p></div>`;
      say = sc.plus.text;
    } else {
      body = `<h2>${esc(sc.title)}</h2><p class="ltxt">${esc(nb(sc.text))}</p>${sc.visual ? `<div class="lvis">${sc.visual}</div>` : ''}`;
      say = sc.title + '. ' + sc.text;
    }
    app.innerHTML = `${topbar('Leçon : ' + n.short + ' (' + n.level + ')', 'lessonQuit')}<main class="lesson">
      <div class="dots">${L.screens.map((_, i) => `<i class="${i <= L.i ? 'on' : ''}"></i>`).join('')}</div>
      <article class="lcard">${say ? speakerBtn(say) : ''}${body}</article>
      <div class="lnav">${L.i > 0 ? '<button class="btn ghost" data-act="lprev">Précédent</button>' : '<span></span>'}
      ${sc.check ? '' : `<button class="btn" data-act="lnext">${last ? 'J’ai compris' : sc.plus ? 'Terminer' : 'Suivant'}</button>`}</div>
    </main>`;
    if (sc.check) {
      mountQuestion($('#qz'), sc.check, {
        feedback: true,
        onDone: () => {
          ACT.lnext();
        },
      });
    }
    if (p.set.autoRead && say) A.speak(say);
    tick();
  }
  ACT.lprev = () => {
    L.i--;
    scrLesson();
  };
  ACT.lnext = () => {
    const sc = L.screens[L.i];
    if (sc.plus) {
      const s = NS(L.code);
      if (!s.plus) {
        s.plus = true;
        P().plusRead++;
      }
    }
    if (L.i < L.screens.length - 1) {
      L.i++;
      scrLesson();
      return;
    }
    const s = NS(L.code);
    let msg = 'Leçon terminée !';
    if (!s.lesson && !tobPlein(L.code)) {
      const b = boosted(5, 'leçon ' + L.code);
      msg = `Leçon terminée : +${b.n} pièces` + (b.line ? ` (${b.line})` : '');
      if (ilOn()) msg = `Leçon terminée : +${ilPay(ilLec(), 'Leçon')} pièces pour ta maison`;
    }
    s.lesson = today();
    const got = checkBadges();
    save();
    toast(msg + (got.length ? ' · nouveau badge : ' + got[0].name : ''));
    if (L.then) L.then();
    else go(scrNotion, L.code);
  };
  ACT.lessonQuit = () => go(scrNotion, L.code);

  /* ===================== Widget de question ===================== */
  // Monte une question dans un conteneur. o.feedback : correction immédiate ; o.onDone(result)
  function mountQuestion(el, q, o) {
    const p = o.p || P();
    let resp = q.form === 'multi' ? q.fields.map(() => '') : q.form === 'coins' || q.form === 'pick' ? [] : q.form === 'gaps' ? q.answer.map(() => null) : q.form === 'dictee' ? q.slots.map(() => null) : q.form === 'clockset' ? q.start : q.form === 'qcm' ? null : '';
    let focus = 0;
    let tries = 0;
    const dBad = new Set(); // dictée : mots à corriger
    const t0 = Date.now();
    let locked = false;
    const sayText = q.say || q.text;

    const numPad = `<div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => `<button data-k="${d}">${d}</button>`).join('')}<button data-k="del" aria-label="Effacer">⌫</button><button data-k="0">0</button>${q.form === 'posed' ? '<button data-k="clr">C</button>' : '<button data-k=",">,</button>'}${q.neg ? '<button data-k="neg" style="grid-column:1/-1" aria-label="Changer le signe">+ / −</button>' : ''}</div>`;
    let input = '';
    if (q.form === 'num') input = `<div class="ans"><span class="box wide" data-f="0"></span>${q.unit ? `<span class="unit">${esc(q.unit)}</span>` : ''}</div>${numPad}`;
    else if (q.form === 'multi') input = `<div class="ans">${q.fields.map((f, i) => `<span class="box" data-f="${i}"></span><span class="unit">${esc(f.label)}</span>`).join('')}</div>${numPad}`;
    else if (q.form === 'posed') {
      const L2 = q.boxes || String(q.a).length;
      input = `<div class="posedIn">${A.posedHTML(q.a, q.b, q.op || '−', undefined, L2)}<div class="pr res"><span class="pc sign"></span>${Array.from({ length: L2 }, (_, i) => `<span class="pc box" data-f="${i}"></span>`).join('')}</div></div>${numPad}`;
      focus = L2 - 1;
      resp = Array(L2).fill('');
    } else if (q.form === 'qcm') input = `<div class="choices${q.bigChoices ? ' big' : ''}">${q.choices.map((c, i) => `<button class="choice" data-c="${i}">${esc(c)}</button>`).join('')}</div>`;
    else if (q.form === 'clockset')
      input = `<div class="setc">${A.svgClock(Math.floor(q.start / 60), q.start % 60, { size: 260, id: 'sc', set: true })}<div class="setb"><button data-h="-1">Heure −</button><button data-m="-${q.snap}">− ${q.snap} min</button><button data-m="${q.snap}">+ ${q.snap} min</button><button data-h="1">Heure +</button></div></div>`;
    else if (q.form === 'dictee') {
      focus = q.slots.findIndex((x) => x);
      input = `<div class="dbtns"><button class="btn" type="button" data-play="1">Écouter la phrase</button><button class="btn ghost" type="button" data-play="2">Lentement, morceau par morceau</button></div><div class="dline"></div><p class="small dstep"></p><div class="dch"></div>`;
    } else if (q.form === 'text') {
      const accents = `<div class="acc" aria-label="Lettres accentuées">${['é', 'è', 'ê', 'à', 'â', 'ç', 'ù', 'û', 'î', 'ï', 'ô', 'ë', 'œ', '’'].map((c) => `<button type="button" data-acc="${c}">${c}</button>`).join('')}</div>`;
      const field =
        q.form === 'dictee'
          ? `<textarea class="tin dict" rows="3" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Écris la phrase ici"></textarea>`
          : `<input class="tin" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Ta réponse">`;
      input = `${q.form === 'dictee' ? `<div class="dbtns"><button class="btn" type="button" data-play="1">Écouter la phrase</button><button class="btn ghost" type="button" data-play="2">Lentement, morceau par morceau</button></div><p class="small">Commence par une majuscule et termine par un point. Relis-toi trois fois avant de valider.</p>` : ''}${field}${q.lang === 'en' ? '' : accents}`;
    } else if (q.form === 'pick' && q.scene) {
      input = `<div class="zscene">${q.scene}</div>`;
    } else if (q.form === 'pick' && q.cards) {
      input = `<div class="toks cards">${q.toks.map((w, i) => `<button class="tok" data-t="${i}">${A.pic(q.pics[i], 64)}<span>${esc(w)}</span></button>`).join('')}</div>`;
    } else if (q.form === 'pick' && q.steps) {
      input = `<div class="toks steps">${q.toks.map((w, i) => `<button class="tok" data-t="${i}"><i></i><span>${esc(w)}</span></button>`).join('')}</div>`;
    } else if (q.form === 'pick') {
      input = `<div class="toks">${q.toks.map((w, i) => (q.clickable[i] ? `<button class="tok" data-t="${i}">${esc(w)}</button>` : `<span class="tokp">${esc(w)}</span>`)).join('')}</div>`;
    } else if (q.form === 'gaps') {
      let k = -1;
      input = `<p class="gaps">${q.parts.map((pt) => (typeof pt === 'string' ? esc(pt) : (k++, `<span class="gap" data-g="${k}">${pt.choices.map((c, j) => `<button data-gc="${k}:${j}">${esc(c)}</button>`).join('')}</span>`))).join('')}</p>`;
    } else if (q.form === 'coins') {
      input = `<div class="tray" aria-live="polite"><div class="trayIn"></div>${q.showTotal ? '<b class="tot"></b>' : ''}</div><div class="palette">${q.palette.map((c) => `<button data-coin="${c}" aria-label="${A.eur(c)}">${A.svgMoney(c, 1.05)}</button>`).join('')}</div><button class="btn ghost sm" data-clear>Tout reprendre</button>`;
    }
    // réponse déjà donnée (retour à la question précédente pendant un test)
    if (o.init !== undefined) resp = JSON.parse(JSON.stringify(o.init));
    el.innerHTML = `<div class="qcard ${q.defi ? 'defi' : ''}">
      ${q.defi ? '<span class="dtag">Défi</span>' : ''}
      <div class="qtop">${speakerBtn(sayText)}<p class="q">${esc(nb(q.text))}</p></div>
      ${q.visual ? `<div class="vis">${q.visual}</div>` : ''}
      <div class="inp">${input}</div>
      <div class="fb" aria-live="polite"></div>
      <div class="qact"><button class="btn" data-ok>Valider</button></div>
    </div>`;
    if (p.set.autoRead) q.form === 'dictee' ? A.speakRaw(q.dict, 0.85) : A.speak(sayText);
    else if (q.listen) setTimeout(() => A.speak(sayText), 300); // questions d'écoute (anglais) : on fait entendre d'office

    const draw = () => {
      // grands nombres affichés par classes de 3 chiffres (12 345 678)
      const grp = (v) => v.replace(/^(\d+)/, (m) => (m.length > 4 ? m.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f') : m));
      if (q.form === 'num') el.querySelector('[data-f="0"]').textContent = grp(resp);
      if (q.form === 'multi' || q.form === 'posed')
        el.querySelectorAll('[data-f]').forEach((b, i) => {
          b.textContent = grp(resp[i]);
          b.classList.toggle('foc', i === focus);
        });
      if (q.form === 'qcm') el.querySelectorAll('[data-c]').forEach((b) => b.classList.toggle('on', Number(b.dataset.c) === resp));
      if (q.form === 'pick') el.querySelectorAll('[data-t]').forEach((b) => b.classList.toggle('on', resp.includes(Number(b.dataset.t))));
      if (q.order) el.querySelectorAll('[data-t]').forEach((b) => (b.querySelector('i').textContent = resp.includes(Number(b.dataset.t)) ? resp.indexOf(Number(b.dataset.t)) + 1 : ''));
      if (q.form === 'gaps')
        el.querySelectorAll('[data-gc]').forEach((b) => {
          const [gi, j] = b.dataset.gc.split(':').map(Number);
          b.classList.toggle('on', resp[gi] === j);
        });
      if (q.form === 'text' && el.querySelector('.tin').value !== resp) el.querySelector('.tin').value = resp;
      if (q.form === 'dictee') {
        const n = q.slots.filter(Boolean).length;
        const k = q.slots.slice(0, focus + 1).filter(Boolean).length;
        el.querySelector('.dline').innerHTML = q.sen.toks
          .map((t, i) => (q.slots[i] ? `<button class="dw${i === focus ? ' cur' : ''}${dBad.has(i) ? ' bad' : ''}${resp[i] == null ? ' empty' : ''}" data-w="${i}">${resp[i] == null ? '…' : esc(resp[i])}</button>` : `<span class="dp">${esc(t.w)}</span>`))
          .join('');
        el.querySelector('.dstep').textContent = locked ? '' : `Mot ${k} sur ${n} : choisis la bonne écriture.`;
        el.querySelector('.dch').innerHTML = locked || focus < 0 ? '' : q.slots[focus].choices.map((c, j) => `<button class="dc${resp[focus] === c ? ' on' : ''}" data-dc="${j}">${esc(c)}</button>`).join('');
      }
      if (q.form === 'clockset') {
        const t = ((resp % 720) + 720) % 720;
        el.querySelector('.hh').setAttribute('transform', `rotate(${(t / 60) * 30} 100 100)`);
        el.querySelector('.mh').setAttribute('transform', `rotate(${(t % 60) * 6} 100 100)`);
      }
      if (q.form === 'coins') {
        el.querySelector('.trayIn').innerHTML = resp.length ? resp.map((c, i) => `<button data-rm="${i}" aria-label="Retirer ${A.eur(c)}">${A.svgMoney(c, 0.9)}</button>`).join('') : '<span class="small">Touche les pièces et les billets pour les poser ici.</span>';
        const tot = el.querySelector('.tot');
        if (tot) tot.textContent = 'Total : ' + A.eur(resp.reduce((s, c) => s + c, 0));
      }
    };
    draw();
    // point d'accès pour les tests automatiques
    g.__q = q;
    el.__setResp = (v) => {
      resp = v;
      draw();
    };

    const key = (k) => {
      if (locked) return;
      if (q.form === 'num') {
        if (k === 'del') resp = resp.slice(0, -1);
        else if (k === 'neg') resp = resp.startsWith('−') ? resp.slice(1) : '−' + resp;
        else if (k === ',') {
          if (!resp.includes(',')) resp += resp ? ',' : '0,';
        } else if (resp.replace(',', '').length < 12) resp += k;
      } else if (q.form === 'multi') {
        let v = resp[focus];
        if (k === 'del') {
          if (v === '' && focus > 0) focus--;
          else resp[focus] = v.slice(0, -1);
        } else if (k === 'neg') {
          resp[focus] = v.startsWith('−') ? v.slice(1) : '−' + v;
        } else if (k === ',') {
          if (!v.includes(',')) resp[focus] = v ? v + ',' : '0,';
        } else if (v.replace(',', '').length < 10) {
          resp[focus] = v + k;
        }
      } else if (q.form === 'posed') {
        if (k === 'del') {
          if (resp[focus] === '' && focus < resp.length - 1) focus++;
          resp[focus] = '';
        } else if (k === 'clr') {
          resp = resp.map(() => '');
          focus = resp.length - 1;
        } else if (/\d/.test(k)) {
          resp[focus] = k;
          if (focus > 0) focus--;
        }
      }
      draw();
    };
    el.querySelectorAll('.pad button').forEach((b) => b.addEventListener('click', () => key(b.dataset.k)));
    el.querySelectorAll('[data-f]').forEach((b) =>
      b.addEventListener('click', () => {
        focus = Number(b.dataset.f);
        draw();
      })
    );
    el.querySelectorAll('[data-c]').forEach((b) =>
      b.addEventListener('click', () => {
        if (locked) return;
        resp = Number(b.dataset.c);
        draw();
        if (!o.test) submit();
      })
    );
    if (q.form === 'dictee') {
      el.querySelector('[data-play="1"]').addEventListener('click', () => A.speakRaw(q.dict, 0.85));
      el.querySelector('[data-play="2"]').addEventListener('click', () => A.speakSeq(q.groups, 0.75));
      if (!p.set.autoRead) setTimeout(() => A.speakRaw(q.dict, 0.85), 300);
      el.querySelector('.dline').addEventListener('click', (e) => {
        const b = e.target.closest('[data-w]');
        if (!b || locked) return;
        focus = Number(b.dataset.w);
        draw();
      });
      el.querySelector('.dch').addEventListener('click', (e) => {
        const b = e.target.closest('[data-dc]');
        if (!b || locked) return;
        resp[focus] = q.slots[focus].choices[Number(b.dataset.dc)];
        dBad.delete(focus);
        // mot suivant encore vide (ou à corriger), sinon on reste
        const order = q.slots.map((x, i) => i).filter((i) => q.slots[i]);
        const after = order.filter((i) => i > focus).concat(order.filter((i) => i < focus));
        const nx = after.find((i) => resp[i] == null || dBad.has(i));
        if (nx !== undefined) focus = nx;
        draw();
      });
    }
    if (q.form === 'text') {
      const tin = el.querySelector('.tin');
      tin.addEventListener('input', () => (resp = tin.value));
      tin.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          e.stopPropagation();
          const b = el.querySelector('[data-ok]') || el.querySelector('[data-next]');
          if (b) b.click();
        } else e.stopPropagation();
      });
      el.querySelectorAll('[data-acc]').forEach((b) => {
        b.addEventListener('pointerdown', (e) => e.preventDefault());
        b.addEventListener('click', () => {
          if (locked) return;
          const c = b.dataset.acc;
          const s = tin.selectionStart ?? tin.value.length,
            e2 = tin.selectionEnd ?? tin.value.length;
          tin.setRangeText(c, s, e2, 'end');
          resp = tin.value;
          tin.focus();
        });
      });
      setTimeout(() => tin.focus(), 50);
    }
    if (q.form === 'pick')
      el.querySelectorAll('[data-t]').forEach((b) =>
        b.addEventListener('click', () => {
          if (locked) return;
          const i = Number(b.dataset.t);
          if (q.single) resp = resp.includes(i) ? [] : [i];
          else resp = resp.includes(i) ? resp.filter((x) => x !== i) : q.order ? [...resp, i] : [...resp, i].sort((a, c) => a - c);
          draw();
        })
      );
    if (q.form === 'gaps')
      el.querySelectorAll('[data-gc]').forEach((b) =>
        b.addEventListener('click', () => {
          if (locked) return;
          const [gi, j] = b.dataset.gc.split(':').map(Number);
          resp[gi] = j;
          draw();
          if (!o.test && q.answer.length === 1) submit();
        })
      );
    if (q.form === 'coins') {
      el.querySelectorAll('[data-coin]').forEach((b) =>
        b.addEventListener('click', () => {
          if (locked || resp.length >= 20) return;
          resp.push(Number(b.dataset.coin));
          draw();
        })
      );
      el.querySelector('.tray').addEventListener('click', (e) => {
        const r = e.target.closest('[data-rm]');
        if (!r || locked) return;
        resp.splice(Number(r.dataset.rm), 1);
        draw();
      });
      el.querySelector('[data-clear]').addEventListener('click', () => {
        if (!locked) {
          resp = [];
          draw();
        }
      });
    }
    if (q.form === 'clockset') {
      const svg = el.querySelector('#sc');
      let prevA = null;
      const ang = (e) => {
        const r = svg.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2),
          y = e.clientY - (r.top + r.height / 2);
        return ((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360;
      };
      svg.addEventListener('pointerdown', (e) => {
        if (locked) return;
        svg.setPointerCapture(e.pointerId);
        prevA = ang(e);
        e.preventDefault();
      });
      svg.addEventListener('pointermove', (e) => {
        if (prevA === null) return;
        const a = ang(e);
        let d = a - prevA;
        if (d > 180) d -= 360;
        if (d < -180) d += 360;
        prevA = a;
        resp += d / 6;
        draw();
      });
      const up = () => {
        if (prevA === null) return;
        prevA = null;
        resp = Math.round(resp / q.snap) * q.snap;
        draw();
      };
      svg.addEventListener('pointerup', up);
      svg.addEventListener('pointercancel', up);
      el.querySelectorAll('[data-h]').forEach((b) =>
        b.addEventListener('click', () => {
          if (!locked) {
            resp += 60 * Number(b.dataset.h);
            draw();
          }
        })
      );
      el.querySelectorAll('[data-m]').forEach((b) =>
        b.addEventListener('click', () => {
          if (!locked) {
            resp = Math.round(resp / q.snap) * q.snap + Number(b.dataset.m);
            draw();
          }
        })
      );
    }
    const kb = (e) => {
      if (!el.isConnected) return document.removeEventListener('keydown', kb);
      if (/^\d$/.test(e.key)) key(e.key);
      else if (e.key === 'Backspace') key('del');
      else if (e.key === ',' || e.key === '.') key(',');
      else if (e.key === '-' && q.neg) key('neg');
      else if (e.key === 'Enter') {
        const b = el.querySelector('[data-ok]') || el.querySelector('[data-next]');
        if (b) b.click();
      } else if (e.key === 'Tab' && q.form === 'multi') {
        e.preventDefault();
        focus = (focus + 1) % resp.length;
        draw();
      }
    };
    document.addEventListener('keydown', kb);

    const fb = el.querySelector('.fb');
    const qact = el.querySelector('.qact');
    const finish = (res) => {
      locked = true;
      o.onDone && o.onDone(res);
    };
    function submit() {
      if (locked) return;
      const r = q.form === 'posed' ? resp.join('') : q.form === 'dictee' ? resp.slice() : resp;
      if (A.isEmpty(q, r)) {
        fb.innerHTML = '<p class="warn">Écris d’abord ta réponse.</p>';
        return;
      }
      const dt = (Date.now() - t0) / 1000;
      const { ok, err, part } = A.check(q, r);
      tries++;
      if (o.test) {
        locked = true;
        return finish({ ok, firstOk: ok, err, resp: r, raw: JSON.parse(JSON.stringify(resp)), dt, part });
      }
      if (ok) {
        locked = true;
        el.querySelector('.qcard').classList.add('good');
        A.beep('ok', p.set.fx === 'anime');
        const praise = tries === 1 ? A.pick(['Bravo !', 'Exact !', 'Super !', 'Bien joué !', 'Parfait !']) : 'Oui, c’est ça !';
        fb.innerHTML = `<p class="okmsg">${praise}</p>`;
        if (p.set.fx === 'anime') el.querySelector('.qcard').classList.add('pop');
        qact.innerHTML = '';
        setTimeout(() => finish({ ok: true, firstOk: tries === 1, err: null, resp: r, dt }), p.set.fx === 'anime' ? 900 : 650);
        return;
      }
      A.beep('ko');
      el.querySelector('.qcard').classList.add('bad');
      setTimeout(() => el.querySelector('.qcard') && el.querySelector('.qcard').classList.remove('bad'), 500);
      if (tries === 1) {
        const fast = dt < 2.5 ? '<p class="soft">Tu as répondu très vite : relis bien la question.</p>' : '';
        const hint = err ? err.msg : q.hint;
        fb.innerHTML = q.fbHTML ? q.fbHTML(r, false) : `${fast}<p class="hint"><b>Indice :</b> ${esc(hint || 'Relis la question et essaie encore.')}</p>`;
        if (p.set.autoRead) A.speak((dt < 2.5 ? 'Relis bien la question. ' : '') + 'Indice : ' + hint);
        o.onFirstError && o.onFirstError(err);
        if (q.form === 'qcm') resp = null;
        if (q.form === 'dictee') {
          q.wrongSlots(r).forEach((i) => dBad.add(i));
          focus = [...dBad][0] ?? focus;
        }
        draw();
        return;
      }
      locked = true;
      fb.innerHTML = q.fbHTML ? `<div class="corr">${q.fbHTML(r, true)}</div>` : `<div class="corr"><p><b>La bonne réponse : ${esc(A.answerText(q))}</b></p><p>${esc(q.solution)}</p></div>`;
      if (q.form === 'pick') el.querySelectorAll('[data-t]').forEach((b) => b.classList.toggle('good', q.answer.includes(Number(b.dataset.t))));
      if (q.form === 'gaps') {
        resp = q.answer.slice();
        draw();
      }
      if (q.form === 'dictee') {
        q.wrongSlots(r).forEach((i) => dBad.add(i));
        draw();
      }
      if (q.form === 'posed') fb.innerHTML += A.posedHTML(q.a, q.b, q.op || '−', q.answer);
      if (q.form === 'clockset') {
        resp = q.answer;
        draw();
      }
      if (p.set.autoRead) A.speak('La bonne réponse : ' + A.answerText(q) + '. ' + q.solution);
      qact.innerHTML = '<button class="btn" data-next>Continuer</button>';
      qact.querySelector('[data-next]').addEventListener('click', () => {
        locked = false;
        finish({ ok: false, firstOk: false, err: q.__firstErr || err, resp: r, dt, part });
      });
    }
    el.querySelector('[data-ok]').addEventListener('click', submit);
    if (o.test && q.form === 'qcm') {
      // en test, choisir puis valider
    }
  }

  /* ===================== Séances : entraînement, test, révision, séance du jour ===================== */
  let Q = null; // séance en cours
  const newSession = (mode, code, extra = {}) => ({ mode, code, i: 0, res: [], qs: [], coins: 0, boostBase: 0, wrongRun: 0, expertRun: 0, correctRun: 0, t0: Date.now(), plein: tobPlein(code), ...extra });
  ACT.train = (code) => {
    Q = newSession('train', code, { total: sizeOf(code, 'train', 5) });
    go(scrQuiz);
  };
  ACT.test = (code) => {
    const plan = sizeOf(code, 'test', [1, 1, 1, 1, 2, 2, 2, 2, 3, 3]);
    Q = newSession('test', code, { total: plan.length, plan });
    go(scrQuiz);
  };
  ACT.review = (code) => {
    Q = newSession('review', code, { total: sizeOf(code, 'review', 5) });
    go(scrQuiz);
  };
  ACT.seance = () => {
    const plan = buildSeance();
    if (!plan) return toast('Tout est verrouillé : demande à un parent.');
    let total = Math.max(4, P().set.seance * 2);
    const reviewN = plan.review ? Math.min(3, sizeOf(plan.review, 'review', 3)) : 0;
    total = Math.min(total, reviewN + sizeOf(plan.focus, 'seance', total));
    P().seanceSubj = plan.subj;
    const start = () => {
      Q = newSession('seance', plan.focus, { total, reviewCode: plan.review, reviewN });
      go(scrQuiz);
    };
    if (plan.needLesson) ACT.lesson(plan.focus, null, null, start);
    else start();
  };
  // La séance du jour alterne les matières : maths, puis français, puis anglais, puis maths…
  function seanceSubject(adv) {
    const subs = SCHOOL().map((s) => s.id);
    const last = P().seanceSubj;
    const i = subs.indexOf(last);
    return i < 0 ? subs[0] : subs[(i + 1) % subs.length];
  }
  function buildSeance() {
    const sid = seanceSubject(true);
    const sub = A.subject(sid);
    const r = buildSeanceFor(sub.notions);
    if (r) return { ...r, subj: sid };
    for (const s of SCHOOL()) {
      const r2 = buildSeanceFor(s.notions);
      if (r2) return { ...r2, subj: s.id };
    }
    return null;
  }
  function buildSeanceFor(ns) {
    const due = ns.filter((n) => stateOf(n) === 'review').sort((a, b) => (NS(a.code).next < NS(b.code).next ? -1 : 1));
    const prog = ns.filter((n) => stateOf(n) === 'progress');
    const fresh = ns.filter((n) => stateOf(n) === 'new');
    const mast = ns.filter((n) => ['mastered', 'review'].includes(stateOf(n)) && NS(n.code).stars < 3).sort((a, b) => NS(a.code).stars - NS(b.code).stars);
    // d'abord les notions de sa classe, puis celles d'après, puis celles d'avant ; une notion qui bloque renvoie à celle d'avant qui lui manque
    const de = (l, r) => l.find((n) => rang(n) === r),
      ici = prog.filter((n) => rang(n) === 0),
      base = (n) => { const c = bloque(n) && manque(n).find((c) => stateOf(A.notion(c)) !== 'locked'); return c && A.notion(c); };
    const focus = ici.map(base).find(Boolean) || ici[0] || de(fresh, 0) || de(mast, 0) || de(prog, 2) || de(fresh, 2) || prog[0] || fresh[0] || mast[0] || due[0] || ns.filter((n) => stateOf(n) !== 'locked')[0];
    if (!focus) return null;
    const review = due.find((n) => n.code !== focus.code);
    return { focus: focus.code, review: review ? review.code : null, needLesson: !NS(focus.code).lesson };
  }
  const MODE_LABEL = { train: 'Entraînement', test: 'Test', express: 'Test express', review: 'Révision', seance: 'Ma séance du jour' };

  function nextQ() {
    const p = P();
    let code = Q.code,
      tier,
      defi = false;
    if (Q.mode === 'test') tier = Q.plan[Q.i];
    else if (Q.mode === 'review') tier = Math.max(2, NS(code).tier);
    else if (Q.mode === 'seance' && Q.i < Q.reviewN) {
      code = Q.reviewCode;
      tier = Math.max(2, NS(code).tier);
    } else {
      tier = NS(code).tier;
      defi = tier >= 2 && A.chance(p.set.defi);
    }
    const q = A.makeQuestion(code, tier, { seen: seenSet(), defi });
    markSeen(q.fp);
    return q;
  }
  function scrQuiz() {
    armeRetour();
    const n = A.notion(Q.mode === 'seance' && Q.i < Q.reviewN ? Q.reviewCode : Q.code);
    const left = Q.total - Q.i;
    const isTest = Q.mode === 'test';
    app.innerHTML = `${topbar(MODE_LABEL[Q.mode], 'quizQuit')}<main class="quiz">
      <div class="qprog">${isTest && Q.i > 0 ? '<button class="qprev" data-act="quizPrev" aria-label="Revenir à la question précédente"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M20 12H5M11 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Question précédente</span></button>' : ''}<div class="bar"><i style="width:${(Q.i / Q.total) * 100}%"></i></div><span>${left > 1 ? `Encore ${left} questions` : 'Dernière question'}</span></div>
      <p class="qmeta"><span class="lvl" title="Niveau du programme">${n.lv || n.level}</span>${icoCoupe(n)} ${esc(n.short)}${isTest ? '' : ` · ${TIER[Q.mode === 'seance' && Q.i < Q.reviewN ? 2 : NS(n.code).tier]}`}${Q.mode === 'seance' && Q.i < Q.reviewN ? ' · révision' : ''}</p>
      ${tobPlein(n.code) ? `<div class="note"><b>${TOB_FINI}</b></div>` : ''}
      <div id="qz"></div>
    </main>`;
    // en test, on peut revenir en arrière : la question déjà tirée est reprise telle quelle
    const q = Q.qs[Q.i] || nextQ();
    Q.qs[Q.i] = q;
    Q.q = q;
    tick();
    mountQuestion($('#qz'), q, {
      test: isTest,
      init: isTest && Q.res[Q.i] ? Q.res[Q.i].raw : undefined,
      onFirstError: (err) => {
        q.__firstErr = err;
      },
      onDone: (r) => onAnswer(q, r),
    });
  }
  // statistiques d'une réponse (erreurs fréquentes, taux de réussite)
  function countAnswer(q, r) {
    const p = P();
    logErr(q, r.firstOk ? null : q.__firstErr || r.err);
    const st = (p.stats[q.code] = p.stats[q.code] || { ok: 0, ko: 0 });
    r.firstOk ? st.ok++ : st.ko++;
    if (q.form === 'dictee' && r.firstOk) p.flags.dictOk = (p.flags.dictOk || 0) + 1;
  }
  function onAnswer(q, r) {
    const p = P();
    tick();
    const isTest = Q.mode === 'test';
    MUET = !isTest && tobPlein(q.code);
    if (isTest) {
      // en test, la réponse peut encore être corrigée : on la remplace, et on ne compte qu'à la fin
      Q.res[Q.i] = { q, ...r };
    } else {
      countAnswer(q, r);
      Q.res.push({ q, ...r });
    }
    if (!isTest) {
      const reviewing = (Q.mode === 'seance' && Q.i < Q.reviewN) || Q.mode === 'review';
      // le multiplicateur compte pour les notions pas encore maîtrisées à 3 étoiles et pour les révisions
      const boostable = reviewing || NS(q.code).stars < 3;
      let got = 0;
      const sp = isSpec(q.code);
      if (r.ok && !sp) got += trainCoin();
      if (q.defi && r.firstOk) {
        p.defiOk++;
        if (!sp) got += addCoins(2, 'défi');
      }
      Q.coins += got;
      if (boostable) Q.boostBase += got;
      if (r.ok) ilPay(r.firstOk ? ilG() : Math.ceil(ilG() / 2), 'Bonnes réponses', 1);
      MUET = false;
      if (!reviewing) {
        const s = NS(q.code);
        if (r.firstOk) {
          Q.correctRun++;
          Q.wrongRun = 0;
          if (s.tier === 3) Q.expertRun++;
          if (Q.correctRun >= 3 && s.tier < 3) {
            s.tier++;
            Q.correctRun = 0;
            toast('Tu passes au palier ' + TIER[s.tier] + ' !');
          }
        } else {
          Q.wrongRun++;
          Q.correctRun = 0;
          Q.expertRun = 0;
          if (Q.wrongRun >= 2 && s.tier > 1) {
            s.tier--;
            Q.wrongRun = 0;
          }
        }
      }
      const okCount = Q.res.filter((x) => x.firstOk).length;
      if (r.firstOk && okCount % 5 === 0 && p.set.fx === 'anime') {
        confetti();
        A.beep('win');
      }
      refreshCoins();
    }
    Q.i++;
    if (Q.mode === 'train' && P().preset === 'aine' && Q.expertRun >= 3) Q.i = Q.total;
    save();
    if (Q.i >= Q.total) finishSession();
    else scrQuiz();
  }
  ACT.quizPrev = () => {
    if (!Q || Q.mode !== 'test' || Q.i <= 0) return;
    Q.i--;
    scrQuiz();
  };
  // quitter : on demande d'abord si des réponses ont déjà été données (un appui de trop faisait tout perdre)
  const quizOn = () => !!Q && !!screen && screen.fn === scrQuiz && !!$('main.quiz');
  const quizFin = () => {
    if (Q && Q.res.length && Q.mode !== 'test') finishSession();
    else go(Q && Q.code ? scrNotion : scrHome, Q && Q.code);
  };
  const quizFerme = () => $('#quitq') && $('#quitq').remove();
  ACT.quizQuit = () => {
    if (!quizOn() || !Q.res.length) return quizFin();
    if ($('#quitq')) return;
    A.hush();
    const el = document.createElement('div'), n = Q.res.length;
    el.id = 'quitq';
    el.innerHTML = `<div class="quitq" role="dialog" aria-modal="true" aria-labelledby="quitqt"><h2 id="quitqt">Veux-tu quitter le questionnaire ?</h2><p>${Q.mode === 'test' ? `Tu as déjà répondu à ${n} question${n > 1 ? 's' : ''}. Si tu quittes maintenant, ${n > 1 ? 'tes réponses seront perdues' : 'ta réponse sera perdue'}.` : 'Ce que tu as déjà gagné reste à toi, mais la série s’arrête ici.'}</p><div><button class="btn" data-act="quizReste">Non, je continue</button><button class="btn ghost" data-act="quizPart">Oui, quitter</button></div></div>`;
    document.body.appendChild(el);
    el.querySelector('button').focus();
  };
  ACT.quizReste = quizFerme;
  ACT.quizPart = () => {
    quizFerme();
    quizFin();
  };
  // bouton retour d'Android : pendant un questionnaire ou dans l'île, il pose la question au lieu de fermer l'appli
  let garde = false;
  const armeRetour = () => {
    if (garde) return;
    garde = true;
    try {
      history.pushState({ garde: 1 }, '');
    } catch (e) {
      garde = false;
    }
  };
  addEventListener('popstate', () => {
    garde = false;
    if (g.ClairHost) {
      const j = $('#clairhost iframe').contentWindow.jeu;
      armeRetour();
      if (j) j.retour();
      else g.ClairHost.quitte();
    } else if (quizOn()) {
      armeRetour();
      if ($('#quitq')) quizFerme();
      else ACT.quizQuit();
    } else if (IL && !IL.school && IL.game && IL.game.retour) {
      armeRetour();
      IL.game.retour();
    }
  });

  function attemptLog(mode, code, score, n) {
    const p = P();
    p.attempts.push({ c: code, m: mode, d: today(), dur: Math.round((Date.now() - Q.t0) / 1000), s: score, n, t: NS(code).tier });
    if (p.attempts.length > 600) p.attempts.splice(0, p.attempts.length - 600);
  }
  function applyStars(code, newStars) {
    const s = NS(code);
    if (newStars > s.stars) {
      const sub = subjOf(code),
        avant = sub.spec ? 0 : chemin().n;
      P().starLog.push({ d: today(), n: newStars - s.stars, c: code });
      s.stars = newStars;
      multLvl();
      ilStars(s);
      if (!sub.spec && chemin().n > avant) P().coupeUp = chemin().n;
    }
  }
  let lastReviewLine = '';
  function reviewResult(code, ok) {
    lastReviewLine = '';
    const s = NS(code);
    let coins = 0;
    if (ok) {
      s.step = Math.min(s.step + 1, REVIEW_DAYS.length - 1);
      s.next = addDays(today(), REVIEW_DAYS[s.step]);
      const b = isSpec(code) ? { n: addCoins(1, 'révision ' + code), line: '' } : boosted(Math.round(10 * P().set.coinScale), 'révision ' + code);
      coins = b.n;
      lastReviewLine = b.line;
    } else {
      if (s.stars > 1) {
        s.stars--;
        P().starLog.push({ d: today(), n: -1, c: code });
      }
      s.step = 0;
      s.next = addDays(today(), REVIEW_DAYS[0]);
    }
    return coins;
  }

  function finishSession() {
    const p = P();
    p.nSess = (p.nSess || 0) + 1;
    const res = Q.res;
    const out = { mode: Q.mode, code: Q.code, lines: [], coins: Q.coins, badges: [], msg: '', title: '', res };
    const n = A.notion(Q.code);
    const s = NS(Q.code);
    MUET = Q.plein;
    if (Q.mode === 'test') {
      const nOk = res.filter((r) => r.ok).length;
      if (nOk) ilPay(nOk * ilG(), 'Bonnes réponses', nOk);
      for (const r of res) countAnswer(r.q, r);
      const val = res.reduce((s2, r) => s2 + (r.ok ? 1 : r.part || 0), 0);
      const score = Math.round((val / res.length) * 100);
      const passMin = 70;
      s.tests++;
      s.scores.push(score);
      if (s.scores.length > 30) s.scores.shift();
      attemptLog(Q.mode, Q.code, score, res.length);
      out.score = score;
      if (score >= passMin) {
        const st = score >= 95 ? 3 : score >= 85 ? 2 : 1;
        const before = s.stars;
        const failsBefore = s.fails;
        const wasBest = s.best;
        let c = 0;
        const parts = [];
        if (MUET) parts.push(TOB_FINI);
        else if (s.coinDay !== today()) {
          c += 20;
          parts.push('Test réussi : 20');
          if (st >= 2 && before < 2) {
            c += 15;
            parts.push('Deuxième étoile : +15');
          }
          if (st >= 3 && before < 3) {
            c += 25;
            parts.push('Troisième étoile : +25');
          }
          if (wasBest > 0 && score > wasBest) {
            c += 10;
            parts.push('Record battu : +10');
          }
          if (failsBefore >= 2 && before === 0) {
            c += 15;
            parts.push('Persévérance : +15');
          }
          const ahead = Math.max(0, A.levelIndex(n.level) - A.levelIndex(p.cls));
          if (ahead) {
            const b = Math.round(c * Math.min(1.5, 0.5 * ahead));
            c += b;
            parts.push(`Au-dessus de ta classe : +${b}`);
          }
          c = Math.round(c * p.set.coinScale);
          // multiplicateur : pas pour un test d'une notion déjà à 3 étoiles
          const spec = isSpec(Q.code);
          if (spec) (c = 3), parts.splice(0, parts.length, 'Dans une spécialité, on gagne surtout des étoiles : elles ouvrent un commerce.');
          const m = before >= 3 || spec ? 1 : multOf();
          if (m > 1) {
            const cm = Math.round(c * m);
            parts.push('Multiplicateur : ' + multLine(c, m, cm));
            c = cm;
          }
          s.coinDay = today();
        } else parts.push('Pièces de ce test déjà gagnées aujourd’hui');
        out.coins += addCoins(c, 'test ' + Q.code);
        out.lines = parts;
        if (failsBefore >= 3) p.flags.tenace = true;
        if (score === 100) p.flags.perfect = true;
        ilWas = before;
        applyStars(Q.code, st);
        s.best = Math.max(s.best, score);
        s.passes++;
        s.fails = 0;
        s.firstFail = null;
        if (!s.next || before === 0) {
          s.step = 0;
          s.next = addDays(today(), REVIEW_DAYS[0]);
        }
        out.title = st === 3 ? 'Incroyable !' : st === 2 ? 'Très bien !' : 'Test réussi !';
        out.pass = true;
        out.stars = s.stars;
      } else {
        out.pass = false;
        {
          s.fails++;
          if (!s.firstFail) s.firstFail = today();
          out.title = 'Pas encore, mais ça vient !';
          if (s.fails === 1) {
            out.msg = 'Continue à t’entraîner sur les questions ratées, puis retente le test.';
            out.next = 'train';
          } else if (s.fails === 2) {
            s.ver++;
            s.tier = 1;
            out.msg = 'On revoit la leçon avec d’autres exemples, puis on repart au palier Découverte.';
            out.next = 'lesson';
          } else {
            const weak = n.prereq.filter(inProto).sort((a, b) => NS(a).stars - NS(b).stars)[0];
            s.tier = 1;
            out.msg = weak ? `Une petite révision de « ${A.notion(weak).short} » va t’aider, puis tu retenteras.` : 'On reprend tranquillement au palier Découverte, puis tu retenteras.';
            out.next = weak ? 'review:' + weak : 'train';
          }
        }
      }
    } else if (Q.mode === 'review') {
      const okN = res.filter((r) => r.firstOk).length;
      const val = res.reduce((s2, r) => s2 + (r.firstOk ? 1 : r.part ? r.part * 0.8 : 0), 0);
      const ok = val >= res.length * 0.75;
      attemptLog('review', Q.code, Math.round((okN / res.length) * 100), res.length);
      out.coins += reviewResult(Q.code, ok);
      if (ok) ilPay(5 * ilG(), 'Révision réussie');
      if (ok && lastReviewLine) out.lines.push('Révision : ' + lastReviewLine);
      out.title = ok ? 'Révision réussie !' : 'Révision à refaire';
      out.msg = ok ? `Prochaine révision le ${A.frDate(s.next)}.` : 'Une étoile s’est envolée, mais tu peux la regagner au prochain test. Rien n’est bloqué.';
    } else {
      // entraînement ou séance du jour
      s.series++;
      const main = Q.mode === 'seance' ? res.slice(Q.reviewN) : res;
      const okN = main.filter((r) => r.firstOk).length;
      attemptLog(Q.mode, Q.code, main.length ? Math.round((okN / main.length) * 100) : 0, main.length);
      if (Q.mode === 'seance' && Q.reviewN && res.length >= Q.reviewN) {
        const rok = res.slice(0, Q.reviewN).reduce((s2, r) => s2 + (r.firstOk ? 1 : r.part ? r.part * 0.8 : 0), 0) >= Q.reviewN * 0.6;
        out.coins += reviewResult(Q.reviewCode, rok);
        out.lines.push(rok ? `Révision de « ${A.notion(Q.reviewCode).short} » réussie : ${lastReviewLine || '+10'}` : `Révision de « ${A.notion(Q.reviewCode).short} » à refaire bientôt`);
      }
      out.title = okN === main.length ? 'Sans faute !' : okN >= main.length * 0.6 ? 'Bien joué !' : 'Bel effort !';
      out.okN = okN;
      out.total = main.length;
      if (P().preset === 'aine' && Q.expertRun >= 3 && s.stars < 3) out.offerTest = true;
    }
    // multiplicateur des pièces d'entraînement (notions pas encore maîtrisées et révisions)
    if (Q.boostBase > 0) {
      const m = multOf();
      if (m > 1) {
        const tot = Math.round(Q.boostBase * m);
        addCoins(tot - Q.boostBase, 'multiplicateur');
        out.coins += tot - Q.boostBase;
        out.lines.unshift('Entraînement : ' + multLine(Q.boostBase, m, tot));
      }
    }
    // chaque exercice scolaire réussi amène des clients dans les commerces du joueur
    if (!isSpec(Q.code) && (Q.mode === 'test' ? out.pass : res.length && res.filter((x) => x.ok || x.firstOk).length >= res.length * 0.6)) out.clients = A.shopArrive(p, out.coins);
    // dictées : exercices ciblés selon les erreurs commises
    const tally = {};
    for (const r of res) if (r.q.form === 'dictee' && r.err && r.err.all) for (const e of r.err.all) if (e.notion && e.notion !== r.q.code) tally[e.notion] = (tally[e.notion] || 0) + 1;
    out.targets = Object.entries(tally)
      .sort((a, b) => b[1] - a[1])
      .map(([c, k]) => ({ c, k }))
      .filter((t) => A.notion(t.c));
    if (res.length >= Math.min(5, Q.total) && res.length > 1 && res.every((r) => (Q.mode === 'test' ? r.ok : r.firstOk))) ilPay(2 * ilG(), 'Sans faute');
    if (ilOn()) {
      out.ile = IL.got;
      IL.got = [];
    }
    // le toboggan géant de l'île : seules les bonnes réponses comptent (à l'entraînement, du premier coup)
    if (ilOn() && IL.game.chantier) out.chantier = IL.game.chantier(res.filter((r) => (Q.mode === 'test' ? r.ok : r.firstOk)).map((r) => (r.q && r.q.code) || Q.code).filter(comptePour)) || '';
    MUET = false;
    out.badges = checkBadges();
    save();
    R0 = out;
    go(scrResult);
  }

  let R0 = null;
  function scrResult() {
    const r = R0,
      p = P();
    const n = A.notion(r.code);
    const isTest = r.mode === 'test';
    const ileN = (r.ile || []).reduce((t, x) => t + x[1], 0);
    if (r.pass || r.badges.length || (r.okN && r.okN === r.total)) {
      if (p.set.fx === 'anime') confetti();
      A.beep('win');
    }
    const corr = isTest
      ? `<details class="corrlist" ${r.pass ? '' : 'open'}><summary>Voir la correction (${r.res.filter((x) => x.ok).length} sur ${r.res.length})</summary>${r.res
          .map((x) => (x.q.fbHTML ? `<div class="cl ${x.ok ? 'ok' : 'ko'}"><p>${esc(x.q.text)}</p>${x.ok ? `<p>${esc(x.q.dict)}</p>` : x.q.fbHTML(x.resp, true)}</div>` : `<div class="cl ${x.ok ? 'ok' : 'ko'}"><p>${esc(x.q.text)}</p><p>Ta réponse : <b>${esc(A.respText(x.q, x.resp))}</b>${x.ok ? '' : ` · bonne réponse : <b>${esc(A.answerText(x.q))}</b>`}</p>${x.ok ? '' : `<p class="small">${esc(x.q.solution)}</p>`}</div>`))
          .join('')}</details>`
      : '';
    let multUpHTML = '';
    if (p.multUp) {
      const m = MULT[p.multUp].m;
      multUpHTML = `<div class="multup"><span class="mult big">${fmtM(m)}</span><div><b>Nouveau multiplicateur : ${fmtM(m)} !</b><p>Tu as ${starTotal()} étoiles. Maintenant, tes pièces comptent ${m === 1.5 ? 'une fois et demie' : m === 2 ? 'double' : m === 3 ? 'triple' : m === 4 ? 'quadruple' : m + ' fois plus'}.</p></div></div>`;
      delete p.multUp;
      if (p.set.fx === 'anime') setTimeout(confetti, 400);
      save();
    }
    if (p.coupeUp && !(p.coupeUp > 0)) delete p.coupeUp; // ancien format, avant ile-31
    if (p.coupeUp) {
      const c = p.coupeUp;
      multUpHTML += `<div class="multup"><span class="coupe">${COUPE}</span><div><b>${c === 1 ? 'Ta première coupe' : `Coupe numéro ${c}`} !</b><p>${objetPour(c) ? 'Une récompense à choisir t’attend' : `${OR_COUPE} pièces t’attendent`} sur L’Île du Phare.</p></div></div>`;
      delete p.coupeUp;
      save();
    }
    let btns = '';
    if (r.mode === 'seance') btns = p.preset === 'cadet' ? '<button class="btn" data-act="house">Dépenser mes pièces</button><button class="btn ghost" data-act="home">Faire une pause</button>' : '<button class="btn" data-act="seance">Encore une séance</button><button class="btn ghost" data-act="house">Ma chambre</button>';
    else if (r.next === 'lesson') btns = `<button class="btn" data-act="lesson" data-arg="${r.code}">Revoir la leçon</button>`;
    else if (r.next && r.next.startsWith('review:')) btns = `<button class="btn" data-act="train" data-arg="${r.next.slice(7)}">Réviser « ${esc(A.notion(r.next.slice(7)).short)} »</button><button class="btn ghost" data-act="train" data-arg="${r.code}">S’entraîner ici</button>`;
    else if (r.next === 'train' || r.mode === 'train') btns = `<button class="btn" data-act="train" data-arg="${r.code}">Encore 5 questions</button>${r.offerTest || (r.mode === 'train' && NS(r.code).series >= 2 && NS(r.code).stars === 0) ? `<button class="btn" data-act="test" data-arg="${r.code}">Passer le test</button>` : ''}`;
    if (tobPlein(r.code)) btns = `<button class="btn" data-act="map">Choisir un autre exercice</button>${btns}`;
    const targets = (r.targets || []).filter((t) => stateOf(A.notion(t.c)) !== 'locked').slice(0, 3);
    const tgt = targets.length
      ? `<section class="panel tgt"><h2>Pour progresser en dictée</h2><p>Tes erreurs montrent ce qu’il faut travailler :</p><div class="rbtns">${targets.map((t) => `<button class="btn" data-act="${NS(t.c).lesson ? 'train' : 'lesson'}" data-arg="${t.c}">${esc(A.notion(t.c).short)} <small>(${t.k} erreur${t.k > 1 ? 's' : ''})</small></button>`).join('')}</div></section>`
      : '';
    if (ilOn()) btns += '<button class="btn" data-act="home">Retour à l’île</button>';
    else if (r.coins > 0 || isTest) btns += '<button class="btn ghost" data-act="house">Ma chambre</button>';
    btns += `<button class="btn ghost" data-act="notion" data-arg="${r.code}">Retour à la notion</button>`;
    app.innerHTML = `${topbar('Résultat')}<main class="result">
      <section class="rcard">
        <h1 class="big">${esc(r.title)}</h1>
        ${isTest ? `<p class="score">${r.score} %</p>${r.pass ? stars(r.stars) : ''}` : r.total ? `<p class="score">${r.okN} / ${r.total}</p><p>bonnes réponses du premier coup</p>` : ''}
        ${r.msg ? `<p>${esc(r.msg)}</p>` : ''}
        ${r.chantier ? `<p class="note"><b>${esc(r.chantier)}</b></p>` : ''}
        ${r.ile ? `<p class="earn">${coinIcon} <span><b>+${ileN}</b> pièces pour ta maison</span></p>${r.ile.length ? `<ul class="lines">${r.ile.map(([w, n]) => `<li>${w} : +${n}</li>`).join('')}</ul>` : ''}${r.coins ? `<p class="small">Et +${r.coins} pièces dans ton appli.</p>` : ''}` : `<p class="earn">${coinIcon} <b>+${r.coins}</b> pièces</p>`}
        ${r.lines.length && !r.ile ? `<ul class="lines">${r.lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}
        ${r.badges.map((b) => `<div class="newbadge"><span class="bdg">${badgeSVG(b.id, true)}</span><div><b>Nouveau badge : ${esc(b.name)}</b><p>${esc(b.desc)}${b.gift ? ` · cadeau pour ta chambre : ${esc(A.item(b.gift).name)}` : ''}</p></div></div>`).join('')}
        ${r.offerTest ? '<p class="note">Tu réussis tout au palier Expert : tu peux passer le test !</p>' : ''}
        ${multUpHTML}
      </section>
      ${r.clients && !r.ile ? `<section class="panel tgt"><h2>Des clients arrivent !</h2><p>${r.clients > 1 ? 'Tes commerces ont' : 'Ton commerce a'} de la visite. Va les servir quand tu veux, ils t’attendent.</p><div class="rbtns"><button class="btn" data-act="shop3d">Aller les servir</button></div></section>` : ''}
      ${tgt}
      ${corr}
      <div class="rbtns">${btns}</div>
    </main>`;
    A.speak(r.title + (r.msg ? ' ' + r.msg : '') + (r.ile ? (ileN ? ` Tu gagnes ${ileN} pièces pour ta maison.` : '') : r.coins ? ` Tu gagnes ${r.coins} pièces.` : '') + (multUpHTML ? ' Nouveau multiplicateur !' : ''));
  }

  /* ===================== Badges ===================== */
  const badgeSVG = (id, on) => {
    const i = BADGES.findIndex((b) => b.id === id);
    const cols = ['#ff6b4a', '#f4b400', '#2f9c95', '#5a8fd6', '#9a6fd0', '#e0675a', '#4fae7a'];
    const c = on ? cols[i % cols.length] : '#9aa3a6';
    return `<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><path d="M20 40 L14 60 L24 55 L30 62 L32 44Z M44 40 L50 60 L40 55 L34 62 L32 44Z" fill="${on ? '#d9534f' : '#c7c7c7'}" opacity="${on ? 1 : 0.5}"/><circle cx="32" cy="28" r="22" fill="${c}" opacity="${on ? 1 : 0.35}"/><circle cx="32" cy="28" r="16" fill="none" stroke="#fff" stroke-width="3" opacity="${on ? 0.9 : 0.5}"/><text x="32" y="35" font-size="18" font-weight="800" text-anchor="middle" fill="#fff">${on ? '★' : '?'}</text></svg>`;
  };
  function scrBadges() {
    const p = P();
    app.innerHTML = `${topbar('Mes badges')}<main class="badges"><div class="bgrid">${BADGES.map((b) => {
      const on = !!p.badges[b.id];
      return `<div class="badge ${on ? 'on' : ''}">${badgeSVG(b.id, on)}<b>${esc(b.name)}</b><span>${esc(b.desc)}</span>${b.gift ? `<em>Cadeau : ${esc(A.item(b.gift).name)}</em>` : ''}${on ? `<small>Obtenu le ${A.frDate(p.badges[b.id])}</small>` : ''}</div>`;
    }).join('')}</div></main>`;
  }

  /* ===================== Maison ===================== */
  /* ===================== Hôtel des Étoiles (partie jeu, séparée des exercices) ===================== */
  let H = { zoom: true, view: 'hall', visit: null, vcur: 0, tab: null, cat: 'tout', sel: -1, placing: null, heroPos: {}, hallPos: {}, sc: null };
  const HP = () => {
    const h = A.house.norm(P().house);
    h.tops = h.tops || ['tshirt'];
    h.bottoms = h.bottoms || ['jean'];
    return h;
  };
  const RM = () => A.house.room(P().house);
  /* L'hôtel 3D est un autre jeu : il a sa propre maison (pièces, objets, tenue). Seules les pièces d'or sont communes.
     Au premier passage, il part d'une copie de l'hôtel actuel ; l'hôtel en pixels retrouve ses pièces de 8 × 8. */
  // terrain vague : une maison neuve, avec le même personnage (rien d'autre ne change)
  const newLot = (from) => {
    const n = A.house.newHouse();
    if (from) for (const k of ['perso', 'hats', 'style', 'arrows', 'tips']) if (from[k] !== undefined) n[k] = JSON.parse(JSON.stringify(from[k]));
    n.lot0 = { step: 0, junk: [] };
    return n;
  };
  const H3P = () => {
    const p = P();
    if (!p.house3d) {
      const h = HP();
      // un nouveau joueur commence sur un terrain vague
      if (h.rooms.length < 2 && !h.rooms.some((r) => r.placed.length) && !Object.keys(h.stock || {}).length) {
        p.house3d = newLot(null);
        save();
        return A.house.norm(p.house3d);
      }
      p.house3d = JSON.parse(JSON.stringify(h));
      for (const r of h.rooms) {
        const g = r.g;
        delete r.g;
        if (g && (g.w < 8 || g.d < 8 || g.w > 8 || g.d > 8))
          r.placed = r.placed.filter((o) => {
            const it = A.item(o.id);
            const ok = !it || (o.side !== undefined ? o.s < 8 : A.house.footprint(o).every(([x, y]) => x < 8 && y < 8));
            if (!ok) h.stock[o.id] = (h.stock[o.id] || 0) + 1;
            return ok;
          });
      }
      for (const k of ['stair3d', 'doorX', 'needs', 'talents', 'theme']) delete h[k];
      save();
    }
    return A.house.norm(p.house3d);
  };
  const DOORC = ['#2f9c95', '#e0675a', '#5a8fd6', '#9a6fd0'];
  const owners = () => Object.keys(S.profiles).slice(0, 4).map((id, i) => ({ id, color: DOORC[i] }));
  const persoOf = (o) => A.house.norm(o.house || A.house.newHouse()).perso;
  const fresh = (a) => Object.assign(a, { walking: false, depth: null, emo: '', jump: 0 });
  const heroOf = (h) => {
    const room = A.house.room(h);
    const key = P().id + ':' + h.cur;
    let hp = H.heroPos[key];
    if (!hp || A.house.blocked(room).has(Math.round(hp.fx) + ',' + Math.round(hp.fy))) {
      const [x, y] = A.house.spawn(room);
      hp = H.heroPos[key] = { fx: x, fy: y, dir: 0 };
    }
    hp.perso = h.perso;
    return fresh(hp);
  };
  const drawRoom = () => H.sc && H.sc.draw();
  const swatches = (key, list) => `<div class="swl">${list.map((c, i) => `<button class="swb ${(HP().perso[key] || 0) === i ? 'on' : ''}" style="background:${c}" data-act="perso" data-arg="${key},${i}" aria-label="couleur ${i + 1}"></button>`).join('')}</div>`;
  // icônes pixel du dock
  const PXI = {
    h3d: '<path d="M12 2 21 7v10l-9 5-9-5V7z" fill="#ffd23f"/><path d="M12 12 21 7v10l-9 5z" fill="#e0a400"/><path d="M12 12 3 7v10l9 5z" fill="#f2c230"/><path d="M12 2 21 7l-9 5-9-5z" fill="#fff1b8"/>',
    hall: '<rect x="3" y="9" width="18" height="12" fill="#ffd23f"/><rect x="1" y="7" width="22" height="3" fill="#e0675a"/><rect x="5" y="3" width="14" height="4" fill="#e0675a"/><rect x="10" y="14" width="4" height="7" fill="#8a5a3c"/><rect x="5" y="12" width="3" height="3" fill="#9fd4ec"/><rect x="16" y="12" width="3" height="3" fill="#9fd4ec"/>',
    lift: '<rect x="4" y="2" width="16" height="20" fill="#d9a441"/><rect x="6" y="4" width="6" height="18" fill="#8fa3bf"/><rect x="12" y="4" width="6" height="18" fill="#7d92b0"/><rect x="9" y="7" width="6" height="2" fill="#ffd23f"/><rect x="10" y="5" width="4" height="2" fill="#ffd23f"/>',
    shop: '<rect x="3" y="8" width="18" height="13" fill="#e0675a"/><rect x="3" y="8" width="18" height="3" fill="#ffd6c9"/><rect x="8" y="3" width="2" height="6" fill="#8a5a3c"/><rect x="14" y="3" width="2" height="6" fill="#8a5a3c"/><rect x="8" y="3" width="8" height="2" fill="#8a5a3c"/><rect x="10" y="13" width="4" height="4" fill="#ffd23f"/>',
    deco: '<rect x="3" y="3" width="14" height="7" fill="#5a8fd6"/><rect x="17" y="5" width="3" height="3" fill="#8a5a3c"/><rect x="19" y="5" width="2" height="8" fill="#8a5a3c"/><rect x="11" y="12" width="9" height="2" fill="#8a5a3c"/><rect x="10" y="12" width="3" height="10" fill="#c99a6b"/>',
    perso: '<rect x="8" y="2" width="8" height="8" fill="#f6d2b8"/><rect x="7" y="1" width="10" height="3" fill="#7a4e2d"/><rect x="10" y="5" width="1" height="2" fill="#2b1d16"/><rect x="13" y="5" width="1" height="2" fill="#2b1d16"/><rect x="6" y="11" width="12" height="7" fill="#5a8fd6"/><rect x="8" y="18" width="3" height="5" fill="#2f3b5c"/><rect x="13" y="18" width="3" height="5" fill="#2f3b5c"/>',
    stock: '<rect x="3" y="9" width="18" height="12" fill="#c99a6b"/><rect x="2" y="6" width="20" height="4" fill="#a8754f"/><rect x="10" y="11" width="4" height="3" fill="#ffd23f"/>',
    back: '<rect x="4" y="4" width="13" height="16" fill="#fff"/><rect x="4" y="4" width="2" height="16" fill="#5a8fd6"/><rect x="8" y="8" width="7" height="2" fill="#5a8fd6"/><rect x="8" y="12" width="5" height="2" fill="#5a8fd6"/><rect x="17" y="6" width="3" height="14" fill="#e0675a"/>',
  };
  const PXZ = {
    in: '<svg viewBox="0 0 24 24" width="30" height="30" shape-rendering="crispEdges" aria-hidden="true"><rect x="4" y="3" width="10" height="2" fill="#fff"/><rect x="2" y="5" width="2" height="10" fill="#fff"/><rect x="14" y="5" width="2" height="10" fill="#fff"/><rect x="4" y="15" width="10" height="2" fill="#fff"/><rect x="15" y="16" width="3" height="3" fill="#ffd23f"/><rect x="18" y="19" width="3" height="3" fill="#ffd23f"/><rect x="6" y="9" width="6" height="2" fill="#ffd23f"/><rect x="8" y="7" width="2" height="6" fill="#ffd23f"/></svg>',
    out: '<svg viewBox="0 0 24 24" width="30" height="30" shape-rendering="crispEdges" aria-hidden="true"><rect x="4" y="3" width="10" height="2" fill="#fff"/><rect x="2" y="5" width="2" height="10" fill="#fff"/><rect x="14" y="5" width="2" height="10" fill="#fff"/><rect x="4" y="15" width="10" height="2" fill="#fff"/><rect x="15" y="16" width="3" height="3" fill="#ffd23f"/><rect x="18" y="19" width="3" height="3" fill="#ffd23f"/><rect x="6" y="9" width="6" height="2" fill="#ffd23f"/></svg>',
  };
  const pxi = (k) => `<svg viewBox="0 0 24 24" width="30" height="30" shape-rendering="crispEdges" aria-hidden="true">${PXI[k]}</svg>`;

  function panelHtml(room) {
    const p = P(),
      h = HP();
    const rt = room ? A.roomType(room.type) : null,
      out = rt ? !!rt.out : false;
    const stockIds = Object.keys(h.stock).filter((k) => h.stock[k] > 0 && A.item(k));
    if (H.tab === 'meubles') {
      const items = A.CATALOG.filter((c) => !c.badge && !c.only3d && (H.cat === 'tout' || c.cat === H.cat));
      return `<div class="cats">${A.SHOPCATS.map(([k, v]) => `<button class="${H.cat === k ? 'on' : ''}" data-act="hcat" data-arg="${k}">${v}</button>`).join('')}</div>
        <div class="shop">${items.map((c) => `<div class="item">${A.px.itemPreview(c.id)}<b>${esc(c.name)}</b>${c.colors ? `<span class="small">${c.colors.length} couleurs</span>` : ''}<button class="btn sm" data-act="buy" data-arg="${c.id}" ${p.coins < c.price || (out && c.kind === 'wall') ? 'disabled' : ''}>${coinIcon} ${c.price}</button></div>`).join('')}</div>
        ${out ? '<p class="small">Les objets muraux ne se posent pas dehors.</p>' : room ? '' : '<p class="small">Tes achats sont rangés dans « Mes objets » : pose-les depuis un de tes espaces.</p>'}`;
    }
    if (H.tab === 'deco' && room) {
      const floors = A.FLOORS.filter((f) => !!f.out === out);
      const look = (list, owned, cur, buyAct, setAct, sw) => list.map((w) => `<div class="item">${sw(w)}<b>${esc(w.name)}</b>${h[owned].includes(w.id) ? `<button class="btn sm ${cur === w.id ? 'ghost' : ''}" data-act="${setAct}" data-arg="${w.id}">${cur === w.id ? 'Choisi' : 'Choisir'}</button>` : `<button class="btn sm" data-act="${buyAct}" data-arg="${w.id}" ${p.coins < w.price ? 'disabled' : ''}>${coinIcon} ${w.price}</button>`}</div>`).join('');
      return `${out ? '' : `<h3>Murs</h3><div class="shop sw">${look(A.WALLS, 'walls', room.wall, 'buywall', 'wall', (w) => `<span class="swatch" style="background:${w.stripes ? `repeating-linear-gradient(90deg,${w.a} 0 10px,${w.stripes} 10px 20px)` : w.bricks ? `repeating-linear-gradient(0deg,${w.a} 0 9px,#9c4f38 9px 11px)` : `linear-gradient(90deg,${w.a} 50%,${w.b} 50%)`}"></span>`)}</div>`}
      <h3>Sols</h3><div class="shop sw">${look(floors, 'floors', room.floor, 'buyfloor', 'floor', (f) => `<span class="swatch" style="background:repeating-linear-gradient(45deg,${f.a} 0 12px,${f.b} 12px 24px)"></span>`)}</div>`;
    }
    if (H.tab === 'perso') {
      const pe = h.perso;
      const wear = (list, owned, key, buyAct) => `<div class="shop">${list.map((x) => `<div class="item">${A.px.persoPreview({ ...pe, [key]: x.id })}<b>${esc(x.name)}</b>${h[owned].includes(x.id) ? `<button class="btn sm ${(pe[key] || list[0].id) === x.id ? 'ghost' : ''}" data-act="perso" data-arg="${key},${x.id}">${(pe[key] || list[0].id) === x.id ? 'Porté' : 'Mettre'}</button>` : `<button class="btn sm" data-act="${buyAct}" data-arg="${x.id}" ${p.coins < x.price ? 'disabled' : ''}>${coinIcon} ${x.price}</button>`}</div>`).join('')}</div>`;
      return `<div class="perso"><div class="persoBig">${A.px.persoPreview(pe, 'pxprev persoL')}</div><div class="persoOpts">
        <h3>Peau</h3>${swatches('skin', A.PERSO.skin)}
        <h3>Cheveux</h3>${swatches('hair', A.PERSO.hair)}
        <div class="cats">${A.PERSO.styles.map(([k, v]) => `<button class="${pe.style === k ? 'on' : ''}" data-act="perso" data-arg="style,${k}">${v}</button>`).join('')}</div>
        <h3>Couleur du haut</h3>${swatches('shirt', A.PERSO.shirt)}
        <h3>Couleur du bas</h3>${swatches('pants', A.PERSO.pants)}
        <h3>Chaussures</h3>${swatches('shoes', A.avatar.WARDROBE.shoes)}</div></div>
        <h3>Hauts</h3>${wear(A.avatar.WARDROBE.tops, 'tops', 'top', 'buytop')}
        <h3>Bas</h3>${wear(A.avatar.WARDROBE.bottoms, 'bottoms', 'bottom', 'buybot')}
        <h3>Accessoires</h3>${wear(A.PERSO.hats, 'hats', 'hat', 'buyhat')}`;
    }
    if (H.tab === 'pieces') {
      const others = Object.values(S.profiles).filter((o) => o.id !== p.id);
      return `<div class="shop rooms">
        <div class="item"><span class="liftic">${pxi('hall')}</span><b>Le hall</b><button class="btn sm ${H.view === 'hall' ? 'ghost' : ''}" data-act="hgo" data-arg="hall">${H.view === 'hall' ? 'Tu y es' : 'Y aller'}</button></div>
        ${A.ROOMTYPES.filter((r) => !r.only3d).map((r) => {
          const idx = h.rooms.findIndex((x) => x.type === r.type);
          const here = H.view === 'room' && idx === h.cur;
          return `<div class="item">${A.px.roomThumb(r.type)}<b>${esc(r.name)}</b>${idx >= 0 ? `<button class="btn sm ${here ? 'ghost' : ''}" data-act="hroom" data-arg="${idx}">${here ? 'Tu y es' : 'Y aller'}</button>` : `<button class="btn sm" data-act="buyroom" data-arg="${r.type}" ${p.coins < r.price ? 'disabled' : ''}>${coinIcon} ${r.price}</button>`}</div>`;
        }).join('')}
        ${others.map((o) => `<div class="item">${A.px.persoPreview(persoOf(o))}<b>Chez ${esc(o.name)}</b><button class="btn sm" data-act="visit" data-arg="${o.id}">Visiter</button></div>`).join('')}
      </div>`;
    }
    if (H.tab === 'stock')
      return stockIds.length ? `<div class="shop">${stockIds.map((k) => `<div class="item">${A.px.itemPreview(k)}<b>${esc(A.item(k).name)}${h.stock[k] > 1 ? ' × ' + h.stock[k] : ''}</b><button class="btn sm" data-act="place" data-arg="${k}" ${!room || (out && A.item(k).kind === 'wall') ? 'disabled' : ''}>Placer</button></div>`).join('')}</div>${room ? '' : '<p class="small">Va dans un de tes espaces pour poser tes objets.</p>'}` : '<p class="small">Tes objets achetés et pas encore placés apparaîtront ici.</p>';
    return '';
  }
  const TABS = { meubles: 'Boutique', deco: 'Murs et sols', perso: 'Garde-robe', pieces: 'Ascenseur', stock: 'Mes objets' };

  function scrHotel() {
    const p = P(),
      h = HP();
    if (H.view === 'visit' && !S.profiles[H.visit]) H.view = 'hall';
    if (H.view !== 'room') {
      H.sel = -1;
      H.placing = null;
      if (H.tab === 'deco') H.tab = null;
    }
    const room = H.view === 'room' ? A.house.room(h) : null;
    const nStock = Object.keys(h.stock).reduce((s, k) => s + (A.item(k) && h.stock[k] > 0 ? h.stock[k] : 0), 0);
    const selObj = room && H.sel >= 0 ? room.placed[H.sel] : null;
    const selIt = selObj && A.item(selObj.id);
    let ctx = '';
    if (H.placing) {
      const kind = A.item(H.placing.id).kind;
      ctx = `<span>${kind === 'wall' ? 'Touche un mur' : 'Touche le sol'}</span>${kind === 'floor' ? '<button class="btn sm" data-act="hrot">Tourner</button>' : ''}<button class="btn sm ghost" data-act="hcancel">Annuler</button>`;
    } else if (selObj) ctx = `<b>${esc(selIt.name)}</b>${selIt.colors ? '<button class="btn sm" data-act="hcolor">Couleur</button>' : ''}${selIt.kind === 'floor' ? '<button class="btn sm" data-act="hturn">Tourner</button>' : ''}<button class="btn sm" data-act="hmove">Déplacer</button><button class="btn sm ghost" data-act="hstore">Ranger</button><button class="btn sm ghost" data-act="hdesel">OK</button>`;
    const place = H.view === 'hall' ? 'Hall' : H.view === 'visit' ? 'Chez ' + S.profiles[H.visit].name : A.roomType(room.type).name;
    const dock = [['hall', 'Hall', 'hgo', 'hall'], ['lift', 'Ascenseur', 'htab', 'pieces'], ['shop', 'Boutique', 'htab', 'meubles'], ...(room ? [['deco', 'Murs et sols', 'htab', 'deco']] : []), ['perso', 'Garde-robe', 'htab', 'perso'], ['stock', 'Mes objets', 'htab', 'stock']];
    app.innerHTML = `<main class="hotel ${H.tab ? 'open' : ''}">
      <header class="hhud"><button class="hback" data-act="home">${pxi('back')}<span>Exercices</span></button><span class="hplace"></span><button class="hzoom" data-act="hzoom" aria-label="${H.zoom ? 'Voir toute la pièce' : 'Zoomer'}">${H.zoom ? PXZ.out : PXZ.in}</button><span class="coins lg" id="coins">${coinIcon}<b>${p.coins}</b>${multBadge()}</span></header>
      <div class="hbody"><div class="hstage"><div id="room"></div>${ctx ? `<div class="hctx">${ctx}</div>` : ''}</div>
      ${H.tab ? `<section class="hsheet"><div class="hsh"><h2>${TABS[H.tab]}</h2><button class="hclose" data-act="htab" data-arg="${H.tab}" aria-label="Fermer">✕</button></div>${panelHtml(room)}</section>` : ''}</div>
      <nav class="hdock">${dock.map(([ic, lab, act, arg]) => `<button class="${(act === 'htab' && H.tab === arg) || (act === 'hgo' && H.view === 'hall' && !H.tab) ? 'on' : ''}" data-act="${act}" data-arg="${arg}">${pxi(ic)}<span>${lab}${ic === 'stock' && nStock ? ` <i>${nStock}</i>` : ''}</span></button>`).join('')}</nav>
    </main>`;
    if (H.view === 'hall') mountHall();
    else if (H.view === 'visit') mountVisit();
    else mountRoom();
    A.px.hydrate(app);
  }
  const scrHouse = () => scrHotel();
  const stageH = () => {
    const st = $('.hstage');
    return st ? st.clientHeight - (H.zoom ? 0 : 6) : window.innerHeight * 0.6;
  };

  function mountRoom() {
    const h = HP(),
      room = A.house.room(h),
      hero = heroOf(h);
    H.sc = A.px.mount($('#room'), A.px.roomDef(room, [hero]), {
      zoom: () => H.zoom && !H.placing,
      selFn: () => H.sel,
      ghost: (e) => H.placing && H.placing.from === e.idx,
      maxH: stageH,
      overlay: (sc) => {
        if (!H.placing) return;
        const it = A.item(H.placing.id);
        if (it.kind !== 'floor') return;
        const b = A.house.blocked(room);
        for (let x = 0; x < A.house.N; x++) for (let y = 0; y < A.house.N; y++) if (it.flat || !b.has(x + ',' + y)) sc.markTiles({ x, y, w: 1, d: 1 }, 'rgba(255,255,255,.45)');
      },
      onHit: roomHit,
    });
  }
  function roomHit(hit, px, py) {
    const room = RM(),
      sc = H.sc,
      N = A.house.N;
    if (H.placing) {
      const it = A.item(H.placing.id);
      if (it.kind === 'floor') {
        const [x, y] = sc.tileAt(px, py);
        if (x < 0 || y < 0 || x >= N || y >= N) return toast('Touche le sol de la pièce');
        if (!A.house.canPlace(room, it.id, x, y, H.placing.r, H.placing.from ?? -1)) return toast('Pas assez de place ici');
        commitPlace({ id: it.id, x, y, r: H.placing.r, ...(H.placing.c ? { c: H.placing.c } : {}) });
      } else {
        if (!hit || hit.type !== 'wall') return toast('Touche un mur pour accrocher l’objet');
        const s = Math.floor(hit.a);
        if (hit.side === 'R' && s >= N - 3) return toast('Il y a la fenêtre ici');
        if (!A.house.canPlaceWall(room, hit.side, s, H.placing.from ?? -1)) return toast('Il y a déjà quelque chose ici');
        commitPlace({ id: it.id, side: hit.side, s, ...(H.placing.c ? { c: H.placing.c } : {}) });
      }
      return;
    }
    if (!hit) return;
    const hero = sc.actors[0];
    if (hit.type === 'actor') return sc.emote(hero);
    if (hit.type === 'item') {
      H.sel = hit.idx === H.sel ? -1 : hit.idx;
      return scrHotel();
    }
    if (hit.type === 'wall') {
      const s = Math.floor(hit.a);
      const k = room.placed.findIndex((o) => A.item(o.id) && A.item(o.id).kind === 'wall' && o.side === hit.side && o.s === s);
      if (k >= 0) {
        H.sel = k === H.sel ? -1 : k;
        return scrHotel();
      }
      return;
    }
    if (hit.type === 'tile') {
      if (H.sel >= 0) {
        H.sel = -1;
        scrHotel();
      }
      if (!H.sc.walkTo(H.sc.actors[0], hit.x, hit.y)) H.sc.emote(H.sc.actors[0], 'zut');
    }
  }

  /* ----- Visite chez le frère ----- */
  function mountVisit() {
    const o = S.profiles[H.visit];
    const oh = A.house.norm(o.house || A.house.newHouse());
    H.vcur = Math.min(H.vcur, oh.rooms.length - 1);
    const room = oh.rooms[H.vcur];
    const b = A.house.blocked(room);
    const [x1, y1] = A.house.spawn(room);
    let x2 = x1,
      y2 = y1;
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [2, 0], [0, 2]]) {
      const nx = x1 + dx,
        ny = y1 + dy;
      if (nx >= 0 && ny >= 0 && nx < A.house.N && ny < A.house.N && !b.has(nx + ',' + ny)) {
        x2 = nx;
        y2 = ny;
        break;
      }
    }
    const host = fresh({ fx: x1, fy: y1, dir: 0, perso: oh.perso, host: true });
    const me = fresh({ fx: x2, fy: y2, dir: 1, perso: HP().perso });
    const sc = (H.sc = A.px.mount($('#room'), A.px.roomDef(room, [me, host]), {
      zoom: () => H.zoom,
      maxH: stageH,
      onHit: (hit) => {
        if (!hit) return;
        if (hit.type === 'actor') return sc.emote(hit.a);
        const t = hit.type === 'tile' ? [hit.x, hit.y] : hit.tile;
        if (t) sc.walkTo(me, t[0], t[1]);
      },
    }));
    if (oh.rooms.length > 1) {
      const nav = document.createElement('div');
      nav.className = 'hrooms';
      nav.innerHTML = oh.rooms.map((r, i) => `<button class="${i === H.vcur ? 'on' : ''}" data-act="vroom" data-arg="${i}">${esc(A.roomType(r.type).name)}</button>`).join('');
      $('.hstage').appendChild(nav);
    }
    setTimeout(() => sc.emote(host, 'coeur', 2200), 300);
  }
  ACT.visit = (id) => {
    H.view = 'visit';
    H.visit = id;
    H.vcur = 0;
    H.tab = null;
    go(scrHotel);
  };
  ACT.vroom = (i) => {
    H.vcur = Number(i);
    scrHotel();
  };

  /* ----- Le hall ----- */
  function hallActors() {
    const p = P(),
      h = HP();
    const pos = H.hallPos[p.id] || (H.hallPos[p.id] = { fx: 5, fy: 5, dir: 0 });
    const me = fresh(Object.assign(pos, { perso: h.perso }));
    const spotsXY = [[8, 5], [2, 8], [9, 6]];
    const others = Object.values(S.profiles)
      .filter((o) => o.id !== p.id)
      .slice(0, 3)
      .map((o, i) => fresh({ fx: spotsXY[i][0], fy: spotsXY[i][1], dir: 1, perso: persoOf(o), other: o.id }));
    return [me, ...others];
  }
  // portraits des enfants sur leurs portes
  const plates = (def) => (sc, ctx) => {
    const k = A.house._k;
    for (const sp of def.spots) {
      if (!sp.owner || !S.profiles[sp.owner]) continue;
      const e = A.avatar.sprite(persoOf(S.profiles[sp.owner]), 0, 0);
      const [x, y] = k.P(...sp.plate);
      ctx.drawImage(e.cv, 5, 6, 20, 20, (Math.round(x) - 10 - sc.ox) * sc.S, (Math.round(y) - 9 - sc.oy) * sc.S, 20 * sc.S, 20 * sc.S);
    }
  };
  function mountHall() {
    const actors = hallActors(),
      me = actors[0];
    const def = A.hotel.hallDef({ actors, owners: owners() });
    const sc = (H.sc = A.px.mount($('#room'), def, {
      zoom: () => H.zoom,
      maxH: stageH,
      overlay: plates(def),
      onHit: (hit) => {
        if (!hit) return;
        if (hit.type === 'actor') {
          if (!hit.a.other) return sc.emote(me);
          const o = hit.a;
          sc.emote(o, 'coeur', 1400);
          return walkNear(o.fx, o.fy, () => setTimeout(() => ACT.visit(o.other), 300));
        }
        if (hit.type === 'prop' && hit.pr.spot === 'desk') return sc.emote(me, 'note');
        if (hit.type === 'wall') {
          const sp = def.spots.find((s) => s.wall && s.wall[0] === hit.side && hit.a >= s.wall[1] && hit.a <= s.wall[2]);
          if (sp) return spot(sp);
          return;
        }
        const t = hit.type === 'tile' ? [hit.x, hit.y] : hit.tile;
        if (t) sc.walkTo(me, t[0], t[1]);
      },
    }));
    function walkNear(x, y, then) {
      for (const [dx, dy] of [[0, 0], [-1, 0], [0, -1], [1, 0], [0, 1], [-1, -1], [1, 1]]) if (sc.walkTo(me, x + dx, y + dy, then)) return;
      then();
    }
    function spot(sp) {
      if (sp.id === 'lift') return walkNear(1, 0, () => setTimeout(() => ACT.htab('pieces'), 150));
      if (sp.id.startsWith('door:')) {
        if (!sp.owner) return walkNear(sp.tile[0], sp.tile[1], () => sc.emote(me, 'zut'));
        return walkNear(sp.tile[0], sp.tile[1], () =>
          setTimeout(() => {
            if (sp.owner === P().id) {
              HP().cur = 0;
              H.view = 'room';
              scrHotel();
            } else ACT.visit(sp.owner);
          }, 200)
        );
      }
    }
  }
  // vignette du hall pour l'accueil des exercices
  function mountHallMini() {
    const el = $('#hallmini');
    if (!el) return;
    const def = A.hotel.hallDef({ actors: hallActors(), owners: owners() });
    A.px.mount(el, def, { maxH: () => (el.closest('.games') ? el.parentNode.clientHeight || 170 : 330), overlay: plates(def) });
  }
  ACT.hotel = () => {
    H.view = 'hall';
    H.tab = null;
    go(scrHotel);
  };
  ACT.house = ACT.hotel;
  /* ===================== Le zoo (3D, chargé seulement quand on l'ouvre) ===================== */
  let zooLoading = null;
  const loadZoo = () =>
    zooLoading ||
    (zooLoading = new Promise((ok, ko) => {
      if (g.ZooGame) return ok();
      const sc = document.createElement('script');
      sc.src = 'js/zoo.js';
      sc.onload = () => ok();
      sc.onerror = () => {
        zooLoading = null;
        ko();
      };
      document.head.appendChild(sc);
    }));
  ACT.zoo = () => go(scrZoo);
  function scrZoo() {
    app.innerHTML = `<div class="zoohost" id="zoohost"><div class="zload0">Ouverture du zoo…</div></div>`;
    loadZoo()
      .then(() => {
        const el = $('#zoohost');
        if (!el) return;
        el.innerHTML = '';
        g.ZooGame.open(el, {
          profile: () => P(),
          who: P().id,
          coins: () => P().coins,
          setCoins: (n) => {
            P().coins = Math.max(0, Math.round(n));
          },
          save,
          exit: () => go(scrHome),
          coinIcon,
          multBadge,
          speak: (t) => P().set.autoRead && A.speak(t),
        });
      })
      .catch(() => {
        app.innerHTML = `${topbar('Le zoo')}<main class="setup"><h1 class="big">Le zoo n’a pas pu se charger</h1><p>Vérifie la connexion internet, puis réessaie.</p><button class="btn" data-act="zoo">Réessayer</button></main>`;
      });
  }
  /* ===================== L'hôtel en 3D (lot 1, chargé seulement quand on l'ouvre) ===================== */
  const THUMB = 'appli-garcons.h3img.';
  const h3Thumb = () => {
    try {
      return localStorage.getItem(THUMB + P().id);
    } catch (e) {
      return null;
    }
  };
  let h3dLoading = null;
  const loadH3D = () =>
    h3dLoading ||
    (h3dLoading = new Promise((ok, ko) => {
      if (g.Hotel3D) return ok();
      const sc = document.createElement('script');
      sc.src = 'js/hotel3d.js';
      sc.onload = () => ok();
      sc.onerror = () => {
        h3dLoading = null;
        ko();
      };
      document.head.appendChild(sc);
    }));
  ACT.h3d = () => go(scrH3D);
  ACT.shop3d = () => {
    const l = Object.entries(P().shops3d || {}), k = l.find(([, s]) => (s.wait || []).length);
    go(scrH3D, k ? 'shop:' + k[0] : 'town:home');
  };
  ACT.town3d = () => go(scrH3D, 'town:home');
  // où l'on va : la maison, la ville, un commerce ou la maison d'un frère (en visite)
  function h3Opts(place) {
    const o = h3Base();
    const [k, id] = String(place || 'home').split(':');
    o.place = place || 'home';
    if (k === 'town') {
      if (!P().flags['vu-town']) (P().flags['vu-town'] = today()), save();
      return Object.assign(o, { town: true, lookAt: String(place).split(':').pop() });
    }
    if (k === 'shop') {
      const s = P().shops3d[id];
      return Object.assign(o, { pro: id, place: id, title: A.shopDef(id).name, shop: () => s, house: () => A.house.norm(s.house), thumb: null });
    }
    if (k === 'visit') {
      const q = S.profiles[id], copy = A.house.norm(JSON.parse(JSON.stringify(q.house3d)));
      copy.perso = H3P().perso;
      return Object.assign(o, { visit: id, place: id, title: 'Chez ' + q.name, house: () => copy, save: () => {}, thumb: null });
    }
    return o;
  }
  const h3Base = () => ({
          house: () => H3P(),
          home: () => H3P(),
          save,
          coins: () => P().coins,
          speak: (t) => P().set.autoRead && A.speak(t),
          api: {
            // ---------- la ville ----------
            place: (k) => h3Opts(k),
            shops: () => P().shops3d || {},
            shop: (id) => (P().shops3d || {})[id],
            shopPrice: () => A.shopNext(P()),
            spec: (id) => A.specStars(P(), id),
            seen: (k) => (P().flags['vu-' + k] ? 1 : 0),
            learn: (id) => (go(scrHome), go(scrMap, id)),
            buyShop: (id) => {
              const p = P(), n = A.shopNext(p);
              if ((p.shops3d || {})[id] || A.specStars(p, A.shopDef(id).spec) < A.DIPLOMA || p.coins < n) return false;
              p.coins -= n;
              p.ledger.push({ d: today(), n: -n, why: 'commerce : ' + A.shopDef(id).name });
              p.shops3d = p.shops3d || {};
              p.shops3d[id] = A.newShop(id);
              save();
              return true;
            },
            // les autres joueurs de la tablette qui ont une maison en 3D
            brothers: () => Object.values(S.profiles).filter((q) => q.id !== P().id && q.house3d && !q.house3d.lot0).slice(0, 4).map((q) => ({ id: q.id, name: q.name, house: q.house3d })),
            duel: (id) => ACT.duel(id),
            // un cadeau : l'objet est payé ici, et attend dans le courrier de l'autre joueur
            gift: (to, id, msg) => {
              const p = P(), q = S.profiles[to], it = A.item(id);
              if (!q || !q.house3d || !it || !(it.price > 0) || p.coins < it.price) return false;
              p.coins -= it.price;
              p.ledger.push({ d: today(), n: -it.price, why: `cadeau pour ${q.name} : ${it.name}` });
              p.flags['vu-gift'] = p.flags['vu-gift'] || today();
              const v = (q.house3d.village = q.house3d.village || { day: '', mail: [], visit: null, friends: {}, shop: null });
              (v.mail = v.mail || []).unshift({ d: today(), read: false, icon: 'gift', from: p.name, t: msg, k: 'gift', id, by: p.id });
              save();
              return true;
            },
            giftOpened: (m) => {
              const q = S.profiles[m.by], v = q && q.house3d && q.house3d.village;
              if (v && v.mail) v.mail.unshift({ d: today(), read: false, icon: 'gift', from: P().name, t: 'J’ai ouvert ton cadeau. Merci !' });
            },
            mayor: () => {
              const p = P(), l = Object.values(p.shops3d || {});
              return [
                { t: 'Ouvrir 3 commerces', n: l.length, m: 3 },
                { t: 'Un commerce à 5 cœurs', n: Math.max(0, ...l.map((x) => A.shopHearts(x.house))), m: 5 },
                { t: 'Servir 100 clients', n: l.reduce((n, x) => n + (x.served || 0), 0), m: 100 },
                { t: 'Gagner 60 étoiles à l’école', n: starTotal(), m: 60 },
              ];
            },
            mayorDone: () => !!P().flags.entrepreneur,
            mayorTake: () => {
              const p = P();
              if (p.flags.entrepreneur) return;
              p.flags.entrepreneur = today();
              H3P().stock.statueville = 1;
              save();
            },
            buy(price, why) {
              const p = P();
              if (p.coins < price) return false;
              p.coins -= price;
              p.ledger.push({ d: today(), n: -price, why });
              save();
              return true;
            },
            // revente d'un objet de l'hôtel 3D (70 % du prix, après confirmation dans l'hôtel)
            sell(n, why) {
              const p = P();
              n = Math.max(0, Math.round(n));
              p.coins += n;
              p.ledger.push({ d: today(), n, why });
              save();
              return true;
            },
            roomCat: (t) => (A.hotel.ROOMCAT && A.hotel.ROOMCAT[t]) || 'tout',
            // étoiles gagnées : certains objets de l'hôtel 3D s'ouvrent avec elles (rien n'est retiré)
            stars: () => starTotal(),
            // séances et exercices terminés (pour les quêtes)
            sess: () => P().nSess || 0,
            // deux maisons possibles : celle d'avant et celle du terrain vague ; aucune n'est jamais effacée
            other: () => !!P().house3dB,
            swap: () => {
              const p = P(), cur = H3P();
              p.house3d = p.house3dB || newLot(cur);
              p.house3dB = cur;
              save();
            },
            // date d'anniversaire entrée par le parent (fête dans la maison)
            birthday: () => P().birth || '',
          },
          coinIcon,
          // photo de l'hôtel pour l'écran d'accueil (à part de la progression)
          thumb: (url) => {
            try {
              if (url && url.length > 2000) localStorage.setItem(THUMB + P().id, url);
            } catch (e) {}
          },
          exit: () => go(scrHome),
        });
  /* ===================== Défi à deux, sur la même tablette ===================== */
  // Cinq questions chacun, chacun à son niveau, une à tour de rôle. Personne ne perd jamais rien.
  let D = null;
  const DUELN = 5;
  const DSUJ = [['mix', 'Un peu de tout'], ['maths', 'Maths'], ['francais', 'Français'], ['culture', 'Culture et sciences'], ['spec', 'Spécialités']];
  const GUEST = (cls) => ({ id: null, name: 'Mon invité', avatar: 'renard', cls, notions: {}, set: P().set });
  ACT.duel = (id) => {
    D = { a: P(), b: (id && S.profiles[id]) || null, suj: 'mix', step: 'set' };
    go(scrDuel);
  };
  // une notion à la portée du joueur : déjà réussie de préférence, sinon de sa classe ou d'avant
  const duelCode = (p) => {
    const subs = D.suj === 'spec' ? SPECS() : SCHOOL().filter((s) => (D.suj === 'mix' ? s.id !== 'anglais' : D.suj === 'culture' ? !['maths', 'francais', 'anglais'].includes(s.id) : s.id === D.suj));
    const stars = (n) => ((p.notions || {})[n.code] || {}).stars || 0, k = A.levelIndex(p.cls);
    const sub = A.pick(subs), won = sub.notions.filter((n) => stars(n) > 0);
    if (won.length && A.chance(0.6)) return A.pick(won).code;
    const l = sub.notions.filter((n) => sub.spec || A.levelIndex(n.level) <= Math.max(0, k - (won.length ? 0 : 1)));
    return A.pick(l.length ? l : sub.notions).code;
  };
  const duelQ = (p) => {
    let q = null;
    for (let i = 0; i < 40; i++) {
      q = A.makeQuestion(duelCode(p), 1, { seen: D.seen });
      if (['qcm', 'num', 'pick', 'multi'].includes(q.form) && !q.listen) break;
      q = null;
    }
    q = q || A.makeQuestion('CU2', 1, { seen: D.seen });
    D.seen.add(q.fp);
    return q;
  };
  const duelScore = () => `<div class="dscore">${[D.a, D.b].map((p, i) => `<div class="${D.step === 'end' ? '' : D.turn === i ? 'on' : ''}">${avatarSVG(p.avatar, 44)}<b>${esc(p.name)}</b><span>${Array.from({ length: DUELN }, (_, k) => `<i class="${D.res[i][k] === undefined ? '' : D.res[i][k] ? 'ok' : 'ko'}"></i>`).join('')}</span></div>`).join('')}</div>`;
  function scrDuel() {
    if (!D) return scrHome();
    const top = topbar('Défi à deux');
    if (D.step === 'set') {
      const others = Object.values(S.profiles).filter((q) => q.id !== P().id);
      app.innerHTML = `${top}<main class="setup duel"><h2>Contre qui ?</h2>
        <div class="whos">${others.map((q) => `<button class="whoc ${D.b === q ? 'on' : ''}" data-act="duelWho" data-arg="${esc(q.id)}">${avatarSVG(q.avatar, 64)}<b>${esc(q.name)}</b></button>`).join('')}</div>
        <p>Quelqu’un qui n’a pas de joueur ici ? Choisis sa classe :</p>
        <div class="dopt">${A.LEVELS.map((l) => `<button class="${D.b && !D.b.id && D.b.cls === l ? 'on' : ''}" data-act="duelGuest" data-arg="${l}">${l}</button>`).join('')}</div>
        <h2>Sur quoi ?</h2><div class="dopt">${DSUJ.map(([k, t]) => `<button class="${D.suj === k ? 'on' : ''}" data-act="duelSuj" data-arg="${k}">${t}</button>`).join('')}</div>
        <p>Cinq questions chacun, chacun à son niveau. Vous vous passez la tablette. Personne ne perd de pièces.</p>
        <button class="btn big" data-act="duelGo" ${D.b ? '' : 'disabled'}>${D.b ? 'Commencer' : 'Choisis d’abord avec qui tu joues'}</button></main>`;
      return;
    }
    const p = D.turn ? D.b : D.a;
    if (D.step === 'pass') {
      app.innerHTML = `${top}<main class="setup duel">${duelScore()}<div class="dpass">${avatarSVG(p.avatar, 110)}<h1 class="big">À toi, ${esc(p.name)} !</h1><p>Question ${D.i + 1} sur ${DUELN}</p><button class="btn big" data-act="duelPlay">Je suis prêt</button></div></main>`;
      return;
    }
    if (D.step === 'play') {
      app.innerHTML = `${top}<main class="quiz duel">${duelScore()}<div id="dq"></div></main>`;
      const q = D.q || (D.q = duelQ(p)), el = $('#dq');
      mountQuestion(el, q, {
        test: true,
        onDone: (r) => {
          D.res[D.turn][D.i] = r.ok;
          A.beep(r.ok ? 'ok' : 'ko');
          const c = el.querySelector('.qcard');
          c.classList.add(r.ok ? 'good' : 'bad');
          el.querySelector('.fb').innerHTML = r.ok ? '<p class="okmsg">Exact ! Un point.</p>' : `<div class="corr"><p><b>La bonne réponse : ${esc(A.answerText(q))}</b></p><p>${esc(q.solution)}</p></div>`;
          if (q.form === 'pick') el.querySelectorAll('[data-t]').forEach((b) => b.classList.toggle('good', q.answer.includes(Number(b.dataset.t))));
          el.querySelector('.qact').innerHTML = '<button class="btn" data-act="duelNext">Continuer</button>';
          app.querySelector('.dscore').outerHTML = duelScore();
        },
      });
      return;
    }
    const [x, y] = D.res.map((r) => r.filter(Boolean).length), w = x === y ? null : x > y ? D.a : D.b;
    app.innerHTML = `${top}<main class="setup duel">${duelScore()}<div class="dpass">${w ? avatarSVG(w.avatar, 110) : ''}<h1 class="big">${w ? `${esc(w.name)} gagne !` : 'Égalité !'}</h1><p class="dnum">${x} à ${y}</p><p>${Math.abs(x - y) <= 1 ? 'C’était très serré. Belle partie à tous les deux !' : 'Belle partie à tous les deux !'}</p>${D.gain ? `<p>${D.gain}</p>` : ''}<button class="btn big" data-act="duelAgain">La revanche</button><button class="btn ghost" data-act="h3d">Ma maison 3D</button><button class="btn ghost" data-act="home">Accueil</button></div></main>`;
  }
  ACT.duelWho = (id) => ((D.b = S.profiles[id]), scrDuel());
  ACT.duelGuest = (l) => ((D.b = GUEST(l)), scrDuel());
  ACT.duelSuj = (k) => ((D.suj = k), scrDuel());
  const duelStart = (first) => {
    Object.assign(D, { step: 'pass', first, turn: first, i: 0, n: 0, q: null, res: [[], []], seen: new Set([...(D.a.seen || []).slice(-800), ...(D.b.seen || []).slice(-800)]), gain: '' });
    scrDuel();
  };
  // celui qui propose le défi laisse l'autre commencer ; à la revanche, on échange
  ACT.duelGo = () => D && D.b && duelStart(1);
  ACT.duelAgain = () => (D ? duelStart(1 - D.first) : go(scrHome));
  ACT.duelPlay = () => D && ((D.step = 'play'), scrDuel());
  ACT.duelNext = () => {
    if (!D) return go(scrHome);
    D.q = null;
    D.n++;
    D.i = Math.floor(D.n / 2);
    D.turn = D.n % 2 ? 1 - D.first : D.first;
    D.step = 'pass';
    if (D.n >= DUELN * 2) {
      D.step = 'end';
      // une petite récompense pour les deux, une fois par jour : 2 pièces par bonne réponse
      const l = [];
      [D.a, D.b].forEach((p, k) => {
        if (!p.id) return;
        p.flags['vu-duel'] = p.flags['vu-duel'] || today();
        p.nDuel = (p.nDuel || 0) + 1;
        const n = 2 * D.res[k].filter(Boolean).length;
        if (n && p.flags.duelJour !== today()) {
          p.flags.duelJour = today();
          p.coins += n;
          p.ledger.push({ d: today(), n, why: 'défi à deux' });
          l.push(`${esc(p.name)} : +${n} ${coinIcon}`);
        }
      });
      D.gain = l.join(' · ');
      save();
    }
    scrDuel();
  };
  /* ===================== L'Île du Phare : le jeu vit dans un cadre (js/ile/), sa sauvegarde dans le profil du joueur ===================== */
  // Le cadre vit à côté de l'appli : on peut le mettre en pause pour faire une leçon, puis le retrouver tel quel.
  ACT.ile = () => go(scrIle);
  // La clairière : un jeu à part, posé par-dessus l'accueil ; il garde seulement ses réglages
  ACT.clairiere = () => {
    if ($('#clairhost')) return;
    const el = document.createElement('div');
    el.className = 'ilehost clair';
    el.id = 'clairhost';
    el.innerHTML = '<div class="zload0">La clairière arrive…</div><iframe src="js/clairiere/index.html" title="La clairière" allow="autoplay; fullscreen"></iframe>';
    g.ClairHost = {
      quitte: () => {
        g.ClairHost = null;
        el.remove();
        document.body.classList.remove('ilon');
      },
    };
    armeRetour();
    document.body.appendChild(el);
    document.body.classList.add('ilon');
    const f = el.querySelector('iframe');
    f.onload = () => f.contentWindow && f.contentWindow.focus();
  };
  let IL = null, // { el, game, school, got }
    ilWas = 0;
  const ilOn = () => !!(IL && IL.school);
  // Barème de l'île : tout se compte en « bonnes réponses ». Une bonne réponse vaut le même prix partout.
  const ilG = () => (ilOn() ? IL.game.gain() : 0);
  const ilLec = () => Math.ceil(ilG() / 2); // une leçon lue rapporte peu : ce sont les réponses qui comptent
  function ilPay(n, why, right = 0) {
    if (!ilOn() || !n || MUET) return 0;
    IL.game.earn(n, right);
    const l = IL.got.find((x) => x[0] === why);
    if (l) l[1] += n;
    else IL.got.push([why, n]);
    return n;
  }
  // une étoile n'est payée qu'une fois, même si elle est perdue puis regagnée
  function ilStars(s) {
    if (!ilOn()) return;
    const n = s.stars - Math.max(ilWas, s.ileS || 0);
    s.ileS = Math.max(s.stars, s.ileS || 0);
    if (n > 0) ilPay(5 * ilG() * n, n > 1 ? `${n} nouvelles étoiles` : 'Nouvelle étoile');
  }
  // pour le toboggan, toutes les notions comptent, du CE2 au CM2 (pas les spécialités)
  const comptePour = (code) => !!A.notion(code) && !isSpec(code);
  // les bonnes réponses déjà données, notion par notion, dans toute l'appli et depuis le début
  const ilReponses = () => { const r = {}; for (const [c, v] of Object.entries(P().stats || {})) if (v.ok > 0 && comptePour(c)) r[c] = v.ok; return r; };
  // venu du hangar, tout est ouvert ; un exercice qui a déjà ses dix bonnes réponses continue, mais ne rapporte plus de pièces
  const tobPlein = (code) => !!(ilOn() && IL.chant && IL.game.chantierPlein && comptePour(code) && IL.game.chantierPlein(code));
  const TOB_FINI = 'Tu as déjà 10 bonnes réponses ici : cette notion ne rapporte plus de pièces.';
  const ilTob = () => (IL.game.chantierInfo && IL.game.chantierInfo() ? `<span>Toboggan : <b>${IL.game.chantierInfo()}</b></span>` : '');
  const ilBar = (fini) => `<div class="ilbar">${fini ? '<span>Cette notion ne rapporte plus de pièces</span>' : `${coinIcon}<span><b>+${ilG()}</b> par bonne réponse</span><span><b>+${5 * ilG()}</b> nouvelle étoile</span>`}${ilTob()}</div>`;
  const ilClose = () => {
    if (IL.voisin) IL.voisin.ferme();
    IL.el.remove();
    IL = null;
    g.IleHost = null;
    document.body.classList.remove('ilon');
  };
  // renvoie true si l'écran demandé est remplacé par le retour dans l'île
  function ileGo(fn) {
    if (IL.school && fn === scrHome) {
      IL.school = false;
      IL.got = [];
      IL.el.classList.remove('off');
      document.body.classList.add('ilon');
      app.innerHTML = '';
      screen = { fn: scrIle, args: [] };
      save();
      IL.el.querySelector('iframe').contentWindow.focus();
      IL.game.back();
      return true;
    }
    if (!(IL.school && [scrMap, scrNotion, scrLesson, scrQuiz, scrResult].includes(fn))) ilClose();
    return false;
  }
  function scrIle() {
    const p = P();
    g.IleHost = {
      name: p.name,
      age: A.levelIndex(p.cls) < 2 ? '6-7' : p.cls,
      test: p.preset === 'test',
      farces: p.set.farces !== false,
      load: () => (p.ile ? JSON.parse(JSON.stringify(p.ile)) : null),
      save: (d) => {
        p.ile = d;
        save();
      },
      exit: () => go(scrHome),
      ready: (game) => IL && (IL.game = game),
      subjects: () =>
        SCHOOL().map((s) => ({ id: s.id, name: s.name, stars: s.notions.reduce((t, n) => t + Math.max(0, NS(n.code).stars || 0), 0), due: s.notions.filter((n) => stateOf(n) === 'review').length })),
      // pour les questions surprises : leçons à réviser, leçons déjà faites (les moins maîtrisées d'abord), leçons ouvertes pas encore vues
      lessons: () => {
        const ns = SCHOOL().flatMap((s) => s.notions),
          is = (n, st) => stateOf(n) === st,
          codes = (l) => l.map((n) => n.code);
        const due = ns.filter((n) => is(n, 'review')).sort((a, b) => (NS(a.code).next < NS(b.code).next ? -1 : 1));
        const vus = ns.filter((n) => NS(n.code).lesson && !is(n, 'review') && !is(n, 'locked'));
        return { due: codes(due), vus: codes(vus.filter((n) => NS(n.code).stars < 3)), forts: codes(vus.filter((n) => NS(n.code).stars >= 3)), neufs: codes(ns.filter((n) => is(n, 'new') && A.levelIndex(n.level) <= clsIdx()).sort(parClasse)) };
      },
      // le chemin des coupes : combien, et la récompense de chacune
      chemin,
      // le livre, onglet « Ce que je sais » : compteur, révisions et étoiles les plus proches, par matière
      savoir: () =>
        SCHOOL().map((s) => {
          const f = (n, a) => ({ c: n.code, t: n.short, e: etoiles(n), a, k: deSaClasse(n) }),
            de = (...st) => s.notions.filter((n) => st.includes(stateOf(n))),
            due = de('review').sort((a, b) => (NS(a.code).next < NS(b.code).next ? -1 : 1)),
            acquis = de('mastered'),
            presque = acquis.filter((n) => etoiles(n) < 3).sort((a, b) => parClasse(a, b) || etoiles(b) - etoiles(a)),
            cours = de('progress').sort(parClasse),
            neufs = de('new').filter((n) => A.levelIndex(n.level) <= clsIdx()).sort((a, b) => A.levelIndex(b.level) - A.levelIndex(a.level)); // d'abord celles de sa classe
          return {
            id: s.id,
            name: s.name,
            ...compte(s),
            due: due.map((n) => ({ ...f(n, 'review'), j: NS(n.code).next })),
            prox: [...presque, ...cours, ...neufs].slice(0, 3).map((n) => f(n, NS(n.code).lesson || etoiles(n) ? 'test' : 'lesson')),
            forts: acquis.filter((n) => etoiles(n) >= 3).map((n) => f(n)),
            presque: presque.map((n) => f(n)),
            cours: cours.map((n) => f(n)),
          };
        }),
      // une question de l'île compte aussi dans le suivi ; trois bonnes réponses de suite sur une notion à réviser valent une révision
      note: (code, ok) => {
        const n = code && A.notion(code);
        if (!n) return;
        const st = (p.stats[code] = p.stats[code] || { ok: 0, ko: 0 });
        ok ? st.ok++ : st.ko++;
        if (stateOf(n) === 'review') {
          const s = NS(code);
          s.ileR = ok ? (s.ileR || 0) + 1 : 0;
          if (s.ileR >= 3) {
            s.ileR = 0;
            reviewResult(code, true);
          }
        }
        save();
      },
      school: (id, code, mode) => {
        IL.school = true;
        IL.chant = mode === 'chantier';
        IL.got = [];
        IL.el.classList.add('off');
        document.body.classList.remove('ilon');
        if (code && ['review', 'test', 'lesson'].includes(mode)) ACT[mode](code);
        else if (code && mode === 'chantier') go(scrNotion, code);
        else go(scrMap, id);
      },
      reponses: ilReponses,
      // le chantier du toboggan : le nom d'une notion et sa matière
      notion: (code) => {
        const n = A.notion(code);
        return n && { t: n.title, m: `${subjOf(code).name} · ${n.lv || n.level}`, s: subjOf(code).id };
      },
    };
    const voisin = LN ? LN.ouvre(p, save) : null;
    g.IleHost.voisin = voisin;
    app.innerHTML = '';
    const el = document.createElement('div');
    el.className = 'ilehost';
    el.id = 'ilehost';
    el.innerHTML = '<div class="zload0">L’île arrive…</div><iframe src="js/ile/index.html" title="L’Île du Phare" allow="autoplay; fullscreen"></iframe>';
    IL = { el, game: null, school: false, got: [], voisin };
    armeRetour();
    document.body.appendChild(el);
    document.body.classList.add('ilon');
    const f = el.querySelector('iframe');
    f.onload = () => f.contentWindow && f.contentWindow.focus();
  }
  function scrH3D(place) {
    app.innerHTML = `<div class="h3host" id="h3host"><div class="zload0">Ouverture…</div></div>`;
    loadH3D()
      .then(() => {
        const el = $('#h3host');
        if (!el) return;
        el.innerHTML = '';
        if (place && H3P().lot0) place = 'home';
        g.Hotel3D.open(el, h3Opts(place));
      })
      .catch(() => {
        app.innerHTML = `${topbar('Ma maison 3D')}<main class="setup"><h1 class="big">La maison en 3D n’a pas pu se charger</h1><p>Vérifie la connexion internet, puis réessaie.</p><button class="btn" data-act="h3d">Réessayer</button></main>`;
      });
  }
  ACT.hgo = (v) => {
    H.view = v;
    H.tab = null;
    scrHotel();
  };
  ACT.hzoom = () => {
    H.zoom = !H.zoom;
    scrHotel();
  };
  ACT.hdesel = () => {
    H.sel = -1;
    scrHotel();
  };
  function commitPlace(obj) {
    const h = HP(),
      room = A.house.room(h);
    if (H.placing.from !== undefined) room.placed[H.placing.from] = obj;
    else {
      room.placed.push(obj);
      h.stock[obj.id]--;
    }
    H.placing = null;
    H.sel = -1;
    save();
    scrHouse();
  }
  ACT.htab = (k) => {
    H.tab = H.tab === k ? null : k;
    if (k === 'meubles' && H.view === 'room' && A.hotel.ROOMCAT && H.cat === 'tout') H.cat = A.hotel.ROOMCAT[RM().type] || 'tout';
    scrHotel();
  };
  ACT.hcat = (k) => {
    H.cat = k;
    scrHouse();
  };
  ACT.buy = (id) => {
    const p = P(),
      it = A.item(id);
    if (p.coins < it.price) return;
    p.coins -= it.price;
    p.ledger.push({ d: today(), n: -it.price, why: 'achat ' + it.name });
    HP().stock[id] = (HP().stock[id] || 0) + 1;
    save();
    if (H.view !== 'room' || (A.roomType(RM().type).out && it.kind === 'wall')) {
      toast(it.name + ' acheté ! Il t’attend dans « Mes objets ».');
      return scrHotel();
    }
    toast(it.name + ' acheté ! Choisis où le poser.');
    ACT.place(id);
  };
  ACT.place = (id) => {
    if (H.view !== 'room') return;
    H.placing = { id, r: 0 };
    H.sel = -1;
    H.tab = null;
    scrHotel();
  };
  ACT.hrot = () => {
    H.placing.r = H.placing.r ? 0 : 1;
    toast(H.placing.r ? 'Tourné' : 'Sens normal');
  };
  ACT.hcancel = () => {
    H.placing = null;
    scrHouse();
  };
  ACT.hturn = () => {
    const room = RM(),
      o = room.placed[H.sel];
    const r = o.r ? 0 : 1;
    if (A.house.canPlace(room, o.id, o.x, o.y, r, H.sel)) {
      o.r = r;
      save();
      scrHouse();
    } else toast('Pas assez de place pour le tourner');
  };
  ACT.hcolor = () => {
    const o = RM().placed[H.sel],
      it = A.item(o.id);
    const cs = it.colors;
    o.c = cs[(cs.indexOf(o.c || it.color) + 1) % cs.length];
    save();
    scrHouse();
  };
  ACT.hmove = () => {
    const o = RM().placed[H.sel];
    H.placing = { id: o.id, r: o.r || 0, from: H.sel, c: o.c };
    H.sel = -1;
    scrHouse();
  };
  ACT.hstore = () => {
    const h = HP(),
      room = A.house.room(h),
      o = room.placed[H.sel];
    room.placed.splice(H.sel, 1);
    h.stock[o.id] = (h.stock[o.id] || 0) + 1;
    H.sel = -1;
    save();
    scrHouse();
  };
  ACT.hroom = (i) => {
    HP().cur = Number(i);
    H.view = 'room';
    H.tab = null;
    H.sel = -1;
    H.placing = null;
    save();
    scrHouse();
  };
  ACT.buyroom = (type) => {
    const p = P(),
      h = HP(),
      rt = A.roomType(type);
    if (p.coins < rt.price || h.rooms.some((r) => r.type === type)) return;
    p.coins -= rt.price;
    p.ledger.push({ d: today(), n: -rt.price, why: 'nouvelle pièce : ' + rt.name });
    h.rooms.push({ type, placed: [], wall: rt.wall, floor: rt.floor });
    if (!h.walls.includes(rt.wall)) h.walls.push(rt.wall);
    if (!h.floors.includes(rt.floor)) h.floors.push(rt.floor);
    h.cur = h.rooms.length - 1;
    H.view = 'room';
    H.tab = 'meubles';
    H.cat = (A.hotel.ROOMCAT && A.hotel.ROOMCAT[rt.type]) || 'tout';
    save();
    toast(rt.name + ' débloqué !');
    scrHouse();
  };
  const buyLook = (list, key, owned, id) => {
    const p = P(),
      h = HP(),
      it = list.find((x) => x.id === id);
    if (p.coins < it.price) return;
    p.coins -= it.price;
    p.ledger.push({ d: today(), n: -it.price, why: 'achat ' + it.name });
    h[owned].push(id);
    A.house.room(h)[key] = id;
    save();
    scrHouse();
  };
  ACT.buywall = (id) => buyLook(A.WALLS, 'wall', 'walls', id);
  ACT.buyfloor = (id) => buyLook(A.FLOORS, 'floor', 'floors', id);
  ACT.wall = (id) => {
    RM().wall = id;
    save();
    scrHouse();
  };
  ACT.floor = (id) => {
    RM().floor = id;
    save();
    scrHouse();
  };
  ACT.perso = (arg) => {
    const [k, v] = arg.split(',');
    const pe = HP().perso;
    pe[k] = ['style', 'hat', 'top', 'bottom'].includes(k) ? v : Number(v);
    save();
    scrHouse();
  };
  const buyWear = (list, owned, key) => (id) => {
    const p = P(),
      h = HP(),
      x = list.find((y) => y.id === id);
    if (!x || p.coins < x.price || h[owned].includes(id)) return;
    p.coins -= x.price;
    p.ledger.push({ d: today(), n: -x.price, why: 'achat ' + x.name });
    h[owned].push(id);
    h.perso[key] = id;
    save();
    toast(x.name + ' acheté !');
    scrHotel();
  };
  ACT.buytop = buyWear(A.avatar.WARDROBE.tops, 'tops', 'top');
  ACT.buybot = buyWear(A.avatar.WARDROBE.bottoms, 'bottoms', 'bottom');
  ACT.buyhat = (id) => {
    const p = P(),
      h = HP(),
      x = A.PERSO.hats.find((y) => y.id === id);
    if (p.coins < x.price || h.hats.includes(id)) return;
    p.coins -= x.price;
    p.ledger.push({ d: today(), n: -x.price, why: 'achat ' + x.name });
    h.hats.push(id);
    h.perso.hat = id;
    save();
    toast(x.name + ' acheté !');
    scrHouse();
  };

  /* ===================== Tableau de bord ===================== */
  function levelInfo(sub) {
    const p = P();
    const byLevel = A.LEVELS.map((l) => {
      const ns = sub.notions.filter((n) => n.level === l);
      const ok = ns.filter((n) => NS(n.code).stars >= 1).length;
      return { l, total: ns.length, ok, frac: ns.length ? ok / ns.length : null };
    }).filter((x) => x.total);
    let reached = null;
    for (const x of byLevel) {
      if (x.frac >= 0.8) reached = x;
      else break;
    }
    const nextL = byLevel.find((x) => x.frac < 0.8);
    return { byLevel, reached, nextL };
  }
  ACT.dash = (id) => go(scrDash, id || CUR);
  function scrDash(id) {
    const p = P();
    const sub = A.subject(id || CUR);
    CUR = sub.id;
    const codes = new Set(sub.notions.map((n) => n.code));
    const li = levelInfo(sub);
    const head = li.reached ? `Niveau ${li.reached.l}${li.nextL ? `, ${Math.round(li.nextL.frac * 100)} % du ${li.nextL.l}` : ''}` : `En route vers le ${li.nextL.l} : ${Math.round(li.nextL.frac * 100)} %`;
    const gauge = li.nextL ? li.nextL.frac : 1;
    const doms = sub.domains.filter((d) => sub.notions.some((n) => n.domain === d.id));
    // courbe : étoiles cumulées par semaine
    const start = p.created;
    const weeks = Math.max(1, Math.floor(daysBetween(start, today()) / 7) + 1);
    const pts = [];
    let cum = 0;
    for (let w = 0; w < weeks; w++) {
      const end = addDays(start, w * 7 + 6);
      cum = p.starLog.filter((e) => e.d <= end && codes.has(e.c)).reduce((s, e) => s + e.n, 0);
      pts.push(cum);
    }
    const st = streakInfo();
    const bestTest = Object.entries(p.notions)
      .filter(([c]) => codes.has(c))
      .reduce((b, [c, s]) => (s.best > (b ? b.v : -1) ? { c, v: s.best } : b), null);
    const adv = sub.notions.filter((n) => NS(n.code).stars >= 1).sort((a, b) => A.levelIndex(b.level) - A.levelIndex(a.level) || NS(b.code).stars - NS(a.code).stars)[0];
    const next = sub.notions.filter((n) => ['new', 'progress', 'review'].includes(stateOf(n)) || (stateOf(n) === 'mastered' && NS(n.code).stars < 3)).sort((a, b) => ({ review: 0, progress: 1, new: 2, mastered: 3 }[stateOf(a)] - { review: 0, progress: 1, new: 2, mastered: 3 }[stateOf(b)]) || (sub.spec ? 0 : parClasse(a, b))).slice(0, 3);
    const tabs = ACTIVE().length > 1 ? `<div class="tabs">${ACTIVE().map((s) => `<button class="${s.id === sub.id ? 'on' : ''}" data-act="dash" data-arg="${s.id}">${esc(s.name)}</button>`).join('')}</div>` : '';
    app.innerHTML = `${topbar('Mes progrès')}<main class="dash">${tabs}
      <section class="lvl"><div><span class="tag">Niveau ${esc(sub.name.toLowerCase())}</span><h1 class="big">${esc(head)}</h1><div class="gauge"><i style="width:${Math.round(gauge * 100)}%"></i></div>
      <p class="small">${li.byLevel.map((x) => `${x.l} : ${x.ok} notion${x.ok > 1 ? 's' : ''} sur ${x.total}`).join(' · ')} (pour l’instant : ${sub.notions.length} notions ouvertes, d’autres arrivent)</p></div></section>
      <section class="grid2">
        <div class="panel"><h2>Par domaine</h2>${doms
          .map((d) => {
            const ns = sub.notions.filter((n) => n.domain === d.id);
            const ok = ns.filter((n) => NS(n.code).stars >= 1).length;
            const stc = ns.reduce((s, n) => s + NS(n.code).stars, 0);
            return `<div class="drow" style="--dc:var(${d.color})"><b>${d.name}</b><div class="dbar"><i style="width:${(ok / ns.length) * 100}%"></i></div><span>${ok}/${ns.length} · ${stc} ★ sur ${ns.length * 3}</span></div>`;
          })
          .join('')}</div>
        <div class="panel"><h2>Mes étoiles, semaine après semaine</h2><svg id="curve" class="curve" role="img" aria-label="Étoiles cumulées par semaine"></svg></div>
      </section>
      <section class="grid3">
        <div class="panel rec"><span>Meilleure série</span><b>${st.best} jour${st.best > 1 ? 's' : ''}</b></div>
        <div class="panel rec"><span>Meilleur test</span><b>${bestTest && bestTest.v ? bestTest.v + ' %' : '—'}</b><small>${bestTest && bestTest.v ? esc(A.notion(bestTest.c).short) : ''}</small></div>
        <div class="panel rec"><span>Notion la plus avancée</span><b>${adv ? esc(adv.short) : '—'}</b><small>${adv ? adv.level : ''}</small></div>
      </section>
      <section class="panel"><h2>Prochaine étape</h2><div class="nexts">${next.length ? next.map((n) => `<button class="cell ${stateOf(n)}" data-act="notion" data-arg="${n.code}"><span class="tag">${STATE_LABEL[stateOf(n)]}</span><b>${esc(n.short)}</b>${stars(NS(n.code).stars)}</button>`).join('') : '<p>Tout est à 3 étoiles. Bravo !</p>'}</div></section>
    </main>`;
    const svg = $('#curve');
    const draw = () => {
      const W = svg.clientWidth || 300,
        Ht = 160,
        pad = 26;
      const max = Math.max(...pts, sub.notions.length * 3);
      const x = (i) => pad + (pts.length === 1 ? (W - pad * 2) / 2 : (i * (W - pad * 2)) / (pts.length - 1));
      const y = (v) => Ht - pad - (v / max) * (Ht - pad * 2);
      svg.setAttribute('viewBox', `0 0 ${W} ${Ht}`);
      const line = pts.map((v, i) => `${x(i)},${y(v)}`).join(' ');
      svg.innerHTML = `<line x1="${pad}" y1="${Ht - pad}" x2="${W - pad}" y2="${Ht - pad}" stroke="var(--line)" stroke-width="2"/>
        ${pts.length > 1 ? `<polyline points="${line}" fill="none" stroke="var(--teal)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>` : ''}
        ${pts.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="5" fill="var(--teal)"/>`).join('')}
        <text x="${x(pts.length - 1)}" y="${y(pts[pts.length - 1]) - 12}" text-anchor="${pts.length > 1 ? 'end' : 'middle'}" font-size="15" font-weight="700" fill="currentColor">${pts[pts.length - 1]} ★</text>
        <text x="${pad}" y="${Ht - 6}" font-size="12" fill="currentColor" opacity=".7">Semaine 1</text>
        ${pts.length > 1 ? `<text x="${W - pad}" y="${Ht - 6}" font-size="12" text-anchor="end" fill="currentColor" opacity=".7">Semaine ${pts.length}</text>` : ''}`;
    };
    const ro = new ResizeObserver(draw);
    ro.observe(svg);
  }

  /* ===================== Vue parent ===================== */
  let gate = '';
  function scrGate() {
    app.innerHTML = `${topbar('Espace parents')}<main class="gate"><p class="lead">Code parent</p><div class="pin">${[0, 1, 2, 3].map((i) => `<i class="${i < gate.length ? 'on' : ''}"></i>`).join('')}</div>
      <div class="pad small4">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => `<button data-act="pin" data-arg="${d}">${d}</button>`).join('')}<button data-act="pin" data-arg="del">⌫</button><button data-act="pin" data-arg="0">0</button><span></span></div></main>`;
  }
  ACT.pin = (d) => {
    if (d === 'del') gate = gate.slice(0, -1);
    else gate += d;
    if (gate.length === 4) {
      if (gate === S.code) {
        gate = '';
        return go(lienCode ? scrLien : scrParent);
      }
      gate = '';
      toast('Code incorrect');
    }
    scrGate();
  };
  const plur = (n, t) => `${n} ${t}${n > 1 ? 's' : ''}`;
  // toutes les notions d'une matière : celles commencées, puis les autres repliées
  function notionsHTML(sub) {
    const row = (n) => {
      const s = NS(n.code);
      return `<tr><td>${esc(n.short)}</td><td>${s.stars}</td><td>${s.passes} / ${s.tests - s.passes}</td><td>${TIER[s.tier]}</td><td>${s.next && s.stars ? A.frDate(s.next) : '—'}</td></tr>`;
    };
    const head = '<table class="stack"><thead><tr><th>Notion</th><th>Étoiles</th><th>Tests réussis / ratés</th><th>Palier</th><th>Révision</th></tr></thead><tbody>';
    const started = sub.notions.filter((n) => { const s = NS(n.code); return s.stars || s.tests || s.series || s.lesson; });
    const rest = sub.notions.filter((n) => !started.includes(n));
    return `${started.length ? head + started.map(row).join('') + '</tbody></table>' : '<p class="small">Aucune notion commencée pour l’instant.</p>'}${rest.length ? `<details><summary>${rest.length} notion${rest.length > 1 ? 's' : ''} pas encore commencée${rest.length > 1 ? 's' : ''}</summary>${head}${rest.map(row).join('')}</tbody></table></details>` : ''}`;
  }
  // le tableau de bord : étoiles gagnées sur étoiles possibles, à réviser, ce qui bloque, matière par matière
  function bilanHTML() {
    const L = SCHOOL().map((sub) => ({ sub, ...compte(sub), due: sub.notions.filter((n) => stateOf(n) === 'review').length, ko: sub.notions.filter(bloque) }));
    const T = L.reduce((t, x) => ({ s: t.s + x.s, m: t.m + x.m, plus: t.plus + x.plus, due: t.due + x.due, ko: t.ko.concat(x.ko.map((n) => [x.sub, n])) }), { s: 0, m: 0, plus: 0, due: 0, ko: [] });
    const err = (c) => Object.values(P().errors).filter((e) => e.code === c).sort((a, b) => b.n - a.n)[0];
    const C = chemin(), re = PAR_COUPE * (C.n + 1) - C.e;
    return `<section class="btiles"><div class="tc"><b>${C.n}<small> / ${C.max}</small></b><span><span class="coupe ci">${COUPE}</span> ${C.n > 1 ? 'coupes' : 'coupe'}</span></div><div class="${T.due ? 'or' : ''}"><b>${T.due}</b><span>${T.due > 1 ? 'notions' : 'notion'} à réviser</span></div><div class="${T.ko.length ? 'ko' : ''}"><b>${T.ko.length}</b><span>${T.ko.length > 1 ? 'notions qui bloquent' : 'notion qui bloque'}</span></div></section>
      <section class="panel bilan"><h2>Étoiles de ${C.cls} par matière</h2><div class="bl bh" aria-hidden="true"><span>Matière</span><span></span><span>Étoiles</span><span>À réviser</span><span>Bloque</span></div>
      ${L.map((x) => `<details><summary class="bl"><b>${esc(x.sub.name)}</b><i class="bb"><u style="width:${x.m ? (x.s / x.m) * 100 : 0}%"></u></i><span class="bn"><b>${x.s}</b> / ${x.m}</span><span>${x.due ? `<em class="or" aria-label="${x.due} à réviser">${x.due}</em>` : '–'}</span><span>${x.ko.length ? `<em class="ko" aria-label="${x.ko.length} qui bloque">${x.ko.length}</em>` : '–'}</span></summary>${x.plus ? `<p class="small">Et ${plur(x.plus, 'étoile')} d’une autre classe.</p>` : ''}${notionsHTML(x.sub)}</details>`).join('')}
      <p class="small">Touchez une matière pour voir ses notions. ${PAR_COUPE} étoiles de ${C.cls} donnent une coupe et une récompense sur l’île : ${C.n >= C.max ? 'toutes les coupes sont gagnées.' : `${plur(C.e, 'étoile')} en tout, encore ${re} pour la prochaine coupe (${objetPour(C.n + 1) ? 'un objet à choisir' : OR_COUPE + ' pièces'}).`}${T.plus ? ` ${plur(T.plus, 'étoile')} d’une autre classe rapporte${T.plus > 1 ? 'nt' : ''} des pièces, mais ne compte${T.plus > 1 ? 'nt' : ''} pas pour les coupes.` : ''}</p></section>
      ${T.ko.length ? `<section class="panel"><h2>Ce qui bloque</h2><ul class="errs">${T.ko.slice(0, 8).map(([sub, n]) => { const e = err(n.code), s = NS(n.code), k = s.tests - s.passes; return `<li><b>${esc(n.short)}</b> (${esc(sub.name)}) : ${plur(k, 'test')} raté${k > 1 ? 's' : ''}${e ? `. Erreur fréquente : ${esc(e.msg)}` : ''}</li>`; }).join('')}</ul></section>` : ''}`;
  }
  // les bonnes réponses de tous les joueurs de cette tablette, depuis le début (du premier coup) ; à droite, ce qui compte pour le toboggan de l'île
  function bonnesHTML() {
    const l = Object.values(S.profiles).map((q) => {
      let ok = 0, n = 0, tob = 0;
      for (const [c, v] of Object.entries(q.stats || {})) {
        ok += v.ok || 0;
        n += (v.ok || 0) + (v.ko || 0);
        if (A.notion(c) && !isSpec(c)) tob += Math.min(10, v.ok || 0);
      }
      return { q, ok, n, tob };
    });
    const f = (n) => n.toLocaleString('fr-FR');
    return `<section class="panel" id="bonnes"><h2>Bonnes réponses</h2><table class="stack"><thead><tr><th>Joueur</th><th>Bonnes réponses</th><th>Questions faites</th><th>Pour le toboggan</th></tr></thead><tbody>${l.map((x) => `<tr><td>${esc(x.q.name)}</td><td><b>${f(x.ok)}</b></td><td>${f(x.n)}</td><td>${f(Math.min(400, x.tob))} / 400</td></tr>`).join('')}</tbody></table><p class="small">Réponses justes du premier coup, dans toute l’appli et depuis le début. Pour le toboggan de l’île, chaque notion compte 10 fois au plus.</p></section>`;
  }
  const fmtMin = (s) => (s < 60 ? `${Math.round(s)} s` : `${Math.round(s / 60)} min`);
  function scrParent() {
    const p = P();
    const days = Array.from({ length: 7 }, (_, i) => addDays(today(), i - 6));
    const maxD = Math.max(60, ...days.map((d) => p.days[d] || 0));
    const errs = Object.values(p.errors).filter((e) => A.notion(e.code)).sort((a, b) => b.n - a.n).slice(0, 6);
    const odd = ALLN().filter((n) => {
      const st = p.stats[n.code];
      return st && st.ok + st.ko >= 15 && st.ko / (st.ok + st.ko) > 0.5;
    });
    app.innerHTML = `${topbar('Espace parents')}<main class="parent">
      ${bonnesHTML()}
      ${bilanHTML()}
      <section class="panel"><h2>Temps passé (7 derniers jours)</h2><div class="days">${days.map((d) => `<div class="dcol"><i style="height:${((p.days[d] || 0) / maxD) * 100}%"></i><span>${fmtMin(p.days[d] || 0)}</span><small>${A.parseDay(d).toLocaleDateString('fr-FR', { weekday: 'short' })}</small></div>`).join('')}</div></section>
      <details class="panel bspe"><summary>Spécialités : cuisine, mécanique, bricolage, finance</summary>${SPECS().map((sub) => `<h3>${esc(sub.name)}</h3>${notionsHTML(sub)}`).join('')}</details>
      <section class="grid2">
        <div class="panel"><h2>Erreurs les plus fréquentes</h2>${errs.length ? `<ul class="errs">${errs.map((e) => `<li><b>${e.n} ×</b> ${esc(A.notion(e.code).short)} : ${esc(e.msg)}</li>`).join('')}</ul>` : '<p class="small">Aucune erreur typique repérée pour l’instant.</p>'}</div>
        <div class="panel"><h2>À surveiller</h2>${odd.length ? `<p>Taux d’erreur anormal (plus de 50 %) : <b>${odd.map((n) => esc(n.short)).join(', ')}</b>. À signaler pour corriger les questions.</p>` : '<p class="small">Rien d’anormal pour l’instant.</p>'}</div>
      </section>
      <section class="panel"><h2>Réglages de ${esc(p.name)}</h2><div class="form">
        <label>Prénom<input id="s-name" value="${esc(p.name)}" maxlength="16"></label>
        <label>Classe<select id="s-cls">${A.LEVELS.map((l) => `<option ${p.cls === l ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label>Durée de la séance du jour<select id="s-seance">${[3, 5, 8, 10].map((m) => `<option value="${m}" ${p.set.seance === m ? 'selected' : ''}>${m} minutes</option>`).join('')}</select></label>
        <label>Lecture des consignes<select id="s-read"><option value="1" ${p.set.autoRead ? 'selected' : ''}>Automatique</option><option value="0" ${!p.set.autoRead ? 'selected' : ''}>Sur demande (bouton haut-parleur)</option></select></label>
        <label>Questions Défi<select id="s-defi">${[[0.1, 'Occasionnelles'], [0.3, 'Fréquentes'], [0, 'Aucune']].map(([v, l]) => `<option value="${v}" ${p.set.defi === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label>Retours après une réponse<select id="s-fx"><option value="anime" ${p.set.fx === 'anime' ? 'selected' : ''}>Animés et sonores</option><option value="sobre" ${p.set.fx === 'sobre' ? 'selected' : ''}>Sobres</option></select></label>
        <label>Barème des pièces<select id="s-coin">${[0.5, 0.75, 1, 1.5, 2].map((v) => `<option value="${v}" ${p.set.coinScale === v ? 'selected' : ''}>× ${String(v).replace('.', ',')}</option>`).join('')}</select></label>
        <label>Anniversaire (pour la fête dans la maison 3D)<input id="s-birth" type="date" value="${esc(p.birth || '')}"></label>
        <label>Code parent (4 chiffres)<input id="s-code" inputmode="numeric" maxlength="4" value="${esc(S.code)}"></label>
      </div><button class="btn" data-act="psave">Enregistrer les réglages</button></section>
      ${lienPanneau(p)}
      <section class="panel"><h2>Sauvegarde</h2>
        <p>Les progrès sont gardés sur cette tablette.${db ? ` Sauvegarde dans votre compte : <b id="cloudst">${esc(cloudState)}</b>` : ' Pensez à télécharger de temps en temps un fichier de sauvegarde : il permet de tout retrouver si la tablette est réinitialisée ou changée.'}</p>
        <div class="rbtns">${db ? '<button class="btn" data-act="cloudnow">Sauvegarder maintenant</button>' : ''}<button class="btn" data-act="exportf">Télécharger la sauvegarde (tous les joueurs)</button><button class="btn ghost" data-act="importf">Restaurer depuis un fichier</button><button class="btn ghost" data-act="exportc">Copier la sauvegarde (texte)</button></div>
        <input type="file" id="impf" accept=".json,application/json" hidden>
        <details><summary>Importer une sauvegarde copiée</summary><textarea id="imp" rows="4" placeholder="Collez ici le texte de sauvegarde"></textarea><button class="btn sm" data-act="importc">Importer</button></details>
      </section>
      <section class="panel"><h2>Cette tablette</h2>
        <p>Profil actif : <b>${esc(p.name)}</b> (${presetLabel(p.preset)}).</p>
        <div class="rbtns"><button class="btn ghost" data-act="who">Changer de joueur</button>
        <button class="btn ghost danger" data-act="reset">Remettre ce profil à zéro</button></div>
        <div id="confirm"></div>
      </section>
    </main>`;
    // un code affiché puis oublié : l'autre tablette est-elle arrivée entre-temps ?
    if (LN && ((p.liens || []).some((l) => l.fin) || (p.coupes || []).length)) {
      const n = (p.liens || []).filter((l) => l.lui).length;
      LN.menage(p)
        .catch(() => {})
        .then(() => {
          save();
          if (screen.fn === scrParent && (p.liens || []).filter((l) => l.lui).length > n) $('#lien').outerHTML = lienPanneau(p);
        });
    }
  }
  ACT.psave = () => {
    const p = P();
    p.name = $('#s-name').value.trim() || p.name;
    p.cls = $('#s-cls').value;
    p.set.seance = Number($('#s-seance').value);
    p.set.autoRead = $('#s-read').value === '1';
    p.set.defi = Number($('#s-defi').value);
    p.set.fx = $('#s-fx').value;
    p.set.coinScale = Number($('#s-coin').value);
    const bd = $('#s-birth') && $('#s-birth').value;
    if (bd && /^\d{4}-\d{2}-\d{2}$/.test(bd)) p.birth = bd;
    else if ($('#s-birth') && !bd) delete p.birth;
    const c = $('#s-code').value.trim();
    if (/^\d{4}$/.test(c)) S.code = c;
    else toast('Le code doit avoir 4 chiffres');
    save();
    toast('Réglages enregistrés');
    scrParent();
  };
  /* ---------- jouer à deux : relier deux tablettes (voir lien.js) ---------- */
  const LN = g.Lien && g.Lien.on ? g.Lien : null;
  let lienCode = LN ? LN.codeDans(location.hash) : null, // arrivé en scannant le QR avec l'appareil photo
    lienVeille = null,
    lienStop = null;
  const lienArret = () => {
    clearInterval(lienVeille);
    if (lienStop) lienStop();
    lienStop = null;
  };
  const lienDit = (e) =>
    toast({ code: 'Ce code n’est plus valable. Affichez-en un nouveau sur l’autre tablette.', soi: 'C’est le code de ce joueur. Scannez-le avec l’autre tablette.', reseau: 'Pas de connexion internet. Réessayez dans un instant.' }[e.message] || 'La liaison n’a pas marché. Réessayez.');
  function lienPanneau(p) {
    if (!LN) return '';
    const l = (p.liens || []).filter((x) => x.lui || x.coupe);
    return `<section class="panel" id="lien"><h2>Jouer ensemble</h2>
      ${l.length ? `<ul class="liens">${l.map((x) => `<li><span><b>${esc(x.lui || 'Ce joueur')}</b>${x.coupe ? 'Le lien a été coupé depuis l’autre tablette.' : `Relié. ${esc(p.name)} s’y appelle « ${esc(p.pseudo || x.n)} ».`}</span><button class="btn sm ghost danger" data-act="lcoupe" data-arg="${x.k}">${x.coupe ? 'Retirer' : 'Couper le lien'}</button></li>`).join('')}</ul>` : `<p>Reliez ${esc(p.name)} à un autre joueur, sur une autre tablette ou un téléphone. Chacun verra la maison de l’autre sur l’île, pourra la visiter et y laisser un mot ou un cadeau.</p>`}
      ${LN.actifs(p).length >= LN.MAX ? `<p>${LN.MAX} joueurs reliés, c’est le maximum.</p>` : `<button class="btn" data-act="lien">Relier un ${l.some((x) => !x.coupe) ? 'autre ' : ''}joueur</button>`}
      ${l.some((x) => !x.coupe) ? '<p class="small">Pour jouer à trois, reliez chaque joueur aux deux autres, un QR code à la fois.</p>' : ''}
      ${l.length ? `<h3>Farces entre voisins</h3><p>${p.set.farces === false ? `${esc(p.name)} ne reçoit pas de farces et n’en fait pas.` : `Les voisins peuvent jouer des tours à ${esc(p.name)} : crottes de chien, tag à dessins, nains de jardin, faux cadeau… Rien n’est abîmé et tout se nettoie en moins d’une minute.`}</p><button class="btn sm ghost" data-act="lfarces">${p.set.farces === false ? 'Autoriser les farces' : 'Pas de farces'}</button>` : ''}
      <p class="small">Partagés en ligne : un pseudo, l’allure du personnage, la maison, les mots tout prêts et les cadeaux. Jamais le prénom, ni les résultats.</p></section>`;
  }
  const pseudoDe = (p) => p.pseudo || '';
  const lienChamp = (p) => `<label class="fld">Pseudo de ${esc(p.name)}, visible par l’autre joueur<input id="lps" maxlength="14" value="${esc(pseudoDe(p))}" autocomplete="off" placeholder="Capitaine Zip"></label>`;
  function lienPseudo() {
    const p = P(),
      v = $('#lps').value.trim();
    const nu = (t) => t.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '');
    if (v.length < 2) toast('Choisissez d’abord un pseudo');
    else if (nu(p.name).length > 1 && nu(v).includes(nu(p.name))) toast('Prenez un pseudo sans le prénom');
    else return (p.pseudo = v);
    $('#lps').focus();
    return null;
  }
  function scrLien() {
    lienArret();
    const p = P();
    app.innerHTML = `${topbar('Relier un joueur', 'lretour')}<main class="lienp">
      <section class="panel">${lienChamp(p)}</section>
      ${lienCode ? `<section class="panel"><h2>Code reçu</h2><p>Le code de l’autre appareil est prêt.</p><button class="btn big" data-act="lcode" data-arg="${lienCode}">Relier ${esc(p.name)}</button></section>` : `<div class="grid2">
        <section class="panel"><h2>Premier appareil</h2><p>Il affiche un QR code.</p><button class="btn" data-act="lqr">Afficher le QR code</button></section>
        <section class="panel"><h2>Deuxième appareil</h2><p>Il scanne le QR code du premier.</p><button class="btn" data-act="lscan">Scanner le QR code</button>
        <label class="fld">Ou tapez le code affiché à côté du QR<input id="lcd" maxlength="9" autocapitalize="characters" autocomplete="off" placeholder="ABCD 2345"></label><button class="btn ghost sm" data-act="lcode">Valider le code</button></section></div>`}
    </main>`;
  }
  ACT.lien = () => go(scrLien);
  ACT.lretour = () => {
    lienArret();
    lienCode = null;
    go(scrParent);
  };
  ACT.lfarces = () => {
    const p = P();
    p.set.farces = p.set.farces === false;
    save();
    $('#lien').outerHTML = lienPanneau(p);
    toast(p.set.farces ? 'Farces autorisées' : `Pas de farces pour ${p.name}`);
  };
  ACT.lcoupe = (k, b) => {
    const p = P(),
      l = p.liens.find((x) => x.k === k);
    if (!l.coupe && !b.dataset.sur) {
      b.dataset.sur = 1;
      b.textContent = 'Oui, couper le lien';
      return;
    }
    LN.couper(p, k)
      .catch(() => toast('Le lien sera effacé en ligne au retour de la connexion'))
      .then(save);
    save();
    scrParent();
    toast(l.coupe ? 'Lien retiré' : 'Lien coupé');
  };
  const lienFait = (l) => {
    lienArret();
    lienCode = null;
    save();
    confetti();
    app.innerHTML = `${topbar('Relier un joueur', 'lretour')}<main class="lienp"><section class="panel lienok"><h2>C’est relié !</h2><p>${esc(P().name)} joue maintenant avec <b>${esc(l.lui)}</b>. La maison de ${esc(l.lui)} apparaîtra au bout du pont, à la prochaine ouverture de l’île.</p><button class="btn" data-act="lretour">Terminer</button></section></main>`;
  };
  ACT.lqr = async (_, b) => {
    const n = lienPseudo();
    if (!n) return;
    b.disabled = true;
    try {
      const p = P(),
        c = await LN.creer(p, n),
        svg = await LN.qr(c.code),
        l = p.liens.find((x) => x.k === c.k);
      save();
      if (screen.fn !== scrLien) return;
      app.innerHTML = `${topbar('Relier un joueur', 'lretour')}<main class="lienp"><section class="panel lienqr"><div class="qr">${svg}</div><div><h2>À scanner avec l’autre appareil</h2><ol><li>Sur l’autre appareil, ouvrez l’Espace parents du joueur.</li><li>Touchez « Relier un joueur », puis « Scanner le QR code ».</li></ol><p>Ou tapez ce code :</p><p class="lcode">${c.code.slice(0, 4)} ${c.code.slice(4)}</p><p class="small">Valable 10 minutes, une seule fois. Gardez cet écran ouvert.</p></div></section></main>`;
      lienVeille = setInterval(async () => {
        if (screen.fn !== scrLien || !$('.lienqr')) return lienArret();
        if (await LN.arrive(l).catch(() => null)) if ($('.lienqr')) lienFait(l);
      }, 2500);
    } catch (e) {
      lienDit(e);
      b.disabled = false;
    }
  };
  ACT.lcode = async (arg, b) => {
    const n = lienPseudo();
    if (!n) return;
    b.disabled = true;
    try {
      const v = await LN.regarde(arg || $('#lcd').value);
      await LN.rejoindre(P(), v, n);
      lienFait(v);
    } catch (e) {
      if (e.message === 'code') lienCode = null;
      lienDit(e);
      if (arg && !lienCode) scrLien();
      b.disabled = false;
    }
  };
  ACT.lscan = async () => {
    const n = lienPseudo();
    if (!n) return;
    save();
    app.innerHTML = `${topbar('Scanner le QR code', 'lien')}<main class="lienp"><section class="panel lienqr"><video class="lcam" playsinline muted></video><div><h2>Visez le QR code</h2><p>Placez-le bien en face, à une vingtaine de centimètres.</p><button class="btn ghost" data-act="lien">Taper le code à la place</button></div></section></main>`;
    try {
      const stop = await LN.scanne($('.lcam'), (code) => {
        lienCode = code;
        scrLien();
        ACT.lcode(code, $('[data-act=lcode]'));
      });
      if ($('.lcam')) lienStop = stop;
      else stop();
    } catch (e) {
      toast('La caméra n’est pas disponible. Tapez le code affiché à côté du QR.');
      scrLien();
    }
  };
  // le QR a été lu par l'appareil photo de la tablette : à quel joueur est-il destiné ?
  function scrLienQui() {
    const l = Object.values(S.profiles);
    app.innerHTML = `<main class="setup"><h1 class="big">Relier un joueur</h1>${l.length ? `<p class="lead">Quel joueur de cette tablette voulez-vous relier ?</p><div class="rbtns">${l.map((p) => `<button class="btn" data-act="lqui" data-arg="${esc(p.id)}">${esc(p.name)}</button>`).join('')}</div>` : '<p class="lead">Aucun joueur n’est enregistré ici. Ouvrez l’appli comme d’habitude sur cette tablette, puis passez par l’Espace parents pour scanner le QR code.</p>'}<p><button class="btn ghost sm" data-act="lnon">Annuler</button></p></main>`;
  }
  ACT.lqui = (id) => {
    S.current = id;
    go(scrGate);
  };
  ACT.lnon = () => {
    lienCode = null;
    ACT.who();
  };
  const lienArrivee = () => {
    if (!lienCode) return false;
    history.replaceState(history.state, '', location.pathname + location.search);
    screen = { fn: scrLienQui, args: [] };
    scrLienQui();
    return true;
  };
  addEventListener('hashchange', () => {
    const c = LN && LN.codeDans(location.hash);
    if (!c || IL) return;
    lienCode = c;
    lienArrivee();
  });
  ACT.cloudnow = async () => {
    if (!db) return toast('Sauvegarde en ligne indisponible ici : utilisez « Copier la sauvegarde »');
    dirty = true;
    await cloudSave();
    $('#cloudst').textContent = cloudState;
  };
  ACT.exportc = async () => {
    const txt = JSON.stringify(P());
    try {
      await navigator.clipboard.writeText(txt);
      toast('Sauvegarde copiée');
    } catch (e) {
      const ta = $('#imp');
      ta.value = txt;
      ta.closest('details').open = true;
      ta.select();
      toast('Sélectionnez le texte et copiez-le');
    }
  };
  ACT.exportf = () => {
    const d = new Date();
    const data = JSON.stringify({ app: 'appli-garcons', v: 1, at: d.toISOString(), current: S.current, profiles: S.profiles });
    const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `sauvegarde-${d.toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    toast('Fichier de sauvegarde téléchargé');
  };
  ACT.importf = () => {
    const inp = $('#impf');
    inp.onchange = async () => {
      const f = inp.files && inp.files[0];
      if (!f) return;
      try {
        const d = JSON.parse(await f.text());
        const profs = d.profiles || (d.id && d.notions ? { [d.id]: d } : null);
        if (!profs || !Object.values(profs).every((p) => p && p.id && p.notions)) throw 0;
        for (const p of Object.values(profs)) {
          p.updated = Date.now();
          S.profiles[p.id] = p;
        }
        S.current = d.current && S.profiles[d.current] ? d.current : Object.keys(profs)[0];
        save();
        toast(`Sauvegarde restaurée : ${Object.keys(profs).length} joueur${Object.keys(profs).length > 1 ? 's' : ''}`);
        go(scrHome);
      } catch (e) {
        toast('Ce fichier n’est pas une sauvegarde valide');
      }
    };
    inp.value = '';
    inp.click();
  };
  ACT.importc = () => {
    try {
      const p = JSON.parse($('#imp').value);
      if (!p || !p.id || !p.notions) throw 0;
      p.updated = Date.now();
      S.profiles[p.id] = p;
      S.current = p.id;
      save();
      toast('Sauvegarde importée');
      go(scrHome);
    } catch (e) {
      toast('Ce texte n’est pas une sauvegarde valide');
    }
  };
  ACT.reset = () => {
    $('#confirm').innerHTML = `<div class="note">Tout effacer pour ${esc(P().name)} (pièces, étoiles, chambre) ? <button class="btn sm danger" data-act="reset2">Oui, effacer</button> <button class="btn sm ghost" data-act="parent">Annuler</button></div>`;
  };
  ACT.reset2 = () => {
    const p = P();
    S.profiles[p.id] = Object.assign(newProfile(p.id, p.preset, p.name, p.avatar), { cls: p.cls }, p.liens ? { liens: p.liens, coupes: Array.isArray(p.coupes) ? p.coupes : [] } : {});
    save();
    toast('Profil remis à zéro');
    go(scrHome);
  };

  /* ===================== Démarrage ===================== */
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden) {
      save();
      cloudSave();
    } else {
      lastTick = Date.now();
      // retour sur l'appli : on reprend la progression faite sur un autre appareil
      if (P() && !IL && screen && [scrHome, scrMap, scrDash, scrBadges, scrHouse].includes(screen.fn) && (await pullCloud(S.current))) {
        save();
        go(screen.fn, ...screen.args);
      }
    }
  });
  for (const id in S.profiles) lastJson[id] = bodyOf(S.profiles[id]);
  if (!lienArrivee()) ACT.who();
  g.__app = { S, go, scrHome, scrHotel, scrZoo, scrH3D, scrIle, ACT, get H() { return H; }, get Q() { return Q; } };
})(window);
