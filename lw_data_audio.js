
/* ========== DOM HELPERS (ZERO DOM-text) ========== */
function clearEl(el) { if (!el) return; while (el.firstChild) el.removeChild(el.firstChild); }
function mkEl(tag, cls, text) {
  var d = document.createElement(tag);
  if (cls) d.className = cls;
  if (text !== undefined && text !== null) d.textContent = String(text);
  return d;
}

/* ========== FAILSAFE ERROR OVERLAY ========== */
function showFatalError(msg) {
  var el = document.getElementById("errOverlay");
  if (!el) return;
  el.style.display = "block";
  el.textContent += (el.textContent ? "\n---\n" : "遊戲發生錯誤：\n") + msg;
}
window.onerror = function(message, source, lineno, colno, error) {
  showFatalError(String(message) + " (" + lineno + ":" + colno + ")" + (error && error.stack ? "\n" + error.stack : ""));
};
saOn(window, "unhandledrejection", function(ev) {
  showFatalError("Promise Rejection: " + (ev && ev.reason ? String(ev.reason) : "unknown"));
});

/* ========== UTILITIES ========== */
function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
function rand(a, b) { return a + Math.random() * (b - a); }
function randInt(a, b) { return Math.floor(rand(a, b + 1)); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function dist(x1, y1, x2, y2) { var dx = x2 - x1, dy = y2 - y1; return Math.sqrt(dx * dx + dy * dy); }
function uid() { return "i" + Math.floor(Math.random() * 1e9).toString(36) + Date.now().toString(36).slice(-4); }

/* ========== LINEAGE-STYLE MEDIEVAL WEB AUDIO ENGINE ========== */
var AudioEngine = (function() {
  var ctx = null, masterGain = null, bgmBus = null, sfxBus = null, noiseBuf = null;
  var musicOn = true, sfxOn = true, unlocked = false, bgmTimer = null, bgmStep = 0, bossMode = false, bgmMode = "normal", activeTimerMode = null;

  // v1.73c: Epic Castle Siege War March Progression (D-Minor / Phrygian War Theme)
  var SIEGE_CHORDS = [
    [146.83, 220.00, 293.66, 349.23], // Dm
    [116.54, 174.61, 233.08, 293.66], // Bb
    [130.81, 196.00, 261.63, 329.63], // C
    [146.83, 220.00, 293.66, 349.23], // Dm
    [98.00,  146.83, 196.00, 233.08], // Gm
    [110.00, 164.81, 220.00, 277.18], // A7
    [116.54, 174.61, 233.08, 293.66], // Bb
    [110.00, 164.81, 207.65, 277.18]  // A7
  ];
  var SIEGE_BRASS_MELODY = [
    293.66, 293.66, 349.23, 440.00,  440.00, 0, 392.00, 349.23,
    349.23, 329.63, 293.66, 261.63,  293.66, 0, 220.00, 0,
    392.00, 392.00, 440.00, 466.16,  523.25, 0, 466.16, 440.00,
    440.00, 392.00, 349.23, 329.63,  293.66, 0, 440.00, 0
  ];
  var SIEGE_OSTINATO = [0, 1, 2, 1, 0, 2, 3, 2];

  // D-Minor Medieval Progression (Talking Island / Giran dark-fantasy vibe):
  // 8 bars: Dm | Bb | C | Am | Dm | Gm | A7 | Dm
  var CHORDS = [
    [146.83, 174.61, 220.00, 293.66], // Dm
    [116.54, 174.61, 233.08, 293.66], // Bb
    [130.81, 164.81, 196.00, 261.63], // C
    [110.00, 164.81, 220.00, 261.63], // Am
    [146.83, 174.61, 220.00, 293.66], // Dm
    [98.00,  146.83, 196.00, 233.08], // Gm
    [110.00, 164.81, 207.65, 277.18], // A7
    [146.83, 174.61, 220.00, 293.66]  // Dm
  ];
  // 32 half-beat melody steps (0 = rest), expressive medieval flute/violin line in D minor
  var MELODY = [
    587.33, 0, 659.25, 698.46,  587.33, 0, 523.25, 440.00,
    466.16, 0, 523.25, 587.33,  523.25, 0, 440.00, 0,
    587.33, 0, 698.46, 783.99,  880.00, 0, 783.99, 698.46,
    659.25, 0, 587.33, 554.37,  587.33, 0, 440.00, 0
  ];
  var HARP_PATTERN = [0, 1, 2, 3, 2, 1, 3, 2];

  function ensureCtx() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.85;
      var comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16; comp.knee.value = 18; comp.ratio.value = 6;
      masterGain.connect(comp); comp.connect(ctx.destination);

      bgmBus = ctx.createGain(); bgmBus.gain.value = musicOn ? 0.34 : 0.0001; bgmBus.connect(masterGain);
      sfxBus = ctx.createGain(); sfxBus.gain.value = sfxOn ? 0.65 : 0.0001; sfxBus.connect(masterGain);

      // Shared 1.2s white noise buffer for swords, arrows, thunder, ice & shatters
      var len = Math.floor(ctx.sampleRate * 1.2);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      var ch = noiseBuf.getChannelData(0);
      for (var i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === "suspended") ctx.resume().catch(function() {});
    return ctx;
  }

  function unlock() {
    var c = ensureCtx();
    if (!c) return;
    if (c.state === "suspended") c.resume().catch(function() {});
    if (!unlocked) {
      unlocked = true;
      try {
        var b = c.createBuffer(1, 1, 22050);
        var s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0);
      } catch (e) {}
      if (musicOn) startBgm();
    }
  }

  // Warm Medieval Pad (low-passed strings/organ)
  function playPad(freqs, dur, vol) {
    if (!ctx || !musicOn || ctx.state !== "running") return;
    var now = ctx.currentTime;
    var lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 620;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.45);
    g.gain.setValueAtTime(vol * 0.85, now + dur * 0.72);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    lp.connect(g); g.connect(bgmBus);
    for (var i = 0; i < freqs.length; i++) {
      var o = ctx.createOscillator();
      o.type = (i === 0) ? "sawtooth" : "triangle";
      o.frequency.setValueAtTime(freqs[i] * (i === 0 ? 0.5 : 1), now);
      o.connect(lp); o.start(now); o.stop(now + dur + 0.05);
    }
  }

  // Plucked Medieval Harp / Harpsichord arpeggio
  function playHarp(freq, vol) {
    if (!ctx || !musicOn || ctx.state !== "running") return;
    var now = ctx.currentTime;
    var o = ctx.createOscillator(), o2 = ctx.createOscillator();
    var lp = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = "triangle"; o.frequency.setValueAtTime(freq, now);
    o2.type = "sine"; o2.frequency.setValueAtTime(freq * 2, now);
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(2400, now);
    lp.frequency.exponentialRampToValueAtTime(520, now + 0.7);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
    o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(bgmBus);
    o.start(now); o2.start(now); o.stop(now + 0.9); o2.stop(now + 0.9);
  }

  // Expressive Flute / Violin lead melody with gentle vibrato
  function playLead(freq, dur, vol) {
    if (!ctx || !musicOn || ctx.state !== "running") return;
    var now = ctx.currentTime;
    var o = ctx.createOscillator(), vib = ctx.createOscillator(), vibG = ctx.createGain();
    var lp = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = "triangle"; o.frequency.setValueAtTime(freq, now);
    vib.type = "sine"; vib.frequency.value = 5.2;
    vibG.gain.value = freq * 0.008;
    vib.connect(vibG); vibG.connect(o.frequency);
    lp.type = "lowpass"; lp.frequency.value = 1850;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.09);
    g.gain.setValueAtTime(vol * 0.78, now + dur * 0.65);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    o.connect(lp); lp.connect(g); g.connect(bgmBus);
    o.start(now); vib.start(now); o.stop(now + dur + 0.04); vib.stop(now + dur + 0.04);
  }

  // War Timpani pulse for Boss encounters
  function playTimpani(freq, vol) {
    if (!ctx || !musicOn || ctx.state !== "running") return;
    var now = ctx.currentTime;
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(freq * 1.35, now);
    o.frequency.exponentialRampToValueAtTime(freq, now + 0.09);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
    o.connect(g); g.connect(bgmBus);
    o.start(now); o.stop(now + 0.36);
  }

  // v1.73c: Epic Siege War Brass Horn
  function playBrassHorn(freq, dur, vol) {
    if (!ctx || !musicOn || ctx.state !== "running") return;
    var now = ctx.currentTime;
    var o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
    var lp = ctx.createBiquadFilter(), g = ctx.createGain();
    o1.type = "sawtooth"; o1.frequency.setValueAtTime(freq, now);
    o2.type = "sawtooth"; o2.frequency.setValueAtTime(freq * 1.004, now);
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(420, now);
    lp.frequency.linearRampToValueAtTime(1950, now + 0.07);
    lp.frequency.exponentialRampToValueAtTime(880, now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.045);
    g.gain.setValueAtTime(vol * 0.82, now + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    o1.connect(lp); o2.connect(lp); lp.connect(g); g.connect(bgmBus);
    o1.start(now); o2.start(now); o1.stop(now + dur + 0.04); o2.stop(now + dur + 0.04);
  }

  // v1.73c: Urgent 8th-note Siege String Ostinato
  function playSiegeString(freq, vol) {
    if (!ctx || !musicOn || ctx.state !== "running") return;
    var now = ctx.currentTime;
    var o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = "sawtooth"; o.frequency.setValueAtTime(freq, now);
    lp.type = "lowpass"; lp.frequency.value = 1400;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    o.connect(lp); lp.connect(g); g.connect(bgmBus);
    o.start(now); o.stop(now + 0.18);
  }

  // v1.73c: Heavy Dual-Beat Siege War Drum + Snare Thump
  function playWarDrum(accent, vol) {
    if (!ctx || !musicOn || ctx.state !== "running") return;
    var now = ctx.currentTime;
    playTimpani(accent ? 82.41 : 61.74, vol);
    if (noiseBuf) {
      var src = ctx.createBufferSource(); src.buffer = noiseBuf;
      var bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = accent ? 680 : 480; bp.Q.value = 1.4;
      var g = ctx.createGain();
      g.gain.setValueAtTime(vol * 0.42, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      src.connect(bp); bp.connect(g); g.connect(bgmBus);
      src.start(now); src.stop(now + 0.12);
    }
  }

  // v1.73c: Metallic Cymbal Accent
  function playCymbal(vol) {
    if (!ctx || !musicOn || ctx.state !== "running" || !noiseBuf) return;
    var now = ctx.currentTime;
    var src = ctx.createBufferSource(); src.buffer = noiseBuf;
    var hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 5200;
    var g = ctx.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    src.connect(hp); hp.connect(g); g.connect(bgmBus);
    src.start(now); src.stop(now + 0.26);
  }

  function startBgm() {
    var c = ensureCtx();
    if (!c || !musicOn) return;
    if (bgmBus) bgmBus.gain.setTargetAtTime(bgmMode === "siege" ? 0.39 : 0.34, c.currentTime, 0.2);
    if (bgmTimer && activeTimerMode === bgmMode) return;
    if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
    activeTimerMode = bgmMode;
    if (bgmMode === "siege") {
      // 1 step = 190ms (urgent martial 8th-note march for Castle Siege & Castle Defense!)
      bgmTimer = setInterval(function() {
        if (!musicOn || !ctx || ctx.state !== "running") return;
        try {
          var step = bgmStep % 64;
          var bar = Math.floor(step / 8);
          var sub = step % 8;
          var chord = SIEGE_CHORDS[bar];
          if (sub === 0) playPad(chord, 1.55, 0.13);
          playSiegeString(chord[SIEGE_OSTINATO[sub]], 0.085);
          if (sub === 0 || sub === 2 || sub === 4 || sub === 6) {
            playWarDrum(sub === 0 || sub === 4, (sub === 0 || sub === 4) ? 0.25 : 0.17);
          } else if (sub === 7) {
            playWarDrum(false, 0.15);
          }
          if (sub === 0 || sub === 4) playCymbal(sub === 0 ? 0.075 : 0.045);
          if (sub % 2 === 0) {
            var bf = SIEGE_BRASS_MELODY[Math.floor(step / 2)];
            if (bf > 0) playBrassHorn(bf, 0.38, 0.135);
          }
          bgmStep++;
        } catch (e) {}
      }, 190);
      return;
    }
    // 1 step = 360ms (8 steps per bar = 2.88s per bar, stately medieval tempo)
    bgmTimer = setInterval(function() {
      if (!musicOn || !ctx || ctx.state !== "running") return;
      try {
        var step = bgmStep % 64;
        var bar = Math.floor(step / 8);
        var sub = step % 8;
        var chord = CHORDS[bar];
        if (sub === 0) playPad(chord, 2.95, 0.14);
        playHarp(chord[HARP_PATTERN[sub]] * 2, 0.095);
        if (sub % 2 === 0) {
          var mf = MELODY[Math.floor(step / 2)];
          if (mf > 0) playLead(mf, 0.78, 0.125);
        }
        if (bossMode && (sub === 0 || sub === 3 || sub === 6)) {
          playTimpani(sub === 0 ? 73.42 : 55.0, sub === 0 ? 0.22 : 0.15);
        }
        bgmStep++;
      } catch (e) {}
    }, 360);
  }

  function stopBgm() {
    if (bgmBus && ctx) bgmBus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.15);
  }

  function stopAll() {
    stopBgm();
    if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
  }

  // Helper: filtered oscillator tone
  function tone(type, f1, f2, dur, vol, delay, filterFreq) {
    if (!sfxOn) return;
    var c = ensureCtx(); if (!c) return;
    try {
      var now = c.currentTime + (delay || 0);
      var o = c.createOscillator(), g = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(Math.max(20, f1), now);
      if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), now + dur);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol || 0.14, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      if (filterFreq) {
        var lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = filterFreq;
        o.connect(lp); lp.connect(g);
      } else o.connect(g);
      g.connect(sfxBus);
      o.start(now); o.stop(now + dur + 0.03);
    } catch (e) {}
  }

  // Helper: filtered noise burst (steel whoosh, arrow air, thunder, shatter)
  function noise(filterType, f1, f2, q, dur, vol, delay) {
    if (!sfxOn) return;
    var c = ensureCtx(); if (!c || !noiseBuf) return;
    try {
      var now = c.currentTime + (delay || 0);
      var src = c.createBufferSource(); src.buffer = noiseBuf;
      var flt = c.createBiquadFilter(); flt.type = filterType || "bandpass"; flt.Q.value = q || 2.0;
      flt.frequency.setValueAtTime(Math.max(40, f1), now);
      if (f2) flt.frequency.exponentialRampToValueAtTime(Math.max(40, f2), now + dur);
      var g = c.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol || 0.18, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(flt); flt.connect(g); g.connect(sfxBus);
      src.start(now); src.stop(now + dur + 0.03);
    } catch (e) {}
  }

  function sfx(name) {
    if (!sfxOn) return;
    if (name === "slash") {
      // Lineage Knight steel blade whoosh + metallic ring
      noise("bandpass", 2400, 620, 1.8, 0.13, 0.24);
      tone("triangle", 980, 320, 0.09, 0.11, 0.01, 2200);
      tone("sine", 1680, 1220, 0.08, 0.06, 0.015);
    } else if (name === "slash_heavy") {
      noise("bandpass", 1900, 360, 1.4, 0.22, 0.30);
      tone("sawtooth", 240, 72, 0.20, 0.18, 0, 900);
      tone("triangle", 1320, 640, 0.18, 0.13, 0.02);
    } else if (name === "arrow") {
      // Bowstring twang + crisp arrow whoosh
      tone("triangle", 280, 110, 0.075, 0.13, 0, 900);
      noise("bandpass", 3600, 1250, 3.0, 0.095, 0.18, 0.015);
    } else if (name === "triple_arrow") {
      for (var ta = 0; ta < 3; ta++) {
        tone("triangle", 320 + ta * 40, 125, 0.07, 0.12, ta * 0.075, 1100);
        noise("bandpass", 3900, 1400, 3.0, 0.085, 0.19, ta * 0.075 + 0.01);
      }
    } else if (name === "whoosh") {
      // Crisp pre-impact air wind-up whoosh (Frame 0)
      noise("bandpass", 950, 2600, 1.8, 0.12, 0.16);
      tone("sine", 340, 160, 0.11, 0.08, 0);
    } else if (name === "hit_heavy") {
      // Thick metallic cleave + meaty impact crunch locked to Impact Keyframe!
      noise("bandpass", 1800, 720, 1.2, 0.14, 0.34);
      tone("triangle", 155, 48, 0.14, 0.30, 0);
      tone("sawtooth", 820, 290, 0.09, 0.15, 0.01, 1600);
    } else if (name === "crit_heavy") {
      // Massive bass thud + ringing steel crit burst!
      noise("bandpass", 2400, 580, 1.0, 0.22, 0.44);
      tone("triangle", 130, 34, 0.24, 0.42, 0);
      tone("sine", 1180, 520, 0.16, 0.22, 0.01);
      tone("triangle", 1760, 1320, 0.18, 0.14, 0.03);
    } else if (name === "hit") {
      // Meaty physical impact + crisp armor tap
      tone("sine", 145, 48, 0.09, 0.20);
      noise("bandpass", 1100, 420, 1.6, 0.065, 0.16);
    } else if (name === "crit") {
      // Heavy steel cleave + bright golden metallic clang
      tone("sine", 180, 52, 0.14, 0.25);
      noise("bandpass", 2800, 820, 2.2, 0.15, 0.24);
      tone("triangle", 1180, 740, 0.15, 0.14, 0.01);
      tone("sine", 1760, 1320, 0.14, 0.10, 0.025);
    } else if (name === "kill") {
      tone("triangle", 210, 62, 0.20, 0.16, 0, 700);
      noise("lowpass", 800, 180, 1.0, 0.16, 0.14);
    } else if (name === "hurt") {
      tone("sawtooth", 140, 58, 0.14, 0.16, 0, 520);
    } else if (name === "cast") {
      // Arcane crystal chord
      tone("sine", 587.33, 880, 0.14, 0.11, 0);
      tone("triangle", 880, 1174.66, 0.16, 0.09, 0.03);
      noise("highpass", 2800, 4200, 1.5, 0.11, 0.08);
    } else if (name === "bolt") {
      // Call Lightning crackle + thunder rumble
      noise("highpass", 2400, 700, 1.2, 0.24, 0.28);
      tone("sawtooth", 1280, 190, 0.17, 0.14, 0, 2400);
      tone("sine", 95, 36, 0.32, 0.24, 0.03);
    } else if (name === "frost") {
      // Blizzard icy wind + crystal shatter chimes
      noise("bandpass", 4200, 1600, 2.5, 0.34, 0.20);
      tone("sine", 1568, 1175, 0.22, 0.10, 0.01);
      tone("sine", 2093, 1760, 0.20, 0.09, 0.07);
      tone("triangle", 1318, 987, 0.24, 0.08, 0.12);
    } else if (name === "boom") {
      // Meteor / Stun shockwave explosion
      tone("sine", 125, 28, 0.42, 0.34);
      noise("lowpass", 920, 140, 1.0, 0.40, 0.32);
      tone("sawtooth", 110, 34, 0.30, 0.15, 0.02, 420);
    } else if (name === "warcry") {
      // Noble Lineage buff horn
      tone("sawtooth", 220, 293.66, 0.26, 0.12, 0, 1100);
      tone("triangle", 329.63, 440, 0.30, 0.12, 0.05, 1400);
      tone("sine", 587.33, 587.33, 0.32, 0.09, 0.10);
    } else if (name === "dodge") {
      noise("bandpass", 1600, 480, 1.8, 0.13, 0.16);
      tone("sine", 420, 190, 0.10, 0.08);
    } else if (name === "pot") {
      // Refreshing red potion glug + heal shimmer
      tone("sine", 440, 660, 0.09, 0.12, 0);
      tone("sine", 587, 880, 0.11, 0.12, 0.07);
      tone("triangle", 1046.5, 1318.5, 0.16, 0.09, 0.13);
    } else if (name === "coin") {
      // Crisp metallic gold coin clink
      tone("sine", 1760, 2349, 0.06, 0.10, 0);
      tone("sine", 2349, 2637, 0.11, 0.09, 0.055);
    } else if (name === "equip") {
      noise("bandpass", 1800, 900, 2.2, 0.08, 0.14);
      tone("triangle", 523.25, 783.99, 0.11, 0.11, 0);
      tone("sine", 1046.5, 1046.5, 0.15, 0.10, 0.06);
    } else if (name === "legendary") {
      // Majestic cathedral drop chime
      tone("triangle", 587.33, 587.33, 0.45, 0.15, 0);
      tone("triangle", 739.99, 739.99, 0.45, 0.14, 0.10);
      tone("triangle", 880.00, 880.00, 0.50, 0.15, 0.20);
      tone("sine", 1174.66, 1174.66, 0.72, 0.16, 0.30);
    } else if (name === "enchant_ok") {
      // Anvil hammer ting-ting + radiant fanfare!
      tone("sine", 2093, 1980, 0.10, 0.14, 0);
      tone("sine", 2637, 2500, 0.12, 0.15, 0.10);
      tone("triangle", 587.33, 880, 0.26, 0.14, 0.18);
      tone("sine", 1174.66, 1174.66, 0.42, 0.15, 0.26);
    } else if (name === "enchant_fail") {
      // Shatter burst + dark groan
      noise("highpass", 1800, 520, 1.0, 0.38, 0.30);
      tone("sawtooth", 190, 48, 0.42, 0.18, 0.04, 650);
    } else if (name === "gacha_flip") {
      tone("sine", 880, 1318.5, 0.09, 0.10, 0);
      tone("triangle", 1318.5, 1760, 0.14, 0.10, 0.05);
    } else if (name === "teleport") {
      // Classic teleport scroll: crisp rising shimmer + airy whoosh
      tone("sine", 520, 1760, 0.26, 0.16, 0);
      tone("triangle", 1040, 2637, 0.22, 0.09, 0.04);
      tone("sine", 2093, 3136, 0.16, 0.05, 0.10);
      noise("highpass", 3200, 5200, 0.8, 0.22, 0.10, 0);
    } else if (name === "levelup") {
      // Noble orchestral fanfare
      var notes = [293.66, 369.99, 440.00, 587.33, 739.99];
      for (var li = 0; li < notes.length; li++) {
        tone("triangle", notes[li], notes[li], 0.38, 0.14, li * 0.09);
        tone("sine", notes[li] * 2, notes[li] * 2, 0.34, 0.07, li * 0.09);
      }
    } else if (name === "war_horn") {
      // Deep Lineage Siege War Horn + War Drums
      tone("sawtooth", 110, 146.83, 0.85, 0.18, 0, 520);
      tone("sawtooth", 146.83, 164.81, 0.95, 0.16, 0.35, 620);
      for (var di = 0; di < 4; di++) {
        tone("sine", 92, 42, 0.18, 0.22, di * 0.22);
        noise("lowpass", 320, 120, 0.7, 0.12, 0.18, di * 0.22);
      }
    } else if (name === "siege_boom") {
      // Gate breach / Guardian Tower collapse explosion
      tone("sine", 120, 28, 0.75, 0.28, 0);
      noise("lowpass", 680, 160, 0.9, 0.65, 0.34, 0);
      noise("bandpass", 1100, 340, 1.1, 0.45, 0.22, 0.08);
    } else if (name === "whale_topup") {
      tone("triangle", 880, 1320, 0.14, 0.22, 0.00);
      tone("triangle", 1174, 1760, 0.16, 0.24, 0.08);
      tone("sine", 1568, 2349, 0.28, 0.24, 0.16);
      tone("sine", 2093, 2637, 0.32, 0.20, 0.25);
    } else if (name === "roast_trombone") {
      tone("sawtooth", 392, 370, 0.22, 0.20, 0.00, 1100);
      tone("sawtooth", 370, 349, 0.22, 0.20, 0.22, 1000);
      tone("sawtooth", 349, 311, 0.24, 0.20, 0.44, 900);
      tone("sawtooth", 311, 185, 0.52, 0.22, 0.68, 800);
    } else if (name === "siege_victory") {
      // Royal Castle Lord Coronation Fanfare
      var vNotes = [293.66, 369.99, 440.00, 587.33, 739.99, 880.00];
      for (var vi = 0; vi < vNotes.length; vi++) {
        tone("sawtooth", vNotes[vi] * 0.5, vNotes[vi] * 0.5, 0.55, 0.11, vi * 0.10, 1100);
        tone("triangle", vNotes[vi], vNotes[vi], 0.52, 0.14, vi * 0.10);
      }
    }
  }

  function setMusic(on) { musicOn = !!on; if (musicOn) startBgm(); else stopBgm(); }
  function setSfx(on) {
    sfxOn = !!on;
    if (sfxBus && ctx) sfxBus.gain.setTargetAtTime(sfxOn ? 0.65 : 0.0001, ctx.currentTime, 0.08);
  }
  function setBossMode(on) { bossMode = !!on; }
  function setBgmMode(mode) {
    var next = (mode === "siege") ? "siege" : "normal";
    if (bgmMode === next) return;
    bgmMode = next;
    bgmStep = 0;
    if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; activeTimerMode = null; }
    if (musicOn && unlocked) startBgm();
  }
  function getBgmMode() { return bgmMode; }

  return {
    unlock: unlock, sfx: sfx, setMusic: setMusic, setSfx: setSfx, setBossMode: setBossMode,
    setBgmMode: setBgmMode, getBgmMode: getBgmMode, stopAll: stopAll,
    isMusic: function() { return musicOn; }, isSfx: function() { return sfxOn; },
    getState: function() { return ctx ? ctx.state : "none"; }
  };
})();

