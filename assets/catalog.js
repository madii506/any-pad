// ANY catalog: everything on the shelves, priced live. Price anything in anything, look at it as cards, a list or a wall,
// compare up to four things, or let the dice pick one. Every number comes from /api/any (Jupiter fills live tokens).
(() => {
  if (document.body.dataset.page !== 'catalog') return;
  const { $, $$, esc, CATS, onCatalog, px, qty, label, per, one, find, pairBox, RM, burst, SHELF, POP } = A;
  const Q = new URLSearchParams(location.search), HOVER = matchMedia('(hover: hover)').matches;
  const ORDER = ['everyday', 'energy', 'farm', 'metals', 'life', 'money', 'stocks', 'crypto', 'memes'];
  const pick = (v, ok, d) => ok.includes(v) ? v : d;
  const S = { q: Q.get('q') || '', cat: pick(Q.get('shelf'), ORDER, 'all'), kind: pick(Q.get('kind'), ['held', 'counted'], 'all'), sort: pick(Q.get('sort'), ['pop', 'name', 'hi', 'lo', 'move', 'shelf'], 'pop'),
    view: pick(Q.get('view'), ['cards', 'list', 'wall'], 'cards'), base: Q.get('in') || 'usd', cmp: (Q.get('cmp') || '').split(',').filter(Boolean).slice(0, 4), c: null, list: [], shown: 0, prev: {} };
  const popr = t => { const i = POP.indexOf(t.id); return i < 0 ? 100 + (t.cat === 'money' ? 50 : 0) : i; };
  const srcOf = t => { const s = t.src || ''; return /xStocks/.test(s) ? 'xStocks' : /Jupiter/.test(s) ? 'Jupiter' : /er-api/.test(s) ? 'FX rates' : /Labor/.test(s) ? 'BLS' : /EIA/.test(s) ? 'EIA' : /IMF/.test(s) ? 'IMF' : /Census/.test(s) ? 'Census' : s ? 'FRED' : '—'; };
  const cad = t => { const s = t.src || ''; return /live/i.test(s) ? 'live' : /daily/i.test(s) ? 'daily' : /quarter/i.test(s) ? 'quarterly' : /year/i.test(s) ? 'yearly' : s ? 'monthly' : '—'; };
  const chg = t => t.change == null || !isFinite(t.change) ? '' : `<span class="chg ${t.change >= 0 ? 'up' : 'dn'}">${t.change >= 0 ? '+' : ''}${t.change.toFixed(Math.abs(t.change) < 10 ? 2 : 1)}%</span>`;
  const icon = (t, s) => ANYI.el(t, s).outerHTML;
  const TRIO = { money: ['usd', 'eur', 'jpy'], stocks: ['nvda', 'aapl', 'tsla'], crypto: ['btc', 'eth', 'jup'], memes: ['bonk', 'wif', 'popcat'] };
  const SORTS = { pop: (a, b) => popr(a) - popr(b) || a.name.localeCompare(b.name), name: (a, b) => a.name.localeCompare(b.name),
    hi: (a, b) => (b.price ?? -1) - (a.price ?? -1), lo: (a, b) => (a.price ?? Infinity) - (b.price ?? Infinity),
    move: (a, b) => Math.abs(b.change ?? 0) - Math.abs(a.change ?? 0) || popr(a) - popr(b), shelf: (a, b) => ORDER.indexOf(a.cat) - ORDER.indexOf(b.cat) || popr(a) - popr(b) };

  // ---------------------------------------------------------------- the base: what every price is shown in
  const BASES = [['usd', 'Dollars'], ['sol', 'SOL'], ['eggs', 'Eggs'], ['gold', 'Gold'], ['btc', 'Bitcoin'], ['bonk', 'BONK'], ['work', 'Hours of work'], ['house', 'Houses']];
  const bThing = () => S.base === 'usd' || S.base === 'sol' ? null : S.c && S.c.by[S.base];
  const baseP = () => { const c = S.c; if (!c) return null; if (S.base === 'usd') return 1; if (S.base === 'sol') return (c.sol && c.sol.price) || null; const b = c.by[S.base]; return (b && b.price) || null; };
  const baseU = () => S.base === 'usd' ? '' : S.base === 'sol' ? 'SOL' : bThing() ? label(bThing()) : '';
  const fmt = v => v == null || !isFinite(v) ? '—' : S.base === 'usd' ? px(v) : qty(v);
  const val = t => { const bp = baseP(); return t.price == null || bp == null ? null : t.price / bp; };
  function tween(el, to) { const from = +el.dataset.v; el.dataset.v = to ?? ''; if (to == null || !isFinite(from) || el.dataset.v === '' || RM) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), go = T => { const k = Math.min(1, (T - t0) / 520), e = 1 - Math.pow(1 - k, 3), v = from + (to - from) * e; el.textContent = fmt(k < 1 ? v : to); if (k < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); }
  const priceHTML = t => { if (t.thin) return `<span class="pv thin">thin market</span>`; const v = val(t); return `<span class="pv" data-pv="${t.id}" data-v="${v ?? ''}">${fmt(v)}</span><span class="pb">${esc(baseU())}</span>`; };
  function chips() { const row = $('#cinChips'), c = S.c; const list = BASES.filter(([k]) => k === 'usd' || k === 'sol' || (c && c.by[k])); if (!BASES.some(([k]) => k === S.base) && bThing()) list.push([S.base, bThing().name]);
    row.innerHTML = list.map(([k, n]) => { const t = c && (k === 'sol' ? { id: 'sol', cat: 'crypto', unit: 'SOL', logo: c.sol && c.sol.logo } : c.by[k]), ic = t ? icon(t, 20) : '';
      return `<button type="button" class="${k === S.base ? 'on' : ''}" data-b="${esc(k)}">${ic}${esc(n)}</button>`; }).join(''); }
  function setBase(k) { if (k === S.base) return; S.base = k; chips(); repaint(true); tape(); count(); drawCmp(); sync(); }

  // ---------------------------------------------------------------- the shelves along the top
  function shelves() { const row = $('#cshelves'), c = S.c;
    row.innerHTML = ORDER.map((k, i) => { const v = SHELF[k], all = c.things.filter(t => t.cat === k), live = all.filter(t => t.price != null).length;
      // shelves of coins, shares and currencies show three of their own real logos or flags; the rest their drawn object
      const trio = TRIO[k] && TRIO[k].map(id => c.by[id]).filter(Boolean), ic = trio && trio.length ? `<span class="trio">${trio.map(t => icon(t, 28)).join('')}</span>` : `<span class="ic" data-k="${v.icon}"></span>`;
      return `<button type="button" class="card shelfc${S.cat === k ? ' on' : ''}" data-c="${k}" style="--i:${i}">${ic}<b>${esc(CATS[k])}</b><small><em data-n="${all.length}">0</em> things · ${esc(v.how)}</small><i class="lv" style="--p:${all.length ? live / all.length : 0}"></i></button>`; }).join('');
    $$('.shelfc .ic', row).forEach(sp => sp.replaceWith(ANYI.canvas(sp.dataset.k, 38)));
    $$('em[data-n]', row).forEach(e => countUp(e, +e.dataset.n));
    row.onclick = e => { const b = e.target.closest('.shelfc'); if (!b) return; S.cat = S.cat === b.dataset.c ? 'all' : b.dataset.c; note(); draw(); sync(); }; }
  const note = () => { const v = SHELF[S.cat], el = $('#cnote'); $$('.shelfc').forEach(b => b.classList.toggle('on', b.dataset.c === S.cat));
    el.innerHTML = v ? `<b>${esc(CATS[S.cat])}</b><span>${esc(v.note)}</span><small>Prices: ${esc(v.src)} · Piles: ${esc(v.how)}</small>` : ''; el.classList.toggle('on', !!v); };
  function countUp(el, n) { if (RM) { el.textContent = n; return; } const t0 = performance.now(), go = T => { const k = Math.min(1, (T - t0) / 900); el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); }

  // ---------------------------------------------------------------- the tape: two rows of real prices running opposite ways
  function tape() { const c = S.c; if (!c) return; const rows = $$('#cTape .tt'), seen = new Set();
    const movers = c.things.filter(t => t.price != null && t.change != null).sort((a, b) => Math.abs(b.change) - Math.abs(a.change)).slice(0, 34);
    const rest = c.things.filter(t => t.price != null && t.change == null && t.cat !== 'money').sort((a, b) => popr(a) - popr(b)).slice(0, 34);
    const item = t => `<a href="/thing?id=${t.id}" tabindex="-1">${icon(t, 22)}<span>${esc(t.name)}</span><b>${fmt(val(t))}${baseU() ? ' <small>' + esc(baseU()) + '</small>' : ''}</b>${chg(t) || `<i class="cd">${cad(t)}</i>`}</a>`;
    [movers.length ? movers : rest.slice(0, 17), rest].forEach((L, i) => { if (!rows[i]) return; const h = L.map(item).join(''); rows[i].innerHTML = h + h; rows[i].style.setProperty('--dur', Math.max(40, L.length * 3.2) + 's'); });
    $('#cTape').classList.toggle('on', movers.length + rest.length > 0); }

  // ---------------------------------------------------------------- the list of things, three ways
  const filtered = () => { const c = S.c; let L = S.q ? find(c, S.q, 500) : c.things.slice();
    if (S.cat !== 'all') L = L.filter(t => t.cat === S.cat);
    if (S.kind === 'held') L = L.filter(t => t.held); else if (S.kind === 'counted') L = L.filter(t => !t.held);
    if (!S.q || S.sort !== 'pop') L.sort(SORTS[S.sort] || SORTS.pop); return L; };
  const cardHTML = (t, i) => { const on = S.cmp.includes(t.id);
    return `<div class="card ccard" data-id="${t.id}" style="--i:${i % 60}"><a class="hit" href="/thing?id=${t.id}" aria-label="${esc(t.name)}"></a>
      <span class="ci">${icon(t, 50)}</span><div class="nm"><b>${esc(t.name)}</b><small>${esc(CATS[t.cat] || t.cat)} · ${esc(label(t))}</small></div>
      <div class="tg"><span class="cd ${cad(t)}">${cad(t)}</span><span class="unit ${t.held ? 'held' : 'counted'}">${t.held ? 'held' : 'counted'}</span></div>
      <div class="px"><div>${priceHTML(t)}<span class="pp">per ${esc(per(t))}</span></div>${chg(t)}</div>
      <div class="acts"><button type="button" class="cmpb${on ? ' on' : ''}" data-cmp="${t.id}" aria-pressed="${on}">${on ? '✓ Comparing' : '+ Compare'}</button><a class="pairb" href="/launch?thing=${encodeURIComponent(t.id)}">Pair it →</a></div></div>`; };
  const rowHTML = t => { const on = S.cmp.includes(t.id);
    return `<tr data-id="${t.id}"><td class="ic">${icon(t, 30)}</td><td class="nm"><a href="/thing?id=${t.id}">${esc(t.name)}</a><small>${esc(label(t))}</small></td><td class="sh">${esc(CATS[t.cat] || t.cat)}</td>
      <td class="num">${priceHTML(t)}<small>per ${esc(per(t))}</small></td><td class="num">${chg(t) || '<span class="dim">—</span>'}</td><td><span class="unit ${t.held ? 'held' : 'counted'}">${t.held ? 'held' : 'counted'}</span></td>
      <td class="so">${esc(srcOf(t))}<small>${cad(t)}</small></td><td><button type="button" class="cmpb sm${on ? ' on' : ''}" data-cmp="${t.id}" aria-label="Compare ${esc(t.name)}" aria-pressed="${on}">${on ? '✓' : '+'}</button></td></tr>`; };
  const tileHTML = (t, i) => `<a class="wt" href="/thing?id=${t.id}" data-id="${t.id}" style="--i:${i}" aria-label="${esc(t.name)}">${icon(t, 44)}</a>`;
  let io = null;
  function draw() { const c = S.c; if (!c) return; const g = $('#cgrid'), L = S.list = filtered(); S.shown = 0;
    // the grid glides: cards still on the shelf slide to their new places, new ones rise in
    A.flipList(g, () => draw2(g, L), ':scope > [data-id]'); }
  function draw2(g, L) {
    g.className = 'cgrid v-' + S.view; g.innerHTML = ''; $('#cmore').innerHTML = '';
    $$('#cview button').forEach(b => b.classList.toggle('on', b.dataset.v === S.view)); $$('#ckind button').forEach(b => b.classList.toggle('on', b.dataset.k === S.kind)); $('#csort').value = S.sort;
    count();
    if (!L.length) { g.innerHTML = `<div class="empty" style="grid-column:1/-1"><b>Nothing called “${esc(S.q)}”${S.cat !== 'all' ? ' on the ' + esc(CATS[S.cat]) + ' shelf' : ''}.</b>Try another word, another shelf, or paste a token’s mint on the launch page.</div>`; return; }
    if (S.view === 'list') g.innerHTML = `<div class="ltab"><table><thead><tr><th></th><th data-s="name">Thing</th><th data-s="shelf">Shelf</th><th data-s="${S.sort === 'hi' ? 'lo' : 'hi'}" class="num">Price</th><th data-s="move" class="num">24h</th><th>Pile</th><th>Source</th><th></th></tr></thead><tbody></tbody></table></div>`;
    more(); }
  function more() { const L = S.list, g = $('#cgrid'), step = S.view === 'wall' ? 400 : S.view === 'list' ? 120 : 60, part = L.slice(S.shown, S.shown + step); if (!part.length) return;
    if (S.view === 'cards') g.insertAdjacentHTML('beforeend', part.map((t, i) => cardHTML(t, S.shown + i)).join(''));
    else if (S.view === 'list') $('tbody', g).insertAdjacentHTML('beforeend', part.map(rowHTML).join(''));
    else { g.insertAdjacentHTML('beforeend', part.map((t, i) => tileHTML(t, S.shown + i)).join('')); S.wpos = null; }
    S.shown += part.length; const left = L.length - S.shown;
    $('#cmore').innerHTML = left > 0 ? `<button type="button" class="btn ghost sm" id="cmoreB">Show ${Math.min(left, step)} more · ${left} left</button>` : '';
    if (left > 0 && 'IntersectionObserver' in window) { if (io) io.disconnect(); io = new IntersectionObserver(es => { if (es[0].isIntersecting) more(); }, { rootMargin: '600px' }); io.observe($('#cmore')); } }
  function count() { const c = S.c, L = S.list, b = bThing(), bp = baseP();
    const what = S.base === 'usd' ? 'in US dollars' : S.base === 'sol' ? `in SOL · 1 SOL = ${px(c.sol && c.sol.price)}` : b ? `in ${esc(label(b))} · 1 ${esc(one(b))} = ${px(b.price)}` : '';
    $('#ccount').innerHTML = `<b>${L.length}</b> of ${c.things.length} things${S.cat !== 'all' ? ' on the ' + esc(CATS[S.cat]) + ' shelf' : ''} · priced ${what}${bp == null && S.base !== 'usd' ? ' · <span class="dim">that price is loading</span>' : ''}`; }
  function repaint(tw) { $$('[data-pv]').forEach(el => { const t = S.c.by[el.dataset.pv]; if (!t) return; const v = val(t); if (tw) tween(el, v); else { el.dataset.v = v ?? ''; el.textContent = fmt(v); } const pb = el.nextElementSibling; if (pb && pb.classList.contains('pb')) pb.textContent = baseU(); }); }

  // ---------------------------------------------------------------- compare up to four things: each in the others
  function toggleCmp(id) { const i = S.cmp.indexOf(id); if (i >= 0) S.cmp.splice(i, 1); else { if (S.cmp.length >= 4) S.cmp.shift(); S.cmp.push(id); }
    $$('#cgrid [data-cmp]').forEach(b => { const on = S.cmp.includes(b.dataset.cmp); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.textContent = b.classList.contains('sm') ? (on ? '✓' : '+') : on ? '✓ Comparing' : '+ Compare'; });
    drawCmp(); sync(); }
  function drawCmp() { const el = $('#cmp'), c = S.c; if (!c) return; const L = S.cmp.map(id => c.by[id]).filter(Boolean); el.classList.toggle('hide', !L.length); if (!L.length) { el.innerHTML = ''; return; }
    const cols = L.map(t => `<div class="cc"><button type="button" class="x" data-cmp="${t.id}" aria-label="Remove ${esc(t.name)}">×</button>${icon(t, 46)}<b>${esc(t.name)}</b><span class="pv1">${t.thin ? 'thin market' : fmt(val(t))} <small>${esc(baseU())}</small></span><small>per ${esc(per(t))} · ${esc(srcOf(t))}, ${cad(t)}</small></div>`).join('');
    const mx = L.length > 1 ? `<div class="mx" style="--n:${L.length}"><span></span>${L.map(t => `<span class="h">${icon(t, 24)}${esc(t.name)}</span>`).join('')}${L.map(a => `<span class="h">1 ${esc(one(a))} =</span>${L.map(b => a === b ? '<span class="same">—</span>' : `<span>${a.price != null && b.price ? `<b>${qty(a.price / b.price)}</b> ${esc(label(b))}` : '—'}</span>`).join('')}`).join('')}</div>` : '<p class="dim">Pick one more thing to see each in the others.</p>';
    el.innerHTML = `<div class="ch"><span class="kick"><span class="st">✱</span>Compare · ${L.length} of 4</span><button type="button" class="ext" id="cmpClear">Clear</button></div><div class="cols" style="--n:${L.length}">${cols}</div>${mx}`; }

  // ---------------------------------------------------------------- the dice: one random thing, rolled on a reel
  function dice() { const c = S.c; if (!c) return; const pool = c.things.filter(t => t.price != null); if (!pool.length) return; const win = pool[Math.floor(Math.random() * pool.length)];
    const box = $('#diceBox'), strip = $('#diceStrip'), res = $('#diceRes'), n = 26, items = Array.from({ length: n }, (_, i) => i === n - 2 ? win : pool[Math.floor(Math.random() * pool.length)]);
    strip.innerHTML = items.map(t => `<div class="dc">${icon(t, 92)}</div>`).join(''); res.innerHTML = ''; res.classList.remove('on'); box.classList.add('open'); box.setAttribute('aria-hidden', 'false');
    strip.style.transition = 'none'; strip.style.transform = 'translateY(0)'; void strip.offsetHeight;
    const H = $('.dc', strip).offsetHeight, end = -(n - 2) * H;
    const show = () => { res.innerHTML = `<span class="kick"><span class="st">✱</span>${esc(CATS[win.cat])}</span><b>${esc(win.name)}</b><span class="dp">${fmt(val(win))} <small>${esc(baseU())} per ${esc(per(win))}</small></span><span class="dk">${win.held ? `held for real as ${esc(win.held.symbol)}` : `counted in ${esc(label(win))}`}</span>
      <div class="da"><a class="btn gold sm" href="/launch?thing=${encodeURIComponent(win.id)}">Pair a coin to it →</a><a class="btn ghost sm" href="/thing?id=${win.id}">See it</a><button type="button" class="btn ghost sm" id="diceAgain">Roll again</button></div>`; res.classList.add('on'); burst(win); };
    if (RM) { strip.style.transform = `translateY(${end}px)`; show(); return; }
    requestAnimationFrame(() => { strip.style.transition = 'transform 2.1s cubic-bezier(.12,.72,.12,1)'; strip.style.transform = `translateY(${end}px)`; });
    clearTimeout(dice.t); dice.t = setTimeout(show, 2150); }
  const closeDice = () => { const b = $('#diceBox'); b.classList.remove('open'); b.setAttribute('aria-hidden', 'true'); clearTimeout(dice.t); };

  // ---------------------------------------------------------------- the wall: every thing at once, magnified under the pointer
  function wallFx() { const g = $('#cgrid'), tip = $('#wtip'); if (RM || !HOVER) return; let raf = 0, mx = -1e4, my = -1e4;
    const fx = () => { raf = 0; if (S.view !== 'wall') return; const tiles = $$('.wt', g); if (!S.wpos || S.wpos.length !== tiles.length) S.wpos = tiles.map(a => [a.offsetLeft + a.offsetWidth / 2, a.offsetTop + a.offsetHeight / 2]);
      const r = g.getBoundingClientRect(), px0 = mx - r.left, py0 = my - r.top;
      tiles.forEach((a, i) => { const [x0, y0] = S.wpos[i], k = Math.max(0, 1 - Math.hypot(x0 - px0, y0 - py0) / 120); a.style.setProperty('--z', (1 + k * .9).toFixed(3)); a.style.zIndex = k > .04 ? 1 + Math.round(k * 9) : ''; }); };
    g.addEventListener('pointermove', e => { if (S.view !== 'wall') return; mx = e.clientX; my = e.clientY; if (!raf) raf = requestAnimationFrame(fx);
      const a = e.target.closest('.wt'), t = a && S.c.by[a.dataset.id]; if (!t) { tip.classList.remove('on'); return; }
      tip.innerHTML = `${icon(t, 34)}<div><b>${esc(t.name)}</b><span>${t.thin ? 'thin market' : fmt(val(t)) + (baseU() ? ' ' + esc(baseU()) : '')} <small>per ${esc(per(t))}</small></span><small>${esc(CATS[t.cat])} · ${t.held ? 'held' : 'counted'} · ${cad(t)}</small></div>`;
      tip.style.transform = `translate(${Math.min(innerWidth - 260, e.clientX + 18)}px, ${e.clientY + 20}px)`; tip.classList.add('on'); });
    g.addEventListener('pointerleave', () => { mx = my = -1e4; tip.classList.remove('on'); if (!raf) raf = requestAnimationFrame(fx); });
    addEventListener('resize', () => { S.wpos = null; }); }

  // ---------------------------------------------------------------- cards tilt toward the pointer
  if (!RM && HOVER) { const g = $('#cgrid'); g.addEventListener('pointermove', e => { const a = e.target.closest('.ccard'); if (!a) return; const r = a.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5;
      a.style.transform = `perspective(700px) rotateX(${(-dy * 7).toFixed(2)}deg) rotateY(${(dx * 9).toFixed(2)}deg) translateY(-4px)`; a.style.setProperty('--mx', (dx + .5) * 100 + '%'); a.style.setProperty('--my', (dy + .5) * 100 + '%'); });
    g.addEventListener('pointerout', e => { const a = e.target.closest('.ccard'); if (a && !a.contains(e.relatedTarget)) a.style.transform = ''; }); }

  // ---------------------------------------------------------------- wiring
  const sync = () => { const p = new URLSearchParams(); if (S.q) p.set('q', S.q); if (S.cat !== 'all') p.set('shelf', S.cat); if (S.kind !== 'all') p.set('kind', S.kind); if (S.sort !== 'pop') p.set('sort', S.sort);
    if (S.view !== 'cards') p.set('view', S.view); if (S.base !== 'usd') p.set('in', S.base); if (S.cmp.length) p.set('cmp', S.cmp.join(',')); const q = p.toString(); history.replaceState(null, '', location.pathname + (q ? '?' + q : '')); };
  let qt = 0; $('#cq').value = S.q; $('#cq').addEventListener('input', e => { S.q = e.target.value; clearTimeout(qt); qt = setTimeout(() => { draw(); sync(); }, 90); });
  document.addEventListener('keydown', e => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) { e.preventDefault(); e.stopPropagation(); $('#cq').focus(); }
    if (e.key === 'Escape') closeDice(); }, true);
  $('#ckind').onclick = e => { const b = e.target.closest('button'); if (!b) return; S.kind = b.dataset.k; draw(); sync(); };
  $('#cview').onclick = e => { const b = e.target.closest('button'); if (!b) return; S.view = b.dataset.v; draw(); sync(); };
  $('#csort').onchange = e => { S.sort = e.target.value; draw(); sync(); };
  $('#cinChips').onclick = e => { const b = e.target.closest('button'); if (b) setBase(b.dataset.b); };
  pairBox($('#cinBox'), t => { if (!S.c.by[t.id]) S.c.by[t.id] = t; $('#cinQ').value = ''; setBase(t.id); }, { noEnter: true, limit: 7 });
  $('#cgrid').addEventListener('click', e => { const b = e.target.closest('[data-cmp]'); if (b) { e.preventDefault(); toggleCmp(b.dataset.cmp); return; }
    const th = e.target.closest('th[data-s]'); if (th) { S.sort = th.dataset.s; draw(); sync(); } });
  $('#cmore').addEventListener('click', e => { if (e.target.closest('#cmoreB')) more(); });
  $('#cmp').addEventListener('click', e => { if (e.target.closest('#cmpClear')) { S.cmp = []; $$('#cgrid [data-cmp]').forEach(b => { b.classList.remove('on'); b.setAttribute('aria-pressed', false); b.textContent = b.classList.contains('sm') ? '+' : '+ Compare'; }); drawCmp(); sync(); return; }
    const x = e.target.closest('[data-cmp]'); if (x) toggleCmp(x.dataset.cmp); });
  $('#cdice').onclick = dice; $('#diceX').onclick = closeDice;
  $('#diceBox').addEventListener('click', e => { if (e.target.id === 'diceBox') closeDice(); if (e.target.closest('#diceAgain')) dice(); });
  wallFx();
  onCatalog(c => { const ch = $('#cChip');
    if (!c) { ch.innerHTML = '<i class="d off"></i>Prices offline'; $('#cgrid').innerHTML = '<div class="empty" style="grid-column:1/-1"><b>The catalog is offline.</b>Couldn’t load prices just now. <a href="" style="text-decoration:underline">Try again ↻</a></div>'; return; }
    const first = !S.c; S.c = c; const live = c.things.filter(t => t.price != null).length;
    ch.innerHTML = `<i class="d"></i><span id="cLive">${first ? 0 : live}</span> priced · live`; if (first) countUp($('#cLive'), live);
    if (first) { shelves(); chips(); note(); draw(); tape(); drawCmp(); }
    else { // a refresh: prices that moved flash, everything else stays put
      $$('[data-pv]').forEach(el => { const t = c.by[el.dataset.pv], old = S.prev[el.dataset.pv]; if (!t) return; const v = val(t); el.dataset.v = v ?? ''; el.textContent = fmt(v);
        if (old != null && t.price != null && t.price !== old) { el.classList.remove('fu', 'fd'); void el.offsetWidth; el.classList.add(t.price > old ? 'fu' : 'fd'); } });
      tape(); count(); drawCmp(); }
    S.prev = Object.fromEntries(c.things.map(t => [t.id, t.price])); });
})();
