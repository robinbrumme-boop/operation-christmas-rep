// Gegenstände + Kombinationen. img relativ zu assets/items/.
(function (OCR) {
  'use strict';
  OCR.items = {
    handy:      { name: 'Smartphone', img: 'handy', desc: 'Sein Handy. Riss quer übers Display, Akku fast leer – aber es läuft noch.' },
    batterien:  { name: 'Batterien', img: 'batterien', desc: 'Zwei AA-Batterien aus der Empfangsschublade. Noch eingeschweißt.' },
    uv_leer:    { name: 'UV-Lampe (leer)', img: 'uv', desc: 'Eine kleine UV-Taschenlampe. Das Batteriefach ist leer.' },
    uv:         { name: 'UV-Lampe', img: 'uv', desc: 'Die UV-Lampe leuchtet violett. Manche Schrift sieht man nur in diesem Licht.' },
    zettel:     { name: 'Zettel', img: 'zettel', desc: 'Ein zerknitterter Zettel in seiner Handschrift.', read: 'zettel' },
    schluessel: { name: 'Schlüssel', img: 'schluessel', desc: 'Ein alter Messingschlüssel mit rotem Geschenkband.' },
    karte:      { name: 'Zugangskarte', img: 'karte', desc: 'Weiße Karte mit Magnetstreifen. Aufdruck: LAGER.' },
    foto:       { name: 'Foto', img: 'foto', desc: 'Ein Sofortbild aus dem Hantelfach.', read: 'foto', big: true },
    sicherung:  { name: 'Sicherung', img: 'sicherung_item', desc: 'Eine Keramik-Schmelzsicherung, 16 A. Passt in einen Sicherungskasten.' }
  };

  // [a, b] -> Ergebnis. Reihenfolge egal. consume: welche Teile verschwinden.
  OCR.combos = [
    { a: 'uv_leer', b: 'batterien', result: 'uv', consume: ['uv_leer', 'batterien'], flag: 'uvready',
      text: 'Die Batterien rasten ein. Die Lampe flackert kurz – dann glimmt violettes Licht.' }
  ];
})(window.OCR = window.OCR || {});
