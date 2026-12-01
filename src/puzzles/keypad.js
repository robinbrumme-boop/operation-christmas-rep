// Zahlenschloss + Texteingabe. Prüfung ausschließlich über OCR.codes.check().
(function (OCR) {
  'use strict';
  function open({ id, title, sub, img, onSolved }) {
    const def = OCR.codes.def(id);
    let v = '';
    const box = OCR.ui.show({ title, img, cls: 'keypad-box', html: `${sub ? `<p>${sub}</p>` : ''}
      <div class="kp-display" aria-live="polite">${'<i></i>'.repeat(def.len)}</div>
      <div class="kp">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, 'OK'].map(k => `<button data-k="${k}" class="${k === 'OK' ? 'ok' : ''}">${k === 'C' ? '⌫' : k}</button>`).join('')}</div>
      <p class="kp-msg"></p>` });
    const disp = box.querySelector('.kp-display'), msg = box.querySelector('.kp-msg');
    const draw = () => disp.querySelectorAll('i').forEach((el, i) => { el.textContent = v[i] ? '●' : ''; el.classList.toggle('filled', !!v[i]); });
    const press = k => {
      if (disp.classList.contains('ok')) return;
      if (k === 'C') { v = v.slice(0, -1); OCR.audio.play('key'); }
      else if (k === 'OK') {
        if (v.length < def.len) { msg.textContent = `${def.len} Ziffern.`; OCR.audio.play('locked'); return; }
        if (OCR.codes.check(id, v)) {
          disp.classList.add('ok'); msg.textContent = 'Entriegelt.'; OCR.audio.play('unlock');
          setTimeout(() => { if (document.contains(box)) OCR.ui.close(); onSolved(); }, 650);
        } else {
          disp.classList.add('bad'); msg.textContent = 'Falscher Code.'; OCR.audio.play('error'); v = '';
          setTimeout(() => disp.classList.remove('bad'), 450);
        }
      } else if (v.length < def.len) { v += k; OCR.audio.play('key'); if (v.length === def.len) msg.textContent = ''; }
      draw();
    };
    box.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => press(b.dataset.k)));
    const kd = e => {
      if (!document.contains(box)) return;
      if (/^[0-9]$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('C'); else if (e.key === 'Enter') press('OK'); else return;
      e.preventDefault();
    };
    document.addEventListener('keydown', kd);
    const obs = new MutationObserver(() => { if (!document.contains(box)) { document.removeEventListener('keydown', kd); obs.disconnect(); } });
    obs.observe(document.getElementById('modal'), { childList: true });
  }

  function text({ id, title, html, onSolved }) {
    const box = OCR.ui.show({ title, cls: 'terminal-box', html: `${html}<form class="tl"><span>&gt;</span><input autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Antwort"><button class="btn">⏎</button></form><p class="kp-msg"></p>` });
    const form = box.querySelector('form'), inp = form.querySelector('input'), msg = box.querySelector('.kp-msg');
    setTimeout(() => inp.focus(), 50);
    let solved = false;
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (solved) return;
      if (OCR.codes.check(id, inp.value)) { solved = true; msg.textContent = 'ZUGANG GEWÄHRT'; msg.className = 'kp-msg good'; setTimeout(() => { if (document.contains(box)) OCR.ui.close(); onSolved(); }, 700); }
      else { msg.textContent = OCR.codes.near(id, inp.value) || 'FALSCH. Lest genauer.'; msg.className = 'kp-msg'; OCR.audio.play('error'); inp.select(); form.classList.add('bad'); setTimeout(() => form.classList.remove('bad'), 450); }
    });
  }

  // Buchstabenschloss mit Rädern: ▲/▼ klicken oder einfach tippen
  function letters({ id, title, sub, onSolved }) {
    const len = OCR.codes.def(id).len, A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const v = Array(len).fill(0); let pos = 0, solved = false;
    const wheels = v.map((_, i) => `<div class="wheel" data-i="${i}"><button data-d="-1" aria-label="Rad ${i + 1} hoch">▲</button><b>A</b><small>${i + 1}</small><button data-d="1" aria-label="Rad ${i + 1} runter">▼</button></div>`).join('');
    const box = OCR.ui.show({ title, cls: 'keypad-box letters-box', html: (sub ? `<p>${sub}</p>` : '') +
      `<div class="wheels">${wheels}</div><p class="dim small">Räder klicken oder Buchstaben tippen · Enter öffnet</p>` +
      '<p><button class="btn btn-gold" data-open>Öffnen</button></p><p class="kp-msg"></p>' });
    const msg = box.querySelector('.kp-msg');
    const draw = () => box.querySelectorAll('.wheel').forEach((w, i) => { w.querySelector('b').textContent = A[v[i]]; w.classList.toggle('cur', i === pos); });
    const tryOpen = () => {
      if (solved) return;
      const word = v.map(i => A[i]).join('');
      if (OCR.codes.check(id, word)) {
        solved = true; box.querySelector('.wheels').classList.add('ok'); msg.textContent = 'Klick.'; msg.className = 'kp-msg good'; OCR.audio.play('unlock');
        setTimeout(() => { if (document.contains(box)) OCR.ui.close(); onSolved(); }, 800);
      } else {
        msg.textContent = 'Das Schloss bleibt zu.'; msg.className = 'kp-msg'; OCR.audio.play('error');
        const w = box.querySelector('.wheels'); w.classList.add('bad'); setTimeout(() => w.classList.remove('bad'), 450);
      }
    };
    box.querySelectorAll('.wheel').forEach(w => w.addEventListener('click', e => {
      const i = +w.dataset.i, d = e.target.closest('[data-d]'); pos = i;
      if (d) { v[i] = (v[i] + +d.dataset.d + 26) % 26; OCR.audio.play('key'); }
      draw();
    }));
    box.querySelector('[data-open]').addEventListener('click', tryOpen);
    const kd = e => {
      if (!document.contains(box)) return document.removeEventListener('keydown', kd);
      const k = e.key.length === 1 ? e.key.toUpperCase() : e.key;
      if (/^[A-Z]$/.test(k)) { v[pos] = A.indexOf(k); pos = Math.min(len - 1, pos + 1); OCR.audio.play('key'); }
      else if (k === 'ArrowUp') v[pos] = (v[pos] + 25) % 26;
      else if (k === 'ArrowDown') v[pos] = (v[pos] + 1) % 26;
      else if (k === 'ArrowLeft' || k === 'Backspace') pos = Math.max(0, pos - 1);
      else if (k === 'ArrowRight') pos = Math.min(len - 1, pos + 1);
      else if (k === 'Enter') { e.preventDefault(); return tryOpen(); }
      else return;
      e.preventDefault(); draw();
    };
    document.addEventListener('keydown', kd);
    draw();
  }

  OCR.keypad = { open, text, letters };
})(window.OCR = window.OCR || {});
