// Inventarleiste: Bild + Name + Tastenziffer, Auswahl-Status, Gegenstand am Mauszeiger (B4), Ziehen & Ablegen.
(function (OCR) {
  'use strict';
  const $ = id => document.getElementById(id);
  let drag = null, suppressClick = false, lastPos = null;

  function render() {
    const s = OCR.state;
    const slots = s.inv.map((id, i) => {
      const it = OCR.items[id];
      return `<button class="slot ${s.sel === id ? 'sel' : ''}" data-item="${id}" title="${OCR.esc(it.name)}${i < 9 ? ' (' + (i + 1) + ')' : ''}">
        <img src="assets/items/${it.img}.jpg" alt="" draggable="false" onerror="this.style.visibility='hidden'">${i < 9 ? `<kbd>${i + 1}</kbd>` : ''}<span>${OCR.esc(it.name)}</span></button>`;
    }).join('');
    const status = s.sel
      ? `<div class="inv-status"><b>${OCR.esc(OCR.items[s.sel].name)}</b> – auf ein Ziel oder einen anderen Gegenstand klicken · Rechtsklick legt zurück
         <button class="btn-mini" data-look>Ansehen</button><button class="btn-mini" data-desel aria-label="Zurücklegen">✕</button></div>`
      : '';
    $('inventory').innerHTML = status + `<div class="slots">${slots || '<span class="inv-empty">Inventar leer</span>'}</div>`;
    cursorItem();
  }

  // Gewählter Gegenstand folgt dem Mauszeiger über der Szene
  function cursorItem() {
    const c = $('cursor-item'), s = OCR.state;
    const id = drag && drag.active ? drag.id : s.sel;
    const fine = matchMedia('(pointer: fine)').matches || (drag && drag.active);
    if (!id || !fine) { c.hidden = true; document.body.classList.remove('carrying'); return; }
    const src = 'assets/items/' + OCR.items[id].img + '.jpg';
    if (c.getAttribute('src') !== src) c.src = src;
    document.body.classList.add('carrying');
    if (lastPos) place(lastPos.x, lastPos.y);
  }
  function place(x, y) {
    const c = $('cursor-item');
    c.style.transform = `translate(${x + 14}px, ${y + 14}px)`;
    const overScene = !!document.elementFromPoint(x, y)?.closest('#viewport');
    c.hidden = !((OCR.state.sel || (drag && drag.active)) && (overScene || (drag && drag.active)));
  }

  function init() {
    const inv = $('inventory');
    inv.addEventListener('click', e => {
      if (suppressClick) { suppressClick = false; return; }
      if (e.target.closest('[data-desel]')) return OCR.inv.deselect();
      if (e.target.closest('[data-look]')) { const id = OCR.state.sel; OCR.state.sel = null; render(); return OCR.inv.inspect(id); }
      const b = e.target.closest('[data-item]');
      if (b) { OCR.audio.play('click'); OCR.inv.click(b.dataset.item); }
    });
    OCR.on('item', () => OCR.audio.play('pickup'));

    document.addEventListener('pointermove', e => {
      lastPos = { x: e.clientX, y: e.clientY };
      if (drag && !drag.active && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8) {
        drag.active = true; document.body.classList.add('dragging'); cursorItem();
      }
      if (OCR.state && (OCR.state.sel || (drag && drag.active))) place(e.clientX, e.clientY);
    }, { passive: true });

    // Ziehen & Ablegen: Gegenstand aus dem Inventar auf einen Hotspot oder einen anderen Gegenstand
    inv.addEventListener('pointerdown', e => {
      const b = e.target.closest('[data-item]');
      if (!b || e.button !== 0 || b.dataset.item === 'handy') return;
      drag = { id: b.dataset.item, x: e.clientX, y: e.clientY, active: false };
    });
    document.addEventListener('pointerup', e => {
      if (!drag) return;
      const d = drag; drag = null;
      document.body.classList.remove('dragging');
      if (!d.active) return;
      suppressClick = true; setTimeout(() => { suppressClick = false; }, 0);
      const under = document.elementFromPoint(e.clientX, e.clientY);
      const hs = under && under.closest('[data-hs]'), slot = under && under.closest('[data-item]');
      if (hs) { OCR.state.sel = d.id; OCR.audio.play('click'); OCR.act(hs.dataset.hs); }
      else if (slot && slot.dataset.item !== d.id) OCR.inv.combine(d.id, slot.dataset.item);
      render();
    });

    // Rechtsklick legt den Gegenstand zurück
    $('game').addEventListener('contextmenu', e => { if (OCR.state.sel) { e.preventDefault(); OCR.inv.deselect(); } });
  }
  OCR.invui = { render, init };
})(window.OCR = window.OCR || {});
