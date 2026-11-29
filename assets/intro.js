// The way in, about five and a half seconds, no words. The shelves of everything scroll past; everything is pulled
// into one point and becomes the gold ✱ coin; the ANY box rises and the coin drops in; trades tick above it and each
// one drips its 1% inside; then the camera settles on the box in the hero and the page fades up around it.
// Once per visit. A click or a key jumps straight to the hand-off.
(() => {
  const box = document.getElementById('intro'); if (!box || !window.ANY_INTRO) return;
  const cv = box.querySelector('canvas'), x = cv.getContext('2d'), root = document.documentElement;
  let W = 0, H = 0, d = 1, t0 = 0, jump = 0, handed = false, done = false, tgt = null;
  const size = () => { d = Math.min(1.5, devicePixelRatio || 1); W = root.clientWidth || innerWidth; H = root.clientHeight || innerHeight; cv.width = Math.round(W * d); cv.height = Math.round(H * d); rows.length = 0; };
  const rows = []; size(); addEventListener('resize', size);
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, u) => a + (b - a) * u;
  const oC = u => 1 - Math.pow(1 - cl(u), 3), iC = u => Math.pow(cl(u), 3), ioC = u => { u = cl(u); return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  const oB = u => { u = cl(u); const c = 1.6; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
  const rnd = (i, s = 1) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
  // every drawn thing, rendered once
  const KEYS = ANYI.keys.filter(k => k !== 'box'), SP = {};
  for (const k of KEYS) SP[k] = ANYI.canvas(k, 96, k === 'note' ? { sym: '$' } : k === 'coin' ? { color: '#e3c06a' } : {});
  const COIN = ANYI.canvas('coin', 200, { color: '#e3c06a' });
  const spr = (img, px, py, s, r = 0, a = 1) => { if (a <= .01 || s < 1) return; x.globalAlpha = a; const c = Math.cos(r) * d, sn = Math.sin(r) * d; x.setTransform(c, sn, -sn, c, px * d, py * d); x.drawImage(img, -s / 2, -s / 2, s, s); };
  const reset = (a = 1) => { x.setTransform(d, 0, 0, d, 0, 0); x.globalAlpha = a; };
  // the shelves: rows of things sliding past, alternate rows the other way
  function build() { const gap = Math.max(64, Math.min(96, H / 8)), n = Math.ceil(H / gap) + 1, sp = gap * 1.45;
    for (let r = 0; r < n; r++) { const items = [], count = Math.ceil(W / sp) + 3;
      for (let i = 0; i < count; i++) items.push({ k: KEYS[(r * 13 + i * 7) % KEYS.length], s: gap * (.46 + .16 * rnd(r * 61 + i)), rot: (rnd(r * 61 + i, 2) - .5) * .5, ts: 0, p0: null });
      rows.push({ y: (r + .5) * gap, v: (30 + 26 * (r % 3)) * (r % 2 ? -1 : 1), sp, off: rnd(r, 3) * sp, items }); } }
  const rowX = (row, i, t) => { const L = row.items.length * row.sp; let p = (i * row.sp + row.off + row.v * t) % L; if (p < 0) p += L; return p - row.sp; };
  // the ANY box, exactly as the hero draws it: sage flaps, a dark mouth, cream and sage walls, the ✱ on the front
  const K = .866, B = 26, HB = 21;
  const geo = (ox, oy, S, sq = 1) => { const hb = HB * sq, bw = B * (1 + (1 - sq) * .6); return { S, hb, bw, P: (a, b, c) => [ox + (a - b) * K * S * bw / B, oy + (a + b) * .5 * S * bw / B - c * S * sq] }; };
  const poly = (pts, fill) => { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fillStyle = fill; x.fill(); x.stroke(); };
  function boxBack(g, f) { const { P } = g; x.strokeStyle = '#0f1311'; x.lineWidth = 2; x.lineJoin = 'round';
    if (f > .02) { poly([P(0, 0, HB), P(0, B, HB), P(-4 * f, B, HB + 10 * f), P(-4 * f, 0, HB + 10 * f)], '#8fa595'); poly([P(0, 0, HB), P(B, 0, HB), P(B, -4 * f, HB + 10 * f), P(0, -4 * f, HB + 10 * f)], '#b9cbbd'); }
    poly([P(0, 0, HB), P(B, 0, HB), P(B, B, HB), P(0, B, HB)], '#070908'); }
  function boxFront(g, f) { const { P, S } = g; x.strokeStyle = '#0f1311'; x.lineWidth = 2;
    poly([P(0, B, HB), P(B, B, HB), P(B, B, 0), P(0, B, 0)], '#f2f1ec'); poly([P(B, B, HB), P(B, 0, HB), P(B, 0, 0), P(B, B, 0)], '#a9bfae');
    if (f > .02) { poly([P(0, B, HB), P(B, B, HB), P(B, B + 6 * f, HB + 1), P(0, B + 6 * f, HB + 1)], '#dcdad1'); poly([P(B, 0, HB), P(B, B, HB), P(B + 6 * f, B, HB + 1), P(B + 6 * f, 0, HB + 1)], '#8fa595'); }
    const s0 = P(B * .5, B, HB * .45); x.save(); x.translate(s0[0], s0[1]); x.transform(K, .5, 0, 1, 0, 0); ANYI.star(x, 0, 0, S * 4, Math.max(2, S * .5), '#0f1311'); x.restore(); }
  // where the hero draws its box (the camera ends there)
  function heroGeo() { const c = document.getElementById('heroCv'); if (!c) return null; const r = c.getBoundingClientRect(); if (!r.width || !r.height) return null;
    return { ox: r.left + r.width * .5, oy: r.top + r.height * .52, S: Math.min(r.width * .9, r.height * .95) / 100 }; }
  // the hand-off: the page wakes up under the fading ground
  function handoff() { if (handed) return; handed = true;
    const sc = document.getElementById('scene'); if (sc) { sc.style.transition = 'none'; sc.classList.add('vis'); }
    const hc = document.getElementById('heroCv'); if (hc) hc.style.opacity = '0';
    root.classList.remove('intro-on'); box.classList.add('see'); size(); tgt = heroGeo(); try { sessionStorage.setItem('any:intro', '1'); } catch (e) { }
    window.ANY_INTRO_DONE = true; dispatchEvent(new Event('any:intro')); }
  function finish() { if (done) return; done = true; handoff(); box.classList.add('out'); setTimeout(() => box.remove(), 650); }
  const skip = () => { if (!t0 || handed) return finish(); jump = Math.max(jump, 4.45 - (performance.now() - t0) / 1000); };
  box.addEventListener('click', skip); addEventListener('keydown', skip, { once: true }); setTimeout(finish, 8500);
  const fly = [], DROPS = 15;
  function frame(T) {
    if (done) return; requestAnimationFrame(frame); if (!t0) { t0 = T; box.style.background = 'transparent'; }
    const t = (T - t0) / 1000 + jump; if (!rows.length) build();
    reset(); x.clearRect(0, 0, W, H);
    // the ground, fading away at the hand-off
    const bgA = 1 - ioC((t - 4.5) / .8); if (bgA > 0) { reset(bgA); x.fillStyle = '#0f1311'; x.fillRect(0, 0, W, H); }
    const cx = W / 2, cy = H * .47, Si = Math.min(W * .9, H) * .0088;
    // ------------------------------------------------ 1 · the shelves scroll past, then everything is pulled into the middle
    if (t < 2.4) {
      const lineA = .1 * cl(t / .4) * (1 - cl((t - 1.1) / .5)); if (lineA > 0) { reset(lineA); x.strokeStyle = '#f2f1ec'; x.lineWidth = 1; x.beginPath(); for (const r of rows) { x.moveTo(0, r.y + r.sp * .36); x.lineTo(W, r.y + r.sp * .36); } x.stroke(); }
      const maxD = Math.hypot(W, H) / 2; let last = null, lastAt = -1;
      rows.forEach((row, ri) => { const fade = cl((t - ri * .04) / .35);
        row.items.forEach((it, i) => {
          if (!it.p0) { const px = rowX(row, i, 1.15), dist = Math.hypot(px - cx, row.y - cy) / maxD; it.ts = 1.15 + dist * .3; }
          let px, py, s = it.s, a = fade, r = it.rot;
          if (t < it.ts) { px = rowX(row, i, t); py = row.y; }
          else { if (!it.p0) it.p0 = [rowX(row, i, it.ts), row.y]; const u = cl((t - it.ts) / .62); if (u >= 1) { if (it.ts > lastAt) { lastAt = it.ts; last = it; } return; }
            const e = iC(u), ang = u * 1.5, dx = it.p0[0] - cx, dy = it.p0[1] - cy, c = Math.cos(ang), sn = Math.sin(ang);
            px = cx + (dx * c - dy * sn) * (1 - e); py = cy + (dx * sn + dy * c) * (1 - e); s = it.s * (1 - .6 * e); a = fade * (u > .82 ? (1 - u) / .18 : 1); r = it.rot + u * 3; }
          if (px < -80 || px > W + 80) return; spr(SP[it.k], px, py, s, r, a); }); });
      // the middle flickers through everything that arrives, then settles into the coin
      const cS = Si * 13, form = cl((t - 2.0) / .45);
      if (last && form < 1) { const pulse = 1 - cl((t - (lastAt + .62)) / .16); spr(SP[last.k], cx, cy, cS * (.62 + .1 * pulse), 0, 1 - form); }
    }
    // ------------------------------------------------ 2 · the coin
    const form = cl((t - 2.0) / .5), coinIn = oB(form);
    const ring = cl((t - 2.12) / .7); if (ring > 0 && ring < 1) { reset((1 - ring) * .65); x.strokeStyle = '#e3c06a'; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, Si * (7 + ring * 30), 0, Math.PI * 2); x.stroke();
      reset((1 - ring) * .35); x.lineWidth = 1; x.beginPath(); x.arc(cx, cy, Si * (7 + ring * 18), 0, Math.PI * 2); x.stroke(); }
    // ------------------------------------------------ 3 · the box rises, the coin drops in
    const rise = oB((t - 2.3) / .8), flap = oB((t - 2.65) / .55), boxY0 = H * .58 + Si * 4;
    const hoverY = boxY0 - Si * (HB + 18);
    const landAt = 3.4, bump = cl((t - landAt) / .42), sqLand = 1 - .085 * Math.sin(bump * Math.PI) * (1 - bump);
    let landed = 0; const dropT = i => 3.55 + i * .065 + .5;     // when drop i lands
    for (let i = 0; i < DROPS; i++) if (t >= dropT(i)) landed++;
    const lastDrop = (() => { let m = -9; for (let i = 0; i < DROPS; i++) if (t >= dropT(i)) m = dropT(i); return m; })(), sqDrop = 1 - .03 * Math.max(0, 1 - (t - lastDrop) / .18);
    // the camera: centred, then onto the hero's box
    const hv = handed && tgt ? ioC((t - 4.45) / .85) : 0;
    const ox = lerp(cx, tgt ? tgt.ox : cx, hv), oy = lerp(boxY0 + (1 - rise) * (H * .6), tgt ? tgt.oy : boxY0, hv), S = lerp(Si, tgt ? tgt.S : Si, hv);
    const g = geo(ox, oy, S, sqLand * sqDrop), mouth = g.P(B / 2, B / 2, HB), boxA = t < 5.36 ? 1 : 0;
    if (t >= 5.3 && !frame.shown) { frame.shown = true; const hc = document.getElementById('heroCv'); if (hc) hc.style.opacity = ''; }   // the hero's identical box takes over under ours
    if (t >= 2.3 && boxA > 0) { reset(boxA); boxBack(g, flap); }
    // the coin: centre → hovering over the box → falling into the mouth
    if (form > 0) { const hov = ioC((t - 2.45) / .6), fall = cl((t - (landAt - .34)) / .34);
      if (fall < 1) { let y = lerp(cy, hoverY, hov), s = Si * 13 * (.4 + .6 * coinIn); if (fall > 0) { y = lerp(hoverY, mouth[1] + S * 5, fall * fall); s *= 1 - .25 * fall; }
        const spin = form < 1 ? Math.max(.2, Math.abs(Math.cos((1 - form) * 9))) : 1; reset(); x.globalAlpha = boxA; const c = d; x.setTransform(c * spin, 0, 0, c, cx * d, y * d); x.drawImage(COIN, -s / 2, -s / 2, s, s); } }
    // the 1% drips, falling into the mouth (drawn before the front walls so the box swallows them)
    const bandW = Math.min(W * .84, S * 74), bandL = ox - bandW / 2, bandTop = hoverY - Si * 8, bandH = Si * 15, ca = 1 - cl((t - 4.45) / .3);
    const cw = bandW / DROPS;
    if (t > 3.5 && boxA > 0) for (let i = 0; i < DROPS; i++) { const ap = 3.55 + i * .065, u = (t - ap - .05) / .45; if (u <= 0 || u >= 1) continue;
      const sx = bandL + cw * (i + .5), sy = bandTop + bandH * .5, ex = mouth[0] + (i - DROPS / 2) * S * .5, ey = mouth[1] + S * 2;
      const px = lerp(sx, ex, u), py = lerp(sy, ey, u * u) - Math.sin(u * Math.PI) * S * 4; reset(boxA); x.fillStyle = '#e3c06a'; x.beginPath(); x.arc(px, py, Math.max(2.5, S * .55), 0, Math.PI * 2); x.fill(); }
    // the pile rising inside the mouth as the drips land
    const pileK = ['egg', 'gold', 'banana', 'chart', 'coffee'], ph = cl(landed / DROPS) * (1 - cl((t - 4.5) / .2));
    if (ph > 0 && boxA > 0) pileK.forEach((k, i) => { const off = (i - 2) * S * 4.2; spr(SP[k], mouth[0] + off, mouth[1] + S * 6 - ph * S * (7 + (i % 2) * 2.5), S * 8.5, (i - 2) * .18, boxA); });
    if (t >= 2.3 && boxA > 0) { reset(boxA); boxFront(g, flap); }
    // the trades, a chart ticking up above the box
    if (t > 3.45 && ca > 0) { for (let i = 0; i < DROPS; i++) { const ap = 3.55 + i * .065, gr = oC((t - ap) / .22); if (gr <= 0) continue; const h0 = rnd(i, 7), up = rnd(i, 9) > .35, mx = bandL + cw * (i + .5);
        const base = bandTop + bandH * (.75 - i / DROPS * .45), len = bandH * (.12 + h0 * .25) * gr, top = up ? base - len : base, wick = bandH * .08 * gr;
        reset(ca); x.strokeStyle = 'rgba(242,241,236,.6)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(mx, top - wick); x.lineTo(mx, top + len + wick); x.stroke();
        x.fillStyle = up ? '#5fd38d' : '#ef6f6f'; x.fillRect(mx - cw * .28, top, cw * .56, Math.max(2, len)); } }
    // ------------------------------------------------ 4 · the hand-off: anything bursts out over the page
    if (t >= 4.45) { handoff(); if (!fly.length) { for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + (rnd(i, 4) - .5) * 1.8, v = S * (46 + rnd(i, 5) * 26);
          fly.push({ k: KEYS[(i * 7 + 3) % KEYS.length], x: mouth[0], y: mouth[1] - S * 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 1.2, vr: (rnd(i, 6) - .5) * 6, s: S * (6.5 + rnd(i, 8) * 3), t: t + i * .03 }); } }
      for (const f of fly) { const u = t - f.t; if (u <= 0) continue; spr(SP[f.k], f.x + f.vx * u, f.y + f.vy * u + S * 31 * u * u, f.s, f.vr * u, cl(u * 8) * (1 - cl((u - .55) / .3))); } }
    reset();
    if (t > 5.6) finish();
  }
  requestAnimationFrame(frame);
})();
