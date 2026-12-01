// Namensraum + kleine Helfer. Wird als erstes Script geladen.
(function (OCR) {
  'use strict';
  OCR.version = '2.5.1';
  // Versionsnummer an Bild-Adressen: nach Updates keine alten Bilder aus dem Cache
  OCR.url = p => p + '?v=' + OCR.version;
  // Spielstart: 24.12.2026 00:00 Uhr deutscher Zeit (MEZ = UTC+1)
  OCR.START_UTC = Date.UTC(2026, 11, 23, 23, 0, 0);

  OCR.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Minimaler Event-Bus: Logik meldet Ereignisse, UI/Audio hören zu.
  const listeners = {};
  OCR.on = (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); };
  OCR.emit = (ev, data) => { (listeners[ev] || []).forEach(fn => { try { fn(data); } catch (e) { console.error(e); } }); };
})(window.OCR = window.OCR || {});
