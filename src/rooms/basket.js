// Basketball-Minispiel im Keller: 4 Bälle aufheben (Klick), mit dem Zeiger bewegen, über dem Korb fallen lassen
// (zweiter Klick) oder werfen (beim Loslassen Schwung mitnehmen). Treffer werden am Korb gezählt.
// Kein Rätsel – nur eine falsche Fährte. Positionen in Prozent der Szene (1024×540).
(function (OCR) {
  'use strict';
  const $ = id => document.getElementById(id);
  const G = 2600;            // Schwerkraft in px/s² bei 540 px Szenenhöhe (wird skaliert)
  const BOARD = { x: 37.6, y: 44, w: 13.2, h: 15 };  // Brett an der Rückwand (Mitte)
  const RIM = { x: 39.6, y: 58.2, w: 9.2 };          // Ring (Oberkante)
  const FLOOR = 93;                                   // Boden (Unterkante der Bälle) in %
  const R = 2.3;                                      // Ballradius in % der Szenenbreite
  let layer = null, balls = [], held = null, raf = 0, last = 0, W = 0, H = 0, moved = false, downAt = null, track = [];

  const px = () => { const r = $('scene').getBoundingClientRect(); W = r.width; H = r.height; return r; };
  const rad = () => R / 100 * W;

  function mount() {
    if (layer) return;
    px();
    layer = document.createElement('div');
    layer.id = 'basket';
    layer.innerHTML = `<div class="b-board" style="left:${BOARD.x}%;top:${BOARD.y}%;width:${BOARD.w}%;height:${BOARD.h}%">
        <div class="b-square"></div><div class="b-score"><small>TREFFER</small><b>${OCR.state.korb || 0}</b></div></div>
      <div class="b-rim" style="left:${RIM.x}%;top:${RIM.y}%;width:${RIM.w}%"></div>
      <div class="b-net" style="left:${RIM.x + 0.6}%;top:${RIM.y + 0.8}%;width:${RIM.w - 1.2}%"></div>` +
      [0, 1, 2, 3].map(i => `<div class="b-ball" data-b="${i}"></div>`).join('');
    $('scene').appendChild(layer);
    balls = [0, 1, 2, 3].map(i => ({ el: layer.querySelector(`[data-b="${i}"]`), x: (18 + i * 9) / 100 * W, y: FLOOR / 100 * H - rad(), vx: 0, vy: 0, rest: true, scored: false }));
    balls.forEach(b => b.el.addEventListener('pointerdown', e => pick(b, e)));
    $('scene').addEventListener('pointermove', move);
    $('scene').addEventListener('pointerup', up, true);
    $('scene').addEventListener('click', clickDrop, true);
    window.addEventListener('resize', rescale);
    draw();
    last = performance.now(); raf = requestAnimationFrame(step);
  }

  function unmount() {
    if (!layer) return;
    cancelAnimationFrame(raf);
    $('scene').removeEventListener('pointermove', move);
    $('scene').removeEventListener('pointerup', up, true);
    $('scene').removeEventListener('click', clickDrop, true);
    window.removeEventListener('resize', rescale);
    layer.remove(); layer = null; balls = []; held = null;
    document.body.classList.remove('holding-ball');
  }

  function rescale() { const oW = W, oH = H; px(); if (!oW) return; balls.forEach(b => { b.x *= W / oW; b.y *= H / oH; }); draw(); }

  function local(e) { const r = $('scene').getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }; }

  function pick(b, e) {
    if (held) return;
    e.stopPropagation(); e.preventDefault();
    held = b; b.rest = false; b.vx = b.vy = 0; b.scored = false; moved = false; downAt = local(e); track = [downAt];
    document.body.classList.add('holding-ball');
    OCR.audio.play('click');
  }

  function move(e) {
    if (!held) return;
    const p = local(e);
    held.x = Math.max(rad(), Math.min(W - rad(), p.x)); held.y = Math.max(rad(), Math.min(FLOOR / 100 * H - rad(), p.y));
    track.push(p); if (track.length > 6) track.shift();
    if (downAt && Math.hypot(p.x - downAt.x, p.y - downAt.y) > 10) moved = true;
    draw();
  }

  // Ziehen und loslassen = werfen; nur Klick = Ball hängt am Zeiger bis zum nächsten Klick
  function up(e) { if (held && moved && downAt) { e.stopPropagation(); drop(); } downAt = null; }
  function clickDrop(e) {
    if (!held) return;
    e.stopPropagation(); e.preventDefault();
    if (downAt === null && !justPicked) drop();
    justPicked = false;
  }
  let justPicked = false;
  document.addEventListener('pointerup', () => { if (held && !moved && downAt) justPicked = true; }, true);

  function drop() {
    const b = held; held = null;
    document.body.classList.remove('holding-ball');
    if (track.length > 1) {
      const a = track[0], z = track[track.length - 1], dt = Math.max(16, z.t - a.t) / 1000;
      b.vx = Math.max(-1800, Math.min(1800, (z.x - a.x) / dt)) * 0.6;
      b.vy = Math.max(-1800, Math.min(1800, (z.y - a.y) / dt)) * 0.6;
    }
    track = [];
  }

  function step(t) {
    const dt = Math.min(0.033, (t - last) / 1000); last = t;
    const g = G * (H / 540), r = rad(), floor = FLOOR / 100 * H;
    const rimY = RIM.y / 100 * H, rimL = RIM.x / 100 * W, rimR = (RIM.x + RIM.w) / 100 * W;
    for (const b of balls) {
      if (b === held || b.rest) continue;
      const prevY = b.y;
      b.vy += g * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      // Brett hängt frontal an der Rückwand – Bälle fliegen davor, kein seitlicher Abpraller
      // Ringkanten prallen ab
      for (const cx of [rimL, rimR]) {
        const d = Math.hypot(b.x - cx, b.y - rimY);
        if (d < r && d > 0) { const nx = (b.x - cx) / d, ny = (b.y - rimY) / d; b.x = cx + nx * r; b.y = rimY + ny * r; const dot = b.vx * nx + b.vy * ny; if (dot < 0) { b.vx -= 1.6 * dot * nx; b.vy -= 1.6 * dot * ny; } }
      }
      // Treffer: Mitte fällt von oben durch den Ring
      if (!b.scored && b.vy > 0 && prevY < rimY && b.y >= rimY && b.x > rimL + r * 0.4 && b.x < rimR - r * 0.4) { b.scored = true; score(); b.vx *= 0.3; }
      // Wände und Boden
      if (b.x < r) { b.x = r; b.vx *= -0.5; } if (b.x > W - r) { b.x = W - r; b.vx *= -0.5; }
      if (b.y > floor - r) {
        b.y = floor - r;
        if (Math.abs(b.vy) > 160) OCR.audio.play('bounce');
        b.vy *= -0.5; b.vx *= 0.82;
        if (Math.abs(b.vy) < 60 && Math.abs(b.vx) < 25) { b.vy = 0; b.vx = 0; b.rest = true; }
      }
    }
    draw();
    raf = requestAnimationFrame(step);
  }

  function draw() {
    const r = rad();
    for (const b of balls) {
      b.el.style.width = b.el.style.height = (2 * r) + 'px';
      b.el.style.transform = `translate(${b.x - r}px, ${b.y - r}px) rotate(${(b.x / r) * 30}deg)`;
      b.el.classList.toggle('held', b === held);
    }
  }

  function score() {
    const s = OCR.state; s.korb = (s.korb || 0) + 1; OCR.save();
    const el = layer.querySelector('.b-score b'); el.textContent = s.korb;
    layer.querySelector('.b-board').classList.remove('hit'); void layer.offsetWidth; layer.querySelector('.b-board').classList.add('hit');
    layer.querySelector('.b-net').classList.remove('swish'); void layer.offsetWidth; layer.querySelector('.b-net').classList.add('swish');
    OCR.audio.play('swish');
    if (s.korb === 4) setTimeout(() => OCR.ui.toast('Vier Treffer. Irgendwo klickt etwas … oder doch nicht?'), 600);
  }

  OCR.basket = { mount, unmount, _state: () => ({ balls: balls.map(b => ({ x: b.x, y: b.y, rest: b.rest })), held: !!held }) };
})(window.OCR = window.OCR || {});
