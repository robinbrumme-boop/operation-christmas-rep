// Szenen-Renderer: Raumbild, Hotspots, Ausgänge, Dunkelheit/Taschenlampe, Schwenk-Position, Raumleiste.
(function (OCR) {
  'use strict';
  const $ = id => document.getElementById(id);
  const A = 1024 / 540;
  let shownRoom = null, titleTimer = null;

  function visible(h) {
    if (h.hideIf && (OCR.flag(h.hideIf) || OCR.inv.has(h.hideIf))) return false;
    if (h.showIf && !OCR.flag(h.showIf)) return false;
    return true;
  }

  function layout() {
    const vp = $('viewport'), sc = $('scene');
    const W = vp.clientWidth, H = vp.clientHeight;
    let h = H, w = H * A;
    if (w > W && W / H < 1) { h = Math.min(H, (W * 2.6) / A); w = h * A; }  // Hochformat: Bild füllt die Höhe, seitlich schwenkbar
    else if (w > W) { w = W; h = W / A; }                                   // Querformat schmal: einpassen
    sc.style.width = w + 'px'; sc.style.height = h + 'px';
    vp.classList.toggle('pan', w > W + 2);
    if (w > W + 2 && OCR.state && !OCR.state.panHint && !document.getElementById('game').hidden) { OCR.state.panHint = 1; OCR.save(); OCR.ui.toast('Zum Umsehen seitlich scrollen · ein breiteres Fenster zeigt alles'); }
  }

  function render(full) {
    const s = OCR.state, room = OCR.rooms[s.room];
    const changed = shownRoom !== s.room;
    const sc = $('scene'), img = $('scene-img');
    if (changed) {
      sc.classList.remove('enter'); void sc.offsetWidth; sc.classList.add('enter');
      img.classList.remove('missing');
      img.src = OCR.url('assets/rooms/' + room.img + '.jpg');
      img.onerror = () => img.classList.add('missing');
      $('room-title').textContent = room.name;
      $('room-title').classList.add('show');
      clearTimeout(titleTimer); titleTimer = setTimeout(() => $('room-title').classList.remove('show'), 2200);
      if (shownRoom) OCR.audio.play('door');
      shownRoom = s.room;
    }
    sc.dataset.room = s.room;
    $('scene-deco').innerHTML = OCR.deco ? OCR.deco.html(s.room) : '';
    sc.classList.toggle('dark', !!room.dark && !OCR.flag('power'));
    sc.classList.toggle('torch', !!room.dark && !OCR.flag('power') && !!s.torch);
    sc.classList.toggle('powered', !!room.dark && OCR.flag('power'));
    sc.classList.toggle('selecting', !!s.sel);

    $('hotspots').innerHTML = room.hotspots.filter(visible).map(h => {
      const locked = h.to && !OCR.roomOpen(h.to) && h.arrow;
      return `<button class="hs ${h.arrow ? 'exit exit-' + h.arrow : ''} ${locked ? 'locked' : ''}" data-hs="${h.id}"
        style="left:${h.x}%;top:${h.y}%;width:${h.w}%;height:${h.h}%" aria-label="${OCR.esc(h.name)}">${h.prop ? `<img class="prop ${h.flat ? 'flat' : ''}" src="assets/${h.prop.includes('/') ? h.prop : 'items/' + h.prop}.jpg" alt="" onerror="this.classList.add('missing')">` : ''}<span>${OCR.esc(h.name)}</span></button>`;
    }).join('');

    // Raumleiste: bereits entdeckte Räume
    $('roombar').innerHTML = OCR.roomOrder.filter(r => s.seen[r]).map(r =>
      `<button data-room="${r}" class="${r === s.room ? 'on' : ''}">${OCR.esc(OCR.rooms[r].short || OCR.rooms[r].name)}</button>`).join('');

    if (changed || full) relayout();
    if (OCR.basket) { if (s.room === 'keller') requestAnimationFrame(() => OCR.basket.mount()); else OCR.basket.unmount(); }
  }

  function relayout() {
    layout();
    const vp = $('viewport'), s = OCR.state;
    requestAnimationFrame(() => {
      const max = vp.scrollWidth - vp.clientWidth;
      vp.scrollLeft = s.scroll[s.room] != null ? s.scroll[s.room] * max : max / 2;
    });
  }

  function init() {
    $('hotspots').addEventListener('click', e => {
      const b = e.target.closest('[data-hs]'); if (!b) return;
      OCR.audio.play('click');
      OCR.act(b.dataset.hs);
    });
    $('roombar').addEventListener('click', e => { const b = e.target.closest('[data-room]'); if (b) OCR.goto(b.dataset.room); });
    const sc = $('scene');
    const torch = e => { const r = sc.getBoundingClientRect(); sc.style.setProperty('--tx', (e.clientX - r.left) + 'px'); sc.style.setProperty('--ty', (e.clientY - r.top) + 'px'); };
    sc.addEventListener('pointermove', torch); sc.addEventListener('pointerdown', torch);
    const vp = $('viewport');
    let st;
    vp.addEventListener('scroll', () => {
      clearTimeout(st);
      st = setTimeout(() => { const max = vp.scrollWidth - vp.clientWidth; if (max > 0) { OCR.state.scroll[OCR.state.room] = +(vp.scrollLeft / max).toFixed(3); OCR.save(); } }, 200);
    }, { passive: true });
    window.addEventListener('resize', () => { if (!$('game').hidden) relayout(); });
    // A2: auch wenn sich nur der verfügbare Platz ändert (Inventar-Statuszeile, Vollbild …)
    if (window.ResizeObserver) new ResizeObserver(() => { if (!$('game').hidden) layout(); }).observe(vp);
    // Zufälliges Flackern der Szene für Atmosphäre
    (function flick() {
      setTimeout(() => {
        if (!document.hidden && !OCR.ui.isOpen() && !$('game').hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          sc.classList.remove('flick'); void sc.offsetWidth; sc.classList.add('flick');
        }
        flick();
      }, 18000 + Math.random() * 25000);
    })();
  }

  // Lupe: zeigt alle Hotspots kurz an
  function lens() { const h = $('hotspots'); h.classList.add('reveal'); setTimeout(() => h.classList.remove('reveal'), 2200); }

  function preload() {
    const list = [];
    Object.values(OCR.rooms).forEach(r => list.push('assets/rooms/' + r.img + '.jpg'));
    ['keller', 'spind_offen', 'whiteboard', 'spiegel', 'funk', 'laptop', 'tresor', 'hantelstaender', 'sicherung', 'duschspiegel'].forEach(c => list.push('assets/closeups/' + c + '.jpg'));
    Object.values(OCR.items).forEach(i => list.push('assets/items/' + i.img + '.jpg'));
    OCR.story.photos.forEach(p => list.push('assets/photos/' + p.img + '.jpg'));
    const idle = window.requestIdleCallback || (cb => setTimeout(cb, 300));
    let i = 0;
    (function next() { if (i >= list.length) return; const im = new Image(); im.onload = im.onerror = () => idle(next); im.src = list[i++]; })();
  }

  OCR.scene = { render, init, lens, layout, preload };
})(window.OCR = window.OCR || {});
