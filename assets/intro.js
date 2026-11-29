// The way in, about five seconds, no words: everything on the shelves spirals in and becomes one gold coin with the ✱,
// a box draws itself and the coin drops in, trades tick across the top and each one drips its 1% into the box,
// then anything bursts out of it over the page. Once per visit; a click or a key ends it early.
(() => {
  const box = document.getElementById('intro'); if (!box || !window.ANY_INTRO) return;
  const cv = box.querySelector('canvas'), x = cv.getContext('2d'); let W = 0, H = 0, d = 1, t0 = 0, done = false, seen = false;
  const size = () => { d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); };
  size(); addEventListener('resize', size);
  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), out3 = t => 1 - Math.pow(1 - cl(t), 3), io3 = t => (t = cl(t)) < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const back = t => { t = cl(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  const R = (a, b) => a + Math.random() * (b - a);
  // every drawn thing, rendered once as a sprite
  const KEYS = ANYI.keys.filter(k => k !== 'box'), SP = {};
  for (const k of KEYS) SP[k] = ANYI.canvas(k, 88, k === 'note' ? { sym: '$' } : k === 'coin' ? { color: '#e3c06a' } : k === 'gold' ? {} : {});
  const sprite = (k, px, py, s, rot = 0, a = 1) => { if (a <= 0) return; x.save(); x.globalAlpha = a; x.translate(px, py); if (rot) x.rotate(rot); x.drawImage(SP[k], -s / 2, -s / 2, s, s); x.restore(); };
  const small = Math.min(innerWidth, innerHeight) < 600;
  const N = small ? 72 : 120;
  const swirl = Array.from({ length: N }, (_, i) => ({ k: KEYS[i % KEYS.length], a: R(0, Math.PI * 2), r: R(.62, 1.25), spin: R(2.2, 3.6), s: R(.2, .44), dl: R(0, .5), rot: R(-1, 1) }));
  const fly = Array.from({ length: small ? 46 : 70 }, (_, i) => ({ k: KEYS[(i * 7) % KEYS.length], a: -Math.PI / 2 + R(-1.25, 1.25), v: R(.9, 2.3), s: R(.22, .5), r: R(-.6, .6), vr: R(-5, 5), dl: R(0, .28) }));
  const candles = Array.from({ length: small ? 12 : 18 }, (_, i) => { const up = Math.random() < .62; return { up, o: R(.25, .75), b: R(.12, .38), w: R(.05, .16) }; });
  let lvl = .5; candles.forEach(c => { c.base = lvl; lvl = cl(lvl + (c.up ? 1 : -1) * c.b * .28, .15, .9); c.end = lvl; });
  function finish() { if (done) return; done = true; see(); box.classList.add('out'); setTimeout(() => box.remove(), 700); }
  function see() { if (seen) return; seen = true; box.classList.add('see'); document.documentElement.classList.remove('intro-on'); try { sessionStorage.setItem('any:intro', '1'); } catch (e) { }
    window.ANY_INTRO_DONE = true; dispatchEvent(new Event('any:intro')); }
  box.addEventListener('click', finish); addEventListener('keydown', finish, { once: true }); setTimeout(finish, 7500);
  function frame(T) {
    if (done) return; requestAnimationFrame(frame); if (!t0) t0 = T; const t = (T - t0) / 1000;
    x.clearRect(0, 0, W, H);
    const S = Math.min(W, H) * .2, cx = W / 2, cy = H * .48, big = Math.max(W, H) * .62;
    // ---------------------------------------------------------------- 1 · everything spirals in (0 → 1.7s)
    const vt = t / 1.7;
    if (t < 2.1) {
      x.save(); x.strokeStyle = 'rgba(242,241,236,.10)'; x.lineWidth = 1; x.setLineDash([2, 7]);
      for (let i = 0; i < 4; i++) { const rr = (S * (1.1 + i * .75)) * (1 - io3(vt) * .85); if (rr < 4) continue; x.lineDashOffset = -t * 30 * (i % 2 ? 1 : -1); x.beginPath(); x.ellipse(cx, cy, rr, rr * .62, 0, 0, Math.PI * 2); x.stroke(); }
      x.restore();
      let absorbed = 0;
      for (const p of swirl) { const u = cl((t - p.dl) / (1.7 - p.dl)); if (u >= 1) { absorbed++; continue; } if (u <= 0) continue;
        const e = io3(u), r = big * p.r * (1 - e), ang = p.a + p.spin * Math.pow(u, .8) + t * .35, px = cx + Math.cos(ang) * r, py = cy + Math.sin(ang) * r * .62, sz = S * p.s * (.3 + .7 * (1 - e));
        // a short trail behind each thing
        const ang2 = ang - .12, r2 = r * 1.04; x.strokeStyle = 'rgba(242,241,236,.07)'; x.lineWidth = Math.max(1, sz * .12); x.lineCap = 'round'; x.beginPath(); x.moveTo(cx + Math.cos(ang2) * r2, cy + Math.sin(ang2) * r2 * .62); x.lineTo(px, py); x.stroke();
        sprite(p.k, px, py, sz, p.rot + u * 4, cl(u * 5) * (u > .9 ? (1 - u) / .1 : 1)); }
      swirl.absorbed = absorbed;
    }
    // ---------------------------------------------------------------- 2 · they become one coin (1.2 → 2.3s), then it rises over the box
    const ct = cl((t - 1.2) / .75), lift = out3((t - 2.15) / .55), drop = cl((t - 2.95) / .42);
    const bx = cx, by = cy + S * .95;                      // the box's mouth sits here
    const P = (a, b, c) => [bx + (a - b) * .866 * S / 100, by + (a + b) * .5 * S / 100 - c * S / 100];
    const Wb = 100, Hb = 78;
    const mouth = P(Wb / 2, Wb / 2, Hb);
    let coinY = cy - S * .55 * lift, coinS = S * .78 * back(ct);
    if (drop > 0) { const f = drop * drop; coinY = (cy - S * .55) + (mouth[1] + S * .1 - (cy - S * .55)) * f; coinS = S * .78 * (1 - .35 * f); }
    // the shockwave when the coin is whole
    const sw = cl((t - 1.75) / .6); if (sw > 0 && sw < 1) { x.strokeStyle = `rgba(227,192,106,${(1 - sw) * .7})`; x.lineWidth = 2; x.beginPath(); x.ellipse(cx, cy, S * (.4 + sw * 2.6), S * (.4 + sw * 2.6) * .62, 0, 0, Math.PI * 2); x.stroke();
      x.strokeStyle = `rgba(242,241,236,${(1 - sw) * .5})`; x.lineWidth = 1.5; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + .2, r1 = S * (.55 + sw * 1.1), r2 = S * (.75 + sw * 1.6); x.beginPath(); x.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); x.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2); x.stroke(); } }
    // ---------------------------------------------------------------- 3 · the box draws itself (2.1 → 2.9s)
    const draw = cl((t - 2.1) / .6), fl = cl((t - 2.5) / .4), gone = cl((t - 4.55) / .35);
    const boxA = 1 - gone;
    const edges = [[P(0, Wb, Hb), P(Wb, Wb, Hb)], [P(Wb, Wb, Hb), P(Wb, 0, Hb)], [P(Wb, 0, Hb), P(0, 0, Hb)], [P(0, 0, Hb), P(0, Wb, Hb)], [P(0, Wb, Hb), P(0, Wb, 0)], [P(Wb, Wb, Hb), P(Wb, Wb, 0)], [P(Wb, 0, Hb), P(Wb, 0, 0)], [P(0, Wb, 0), P(Wb, Wb, 0)], [P(Wb, Wb, 0), P(Wb, 0, 0)]];
    const poly = (pts, fill) => { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); x.fillStyle = fill; x.fill(); };
    x.save(); x.globalAlpha = boxA; x.strokeStyle = '#f2f1ec'; x.lineWidth = Math.max(1.5, S * .018); x.lineJoin = 'round'; x.lineCap = 'round';
    if (draw > 0) {
      const fy = Hb + 34 * fl, fo = 16 * fl;
      if (fl > 0) for (const q of [[P(0, 0, Hb), P(0, Wb, Hb), P(-fo, Wb, fy), P(-fo, 0, fy)], [P(0, 0, Hb), P(Wb, 0, Hb), P(Wb, -fo, fy), P(0, -fo, fy)]]) { poly(q, '#0f1311'); x.stroke(); }
      if (draw > .3) poly([P(0, 0, Hb), P(Wb, 0, Hb), P(Wb, Wb, Hb), P(0, Wb, Hb)], '#070908');
    }
    x.restore();
    // ---------------------------------------------------------------- 4 · trades tick across the top, each drips its 1% into the box (3.2 → 4.4s)
    const tr0 = 3.2, band = Math.min(W * .8, S * 4.2), bL = cx - band / 2, bTop = cy - S * 2.05, bH = S * .95, n = candles.length, cw = band / n;
    let landed = 0;
    if (t > tr0 - .1 && boxA > 0) {
      x.save(); x.globalAlpha = boxA * cl((t - tr0 + .1) / .2); x.strokeStyle = 'rgba(242,241,236,.12)'; x.lineWidth = 1; x.beginPath(); x.moveTo(bL - 10, bTop + bH + 8); x.lineTo(bL + band + 10, bTop + bH + 8); x.stroke(); x.restore();
      candles.forEach((c, i) => { const ap = tr0 + i * .055; if (t < ap) return; const g = out3((t - ap) / .16), mx = bL + cw * (i + .5);
        const o = bTop + bH * (1 - c.base), e = bTop + bH * (1 - (c.base + (c.end - c.base) * g)), hi = Math.min(o, e) - bH * c.w * g, lo = Math.max(o, e) + bH * c.w * g, col = c.end >= c.base ? '#5ea86c' : '#e0594d';
        x.save(); x.globalAlpha = boxA; x.strokeStyle = 'rgba(242,241,236,.55)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(mx, hi); x.lineTo(mx, lo); x.stroke();
        x.fillStyle = col; x.fillRect(mx - cw * .3, Math.min(o, e), cw * .6, Math.max(2, Math.abs(e - o))); x.restore();
        // the 1%: a gold drop falling from the candle into the box
        const dt = (t - ap - .1) / .55; if (dt > 0) { if (dt >= 1) { landed++; return; } const sx = mx, sy = Math.min(o, e), ex = mouth[0] + (i - n / 2) * S * .02, ey = mouth[1] + S * .05, u = dt;
          const px = sx + (ex - sx) * u, py = sy + (ey - sy) * u * u - Math.sin(u * Math.PI) * S * .25;
          x.save(); x.globalAlpha = boxA; x.fillStyle = '#e3c06a'; x.beginPath(); x.arc(px, py, Math.max(2.5, S * .04), 0, Math.PI * 2); x.fill(); x.restore(); } });
    }
    // the pile inside the box: a gold coin per landed drip, stacking in the opening
    if (draw > .3 && boxA > 0) { x.save(); x.globalAlpha = boxA; x.beginPath(); [P(0, 0, Hb), P(Wb, 0, Hb), P(Wb, Wb, Hb), P(0, Wb, Hb)].forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); x.clip();
      for (let i = 0; i < landed; i++) { const col = i % 5, row = Math.floor(i / 5), px = mouth[0] + (col - 2) * S * .14 + (row % 2) * S * .07, py = mouth[1] + S * .18 - row * S * .06;
        x.fillStyle = '#a8862f'; x.beginPath(); x.ellipse(px, py + 2, S * .085, S * .042, 0, 0, Math.PI * 2); x.fill(); x.fillStyle = '#e3c06a'; x.beginPath(); x.ellipse(px, py, S * .085, S * .042, 0, 0, Math.PI * 2); x.fill(); }
      x.restore(); }
    // the coin, spinning while it forms, falling into the box
    if (ct > 0 && drop < 1 && boxA > 0) { const spin = drop > 0 ? 1 : Math.max(.14, Math.abs(Math.cos(t * 7.5 * (1 - ct)))); x.save(); x.globalAlpha = boxA * cl(ct * 3); x.translate(cx, coinY); x.scale(spin, 1);
      x.drawImage(SP.coin, -coinS / 2, -coinS / 2, coinS, coinS); x.restore(); }
    // the front walls over the pile, with the ✱ on the left face
    x.save(); x.globalAlpha = boxA; x.strokeStyle = '#f2f1ec'; x.lineWidth = Math.max(1.5, S * .018); x.lineJoin = 'round'; x.lineCap = 'round';
    if (draw >= .5) { poly([P(0, Wb, Hb), P(Wb, Wb, Hb), P(Wb, Wb, 0), P(0, Wb, 0)], '#0f1311'); poly([P(Wb, Wb, Hb), P(Wb, 0, Hb), P(Wb, 0, 0), P(Wb, Wb, 0)], '#0f1311'); }
    for (const [a, b] of edges.slice(0, Math.ceil(edges.length * draw))) { x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); }
    if (draw >= 1) { const c0 = P(Wb * .5, Wb, Hb * .45); x.save(); x.translate(...c0); x.transform(.866, .5, 0, 1, 0, 0); ANYI.star(x, 0, 0, S * .15, Math.max(1.5, S * .033), '#e3c06a'); x.restore(); }
    x.restore();
    // ---------------------------------------------------------------- 5 · anything bursts out over the page (4.35 → 5.6s)
    const bt = t - 4.35;
    if (bt > 0) { if (!seen) see();
      for (const p of fly) { const u = bt - p.dl; if (u <= 0) continue; const v = S * 5.2 * p.v, gy = S * 7.5;
        const px = mouth[0] + Math.cos(p.a) * v * u, py = mouth[1] + Math.sin(p.a) * v * u + .5 * gy * u * u;
        sprite(p.k, px, py, S * p.s * (1 + u * .5), p.r + p.vr * u, cl(u * 6) * (1 - cl((u - .75) / .45))); } }
    if (t > 5.75) finish();
  }
  requestAnimationFrame(frame);
})();