/* ========== LINEAGE W GAME DATA ========== */
var RARITY_ORDER = { white: 0, green: 1, blue: 2, red: 3, purple: 4 };
var RARITY_NAMES = { white: "一般", green: "高級", blue: "稀有", red: "英雄", purple: "傳說" };
var RARITY_HEX = { white: "#dfd8cc", green: "#54e880", blue: "#5bb4ff", red: "#ff4c4c", purple: "#d575ff" };
function rarityHex(r) { return RARITY_HEX[r] || "#dfd8cc"; }

var RANDOM_PLAYER_IDS = [
  "亞丁霸主", "紫變戰神", "銀騎領主", "暗影君王", "死亡騎士王",
  "肯特城主", "奇岩戰皇", "海音皇者", "天棠霸主", "血盟之王",
  "反王肯恩", "赤血君主", "黃金聖騎", "說話之島傳奇"
];
var STAT_META = [
  { key: "str", label: "力量 STR", short: "力量", desc: "近戰物攻 / 生命上限" },
  { key: "con", label: "體質 CON", short: "體質", desc: "最大HP・回血・減傷" },
  { key: "dex", label: "敏捷 DEX", short: "敏捷", desc: "遠程物攻 / AC防禦 / 暴擊" },
  { key: "int", label: "智力 INT", short: "智力", desc: "技能魔攻 / 法術暴擊" },
  { key: "wis", label: "精神 WIS", short: "精神", desc: "MP上限 / 回魔 / 抗性" },
  { key: "cha", label: "魅力 CHA", short: "魅力", desc: "召喚物上限(2~5)・城主守衛上限(3~6)" }
];

