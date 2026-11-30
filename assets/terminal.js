// ANY terminal: everything on the shelves on one live board. Prices come from the catalog (tokens from Jupiter every minute, money
// daily, groceries monthly) and refresh every minute; whatever moved flashes and its numbers roll. Pick a row for its panel: the
// price, what one SOL buys, a converter, any thing against it, and its year-by-year line where the source keeps one. Below: the
// day's biggest moves, the coins launched on ANY and the piles, from the same endpoints the rest of the site reads. Nothing here
// is simulated: before a source answers, its spot says so.
(() => {
  if (document.body.dataset.page !== 'terminal') return;
  const { $, $$, esc, api, qty, px, label, CATS, catalog, RM, roll, flipList, usd } = A;
  const ORDER = ['all', 'everyday', 'energy', 'farm', 'metals', 'life', 'money', 'stocks', 'crypto', 'memes'];
  const POP = ['eggs', 'gold', 'wti', 'usd', 'eur', 'jpy', 'tsla', 'nvda', 'btc', 'bonk', 'coffee', 'cocoa', 'house', 'gas', 'copper', 'beer', 'wif', 'gbp', 'aapl', 'spy', 'milk', 'bacon', 'eth', 'popcat', 'work', 'chf', 'power', 'trump', 'mstr', 'bananas', 'wheat', 'uranium', 'natgas', 'pengu'];
  const SHELF_IC = { everyday: 'eggs', energy: 'gas', farm: 'wheat', metals: 'gold', life: 'house', money: 'usd', stocks: 'aapl', crypto: 'btc', memes: 'bonk' };
  const Q = new URLSearchParams(location.search), EVERY = 60;
  const W = new Set((() => { try { return JSON.parse(localStorage.getItem('any:watch') || '[]'); } catch (e) { return []; } })());
  const saveW = () => { try { localStorage.setItem('any:watch', JSON.stringify([...W])); } catch (e) { } };
  const S = { view: Q.get('view') === 'map' ? 'map' : 'board', c: null, cat: ORDER.includes(Q.get('shelf')) || Q.get('shelf') === 'watch' ? Q.get('shelf') : 'all', kind: 'all', q: Q.get('q') || '', sort: 'pop', asc: false, base: 'usd', sel: Q.get('id') || null, list: [], next: 0, vs: null, ser: {}, prev: {} };
  const pop = t => { const i = POP.indexOf(t.id); return i < 0 ? 100 + (t.cat === 'money' ? 60 : 0) + (t.change == null ? 10 : 0) : i; };
  const solP = () => S.c && S.c.sol && S.c.sol.price;
  const buysN = t => t.price && solP() ? solP() / t.price : null;
  const unitOf = t => String(t.unit || '').length > 10 ? String(t.unit).slice(0, 9) + '…' : t.unit;
  const priceTxt = t => t.price == null ? '—' : S.base === 'sol' && solP() ? qty(t.price / solP()) + ' SOL' : px(t.price);
  const cadence = t => /live/i.test(t.src || '') ? 'live' : /daily/i.test(t.src || '') ? 'daily' : /monthly/i.test(t.src || '') ? 'monthly' : /annual|yearly/i.test(t.src || '') ? 'yearly' : '—';
  const chTxt = t => t.change == null ? cadence(t) : (t.change > 0 ? '+' : '') + t.change.toFixed(2) + '%';
  const chCls = t => t.change == null ? 'q' : t.change > 0 ? 'up' : t.change < 0 ? 'dn' : '';
  const ic = (t, s) => ANYI.el(t, s);

  // ---------------------------------------------------------------- the status bar: live, SOL, how many priced, the day's split, the next refresh
  function status() { const c = S.c, L = $('#tLive'); if (!c) return;
    L.classList.add('on'); L.querySelector('b').textContent = 'Live';
    const sp = c.sol || {}; roll($('#tSol'), px(sp.price), Math.sign((sp.price || 0) - (+$('#tSol').dataset.n || 0))); $('#tSol').dataset.n = sp.price || 0;
    const ch = $('#tSolCh'); ch.textContent = sp.change == null ? '' : (sp.change > 0 ? '▲ ' : '▼ ') + Math.abs(sp.change).toFixed(2) + '%'; ch.className = sp.change > 0 ? 'up' : sp.change < 0 ? 'dn' : '';
    const priced = c.things.filter(t => t.price != null), live = priced.filter(t => t.change != null);
    roll($('#tCount'), String(priced.length)); roll($('#tUp'), String(live.filter(t => t.change > 0).length)); roll($('#tDn'), String(live.filter(t => t.change < 0).length)); }
  // the ring fills toward the next refresh; the time since the last one ticks next to it
  setInterval(() => { if (!S.c) return; const left = Math.max(0, S.next - Date.now()) / 1000, r = $('#tRing');
    r.style.strokeDashoffset = (50.27 * (left / EVERY)).toFixed(2);
    const s = Math.max(0, Math.round((Date.now() - (S.c.at || Date.now())) / 1000)); $('#tAgo').textContent = s < 60 ? `updated ${s}s ago` : `updated ${Math.round(s / 60)}m ago`; }, 1000);

  // ---------------------------------------------------------------- the tape: the popular things with their prices, rolling past
  function tape() { const c = S.c, run = $('#tTape .run'); if (!run) return; const L = POP.map(id => c.by[id]).filter(t => t && t.price != null);
    const one = L.map(t => `<span class="it" data-k="${t.id}"><i class="ic" data-tp="${t.id}"></i><b>${esc(t.name)}</b> ${px(t.price)} <small>/ ${esc(t.unit)}</small>${t.change != null ? ` <em class="${t.change > 0 ? 'up' : 'dn'}">${chTxt(t)}</em>` : ''}</span>`).join('');
    run.innerHTML = one + one; $$('[data-tp]', run).forEach(sp => { const t = c.by[sp.dataset.tp]; if (t) sp.append(ic(t, 18)); });
    run.onclick = e => { const it = e.target.closest('.it'); if (it) select(it.dataset.k, { scroll: true, open: true }); }; }
  // ---------------------------------------------------------------- the shelves, the pile filter, the price-in switch
  function shelves() { const c = S.c, box = $('#tShelves'); const n = k => k === 'all' ? c.things.filter(t => t.price != null).length : c.things.filter(t => t.cat === k && t.price != null).length;
    box.innerHTML = ['watch', ...ORDER].map(k => `<button type="button" data-c="${k}" class="${k === S.cat ? 'on' : ''}${k === 'watch' ? ' wb' : ''}"><span class="ic" data-sh="${k}">${k === 'watch' ? '★' : ''}</span>${k === 'all' ? 'Everything' : k === 'watch' ? 'Watching' : esc(CATS[k])}<span class="n" ${k === 'watch' ? 'id="tWn"' : ''}>${k === 'watch' ? W.size : n(k)}</span></button>`).join('');
    $$('[data-sh]', box).forEach(sp => { const k = sp.dataset.sh; if (k === 'watch') return; const t = c.by[SHELF_IC[k]]; sp.append(t ? ic(t, 20) : ANYI.canvas('box', 20)); });
    box.onclick = e => { const b = e.target.closest('button'); if (!b) return; S.cat = b.dataset.c; $$('button', box).forEach(x => x.classList.toggle('on', x === b)); b.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: RM ? 'auto' : 'smooth' }); draw(); sync(); }; }
  $('#tKind').onclick = e => { const b = e.target.closest('button'); if (!b) return; S.kind = b.dataset.k; $$('#tKind button').forEach(x => x.classList.toggle('on', x === b)); draw(); };
  $('#tBase').onclick = e => { const b = e.target.closest('button'); if (!b) return; S.base = b.dataset.b; $$('#tBase button').forEach(x => x.classList.toggle('on', x === b)); $$('#tRows [data-p]').forEach(el => { const t = S.c.by[el.dataset.p]; if (t) roll(el, priceTxt(t)); }); };

  // ---------------------------------------------------------------- the board
  function list() { const c = S.c; let L = S.q ? A.find(c, S.q, 500) : c.things.slice(); L = L.filter(t => t && t.price != null && c.by[t.id]);
    if (S.cat === 'watch') L = L.filter(t => W.has(t.id)); else if (S.cat !== 'all') L = L.filter(t => t.cat === S.cat); if (S.kind === 'held') L = L.filter(t => t.held); else if (S.kind === 'counted') L = L.filter(t => !t.held);
    const k = S.sort, sgn = S.asc ? -1 : 1;
    if (k === 'name') L.sort((a, b) => a.name.localeCompare(b.name) * (S.asc ? -1 : 1));
    else if (k === 'price') L.sort((a, b) => (b.price - a.price) * sgn);
    else if (k === 'buys') L.sort((a, b) => (a.price - b.price) * sgn);
    else if (k === 'ch') L.sort((a, b) => ((b.change ?? -1e9) - (a.change ?? -1e9)) * sgn);
    else if (!S.q) L.sort((a, b) => pop(a) - pop(b) || a.name.localeCompare(b.name));
    return L; }
  const rowHTML = t => `<div class="tr${S.sel === t.id ? ' sel' : ''}" data-k="${t.id}" role="row" tabindex="-1"><span class="ic" data-ic="${t.id}"></span><span class="nm"><b>${W.has(t.id) ? '<i class="wst">★</i>' : ''}${esc(t.name)}</b><small>${esc(CATS[t.cat] || t.cat)} · ${esc(t.unit)}</small></span><span class="v" data-p="${t.id}">${priceTxt(t)}</span><span class="v" data-b="${t.id}">${qty(buysN(t))}<small>${esc(unitOf(t))}</small></span><span class="ch ${chCls(t)}" data-ch="${t.id}">${chTxt(t)}</span><span class="pl${t.held ? ' h' : ''}"><i></i>${t.held ? 'Held' : 'Counted'}</span></div>`;
  const heat = t => { if (t.change == null) return ''; const a = Math.min(.62, .1 + Math.abs(t.change) / 9); return `background:rgba(${t.change > 0 ? '95,211,141' : '239,111,111'},${a.toFixed(2)})`; };
  const tileHTML = t => `<div class="tt${S.sel === t.id ? ' sel' : ''}${t.change == null ? ' q' : ''}" data-k="${t.id}" style="${heat(t)}" role="button" tabindex="-1"><span class="ic" data-ic="${t.id}"></span><b>${W.has(t.id) ? '★ ' : ''}${esc(t.name)}</b><em data-ch="${t.id}">${chTxt(t)}</em><small data-p="${t.id}">${priceTxt(t)}</small></div>`;
  function draw(glide = true) { if (!S.c) return; const L = S.list = list(), box = $('#tRows'); box.classList.toggle('tmap', S.view === 'map'); $('.thead').hidden = S.view === 'map';
    $('#tN').textContent = `${L.length} of ${S.c.things.filter(t => t.price != null).length}`;
    const none = S.cat === 'watch' && !S.q ? 'Nothing watched yet. Pick anything and press ☆ Watch in its panel.' : `Nothing on the board matches “${esc(S.q)}”. Try a shelf, or a ticker.`;
    const go = () => { box.innerHTML = L.length ? L.map(S.view === 'map' ? tileHTML : rowHTML).join('') : `<div class="tnone">${none}</div>`; $$('[data-ic]', box).forEach(sp => { const t = S.c.by[sp.dataset.ic]; if (t) sp.append(ic(t, S.view === 'map' ? 26 : 28)); }); };
    if (glide) flipList(box, go); else go(); }
  $('.thead').onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.s; if (S.sort === k) S.asc = !S.asc; else { S.sort = k; S.asc = false; }
    $$('.thead button').forEach(x => { x.classList.toggle('on', x.dataset.s === S.sort); x.classList.toggle('asc', x.dataset.s === S.sort && S.asc); }); draw(); };
  $('#tRows').addEventListener('click', e => { const r = e.target.closest('.tr, .tt'); if (r) select(r.dataset.k, { open: true }); });
  $('#tView').onclick = e => { const b = e.target.closest('button'); if (!b || b.dataset.v === S.view) return; S.view = b.dataset.v; $$('#tView button').forEach(x => x.classList.toggle('on', x === b)); draw(); sync(); };
  if (S.view === 'map') $$('#tView button').forEach(x => x.classList.toggle('on', x.dataset.v === 'map'));
  let qt = 0; $('#tQ').value = S.q; $('#tQ').addEventListener('input', e => { clearTimeout(qt); qt = setTimeout(() => { S.q = e.target.value.trim();
    if (S.q && S.cat !== 'all') { S.cat = 'all'; $$('#tShelves button').forEach(x => x.classList.toggle('on', x.dataset.c === 'all')); } draw(); sync(); }, 120); });

  // ---------------------------------------------------------------- the panel for whatever is picked
  const round = n => n == null || !isFinite(n) ? '' : String(+(+n).toPrecision(n >= 1 ? 6 : 4));
  function select(id, o = {}) { if (!S.c || !S.c.by[id]) return; S.sel = id; $$('#tRows .tr, #tRows .tt').forEach(r => r.classList.toggle('sel', r.dataset.k === id));
    const row = $(`#tRows [data-k="${CSS.escape(id)}"]`); if (row && o.scroll) row.scrollIntoView({ block: 'nearest' });
    panel(true); if (o.open) $('#tDet').classList.add('open'); sync(); }
  function vsOptions(t) { const c = S.c, by = k => c.things.filter(x => x.cat === k && x.price != null && x.id !== t.id).sort((a, b) => a.name.localeCompare(b.name));
    return ORDER.slice(1).map(k => `<optgroup label="${esc(CATS[k])}">${by(k).map(x => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</optgroup>`).join(''); }
  function panel(fresh) { const c = S.c, t = c && c.by[S.sel], box = $('#tDetIn'); if (!t) return; const n1 = buysN(t);
    if (fresh) { if (!S.vs || S.vs === t.id || !c.by[S.vs]) S.vs = t.id === 'eggs' ? 'gold' : 'eggs';
      const asOf = typeof t.asOf === 'string' ? `, ${esc(t.asOf)}` : '', pile = t.held ? `Coins paired to it buy it for real as <b>${esc(t.held.symbol)}</b> and hold it in the pile wallet.` : `Coins paired to it set USDC aside, counted here in <b>${esc(label(t))}</b> at the live price.`;
      box.innerHTML = `<div class="dh"><span class="ic" id="dIc"></span><div><h2>${esc(t.name)}</h2><small>${esc(CATS[t.cat] || t.cat)} · ${t.held ? 'held for real' : 'counted'} · ${cadence(t)}</small></div></div>
        <div class="dbig"><span class="k">Price, per ${esc(t.unit)}</span><b id="dPrice">${px(t.price)}</b><div class="dch ${chCls(t)}" id="dCh">${t.change == null ? '' : chTxt(t) + ' in 24h'}</div></div>
        <div class="dbig"><span class="k">1 SOL buys</span><b class="g"><span id="dBuys">${qty(n1)}</span><small>${esc(label(t))}</small></b></div>
        <div class="dconv"><label><span>SOL</span><input id="dSol" inputmode="decimal" value="1" aria-label="SOL"></label><i>⇄</i><label><span>${esc(label(t))}</span><input id="dUnits" inputmode="decimal" value="${round(n1)}" aria-label="${esc(label(t))}"></label></div>
        <div class="dvs"><span class="k">Against anything</span><select id="dVs" aria-label="Against">${vsOptions(t)}</select><div class="vsr" id="dVsR"></div></div>
        <div class="dser" id="dSer" hidden><div class="k"><span>Year by year</span><span id="dSerR"></span></div><canvas id="dSerCv"></canvas></div>
        <div class="dsrc">Priced from <b>${esc(t.src || 'its source')}</b>${asOf}. ${pile}</div>
        <div class="dact"><a class="btn gold" href="/launch?thing=${encodeURIComponent(t.id)}">Pair a coin to it →</a><button type="button" class="btn ghost dw${W.has(t.id) ? ' on' : ''}" id="dWatch">${W.has(t.id) ? '★ Watching' : '☆ Watch'}</button><a class="btn ghost" href="/thing?id=${encodeURIComponent(t.id)}">Its page</a></div>`;
      $('#dIc').append(ic(t, 46)); if (!RM) { box.classList.remove('in'); void box.offsetWidth; box.classList.add('in'); }
      $('#dVs').value = S.vs; $('#dVs').onchange = e => { S.vs = e.target.value; vs(); };
      const sol = $('#dSol'), un = $('#dUnits');
      sol.oninput = () => { const v = parseFloat(sol.value.replace(/,/g, '')); un.value = isFinite(v) && buysN(t) ? round(v * buysN(t)) : ''; };
      un.oninput = () => { const v = parseFloat(un.value.replace(/,/g, '')); sol.value = isFinite(v) && buysN(t) ? round(v / buysN(t)) : ''; };
      $('#dWatch').onclick = () => { if (W.has(t.id)) W.delete(t.id); else W.add(t.id); saveW(); const on = W.has(t.id), b = $('#dWatch'); b.classList.toggle('on', on); b.textContent = on ? '★ Watching' : '☆ Watch';
        if (!RM && on) b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' }); const wn = $('#tWn'); if (wn) roll(wn, String(W.size)); draw(S.cat === 'watch'); };
      vs(true); series(t); }
    else { roll($('#dPrice'), px(t.price), Math.sign(t.price - (S.prev[t.id] || t.price))); roll($('#dBuys'), qty(n1)); const ch = $('#dCh'); if (ch) { ch.textContent = t.change == null ? '' : chTxt(t) + ' in 24h'; ch.className = 'dch ' + chCls(t); }
      const sol = $('#dSol'), un = $('#dUnits'), v = parseFloat((sol.value || '').replace(/,/g, '')); if (document.activeElement !== un && isFinite(v)) un.value = round(v * n1); vs(); } }
  function vs(fresh) { const c = S.c, t = c.by[S.sel], o = c.by[S.vs], el = $('#dVsR'); if (!t || !o || !el) return; const r = t.price / o.price;
    el.innerHTML = `1 ${esc(A.one(t))} <em>=</em> <span id="dVsN">${qty(r)}</span> ${esc(label(o))}`; }
  // the year-by-year line, where the source keeps one (BLS and FRED series); it draws itself in
  async function series(t) { const wrap = $('#dSer'); if (!t.series || !wrap) return; let s = S.ser[t.id];
    if (!s) { try { s = S.ser[t.id] = await api('series', '&id=' + encodeURIComponent(t.id)); } catch (e) { return; } }
    if (S.sel !== t.id || !s.points || s.points.length < 3) return; wrap.hidden = false;
    const P = s.points, a = P[0][1], z = P[P.length - 1][1]; $('#dSerR').textContent = `${String(P[0][0]).slice(0, 4)} → now · ${(z >= a ? '+' : '') + ((z / a - 1) * 100).toFixed(0)}%`;
    const cv = $('#dSerCv'), d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; cv.width = w * d; cv.height = h * d; const x = cv.getContext('2d'); x.scale(d, d);
    const lo = Math.min(...P.map(p => p[1])), hi = Math.max(...P.map(p => p[1])), X = i => 4 + (w - 8) * i / (P.length - 1), Y = v => h - 8 - (h - 16) * ((v - lo) / ((hi - lo) || 1));
    const t0 = performance.now(), dur = RM ? 0 : 1100;
    const frame = T => { if (S.sel !== t.id) return; const u = dur ? Math.min(1, (T - t0) / dur) : 1, e = 1 - Math.pow(1 - u, 3), n = Math.max(2, Math.round(e * P.length));
      x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(242,241,236,.08)'; x.lineWidth = 1; for (let k = 0; k < 4; k++) { const yy = 8 + (h - 16) * k / 3; x.beginPath(); x.moveTo(0, yy); x.lineTo(w, yy); x.stroke(); }
      x.beginPath(); for (let i = 0; i < n; i++) { const xx = X(i), yy = Y(P[i][1]); i ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.strokeStyle = '#e3c06a'; x.lineWidth = 2; x.lineJoin = 'round'; x.stroke();
      x.lineTo(X(n - 1), h); x.lineTo(X(0), h); x.closePath(); x.fillStyle = 'rgba(227,192,106,.08)'; x.fill();
      const hx = X(n - 1), hy = Y(P[n - 1][1]); x.fillStyle = '#e3c06a'; x.fillRect(hx - 3, hy - 3, 6, 6);
      if (u < 1) requestAnimationFrame(frame); };
    requestAnimationFrame(frame); }
  $('#tDetX').onclick = () => $('#tDet').classList.remove('open');
  document.addEventListener('pointerdown', e => { const d = $('#tDet'); if (d.classList.contains('open') && !d.contains(e.target) && !e.target.closest('.tr, .tmv')) d.classList.remove('open'); });

  // ---------------------------------------------------------------- the day's biggest moves (tokens and stocks: the things with a 24h change)
  function movers() { const c = S.c, L = c.things.filter(t => t.change != null && t.price != null), box = $('#tMov');
    if (!L.length) { box.innerHTML = '<div class="tzero">No 24h moves to show yet.</div>'; return; }
    const up = L.filter(t => t.change > 0).sort((a, b) => b.change - a.change).slice(0, 5), dn = L.filter(t => t.change < 0).sort((a, b) => a.change - b.change).slice(0, 5), mx = Math.max(...[...up, ...dn].map(t => Math.abs(t.change)), 1);
    const row = (t, i) => `<div class="tmv" data-k="${t.id}"><span class="ic" data-mi="${t.id}"></span><b>${esc(t.name)}</b><span class="bar"><i style="width:${(Math.abs(t.change) / mx * 100).toFixed(1)}%;background:var(--${t.change > 0 ? 'up' : 'dn'});animation-delay:${i * 60}ms"></i></span><span class="pc ${t.change > 0 ? 'up' : 'dn'}">${chTxt(t)}</span></div>`;
    box.innerHTML = up.map(row).join('') + (dn.length ? '<div class="tsep"></div>' : '') + dn.map((t, i) => row(t, i + up.length)).join('');
    $$('[data-mi]', box).forEach(sp => { const t = c.by[sp.dataset.mi]; if (t) sp.append(ic(t, 22)); });
    box.onclick = e => { const r = e.target.closest('.tmv'); if (!r) return; if (S.q || S.cat !== 'all') { S.q = ''; $('#tQ').value = ''; S.cat = 'all'; $$('#tShelves button').forEach(x => x.classList.toggle('on', x.dataset.c === 'all')); draw(false); } select(r.dataset.k, { scroll: true, open: true }); }; }

  // ---------------------------------------------------------------- the coins launched on ANY, and the piles: real, or an honest empty box
  const zero = (msg, href, cta) => `<div class="tzero"><canvas data-zero></canvas><span>${msg}</span>${href ? `<a class="btn sm ghost" href="${href}">${cta}</a>` : ''}</div>`;
  function zeroArt(root) { $$('canvas[data-zero]', root).forEach(cv => { const d = Math.min(2, devicePixelRatio || 1); cv.width = 120 * d; cv.height = 90 * d; const x = cv.getContext('2d'); x.scale(d, d); ANYI.draw(x, 'box', 60, 50, 74); }); }
  async function coins() { const box = $('#tCoins'); try { const r = await api('coins');
    if (!r.open || !r.coins.length) { box.innerHTML = zero(r.open ? 'No coin has launched on ANY yet. The first one could be yours.' : 'The launchpad opens soon. The first coin could be yours.', '/launch', 'Launch a coin →'); zeroArt(box); return; }
    const c = S.c; box.innerHTML = `<div class="tlist">${r.coins.slice(0, 6).map(k => { const t = c && c.by[k.thing]; return `<a class="tli" href="/coin?mint=${encodeURIComponent(k.mint)}"><img src="${esc(k.image || '')}" alt="" loading="lazy" referrerpolicy="no-referrer"><span><b>${esc(k.name)} · $${esc(k.symbol)}</b><small>paired to ${esc(t ? t.name : k.thing)}${k.graduated ? ' · graduated' : ''}</small></span><span class="r">${k.mcapUsd ? usd(k.mcapUsd, 0) : '—'}</span></a>`; }).join('')}</div>`;
  } catch (e) { box.innerHTML = zero('The coin list didn’t answer. It’ll try again on the next refresh.'); zeroArt(box); } }
  async function piles() { const box = $('#tPiles'); try { const r = await api('warehouse');
    if (!r.piles || !r.piles.length) { box.innerHTML = zero('Every box is empty until the first round. Nothing here is simulated.', '/warehouse', 'Open the warehouse →'); zeroArt(box); return; }
    const c = S.c; box.innerHTML = `<div class="tlist">${r.piles.slice(0, 6).map(p => `<a class="tli" href="/thing?id=${encodeURIComponent(p.thing)}"><span class="ic" data-pi="${p.thing}"></span><span><b>${esc(p.name)}</b><small>${p.deposits} receipt${p.deposits === 1 ? '' : 's'} · ${p.coins} coin${p.coins === 1 ? '' : 's'}</small></span><span class="r">${qty(p.units)} ${esc(p.label || p.unit || '')}</span></a>`).join('')}</div>`;
    $$('[data-pi]', box).forEach(sp => { const t = c && c.by[sp.dataset.pi]; if (t) sp.append(ic(t, 30)); });
  } catch (e) { box.innerHTML = zero('The warehouse didn’t answer. It’ll try again on the next refresh.'); zeroArt(box); } }

  // ---------------------------------------------------------------- refresh: every minute, compare, flash what moved, roll its numbers
  function sweep() { const s = $('#tSweep'), b = $('.tmboard'); if (RM || !s || !b) return; const H = b.clientHeight - 94;
    s.animate([{ transform: 'translateY(0)', opacity: 0 }, { opacity: .9, offset: .1 }, { transform: `translateY(${H}px)`, opacity: 0 }], { duration: 900, easing: 'cubic-bezier(.4,0,.2,1)' }); }
  async function refresh() { let c; try { c = await api('catalog'); } catch (e) { S.next = Date.now() + EVERY * 1000; return; }
    c.by = Object.fromEntries(c.things.map(t => [t.id, t])); const old = S.c; S.prev = old ? Object.fromEntries(old.things.map(t => [t.id, t.price])) : {}; S.c = c; S.next = Date.now() + EVERY * 1000;
    status(); sweep(); let moved = 0;
    for (const t of c.things) { const was = S.prev[t.id]; if (was == null || t.price == null || was === t.price) continue; moved++; const dir = Math.sign(t.price - was);
      const r = $(`#tRows [data-k="${CSS.escape(t.id)}"]`); if (!r) continue; r.classList.remove('fu', 'fd'); void r.offsetWidth; r.classList.add(dir > 0 ? 'fu' : 'fd'); if (r.classList.contains('tt')) r.setAttribute('style', heat(t));
      roll(r.querySelector('[data-p]'), priceTxt(t), dir); const b = r.querySelector('[data-b]'); if (b) b.innerHTML = `${qty(buysN(t))}<small>${esc(unitOf(t))}</small>`;
      const ch = r.querySelector('[data-ch]'); if (ch) { ch.textContent = chTxt(t); if (r.classList.contains('tr')) ch.className = 'ch ' + chCls(t); } }
    if (S.sel) panel(false); tape(); movers(); coins(); piles(); return moved; }

  // ---------------------------------------------------------------- keys: / to search, arrows to move, enter to pair, esc to close
  addEventListener('keydown', e => { const tag = (e.target.tagName || '').toLowerCase(), typing = tag === 'input' || tag === 'select' || tag === 'textarea';
    if (e.key === '/' && !typing) { e.preventDefault(); $('#tQ').focus(); return; }
    if (e.key === 'Escape') { if ($('#tDet').classList.contains('open')) $('#tDet').classList.remove('open'); else if (document.activeElement === $('#tQ') && S.q) { $('#tQ').value = ''; S.q = ''; draw(); sync(); } return; }
    if (typing && e.target !== $('#tQ')) return;
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && S.list.length) { e.preventDefault(); const i = S.list.findIndex(t => t.id === S.sel), j = Math.max(0, Math.min(S.list.length - 1, i < 0 ? 0 : i + (e.key === 'ArrowDown' ? 1 : -1))); select(S.list[j].id, { scroll: true }); }
    if (e.key === 'Enter' && S.sel && (!typing || e.target === $('#tQ'))) location.href = '/launch?thing=' + encodeURIComponent(S.sel); });
  function sync() { const p = new URLSearchParams(); if (S.sel) p.set('id', S.sel); if (S.view === 'map') p.set('view', 'map'); if (S.cat !== 'all') p.set('shelf', S.cat); if (S.q) p.set('q', S.q); history.replaceState(null, '', '/terminal' + (p.toString() ? '?' + p : '')); }

  // ---------------------------------------------------------------- start: the cached catalog first, then a fresh one every minute
  catalog().then(c => { if (!c) return; S.c = c; S.next = Date.now() + EVERY * 1000; status(); tape(); shelves(); draw(); movers(); coins(); piles();
    if (!S.sel || !c.by[S.sel]) S.sel = S.list[0] ? S.list[0].id : null; if (S.sel) select(S.sel); setInterval(() => { if (!document.hidden) refresh(); }, EVERY * 1000); })
    .catch(() => { $('#tLive b').textContent = 'Offline'; $('#tRows').innerHTML = '<div class="tnone">The prices didn’t answer. Refresh the page in a moment.</div>'; });
})();
