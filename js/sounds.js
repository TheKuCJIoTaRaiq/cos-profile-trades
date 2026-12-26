// Short interface sounds. They are made by code, so there are no audio files.
// The "Sound" button in the corner turns them off. To remove them completely,
// delete the line with sounds.js in index.html.
window.Sounds = (() => {
  const VOLUME = 0.35;      // 0 = silent, 1 = loud
  const KEY = 'cos-sound';

  let on = true, ctx, out, rest;
  try { on = localStorage.getItem(KEY) !== 'off'; } catch { /* storage is blocked: sounds stay on */ }

  // One tone: frequency slides from f to f2 while it fades out.
  function tone(c, to, at, { f, f2 = f, len = .08, vol = .3, type = 'square', cut = 3000 }) {
    const o = c.createOscillator(), g = c.createGain(), l = c.createBiquadFilter();
    o.type = type; l.type = 'lowpass'; l.frequency.value = cut;
    o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(f2, at + len);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .003); g.gain.exponentialRampToValueAtTime(.0001, at + len);
    o.connect(l).connect(g).connect(to); o.start(at); o.stop(at + len + .02);
  }
  // A soft round "pop", like a finger on wood. It has no hiss in it.
  function pop(c, to, at, f = 420, vol = .3, len = .07) {
    const o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(f * .45, at + len);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .004); g.gain.exponentialRampToValueAtTime(.0001, at + len);
    o.connect(g).connect(to); o.start(at); o.stop(at + len + .02);
  }
  const notes = (c, to, at, list, gap, o) => list.forEach((f, i) => tone(c, to, at + i * gap, { f, ...o }));
  const SCALE = [440, 523, 659, 784, 988, 1319]; // veneration: one more note with every level

  const STAGE_VEN = { 'Full elder': 1, Sage: 2, Master: 3, Venerated: 4, Ancient: 5 };

  const SOUNDS = {
    tap(c, o, t) { pop(c, o, t); },
    on(c, o, t) { notes(c, o, t, [660, 990], .045, { len: .05, vol: .15 }); },
    off(c, o, t) { notes(c, o, t, [880, 587], .045, { len: .05, vol: .13 }); },
    tab(c, o, t) { pop(c, o, t, 300, .26); pop(c, o, t + .055, 450, .22); tone(c, o, t, { f: 330, f2: 495, len: .09, vol: .13, cut: 1800 }); },
    open(c, o, t) { tone(c, o, t, { f: 260, f2: 780, len: .1, vol: .14, cut: 1600 }); },
    add(c, o, t) { notes(c, o, t, [523, 784, 1047], .05, { len: .07, vol: .16 }); },
    remove(c, o, t) { tone(c, o, t, { f: 520, f2: 110, len: .16, vol: .2, type: 'sawtooth', cut: 1500 }); pop(c, o, t + .1, 160, .35, .09); },
    reserved(c, o, t) { notes(c, o, t, [740, 740], .1, { len: .06, vol: .18 }); },
    stamp(c, o, t) { // SOLD / BOUGHT: a heavy rubber stamp
      tone(c, o, t, { f: 170, f2: 42, len: .24, vol: 1, type: 'sine' });
      pop(c, o, t, 340, .3, .09); pop(c, o, t + .16, 240, .2);
    },
    ven(c, o, t, level = 5) {
      SCALE.slice(0, level + 1).forEach((f, i) => { tone(c, o, t + i * .06, { f, len: .3, vol: .22, type: 'triangle' }); tone(c, o, t + i * .06 + .17, { f: f * 2, len: .2, vol: .05, type: 'sine' }); });
    },
    saved(c, o, t) { // two soft taps, then a bright chord
      pop(c, o, t, 500, .3); pop(c, o, t + .08, 360, .3);
      notes(c, o, t + .17, [523, 659, 784, 1047], .035, { len: .4, vol: .15, type: 'triangle' });
    },
    good(c, o, t) { notes(c, o, t, [659, 988], .08, { len: .12, vol: .16 }); },
    error(c, o, t) { notes(c, o, t, [155, 116], .12, { len: .11, vol: .4, cut: 900 }); }
  };

  function play(name, level) {
    if (!on) return;
    try {
      // Browsers allow sound only after a real click or key press.
      if (!ctx) {
        if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
        ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = VOLUME;
        out.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
      }
      if (ctx.state !== 'running') ctx.resume();
      clearTimeout(rest); rest = setTimeout(() => ctx.suspend(), 15000); // let the sound card sleep
      SOUNDS[name](ctx, out, ctx.currentTime + .005, level);
    } catch (e) { console.error(e); } // no sound is never a reason to break the page
  }

  function toggle() {
    if (on) play('off');
    on = !on;
    if (on) play('on');
    try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* works until the page is closed */ }
  }

  // Which sound a button gets. Runs before the button's own action redraws the page.
  document.addEventListener('click', e => {
    const b = e.target.closest?.('button');
    if (!e.isTrusted || !b || b.disabled || b.dataset.tool === 'sound') return;
    const text = b.textContent.trim(), pressed = b.getAttribute('aria-pressed');
    if (b.dataset.sfx) return play(b.dataset.sfx);
    if (b.closest('#bar .seg, .sides, .kinds')) return play('tab');
    if (pressed) return play(b.closest('.slot') && pressed === 'true' ? 'off' : 'on');
    if (/^\+/.test(text)) return play('add');
    if (b.classList.contains('pick')) return play('open');
    play('tap');
  }, true);

  document.addEventListener('change', e => {
    if (!e.isTrusted || e.target.tagName !== 'SELECT') return;
    const v = e.target.value, level = e.target.dataset.field === 'Veneration' ? +v : STAGE_VEN[v];
    if (v === 'done') play('stamp');
    else if (v === 'reserved') play('reserved');
    else if (level > 0) play('ven', level);
    else play('tap');
  }, true);

  // Messages at the bottom of the page.
  const box = document.getElementById('toast');
  new MutationObserver(() => {
    const t = box.textContent;
    if (t) play(box.dataset.kind || 'good');
  }).observe(box, { childList: true, characterData: true, subtree: true });

  return { play, toggle, SOUNDS, get on() { return on; } };
})();
