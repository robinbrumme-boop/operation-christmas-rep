// Spielzustand + Speicherstand (localStorage, versioniert, mit Migration der Originalversion).
(function (OCR) {
  'use strict';
  const KEY = 'ocr2';
  const SAVE_VERSION = 2;

  OCR.newState = () => ({
    v: SAVE_VERSION,
    flags: {},       // Spielfortschritt (siehe docs/PUZZLES.md)
    inv: [],         // Gegenstands-IDs in Fundreihenfolge
    used: [],        // verbrauchte Gegenstände (für Statistik)
    sel: null,       // ausgewählter Gegenstand
    room: 'empfang',
    seen: { empfang: 1 },
    scroll: {},      // horizontale Schwenkposition je Raum (Hochformat)
    hints: {},       // genutzte Hilfestufen "schritt-stufe"
    clues: [],       // Notizbuch-Einträge
    sms: [],         // freigeschaltete SMS-IDs
    unread: 0,
    intro: 0, t0: 0, end: 0,
    sound: 1, torch: 0
  });

  function valid(s) {
    return s && typeof s === 'object' && s.v === SAVE_VERSION && s.flags && Array.isArray(s.inv) && typeof s.room === 'string';
  }

  // Speicherstand der ersten Version (Key "ocr") übernehmen, damit niemand neu anfangen muss.
  function migrateV1(o) {
    const s = OCR.newState();
    const f = o.f || {};
    const map = { phone: 'phone', spind: 'spind', bue: 'bue', lap: 'lap', safe: 'safe', hf: 'hf' };
    Object.keys(map).forEach(k => { if (f[k]) s.flags[map[k]] = 1; });
    const items = { ph: 'handy', zt: 'zettel', key: 'schluessel', uv: 'uv', card: 'karte' };
    (o.inv || []).forEach(i => { if (items[i]) s.inv.push(items[i]); });
    if (s.inv.includes('uv')) { s.flags.uvready = 1; s.flags.batt = 1; s.used.push('batterien'); }
    if (f.hf) s.inv.push('foto');
    s.intro = o.intro ? 1 : 0;
    s.t0 = o.t0 || 0;
    s.hints = {};
    ['training', 'umkleide'].forEach(r => (s.seen[r] = 1));
    if (f.bue) s.seen.buero = 1;
    return s;
  }

  OCR.load = () => {
    let s = null;
    try { s = JSON.parse(OCR.storage.getItem(KEY)); } catch (e) { s = null; }
    if (!valid(s)) {
      s = null;
      try { const old = JSON.parse(OCR.storage.getItem('ocr')); if (old && old.f) s = migrateV1(old); } catch (e) { s = null; }
    }
    const fresh = OCR.newState();
    if (s) Object.keys(fresh).forEach(k => {
      const a = fresh[k], b = s[k];
      const same = Array.isArray(a) ? Array.isArray(b) : (a === null || typeof a === typeof b) && (typeof b !== 'object' || (b !== null && !Array.isArray(b)));
      if (!same && !(k === 'sel' && (b === null || typeof b === 'string'))) s[k] = a;
    });
    OCR.state = s ? Object.assign(fresh, s) : fresh;
    if (OCR.rooms && !OCR.rooms[OCR.state.room]) OCR.state.room = 'empfang';
    if (OCR.items) OCR.state.inv = OCR.state.inv.filter(i => OCR.items[i]);
    if (OCR.state.sel && !OCR.state.inv.includes(OCR.state.sel)) OCR.state.sel = null;
    return OCR.state;
  };

  OCR.save = () => { try { OCR.storage.setItem(KEY, JSON.stringify(OCR.state)); } catch (e) { /* privater Modus o. ä. */ } };
  OCR.reset = () => { try { OCR.storage.removeItem(KEY); OCR.storage.removeItem('ocr'); } catch (e) {} OCR.state = OCR.newState(); };

  OCR.storage = (() => { try { const t = '__t'; localStorage.setItem(t, t); localStorage.removeItem(t); return localStorage; } catch (e) {
    const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => (m[k] = String(v)), removeItem: k => delete m[k] }; } })();

  OCR.flag = k => !!OCR.state.flags[k];
  OCR.setFlag = (k, v = 1) => { OCR.state.flags[k] = v; OCR.emit('flag', k); };
  OCR.clue = t => { if (!OCR.state.clues.includes(t)) OCR.state.clues.push(t); };
})(window.OCR = window.OCR || {});
