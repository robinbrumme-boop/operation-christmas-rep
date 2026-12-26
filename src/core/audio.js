// Prozedurales Audio (Web Audio API) – keine Audiodateien nötig, funktioniert offline.
// Ambience: tiefes Brummen der Neonröhren + leises Rauschen. Effekte: Klick, Erfolg, Fehler, Entriegeln, Vibration, Morse, Töne.
(function (OCR) {
  'use strict';
  let ctx = null, master = null, amb = null;
  const live = new Set(), timers = new Set(); // A8: laufende Töne und Morse-Timer, damit Schließen sie stoppt
  const on = () => !OCR.state || OCR.state.sound !== 0;

  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, t, dur, { type = 'sine', vol = 0.18, slide = 0 } = {}) {
    const c = ac(); if (!c || !on()) return;
    const o = c.createOscillator(), g = c.createGain(), s = c.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(freq, s);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), s + dur);
    g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(vol, s + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
    o.connect(g); g.connect(master); o.start(s); o.stop(s + dur + 0.05);
    live.add(o); o.onended = () => live.delete(o);
  }

  function noise(t, dur, { vol = 0.15, freq = 1200, q = 0.7, type = 'bandpass' } = {}) {
    const c = ac(); if (!c || !on()) return;
    const len = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), s = c.currentTime + t;
    src.buffer = buf; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, s); g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
    src.connect(f); f.connect(g); g.connect(master); src.start(s);
  }

  const SFX = {
    click: () => tone(1800, 0, 0.03, { type: 'square', vol: 0.04 }),
    key: () => { tone(1250, 0, 0.06, { type: 'square', vol: 0.05 }); },
    success: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.35, { type: 'triangle', vol: 0.12 })),
    error: () => { tone(140, 0, 0.25, { type: 'sawtooth', vol: 0.1 }); tone(110, 0.12, 0.3, { type: 'sawtooth', vol: 0.1 }); },
    locked: () => { noise(0, 0.08, { vol: 0.2, freq: 900 }); tone(90, 0, 0.12, { type: 'square', vol: 0.06 }); },
    unlock: () => { noise(0, 0.05, { vol: 0.3, freq: 2500 }); tone(220, 0.06, 0.12, { type: 'square', vol: 0.06 }); noise(0.18, 0.12, { vol: 0.25, freq: 700 }); },
    pickup: () => { tone(880, 0, 0.12, { type: 'triangle', vol: 0.1 }); tone(1320, 0.08, 0.2, { type: 'triangle', vol: 0.08 }); },
    vibrate: () => { for (let i = 0; i < 2; i++) tone(70, i * 0.45, 0.3, { type: 'sawtooth', vol: 0.12 }); },
    static: () => noise(0, 2.2, { vol: 0.12, freq: 3000, q: 0.3 }),
    flicker: () => { for (let i = 0; i < 4; i++) noise(i * 0.12, 0.05, { vol: 0.2, freq: 5000, type: 'highpass' }); },
    water: () => noise(0, 3, { vol: 0.12, freq: 4000, q: 0.2 }),
    power: () => { tone(50, 0, 1.8, { type: 'sawtooth', vol: 0.12, slide: 70 }); noise(0, 0.2, { vol: 0.3, freq: 800 }); [784, 988, 1175].forEach((f, i) => tone(f, 0.9 + i * 0.15, 0.6, { type: 'triangle', vol: 0.06 })); },
    door: () => { noise(0, 0.5, { vol: 0.15, freq: 300 }); tone(60, 0, 0.4, { type: 'sine', vol: 0.15 }); },
    bounce: () => { tone(110, 0, 0.09, { type: 'sine', vol: 0.22, slide: -40 }); noise(0, 0.05, { vol: 0.12, freq: 400 }); },
    swish: () => { noise(0, 0.35, { vol: 0.14, freq: 2500, q: 0.4 }); [784, 1047].forEach((f, i) => tone(f, 0.2 + i * 0.12, 0.3, { type: 'triangle', vol: 0.07 })); },
    bell: () => [1568, 2093, 1568].forEach((f, i) => tone(f, i * 0.12, 0.8, { type: 'sine', vol: 0.06 }))
  };

  const MORSE = { 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.' };

  OCR.audio = {
    unlock: ac,
    stop() {
      live.forEach(o => { try { o.stop(); } catch (e) {} }); live.clear();
      timers.forEach(clearTimeout); timers.clear();
    },
    play(name) { try { SFX[name] && SFX[name](); } catch (e) { /* Audio ist optional */ } },
    // Hanteltöne: Hantel n klingt mit 200 + n*90 Hz (wie in der Originalversion)
    freq: n => 200 + n * 90,
    note(n) { tone(OCR.audio.freq(n), 0, 0.55, { type: 'triangle', vol: 0.22 }); },
    tones(seq) { [...seq].forEach((d, i) => tone(OCR.audio.freq(+d), i * 0.8, 0.55, { type: 'triangle', vol: 0.22 })); },
    // Spielt Morse und meldet jedes Symbol (für die blinkende Lampe). Liefert Gesamtdauer in ms.
    morse(code, cb) {
      const u = 0.14; let t = 0;
      [...code].forEach(ch => {
        [...MORSE[ch]].forEach(sym => {
          const d = sym === '.' ? u : 3 * u;
          tone(650, t, d, { type: 'sine', vol: 0.16 });
          if (cb) { const a = setTimeout(() => { timers.delete(a); cb(true); }, t * 1000), b = setTimeout(() => { timers.delete(b); cb(false); }, (t + d) * 1000); timers.add(a); timers.add(b); }
          t += d + u;
        });
        t += 2 * u;
      });
      return t * 1000;
    },
    ambience(start) {
      const c = ac(); if (!c) return;
      if (!start || !on()) { if (amb) { amb.g.gain.setTargetAtTime(0, c.currentTime, 0.3); const a = amb; setTimeout(() => a.nodes.forEach(n => { try { n.stop(); } catch (e) {} }), 1500); amb = null; } return; }
      if (amb) return;
      const g = c.createGain(); g.gain.value = 0; g.connect(master);
      const nodes = [];
      [[50, 0.05], [100.4, 0.025], [150, 0.01]].forEach(([f, v]) => {
        const o = c.createOscillator(), og = c.createGain(); o.frequency.value = f; og.gain.value = v; o.connect(og); og.connect(g); o.start(); nodes.push(o);
      });
      const len = c.sampleRate * 2, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.5;
      const n = c.createBufferSource(), f = c.createBiquadFilter(), ng = c.createGain();
      n.buffer = buf; n.loop = true; f.type = 'lowpass'; f.frequency.value = 400; ng.gain.value = 0.05;
      n.connect(f); f.connect(ng); ng.connect(g); n.start(); nodes.push(n);
      g.gain.setTargetAtTime(0.6, c.currentTime, 1.5);
      amb = { g, nodes };
    }
  };
})(window.OCR = window.OCR || {});
