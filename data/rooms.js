// Räume + Hotspots. Koordinaten in Prozent des zugeschnittenen Raumbilds (1024×540), vermessen am Bild – siehe docs/HOTSPOTS.md.
// arrow = Ausgang am Bildrand, to = Zielraum, lock = Flag, ohne das der Raum verschlossen ist,
// hideIf/showIf = Flag oder Gegenstand, prop = kleines Objektbild, das in die Szene gesetzt wird.
(function (OCR) {
  'use strict';
  OCR.roomOrder = ['empfang', 'keller', 'training', 'hantel', 'umkleide', 'duschen', 'buero', 'lager', 'technik'];
  OCR.rooms = {
    empfang: { name: 'Empfang', img: 'empfang', hotspots: [
      { id: 'smartphone', name: 'Smartphone', x: 51.5, y: 76.5, w: 6, h: 6.5, prop: 'handy', flat: true, hideIf: 'phone' },
      { id: 'tresen', name: 'Empfangstresen', x: 28.3, y: 82, w: 46.4, h: 18 },
      { id: 'baum', name: 'Firmenschild', x: 46.5, y: 41.5, w: 10, h: 10 },
      { id: 'plakat', name: 'Plakat', x: 1.8, y: 51, w: 5, h: 14 },
      { id: 'keller', name: 'Kellertür', to: 'keller', x: 18.5, y: 49, w: 10.7, h: 46 },
      { id: 'buerotuer', name: 'Bürotür', x: 83, y: 40, w: 11.2, h: 60 },
      { id: 'go_training', name: 'Trainingsfläche', to: 'training', arrow: 'right', x: 95, y: 42, w: 5, h: 22 },
      { id: 'go_umkleide', name: 'Umkleide', to: 'umkleide', arrow: 'left', x: 0, y: 22, w: 5, h: 22 }
    ] },
    keller: { name: 'Keller', img: 'keller', hotspots: [
      { id: 'korb', name: 'Basketballkorb', x: 37.6, y: 44, w: 13.2, h: 15 },
      { id: 'kellerregal', name: 'Altes Regal', x: 76, y: 70, w: 9.5, h: 15 },
      { id: 'go_empfang5', name: 'Treppe nach oben', to: 'empfang', arrow: 'left', x: 0, y: 40, w: 4.5, h: 22 }
    ] },
    training: { name: 'Trainingsfläche', short: 'Training', img: 'training', hotspots: [
      { id: 'bank', name: 'Bankdrücken', x: 0.5, y: 86, w: 25.4, h: 14 },
      { id: 'squat', name: 'Kniebeugen', x: 28.8, y: 59.3, w: 15.6, h: 38.9 },
      { id: 'rudern', name: 'Rudergerät', x: 45, y: 87, w: 18.5, h: 13 },
      { id: 'laufband', name: 'Laufband', x: 66.4, y: 87, w: 22.5, h: 13 },
      { id: 'spiegel', name: 'Spiegelwand', x: 47.9, y: 50, w: 13.2, h: 36.5 },
      { id: 'whiteboard', name: 'Trainingsplan', x: 0, y: 38, w: 21, h: 34.3 },
      { id: 'lautsprecher', name: 'Lautsprecher', x: 85.5, y: 25, w: 8, h: 13, prop: 'lautsprecher' },
      { id: 'lagertuer', name: 'Tür: Lager', x: 80, y: 42.6, w: 18.1, h: 44 },
      { id: 'go_empfang1', name: 'Empfang', to: 'empfang', arrow: 'left', x: 0, y: 8, w: 4.5, h: 22 },
      { id: 'go_hantel', name: 'Hantelbereich', to: 'hantel', arrow: 'right', x: 95.5, y: 8, w: 4.5, h: 16 }
    ] },
    hantel: { name: 'Hantelbereich', short: 'Hanteln', img: 'hantel', hotspots: [
      { id: 'hantelstaender', name: 'Hantelablage', x: 12.7, y: 71, w: 39, h: 17 },
      { id: 'hantelfach', name: 'Hantelfach', x: 6.6, y: 56, w: 5.4, h: 16.5 },
      { id: 'muell', name: 'Kabelzugturm', x: 57, y: 62, w: 10.5, h: 21 },
      { id: 'go_training2', name: 'Trainingsfläche', to: 'training', arrow: 'right', x: 95.5, y: 40, w: 4.5, h: 20 }
    ] },
    umkleide: { name: 'Umkleide', img: 'umkleide', hotspots: [
      { id: 'spind', name: 'Spind 12', x: 31.7, y: 63, w: 8.5, h: 37 },
      { id: 'spinde', name: 'Spinde', x: 1, y: 42, w: 29, h: 56 },
      { id: 'tuch', name: 'Handtuch', x: 61.5, y: 73.5, w: 3.8, h: 15 },
      { id: 'flasche', name: 'Wäschebehälter', x: 53.5, y: 86.5, w: 6, h: 11 },
      { id: 'go_empfang2', name: 'Empfang', to: 'empfang', arrow: 'left', x: 0, y: 20, w: 4.5, h: 20 },
      { id: 'go_duschen', name: 'Duschen', to: 'duschen', arrow: 'right', x: 95.5, y: 40, w: 4.5, h: 22 }
    ] },
    duschen: { name: 'Duschen', img: 'duschen', hotspots: [
      { id: 'dusche', name: 'Dusche', x: 32.5, y: 36, w: 18, h: 44 },
      { id: 'duschspiegel', name: 'Waschbecken & Spiegel', x: 69.5, y: 58, w: 24, h: 42 },
      { id: 'klappe', name: 'Wartungsklappe', x: 86.8, y: 28, w: 4.6, h: 10.5 },
      { id: 'abfluss', name: 'Abfluss', x: 42, y: 92.5, w: 20, h: 7.5 },
      { id: 'go_umkleide2', name: 'Umkleide', to: 'umkleide', arrow: 'left', x: 0, y: 40, w: 4.5, h: 22 }
    ] },
    buero: { name: 'Büro', img: 'buero', lock: 'bue', hotspots: [
      { id: 'laptop', name: 'Laptop', x: 42, y: 85.5, w: 15.5, h: 12 },
      { id: 'funk', name: 'Funkgerät', x: 61.5, y: 84.5, w: 8.5, h: 7.5 },
      { id: 'tresor', name: 'Tresor', x: 79.4, y: 69, w: 10.4, h: 27 },
      { id: 'pinnwand', name: 'Pinnwand', x: 28.4, y: 31.5, w: 11.6, h: 29 },
      { id: 'go_empfang3', name: 'Empfang', to: 'empfang', arrow: 'left', x: 0, y: 40, w: 4.5, h: 22 }
    ] },
    lager: { name: 'Lager', img: 'lager', lock: 'lager', dark: true, hotspots: [
      { id: 'sicherungskasten', name: 'Sicherungskasten', x: 33.7, y: 62, w: 7.2, h: 22 },
      { id: 'regale', name: 'Regal', x: 41, y: 46, w: 11.7, h: 38 },
      { id: 'technik_tuer', name: 'Stahltür', x: 53.7, y: 48, w: 13.4, h: 35.5 },
      { id: 'go_training3', name: 'Trainingsfläche', to: 'training', arrow: 'down', x: 44, y: 88, w: 12, h: 12 }
    ] },
    technik: { name: 'Technikraum', short: 'Technik', img: 'technik', lock: 'power', hotspots: [
      { id: 'geschenke', name: 'Geschenk', x: 47.8, y: 92, w: 11.7, h: 8 },
      { id: 'terminal', name: 'Bildschirm', x: 37, y: 60, w: 11, h: 18, prop: 'monitor' },
      { id: 'tannenbaum', name: 'Weihnachtsbaum', x: 75, y: 44, w: 8.5, h: 36 },
      { id: 'gluehwein', name: 'Glühwein', x: 84.5, y: 75, w: 10, h: 9.5 },
      { id: 'go_lager', name: 'Lager', to: 'lager', arrow: 'left', x: 0, y: 30, w: 4.5, h: 22 }
    ] }
  };
})(window.OCR = window.OCR || {});