var CLASSES = {
  knight: {
    id: "knight",
    name: "騎士",
    title: "亞丁近戰重甲劍士",
    color: "#d94b34",
    accent: "#f4b956",
    baseStats: { str: 18, con: 14, int: 6, dex: 12, wis: 8, cha: 6 },
    hpBase: 215, mpBase: 90, spd: 215, range: 76, atkCd: 0.38, melee: true,
    skills: [
      { id: "shockstun", name: "衝擊之暈", icon: "⚔️", mp: 18, cd: 3.5, desc: "重劍猛擊震暈前方敵群，造成 220% 高額物理爆發" },
      { id: "solidcarriage", name: "堅固防護", icon: "🛡️", mp: 20, cd: 6.5, desc: "瞬間回復 30% 生命並強化 6 秒 AC 防禦減傷 38%" },
      { id: "counterbarrier", name: "反擊屏障", icon: "🔥", mp: 24, cd: 5.5, desc: "開啟反擊劍氣旋風，持續斬擊並反彈周圍敵人" }
    ]
  },
  elf: {
    id: "elf",
    name: "妖精",
    title: "精靈神射手",
    color: "#43c478",
    accent: "#9bffc4",
    baseStats: { str: 9, con: 12, int: 11, dex: 18, wis: 10, cha: 8 },
    hpBase: 165, mpBase: 125, spd: 228, range: 350, atkCd: 0.34, melee: false,
    skills: [
      { id: "triplearrow", name: "三重矢", icon: "🏹", mp: 16, cd: 2.2, desc: "瞬間連射三道附魔精靈光箭，貫穿並擊潰目標" },
      { id: "windwalk", name: "風之疾走", icon: "🌪️", mp: 20, cd: 7.0, desc: "精靈治癒回血 25%，6 秒內大幅提升跑速與攻速" },
      { id: "stormshot", name: "暴風神射", icon: "✨", mp: 26, cd: 5.2, desc: "釋放烈炎暴風箭雨，對大範圍敵群造成毀滅貫穿傷" }
    ]
  },
  mage: {
    id: "mage",
    name: "法師",
    title: "元素暗黑大魔導",
    color: "#5298f5",
    accent: "#b5e0ff",
    baseStats: { str: 6, con: 12, int: 19, dex: 10, wis: 14, cha: 9 },
    hpBase: 145, mpBase: 165, spd: 212, range: 340, atkCd: 0.36, melee: false,
    skills: [
      { id: "calllightning", name: "極道落雷", icon: "⚡", mp: 18, cd: 2.5, desc: "召喚天雷在最多 5 名敵人間高速連鎖轟擊" },
      { id: "blizzard", name: "暴風雪", icon: "❄️", mp: 22, cd: 5.5, desc: "周圍大範圍冰錐風暴爆發，凍結並大幅減速敵人" },
      { id: "meteorstrike", name: "流星雨", icon: "☄️", mp: 30, cd: 6.2, desc: "召喚毀天滅地煉獄流星雨，對敵群造成超大範圍火傷" }
    ]
  },
  royal: {
    id: "royal",
    name: "王族",
    title: "亞丁皇室血盟君主",
    color: "#eab308",
    accent: "#fef08a",
    baseStats: { str: 14, con: 12, int: 10, dex: 12, wis: 10, cha: 16 },
    hpBase: 205, mpBase: 120, spd: 220, range: 86, atkCd: 0.37, melee: true,
    skills: [
      { id: "truetarget", name: "精準目標", icon: "🎯", mp: 18, cd: 3.2, desc: "皇室鎖定敵人降防破甲，降下金色十字光柱爆發傷害" },
      { id: "glowingaura", name: "激勵士氣", icon: "👑", mp: 22, cd: 6.5, desc: "回復 28% 生命，大幅提升自身與全體親衛／守衛攻防暴擊" },
      { id: "royaldomination", name: "王者霸氣", icon: "⚔️", mp: 26, cd: 5.0, desc: "釋放周身金紅皇室劍氣大範圍橫掃擊退敵群" }
    ]
  }
};

/* Classic Lineage W Morph Roster (White / Green / Blue / Red / Purple) */
var MORPHS = [
  { id: "m_apprentice", name: "亞丁見習衛士", grade: "white",  atkSpd: 0.10, moveSpd: 0.06, atkBonus: 3,  acBonus: 1, sprite: null,           desc: "一般變身 • 攻速 +10% / 跑速 +6%" },
  { id: "m_scout",      name: "森林巡守",     grade: "green",  atkSpd: 0.20, moveSpd: 0.12, atkBonus: 7,  acBonus: 2, sprite: null,           desc: "高級變身 • 攻速 +20% / 跑速 +12%" },
  { id: "m_guard",      name: "王族近衛兵",   grade: "green",  atkSpd: 0.22, moveSpd: 0.10, atkBonus: 8,  acBonus: 3, sprite: null,           desc: "高級變身 • 攻速 +22% / AC -3" },
  { id: "m_darkknight", name: "黑暗騎士",     grade: "blue",   atkSpd: 0.35, moveSpd: 0.20, atkBonus: 14, acBonus: 5, sprite: "morph_blue",   desc: "稀有藍變 • 攻速 +35% / 跑速 +20% / 攻擊 +14" },
  { id: "m_darkranger", name: "黑暗巡守",     grade: "blue",   atkSpd: 0.38, moveSpd: 0.22, atkBonus: 13, acBonus: 4, sprite: "elf",          desc: "稀有藍變 • 攻速 +38% / 跑速 +22% / 攻擊 +13" },
  { id: "m_darkmage",   name: "黑暗法師",     grade: "blue",   atkSpd: 0.36, moveSpd: 0.18, atkBonus: 16, acBonus: 4, sprite: "morph_blue",   desc: "稀有藍變 • 攻速 +36% / 跑速 +18% / 攻擊 +16" },
  { id: "m_deathknight",name: "死亡騎士",     grade: "red",    atkSpd: 0.65, moveSpd: 0.30, atkBonus: 28, acBonus: 8, sprite: "morph_red",    desc: "英雄紅變 • 攻速 +65% / 跑速 +30% / 攻擊 +28" },
  { id: "m_moonelf",    name: "月光妖精",     grade: "red",    atkSpd: 0.68, moveSpd: 0.32, atkBonus: 26, acBonus: 7, sprite: "elf",          desc: "英雄紅變 • 攻速 +68% / 跑速 +32% / 攻擊 +26" },
  { id: "m_archmage",   name: "反王肯恩",     grade: "red",    atkSpd: 0.65, moveSpd: 0.28, atkBonus: 32, acBonus: 9, sprite: "morph_red",    desc: "英雄紅變 • 攻速 +65% / 攻擊 +32 / AC -9" },
  { id: "m_slayer",     name: "屠龍者",       grade: "purple", atkSpd: 1.00, moveSpd: 0.42, atkBonus: 55, acBonus: 15,sprite: "morph_purple", desc: "傳說紫變 • 鬼神攻速 +100% / 跑速 +42% / 攻擊 +55" },
  { id: "m_truedk",     name: "真・死亡騎士", grade: "purple", atkSpd: 1.00, moveSpd: 0.40, atkBonus: 58, acBonus: 16,sprite: "morph_purple", desc: "傳說紫變 • 鬼神攻速 +100% / 攻擊 +58 / AC -16" },
  { id: "m_elfking",    name: "暗黑精靈王",   grade: "purple", atkSpd: 1.05, moveSpd: 0.45, atkBonus: 52, acBonus: 14,sprite: "morph_purple", desc: "傳說紫變 • 鬼神攻速 +105% / 跑速 +45% / 攻擊 +52" }
];
function getMorphById(id) {
  for (var i = 0; i < MORPHS.length; i++) if (MORPHS[i].id === id) return MORPHS[i];
  return null;
}

var FLOORS = [
  {
    num: 1, name: "說話之島地監",
    floorA: "#3a3542", floorB: "#2e2a35", wallTop: "#4a4454", wallFace: "#16131a", accent: "#435240",
    boss: { name: "血肉屠夫", title: "地監劊子手", color: "#d63b2d", hp: 780, atk: 24, spd: 118, radius: 34, style: "butcher" }
  },
  {
    num: 2, name: "古魯丁地下監獄",
    floorA: "#30403a", floorB: "#26342f", wallTop: "#3c5048", wallFace: "#101815", accent: "#3d7a5c",
    boss: { name: "骸骨君王", title: "死亡騎士統領", color: "#6be0b0", hp: 1220, atk: 34, spd: 116, radius: 35, style: "king" }
  },
  {
    num: 3, name: "火山炎魔熔爐",
    floorA: "#46302c", floorB: "#382421", wallTop: "#5c3830", wallFace: "#1c0e0c", accent: "#c84c1e",
    boss: { name: "熔岩惡魔", title: "巴拉卡斯眷屬", color: "#ff6a28", hp: 1780, atk: 45, spd: 118, radius: 38, style: "lava" }
  },
  {
    num: 4, name: "傲慢之塔暗影殿",
    floorA: "#362e4a", floorB: "#2a2440", wallTop: "#4a3e66", wallFace: "#130e1e", accent: "#784ec9",
    boss: { name: "深淵大主教", title: "墮落大祭司", color: "#c26eff", hp: 2450, atk: 56, spd: 124, radius: 36, style: "bishop" }
  },
  {
    num: 5, name: "煉獄魔神王座",
    floorA: "#44262c", floorB: "#361c22", wallTop: "#5e2e38", wallFace: "#17090d", accent: "#d4263b",
    boss: { name: "巨翼煉獄魔神", title: "深淵恐懼之王", color: "#ff2e42", hp: 3400, atk: 70, spd: 132, radius: 42, style: "diablo" }
  }
];

function getFloorConfig(floorNum) {
  if (floorNum <= 5) return FLOORS[floorNum - 1];
  var base = FLOORS[(floorNum - 1) % 5];
  var scale = Math.pow(1.32, floorNum - 5);
  return {
    num: floorNum,
    name: "無盡傲慢之塔・" + floorNum + "F",
    floorA: base.floorA, floorB: base.floorB, wallTop: base.wallTop, wallFace: base.wallFace, accent: base.accent,
    boss: {
      name: "覺醒・" + base.boss.name,
      title: "無盡深淵霸主",
      color: base.boss.color,
      hp: Math.round(3400 * scale),
      atk: Math.round(70 * Math.pow(1.2, floorNum - 5)),
      spd: Math.min(168, base.boss.spd + (floorNum - 5) * 4),
      radius: 40,
      style: base.boss.style
    }
  };
}

