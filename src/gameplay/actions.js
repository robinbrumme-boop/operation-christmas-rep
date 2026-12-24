// ZENTRALE INTERAKTIONSLOGIK. Jede Hotspot-Reaktion des Spiels steht hier.
// Logik spricht die Oberfläche nur über OCR.ui.* und OCR.audio.* an (tests/logic.test.mjs ersetzt beide).
(function (OCR) {
  'use strict';
  const S = () => OCR.state;
  const f = k => OCR.flag(k);
  const has = id => OCR.inv.has(id);
  const say = (html, opt = {}) => OCR.ui.show(Object.assign({ html: `<p>${html}</p>` }, opt));
  const done = () => { OCR.save(); OCR.ui.render(); };

  function solve(flag, clue) {
    OCR.setFlag(flag);
    if (clue) OCR.clue(clue);
    const p = OCR.story.pushes[flag];
    if (p) OCR.ui.push(p[0], p[1]);
    OCR.audio.play('unlock');
    done();
  }

  OCR.goto = room => {
    const s = S();
    if (!OCR.rooms[room]) return;
    if (!OCR.roomOpen(room)) { OCR.audio.play('locked'); return OCR.ui.toast('Verschlossen.'); }
    s.room = room; s.seen[room] = 1; s.sel = null;
    OCR.save();
    OCR.emit('room', room);
    OCR.ui.render(true);
  };
  OCR.roomOpen = room => { const r = OCR.rooms[room]; return !r.lock || f(r.lock); };

  // Hotspot-Handler. accepts = Gegenstände, die hier benutzt werden können.
  const H = {
    // ---------- EMPFANG ----------
    smartphone() {
      OCR.setFlag('phone'); OCR.inv.give('handy'); done();
      say('Sein Smartphone. Ein Riss zieht sich quer übers Display, der Akku steht auf 7 %. Es ist nicht gesperrt.', {
        title: 'Smartphone', item: 'handy', onClose: () => OCR.ui.openPhone() });
    },
    tresen() {
      if (f('batt')) return say('Mitgliedskarten, ein leerer Kugelschreiber, eine Rolle Kassenbon. Die Schublade ist leer.', { title: 'Empfangstresen' });
      OCR.setFlag('batt'); OCR.inv.give('batterien'); done();
      say('Die Schublade klemmt, dann gibt sie nach. Zwischen Mitgliedskarten liegt eine eingeschweißte Packung AA-Batterien.', { title: 'Empfangstresen', item: 'batterien' });
    },
    plakat: () => say('„Kein Schmerz, kein Gewinn.“ Das Plakat hängt schief. Dahinter nur kahler Putz.', { title: 'Plakat' }),
    baum: () => say('IRONVAULT FITNESS in Messingbuchstaben. Darunter klebt mit Tesafilm eine rote Christbaumkugel. Eingeritzt: <b>N</b> + <b>E</b>.', { title: 'Firmenschild' }),
    keller() {
      OCR.clue('Kellertor: verschlossen, seit Monaten unbenutzt.');
      say(f('lap') ? 'Das Gittertor ist rostig verschlossen. Spinnweben, unberührter Staub. Hier war seit Monaten niemand – die Nachricht über den Keller war eine Lüge.'
        : 'Hinter der Tür: ein rostiges Gittertor vor einer Treppe in die Dunkelheit. Kalte Luft steigt herauf. Das Schloss ist eingerostet, auf den Stufen liegt unberührter Staub.',
      { title: 'Kellertür', img: 'keller' });
    },
    buerotuer: {
      accepts: ['schluessel'],
      run() {
        if (f('bue')) return OCR.goto('buero');
        if (S().sel !== 'schluessel') return say('Die Bürotür hat zwei Sicherungen: ein Schlüsselloch und ein Zahlenfeld. Ohne Schlüssel kommt man nicht weiter.', { title: 'Bürotür' });
        OCR.ui.keypad({ id: 'buero', title: 'Bürotür', sub: 'Der Schlüssel dreht sich. Jetzt fehlt der Code.', onSolved() {
          solve('bue', 'Bürotür: Code 2412.');
          OCR.goto('buero');
          OCR.ui.fx('static');
          OCR.audio.play('static');
          say('<i>Rauschen.</i> „Ihr seid im Büro. Gut. Der Keller ist eine Lüge … hört nicht auf … ihn … <b>Der letzte Satz zählt.</b>“', { title: '📞 Eingehender Anruf – Unbekannt' });
        } });
      }
    },

    // ---------- TRAINING ----------
    bank: () => machine('Bankdrücken', 3),
    squat: () => machine('Kniebeugen-Rack', 1),
    rudern: () => machine('Rudergerät', 4),
    laufband: () => machine('Laufband', 2),
    spiegel: {
      accepts: ['uv', 'uv_leer'],
      run() {
        const sel = S().sel;
        if (sel === 'uv_leer') return say('Du drückst den Schalter. Nichts. Die Lampe braucht Strom.', { title: 'Spiegel' });
        if (sel !== 'uv') return say('Nur dein müdes Spiegelbild und die Geräte dahinter. Auf dem Glas schimmern feine Schlieren – als hätte jemand darauf geschrieben.', { title: 'Spiegel', img: 'spiegel' });
        OCR.setFlag('uvm'); OCR.clue('Spiegel (UV): Symbole zählen, nicht Gewichte. Plan von oben nach unten lesen.'); done();
        OCR.ui.show({ title: 'Spiegel im UV-Licht', img: 'spiegel', widget: 'uv',
          overlay: 'Die Wahrheit hängt an der Tafel.<br>Symbole zählen, nicht Gewichte.<br>Lies den Plan von oben nach unten.',
          html: '<p>Führe das violette Licht über das Glas.</p>' });
      }
    },
    whiteboard() {
      OCR.ui.show({ title: 'Whiteboard', img: 'whiteboard', widget: 'board', html: '' });
    },
    lautsprecher() {
      OCR.clue('Lautsprecher: vier Töne. Die Hanteln klingen unterschiedlich.');
      OCR.ui.show({ title: 'Lautsprecher', html: '<p>Der Lautsprecher knackt. Dann spielt er vier Töne – immer dieselben.</p>', widget: 'speaker' });
    },
    lagertuer: {
      accepts: ['karte'],
      run() {
        if (f('lager')) return OCR.goto('lager');
        if (S().sel !== 'karte') return say('Eine schwere Stahltür. Daneben ein Kartenleser, die Leuchte blinkt rot. Darunter ein Zahlenfeld mit fünf Stellen.', { title: 'Tür: Lager' });
        OCR.ui.keypad({ id: 'lager', title: 'Lager – Kartenleser', sub: 'Die Leuchte springt auf Gelb. Fünf Ziffern.', onSolved() {
          solve('lager', 'Lagertür geöffnet (22843).');
          OCR.goto('lager');
          OCR.ui.fx('flicker');
        } });
      }
    },

    // ---------- HANTELBEREICH ----------
    hantelstaender() {
      OCR.ui.show({ title: 'Hantelständer', img: 'hantelstaender', widget: 'dumbbells', html: '<p>Schwere Kurzhanteln, mit Edding von 1 bis 4 nummeriert. Schlägt man sie an, klingt jede anders.</p>' });
    },
    hantelfach() {
      if (f('hf')) return say('Das Fach ist leer.', { title: 'Hantelfach' });
      OCR.ui.keypad({ id: 'hantelfach', title: 'Hantelfach', sub: 'Ein schmaler Wandschrank mit Zahlenfeld. Auf dem Schild: HANTELFACH.', onSolved() {
        solve('hf', 'Hantelfach (2413): Foto.');
        OCR.inv.give('foto'); done();
        OCR.ui.show({ title: 'Hantelfach', item: 'foto', html: OCR.story.foto });
      } });
    },
    muell: () => say('Ein Kabelzugturm. Am Gewichtsstapel klemmt eine Quittung über zwölf Lichterketten. Datum: 01.12.', { title: 'Kabelzugturm' }),

    // ---------- UMKLEIDE ----------
    spind() {
      if (f('spind')) return say('Der Spind ist leer. Innen auf der Tür klebt ein Zettel: „Nicht jeder Hinweis stammt von mir.“', { title: 'Spind 12' });
      OCR.ui.keypad({ id: 'spind', title: 'Spind 12', sub: 'Ein Zahlenschloss mit vier Rädern.', onSolved() {
        ['uv_leer', 'zettel', 'schluessel'].forEach(i => OCR.inv.give(i, true));
        solve('spind', 'Spind 12 (3142): UV-Lampe, Zettel, Schlüssel.');
        OCR.ui.fx('flicker');
        OCR.ui.show({ title: 'Spind 12', img: 'spind_offen',
          html: '<p>Eine UV-Lampe, ein zerknitterter Zettel, ein Messingschlüssel. Innen auf der Tür: „Nicht jeder Hinweis stammt von mir.“</p><p>Das Licht flackert. Das Handy vibriert.</p>' });
      } });
    },
    spinde: () => say('Alle anderen Spinde sind leer oder verschlossen. Nur Spind 12 hat ein Zahlenschloss mit vier Rädern.', { title: 'Spinde' }),
    tuch: () => say('Ein feuchtes Handtuch. Es riecht nach Chlor und Eisen.', { title: 'Handtuch' }),
    flasche: () => say('Zwei Wäschebehälter. Ganz unten eine halbvolle Trinkflasche – der Shake darin ist verdächtig lila.', { title: 'Wäschebehälter' }),

    // ---------- DUSCHEN ----------
    dusche() {
      if (f('steam')) return say('Heißes Wasser prasselt. Der Spiegel ist komplett beschlagen.', { title: 'Duschen' });
      OCR.setFlag('steam'); done();
      OCR.ui.fx('steam'); OCR.audio.play('water');
      say('Du drehst die Armatur auf. Erst kalt, dann heiß – Dampf füllt den Raum und legt sich auf den Spiegel.', { title: 'Duschen' });
    },
    duschspiegel() {
      if (!f('steam')) return say('Ein Spiegel über dem Waschbecken. Kalt und klar. Auf dem Glas sind fettige Schlieren – Buchstaben?', { title: 'Spiegel', img: 'duschspiegel' });
      OCR.setFlag('wiped'); OCR.clue('Duschspiegel: „Ohne Strom keine Wahrheit. Hinten ist es dunkel. Die Klappe kennt meinen Schlüssel.“'); done();
      OCR.ui.show({ title: 'Beschlagener Spiegel', img: 'duschspiegel', widget: 'steam',
        overlay: 'Ohne Strom keine Wahrheit.<br>Hinten ist es dunkel.<br>Die Klappe kennt meinen Schlüssel.',
        html: '<p>Wisch über das beschlagene Glas.</p>' });
    },
    klappe: {
      accepts: ['schluessel'],
      run() {
        if (f('klappe')) return say('Die Wartungsklappe steht offen. Rohre, Ventile, sonst nichts.', { title: 'Wartungsklappe' });
        if (S().sel !== 'schluessel') return say('Eine kleine Wartungsklappe aus Metall mit Schlüsselloch.', { title: 'Wartungsklappe' });
        OCR.inv.give('sicherung', true);
        solve('klappe', 'Wartungsklappe: Sicherung gefunden.');
        OCR.ui.show({ title: 'Wartungsklappe', item: 'sicherung_item', html: '<p>Der Messingschlüssel passt. Hinter der Klappe, mit Klebeband an ein Rohr geklebt: eine Sicherung. Daneben in seiner Schrift: „Für hinten.“</p>' });
      }
    },
    abfluss: () => say('Wasser gurgelt im Abfluss. Irgendwo tropft es im Takt.', { title: 'Abfluss' }),

    // ---------- BÜRO ----------
    funk() {
      OCR.clue('Funkgerät: Morsecode – Tabelle auf dem Zettel.');
      OCR.ui.show({ title: 'Funkgerät', img: 'funk', widget: 'morse', html: '<p>Zwischen dem Rauschen wiederholt sich ein Signal. Die kleine Lampe blinkt im selben Takt.</p>' });
    },
    laptop() {
      if (f('lap')) return OCR.ui.show({ title: 'Laptop', img: 'laptop', widget: 'mail' });
      OCR.ui.keypad({ id: 'laptop', title: 'Laptop – Passwort', sub: 'Vier Ziffern. Auf einem Klebezettel am Rand: „hör genau hin“.', onSolved() {
        solve('lap', 'Laptop (6038): Der Keller-Hinweis stammt nicht von ihm.');
        OCR.ui.show({ title: 'Laptop', img: 'laptop', widget: 'mail' });
      } });
    },
    tresor() {
      if (f('safe')) return say('Der Tresor ist leer.', { title: 'Tresor', img: 'tresor' });
      OCR.ui.keypad({ id: 'tresor', title: 'Tresor', img: 'tresor', sub: 'Ein schwerer Wandtresor mit Zahlenfeld.', onSolved() {
        OCR.inv.give('karte', true);
        solve('safe', 'Tresor (7354): Zugangskarte „LAGER“.');
        OCR.ui.fx('vibrate');
        OCR.ui.show({ title: 'Tresor', img: 'tresor', item: 'karte', html: '<p>Der Riegel schnappt zurück. Im Tresor: eine Zugangskarte mit dem Aufdruck <b>LAGER</b>.</p>' });
      } });
    },
    pinnwand: () => say('Dienstpläne, eine Postkarte vom Gardasee, ein Zettel: „Lager – Karte im Tresor. Nicht verlieren!“', { title: 'Pinnwand' }),

    // ---------- LAGER ----------
    sicherungskasten: {
      accepts: ['sicherung'],
      run() {
        if (f('power')) return say('Alle Sicherungen sitzen. Ein leises Summen.', { title: 'Sicherungskasten', img: 'sicherung' });
        if (S().sel !== 'sicherung') return say('Ein Sicherungskasten. In der untersten Reihe fehlt eine Sicherung – genau beim Schalter „TECHNIK“.', { title: 'Sicherungskasten', img: 'sicherung' });
        OCR.inv.take('sicherung');
        solve('power', 'Strom im Lager wiederhergestellt.');
        OCR.ui.fx('power'); OCR.audio.play('power');
        say('Die Sicherung rastet ein. Ein Klacken, ein Summen – dann springt überall Licht an. Hunderte Lichterketten. Hinten entriegelt sich die Stahltür.', { title: 'Sicherungskasten', img: 'sicherung' });
      }
    },
    regale: () => say('Kartons voller Lichterketten, Geschenkpapier, Klebeband. Jemand hat hier wochenlang gebastelt.', { title: 'Regale' }),
    technik_tuer() {
      if (f('power')) return OCR.goto('technik');
      say('Eine schmale Stahltür mit Warnstreifen. Elektrisch verriegelt – und ohne Strom bewegt sich nichts.', { title: 'Tür: Technik' });
    },

    // ---------- TECHNIK ----------
    terminal() {
      if (f('final')) return say('Auf dem Bildschirm blinkt: ZUGANG GEWÄHRT. FROHE WEIHNACHTEN.', { title: 'Bildschirm' });
      OCR.ui.textlock({ id: 'terminal', title: 'Bildschirm im Rack',
        html: '<p class="mono">SYSTEM GESPERRT<br>&gt; Der letzte Satz zählt.<br>&gt; Wie endete meine erste Nachricht an euch?</p>',
        onSolved() { solve('final', 'Der letzte Satz: „Frohe Weihnachten.“'); OCR.ui.fx('success'); say('ZUGANG GEWÄHRT. Irgendwo klickt ein Schloss, und auf dem Tisch geht ein kleiner Spot an.', { title: 'Bildschirm' }); } });
    },
    geschenke() {
      if (!f('final')) return say('Ein Paket in Geschenkpapier, mit einer Kette am Tischbein gesichert. Das Schloss ist elektronisch.', { title: 'Geschenke' });
      if (!f('end')) { OCR.setFlag('end'); S().end = Date.now(); OCR.save(); }
      OCR.ui.finale();
    },
    tannenbaum: () => say('Ein echter Baum, voll behängt. Ganz unten, an der untersten Kugel, ein Anhänger: „Für N + E. Nicht vor Mitternacht öffnen.“', { title: 'Weihnachtsbaum' }),
    gluehwein: () => say('Zwei Tassen Glühwein. Noch warm. Er kann nicht weit sein.', { title: 'Glühwein' })
  };

  function machine(name, n) {
    OCR.clue(`${name}: Schild ${n}.`);
    say(`${name}. Am Rahmen klebt ein kleines Schild mit einer Ziffer: <b class="big">${n}</b>`, { title: name });
  }

  // Einstieg aus der Szene. Prüft Gegenstandsnutzung zentral.
  OCR.act = id => {
    const room = OCR.rooms[S().room];
    const hs = room && room.hotspots.find(h => h.id === id);
    if (!hs) return;
    if (hs.to && !H[id]) return OCR.goto(hs.to);
    if (room.dark && !f('power') && !S().torch && !hs.to) {
      return say('Stockdunkel. Man sieht die Hand vor Augen nicht.', { title: room.name });
    }
    const h = H[id];
    if (!h) return;
    const run = typeof h === 'function' ? h : h.run;
    const accepts = (typeof h === 'object' && h.accepts) || [];
    const sel = S().sel;
    if (sel && !accepts.includes(sel)) {
      OCR.audio.play('locked');
      OCR.ui.toast(OCR.items[sel].name + ': Das passt hier nicht.');
      S().sel = null; OCR.ui.render();
      return;
    }
    run();
    if (S().sel && accepts.includes(S().sel)) { S().sel = null; OCR.ui.render(); }
  };
  OCR._handlers = H;
})(window.OCR = window.OCR || {});
