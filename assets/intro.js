// The way in: a box draws itself in cream line, a gold coin with the * drops into it, and anything bursts out of the top.
// About two seconds, once per visit; a click or a key skips it.
(() => {
  const box = document.getElementById('intro'); if (!box || !window.ANY_INTRO) return;
  const cv = box.querySelector('canvas'), x = cv.getContext('2d'); let W = 0, H = 0, d = 1, t0 = 0, done = false;
  const size = () => { d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); };
  size(); addEventListener('resize', size);
  const ease = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const OUT = ['gold', 'egg', 'satellite', 'note', 'coffee', 'chart', 'house', 'banana', 'gem'];
  const parts = OUT.map((k, i) => ({ k, a: (205 + 130 * i / (OUT.length - 1)) * Math.PI / 180, r: .7 + Math.random() * .25, rot: (Math.random() - .5) * 1.4 }));
  function finish() { if (done) return; done = true; box.classList.add('out'); document.documentElement.classList.remove('intro-on'); try { sessionStorage.setItem('any:intro', '1'); } catch (e) { }
    window.ANY_INTRO_DONE = true; dispatchEvent(new Event('any:intro')); setTimeout(() => box.remove(), 700); }
  box.addEventListener('click', finish); addEventListener('keydown', finish, { once: true }); setTimeout(finish, 4200);
  function frame(T) {
    if (done) return; requestAnimationFrame(frame); if (!t0) t0 = T; const t = (T - t0) / 1000;
    x.clearRect(0, 0, W, H);
    const S = Math.min(W, H) * .2, cx = W / 2, cy = H * .56, k = .866;
    const P = (a, b, c) => [cx + (a - b) * k * S / 100, cy + (a + b) * .5 * S / 100 - c * S / 100 - 52 * S / 100];
    const Wb = 100, Hb = 80, F = 36;
    // the box draws itself
    const draw = clamp(t / .7); x.strokeStyle = '#f2f1ec'; x.lineWidth = Math.max(1.5, S * .018); x.lineJoin = 'round'; x.lineCap = 'round';
    const edges = [[P(0, Wb, Hb), P(Wb, Wb, Hb)], [P(Wb, Wb, Hb), P(Wb, 0, Hb)], [P(Wb, 0, Hb), P(0, 0, Hb)], [P(0, 0, Hb), P(0, Wb, Hb)], [P(0, Wb, Hb), P(0, Wb, 0)], [P(Wb, Wb, Hb), P(Wb, Wb, 0)], [P(Wb, 0, Hb), P(Wb, 0, 0)], [P(0, Wb, 0), P(Wb, Wb, 0)], [P(Wb, Wb, 0), P(Wb, 0, 0)]];
    // back flaps
    const fl = clamp((t - .35) / .4), fy = Hb + F * fl, fo = 18 * fl;
    x.fillStyle = '#0f1311';
    for (const q of [[P(0, 0, Hb), P(0, Wb, Hb), P(-fo, Wb, fy), P(-fo, 0, fy)], [P(0, 0, Hb), P(Wb, 0, Hb), P(Wb, -fo, fy), P(0, -fo, fy)]]) { if (fl <= 0) break; x.beginPath(); q.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); x.fill(); x.stroke(); }
    x.fillStyle = '#070908'; x.beginPath(); [P(0, 0, Hb), P(Wb, 0, Hb), P(Wb, Wb, Hb), P(0, Wb, Hb)].forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); if (draw > .3) x.fill();
    // the things bursting out once the coin is in
    const bt = t - 1.15;
    if (bt > 0) for (const p of parts) { const u = clamp(bt / .9), m = P(Wb / 2, Wb / 2, Hb), R = S * 2.1 * p.r * ease(u);
      const px = m[0] + Math.cos(p.a) * R, py = m[1] - S * .2 + Math.sin(p.a) * R * .78 + S * 1.2 * Math.max(0, u - .75) ** 2;
      x.globalAlpha = clamp(u * 3) * (1 - clamp((bt - 1.0) / .4)); ANYI.draw(x, p.k, px, py, S * .34, { rot: p.rot * u }); x.globalAlpha = 1; }
    // the coin drops in, spinning
    const ct = clamp((t - .55) / .6), m = P(Wb / 2, Wb / 2, Hb);
    if (t > .55) { const fall = ct * ct, y = -S + (m[1] - S * .05 + S) * fall, sq = ct >= 1 ? 1 - .12 * Math.sin(clamp((t - 1.15) / .25) * Math.PI) : 1, spin = Math.abs(Math.cos(t * 9 * (1 - ct)));
      x.save(); x.translate(m[0], y); x.scale(Math.max(.12, spin) * (ct >= 1 ? 1 : 1), sq); ANYI.draw(x, 'coin', 0, 0, S * .62, { color: '#e3c06a' }); x.restore(); }
    // the front walls over the coin, with the * on the left face
    x.fillStyle = '#0f1311';
    for (const q of [[P(0, Wb, Hb), P(Wb, Wb, Hb), P(Wb, Wb, 0), P(0, Wb, 0)], [P(Wb, Wb, Hb), P(Wb, 0, Hb), P(Wb, 0, 0), P(Wb, Wb, 0)]]) { if (draw < .5) break; x.beginPath(); q.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); x.fill(); }
    for (const [a, b] of edges.slice(0, Math.ceil(edges.length * draw))) { x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); }
    if (draw >= 1) { const c0 = P(Wb * .5, Wb, Hb * .45); x.save(); x.translate(...c0); x.transform(k, .5, 0, 1, 0, 0); ANYI.star(x, 0, 0, S * .16, Math.max(1.5, S * .035), '#f2f1ec'); x.restore(); }
    if (t > 2.45) finish();
  }
  requestAnimationFrame(frame);
})();
