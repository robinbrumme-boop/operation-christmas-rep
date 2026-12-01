// B3: Tastaturkürzel für den Laptop. Eine zentrale Tabelle; inaktiv, solange ein Fenster, das Handy
// oder ein Eingabefeld offen ist (dort gelten nur Esc bzw. die Ziffern des Zahlenschlosses).
(function (OCR) {
  'use strict';
  const $ = id => document.getElementById(id);
  const M = () => OCR.menus.M;
  const KEYS = [
    ['1–9', 'Gegenstand im Inventar wählen', null],
    ['Leertaste', 'gedrückt halten: alle Fundstellen zeigen', null],
    ['H', 'Hilfe', () => M().help()],
    ['K', 'Kapitel', () => M().tasks()],
    ['P', 'Handy', () => OCR.inv.has('handy') && OCR.ui.openPhone()],
    ['M', 'Ton an/aus', () => M().sound()],
    ['F', 'Vollbild', () => M().full()],
    ['Esc', 'Fenster schließen / Auswahl aufheben', null]
  ];

  const playing = () => !$('game').hidden && $('finale').hidden;
  const busy = e => OCR.ui.isOpen() || !$('phone').hidden || !$('tutorial').hidden ||
    /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '');

  document.addEventListener('keydown', e => {
    if (!playing() || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.length === 1 ? e.key.toUpperCase() : e.key;
    if (k === 'F' && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) { e.preventDefault(); return M().full(); }
    if (busy(e)) return;
    if (/^[1-9]$/.test(k)) {
      const id = OCR.state.inv[+k - 1];
      if (id) { e.preventDefault(); OCR.audio.play('click'); OCR.inv.click(id); }
      return;
    }
    if (k === ' ') { e.preventDefault(); if (!e.repeat) $('hotspots').classList.add('reveal-hold'); return; }
    const row = KEYS.find(r => r[0] === k && r[2]);
    if (row) { e.preventDefault(); OCR.audio.play('click'); row[2](); }
  });
  document.addEventListener('keyup', e => { if (e.key === ' ') $('hotspots').classList.remove('reveal-hold'); });
  window.addEventListener('blur', () => $('hotspots').classList.remove('reveal-hold'));

  OCR.keys = {
    list: KEYS,
    helpTable: () => '<table class="keys">' + KEYS.map(([k, t]) => `<tr><td><kbd>${k}</kbd></td><td>${t}</td></tr>`).join('') + '</table>'
  };
})(window.OCR = window.OCR || {});
