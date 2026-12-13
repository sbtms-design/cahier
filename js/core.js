/* Noyau commun à toutes les matières : hasard, dates, formats, dessins, voix, sons, vérification des réponses. */
(function (g) {
  const A = (g.A = g.A || {});

  /* ---------- Hasard ---------- */
  A.R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  A.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  A.shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  A.chance = (p) => Math.random() < p;

  /* ---------- Dates (jour local) ---------- */
  A.dayStr = (d) =>
    d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  A.today = () => A.dayStr(new Date());
  A.parseDay = (s) => {
    const [y, m, d] = s.split('-').map(Number);
    return new Date(y, m - 1, d);
  };
  A.addDays = (s, n) => {
    const d = A.parseDay(s);
    d.setDate(d.getDate() + n);
    return A.dayStr(d);
  };
  A.daysBetween = (a, b) => Math.round((A.parseDay(b) - A.parseDay(a)) / 86400000);
  A.frDate = (s) => {
    const d = A.parseDay(s);
    return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
  };

  /* ---------- Formats ---------- */
  A.esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  A.pad2 = (n) => String(n).padStart(2, '0');
  A.hm = (h, m) => (m === 0 ? `${h} h` : `${h} h ${A.pad2(m)}`);
  A.eur = (c) => {
    if (c < 100) return `${c} c`;
    if (c % 100 === 0) return `${c / 100} €`;
    return `${Math.floor(c / 100)},${A.pad2(c % 100)} €`;
  };
  A.num = (s) => {
    if (s === null || s === undefined) return NaN;
    const t = String(s).replace(/\s/g, '').replace(',', '.').replace('−', '-');
    if (t === '' || t === '.') return NaN;
    return Number(t);
  };

  /* ---------- Niveaux scolaires ---------- */
  A.LEVELS = ['CE2', 'CM1', 'CM2', '6e', '5e', '4e', '3e'];
  A.levelIndex = (l) => A.LEVELS.indexOf(l);

  /* ---------- Matières (registre) ---------- */
  A.SUBJECTS = A.SUBJECTS || [];
  A.GEN = A.GEN || {};
  A.LESSONS = A.LESSONS || {};
  A.subject = (id) => A.SUBJECTS.find((s) => s.id === id);
  A.notion = (code) => {
    for (const s of A.SUBJECTS) for (const n of s.notions || []) if (n.code === code) return n;
    return null;
  };

  /* ---------- Fabrique de questions : jamais deux fois la même ---------- */
  A.makeQuestion = (code, tier, opts = {}) => {
    const gen = A.GEN[code];
    const seen = opts.seen || new Set();
    let q = null;
    // On cherche une question jamais vue ; si le palier est épuisé, on essaie les paliers voisins.
    const tiers = opts.defi ? [tier] : [tier, ...[1, 2, 3].filter((t) => t !== tier)];
    outer: for (const t of tiers)
      for (let i = 0; i < 60; i++) {
        const cand = opts.defi ? gen.defi() : gen.main(t);
        if (!q) q = cand;
        if (!seen.has(cand.fp)) {
          q = cand;
          break outer;
        }
      }
    q.code = code;
    q.tier = opts.defi ? 3 : tier;
    q.defi = !!opts.defi;
    return q;
  };

  /* ---------- Correction (règles programmées) ---------- */
  A.check = (q, resp) => {
    let ok = false;
    if (q.accept) ok = q.accept(resp);
    else if (q.form === 'num') ok = Math.abs(A.num(resp) - q.answer) < 1e-9;
    else if (q.form === 'multi') ok = q.fields.every((f, i) => Math.abs(A.num(resp[i]) - f.answer) < 1e-9);
    else if (q.form === 'qcm') ok = resp === q.answer;
    else if (q.form === 'posed') ok = A.num(resp) === q.answer;
    else if (q.form === 'clockset') ok = ((resp % 720) + 720) % 720 === q.answer % 720;
    else if (q.form === 'coins') ok = resp.reduce((s, c) => s + c, 0) === q.answer;
    let err = null;
    if (!ok && q.diagnose) err = q.diagnose(resp) || null;
    // note partielle (dictées) : 1 = juste, 0 = faux
    const part = ok ? 1 : q.part ? q.part(resp) : 0;
    return { ok, err, part };
  };
  A.isEmpty = (q, resp) => {
    if (q.form === 'num' || q.form === 'posed') return String(resp || '').trim() === '';
    if (q.form === 'multi') return resp.some((r) => String(r || '').trim() === '');
    if (q.form === 'qcm') return resp === null || resp === undefined;
    if (q.form === 'coins') return resp.length === 0;
    if (q.form === 'dictee') return Array.isArray(resp) ? resp.some((x, i) => q.slots[i] && (x === null || x === undefined)) : String(resp || '').trim() === '';
    if (q.form === 'text') return String(resp || '').trim() === '';
    if (q.form === 'pick') return !resp || resp.length === 0;
    if (q.form === 'gaps') return !resp || resp.some((x) => x === null || x === undefined);
    return false;
  };
  A.answerText = (q) => {
    if (q.answerText) return q.answerText;
    if (q.form === 'num' || q.form === 'posed') return String(q.answer).replace('.', ',').replace('-', '−') + (q.unit ? ' ' + q.unit : '');
    if (q.form === 'multi') return q.fields.map((f) => `${String(f.answer).replace('.', ',').replace('-', '−')} ${f.label}`).join(' ');
    if (q.form === 'qcm') return q.choices[q.answer];
    if (q.form === 'clockset') return A.hm(Math.floor(q.answer / 60) || 12, q.answer % 60);
    if (q.form === 'coins') return A.eur(q.answer);
    return '';
  };
  A.respText = (q, resp) => {
    if (resp === null || resp === undefined) return '—';
    if (q.respText) return q.respText(resp);
    if (q.form === 'text' || q.form === 'dictee') return String(resp);
    if (q.form === 'num' || q.form === 'posed') return String(resp) + (q.unit ? ' ' + q.unit : '');
    if (q.form === 'multi') return q.fields.map((f, i) => `${resp[i] || '?'} ${f.label}`).join(' ');
    if (q.form === 'qcm') return q.choices[resp] || '—';
    if (q.form === 'clockset') {
      const t = ((resp % 720) + 720) % 720;
      return A.hm(Math.floor(t / 60) || 12, t % 60);
    }
    if (q.form === 'coins') return A.eur(resp.reduce((s, c) => s + c, 0));
    return '';
  };

  /* ---------- Dessins SVG ---------- */
  A.svgClock = (h, m, o = {}) => {
    const size = o.size || 220;
    const ha = ((h % 12) + m / 60) * 30;
    const ma = m * 6;
    let ticks = '';
    for (let i = 0; i < 60; i++) {
      const a = (i * 6 * Math.PI) / 180;
      const big = i % 5 === 0;
      const r1 = big ? 80 : 85;
      ticks += `<line x1="${100 + r1 * Math.sin(a)}" y1="${100 - r1 * Math.cos(a)}" x2="${100 + 90 * Math.sin(a)}" y2="${100 - 90 * Math.cos(a)}" stroke="currentColor" stroke-width="${big ? 3 : 1}" opacity="${big ? 0.9 : 0.45}"/>`;
    }
    let nums = '';
    for (let i = 1; i <= 12; i++) {
      const a = (i * 30 * Math.PI) / 180;
      nums += `<text x="${100 + 67 * Math.sin(a)}" y="${100 - 67 * Math.cos(a) + 7}" text-anchor="middle" font-size="19" font-weight="700" fill="currentColor">${i}</text>`;
      if (o.minutes) {
        nums += `<text x="${100 + 104 * Math.sin(a)}" y="${100 - 104 * Math.cos(a) + 4}" text-anchor="middle" font-size="10" fill="var(--mes)">${(i * 5) % 60}</text>`;
      }
    }
    const id = o.id ? ` id="${o.id}"` : '';
    const vb = o.minutes ? '-14 -14 228 228' : '0 0 200 200';
    return `<svg class="clock" viewBox="${vb}" width="${size}" height="${size}"${id} role="img" aria-label="horloge">
      <circle cx="100" cy="100" r="94" fill="var(--card)" stroke="currentColor" stroke-width="5"/>
      ${ticks}${nums}
      <g class="hh" transform="rotate(${ha} 100 100)"><line x1="100" y1="112" x2="100" y2="52" stroke="var(--calc)" stroke-width="8" stroke-linecap="round"/></g>
      <g class="mh" transform="rotate(${ma} 100 100)"><line x1="100" y1="114" x2="100" y2="22" stroke="var(--mes)" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="30" r="${o.set ? 9 : 0}" fill="var(--mes)" opacity=".35"/></g>
      <circle cx="100" cy="100" r="6" fill="currentColor"/>
    </svg>`;
  };

  A.svgGrid = (rows, cols) => {
    const s = 22,
      w = cols * s + 8,
      h = rows * s + 8;
    let d = '';
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) d += `<circle cx="${4 + s / 2 + c * s}" cy="${4 + s / 2 + r * s}" r="7.5" fill="var(--calc)"/>`;
    return `<svg viewBox="0 0 ${w} ${h}" width="${Math.min(w * 1.3, 320)}" role="img" aria-label="${rows} rangées de ${cols}">${d}</svg>`;
  };

  A.COINS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000];
  A.svgMoney = (c, scale = 1) => {
    if (c >= 500) {
      const col = { 500: '#9aa3a6', 1000: '#e0675a', 2000: '#5a8fd6' }[c];
      return `<svg viewBox="0 0 96 52" width="${86 * scale}" height="${47 * scale}" class="bill" role="img" aria-label="billet de ${c / 100} euros"><rect x="2" y="2" width="92" height="48" rx="5" fill="${col}" stroke="#0003" stroke-width="2"/><rect x="10" y="10" width="30" height="32" rx="3" fill="#fff6"/><text x="68" y="34" font-size="22" font-weight="800" text-anchor="middle" fill="#fff">${c / 100}</text></svg>`;
    }
    const euro = c >= 100;
    const r = { 1: 15, 2: 17, 5: 19, 10: 18, 20: 20, 50: 22, 100: 21, 200: 24 }[c];
    const fill = c <= 5 ? '#c7743f' : c <= 50 ? '#e2b33b' : '#d9d4c7';
    const ring = c === 100 ? '#e2b33b' : c === 200 ? '#cfc9bb' : fill;
    const inner = c === 100 ? '#cfc9bb' : c === 200 ? '#e2b33b' : fill;
    const lab = euro ? `${c / 100}€` : `${c}`;
    const S = 52 * scale;
    return `<svg viewBox="0 0 52 52" width="${S}" height="${S}" class="coin" role="img" aria-label="${euro ? c / 100 + ' euro' : c + ' centimes'}"><circle cx="26" cy="26" r="${r + 2}" fill="#0002"/><circle cx="26" cy="25" r="${r}" fill="${ring}" stroke="#0003" stroke-width="1.5"/><circle cx="26" cy="25" r="${r * 0.68}" fill="${inner}"/><text x="26" y="${25 + (euro ? 5 : 6)}" text-anchor="middle" font-size="${euro ? 13 : 15}" font-weight="800" fill="#3b2a12">${lab}</text></svg>`;
  };

  A.posedHTML = (a, b, op, result, width) => {
    const A1 = String(a),
      B1 = String(b);
    const n = Math.max(A1.length, B1.length, width || 0, result !== undefined ? String(result).length : 0);
    const cell = (ch) => `<span class="pc">${ch === ' ' ? '' : ch}</span>`;
    const row = (s, sign) =>
      `<div class="pr"><span class="pc sign">${sign || ''}</span>${s.padStart(n, ' ').split('').map(cell).join('')}</div>`;
    let res = '';
    if (result !== undefined) res = row(String(result), '');
    return `<div class="posed">${row(A1)}${row(B1, op)}<div class="pline"></div>${res}</div>`;
  };

  /* ---------- Voix de synthèse de la tablette ---------- */
  A.sayify = (t) =>
    String(t)
      .replace(/<[^>]+>/g, ' ')
      .replace(/×/g, ' fois ')
      .replace(/−/g, ' moins ')
      .replace(/\+/g, ' plus ')
      .replace(/=\s*\?/g, ' égale combien ? ')
      .replace(/■/g, ' combien ')
      .replace(/(\d+) h (\d+)/g, '$1 heures $2')
      .replace(/(\d+) h\b/g, '$1 heures')
      .replace(/(\d+),(\d\d) €/g, '$1 euros $2')
      .replace(/(\d+) c\b/g, '$1 centimes')
      .replace(/\?/g, ' ?')
      .replace(/\s+/g, ' ');
  let frVoice = null;
  const pickVoice = () => {
    try {
      const vs = speechSynthesis.getVoices();
      frVoice = vs.find((v) => /^fr(-|_)FR/i.test(v.lang)) || vs.find((v) => /^fr/i.test(v.lang)) || null;
    } catch (e) {}
  };
  try {
    pickVoice();
    speechSynthesis.onvoiceschanged = pickVoice;
  } catch (e) {}
  A.speak = (t) => {
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(A.sayify(t));
      u.lang = 'fr-FR';
      if (frVoice) u.voice = frVoice;
      u.rate = 0.95;
      speechSynthesis.speak(u);
    } catch (e) {}
  };
  // Lecture lente, morceau par morceau (dictées)
  A.speakSeq = (parts, rate = 0.8) => {
    try {
      speechSynthesis.cancel();
      parts.forEach((t) => {
        const u = new SpeechSynthesisUtterance(t);
        u.lang = 'fr-FR';
        if (frVoice) u.voice = frVoice;
        u.rate = rate;
        speechSynthesis.speak(u);
      });
    } catch (e) {}
  };
  // Lecture d'une phrase de dictée telle quelle (sans les remplacements des maths)
  A.speakRaw = (t, rate = 0.9) => A.speakSeq([t], rate);
  A.hush = () => {
    try {
      speechSynthesis.cancel();
    } catch (e) {}
  };

  /* ---------- Sons ---------- */
  let ac = null;
  A.beep = (kind, rich) => {
    try {
      ac = ac || new (g.AudioContext || g.webkitAudioContext)();
      const notes = kind === 'ok' ? (rich ? [523, 659, 784] : [660]) : kind === 'win' ? [523, 659, 784, 1046] : [220];
      notes.forEach((f, i) => {
        const o = ac.createOscillator(),
          v = ac.createGain();
        o.type = kind === 'ko' ? 'triangle' : 'sine';
        o.frequency.value = f;
        const t = ac.currentTime + i * 0.09;
        v.gain.setValueAtTime(0.0001, t);
        v.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
        v.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
        o.connect(v).connect(ac.destination);
        o.start(t);
        o.stop(t + 0.3);
      });
    } catch (e) {}
  };
})(typeof window !== 'undefined' ? window : globalThis);
