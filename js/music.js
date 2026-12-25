// Quiet background music. It is made by code while it plays: slow soft chords and rare bell notes,
// so there is no audio file and it never repeats exactly.
// To remove it completely, delete the line with music.js in index.html.
window.Music = (() => {
  const VOLUME = 0.09;      // 0 = silent, 1 = loud
  const LENGTH = 11;        // seconds per chord
  const KEY = 'cos-music';

  // Calm chords without a clearly happy or sad mood (MIDI note numbers).
  const CHORDS = [[48, 55, 59, 62, 64], [45, 52, 55, 60, 62], [41, 48, 55, 57, 64], [43, 50, 55, 57, 60]];
  const BELLS = [72, 74, 76, 79, 81, 84];
  const hz = n => 440 * 2 ** ((n - 69) / 12);

  let on = true, ctx, out, next = 0, step = 0, sleep;
  try { on = localStorage.getItem(KEY) !== 'off'; } catch { /* storage is blocked: music stays on */ }

  // A soft room: everything goes through it before the speakers.
  function room(c, to) {
    const input = c.createGain(), dry = c.createGain(), wet = c.createGain(), echo = c.createConvolver();
    const len = Math.ceil(c.sampleRate * 3.2), b = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch); let soft = 0;
      for (let i = 0; i < len; i++) { soft += ((Math.random() * 2 - 1) - soft) * .25; d[i] = soft * (1 - i / len) ** 3; }
    }
    echo.buffer = b; dry.gain.value = .65; wet.gain.value = .8;
    input.connect(dry).connect(to); input.connect(echo).connect(wet).connect(to);
    return input;
  }

  function chord(c, to, at, i) {
    const low = c.createBiquadFilter(); low.type = 'lowpass'; low.Q.value = .3;
    low.frequency.setValueAtTime(420, at); low.frequency.linearRampToValueAtTime(950, at + LENGTH * .55); low.frequency.linearRampToValueAtTime(380, at + LENGTH + 4);
    low.connect(to);
    CHORDS[i % CHORDS.length].forEach((n, k) => {
      const g = c.createGain(), end = at + LENGTH + 4; // overlaps the next chord, so there are no gaps
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(k ? .1 : .15, at + 4.5); g.gain.setValueAtTime(k ? .1 : .15, at + LENGTH - 1); g.gain.linearRampToValueAtTime(0, end);
      g.connect(low);
      for (const detune of [-5, 5]) {
        const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = hz(n); o.detune.value = detune;
        o.connect(g); o.start(at); o.stop(end + .1);
      }
    });
    for (let k = 0, n = 1 + Math.floor(Math.random() * 3); k < n; k++) {
      const t = at + 2 + Math.random() * (LENGTH - 2), o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.value = hz(BELLS[Math.floor(Math.random() * BELLS.length)]);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + 2.6);
      o.connect(g).connect(to); o.start(t); o.stop(t + 2.7);
    }
  }

  function plan() { // keeps a few seconds ready; the clock stands still while the music is paused
    while (next < ctx.currentTime + 3) { chord(ctx, out.input, Math.max(next, ctx.currentTime + .05), step++); next = Math.max(next, ctx.currentTime) + LENGTH; }
  }
  function fade(to, seconds) {
    const g = out.master.gain, t = ctx.currentTime;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(to, t + seconds);
  }
  function update() {
    const want = on && !document.hidden;
    try {
      if (!ctx) {
        // Browsers allow sound only after a real click or key press.
        if (!want || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return;
        ctx = new AudioContext();
        const master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
        out = { master, input: room(ctx, master) };
        setInterval(() => ctx.state === 'running' && plan(), 1000);
        plan();
      }
      clearTimeout(sleep);
      if (want) { ctx.resume(); fade(VOLUME, 3); }
      else { fade(0, .5); sleep = setTimeout(() => ctx.suspend(), 600); }
    } catch (e) { console.error(e); } // no music is never a reason to break the page
  }

  const first = e => {
    if (!e.isTrusted) return;
    update();
    if (ctx) for (const t of ['click', 'keydown']) document.removeEventListener(t, first, true);
  };
  for (const t of ['click', 'keydown']) document.addEventListener(t, first, true);
  document.addEventListener('visibilitychange', () => ctx && update()); // silent while another tab is open

  function toggle() {
    on = !on;
    try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* works until the page is closed */ }
    update();
  }
  return { toggle, room, chord, VOLUME, LENGTH, get on() { return on; }, get playing() { return !!ctx && ctx.state === 'running' && out.master.gain.value > 0; } };
})();
