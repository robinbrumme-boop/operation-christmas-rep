// Szenen-Dekoration und Lichteffekte je Raum (Paket 4). Positionen in Prozent des Raumbilds 1024×540.
// Reine Optik: keine Klicks (pointer-events: none), respektiert prefers-reduced-motion über die globale CSS-Regel.
(function (OCR) {
  'use strict';
  const lights = (n, cls = '') => `<i class="d-bulbs ${cls}">${Array.from({ length: n }, (_, i) => `<b style="--d:${(i * 0.37) % 2.2}s;--c:${['#ffcf6b', '#ff5a4a', '#7dffa8', '#ffe8a0'][i % 4]}"></b>`).join('')}</i>`;
  const at = (x, y, w, h) => `left:${x}%;top:${y}%;width:${w}%;${h ? `height:${h}%;` : ''}`;

  const ROOMS = {
    empfang: () =>
      // Echtes Schild über der KI-Schrift + Lichterkette an der Tresenkante
      `<div class="d-sign" style="${at(44, 40.5, 15)}">IRONVAULT<small>FITNESS</small></div>` +
      `<div class="d-row" style="${at(28.5, 79.2, 46)}">${lights(22)}</div>`,
    keller: () => `<div class="d-cone" style="left:30%;top:20%;width:40%;height:75%"></div>`,
    training: () =>
      // Weiße Tafel über dem Plakat (keine fremden Personen), Messingschilder an den vier Geräten
      `<div class="d-board" style="${at(0.8, 38.5, 19.5, 32)}"><i></i><i></i><i></i><i></i></div>` +
      [["III", 11, 86], ["I", 34.5, 72], ["IV", 52, 88], ["II", 75, 88]].map(([r, x, y]) => `<div class="d-plate small" style="${at(x, y, 2.8)}">${r}</div>`).join(""),
    umkleide: () =>
      // Spind 12 erkennbar machen
      `<div class="d-plate" style="${at(33.2, 64, 5.4)}">12</div><div class="d-glint" style="${at(34.5, 76, 2.5, 4)}"></div>`,
    buero: () => `<div class="d-cone" style="${at(27, 18, 26, 70)}"></div>`,
    duschen: () => `<div class="d-tube" style="${at(44, 5, 14, 12)}"></div><div class="d-drip" style="${at(42.6, 44, .6, 6)}"></div>`,
    lager: () => `<div class="d-exit" style="${at(46, 6, 8, 5)}">NOTAUSGANG</div><div class="d-green"></div>`,
    technik: () =>
      `<div class="d-row" style="${at(21, 33, 34)}">${lights(16, 'warm')}</div>` +
      `<div class="d-steam" style="${at(85, 62, 4, 12)}"><i></i><i></i><i></i></div><div class="d-steam" style="${at(90, 63, 4, 12)}"><i></i><i></i></div>` +
      (OCR.flag('nerds') ? '' : `<div class="d-giftglow" style="${at(45.5, 84, 16, 16)}"></div>`)
  };

  OCR.deco = { html: room => (ROOMS[room] ? ROOMS[room]() : '') };
})(window.OCR = window.OCR || {});
