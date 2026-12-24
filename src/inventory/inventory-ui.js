// Inventarleiste: Bild + Name, Auswahl-Status, Hinweis zur aktuellen Aktion.
(function (OCR) {
  'use strict';
  const $ = id => document.getElementById(id);
  function render() {
    const s = OCR.state;
    const slots = s.inv.map(id => {
      const it = OCR.items[id];
      return `<button class="slot ${s.sel === id ? 'sel' : ''}" data-item="${id}" title="${OCR.esc(it.name)}">
        <img src="assets/items/${it.img}.jpg" alt="" onerror="this.style.visibility='hidden'"><span>${OCR.esc(it.name)}</span></button>`;
    }).join('');
    const status = s.sel
      ? `<div class="inv-status"><b>${OCR.esc(OCR.items[s.sel].name)}</b> – auf ein Ziel oder einen anderen Gegenstand tippen · erneut tippen: ansehen <button class="btn-mini" data-desel>✕</button></div>`
      : '';
    $('inventory').innerHTML = status + `<div class="slots">${slots || '<span class="inv-empty">Inventar leer</span>'}</div>`;
  }
  function init() {
    $('inventory').addEventListener('click', e => {
      if (e.target.closest('[data-desel]')) return OCR.inv.deselect();
      const b = e.target.closest('[data-item]');
      if (b) { OCR.audio.play('click'); OCR.inv.click(b.dataset.item); }
    });
    OCR.on('item', () => OCR.audio.play('pickup'));
  }
  OCR.invui = { render, init };
})(window.OCR = window.OCR || {});
