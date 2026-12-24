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
      else { msg.textContent = 'FALSCH. Lies genauer.'; msg.className = 'kp-msg'; OCR.audio.play('error'); inp.select(); form.classList.add('bad'); setTimeout(() => form.classList.remove('bad'), 450); }
    });
  }

  OCR.keypad = { open, text };
})(window.OCR = window.OCR || {});
