// ANY's little objects, drawn in code in the brand's emoji style: a soft top light, a darker edge, flat colour.
// ANYI.canvas(key, px, opt) -> <canvas>  ·  ANYI.draw(ctx, key, cx, cy, size, opt)  ·  ANYI.el(thing, px) -> an icon element for a thing
window.ANYI = (() => {
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; const f = v => Math.round(k >= 0 ? v + (255 - v) * k : v * (1 + k)); return `rgb(${f(r)},${f(g)},${f(b)})`; };
  const grad = (x, y0, y1, c) => { const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, shade(c, 0.18)); g.addColorStop(1, shade(c, -0.12)); return g; };
  const edge = (x, c, s, w = .028) => { x.strokeStyle = shade(c, -0.34); x.lineWidth = s * w; x.lineJoin = 'round'; x.stroke(); };
  function star(x, cx, cy, r, w, col) { x.save(); x.strokeStyle = col; x.lineWidth = w; x.lineCap = 'round'; for (let k = 0; k < 3; k++) { const a = Math.PI / 2 + k * Math.PI / 3; x.beginPath(); x.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); x.lineTo(cx - Math.cos(a) * r, cy - Math.sin(a) * r); x.stroke(); } x.restore(); }
  const blob = (x, s, c, path) => { x.fillStyle = grad(x, -s * .4, s * .4, c); x.beginPath(); path(); x.fill(); edge(x, c, s); };
  const D = {
    gold(x, s, o = {}) { const c = o.color || '#e3b341';
      x.fillStyle = grad(x, -s * .3, s * .3, c); x.beginPath(); x.moveTo(-s * .36, -s * .1); x.lineTo(s * .36, -s * .1); x.lineTo(s * .5, s * .26); x.lineTo(-s * .5, s * .26); x.closePath(); x.fill(); edge(x, c, s, .03);
      x.fillStyle = shade(c, 0.4); x.beginPath(); x.moveTo(-s * .28, -s * .3); x.lineTo(s * .28, -s * .3); x.lineTo(s * .36, -s * .1); x.lineTo(-s * .36, -s * .1); x.closePath(); x.fill(); edge(x, c, s, .03); },
    egg(x, s) { blob(x, s, '#efe3cc', () => x.ellipse(0, s * .03, s * .3, s * .4, 0, 0, 7)); x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.ellipse(-s * .11, -s * .16, s * .06, s * .1, -0.4, 0, 7); x.fill(); },
    milk(x, s, o = {}) { const c = '#f2f1ec', b = o.color || '#4c82d6';
      blob(x, s, c, () => { x.moveTo(-s * .26, -s * .12); x.lineTo(0, -s * .3); x.lineTo(s * .26, -s * .12); x.lineTo(s * .26, s * .42); x.lineTo(-s * .26, s * .42); x.closePath(); });
      x.fillStyle = shade(c, -0.1); x.beginPath(); x.moveTo(-s * .12, -s * .42); x.lineTo(s * .12, -s * .42); x.lineTo(s * .12, -s * .2); x.lineTo(-s * .12, -s * .2); x.fill(); edge(x, c, s);
      x.fillStyle = b; x.fillRect(-s * .26, s * .05, s * .52, s * .16); x.fillStyle = '#fff'; x.beginPath(); x.arc(0, s * .13, s * .05, 0, 7); x.fill(); },
    bread(x, s, o = {}) { const c = o.color || '#d9a05a';
      blob(x, s, c, () => { x.moveTo(-s * .42, s * .3); x.lineTo(-s * .42, -s * .02); x.quadraticCurveTo(-s * .44, -s * .34, -s * .16, -s * .32); x.quadraticCurveTo(0, -s * .44, s * .16, -s * .32); x.quadraticCurveTo(s * .44, -s * .34, s * .42, -s * .02); x.lineTo(s * .42, s * .3); x.closePath(); });
      x.strokeStyle = shade(c, 0.35); x.lineWidth = s * .035; x.lineCap = 'round'; for (const dx of [-.18, 0, .18]) { x.beginPath(); x.moveTo((dx - .06) * s, -s * .14); x.lineTo((dx + .06) * s, -s * .26); x.stroke(); } },
    coffee(x, s) { const c = '#f2f1ec';
      x.strokeStyle = '#b9b6ac'; x.lineWidth = s * .06; x.beginPath(); x.arc(s * .3, s * .04, s * .11, -1.3, 1.3); x.stroke();
      x.fillStyle = grad(x, -s * .25, s * .36, c); x.beginPath(); x.moveTo(-s * .32, -s * .22); x.lineTo(s * .32, -s * .22); x.lineTo(s * .26, s * .34); x.quadraticCurveTo(0, s * .42, -s * .26, s * .34); x.closePath(); x.fill(); x.strokeStyle = '#a7a59c'; x.lineWidth = s * .028; x.stroke();
      x.fillStyle = '#7a4a2a'; x.beginPath(); x.ellipse(0, -s * .22, s * .32, s * .07, 0, 0, 7); x.fill();
      x.strokeStyle = 'rgba(242,241,236,.6)'; x.lineWidth = s * .03; x.lineCap = 'round'; for (const dx of [-.1, .08]) { x.beginPath(); x.moveTo(dx * s, -s * .32); x.quadraticCurveTo(dx * s + s * .06, -s * .4, dx * s, -s * .48); x.stroke(); } },
    rice(x, s) { const bw = '#f4f1ea';
      x.fillStyle = '#fbf6ea'; x.beginPath(); x.ellipse(0, -s * .02, s * .36, s * .17, 0, Math.PI, 0); x.fill();
      x.fillStyle = grad(x, -s * .02, s * .36, bw); x.beginPath(); x.moveTo(-s * .46, -s * .02); x.lineTo(s * .46, -s * .02); x.quadraticCurveTo(s * .42, s * .38, 0, s * .38); x.quadraticCurveTo(-s * .42, s * .38, -s * .46, -s * .02); x.fill();
      x.strokeStyle = '#a8a49a'; x.lineWidth = s * .028; x.stroke(); x.fillStyle = '#4c82d6'; x.fillRect(-s * .42, s * .07, s * .84, s * .06);
      x.fillStyle = 'rgba(150,140,120,.45)'; for (const [px, py] of [[-.16, -.1], [.02, -.13], [.18, -.08], [-.05, -.06], [.1, -.04]]) { x.beginPath(); x.ellipse(px * s, py * s, s * .03, s * .015, .3, 0, 7); x.fill(); } },
    banana(x, s) { const c = '#f2c94c';
      blob(x, s, c, () => { x.moveTo(-s * .42, -s * .2); x.quadraticCurveTo(-s * .2, s * .44, s * .42, s * .06); x.quadraticCurveTo(s * .4, -s * .02, s * .32, s * .0); x.quadraticCurveTo(-s * .12, s * .22, -s * .3, -s * .26); x.closePath(); });
      x.fillStyle = '#6b4e22'; x.beginPath(); x.arc(-s * .37, -s * .24, s * .05, 0, 7); x.fill(); },
    beef(x, s, o = {}) { const c = o.color || '#d9637f';
      blob(x, s, c, () => { x.moveTo(-s * .4, -s * .05); x.quadraticCurveTo(-s * .38, -s * .36, -s * .02, -s * .32); x.quadraticCurveTo(s * .42, -s * .3, s * .42, s * .04); x.quadraticCurveTo(s * .4, s * .34, s * .02, s * .32); x.quadraticCurveTo(-s * .42, s * .3, -s * .4, -s * .05); });
      x.strokeStyle = '#f6e3d6'; x.lineWidth = s * .07; x.beginPath(); x.moveTo(-s * .2, -s * .1); x.quadraticCurveTo(s * .05, -s * .02, s * .2, s * .12); x.stroke();
      x.fillStyle = '#f6e3d6'; x.beginPath(); x.arc(s * .14, -s * .12, s * .07, 0, 7); x.fill(); },
    chicken(x, s, o = {}) { const c = o.color || '#d99a46';
      x.fillStyle = '#f4ead8'; x.beginPath(); x.roundRect(s * .12, s * .1, s * .3, s * .1, s * .05); x.fill(); x.beginPath(); x.arc(s * .44, s * .1, s * .07, 0, 7); x.arc(s * .44, s * .22, s * .07, 0, 7); x.fill();
      blob(x, s, c, () => x.ellipse(-s * .1, -s * .06, s * .32, s * .26, -0.5, 0, 7)); },
    sugar(x, s) { const c = '#f2f1ec';
      for (const [dx, dy] of [[-.2, .1], [.18, .1], [0, -.2]]) { x.save(); x.translate(dx * s, dy * s); x.fillStyle = grad(x, -s * .18, s * .18, c); x.beginPath(); x.roundRect(-s * .18, -s * .18, s * .36, s * .36, s * .05); x.fill(); x.strokeStyle = '#b9b6ac'; x.lineWidth = s * .025; x.stroke(); x.restore(); } },
    tomato(x, s) { const c = '#e0594d';
      blob(x, s, c, () => x.ellipse(0, s * .06, s * .4, s * .34, 0, 0, 7)); x.fillStyle = '#5ea86c';
      for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * Math.PI * 2 / 5; x.beginPath(); x.ellipse(Math.cos(a) * s * .1, -s * .24 + Math.sin(a) * s * .05, s * .1, s * .035, a, 0, 7); x.fill(); }
      x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.ellipse(-s * .16, -s * .06, s * .07, s * .04, -0.5, 0, 7); x.fill(); },
    orange(x, s, o = {}) { const c = o.color || '#e5893b'; blob(x, s, c, () => x.arc(0, s * .04, s * .38, 0, 7)); x.fillStyle = '#5ea86c'; x.beginPath(); x.ellipse(s * .1, -s * .34, s * .12, s * .05, -0.5, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.45)'; x.beginPath(); x.ellipse(-s * .14, -s * .1, s * .07, s * .04, -0.6, 0, 7); x.fill(); },
    potato(x, s) { const c = '#c79a64'; blob(x, s, c, () => x.ellipse(0, 0, s * .42, s * .3, 0.25, 0, 7)); x.fillStyle = shade(c, -0.3); for (const [px, py] of [[-.18, -.05], [.1, .08], [.22, -.1]]) { x.beginPath(); x.arc(px * s, py * s, s * .03, 0, 7); x.fill(); } },
    cheese(x, s, o = {}) { const c = o.color || '#f2c94c';
      blob(x, s, c, () => { x.moveTo(-s * .44, s * .3); x.lineTo(-s * .44, -s * .02); x.lineTo(s * .44, -s * .3); x.lineTo(s * .44, s * .3); x.closePath(); });
      x.fillStyle = shade(c, -0.18); for (const [px, py, r] of [[-.2, .14, .06], [.12, .02, .07], [.26, .18, .05], [-.02, .2, .04]]) { x.beginPath(); x.arc(px * s, py * s, r * s, 0, 7); x.fill(); } },
    bacon(x, s) { const c = '#c8524a';
      x.save(); x.rotate(-0.35); blob(x, s, c, () => { x.moveTo(-s * .46, -s * .12); for (let k = 0; k <= 4; k++) x.quadraticCurveTo(-s * .46 + (k + .5) * s * .23, -s * .2 + (k % 2 ? .14 : 0) * s, -s * .46 + (k + 1) * s * .23 - s * .0, -s * .12); x.lineTo(s * .46, s * .12); x.lineTo(-s * .46, s * .12); x.closePath(); });
      x.strokeStyle = '#f3d9c8'; x.lineWidth = s * .05; x.beginPath(); x.moveTo(-s * .4, 0); x.lineTo(s * .4, 0); x.stroke(); x.restore(); },
    gas(x, s, o = {}) { const c = o.color || '#e0594d';
      blob(x, s, c, () => x.roundRect(-s * .32, -s * .26, s * .5, s * .66, s * .06)); x.fillStyle = shade(c, -0.3); x.beginPath(); x.roundRect(-s * .22, -s * .14, s * .3, s * .14, s * .03); x.fill();
      x.strokeStyle = '#3a3f3c'; x.lineWidth = s * .05; x.lineCap = 'round'; x.beginPath(); x.moveTo(s * .18, -s * .1); x.lineTo(s * .32, -s * .04); x.lineTo(s * .32, s * .26); x.lineTo(s * .4, s * .26); x.stroke(); },
    bolt(x, s) { const c = '#f2c94c'; blob(x, s, c, () => { x.moveTo(s * .08, -s * .46); x.lineTo(-s * .26, s * .06); x.lineTo(-s * .02, s * .06); x.lineTo(-s * .1, s * .46); x.lineTo(s * .28, -s * .08); x.lineTo(s * .04, -s * .08); x.closePath(); }); },
    satellite(x, s) { const p = '#4c82d6', b = '#c9ced6';
      for (const sx of [-1, 1]) { const x0 = sx > 0 ? s * .16 : -s * .5; x.fillStyle = grad(x, -s * .18, s * .18, p); x.fillRect(x0, -s * .18, s * .34, s * .36); x.strokeStyle = shade(p, -0.35); x.lineWidth = s * .025; x.strokeRect(x0, -s * .18, s * .34, s * .36);
        x.strokeStyle = shade(p, 0.35); x.lineWidth = s * .018; for (let k = 1; k < 3; k++) { const xx = x0 + k * s * .113; x.beginPath(); x.moveTo(xx, -s * .18); x.lineTo(xx, s * .18); x.stroke(); } }
      x.fillStyle = grad(x, -s * .2, s * .2, b); x.beginPath(); x.roundRect(-s * .15, -s * .2, s * .3, s * .4, s * .04); x.fill(); edge(x, b, s, .025); },
    house(x, s) { const w = '#efe3cc', r = '#e0594d';
      x.fillStyle = grad(x, -s * .05, s * .4, w); x.fillRect(-s * .3, -s * .05, s * .6, s * .42); x.strokeStyle = shade(w, -0.32); x.lineWidth = s * .028; x.strokeRect(-s * .3, -s * .05, s * .6, s * .42);
      x.fillStyle = grad(x, -s * .42, -s * .02, r); x.beginPath(); x.moveTo(-s * .42, 0); x.lineTo(0, -s * .42); x.lineTo(s * .42, 0); x.closePath(); x.fill(); edge(x, r, s);
      x.fillStyle = '#8a5a3c'; x.fillRect(-s * .07, s * .14, s * .14, s * .23); x.fillStyle = '#7cc7f2'; x.fillRect(s * .1, s * .05, s * .12, s * .1); },
    chart(x, s, o = {}) { x.fillStyle = grad(x, -s * .34, s * .34, '#f2f1ec'); x.beginPath(); x.roundRect(-s * .44, -s * .32, s * .88, s * .64, s * .07); x.fill(); x.strokeStyle = '#a7a59c'; x.lineWidth = s * .025; x.stroke();
      x.strokeStyle = '#e1dfd6'; x.lineWidth = s * .015; for (const yy of [-.12, .04, .2]) { x.beginPath(); x.moveTo(-s * .34, yy * s); x.lineTo(s * .34, yy * s); x.stroke(); }
      x.strokeStyle = '#2e9e5b'; x.lineWidth = s * .05; x.lineJoin = 'round'; x.lineCap = 'round'; x.beginPath(); x.moveTo(-s * .32, s * .2); x.lineTo(-s * .14, s * .06); x.lineTo(0, s * .12); x.lineTo(s * .14, -s * .06); x.lineTo(s * .3, -s * .18); x.stroke(); },
    barrel(x, s, o = {}) { const c = o.color || '#46a8d6'; blob(x, s, c, () => x.roundRect(-s * .3, -s * .4, s * .6, s * .8, s * .06));
      x.strokeStyle = shade(c, -0.25); x.lineWidth = s * .03; for (const yy of [-.15, .15]) { x.beginPath(); x.moveTo(-s * .3, yy * s); x.lineTo(s * .3, yy * s); x.stroke(); } },
    gem(x, s) { const c = '#7cc7f2'; blob(x, s, c, () => { x.moveTo(-s * .4, -s * .12); x.lineTo(-s * .22, -s * .32); x.lineTo(s * .22, -s * .32); x.lineTo(s * .4, -s * .12); x.lineTo(0, s * .4); x.closePath(); }); },
    coin(x, s, o = {}) { const c = o.color || '#e3b341';
      x.fillStyle = shade(c, -0.25); x.beginPath(); x.arc(0, s * .04, s * .4, 0, 7); x.fill();
      x.fillStyle = grad(x, -s * .4, s * .4, c); x.beginPath(); x.arc(0, 0, s * .4, 0, 7); x.fill(); edge(x, c, s, .03);
      x.strokeStyle = shade(c, 0.42); x.lineWidth = s * .025; x.beginPath(); x.arc(0, 0, s * .31, 0, 7); x.stroke();
      if (o.letter) { x.fillStyle = shade(c, -0.5); x.font = `700 ${s * (o.letter.length > 2 ? .2 : .3)}px IN, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(o.letter, 0, s * .01); }
      else star(x, 0, 0, s * .17, s * .07, shade(c, -0.45)); },
    btc(x, s) { D.coin(x, s, { color: '#e5733b', letter: '₿' }); },
    note(x, s, o = {}) { const c = o.color || '#5ea86c', sym = o.sym || '$', w = s, h = s * .58, r = s * .09;
      x.save(); x.rotate(-0.12);
      x.globalAlpha = .55; x.fillStyle = grad(x, -h / 2, h / 2, c); x.beginPath(); x.roundRect(-w / 2 + s * .06, -h / 2 - s * .06, w, h, r); x.fill(); x.globalAlpha = 1;
      x.fillStyle = grad(x, -h / 2, h / 2, c); x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, r); x.fill(); edge(x, c, s, .022);
      x.strokeStyle = shade(c, 0.42); x.lineWidth = s * .02; x.beginPath(); x.roundRect(-w / 2 + s * .07, -h / 2 + s * .07, w - s * .14, h - s * .14, r * .6); x.stroke();
      x.fillStyle = shade(c, 0.5); x.beginPath(); x.arc(0, 0, h * .33, 0, 7); x.fill(); x.fillStyle = shade(c, -0.45); x.font = `700 ${sym.length > 1 ? h * .28 : h * .42}px IN, "DejaVu Sans", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(sym, 0, h * .02);
      x.restore(); },
    apple(x, s, o = {}) { const c = o.color || '#d9453b';
      blob(x, s, c, () => { x.moveTo(0, -s * .22); x.bezierCurveTo(-s * .18, -s * .36, -s * .46, -s * .26, -s * .42, s * .04); x.bezierCurveTo(-s * .38, s * .34, -s * .14, s * .44, 0, s * .36); x.bezierCurveTo(s * .14, s * .44, s * .38, s * .34, s * .42, s * .04); x.bezierCurveTo(s * .46, -s * .26, s * .18, -s * .36, 0, -s * .22); });
      x.strokeStyle = '#6b4e22'; x.lineWidth = s * .045; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, -s * .22); x.lineTo(s * .05, -s * .4); x.stroke();
      x.fillStyle = '#5ea86c'; x.beginPath(); x.ellipse(s * .17, -s * .36, s * .11, s * .05, -0.5, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.45)'; x.beginPath(); x.ellipse(-s * .2, -s * .06, s * .06, s * .1, 0.3, 0, 7); x.fill(); },
    atom(x, s) { const c = '#8bd16b'; x.strokeStyle = c; x.lineWidth = s * .045; for (let k = 0; k < 3; k++) { x.beginPath(); x.ellipse(0, 0, s * .44, s * .16, k * Math.PI / 3, 0, 7); x.stroke(); }
      x.fillStyle = grad(x, -s * .12, s * .12, c); x.beginPath(); x.arc(0, 0, s * .12, 0, 7); x.fill(); edge(x, c, s); x.fillStyle = '#f2f1ec'; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; x.beginPath(); x.arc(Math.cos(a) * s * .44, Math.sin(a) * s * .44 * .36, s * .045, 0, 7); x.fill(); } },
    bag(x, s, o = {}) { const c = o.color || '#efe7d6';
      blob(x, s, c, () => { x.moveTo(-s * .22, -s * .26); x.lineTo(s * .22, -s * .26); x.lineTo(s * .32, -s * .06); x.lineTo(s * .34, s * .38); x.quadraticCurveTo(0, s * .46, -s * .34, s * .38); x.lineTo(-s * .32, -s * .06); x.closePath(); });
      x.fillStyle = shade(c, -0.3); x.beginPath(); x.roundRect(-s * .24, -s * .36, s * .48, s * .12, s * .04); x.fill(); x.fillStyle = shade(c, 0.5); x.beginPath(); x.roundRect(-s * .18, s * .04, s * .36, s * .18, s * .04); x.fill(); x.strokeStyle = shade(c, -0.3); x.lineWidth = s * .02; x.stroke(); },
    bean(x, s, o = {}) { const c = o.color || '#7a4a2a';
      for (const [dx, dy, r] of [[-.17, .1, -.5], [.17, .12, .4], [0, -.16, .1]]) { x.save(); x.translate(dx * s, dy * s); x.rotate(r); blob(x, s, c, () => x.ellipse(0, 0, s * .15, s * .22, 0, 0, 7)); x.strokeStyle = shade(c, -0.45); x.lineWidth = s * .03; x.beginPath(); x.moveTo(0, -s * .15); x.quadraticCurveTo(s * .05, 0, 0, s * .15); x.stroke(); x.restore(); } },
    berry(x, s) { const c = '#e0453b';
      blob(x, s, c, () => { x.moveTo(0, s * .42); x.quadraticCurveTo(-s * .44, s * .04, -s * .3, -s * .18); x.quadraticCurveTo(0, -s * .3, s * .3, -s * .18); x.quadraticCurveTo(s * .44, s * .04, 0, s * .42); });
      x.fillStyle = '#f2d07a'; for (const [px, py] of [[-.15, -.05], [.05, -.08], [.18, 0], [-.08, .1], [.1, .14], [0, .26], [-.2, .08]]) { x.beginPath(); x.ellipse(px * s, py * s, s * .022, s * .032, 0, 0, 7); x.fill(); }
      x.fillStyle = '#5ea86c'; for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * .55; x.beginPath(); x.ellipse(Math.cos(a) * s * .11, -s * .22 + Math.sin(a) * s * .05, s * .11, s * .04, a, 0, 7); x.fill(); } },
    bottle(x, s, o = {}) { const c = o.color || '#7a1f3d';
      blob(x, s, c, () => { x.moveTo(-s * .08, -s * .3); x.quadraticCurveTo(-s * .24, -s * .22, -s * .24, -s * .04); x.lineTo(-s * .24, s * .42); x.lineTo(s * .24, s * .42); x.lineTo(s * .24, -s * .04); x.quadraticCurveTo(s * .24, -s * .22, s * .08, -s * .3); x.closePath(); });
      x.fillStyle = grad(x, -s * .46, -s * .28, c); x.fillRect(-s * .08, -s * .46, s * .16, s * .18); x.fillStyle = '#3a3f3c'; x.fillRect(-s * .09, -s * .48, s * .18, s * .07);
      x.fillStyle = '#f2ead6'; x.beginPath(); x.roundRect(-s * .2, s * .04, s * .4, s * .2, s * .03); x.fill(); x.fillStyle = 'rgba(255,255,255,.3)'; x.fillRect(-s * .17, -s * .12, s * .05, s * .48); },
    clock(x, s) { const c = '#f2f1ec'; blob(x, s, c, () => x.arc(0, 0, s * .42, 0, 7)); x.strokeStyle = '#e3c06a'; x.lineWidth = s * .04; x.beginPath(); x.arc(0, 0, s * .36, 0, 7); x.stroke();
      x.strokeStyle = '#3a3f3c'; x.lineWidth = s * .03; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, r0 = k % 3 ? s * .28 : s * .24; x.beginPath(); x.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); x.lineTo(Math.cos(a) * s * .32, Math.sin(a) * s * .32); x.stroke(); }
      x.lineCap = 'round'; x.lineWidth = s * .055; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -s * .2); x.stroke(); x.lineWidth = s * .04; x.beginPath(); x.moveTo(0, 0); x.lineTo(s * .17, s * .07); x.stroke(); x.fillStyle = '#e3c06a'; x.beginPath(); x.arc(0, 0, s * .05, 0, 7); x.fill(); },
    cookie(x, s) { const c = '#d9a05a'; blob(x, s, c, () => x.arc(0, 0, s * .4, 0, 7)); x.fillStyle = '#5a3520'; for (const [px, py, r] of [[-.16, -.14, .06], [.12, -.18, .05], [.2, .06, .065], [-.06, .1, .055], [-.22, .16, .045], [.06, .26, .045], [.0, -.02, .04]]) { x.beginPath(); x.arc(px * s, py * s, r * s, 0, 7); x.fill(); } },
    corn(x, s) { const c = '#f2c94c'; x.save(); x.rotate(-0.5);
      x.fillStyle = '#5ea86c'; for (const sx of [-1, 1]) { x.beginPath(); x.moveTo(0, s * .44); x.quadraticCurveTo(sx * s * .36, s * .2, sx * s * .16, -s * .3); x.quadraticCurveTo(sx * s * .08, s * .1, 0, s * .44); x.fill(); }
      blob(x, s, c, () => x.ellipse(0, -s * .04, s * .15, s * .38, 0, 0, 7)); x.fillStyle = shade(c, -0.2); for (let r = -5; r <= 4; r++) for (const cx of [-.06, 0, .06]) { x.beginPath(); x.arc(cx * s, (r * .07 - .02) * s, s * .02, 0, 7); x.fill(); } x.restore(); },
    cotton(x, s, o = {}) { const c = o.color || '#f4f1ea'; x.fillStyle = '#8a5a3c'; for (let k = 0; k < 4; k++) { const a = Math.PI / 2 + (k - 1.5) * .5; x.beginPath(); x.ellipse(Math.cos(a) * s * .18, s * .24 + Math.sin(a) * s * .06, s * .12, s * .045, a, 0, 7); x.fill(); }
      for (const [px, py, r] of [[-.2, .02, .17], [.2, .02, .17], [0, -.14, .2], [0, .1, .18], [-.12, -.22, .12], [.13, -.22, .12]]) blob(x, s, c, () => x.arc(px * s, py * s, r * s, 0, 7)); },
    drop(x, s, o = {}) { const c = o.color || '#e9e2cf';
      blob(x, s, c, () => { x.moveTo(0, -s * .44); x.bezierCurveTo(s * .12, -s * .22, s * .34, -s * .04, s * .32, s * .16); x.bezierCurveTo(s * .3, s * .42, -s * .3, s * .42, -s * .32, s * .16); x.bezierCurveTo(-s * .34, -s * .04, -s * .12, -s * .22, 0, -s * .44); });
      x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(-s * .12, s * .06, s * .05, s * .1, 0.3, 0, 7); x.fill(); },
    fish(x, s, o = {}) { const c = o.color || '#f08a6c';
      blob(x, s, c, () => { x.moveTo(s * .24, 0); x.lineTo(s * .46, -s * .2); x.lineTo(s * .44, s * .2); x.closePath(); });
      blob(x, s, c, () => x.ellipse(-s * .06, 0, s * .36, s * .21, 0, 0, 7)); x.strokeStyle = shade(c, 0.4); x.lineWidth = s * .03; x.beginPath(); x.moveTo(-s * .3, s * .04); x.quadraticCurveTo(0, s * .12, s * .24, s * .02); x.stroke();
      x.fillStyle = '#1c211e'; x.beginPath(); x.arc(-s * .26, -s * .05, s * .04, 0, 7); x.fill(); },
    flame(x, s, o = {}) { const c = o.color || '#7cc7f2';
      blob(x, s, c, () => { x.moveTo(0, -s * .46); x.bezierCurveTo(s * .2, -s * .2, s * .34, -s * .02, s * .3, s * .18); x.bezierCurveTo(s * .26, s * .42, -s * .26, s * .42, -s * .3, s * .18); x.bezierCurveTo(-s * .34, -s * .06, -s * .08, -s * .16, 0, -s * .46); });
      x.fillStyle = shade(c, 0.55); x.beginPath(); x.moveTo(0, -s * .1); x.bezierCurveTo(s * .1, s * .02, s * .16, s * .12, s * .12, s * .22); x.bezierCurveTo(s * .08, s * .32, -s * .08, s * .32, -s * .12, s * .22); x.bezierCurveTo(-s * .16, s * .1, -s * .04, s * .02, 0, -s * .1); x.fill(); },
    grain(x, s, o = {}) { const c = o.color || '#e0b45a'; x.strokeStyle = shade(c, -0.25); x.lineWidth = s * .04; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, s * .46); x.quadraticCurveTo(-s * .03, 0, 0, -s * .42); x.stroke();
      for (let k = 0; k < 5; k++) { const y = -s * .3 + k * s * .1; for (const sx of [-1, 1]) { x.save(); x.translate(sx * s * .07, y); x.rotate(sx * .5); blob(x, s, c, () => x.ellipse(0, 0, s * .06, s * .11, 0, 0, 7)); x.restore(); } }
      x.save(); x.translate(0, -s * .38); blob(x, s, c, () => x.ellipse(0, 0, s * .05, s * .1, 0, 0, 7)); x.restore(); },
    grapes(x, s) { const c = '#7b4fa3'; x.strokeStyle = '#6b4e22'; x.lineWidth = s * .04; x.beginPath(); x.moveTo(0, -s * .26); x.lineTo(s * .05, -s * .42); x.stroke(); x.fillStyle = '#5ea86c'; x.beginPath(); x.ellipse(s * .18, -s * .36, s * .14, s * .06, -0.3, 0, 7); x.fill();
      for (const [px, py] of [[-.24, -.14], [-.08, -.16], [.08, -.16], [.24, -.14], [-.16, .02], [0, .02], [.16, .02], [-.08, .18], [.08, .18], [0, .33]]) blob(x, s, c, () => x.arc(px * s, py * s, s * .1, 0, 7)); },
    icecream(x, s) { const c = '#d9a05a';
      blob(x, s, c, () => { x.moveTo(-s * .22, -s * .02); x.lineTo(s * .22, -s * .02); x.lineTo(0, s * .46); x.closePath(); }); x.strokeStyle = shade(c, -0.25); x.lineWidth = s * .02; for (const k of [-.1, 0, .1]) { x.beginPath(); x.moveTo(k * s - s * .08, s * .02); x.lineTo(k * s + s * .08, s * .3); x.stroke(); }
      const p = '#f2a7b5'; blob(x, s, p, () => { x.arc(0, -s * .16, s * .25, Math.PI * .95, Math.PI * 2.05); x.lineTo(s * .22, -s * .02); x.quadraticCurveTo(s * .12, s * .08, s * .04, -s * .02); x.quadraticCurveTo(-s * .1, s * .1, -s * .24, -s * .04); x.closePath(); });
      x.fillStyle = '#e0453b'; x.beginPath(); x.arc(s * .04, -s * .42, s * .06, 0, 7); x.fill(); },
    leaf(x, s, o = {}) { const c = o.color || '#5ea86c';
      blob(x, s, c, () => { x.moveTo(-s * .38, s * .38); x.bezierCurveTo(-s * .42, -s * .2, s * .08, -s * .46, s * .4, -s * .4); x.bezierCurveTo(s * .42, s * .1, -s * .08, s * .42, -s * .38, s * .38); });
      x.strokeStyle = shade(c, 0.45); x.lineWidth = s * .03; x.beginPath(); x.moveTo(-s * .38, s * .38); x.quadraticCurveTo(0, 0, s * .32, -s * .32); x.stroke(); },
    pasta(x, s) { x.save(); x.rotate(-0.6); const cs = ['#f2d07a', '#e8c368', '#f6dc8f']; x.lineCap = 'round'; for (let k = -4; k <= 4; k++) { x.strokeStyle = cs[(k + 9) % 3]; x.lineWidth = s * .045; x.beginPath(); x.moveTo(-s * .44, k * s * .032); x.lineTo(s * .44, k * s * .032); x.stroke(); }
      x.fillStyle = '#4c82d6'; x.beginPath(); x.roundRect(-s * .07, -s * .2, s * .14, s * .4, s * .03); x.fill(); x.restore(); },
    pepper(x, s, o = {}) { const c = o.color || '#e0453b';
      blob(x, s, c, () => { x.moveTo(0, -s * .2); x.bezierCurveTo(s * .2, -s * .3, s * .42, -s * .14, s * .36, s * .14); x.bezierCurveTo(s * .32, s * .4, s * .08, s * .44, 0, s * .34); x.bezierCurveTo(-s * .08, s * .44, -s * .32, s * .4, -s * .36, s * .14); x.bezierCurveTo(-s * .42, -s * .14, -s * .2, -s * .3, 0, -s * .2); });
      x.strokeStyle = '#3f8a4e'; x.lineWidth = s * .07; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, -s * .2); x.quadraticCurveTo(0, -s * .36, s * .1, -s * .42); x.stroke(); x.fillStyle = 'rgba(255,255,255,.4)'; x.beginPath(); x.ellipse(-s * .16, -s * .02, s * .05, s * .12, 0.2, 0, 7); x.fill(); },
    rock(x, s, o = {}) { const c = o.color || '#3a3f3c', P = [[-.38, .18], [-.3, -.16], [-.08, -.32], [.22, -.26], [.4, -.02], [.3, .28], [-.06, .34]];
      blob(x, s, c, () => { P.forEach(([px, py], i) => i ? x.lineTo(px * s, py * s) : x.moveTo(px * s, py * s)); x.closePath(); });
      x.fillStyle = shade(c, 0.25); x.beginPath(); x.moveTo(-.3 * s, -.16 * s); x.lineTo(-.08 * s, -.32 * s); x.lineTo(.22 * s, -.26 * s); x.lineTo(.04 * s, -.06 * s); x.closePath(); x.fill(); },
    shrimp(x, s) { const c = '#f2967a'; x.lineCap = 'round'; x.strokeStyle = shade(c, -0.25); x.lineWidth = s * .24; x.beginPath(); x.arc(0, 0, s * .22, -0.5, Math.PI * 1.15); x.stroke();
      x.strokeStyle = c; x.lineWidth = s * .19; x.beginPath(); x.arc(0, 0, s * .22, -0.5, Math.PI * 1.15); x.stroke(); x.strokeStyle = shade(c, 0.35); x.lineWidth = s * .025;
      for (let k = 0; k < 5; k++) { const a = -0.2 + k * .55; x.beginPath(); x.moveTo(Math.cos(a) * s * .13, Math.sin(a) * s * .13); x.lineTo(Math.cos(a) * s * .31, Math.sin(a) * s * .31); x.stroke(); }
      x.fillStyle = c; x.beginPath(); x.moveTo(-s * .26, -s * .14); x.lineTo(-s * .44, -s * .26); x.lineTo(-s * .4, -s * .04); x.closePath(); x.fill(); x.strokeStyle = shade(c, -0.3); x.lineWidth = s * .02; x.beginPath(); x.moveTo(s * .2, -s * .12); x.quadraticCurveTo(s * .4, -s * .4, s * .1, -s * .46); x.stroke(); },
    box(x, s) { const k = .866, W = s * .34, H = s * .3, P = (a, b, c) => [(a - b) * k, (a + b) * .5 - c - s * .02];
      const poly = (pts, col) => { x.beginPath(); x.moveTo(...pts[0]); pts.slice(1).forEach(p => x.lineTo(...p)); x.closePath(); x.fillStyle = col; x.fill(); x.strokeStyle = '#0f1311'; x.lineWidth = s * .025; x.stroke(); };
      poly([P(0, 0, H), P(W, 0, H), P(W, W, H), P(0, W, H)], '#070908'); poly([P(0, W, H), P(W, W, H), P(W, W, 0), P(0, W, 0)], '#f2f1ec'); poly([P(W, W, H), P(W, 0, H), P(W, 0, 0), P(W, W, 0)], '#a9bfae'); },
  };
  const DPR = () => Math.min(2, devicePixelRatio || 1);
  function draw(x, key, cx, cy, size, opt = {}) { const f = D[key] || D.coin; x.save(); x.translate(cx, cy); if (opt.rot) x.rotate(opt.rot); f(x, size, opt); x.restore(); }
  function canvas(key, px, opt = {}) { const c = document.createElement('canvas'), d = DPR(); c.width = c.height = Math.round(px * d); c.style.width = c.style.height = px + 'px'; const x = c.getContext('2d'); x.scale(d, d); draw(x, key, px / 2, px / 2, px * .86, opt); return c; }
  // an icon for a thing from the catalog: its token's own logo when it has one, otherwise the drawn object.
  // Always an <img>, so the icon survives being copied as HTML; a logo that fails falls back to a drawn one.
  const cache = {};
  function src(key, px, o = {}) { const k = [key, px, o.sym || '', o.color || '', o.letter || ''].join('|'); return cache[k] || (cache[k] = canvas(key, px, o).toDataURL()); }
  // a coin, a share or a currency is only ever shown by its real logo or flag. Where that can't load, a plain grey disc
  // with its ticker or ISO code stands in: a label, never a made-up symbol.
  const tick = t => String((t.cat === 'stocks' ? t.id : t.unit) || t.id || '?').replace(/^\$/, '').toUpperCase().slice(0, 4);
  const PLAIN = '#c9ced6', real = t => !!t && (!!t.logo || t.cat === 'money' || t.cat === 'stocks' || t.cat === 'crypto' || t.cat === 'memes' || t.cat === 'coins') && t.cat !== 'metals';
  function el(t, px) {
    const wrap = document.createElement('span'); wrap.className = 'ti'; wrap.style.width = wrap.style.height = px + 'px';
    const i = new Image(); i.alt = ''; i.width = i.height = px; i.decoding = 'async';
    if (t.logo && t.cat !== 'metals') { i.loading = 'lazy'; i.referrerPolicy = 'no-referrer'; i.className = 'tl'; i.dataset.fl = tick(t); i.dataset.px = px; i.setAttribute('onerror', 'ANYI.fb(this)'); i.src = t.logo; }
    else if (real(t)) { i.className = 'td'; i.src = src('coin', px, { letter: tick(t), color: PLAIN }); }
    else { i.className = 'td'; i.src = src(t.icon || 'coin', px, { sym: t.sym, color: t.color }); }
    wrap.append(i); return wrap;
  }
  function fb(i) { i.removeAttribute('onerror'); i.className = 'td'; i.src = src('coin', +i.dataset.px || 32, { letter: i.dataset.fl || '?', color: PLAIN }); }
  // on a canvas: a thing's real logo (stocks, tokens, flags) clipped round once it has loaded; nothing while it loads
  const imgs = {};
  function logoImg(t) { if (!t || !t.logo || t.cat === 'metals') return null; let im = imgs[t.logo];
    if (!im) { im = imgs[t.logo] = new Image(); im.referrerPolicy = 'no-referrer'; im.decoding = 'async'; im.onload = () => { if (im.at == null) im.at = performance.now(); }; im.onerror = () => { im.bad = true; }; im.src = t.logo; }
    return im.complete && im.naturalWidth && !im.bad ? im : null; }
  function drawT(x, t, cx, cy, size, opt = {}) { const im = logoImg(t);
    if (im) { if (im.at == null) im.at = 0; const r = size * .42, fade = Math.min(1, (performance.now() - im.at) / 220); x.save(); if (fade < 1) x.globalAlpha *= fade; x.translate(cx, cy); if (opt.rot) x.rotate(opt.rot); x.beginPath(); x.arc(0, 0, r, 0, Math.PI * 2); x.save(); x.clip(); x.drawImage(im, -r, -r, r * 2, r * 2); x.restore();
      x.lineWidth = Math.max(1, size * .035); x.strokeStyle = 'rgba(15,19,17,.55)'; x.stroke(); x.restore(); return; }
    if (t && t.logo && t.cat !== 'metals' && !imgs[t.logo].bad) return;   // still loading
    if (real(t)) return draw(x, 'coin', cx, cy, size, { rot: opt.rot, letter: tick(t), color: PLAIN });
    draw(x, (t && t.icon) || 'coin', cx, cy, size, { sym: t && t.sym, color: t && t.color, ...opt }); }
  // real coins, shares and currencies for the scenes that aren't about one thing (the intro, the drifting background,
  // the lanes): their own logos from Jupiter and xStocks, and the self-hosted flags. Same shape as the catalog's things.
  const JI = 'https://static.datapi.jup.ag/token-icons/', RX = 'https://xstocks-metadata.backed.fi/logos/tokens/', FL = '/img/f/';
  const REAL = [['btc', 'crypto', 'BTC', 'Bitcoin'], ['usd', 'money', 'USD', 'US Dollar', FL + 'us.png'], ['nvda', 'stocks', 'share', 'NVIDIA', RX + 'NVDAx.png'], ['sol', 'crypto', 'SOL', 'Solana'], ['jpy', 'money', 'JPY', 'Japanese Yen', FL + 'jp.png'], ['tsla', 'stocks', 'share', 'Tesla', RX + 'TSLAx.png'],
    ['bonk', 'memes', 'BONK', 'BONK'], ['eur', 'money', 'EUR', 'Euro', FL + 'eu.png'], ['aapl', 'stocks', 'share', 'Apple', RX + 'AAPLx.png'], ['eth', 'crypto', 'ETH', 'Ether'], ['gbp', 'money', 'GBP', 'British Pound', FL + 'gb.png'], ['spy', 'stocks', 'share', 'S&P 500', RX + 'SPYx.png'],
    ['wif', 'memes', 'WIF', 'dogwifhat'], ['cny', 'money', 'CNY', 'Chinese Yuan', FL + 'cn.png'], ['msft', 'stocks', 'share', 'Microsoft', RX + 'MSFTx.png'], ['jup', 'crypto', 'JUP', 'Jupiter'], ['inr', 'money', 'INR', 'Indian Rupee', FL + 'in.png'], ['amzn', 'stocks', 'share', 'Amazon', RX + 'AMZNx.png'],
    ['popcat', 'memes', 'POPCAT', 'Popcat'], ['chf', 'money', 'CHF', 'Swiss Franc', FL + 'ch.png'], ['googl', 'stocks', 'share', 'Alphabet', RX + 'GOOGLx.png'], ['brl', 'money', 'BRL', 'Brazilian Real', FL + 'br.png'], ['meta', 'stocks', 'share', 'Meta', RX + 'METAx.png'], ['krw', 'money', 'KRW', 'South Korean Won', FL + 'kr.png']]
    .map(([id, cat, unit, name, logo]) => ({ id, cat, unit, name, logo: logo || null }));
  // a token's logo starts as Raydium's small copy and swaps to Jupiter's sharper one once that has loaded (one call per visit)
  const MINT = { btc: 'cbbtcf3aa214zXHbiAZQwf4122FBYbraNdFqgw4iMij', sol: 'So11111111111111111111111111111111111111112', bonk: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263', eth: '7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs', wif: 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm', jup: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN', popcat: '7GCihgDB8fe6KNjn2MYtkzZcRjQy3t9GHdC8uHYmW2hr' };
  for (const t of REAL) if (MINT[t.id]) t.logo = 'https://img-v1.raydium.io/icon/' + MINT[t.id] + '.png';
  let icons = null;
  function warm() { if (icons) return icons; REAL.forEach(t => t.logo && logoImg(t));
    return icons = fetch('https://lite-api.jup.ag/tokens/v2/search?query=' + Object.values(MINT).join(',')).then(r => r.json())
      .then(arr => Promise.all((Array.isArray(arr) ? arr : []).map(j => { const t = REAL.find(t => MINT[t.id] === j.id); if (!t || !j.icon || !j.icon.startsWith(JI)) return null;
        return new Promise(res => { const im = new Image(); im.referrerPolicy = 'no-referrer'; im.onload = () => { im.at = 0; imgs[j.icon] = im; t.logo = j.icon; res(); }; im.onerror = res; setTimeout(res, 5000); im.src = j.icon; }); })))
      .catch(() => { }); }
  return { draw, drawT, logoImg, canvas, el, fb, src, star, shade, tick, REAL, warm, keys: Object.keys(D).filter(k => k !== 'btc' && k !== 'note') };
})();
