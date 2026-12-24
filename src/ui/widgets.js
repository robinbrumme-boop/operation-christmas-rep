// Interaktive Rätsel-Ansichten im Untersuchungsfenster. Jede Funktion bekommt den Mount-Knoten und gibt optional eine Aufräumfunktion zurück.
(function (OCR) {
  'use strict';
  const W = {};
  const pos = (el, e) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

  // UV-Lampe: Schrift erscheint nur im Lichtkegel um den Zeiger.
  W.uv = function (mount) {
    const ov = mount.querySelector('.overlay');
    ov.classList.add('uv-ink');
    mount.classList.add('uv-mode');
    const move = e => { const [x, y] = pos(mount, e); mount.style.setProperty('--x', x + 'px'); mount.style.setProperty('--y', y + 'px'); };
    mount.addEventListener('pointermove', move); mount.addEventListener('pointerdown', move);
    mount.style.setProperty('--x', '50%'); mount.style.setProperty('--y', '40%');
  };
  W.uv.onImage = true;

  // Beschlagener Spiegel: Nebel auf Canvas, wegwischen mit Finger/Maus.
  W.steam = function (mount) {
    const ov = mount.querySelector('.overlay'); ov.classList.add('steam-ink');
    const c = document.createElement('canvas'); c.className = 'fog'; mount.appendChild(c);
    const g = c.getContext('2d');
    const size = () => {
      c.width = mount.clientWidth; c.height = mount.clientHeight;
      const grd = g.createLinearGradient(0, 0, 0, c.height);
      grd.addColorStop(0, 'rgba(205,220,215,.93)'); grd.addColorStop(1, 'rgba(170,190,185,.95)');
      g.globalCompositeOperation = 'source-over'; g.fillStyle = grd; g.fillRect(0, 0, c.width, c.height);
      for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.15})`; g.beginPath(); g.arc(Math.random() * c.width, Math.random() * c.height, Math.random() * 3 + 1, 0, 7); g.fill(); }
    };
    requestAnimationFrame(size);
    let down = false, last = null;
    const wipe = e => {
      const [x, y] = pos(c, e);
      g.globalCompositeOperation = 'destination-out';
      g.lineCap = 'round'; g.lineWidth = Math.max(36, c.width / 14);
      g.beginPath(); g.moveTo(...(last || [x, y])); g.lineTo(x, y); g.stroke();
      last = [x, y];
    };
    c.addEventListener('pointerdown', e => { down = true; last = null; wipe(e); });
    c.addEventListener('pointermove', e => { if (down || e.pointerType === 'mouse') wipe(e); });
    c.addEventListener('pointerleave', () => { last = null; });
    const up = () => { down = false; last = null; };
    window.addEventListener('pointerup', up);
    return () => window.removeEventListener('pointerup', up);
  };
  W.steam.onImage = true;

  // Whiteboard: Handschrift als HTML-Overlay über dem leeren Whiteboard-Bild.
  W.board = function (mount) {
    const ov = mount.querySelector('.overlay');
    ov.classList.add('board-ink');
    const img = mount.querySelector('img');
    if (img) img.classList.add('zoom-board');
    ov.innerHTML = `<div class="col"><b>Plan</b><span>1 Klimmzüge ●</span><span>2 Kreuzheben ▲</span><span>3 Schulterdrücken ■</span><span>4 Dips ◆</span></div>
      <div class="col"><b>Stufen</b><span>▲ + ▲ = 6</span><span>▲ + ● = 10</span><span>● − ■ = 2</span><span>■ + ▲ + ◆ = 12</span></div>
      <div class="strike">Max Bankdrücken 140 kg</div>`;
    OCR.clue('Whiteboard: ▲+▲=6, ▲+●=10, ●−■=2, ■+▲+◆=12. Plan: ● ▲ ■ ◆.');
  };
  W.board.onImage = true;

  // Equalizer-Balken: Höhe = Tonhöhe. Macht das Audio-Rätsel auch ohne Ton lösbar.
  function bars(el, n) { el.style.setProperty('--h', (20 + n * 18) + '%'); el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }

  W.speaker = function (mount) {
    mount.innerHTML = `<div class="speaker"><div class="grill"><i></i></div><div class="eq"><span></span></div>
      <button class="btn btn-gold" data-play>▶ Abspielen</button></div>`;
    const bar = mount.querySelector('.eq span');
    let timers = [];
    mount.querySelector('[data-play]').addEventListener('click', () => {
      OCR.audio.unlock();
      OCR.audio.tones('2413');
      timers.forEach(clearTimeout);
      timers = [...'2413'].map((d, i) => setTimeout(() => bars(bar, +d), i * 800));
    });
    return () => timers.forEach(clearTimeout);
  };

  W.dumbbells = function (mount) {
    mount.innerHTML = `<div class="dumbbells">${[1, 2, 3, 4].map(n => `<button class="db" data-n="${n}"><span class="eq"><span></span></span><b>${n}</b></button>`).join('')}</div>`;
    mount.querySelectorAll('.db').forEach(b => b.addEventListener('click', () => {
      const n = +b.dataset.n; OCR.audio.note(n); bars(b.querySelector('.eq span'), n);
    }));
  };

  // Funkgerät: Morse per Ton UND blinkender Lampe.
  W.morse = function (mount) {
    mount.innerHTML = `<div class="radio"><span class="led"></span><span class="freq">146.520 MHz</span><button class="btn btn-gold" data-play>▶ Signal empfangen</button></div>`;
    const led = mount.querySelector('.led'); let busy = false;
    mount.querySelector('[data-play]').addEventListener('click', () => {
      if (busy) return; busy = true;
      OCR.audio.unlock();
      const ms = OCR.audio.morse('6038', onoff => led.classList.toggle('on', onoff));
      setTimeout(() => { busy = false; }, ms + 200);
    });
  };

  // Laptop-Posteingang auf dem Bildschirm.
  W.mail = function (mount) {
    const ov = mount.querySelector('.overlay'); ov.classList.add('screen');
    ov.innerHTML = `<div class="mail"><div class="mail-h">Posteingang (1)</div>
      <div class="mail-m"><b>Von: mir · An: mich · 23.12. 22:58</b><p>Der Keller-Hinweis stammt nicht von mir. Vertraut ihm nicht.</p><p>Die Wahrheit liegt im Gym. Die Tür ganz hinten. Die Zeit läuft.</p></div></div>`;
  };
  W.mail.onImage = true;

  OCR.widgets = W;
})(window.OCR = window.OCR || {});
