// Moving gray pattern behind the page, and the same pattern, still and dim, in the free places of trade pictures.
// To turn both off, delete the line with background.js in index.html.
(() => {
  const CELL = 20;          // size of one symbol cell, px
  const SPEED = 0.13;       // how fast the shapes drift
  const SPOT = 3;           // size of the spots, in cells: smaller = more spots
  const FPS = 24;           // redraws per second: smoother, but more work for the computer
  const FROM = [38, 38, 41], TO = [84, 84, 90]; // gray of the smallest and the biggest symbols

  const dot = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const ring = (g, r, w) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); };
  const line = (g, ...p) => { g.beginPath(); for (let i = 0; i < p.length; i += 4) { g.moveTo(p[i], p[i + 1]); g.lineTo(p[i + 2], p[i + 3]); } g.stroke(); };
  const poly = (g, n, r, turn, w) => {
    g.lineWidth = w; g.beginPath();
    for (let i = 0; i < n; i++) g.lineTo(r * Math.cos(turn + i * 2 * Math.PI / n), r * Math.sin(turn + i * 2 * Math.PI / n));
    g.closePath(); g.stroke();
  };
  // From empty to heavy. Each one is drawn around 0,0 inside a 40x40 cell.
  const SYMBOLS = [
    g => dot(g, 0, 0, 1.4),
    g => { for (const x of [-9, 9]) for (const y of [-9, 9]) dot(g, x, y, 1.4); },
    g => line(g, -5, 5, 5, -5),
    g => line(g, -5, 5, 5, -5, -5, -5, 5, 5),
    g => line(g, -8, 0, 8, 0, 0, -8, 0, 8),
    g => { ring(g, 12, 2); dot(g, 0, 0, 3); },
    g => poly(g, 6, 12, 0, 4),
    g => poly(g, 4, 14, Math.PI / 4, 4),
    g => { ring(g, 13, 3); ring(g, 6, 3); },
    g => { poly(g, 4, 14, 0, 4); dot(g, 0, 0, 4); },
    g => { g.lineWidth = 7; line(g, -9, 9, 9, -9, -9, -9, 9, 9); }
  ];

  const canvas = document.createElement('canvas');
  canvas.id = 'backdrop';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');

  // Smooth 3D noise, 0..1: random values on a grid with soft steps between them.
  let seed = Math.random() * 1e9 | 0;
  const rnd = (x, y, z) => {
    let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ seed;
    n = Math.imul(n ^ n >>> 13, 1274126177);
    return ((n ^ n >>> 16) >>> 0) / 4294967296;
  };
  const soft = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
  const noise = (x, y, z) => {
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = soft(x - X), v = soft(y - Y);
    const flat = k => mix(mix(rnd(X, Y, k), rnd(X + 1, Y, k), u), mix(rnd(X, Y + 1, k), rnd(X + 1, Y + 1, k), u), v);
    return mix(flat(Z), flat(Z + 1), soft(z - Z));
  };

  // 0 = empty cell, 1.. = symbol number
  const symbolAt = (x, y, z) => {
    const v = noise(x / SPOT, y / SPOT, z) * .72 + noise(x / SPOT * 2.8 + 50, y / SPOT * 2.8, z * 1.4) * .28;
    return Math.max(0, Math.min(SYMBOLS.length, Math.ceil((v - .46) / .4 * SYMBOLS.length)));
  };
  const makeStamps = ratio => SYMBOLS.map((draw, i) => {
    const s = document.createElement('canvas'), g = s.getContext('2d'), t = i / (SYMBOLS.length - 1);
    s.width = s.height = CELL * ratio;
    g.scale(ratio * CELL / 40, ratio * CELL / 40); g.translate(20, 20);
    g.fillStyle = g.strokeStyle = `rgb(${FROM.map((c, k) => Math.round(mix(c, TO[k], t)))})`;
    g.lineWidth = 2; g.lineCap = 'round'; g.lineJoin = 'round';
    draw(g);
    return s;
  });

  // One still piece for pictures. It is always the same, so the preview and the saved picture match.
  (() => {
    const own = seed; seed = 20;
    const c = document.createElement('canvas'), g = c.getContext('2d'), stamps = makeStamps(2), size = CELL * 2, w = Math.ceil(1000 / CELL), h = Math.ceil(1200 / CELL);
    c.width = w * size; c.height = h * size;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = symbolAt(x, y, 0); if (n) g.drawImage(stamps[n - 1], x * size, y * size); }
    seed = own;
    document.getElementById('page-style').append(`\n.spare i { background: url(${c.toDataURL()}) 0 0 / ${w * CELL}px auto; --cell: ${CELL}px; }\n`);
  })();

  let cols, rows, ratio, stamps, shown;
  function resize() {
    ratio = Math.min(2, window.devicePixelRatio || 1);
    cols = Math.ceil(innerWidth / CELL); rows = Math.ceil(innerHeight / CELL);
    canvas.width = cols * CELL * ratio; canvas.height = rows * CELL * ratio;
    canvas.style.width = cols * CELL + 'px'; canvas.style.height = rows * CELL + 'px';
    shown = new Int8Array(cols * rows).fill(-1);
    stamps = makeStamps(ratio);
  }

  function paint(time) {
    const z = time / 1000 * SPEED, size = CELL * ratio;
    for (let y = 0, i = 0; y < rows; y++) for (let x = 0; x < cols; x++, i++) {
      const n = symbolAt(x, y, z);
      if (n === shown[i]) continue;
      shown[i] = n;
      ctx.clearRect(x * size, y * size, size, size);
      if (n) ctx.drawImage(stamps[n - 1], x * size, y * size);
    }
  }

  // People who turned animations off in their system get a still pattern.
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let last = 0, now = 0;
  function tick(t) {
    setTimeout(() => requestAnimationFrame(tick), 1000 / FPS); // stops by itself while the tab is hidden
    if (still.matches) return;
    now += Math.min(t - last, 200); last = t; // no jump after coming back to the tab
    paint(now);
  }
  addEventListener('resize', () => { resize(); paint(now); });
  resize(); paint(0); requestAnimationFrame(tick);
})();
