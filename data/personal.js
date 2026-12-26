// Persönliche Inhalte – hier kann Robin Bildunterschriften und Texte jederzeit selbst ändern.
// Bilder/Videos liegen in assets/personal/. Niklas = mit Bart, Robin = mit Brille.
(function (OCR) {
  'use strict';
  OCR.personal = {
    // Fotos, die innen an der Tür von Spind 12 kleben
    spind: [
      { img: 'p_auto', cap: 'Beifahrer mit Herz' },
      { img: 'p_hut', cap: 'Highnachten-Modus: an' },
      { img: 'p_daumen', cap: 'Läuft bei uns.' }
    ],
    // Plakat am Empfang
    poster: { img: 'p_gruppe', title: 'MITGLIEDER DES MONATS', sub: 'Dezember · Kategorie: Massephase' },
    // Zusätzliche Fotos in der Fotos-App des Handys (stehen vorne im Album)
    phone: [
      { img: 'personal/p_auto', title: 'Roadtrip', text: 'Bester Beifahrer der Welt. Ich fahre, er küsst.' },
      { img: 'personal/p_hut', title: 'Highnachten', text: 'Der Hut bleibt auf. Diskussion beendet.' }
    ],
    // Videos im Abspann nach dem Finale
    videos: [
      { src: 'v_filter', cap: 'Beweisstück A: Gesichtsfilter-Phase' },
      { src: 'v_party', cap: 'Beweisstück B: Fiesta im Drogeriemarkt' }
    ],
    // ---- Paket 5: Herz ----
    // Brief im Finale: je ein persönlicher Satz (leer = wird nicht angezeigt) + Unterschrift
    letter: {
      // Robin möchte den ursprünglichen Brief behalten – Felder bleiben leer.
      // Frühere Entwürfe: niklas: 'Niklas – Cut läuft super, aber langsam drehe ich durch.',
      //                   elisa: 'Elisa – Niklas hat wieder seine Kopfhörer mit, aber das Portmone nicht.'
      niklas: '',
      elisa: '',
      sign: ''
    },
    // Typische Floskel von dir – die Stimme im Anruf nach dem Büro sagt sie (leer = Standardsatz)
    floskel: 'Ups, habe ich vergessen',
    // Woran man am Ende erkennt, dass die unbekannte Nummer du warst (steht unter ihrer letzten SMS)
    tell: '– R.',
    // Letztes Foto in der Handy-Galerie, erscheint erst nach dem Terminal-Rätsel
    finalPhoto: { img: 'personal/p_gruppe', title: 'Der eigentliche Plan', text: 'Das war der eigentliche Plan. Ihr zwei, ich – und ein Abend, an dem keiner von uns ans Training denkt.' },
    // Brücke in die echte Welt, ganz am Ende des Finales
    realWorld: 'Klappt jetzt den Laptop zu. Es gibt kein echtes Geschenk – das Geschenk ist die gemeinsame Zeit. Puhhhh.',
    // Bonusfrage am Glühwein, die nur ihr beantworten könnt (null = aus). Beispiel:
    // question: { q: 'Wo war unser erster gemeinsamer Urlaub?', a: ['gardasee'], reward: 'Richtig. Darauf trinken wir gleich.' },
    question: { q: 'Wie lautet meine Diagnose von Dr. Niklas? Manchmal muss es auch nicht so fachlich sein.', a: ['demenzrobin', 'demenz robin', 'demenz'], reward: 'Richtig. Diagnose bestätigt – deshalb habe ich im Anruf auch meinen Satz vergessen.' },

    // Christbaumkugeln für das Buchstabenschloss am Geschenk (Reihenfolge = Nummer)
    kugeln: [
      { n: 1, l: 'N', flag: 'k1', where: 'Empfang, Firmenschild' },
      { n: 2, l: 'E', flag: 'k2', where: 'Spind 12, Innenseite der Tür' },
      { n: 3, l: 'R', flag: 'k3', where: 'Hantelbereich, Kabelzugturm' },
      { n: 4, l: 'D', flag: 'k4', where: 'Duschen, Abfluss' },
      { n: 5, l: 'S', flag: 'k5', where: 'Technikraum, Weihnachtsbaum' }
    ]
  };
})(window.OCR = window.OCR || {});
