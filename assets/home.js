// ANY home: the box that anything comes out of, the search, the live units, the stations, the lanes, the coin hook, the shelves.
(() => {
  const { $, $$, esc, api, qty, px, label, per, CATS, catalog, onCatalog, pairBox, goPair, config, loop, fit, RM, usd, short, sleep } = A;
  const after = fn => { if (window.ANY_INTRO && !window.ANY_INTRO_DONE) addEventListener('any:intro', fn, { once: true }); else fn(); };
  const ease = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const INK = '#f2f1ec', SAGE = '#a9bfae', GOLD = '#e3c06a', BG = '#0f1311';
  const SOLT = ANYI.REAL.find(t => t.id === 'sol'); ANYI.warm();   // SOL is always its real logo, never a drawn coin

  // ---------------------------------------------------------------- the headline's last word: anything, then one thing after another
  const sw = $('#sw'), WORDS = ['anything.', 'gold.', 'eggs.', 'oil.', 'the yen.', 'Tesla.', 'cocoa.', 'BONK.', 'a house.', 'copper.', 'anything.'];
  if (sw && !RM) { let i = 0; after(() => setInterval(() => { i = (i + 1) % WORDS.length; sw.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-30%)', opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).onfinish = () => { sw.textContent = WORDS[i]; sw.animate([{ transform: 'translateY(35%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.9,.3,1.2)', fill: 'forwards' }); }; }, window.ANYVIDEO ? 1100 : 2300)); }

  // ---------------------------------------------------------------- the search, its typed placeholder and the try chips
  const hs = pairBox($('#heroSearch'), goPair), cs = pairBox($('#closeSearch'), goPair);
  const hq = $('#heroQ'), PH = ['eggs', 'gold', 'crude oil', 'the yen', 'Tesla', 'cocoa', 'BONK', 'a house', 'copper', 'beer', 'an hour of work'];
  if (!RM) { let i = 0, j = 0, del = false; setInterval(() => { if (document.activeElement === hq || hq.value) return; const w = PH[i % PH.length];
      if (!del) { j++; if (j > w.length + 6) del = true; } else { j--; if (j <= 0) { del = false; i++; } } hq.placeholder = w.slice(0, Math.min(j, w.length)) || ' '; const cq = $('#closeQ'); if (cq && document.activeElement !== cq && !cq.value) cq.placeholder = PH[(i + 4) % PH.length].slice(0, Math.min(j, PH[(i + 4) % PH.length].length)) || ' '; }, 110); }
  onCatalog(c => { if (!c) return; const tr = $('#try'); if (tr.dataset.on) return; tr.dataset.on = 1;
    ['gold', 'eggs', 'jpy', 'tsla', 'bonk', 'coffee'].map(id => c.by[id]).filter(Boolean).forEach(t => { const b = document.createElement('button'); b.type = 'button'; b.append(ANYI.el(t, 24)); b.append(t.id === 'jpy' ? 'The yen' : t.name); b.onclick = () => hs.set(t.id === 'jpy' ? 'yen' : t.name); tr.append(b); });
    const mt = $('#mintTry'); ['bonk', 'wif', 'popcat', 'jup'].map(id => c.by[id]).filter(Boolean).forEach(t => { const b = document.createElement('button'); b.type = 'button'; b.append(ANYI.el(t, 24)); b.append('$' + t.unit); b.onclick = () => { $('#mintQ').value = t.held.mint; look(); }; mt.append(b); }); });

  // ---------------------------------------------------------------- the hero scene: a coin is paired to a thing, trades tick above the box,
  // each one's 1% drips into it, and the thing it's paired to bursts out, lands and fades. The pair changes every few seconds.
  // A click throws out a handful and says what one SOL buys of it, live.
  (() => { const cv = $('#heroCv'); if (!cv) return;
    const KEYS = ['gold', 'egg', 'coffee', 'house', 'banana', 'gem', 'milk', 'bread', 'tomato', 'cheese', 'bolt', 'rice', 'gas', 'beef', 'orange'];
    const PAIRS = ['eggs', 'gold', 'tsla', 'jpy', 'bonk', 'coffee', 'wti', 'btc', 'nvda', 'house', 'eur', 'bananas', 'aapl', 'wif'];
    let grab = null, hist = [], gx = 0, gy = 0, eaten = 0, kick = 0, flying = [], pile = [], tSpawn = 0, mx = 0, my = 0, started = false, burstN = 0, labels = [], pi = 0, pairAt = -9, cur = null, candles = [], tCandle = 0, drips = [], lvl = .5, flash = 0;
    // hold the box down: it rattles, sucks everything back in and charges; let go and it all blows out at once
    let hold = null, charge = 0, sucked = 0, shake = 0, boost = 1, waves = [], streaks = [];
    cv.style.cursor = 'pointer';
    const pairs = () => { const c = catalog.last; return c ? PAIRS.map(id => c.by[id]).filter(t => t && t.price != null) : []; };
    // grab anything in the air (or on the floor) and throw it; throw it back into the box and the box spits out three more
    const pt = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const hit = (px, py) => { let best = null, bd = Infinity; for (const arr of [flying, pile]) for (const f of arr) { const d = Math.hypot(f.x - px, f.y - py); if (d < f.s * .6 && d < bd) { bd = d; best = [arr, f]; } } return best; };
    cv.addEventListener('pointerdown', e => { const [px, py] = pt(e);
      if (e.pointerType !== 'touch') { const hh = hit(px, py); if (hh) { const [arr, f] = hh; arr.splice(arr.indexOf(f), 1); delete f.born; grab = f; gx = px; gy = py; hist = [[px, py, performance.now()]]; try { cv.setPointerCapture(e.pointerId); } catch (er) { } cv.style.cursor = 'grabbing'; return; } }
      hold = { t0: performance.now() }; if (e.pointerType !== 'touch') try { cv.setPointerCapture(e.pointerId); } catch (er) { } });
    const say = () => { const c = catalog.last; if (!c || !c.sol.price || !cur || window.ANYVIDEO) return; labels.push({ text: `1 SOL = ${A.qty(c.sol.price / cur.price)} ${A.label(cur)}`, age: 0 }); };
    // a tap throws out a handful; a hold that charged throws out everything it swallowed and more. A phone scroll that began on the box does nothing.
    const release = cancel => { if (!hold) return; hold = null;
      if (charge > .06) { burstN += Math.min(46, 8 + Math.round(charge * 26) + sucked); boost = 1 + charge * .3; kick = 1.6 + charge; flash = 1; shake = .3 + charge * .7; waves.push({ age: 0, k: charge }); say(); }
      else if (!cancel) { burstN = 6; say(); }
      charge = 0; sucked = 0; };
    cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5; const [px, py] = pt(e);
      if (grab) { gx = px; gy = py; hist.push([px, py, performance.now()]); if (hist.length > 6) hist.shift(); } else if (e.pointerType !== 'touch') cv.style.cursor = hit(px, py) ? 'grab' : 'pointer'; });
    const drop = () => { if (!grab) return; const a = hist[0], b = hist[hist.length - 1], dts = Math.max(16, b[2] - a[2]) / 1000;
      grab.vx = Math.max(-2600, Math.min(2600, (b[0] - a[0]) / dts)); grab.vy = Math.max(-2600, Math.min(2600, (b[1] - a[1]) / dts)); grab.vr = grab.vx / 90; grab.thrown = true; flying.push(grab); grab = null; cv.style.cursor = 'grab'; };
    cv.addEventListener('pointerup', () => { drop(); release(false); }); cv.addEventListener('pointercancel', () => { drop(); release(true); });
    cv.addEventListener('pointerleave', () => { mx = my = 0; });
    addEventListener('blur', () => release(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) release(true); });
    after(() => { started = true; });
    const spawn = (mouth, S, wide, b = 1) => { kick = Math.min(1.6, kick + (wide ? .55 : .5)); const own = cur && Math.random() < .72, side = Math.random() < .5 ? -1 : 1, a = -Math.PI / 2 + side * (wide ? .12 + Math.random() * (b > 1 ? 1.05 : .7) : .25 + Math.random() * .55), sp = S * (wide ? 40 + Math.random() * 22 : 34 + Math.random() * 16) * (b > 1 ? .86 + Math.random() * (b - .72) : 1);
      flying.push({ th: own ? cur : null, k: own ? null : KEYS[(Math.random() * KEYS.length) | 0], x: mouth[0], y: mouth[1] - S * 2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 1.25, r: 0, vr: (Math.random() - .5) * 5, s: S * (7 + Math.random() * 3) }); };
    const drawIt = (x, f) => f.th ? ANYI.drawT(x, f.th, f.x, f.y, f.s, { rot: f.r }) : ANYI.draw(x, f.k, f.x, f.y, f.s, { rot: f.r });
    const rr = (x, X, Y, W, H, R) => { x.beginPath(); x.roundRect(X, Y, W, H, R); };
    loop(cv, (T, dt) => {
      const [x, w, h] = fit(cv); x.clearRect(0, 0, w, h); const t = T / 1000;
      // the pair: a new thing every 3.4 seconds
      const P0 = pairs(); if (P0.length && (!cur || (t - pairAt > 3.4 && !hold && shake < .05))) { cur = P0[pi++ % P0.length]; pairAt = t; }
      if (hold) charge = clamp((performance.now() - hold.t0 - 260) / 1500); shake = Math.max(0, shake - dt * 1.5);
      const S = Math.min(w * .92, h * .95) / 88, jit = S * (charge * .6 + shake * 1.7), k = .866, ox = w * .5 + mx * -14 + (jit ? (Math.random() - .5) * jit : 0), oy = h * .57 + my * -10 + (jit ? (Math.random() - .5) * jit * .6 : 0);
      kick *= Math.exp(-dt * 6); if (charge) kick = Math.max(kick, .35 + charge * .8 + Math.sin(t * 38) * .25 * charge); const kk = Math.sin(Math.min(1, kick) * Math.PI / 2) * 2.4;
      const B = 26, Hb = 21, P = (a, b, c) => [ox + (a - b) * k * S, oy + (a + b) * .5 * S - c * S];
      const floorY = P(B, B, 0)[1], boxTop = oy - (Hb + 10) * S, mouth = P(B / 2, B / 2, Hb);
      x.strokeStyle = INK; x.lineWidth = 1.6; x.lineJoin = 'round'; x.lineCap = 'round';
      x.save(); x.globalAlpha = .25; x.beginPath(); x.moveTo(w * .02, floorY); x.lineTo(w * .98, floorY); x.stroke(); x.restore();
      // ---- the trades: a candle every half second on a little chart above the box; each one drips its 1% into the mouth
      const cL = w * .56 + mx * -8, cR = w - 10 + mx * -8, cT = 12, cB = Math.min(h * .27, boxTop - 16), cw = 11, maxN = Math.max(6, Math.floor((cR - cL) / cw));
      if (started && t - tCandle > .5) { tCandle = t; const up = Math.random() < .58, mv = (.05 + Math.random() * .14) * (up ? 1 : -1), o = lvl; lvl = clamp(lvl + mv, .12, .88);
        candles.push({ o, c: lvl, hi: Math.max(o, lvl) + Math.random() * .06, lo: Math.min(o, lvl) - Math.random() * .06, born: t }); if (candles.length > maxN + 1) candles.shift();
        drips.push({ t0: t, i: candles.length - 1 }); }
      if (cB - cT > 24) { const slide = clamp((t - tCandle) / .5) * cw, Y = v => cB - (cB - cT) * v;
        x.save(); x.globalAlpha = .14; x.beginPath(); x.moveTo(cL, cB + 4); x.lineTo(cR, cB + 4); x.stroke(); x.restore();
        candles.forEach((c, i) => { const cx = cR - (candles.length - 1 - i) * cw - cw / 2 + cw - slide, g = ease((t - c.born) / .25); if (cx < cL) return; const ya = Y(c.o), yb = Y(c.o + (c.c - c.o) * g), col = c.c >= c.o ? '#5fd38d' : '#ef6f6f';
          x.save(); x.globalAlpha = Math.min(1, (cx - cL) / 30); x.strokeStyle = 'rgba(242,241,236,.45)'; x.lineWidth = 1; x.beginPath(); x.moveTo(cx, Y(c.hi)); x.lineTo(cx, Y(c.lo)); x.stroke(); x.fillStyle = col; x.fillRect(cx - 3.5, Math.min(ya, yb), 7, Math.max(2, Math.abs(yb - ya))); x.restore(); }); }
      // ---- the charge: a ring of segments on the floor fills from the front round to the back; a let-go sends a ring out across the floor
      const fc = [ox, oy + B * .5 * S];
      if (charge > 0) { const N = 20; x.save(); x.lineWidth = Math.max(2, S * .45); x.lineCap = 'round';
        for (let i = 0; i < N; i++) { const a0 = i / N * Math.PI * 2, a1 = a0 + Math.PI * 2 / N, ac = (a0 + a1) / 2, dd = Math.abs(Math.atan2(Math.sin(ac - Math.PI / 2), Math.cos(ac - Math.PI / 2)));
          x.strokeStyle = dd <= charge * Math.PI + .01 ? GOLD : 'rgba(242,241,236,.13)'; x.beginPath(); x.ellipse(fc[0], fc[1], S * 31, S * 15.5, 0, a0 + .05, a1 - .05); x.stroke(); } x.restore(); }
      waves = waves.filter(v => (v.age += dt) < .75);
      for (const v of waves) { const u = v.age / .75, r = S * (31 + ease(u) * (90 + v.k * 70)); x.save(); x.globalAlpha = (1 - u) * .85; x.strokeStyle = u < .3 ? GOLD : INK; x.lineWidth = Math.max(1.5, S * .5 * (1 - u)); x.beginPath(); x.ellipse(fc[0], fc[1], r, r * .5, 0, 0, 7); x.stroke(); x.restore(); }
      // ---- the box: sage flaps, a dark mouth
      const back = [[P(0, 0, Hb), P(0, B, Hb), P(-4 - kk, B, Hb + 10 + kk), P(-4 - kk, 0, Hb + 10 + kk)], [P(0, 0, Hb), P(B, 0, Hb), P(B, -4 - kk, Hb + 10 + kk), P(0, -4 - kk, Hb + 10 + kk)]];
      x.save(); x.strokeStyle = BG; x.lineWidth = 2;
      back.forEach((q, j) => { x.fillStyle = j ? '#b9cbbd' : '#8fa595'; x.beginPath(); q.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); x.fill(); x.stroke(); });
      x.fillStyle = '#070908'; x.beginPath(); [P(0, 0, Hb), P(B, 0, Hb), P(B, B, Hb), P(0, B, Hb)].forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); x.fill(); x.stroke(); x.restore();
      if (flash > 0) { flash = Math.max(0, flash - dt * 3); x.save(); x.globalAlpha = flash * .5; x.fillStyle = GOLD; x.beginPath(); x.ellipse(mouth[0], mouth[1], S * 9, S * 4.5, 0, 0, 7); x.fill(); x.restore(); }
      // the 1% drips: from the newest candle into the mouth (drawn before the walls, so the box swallows them)
      drips = drips.filter(d => { const u = (t - d.t0 - .15) / .75; if (u >= 1) { flash = 1; return false; } if (u <= 0) return true; const c = candles[Math.min(d.i, candles.length - 1)];
        const sx = cR - cw / 2, sy = cB - (cB - cT) * (c ? Math.max(c.o, c.c) : .5) - 6, px = sx + (mouth[0] - sx) * u, py = sy + (mouth[1] + S * 2 - sy) * u * u - Math.sin(u * Math.PI) * S * 6;
        x.save(); x.fillStyle = GOLD; x.beginPath(); x.arc(px, py, Math.max(2.5, S * .75), 0, 7); x.fill(); x.restore(); return true; });
      // ---- what it's paired to bursts out of the mouth, flies an arc, lands, and fades away: nothing piles up
      if (started && !hold && t - tSpawn > .42) { tSpawn = t; spawn(mouth, S, false); }
      while (burstN > 0) { burstN--; spawn(mouth, S, true, boost); } boost = 1;
      // while it charges, whatever is lying on the floor gets pulled back up too
      if (charge > .12 && pile.length) { for (const p of pile) { delete p.born; p.vx = (mouth[0] - p.x) * .4; p.vy = -S * 14; flying.push(p); } pile = []; }
      const top = [P(0, 0, Hb), P(B, 0, Hb), P(B, B, Hb), P(0, B, Hb)], inMouth = (px, py) => { let c = false; for (let i = 0, j = 3; i < 4; j = i++) { const [xi, yi] = top[i], [xj, yj] = top[j]; if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) c = !c; } return c; };
      for (const f of flying) {
        // charging: everything in the air spirals into the mouth and is swallowed
        if (charge > 0) { const dx = mouth[0] - f.x, dy = mouth[1] - S * 3 - f.y, d = Math.hypot(dx, dy) || 1, a0 = S * (90 + 640 * charge);
          if (d < S * 6) { f.dead = true; sucked++; kick = Math.max(kick, 1.15); continue; }
          f.vx += (dx / d - dy / d * .32) * a0 * dt; f.vy += (dy / d + dx / d * .32) * a0 * dt; const dmp = Math.exp(-dt * 2.4); f.vx *= dmp; f.vy *= dmp;
          f.x += f.vx * dt; f.y += f.vy * dt; f.r += f.vr * dt * 3; if (d < S * 18) f.s *= Math.exp(-dt * 2.6); continue; }
        f.vy += S * 62 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.r += f.vr * dt;
        if (f.thrown && f.vy > 0 && inMouth(f.x, f.y + f.s * .2)) { f.dead = true; eaten++; flash = 1; kick = 1.6; burstN += 3; if (!window.ANYVIDEO) labels.push({ text: eaten === 1 ? 'Back in the box ✱' : `${eaten} back in the box`, age: 0 }); continue; }
        const land = floorY - f.s * .38; if (f.vy > 0 && f.y >= land) { if (f.thrown && f.vy > S * 60) { f.y = land; f.vy *= -.42; f.vx *= .7; f.vr *= -.6; continue; } f.y = land; pile.push({ ...f, born: t }); f.dead = true; } }
      // the box opens wide when something is carried toward it
      if (grab && Math.hypot(grab.x - mouth[0], grab.y - mouth[1]) < S * 30) kick = Math.max(kick, 1.2);
      flying = flying.filter(f => !f.dead && f.x > -40 && f.x < w + 40);
      pile = pile.filter(p => t - p.born < .95);
      for (const p of pile) { const u = t - p.born, a = 1 - clamp((u - .25) / .7), sq = u < .14 ? 1 - Math.sin(u / .14 * Math.PI) * .12 : 1;
        x.save(); x.globalAlpha = a; drawIt(x, { ...p, y: p.y + (1 - a) * S * 2, s: p.s * sq * (.86 + .14 * a) }); x.restore(); }
      // the front walls, the * on the left face
      const fr = [[P(0, B, Hb), P(B, B, Hb), P(B, B, 0), P(0, B, 0)], [P(B, B, Hb), P(B, 0, Hb), P(B, 0, 0), P(B, B, 0)]];
      x.save(); x.strokeStyle = BG; x.lineWidth = 2;
      fr.forEach((q, j) => { x.fillStyle = j ? '#a9bfae' : '#f2f1ec'; x.beginPath(); q.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); x.fill(); x.stroke(); });
      const fl = [[P(0, B, Hb), P(B, B, Hb), P(B, B + 6 + kk * .6, Hb + 1 + kk * .8), P(0, B + 6 + kk * .6, Hb + 1 + kk * .8)], [P(B, 0, Hb), P(B, B, Hb), P(B + 6 + kk * .6, B, Hb + 1 + kk * .8), P(B + 6 + kk * .6, 0, Hb + 1 + kk * .8)]];
      fl.forEach((q, j) => { x.fillStyle = j ? '#8fa595' : '#dcdad1'; x.beginPath(); q.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); x.fill(); x.stroke(); });
      const s0 = P(B * .5, B, Hb * .45); x.translate(...s0); x.transform(k, .5, 0, 1, 0, 0); ANYI.star(x, 0, 0, S * 4, 2.6, BG); x.restore();
      for (const f of flying) drawIt(x, f);
      // the suction: short lines rushing into the mouth while it charges
      if (charge > 0 && Math.random() < .35 + charge * .6) streaks.push({ a: Math.random() * Math.PI * 2, r: S * (24 + Math.random() * 22), v: S * (50 + Math.random() * 50) });
      streaks = streaks.filter(s => (s.r -= s.v * dt * (1.4 + charge * 2)) > S * 4);
      if (streaks.length) { x.save(); x.strokeStyle = 'rgba(242,241,236,.4)'; x.lineWidth = 1.4; x.lineCap = 'round'; const cx0 = mouth[0], cy0 = mouth[1] - S * 3;
        for (const s of streaks) { const c = Math.cos(s.a), sn = Math.sin(s.a), L = S * (3 + charge * 5); x.beginPath(); x.moveTo(cx0 + c * s.r, cy0 + sn * s.r * .7); x.lineTo(cx0 + c * (s.r + L), cy0 + sn * (s.r + L) * .7); x.stroke(); } x.restore(); }
      if (grab) { const ex = gx - grab.x; grab.x += ex * Math.min(1, dt * 20); grab.y += (gy - grab.y) * Math.min(1, dt * 20); grab.r += (Math.max(-.6, Math.min(.6, ex * .02)) - grab.r) * Math.min(1, dt * 10); drawIt(x, { ...grab, s: grab.s * 1.18 }); }
      // ---- the pair tag: your coin ⟷ the thing it's paired to, flipping to the next one
      if (cur) { const tw = Math.min(w * .5, 260), th = 56, tx = 10 + mx * -8, ty = 12 + my * -6, compact = tw < 220, f = ease((t - pairAt) / .5), out = hold || shake > .05 ? 0 : clamp((t - pairAt - 3.0) / .35);
        x.save(); rr(x, tx, ty, tw, th, 16); x.fillStyle = '#161c19'; x.fill(); x.strokeStyle = 'rgba(242,241,236,.13)'; x.lineWidth = 1; x.stroke();
        ANYI.draw(x, 'coin', tx + 26, ty + th / 2, 30, { color: GOLD, rot: Math.sin(t * 1.6) * .08 });
        if (!compact) { x.font = '600 12px SG'; x.fillStyle = INK; x.textBaseline = 'middle'; x.fillText('Your coin', tx + 46, ty + th / 2 - 7); x.font = '500 9.5px JB'; x.fillStyle = SAGE; x.fillText('PAIRED TO', tx + 46, ty + th / 2 + 9); }
        const lx0 = tx + (compact ? 46 : 112), lx1 = tx + tw - 44; x.strokeStyle = 'rgba(227,192,106,.5)'; x.setLineDash([2, 4]); x.lineDashOffset = -t * 16; x.beginPath(); x.moveTo(lx0, ty + th / 2); x.lineTo(lx1, ty + th / 2); x.stroke(); x.setLineDash([]);
        const sx = lx0 + (lx1 - lx0) * ((t * .45) % 1); x.fillStyle = GOLD; x.beginPath(); x.arc(sx, ty + th / 2, 2.6, 0, 7); x.fill();
        // the thing flips in (and out before the next one)
        const sc = f * (1 - out); x.save(); x.translate(tx + tw - 24, ty + th / 2); x.scale(1, Math.max(.02, sc)); ANYI.drawT(x, cur, 0, 0, 32); x.restore();
        if (!compact) { x.globalAlpha = sc; x.font = '600 12.5px IN'; x.fillStyle = INK; x.textAlign = 'right'; x.textBaseline = 'middle'; const nm = cur.name.length > 16 ? cur.name.slice(0, 15) + '…' : cur.name; x.fillText(nm, tx + tw - 46, ty + th / 2 - 7);
          x.font = '500 9.5px JB'; x.fillStyle = SAGE; x.fillText(A.px(cur.price) + ' / ' + String(per(cur)).toUpperCase(), tx + tw - 46, ty + th / 2 + 9); x.textAlign = 'left'; x.globalAlpha = 1; }
        x.restore(); }
      // the click label
      labels = labels.filter(l => (l.age += dt) < 2.4);
      for (const l of labels) { const a = Math.min(1, l.age * 4) * (1 - Math.max(0, l.age - 1.8) / .6), yy = mouth[1] - S * 22 - l.age * S * 7; x.save(); x.globalAlpha = Math.max(0, a); x.font = '600 13px JB'; const tw = x.measureText(l.text).width, lx = Math.min(w - tw / 2 - 16, Math.max(tw / 2 + 16, mouth[0]));
        x.fillStyle = GOLD; x.beginPath(); x.roundRect(lx - tw / 2 - 13, yy - 16, tw + 26, 31, 16); x.fill(); x.fillStyle = BG; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText(l.text, lx, yy + 4.5); x.restore(); }
    }); })();

  // ---------------------------------------------------------------- the picture wall: the default picture a coin gets (the box with the
  // real logo or flag of its thing), two rows running opposite ways. A tile opens the launcher with that thing already picked.
  onCatalog(c => { if (!c) return; const r1 = $('#pr1 .run'), r2 = $('#pr2 .run'); if (!r1 || r1.dataset.on) return; r1.dataset.on = 1;
    const tile = t => { const n = c.sol && c.sol.price && t.price ? c.sol.price / t.price : null;
      return `<a class="pic" href="/launch?thing=${encodeURIComponent(t.id)}" aria-label="Launch a coin paired to ${esc(t.name)}"><span class="pin"><span class="pf"><img src="${A.pic(t)}" alt="" width="170" height="170" loading="lazy" decoding="async"><b>${esc(t.name)}</b><small>${t.price != null ? `<em>${px(t.price)}</em> / ${esc(per(t))}` : '&nbsp;'}</small></span>`
        + `<span class="pb" aria-hidden="true">${ANYI.el(t, 44).outerHTML}<small>1 SOL =</small><b>${n ? A.qty(n) : '—'}</b><em>${esc(label(t))}</em><span class="go">Launch it <span class="ar">→</span></span></span></span></a>`; };
    const fill = (el, ids) => { const html = ids.map(id => c.by[id]).filter(Boolean).map(tile).join(''); el.innerHTML = html + html.replace(/<a class="pic"/g, '<a class="pic" aria-hidden="true" tabindex="-1"'); };
    fill(r1, ['nvda', 'bonk', 'jpy', 'eggs', 'tsla', 'btc', 'eur', 'gold', 'aapl', 'wif', 'gbp', 'coffee', 'spy', 'jup']);
    fill(r2, ['usd', 'eth', 'msft', 'gas', 'popcat', 'inr', 'amzn', 'house', 'pengu', 'chf', 'googl', 'bacon', 'meta', 'brl']); });

  // ---------------------------------------------------------------- one SOL, everywhere: a dotted globe (Natural Earth land, public domain)
  // with each currency's real flag on its capital. It turns to face each currency in turn while SOL flies a great-circle arc to it, and
  // where SOL lands, a card shows what one SOL buys there at today's rate. Drag to spin it; point at a flag (or tap a chip) to go there.
  (() => { const cv = $('#wCv'); if (!cv) return; const call = $('#wCall'), lst = $('#wList');
    const COLS = 132, ROWS = 58, LAT0 = 83, LAT1 = -57, LAND = '00000001fffffff800000000040000000.0000001bffffffe003f000000f0000000.000007e7f8ffffe00100006003e000000.00000fe7f807ffe0000003007ff00e000.00000ff77e07ffc00000061fffffff800.03fffffbff83ff8000fe00fffffffffff.e7fffffff3e3fc0001ffbffffffffffff.67fffffff7c3f07803fffffffffffffff.07ffffff07c1e0000ffffffffffffffff.07ffffff07a040000fbfffffffffffef8.00c0ffff87e00000873ffffffffff81c0.02007ffff7f80001c7fffffffffff01c0.00001ffff7fc0003fffffffffffffe100.00001ffffffc0000fffffffffffffe000.00000fffffce0000fffffffffffffa000.00000ffffff000007ffbf7fffffffa000.00000fffff000003fff8f7fffffff6000.00000fffff000003e5fff7ffffffc4000.000007fffe000003c16ff3fffffc84000.000007fffc000001fc0ffffffffcfc000.000003fff8000001fe01fffffffc70000.000001fff0000003fffffffffffe00000.000000fe18000007fffffffffffe00000.000000fe0800000ffffffbfffffc00000.0000007c0000000ffffeff1ffffa00000.0000001c4c00000fffffff1fffe000000.0000001fc580000fffff7e0f8fa000000.00000007c000000ffffffc070fc200000.00000000f000001ffffff00703c200000.000000003180000fffffd80603c300000.000000001ff00007fffff803028100000.0000000007f80007fffff001020900000.0000000007fe00030ffff000070c00000.0000000007ff000007ffe000033c00000.000000000fff800007ffc000033a20000.000000000ffff00007ff800001be3e000.000000000ffff80003ff800000820fc00.0000000007fff80003ff8000007407000.0000000007fff80001ff8000000100800.0000000007fff00001ff8000000032000.0000000003fff00003ff98000000f2000.0000000001fff00003ff30000001ff001.0000000000fff00003fe30000007ff000.0000000000ffe00001fe3000000fff800.0000000000ff800001fe2000001fffc00.0000000000ff000001fc0000001fffc00.0000000000ff000000fc0000000fffc00.0000000001fe000000f80000000fffc00.0000000001fe000000f00000000e1fc00.0000000001f8000000000000000007800.0000000001f0000000000000000003002.0000000001e0000000000000000001004.0000000003c0000000000000000000018.0000000003c0000000000000000000018.0000000003c0000000000010000000000.000000000388000000000000000000000.000000000180000000000000000000000.000000000080000000000000000000000'.split('.').map(h => [...h].map(c => parseInt(c, 16).toString(2).padStart(4, '0')).join('').slice(0, COLS));
    const D = Math.PI / 180, V = (lat, lon) => [Math.cos(lat * D) * Math.sin(lon * D), Math.sin(lat * D), Math.cos(lat * D) * Math.cos(lon * D)];
    const DOTS = []; LAND.forEach((row, r) => { for (let c = 0; c < COLS; c++) if (row[c] === '1') DOTS.push(V(LAT0 - (r + .5) * (LAT0 - LAT1) / ROWS, -180 + (c + .5) * 360 / COLS)); });
    const CAP = [['usd', 38.9, -77], ['cad', 45.4, -75.7], ['mxn', 19.4, -99.1], ['cop', 4.7, -74.1], ['pen', -12, -77], ['brl', -15.8, -47.9], ['clp', -33.4, -70.6], ['ars', -34.6, -58.4], ['isk', 64.1, -21.9], ['gbp', 51.5, -.1], ['eur', 50.1, 8.7], ['sek', 59.3, 18.1], ['pln', 52.2, 21], ['mad', 34, -6.8], ['ghs', 5.6, -.2], ['ngn', 9.1, 7.5], ['egp', 30, 31.2], ['try', 39.9, 32.9], ['kes', -1.3, 36.8], ['zar', -25.7, 28.2], ['sar', 24.7, 46.7], ['aed', 24.5, 54.4], ['pkr', 33.7, 73.1], ['inr', 28.6, 77.2], ['thb', 13.8, 100.5], ['vnd', 21, 105.8], ['sgd', 1.35, 103.8], ['idr', -6.2, 106.8], ['php', 14.6, 121], ['cny', 39.9, 116.4], ['krw', 37.6, 127], ['jpy', 35.7, 139.7], ['aud', -35.3, 149.1], ['nzd', -41.3, 174.8]];
    let pts = [], cur = -1, from = -1, hopT = -9, hold = 0, still = 0, order = [], oi = 0, ripple = -9, rot = 0, tilt = .3, drag = null;
    const spin = ([x, y, z]) => { const c = Math.cos(rot), s = Math.sin(rot), x1 = x * c + z * s, z1 = -x * s + z * c, ct = Math.cos(tilt), st = Math.sin(tilt); return [x1, y * ct - z1 * st, y * st + z1 * ct]; };
    const slerp = (a, b, u) => { const d = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])), om = Math.acos(d); if (om < 1e-4) return a; const sa = Math.sin((1 - u) * om) / Math.sin(om), sb = Math.sin(u * om) / Math.sin(om); return [a[0] * sa + b[0] * sb, a[1] * sa + b[1] * sb, a[2] * sa + b[2] * sb]; };
    const show = i => { const p = pts[i], c = catalog.last; if (!p || !c || !c.sol.price) return; const n = c.sol.price / p.t.price;
      call.innerHTML = `${ANYI.el(p.t, 30).outerHTML}<div><small>1 SOL =</small><b>${A.qty(n)} <em>${esc(p.t.unit)}</em></b><small>${esc(p.t.name)}</small></div>`; call.classList.add('on');
      $$('button', lst).forEach((b, j) => b.classList.toggle('on', j === i)); };
    // by: 'hover' (it's under the pointer: don't turn), 'pick' (a chip: turn to it); either way the tour waits a while
    const go = (i, by) => { if (i === cur) return; from = cur; cur = i; hopT = performance.now() / 1000; if (by) hold = hopT + 7; if (by === 'hover') still = hopT + 7; call.classList.remove('on'); };
    onCatalog(c => { if (!c || pts.length) return; pts = CAP.map(([id, lat, lon]) => ({ t: c.by[id], lat, lon, v: V(lat, lon) })).filter(p => p.t && p.t.price);
      if (!pts.length) { $('#world').classList.add('hide'); return; }
      lst.innerHTML = pts.map(p => `<button type="button">${ANYI.el(p.t, 20).outerHTML}${esc(p.t.unit)}</button>`).join('');
      lst.onclick = e => { const b = e.target.closest('button'); if (b) { still = 0; go([...lst.children].indexOf(b), 'pick'); } };
      order = pts.map((_, i) => i).sort(() => Math.random() - .5); go(order[0]); });
    // where things are on screen (kept from the last frame, for the pointer)
    let geo = { cx: 0, cy: 0, R: 1 }; const at = v => { const q = spin(v); return [geo.cx + q[0] * geo.R, geo.cy - q[1] * geo.R, q[2]]; };
    cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, rot, tilt, moved: false }; try { cv.setPointerCapture(e.pointerId); } catch (er) { } });
    cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
      if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true; rot = drag.rot + dx * .007; tilt = Math.max(-.9, Math.min(.9, drag.tilt + dy * .005)); hold = still = performance.now() / 1000 + 6; return; }
      if (!pts.length || e.pointerType === 'touch') return; let best = -1, bd = 20; pts.forEach((p, i) => { const [px, py, z] = at(p.v); const d = Math.hypot(px - mx, py - my); if (z > .15 && d < bd) { bd = d; best = i; } }); if (best >= 0) go(best, 'hover'); });
    const up = e => { if (!drag) return; if (!drag.moved && pts.length) { const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top; let best = -1, bd = 26; pts.forEach((p, i) => { const [px, py, z] = at(p.v); const d = Math.hypot(px - mx, py - my); if (z > .15 && d < bd) { bd = d; best = i; } }); if (best >= 0) go(best, 'hover'); } drag = null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { drag = null; });
    loop(cv, (T, dt) => { const [x, w, h] = fit(cv); x.clearRect(0, 0, w, h); const t = T / 1000, R = Math.min(w * .46, h * .46), cx = w / 2, cy = h / 2; geo = { cx, cy, R };
      if (pts.length && t > hold && t - hopT > 3.4) { oi = (oi + 1) % order.length; go(order[oi]); }
      const P = pts[cur];
      // turn to face the currency SOL is flying to (shortest way round), unless someone is holding the globe
      if (P && !drag && t >= still) { const tr = -P.lon * D, d = ((tr - rot + Math.PI * 3) % (Math.PI * 2)) - Math.PI; rot += d * Math.min(1, dt * 2.4); tilt += (Math.max(-.5, Math.min(.75, P.lat * D * .75)) - tilt) * Math.min(1, dt * 2.4); }
      else if (!drag && !P) rot += dt * .15;
      // the sphere's edge, then the land: the far side faint, the near side brighter toward the middle
      x.strokeStyle = 'rgba(242,241,236,.09)'; x.lineWidth = 1; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.stroke();
      const dr = Math.max(.7, R * .0072), rt = t - ripple, rr = rt * .95, cv0 = P ? P.v : null;
      for (const d of DOTS) { const q = spin(d); if (q[2] < 0) { if (q[2] > -.35) { x.globalAlpha = .035; x.fillStyle = '#a9bfae'; x.fillRect(cx + q[0] * R - .5, cy - q[1] * R - .5, 1, 1); } continue; }
        let gold = 0; if (cv0 && rt < 1.6) { const ang = Math.acos(Math.max(-1, Math.min(1, d[0] * cv0[0] + d[1] * cv0[1] + d[2] * cv0[2]))), dd = Math.abs(ang - rr); if (dd < .06) gold = (1 - dd / .06) * (1 - rt / 1.6); }
        x.globalAlpha = gold > .05 ? gold : .1 + .34 * q[2]; x.fillStyle = gold > .05 ? GOLD : '#a9bfae'; x.beginPath(); x.arc(cx + q[0] * R, cy - q[1] * R, dr * (.7 + .5 * q[2]) * (gold > .05 ? 1.4 : 1), 0, 7); x.fill(); }
      x.globalAlpha = 1; if (!pts.length) return;
      const u = Math.min(1, (t - hopT) / 1.1), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      if (u >= 1 && !call.classList.contains('on') && P) { show(cur); ripple = t; }
      // the flags on the near side, smaller toward the edge
      const fs = Math.max(14, Math.min(26, R * .085));
      pts.forEach((p, i) => { if (i === cur) return; const [px, py, z] = at(p.v); if (z < .12) return; x.globalAlpha = Math.min(1, (z - .12) * 3); ANYI.drawT(x, p.t, px, py, fs * (.7 + .3 * z)); }); x.globalAlpha = 1;
      if (P) { const [px, py, z] = at(P.v); if (z > 0) { const pop = u >= 1 ? 1 + .35 * Math.max(0, 1 - (t - hopT - 1.1) * 3) : 1; x.save(); x.strokeStyle = GOLD; x.lineWidth = 2; x.beginPath(); x.arc(px, py, fs * .65 * pop, 0, 7); x.stroke(); x.restore(); ANYI.drawT(x, P.t, px, py, fs * 1.5 * pop);
          if (u >= 1) { call.style.left = Math.min(w - 10, Math.max(10, px)) + 'px'; call.style.top = py + 'px'; call.classList.toggle('lf', px > w * .6); call.classList.toggle('dn', py < h * .32); } } }
      // SOL in flight: a great-circle arc lifted off the surface
      if (from >= 0 && u < 1 && P) { const a = pts[from].v, b = P.v; x.save(); x.strokeStyle = 'rgba(227,192,106,.55)'; x.setLineDash([2, 5]); x.lineWidth = 1.3; x.beginPath(); let started = false;
        for (let k = 0; k <= 32; k++) { const q = slerp(a, b, k / 32), lift = 1 + .22 * Math.sin(Math.PI * k / 32), sq = spin(q); if (sq[2] < -.05) { started = false; continue; } const X = cx + sq[0] * R * lift, Y = cy - sq[1] * R * lift; started ? x.lineTo(X, Y) : x.moveTo(X, Y); started = true; } x.stroke(); x.restore();
        const q = slerp(a, b, e), lift = 1 + .22 * Math.sin(Math.PI * e), sq = spin(q); if (sq[2] > -.1) ANYI.drawT(x, SOLT, cx + sq[0] * R * lift, cy - sq[1] * R * lift, fs * 1.25); } }); })();

  // ---------------------------------------------------------------- the close: a case opening. A strip of real things spins past a marker,
  // slows down and stops on one; that one is the coin you'd get, with its picture and what one SOL buys of it right now.
  (() => { const b = $('#cDice'), out = $('#cRes'); if (!b) return; let busy = false;
    b.onclick = async () => { if (busy) return; const c = await catalog().catch(() => null); if (!c) return; busy = true; b.classList.add('roll'); b.disabled = true;
      const pool = c.things.filter(t => t.price != null && !String(t.id).startsWith('m-')), pick = () => pool[(Math.random() * pool.length) | 0];
      const N = 46, WIN = 40, tiles = Array.from({ length: N }, pick), t = tiles[WIN];
      out.innerHTML = `<div class="case"><i class="cmark" aria-hidden="true"></i><div class="ctrack">${tiles.map((x, i) => `<div class="ctile${['crypto', 'memes'].includes(x.cat) ? ' hot' : ''}" data-i="${i}">${ANYI.el(x, 48).outerHTML}<b>${esc(x.name)}</b></div>`).join('')}</div></div>`;
      const case_ = $('.case', out), track = $('.ctrack', out), tile = $('.ctile', track), tw = tile.getBoundingClientRect().width + 10, off = case_.clientWidth / 2 - tw / 2 + 5;
      const end = -(WIN * tw - off) - (Math.random() - .5) * tw * .7, dur = RM ? 0 : 4200;
      track.style.transform = `translateX(${off}px)`; void track.offsetWidth;
      track.style.transition = `transform ${dur}ms cubic-bezier(.08,.82,.17,1)`; track.style.transform = `translateX(${end}px)`;
      // the marker ticks as each tile passes it
      const mark = $('.cmark', out); let lastI = -1, t0 = performance.now(); const tick = T => { const m = new DOMMatrix(getComputedStyle(track).transform), i = Math.round((off - m.m41) / tw); if (i !== lastI) { lastI = i; mark.classList.remove('tk'); void mark.offsetWidth; mark.classList.add('tk'); } if (T - t0 < dur + 100) requestAnimationFrame(tick); }; if (!RM) requestAnimationFrame(tick);
      await sleep(dur + 150); const win = $(`.ctile[data-i="${WIN}"]`, track); if (win) win.classList.add('win'); case_.classList.add('done');
      const n = c.sol.price ? c.sol.price / t.price : null; await sleep(RM ? 0 : 450);
      out.insertAdjacentHTML('beforeend', `<a class="ccoin" href="/launch?thing=${encodeURIComponent(t.id)}"><img src="${A.pic(t)}" alt="" width="92" height="92"><div><small>Your coin, paired to</small><b>${esc(t.name)}</b><em>${n ? `1 SOL = ${A.qty(n)} ${esc(label(t))}` : esc(t.src || '')}</em></div><span class="btn gold sm">Launch it <span class="ar">→</span></span></a>`);
      if (A.burst) A.burst(t); b.classList.remove('roll'); b.disabled = false; b.lastChild.textContent = 'Spin again'; busy = false; }; })();

  // ---------------------------------------------------------------- a section index down the right edge on wide screens: where you are, one click to anywhere
  (() => { const secs = $$('main section.sec[id]').filter(s => $('.kick', s)); if (secs.length < 4 || !window.IntersectionObserver) return;
    const nav = document.createElement('nav'); nav.className = 'sidx'; nav.setAttribute('aria-label', 'Sections');
    nav.innerHTML = secs.map(s => { const k = $('.kick', s).textContent.replace('✱', '').trim(), m = k.match(/^(\d+)\s*·\s*(.*)$/); return `<a href="#${s.id}"><i>${m ? m[1] : '·'}</i><span>${esc(m ? m[2] : k)}</span></a>`; }).join('');
    document.body.append(nav); const links = $$('a', nav);
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach((a, i) => a.classList.toggle('on', secs[i] === e.target)); }), { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(s => io.observe(s));
    const vis = () => nav.classList.toggle('show', scrollY > innerHeight * .8 && scrollY < document.documentElement.scrollHeight - innerHeight * 1.6); addEventListener('scroll', vis, { passive: true }); vis(); })();

  // ---------------------------------------------------------------- cards lean toward the pointer
  if (!RM && matchMedia('(hover: hover)').matches) { const SEL = '.pic, .yr, .stn, .ucell'; let el = null;
    addEventListener('pointermove', e => { const c = e.target.closest && e.target.closest(SEL); if (el && el !== c) { el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); } el = c; if (!c) return;
      const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5; c.style.setProperty('--rx', (px * 9).toFixed(2) + 'deg'); c.style.setProperty('--ry', (py * -9).toFixed(2) + 'deg'); }, { passive: true }); }

  // ---------------------------------------------------------------- tickers: everything with its live price
  onCatalog(c => { if (!c) return; const row = (el, list) => { const html = list.filter(t => t.price != null).map(t => `<a class="it" href="/thing?id=${t.id}">${ANYI.el(t, 22).outerHTML}<b>${esc(t.name)}</b><em>${px(t.price)}</em><span>/ ${esc(per(t))}</span></a>`).join(''); el.innerHTML = html + html; };
    const a = ['eggs', 'gold', 'tsla', 'coffee', 'nvda', 'gas', 'bacon', 'aapl', 'milk', 'spy', 'bananas', 'mstr', 'power', 'cheese', 'hood', 'beef', 'gld', 'rice'].map(id => c.by[id]).filter(Boolean);
    const b = ['eur', 'jpy', 'btc', 'gbp', 'bonk', 'chf', 'wif', 'try', 'eth', 'inr', 'popcat', 'brl', 'jup', 'ngn', 'fartcoin', 'krw', 'trump', 'mxn'].map(id => c.by[id]).filter(Boolean);
    const r1 = $('#t1 .run'), r2 = $('#t2 .run'); if (r1 && !r1.dataset.on) { r1.dataset.on = 1; row(r1, a); row(r2, b); } });

  // ---------------------------------------------------------------- the four stations
  const ST = {
    type(x, w, h, t) { const bw = w * .92, bx = (w - bw) / 2, by = h * .14, words = ['eggs', 'gold', 'the yen', 'BONK'], i = Math.floor(t / 2.4) % words.length, u = (t % 2.4) / 2.4, wd = words[i], n = Math.min(wd.length, Math.floor(u * 10));
      x.fillStyle = '#0a0d0c'; x.strokeStyle = 'rgba(242,241,236,.2)'; x.lineWidth = 1.2; x.beginPath(); x.roundRect(bx, by, bw, 40, 20); x.fill(); x.stroke();
      x.font = '500 11px JB'; x.fillStyle = SAGE; x.fillText('PAIR IT TO', bx + 16, by + 24); x.font = '500 16px IN'; x.fillStyle = INK; x.fillText(wd.slice(0, n), bx + 104, by + 26);
      if ((t * 2 | 0) % 2) x.fillRect(bx + 106 + x.measureText(wd.slice(0, n)).width, by + 12, 2, 18);
      if (u > .55) { const a = clamp((u - .55) * 5); x.globalAlpha = a; x.fillStyle = '#1b221e'; x.beginPath(); x.roundRect(bx, by + 50 + (1 - a) * 6, bw, 46, 14); x.fill();
        { const c = catalog.last, tt = c && c.by[['eggs', 'gold', 'jpy', 'bonk'][i]]; if (tt) ANYI.drawT(x, tt, bx + 24, by + 73 + (1 - a) * 6, 26); else if (i < 2) ANYI.draw(x, ['egg', 'gold'][i], bx + 24, by + 73 + (1 - a) * 6, 26); } x.font = '600 13px IN'; x.fillStyle = INK; x.fillText(['Eggs', 'Gold', 'Japanese Yen', 'BONK'][i], bx + 46, by + 70 + (1 - a) * 6);
        x.font = '500 10px JB'; x.fillStyle = SAGE; x.fillText(['DOZENS', 'GRAMS', 'JPY', 'BONK'][i], bx + 46, by + 85 + (1 - a) * 6); x.globalAlpha = 1; } },
    stamp(x, w, h, t) { const u = (t % 3) / 3, cx = w / 2, cy = h * .52, cw = w * .62, ch = 76;
      x.fillStyle = '#1b221e'; x.strokeStyle = 'rgba(242,241,236,.2)'; x.lineWidth = 1.2; x.beginPath(); x.roundRect(cx - cw / 2, cy - ch / 2, cw, ch, 14); x.fill(); x.stroke();
      ANYI.draw(x, 'coin', cx - cw / 2 + 32, cy, 40, { color: GOLD }); x.font = '600 14px SG'; x.fillStyle = INK; x.fillText('Your coin', cx - cw / 2 + 58, cy - 4); x.font = '500 10px JB'; x.fillStyle = SAGE; x.fillText('ONE SIGNATURE', cx - cw / 2 + 58, cy + 12);
      // the tag on a string
      x.strokeStyle = 'rgba(242,241,236,.4)'; x.beginPath(); x.moveTo(cx + cw / 2 - 8, cy - ch / 2 + 10); x.quadraticCurveTo(cx + cw / 2 + 14, cy - ch / 2 - 10, cx + cw / 2 + 18, cy - ch / 2 - 24); x.stroke(); ANYI.draw(x, 'egg', cx + cw / 2 + 20, cy - ch / 2 - 36, 26);
      const s = u < .3 ? 0 : u < .42 ? (u - .3) / .12 : 1, sc = u < .42 ? 2.2 - 1.2 * ease(s) : 1 + .08 * Math.max(0, 1 - (u - .42) * 8);
      if (u > .3) { x.save(); x.translate(cx + 22, cy + 2); x.rotate(-.18); x.scale(sc, sc); x.globalAlpha = clamp((u - .3) * 8) * (u > .9 ? 1 - (u - .9) * 10 : 1); x.strokeStyle = GOLD; x.lineWidth = 2.2; x.beginPath(); x.roundRect(-44, -15, 88, 30, 6); x.stroke(); x.font = '700 14px JB'; x.fillStyle = GOLD; x.textAlign = 'center'; x.textBaseline = 'middle'; x.letterSpacing = '3px'; x.fillText('PAIRED', 2, 1); x.restore(); } },
    fees(x, w, h, t) { const bx = w / 2, by = h * .78, cols = ['#f2c94c', '#f28ab2', '#7cc7f2', '#a7e07a'];
      x.strokeStyle = INK; x.lineWidth = 1.5; x.beginPath(); x.moveTo(bx - 34, by - 26); x.lineTo(bx - 34, by + 14); x.lineTo(bx + 34, by + 14); x.lineTo(bx + 34, by - 26); x.stroke();
      ANYI.star(x, bx, by - 4, 9, 2, INK);
      for (let i = 0; i < 4; i++) { const p = ((t * .55 + i / 4) % 1), cx = w * .18 + i * w * .21, cy = h * .12 + Math.sin(t * 2 + i) * 4; x.save(); x.fillStyle = cols[i]; x.beginPath(); x.arc(cx, cy, 13, 0, 7); x.fill(); x.restore();
        const fx = cx + (bx - cx) * ease(p), fy = cy + 18 + (by - 34 - cy - 18) * p * p; x.globalAlpha = 1 - clamp((p - .85) * 7); x.fillStyle = GOLD; x.beginPath(); x.arc(fx, fy, 3.2, 0, 7); x.fill(); x.globalAlpha = 1; }
      x.font = '600 12px JB'; x.fillStyle = GOLD; x.textAlign = 'center'; x.fillText('1%', bx, by + 34); x.textAlign = 'left'; },
    pile(x, w, h, t) { const u = (t % 5) / 5, n = Math.floor(ease(u * 1.25) * 14), base = h * .86, keys = ['egg', 'egg', 'egg', 'egg', 'egg', 'egg', 'egg'];
      x.strokeStyle = 'rgba(242,241,236,.25)'; x.beginPath(); x.moveTo(w * .1, base + 12); x.lineTo(w * .9, base + 12); x.stroke();
      for (let i = 0; i < n; i++) { const row = [0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 3][i], col = [0, 1, 2, 3, 4, 0, 1, 2, 3, 0, 1, 2, 0, 1][i], cnt = [5, 4, 3, 2][row];
        const cx = w / 2 + (col - (cnt - 1) / 2) * 26, cy = base - row * 24; ANYI.draw(x, keys[i % keys.length], cx, cy, 26); }
      x.font = '600 20px SG'; x.fillStyle = INK; x.textAlign = 'center'; x.fillText(`${Math.round(ease(u * 1.25) * 3104).toLocaleString('en-US')} dozen`, w / 2, h * .2); x.font = '500 10px JB'; x.fillStyle = SAGE; x.fillText('COUNTED AT THE LIVE PRICE · EXAMPLE', w / 2, h * .2 + 18); x.textAlign = 'left'; },
  };
  $$('canvas[data-st]').forEach(cv => { const f = ST[cv.dataset.st]; loop(cv, T => { const [x, w, h] = fit(cv); x.clearRect(0, 0, w, h); f(x, w, h, T / 1000); }); });

  // ---------------------------------------------------------------- what one SOL buys: live, with count-ups
  (() => { const grid = $('#uGrid'); if (!grid) return; const SETS = { mix: ['eggs', 'gold', 'tsla', 'jpy', 'coffee', 'bonk', 'gas', 'btc'], everyday: ['eggs', 'milk', 'coffee', 'bread', 'bananas', 'bacon', 'gas', 'power'], money: ['eur', 'jpy', 'gbp', 'try', 'inr', 'ngn', 'krw', 'brl'], stocks: ['tsla', 'nvda', 'aapl', 'msft', 'amzn', 'meta', 'spy', 'mstr'], crypto: ['btc', 'eth', 'bonk', 'wif', 'popcat', 'fartcoin', 'jup', 'trump'], energy: ['wti', 'brent', 'natgas', 'gas', 'diesel', 'jetfuel', 'power', 'uranium'], farm: ['cocoa', 'arabica', 'wheat', 'corn', 'cattle', 'salmon', 'cotton', 'oliveoil'], life: ['house', 'work', 'income', 'gold', 'eggs', 'beer', 'coffee', 'wine'] };
    let set = 'mix', shown = {}; const amt = $('#uAmt'), rng = $('#uRng');
    const fromR = v => +(Math.pow(10, -1 + 3 * v / 100)).toPrecision(2), toR = s => clamp((Math.log10(s) + 1) / 3) * 100;
    rng.oninput = () => { amt.value = fromR(+rng.value); draw(); }; amt.oninput = () => { const s = +amt.value; if (s > 0) rng.value = toR(s); draw(); };
    $('#uSeg').onclick = e => { const b = e.target.closest('button'); if (!b) return; set = b.dataset.c; $$('#uSeg button').forEach(z => z.classList.toggle('on', z === b)); grid.innerHTML = ''; shown = {}; draw(); };
    function draw() { const c = catalog.last; if (!c) return; const sol = c.sol.price, s = Math.max(0, +amt.value || 0); $('#uUsd').textContent = sol ? `${usd(s * sol)} · SOL ${usd(sol)} on Jupiter` : 'SOL price unavailable';
      const list = SETS[set].map(id => c.by[id]).filter(Boolean);
      if (!grid.children.length) grid.innerHTML = list.map((t, i) => `<a class="card ucell rv vis" href="/thing?id=${t.id}" data-id="${t.id}"><div class="top"><span class="ic"></span><span class="unit ${t.held ? 'held' : 'counted'}">${t.held ? 'held' : 'counted'}</span></div><b>—</b><small>${esc(label(t))}</small><span class="pr">${px(t.price)} per ${esc(per(t))}</span></a>`).join('');
      list.forEach(t => { const el = grid.querySelector(`[data-id="${t.id}"]`); if (!el) return; const ic = el.querySelector('.ic'); if (!ic.firstChild) ic.append(ANYI.el(t, 34));
        const v = sol && t.price ? s * sol / t.price : null, b = el.querySelector('b'); if (v == null) { b.textContent = '—'; return; }
        const from = shown[t.id] ?? 0; shown[t.id] = v; if (RM) { b.textContent = qty(v); return; } const t0 = performance.now(); const step = T => { const u = ease((T - t0) / 650); b.textContent = qty(from + (v - from) * u); if (u < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }); }
    onCatalog(c => { catalog.last = c; const ch = $('#uChip'); if (!c) { ch.innerHTML = '<i class="d off"></i>Prices offline'; return; } ch.innerHTML = `<i class="d"></i>Live · ${c.count} things`; $('#uSrc').textContent = 'Sources: Jupiter · open.er-api.com · US BLS'; draw(); });
  })();

  // ---------------------------------------------------------------- the two lanes
  // the things on each lane are the real ones from the shelf (logos and flags); before the catalog is in, only the drawn groceries
  // each lane is a little machine now: SOL rides a belt into the press (Jupiter, out comes the real token) or the vault (USDC set aside,
  // out comes the thing, counted), then drops into the box. Tap a lane to feed it more SOL.
  const lane = (id, held) => { const cv = $(id); if (!cv) return; const ids = held ? ['usd', 'gold', 'tsla', 'btc', 'bonk'] : ['eggs', 'coffee', 'gas', 'jpy', 'bacon'], dk = held ? [null, 'gold', null, null, null] : ['egg', 'coffee', 'gas', null, 'bacon'];
    let items = [], tNext = 0, sim = 0, oi = 0, press = -9, dial = 0, dialTo = 0, boxK = 0, lastOut = null, W = 0;
    const add = (X, fall) => { if (items.length < 14) items.push({ x: X, y: fall ? -24 : null, vy: 0, out: false, th: null, k: null, r: 0 }); };
    cv.style.cursor = 'pointer'; cv.addEventListener('click', e => { const r = cv.getBoundingClientRect(); add(Math.max(12, Math.min(W * .3, e.clientX - r.left)), true); });
    loop(cv, (T, dt) => { const [x, w, h] = fit(cv); x.clearRect(0, 0, w, h); W = w; const t = T / 1000, c = catalog.last; dt = Math.min(dt, .05);
      const by = Math.round(h * .66), x0 = w * .03, bx = w * .9, x1 = bx - 14, mx = w * .47, v = Math.max(42, w * .1), sz = Math.min(26, w * .075), top = by - sz / 2 - 1, mY = by + 14;
      sim += dt; if (sim > tNext) { tNext = sim + 1.05; add(x0 + 8, false); }
      // the belt: rollers at each end, dashes riding along the top
      x.strokeStyle = 'rgba(242,241,236,.28)'; x.lineWidth = 1.3; x.beginPath(); x.roundRect(x0, by, x1 - x0, 10, 5); x.stroke();
      x.save(); x.beginPath(); x.rect(x0 + 5, by - 1, x1 - x0 - 10, 3); x.clip(); x.strokeStyle = 'rgba(242,241,236,.4)'; x.setLineDash([5, 7]); x.lineDashOffset = -t * v; x.beginPath(); x.moveTo(x0, by + .5); x.lineTo(x1, by + .5); x.stroke(); x.restore();
      for (const rx of [x0 + 5, x1 - 5]) { x.save(); x.translate(rx, by + 5); x.rotate(t * v / 5); x.strokeStyle = 'rgba(242,241,236,.45)'; x.beginPath(); x.arc(0, 0, 3.6, 0, 7); x.moveTo(-3.6, 0); x.lineTo(3.6, 0); x.stroke(); x.restore(); }
      // the box at the end: a back flap, the front with its star, a flap that kicks when something lands
      boxK = Math.max(0, boxK - dt * 3.2); const kw = Math.sin(boxK * Math.PI) * .5;
      x.save(); x.fillStyle = '#8fa595'; x.strokeStyle = BG; x.lineWidth = 1.5; x.beginPath(); x.moveTo(bx - 24, mY); x.lineTo(bx - 20, mY - 12 - kw * 8); x.lineTo(bx + 20, mY - 12 - kw * 8); x.lineTo(bx + 24, mY); x.closePath(); x.fill(); x.stroke(); x.restore();
      // the things: SOL before the machine, the thing after it
      for (const it of items) {
        if (it.y == null) it.y = top;
        if (it.x > x1 || it.y < top) { it.vy += 900 * dt; it.y += it.vy * dt; if (it.x <= x1 && it.y >= top) { it.y = top; it.vy = 0; } }
        it.x += (it.y <= top + .5 || it.x > x1 ? v : v * .3) * dt;
        if (!it.out && it.x >= mx) { it.out = true; const j = oi++ % ids.length; it.th = c && c.by[ids[j]]; it.k = dk[j]; lastOut = it.th || lastOut; if (held) press = t; else dialTo += Math.PI / 4; }
        if (it.x > x1 && it.y > mY + 4) { it.dead = true; boxK = 1; } }
      items = items.filter(it => !it.dead);
      // coins on the belt queue up instead of riding through each other
      items.sort((p, q) => q.x - p.x); for (let j = 1; j < items.length; j++) { const a = items[j - 1], b2 = items[j]; if (a.x <= x1 && a.y >= top - .5 && b2.y >= top - .5 && b2.x > a.x - sz * .95) b2.x = a.x - sz * .95; }
      for (const it of items) { const yy = it.y;
        if (!it.out) { x.fillStyle = '#1b221e'; x.beginPath(); x.arc(it.x, yy, sz * .42, 0, 7); x.fill(); x.font = `600 ${Math.max(7, sz * .3)}px JB`; x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SOL', it.x, yy + .5); ANYI.drawT(x, SOLT, it.x, yy, sz); }
        else if (it.th) ANYI.drawT(x, it.th, it.x, yy, sz); else if (it.k) ANYI.draw(x, it.k, it.x, yy, sz * .95); }
      x.save(); x.fillStyle = INK; x.strokeStyle = BG; x.lineWidth = 1.5; x.beginPath(); x.rect(bx - 24, mY, 48, Math.min(32, h - mY - 4)); x.fill(); x.stroke(); ANYI.star(x, bx, mY + Math.min(32, h - mY - 4) / 2, 7, 1.8, BG);
      x.fillStyle = '#a9bfae'; x.beginPath(); x.moveTo(bx + 24, mY); x.lineTo(bx + 38 + kw * 4, mY - 16 - kw * 10); x.lineTo(bx + 30 + kw * 4, mY - 20 - kw * 10); x.lineTo(bx + 20, mY); x.closePath(); x.fill(); x.stroke(); x.restore();
      // the machine
      const gw = Math.min(64, w * .19), col = held ? '#5fd38d' : GOLD; x.textAlign = 'center'; x.textBaseline = 'middle';
      if (held) { // the press: a gantry over the belt; the head stamps each coin into the real token
        const u = t - press, dn = u < .07 ? u / .07 : u < .14 ? 1 : Math.max(0, 1 - (u - .14) / .28), hy = by - 58 + dn * (58 - sz - 6);
        x.fillStyle = '#0a0d0c'; x.strokeStyle = 'rgba(95,211,141,.5)'; x.lineWidth = 1.4; x.beginPath(); x.roundRect(mx - gw, by - 86, gw * 2, 24, 7); x.fill(); x.stroke();
        x.strokeStyle = 'rgba(242,241,236,.3)'; x.beginPath(); x.moveTo(mx - gw + 6, by - 62); x.lineTo(mx - gw + 6, by); x.moveTo(mx + gw - 6, by - 62); x.lineTo(mx + gw - 6, by); x.stroke();
        x.strokeStyle = 'rgba(242,241,236,.55)'; x.lineWidth = 3; x.beginPath(); x.moveTo(mx, by - 62); x.lineTo(mx, hy); x.stroke();
        x.fillStyle = '#5fd38d'; x.beginPath(); x.roundRect(mx - sz * .7, hy, sz * 1.4, 7, 2); x.fill();
        if (u < .3) { x.strokeStyle = 'rgba(242,241,236,.7)'; x.lineWidth = 1.2; for (const sgn of [-1, 1]) for (let q = 0; q < 3; q++) { const a = sgn * (.4 + q * .45), r0 = sz * .75 + u * 60; x.beginPath(); x.moveTo(mx + Math.sin(a) * r0, top + Math.cos(a) * r0 * .3 - 4); x.lineTo(mx + Math.sin(a) * (r0 + 6), top + Math.cos(a) * (r0 + 6) * .3 - 4); x.stroke(); } }
        x.fillStyle = col; x.font = `600 ${w < 360 ? 9 : 10.5}px JB`; x.fillText('JUPITER SWAP', mx, by - 74); }
      else { // the vault: a strongbox over the belt, its dial turns as each coin goes in
        dial += (dialTo - dial) * Math.min(1, dt * 7); const vt = by - 88, vb = by + 6;
        x.fillStyle = '#0a0d0c'; x.strokeStyle = 'rgba(227,192,106,.5)'; x.lineWidth = 1.4; x.beginPath(); x.roundRect(mx - gw, vt, gw * 2, vb - vt, 9); x.fill(); x.stroke();
        x.fillStyle = col; x.font = `600 ${w < 360 ? 9 : 10.5}px JB`; x.fillText('USDC, SET ASIDE', mx, vt + 14);
        const dr = Math.min(19, (vb - vt) * .26), dy0 = vt + 14 + (vb - vt - 14) / 2 + 2; x.strokeStyle = 'rgba(227,192,106,.8)'; x.lineWidth = 1.5; x.beginPath(); x.arc(mx, dy0, dr, 0, 7); x.stroke();
        for (let q = 0; q < 8; q++) { const a = dial + q * Math.PI / 4; x.beginPath(); x.moveTo(mx + Math.cos(a) * dr * .62, dy0 + Math.sin(a) * dr * .62); x.lineTo(mx + Math.cos(a) * dr * (q ? .82 : .95), dy0 + Math.sin(a) * dr * (q ? .82 : .95)); x.stroke(); }
        x.fillStyle = GOLD; x.beginPath(); x.arc(mx, dy0, 2.6, 0, 7); x.fill(); }
      // what comes out, said plainly: the real token, or the live count of one SOL in the thing's own unit
      x.textAlign = 'right'; x.textBaseline = 'alphabetic'; x.font = '600 12px JB';
      if (held) { x.fillStyle = '#5fd38d'; x.fillText('the real token', w - 4, 16); }
      else if (c && c.sol.price && lastOut && lastOut.price) { x.fillStyle = GOLD; x.fillText(`1 SOL = ${qty(c.sol.price / lastOut.price)} ${label(lastOut)}`, w - 4, 16); x.font = '500 9.5px JB'; x.fillStyle = 'rgba(242,241,236,.45)'; x.fillText('COUNTED · LIVE', w - 4, 31); }
      x.textAlign = 'left'; x.textBaseline = 'alphabetic'; }); };
  lane('#laneA', true); lane('#laneB', false);
  onCatalog(c => { if (!c) return; const fill = (el, ids) => { if (el.dataset.on) return; el.dataset.on = 1; ids.map(id => c.by[id]).filter(Boolean).forEach(t => { const s = document.createElement('span'); s.append(ANYI.el(t, 22)); s.append(t.held ? t.held.symbol : t.name); el.append(s); }); };
    fill($('#egA'), ['usd', 'eur', 'gold', 'tsla', 'btc', 'bonk']); fill($('#egB'), ['eggs', 'coffee', 'gas', 'jpy', 'bacon', 'power']); });

  // ---------------------------------------------------------------- pair it to a coin: a small coin feeding a big one, and a real lookup
  let target = null;
  // the three side-coins are real orbits now: drag one and fling it, tap anywhere to kick the nearest. Close passes buy; a hit thumps.
  (() => { const cv = $('#pcCv'); if (!cv) return; const CYC = ['bonk', 'wif', 'popcat', 'jup']; let sparks = [], pulse = 0, ci = 0, tc = 0, grabbed = null, held = false, hist = [], lastT = 0, geo = null; const imgs = {};
    const TILT = .3, REL = [1, .8, 1.12], coins = [0, 1, 2].map(i => ({ i, u: 0, v: 0, vu: 0, vv: 0, tr: [], cd: 0, set: false, a0: i * 2.094 }));
    const logo = t => { if (!t || !t.logo) return null; let i = imgs[t.logo]; if (!i) { i = imgs[t.logo] = new Image(); i.referrerPolicy = 'no-referrer'; i.src = t.logo; } return i.complete && i.naturalWidth ? i : null; };
    const pt = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const scr = c => geo ? [geo.bx + c.u, geo.by + c.v * TILT] : [0, 0];
    const near = (X, Y, reach) => { let best = null, bd = Infinity; for (const c of coins) { const [sx, sy] = scr(c), d = Math.hypot(sx - X, sy - Y); if (d < bd) { bd = d; best = c; } } return bd < reach ? best : (reach === Infinity ? best : null); };
    cv.addEventListener('pointerdown', e => { if (!geo) return; held = false; const [X, Y] = pt(e), c = near(X, Y, geo.R * .42 + 14);
      if (c) { grabbed = c; held = true; hist = [[c.u, c.v, performance.now()]]; try { cv.setPointerCapture(e.pointerId); } catch (er) { } cv.style.cursor = 'grabbing'; } });
    cv.addEventListener('click', e => { if (held) { held = false; return; } if (!geo) return; const [X, Y] = pt(e), k = near(X, Y, Infinity); if (!k) return; const r = Math.hypot(k.u, k.v) || 1, s = Math.sign(k.u * k.vv - k.v * k.vu) || 1; k.vu += (-k.v / r * s * 1.05 + k.u / r * .3) * geo.vc; k.vv += (k.u / r * s * 1.05 + k.v / r * .3) * geo.vc; k.fl = lastT; });
    cv.addEventListener('pointermove', e => { if (!geo) return; const [X, Y] = pt(e);
      if (grabbed) { grabbed.u = Math.max(-geo.bx + 12, Math.min(geo.bx - 12, X - geo.bx)); grabbed.v = Math.max(-geo.r0 * 1.8, Math.min(geo.r0 * 1.8, (Y - geo.by) / TILT)); hist.push([grabbed.u, grabbed.v, performance.now()]); if (hist.length > 6) hist.shift(); }
      else if (e.pointerType !== 'touch') cv.style.cursor = near(X, Y, geo.R * .42 + 14) ? 'grab' : 'pointer'; });
    const let_go = () => { if (!grabbed) return; const a = hist[0], b = hist[hist.length - 1], dts = Math.max(16, b[2] - a[2]) / 1000; let vu = (b[0] - a[0]) / dts, vv = (b[1] - a[1]) / dts; const m = Math.hypot(vu, vv), cap = geo.vc * 2.4; if (m > cap) { vu *= cap / m; vv *= cap / m; }
      grabbed.vu = vu; grabbed.vv = vv; grabbed.fl = lastT; grabbed = null; cv.style.cursor = 'grab'; };
    cv.addEventListener('pointerup', let_go); cv.addEventListener('pointercancel', let_go);
    loop(cv, (T, dt) => { const [x, w, h] = fit(cv); x.clearRect(0, 0, w, h); const t = T / 1000, c = catalog.last; lastT = t; dt = Math.min(dt, .033);
      // until you look one up, the big coin cycles through real ones from the shelf
      if (!target && c && t - tc > 3.2) { tc = t; ci = (ci + 1) % CYC.length; }
      const show = target || (c && c.by[CYC[ci]]) || null, bx = w * .5, by = h * .44, R = Math.min(w * .17, h * .22), r0 = Math.min(w * .4, R * 2.6, bx - R * .62 - 8), GM = .2025 * r0 * r0 * r0, vc = Math.sqrt(GM / r0);
      geo = { bx, by, R, r0, vc };
      for (const k of coins) if (!k.set) { const rr = Math.min(r0 * REL[k.i], bx - R * .62 - 8), s = Math.sqrt(GM / rr); k.u = Math.cos(k.a0) * rr; k.v = Math.sin(k.a0) * rr; k.vu = -Math.sin(k.a0) * s; k.vv = Math.cos(k.a0) * s; k.set = true; }
      // gravity, a soft floor round the big coin, and a slow pull back to a tidy orbit once a fling has played out
      for (const k of coins) { if (k === grabbed) { k.tr.push(scr(k)); if (k.tr.length > 28) k.tr.shift(); continue; }
        const d = Math.hypot(k.u, k.v) || 1, g = GM / (d * d + R * R * .25); k.vu -= k.u / d * g * dt; k.vv -= k.v / d * g * dt;
        if (t - (k.fl || -9) > 2.2) { const want = Math.min(r0 * REL[k.i], bx - R * .62 - 8), s = Math.sign(k.u * k.vv - k.v * k.vu) || 1, vt = Math.sqrt(GM / d), tu = -k.v / d * s * vt, tv = k.u / d * s * vt, bl = 1 - Math.exp(-dt * .5);
          k.vu += (tu - k.vu) * bl; k.vv += (tv - k.vv) * bl; k.vu += -k.u / d * (d - want) * .35 * dt; k.vv += -k.v / d * (d - want) * .35 * dt; }
        k.u += k.vu * dt; k.v += k.vv * dt;
        const hitR = R * 1.08; if (Math.hypot(k.u, k.v) < hitR) { const dd = Math.hypot(k.u, k.v) || 1, nu = k.u / dd, nv = k.v / dd, vr = k.vu * nu + k.vv * nv; k.u = nu * hitR; k.v = nv * hitR; if (vr < 0) { k.vu -= 1.55 * vr * nu; k.vv -= 1.55 * vr * nv; pulse = 1; } }
        // a close pass is a round landing: a buy flies in
        k.cd -= dt; if (Math.hypot(k.u, k.v) < R * 1.45 && k.cd <= 0) { k.cd = .45; sparks.push({ x0: bx + k.u, y0: by + k.v * TILT, u: 0 }); }
        // the card's edges are walls: a hard fling ricochets round the well
        const m = R * .3 + 6, sx = bx + k.u, sy = by + k.v * TILT;
        if (sx < m) { k.u = m - bx; k.vu = Math.abs(k.vu) * .8; } else if (sx > w - m) { k.u = w - m - bx; k.vu = -Math.abs(k.vu) * .8; }
        if (sy < m) { k.v = (m - by) / TILT; k.vv = Math.abs(k.vv) * .8; } else if (sy > h - m - 20) { k.v = (h - m - 20 - by) / TILT; k.vv = -Math.abs(k.vv) * .8; }
        k.tr.push(scr(k)); if (k.tr.length > 28) k.tr.shift(); }
      x.save(); x.strokeStyle = 'rgba(242,241,236,.12)'; x.setLineDash([4, 6]); x.beginPath(); x.ellipse(bx, by, r0, r0 * TILT, 0, 0, 7); x.stroke(); x.restore();
      // trails: crisp dots, spaced out by speed
      for (const k of coins) { const n = k.tr.length; for (let j = 0; j < n - 1; j += 2) { const [tx, ty] = k.tr[j]; x.globalAlpha = (j / n) * .5; x.fillStyle = k.i === 0 ? GOLD : SAGE; x.beginPath(); x.arc(tx, ty, 1.7, 0, 7); x.fill(); } } x.globalAlpha = 1;
      const size = k => R * .62 * (.72 + .28 * clamp((k.v / r0 + 1) / 2)), drawSide = k => { const [sx, sy] = scr(k), s = size(k); ANYI.draw(x, 'coin', sx, sy, k === grabbed ? s * 1.15 : s, { color: '#e3c06a', rot: k === grabbed ? Math.sin(t * 9) * .08 : 0 }); if (k.i === 0) { x.font = '500 10px JB'; x.fillStyle = SAGE; x.textAlign = 'center'; x.fillText('YOUR COIN', sx, sy + s * .8 + 4); } };
      coins.filter(k => k.v < 0).forEach(drawSide);
      pulse = Math.max(0, pulse - dt * 2.5); const pr = R * (1 + pulse * .07);
      x.save(); x.translate(bx + (pulse > .5 ? (Math.random() - .5) * pulse * 4 : 0), by); x.fillStyle = '#a8862f'; x.beginPath(); x.arc(4, 5, pr, 0, 7); x.fill(); x.fillStyle = '#1b221e'; x.beginPath(); x.arc(0, 0, pr, 0, 7); x.fill(); x.strokeStyle = `rgba(227,192,106,${.6 + pulse * .4})`; x.lineWidth = 3; x.stroke();
      const im = logo(show); if (im) { x.save(); x.beginPath(); x.arc(0, 0, pr - 7, 0, 7); x.clip(); x.drawImage(im, -pr + 7, -pr + 7, (pr - 7) * 2, (pr - 7) * 2); x.restore(); }
      else { const lbl = show ? '$' + String(show.unit || '').slice(0, 6).toUpperCase() : '$???'; x.font = `700 ${pr * (lbl.length > 5 ? .34 : .44)}px SG`; x.fillStyle = GOLD; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(lbl, 0, 2); x.textBaseline = 'alphabetic'; }
      x.restore();
      coins.filter(k => k.v >= 0).forEach(drawSide);
      // now and then a side-coin's round lands on its own too
      if (Math.random() < dt * 1.6) { const k = coins[(Math.random() * 3) | 0], [sx, sy] = scr(k); sparks.push({ x0: sx, y0: sy, u: 0 }); }
      sparks = sparks.filter(p => { p.u += dt * 1.5; if (p.u >= 1) { pulse = 1; return false; } const u = ease(p.u), xx = p.x0 + (bx - p.x0) * u, yy = p.y0 + (by - p.y0) * u - Math.sin(u * Math.PI) * 28;
        x.globalAlpha = 1 - clamp((p.u - .75) * 4); x.fillStyle = '#5fd38d'; x.font = '600 10.5px JB'; x.textAlign = 'center'; x.fillText('+buy', xx, yy); x.globalAlpha = 1; return true; });
      x.font = '500 10.5px JB'; x.fillStyle = SAGE; x.textAlign = 'center'; x.fillText(show ? 'EVERY ROUND BUYS $' + String(show.unit || '').toUpperCase() : 'EVERY ROUND BUYS IT', bx, Math.min(h - 18, by + r0 * TILT + R + 34)); x.textAlign = 'left'; }); })();
  async function look() { const q = $('#mintQ').value.trim(), out = $('#mintRes'); if (!q) return;
    try { let t; if (A.MINT.test(q)) { out.innerHTML = '<div class="stat">Looking it up on Jupiter…</div>'; const r = await api('resolve', '&q=' + encodeURIComponent(q)); t = r.thing; if (r.ok === false) { out.innerHTML = `<div class="stat err">${esc(r.why)}</div>`; return; } }
      else { const c = await catalog(); t = A.find(c, q, 1).find(x => x.held) || null; if (!t) { out.innerHTML = '<div class="stat err">Paste a token’s mint address, or try BONK, WIF or JUP.</div>'; return; } }
      target = t; out.innerHTML = `<div class="tokrow">${ANYI.el(t, 40).outerHTML}<div><b>${esc(t.name)} · $${esc(t.unit)}</b><small>${px(t.price)} · every round of your coin would buy it</small></div><a class="btn sm gold" href="/launch?thing=${encodeURIComponent(t.id)}">Pair →</a></div>`;
    } catch (e) { out.innerHTML = `<div class="stat err">${esc(e.message)}</div>`; } }
  $('#mintGo').onclick = look; $('#mintQ').addEventListener('keydown', e => { if (e.key === 'Enter') look(); });

  // ---------------------------------------------------------------- the shelves: each category, drifting slowly
  onCatalog(c => { if (!c) return; const sh = $('#shelves'); if (sh.dataset.on) return; sh.dataset.on = 1;
    $('#catLead').textContent = `${c.things.filter(t => t.price != null).length} things on nine shelves: groceries, energy, crops, metals, money, stocks, crypto, memecoins and a few big units of life, each priced from a public source. Plus any verified token on Solana.`;
    const groups = ['everyday', 'energy', 'farm', 'money', 'stocks', 'memes', 'crypto', 'metals', 'life'];
    const MAJ = ['usd', 'eur', 'jpy', 'gbp', 'chf', 'cny', 'inr', 'krw', 'brl', 'try', 'mxn', 'ngn', 'cad', 'aud', 'sgd', 'hkd', 'aed', 'zar', 'sek', 'thb', 'idr', 'php', 'vnd', 'ars'], mi = t => { const i = MAJ.indexOf(t.id); return i < 0 ? 99 : i; };
    for (const g of groups) { const list = c.things.filter(t => t.cat === g && t.price != null).sort((a, b) => g === 'money' ? mi(a) - mi(b) : 0).slice(0, g === 'money' ? 24 : 30); if (!list.length) continue;
      const el = document.createElement('div'); el.className = 'shelf rv';
      el.innerHTML = `<div class="lab"><b>${esc(CATS[g])}</b><small>${c.things.filter(t => t.cat === g).length} things · ${['everyday', 'energy', 'farm', 'life'].includes(g) ? 'counted' : g === 'money' || g === 'metals' ? 'held or counted' : 'held for real'}</small></div><div class="row"></div><div class="board"></div>`;
      const row = $('.row', el); for (const t of [...list, ...list]) { const a = document.createElement('a'); a.className = 'card item'; a.href = '/thing?id=' + t.id; a.innerHTML = '<i class="hole"></i>'; a.append(ANYI.el(t, 46)); a.insertAdjacentHTML('beforeend', `<b>${esc(t.name)}</b><small>${px(t.price)} / ${esc(per(t))}</small>`); row.append(a); }
      sh.append(el); A.reveal(sh);
      if (!RM) { let hover = false, pos = 0; row.addEventListener('pointerenter', () => hover = true); row.addEventListener('pointerleave', () => hover = false); row.addEventListener('touchstart', () => hover = true, { passive: true });
        const dir = groups.indexOf(g) % 2 ? -1 : 1; let lastT = 0; const go = T => { const dt = lastT ? Math.min(.05, (T - lastT) / 1000) : 0; lastT = T; if (!hover && !document.hidden && !document.documentElement.classList.contains('intro-on')) { pos += dt * 22 * dir; const half = row.scrollWidth / 2; if (pos > half) pos -= half; if (pos < 0) pos += half; row.scrollLeft = pos; } else pos = row.scrollLeft; requestAnimationFrame(go); };
        if (dir < 0) pos = row.scrollWidth / 4; requestAnimationFrame(go); } } });

  // ---------------------------------------------------------------- over the years: what everyday things cost since 2020, each from the
  // public series behind it (BLS, Census and FRED). Loaded when the catalog comes near, drawn once with the line running in.
  (() => { const grid = $('#yGrid'); if (!grid) return; const IDS = ['eggs', 'gas', 'beef', 'coffee', 'power', 'bread', 'house', 'work'];
    grid.innerHTML = IDS.map(() => '<div class="sk"></div>').join('');
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); load(); } }, { rootMargin: '500px' }); io.observe(grid);
    async function load() { const c = await catalog().catch(() => null); if (!c) { $('#years').classList.add('hide'); return; }
      const rows = (await Promise.all(IDS.map(id => api('series', '&id=' + id).then(s => ({ t: c.by[id], p: s.points || [] })).catch(() => null)))).filter(r => r && r.t && r.p.length > 3);
      if (!rows.length) { $('#years').classList.add('hide'); return; }
      grid.innerHTML = rows.map(({ t, p }) => { const a = p[0][1], b = p[p.length - 1][1], ch = (b / a - 1) * 100;
        return `<a class="yr" href="/thing?id=${t.id}"><div class="yt">${ANYI.el(t, 22).outerHTML}<b>${esc(t.name)}</b><em class="${ch >= 0 ? 'up' : 'dn'}">${ch >= 0 ? '+' : ''}${ch.toFixed(Math.abs(ch) < 10 ? 1 : 0)}%</em></div><canvas data-id="${t.id}" aria-hidden="true"></canvas><small>${px(a)} → <b>${px(b)}</b> / ${esc(per(t))}</small></a>`; }).join('');
      const y0 = Math.min(...rows.map(r => +String(r.p[0][0]).slice(0, 4))); if (y0) $('#yChip').innerHTML = `<i class="d"></i>Since ${y0}`;
      rows.forEach(({ t, p }) => spark($(`canvas[data-id="${t.id}"]`, grid), p.map(q => q[1]))); }
    function spark(cv, v) { const lo = Math.min(...v), hi = Math.max(...v); let k = RM ? 1 : 0;
      const step = () => { const [x, w, h] = fit(cv); x.clearRect(0, 0, w, h); const n = Math.max(2, Math.ceil(v.length * k)), X = i => 3 + i / (v.length - 1) * (w - 10), Y = q => h - 5 - (q - lo) / ((hi - lo) || 1) * (h - 12);
        const path = () => { x.beginPath(); for (let i = 0; i < n; i++) i ? x.lineTo(X(i), Y(v[i])) : x.moveTo(X(i), Y(v[i])); };
        path(); x.lineTo(X(n - 1), h); x.lineTo(X(0), h); x.closePath(); x.fillStyle = 'rgba(227,192,106,.07)'; x.fill();
        path(); x.strokeStyle = INK; x.lineWidth = 1.6; x.lineJoin = 'round'; x.stroke();
        x.fillStyle = GOLD; x.beginPath(); x.arc(X(n - 1), Y(v[n - 1]), 3.2, 0, 7); x.fill();
        if (k < 1) { k = Math.min(1, k + .025); requestAnimationFrame(step); } };
      step(); addEventListener('resize', () => { k = 1; step(); }); } })();

  // ---------------------------------------------------------------- moving today: the biggest 24h moves on the shelves (tokens and stocks), live
  (() => { const up = $('#mvUp'), dn = $('#mvDn'); if (!up) return; let prev = {};
    const row = (t, mx, i) => { const c = t.change, w = Math.max(4, Math.min(100, Math.abs(c) / mx * 100)), moved = prev[t.id] != null && prev[t.id] !== t.price;
      return `<a class="mv${moved ? (t.price > prev[t.id] ? ' fu' : ' fd') : ''}" href="/thing?id=${t.id}" style="--i:${i}">${ANYI.el(t, 30).outerHTML}<span class="mn"><b>${esc(t.name)}</b><small>${esc(A.CATS[t.cat] || t.cat)}</small></span><span class="mp">${A.px(t.price)}</span><span class="chg ${c >= 0 ? 'up' : 'dn'}">${c >= 0 ? '+' : ''}${c.toFixed(Math.abs(c) < 10 ? 2 : 1)}%</span><i class="mb ${c >= 0 ? 'up' : 'dn'}" style="--w:${w}%"></i></a>`; };
    onCatalog(c => { if (!c) return; const L = c.things.filter(t => t.price != null && t.change != null && isFinite(t.change) && !t.thin);
      if (L.length < 4) { $('#movers').classList.add('hide'); return; } $('#movers').classList.remove('hide');
      const g = L.filter(t => t.change > 0).sort((a, b) => b.change - a.change).slice(0, 6), l = L.filter(t => t.change < 0).sort((a, b) => a.change - b.change).slice(0, 6), mx = Math.max(...[...g, ...l].map(t => Math.abs(t.change)), 1);
      up.innerHTML = `<span class="mvt up">Up</span>` + (g.map((t, i) => row(t, mx, i)).join('') || '<div class="dim">Nothing is up right now.</div>');
      dn.innerHTML = `<span class="mvt dn">Down</span>` + (l.map((t, i) => row(t, mx, i)).join('') || '<div class="dim">Nothing is down right now.</div>');
      prev = Object.fromEntries(c.things.map(t => [t.id, t.price])); }); })();

  // ---------------------------------------------------------------- the warehouse board: real coins, or an honest empty floor
  Promise.all([api('coins').catch(() => null), api('history').catch(() => ({ rows: [] })), catalog().catch(() => null)]).then(([cs, h, c]) => {
    const ch = $('#whChip'), el = $('#whBoard');
    if (!cs) { ch.innerHTML = '<i class="d off"></i>Offline'; el.innerHTML = '<div class="empty"><b>The warehouse is offline.</b>Couldn’t reach LaunchLab just now. <a href="" style="text-decoration:underline">Try again ↻</a></div>'; return; }
    if (!cs.open) { ch.innerHTML = '<i class="d off"></i>Opens soon'; A.floor(el, c); el.insertAdjacentHTML('beforeend', '<div class="floorcap"><span><b>Every box is empty.</b> ANY isn’t taking launches yet. The first pile could be yours.</span><a class="btn gold sm" href="/launch">See the launcher →</a></div>'); return; }
    ch.innerHTML = `<i class="d"></i>${cs.coins.length} coin${cs.coins.length === 1 ? '' : 's'}`;
    if (!cs.coins.length) { el.innerHTML = '<div class="empty"><b>No coins yet.</b>The first pile could be yours.<div style="margin-top:16px"><a class="btn gold sm" href="/launch">Launch the first →</a></div></div>'; return; }
    const sum = {}; for (const r of h.rows || []) { const s = sum[r.mint] || (sum[r.mint] = { usd: 0, amt: 0, token: r.token }); s.usd += r.usd; s.amt += r.amount; }
    el.innerHTML = `<div class="wh2">${cs.coins.slice(0, 12).map(k => { const t = c && c.by[k.thing], s = sum[k.mint]; const pile = s ? (s.token === 'USDC' && t && t.price && k.thing !== 'usd' ? `${qty(s.usd / t.price)} ${esc(label(t))}` : `${qty(s.amt)} ${esc(s.token)}`) : 'first round pending';
      return `<a class="card cc rv" href="/coin?m=${k.mint}"><img class="pic" src="${esc(k.image || '/fav-180.png')}" alt="" loading="lazy" onerror="this.src='/fav-180.png'"><div><b>$${esc(k.symbol)}</b><small>${esc(k.name)} · paired to ${esc(t ? t.name : k.thing)}</small></div><div class="pile">✱ ${pile}</div><div class="bar2"><i style="width:${Math.min(100, k.progress || 0)}%"></i></div></a>`; }).join('')}</div>`; A.reveal(el); });

  // ---------------------------------------------------------------- receipts: the tag and the pad, from the config
  config().then(cf => { if (cf.mint) { const m = cf.mint, el = $('#caPill'); el.classList.remove('hide'); $('#caTxt').textContent = m; $('#caTxt').title = m;
      $('#caTrade').href = 'https://jup.ag/swap/SOL-' + m; $('#caChart').href = 'https://dexscreener.com/solana/' + m; $('#caCopy').onclick = () => navigator.clipboard.writeText(m).then(() => A.toast('$ANY contract address copied')); }
    if (cf.tag) { $('#vTag').textContent = short(cf.tag); $('#vScan').href = 'https://solscan.io/account/' + cf.tag; } if (cf.pad) $('#vPad').textContent = short(cf.pad); if (cf.reserve) $('#vPile').textContent = short(cf.reserve); });

  // ---------------------------------------------------------------- the math: volume in, 1% to the pile, things falling onto it
  (() => { const cv = $('#mCv'); if (!cv) return; const PICK = ['eggs', 'gold', 'jpy', 'tsla', 'bonk', 'coffee', 'gas', 'btc'];
    const S = { t: null, v: 0, units: 0, shown: 0, from: 0, t0: 0, objs: [], want: 0 };
    const vol = r => { const v = Math.pow(10, 4 + 3 * r); const m = Math.pow(10, Math.floor(Math.log10(v)) - 1); return Math.round(v / m) * m; };
    const money = v => v >= 1e6 ? '$' + (+(v / 1e6).toFixed(2)) + 'M' : v >= 1e3 ? '$' + (+(v / 1e3).toFixed(1)) + 'K' : '$' + Math.round(v);
    const n = u => u > 0 ? Math.max(1, Math.min(84, Math.round(Math.log10(1 + u) * 13))) : 0;
    function calc() { const t = S.t, c = catalog.last; if (!t || !c) return; const v = vol(+$('#mRng').value / 1000), fee = v * .01, u = t.price ? fee / t.price : 0;
      $('#mVol').textContent = money(v); S.from = S.shown; S.units = u; S.t0 = performance.now(); S.want = n(u);
      $('#mUnit').textContent = label(t); $('#mKick').textContent = t.held ? 'Its pile · held for real' : 'Its pile · counted';
      $('#mEq').innerHTML = `<b>${usd(v, 0)}</b> traded on the curve<br>× 1% = <b class="g">${usd(fee, fee < 100 ? 2 : 0)}</b> to the pile<br>÷ ${px(t.price)} per ${esc(per(t))}<br>= <b>${qty(u)} ${esc(label(t))}</b><br><span class="s">${t.held ? 'bought for real as ' + esc(t.held.symbol) : 'USDC set aside, counted at the live price'}</span>`; }
    function pick(id) { const c = catalog.last; if (!c || !c.by[id]) return; if (S.t && S.t.id !== id) S.objs.forEach(o => { o.gone = true; o.vy = -120 - Math.random() * 160; }); S.t = c.by[id]; $$('#mPick button').forEach(b => b.classList.toggle('on', b.dataset.id === id)); calc(); }
    onCatalog(c => { if (!c) return; catalog.last = catalog.last || c; const box = $('#mPick'); if (box.children.length) return;
      for (const id of PICK) { const t = c.by[id]; if (!t) continue; const b = document.createElement('button'); b.type = 'button'; b.dataset.id = id; b.append(ANYI.el(t, 24)); b.append(t.cat === 'money' ? 'The yen' : t.name); b.onclick = () => pick(id); box.append(b); }
      pick('eggs'); });
    $('#mRng').addEventListener('input', calc);
    // slots: a pyramid on the shelf, filled bottom-up from the middle
    const slots = (w, h, s, k) => { const out = [], base = h - 46, per = Math.max(3, Math.floor((w - 60) / (s * .9))), b = Math.min(per, Math.ceil((Math.sqrt(8 * k + 1) - 1) / 2) + 1); let row = 0, left = k;
      while (left > 0) { const cnt = Math.min(left, Math.max(1, b - row)); for (let i = 0; i < cnt; i++) { const j = out.length, jx = Math.sin(j * 12.9898) * s * .07; out.push([w / 2 + (i - (cnt - 1) / 2) * s * .9 + jx, base - row * s * .74]); } left -= cnt; row++; } return out; };
    loop(cv, (T, dt) => { const [x, w, h] = fit(cv); x.clearRect(0, 0, w, h); const t = S.t; if (!t) return;
      // the number counts toward the target
      const k = Math.min(1, (performance.now() - S.t0) / 700), e = 1 - Math.pow(1 - k, 3); S.shown = S.from + (S.units - S.from) * e; $('#mOut').textContent = qty(S.shown);
      const s = Math.max(22, Math.min(40, w / 16)), live = S.objs.filter(o => !o.gone);
      while (live.length < S.want) { const o = { th: t, x: w / 2 + (Math.random() - .5) * w * .5, y: -40 - Math.random() * 160, vy: 0, r: (Math.random() - .5) * 2, vr: (Math.random() - .5) * 3, land: false }; S.objs.push(o); live.push(o); }
      while (live.length > S.want) { const o = live.pop(); o.gone = true; o.vy = -160 - Math.random() * 120; }
      const sl = slots(w, h, s, live.length);
      // the shelf
      x.strokeStyle = 'rgba(242,241,236,.22)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(30, h - 46 + s * .45); x.lineTo(w - 30, h - 46 + s * .45); x.stroke();
      x.fillStyle = 'rgba(242,241,236,.04)'; x.fillRect(30, h - 46 + s * .45, w - 60, 10);
      live.forEach((o, i) => { const [tx, ty] = sl[i]; if (!o.land) { o.vy += 1400 * dt; o.y += o.vy * dt; o.x += (tx - o.x) * Math.min(1, dt * 4); o.r += o.vr * dt; if (o.y >= ty) { o.y = ty; o.land = true; o.vy = 0; o.bounce = 1; } }
        else { o.x += (tx - o.x) * Math.min(1, dt * 8); o.y += (ty - o.y) * Math.min(1, dt * 8); o.r *= Math.pow(.02, dt); if (o.bounce > 0) o.bounce = Math.max(0, o.bounce - dt * 4); }
        ANYI.drawT(x, o.th, o.x, o.y - (o.bounce ? Math.sin(o.bounce * Math.PI) * 6 : 0), s, { rot: o.r * .15 }); });
      S.objs = S.objs.filter(o => { if (!o.gone) return true; o.vy += 300 * dt; o.y += o.vy * dt; o.a = (o.a ?? 1) - dt * 2; if (o.a <= 0) return false; x.globalAlpha = Math.max(0, o.a); ANYI.drawT(x, o.th, o.x, o.y, s); x.globalAlpha = 1; return true; });
      // the 1%: SOL dropping onto the top of the pile, one trade at a time
      S.fees = S.fees || []; if (!RM && S.want && Math.random() < dt * 2.4) S.fees.push({ x: w / 2 + (Math.random() - .5) * s * 3, y: -16, vy: 40 });
      const top = sl.length ? Math.min(...sl.map(p => p[1])) - s * .6 : h - 60;
      S.fees = S.fees.filter(f => { f.vy += 900 * dt; f.y += f.vy * dt; if (f.y > top) return false; ANYI.drawT(x, SOLT, f.x, f.y, s * .55); return true; });
    }); })();

  // ---------------------------------------------------------------- facts: real numbers about the mechanic, counted up once they show
  (() => { const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const b = e.target, n = +b.dataset.n, suf = b.dataset.s || '', t0 = performance.now();
      const paint = v => { b.innerHTML = Math.round(v).toLocaleString('en-US') + (suf ? `<em>${esc(suf.trim() === '%' ? '%' : suf)}</em>` : ''); };
      b.dataset.done = 1; if (RM || !n) return paint(n); const step = T => { const k = Math.min(1, (T - t0) / 1400); paint(+b.dataset.n * ease(k)); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }), { threshold: .6 });
    onCatalog(c => { const b = $('#fCount'); if (!c || !b) return; b.dataset.n = c.things.filter(t => t.price != null).length; if (b.dataset.done) b.innerHTML = Number(b.dataset.n).toLocaleString('en-US'); });
    $$('.fact b[data-n]').forEach(b => io.observe(b)); })();

  // ---------------------------------------------------------------- the exchange rate of everything: a balance scale with live prices on both pans
  // the answer flips in like a departure board: every letter runs through a few others before it lands, left to right
  let flipId = 0; const FL = { d: '0123456789', u: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', l: 'abcdefghijklmnopqrstuvwxyz' };
  const flip = (el, html, plain) => { const id = ++flipId, tmp = document.createElement('span'); tmp.innerHTML = html;
    const walk = n => { for (const ch of [...n.childNodes]) { if (ch.nodeType === 3) { const f = document.createDocumentFragment(); ch.textContent.split(/(\s+)/).forEach(wd => { if (!wd) return; if (/^\s+$/.test(wd)) { f.append(wd); return; } const w = document.createElement('span'); w.className = 'fw'; for (const c of wd) { const b = document.createElement('span'); b.className = 'fc'; b.textContent = c; w.append(b); } f.append(w); }); ch.replaceWith(f); } else walk(ch); } };
    walk(tmp); el.innerHTML = `<span class="vh">${esc(plain)}</span><span aria-hidden="true">${tmp.innerHTML}</span>`; if (RM) return;
    const cs = $$('.fc', el), fin = cs.map(c => c.textContent), pool = c => /\d/.test(c) ? FL.d : /[A-Z]/.test(c) ? FL.u : /[a-z]/.test(c) ? FL.l : null; let tick = 0;
    const iv = setInterval(() => { if (id !== flipId) { clearInterval(iv); return; } tick++; let live = false;
      cs.forEach((c, i) => { const stop = 3 + i * .8, p = pool(fin[i]); if (!p) return; if (tick < stop) { live = true; c.textContent = p[(Math.random() * p.length) | 0]; c.animate([{ transform: 'perspective(240px) rotateX(80deg)', opacity: .35 }, { transform: 'none', opacity: 1 }], { duration: 80 }); }
        else if (c.textContent !== fin[i]) { c.textContent = fin[i]; c.animate([{ transform: 'perspective(240px) rotateX(80deg)', opacity: .35 }, { transform: 'none', opacity: 1 }], { duration: 120, easing: 'cubic-bezier(.2,1.5,.4,1)' }); } });
      if (!live) clearInterval(iv); }, 45); };
  (() => { const cv = $('#scCv'); if (!cv) return; const SA = $('#scA'), SB = $('#scB'), S = { a: null, b: null, r: 1, ang: .35, vel: 0, t: 0, drop: 0, hop: 0 };
    // knock a pan: the beam swings, everything on the pans jumps, and it settles level again
    cv.style.cursor = 'pointer'; cv.addEventListener('click', e => { if (!S.a) return; const r = cv.getBoundingClientRect(), side = e.clientX - r.left < r.width / 2 ? -1 : 1; S.vel = Math.max(-7, Math.min(7, S.vel + side * 4.6)); S.hop = 1; });
    const POPS = ['tsla', 'eggs', 'gold', 'btc', 'coffee', 'jpy', 'bonk', 'gas', 'nvda', 'bacon', 'eur', 'wif', 'milk', 'spy', 'aapl', 'bananas', 'power', 'bread'];
    const one = A.one;
    function fill(c) { const ord = ['everyday', 'energy', 'farm', 'metals', 'life', 'stocks', 'crypto', 'memes', 'money'];
      const html = ord.map(k => `<optgroup label="${esc(CATS[k])}">${c.things.filter(t => t.cat === k && t.price).sort((x, y) => x.name.localeCompare(y.name)).map(t => `<option value="${t.id}">${esc(t.name)}</option>`).join('')}</optgroup>`).join('');
      SA.innerHTML = html; SB.innerHTML = html; }
    function set(a, b) { const c = catalog.last; if (!c || !c.by[a] || !c.by[b] || a === b) return; S.a = c.by[a]; S.b = c.by[b]; SA.value = a; SB.value = b; S.r = S.a.price / S.b.price; S.vel = Math.min(4, S.vel + 3.4); S.drop = 0;
      flip($('#scOut'), `1 ${esc(one(S.a))} <em>=</em> ${qty(S.r)} ${esc(label(S.b))}`, `1 ${one(S.a)} = ${qty(S.r)} ${label(S.b)}`); $('#scSub').textContent = `${px(S.a.price)} per ${per(S.a)} · ${px(S.b.price)} per ${per(S.b)} · live`;
      $('#scPost').href = 'https://x.com/intent/post?text=' + encodeURIComponent(`1 ${one(S.a)} = ${qty(S.r)} ${label(S.b)} right now.\n\nLaunch a coin. Pair it to anything.`) + '&url=' + encodeURIComponent(location.origin + '/?a=' + S.a.id + '&b=' + S.b.id + '#scale'); }
    const rnd = () => { const p = POPS.filter(id => catalog.last && catalog.last.by[id] && catalog.last.by[id].price); let a = p[(Math.random() * p.length) | 0], b = a; while (b === a) b = p[(Math.random() * p.length) | 0]; const by = catalog.last.by; if (by[a].price < by[b].price) [a, b] = [b, a]; set(a, b); };
    onCatalog(c => { if (!c || SA.options.length) return; catalog.last = catalog.last || c; fill(c); const q = new URLSearchParams(location.search), qa = q.get('a'), qb = q.get('b'); if (qa && qb && c.by[qa] && c.by[qb] && qa !== qb) set(qa, qb); else set('tsla', 'eggs'); });
    SA.onchange = () => { if (SA.value === S.b.id) { set(SA.value, S.a.id); } else set(SA.value, S.b.id); }; SB.onchange = () => { if (SB.value === S.a.id) set(S.b.id, SB.value); else set(S.a.id, SB.value); };
    $('#scSw').onclick = () => S.a && set(S.b.id, S.a.id); $('#scRand').onclick = rnd;
    loop(cv, (T, dt) => { const [x, w, h] = fit(cv); x.clearRect(0, 0, w, h); if (!S.a) return; const t = T / 1000;
      // a damped spring brings the beam level: equal value on both pans
      S.vel += (-22 * S.ang - 3.6 * S.vel) * dt; S.ang = Math.max(-.3, Math.min(.3, S.ang + S.vel * dt)); S.drop = Math.min(1, S.drop + dt * 1.6); const ang = S.ang + Math.sin(t * 1.3) * .006;
      const cx = w / 2, py = h * .22, L = Math.min(w * .36, 300), base = h - 16, sz = Math.min(64, w * .11);
      // the stand
      x.fillStyle = '#1b221e'; x.strokeStyle = 'rgba(242,241,236,.18)'; x.lineWidth = 1.5;
      x.beginPath(); x.roundRect(cx - 70, base - 12, 140, 12, 6); x.fill(); x.stroke();
      x.beginPath(); x.moveTo(cx - 9, base - 12); x.lineTo(cx - 5, py + 10); x.lineTo(cx + 5, py + 10); x.lineTo(cx + 9, base - 12); x.closePath(); x.fill(); x.stroke();
      // the beam
      const ex = Math.cos(ang) * L, ey = Math.sin(ang) * L, lx = cx - ex, ly = py - ey, rx = cx + ex, ry = py + ey;
      x.strokeStyle = '#e3c06a'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(lx, ly); x.lineTo(rx, ry); x.stroke(); x.lineCap = 'butt';
      x.fillStyle = '#e3c06a'; x.beginPath(); x.arc(cx, py, 11, 0, 7); x.fill(); x.fillStyle = '#0f1311'; x.beginPath(); x.arc(cx, py, 4, 0, 7); x.fill();
      // the pans hang straight down from the beam ends
      const hang = h * .36, pan = (ex0, ey0, side) => { const pyy = ey0 + hang, pw = Math.min(150, w * .3);
        x.strokeStyle = 'rgba(242,241,236,.35)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(ex0, ey0); x.lineTo(ex0 - pw * .42, pyy); x.moveTo(ex0, ey0); x.lineTo(ex0 + pw * .42, pyy); x.stroke();
        x.fillStyle = '#212924'; x.strokeStyle = 'rgba(242,241,236,.3)'; x.beginPath(); x.moveTo(ex0 - pw / 2, pyy); x.quadraticCurveTo(ex0, pyy + 34, ex0 + pw / 2, pyy); x.closePath(); x.fill(); x.stroke();
        x.fillStyle = '#e3c06a'; x.beginPath(); x.arc(ex0, ey0, 4, 0, 7); x.fill(); return pyy; };
      const lp = pan(lx, ly, -1), rp = pan(rx, ry, 1);
      // left: one of A. right: a heap of B (one object stands for many when the number is big)
      S.hop = Math.max(0, S.hop - dt * 2.2); const jump = Math.sin((1 - S.hop) * Math.PI) * (S.hop > 0 ? 22 : 0);
      const fallA = (1 - ease(S.drop)) * 120 + jump; ANYI.drawT(x, S.a, lx, lp - sz * .42 - fallA, sz, { rot: Math.sin(t * 1.6) * .05 + (S.hop ? Math.sin(t * 20) * .2 * S.hop : 0) });
      const n = S.r >= 1 ? Math.max(1, Math.min(15, Math.round(Math.log10(1 + S.r) * 4.5))) : 1, bs = S.r >= 1 ? sz * .62 : sz * Math.max(.38, Math.pow(S.r, .18) * .7);
      let k = 0; for (let row = 0; k < n; row++) { const cnt = Math.max(1, 5 - row); for (let i = 0; i < cnt && k < n; i++, k++) { const d = Math.min(1, Math.max(0, S.drop * 1.6 - k * .06)); ANYI.drawT(x, S.b, rx + (i - (cnt - 1) / 2) * bs * .86, rp - bs * .38 - row * bs * .66 - (1 - ease(d)) * 140 - jump * (1 + (k % 3) * .35), bs, { rot: (k % 3 - 1) * .12 + (S.hop ? (k % 2 ? 1 : -1) * S.hop * .5 : 0) }); } }
      x.font = `500 ${w < 500 ? 10 : 11}px JB`; x.fillStyle = '#9aa59d'; x.textAlign = 'center'; const tl = '1 ' + one(S.a).toUpperCase(), tr = qty(S.r).toUpperCase() + ' ' + String(label(S.b)).toUpperCase(), cl = (tx, X) => { const hw = x.measureText(tx).width / 2 + 6; return Math.min(w - hw, Math.max(hw, X)); };
      if (!window.ANYVIDEO) { x.fillText(tl, cl(tl, lx), lp + 46); x.fillText(tr, cl(tr, rx), rp + 46); } x.textAlign = 'left'; }); })();

  // ---------------------------------------------------------------- follow the 1%: the steps scroll past, the stage plays the step you're on
  (() => { const cv = $('#fCv'); if (!cv) return; const steps = $$('.fstep'), bar = $('#fBar'), S = { p: 0, tp: 0 };
    const read = () => { const mid = innerHeight * .55; let p = 0; steps.forEach(s => { const r = s.getBoundingClientRect(); p += clamp((mid - r.top) / r.height); }); S.tp = Math.min(3.999, p); const on = Math.min(3, Math.floor(S.tp)); steps.forEach((s, i) => s.classList.toggle('on', i === on)); bar.style.width = (S.tp / 4 * 100).toFixed(1) + '%'; };
    addEventListener('scroll', read, { passive: true }); addEventListener('resize', read); read();
    const coin = (x, X, Y, s) => ANYI.drawT(x, SOLT, X, Y, s * 1.08);   // SOL, as its own logo
    const vis = (p, i) => clamp(1 - Math.max(0, i - p) / .18) * clamp(1 - Math.max(0, p - (i + 1)) / .18);
    const label = (x, t, X, Y) => { x.font = '500 10.5px JB'; x.fillStyle = '#6c776f'; x.fillText(t, X, Y); };
    loop(cv, (T, dt) => { const [x, w, h] = fit(cv); x.clearRect(0, 0, w, h); const t = T / 1000; S.p += (S.tp - S.p) * Math.min(1, dt * 5); const p = S.p, cx = w / 2, cy = h / 2, u = i => clamp(p - i);
      x.save(); x.font = '600 11px JB'; x.fillStyle = '#e3c06a'; x.fillText('STEP 0' + (Math.min(3, Math.floor(p)) + 1), 22, 30); x.fillStyle = '#6c776f'; x.fillText(['THE TRADE', 'THE 1%', 'THE ROUND', 'THE PILE'][Math.min(3, Math.floor(p))], 84, 30); x.restore();
      // 0 · a trade climbs the curve
      let a = vis(p, 0); if (a > 0) { x.save(); x.globalAlpha = a; const L = w * .12, R = w * .88, B = h * .78, Tp = h * .22, f = q => B - (B - Tp) * (q * q * .8 + q * .2), q0 = .28 + .3 * ease(u(0));
        x.strokeStyle = 'rgba(242,241,236,.12)'; x.beginPath(); x.moveTo(L, B); x.lineTo(R, B); x.stroke();
        x.setLineDash([3, 6]); x.strokeStyle = 'rgba(242,241,236,.22)'; x.beginPath(); for (let i = 0; i <= 60; i++) { const q = i / 60; i ? x.lineTo(L + (R - L) * q, f(q)) : x.moveTo(L, f(0)); } x.stroke(); x.setLineDash([]);
        x.strokeStyle = '#e3c06a'; x.lineWidth = 2.5; x.beginPath(); for (let i = 0; i <= 60; i++) { const q = i / 60 * q0; i ? x.lineTo(L + (R - L) * q, f(q)) : x.moveTo(L, f(0)); } x.stroke(); x.lineWidth = 1;
        const dx = L + (R - L) * q0, dy = f(q0); x.fillStyle = 'rgba(227,192,106,.22)'; x.beginPath(); x.arc(dx, dy, 10 + Math.sin(t * 5) * 3, 0, 7); x.fill(); x.fillStyle = '#e3c06a'; x.beginPath(); x.arc(dx, dy, 5, 0, 7); x.fill();
        // SOL coins pour in from the left as the buy
        for (let i = 0; i < 6; i++) { const k = (t * .7 + i / 6) % 1, sx = L - 30 + (dx - L + 30) * k, sy = B - 40 - Math.sin(k * Math.PI) * 60 + (dy - B + 40) * k * k; x.globalAlpha = a * Math.sin(k * Math.PI); coin(x, sx, sy, 26); }
        x.globalAlpha = a; x.fillStyle = '#5fd38d'; x.font = '600 13px JB'; x.fillText('BUY  2.00 SOL', dx + 16, dy - 14); label(x, 'YOUR COIN’S BONDING CURVE', L, B + 22); x.restore(); }
      // 1 · one in a hundred lifts out and drops into the vault
      a = vis(p, 1); if (a > 0) { x.save(); x.globalAlpha = a; const g = Math.min(w * .42, h * .62) / 10, gx = w * .3 - g * 5, gy = cy - g * 5, k = ease(u(1)), vx = w * .74, vy = cy + 10;
        for (let i = 0; i < 100; i++) { const r = (i / 10) | 0, c = i % 10, X = gx + c * g + g / 2, Y = gy + r * g + g / 2; if (i === 34) continue; x.fillStyle = 'rgba(169,191,174,' + (.55 - k * .3) + ')'; x.beginPath(); x.arc(X, Y, g * .34, 0, 7); x.fill(); }
        const sx = gx + 4 * g + g / 2, sy = gy + 3 * g + g / 2, hx = sx + (vx - sx) * k, hy = sy + (vy - 30 - sy) * k - Math.sin(k * Math.PI) * 80; coin(x, hx, hy, g * 1.1 + k * 10);
        // the vault
        x.fillStyle = '#212924'; x.strokeStyle = 'rgba(242,241,236,.3)'; x.lineWidth = 1.5; x.beginPath(); x.roundRect(vx - 62, vy - 48, 124, 110, 14); x.fill(); x.stroke();
        x.strokeStyle = '#e3c06a'; x.beginPath(); x.arc(vx, vy + 6, 22, 0, 7); x.stroke(); for (let i = 0; i < 8; i++) { const an = i / 8 * 6.283 + t * .6; x.beginPath(); x.moveTo(vx + Math.cos(an) * 14, vy + 6 + Math.sin(an) * 14); x.lineTo(vx + Math.cos(an) * 20, vy + 6 + Math.sin(an) * 20); x.stroke(); }
        x.fillStyle = '#070908'; x.fillRect(vx - 30, vy - 40, 60, 6); label(x, 'LAUNCHLAB VAULT', vx - 50, vy + 84); x.font = '600 13px JB'; x.fillStyle = '#e3c06a'; x.fillText('1 IN 100', gx, gy - 14); x.restore(); }
      // 2 · the round: SOL through Jupiter, out the other side as the thing
      a = vis(p, 2); if (a > 0) { x.save(); x.globalAlpha = a; const y = cy, L = w * .1, R = w * .9, mx = w / 2;
        x.strokeStyle = 'rgba(242,241,236,.2)'; x.lineWidth = 2; x.beginPath(); x.moveTo(L, y - 26); x.lineTo(R, y - 26); x.moveTo(L, y + 26); x.lineTo(R, y + 26); x.stroke(); x.lineWidth = 1;
        x.fillStyle = '#1b221e'; x.strokeStyle = '#e3c06a'; x.lineWidth = 1.5; x.beginPath(); x.roundRect(mx - 64, y - 52, 128, 104, 16); x.fill(); x.stroke(); x.lineWidth = 1;
        x.font = '600 13px JB'; x.fillStyle = '#e3c06a'; x.textAlign = 'center'; x.fillText('JUPITER', mx, y + 4); x.font = '500 10px JB'; x.fillStyle = '#6c776f'; x.fillText('ONE SWAP PER THING', mx, y + 22); x.textAlign = 'left';
        for (let i = 0; i < 7; i++) { const k = (t * .35 + i / 7) % 1, X = L + (R - L) * k; if (Math.abs(X - mx) < 70) continue; const before = X < mx; if (before) coin(x, X, y, 30); else ANYI.draw(x, 'egg', X, y, 30); }
        label(x, 'CLAIMED FROM THE VAULT', L, y + 56); x.textAlign = 'right'; label(x, 'EGGS: USDC, COUNTED IN DOZENS', R, y + 56); x.textAlign = 'left'; x.restore(); }
      // 3 · the pile grows and the receipt prints
      a = vis(p, 3); if (a > 0) { x.save(); x.globalAlpha = a; const k = ease(u(3)), base = h * .74, s = Math.min(34, w / 18), n = Math.round(6 + k * 22);
        x.strokeStyle = 'rgba(242,241,236,.22)'; x.beginPath(); x.moveTo(w * .06, base + s * .5); x.lineTo(w * .62, base + s * .5); x.stroke();
        const sm = w < 560; let c = 0; for (let row = 0; c < n; row++) { const cnt = Math.max(1, 8 - row); for (let i = 0; i < cnt && c < n; i++, c++) ANYI.draw(x, 'egg', w * (sm ? .27 : .34) + (i - (cnt - 1) / 2) * s * .9, base - row * s * .74, s); }
        const pw = sm ? w * .4 : Math.min(190, w * .3), px0 = sm ? w * .56 : w * .7, py0 = h * .14, lines = ['ANY · RECEIPT', 'THING   eggs', 'SOL IN  0.020', 'TOKEN   USDC', 'PILE    +1 dozen', 'any:s:eggs:…'], shown = Math.min(lines.length, Math.floor((t * 1.4) % (lines.length + 3)));
        x.fillStyle = '#212924'; x.beginPath(); x.roundRect(px0 - 10, py0 - 16, pw + 20, 18, 8); x.fill();
        const lh = sm ? 15 : 19, ph = 16 + shown * lh; x.fillStyle = '#f2f1ec'; x.fillRect(px0, py0, pw, ph); x.fillStyle = '#1c211e'; x.font = `600 ${sm ? 9 : 11}px JB`; for (let i = 0; i < shown; i++) x.fillText(lines[i], px0 + (sm ? 6 : 10), py0 + 17 + i * lh);
        label(x, 'THE PILE WALLET · PUBLIC', w * .06, base + s * .5 + 24); x.restore(); }
    }); })();

  // ---------------------------------------------------------------- kinetic type: the things, huge, pushed sideways by the scroll
  (() => { const rows = $$('.kr'); if (!rows.length) return; const W = ['EGGS', 'GOLD', 'THE YEN', 'TESLA', 'BONK', 'COFFEE', 'GASOLINE', 'BACON', 'BITCOIN', 'BANANAS', 'NVIDIA', 'THE EURO'];
    rows.forEach((r, j) => { const list = j % 2 ? [...W].reverse() : W; const one = list.map((w0, i) => (i === 5 ? `<b>ANYTHING</b><i>✱</i>` : '') + `${w0}<i>✱</i>`).join(''); r.innerHTML = one + one; });
    let raf = 0, t0 = performance.now(); const go = T => { raf = 0; rows.forEach(r => { const half = r.scrollWidth / 2, v = +r.dataset.v || 1, off = ((scrollY * .45 + (RM ? 0 : (T - t0) * .02)) * v) % half; r.style.transform = `translate3d(${v > 0 ? -off : off - half}px,0,0)`; }); if (!RM) raf = requestAnimationFrame(go); };
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { if (!raf) raf = requestAnimationFrame(go); } else { cancelAnimationFrame(raf); raf = 0; } }); $$('.kin').forEach(k => io.observe(k)); if (RM) addEventListener('scroll', () => go(performance.now()), { passive: true }); })();

  // ---------------------------------------------------------------- the receipt printer: an example round, priced live, printing line by line.
  // Pull the receipt down (or tap it) and it tears off along a ripped edge and flutters away; the printer feeds the next one.
  (() => { const paper = $('#rcp'); if (!paper) return; const box = paper.parentElement, IDS = ['eggs', 'gold', 'tsla', 'coffee', 'bonk', 'jpy', 'gas', 'btc']; let i = 0, busy = false, ready = false, auto = 0, seen = false, drag = null;
    const line = (a, b = '', cls = '') => `<div class="l ${cls}"><span>${esc(a)}</span><span>${esc(b)}</span></div>`;
    async function print() { const c = catalog.last; if (!c || !c.sol.price || busy || ready || document.hidden || !seen) return; busy = true; const t = c.by[IDS[i++ % IDS.length]]; if (!t || !t.price) { busy = false; return; }
      const solIn = .5, usd0 = solIn * c.sol.price, units = usd0 / t.price, held = t.held && t.held.mint && t.cat !== 'everyday', tok = held ? t.held.symbol : 'USDC', amt = held ? units * ((t.held && t.held.per) || 1) : usd0;
      const rows = ['<div class="c h">ANY · PILE RECEIPT</div>', '<div class="c">EXAMPLE · ROUND OF 0.5 SOL</div>', '<div class="r"></div>', line('THING', t.id), line('COIN', 'your coin'), line('SOL IN', solIn.toFixed(3)), line('USD', usd(usd0)), line(held ? 'BOUGHT' : 'SET ASIDE', `${qty(amt)} ${tok}`), line('PILE', `+${qty(units)} ${label(t)}`, 'tot'), '<div class="r"></div>',
        `<div class="m">any:s:${esc(t.id)}:COIN_MINT:${Math.round(solIn * 1e9)}:${Math.round(usd0 * 100)}:VOL:${esc(tok)}:${qty(amt).replace(/,/g, '')}</div>`, '<div class="bars">' + Array.from({ length: 34 }, (_, k) => `<i style="width:${1 + ((k * 7) % 4)}px"></i>`).join('') + '</div>'];
      paper.style.transition = ''; paper.style.transform = ''; paper.innerHTML = ''; paper.style.maxHeight = '0px';
      for (const r of rows) { paper.insertAdjacentHTML('beforeend', r); paper.style.maxHeight = paper.scrollHeight + 'px'; await sleep(RM ? 0 : 230); }
      busy = false; ready = true; arm(); }
    const arm = () => { clearTimeout(auto); auto = setTimeout(() => { if (seen && !drag && !document.hidden) tear(0, 40, (Math.random() - .5) * 50); else arm(); }, 5600); };
    // the ripped edges: a fresh jagged line every tear
    const rip = () => { const top = [], bot = []; for (let k = 0; k <= 14; k++) top.push(`${(k / 14 * 100).toFixed(1)}% ${(Math.random() * 7).toFixed(1)}px`); for (let k = 16; k >= 0; k--) bot.push(`${(k / 16 * 100).toFixed(1)}% calc(100% - ${k % 2 ? 7 : 0}px)`); return `polygon(${top.join(',')},${bot.join(',')})`; };
    function tear(vx, vy, spin) { if (!ready) return; ready = false; clearTimeout(auto);
      if (!RM) { const sh = paper.cloneNode(true), dy = drag ? drag.pull : 0; sh.removeAttribute('id'); sh.classList.remove('drag'); sh.classList.add('torn');
        sh.style.cssText = `position:absolute;left:${paper.offsetLeft}px;top:${paper.offsetTop}px;width:${paper.offsetWidth}px;height:${paper.offsetHeight}px;max-height:none;margin:0;clip-path:${rip()};transform:translateY(${dy}px)`; box.append(sh);
        let X = 0, Y = dy, r = drag ? drag.rot : 0, t0 = performance.now(), last = t0; const ph = Math.random() * 6;
        const step = T => { const dt = Math.min(.033, (T - last) / 1000), age = (T - t0) / 1000; last = T; vy += 1100 * dt; vy *= Math.pow(.3, dt); vx *= Math.pow(.55, dt); spin *= Math.pow(.7, dt);
          X += (vx + Math.sin(age * 5.5 + ph) * 70) * dt; Y += vy * dt; r += spin * dt; sh.style.transform = `translate(${X.toFixed(1)}px, ${Y.toFixed(1)}px) rotate(${(r + Math.sin(age * 4.4 + ph) * 12).toFixed(1)}deg)`;
          sh.style.opacity = Math.max(0, 1 - Math.max(0, age - .75) / .55).toFixed(2); if (age < 1.3) requestAnimationFrame(step); else sh.remove(); };
        requestAnimationFrame(step); }
      drag = null; paper.classList.remove('drag'); paper.style.transition = 'none'; paper.style.transform = ''; paper.innerHTML = ''; paper.style.maxHeight = '0px'; setTimeout(print, RM ? 150 : 650); }
    paper.addEventListener('pointerdown', e => { if (!ready) return; drag = { x0: e.clientX, y0: e.clientY, pull: 0, rot: 0, hist: [[e.clientX, e.clientY, performance.now()]], moved: 0 }; paper.classList.add('drag'); try { paper.setPointerCapture(e.pointerId); } catch (er) { } });
    paper.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0; drag.moved = Math.max(drag.moved, Math.hypot(dx, dy)); drag.hist.push([e.clientX, e.clientY, performance.now()]); if (drag.hist.length > 6) drag.hist.shift();
      // it gives a little, then rips: past 90px of pull it comes away in your hand and flies with the throw
      drag.pull = dy > 0 ? (dy < 90 ? dy * .42 : 38) : dy * .08; drag.rot = Math.max(-6, Math.min(6, dx * .05)); paper.style.transform = `translateY(${drag.pull.toFixed(1)}px) rotate(${drag.rot.toFixed(2)}deg)`;
      if (dy > 90) { const a = drag.hist[0], b = drag.hist[drag.hist.length - 1], s = Math.max(16, b[2] - a[2]) / 1000; tear(Math.max(-900, Math.min(900, (b[0] - a[0]) / s)), Math.max(80, Math.min(1400, (b[1] - a[1]) / s)), dx * .8); } });
    const up = e => { if (!drag) return; if (drag.moved < 6 && e.type === 'pointerup') { tear((Math.random() - .5) * 160, 140, (Math.random() - .5) * 80); return; }
      paper.classList.remove('drag'); paper.style.transition = 'transform .45s cubic-bezier(.2,1.7,.4,1)'; paper.style.transform = ''; drag = null; arm(); };
    paper.addEventListener('pointerup', up); paper.addEventListener('pointercancel', up);
    const io = new IntersectionObserver(es => { seen = es[0].isIntersecting; if (seen) print(); }, { threshold: .3 }); io.observe(box);
    onCatalog(c => { if (c) { catalog.last = catalog.last || c; print(); } }); })();

  // ---------------------------------------------------------------- the close: things raining behind the question. The pointer pushes
  // them aside; a click anywhere in the band throws a fistful up into the air.
  (() => { const cv = $('#closeCv'), sec = $('#close'); if (!cv) return; const KEYS = ANYI.keys.filter(k => k !== 'box' && k !== 'coin'), R = ANYI.REAL; let drops = [], px = -999, py = -999;
    const one = (X, Y, vx = 0, vy = 30 + Math.random() * 50, a = .18 + Math.random() * .3) => ({ k: KEYS[(Math.random() * KEYS.length) | 0], t: Math.random() < .4 ? R[(Math.random() * R.length) | 0] : null, x: X, y: Y, vx, v: vy, r: Math.random() * 6, vr: (Math.random() - .5) * 1.2, s: 24 + Math.random() * 30, a });
    sec.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; }, { passive: true }); sec.addEventListener('pointerleave', () => { px = py = -999; });
    sec.addEventListener('click', e => { if (RM || e.target.closest('a,button,input,.srch,.ccoin,.case')) return; const r = cv.getBoundingClientRect(), X = e.clientX - r.left, Y = e.clientY - r.top;
      for (let i = 0; i < 16; i++) { const an = -Math.PI / 2 + (Math.random() - .5) * 2.4, sp = 260 + Math.random() * 380; drops.push(one(X, Y, Math.cos(an) * sp, Math.sin(an) * sp, .55 + Math.random() * .35)); } });
    loop(cv, (T, dt) => { const [x, w, h] = fit(cv); x.clearRect(0, 0, w, h); if (drops.length < 26 && Math.random() < .2) drops.push(one(Math.random() * w, -40));
      drops = drops.filter(d => d.y < h + 60 && d.x > -80 && d.x < w + 80); for (const d of drops) {
        if (d.vx || d.v < 0 || d.v > 90) { d.v += 520 * dt; d.vx *= Math.pow(.6, dt); d.x += d.vx * dt; if (d.v > 80 && Math.abs(d.vx) < 20) { d.vx = 0; d.v = Math.max(80, d.v * Math.pow(.2, dt)); } }
        const dx = d.x - px, dy = d.y - py, dd = Math.hypot(dx, dy); if (dd < 130 && dd > 1) { const f = (1 - dd / 130) * 900 * dt; d.x += dx / dd * f; d.y += dy / dd * f * .6; d.vr += (dx > 0 ? 1 : -1) * dt * 3; }
        d.y += d.v * dt; d.r += d.vr * dt; x.globalAlpha = d.a; if (d.t && d.t.logo) ANYI.drawT(x, d.t, d.x, d.y, d.s, { rot: d.r * .15 }); else ANYI.draw(x, d.k, d.x, d.y, d.s, { rot: d.r }); } x.globalAlpha = 1; }); })();

  // ---------------------------------------------------------------- the closing question's letters shy away from the pointer; click the
  // question and they scatter like things out of the box, then fly home
  (() => { if (RM || !matchMedia('(hover: hover)').matches) return; const h = $('.close h2'), sec = $('#close'); if (!h || !sec) return; let L = [], home = [], st = [], px = -1e4, py = -1e4, raf = 0, boom = 0, origin = null;
    const split = () => { if (L.length) return; $$('.w > i', h).forEach(i => { const txt = i.textContent; i.textContent = ''; for (const ch of txt) { const b = document.createElement('b'); b.className = 'ch'; b.textContent = ch; i.append(b); } }); L = $$('.ch', h); st = L.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0 })); h.classList.add('lets'); };
    const measure = () => { origin = L[0] && L[0].offsetParent; home = L.map(b => [b.offsetLeft + b.offsetWidth / 2, b.offsetTop + b.offsetHeight / 2]); };
    const frame = T => { raf = 0; if (!L.length) return; const now = T / 1000, o = origin ? origin.getBoundingClientRect() : { left: 0, top: 0 }, mx = px - o.left, my = py - o.top, inBoom = now < boom; let live = inBoom;
      L.forEach((b, i) => { const s = st[i];
        if (inBoom) { s.vy += 1500 * (1 / 60); s.x += s.vx / 60; s.y += s.vy / 60; s.r += s.vr / 60; if (s.y > 260) { s.y = 260; s.vy *= -.35; s.vx *= .8; } }
        else { const dx = home[i][0] + s.x - mx, dy = home[i][1] + s.y - my, d = Math.hypot(dx, dy); let tx = 0, ty = 0; if (d < 150 && d > .1) { const f = Math.pow(1 - d / 150, 2) * 34; tx = dx / d * f; ty = dy / d * f; }
          s.x += (tx - s.x) * .16; s.y += (ty - s.y) * .16; s.r += (0 - s.r) * .16; if (Math.abs(s.x - tx) > .2 || Math.abs(s.y - ty) > .2 || Math.abs(s.r) > .2) live = true; }
        b.style.transform = Math.abs(s.x) + Math.abs(s.y) + Math.abs(s.r) < .1 ? '' : `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px) rotate(${s.r.toFixed(1)}deg)`; });
      if (live || px > -1e3) raf = requestAnimationFrame(frame); };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    sec.addEventListener('pointermove', e => { if (!h.classList.contains('wv')) return; split(); if (!home.length) measure(); px = e.clientX; py = e.clientY; kick(); }, { passive: true });
    sec.addEventListener('pointerleave', () => { px = py = -1e4; kick(); });
    addEventListener('resize', () => { if (L.length) measure(); });
    h.addEventListener('click', () => { if (!h.classList.contains('wv')) return; split(); measure(); boom = performance.now() / 1000 + 1.5; st.forEach(s => { s.vx = (Math.random() - .5) * 900; s.vy = -350 - Math.random() * 650; s.vr = (Math.random() - .5) * 900; }); kick(); }); })();

  // ---------------------------------------------------------------- fast scrolling bends the moving rows a little, then they spring back
  (() => { if (RM) return; const els = $$('.prow, .tick, .kin'); if (!els.length) return; let last = scrollY, v = 0, raf = 0;
    const step = () => { raf = 0; const dy = scrollY - last; last = scrollY; v += (dy - v) * .22; const sk = Math.max(-6, Math.min(6, v * .09));
      els.forEach(e => { e.style.transform = Math.abs(sk) < .04 ? '' : `skewX(${(-sk).toFixed(2)}deg)`; }); if (Math.abs(v) > .03) raf = requestAnimationFrame(step); };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(step); }, { passive: true }); })();

  // ---------------------------------------------------------------- the small mono labels decode in when they come into view
  (() => { if (RM) return; const CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%✱';
    const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const node = [...e.target.childNodes].find(n => n.nodeType === 3 && n.textContent.trim()); if (!node) return;
      const full = node.textContent, t0 = performance.now(), go = T => { const p = Math.min(1, (T - t0) / 750), n = Math.floor(p * full.length);
        node.textContent = full.slice(0, n) + [...full.slice(n)].map(c => /[\s·]/.test(c) ? c : CH[(Math.random() * CH.length) | 0]).join(''); if (p < 1) requestAnimationFrame(go); else node.textContent = full; }; requestAnimationFrame(go); }), { threshold: .6 });
    $$('.sec .head .kick, .mvh .kick, .close .kick').forEach(k => io.observe(k)); })();

  // ---------------------------------------------------------------- each band lights a gold line across its top the first time it comes into view
  (() => { if (RM || !('IntersectionObserver' in window)) return; const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('lit'); io.unobserve(e.target); } }), { threshold: .18 });
    $$('.sec.band').forEach(s => io.observe(s)); })();

  // ---------------------------------------------------------------- the main buttons lean toward the pointer when it comes close
  if (!RM && matchMedia('(hover: hover)').matches) { const MAG = $$('.srch .go, #cDice, .head .btn'); MAG.forEach(b => b.classList.add('mag'));
    addEventListener('pointermove', e => { for (const b of MAG) { const r = b.getBoundingClientRect(); if (r.bottom < -50 || r.top > innerHeight + 50) continue; const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), d = Math.hypot(dx, dy), reach = Math.max(90, r.width * .9);
      if (d < reach) b.style.transform = `translate(${(dx * .16).toFixed(1)}px, ${(dy * .24).toFixed(1)}px)`; else if (b.style.transform) b.style.transform = ''; } }, { passive: true }); }
})();