var WORLD_MAPS = {
  gludio: {
    id: "gludio", num: 6, cacheKey: "biome_gludio", biome: "gludio",
    icon: "🗺️", name: "古魯丁地監", subtitle: "幽藍陰冷石窟", recLv: 6, floorMult: 1.55,
    floorA: "#1d2e4c", floorB: "#15223a", wallTop: "#294169", wallFace: "#0d1628", accent: "#38bdf8",
    torchColor: "cyan", ambient: "mist_blue",
    monsters: [
      { id: "skeleton", name: "骷髏警衛", hp: 108, atk: 19, spd: 112, radius: 17, ranged: false, color: "#9ad8ff", xp: 48, gold: 56 },
      { id: "cultist",  name: "怨靈祭司", hp: 118, atk: 24, spd: 94,  radius: 17, ranged: true, projColor: "#38bdf8", xp: 58, gold: 68 },
      { id: "zombie",   name: "暗黑食屍鬼", hp: 148, atk: 22, spd: 88, radius: 18, ranged: false, color: "#4ea8c8", xp: 54, gold: 62 },
      { id: "skeleton", name: "卡司特",   look: "kast",     hp: 112, atk: 21, spd: 116, radius: 16, ranged: false, color: "#d6a15c", xp: 52, gold: 60 },
      { id: "zombie",   name: "卡司特王", look: "kastking", hp: 300, atk: 34, spd: 108, radius: 22, ranged: false, color: "#fbbf24", xp: 180, gold: 260, miniBoss: true },
      { id: "cultist",  name: "多眼怪",   look: "multieye", hp: 104, atk: 26, spd: 92,  radius: 18, ranged: true, projColor: "#c084fc", atkStyle: "beam", xp: 64, gold: 76 }
    ],
    boss: { name: "死亡騎士", title: "古魯丁暗黑騎士", color: "#38bdf8", hp: 2100, atk: 46, spd: 124, radius: 38, style: "king" }
  },
  elven_forest: {
    id: "elven_forest", num: 7, cacheKey: "biome_elven", biome: "elven_forest",
    icon: "🌲", name: "妖精森林", subtitle: "翠綠古樹秘境", recLv: 8, floorMult: 1.85,
    floorA: "#21422e", floorB: "#183324", wallTop: "#143822", wallFace: "#0a1f12", accent: "#4ade80",
    torchColor: "emerald", ambient: "fireflies",
    monsters: [
      { id: "skeleton", name: "精靈守護者", hp: 126, atk: 24, spd: 118, radius: 17, ranged: false, color: "#86efac", xp: 62, gold: 74 },
      { id: "archer",   name: "黑暗精靈弓手", hp: 112, atk: 27, spd: 108, radius: 16, ranged: true, projColor: "#4ade80", xp: 68, gold: 80 },
      { id: "zombie",   name: "森林樹妖", hp: 168, atk: 25, spd: 86, radius: 19, ranged: false, color: "#34d399", xp: 66, gold: 78 },
      { id: "skeleton", name: "卡司特",   look: "kast",     hp: 130, atk: 26, spd: 116, radius: 16, ranged: false, color: "#d6a15c", xp: 70, gold: 82 },
      { id: "zombie",   name: "卡司特王", look: "kastking", hp: 340, atk: 40, spd: 108, radius: 22, ranged: false, color: "#fbbf24", xp: 220, gold: 320, miniBoss: true },
      { id: "cultist",  name: "多眼怪",   look: "multieye", hp: 122, atk: 31, spd: 92,  radius: 18, ranged: true, projColor: "#c084fc", atkStyle: "beam", xp: 80, gold: 94 }
    ],
    boss: { name: "黑暗精靈王", title: "幽暗秘境君主", color: "#4ade80", hp: 2650, atk: 54, spd: 128, radius: 38, style: "bishop" }
  },
  dragon_valley: {
    id: "dragon_valley", num: 8, cacheKey: "biome_dragon", biome: "dragon_valley",
    icon: "🌋", name: "龍之谷", subtitle: "赤紅熔岩裂谷", recLv: 10, floorMult: 2.25,
    floorA: "#2d181b", floorB: "#1f1013", wallTop: "#441d1f", wallFace: "#160709", accent: "#ff4d1a",
    torchColor: "lava", ambient: "embers",
    monsters: [
      { id: "cultist",  name: "黑長者", hp: 158, atk: 33, spd: 98, radius: 18, ranged: true, projColor: "#ff5a1f", xp: 88, gold: 108 },
      { id: "archer",   name: "飛龍魔將", hp: 146, atk: 35, spd: 116, radius: 18, ranged: true, projColor: "#ff8c2b", xp: 92, gold: 116 },
      { id: "zombie",   name: "熔岩巨魔", hp: 215, atk: 32, spd: 90, radius: 20, ranged: false, color: "#ff6a28", xp: 90, gold: 112 },
      { id: "zombie",   name: "思克巴", look: "scarab", hp: 190, atk: 36, spd: 118, radius: 19, ranged: false, color: "#c084fc", xp: 104, gold: 126 },
      { id: "skeleton", name: "阿魯巴", look: "aruba",  hp: 200, atk: 38, spd: 112, radius: 19, ranged: false, color: "#f59e0b", xp: 108, gold: 130 }
    ],
    boss: { name: "地龍・安塔瑞斯分身", title: "龍之谷終極霸主", color: "#ff4d1a", hp: 3800, atk: 68, spd: 132, radius: 44, style: "diablo" }
  },
  orc_siege: {
    id: "orc_siege", num: 9, cacheKey: "biome_siege", biome: "orc_siege",
    icon: "🏰", name: "妖魔城堡", subtitle: "妖堡攻城戰場", recLv: 5, floorMult: 1.45,
    floorA: "#3c332c", floorB: "#302822", wallTop: "#57493c", wallFace: "#1d1610", accent: "#f59e0b",
    torchColor: "fire", ambient: "embers",
    monsters: [
      { id: "skeleton", name: "妖魔守城衛兵", hp: 120, atk: 18, spd: 104, radius: 17, ranged: false, color: "#f59e0b", xp: 52, gold: 65 },
      { id: "archer",   name: "妖魔城牆弓手", hp: 96, atk: 20, spd: 96, radius: 16, ranged: true, projColor: "#fb923c", xp: 56, gold: 68 }
    ],
    boss: { name: "妖堡城主・巴蘭卡", title: "妖魔城堡統治者", color: "#ff384c", hp: 3200, atk: 58, spd: 122, radius: 42, style: "diablo" }
  },
  giran_siege: {
    id: "giran_siege", num: 10, cacheKey: "biome_giran_siege", biome: "giran_siege",
    icon: "🏰", name: "奇岩城", subtitle: "金藍王都攻城戰場", recLv: 7, floorMult: 1.75,
    floorA: "#2c3448", floorB: "#202738", wallTop: "#3d5282", wallFace: "#141d34", accent: "#38bdf8",
    torchColor: "fire", ambient: "embers",
    monsters: [
      { id: "skeleton", name: "奇岩藍甲重騎", hp: 148, atk: 24, spd: 112, radius: 18, ranged: false, color: "#38bdf8", xp: 64, gold: 80 },
      { id: "archer",   name: "奇岩王都長弓手", hp: 116, atk: 26, spd: 104, radius: 16, ranged: true, projColor: "#60a5fa", xp: 68, gold: 84 }
    ],
    boss: { name: "奇岩城主・反王肯恩", title: "金藍王都統治者", color: "#38bdf8", hp: 4100, atk: 68, spd: 128, radius: 44, style: "king" }
  },
  heine_siege: {
    id: "heine_siege", num: 11, cacheKey: "biome_heine_siege", biome: "heine_siege",
    icon: "🏰", name: "海音城", subtitle: "白石水都古堡戰場", recLv: 9, floorMult: 2.05,
    floorA: "#6e849c", floorB: "#5a7088", wallTop: "#b8c9dc", wallFace: "#3e556e", accent: "#7dd3fc",
    torchColor: "cyan", ambient: "mist_blue",
    monsters: [
      { id: "skeleton", name: "海音白甲近衛", hp: 172, atk: 28, spd: 116, radius: 18, ranged: false, color: "#f8fafc", xp: 76, gold: 96 },
      { id: "cultist",  name: "水都奧術法師", hp: 138, atk: 32, spd: 102, radius: 17, ranged: true, projColor: "#7dd3fc", xp: 82, gold: 104 },
      { id: "archer",   name: "海音運河神射手", hp: 128, atk: 30, spd: 110, radius: 16, ranged: true, projColor: "#bae6fd", xp: 78, gold: 98 }
    ],
    boss: { name: "海音城主・水都大公", title: "水都古堡統治者", color: "#e0f2fe", hp: 4900, atk: 76, spd: 132, radius: 45, style: "bishop" }
  },
  eva_sea: {
    id: "eva_sea", num: 15, cacheKey: "biome_eva_sea", biome: "eva_sea",
    icon: "🌊", name: "伊娃王國・海底地監", subtitle: "深海藍綠伊娃海底王國", recLv: 22, floorMult: 2.6,
    floorA: "#0d3b4f", floorB: "#0a3044", wallTop: "#1b6a7a", wallFace: "#06202e", accent: "#2dd4bf",
    torchColor: "cyan", ambient: "sea_bubbles",
    monsters: [
      { id: "zombie",   name: "蟹怪",   look: "crab",        hp: 190, atk: 34, spd: 92,  radius: 20, ranged: false, color: "#f97316", xp: 104, gold: 128 },
      { id: "skeleton", name: "蝦怪",   look: "shrimp",      hp: 160, atk: 36, spd: 124, radius: 18, ranged: false, color: "#fb7185", xp: 100, gold: 122 },
      { id: "cultist",  name: "燈籠魚", look: "angler",      hp: 150, atk: 38, spd: 100, radius: 18, ranged: true, projColor: "#fde047", xp: 108, gold: 130 },
      { id: "skeleton", name: "半魚人", look: "fishman",     hp: 176, atk: 37, spd: 112, radius: 18, ranged: false, color: "#5eead4", xp: 106, gold: 126 },
      { id: "cultist",  name: "人魚",   look: "mermaid",     hp: 146, atk: 40, spd: 104, radius: 17, ranged: true, projColor: "#67e8f9", xp: 112, gold: 136 },
      { id: "zombie",   name: "巨大鱷魚", look: "croc",      hp: 260, atk: 42, spd: 96,  radius: 23, ranged: false, color: "#4d7c0f", xp: 124, gold: 150 },
      { id: "cultist",  name: "水之精靈", look: "waterspirit", hp: 140, atk: 41, spd: 110, radius: 17, ranged: true, projColor: "#38bdf8", xp: 116, gold: 140 },
      { id: "zombie",   name: "卡普",   look: "kapu",        hp: 210, atk: 36, spd: 90,  radius: 21, ranged: false, color: "#a3e635", xp: 110, gold: 134 },
      { id: "archer",   name: "蛇髮女妖", look: "medusa",    hp: 168, atk: 44, spd: 108, radius: 18, ranged: true, projColor: "#a3e635", xp: 128, gold: 156 }
    ],
    boss: { name: "🌊 水龍・法利昂分身", title: "伊娃王國海底霸主", look: "seadragon", color: "#22d3ee", hp: 5200, atk: 82, spd: 130, radius: 46, style: "diablo" }
  },
  dragon_valley_6: {
    id: "dragon_valley_6", num: 16, cacheKey: "biome_dragon6", biome: "dragon_valley_6",
    icon: "🐉", name: "龍之谷地監6樓（龍6）", subtitle: "思克巴盤據的龍谷深層", recLv: 32, floorMult: 3.1,
    floorA: "#2a1a22", floorB: "#1d1118", wallTop: "#4a2630", wallFace: "#120709", accent: "#f472b6",
    torchColor: "lava", ambient: "embers",
    monsters: [
      { id: "zombie",   name: "思克巴",     look: "scarab",      hp: 250, atk: 48, spd: 118, radius: 19, ranged: false, color: "#c084fc", xp: 170, gold: 200 },
      { id: "cultist",  name: "思克巴女皇", look: "scarabqueen", hp: 330, atk: 56, spd: 104, radius: 22, ranged: true, projColor: "#a855f7", atkStyle: "shadow", xp: 230, gold: 280 },
      { id: "skeleton", name: "阿魯巴",     look: "aruba",       hp: 270, atk: 52, spd: 112, radius: 19, ranged: false, color: "#f59e0b", xp: 184, gold: 216 },
      { id: "cultist",  name: "黑長者",     look: "elder",       hp: 230, atk: 58, spd: 96,  radius: 18, ranged: true, projColor: "#fde047", atkStyle: "lightning", xp: 196, gold: 230 },
      { id: "archer",   name: "莫妮亞",     look: "monia",       hp: 240, atk: 54, spd: 120, radius: 18, ranged: true, projColor: "#fb7185", xp: 188, gold: 222 },
      { id: "zombie",   name: "楊果理恩",   look: "yang",        hp: 340, atk: 55, spd: 94,  radius: 22, ranged: false, color: "#84cc16", xp: 206, gold: 244 },
      { id: "skeleton", name: "龍骨戰士",   look: "bonewarrior", hp: 300, atk: 57, spd: 116, radius: 20, ranged: false, color: "#e7e5e4", xp: 214, gold: 252 }
    ],
    boss: { name: "🐉 思克巴女皇・深層霸主", title: "龍之谷地監6樓霸主", look: "scarabqueen", color: "#c084fc", hp: 7600, atk: 96, spd: 128, radius: 46, style: "bishop" }
  },
  fire_dragon_lair: {
    id: "fire_dragon_lair", num: 12, cacheKey: "biome_fire_dragon", biome: "fire_dragon_lair", reqRebirth: 2,
    icon: "🌋", name: "火龍窟", subtitle: "赤紅熔岩深淵", recLv: 60, floorMult: 4.2,
    floorA: "#361214", floorB: "#260b0d", wallTop: "#5c1b1b", wallFace: "#1c0606", accent: "#ff3b14",
    torchColor: "lava", ambient: "lava_embers",
    monsters: [
      { id: "skeleton", name: "烈焰蜥蜴人", hp: 420, atk: 74, spd: 124, radius: 18, ranged: false, color: "#ff5a1f", xp: 340, gold: 420 },
      { id: "cultist",  name: "火龍親衛", hp: 460, atk: 84, spd: 118, radius: 19, ranged: true, projColor: "#ff3b14", xp: 380, gold: 470 },
      { id: "zombie",   name: "熔岩魔像", hp: 620, atk: 80, spd: 96, radius: 22, ranged: false, color: "#fb923c", xp: 410, gold: 510 },
      { id: "zombie",   name: "火炎蛋",   look: "fireegg",    hp: 380, atk: 70, spd: 70,  radius: 18, ranged: false, color: "#fb923c", xp: 330, gold: 400 },
      { id: "cultist",  name: "爆彈花",   look: "bombflower", hp: 400, atk: 88, spd: 80,  radius: 18, ranged: true, projColor: "#f97316", xp: 360, gold: 440 },
      { id: "skeleton", name: "火蜥蜴",   look: "firelizard", hp: 440, atk: 78, spd: 126, radius: 18, ranged: false, color: "#ef4444", xp: 350, gold: 430 },
      { id: "zombie",   name: "烈炎獸",   look: "flamebeast", hp: 560, atk: 86, spd: 112, radius: 22, ranged: false, color: "#ff5a1f", xp: 400, gold: 500 },
      { id: "skeleton", name: "亞力安",   look: "arian",      hp: 500, atk: 90, spd: 120, radius: 19, ranged: false, color: "#fbbf24", xp: 420, gold: 520 },
      { id: "cultist",  name: "伊弗利特", look: "ifrit",      hp: 540, atk: 98, spd: 108, radius: 21, ranged: true, projColor: "#ff3b14", xp: 460, gold: 560 },
      { id: "archer",   name: "不死鳥",   look: "phoenix",    hp: 1500, atk: 120, spd: 130, radius: 28, ranged: true, projColor: "#fde047", miniBoss: true, xp: 1600, gold: 2200 }
    ],
    boss: { name: "🔥 烈焰火龍・巴拉卡斯分身", title: "火龍窟終極炎龍霸主", color: "#ff3b14", hp: 16500, atk: 145, spd: 138, radius: 46, style: "diablo" }
  },
  ice_crystal_cave: {
    id: "ice_crystal_cave", num: 13, cacheKey: "biome_ice_crystal", biome: "ice_crystal_cave", reqRebirth: 2,
    icon: "❄️", name: "冰晶洞穴", subtitle: "永凍寒冰水晶窟", recLv: 70, floorMult: 4.8,
    floorA: "#163554", floorB: "#0f2842", wallTop: "#2b6ea3", wallFace: "#0a1c30", accent: "#7dd3fc",
    torchColor: "cyan", ambient: "snowflakes",
    monsters: [
      { id: "zombie",   name: "寒冰魔偶", hp: 660, atk: 86, spd: 96, radius: 21, ranged: false, color: "#7dd3fc", xp: 450, gold: 540 },
      { id: "skeleton", name: "冰原雪怪", hp: 540, atk: 90, spd: 122, radius: 20, ranged: false, color: "#bae6fd", xp: 470, gold: 560 },
      { id: "archer",   name: "冰霜弓手", hp: 480, atk: 96, spd: 118, radius: 17, ranged: true, projColor: "#38bdf8", xp: 490, gold: 590 }
    ],
    boss: { name: "❄️ 永凍冰之女王", title: "冰晶洞穴寒霜主宰", color: "#7dd3fc", hp: 19500, atk: 158, spd: 136, radius: 44, style: "bishop" }
  },
  magic_tower: {
    id: "magic_tower", num: 14, cacheKey: "biome_magic_tower", biome: "magic_tower", reqRebirth: 2,
    icon: "🔮", name: "魔幻塔", subtitle: "紫金星辰奧術高塔", recLv: 80, floorMult: 5.5,
    floorA: "#2a1945", floorB: "#1e1135", wallTop: "#5b2d90", wallFace: "#140924", accent: "#d946ef",
    torchColor: "arcane", ambient: "arcane_dust",
    monsters: [
      { id: "cultist",  name: "傲慢魔導士", hp: 580, atk: 108, spd: 112, radius: 18, ranged: true, projColor: "#e879f9", xp: 580, gold: 680 },
      { id: "skeleton", name: "幻影騎士", hp: 720, atk: 102, spd: 128, radius: 19, ranged: false, color: "#c084fc", xp: 610, gold: 720 },
      { id: "archer",   name: "塔頂死神", hp: 640, atk: 114, spd: 124, radius: 19, ranged: true, projColor: "#fde047", xp: 650, gold: 760 }
    ],
    boss: { name: "🔮 魔幻塔主・傲慢死神", title: "魔幻塔頂端死神", color: "#e879f9", hp: 23500, atk: 175, spd: 142, radius: 46, style: "king" }
  },
  ivory_tower_8f: {
    id: "ivory_tower_8f", num: 17, cacheKey: "biome_ivory8", biome: "ivory_tower_8f",
    icon: "🗿", name: "象牙塔 8 樓", subtitle: "LV 50–70", recLv: 50, recLvLabel: "LV 50–70", floorMult: 3.6,
    xpRefLv: 50, xpPerKillFrac: 0.04,
    floorA: "#3b2a5c", floorB: "#2e2049", wallTop: "#5b3f86", wallFace: "#1a1030", accent: "#e9c46a",
    torchColor: "arcane", ambient: "arcane_embers",
    monsters: [
      { id: "zombie",   name: "鋼鐵高侖",   look: "steelgolem",   hp: 460, atk: 64, spd: 84,  radius: 23, ranged: false, color: "#94a3b8", xp: 980,  gold: 1150 },
      { id: "skeleton", name: "活鎧甲",     look: "livingarmor",  hp: 400, atk: 68, spd: 112, radius: 19, ranged: false, color: "#cbd5e1", xp: 1020, gold: 1200 },
      { id: "cultist",  name: "暗黑法師",   look: "darkmage",     hp: 350, atk: 76, spd: 98,  radius: 18, ranged: true, projColor: "#a855f7", atkStyle: "shadow", xp: 1080, gold: 1260 },
      { id: "cultist",  name: "火焰之影",   look: "flameshadow",  hp: 370, atk: 74, spd: 120, radius: 18, ranged: true, projColor: "#fb923c", xp: 1100, gold: 1280 },
      { id: "skeleton", name: "象牙塔惡魔", look: "ivorydemon",   hp: 500, atk: 80, spd: 114, radius: 21, ranged: false, color: "#7c3aed", xp: 1200, gold: 1400 },
      { id: "archer",   name: "死亡之眼",   look: "deatheye",     hp: 360, atk: 82, spd: 104, radius: 18, ranged: true, projColor: "#f43f5e", atkStyle: "beam", xp: 1160, gold: 1340 }
    ],
    boss: { name: "🔥 炎魔・巴洛克", title: "象牙塔 8 樓炎魔領主", look: "barlog", color: "#f97316", hp: 12800, atk: 118, spd: 132, radius: 46, style: "diablo", gold: 24000 }
  },
  toi_10f: {
    id: "toi_10f", num: 18, cacheKey: "biome_toi10", biome: "toi_10f",
    icon: "⚔️", name: "傲慢之塔 10 樓", subtitle: "LV 71–99", recLv: 71, recLvLabel: "LV 71–99", floorMult: 4.4,
    xpRefLv: 71, xpPerKillFrac: 0.045,
    floorA: "#1c1a22", floorB: "#141218", wallTop: "#3a3140", wallFace: "#0a080c", accent: "#f5c542",
    torchColor: "fire", ambient: "golden_ash",
    monsters: [
      { id: "skeleton", name: "吸血鬼",         look: "vampire",       hp: 560, atk: 90,  spd: 126, radius: 18, ranged: false, color: "#9f1239", xp: 9800,  gold: 4200 },
      { id: "zombie",   name: "殭屍王",         look: "zombieking",    hp: 780, atk: 94,  spd: 90,  radius: 23, ranged: false, color: "#4d7c0f", xp: 10400, gold: 4600 },
      { id: "zombie",   name: "木乃伊王",       look: "mummyking",     hp: 720, atk: 92,  spd: 96,  radius: 21, ranged: false, color: "#d6c28a", xp: 10200, gold: 4500 },
      { id: "archer",   name: "梅杜莎",         look: "medusa",        hp: 560, atk: 100, spd: 108, radius: 19, ranged: true, projColor: "#a3e635", xp: 10800, gold: 4800 },
      { id: "skeleton", name: "黑豹騎士",       look: "pantherknight", hp: 660, atk: 102, spd: 130, radius: 20, ranged: false, color: "#1f1f2e", xp: 11200, gold: 5000 },
      { id: "cultist",  name: "潔尼斯女王分身", look: "zenith",        hp: 840, atk: 110, spd: 106, radius: 21, ranged: true, projColor: "#f0abfc", atkStyle: "shadow", xp: 12400, gold: 5600 },
      { id: "skeleton", name: "烏格奴斯近衛",   look: "ugnusguard",    hp: 800, atk: 108, spd: 116, radius: 21, ranged: false, color: "#b91c1c", xp: 12000, gold: 5400 }
    ],
    boss: { name: "👑 傲慢之王・烏格奴斯", title: "傲慢之塔最高支配者", look: "ugnus", color: "#f5c542", hp: 28000, atk: 168, spd: 138, radius: 48, style: "king", gold: 120000 }
  }
};

