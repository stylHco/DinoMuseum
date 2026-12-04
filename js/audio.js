// =====================================================
//  SOUND ENGINE — every sound is synthesised live with the
//  Web Audio API (no audio files, no licences needed).
//  Narration uses the phone's built-in text-to-speech voice.
// =====================================================
const Sound = (() => {
  let ctx = null, master, musicBus, sfxBus, noiseBuf, shaperCurve;
  let muted = false;
  let mood = null, moodTimer = null, moodNodes = [];
  const MUSIC_LEVEL = 0.32;

  try { muted = localStorage.getItem("dinoMuted") === "1"; } catch (e) {}

  function init() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();

    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.9;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    master.connect(comp).connect(ctx.destination);

    musicBus = ctx.createGain(); musicBus.gain.value = MUSIC_LEVEL; musicBus.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 1; sfxBus.connect(master);

    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    loadVoices();
    shaperCurve = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) {
      const x = (i / 1023) * 2 - 1;
      shaperCurve[i] = Math.tanh(x * 3.5);
    }
  }

  const ready = () => !!ctx;
  const now = () => ctx.currentTime;

  function noise() {
    const s = ctx.createBufferSource();
    s.buffer = noiseBuf; s.loop = true;
    return s;
  }

  function envGain(t, attack, peak, decay, out = sfxBus) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    g.connect(out);
    return g;
  }

  function tone(freq, type, t, attack, peak, decay, out) {
    const o = ctx.createOscillator();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    const g = envGain(t, attack, peak, decay, out);
    o.connect(g);
    o.start(t); o.stop(t + attack + decay + 0.05);
    return o;
  }

  // ---------- Sound effects ----------

  // ---------- Real voices ----------
  // Dinosaur sounds were never recorded, so the voices are real recordings of their closest
  // living relatives: crocodilians (alligator bellows and hisses) and birds (booming bitterns).
  // They are pitched down for giants and up for small species, and given a museum-hall echo.
  const C = "https://upload.wikimedia.org/wikipedia/commons/";
  const VOICES = {
    bellow: [C + "transcoded/1/1a/Alligatorbellow1.ogg/Alligatorbellow1.ogg.mp3",
             C + "transcoded/b/bf/27alligator2bellow.ogg/27alligator2bellow.ogg.mp3",
             C + "transcoded/d/db/Alligatorbellowedit.ogg/Alligatorbellowedit.ogg.mp3"],
    boom:   [C + "c/ce/Botaurus_stellaris_-_Eurasian_Bittern_XC362697.mp3",
             C + "transcoded/8/86/Botaurus_lentiginosus_-_American_Bittern_XC127371.ogg/Botaurus_lentiginosus_-_American_Bittern_XC127371.ogg.mp3"],
    hiss:   [C + "transcoded/5/5c/Alligatorhiss.ogg/Alligatorhiss.ogg.mp3"]
  };
  const clips = { bellow: [], boom: [], hiss: [] };   // { buf, segs: [{start, dur, peak}] }
  let voicesStarted = false, verb = null, lastVoice = 0;

  // find the loudest calls inside a long field recording
  function findCalls(buf) {
    const d = buf.getChannelData(0), sr = buf.sampleRate, win = Math.floor(sr * 0.05);
    const rms = [];
    for (let i = 0; i + win < d.length; i += win) {
      let e = 0; for (let k = i; k < i + win; k += 4) e += d[k] * d[k];
      rms.push(Math.sqrt(e / (win / 4)));
    }
    const max = Math.max(...rms) || 1, th = max * 0.3, segs = [];
    let st = -1, gap = 0, peak = 0;
    rms.forEach((v, i) => {
      if (v > th) { if (st < 0) { st = i; peak = 0; } gap = 0; peak = Math.max(peak, v); }
      else if (st >= 0 && ++gap > 6) { segs.push({ start: st * 0.05, dur: (i - gap - st + 1) * 0.05, peak }); st = -1; }
    });
    if (st >= 0) segs.push({ start: st * 0.05, dur: (rms.length - st) * 0.05, peak });
    const good = segs.filter(x => x.dur >= 0.6).map(x => ({ start: Math.max(0, x.start - 0.08), dur: Math.min(x.dur + 0.25, 4.5), peak: x.peak }))
      .sort((a, b) => b.peak - a.peak).slice(0, 4);
    return good.length ? good : [{ start: 0, dur: Math.min(3.5, buf.duration), peak: max }];
  }

  // download the recordings early (while the loader runs), decode once sound is allowed
  const raw = {};
  function prefetch() {
    Object.values(VOICES).flat().forEach(url => {
      if (!raw[url]) { raw[url] = fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }); raw[url].catch(() => {}); }
    });
  }
  function loadVoices() {
    if (voicesStarted || !ctx) return;
    voicesStarted = true;
    prefetch();
    Object.entries(VOICES).forEach(([kind, urls]) => urls.forEach(url =>
      raw[url]
        .then(ab => new Promise((res, rej) => { const pr = ctx.decodeAudioData(ab.slice(0), res, rej); if (pr && pr.catch) pr.catch(rej); }))
        .then(buf => clips[kind].push({ buf, segs: findCalls(buf) }))
        .catch(() => {})
    ));
    // a generated hall echo (an impulse response, not a sound of its own)
    const len = ctx.sampleRate * 2.4, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const ch = ir.getChannelData(c); for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    verb = ctx.createConvolver(); verb.buffer = ir;
    const wet = ctx.createGain(); wet.gain.value = 0.32;
    verb.connect(wet).connect(sfxBus);
  }

  function voice(kind, size, volume) {
    const list = clips[kind] && clips[kind].length ? clips[kind] : clips.bellow.length ? clips.bellow : null;
    if (!list) return false;
    const clip = list[(Math.random() * list.length) | 0];
    const seg = clip.segs[(Math.random() * clip.segs.length) | 0];
    const rate = kind === "hiss" ? 1.05 + (0.5 - size) * 0.5
      : kind === "boom" ? 0.95 - size * 0.4
      : 1.12 - size * 0.5;
    const t = now() + 0.02, len = seg.dur / rate;
    const src = ctx.createBufferSource();
    src.buffer = clip.buf; src.playbackRate.value = Math.max(0.45, rate);
    const shelf = ctx.createBiquadFilter(); shelf.type = "lowshelf"; shelf.frequency.value = 160; shelf.gain.value = 3 + size * 7;
    const g = ctx.createGain();
    const peak = Math.min(2.2, 0.9 / Math.max(0.08, seg.peak) * 0.35) * volume;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.001, peak), t + 0.06);
    g.gain.setValueAtTime(Math.max(0.001, peak), t + Math.max(0.1, len - 0.35));
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(shelf).connect(g);
    g.connect(sfxBus);
    if (verb) g.connect(verb);
    src.start(t, seg.start, seg.dur + 0.05);
    src.stop(t + len + 0.1);
    lastVoice = performance.now();
    return true;
  }

  // size 0 = tiny … 1 = giant. kind = "bellow" | "boom" | "hiss" (real recordings);
  // falls back to a synthesised roar only if the recordings could not load.
  function roar(size = 0.8, volume = 1, kind = "bellow") {
    if (!ready()) return;
    if (voice(kind, size, volume)) return;
    synthRoar(size, volume);
  }

  // roar as soon as the real recording is ready (waits up to maxWait ms, then falls back)
  function roarSoon(size = 0.8, volume = 1, kind = "bellow", maxWait = 1600) {
    const t0 = performance.now();
    const tryIt = () => {
      if (!ready()) return;
      if (clips[kind].length || performance.now() - t0 > maxWait) roar(size, volume, kind);
      else setTimeout(tryIt, 80);
    };
    tryIt();
  }

  function synthRoar(size = 0.8, volume = 1) {
    if (!ready()) return;
    const t = now() + 0.02;
    const dur = 1.1 + size * 1.1;
    const base = 150 - size * 105;

    const out = ctx.createGain(); out.gain.value = volume; out.connect(sfxBus);
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass";
    lp.frequency.setValueAtTime(2600 - size * 1400, t);
    lp.frequency.exponentialRampToValueAtTime(500, t + dur);
    const shaper = ctx.createWaveShaper(); shaper.curve = shaperCurve;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.9, t + 0.12 + size * 0.15);
    g.gain.setValueAtTime(0.9, t + dur * 0.45);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    shaper.connect(lp).connect(g).connect(out);

    // throat
    const o = ctx.createOscillator(); o.type = "sawtooth";
    o.frequency.setValueAtTime(base * 1.5, t);
    o.frequency.exponentialRampToValueAtTime(base * 1.8, t + dur * 0.3);
    o.frequency.exponentialRampToValueAtTime(base * 0.65, t + dur);
    const lfo = ctx.createOscillator(); lfo.frequency.value = 9 + (1 - size) * 14;
    const lfoG = ctx.createGain(); lfoG.gain.value = base * 0.18;
    lfo.connect(lfoG).connect(o.frequency);
    const oG = ctx.createGain(); oG.gain.value = 0.55;
    o.connect(oG).connect(shaper);

    // breath / growl
    const n = noise();
    const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 1.4;
    bp.frequency.setValueAtTime(700 - size * 350, t);
    bp.frequency.exponentialRampToValueAtTime(1200 - size * 600, t + dur * 0.3);
    bp.frequency.exponentialRampToValueAtTime(250, t + dur);
    const nG = ctx.createGain(); nG.gain.value = 0.9;
    n.connect(bp).connect(nG).connect(shaper);

    // small dinos screech on top
    if (size < 0.45) {
      const s = ctx.createOscillator(); s.type = "square";
      s.frequency.setValueAtTime(900 + (0.45 - size) * 1500, t);
      s.frequency.exponentialRampToValueAtTime(500, t + dur * 0.8);
      const sG = ctx.createGain(); sG.gain.value = 0.18;
      s.connect(sG).connect(shaper);
      s.start(t); s.stop(t + dur);
    }
    // giants get a sub rumble
    if (size > 0.6) {
      const sub = ctx.createOscillator(); sub.type = "sine";
      sub.frequency.setValueAtTime(48, t); sub.frequency.exponentialRampToValueAtTime(30, t + dur);
      const subG = envGain(t, 0.2, 0.6 * size * volume, dur, sfxBus);
      sub.connect(subG); sub.start(t); sub.stop(t + dur + 0.3);
    }

    o.start(t); lfo.start(t); n.start(t);
    o.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05); n.stop(t + dur + 0.05);
  }

  function coin() {
    if (!ready()) return;
    const t = now();
    tone(988, "sine", t, 0.005, 0.35, 0.12);
    tone(1319, "sine", t + 0.07, 0.005, 0.4, 0.45);
    tone(2637, "sine", t + 0.07, 0.005, 0.08, 0.3);
  }

  function tick(urgent = false) {
    if (!ready()) return;
    tone(urgent ? 1600 : 1100, "square", now(), 0.002, urgent ? 0.12 : 0.06, 0.05);
  }

  function beep(freq = 660, len = 0.18) {
    if (!ready()) return;
    tone(freq, "triangle", now(), 0.005, 0.4, len);
  }

  function thump() {
    if (!ready()) return;
    const t = now();
    const o = ctx.createOscillator(); o.type = "sine";
    o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.25);
    o.connect(envGain(t, 0.005, 0.8, 0.3)); o.start(t); o.stop(t + 0.4);
  }

  function stomp(vol = 1) {
    if (!ready()) return;
    const t = now();
    const o = ctx.createOscillator(); o.type = "sine";
    o.frequency.setValueAtTime(85, t); o.frequency.exponentialRampToValueAtTime(28, t + 0.45);
    o.connect(envGain(t, 0.01, Math.max(0.05, vol), 0.5)); o.start(t); o.stop(t + 0.6);
    const n = noise(); const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 400;
    n.connect(lp).connect(envGain(t, 0.005, Math.max(0.03, 0.5 * vol), 0.25)); n.start(t); n.stop(t + 0.3);
  }

  // soft UI tick when the pointer moves over something clickable
  function hover() {
    if (!ready()) return;
    const t = now();
    const n = noise(); const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 3200; bp.Q.value = 6;
    n.connect(bp).connect(envGain(t, 0.002, 0.06, 0.04)); n.start(t); n.stop(t + 0.06);
  }

  function whoosh() {
    if (!ready()) return;
    const t = now();
    const n = noise(); const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 2;
    bp.frequency.setValueAtTime(300, t); bp.frequency.exponentialRampToValueAtTime(3500, t + 0.25);
    bp.frequency.exponentialRampToValueAtTime(600, t + 0.55);
    n.connect(bp).connect(envGain(t, 0.12, 0.35, 0.45)); n.start(t); n.stop(t + 0.65);
  }

  function rumble(seconds = 2) {
    if (!ready()) return;
    const t = now();
    const n = noise(); const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 110;
    n.connect(lp).connect(envGain(t, 0.4, 1.2, seconds)); n.start(t); n.stop(t + seconds + 0.5);
  }

  function chime() {
    if (!ready()) return;
    const t = now();
    [784, 988, 1175, 1568, 1976].forEach((f, i) => tone(f, "sine", t + i * 0.07, 0.005, 0.22, 0.9));
  }

  function buzzer() {
    if (!ready()) return;
    const t = now();
    tone(140, "sawtooth", t, 0.01, 0.35, 0.7);
    tone(147, "sawtooth", t, 0.01, 0.35, 0.7);
  }

  function fanfare() {
    if (!ready()) return;
    const t = now();
    const notes = [[523, 0], [659, 0.16], [784, 0.32], [1047, 0.48], [784, 0.72], [1047, 0.88]];
    notes.forEach(([f, d]) => { tone(f, "triangle", t + d, 0.01, 0.4, 0.3); tone(f / 2, "sawtooth", t + d, 0.01, 0.08, 0.3); });
    [523, 659, 784, 1047].forEach(f => tone(f, "triangle", t + 1.1, 0.02, 0.25, 2.2));
  }

  function lose() {
    if (!ready()) return;
    const t = now();
    [[392, 0], [370, 0.3], [349, 0.6], [330, 0.9]].forEach(([f, d]) => tone(f, "triangle", t + d, 0.01, 0.3, 0.45));
  }

  // ---------- Mood music (generated) ----------
  const CHORDS = [[220, 261.6, 329.6], [174.6, 220, 261.6], [261.6, 329.6, 392], [196, 246.9, 293.7]];

  function stopMood() {
    clearInterval(moodTimer); moodTimer = null;
    if (!ctx) return;
    const t = now();
    moodNodes.forEach(n => {
      try {
        if (n.gain) { n.gain.cancelScheduledValues(t); n.gain.setTargetAtTime(0.0001, t, 0.4); }
        if (n.stop) n.stop(t + 2);
      } catch (e) {}
    });
    moodNodes = [];
  }

  function drone(freq, level) {
    const o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = freq;
    const o2 = ctx.createOscillator(); o2.type = "sine"; o2.frequency.value = freq * 1.005;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, now()); g.gain.setTargetAtTime(level, now(), 1.5);
    o.connect(g); o2.connect(g); g.connect(musicBus);
    o.start(); o2.start();
    moodNodes.push(o, o2, g);
  }

  function pad(freqs, t, len) {
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 900; lp.connect(musicBus);
    freqs.forEach(f => {
      [-4, 4].forEach(det => {
        const o = ctx.createOscillator(); o.type = "triangle"; o.frequency.value = f; o.detune.value = det;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.07, t + 2);
        g.gain.setValueAtTime(0.07, t + len - 2);
        g.gain.exponentialRampToValueAtTime(0.0001, t + len + 1);
        o.connect(g).connect(lp); o.start(t); o.stop(t + len + 1.2);
      });
    });
  }

  function bird(t) {
    const o = ctx.createOscillator(); o.type = "sine";
    const f = 2200 + Math.random() * 1800;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 1.4, t + 0.06);
    o.frequency.exponentialRampToValueAtTime(f * 0.9, t + 0.12);
    o.connect(envGain(t, 0.01, 0.05, 0.12, musicBus)); o.start(t); o.stop(t + 0.2);
  }

  function drum(t, f = 90, level = 0.5) {
    const o = ctx.createOscillator(); o.type = "sine";
    o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.45, t + 0.25);
    o.connect(envGain(t, 0.005, level, 0.3, musicBus)); o.start(t); o.stop(t + 0.4);
  }

  function setMood(next) {
    if (!ready() || next === mood) return;
    stopMood();
    mood = next;
    if (!next) return;
    let step = 0;

    if (next === "museum") {
      drone(55, 0.08);
      const run = () => {
        const t = now() + 0.05;
        pad(CHORDS[step % CHORDS.length], t, 7);
        const birds = 1 + Math.floor(Math.random() * 3);
        for (let i = 0; i < birds; i++) {
          const bt = t + 1 + Math.random() * 5;
          bird(bt); bird(bt + 0.15);
        }
        step++;
      };
      run();
      moodTimer = setInterval(run, 7000);
    }

    if (next === "hunt") {
      drone(55, 0.1);
      const pattern = [220, 0, 261.6, 220, 0, 311.1, 293.7, 0];
      moodTimer = setInterval(() => {
        const t = now() + 0.05;
        const s = step % 8;
        drum(t, s % 4 === 0 ? 95 : 70, s % 4 === 0 ? 0.55 : 0.25);
        if (pattern[s]) {
          const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = pattern[s];
          const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 700;
          o.connect(lp).connect(envGain(t, 0.005, 0.07, 0.18, musicBus)); o.start(t); o.stop(t + 0.25);
        }
        step++;
      }, 250);
    }

    if (next === "duel") {
      drone(41.2, 0.12);
      moodTimer = setInterval(() => {
        const t = now() + 0.05;
        drum(t, 60, 0.7); drum(t + 0.22, 55, 0.45);
        if (step % 4 === 3) {
          const n = noise(); const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 5000;
          n.connect(hp).connect(envGain(t, 0.6, 0.05, 0.4, musicBus)); n.start(t); n.stop(t + 1.2);
        }
        step++;
      }, 1100);
    }

    if (next === "victory") {
      const run = () => { pad(CHORDS[2], now() + 0.05, 5); pad([523.3, 659.3, 784], now() + 0.05, 5); };
      run(); moodTimer = setInterval(run, 5000);
    }
  }

  function duck(on) {
    if (!ready()) return;
    musicBus.gain.setTargetAtTime(on ? MUSIC_LEVEL * 0.2 : MUSIC_LEVEL, now(), 0.25);
  }

  // ---------- Narration ----------
  function pickVoice() {
    const greek = typeof LANG !== "undefined" && LANG === "el";
    const voices = speechSynthesis.getVoices().filter(v => (greek ? /^el/i : /^en/i).test(v.lang));
    if (greek) return voices.find(v => /Google|Melina/i.test(v.name)) || voices[0] || null;
    const prefs = [/Google UK English Male/i, /Daniel/i, /Arthur/i, /Google UK/i, /en-GB/i, /Google US/i, /en-US/i];
    for (const p of prefs) {
      const v = voices.find(v => p.test(v.name) || p.test(v.lang));
      if (v) return v;
    }
    return voices[0] || null;
  }

  function speak(text, onEnd) {
    if (!("speechSynthesis" in window) || muted) { onEnd && onEnd(); return false; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice(); if (v) u.voice = v;
    if (typeof LANG !== "undefined" && LANG === "el") u.lang = "el-GR";
    u.rate = 0.95; u.pitch = 0.9;
    duck(true);
    const done = () => { duck(false); onEnd && onEnd(); };
    u.onend = done; u.onerror = done;
    speechSynthesis.speak(u);
    return true;
  }

  function stopSpeaking() {
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    duck(false);
  }

  function toggleMute() {
    muted = !muted;
    try { localStorage.setItem("dinoMuted", muted ? "1" : "0"); } catch (e) {}
    if (ctx) master.gain.setTargetAtTime(muted ? 0 : 0.9, now(), 0.1);
    if (muted) stopSpeaking();
    return muted;
  }

  return {
    init, prefetch, roarSoon, setMood, roar, coin, tick, beep, thump, stomp, hover, whoosh, rumble, chime, buzzer, fanfare, lose,
    speak, stopSpeaking, toggleMute,
    get muted() { return muted; },
    get mood() { return mood; }
  };
})();
