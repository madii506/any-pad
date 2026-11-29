// ANY pages: the catalog, a thing, the coins board, one coin, the warehouse and the empty box. All numbers from /api/any.
(() => {
  const { $, $$, esc, api, qty, px, label, per, CATS, catalog, onCatalog, usd, big, num, short, ago, loop, fit, RM, toast } = A;
  const page = document.body.dataset.page, Q = new URLSearchParams(location.search);
  const POP = ['eggs', 'gold', 'wti', 'usd', 'eur', 'jpy', 'tsla', 'nvda', 'btc', 'bonk', 'coffee', 'cocoa', 'house', 'gas', 'copper', 'beer', 'wif', 'gbp', 'aapl', 'spy', 'milk', 'bacon', 'eth', 'popcat', 'work', 'chf', 'power', 'trump', 'mstr', 'bananas', 'wheat', 'uranium', 'natgas', 'pengu'];
  const pop = t => { const i = POP.indexOf(t.id); return i < 0 ? 100 + (t.cat === 'money' ? 50 : 0) : i; };
  const ORDER = ['all', 'everyday', 'energy', 'farm', 'metals', 'life', 'money', 'stocks', 'crypto', 'memes'];
  const seg = (el, onPick, first = 'all') => { el.innerHTML = ORDER.map(c => `<button class="${c === first ? 'on' : ''}" data-c="${c}">${c === 'all' ? 'All' : esc(CATS[c])}</button>`).join(''); el.onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('button', el).forEach(x => x.classList.toggle('on', x === b)); onPick(b.dataset.c); }; };
  const how = t => t.held ? `<span class="held">held for real</span> as ${esc(t.held.symbol)}` : `<span class="counted">counted</span> in ${esc(label(t))}`;

  // what each shelf is, where its prices come from and how its piles are kept
  const SHELF = {
    everyday: { icon: 'egg', src: 'US Bureau of Labor Statistics, US city average, monthly', how: 'counted', note: 'Groceries and drinks at the average US store price: eggs by the dozen, coffee and meat by the pound, milk by the gallon. Set aside in USDC and counted in its own unit.' },
    energy: { icon: 'barrel', src: 'BLS pump and meter prices, EIA daily spot prices, IMF monthly', how: 'counted', note: 'What fills tanks and lights rooms: gasoline, diesel and electricity at US retail prices, crude oil, natural gas, propane and jet fuel at spot, coal and uranium on world markets.' },
    farm: { icon: 'grain', src: 'IMF primary commodity prices, monthly', how: 'counted', note: 'World market prices for crops, livestock and fish: wheat, corn, cocoa, coffee beans, cotton, beef, salmon. Wholesale, not supermarket, prices.' },
    metals: { icon: 'gold', src: 'Jupiter for gold and the silver fund, IMF monthly for industrial metals', how: 'held or counted', note: 'Gold is held for real as Tether Gold (XAUt0), the silver fund as an xStock. Copper, aluminum, nickel and the rest are counted by the kilo.' },
    life: { icon: 'house', src: 'US Census and BLS through FRED', how: 'counted', note: 'The big units: the median US house, an hour of average US work, a year of median household income. For when a pile should be measured in a life.' },
    money: { icon: 'note', src: 'open.er-api.com daily reference rates', how: 'held or counted', note: 'Every currency with a daily rate. The ones with a stablecoin on Solana (USDC, EURC and others) are held for real; the rest are counted.' },
    stocks: { icon: 'chart', src: 'Jupiter, live', how: 'held', note: 'Tokenized stocks and funds from xStocks (Backed), each one backed by the real share. Held for real; only verified tokens are used.' },
    crypto: { icon: 'btc', src: 'Jupiter, live', how: 'held', note: 'Bitcoin and ether on Solana, liquid staking tokens and the Solana DeFi majors. Held for real.' },
    memes: { icon: 'coin', src: 'Jupiter, live', how: 'held', note: 'The memecoins that made Solana. Held for real, and a round falls back to USDC when a coin has no good route.' } };
  if (page === 'catalog') { const S = { q: '', cat: 'all', sort: 'pop', c: null };
    const shelves = c => { const row = $('#cshelves'); row.innerHTML = Object.entries(SHELF).map(([k, v]) => { const list = c.things.filter(t => t.cat === k), live = list.filter(t => t.price != null).length;
        return `<button type="button" class="card shelfc" data-c="${k}"><span class="ic" data-k="${v.icon}"></span><b>${esc(CATS[k])}</b><small>${live} thing${live === 1 ? '' : 's'} · ${esc(v.how)}</small></button>`; }).join('');
      $$('.shelfc .ic', row).forEach(sp => sp.replaceWith(ANYI.canvas(sp.dataset.k, 38, sp.dataset.k === 'note' ? { sym: '$' } : sp.dataset.k === 'coin' ? { color: '#e3c06a' } : {})));
      row.onclick = e => { const b = e.target.closest('.shelfc'); if (!b) return; const k = S.cat === b.dataset.c ? 'all' : b.dataset.c; S.cat = k; $$('#ccat button').forEach(x => x.classList.toggle('on', x.dataset.c === k)); note(); draw(); }; };
    const note = () => { const v = SHELF[S.cat], el = $('#cnote'); $$('.shelfc').forEach(b => b.classList.toggle('on', b.dataset.c === S.cat));
      el.innerHTML = v ? `<b>${esc(CATS[S.cat])}</b><span>${esc(v.note)}</span><small>Prices: ${esc(v.src)} · Piles: ${esc(v.how)}</small>` : ''; el.classList.toggle('on', !!v); };
    const draw = () => { const c = S.c; if (!c) return; let list = S.q ? A.find(c, S.q, 200) : c.things.slice(); if (S.cat !== 'all') list = list.filter(t => t.cat === S.cat);
      if (!S.q) list.sort(S.sort === 'name' ? (a, b) => a.name.localeCompare(b.name) : S.sort === 'price' ? (a, b) => (b.price || 0) - (a.price || 0) : (a, b) => pop(a) - pop(b) || a.name.localeCompare(b.name));
      const g = $('#cgrid'); g.innerHTML = ''; if (!list.length) { g.innerHTML = `<div class="empty" style="grid-column:1/-1"><b>Nothing called “${esc(S.q)}”.</b>Try another word, or paste a token’s mint on the launch page.</div>`; return; }
      for (const t of list.slice(0, 240)) { const a = document.createElement('a'); a.className = 'card ccard'; a.href = '/thing?id=' + t.id; a.append(ANYI.el(t, 48));
        a.insertAdjacentHTML('beforeend', `<div><b>${esc(t.name)}</b><small>${esc(CATS[t.cat])} · ${esc(label(t))}</small></div><div class="px"><span>${px(t.price)} <span style="color:var(--dim)">/ ${esc(per(t))}</span></span><span class="unit ${t.held ? 'held' : 'counted'}">${t.held ? 'held' : 'counted'}</span></div>`); g.append(a); } };
    if (!RM && matchMedia('(hover: hover)').matches) { const g = $('#cgrid'); g.addEventListener('pointermove', e => { const a = e.target.closest('.ccard'); if (!a) return; const r = a.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5; a.style.transform = `perspective(700px) rotateX(${(-dy * 8).toFixed(2)}deg) rotateY(${(dx * 10).toFixed(2)}deg) translateY(-3px)`; });
      g.addEventListener('pointerout', e => { const a = e.target.closest('.ccard'); if (a && !a.contains(e.relatedTarget)) a.style.transform = ''; }); }
    seg($('#ccat'), c => { S.cat = c; note(); draw(); });
    $('#csort').onclick = e => { const b = e.target.closest('button'); if (!b) return; S.sort = b.dataset.s; $$('#csort button').forEach(x => x.classList.toggle('on', x === b)); draw(); };
    $('#cq').oninput = e => { S.q = e.target.value; draw(); };
    onCatalog(c => { const ch = $('#cChip'); if (!c) { ch.innerHTML = '<i class="d off"></i>Prices offline'; $('#cgrid').innerHTML = '<div class="empty" style="grid-column:1/-1"><b>The catalog is offline.</b>Couldn’t load prices just now. <a href="" style="text-decoration:underline">Try again ↻</a></div>'; return; }
      S.c = c; ch.innerHTML = `<i class="d"></i>${c.things.filter(t => t.price != null).length} things · live`; if (!$('#cshelves').children.length) shelves(c); note(); draw(); }); }

  // ---------------------------------------------------------------- one thing
  if (page === 'thing') { const id = Q.get('id') || 'eggs';
    Promise.all([api('thing', '&id=' + encodeURIComponent(id)), catalog().catch(() => null), api('coins').catch(() => null), api('warehouse').catch(() => null)]).then(([t, c, cs, wh]) => {
      document.title = 'ANY · ' + t.name; $('#tIcon').append(ANYI.el(t, 84)); $('#tName').textContent = t.name; $('#tKick').innerHTML = `<span class="st">✱</span>${esc(CATS[t.cat] || 'Token')}`;
      $('#tLaunch').href = '/launch?thing=' + encodeURIComponent(t.id);
      $('#tPic').src = '/img/p/' + (t.id.startsWith('m-') ? 'coins' : t.id) + '.png';
      // about it: the source, the series, the unit, how its pile is kept, and its shelf
      const sh = SHELF[t.cat] || null, cad = /live/i.test(t.src || '') ? 'every minute' : /daily/i.test(t.src || '') ? 'once a day' : /quarter/i.test(t.src || '') ? 'once a quarter' : /year/i.test(t.src || '') ? 'once a year' : 'once a month';
      $('#tAboutH').textContent = `${t.name}: where the price comes from.`;
      $('#tAbout').innerHTML = `<span class="kick">The price</span><dl class="kv">
        <dt>Source</dt><dd>${t.link ? `<a class="ext" href="${esc(t.link)}" target="_blank" rel="noopener">${esc(t.src || '—')} ↗</a>` : esc(t.src || '—')}</dd>
        ${t.series ? `<dt>Series</dt><dd class="mono">${esc(t.series)}</dd>` : ''}
        <dt>Updates</dt><dd>${cad}</dd><dt>Unit</dt><dd>${esc(per(t))}${t.label ? ' · counted as ' + esc(t.label) : ''}</dd>
        <dt>Its pile</dt><dd>${t.held ? `held for real as <b>${esc(t.held.symbol)}</b>${t.held.issuer ? ', issued by ' + esc(t.held.issuer) : ''} · <a class="ext" href="https://solscan.io/token/${esc(t.held.mint)}" target="_blank" rel="noopener">${short(t.held.mint)} ↗</a>` : 'set aside in USDC each round and counted in ' + esc(label(t)) + ' at the live price'}</dd>
        <dt>If a round can’t buy it</dt><dd>${t.held ? 'that round sets its share aside in USDC (no route, or more than 3% price impact), and the receipt says so' : 'it never needs to: counted piles are always USDC'}</dd></dl>`;
      if (sh && c) { const mates = c.things.filter(o => o.cat === t.cat && o.id !== t.id && o.price != null).slice(0, 10);
        $('#tShelf').innerHTML = `<span class="kick">The ${esc(CATS[t.cat])} shelf</span><p style="color:var(--mute);margin:12px 0 0">${esc(sh.note)}</p><div class="mates">${mates.map(o => `<a href="/thing?id=${o.id}"><i class="ic" data-id="${o.id}"></i>${esc(o.name)}</a>`).join('')}</div><a class="ext" href="/catalog" style="display:inline-block;margin-top:14px">See the whole shelf →</a>`;
        icons($('#tShelf'), c, {}, 24); } else $('#tShelf').remove();
      if (c && t.price) { const ids = ['eggs', 'coffee', 'gold', 'tsla', 'btc', 'bonk', 'jpy', 'gas', 'bacon', 'nvda', 'eur', 'milk'].filter(id => id !== t.id && c.by[id] && c.by[id].price).slice(0, 8);
        const one = '1 ' + A.one(t);
        $('#tOtherH').textContent = `${one}, in everything else.`;
        $('#tOther').innerHTML = ids.map((id, i) => { const o = c.by[id]; return `<a class="card ocard rv" style="--d:${i % 4}" href="/thing?id=${id}"><i class="ic" data-id="${id}"></i><b data-v="${t.price / o.price}">${qty(t.price / o.price)}</b><small>${esc(label(o))}</small></a>`; }).join('');
        icons($('#tOther'), c); A.reveal($('#tOther'));
        const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const b = e.target, v = +b.dataset.v, t0 = performance.now(); const st = T => { const k = Math.min(1, (T - t0) / 1100); b.textContent = qty(v * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); }), { threshold: .5 });
        $$('#tOther b[data-v]').forEach(b => io.observe(b)); }
      const solp = c && c.sol.price, line = solp && t.price ? `1 SOL = ${qty(solp / t.price)} ${label(t)} right now.` : `${t.name}, priced live.`;
      $('#tPost').href = 'https://x.com/intent/post?text=' + encodeURIComponent(`${line}\n\nLaunch a coin. Pair it to ${t.name}. Every trade stacks its pile.`) + '&url=' + encodeURIComponent(location.origin + '/thing?id=' + t.id);
      $('#tPrice').textContent = px(t.price); $('#tPer').textContent = `per ${per(t)}${t.label ? ' · counted in ' + t.label : ''}`;
      const sol = c && c.sol.price; $('#tSol').textContent = sol && t.price ? `${qty(sol / t.price)} ${label(t)}` : '—';
      $('#tSrc').textContent = t.src || '—'; $('#tAsOf').textContent = typeof t.asOf === 'number' ? new Date(t.asOf).toUTCString().slice(5, 22) + ' UTC' : (t.asOf || '—');
      $('#tHow').innerHTML = t.held ? `${how(t)} · <a class="ext" href="https://solscan.io/token/${esc(t.held.mint)}" target="_blank" rel="noopener">${short(t.held.mint)} ↗</a>` : `${how(t)}: USDC set aside, shown in ${esc(label(t))} at the live price`;
      const p = wh && (wh.piles || []).find(x => x.thing === t.id); $('#tPile').textContent = p && p.units != null ? `${qty(p.units)} ${label(t)}` : '0'; $('#tPileSub').textContent = p ? `from ${p.coins} coin${p.coins === 1 ? '' : 's'} · ${p.deposits} receipt${p.deposits === 1 ? '' : 's'}` : 'no rounds yet: the first one stacks it';
      const mine = cs && cs.open ? (cs.coins || []).filter(k => k.thing === t.id) : [];
      $('#tCoins').innerHTML = !cs ? '<div class="empty"><b>Coins are offline.</b>Couldn’t reach LaunchLab just now.</div>' : !cs.open ? `<div class="empty"><b>No coins yet.</b>ANY isn’t taking launches yet. The first coin paired to ${esc(t.name)} could be yours.</div>` : !mine.length ? `<div class="empty"><b>No coin is paired to ${esc(t.name)} yet.</b><div style="margin-top:14px"><a class="btn gold sm" href="/launch?thing=${encodeURIComponent(t.id)}">Be the first →</a></div></div>` : `<div class="wh2">${mine.map(k => cardOf(k, c)).join('')}</div>`;
      pileCv($('#tCv'), t, p && p.units);
    }).catch(e => { $('#tName').textContent = 'Not on the shelf'; $('.tgrid').innerHTML = `<div class="empty" style="grid-column:1/-1"><b>${esc(e.message)}</b><a href="/catalog" style="text-decoration:underline">Browse the catalog →</a></div>`; }); }

  // a pile, drawn: one object per share of the pile, up to a shelf's worth; an empty shelf until the first round
  function pileCv(cv, t, units) { const n = units ? Math.min(60, Math.max(1, Math.round(Math.log10(1 + units) * 12))) : 0, key = t.icon || 'coin', opt = { sym: t.sym, color: t.color, letter: key === 'coin' && t.unit ? t.unit.slice(0, 3) : null };
    loop(cv, T => { const [x, w, h] = fit(cv); x.clearRect(0, 0, w, h); const base = h - 30, s = 30; x.strokeStyle = 'rgba(242,241,236,.2)'; x.beginPath(); x.moveTo(20, base + 16); x.lineTo(w - 20, base + 16); x.stroke();
      if (!n) { x.font = '500 11px JB'; x.fillStyle = '#6c776f'; x.textAlign = 'center'; x.fillText('THE SHELF IS EMPTY', w / 2, h / 2); x.textAlign = 'left'; ANYI.draw(x, key, w / 2, h / 2 + 40, 34, { ...opt, rot: Math.sin(T / 600) * .1 }); return; }
      let k = 0; for (let row = 0; k < n; row++) { const cnt = Math.max(1, 9 - row); for (let i = 0; i < cnt && k < n; i++, k++) ANYI.draw(x, key, w / 2 + (i - (cnt - 1) / 2) * s, base - row * (s * .82), s, opt); } }); }

  function cardOf(k, c) { const t = c && c.by && c.by[k.thing];
    return `<a class="card cc" href="/coin?m=${k.mint}"><img class="pic" src="${esc(k.image || '/fav-180.png')}" alt="" loading="lazy" onerror="this.src='/fav-180.png'"><div><b>$${esc(k.symbol)}</b><small>${esc(k.name)} · paired to ${esc(t ? t.name : k.thing)}</small><small>${big(k.mcapUsd)} mcap · ${k.graduated ? 'graduated' : num(k.progress || 0, 1) + '% of the curve'}</small></div><div class="bar2"><i style="width:${Math.min(100, k.progress || 0)}%"></i></div></a>`; }

  // ---------------------------------------------------------------- the coins board
  if (page === 'coins') { const S = { q: '', cat: 'all', cs: null, c: null };
    const draw = () => { const el = $('#kBoard'), ch = $('#kChip'), cs = S.cs;
      if (!cs) { ch.innerHTML = '<i class="d off"></i>Offline'; el.innerHTML = '<div class="empty"><b>Coins are offline.</b>Couldn’t reach LaunchLab just now. <a href="" style="text-decoration:underline">Try again ↻</a></div>'; return; }
      if (!cs.open || !cs.coins.length) { ch.innerHTML = cs.open ? '<i class="d"></i>0 coins' : '<i class="d off"></i>Opens soon'; el.innerHTML = `<div class="empty"><b>No coins yet.</b>${cs.open ? 'The board is open.' : 'ANY isn’t taking launches yet.'} The first coin on the board could be yours.</div>${ideas(S.c)}`; icons(el, S.c); A.reveal(el); return; }
      ch.innerHTML = `<i class="d"></i>${cs.coins.length} coin${cs.coins.length === 1 ? '' : 's'}`;
      const q = S.q.toLowerCase(), list = cs.coins.filter(k => { const t = S.c && S.c.by[k.thing]; return (S.cat === 'all' || (t && t.cat === S.cat) || (S.cat === 'crypto' && k.thing.startsWith('m-'))) && (!q || k.symbol.toLowerCase().includes(q) || k.name.toLowerCase().includes(q) || (t && t.name.toLowerCase().includes(q))); });
      el.innerHTML = list.length ? `<div class="wh2">${list.map(k => cardOf(k, S.c)).join('')}</div>` : '<div class="empty"><b>No coin matches that.</b></div>'; };
    seg($('#kcat'), c => { S.cat = c; draw(); }); $('#kq').oninput = e => { S.q = e.target.value; draw(); };
    Promise.all([api('coins').catch(() => null), catalog().catch(() => null)]).then(([cs, c]) => { S.cs = cs; S.c = c; draw(); }); }

  const icons = (root, c, extra = {}, px = 48) => $$('i.ic[data-id]', root).forEach(sp => { const t = (c && c.by[sp.dataset.id]) || extra[sp.dataset.id]; if (t) sp.replaceWith(ANYI.el(t, px)); });
  // real things from the shelf, each one link away from a coin paired to it
  function ideas(c) { if (!c) return ''; const pick = POP.slice(0, 12).map(id => c.by[id]).filter(t => t && t.price != null);
    return `<div class="head" style="margin:44px 0 18px"><div><span class="kick"><span class="st">✱</span>Start the board</span><h2 class="h2" style="font-size:clamp(28px,3.4vw,40px);max-width:none">Pick a thing. <span style="color:var(--mute)">Pair the first coin to it.</span></h2></div></div><div class="cgrid">${pick.map((t, i) => `<a class="card ccard rv" style="--d:${i % 4}" href="/launch?thing=${encodeURIComponent(t.id)}"><i class="ic" data-id="${esc(t.id)}"></i><div><b>${esc(t.name)}</b><small>${t.held ? 'held as ' + esc(t.held.symbol) : 'counted in ' + esc(label(t))}</small></div><div class="px"><span>${px(t.price)} <span style="color:var(--dim)">/ ${esc(per(t))}</span></span><span class="unit held" style="background:var(--gold);color:var(--bg)">Pair →</span></div></a>`).join('')}</div>`; }

  // ---------------------------------------------------------------- one coin
  if (page === 'coin') { const m = Q.get('m') || '';
    Promise.all([api('coin', '&m=' + encodeURIComponent(m)), catalog().catch(() => null), api('history').catch(() => ({ rows: [] }))]).then(([k, c, h]) => {
      const t = c && c.by[k.thing]; document.title = `ANY · $${k.symbol}`;
      const rows = (h.rows || []).filter(r => r.mint === k.mint), tot = rows.reduce((a, r) => (a.amt += r.amount, a.usd += r.usd, a), { amt: 0, usd: 0 }), tok = rows[0] && rows[0].token;
      const pile = !rows.length ? '0' : tok === 'USDC' && t && t.price && k.thing !== 'usd' ? `${qty(tot.amt / t.price)} ${label(t)}` : `${qty(tot.amt)} ${tok}`;
      $('#kOne').innerHTML = `<div class="ph"><div style="display:flex;gap:18px;align-items:center"><img src="${esc(k.image || '/fav-180.png')}" alt="" style="width:84px;height:84px;border-radius:22px;object-fit:cover;background:var(--card3)" onerror="this.src='/fav-180.png'"><div><span class="kick"><span class="st">✱</span>Paired to ${esc(t ? t.name : k.thing)}</span><h1 style="margin-top:8px">$${esc(k.symbol)} <span>${esc(k.name)}</span></h1></div></div>
        <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn gold" href="https://raydium.io/launchpad/token/?mint=${k.mint}" target="_blank" rel="noopener">Trade on Raydium ↗</a><button class="btn ghost" id="cp">Copy CA</button><a class="btn ghost" href="https://solscan.io/token/${k.mint}" target="_blank" rel="noopener">Solscan ↗</a></div></div>
        <div class="tgrid"><div class="card tcard"><span class="kick">The curve</span><div class="big" style="margin-top:12px">${k.graduated ? 'Graduated' : num(k.progress || 0, 1) + '%'}</div><div class="bar2" style="margin-top:14px;height:8px"><i style="width:${Math.min(100, k.progress || 0)}%"></i></div>
          <dl class="kv"><dt>Market cap</dt><dd>${big(k.mcapUsd)}</dd><dt>Volume</dt><dd>${big(k.volumeUsd)}</dd><dt>Launched</dt><dd>${k.created ? new Date(k.created).toUTCString().slice(5, 22) + ' UTC' : '—'}</dd><dt>Mint</dt><dd class="mono">${esc(k.mint)}</dd></dl><div class="pilebox" style="margin-top:14px"><canvas id="kCurve" aria-label="Where the coin is on its bonding curve"></canvas></div></div>
          <div class="card tcard"><span class="kick">Its pile</span><div class="big" style="margin-top:12px">${pile}</div><div style="color:var(--mute);margin-top:6px">${t ? how(t) : ''}${rows.length ? ` · ${rows.length} receipt${rows.length === 1 ? '' : 's'} · ${usd(tot.usd)} in` : ' · the first round stacks it'}</div>
          ${t ? `<a class="btn ghost sm" style="margin-top:18px" href="/thing?id=${encodeURIComponent(t.id)}">Open ${esc(t.name)} →</a>` : ''}<div class="pilebox" style="margin-top:14px"><canvas id="kCv"></canvas></div></div></div>
        <section class="sec" style="padding-top:50px"><div class="head"><div><span class="kick"><span class="st">✱</span>Receipts for $${esc(k.symbol)}</span></div></div>${rows.length ? table(rows, c) : '<div class="empty"><b>No receipts yet.</b>The first round writes one.</div>'}</section>`;
      $('#cp').onclick = () => navigator.clipboard.writeText(k.mint).then(() => toast('Contract address copied'));
      // the bonding curve: price rises as the curve fills; the dot is where the coin is now
      (() => { const cv = $('#kCurve'), prog = Math.min(1, (k.progress || 0) / 100); loop(cv, T => { const [x, w, h] = fit(cv); x.clearRect(0, 0, w, h); const L = 24, R = w - 24, B = h - 26, Tp = 18, f = u => B - (B - Tp) * (u * u * .85 + u * .15);
        x.strokeStyle = 'rgba(242,241,236,.12)'; x.beginPath(); x.moveTo(L, B); x.lineTo(R, B); x.stroke();
        x.fillStyle = 'rgba(227,192,106,.12)'; x.beginPath(); x.moveTo(L, B); for (let i = 0; i <= 60; i++) { const u = i / 60 * prog; x.lineTo(L + (R - L) * u, f(u)); } x.lineTo(L + (R - L) * prog, B); x.closePath(); x.fill();
        x.strokeStyle = 'rgba(242,241,236,.25)'; x.setLineDash([3, 5]); x.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60; i ? x.lineTo(L + (R - L) * u, f(u)) : x.moveTo(L, f(0)); } x.stroke(); x.setLineDash([]);
        x.strokeStyle = '#e3c06a'; x.lineWidth = 2; x.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60 * prog; i ? x.lineTo(L + (R - L) * u, f(u)) : x.moveTo(L, f(0)); } x.stroke(); x.lineWidth = 1;
        const px0 = L + (R - L) * prog, py0 = f(prog), pul = (Math.sin(T / 300) + 1) / 2; x.fillStyle = 'rgba(227,192,106,.25)'; x.beginPath(); x.arc(px0, py0, 6 + pul * 6, 0, 7); x.fill(); x.fillStyle = '#e3c06a'; x.beginPath(); x.arc(px0, py0, 4.5, 0, 7); x.fill();
        x.font = '500 10px JB'; x.fillStyle = '#6c776f'; x.fillText('0 SOL', L, h - 8); x.textAlign = 'right'; x.fillText(k.graduated ? 'GRADUATED' : '85 SOL · GRADUATES', R, h - 8); x.textAlign = 'left'; }); })();
      if (t) pileCv($('#kCv'), t, rows.length ? (tok === 'USDC' && t.price && k.thing !== 'usd' ? tot.amt / t.price : tot.amt / ((t.held && t.held.per) || 1)) : 0);
    }).catch(e => { $('#kOne').innerHTML = `<div class="empty"><b>${esc(e.message)}</b><a href="/coins" style="text-decoration:underline">See every coin →</a></div>`; }); }
  function table(rows, c) { return `<div class="card" style="overflow-x:auto"><table class="tbl"><tr><th>When</th><th>Thing</th><th>Coin</th><th class="r">SOL in</th><th class="r">Stacked</th><th class="r">Tx</th></tr>${rows.map(r => { const t = c && c.by[r.thing];
    return `<tr><td>${ago(r.time)}</td><td>${esc(t ? t.name : r.thing)}</td><td class="mono"><a class="ext" href="/coin?m=${r.mint}">${short(r.mint)}</a></td><td class="r mono">${num(r.lamports / 1e9, 4)}</td><td class="r mono">${qty(r.amount)} ${esc(r.token)}</td><td class="r"><a class="ext" href="https://solscan.io/tx/${r.sig}" target="_blank" rel="noopener">${short(r.sig)} ↗</a></td></tr>`; }).join('')}</table></div>`; }

  // ---------------------------------------------------------------- the warehouse
  if (page === 'warehouse') {
    Promise.all([api('warehouse'), catalog().catch(() => null), A.config()]).then(([w, c, cf]) => {
      const ch = $('#wChip'); ch.innerHTML = w.live ? '<i class="d"></i>Live from Solana' : '<i class="d off"></i>Opens with the launchpad';
      const stat = (b, s) => `<div class="card ucell" style="cursor:default"><b>${b}</b><small>${s}</small></div>`;
      if (!w.live && !w.piles.length) { floor(c); } else $('#wStats').innerHTML = stat(w.piles.length, 'things with a pile') + stat(usd(w.piles.reduce((a, p) => a + p.usdIn, 0)), 'put in, all time') + stat(w.live ? num(w.unclaimedSol, 4) + ' SOL' : '—', 'waiting in LaunchLab’s vault') + stat(w.live ? `<a class="ext" href="https://solscan.io/account/${esc(w.wallet)}" target="_blank" rel="noopener" style="font-size:20px">${short(w.wallet)} ↗</a>` : '—', 'the pile wallet');
      $('#wPiles').innerHTML = w.piles.length ? `<div class="cgrid">${w.piles.map(p => { const t = (c && c.by[p.thing]) || p; return `<a class="card ccard" href="/thing?id=${encodeURIComponent(p.thing)}"><i class="ic" data-id="${esc(p.thing)}"></i><div><b>${esc(p.name)}</b><small>${p.coins} coin${p.coins === 1 ? '' : 's'} · ${p.deposits} receipt${p.deposits === 1 ? '' : 's'}</small></div><div class="px"><span>${p.units != null ? qty(p.units) + ' ' + esc(label(t)) : '—'}</span><span class="unit ${p.held ? 'held' : 'counted'}">${p.held ? 'held' : 'counted'}</span></div></a>`; }).join('')}</div>`
        : `<div class="empty"><b>Every shelf is empty.</b>${w.live ? 'The first round stacks the first pile.' : 'ANY isn’t taking launches yet. The tag address that every receipt will point to is ' + `<a class="ext" href="https://solscan.io/account/${esc(cf.tag)}" target="_blank" rel="noopener">${short(cf.tag)} ↗</a>` + '.'}</div>`;
      icons($('#wPiles'), c, Object.fromEntries(w.piles.map(p => [p.thing, p])));
      $('#wLog').innerHTML = w.deposits.length ? table(w.deposits, c) : '<div class="empty"><b>No receipts yet.</b>Every round writes one memo per coin, tagged to one public address.</div>';
    }).catch(e => { $('#wChip').innerHTML = '<i class="d off"></i>Offline'; $('#wPiles').innerHTML = `<div class="empty"><b>The warehouse is offline.</b>${esc(e.message)}. <a href="" style="text-decoration:underline">Try again ↻</a></div>`; }); }

  function floor(c) { const el = $('#wStats'); el.style.cssText = 'display:block'; A.floor(el, c); }

  // ---------------------------------------------------------------- the brand kit: colors to copy, every drawn object to save
  if (page === 'brand') {
    const COL = [['Ground', '#0f1311'], ['Card', '#161c19'], ['Ink', '#f2f1ec'], ['Sage', '#a9bfae'], ['Sage deep', '#8fa595'], ['Gold', '#e3c06a'], ['Gold deep', '#a8862f'], ['Up', '#5fd38d']];
    $('#sw').innerHTML = COL.map(([n, h]) => `<button type="button" data-h="${h}"><i style="background:${h}"></i><span><b>${n}</b>${h}</span></button>`).join('');
    $('#sw').onclick = e => { const b = e.target.closest('button'); if (b) navigator.clipboard.writeText(b.dataset.h).then(() => toast(b.dataset.h + ' copied')); };
    const NAMES = { gold: 'Gold bar', egg: 'Egg', milk: 'Milk', bread: 'Bread', coffee: 'Coffee', rice: 'Rice', banana: 'Banana', beef: 'Beef', chicken: 'Chicken', sugar: 'Sugar', tomato: 'Tomato', orange: 'Orange', potato: 'Potato', cheese: 'Cheese', bacon: 'Bacon', gas: 'Gas pump', bolt: 'Power', satellite: 'Satellite', house: 'House', chart: 'Stock', barrel: 'Barrel', gem: 'Gem', coin: 'Coin', btc: 'Bitcoin', note: 'Banknote', box: 'The box' };
    const objs = $('#objs'); for (const k of ANYI.keys) { const a = document.createElement('a'); a.href = '#'; a.title = 'Save ' + (NAMES[k] || k) + ' as PNG'; a.append(ANYI.canvas(k, 64, k === 'coin' ? { color: '#e3c06a' } : {})); a.insertAdjacentHTML('beforeend', `<small>${esc(NAMES[k] || k)}</small>`);
      a.onclick = e => { e.preventDefault(); const c = document.createElement('canvas'); c.width = c.height = 512; ANYI.draw(c.getContext('2d'), k, 256, 256, 440, k === 'coin' ? { color: '#e3c06a' } : {}); const l = document.createElement('a'); l.download = 'any-' + k + '.png'; l.href = c.toDataURL('image/png'); l.click(); toast('Saved any-' + k + '.png'); };
      objs.append(a); }
    $('#bioCp').onclick = () => navigator.clipboard.writeText($('#bio').textContent).then(() => toast('Bio copied')); }

  // ---------------------------------------------------------------- 404: an empty box, a coin peeking in
  if (page === 'e404') { const cv = $('#eCv'); loop(cv, T => { const [x, w, h] = fit(cv); x.clearRect(0, 0, w, h); const t = T / 1000, k = .866, S = 2.2, ox = w / 2, oy = h * .38, B = 40, H = 34;
    const P = (a, b, c) => [ox + (a - b) * k * S, oy + (a + b) * .5 * S - c * S]; x.strokeStyle = '#f2f1ec'; x.lineWidth = 1.6; x.lineJoin = 'round';
    const poly = (pts, f) => { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); x.fillStyle = f; x.fill(); x.stroke(); };
    poly([P(0, 0, H), P(B, 0, H), P(B, B, H), P(0, B, H)], '#070908');
    const bob = Math.sin(t * 2) * 4; ANYI.draw(x, 'coin', P(B / 2, B / 2, H)[0] + 60, P(B / 2, B / 2, H)[1] - 30 + bob, 40, { color: '#e3c06a', rot: Math.sin(t) * .3 });
    poly([P(0, B, H), P(B, B, H), P(B, B, 0), P(0, B, 0)], '#0f1311'); poly([P(B, B, H), P(B, 0, H), P(B, 0, 0), P(B, B, 0)], '#0f1311');
    const L = P(B / 2, B, H / 2); x.save(); x.translate(L[0], L[1]); x.transform(1, .577, 0, 1, 0, 0); x.font = '600 11px JB'; x.fillStyle = '#a9bfae'; x.textAlign = 'center'; x.fillText('0 THINGS', 0, 4); x.restore(); }); }
})();
