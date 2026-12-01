// Countdown bis 24.12.2026 00:00 (MEZ) + Schneefall.
(function (OCR) {
  'use strict';
  const $ = id => document.getElementById(id);
  let iv = null;

  function tick(onDone) {
    let d = OCR.START_UTC - Date.now();
    if (d <= 0) { clearInterval(iv); $('countdown').hidden = true; onDone(); return; }
    const parts = [864e5, 36e5, 6e4, 1e3].map(u => { const x = Math.floor(d / u); d -= x * u; return x; });
    $('cd-time').innerHTML = parts.map((x, i) => `<div><b>${String(x).padStart(2, '0')}</b><small>${['Tage', 'Std', 'Min', 'Sek'][i]}</small></div>`).join('');
  }

  function start(onDone) { $('countdown').hidden = false; tick(onDone); iv = setInterval(() => tick(onDone), 1000); }

  function snow() {
    const cv = $('snow'), cx = cv.getContext('2d');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fl = Array.from({ length: reduced ? 25 : 70 }, () => [Math.random() * 2000, Math.random() * 2000, Math.random() * 2 + 0.5]);
    const rs = () => { cv.width = innerWidth; cv.height = innerHeight; };
    rs(); addEventListener('resize', rs);
    (function loop() {
      const inGame = document.body.classList.contains('playing') && document.getElementById('finale').hidden;
      if (inGame && fl.drawn) { cx.clearRect(0, 0, cv.width, cv.height); fl.drawn = false; }
      if (!document.hidden && !inGame) {
        fl.drawn = true;
        cx.clearRect(0, 0, cv.width, cv.height); cx.fillStyle = 'rgba(255,255,255,.55)';
        fl.forEach(f => { f[1] += f[2] * 0.5; f[0] += Math.sin(f[1] / 60) * 0.3; if (f[1] > cv.height) f[1] = -5; cx.beginPath(); cx.arc(f[0] % cv.width, f[1], f[2], 0, 7); cx.fill(); });
      }
      requestAnimationFrame(loop);
    })();
  }

  OCR.countdown = { start, snow, live: () => Date.now() >= OCR.START_UTC };
})(window.OCR = window.OCR || {});
