// The way in, about four and a half seconds. The shelves of everything scroll past; everything is pulled into one
// point; it opens again as a ring of things turning around one line: Pair anything to anything. Then the page rises
// in behind it. Once per visit. A click or a key jumps straight to the end.
(() => {
  const box = document.getElementById('intro'); if (!box || !window.ANY_INTRO) return;
  const cv = box.querySelector('canvas'), x = cv.getContext('2d'), root = document.documentElement;
  let W = 0, H = 0, d = 1, t0 = 0, jump = 0, handed = false, done = false;
  const rows = [];
  const size = () => { d = Math.min(1.5, devicePixelRatio || 1); W = root.clientWidth || innerWidth; H = root.clientHeight || innerHeight; cv.width = Math.round(W * d); cv.height = Math.round(H * d); rows.length = 0; };
  size(); addEventListener('resize', size);
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const oC = u => 1 - Math.pow(1 - cl(u), 3), iC = u => Math.pow(cl(u), 3), ioC = u => { u = cl(u); return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  const oB = u => { u = cl(u); const c = 1.5; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
  const rnd = (i, s = 1) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
  // every drawn thing, rendered once; and the real ones (coins, shares, currencies) as their own logos and flags,
  // rendered round as each one arrives. A coin or a currency is never a drawn stand-in.
  const KEYS = ANYI.keys.filter(k => k !== 'box' && k !== 'coin'), SP = {};
  for (const k of KEYS) SP[k] = ANYI.canvas(k, 96);
  const RL = ANYI.REAL.map(() => ({ c: null, at: 0 })), round = (i, im) => { const n = 160, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), r = n * .36;
    g.beginPath(); g.arc(n / 2, n / 2, r, 0, Math.PI * 2); g.save(); g.clip(); g.drawImage(im, n / 2 - r, n / 2 - r, r * 2, r * 2); g.restore(); g.lineWidth = n * .028; g.strokeStyle = 'rgba(15,19,17,.55)'; g.stroke(); RL[i].c = c; RL[i].at = RL[i].at || performance.now(); };
  // a sharper logo that arrives later replaces the small one in place, without fading in again
  const grab = () => ANYI.REAL.forEach((t, i) => { const u = t.logo; if (!u || RL[i].src === u) return; RL[i].src = u; const im = new Image(); im.referrerPolicy = 'no-referrer'; im.onload = () => { if (RL[i].src === u) round(i, im); }; im.src = u; });
  grab(); ANYI.warm().then(grab);
  // an item is a drawn key (k) or a real thing (q); a real one fades in once its logo is here, and is skipped until then
  const pic = it => it.q == null ? SP[it.k] : RL[it.q].c, seen = it => it.q == null ? 1 : RL[it.q].c ? cl((performance.now() - RL[it.q].at) / 260) : 0;
  const spr = (img, px, py, s, r = 0, a = 1) => { if (!img || a <= .01 || s < 1) return; x.globalAlpha = a; const c = Math.cos(r) * d, sn = Math.sin(r) * d; x.setTransform(c, sn, -sn, c, px * d, py * d); x.drawImage(img, -s / 2, -s / 2, s, s); };
  const NR = ANYI.REAL.length;
  const reset = (a = 1) => { x.setTransform(d, 0, 0, d, 0, 0); x.globalAlpha = a; };
  if (document.fonts && document.fonts.load) document.fonts.load('600 80px SG').catch(() => { });
  // the shelves: rows of things sliding past, alternate rows the other way
  function build() { const gap = Math.max(64, Math.min(96, H / 8)), n = Math.ceil(H / gap) + 1, sp = gap * 1.45;
    for (let r = 0; r < n; r++) { const items = [], count = Math.ceil(W / sp) + 3;
      for (let i = 0; i < count; i++) { const q = (r * 13 + i * 7) % 3 === 0 ? (r * 5 + i * 3) % NR : null; items.push({ k: q == null ? KEYS[(r * 13 + i * 7) % KEYS.length] : null, q, s: gap * (.46 + .16 * rnd(r * 61 + i)), rot: (rnd(r * 61 + i, 2) - .5) * .5, ts: 0, p0: null }); }
      rows.push({ y: (r + .5) * gap, v: (30 + 26 * (r % 3)) * (r % 2 ? -1 : 1), sp, off: rnd(r, 3) * sp, items }); } }
  const rowX = (row, i, t) => { const L = row.items.length * row.sp; let p = (i * row.sp + row.off + row.v * t) % L; if (p < 0) p += L; return p - row.sp; };
  // the ring of things that turns around the line
  const RING = Array.from({ length: 26 }, (_, i) => ({ k: i % 2 ? KEYS[(i * 5 + 2) % KEYS.length] : null, q: i % 2 ? null : ((i >> 1) * 5) % NR, a: i / 26 * Math.PI * 2, s: .8 + rnd(i, 4) * .45, dl: rnd(i, 5) * .18 }));
  const WORDS = [['Pair', 0, 0], ['anything', 0, 1], ['to', 1, 0], ['anything.', 1, 1]];   // word, line, gold
  const END = 3.75;   // when the page starts to rise in
  function handoff() { if (handed) return; handed = true; root.classList.remove('intro-on'); box.classList.add('see'); try { sessionStorage.setItem('any:intro', '1'); } catch (e) { }
    window.ANY_INTRO_DONE = true; dispatchEvent(new Event('any:intro')); }
  function finish() { if (done) return; done = true; handoff(); box.classList.add('out'); setTimeout(() => box.remove(), 650); }
  const skip = () => { if (!t0 || handed) return finish(); jump = Math.max(jump, END - (performance.now() - t0) / 1000); };
  box.addEventListener('click', skip); addEventListener('keydown', skip, { once: true }); setTimeout(finish, 7500);
  function frame(T) {
    if (done) return; requestAnimationFrame(frame); if (!t0) { t0 = T; box.style.background = 'transparent'; }
    const t = (T - t0) / 1000 + jump; if (!rows.length) build();
    reset(); x.clearRect(0, 0, W, H);
    const bgA = 1 - ioC((t - END - .22) / .7); if (bgA > 0) { reset(bgA); x.fillStyle = '#0f1311'; x.fillRect(0, 0, W, H); }
    const cx = W / 2, cy = H * .5;
    // ------------------------------------------------ 1 · the shelves scroll past, then everything is pulled into the middle
    if (t < 2.4) {
      const lineA = .1 * cl(t / .4) * (1 - cl((t - 1.1) / .5)); if (lineA > 0) { reset(lineA); x.strokeStyle = '#f2f1ec'; x.lineWidth = 1; x.beginPath(); for (const r of rows) { x.moveTo(0, r.y + r.sp * .36); x.lineTo(W, r.y + r.sp * .36); } x.stroke(); }
      const maxD = Math.hypot(W, H) / 2;
      rows.forEach((row, ri) => { const fade = cl((t - ri * .04) / .35);
        row.items.forEach((it, i) => {
          if (!it.p0) { const px = rowX(row, i, 1.15), dist = Math.hypot(px - cx, row.y - cy) / maxD; it.ts = 1.15 + dist * .3; }
          let px, py, s = it.s, a = fade, r = it.rot;
          if (t < it.ts) { px = rowX(row, i, t); py = row.y; }
          else { if (!it.p0) it.p0 = [rowX(row, i, it.ts), row.y]; const u = cl((t - it.ts) / .62); if (u >= 1) return;
            const e = iC(u), ang = u * 1.5, dx = it.p0[0] - cx, dy = it.p0[1] - cy, c = Math.cos(ang), sn = Math.sin(ang);
            px = cx + (dx * c - dy * sn) * (1 - e); py = cy + (dx * sn + dy * c) * (1 - e); s = it.s * (1 - .65 * e); a = fade * (u > .8 ? (1 - u) / .2 : 1); r = it.rot + u * 3; }
          if (px < -80 || px > W + 80) return; spr(pic(it), px, py, s, r, a * seen(it)); }); });
      // a bright point where it all goes
      const pt = cl((t - 1.5) / .5) * (1 - cl((t - 2.1) / .2)); if (pt > 0) { reset(pt); x.fillStyle = '#e3c06a'; x.beginPath(); x.arc(cx, cy, 3 + 5 * pt, 0, Math.PI * 2); x.fill(); }
    }
    // ------------------------------------------------ 2 · the line, with everything turning around it
    if (t >= 2.05) {
      const fs = Math.max(30, Math.min(W * .105, H * .15, 136)), lh = fs * 1.02, font = `600 ${fs}px SG, IN, ui-sans-serif, sans-serif`;
      reset(); x.font = font; const sw = x.measureText(' ').width, lines = [[], []]; WORDS.forEach(([w, li, g], k) => lines[li].push({ w, g, k, wd: x.measureText(w).width }));
      const lw = lines.map(L => L.reduce((s, o) => s + o.wd, 0) + sw * (L.length - 1)), tw = Math.max(...lw), th = lh * 2;
      const out = ioC((t - END) / .42);
      // the ring: things burst out of the point onto an ellipse around the line, turning slowly; at the end they fly off
      const rx = Math.min(W * .47, tw * .62 + fs * .9), ry = Math.min(H * .42, th * .62 + fs * .6), spin = t * .32;
      const ring = RING.map(o => { const u = oB((t - 2.05 - o.dl) / .75), a = o.a + spin, f = 1 + out * 1.6, z = Math.sin(a);
        return { x: cx + Math.cos(a) * rx * u * f, y: cy + z * ry * u * f, z, s: fs * .44 * o.s * (.78 + .22 * (z + 1) / 2) * cl(u * 1.4), a: cl((t - 2.05 - o.dl) * 5) * (1 - out) * (.55 + .45 * (z + 1) / 2) }; });
      ring.forEach((p, i) => { if (p.z < 0) spr(pic(RING[i]), p.x, p.y, p.s, Math.sin(t * 1.3 + i) * .25, p.a * seen(RING[i])); });
      // the words rise in one by one, then lift away
      reset(); x.font = font; x.textBaseline = 'alphabetic'; x.textAlign = 'left';
      lines.forEach((L, li) => { let px = cx - lw[li] / 2; const base = cy - th / 2 + lh * (li + .8);
        L.forEach(o => { const u = oC((t - 2.25 - o.k * .11) / .55), lift = out * fs * .35, a = u * (1 - out);
          if (a > .01) { x.save(); x.globalAlpha = a; x.beginPath(); x.rect(px - fs * .1, base - lh * .95 - lift, o.wd + fs * .2, lh * 1.25); x.clip(); x.fillStyle = o.g ? '#e3c06a' : '#f2f1ec'; x.fillText(o.w, px, base + (1 - u) * lh * .55 - lift); x.restore(); }
          px += o.wd + sw; }); });
      reset(); ring.forEach((p, i) => { if (p.z >= 0) spr(pic(RING[i]), p.x, p.y, p.s, Math.sin(t * 1.3 + i) * .25, p.a * seen(RING[i])); });
    }
    reset();
    if (t >= END + .18) handoff();
    if (t > END + 1) finish();
  }
  requestAnimationFrame(frame);
})();
