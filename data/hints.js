// Gestufte Hilfe je Spielschritt: Anstoß – Methode – Lösung. step() wählt den ersten offenen Schritt.
(function (OCR) {
  'use strict';
  OCR.hints = [
    { done: 'phone', title: 'Das verlassene Gym', h: [
      'Am Empfang liegt etwas, das leuchtet.',
      'Sein Handy liegt auf dem Tresen.',
      'Klickt im Empfang auf das Smartphone auf dem Tresen.'] },
    { done: 'spind', title: 'Spind 12', h: [
      'Die Notizen im Handy nennen eine Reihenfolge. Die Geräte auf der Trainingsfläche tragen Schilder.',
      'Lest die römischen Ziffern auf den Schildern in der Reihenfolge der Notiz „Training heute“.',
      'Bankdrücken III · Kniebeugen I · Rudern IV · Laufband II → Spind 12 in der Umkleide: 3142.'] },
    { done: 'uvready', title: 'Licht ins Dunkel', h: [
      'Die UV-Lampe aus dem Spind bleibt dunkel.',
      'Die Notiz „Einkauf“ verrät, wo Batterien liegen.',
      'Batterien aus der Empfangsschublade nehmen, im Inventar die UV-Lampe anklicken und dann auf die Batterien klicken.'] },
    { done: 'bue', title: 'Die Bürotür', h: [
      'Die Anrufliste verbirgt eine Zahl. Lest den Merkzettel in den Notizen.',
      'Nur angenommene Anrufe, älteste zuerst, nur die vollen Minuten.',
      '17:02 → 2 · 18:15 → 4 · 19:03 → 1 · 20:12 → 2. Schlüssel wählen, Bürotür anklicken, 2412.'] },
    { done: 'lap', title: 'Der Laptop', h: [
      'Das Funkgerät im Büro sendet ein Signal. Der Zettel hilft.',
      'Lang und kurz übersetzen: Die Morsetabelle steht auf dem Zettel. Die Lampe am Funkgerät blinkt mit.',
      '−···· −−−−− ···−− −−−·· = 6 0 3 8 → Laptop.'] },
    { done: 'safe', title: 'Tafel und Tresor', h: [
      'Der Spiegel auf der Trainingsfläche zeigt im richtigen Licht mehr.',
      'Die Symbole neben den Übungen am Whiteboard sieht man nur mit der geladenen UV-Lampe. Dann die Gleichungen lösen und den Plan von oben nach unten lesen.',
      '▲=3, ●=7, ■=5, ◆=4. Plan: ● ▲ ■ ◆ → Tresor im Büro: 7354.'] },
    { done: 'hf', title: 'Die Melodie', h: [
      'Der Lautsprecher und der Hantelständer gehören zusammen.',
      'Jede Hantel hat ihren eigenen Ton. Sucht die Hanteln, die zur Tonfolge passen.',
      'Hantel 2, 4, 1, 3 → Hantelfach: 2413.'] },
    { done: 'klappe', title: 'Dampf', h: [
      'In den Duschen ist es kalt. Vielleicht sollte man das ändern.',
      'Dreht das Wasser auf und wischt über den beschlagenen Spiegel. Danach braucht die Klappe einen Schlüssel.',
      'Dusche anstellen, Spiegel mit gedrückter Maustaste freiwischen – erst dann zeigt die Wartungsklappe ihr Schlüsselloch. Schlüssel wählen, auf die Klappe klicken → Sicherung.'] },
    { done: 'lager', title: 'Die Tür ganz hinten', h: [
      'Der Zettel erklärt die Lagertür.',
      'Von jedem der fünf Codes die letzte Ziffer – in der Reihenfolge Spind, Büro, Laptop, Tresor, Hantelfach.',
      '3142, 2412, 6038, 7354, 2413 → Zugangskarte wählen, Lagertür: 22843.'] },
    { done: 'power', title: 'Stromausfall', h: [
      'Im Lager ist es stockdunkel. Das Handy kann mehr als telefonieren.',
      'Taschenlampe im Handy einschalten, dann den Sicherungskasten suchen.',
      'Sicherung im Inventar wählen und auf den Sicherungskasten klicken.'] },
    { done: 'final', title: 'Der letzte Satz', h: [
      'Der Rechner fragt nach dem Ende einer Nachricht.',
      'Lest die allererste Nachricht noch einmal – sie steht im Kapitel-Menü ☰.',
      'Der letzte Satz lautet: Frohe Weihnachten.'] },
    { done: 'nerds', title: 'Fünf Kugeln', h: [
      'Das Geschenk hat ein Schloss mit fünf Buchstaben. Im ganzen Studio hängen beschriftete Christbaumkugeln.',
      'Fünf Kugeln in fünf Räumen, jede mit einem Buchstaben. Welches Wort ergeben die fünf Buchstaben? Eins, das er gern über euch sagt.',
      'Empfang N · Spind E · Hantelbereich R · Duschen D · Weihnachtsbaum S → NERDS.'] },
    { done: 'end', title: 'Bescherung', h: [
      'Ihr seid fast da.',
      'Auf dem Tisch liegt etwas für euch.',
      'Klickt auf das Geschenk.'] }
  ];
  OCR.hintStep = () => { const i = OCR.hints.findIndex(x => !OCR.flag(x.done)); return i < 0 ? OCR.hints.length - 1 : i; };
})(window.OCR = window.OCR || {});
