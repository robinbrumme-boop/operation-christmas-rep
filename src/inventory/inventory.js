// Zentrale Gegenstandslogik (DOM-frei): aufnehmen, auswählen, untersuchen, kombinieren, verbrauchen.
(function (OCR) {
  'use strict';
  const S = () => OCR.state;

  OCR.inv = {
    has: id => S().inv.includes(id),
    give(id, quiet) {
      if (!OCR.items[id]) throw new Error('Unbekannter Gegenstand: ' + id);
      if (OCR.inv.has(id)) return false;
      S().inv.push(id);
      if (!quiet) OCR.ui.toast(OCR.items[id].name + ' aufgenommen');
      OCR.emit('item', id);
      return true;
    },
    take(id) {
      const s = S();
      s.inv = s.inv.filter(i => i !== id);
      if (!s.used.includes(id)) s.used.push(id);
      if (s.sel === id) s.sel = null;
    },
    // Klick auf ein Inventarfeld: auswählen / untersuchen / kombinieren.
    click(id) {
      const s = S();
      if (!OCR.inv.has(id)) return;
      if (id === 'handy') { s.sel = null; OCR.ui.render(); return OCR.ui.openPhone(); }
      if (s.sel && s.sel !== id) return OCR.inv.combine(s.sel, id);
      if (s.sel === id) { s.sel = null; OCR.ui.render(); return OCR.inv.inspect(id); }
      s.sel = id;
      OCR.ui.render();
    },
    inspect(id) {
      const it = OCR.items[id];
      const extra = it.read ? OCR.story[it.read] : '';
      const morse = id === 'zettel'
        ? '<div class="morse">' + Object.entries(OCR.story.morse).map(([d, m]) => `<span><b>${d}</b> ${m}</span>`).join('') + '</div>' : '';
      OCR.ui.show({ title: it.name, item: it.big ? null : it.img, html: `<p>${it.desc}</p>${extra}${morse}` });
      if (id === 'zettel') OCR.clue('Zettel: letzte Ziffer jedes Codes (Spind, Büro, Laptop, Tresor, Hantelfach) → Tür ganz hinten.');
    },
    combine(a, b) {
      const s = S();
      const c = OCR.combos.find(x => (x.a === a && x.b === b) || (x.a === b && x.b === a));
      s.sel = null;
      if (!c) { OCR.ui.toast('Das lässt sich nicht kombinieren.'); OCR.ui.render(); return false; }
      c.consume.forEach(OCR.inv.take);
      OCR.inv.give(c.result, true);
      if (c.flag) OCR.setFlag(c.flag);
      OCR.save();
      OCR.ui.render();
      OCR.ui.show({ title: OCR.items[c.result].name, item: OCR.items[c.result].img, html: `<p>${c.text}</p>` });
      OCR.audio.play('success');
      return true;
    },
    deselect() { if (S().sel) { S().sel = null; OCR.ui.render(); } }
  };
})(window.OCR = window.OCR || {});