var CASTLE_SIEGES = {
  orc_siege: {
    id: "orc_siege", name: "妖魔城堡", shortName: "妖堡", icon: "🔥", recLv: 5,
    gateName: "🏰 妖堡大城門", towerName: "⚡ 妖堡守護塔", crownName: "妖堡王冠",
    lordTitle: "👑 [妖堡城主]", guardKey: "orc",
    defenderClan: "【紅獅守城盟】", waveInit: 8, waveP2: 4, waveP3: 4,
    taxGold: 15000, taxTickets: 10, accent: "#f59e0b",
    desc: "經典妖魔要塞！16名妖魔衛兵與紅獅守城盟分波湧出激戰。"
  },
  giran_siege: {
    id: "giran_siege", name: "奇岩城", shortName: "奇岩", icon: "🛡️", recLv: 7,
    gateName: "🏰 奇岩大城門", towerName: "⚡ 奇岩守護塔", crownName: "奇岩王冠",
    lordTitle: "👑 [奇岩城主]", guardKey: "giran",
    defenderClan: "【藍獅王都衛隊】", waveInit: 10, waveP2: 5, waveP3: 5,
    taxGold: 22000, taxTickets: 14, accent: "#38bdf8",
    desc: "金藍王都大型要塞！20名藍甲守城軍與菁英敵盟激烈死守。"
  },
  heine_siege: {
    id: "heine_siege", name: "海音城", shortName: "海音", icon: "🌊", recLv: 9,
    gateName: "🏰 海音大城門", towerName: "⚡ 海音守護塔", crownName: "海音王冠",
    lordTitle: "👑 [海音城主]", guardKey: "heine",
    defenderClan: "【水都白銀近衛】", waveInit: 12, waveP2: 5, waveP3: 5,
    taxGold: 30000, taxTickets: 18, accent: "#e0f2fe",
    desc: "白石運河水都古堡！22名白甲近衛軍與水都法師弓手全面迎敵。"
  }
};

var CASTLE_GUARDS = {
  orc: {
    key: "orc", castleId: "orc_siege", name: "妖魔巡守", sprite: "guard_orc",
    skillName: "遠程十字弓連射", icon: "🏹", color: "#fb923c",
    hpMult: 1.8, atkMult: 0.78, range: 290, cd: 0.72
  },
  giran: {
    key: "giran", castleId: "giran_siege", name: "藍色盔甲守衛", sprite: "guard_giran",
    skillName: "長矛衝刺貫穿", icon: "🔱", color: "#38bdf8",
    hpMult: 2.3, atkMult: 1.05, range: 175, cd: 1.05
  },
  heine: {
    key: "heine", castleId: "heine_siege", name: "白色盔甲守衛", sprite: "guard_heine",
    skillName: "白金巨劍光波", icon: "⚔️", color: "#f0f9ff",
    hpMult: 2.5, atkMult: 1.12, range: 250, cd: 0.95
  },
  royal_guard: {
    key: "royal_guard", castleId: null, name: "亞丁皇室親衛", sprite: "guard_heine",
    skillName: "皇室御劍光波", icon: "👑", color: "#fbbf24",
    hpMult: 2.0, atkMult: 0.92, range: 220, cd: 0.95
  }
};

var MONSTER_TYPES = [
  { id: "skeleton", name: "骷髏劍士", hp: 66, atk: 11, spd: 108, radius: 16, ranged: false, color: "#d8d4c8", xp: 26, gold: 28 },
  { id: "zombie",   name: "食屍鬼",   hp: 96, atk: 14, spd: 82,  radius: 17, ranged: false, color: "#6e9e68", xp: 32, gold: 34 },
  { id: "archer",   name: "暗影弓手", hp: 58, atk: 13, spd: 96,  radius: 15, ranged: true, projColor: "#ff9444", xp: 34, gold: 38 },
  { id: "cultist",  name: "邪教祭司", hp: 72, atk: 16, spd: 88,  radius: 16, ranged: true, projColor: "#ff4438", xp: 40, gold: 44 }
];

var ELITE_AFFIXES = [
  { id: "flame", name: "烈焰", color: "#ff7236" },
  { id: "frost", name: "寒霜", color: "#68c7ff" },
  { id: "haste", name: "迅捷", color: "#f5e356" },
  { id: "frenzy",name: "狂暴", color: "#e85499" }
];

var SLOTS = [
  { id: "weapon", label: "武器", icons: ["⚔️", "🏹", "🪄", "🗡️"] },
  { id: "helm",   label: "頭盔", icons: ["🪖", "👑"] },
  { id: "armor",  label: "盔甲", icons: ["🛡️", "🥋"] },
  { id: "amulet", label: "項鍊", icons: ["📿", "🔮"] },
  { id: "ring",   label: "戒指", icons: ["💍"] },
  { id: "boots",  label: "長靴", icons: ["🥾"] }
];

var SLOT_NAMES = {
  weapon: ["大馬士革刀", "瑟魯基之劍", "尤米弓", "赤焰之弓", "瑪那魔杖", "惡魔王雙手劍", "真冥皇執行劍"],
  helm:   ["鋼鐵頭盔", "抗魔法頭盔", "死亡騎士頭盔", "精靈王冠", "深淵魔盔"],
  armor:  ["青銅盔甲", "精靈鏈甲", "黑長者法袍", "死亡騎士盔甲", "安塔瑞斯魔甲"],
  amulet: ["力量項鍊", "敏捷項鍊", "智力項鍊", "巫妖王護符", "龍之心項鍊"],
  ring:   ["滅魔戒指", "召喚控制戒指", "魔王指環", "紫晶魔戒"],
  boots:  ["鋼鐵長靴", "疾風之靴", "死亡騎士長靴", "暗黑精靈戰靴"]
};

var PREFIXES = {
  white:  ["", "精良的"],
  green:  ["【高級】銳利・", "【高級】祝福・", "【高級】精靈・"],
  blue:   ["【稀有】暗黑・", "【稀有】破滅・", "【稀有】血盟・", "【稀有】魔導・"],
  red:    ["【英雄】死亡騎士・", "【英雄】惡魔王・", "【英雄】反王・", "【英雄】月光・"],
  purple: ["【傳說】真冥皇・", "【傳說】屠龍者・", "【傳說】傲慢之王・", "【傳說】神話・"]
};

var LEG_EFFECTS = [
  { id: "flameNova",   name: "烈焰衝擊", desc: "攻擊時 24% 機率引爆烈焰波，額外造成 85% 範圍火傷" },
  { id: "vampFang",    name: "嗜血魔劍", desc: "額外 +7% 吸血，暴擊時立即回復 14 點生命" },
  { id: "thunderFury", name: "雷神天罰", desc: "攻擊時 28% 機率落下天雷劈擊附近敵人" },
  { id: "frostShield", name: "寒冰護甲", desc: "受擊反彈寒氣減速敵人，AC 額外 -5" },
  { id: "swiftHunter", name: "神速狩獵", desc: "擊殺敵人獲得移速爆發並回復 14 點魔力" }
];


/* ========== v11: CLASS-RESTRICTED EQUIPMENT (職業專屬武器／防具) ========== */
var MAX_BAG_SLOTS = 60;
var CLASS_IDS = ["knight", "elf", "mage", "royal"];
var CLASS_TAG_LABEL = { knight: "騎士專用", elf: "妖精專用", mage: "法師專用", royal: "王族專用", all: "全職業" };
var CLASS_TAG_SHORT = { knight: "騎", elf: "妖", mage: "法", royal: "王", all: "全" };
var CLASS_WEAPON_NAMES = {
  knight: {
    white:  ["鐵製長劍", "短劍", "闊劍"],
    green:  ["大馬士革刀", "騎士長劍", "雙手劍"],
    blue:   ["瑟魯基之劍", "日本刀", "銀劍"],
    red:    ["死亡騎士烈焰之劍", "惡魔王雙手劍", "騎士范德之劍"],
    purple: ["真冥皇執行劍", "屠龍劍", "傲慢之塔支配者之劍"]
  },
  elf: {
    white:  ["獵人之弓", "木弓", "短弓"],
    green:  ["精靈長弓", "十字弓", "精靈之弓"],
    blue:   ["尤米弓", "赤焰之弓", "精靈十字弓"],
    red:    ["沙哈之弓", "月光精靈長弓", "黑暗精靈十字弓"],
    purple: ["惡夢長弓", "暗黑精靈王之弓", "屠龍者之弓"]
  },
  mage: {
    white:  ["學徒木杖", "短杖", "橡木魔杖"],
    green:  ["力量魔法杖", "水晶魔杖", "法師之杖"],
    blue:   ["瑪那魔杖", "魔法師魔杖", "精靈魔杖"],
    red:    ["巴風特魔杖", "惡魔王魔杖", "反王魔杖"],
    purple: ["傑羅斯的魔杖", "神話魔導權杖", "深淵大魔導權杖"]
  },
  royal: {
    white:  ["亞丁皇室長劍", "王族短劍", "鍍金佩劍"],
    green:  ["黃金君主劍", "皇室騎士劍", "貴族長劍"],
    blue:   ["黃金權杖劍", "亞丁王室之劍", "血盟長劍"],
    red:    ["烈炎君主之劍", "赤血帝王劍", "肯特王室神劍"],
    purple: ["祝福・黃金權杖劍", "創世君主聖劍", "亞丁皇權神劍"]
  }
};
var CLASS_WEAPON_ICONS = { knight: "🗡️", elf: "🏹", mage: "🪄", royal: "⚔️" };
var CLASS_ARMOR_NAMES = {
  knight: {
    armor: ["青銅板甲", "騎士板甲", "鋼鐵重甲", "死亡騎士盔甲", "真冥皇板甲"],
    helm:  ["鋼鐵頭盔", "騎士頭盔", "抗魔法頭盔", "死亡騎士頭盔", "真冥皇頭盔"],
    boots: ["鋼鐵長靴", "騎士長靴", "重裝戰靴", "死亡騎士長靴", "真冥皇戰靴"]
  },
  elf: {
    armor: ["皮甲", "精靈皮甲", "精靈鏈甲", "黑暗精靈鏈甲", "暗黑精靈王輕甲"],
    helm:  ["皮帽", "精靈帽", "精靈頭冠", "黑暗精靈頭冠", "暗黑精靈王冠"],
    boots: ["皮靴", "精靈皮靴", "疾風之靴", "黑暗精靈戰靴", "暗黑精靈王之靴"]
  },
  mage: {
    armor: ["布袍", "法師長袍", "黑長者法袍", "惡魔王法袍", "傑羅斯長袍"],
    helm:  ["布帽", "法師帽", "魔力頭冠", "惡魔王頭冠", "傑羅斯法冠"],
    boots: ["布鞋", "法師長靴", "魔力長靴", "惡魔王長靴", "傑羅斯長靴"]
  },
  royal: {
    armor: ["王族禮服甲", "亞丁皇室戰甲", "黃金君主板甲", "赤血帝王神甲", "創世皇權神鎧"],
    helm:  ["王族金冠", "亞丁皇冠", "黃金君主王冠", "赤血帝王皇冠", "創世神皇冠"],
    boots: ["王族戰靴", "皇室金靴", "黃金君主長靴", "赤血帝王戰靴", "創世皇權戰靴"]
  }
};
var CLASS_ARMOR_ICONS = {
  knight: { armor: "🛡️", helm: "🪖", boots: "🥾" },
  elf:    { armor: "🥋", helm: "🎓", boots: "👢" },
  mage:   { armor: "👘", helm: "👑", boots: "🥿" },
  royal:  { armor: "🛡️", helm: "👑", boots: "🥾" }
};
var ALL_CLASS_ACC = {
  amulet: ["力量項鍊", "敏捷項鍊", "智力項鍊", "巫妖王護符", "龍之心項鍊"],
  ring:   ["滅魔戒指", "召喚控制戒指", "魔王指環", "紫晶魔戒", "守護戒指"]
};

