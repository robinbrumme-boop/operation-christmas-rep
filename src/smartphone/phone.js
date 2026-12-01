// Das gefundene Smartphone: Sperrbildschirm, Homescreen und sechs Apps mit eigener Oberfläche.
(function (OCR) {
  'use strict';
  const $ = id => document.getElementById(id);
  const S = () => OCR.state;
  let app = null, sub = null;
  const APPS = [
    ['notes', 'Notizen', '📝'], ['sms', 'Nachrichten', '💬'], ['calls', 'Telefon', '📞'],
    ['photos', 'Fotos', '🖼'], ['calendar', 'Kalender', '📅'], ['torch', 'Taschenlampe', '🔦']
  ];
  const time = () => new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  const visibleSms = who => OCR.story.sms[who].filter(m => !m.if || OCR.flag(m.if));

  function frame(inner, title) {
    return `<div class="phone ${app ? 'app-' + app : 'home'} ${S().torch && app === 'torch' ? 'lit' : ''}">
      <div class="ph-status"><span>${time()}</span><span class="notch"></span><span>LTE ▂▄▆ <b class="batt ${(S().akku || 7) <= 2 ? 'crit' : ''}">${S().akku || 7}%</b></span></div>
      ${title ? `<div class="ph-title">${sub != null ? '<button data-back class="ph-back">‹</button>' : ''}<span>${title}</span></div>` : ''}
      <div class="ph-screen">${inner}</div>
      <div class="ph-nav"><button data-back aria-label="Zurück">◁</button><button data-home aria-label="Home">○</button><button data-off aria-label="Handy weglegen">✕</button></div></div>`;
  }

  const views = {
    home() {
      const unread = S().unread || 0;
      return frame(`<div class="ph-clock">${time()}</div><div class="ph-date">Donnerstag, 24. Dezember</div>
        <div class="ph-apps">${APPS.map(([id, n, ic]) => `<button data-app="${id}"><span class="ic ic-${id}">${ic}${id === 'sms' && unread ? `<i class="dot">${unread}</i>` : ''}</span><small>${n}</small></button>`).join('')}</div>`);
    },
    notes() {
      const N = OCR.story.notes;
      if (sub != null) return frame(`<article class="note-paper"><h4>${N[sub].title}</h4><p>${N[sub].body}</p></article>`, 'Notizen');
      return frame(`<ul class="note-list">${N.map((n, i) => `<li data-sub="${i}"><b>${n.title}</b><span>${n.body.replace(/<[^>]+>/g, ' ').slice(0, 38)}…</span></li>`).join('')}</ul>`, 'Notizen');
    },
    sms() {
      const C = OCR.story.sms;
      if (sub != null) {
        const msgs = visibleSms(sub);
        return frame(`<div class="chat">${msgs.map(m => `<div class="bubble ${m.me ? 'me' : ''}">${OCR.esc(m.t)}${m.tell && OCR.personal.tell ? `<i class="tell">${OCR.esc(OCR.personal.tell)}</i>` : ''}</div>`).join('')}</div>`, sub);
      }
      S().unread = 0; OCR.save(); OCR.menus.hud();
      return frame(`<ul class="threads">${Object.keys(C).map(k => { const m = visibleSms(k); const last = m[m.length - 1];
        return `<li data-sub="${OCR.esc(k)}"><span class="av">${k === 'Unbekannte Nummer' ? '?' : k[0]}</span><div><b>${k}</b><span>${OCR.esc(last.t)}</span></div></li>`; }).join('')}</ul>`, 'Nachrichten');
    },
    calls() {
      return frame(`<ul class="calls">${OCR.story.calls.filter(c => !c.if || OCR.flag(c.if)).map(c => `<li class="${c.dur ? '' : 'missed'}"><span class="dir">${c.dur ? (c.out ? '↗' : '↙') : '✕'}</span>
        <div><b>${c.who}</b><small>${c.dur ? (c.out ? 'Ausgehend' : 'Eingehend') + ' · ' + (+c.dur.split(':')[0]) + ' Min. ' + (+c.dur.split(':')[1]) + ' Sek.' : 'Verpasst'}</small></div><time>${c.at}</time></li>`).join('')}</ul>`, 'Anrufliste');
    },
    photos() {
      const P = OCR.personal.phone.concat(OCR.story.photos, OCR.flag('final') && OCR.personal.finalPhoto ? [OCR.personal.finalPhoto] : []);
      const src = p => `assets/${p.img.includes('/') ? p.img : 'photos/' + p.img}.jpg`;
      if (sub != null) { const p = P[sub]; return frame(`<figure class="photo-full"><img src="${src(p)}" onerror="this.style.visibility='hidden'" alt=""><figcaption><b>${p.title}</b><br>${p.text}</figcaption></figure>`, 'Fotos'); }
      return frame(`<div class="photo-grid">${P.map((p, i) => `<button data-sub="${i}"><img src="${src(p)}" onerror="this.style.visibility='hidden'" alt="${OCR.esc(p.title)}" loading="lazy"></button>`).join('')}</div>`, 'Fotos');
    },
    calendar() {
      const c = OCR.story.calendar;
      const days = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
      // 01.12.2026 ist ein Dienstag → ein leeres Feld
      const cells = ['<span></span>'].concat(Array.from({ length: 31 }, (_, i) => `<span class="${i + 1 === c.marked ? 'mark' : ''} ${i + 1 === 1 ? 'dotd' : ''}">${i + 1}</span>`));
      return frame(`<div class="cal"><h4>Dezember 2026</h4><div class="cal-grid">${days.map(d => `<b>${d}</b>`).join('')}${cells.join('')}</div>
        <div class="cal-entry"><small>01.12.</small> Lichterketten abholen</div><div class="cal-entry hot"><small>24.12. · ganztägig</small>${c.entry}</div></div>`, 'Kalender');
    },
    torch() {
      const on = !!S().torch, uv = OCR.inv.has('uv');
      return frame(`<div class="torch-ui"><button class="torch-btn ${on ? 'on' : ''}" data-torch>${on ? 'AN' : 'AUS'}</button>
        <p>${on ? 'Die Taschenlampe leuchtet.' : 'Taschenlampe'}</p>
        ${uv ? `<button class="btn" data-uvmode>UV-Modus</button><p class="uv-secret" hidden>Der Zettel nennt die Reihenfolge. Die Tür ganz hinten braucht Karte und fünf Ziffern.</p>` : ''}</div>`, 'Taschenlampe');
    }
  };

  function draw() { $('phone').innerHTML = (views[app || 'home'] || views.home)(); }
  function open(startApp) { const p = $('phone'); p.hidden = false; p.classList.add('opening'); setTimeout(() => p.classList.remove('opening'), 400); app = startApp || null; sub = null; OCR.audio.play('click'); draw(); }
  function close() { $('phone').hidden = true; OCR.ui.render(); }

  function init() {
    const ph = $('phone');
    ph.addEventListener('click', e => {
      const t = e.target;
      if (t === ph) return close();
      const a = t.closest('[data-app]'); if (a) { app = a.dataset.app; sub = null; OCR.audio.play('click'); return draw(); }
      const sb = t.closest('[data-sub]'); if (sb) { sub = isNaN(+sb.dataset.sub) ? sb.dataset.sub : +sb.dataset.sub; OCR.audio.play('click'); return draw(); }
      if (t.closest('[data-back]')) { if (sub != null) sub = null; else app = null; return draw(); }
      if (t.closest('[data-home]')) { app = null; sub = null; return draw(); }
      if (t.closest('[data-off]')) return close();
      if (t.closest('[data-torch]')) { S().torch = S().torch ? 0 : 1; OCR.save(); OCR.audio.play('click'); draw(); OCR.ui.render(); if (S().torch && OCR.rooms[S().room].dark && !OCR.flag('power')) { setTimeout(close, 500); if ((S().akku || 7) > 2) setTimeout(() => { S().akku = 2; OCR.save(); OCR.ui.fx('flicker'); OCR.ui.toast('Akku 2 %. Die Taschenlampe flackert – beeilt euch.'); }, 4500); } return; }
      if (t.closest('[data-uvmode]')) { const p = ph.querySelector('.uv-secret'); if (p) p.hidden = !p.hidden; ph.querySelector('.phone').classList.toggle('uv'); }
    });
  }
  OCR.phone = { open, close, init };
})(window.OCR = window.OCR || {});
