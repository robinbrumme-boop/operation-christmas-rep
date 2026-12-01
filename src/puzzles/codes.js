// EINZIGE Quelle aller Lösungen. Hinweise in data/ müssen zu diesen Werten passen (tests/logic.test.mjs prüft das).
(function (OCR) {
  'use strict';
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
  const C = {
    spind:      { len: 4, code: '3142' },   // Notiz-Reihenfolge × Geräteschilder
    buero:      { len: 4, code: '2412' },   // angenommene Anrufe, älteste zuerst, volle Minuten
    laptop:     { len: 4, code: '6038' },   // Morsecode vom Funkgerät
    tresor:     { len: 4, code: '7354' },   // Whiteboard-Gleichungen, Plan von oben
    hantelfach: { len: 4, code: '2413' },   // Lautsprecher-Melodie ↔ Hanteltöne
    lager:      { len: 5, code: '22843' },  // letzte Ziffer jedes der fünf Codes
    terminal:   { text: true, answers: ['frohe weihnachten', 'frohe weihnachten!'],   // letzter Satz der ersten Nachricht
                  near: { derletztesatzzahlt: 'FAST. Das ist der Satz, der zählt – aber nicht der letzte.' } },
    geschenk:   { letters: true, len: 5, answers: ['NERDS'] }                          // Christbaumkugeln 1–5
  };
  const Q = OCR.personal && OCR.personal.question;
  if (Q && Q.a) C.frage = { text: true, answers: Q.a };
  OCR.codes = {
    def: id => C[id],
    check(id, input) {
      const c = C[id];
      if (!c) return false;
      if (c.text || c.letters) return c.answers.some(a => norm(a) === norm(input));
      return String(input) === c.code;
    },
    near(id, input) { const c = C[id]; return (c && c.near && c.near[norm(input)]) || null; },
    _all: C
  };
})(window.OCR = window.OCR || {});