function itemClassKey(item) {
  if (!item) return "all";
  if (item.classReq) return item.classReq;
  var ac = item.allowedClasses;
  if (!ac || ac.length !== 1) return "all";
  return ac[0];
}
function canClassEquip(classId, item) {
  if (!item) return false;
  var k = itemClassKey(item);
  return k === "all" || k === classId;
}
function classTagLabel(item) { return CLASS_TAG_LABEL[itemClassKey(item)] || "全職業"; }
function classTagShort(item) { return CLASS_TAG_SHORT[itemClassKey(item)] || "全"; }
function offClassToast(item) {
  var k = itemClassKey(item);
  return "🚫 職業不符：此裝備限" + (CLASSES[k] ? CLASSES[k].name : "其他職業") + "使用，可帶回村莊賣給商人換天幣";
}
function itemIcon(item) {
  if (!item) return "—";
  if (item.icon) return item.icon;
  return SLOT_ICONS ? SLOT_ICONS[item.slot] : "⚔️";
}

// Assign allowedClasses / classReq / class-flavoured name+icon to an item.
function applyItemClass(item, classKey) {
  if (!item) return item;
  var ri = RARITY_ORDER[item.rarity] || 0;
  var slot = item.slot;
  if (slot === "amulet" || slot === "ring") {
    item.classReq = "all";
    item.allowedClasses = ["knight", "elf", "mage", "royal"];
    item.name = pick(PREFIXES[item.rarity]) + pick(ALL_CLASS_ACC[slot]);
    item.icon = slot === "amulet" ? "📿" : "💍";
  } else if (slot === "weapon") {
    var ck = CLASS_IDS.indexOf(classKey) !== -1 ? classKey : pick(CLASS_IDS);
    item.classReq = ck;
    item.allowedClasses = [ck];
    item.name = pick(PREFIXES[item.rarity]) + pick(CLASS_WEAPON_NAMES[ck][item.rarity] || CLASS_WEAPON_NAMES[ck].white);
    item.icon = CLASS_WEAPON_ICONS[ck];
  } else {
    var ck2 = CLASS_IDS.indexOf(classKey) !== -1 ? classKey : pick(CLASS_IDS);
    item.classReq = ck2;
    item.allowedClasses = [ck2];
    var nm = CLASS_ARMOR_NAMES[ck2][slot] || CLASS_ARMOR_NAMES[ck2].armor;
    item.name = pick(PREFIXES[item.rarity]) + nm[Math.min(ri, nm.length - 1)];
    item.icon = (CLASS_ARMOR_ICONS[ck2][slot]) || "🛡️";
  }
  return item;
}

// Migrate legacy (pre-v11) items from old saves: infer class from name keywords, else random class.
function normalizeItemClass(item) {
  if (!item || item.classReq) return item;
  if (item.slot === "amulet" || item.slot === "ring") return applyItemClass(item, "all");
  var n = item.name || "";
  var ck = null;
  if (/弓|弩/.test(n)) ck = "elf";
  else if (/杖|權杖/.test(n)) ck = "mage";
  else if (/劍|刀|騎士|板甲|重甲/.test(n)) ck = "knight";
  else if (/精靈|皮甲|輕甲/.test(n)) ck = "elf";
  else if (/袍|法師|法冠/.test(n)) ck = "mage";
  var keepName = item.name, keepIcon = item.icon;
  applyItemClass(item, ck || pick(CLASS_IDS));
  item.name = keepName; if (keepIcon) item.icon = keepIcon;
  return item;
}

// Drop class weighting: ~78% current class (or all-class), ~22% other classes (sellable to merchant).
function pickDropClassKey(playerClass) {
  if (!playerClass || CLASS_IDS.indexOf(playerClass) === -1) return pick(CLASS_IDS);
  if (Math.random() < 0.78) return playerClass;
  var others = CLASS_IDS.filter(function(c) { return c !== playerClass; });
  return pick(others);
}

function generateItem(floorNum, forceRarity, forceSlot, classKey, forPlayerClass) {
  var slotObj = forceSlot ? null : pick(SLOTS);
  if (forceSlot) {
    for (var s = 0; s < SLOTS.length; s++) if (SLOTS[s].id === forceSlot) slotObj = SLOTS[s];
  }
  var rarity = forceRarity;
  if (!rarity) {
    var r = Math.random();
    var purpC = Math.min(0.08, 0.015 + floorNum * 0.008);
    var redC  = purpC + Math.min(0.16, 0.05 + floorNum * 0.018);
    var blueC = redC + 0.24;
    var grnC  = blueC + 0.34;
    if (r < purpC) rarity = "purple";
    else if (r < redC) rarity = "red";
    else if (r < blueC) rarity = "blue";
    else if (r < grnC) rarity = "green";
    else rarity = "white";
  }
  var multMap = { white: 0.9, green: 1.15, blue: 1.45, red: 1.95, purple: 2.65 };
  var mult = multMap[rarity] || 1;
  var lvScale = 1 + (floorNum - 1) * 0.36;
  var stats = { atk: 0, armor: 0, hp: 0, crit: 0, lifeSteal: 0, spd: 0 };

  if (slotObj.id === "weapon") {
    stats.atk = Math.round(rand(11, 16) * lvScale * mult);
    if (rarity !== "white") stats.crit = Math.round(rand(3, 8) * (rarity === "purple" ? 1.8 : (rarity === "red" ? 1.4 : 1)));
    if (rarity === "red" || rarity === "purple") stats.lifeSteal = randInt(3, rarity === "purple" ? 9 : 6);
  } else if (slotObj.id === "armor" || slotObj.id === "helm") {
    stats.armor = Math.round(rand(6, 11) * lvScale * mult);
    stats.hp = Math.round(rand(24, 42) * lvScale * mult);
    if (rarity === "red" || rarity === "purple") stats.atk = Math.round(rand(5, 10) * lvScale);
  } else if (slotObj.id === "boots") {
    stats.armor = Math.round(rand(4, 8) * lvScale * mult);
    stats.spd = Math.round(rand(10, 22) * (rarity === "purple" ? 1.5 : 1));
    if (rarity !== "white") stats.hp = Math.round(rand(16, 30) * lvScale);
  } else {
    stats.atk = Math.round(rand(6, 11) * lvScale * mult);
    stats.crit = Math.round(rand(3, 9) * (rarity === "purple" ? 1.6 : 1));
    if (rarity !== "white") stats.hp = Math.round(rand(20, 36) * lvScale);
    if (rarity === "red" || rarity === "purple") stats.lifeSteal = randInt(2, 7);
  }

  var legEffect = (rarity === "red" || rarity === "purple") ? pick(LEG_EFFECTS) : null;
  var name = pick(PREFIXES[rarity]) + pick(SLOT_NAMES[slotObj.id]);
  var valMult = { white: 0.8, green: 1.4, blue: 2.5, red: 5.5, purple: 12 };
  var value = Math.round((35 + floorNum * 25) * (valMult[rarity] || 1));

  var _it = {
    id: uid(),
    slot: slotObj.id,
    slotLabel: slotObj.label,
    icon: pick(slotObj.icons),
    rarity: rarity,
    name: name,
    level: floorNum,
    enhance: 0,
    stats: stats,
    legEffect: legEffect,
    value: value
  };
  var ck = classKey || (forPlayerClass ? pickDropClassKey(forPlayerClass) : null);
  return applyItemClass(_it, ck);
}

function getItemEffectiveStats(item) {
  if (!item) return { atk: 0, armor: 0, hp: 0, crit: 0, lifeSteal: 0, spd: 0 };
  var enh = 1 + (item.enhance || 0) * 0.18 + ((item.enhance || 0) >= 7 ? ((item.enhance - 6) * 0.12) : 0);
  return {
    atk: Math.round((item.stats.atk || 0) * enh),
    armor: Math.round((item.stats.armor || 0) * enh),
    hp: Math.round((item.stats.hp || 0) * enh),
    crit: item.stats.crit || 0,
    lifeSteal: item.stats.lifeSteal || 0,
    spd: item.stats.spd || 0
  };
}

function getEnchantAuraTier(enh) {
  var e = enh || 0;
  if (e >= 12) return { tier: 12, name: "七彩神話光芒", rainbow: true,  primary: "#ff58d6", secondary: "#38bdf8", glow: "#fde047", particles: 10 };
  if (e === 11) return { tier: 11, name: "白金帝王光",   rainbow: false, primary: "#fff8dc", secondary: "#fde047", glow: "#ffffff", particles: 8 };
  if (e === 10) return { tier: 10, name: "深紫魔神光",   rainbow: false, primary: "#a855f7", secondary: "#e879f9", glow: "#9333ea", particles: 7 };
  if (e === 9)  return { tier: 9,  name: "湛藍雷電光",   rainbow: false, primary: "#38bdf8", secondary: "#e0f2fe", glow: "#0ea5e9", particles: 6 };
  if (e === 8)  return { tier: 8,  name: "熾紅烈焰光",   rainbow: false, primary: "#ff4d2e", secondary: "#ffb84d", glow: "#dc2626", particles: 6 };
  if (e === 7)  return { tier: 7,  name: "黃金聖光",     rainbow: false, primary: "#fde047", secondary: "#fff7cc", glow: "#f59e0b", particles: 5 };
  return null;
}

function calcItemPower(item) {
  if (!item) return -1;
  var st = getItemEffectiveStats(item);
  var rRank = RARITY_ORDER[item.rarity] || 0;
  return rRank * 900 + st.atk * 4.5 + st.armor * 3.2 + st.hp * 0.55 + st.crit * 5 + st.lifeSteal * 7 + st.spd * 1.8 + (item.enhance || 0) * 45;
}


/* ========== v13: 100-PULL CLASS-EXCLUSIVE GOD-TIER PITY POOL ========== */
var GOD_TIER_PITY_POOL = {
  knight: [
    { id: "god_kn_inferno", name: "烈炎劍", slot: "weapon", rarity: "purple", enhance: 11, specialFx: "inferno_flame", atk: 92, crit: 18, str: 14, vit: 8, desc: "🔥 攻擊必觸發【烈炎爆裂火柱】與額外火焰斬擊傷害！" },
    { id: "god_kn_tsurugi", name: "祝福・瑟魯基之劍", slot: "weapon", rarity: "purple", enhance: 11, specialFx: "holy_blessed", atk: 96, crit: 20, str: 15, vit: 10, desc: "✨ 攻擊附帶金色祝福聖光刀氣與神聖光柱暴擊特效！" },
    { id: "god_kn_dkflame", name: "死亡騎士烈焰之劍", slot: "weapon", rarity: "red", enhance: 9, specialFx: "inferno_flame", atk: 78, crit: 14, str: 11, vit: 6, desc: "🔥 蘊含死亡騎士烈焰，揮砍觸發烈炎火柱！" },
    { id: "god_kn_vand", name: "騎士范德之劍", slot: "weapon", rarity: "purple", enhance: 10, specialFx: "holy_blessed", atk: 86, crit: 16, str: 13, vit: 8, desc: "✨ 傳說騎士佩劍，揮砍附帶神聖光柱！" },
    { id: "god_kn_dkarmor", name: "死亡騎士板甲", slot: "armor", rarity: "purple", enhance: 10, def: 46, hp: 360, vit: 14, str: 8, desc: "🛡️ 騎士專屬頂級板甲，極致防禦與血量加成！" },
    { id: "god_kn_varmor", name: "騎士范德重甲", slot: "armor", rarity: "red", enhance: 9, def: 38, hp: 280, vit: 11, str: 6, desc: "🛡️ 騎士專屬重裝板甲！" }
  ],
  elf: [
    { id: "god_el_yumi", name: "祝福・尤米弓", slot: "weapon", rarity: "purple", enhance: 11, specialFx: "holy_blessed", atk: 90, crit: 22, dex: 16, vit: 6, desc: "✨ 射擊附帶金色祝福聖光箭矢與神聖光柱特效！" },
    { id: "god_el_saha", name: "烈炎・沙哈之弓", slot: "weapon", rarity: "purple", enhance: 11, specialFx: "inferno_flame", atk: 88, crit: 20, dex: 15, vit: 6, desc: "🔥 命中必爆出【烈炎爆裂火柱】與額外火焰箭傷！" },
    { id: "god_el_nightmare", name: "惡夢長弓", slot: "weapon", rarity: "red", enhance: 9, specialFx: "inferno_flame", atk: 74, crit: 16, dex: 12, vit: 4, desc: "🔥 妖精頂級長弓，命中觸發烈炎爆裂！" },
    { id: "god_el_kingarmor", name: "精靈王輕甲", slot: "armor", rarity: "purple", enhance: 10, def: 40, hp: 310, dex: 14, vit: 10, desc: "🛡️ 妖精專屬頂級輕甲，靈巧防禦兼備！" },
    { id: "god_el_windarmor", name: "風神精靈皮甲", slot: "armor", rarity: "red", enhance: 9, def: 33, hp: 245, dex: 11, vit: 8, desc: "🛡️ 妖精專屬高階皮甲！" }
  ],
  mage: [
    { id: "god_mg_mana", name: "祝福・瑪那魔杖", slot: "weapon", rarity: "purple", enhance: 11, specialFx: "holy_blessed", atk: 94, crit: 20, int: 18, vit: 6, desc: "✨ 施法降下金色祝福神聖光柱與額外聖光傷害！" },
    { id: "god_mg_bapho", name: "烈炎・巴風特魔杖", slot: "weapon", rarity: "purple", enhance: 11, specialFx: "inferno_flame", atk: 92, crit: 19, int: 17, vit: 6, desc: "🔥 施法命中必爆出【烈炎爆裂火柱】法陣！" },
    { id: "god_mg_icequeen", name: "冰之女王魔杖", slot: "weapon", rarity: "red", enhance: 9, specialFx: "holy_blessed", atk: 76, crit: 15, int: 13, vit: 5, desc: "✨ 法師頂級魔杖，附帶祝福聖光！" },
    { id: "god_mg_bapho_robe", name: "巴風特魔導長袍", slot: "armor", rarity: "purple", enhance: 10, def: 36, hp: 290, int: 15, vit: 10, desc: "🛡️ 法師專屬傳說魔導長袍！" },
    { id: "god_mg_sage_helm", name: "賢者神聖法冠", slot: "helm", rarity: "red", enhance: 9, def: 28, hp: 220, int: 12, wis: 10, desc: "🛡️ 法師專屬頂級神聖法冠！" }
  ],
  royal: [
    { id: "god_ry_scepter", name: "祝福・黃金權杖劍", slot: "weapon", rarity: "purple", enhance: 11, specialFx: "holy_blessed", atk: 96, crit: 20, str: 14, cha: 14, desc: "✨ 王族至尊神武！揮砍降下金色皇室聖光柱並強化全體親衛！" },
    { id: "god_ry_inferno", name: "烈炎君主之劍", slot: "weapon", rarity: "purple", enhance: 11, specialFx: "inferno_flame", atk: 94, crit: 19, str: 15, cha: 12, desc: "🔥 蘊含亞丁帝王烈焰，攻擊必爆出【烈炎爆裂火柱】！" },
    { id: "god_ry_crimson", name: "赤血帝王神劍", slot: "weapon", rarity: "red", enhance: 9, specialFx: "inferno_flame", atk: 80, crit: 15, str: 11, cha: 10, desc: "🔥 王族高階神劍，附帶赤血烈焰斬擊！" },
    { id: "god_ry_armor", name: "亞丁皇室帝王甲", slot: "armor", rarity: "purple", enhance: 10, def: 44, hp: 350, str: 10, cha: 14, desc: "🛡️ 王族專屬頂級皇室戰甲，攻防與魅力統御大增！" },
    { id: "god_ry_crown", name: "黃金君主皇冠", slot: "helm", rarity: "red", enhance: 9, def: 32, hp: 260, wis: 10, cha: 12, desc: "👑 王族專屬頂級皇冠，大幅提升精神與魅力！" }
  ]
};

