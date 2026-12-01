// Einstieg: Countdown → Titel → Spiel. Interne Vorschau: ?vorschau=studio
(function (OCR) {
  'use strict';
  const $ = id => document.getElementById(id);
  const preview = new URLSearchParams(location.search).get('vorschau') === 'studio';

  function enterGame() {
    const s = OCR.state;
    $('title').hidden = true;
    $('game').hidden = false;
    document.body.classList.add('playing');
    if (!s.t0) { s.t0 = Date.now(); OCR.save(); }
    OCR.ui.render(true);
    OCR.scene.preload();
    OCR.audio.unlock();
    OCR.audio.ambience(!!s.sound);
    if (s.flags.end) return OCR.ui.finale();
    if (!s.intro) setTimeout(() => OCR.menus.intro(false), 600); // A1: wird bei offenem Fenster eingereiht, nie übersprungen
    else if (!s.tut) setTimeout(() => { if (!OCR.ui.isOpen()) OCR.tutorial.start(); }, 700); // neue Steuerung auch für laufende Spielstände erklären
    startClock();
  }

  // A7: nur aktiv gespielte Zeit zählen (sichtbarer Tab, Spiel offen, Finale noch nicht erreicht)
  let clock = null;
  function startClock() {
    if (clock) return;
    let n = 0;
    clock = setInterval(() => {
      const s = OCR.state;
      if (document.hidden || $('game').hidden || !$('finale').hidden || s.flags.end) return;
      s.play = (s.play || 0) + 1000;
      if (++n % 10 === 0) OCR.save();
    }, 1000);
  }

  function title() {
    if (OCR.state.t0) $('btn-start').textContent = 'Weiterspielen';
    $('title').hidden = false;
    $('btn-start').addEventListener('click', enterGame, { once: true });
  }

  function boot() {
    OCR.load();
    OCR.countdown.snow();
    OCR.scene.init(); OCR.invui.init(); OCR.phone.init(); OCR.menus.init();
    if (preview && new URLSearchParams(location.search).has('hotspots')) document.getElementById('hotspots').classList.add('debug');
    document.addEventListener('visibilitychange', () => { if (!$('game').hidden) OCR.audio.ambience(!document.hidden && !!OCR.state.sound && $('finale').hidden); });
    if (preview || OCR.countdown.live()) title();
    else OCR.countdown.start(title);
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', boot) : boot();
})(window.OCR = window.OCR || {});
