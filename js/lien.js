/* Jouer à deux : relie des joueurs par un petit service en ligne (Firebase, lu et écrit en simple HTTPS).
   Rien ne part tant qu'un parent n'a pas relié deux joueurs. Partent alors : un pseudo, l'allure du personnage,
   la maison de l'île, des mots tout prêts et des cadeaux. Jamais le prénom, ni les résultats scolaires.
   Chaque lien a sa clé secrète de 32 caractères, connue des deux tablettes seulement : l'adresse seule n'ouvre rien.
   c/<code>      { k: clé, x: fin }          le code du QR, valable 10 minutes et utilisable une fois
   l/<clé>/v/j   { a|b: { p, l, m, t } }     pseudo, allure, version de la maison, dernière présence
   l/<clé>/v/m   { a|b: { id: {g,v,t} } }    courrier reçu : mot, cadeau, sonnette
   l/<clé>/v/d   { a|b: 'x,y,z,…' }          où est le joueur, quand les deux jouent en même temps
   l/<clé>/h     { a|b: '…' }                la maison
   l/<clé>/e     { a|b: '…' }                la partie en cours (course, coffre) ; lu à la demande, seulement pendant une partie */
(function (g) {
  const URL0 = 'https://ile-du-phare-default-rtdb.europe-west1.firebasedatabase.app'; // une adresse, pas un secret : les règles de la base ferment tout le reste
  let test = null;
  try {
    test = /^(localhost|127\.)/.test(location.hostname) && localStorage.getItem('lien.test'); // essais seulement
  } catch (e) {}
  const [BASE, SUITE] = (test || URL0).replace(/\/$/, '').split('?');
  const adr = (c) => `${BASE}/${c}.json${SUITE ? '?' + SUITE : ''}`;
  const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // ni O, ni 0, ni I, ni 1
  const hasard = (n, al) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (v) => al[v % al.length]).join('');
  const MAINTENANT = { '.sv': 'timestamp' };
  let ecart = 0; // horloge du service moins celle de la tablette

  async function appel(m, c, corps, plus) {
    const ctl = new AbortController(),
      t = setTimeout(() => ctl.abort(), 12000);
    let r;
    try {
      r = await fetch(adr(c), { method: m, body: corps === undefined ? undefined : JSON.stringify(corps), signal: ctl.signal, cache: 'no-store', ...plus });
    } catch (e) {
      throw new Error('reseau');
    } finally {
      clearTimeout(t);
    }
    if (r.status === 401 || r.status === 403) throw new Error('refus');
    if (!r.ok) throw new Error('reseau');
    return r.json();
  }
  const heure = (t) => {
    if (typeof t === 'number') ecart = t - Date.now();
  };
  const empreinte = (t) => {
    let h = 5381;
    for (let i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0;
    return t.length + '.' + h;
  };
  const autre = (j) => (j === 'a' ? 'b' : 'a');
  const cache = (k) => 'appli-garcons.voisin.' + k;
  const lisCache = (k) => {
    try {
      return JSON.parse(localStorage.getItem(cache(k)));
    } catch (e) {
      return null;
    }
  };
  const poseCache = (k, d) => {
    try {
      if (d) localStorage.setItem(cache(k), JSON.stringify(d));
      else localStorage.removeItem(cache(k));
    } catch (e) {}
  };

  /* ---------- relier, couper (Espace parents) ---------- */
  const liens = (p) => (p.liens ||= []);
  // première tablette : une clé neuve et un code qui y mène
  async function creer(p, pseudo) {
    const k = hasard(32, 'abcdefghijkmnpqrstuvwxyz23456789'),
      j = await appel('PUT', `l/${k}/v/j/a`, { p: pseudo, l: '{}', m: 0, t: MAINTENANT });
    heure(j.t);
    for (let i = 0; ; i++) {
      const code = hasard(8, ALPHA);
      try {
        await appel('PUT', 'c/' + code, { k, x: Date.now() + ecart + 600000 });
        liens(p).push({ k, j: 'a', n: pseudo, lui: null, fin: Date.now() + 660000 });
        return { k, code };
      } catch (e) {
        if (e.message !== 'refus' || i > 2) throw e;
      }
    }
  }
  // l'autre tablette est-elle arrivée ? renvoie son pseudo
  async function arrive(l) {
    const b = await appel('GET', `l/${l.k}/v/j/b`);
    if (b && b.p) {
      l.lui = String(b.p);
      delete l.fin;
    }
    return l.lui;
  }
  // deuxième tablette : à qui mène ce code ?
  async function regarde(code) {
    code = String(code).toUpperCase().replace(/[^A-Z2-9]/g, '');
    if (code.length !== 8) throw new Error('code');
    let c;
    try {
      c = await appel('GET', 'c/' + code);
    } catch (e) {
      throw e.message === 'refus' ? new Error('code') : e;
    }
    if (!c || !c.k) throw new Error('code');
    const j = await appel('GET', `l/${c.k}/v/j`);
    if (!j || !j.a || j.b) throw new Error('code');
    return { code, k: c.k, lui: String(j.a.p) };
  }
  async function rejoindre(p, v, pseudo) {
    if (liens(p).some((l) => l.k === v.k)) throw new Error('soi');
    heure((await appel('PUT', `l/${v.k}/v/j/b`, { p: pseudo, l: '{}', m: 0, t: MAINTENANT })).t);
    liens(p).push({ k: v.k, j: 'b', n: pseudo, lui: v.lui });
    appel('DELETE', 'c/' + v.code).catch(() => {});
  }
  // couper : la clé est effacée du service, tout de suite ou dès que la connexion revient
  function couper(p, k) {
    p.liens = liens(p).filter((l) => l.k !== k);
    (p.coupes ||= []).push(k);
    poseCache(k, null);
    return menage(p);
  }
  async function menage(p) {
    if (!BASE) return;
    for (const k of [...(p.coupes || [])]) {
      await appel('DELETE', 'l/' + k);
      p.coupes = p.coupes.filter((x) => x !== k);
    }
    for (const l of [...liens(p)])
      if (l.fin && !(await arrive(l)) && Date.now() > l.fin) {
        p.liens = liens(p).filter((x) => x !== l);
        await appel('DELETE', 'l/' + l.k);
      }
  }

  /* ---------- pendant le jeu ---------- */
  // un lien par paire de joueurs : à trois, chacun est relié aux deux autres. MAX : une connexion ouverte par lien
  const MAX = 4;
  const actifs = (p) => liens(p).filter((x) => !x.coupe && x.lui);
  function ouvre(p, garde) {
    if (!BASE) return null;
    const ls = actifs(p).slice(0, MAX);
    if (!ls.length) {
      menage(p).catch(() => {});
      return null;
    }
    // le même pseudo pour tous : c'est à lui que deux visiteurs reconnaissent la maison où ils se croisent
    if (p.pseudo) for (const l of ls) l.n = p.pseudo;
    const liste = ls.map((l) => ouvreUn(l, garde));
    menage(p).then(garde, () => {});
    return { liste, ferme: () => liste.forEach((v) => v.ferme()) };
  }
  // ouvre un lien ; quand(quoi, donnée) prévient le jeu : maison, etat, courrier, lieu, coupe
  function ouvreUn(l, garde) {
    const lui = autre(l.j),
      R = `l/${l.k}`,
      c0 = lisCache(l.k) || {};
    let v = {},
      vif = true,
      es = null,
      attente = 2000,
      quand = () => {},
      version = c0.m || 0,
      prete = false,
      coeur = null,
      reprise = null,
      vu = '',
      allure = '{}',
      envoiMaison = null,
      dernierEnvoi = 0,
      enRoute = false,
      derniere = null;
    const en = () => !!(v.j && v.j[lui] && v.j[lui].t && Date.now() + ecart - v.j[lui].t < 75000);
    let etaitLa = false;
    const fini = () => {
      l.coupe = 1;
      poseCache(l.k, null);
      ferme(true);
      garde();
      quand('coupe');
    };
    const range = (o, ch, d) => {
      const e = ch.split('/').filter(Boolean);
      if (!e.length) return d || {};
      const r = o && typeof o === 'object' ? o : {};
      let n = r;
      for (const x of e.slice(0, -1)) n = n[x] && typeof n[x] === 'object' ? n[x] : (n[x] = {});
      if (d === null) delete n[e[e.length - 1]];
      else n[e[e.length - 1]] = d;
      return r;
    };
    async function maison() {
      const m = v.j && v.j[lui] && v.j[lui].m;
      if (!m || m === version) return;
      const h = await appel('GET', `${R}/h/${lui}`).catch(() => null);
      if (!vif || typeof h !== 'string') return;
      version = m;
      let d = null;
      try {
        d = JSON.parse(h);
      } catch (e) {
        return;
      }
      poseCache(l.k, { m, h: d, l: v.j[lui].l });
      quand('maison', d);
    }
    function regarder() {
      const j = v.j && v.j[lui];
      if (j && j.p && l.lui !== j.p) {
        l.lui = String(j.p).slice(0, 14);
        delete l.fin;
        garde();
        quand('etat');
      }
      if (j && j.l && j.l !== vu) quand('allure', (vu = j.l));
      if (en() !== etaitLa) {
        etaitLa = en();
        quand('etat');
      }
      const m = v.m && v.m[l.j];
      if (m) for (const i of Object.keys(m).sort()) quand('courrier', { i, ...m[i] });
      quand('lieu', en() && v.d ? v.d[lui] : null);
      maison();
    }
    async function suivre() {
      clearTimeout(reprise);
      if (!vif || document.hidden || es) return;
      try {
        if (!prete) {
          const j = await appel('GET', `${R}/v/j`);
          if (!vif) return;
          if (!j || !j[l.j]) return fini();
          prete = true;
          await battre();
          if (derniere) publie(...derniere);
        }
        const e = new EventSource(adr(R + '/v'));
        es = e;
        const recu = (x, fond) => {
          const d = JSON.parse(x.data);
          attente = 2000;
          if (fond) for (const [k, w] of Object.entries(d.data || {})) v = range(v, d.path + '/' + k, w);
          else v = range(v, d.path, d.data);
          if (!v.j) return fini();
          regarder();
        };
        e.addEventListener('put', (x) => recu(x, false));
        e.addEventListener('patch', (x) => recu(x, true));
        const casse = () => {
          e.close();
          if (es === e) es = null;
          encore();
        };
        e.addEventListener('cancel', casse);
        e.onerror = casse;
      } catch (e) {
        encore();
      }
    }
    const encore = () => {
      if (!vif) return;
      clearTimeout(reprise);
      reprise = setTimeout(suivre, attente);
      attente = Math.min(120000, attente * 2);
    };
    async function battre() {
      if (!vif || !prete || document.hidden) return;
      const r = await appel('PATCH', `${R}/v/j/${l.j}`, { p: l.n, l: allure, t: MAINTENANT }).catch(() => null);
      if (r) heure(r.t);
      if (en() !== etaitLa) regarder();
    }
    coeur = setInterval(battre, 30000);
    const parti = () => {
      if (!prete || l.coupe) return;
      for (const x of [`${R}/v/d/${l.j}`, `${R}/v/j/${l.j}/t`, `${R}/e/${l.j}`]) fetch(adr(x), { method: 'DELETE', keepalive: true }).catch(() => {});
    };
    const voir = () => {
      if (document.hidden) {
        if (envoiMaison) envoyer();
        parti();
        if (es) es.close();
        es = null;
      } else {
        attente = 2000;
        battre();
        suivre();
      }
    };
    document.addEventListener('visibilitychange', voir);
    addEventListener('pagehide', parti);
    // la maison part quand elle a changé, au plus une fois toutes les 8 secondes. Le jeu appelle publie toutes les
    // 5 secondes : un envoi déjà prévu n'est donc jamais repoussé, il emporte la dernière version
    function publie(d, al) {
      derniere = [d, al];
      if (al !== allure) {
        allure = al;
        battre();
      }
      if (!vif || !prete || envoiMaison || empreinte(d) === l.h0) return;
      envoiMaison = setTimeout(envoyer, Math.max(300, dernierEnvoi + 8000 - Date.now()));
    }
    async function envoyer() {
      clearTimeout(envoiMaison);
      if (!derniere || !prete || l.coupe || enRoute) return (envoiMaison = null);
      const d = derniere[0];
      enRoute = true;
      dernierEnvoi = Date.now();
      let attend = 0;
      try {
        await appel('PUT', `${R}/h/${l.j}`, d);
        await appel('PATCH', `${R}/v/j/${l.j}`, { m: Date.now() });
        l.h0 = empreinte(d);
        garde();
      } catch (e) {
        attend = 30000;
      }
      enRoute = false;
      envoiMaison = null;
      if (attend && vif) envoiMaison = setTimeout(envoyer, attend);
    }
    function ferme(coupe) {
      if (!vif) return;
      if (!coupe) {
        if (envoiMaison) envoyer(); // une maison changée juste avant de quitter part quand même
        parti();
      }
      vif = false;
      clearInterval(coeur);
      for (const t of [reprise, envoiMaison]) clearTimeout(t);
      if (es) es.close();
      es = null;
      document.removeEventListener('visibilitychange', voir);
      removeEventListener('pagehide', parti);
    }
    setTimeout(suivre, 1500);
    // une seule écriture à la fois : sur une connexion lente, seule la dernière valeur compte
    const dernier = (c) => {
      let enVol = false,
        suite;
      const va = (t) => {
        if (enVol) return void (suite = [t]);
        enVol = true;
        fetch(adr(c) + (SUITE ? '&' : '?') + 'print=silent', { method: t ? 'PUT' : 'DELETE', body: t ? JSON.stringify(t) : undefined, signal: AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined })
          .catch(() => {})
          .then(() => {
            enVol = false;
            const s = suite;
            suite = null;
            if (s) va(s[0]);
          });
      };
      return va;
    };
    return {
      id: empreinte(l.k),
      get nom() {
        return l.lui || '';
      },
      maison: c0.h || null,
      allure: c0.l || '{}',
      la: en,
      ecoute: (f) => {
        quand = f;
        if (prete) regarder();
      },
      publie,
      envoie: (genre, val) => appel('PUT', `${R}/v/m/${lui}/${Date.now().toString(36)}${hasard(4, 'abcdefgh')}`, { g: genre, v: String(val), t: MAINTENANT }).then(() => true),
      lu: (i) => appel('DELETE', `${R}/v/m/${l.j}/${i}`).catch(() => {}),
      lieu: dernier(`${R}/v/d/${l.j}`),
      // la partie en cours : la mienne, écrite ; la sienne, lue à la demande
      partie: dernier(`${R}/e/${l.j}`),
      saPartie: () => appel('GET', `${R}/e/${lui}`),
      heure: () => Date.now() + ecart,
      get moi() {
        return l.n || '';
      },
      ferme: () => ferme(false),
    };
  }
  // dessin du QR et lecture à la caméra : chargés seulement quand un parent en a besoin
  const charge = (f) =>
    new Promise((ok, non) => {
      const s = document.createElement('script');
      s.src = 'js/' + f;
      s.onload = ok;
      s.onerror = () => non(new Error('reseau'));
      document.head.appendChild(s);
    });
  async function qr(code) {
    if (!g.QRdessin) await charge('lien-qr.js');
    return g.QRdessin(location.origin + location.pathname.replace(/index\.html$/, '') + '#lien=' + code);
  }
  // le code contenu dans une adresse du jeu, ou rien
  const codeDans = (t) => (/#lien=([A-Z2-9]{8})$/.exec(String(t)) || [])[1] || null;
  // filme jusqu'à voir un QR du jeu ; stop() éteint la caméra
  async function scanne(video, trouve) {
    const flux = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
    let on = true;
    const stop = () => {
      on = false;
      flux.getTracks().forEach((t) => t.stop());
    };
    try {
      video.srcObject = flux;
      await video.play();
      let det = null;
      try {
        if (g.BarcodeDetector && (await g.BarcodeDetector.getSupportedFormats()).includes('qr_code')) det = new g.BarcodeDetector({ formats: ['qr_code'] });
      } catch (e) {}
      if (!det && !g.jsQR) await charge('lien-lit.js');
      const c = document.createElement('canvas'),
        x = c.getContext('2d', { willReadFrequently: true });
      const lis = async () => {
        if (!on) return;
        if (!video.isConnected) return stop();
        let t = null;
        try {
          if (det) t = ((await det.detect(video))[0] || {}).rawValue;
          else if (video.videoWidth) {
            const k = Math.min(1, 640 / video.videoWidth);
            c.width = video.videoWidth * k;
            c.height = video.videoHeight * k;
            x.drawImage(video, 0, 0, c.width, c.height);
            const d = x.getImageData(0, 0, c.width, c.height);
            t = (g.jsQR(d.data, c.width, c.height) || {}).data;
          }
        } catch (e) {
          if (det) {
            det = null;
            if (!g.jsQR) await charge('lien-lit.js').catch(() => {});
          }
        }
        const code = codeDans(t);
        if (code && on) {
          stop();
          return trouve(code);
        }
        setTimeout(lis, 180);
      };
      lis();
    } catch (e) {
      stop();
      throw e;
    }
    return stop;
  }
  g.Lien = { on: !!BASE, creer, arrive, regarde, rejoindre, couper, menage, ouvre, actifs, MAX, qr, scanne, codeDans };
})(window);
