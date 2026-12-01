// B5: Kurze Einführung nach der ersten Nachricht – drei Hinweisblasen direkt an den Bedienelementen.
(function (OCR) {
  'use strict';
  const $ = id => document.getElementById(id);
  const STEPS = [
    { at: () => $('scene'), place: 'center', text: '<b>Umsehen.</b> Fahrt mit der Maus über das Bild – alles, was man untersuchen kann, leuchtet auf. Klicken zum Untersuchen. Die Pfeile am Rand führen in andere Räume.' },
    { at: () => $('inventory'), place: 'above', text: '<b>Gegenstände</b> landen hier unten. Anklicken, dann auf das Ziel im Bild klicken – oder direkt hinziehen. Ein Gegenstand auf einen anderen kombiniert beide. Rechtsklick legt ihn zurück.' },
    { at: () => document.querySelector('[data-menu="lens"]'), place: 'below', text: '<b>Zettel und Stift bereitlegen!</b> Das Spiel merkt sich nichts für euch – Zahlen, Zeichen und Töne schreibt ihr selbst auf. Leertaste halten zeigt alle Fundstellen, <kbd>H</kbd> öffnet die Hilfe, <kbd>F</kbd> schaltet Vollbild. Viel Glück, ihr zwei.' }
  ];

  function start(done) {
    const s = OCR.state;
    if (s.tut) { if (done) done(); return; }
    const el = $('tutorial');
    let i = 0;
    const finish = () => { el.hidden = true; el.innerHTML = ''; s.tut = 1; OCR.save(); window.removeEventListener('resize', draw); if (done) done(); };
    function draw() {
      const st = STEPS[i], target = st.at();
      el.hidden = false;
      el.innerHTML = `<div class="tut-dim"></div><div class="tut-bubble ${st.place}" role="dialog" aria-live="polite">
        <p>${st.text}</p><div class="tut-row"><span>${i + 1} / ${STEPS.length}</span>
        <button class="btn btn-ghost" data-tut="skip">Überspringen</button><button class="btn btn-gold" data-tut="next">${i < STEPS.length - 1 ? 'Weiter' : 'Los geht’s'}</button></div></div>`;
      const b = el.querySelector('.tut-bubble'), r = target ? target.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0, bottom: innerHeight / 2 };
      const bw = Math.min(380, innerWidth - 24);
      const x = Math.min(Math.max(12, r.left + r.width / 2 - bw / 2), innerWidth - bw - 12);
      b.style.width = bw + 'px'; b.style.left = x + 'px';
      if (st.place === 'above') b.style.bottom = (innerHeight - r.top + 12) + 'px';
      else if (st.place === 'below') b.style.top = (r.bottom + 12) + 'px';
      else b.style.top = Math.max(12, r.top + r.height / 2 - 70) + 'px';
      if (target) { target.classList.add('tut-focus'); setTimeout(() => target.classList.remove('tut-focus'), 10); }
      el.querySelector('[data-tut="next"]').focus({ preventScroll: true });
    }
    el.onclick = e => {
      const a = e.target.closest('[data-tut]'); if (!a) return;
      OCR.audio.play('click');
      if (a.dataset.tut === 'skip' || ++i >= STEPS.length) finish(); else draw();
    };
    el.onkeydown = e => { if (e.key === 'Escape') finish(); };
    window.addEventListener('resize', draw);
    draw();
  }
  OCR.tutorial = { start };
})(window.OCR = window.OCR || {});
