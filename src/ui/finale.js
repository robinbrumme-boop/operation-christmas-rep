// Finale: Brief, Auflösung, Statistik.
(function (OCR) {
  'use strict';
  function show() {
    const s = OCR.state, F = OCR.story.finale, el = document.getElementById('finale');
    const min = Math.max(1, Math.round(((s.end || Date.now()) - (s.t0 || Date.now())) / 60000));
    const solved = ['spind', 'bue', 'lap', 'safe', 'hf', 'klappe', 'lager', 'power', 'final'].filter(OCR.flag).length;
    const hints = Object.keys(s.hints).length;
    el.innerHTML = `<div class="fin-bg" style="background-image:url(assets/rooms/technik.jpg)"></div><div class="fin-inner">
      <p class="cd-kicker">24.12.2026 · IronVault Fitness · Technikraum</p>
      <h1>OPERATION<br><span>CHRISTMAS REP</span></h1>
      <p class="fin-lead">Die Geschenke lösen sich von der Kette. Darunter ein Umschlag in seiner Handschrift.</p>
      <div class="fin-letter">${F.letter.map(p => `<p>${p}</p>`).join('')}</div>
      <p class="fin-reveal">${F.reveal}</p>
      <p class="fin-ps">${F.ps}</p>
      <div class="fin-stats"><div><b>${min}</b><small>Minuten</small></div><div><b>${solved}/9</b><small>Rätsel</small></div><div><b>${hints}</b><small>Hilfen</small></div></div>
      <button class="btn btn-ghost" data-replay>Noch einmal spielen</button></div>`;
    el.hidden = false;
    OCR.audio.ambience(false);
    OCR.audio.play('bell');
    el.querySelector('[data-replay]').addEventListener('click', () => {
      el.querySelector('[data-replay]').outerHTML = '<p>Wirklich von vorne? <button class="btn btn-danger" data-yes>Ja</button></p>';
      el.querySelector('[data-yes]').addEventListener('click', () => { OCR.reset(); location.reload(); });
    });
  }
  OCR.finale = { show };
})(window.OCR = window.OCR || {});
