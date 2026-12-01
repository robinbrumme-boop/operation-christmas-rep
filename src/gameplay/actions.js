// ZENTRALE INTERAKTIONSLOGIK. Jede Hotspot-Reaktion des Spiels steht hier.
// Logik spricht die Oberfläche nur über OCR.ui.* und OCR.audio.* an (tests/logic.test.mjs ersetzt beide).
(function (OCR) {
  'use strict';
  const S = () => OCR.state;
  const f = k => OCR.flag(k);
  const has = id => OCR.inv.has(id);
  const say = (html, opt = {}) => OCR.ui.show(Object.assign({ html: `<p>${html}</p>` }, opt));
  const done = () => { OCR.save(); OCR.ui.render(); };
  // Bedienhinweis, wenn der passende Gegenstand schon im Inventar liegt (B6)
  const useHint = (item, target) => has(item) ? `<p class="use-hint">Wählt ${OCR.items[item].name === 'Schlüssel' ? 'den' : 'die'} <b>${OCR.items[item].name}</b> im Inventar und klickt dann auf ${target}.</p>` : '';

  // Christbaumkugeln für das Buchstabenschloss (data/personal.js)
  function kugel(n) {
    const k = OCR.personal.kugeln[n - 1];
    if (!f(k.flag)) { OCR.setFlag(k.flag); OCR.clue(`Christbaumkugel ${k.n}: „${k.l}“ – ${k.where}.`); OCR.save(); OCR.ui.render(); }
    return `<span class="kugel"><b>${k.n}</b>${k.l}</span>`;
  }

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
    if (room === 'technik' && (s.akku || 7) < 50) { s.akku = 100; OCR.ui.toast('Am Rack hängt ein Ladekabel. Das Handy lädt – 100 %.'); }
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
    plakat() {
      const P = OCR.personal.poster;
      OCR.ui.show({ title: 'Plakat', cls: 'poster-box', html: `<figure class="poster"><figcaption><b>${P.title}</b><small>${P.sub}</small></figcaption><img src="assets/personal/${P.img}.jpg" alt=""><p>Kein Schmerz, kein Gewinn.</p></figure><p>Das Plakat hängt schief. Irgendwer hat mit Kuli Herzchen daneben gemalt.</p>` });
    },
    baum: () => say('IRONVAULT FITNESS in Messingbuchstaben. Darunter klebt mit Tesafilm eine rote Christbaumkugel, mit Edding beschriftet: ' + kugel(1), { title: 'Firmenschild' }),
    keller() {
      OCR.clue('Kellertor: verschlossen, seit Monaten unbenutzt.');
      say(f('lap') ? 'Das Gittertor ist rostig verschlossen. Spinnweben, unberührter Staub. Hier war seit Monaten niemand – die Nachricht über den Keller war eine Lüge.'
        : 'Hinter der Tür: ein rostiges Gittertor vor einer Treppe in die Dunkelheit. Kalte Luft steigt herauf. Das Schloss ist eingerostet, auf den Stufen liegt unberührter Staub.',
      { title: 'Kellertür', img: 'keller' });
    },
    buerotuer: {
      accepts: ['schluessel'], openTo: ['bue', 'buero'],
      run() {
        if (f('bue')) return OCR.goto('buero');
        if (S().sel !== 'schluessel') return say('Die Bürotür hat zwei Sicherungen: ein Schlüsselloch und ein Zahlenfeld. Ohne Schlüssel kommt ihr nicht weiter.' + useHint('schluessel', 'die Tür'), { title: 'Bürotür' });
        OCR.ui.keypad({ id: 'buero', title: 'Bürotür', sub: 'Der Schlüssel dreht sich. Jetzt fehlt der Code.', onSolved() {
          solve('bue', 'Bürotür: Code 2412.');
          OCR.goto('buero');
          OCR.ui.fx('static');
          OCR.audio.play('static');
          const fl = OCR.personal.floskel ? ' … ' + OCR.esc(OCR.personal.floskel) + ' …' : '';
          say(`<i>Rauschen.</i> Eine Stimme, die euch seltsam bekannt vorkommt: „Ihr seid im Büro. Gut. Der Keller ist eine Lüge … hört nicht auf … ihn${fl} … <b>Der letzte Satz zählt.</b>“`, { title: '📞 Nummer unterdrückt' });
        } });
      }
    },

    // ---------- TRAINING ----------
    bank: () => machine('Bankdrücken', 'III'),
    squat: () => machine('Kniebeugen-Rack', 'I'),
    rudern: () => machine('Rudergerät', 'IV'),
    laufband: () => machine('Laufband', 'II'),
    spiegel: {
      accepts: ['uv', 'uv_leer'],
      run() {
        const sel = S().sel;
        if (sel === 'uv_leer') return say('Ihr drückt den Schalter. Nichts. Die Lampe braucht Strom.', { title: 'Spiegel' });
        if (sel !== 'uv') return say('Nur eure müden Spiegelbilder und die Geräte dahinter. Auf dem Glas schimmern feine Schlieren – als hätte jemand darauf geschrieben.' + (has('uv') ? useHint('uv', 'den Spiegel') : ''), { title: 'Spiegel', img: 'spiegel' });
        OCR.setFlag('uvm'); OCR.clue('Spiegel (UV): Symbole zählen, nicht Gewichte. Plan von oben nach unten lesen.'); done();
        OCR.ui.show({ title: 'Spiegel im UV-Licht', img: 'spiegel', widget: 'uv',
          overlay: 'Die Wahrheit hängt an der Tafel.<br>Symbole zählen, nicht Gewichte.<br>Lest den Plan von oben nach unten.',
          html: '<p>Führt das violette Licht mit der Maus über das Glas.</p>' });
      }
    },
    whiteboard: {
      accepts: ['uv', 'uv_leer'],
      run() {
        const uv = S().sel === 'uv';
        if (uv) { OCR.setFlag('uvboard'); OCR.clue('Whiteboard im UV-Licht: Plan ● ▲ ■ ◆ (von oben nach unten).'); done(); }
        OCR.ui.show({ title: uv ? 'Whiteboard im UV-Licht' : 'Whiteboard', img: 'whiteboard', widget: 'board', uv,
          html: uv ? '<p>Im violetten Licht leuchten neben den Übungen Symbole auf.</p>'
            : '<p>Neben den Übungen sind Lücken – als hätte jemand dort mit unsichtbarer Tinte etwas markiert.</p>' + (S().sel === 'uv_leer' ? '<p>Die Lampe bleibt dunkel. Sie braucht Batterien.</p>' : useHint('uv', 'die Tafel')) });
      }
    },
    lautsprecher() {
      OCR.clue('Lautsprecher: vier Töne. Die Hanteln klingen unterschiedlich.');
      OCR.ui.show({ title: 'Lautsprecher', html: '<p>Der Lautsprecher knackt. Dann spielt er vier Töne – immer dieselben.</p>', widget: 'speaker' });
    },
    lagertuer: {
      accepts: ['karte'], openTo: ['lager', 'lager'],
      run() {
        if (f('lager')) return OCR.goto('lager');
        if (S().sel !== 'karte') return say('Eine schwere Stahltür. Daneben ein Kartenleser, die Leuchte blinkt rot. Darunter ein Zahlenfeld mit fünf Stellen.' + useHint('karte', 'die Tür'), { title: 'Tür: Lager' });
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
    muell: () => say('Ein Kabelzugturm. Am Gewichtsstapel klemmt eine Quittung über zwölf Lichterketten, Datum 01.12. Oben am Seil baumelt eine Christbaumkugel: ' + kugel(3), { title: 'Kabelzugturm' }),

    // ---------- UMKLEIDE ----------
    spind() {
      if (f('spind')) return OCR.ui.show({ title: 'Spind 12', img: 'spind_offen', widget: 'spindfotos', html: '<p>Der Spind ist leer. Innen an der Tür kleben Fotos, daneben eine kleine Christbaumkugel: ' + kugel(2) + '</p>' });
      OCR.ui.keypad({ id: 'spind', title: 'Spind 12', sub: 'Ein Zahlenschloss mit vier Rädern.', onSolved() {
        ['uv_leer', 'zettel', 'schluessel'].forEach(i => OCR.inv.give(i, true));
        solve('spind', 'Spind 12 (3142): UV-Lampe, Zettel, Schlüssel.');
        OCR.ui.fx('flicker');
        OCR.ui.show({ title: 'Spind 12', img: 'spind_offen', widget: 'spindfotos', items: ['uv_leer', 'zettel', 'schluessel'],
          html: '<p>Eine UV-Lampe, ein zerknitterter Zettel, ein Messingschlüssel. Innen an der Tür kleben Fotos – und eine Christbaumkugel: ' + kugel(2) + '</p><p>Darunter: „Nicht jeder Hinweis stammt von mir.“ Das Licht flackert. Das Handy vibriert.</p>' });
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
      say('Ihr dreht die Armatur auf. Erst kalt, dann heiß – Dampf füllt den Raum und legt sich auf den Spiegel.', { title: 'Duschen' });
    },
    duschspiegel() {
      if (!f('steam')) return say('Ein Spiegel über dem Waschbecken. Kalt und klar. Auf dem Glas sind fettige Schlieren – Buchstaben?', { title: 'Spiegel', img: 'duschspiegel' });
      OCR.setFlag('wiped'); OCR.clue('Duschspiegel: „Ohne Strom keine Wahrheit. Hinten ist es dunkel. Die Klappe kennt meinen Schlüssel.“'); done();
      OCR.ui.show({ title: 'Beschlagener Spiegel', img: 'duschspiegel', widget: 'steam',
        overlay: 'Ohne Strom keine Wahrheit.<br>Hinten ist es dunkel.<br>Die Klappe kennt meinen Schlüssel.',
        html: '<p>Wischt mit gedrückter Maustaste über das beschlagene Glas.</p>' });
    },
    klappe: {
      accepts: ['schluessel'],
      run() {
        if (f('klappe')) return say('Die Wartungsklappe steht offen. Rohre, Ventile, sonst nichts.', { title: 'Wartungsklappe' });
        if (!f('wiped')) return say(S().sel === 'schluessel' ? 'Ihr sucht ein Schlüsselloch – vergeblich. Nur glattes, verschraubtes Blech.' : 'Eine kleine Wartungsklappe aus glattem Blech. Kein Griff, kein Schloss. Als sollte sie niemand bemerken.', { title: 'Wartungsklappe' });
        if (S().sel !== 'schluessel') return say('Jetzt seht ihr es: Unter einem halb abgelösten Aufkleber sitzt ein kleines Schlüsselloch.' + useHint('schluessel', 'die Klappe'), { title: 'Wartungsklappe' });
        OCR.inv.give('sicherung', true);
        solve('klappe', 'Wartungsklappe: Sicherung gefunden.');
        OCR.ui.show({ title: 'Wartungsklappe', item: 'sicherung_item', html: '<p>Der Messingschlüssel passt. Hinter der Klappe, mit Klebeband an ein Rohr geklebt: eine Sicherung. Daneben in seiner Schrift: „Für hinten.“</p>' });
      }
    },
    abfluss: () => say('Wasser gurgelt im Abfluss. Im Sieb hat sich etwas verfangen – eine kleine Christbaumkugel: ' + kugel(4), { title: 'Abfluss' }),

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
        if (S().sel !== 'sicherung') return say('Ein Sicherungskasten. In der untersten Reihe fehlt eine Sicherung – genau beim Schalter „TECHNIK“.' + useHint('sicherung', 'den Kasten'), { title: 'Sicherungskasten', img: 'sicherung' });
        OCR.inv.take('sicherung');
        solve('power', 'Strom im Lager wiederhergestellt.');
        OCR.ui.fx('power'); OCR.audio.play('power');
        say('Die Sicherung rastet ein. Ein Klacken, ein Summen – dann springt überall Licht an. Hunderte Lichterketten. Hinten entriegelt sich die Stahltür.', { title: 'Sicherungskasten', img: 'sicherung' });
      }
    },
    regale: () => say('Kartons voller Lichterketten, Geschenkpapier, Klebeband. Jemand hat hier wochenlang gebastelt.', { title: 'Regale' }),
    technik_tuer: {
      openTo: ['power', 'technik'],
      run() {
        if (f('power')) return OCR.goto('technik');
        say('Eine schmale Stahltür mit Warnstreifen. Elektrisch verriegelt – und ohne Strom bewegt sich nichts.', { title: 'Tür: Technik' });
      }
    },

    // ---------- TECHNIK ----------
    terminal() {
      if (f('final')) return say('Auf dem Bildschirm blinkt: ZUGANG GEWÄHRT. FROHE WEIHNACHTEN.', { title: 'Bildschirm' });
      OCR.ui.textlock({ id: 'terminal', title: 'Bildschirm im Rack',
        html: '<p class="mono">SYSTEM GESPERRT<br>&gt; Der letzte Satz zählt.<br>&gt; Wie endete meine erste Nachricht an euch?</p>',
        onSolved() {
          solve('final', 'Der letzte Satz: „Frohe Weihnachten.“'); OCR.ui.fx('success');
          // D3: Die erste Nachricht tippt sich neu – dann der eigentliche letzte Satz
          OCR.ui.show({ title: 'Bildschirm im Rack', cls: 'terminal-box', widget: 'typewriter',
            lines: OCR.story.intro.map(t => t.replace(/<[^>]+>/g, '')).concat(['', 'Der letzte Satz zählt.', 'Meiner kommt noch.']),
            html: '', onClose: () => say('Die Kette am Geschenk klickt. Übrig bleibt ein Schloss mit fünf Buchstabenrädern – „1 – 2 – 3 – 4 – 5“. Am Baum hängen Kugeln mit Zahlen …', { title: 'Geschenk' }) });
        } });
    },
    geschenke() {
      if (!f('final')) return say('Ein Paket in Geschenkpapier, mit einer Kette am Tischbein gesichert. Das Schloss ist elektronisch.', { title: 'Geschenk' });
      const open = () => { if (!f('end')) { OCR.setFlag('end'); S().end = Date.now(); OCR.save(); } OCR.ui.finale(); };
      if (f('nerds')) return open();
      OCR.ui.letters({ id: 'geschenk', title: 'Geschenk – Buchstabenschloss', sub: 'Das Licht hat das Schloss freigegeben. Jetzt fehlen fünf Buchstaben. Eingraviert: „1 – 2 – 3 – 4 – 5“.',
        onSolved() { solve('nerds', 'Buchstabenschloss: NERDS.'); OCR.ui.fx('success'); open(); } });
    },
    tannenbaum: () => say('Ein echter Baum, voll behängt. Ein Anhänger: „Für N + E. Nicht vor Mitternacht öffnen.“ Eine Kugel ist anders als die anderen – beschriftet: ' + kugel(5), { title: 'Weihnachtsbaum' }),
    gluehwein() {
      const Q = OCR.personal.question;
      if (!Q || f('frage')) return say('Zwei Tassen Glühwein. Noch warm. Er kann nicht weit sein.' + (f('frage') ? ' ' + OCR.esc(Q.reward) : ''), { title: 'Glühwein' });
      OCR.ui.textlock({ id: 'frage', title: 'Glühwein', html: `<p>Zwei Tassen, noch warm. Unter einer klebt ein Zettel in seiner Schrift:</p><p class="mono">&gt; ${OCR.esc(Q.q)}</p>`,
        onSolved() { OCR.setFlag('frage'); OCR.save(); OCR.ui.fx('success'); say(OCR.esc(Q.reward), { title: 'Glühwein' }); } });
    }
  };

  function machine(name, n) {
    OCR.clue(`${name}: Schild ${n}.`);
    say(`${name}. Am Rahmen klebt ein kleines Messingschild mit einer römischen Ziffer: <b class="big roman">${n}</b>`, { title: name });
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
    // A5: Bereits geöffnete Türen führen immer in den Raum, egal was gerade gewählt ist
    if (sel && h.openTo && f(h.openTo[0])) { S().sel = null; return OCR.goto(h.openTo[1]); }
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
