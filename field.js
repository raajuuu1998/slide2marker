/* Slide2Marker halftone dot field. Draws an abstract grid of dots whose size
   follows a smooth noise field. Modes: hero (animated, right-weighted),
   soft (quiet background), slide (tissue-like blob with an attention region). */
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
  function noise(seed) {
    const r = rng(seed), N = 256, p = new Float32Array(N * N);
    for (let i = 0; i < p.length; i++) p[i] = r();
    const sm = t => t * t * (3 - 2 * t);
    const v = (x, y) => p[((y & 255) * N) + (x & 255)];
    return (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y), xf = sm(x - xi), yf = sm(y - yi);
      const a = v(xi, yi), b = v(xi + 1, yi), c = v(xi, yi + 1), d = v(xi + 1, yi + 1);
      return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
    };
  }
  const mix = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * t));
  const VIO = [59, 37, 168], PINK = [255, 92, 138], LIL = [196, 186, 240], HAE = [86, 60, 160], EOS = [236, 150, 186];

  function setup(cv) {
    const mode = cv.dataset.mode || 'soft', seed = +cv.dataset.seed || 1;
    const n1 = noise(seed * 97 + 13), n2 = noise(seed * 31 + 7);
    const dark = !!cv.closest('.dark');
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, t = 0, raf = 0, visible = true;

    function size() {
      const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      cv.width = Math.max(1, Math.round(W * dpr)); cv.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      const gap = mode === 'slide' ? Math.max(6, W / 50) : mode === 'hero' ? (W < 700 ? 15 : 19) : 22;
      const cols = Math.ceil(W / gap) + 1, rows = Math.ceil(H / gap) + 1;
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const x = i * gap + (j % 2 ? gap / 2 : 0), y = j * gap;
          const u = x / W, v = y / H;
          let a = n1(x / 160 + t * 0.05, y / 160 - t * 0.03) * 0.7 + n2(x / 60, y / 60 + t * 0.04) * 0.3;
          let r, col, alpha = 1;
          if (mode === 'hero') {
            const w = W < 700 ? Math.max(0, (v - 0.78) / 0.22) * Math.min(1, 0.3 + u) : Math.min(1, Math.max(0, (u - 0.52) / 0.33));
            const s = Math.pow(Math.max(0, a - 0.22) / 0.78, 1.3) * w;
            r = s * gap * 0.46; col = mix(VIO, PINK, Math.min(1, Math.max(0, (a - 0.45) * 2.2)));
            alpha = 0.92;
          } else if (mode === 'slide') {
            const dx = (x - W * 0.5) / (W * 0.47), dy = (y - H * 0.5) / Math.min(H * 0.44, W * 0.62);
            const edge = 1 - Math.sqrt(dx * dx + dy * dy) + (n2(x / 40, y / 40) - 0.5) * 0.55;
            if (edge <= 0) continue;
            const hot = Math.exp(-(((x - W * 0.6) / (W * 0.16)) ** 2 + ((y - H * 0.42) / (W * 0.2)) ** 2));
            const tissue = Math.min(1, edge * 3);
            r = gap * (0.18 + 0.3 * a) * tissue;
            const base = mix(EOS, HAE, Math.min(1, a * 1.3)); col = mix(base, PINK, Math.min(1, Math.max(0, (hot - 0.12) / 0.6)));
            alpha = 0.55 + 0.45 * Math.max(hot, a);
          } else {
            const s = Math.pow(Math.max(0, a - 0.35) / 0.65, 1.5);
            r = s * gap * 0.32;
            col = dark ? [255, 255, 255] : LIL; alpha = dark ? 0.16 : 0.55;
          }
          if (r < 0.35) continue;
          ctx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${alpha})`;
          ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
        }
      }
    }
    function loop() { t += 0.016; draw(); raf = visible ? requestAnimationFrame(loop) : 0; }
    size(); draw();
    const ro = new ResizeObserver(() => { size(); draw(); }); ro.observe(cv);
    if (mode === 'hero' && !reduce) {
      const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); });
      io.observe(cv);
    }
  }
  document.querySelectorAll('canvas.field').forEach(setup);
})();