function createGodTierPityItem(classId, forcedId) {
  var cls = GOD_TIER_PITY_POOL[classId] ? classId : "knight";
  var pool = GOD_TIER_PITY_POOL[cls];
  var tpl = null;
  if (forcedId) {
    for (var i = 0; i < pool.length; i++) if (pool[i].id === forcedId) { tpl = pool[i]; break; }
  }
  if (!tpl) {
    // 70% chance to roll one of the class signature weapons, 30% top armor
    var weps = pool.filter(function(x) { return x.slot === "weapon"; });
    var arms = pool.filter(function(x) { return x.slot !== "weapon"; });
    tpl = (Math.random() < 0.72 || arms.length === 0) ? pick(weps) : pick(arms);
  }
  var stats = {};
  if (tpl.atk) stats.atk = tpl.atk;
  if (tpl.def) stats.def = tpl.def;
  if (tpl.hp) stats.hp = tpl.hp;
  if (tpl.crit) stats.crit = tpl.crit;
  if (tpl.str) stats.str = tpl.str;
  if (tpl.dex) stats.dex = tpl.dex;
  if (tpl.int) stats.int = tpl.int;
  if (tpl.vit) stats.wis = (stats.wis || 0) + tpl.vit;
  if (tpl.wis) stats.wis = tpl.wis;
  if (tpl.cha) stats.cha = tpl.cha;
  var score = (stats.atk || 0) * 3.8 + (stats.def || 0) * 3.2 + (stats.hp || 0) * 0.35 + (stats.crit || 0) * 4 + ((stats.str || 0) + (stats.dex || 0) + (stats.int || 0) + (stats.vit || 0)) * 5 + (tpl.enhance || 0) * 28;
  return {
    id: uid(),
    name: "【神話】" + tpl.name,
    baseName: tpl.name,
    slot: tpl.slot,
    rarity: tpl.rarity,
    enhance: (tpl.slot === "weapon" && tpl.enhance === 11 && Math.random() < 0.18) ? 12 : tpl.enhance,
    specialFx: tpl.specialFx || null,
    specialDesc: tpl.desc || "",
    allowedClasses: [cls],
    isGodTier: true,
    stats: stats,
    score: Math.round(score)
  };
}

/* ========== v13: AI VIRTUAL PLAYERS ROSTER ========== */
var VIRTUAL_PLAYER_POOL = [
  { name: "【戰神盟】亞丁劍聖", clan: "戰神盟", classId: "knight" },
  { name: "【皇朝】風語妖精", clan: "皇朝", classId: "elf" },
  { name: "【天尊】冰霜大法", clan: "天尊", classId: "mage" },
  { name: "【血色玫瑰】黑騎霸主", clan: "血色玫瑰", classId: "knight" },
  { name: "【王者天下】銀箭獵手", clan: "王者天下", classId: "elf" },
  { name: "【星辰閣】暗影魔導", clan: "星辰閣", classId: "mage" },
  { name: "【無雙】烈火狂戰", clan: "無雙", classId: "knight" },
  { name: "【月影】精靈神射", clan: "月影", classId: "elf" },
  { name: "【龍魂】冥皇法師", clan: "龍魂", classId: "mage" },
  { name: "【傲世】屠龍騎士", clan: "傲世", classId: "knight" },
  { name: "【神域】翠綠遊俠", clan: "神域", classId: "elf" },
  { name: "【暗夜】紅蓮大法", clan: "暗夜", classId: "mage" },
  /* v19: classic funny virtual player IDs */
  { name: "軟今天", clan: "散人", classId: "knight" },
  { name: "烤秋琴", clan: "路人盟", classId: "elf" },
  { name: "咖哩涼", clan: "亞丁旅團", classId: "mage" },
  { name: "夏夕夏景", clan: "散人", classId: "knight" },
  { name: "靈刀武西郎", clan: "路人盟", classId: "elf" },
  { name: "苗栗小五郎", clan: "亞丁旅團", classId: "mage" },
  { name: "火雞味鍋巴", clan: "散人", classId: "knight" },
  { name: "阿魯巴的內褲", clan: "路人盟", classId: "elf" },
  { name: "思克巴的奶罩", clan: "亞丁旅團", classId: "mage" },
  { name: "含笑半步癲", clan: "散人", classId: "knight" },
  { name: "奪命香雞腿", clan: "路人盟", classId: "elf" },
  { name: "一賣裝專用", clan: "亞丁旅團", classId: "mage" },
  { name: "V掛網機V", clan: "散人", classId: "knight" },
  { name: "我要打十個", clan: "路人盟", classId: "elf" },
  { name: "謝謝你9527", clan: "亞丁旅團", classId: "mage" },
  { name: "可是瑞凡", clan: "散人", classId: "knight" },
  { name: "常威打來福", clan: "路人盟", classId: "elf" },
  { name: "老爺我還要", clan: "亞丁旅團", classId: "mage" },
  { name: "猛騎D乳頭", clan: "散人", classId: "knight" }
];


/* ========== v14: CLASSIC LINEAGE MAGE SUMMONS & SUMMON CONTROL RING ========== */
var SUMMON_TYPES = {
  ogre: {
    id: "ogre", name: "肥肥", fullName: "肥肥（歐吉）", icon: "🐻", sprite: "summon_ogre",
    role: "重坦嘲諷", targetH: 76, radius: 19,
    hpBase: 360, hpPerLv: 48, atkBase: 26, atkPerLv: 5, spd: 122, atkCd: 1.05, range: 64, crit: 12,
    tauntRange: 185, color: "#6df0ff", desc: "高血量重坦，主動衝前排揮棒吸怪！"
  },
  panther: {
    id: "panther", name: "黑豹", fullName: "黑豹", icon: "🐆", sprite: "summon_panther",
    role: "極速暴擊", targetH: 64, radius: 16,
    hpBase: 245, hpPerLv: 34, atkBase: 34, atkPerLv: 6.5, spd: 188, atkCd: 0.62, range: 60, crit: 38,
    tauntRange: 95, color: "#c984ff", desc: "高速暴擊刺客，打怪與 PK 追殺超猛！"
  },
  firebeast: {
    id: "firebeast", name: "烈炎獸", fullName: "烈炎獸", icon: "🔥", sprite: "summon_firebeast",
    role: "烈焰爆裂", targetH: 70, radius: 18,
    hpBase: 285, hpPerLv: 38, atkBase: 38, atkPerLv: 7.5, spd: 146, atkCd: 0.85, range: 68, crit: 24,
    tauntRange: 120, color: "#ff7a33", desc: "高傷害火系召喚獸，攻擊附帶火焰爆裂！"
  },
  cyclops: {
    id: "cyclops", name: "獨眼巨人", fullName: "獨眼巨人", icon: "👁️", sprite: "summon_cyclops",
    requiresRing: true, role: "神獸重坦", targetH: 88, radius: 22,
    hpBase: 620, hpPerLv: 76, atkBase: 46, atkPerLv: 8.5, spd: 132, atkCd: 1.05, range: 74, crit: 18,
    tauntRange: 235, defReduction: 0.28, aoeRadius: 96, color: "#ff9b38",
    desc: "【召戒專屬】超級重坦！巨棒重砸引發橘金震地衝擊波，範圍傷害並微擊退敵人！"
  },
  gaze_eye: {
    id: "gaze_eye", name: "幻象眼球", fullName: "幻象眼球", icon: "🔮", sprite: "summon_gaze_eye",
    requiresRing: true, role: "魔光遠程", targetH: 68, radius: 17,
    hpBase: 360, hpPerLv: 48, atkBase: 54, atkPerLv: 9.8, spd: 158, atkCd: 0.82, range: 265, crit: 32,
    tauntRange: 100, ranged: true, floating: true, color: "#60d8ff",
    desc: "【召戒專屬】空中懸浮遠程魔眼！發射冰藍幽紫幻象魔光射線，造成高魔傷並減速目標！"
  },
  summon_dk: {
    id: "summon_dk", name: "死亡騎士", fullName: "死亡騎士（暗黑光芒）", icon: "💀", sprite: "morph_red",
    requiresRing: true, role: "暗黑神獸", targetH: 82, radius: 19,
    hpBase: 540, hpPerLv: 68, atkBase: 62, atkPerLv: 11.2, spd: 192, atkCd: 0.58, range: 72, crit: 46,
    tauntRange: 170, darkAura: true, color: "#a855f7",
    desc: "【召戒專屬】最強全能暗黑神獸！纏繞暗黑色光芒高速連斬，掃出暗黑魔焰劍氣與高額暴擊！"
  }
};
var SUMMON_ORDER = ["ogre", "panther", "firebeast"];

function createSummonControlRing() {
  return {
    id: uid(),
    name: "【英雄】召喚控制戒指",
    baseName: "召喚控制戒指",
    slot: "ring",
    rarity: "red",
    enhance: 0,
    isSummonControlRing: true,
    allowedClasses: ["knight", "elf", "mage", "royal"],
    specialDesc: "💍 放在道具內即生效（免裝備），法師可直接召喚獨眼巨人／幻象眼球／死亡騎士；召喚獸攻血 +35%！",
    stats: { def: 8, hp: 90, int: 10, atk: 12, crit: 5 },
    value: 50000,
    score: 215
  };
}


/* ========== v1.72c: LV.99 1ST & 2ND REBIRTH SYSTEM CONFIG ========== */
var MAX_LEVEL = 99;
var MAX_REBIRTH = 3;
var REBIRTH_TITLES = {
  knight: {
    0: { title: "亞丁騎士", short: "亞丁騎士", color: "#e5d7b8", color2: "#ffffff", glow: "rgba(229,215,184,0.45)", sprite: null, desc: "初入亞丁的見習騎士" },
    1: { title: "⚔️ 聖殿騎士", short: "聖殿騎士", color: "#7dd3fc", color2: "#fde047", glow: "#38bdf8", sprite: "knight_r1", desc: "藍金聖殿重鎧・白金羽翼肩甲・藍金寬刃聖劍" },
    2: { title: "👑 暗黑龍騎皇", short: "暗黑龍騎皇", color: "#e879f9", color2: "#fde047", glow: "#c026d3", sprite: "knight_r2", desc: "黑金龍鱗帝王鎧・燃燒紫金龍翼・魔龍神劍" },
    3: { title: "⚡ 創世聖龍神", short: "創世聖龍神", color: "#fde047", color2: "#38bdf8", glow: "#facc15", sprite: "knight_r2", desc: "神界聖龍帝鎧・三層七彩星穹神光・創世雷霆龍劍" }
  },
  elf: {
    0: { title: "精靈遊俠", short: "精靈遊俠", color: "#e5d7b8", color2: "#ffffff", glow: "rgba(229,215,184,0.45)", sprite: null, desc: "守護世界樹的精靈遊俠" },
    1: { title: "🌿 蒼穹精靈王", short: "蒼穹精靈王", color: "#4ade80", color2: "#fef08a", glow: "#22c55e", sprite: "elf_r1", desc: "翡翠金羽精靈王甲・銀金長髮・翠綠星光長弓" },
    2: { title: "👑 月神射日者", short: "月神射日者", color: "#f1f5f9", color2: "#e879f9", glow: "#c084fc", sprite: "elf_r2", desc: "白金星月神甲・發光銀白月神光翼・神聖銀月弓" },
    3: { title: "🌌 星穹神箭皇", short: "星穹神箭皇", color: "#67e8f9", color2: "#fde047", glow: "#38bdf8", sprite: "elf_r2", desc: "星穹神域霓裳・三層七彩星穹神光・貫星創世神弓" }
  },
  mage: {
    0: { title: "見習法師", short: "見習法師", color: "#e5d7b8", color2: "#ffffff", glow: "rgba(229,215,184,0.45)", sprite: null, desc: "研習古奧術的見習法師" },
    1: { title: "🔮 秘法大賢者", short: "秘法大賢者", color: "#60a5fa", color2: "#e0f2fe", glow: "#3b82f6", sprite: "mage_r1", desc: "深藍銀星大賢者袍・奧術法冠・雙水晶星辰杖" },
    2: { title: "👑 毀滅大魔導", short: "毀滅大魔導", color: "#c084fc", color2: "#fb923c", glow: "#a855f7", sprite: "mage_r2", desc: "暗紫黑金深淵神袍・浮空紫金奧術環・滅世火焰杖" },
    3: { title: "👁️ 混沌創世神", short: "混沌創世神", color: "#f0abfc", color2: "#fde047", glow: "#e879f9", sprite: "mage_r2", desc: "混沌星界神袍・三層七彩星穹法陣・創世終焉法杖" }
  },
  royal: {
    0: { title: "亞丁王族", short: "亞丁王族", color: "#fde68a", color2: "#ffffff", glow: "rgba(250,204,21,0.5)", sprite: null, desc: "率領血盟與親衛的亞丁皇室君主" },
    1: { title: "👑 亞丁領主", short: "亞丁領主", color: "#fbbf24", color2: "#fef08a", glow: "#f59e0b", sprite: "royal_r1", desc: "獅首帝王金紅重鎧・王者披風・烈陽帝王巨劍" },
    2: { title: "👑 聖血帝王", short: "聖血帝王", color: "#f43f5e", color2: "#fde047", glow: "#e11d48", sprite: "royal_r2", desc: "黑金赤血聖皇鎧・紫金浮空皇冠光輪・赤血符文聖劍" },
    3: { title: "👑 創世皇權神", short: "創世皇權神", color: "#fde047", color2: "#f472b6", glow: "#facc15", sprite: "royal_r2", desc: "創世神域帝王鎧・三層七彩星穹神光・天命皇權神劍" }
  }
};
var REBIRTH_BONUSES = {
  0: { statMult: 1.00, critBonus: 0,  atkSpdBonus: 0,    lifeStealBonus: 0, attrReward: 0,   skillDmgMult: 1.00, stageName: "凡俗" },
  1: { statMult: 1.45, critBonus: 6,  atkSpdBonus: 0.12, lifeStealBonus: 0, attrReward: 30,  skillDmgMult: 1.00, stageName: "1轉覺醒" },
  2: { statMult: 2.10, critBonus: 14, atkSpdBonus: 0.25, lifeStealBonus: 4, attrReward: 60,  skillDmgMult: 1.00, stageName: "2轉神話覺醒" },
  3: { statMult: 3.00, critBonus: 22, atkSpdBonus: 0.35, lifeStealBonus: 8, attrReward: 100, skillDmgMult: 1.45, stageName: "3轉神界覺醒" }
};
function getRebirthInfo(classId, rebirth) {
  var tbl = REBIRTH_TITLES[classId] || REBIRTH_TITLES.knight;
  var r = clamp(rebirth || 0, 0, MAX_REBIRTH);
  return tbl[r] || tbl[0];
}
function getRebirthBonus(rebirth) {
  var r = clamp(rebirth || 0, 0, MAX_REBIRTH);
  return REBIRTH_BONUSES[r] || REBIRTH_BONUSES[0];
}
function canPlayerRebirth(p) {
  return !!(p && p.level >= MAX_LEVEL && (p.rebirth || 0) < MAX_REBIRTH);
}

