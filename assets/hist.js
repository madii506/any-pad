// A thing's price over time, from the public series behind it (FRED's copy of the BLS, EIA, IMF and Census data).
// The line draws itself, the pointer reads any month, and the range switches between one year, three and everything kept.
(() => {
  if (document.body.dataset.page !== 'thing') return;
  const { $, $$, esc, api, px, per, catalog, RM, fit } = A;
  const id = new URLSearchParams(location.search).get('id') || 'eggs', sec = $('#tHist'), cv = $('#tHcv'), tip = $('#tHtip');
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = s => { const [y, m, dd] = s.split('-'); return { y: +y, m: +m - 1, d: +dd, t: Date.UTC(+y, +m - 1, +dd) }; };
  let all = [], pts = [], thing = null, prog = 1, hover = -1, years = 3, daily = false, raf = 0, LM = 58;
  const when = p => daily ? `${p.d} ${MON[p.m]} ${p.y}` : `${MON[p.m]} ${p.y}`;
  function pick() { const cut = Date.now() - years * 365.25 * 864e5; pts = years >= 6 ? all : all.filter(p => p.t >= cut); if (pts.length < 2) pts = all.slice(-2); stats(); }
  function stats() { if (!pts.length) return; const a = pts[0], b = pts[pts.length - 1]; let lo = a, hi = a; for (const p of pts) { if (p.v < lo.v) lo = p; if (p.v > hi.v) hi = p; }
    const ch = (b.v / a.v - 1) * 100, u = thing ? per(thing) : '';
    $('#tHstats').innerHTML = `<div><small>Latest · ${when(b)}</small><b>${px(b.v)}</b><em>per ${esc(u)}</em></div><div><small>Change since ${when(a)}</small><b class="${ch >= 0 ? 'up' : 'dn'}">${ch >= 0 ? '+' : ''}${ch.toFixed(1)}%</b></div><div><small>Low · ${when(lo)}</small><b>${px(lo.v)}</b></div><div><small>High · ${when(hi)}</small><b>${px(hi.v)}</b></div>`; }
  function draw() { raf = 0; if (!pts.length) return; const [x, w, h] = fit(cv);
    let lo = Infinity, hi = -Infinity; for (const p of pts) { lo = Math.min(lo, p.v); hi = Math.max(hi, p.v); } const pad = (hi - lo) * .12 || hi * .05 || 1; lo -= pad; hi += pad;
    x.font = '500 11px JB'; const L = LM = Math.max(46, ...[0, 1, 2, 3].map(i => x.measureText(px(lo + (hi - lo) * i / 3)).width)) + 14, R = 16, T = 14, Bm = 28, cw = w - L - R, ch = h - T - Bm;
    x.clearRect(0, 0, w, h);
    const t0 = pts[0].t, t1 = pts[pts.length - 1].t, X = t => L + (t1 > t0 ? (t - t0) / (t1 - t0) : .5) * cw, Y = v => T + (1 - (v - lo) / (hi - lo)) * ch;
    // three quiet rules and their prices
    x.font = '500 11px JB'; x.textAlign = 'right'; x.textBaseline = 'middle';
    for (let i = 0; i <= 3; i++) { const v = lo + (hi - lo) * (i / 3), y = Y(v); x.strokeStyle = 'rgba(242,241,236,.07)'; x.lineWidth = 1; x.beginPath(); x.moveTo(L, y); x.lineTo(w - R, y); x.stroke(); x.fillStyle = '#6c776f'; x.fillText(px(v), L - 8, y); }
    // the years along the bottom
    x.textAlign = 'center'; x.textBaseline = 'alphabetic'; const y0 = day(new Date(t0).toISOString().slice(0, 10)).y, y1 = day(new Date(t1).toISOString().slice(0, 10)).y;
    for (let y = y0 + 1; y <= y1; y++) { const tx = X(Date.UTC(y, 0, 1)); if (tx < L + 14 || tx > w - R - 14) continue; x.strokeStyle = 'rgba(242,241,236,.05)'; x.beginPath(); x.moveTo(tx, T); x.lineTo(tx, T + ch); x.stroke(); x.fillStyle = '#6c776f'; x.fillText(y, tx, h - 8); }
    // the line, drawn up to how far the animation has got
    const n = Math.max(2, Math.ceil(pts.length * prog)), seg = pts.slice(0, n);
    x.beginPath(); seg.forEach((p, i) => i ? x.lineTo(X(p.t), Y(p.v)) : x.moveTo(X(p.t), Y(p.v))); const last = seg[seg.length - 1];
    x.lineTo(X(last.t), T + ch); x.lineTo(X(seg[0].t), T + ch); x.closePath(); x.fillStyle = 'rgba(227,192,106,.07)'; x.fill();
    x.beginPath(); seg.forEach((p, i) => i ? x.lineTo(X(p.t), Y(p.v)) : x.moveTo(X(p.t), Y(p.v))); x.strokeStyle = '#f2f1ec'; x.lineWidth = 2; x.lineJoin = 'round'; x.stroke();
    x.fillStyle = '#e3c06a'; x.beginPath(); x.arc(X(last.t), Y(last.v), 4.5, 0, Math.PI * 2); x.fill();
    // the reading under the pointer
    if (hover >= 0 && prog >= 1) { const p = pts[hover], hx = X(p.t), hy = Y(p.v); x.strokeStyle = 'rgba(227,192,106,.5)'; x.lineWidth = 1; x.setLineDash([3, 4]); x.beginPath(); x.moveTo(hx, T); x.lineTo(hx, T + ch); x.stroke(); x.setLineDash([]);
      x.fillStyle = '#0f1311'; x.strokeStyle = '#e3c06a'; x.lineWidth = 2; x.beginPath(); x.arc(hx, hy, 5, 0, Math.PI * 2); x.fill(); x.stroke();
      tip.innerHTML = `<small>${when(p)}</small><b>${px(p.v)}</b>`; tip.style.transform = `translate(${Math.min(w - 130, Math.max(0, hx - 60))}px, ${Math.max(0, hy - 64)}px)`; tip.classList.add('on'); } else tip.classList.remove('on'); }
  const queue = () => { if (!raf) raf = requestAnimationFrame(draw); };
  function play() { if (RM) { prog = 1; queue(); return; } const s = performance.now(); const go = T => { prog = Math.min(1, (T - s) / 900); prog = 1 - Math.pow(1 - prog, 3); draw(); if (prog < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); }
  cv.addEventListener('pointermove', e => { if (!pts.length) return; const r = cv.getBoundingClientRect(), L = LM, R = 16, u = (e.clientX - r.left - L) / (r.width - L - R); hover = Math.max(0, Math.min(pts.length - 1, Math.round(u * (pts.length - 1)))); queue(); });
  cv.addEventListener('pointerleave', () => { hover = -1; queue(); });
  addEventListener('resize', queue);
  $('#tRange').onclick = e => { const b = e.target.closest('button'); if (!b) return; years = +b.dataset.r; $$('#tRange button').forEach(x => x.classList.toggle('on', x === b)); hover = -1; pick(); play(); };
  Promise.all([api('series', '&id=' + encodeURIComponent(id)), catalog().catch(() => null)]).then(([s, c]) => {
    thing = c && c.by[id]; if (!s.points || s.points.length < 3) return;
    all = s.points.map(([dd, v]) => ({ ...day(dd), v })); const gap = (all[all.length - 1].t - all[0].t) / (all.length - 1) / 864e5, cad = gap < 15 ? 'week' : gap < 45 ? 'month' : gap < 120 ? 'quarter' : 'year'; daily = gap < 15;
    const span = (all[all.length - 1].t - all[0].t) / (365.25 * 864e5); if (span < 2.5) { years = 6; $$('#tRange button').forEach(b => b.classList.toggle('on', b.dataset.r === '6')); }
    $('#tHsrc').innerHTML = `${esc(s.src)} · series <a href="${esc(s.link)}" target="_blank" rel="noopener">${esc(s.series)} ↗</a>`;
    if (thing) $('#tHistH').textContent = `${thing.name}, ${cad} by ${cad}.`;
    sec.classList.remove('hide'); pick();
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); play(); } }, { threshold: .25 }).observe(cv); }).catch(() => { });
})();
