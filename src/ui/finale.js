// Finale: Brief, Auflösung, Statistik.
(function (OCR) {
  'use strict';
  function show() {
    const s = OCR.state, F = OCR.story.finale, el = document.getElementById('finale'), L = OCR.personal.letter || {};
    // A7: aktive Spielzeit; ältere Spielstände ohne Zähler fallen auf Start→Ende zurück
    const ms = s.play > 0 ? s.play : (s.end || Date.now()) - (s.t0 || Date.now());
    const min = Math.max(1, Math.round(ms / 60000));
    const solved = ['spind', 'bue', 'lap', 'safe', 'hf', 'klappe', 'lager', 'power', 'final', 'nerds'].filter(OCR.flag).length;
    const hints = Object.keys(s.hints).length;
    el.innerHTML = `<div class="fin-bg" style="background-image:url(assets/rooms/technik.jpg)"></div><div class="fin-inner">
      <p class="cd-kicker">24.12.2026 · IronVault Fitness · Technikraum</p>
      <h1>OPERATION<br><span>CHRISTMAS REP</span></h1>
      <p class="fin-lead">Die Geschenke lösen sich von der Kette. Darunter ein Umschlag in seiner Handschrift.</p>
      <div class="fin-letter">${F.letter.map(p => `<p>${p}</p>`).join('')}${L.niklas ? `<p>${OCR.esc(L.niklas)}</p>` : ''}${L.elisa ? `<p>${OCR.esc(L.elisa)}</p>` : ''}${L.sign ? `<p class="sign">${OCR.esc(L.sign)}</p>` : ''}</div>
      <p class="fin-reveal">${F.reveal.replace('Euer Spielmacher.', 'Euer ' + OCR.esc(L.sign || 'Spielmacher') + '.')}</p>
      <p class="fin-ps">${F.ps}</p>
      <div class="fin-stats"><div><b>${min}</b><small>Minuten</small></div><div><b>${solved}/10</b><small>Rätsel</small></div><div><b>${hints}</b><small>Hilfen</small></div></div>
      <section class="credits"><h2>Abspann</h2><p class="fin-lead">Das Beweismaterial der letzten Monate.</p>
        <div class="credit-videos">${OCR.personal.videos.map(v => `<figure><video src="assets/personal/${v.src}.mp4" controls playsinline preload="metadata"></video><figcaption>${v.cap}</figcaption></figure>`).join('')}</div>
        <div class="credit-photos">${OCR.personal.spind.concat([{ img: OCR.personal.poster.img, cap: OCR.personal.poster.title }]).map((p, i) => `<figure style="--r:${[-3, 2, -1.5, 3][i % 4]}deg"><img src="assets/personal/${p.img}.jpg" alt="" loading="lazy"><figcaption>${p.cap}</figcaption></figure>`).join('')}</div>
        <p class="fin-ps">Frohe Weihnachten, Niklas und Elisa.</p>
        ${OCR.personal.realWorld ? `<div class="real-world">${OCR.esc(OCR.personal.realWorld)}</div>` : ''}</section>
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
