// Alle erzählerischen Texte. Keine Entwicklerkommentare in sichtbaren Strings.
(function (OCR) {
  'use strict';
  OCR.story = {
    intro: [
      'Wenn ihr das hier lest, ist etwas schiefgelaufen.',
      'Ich bin heute wie gewohnt ins Gym gegangen. Eigentlich sollte es nur ein normales Training werden.',
      'Aber irgendetwas stimmt hier nicht.',
      'Mein Handy liegt noch im Studio. Die Tür zum hinteren Bereich ist verschlossen. Und die letzten Nachrichten, die ich verschickt habe, ergeben keinen Sinn.',
      'Ich weiß nicht, wie viel Zeit mir noch bleibt.',
      'Niklas, Elisa – ich brauche euch.',
      'Ihr kennt mich gut genug, um zu wissen, dass ich nichts ohne Grund mache.',
      'Jeder Hinweis ist absichtlich dort platziert.',
      'Vertraut nicht jeder Nachricht.',
      'Und denkt daran:',
      '<b>Der letzte Satz zählt.</b>',
      'Frohe Weihnachten.'
    ],

    zettel: `<p>Ich schließe nichts ohne Grund ab. Fünf Schlösser: <b>Spind, Büro, Laptop, Tresor, Hantelfach</b>.</p>
      <p>Die Codes sind nur Wegweiser. Die Tür ganz hinten braucht die Karte und fünf Ziffern: von jedem Code die <b>letzte Ziffer</b>, in der Reihenfolge der Schlösser oben.</p>
      <p><b>Der letzte Satz zählt.</b></p>`,
    morse: { 0: '−−−−−', 1: '·−−−−', 2: '··−−−', 3: '···−−', 4: '····−', 5: '·····', 6: '−····', 7: '−−···', 8: '−−−··', 9: '−−−−·' },

    foto: `<figure class="sofortbild"><img src="assets/personal/p_jackpot.jpg" alt=""></figure>
      <p>Ein Sofortbild: er und Niklas, Kopf an Kopf, mit Jackpot-Filter – dreimal sein Gesicht in der Walze. Darüber: „I hit the Jackpot with you“.</p>
      <p>Auf der Rückseite, mit Edding: <i>„Sieht aus, als plane jemand etwas Großes.“</i></p>`,

    notes: [
      { title: 'Training heute', body: 'Bankdrücken<br>Kniebeugen<br>Rudern<br>Laufband<br><br>Die Reihenfolge nicht vergessen.' },
      { title: 'Gedanke', body: 'Manchmal liegt die Antwort direkt vor einem. Aber man muss wissen, wonach man sucht.' },
      { title: 'Merkzettel', body: 'Anrufe: nur zählen, was wirklich gesprochen wurde. Älteste zuerst. Minuten, nicht Sekunden.<br>Büro: Schlüssel nicht vergessen.' },
      { title: 'Einkauf', body: 'UV-Lampe ✔ (liegt dort, wo man seine Sachen einschließt)<br>Batterien → Empfang, Schublade<br>Glühwein ✔<br>Lichterketten ✔✔✔' },
      { title: 'Funk', body: 'Das Passwort ist das, was man hört.' }
    ],

    // SMS-Verläufe. me = vom Handybesitzer gesendet. if = Flag, ab dem die Nachricht existiert.
    sms: {
      'Niklas': [
        { t: 'Bruder, bist du noch im Gym?' },
        { me: 1, t: 'Ja, muss noch etwas erledigen. Bin gleich fertig.' },
        { t: 'Du klingst komisch. Alles ok?' },
        { me: 1, t: 'Falls du das hier liest: Schau dir die Geräte genauer an. Ich habe dir etwas hinterlassen.' },
        { me: 1, t: 'Die Reihenfolge steht in meinen Notizen.' }
      ],
      'Elisa': [
        { t: 'Hast du alles für Heiligabend?' },
        { me: 1, t: 'Alles geplant. Vertrau mir.' },
        { t: 'Das macht mich nervös.' },
        { me: 1, t: 'Gut so. Achte auf die Anrufe – nur Gespräche, die zustande kamen.' }
      ],
      'Unbekannte Nummer': [
        { t: 'Er ist nicht mehr dort, wo ihr denkt. Sucht im Keller.' },
        { t: 'Ihr kommt zu spät.' },
        { if: 'spind', t: 'Hör auf zu suchen.' },
        { if: 'bue', t: 'Das Büro ist leer. Der Keller nicht.' },
        { if: 'safe', t: 'Gut. Ihr seid besser, als ich dachte.' },
        { if: 'lager', t: 'Ihr seid zu nah dran. Dreht um.' },
        { if: 'power', t: '…okay. Ihr habt gewonnen. Geht rein.', tell: 1 }
      ]
    },

    // Anrufliste, neueste oben. dur = Gesprächsdauer oder null (verpasst).
    calls: [
      { who: 'Nummer unterdrückt', dur: '00:14', at: '24.12. 00:21', if: 'bue' },
      { who: 'Unbekannt', dur: null, at: '23.12. 23:41' },
      { who: 'Niklas', dur: '02:48', at: '23.12. 20:12', out: 1 },
      { who: 'Elisa', dur: null, at: '23.12. 19:30' },
      { who: 'Studio', dur: '01:05', at: '23.12. 19:03' },
      { who: 'Elisa', dur: '04:31', at: '23.12. 18:15', out: 1 },
      { who: 'Unbekannt', dur: null, at: '23.12. 17:40' },
      { who: 'Niklas', dur: '02:12', at: '23.12. 17:02' }
    ],

    photos: [
      { img: 'ph_spinde', title: 'Umkleide', text: 'Spind 12. Vier Zahlenräder.' },
      { img: 'ph_geraete', title: 'Trainingsfläche', text: 'Vier Geräte nebeneinander. An jedem klebt ein kleines Schild – aus der Entfernung nicht lesbar.' },
      { img: 'ph_uhr', title: 'Wanduhr', text: 'Stehengeblieben auf 12:24.' },
      { img: 'ph_buero', title: 'Büro', text: 'Funkgerät und Laptop. Auf einem Klebezettel am Bildschirmrand: „hör genau hin“.' },
      { img: 'ph_kartons', title: '01.12.', text: 'Kartons, Lichterketten, Geschenkpapier. Wo war das?' }
    ],

    calendar: { marked: 24, entry: '<b>24.12. – IronVault</b><br>Alles vorbereiten. Wenn sie fragen: Ich war nie hier.<br>Niklas + Elisa um 00:00 benachrichtigen.' },

    // Nachrichten, die mitten im Spiel aufs Handy kommen (Flag -> Absender, Text).
    pushes: {
      spind: ['Unbekannte Nummer', 'Hör auf zu suchen.'],
      bue: ['Unbekannte Nummer', 'Das Büro ist leer. Der Keller nicht.'],
      safe: ['Unbekannte Nummer', 'Gut. Ihr seid besser, als ich dachte.'],
      lager: ['Unbekannte Nummer', 'Ihr seid zu nah dran. Dreht um.'],
      power: ['Unbekannte Nummer', '…okay. Ihr habt gewonnen. Geht rein. – R.']
    },

    finale: {
      letter: ['Glückwunsch, ihr habt es tatsächlich geschafft.', 'Ich hoffe, ihr habt nicht zu viele Nerven verloren.',
        'Ihr habt gerade bewiesen, dass ihr nicht nur Gewichte bewegen, sondern auch euer Gehirn benutzen könnt.',
        'Frohe Weihnachten, ihr beiden!', '<b>Und jetzt kommt das eigentliche Geschenk.</b>'],
      reveal: 'Ich bin nie verschwunden. Ich habe alles selbst inszeniert – jedes Schloss, jede SMS, jeden falschen Hinweis, sogar die unbekannte Nummer. Weil ihr zwei die besten Menschen seid, die man sich an Heiligabend wünschen kann, und weil ich euch einmal richtig ins Schwitzen bringen wollte, ohne dass ihr Hanteln heben müsst. Danke, dass es euch gibt. Der Glühwein wartet schon – kommt zu mir. Euer Spielmacher.',
      ps: 'P.S. Der letzte Satz zählt: Ich liebe euch, ihr Nerds.'
    }
  };
})(window.OCR = window.OCR || {});
