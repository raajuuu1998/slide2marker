/* Slide2Marker point cloud. A 3D field of points that morphs between three
   forms, one per research area: tissue (computational pathology), a double
   helix (precision oncology) and a small molecule (AI drug discovery).
   Drawn with canvas 2D; no library. */
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

  function tissue(N, r) {
    const out = [], cells = [];
    for (let i = 0; i < 70; i++) {
      const a = r() * 6.283, d = Math.sqrt(r());
      cells.push([Math.cos(a) * d * 1.15, Math.sin(a) * d * 0.72, 0.05 + r() * 0.045]);
    }
    for (let i = 0; i < N; i++) {
      let x, y;
      if (r() < 0.72) {
        const c = cells[(r() * cells.length) | 0], a = r() * 6.283, rr = c[2] * (0.75 + r() * 0.35);
        x = c[0] + Math.cos(a) * rr; y = c[1] + Math.sin(a) * rr * 0.85;
      } else {
        const a = r() * 6.283, d = Math.sqrt(r());
        x = Math.cos(a) * d * 1.2; y = Math.sin(a) * d * 0.78;
      }
      const z = 0.12 * Math.sin(x * 2.4) * Math.cos(y * 3.1) + (r() - 0.5) * 0.04;
      out.push([x, y, z]);
    }
    return out;
  }
  function helix(N, r) {
    const out = [];
    for (let i = 0; i < N; i++) {
      const p = r();
      if (p < 0.78) {
        const t = -1.25 + r() * 2.5, ph = r() < 0.5 ? 0 : Math.PI, k = 4.2;
        const rad = 0.34 + (r() - 0.5) * 0.03;
        out.push([t, Math.cos(k * t + ph) * rad, Math.sin(k * t + ph) * rad]);
      } else {
        const step = Math.round((r() * 2.5 - 1.25) / 0.12) * 0.12, k = 4.2, f = r() * 2 - 1;
        out.push([step, Math.cos(k * step) * 0.34 * f, Math.sin(k * step) * 0.34 * f]);
      }
    }
    return out;
  }
  function molecule(N, r) {
    const A = [];
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; A.push([Math.cos(a) * 0.34 - 0.25, Math.sin(a) * 0.34, 0, 0.11]); }
    A.push([0.32, 0.0, 0.05, 0.12]); A.push([0.62, 0.22, -0.08, 0.1]); A.push([0.62, -0.26, 0.12, 0.13]);
    A.push([0.92, 0.12, 0.0, 0.1]); A.push([-0.79, 0.3, 0.1, 0.09]); A.push([-0.42, -0.62, -0.1, 0.1]);
    const B = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,6],[6,7],[6,8],[7,9],[2,10],[4,11]];
    const out = [];
    for (let i = 0; i < N; i++) {
      if (r() < 0.68) {
        const a = A[(r() * A.length) | 0], u = r() * 2 - 1, t = r() * 6.283, s = Math.sqrt(1 - u * u);
        out.push([a[0] + a[3] * s * Math.cos(t), a[1] + a[3] * s * Math.sin(t), a[2] + a[3] * u]);
      } else {
        const b = B[(r() * B.length) | 0], p = A[b[0]], q = A[b[1]], f = r();
        out.push([p[0] + (q[0] - p[0]) * f + (r() - .5) * .02, p[1] + (q[1] - p[1]) * f + (r() - .5) * .02, p[2] + (q[2] - p[2]) * f + (r() - .5) * .02]);
      }
    }
    return out;
  }
  const COLS = { dark: [[255, 138, 178], [168, 140, 255], [104, 214, 230]], light: [[196, 46, 104], [92, 64, 214], [20, 140, 160]] };

  function run(cv) {
    const ctx = cv.getContext('2d'), r = rng(+cv.dataset.seed || 9);
    const N = +cv.dataset.n || 1700, fixed = cv.dataset.shape;
    const shapes = [tissue(N, r), helix(N, r), molecule(N, r)];
    const theme = cv.dataset.theme === 'light' ? COLS.light : COLS.dark;
    let cur = fixed != null ? +fixed : 0;
    const P = shapes[cur].map(p => p.slice());
    let col = theme[cur].slice();
    let W = 0, H = 0, dpr = 1, clock = 0, rotY = 0.35, rotX = -0.32, mx = 0, my = 0, tmx = 0, tmy = 0, last = 0, visible = true, raf = 0, since = 0;
    const labels = document.querySelectorAll('[data-cloud-label]');
    const btns = document.querySelectorAll('[data-cloud-go]');
    function size() {
      const b = cv.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2);
      W = b.width; H = b.height; cv.width = Math.max(1, W * dpr | 0); cv.height = Math.max(1, H * dpr | 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function setShape(i) {
      cur = i; since = 0;
      if (fixed == null) {
        labels.forEach(l => l.textContent = l.dataset['cloudLabel'].split('|')[i]);
        btns.forEach(b => b.setAttribute('aria-pressed', +b.dataset.cloudGo === i));
      }
    }
    btns.forEach(b => b.addEventListener('click', () => { if (fixed == null) setShape(+b.dataset.cloudGo); if (reduce) draw(0); }));
    function draw(dt) {
      const T = shapes[cur], k = reduce ? 1 : Math.min(1, dt * 2.2);
      for (let i = 0; i < N; i++) { const p = P[i], t = T[i]; p[0] += (t[0] - p[0]) * k; p[1] += (t[1] - p[1]) * k; p[2] += (t[2] - p[2]) * k; }
      const tc = theme[cur]; for (let j = 0; j < 3; j++) col[j] += (tc[j] - col[j]) * Math.min(1, dt * 2);
      mx += (tmx - mx) * Math.min(1, dt * 3); my += (tmy - my) * Math.min(1, dt * 3);
      const ry = rotY + mx * 0.5, rx = rotX + my * 0.3, cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
      const sc = Math.min(W * (fixed != null ? 0.31 : (W < 600 ? 0.4 : 0.37)), H * (fixed != null ? 0.5 : 0.56)), f = 3.2;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = cv.dataset.theme === 'light' ? 'source-over' : 'lighter';
      const c = `${col[0] | 0},${col[1] | 0},${col[2] | 0}`;
      for (let i = 0; i < N; i++) {
        const p = P[i];
        let x = p[0] * cy + p[2] * sy, z = -p[0] * sy + p[2] * cy, y = p[1] * cx - z * sx; z = p[1] * sx + z * cx;
        const s = f / (f + z), px = W / 2 + x * sc * s, py = H / 2 + y * sc * s;
        const a = Math.max(0.18, Math.min(1, 0.72 - z * 0.8));
        ctx.fillStyle = `rgba(${c},${a.toFixed(2)})`;
        const rr = (N > 2000 ? 1.25 : 1.1) * s * (W < 600 ? 0.9 : 1);
        ctx.fillRect(px - rr, py - rr, rr * 2, rr * 2);
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    function loop(ts) {
      const dt = Math.min(0.05, (ts - last) / 1000 || 0.016); last = ts;
      clock += dt; rotY = 0.42 * Math.sin(clock * 0.28) + 0.15; rotX = -0.32 + 0.12 * Math.sin(clock * 0.19); since += dt;
      if (fixed == null && since > 6.5) setShape((cur + 1) % 3);
      draw(dt);
      raf = visible ? requestAnimationFrame(loop) : 0;
    }
    size(); draw(1);
    new ResizeObserver(() => { size(); draw(1); }).observe(cv);
    if (!reduce) {
      const host = cv.closest('section') || cv;
      host.addEventListener('pointermove', e => { const b = host.getBoundingClientRect(); tmx = (e.clientX - b.left) / b.width - 0.5; tmy = (e.clientY - b.top) / b.height - 0.5; });
      host.addEventListener('pointerleave', () => { tmx = 0; tmy = 0; });
      new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }).observe(cv);
    }
    setShape(cur);
  }
  document.querySelectorAll('canvas.cloud').forEach(run);

  /* reveal on scroll: content is visible without JS; JS adds the motion */
  if (!reduce && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('rv-on');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.rv').forEach(el => io.observe(el));
    setTimeout(() => document.querySelectorAll('.rv').forEach(el => el.classList.add('in')), 3000);
  }
})();