/* ========== v1.73c: 1ST & 2ND REBIRTH EVOLVED CLASS SKILLS ========== */
var REBIRTH_SKILLS = {
  knight: {
    1: [
      { id: "shockstun", tier: 1, name: "聖殿裂地暈", icon: "⚡", mp: 20, cd: 3.2, desc: "大範圍藍金聖光裂地衝擊波＋群體眩暈（320%物理爆發）" },
      { id: "solidcarriage", tier: 1, name: "聖光金剛盾", icon: "🛡️", mp: 22, cd: 6.0, desc: "瞬間回復 42% 生命＋藍金聖光金剛盾強化減傷 50%" },
      { id: "counterbarrier", tier: 1, name: "審判反擊陣", icon: "⚔️", mp: 26, cd: 5.0, desc: "強化審判反傷屏障＋周身爆發聖劍光波大範圍 AOE" }
    ],
    2: [
      { id: "shockstun", tier: 2, name: "魔龍滅世斬", icon: "🐉", mp: 22, cd: 2.9, desc: "超大範圍暗紫金巨龍斬擊衝擊波＋必暴擊群體眩暈（460%爆發）" },
      { id: "solidcarriage", tier: 2, name: "龍皇霸體", icon: "👑", mp: 24, cd: 5.8, desc: "回血 55%＋高減傷＋攻速移速暴漲＋紫金龍鱗霸體光環" },
      { id: "counterbarrier", tier: 2, name: "暗黑龍焰破", icon: "💥", mp: 28, cd: 4.8, desc: "全周超大範圍紫黑龍焰核爆＋強吸血＋震撼微震屏" }
    ]
  },
  elf: {
    1: [
      { id: "triplearrow", tier: 1, name: "五重星矢", icon: "🌟", mp: 18, cd: 2.0, desc: "瞬間高速連射 5 支翠綠星光穿透箭貫穿敵陣" },
      { id: "windwalk", tier: 1, name: "蒼穹疾風", icon: "🌪️", mp: 22, cd: 6.5, desc: "回血 35%＋大幅加速＋暴擊率提升＋翡翠旋風特效" },
      { id: "stormshot", tier: 1, name: "翡翠天降箭雨", icon: "🏹", mp: 28, cd: 4.8, desc: "大範圍密集天降翡翠光箭雨 AOE 掃蕩全場" }
    ],
    2: [
      { id: "triplearrow", tier: 2, name: "月神七連矢", icon: "🌙", mp: 20, cd: 1.85, desc: "瞬間連射 7 支銀白紫金追蹤月神光箭貫穿全場" },
      { id: "windwalk", tier: 2, name: "月神降臨", icon: "✨", mp: 24, cd: 6.0, desc: "回血 45%＋極限攻速移速＋高額吸血＋銀月神輝" },
      { id: "stormshot", tier: 2, name: "射日星隕箭雨", icon: "☄️", mp: 30, cd: 4.5, desc: "超大範圍毀滅銀月光柱箭雨狂轟全場敵軍" }
    ]
  },
  mage: {
    1: [
      { id: "calllightning", tier: 1, name: "秘法連鎖天雷", icon: "⚡", mp: 20, cd: 2.3, desc: "同時劈下 5 道粗大湛藍秘法閃電連鎖彈跳全場" },
      { id: "blizzard", tier: 1, name: "絕對零度冰暴", icon: "❄️", mp: 24, cd: 4.5, desc: "超大冰霜法陣展開、全範圍冰晶爆裂＋強減速冰凍" },
      { id: "meteorstrike", tier: 1, name: "雙重熾焰流星", icon: "🔥", mp: 30, cd: 4.8, desc: "密集雙倍熾藍＋赤紅魔導隕石雨連環轟炸" }
    ],
    2: [
      { id: "calllightning", tier: 2, name: "滅世紫電神罰", icon: "🌩️", mp: 22, cd: 2.1, desc: "全場多目標降下毀滅暗紫金天雷柱＋震屏神罰" },
      { id: "blizzard", tier: 2, name: "虛空深淵黑洞", icon: "🌀", mp: 26, cd: 4.5, desc: "召喚旋轉暗紫深淵黑洞把周圍敵人吸向中心並狂炸暗影魔傷" },
      { id: "meteorstrike", tier: 2, name: "末日紅蓮天劫", icon: "☄️", mp: 34, cd: 4.6, desc: "天降巨型暗紫紅蓮滅世隕石連環核爆清場" }
    ]
  },
  royal: {
    1: [
      { id: "truetarget", tier: 1, name: "絕對精準審判", icon: "🎯", mp: 20, cd: 2.9, desc: "黃金皇室天光鎖定破甲並引發連鎖十字光柱審判（330%傷害）" },
      { id: "glowingaura", tier: 1, name: "帝王聖光祝福", icon: "👑", mp: 24, cd: 6.0, desc: "回復 42% 生命並全滿親衛血量，9 秒內全體攻防暴擊暴漲" },
      { id: "royaldomination", tier: 1, name: "皇權裂空斬", icon: "🔥", mp: 28, cd: 4.5, desc: "雙重金紅帝王裂空劍氣大範圍橫掃擊退並引爆灼燒（340%傷害）" }
    ],
    2: [
      { id: "truetarget", tier: 2, name: "真・天命鎖定破", icon: "⚡", mp: 22, cd: 2.6, desc: "紫金天命神罰光柱貫穿目標與周圍敵群，強制破甲重創（470%傷害）" },
      { id: "glowingaura", tier: 2, name: "血盟不滅神諭", icon: "🌌", mp: 26, cd: 5.5, desc: "回復 55% 生命並施放 12 秒不滅帝王神域，攻速／暴擊／親衛戰力狂飆" },
      { id: "royaldomination", tier: 2, name: "君臨天下神斬", icon: "👑", mp: 32, cd: 4.2, desc: "三層七彩金紅皇權神劍波席捲全場，震碎一切敵陣（510%神話爆發）" }
    ]
  }
};

function getClassSkills(classId, rebirth) {
  var rb = Math.max(0, Math.min(2, Math.floor(rebirth || 0)));
  if (rb >= 1 && REBIRTH_SKILLS[classId] && REBIRTH_SKILLS[classId][rb]) {
    return REBIRTH_SKILLS[classId][rb];
  }
  return (CLASSES[classId] && CLASSES[classId].skills) ? CLASSES[classId].skills : [];
}

function getPlayerSkills(p) {
  if (!p) return [];
  return getClassSkills(p.classId, p.rebirth || 0);
}


/* ========== v1.74c: 3RD REBIRTH ULTIMATE TOWER — HEAVENLY TEMPLE 1-100F ========== */
var MAX_TEMPLE_FLOOR = 100;
var HEAVENLY_TEMPLE_BOSSES = {
  10:  { name: "天梯守門巨神",   title: "天梯神殿 10F 守護巨神",   color: "#fbbf24", style: "king" },
  20:  { name: "烈陽審判騎士",   title: "天梯神殿 20F 烈陽審判官", color: "#fb923c", style: "king" },
  30:  { name: "極寒霜星女皇",   title: "天梯神殿 30F 霜星女皇",   color: "#38bdf8", style: "bishop" },
  40:  { name: "深淵魔眼主宰",   title: "天梯神殿 40F 深淵魔眼",   color: "#a855f7", style: "bishop" },
  50:  { name: "煉獄黑龍統領",   title: "天梯神殿 50F 黑龍統領",   color: "#ef4444", style: "diablo" },
  60:  { name: "虛空時間法皇",   title: "天梯神殿 60F 時間法皇",   color: "#818cf8", style: "bishop" },
  70:  { name: "蒼穹雷霆戰神",   title: "天梯神殿 70F 雷霆戰神",   color: "#fde047", style: "king" },
  80:  { name: "滅世混沌魔君",   title: "天梯神殿 80F 混沌魔君",   color: "#ec4899", style: "diablo" },
  90:  { name: "神界墮落熾天使", title: "天梯神殿 90F 墮落熾天使", color: "#f43f5e", style: "bishop" },
  100: { name: "👑 創世天梯神王", title: "天梯神殿 100F 終極創世神王", color: "#fde047", style: "diablo" }
};

function getTempleFloorConfig(tf) {
  var fl = clamp(Math.floor(tf || 1), 1, MAX_TEMPLE_FLOOR);
  var isBossFloor = (fl % 10 === 0);
  var mult = +(5.2 + (fl - 1) * 0.24).toFixed(2);
  var bMeta = isBossFloor ? (HEAVENLY_TEMPLE_BOSSES[fl] || HEAVENLY_TEMPLE_BOSSES[10]) : null;
  var bossObj = bMeta ? {
    name: bMeta.name,
    title: bMeta.title,
    color: bMeta.color,
    hp: Math.round(24000 * (1 + (fl / 10 - 1) * 0.42)),
    atk: Math.round(165 * (1 + (fl / 10 - 1) * 0.22)),
    spd: Math.min(165, 134 + Math.floor(fl / 10) * 3),
    radius: fl === 100 ? 52 : 46,
    style: bMeta.style
  } : null;
  return {
    id: "heavenly_temple",
    num: 100 + fl,
    templeFloor: fl,
    isTemple: true,
    isTempleBossFloor: isBossFloor,
    cacheKey: isBossFloor ? "biome_temple_boss" : "biome_temple",
    biome: "heavenly_temple",
    reqRebirth: 3,
    icon: "🏛️",
    name: "天梯神殿",
    subtitle: "第 " + fl + " / 100 樓" + (isBossFloor ? " • ☠️ 每10樓史詩BOSS層" : ""),
    recLv: Math.min(99, 50 + Math.floor(fl * 0.5)),
    floorMult: mult,
    floorA: isBossFloor ? "#48385c" : "#5e5446",
    floorB: isBossFloor ? "#3a2b4c" : "#4e4538",
    wallTop: isBossFloor ? "#8c6bb8" : "#b89f6d",
    wallFace: isBossFloor ? "#241736" : "#3a3022",
    accent: isBossFloor ? "#e879f9" : "#fde047",
    torchColor: isBossFloor ? "arcane" : "holy",
    ambient: "temple_stars",
    monsters: [
      { id: "skeleton", name: "神殿聖光守衛", hp: Math.round(680 * (1 + fl * 0.045)), atk: Math.round(98 * (1 + fl * 0.025)), spd: 124, radius: 19, ranged: false, color: "#fde047", xp: Math.round(620 * (1 + fl * 0.05)), gold: Math.round(740 * (1 + fl * 0.05)) },
      { id: "cultist",  name: "星穹大祭司",   hp: Math.round(620 * (1 + fl * 0.045)), atk: Math.round(110 * (1 + fl * 0.025)), spd: 112, radius: 18, ranged: true, projColor: "#fde047", xp: Math.round(660 * (1 + fl * 0.05)), gold: Math.round(790 * (1 + fl * 0.05)) },
      { id: "archer",   name: "天界審判射手", hp: Math.round(590 * (1 + fl * 0.045)), atk: Math.round(108 * (1 + fl * 0.025)), spd: 120, radius: 17, ranged: true, projColor: "#67e8f9", xp: Math.round(640 * (1 + fl * 0.05)), gold: Math.round(760 * (1 + fl * 0.05)) },
      { id: "zombie",   name: "神域泰坦巨人", hp: Math.round(860 * (1 + fl * 0.045)), atk: Math.round(104 * (1 + fl * 0.025)), spd: 98,  radius: 22, ranged: false, color: "#e879f9", xp: Math.round(700 * (1 + fl * 0.05)), gold: Math.round(840 * (1 + fl * 0.05)) }
    ],
    boss: bossObj
  };
}
