// HUD-Menüs: Kapitel (mit erster Nachricht), gestufte Hilfe, Lupe, Handy, Ton, Vollbild, Einstellungen. Plus Intro-Nachricht.
(function (OCR) {
  'use strict';
  const $ = id => document.getElementById(id);
  const S = () => OCR.state;

  const CHAPTERS = [
    ['Das verlassene Gym', 'phone'], ['Spind 12', 'spind'], ['Das Büro', 'bue'], ['Der Laptop', 'lap'],
    ['Tafel und Tresor', 'safe'], ['Die Melodie', 'hf'], ['Dampf', 'klappe'], ['Die Tür ganz hinten', 'lager'],
    ['Stromausfall', 'power'], ['Der letzte Satz', 'final'], ['Fünf Kugeln', 'nerds']
  ];

  function intro(again) {
    OCR.ui.show({ title: again ? 'Die erste Nachricht' : 'Neue Nachricht · 00:00', cls: 'letter', queue: !again, closeLabel: again ? 'Zurück' : 'Ins Studio',
      html: OCR.story.intro.map(p => `<p>${p}</p>`).join(''),
      onClose: again ? null : () => { S().intro = 1; OCR.save(); OCR.tutorial.start(() => OCR.ui.toast('Irgendwo am Empfang leuchtet etwas.')); } });
  }

  const M = {
    tasks() {
      const cur = CHAPTERS.findIndex(c => !OCR.flag(c[1]));
      OCR.ui.show({ title: 'Kapitel', html: '<ol class="chapters">' + CHAPTERS.map((c, i) =>
        `<li class="${OCR.flag(c[1]) ? 'done' : i === cur ? 'cur' : 'todo'}">${i <= cur || cur < 0 || OCR.flag(c[1]) ? c[0] : '???'}</li>`).join('') + '</ol>',
        actions: [{ label: 'Erste Nachricht lesen', run: () => intro(true) }] });
    },
    help() {
      const i = OCR.hintStep(), st = OCR.hints[i];
      const rows = st.h.map((t, k) => S().hints[i + '-' + k]
        ? `<p class="hint">💡 ${t}</p>`
        : (k === 0 || S().hints[i + '-' + (k - 1)]) ? `<p><button class="btn" data-hint="${k}">${['Kleiner Anstoß', 'Wie geht das?', 'Lösung zeigen'][k]}</button></p>` : '');
      const box = OCR.ui.show({ title: 'Hilfe · ' + st.title, html: '<p class="dim">Hilfe zum aktuellen Rätsel – Stufe für Stufe.</p>' + rows.join('') +
        '<hr><p class="dim small">Steuerung: Mit der Maus über das Bild fahren – untersuchbare Stellen leuchten auf – und klicken. Gegenstand im Inventar anklicken, dann auf ein Ziel oder einen anderen Gegenstand klicken. Ein zweiter Klick auf den gewählten Gegenstand zeigt ihn groß; Gegenstände lassen sich auch aufs Ziel ziehen, Rechtsklick legt sie zurück.</p>' + OCR.keys.helpTable() });
      box.querySelectorAll('[data-hint]').forEach(b => b.addEventListener('click', () => { S().hints[i + '-' + b.dataset.hint] = 1; OCR.save(); M.help(); }));
    },
    lens: () => OCR.scene.lens(),
    full() {
      // B1: Vollbild – Fehler (z. B. eingebettete Ansicht) still ignorieren
      try {
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => OCR.ui.toast('Vollbild ist in diesem Browser nicht verfügbar – F11 geht meistens.'));
      } catch (e) { OCR.ui.toast('Vollbild ist in diesem Browser nicht verfügbar – F11 geht meistens.'); }
    },
    phone: () => OCR.ui.openPhone(),
    sound() { S().sound = S().sound ? 0 : 1; OCR.save(); OCR.audio.ambience(!!S().sound); hud(); OCR.ui.toast(S().sound ? 'Ton an' : 'Ton aus'); },
    settings() {
      const box = OCR.ui.show({ title: 'Einstellungen', html: '<p>Der Fortschritt wird automatisch auf diesem Gerät gespeichert.</p>',
        actions: [{ label: 'Neu beginnen', run: () => {
          box.querySelector('.body').innerHTML = '<p><b>Wirklich alles zurücksetzen?</b> Der gesamte Fortschritt geht verloren.</p>';
          box.querySelector('.actions').innerHTML = '<button class="btn btn-danger" data-reset>Ja, neu beginnen</button><button class="btn btn-ghost" data-close>Abbrechen</button>';
          box.querySelector('[data-reset]').addEventListener('click', () => { OCR.reset(); location.reload(); });
        } }] });
    }
  };

  function hud() {
    const s = S();
    $('btn-phone').hidden = !OCR.inv.has('handy');
    const b = $('badge'); b.hidden = !s.unread; b.textContent = s.unread || '';
    $('btn-sound').classList.toggle('off', !s.sound);
    $('btn-full').classList.toggle('on', !!document.fullscreenElement);
  }

  function init() {
    document.addEventListener('fullscreenchange', () => { hud(); OCR.scene.layout(); });
    $('menu').addEventListener('click', e => { const b = e.target.closest('[data-menu]'); if (b) { OCR.audio.play('click'); M[b.dataset.menu](); } });
  }
  OCR.menus = { init, hud, intro, M };
})(window.OCR = window.OCR || {});
