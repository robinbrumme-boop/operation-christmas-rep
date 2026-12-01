// UI-Schicht: Untersuchungsfenster, Toasts, Effekte, Benachrichtigungen. Einzige Schnittstelle der Logik zur Oberfläche.
(function (OCR) {
  'use strict';
  const $ = id => document.getElementById(id);
  let closeCb = null, cleanup = null, lastFocus = null;
  const queue = []; // A6: Fenster, die warten, bis das aktuelle geschlossen ist
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function close() {
    const m = $('modal');
    if (m.hidden) return;
    if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
    m.hidden = true; m.innerHTML = '';
    const cb = closeCb; closeCb = null;
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
    if (cb) cb();
    if (m.hidden && queue.length) setTimeout(() => { if ($('modal').hidden && queue.length) show(queue.shift()); }, 120);
  }

  // opt: title, img (Nahaufnahme), item (Item-Bild), html, overlay (Text auf dem Bild), widget, actions, onClose, cls
  function show(opt) {
    const m = $('modal');
    // queue: true → nicht verdrängen, sondern nach dem aktuellen Fenster zeigen
    if (opt.queue && !m.hidden) { queue.push(opt); return null; }
    let prevCb = null;
    if (!m.hidden) { if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; } prevCb = closeCb; }
    else lastFocus = document.activeElement;
    // Ersetzt ein Fenster ein anderes, gehen dessen Folgeaktionen nicht verloren
    const own = opt.onClose || null;
    closeCb = prevCb && own ? () => { prevCb(); own(); } : (own || prevCb);
    const pic = opt.img ? `<div class="closeup"><img src="${OCR.url(`assets/closeups/${opt.img}.jpg`)}" alt="" onerror="this.classList.add('missing')"><div class="overlay">${opt.overlay || ''}</div><div class="widget-on-img"></div></div>` : '';
    const item = opt.item ? `<img class="item-pic" src="${OCR.url(`assets/items/${opt.item}.jpg`)}" alt="" onerror="this.remove()">` : '';
    m.innerHTML = `<div class="box ${opt.cls || ''} ${opt.img ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${OCR.esc(opt.title || '')}">
      <button class="x" data-close aria-label="Schließen">✕</button>
      ${opt.title ? `<h3>${opt.title}</h3>` : ''}${pic}
      <div class="body">${item}${opt.html || ''}</div><div class="widget"></div>
      <div class="actions">${(opt.actions || []).map((a, i) => `<button data-act="${i}" class="btn">${a.label}</button>`).join('')}<button class="btn btn-ghost" data-close>${opt.closeLabel || 'Zurück'}</button></div></div>`;
    m.hidden = false;
    m.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => opt.actions[+b.dataset.act].run()));
    if (opt.widget && OCR.widgets[opt.widget]) {
      const mount = opt.img && OCR.widgets[opt.widget].onImage ? m.querySelector('.closeup') : m.querySelector('.widget');
      cleanup = OCR.widgets[opt.widget](mount, opt) || null;
    }
    const box = m.querySelector('.box');
    box.tabIndex = -1;
    if (opt.cls && /keypad-box|terminal-box/.test(opt.cls)) box.focus({ preventScroll: true });
    else { const f = box.querySelector('.x'); if (f) f.focus({ preventScroll: true }); }
    return box;
  }

  // B7: Anzeigedauer nach Textlänge (zu zweit vorlesen), optional anklickbar
  function toast(text, onClick) {
    const t = document.createElement(onClick ? 'button' : 'div');
    t.className = 'toast' + (onClick ? ' clickable' : ''); t.textContent = text;
    if (onClick) t.addEventListener('click', () => { t.remove(); onClick(); });
    $('toasts').appendChild(t);
    const ms = Math.max(3500, text.length * 60);
    setTimeout(() => t.classList.add('out'), ms);
    setTimeout(() => t.remove(), ms + 600);
  }

  function fx(name) {
    const b = document.body, fl = $('flash');
    const pulse = (el, cls, ms) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); };
    if (name === 'flicker') { OCR.audio.play('flicker'); if (!reduced) pulse(b, 'fx-flicker', 900); }
    if (name === 'vibrate') { OCR.audio.play('vibrate'); if (navigator.vibrate) navigator.vibrate([200, 100, 200]); pulse($('btn-phone'), 'fx-vibrate', 900); }
    if (name === 'static') { if (!reduced) pulse(b, 'fx-static', 1600); }
    if (name === 'steam') pulse($('scene'), 'fx-steam', 4000);
    if (name === 'power') { pulse(fl, 'fx-power', 1600); setTimeout(() => OCR.ui.render(true), 700); }
    if (name === 'success') { OCR.audio.play('success'); pulse(fl, 'fx-success', 900); }
  }

  function push(from, text) {
    const s = OCR.state;
    s.unread = (s.unread || 0) + 1;
    OCR.save();
    setTimeout(() => {
      fx('vibrate');
      toast('Neue Nachricht · ' + from + ': „' + text + '“ – klicken zum Lesen', () => OCR.phone.open('sms'));
      OCR.ui.render();
    }, 900);
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!$('modal').hidden) close(); else if (!$('phone').hidden) OCR.phone.close(); else OCR.inv.deselect(); }
  });
  document.addEventListener('click', e => {
    if (e.target.closest('[data-close]')) close();
    else if (e.target.id === 'modal' && downOnBackdrop) close();
  });
  let downOnBackdrop = false;
  document.addEventListener('pointerdown', e => { downOnBackdrop = e.target.id === 'modal'; });

  OCR.ui = {
    show, close, toast, fx, push,
    render(full) { OCR.scene.render(full); OCR.invui.render(); OCR.menus.hud(); },
    openPhone: () => OCR.phone.open(),
    finale: () => OCR.finale.show(),
    keypad: opt => OCR.keypad.open(opt),
    textlock: opt => OCR.keypad.text(opt),
    letters: opt => OCR.keypad.letters(opt),
    isOpen: () => !$('modal').hidden
  };
})(window.OCR = window.OCR || {});
