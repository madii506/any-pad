// ANY shared: helpers, the nav, the wallet, the catalog and its search. Every number on the site comes from /api/any (chain + live prices).
window.A = (() => {
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const short = a => a ? a.slice(0, 4) + '…' + a.slice(-4) : '';
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  async function api(a, q = '', body) {
    const r = await fetch('/api/any?a=' + a + q, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {});
    const j = await r.json().catch(() => ({ error: 'bad response' })); if (!r.ok || j.error) throw new Error(j.error || 'request failed'); return j;
  }
  const usd = (x, d) => x == null || !isFinite(x) ? '—' : '$' + (+x).toLocaleString('en-US', { minimumFractionDigits: d ?? 2, maximumFractionDigits: d ?? 2 });
  const big = x => x == null || !isFinite(x) ? '—' : x >= 1e9 ? '$' + (x / 1e9).toFixed(2) + 'B' : x >= 1e6 ? '$' + (x / 1e6).toFixed(2) + 'M' : x >= 1e4 ? '$' + (x / 1e3).toFixed(1) + 'K' : usd(x, x >= 1000 ? 0 : 2);
  const num = (x, d = 2) => x == null || !isFinite(x) ? '—' : (+x).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: d });
  // a quantity of anything, with the decimals people expect
  const qty = x => x == null || !isFinite(x) ? '—' : x >= 1e6 ? num(x, 0) : x >= 1000 ? num(x, 0) : x >= 10 ? num(x, 1) : x >= 1 ? num(x, 2) : x >= .01 ? num(x, 3) : x > 0 ? (+x).toPrecision(2) : '0';
  const px = p => p == null || !isFinite(p) ? '—' : p >= 1000 ? usd(p, 0) : p >= 1 ? usd(p, 2) : p >= .01 ? '$' + p.toFixed(4) : '$' + (+p).toPrecision(3);
  const label = t => t.label || (t.cat === 'stocks' ? 'shares' : t.unit);
  const per = t => t.cat === 'money' ? t.unit : t.cat === 'stocks' ? 'share' : t.unit;
  const one = t => t.cat === 'stocks' ? `${t.name} share` : ['money', 'crypto', 'memes', 'coins'].includes(t.cat) ? (t.held && t.cat !== 'money' ? t.held.symbol : t.unit) : String(label(t)).replace(/^(half )?(barrels|gallons|pints|liters|therms|bags|hours|years) /, (m, h, w) => (h || '') + w.slice(0, -1) + ' ').replace(/^median US houses$/, 'median US house');
  const ago = t => { if (!t) return '—'; const s = Math.max(1, Math.round(Date.now() / 1000 - t)); return s < 60 ? s + 's ago' : s < 3600 ? Math.round(s / 60) + 'm ago' : s < 86400 ? Math.round(s / 3600) + 'h ago' : Math.round(s / 86400) + 'd ago'; };
  const toast = m => { let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.append(t); } t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600); };
  const CATS = { money: 'Money', everyday: 'Everyday', energy: 'Energy', metals: 'Metals', farm: 'Farm', life: 'Life', stocks: 'Stocks', crypto: 'Crypto', memes: 'Memecoins', coins: 'Any token' };

  // the catalog: everything ANY can pair to, priced live; one copy per page, refreshed every minute
  let catP = null, catLast = null; const csubs = [];
  // if the server couldn't reach Jupiter this minute, the browser asks it directly for whatever is missing (never more than 3 seconds)
  const WSOLM = 'So11111111111111111111111111111111111111112';
  async function fillJup(c) {
    const miss = c.things.filter(t => t.price == null && t.mint && !t.thin), ids = [...new Set(miss.map(t => t.mint))]; if (c.sol && c.sol.price == null) ids.push(WSOLM); if (!ids.length) return;
    const got = {}; await Promise.all(Array.from({ length: Math.ceil(ids.length / 50) }, (_, i) => fetch('https://lite-api.jup.ag/price/v3?ids=' + ids.slice(i * 50, i * 50 + 50).join(',')).then(r => r.ok ? r.json() : {}).then(j => Object.assign(got, j)).catch(() => { })));
    for (const t of miss) { const g = got[t.mint]; if (!g || g.usdPrice == null) continue; let p = +g.usdPrice;
      if (t.xs) { if (g.stockData && g.stockData.price != null) p = +g.stockData.price; else if ((g.liquidity || 0) < 5000) { t.thin = true; continue; } }
      t.price = p * (t.per || 1); if (g.priceChange24h != null && !(t.xs && (g.liquidity || 0) < 5000)) t.change = +g.priceChange24h; }
    if (c.sol && c.sol.price == null && got[WSOLM]) c.sol = { price: +got[WSOLM].usdPrice, change: got[WSOLM].priceChange24h ?? null };
  }
  const catalog = () => catP || (catP = api('catalog').then(c => Promise.race([fillJup(c).catch(() => { }), sleep(3000)]).then(() => c)).then(c => { c.by = Object.fromEntries(c.things.map(t => [t.id, t])); catLast = c; csubs.forEach(f => f(c)); return c; }));
  const onCatalog = f => { csubs.push(f); if (catLast) f(catLast); else catalog().catch(() => f(null)); };
  setInterval(() => { if (document.hidden) return; catP = null; catalog().catch(() => { }); }, 60000);
  let cfgP = null; const config = () => cfgP || (cfgP = api('config').catch(() => ({ pad: null, mint: null })));
  config().then(c => { const x = document.getElementById('xlink'); if (x) { if (c.x) x.href = c.x; else x.remove(); } });

  // search: score a thing against what someone typed
  const ALIAS = { oil: 'wti', crude: 'wti', 'natural gas': 'natgas', 'nat gas': 'natgas', lng: 'lng', home: 'house', mortgage: 'house', salary: 'work', wage: 'work', wages: 'work', hour: 'work', income: 'income', steak: 'sirloin', pork: 'porkchops', juice: 'oj', chocolate: 'cocoa', cacao: 'cocoa', strawberry: 'strawberries', lemon: 'lemons', cookie: 'cookies', pasta: 'pasta', noodles: 'pasta', silver: 'silver', uranium: 'uranium', beans: 'beans', crisps: 'chips', fish: 'salmon', prawn: 'shrimp', yen: 'jpy', euro: 'eur', dollar: 'usd', pound: 'gbp', franc: 'chf', bitcoin: 'btc', ethereum: 'eth', ether: 'eth', petrol: 'gas', gasoline: 'gas', power: 'power', electricity: 'power', egg: 'eggs', banana: 'bananas', tomato: 'tomatoes', potato: 'potatoes', orange: 'oranges', sp500: 'spy', 's&p': 'spy', nasdaq: 'qqq', google: 'googl', facebook: 'meta', microstrategy: 'mstr', saylor: 'mstr', 'dog wif hat': 'wif' };
  const MINT = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
  function find(c, q, lim = 10) {
    q = q.trim().toLowerCase(); if (!q) return [];
    const al = ALIAS[q], score = t => { const nm = t.name.toLowerCase(), id = t.id, u = String(t.unit).toLowerCase();
      if (al && id === al) return 120; if (id === q || u === q) return 100; if (nm === q) return 95; if (nm.startsWith(q)) return 80; if (u.startsWith(q) || id.startsWith(q)) return 70;
      if (nm.split(/[\s-]+/).some(w => w.startsWith(q))) return 60; if (nm.includes(q)) return 40; if (t.label && t.label.toLowerCase().includes(q)) return 30; if ((CATS[t.cat] || '').toLowerCase().startsWith(q)) return 15; return 0; };
    return c.things.map(t => [t, score(t)]).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1] || (a[0].cat === 'money') - (b[0].cat === 'money') || a[0].name.localeCompare(b[0].name)).slice(0, lim).map(([t]) => t);
  }
  // a search box: type anything, pick it; a pasted mint resolves any token on Solana through Jupiter
  function pairBox(root, onPick, opt = {}) {
    const inp = $('input', root), drop = $('.drop', root); let k = 0, rows = [], tmo = null;
    const icon = (t, s = 34) => { const e = ANYI.el(t, s); return e.outerHTML; };
    const open = html => { drop.innerHTML = html; drop.classList.toggle('open', !!html); };
    async function draw() { const q = inp.value.trim(); if (!q) { open(''); return; }
      if (MINT.test(q)) { open('<div class="hint">Looking up that token on Jupiter…</div>'); clearTimeout(tmo); tmo = setTimeout(async () => { try { const r = await api('resolve', '&q=' + encodeURIComponent(q)); rows = [r.thing];
          open(`<div class="hint">Any token on Solana</div><a href="#" data-i="0" class="on"><span>${icon(r.thing)}</span><span><b>${esc(r.thing.name)} · $${esc(r.thing.unit)}</b><small>${r.ok === false ? esc(r.why) : 'Every trade buys it for real'}</small></span><span class="pr">${px(r.thing.price)}</span><span class="unit held">held</span></a>`); }
        catch (e) { rows = []; open(`<div class="hint">${esc(e.message)}</div>`); } }, 250); return; }
      const c = await catalog(); rows = find(c, q, opt.limit || 8); k = 0;
      open(rows.length ? rows.map((t, i) => `<a href="#" data-i="${i}" class="${i === 0 ? 'on' : ''}"><span>${icon(t)}</span><span><b>${esc(t.name)}</b><small>${esc(CATS[t.cat] || t.cat)} · counted in ${esc(label(t))}</small></span><span class="pr">${px(t.price)}<br><small>per ${esc(per(t))}</small></span><span class="unit ${t.held ? 'held' : 'counted'}">${t.held ? 'held' : 'counted'}</span></a>`).join('')
        : `<div class="hint">Nothing called “${esc(q)}” yet. Try gold, eggs, the yen, Tesla, or paste any Solana token’s mint.</div>`); }
    inp.addEventListener('input', draw); inp.addEventListener('focus', draw);
    inp.addEventListener('keydown', e => { const as = $$('a', drop); if (e.key === 'Escape') { open(''); return; } if (!as.length) { if (e.key === 'Enter' && !opt.noEnter) { e.preventDefault(); location.href = '/launch?q=' + encodeURIComponent(inp.value.trim()); } return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); k = (k + (e.key === 'ArrowDown' ? 1 : -1) + as.length) % as.length; as.forEach((a, j) => a.classList.toggle('on', j === k)); as[k].scrollIntoView({ block: 'nearest' }); }
      if (e.key === 'Enter') { e.preventDefault(); const t = rows[+as[k].dataset.i]; if (t) { open(''); onPick(t); } } });
    drop.addEventListener('mousedown', e => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); const t = rows[+a.dataset.i]; if (t) { open(''); onPick(t); } });
    document.addEventListener('click', e => { if (!root.contains(e.target)) open(''); });
    return { draw, set: v => { inp.value = v; draw(); inp.focus(); } };
  }
  const goPair = t => { location.href = '/launch?thing=' + encodeURIComponent(t.id); };

  // nav: solid once you scroll, the page you're on, the phone menu
  const nav = $('.nav'); if (nav) addEventListener('scroll', () => nav.classList.toggle('solid', scrollY > 8), { passive: true });
  $$('.links a').forEach(a => { const p = a.getAttribute('href'); if (p.includes('#') || /^https?:/.test(p)) return; if (p === location.pathname || (p !== '/' && location.pathname.startsWith(p))) a.classList.add('on'); });
  const mb = $('.menu'); if (mb) mb.onclick = () => { const o = $('.links').classList.toggle('open'); mb.classList.toggle('x', o); mb.setAttribute('aria-expanded', o); };
  $$('.links a').forEach(a => a.addEventListener('click', () => $('.links').classList.remove('open')));

  // the nav's "1 SOL =" chip: what one SOL buys right now, a different thing every few seconds
  const sx = $('#solx'); if (sx) { const ROT = ['eggs', 'gold', 'tsla', 'coffee', 'jpy', 'bonk', 'gas', 'nvda', 'bananas', 'eur', 'btc', 'bacon']; let i = 0;
    const show = c => { if (!c || !c.sol.price) return; const t = c.by[ROT[i % ROT.length]]; i++; if (!t || !t.price) return; const sp = $('span', sx), txt = `${qty(c.sol.price / t.price)} ${label(t)}`;
      if (RM) { sp.textContent = txt; return; } sp.classList.add('out'); setTimeout(() => { sp.textContent = txt; sp.classList.remove('out'); sp.classList.add('in'); void sp.offsetWidth; sp.classList.remove('in'); }, 300); };
    onCatalog(c => { if (c && !sx.dataset.on) { sx.dataset.on = 1; show(c); setInterval(() => { if (!document.hidden && catLast) show(catLast); }, 3600); } }); }

  // ⌘K / Ctrl K / "/": search everything ANY pairs to, and every page
  const PAGES = [['Pair it to anything', '/#pair'], ['What one SOL buys', '/#units'], ['Catalog', '/catalog'], ['Warehouse', '/warehouse'], ['Coins', '/coins'], ['Launch a coin', '/launch'], ['Docs', '/docs'], ['Brand kit', '/brand']];
  let pal = null; const closePal = () => { if (pal) pal.classList.remove('open'); };
  function openPal() {
    if (!pal) { pal = document.createElement('div'); pal.className = 'pal';
      pal.innerHTML = '<div class="palb" role="dialog" aria-label="Search"><div class="pali"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input placeholder="Pair it to… gold, eggs, the yen, Tesla, BONK" autocomplete="off" spellcheck="false"><kbd>esc</kbd></div><div class="palr"></div></div>';
      document.body.append(pal); const inp = $('input', pal), res = $('.palr', pal); let k = 0;
      const draw = () => { const q = inp.value.trim(); catalog().then(c => {
        const list = q ? find(c, q, 12) : ['eggs', 'gold', 'jpy', 'tsla', 'bonk', 'coffee'].map(id => c.by[id]).filter(Boolean);
        const th = list.map(t => `<a href="/thing?id=${t.id}"><span>${ANYI.el(t, 30).outerHTML}</span><span><b>${esc(t.name)}</b><small>${esc(CATS[t.cat])} · ${esc(label(t))}</small></span><em>${px(t.price)}</em></a>`);
        const pg = PAGES.filter(([n]) => !q || n.toLowerCase().includes(q.toLowerCase())).map(([n, h]) => `<a href="${h}"><span style="color:var(--gold);text-align:center">↗</span><span><b>${esc(n)}</b><small>Page</small></span><em></em></a>`);
        k = 0; res.innerHTML = [...th, ...pg].join('') || '<div class="paln">Nothing matches that.</div>'; const f = $('a', res); if (f) f.classList.add('on'); }).catch(() => { res.innerHTML = '<div class="paln">The catalog is loading…</div>'; }); };
      inp.addEventListener('input', draw);
      inp.addEventListener('keydown', e => { const as = $$('a', res); if (!as.length) return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); k = (k + (e.key === 'ArrowDown' ? 1 : -1) + as.length) % as.length; as.forEach((a, j) => a.classList.toggle('on', j === k)); as[k].scrollIntoView({ block: 'nearest' }); }
        if (e.key === 'Enter') { e.preventDefault(); location.href = as[k].getAttribute('href'); closePal(); } });
      pal.addEventListener('click', e => { if (e.target === pal) closePal(); else if (e.target.closest('a')) closePal(); });
      draw(); }
    pal.classList.add('open'); const i = $('input', pal); i.value = ''; i.dispatchEvent(new Event('input')); setTimeout(() => i.focus(), 30); }
  addEventListener('keydown', e => { if ((e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || ''))) { e.preventDefault(); openPal(); } if (e.key === 'Escape') closePal(); });
  const sb = $('#srch'); if (sb) sb.onclick = openPal;

  // headings rise in word by word; blocks rise in as you reach them
  const words = h => { const walk = n => [...n.childNodes].forEach(c => { if (c.nodeType === 3) { const parts = c.textContent.split(/(\s+)/); const f = document.createDocumentFragment();
      parts.forEach(t => { if (!t) return; if (/^\s+$/.test(t)) f.append(t); else { const w = document.createElement('span'); w.className = 'w'; const i = document.createElement('i'); i.textContent = t; w.append(i); f.append(w); } }); c.replaceWith(f); }
    else if (c.nodeType === 1 && !c.classList.contains('w')) walk(c); }); walk(h); $$('.w > i', h).forEach((i, k) => i.style.setProperty('--wi', k)); };
  const hio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('wv'); hio.unobserve(e.target); } }), { threshold: .3 });
  if (!RM) $$('.sec h2, .close h2, .ph h1').forEach(h => { words(h); h.classList.add('wh'); hio.observe(h); });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } }), { threshold: .12 });
  // while the intro plays, blocks wait for it, so the page rises in as it hands off
  const intro = () => window.ANY_INTRO && !window.ANY_INTRO_DONE, afterIntro = f => intro() ? addEventListener('any:intro', f, { once: true }) : f();
  const reveal = root => afterIntro(() => $$('.rv', root || document).forEach(el => io.observe(el))); reveal();
  if (!RM) { const ko = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('kon'); ko.unobserve(e.target); } }), { threshold: .9 }); $$('.kick').forEach(k => ko.observe(k)); }
  afterIntro(() => setTimeout(() => $$('.rv').forEach(el => { const r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) el.classList.add('vis'); }), 2600));   // backstop
  // a canvas loop that only runs while its canvas is on screen and the tab is visible
  const loop = (cv, fn) => { let on = false, raf = 0, last = 0; const step = T => { raf = 0; if (!on || document.hidden) return; if (document.documentElement.classList.contains('intro-on')) { last = 0; raf = requestAnimationFrame(step); return; }   // the intro gets the whole frame
      fn(T, Math.min(.05, last ? (T - last) / 1000 : .016)); last = T; raf = requestAnimationFrame(step); };
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) { last = 0; raf = requestAnimationFrame(step); } }, { rootMargin: '80px' }).observe(cv);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && on && !raf) { last = 0; raf = requestAnimationFrame(step); } }); };
  const fit = (cv, max = 2) => { const d = Math.min(max, devicePixelRatio || 1), r = cv.getBoundingClientRect(), w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height)); if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } const x = cv.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); return [x, w, h]; };

  // the wallet: Phantom, Solflare or Backpack; transactions are built by the API and signed here
  const WL = { pk: null, p: null, name: '' };
  const providers = () => [['Phantom', window.phantom && window.phantom.solana], ['Solflare', window.solflare && window.solflare.isSolflare && window.solflare], ['Backpack', window.backpack]].filter(([, p]) => p);
  const paint = () => $$('[data-connect]').forEach(b => { b.textContent = WL.pk ? short(WL.pk) : 'Connect'; });
  async function connect() {
    if (WL.pk) return WL.pk; const ps = providers(); if (!ps.length) { toast('No Solana wallet found. Open ANY in Phantom, Solflare or Backpack.'); throw new Error('no wallet'); }
    const [name, p] = ps[0]; const r = await p.connect(); WL.pk = ((r && r.publicKey) || p.publicKey).toString(); WL.p = p; WL.name = name; paint(); dispatchEvent(new Event('any:wallet')); return WL.pk;
  }
  $$('[data-connect]').forEach(b => b.addEventListener('click', () => connect().catch(() => { })));
  const ps = providers(); if (ps.length && ps[0][1].connect) ps[0][1].connect({ onlyIfTrusted: true }).then(r => { if (r && r.publicKey) { WL.pk = r.publicKey.toString(); WL.p = ps[0][1]; WL.name = ps[0][0]; paint(); dispatchEvent(new Event('any:wallet')); } }).catch(() => { });
  const b64 = u => { let s = ''; u.forEach(c => s += String.fromCharCode(c)); return btoa(s); }, unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function signSend(list, st = () => { }, versioned) {
    const S = window.solanaWeb3; if (!S) throw new Error('the signer did not load');
    const txs = list.map(t => versioned ? S.VersionedTransaction.deserialize(unb64(t)) : S.Transaction.from(unb64(t)));
    st('check your wallet…'); const signed = WL.p.signAllTransactions ? await WL.p.signAllTransactions(txs) : [await WL.p.signTransaction(txs[0])];
    st('sending…'); return api('send', '', { txs: signed.map(t => b64(t.serialize())) });
  }
  // the background is alive on every page. Four layers, all crisp, no glow:
  //  · a faint dot field that slides with the scroll, bulges round the pointer and ripples (from a click, and now and then on its own)
  //  · the 1% dripping: short gold trails falling down the dot columns, faster while you scroll
  //  · little marks that keep re-rolling where they stand
  //  · real things drifting up at three depths, sliding with the scroll at their own pace and shying from the pointer
  // About 25 frames a second, paused while hidden or while the home intro plays, and off with reduced motion.
  if (!RM) { const cv = document.createElement('canvas'); cv.id = 'bgfx'; cv.setAttribute('aria-hidden', 'true'); document.body.prepend(cv);
    const bd = document.body, page = bd.dataset.page || (bd.classList.contains('home') ? 'home' : 'page'), calm = page === 'docs' || page === 'console' ? .5 : 1, small = innerWidth < 700;
    const KEYS = ['gold', 'egg', 'coffee', 'chart', 'banana', 'bread', 'milk', 'gas', 'cheese', 'tomato', 'bolt'], R = ANYI.REAL, G = small ? 26 : 30, MK = '✱+×·÷%$#'; ANYI.warm();
    const things = Array.from({ length: Math.round((small ? 12 : 24) * calm) }, (_, i) => { const z = [.35, .65, 1][i % 3];
      return { k: KEYS[(Math.random() * KEYS.length) | 0], t: i % 2 ? R[(Math.random() * R.length) | 0] : null, x: Math.random(), y: Math.random(), z, v: (.012 + Math.random() * .014) * (.55 + z), s: (15 + Math.random() * 12) * (.6 + z * .75), r: Math.random() * 6, vr: (Math.random() - .5) * .35, a: (.05 + .08 * z) * (calm < 1 ? .7 : 1), ph: Math.random() * 6, ox: 0, oy: 0 }; });
    let drips = [], marks = [], waves = [], px = -1e4, py = -1e4, lastY = scrollY, sv = 0, last = 0, tWave = 2 + Math.random() * 3, tDrip = 0, tMark = 0, clock = 0;
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.pointerType === 'pen') { px = e.clientX; py = e.clientY; } }, { passive: true });
    addEventListener('pointerout', e => { if (!e.relatedTarget) px = py = -1e4; });
    addEventListener('pointerdown', e => { waves.push({ x: e.clientX, y: e.clientY, age: 0, k: 1 }); if (waves.length > 5) waves.shift(); }, { passive: true });
    const step = T => { requestAnimationFrame(step); if (document.hidden || T - last < 40 || document.documentElement.classList.contains('intro-on')) return; const dt = Math.min(.1, (T - (last || T)) / 1000); last = T; clock += dt;
      const d = Math.min(1.25, devicePixelRatio || 1), w = innerWidth, h = innerHeight; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
      const x = cv.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
      const dy = scrollY - lastY; lastY = scrollY; sv += (Math.max(-4000, Math.min(4000, dy / Math.max(dt, .016))) - sv) * .25; const fast = Math.min(1, Math.abs(sv) / 1800);
      // now and then a ripple starts somewhere on its own
      if ((tWave -= dt) <= 0) { tWave = (small ? 3 : 4.5) + Math.random() * 4; waves.push({ x: Math.random() * w, y: Math.random() * h, age: 0, k: .7 }); }
      waves = waves.filter(v => (v.age += dt) < 2.4);
      // ---- the dot field: slides with the scroll at a fraction of its speed, so it reads as far behind the page
      const oy = -((scrollY * .18) % G), cols = Math.ceil(w / G) + 1, rows = Math.ceil(h / G) + 2, pr = 170;
      const hot = []; x.globalAlpha = .08 * calm; x.fillStyle = '#a9bfae';
      for (let j = 0; j < rows; j++) { const y0 = oy + j * G + G / 2;
        for (let i = 0; i < cols; i++) { const x0 = i * G + G / 2; let e = 0, mx = 0, my = 0;
          const ddx = x0 - px, ddy = y0 - py, dd = ddx * ddx + ddy * ddy; if (dd < pr * pr) { const q = Math.sqrt(dd) || 1, f = 1 - q / pr; e += f * f * .55; mx += ddx / q * f * 7; my += ddy / q * f * 7; }
          for (const v of waves) { const vx = x0 - v.x, vy = y0 - v.y, q = Math.sqrt(vx * vx + vy * vy) || 1, ring = v.age * 400, f = 1 - Math.abs(q - ring) / 46; if (f > 0) { const k = f * v.k * (1 - v.age / 2.4); e += k * .5; mx += vx / q * k * 6; my += vy / q * k * 6; } }
          if (e < .006) x.fillRect(x0 - .85, y0 - .85, 1.7, 1.7); else hot.push(x0 + mx, y0 + my, e); } }
      for (let n = 0; n < hot.length; n += 3) { const e = hot[n + 2], s = e > .2 ? 2.2 : 1.6; x.globalAlpha = Math.min(.65, .08 * calm + e); x.fillStyle = e > .12 ? '#e3c06a' : '#a9bfae'; x.fillRect(hot[n] - s / 2, hot[n + 1] - s / 2, s, s); }
      // ---- the 1% dripping down the dot columns: a bright head and a short fading tail, faster and more of them while you scroll
      tDrip -= dt * (1 + fast * 4); if (tDrip <= 0) { tDrip = (small ? .7 : .42) / calm * (.6 + Math.random() * .8); const c = (Math.random() * cols) | 0;
        drips.push({ x: c * G + G / 2, y: -20 - Math.random() * 60, v: 80 + Math.random() * 180, L: 30 + Math.random() * 110, gold: Math.random() < .8, end: Math.random() < .35 ? h * (.3 + Math.random() * .6) : h + 200, a: 1 }); }
      x.lineWidth = 1.2; drips = drips.filter(p => { p.y += (p.v + Math.abs(sv) * .25) * dt; if (p.y > p.end) p.a -= dt * 2.5; if (p.a <= 0 || p.y - p.L > h) return false;
        const col = p.gold ? '227,192,106' : '169,191,174'; for (let k = 0; k < 6; k++) { x.strokeStyle = `rgba(${col},${((1 - k / 6) * .36 * p.a * calm).toFixed(3)})`; x.beginPath(); x.moveTo(p.x, p.y - p.L * k / 6); x.lineTo(p.x, p.y - p.L * (k + 1) / 6); x.stroke(); }
        x.globalAlpha = .78 * p.a * calm; x.fillStyle = p.gold ? '#e3c06a' : '#a9bfae'; x.fillRect(p.x - 1.4, p.y - 1.4, 2.8, 2.8); return true; });
      // ---- marks that keep re-rolling where they stand
      tMark -= dt; if (tMark <= 0 && marks.length < (small ? 6 : 12) * calm) { tMark = .25 + Math.random() * .5; marks.push({ x: ((Math.random() * cols) | 0) * G + G / 2, fy: oy + ((Math.random() * (rows - 2)) | 0) * G + G / 2 + scrollY * .18, age: 0, life: 1.2 + Math.random() * 2, ch: MK[(Math.random() * MK.length) | 0], n: 0, every: 3 + ((Math.random() * 4) | 0), gold: Math.random() < .3 }); }
      x.font = '600 11px JB'; x.textAlign = 'center'; x.textBaseline = 'middle';
      marks = marks.filter(m => { m.age += dt; if (m.age > m.life) return false; if (++m.n % m.every === 0) m.ch = MK[(Math.random() * MK.length) | 0];
        x.globalAlpha = Math.min(1, m.age * 5, (m.life - m.age) * 4) * .3 * calm; x.fillStyle = m.gold ? '#e3c06a' : '#c9d4cc'; x.fillText(m.ch, m.x, m.fy - scrollY * .18); return true; });
      // ---- real things drifting up at three depths; the near ones slide more with the scroll and shy from the pointer
      for (const p of things) { p.y -= p.v * dt + dy / h * (.1 + .3 * p.z); p.r += p.vr * dt; p.x += Math.sin(clock * .35 + p.ph) * .012 * dt;
        if (p.y < -.1) { p.y = 1.1; p.x = Math.random(); } else if (p.y > 1.12) { p.y = -.08; p.x = Math.random(); }
        const X = p.x * w, Y = p.y * h, qx = X - px, qy = Y - py, q = Math.hypot(qx, qy); let tx = 0, ty = 0; if (q < 160 && q > 1) { const f = (1 - q / 160) * 46 * p.z; tx = qx / q * f; ty = qy / q * f; }
        p.ox += (tx - p.ox) * Math.min(1, dt * 6); p.oy += (ty - p.oy) * Math.min(1, dt * 6);
        x.globalAlpha = p.a; if (p.t && p.t.logo) ANYI.drawT(x, p.t, X + p.ox, Y + p.oy, p.s, { rot: p.r * .2 }); else ANYI.draw(x, p.k, X + p.ox, Y + p.oy, p.s, { rot: p.r }); }
      x.globalAlpha = 1; };
    requestAnimationFrame(step); }
  // a thin bar under the nav for how far down a long page you are
  if (document.body.dataset.page === 'docs') { const b = document.createElement('div'); b.className = 'readbar'; document.body.append(b); const f = () => { const m = document.documentElement.scrollHeight - innerHeight; b.style.transform = `scaleX(${m > 0 ? Math.min(1, scrollY / m) : 0})`; }; addEventListener('scroll', f, { passive: true }); f(); }
  // numbers that roll: when a value changes, each changed digit slides in (from below when it went up, from above when it went down)
  function roll(el, text, dir = 0) { if (!el) return; text = String(text); const old = el.dataset.rt != null ? el.dataset.rt : el.textContent; el.dataset.rt = text;
    if (RM || old === text || !old || old === '—' || old === '…') { el.textContent = text; return; }
    const n = Math.max(old.length, text.length), o = old.padStart(n, ' '), t = text.padStart(n, ' '); el.textContent = '';
    for (let i = 0; i < n; i++) { const c = t[i]; if (c === ' ' && o[i] === ' ') continue; const s = document.createElement('span'); s.className = 'rl'; s.textContent = c === ' ' ? '' : c; el.append(s);
      if (c !== o[i]) s.animate([{ transform: `translateY(${dir < 0 ? -.6 : .6}em)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 340 + i * 22, easing: 'cubic-bezier(.2,.9,.3,1.2)' }); }
    clearTimeout(el._rl); el._rl = setTimeout(() => { if (el.dataset.rt === text) el.textContent = text; }, 1000); }
  // a list that glides: re-render it, and every item that was already on screen slides from where it was; new ones rise in
  function flipList(box, mutate, sel = ':scope > [data-k]') { if (RM || !box) { mutate(); return; } const before = new Map();
    const key = el => el.dataset.k || el.dataset.id; for (const el of box.querySelectorAll(sel)) { const r = el.getBoundingClientRect(); if (r.bottom > -100 && r.top < innerHeight + 100) before.set(key(el), r); }
    mutate(); let i = 0;
    for (const el of box.querySelectorAll(sel)) { const r = el.getBoundingClientRect(); if (r.top > innerHeight + 100 || r.bottom < -100) continue; const b = before.get(key(el));
      if (b) { const dx = b.left - r.left, dy = b.top - r.top; if (Math.abs(dx) + Math.abs(dy) > 1) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
      else el.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: Math.min(i++ * 16, 420), easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }); } }
  // a number that counts up to its value once, the first time it is shown (fmt turns the running value into text)
  function countTo(el, to, fmt, ms = 900) { if (!el) return; if (RM || to == null || !isFinite(to)) { el.textContent = fmt(to); return; } const t0 = performance.now();
    const go = T => { const u = Math.min(1, (T - t0) / ms), e = 1 - Math.pow(1 - u, 4); el.textContent = fmt(to * e); if (u < 1) requestAnimationFrame(go); else el.textContent = fmt(to); }; requestAnimationFrame(go); }
  // the app pages come in as you scroll: cards, notes and rows rise into place in a quick stagger (never on the home page, which has its own)
  if (!RM && !document.body.classList.contains('home') && 'IntersectionObserver' in window) {
    const SEL = 'main .ph > *, main .card:not(.ccard), main .gk > div, main .tli, main section > h2, main .docs h2';
    const io = new IntersectionObserver(es => { let i = 0; for (const e of es) { if (!e.isIntersecting) continue; io.unobserve(e.target); const el = e.target; el.classList.remove('ri');
      el.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: Math.min(i++ * 55, 330), easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }); } }, { rootMargin: '0px 0px -4% 0px' });
    // anything already on screen when it is first seen stays put; only what is still below the fold waits to rise
    const watch = () => document.querySelectorAll(SEL).forEach(el => { if (el.dataset.rise) return; el.dataset.rise = 1; const r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0 && performance.now() > 1200) return; el.classList.add('ri'); io.observe(el); });
    addEventListener('DOMContentLoaded', watch); setTimeout(watch, 400); setTimeout(watch, 1500); }
  // a burst of the thing's icons over the page: the moment a coin is launched
  function burst(t) { if (RM) return; const cv = document.createElement('canvas'); cv.id = 'burst'; document.body.append(cv); const d = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight;
    cv.width = w * d; cv.height = h * d; const x = cv.getContext('2d'); x.scale(d, d); if (t) ANYI.logoImg(t);
    const ps = Array.from({ length: 70 }, () => { const a = -Math.PI / 2 + (Math.random() - .5) * 2.2, v = 500 + Math.random() * 700; return { x: w / 2, y: h * .7, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, vr: (Math.random() - .5) * 10, s: 22 + Math.random() * 26 }; });
    let last = 0, t0 = 0; const step = T => { if (!t0) t0 = T; const dt = last ? Math.min(.04, (T - last) / 1000) : .016; last = T; x.clearRect(0, 0, w, h); const age = (T - t0) / 1000;
      for (const p of ps) { p.vy += 1300 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; x.globalAlpha = Math.max(0, 1 - Math.max(0, age - 1.6) / .8); if (t) ANYI.drawT(x, t, p.x, p.y, p.s, { rot: p.r }); else ANYI.draw(x, 'coin', p.x, p.y, p.s, { color: '#e3c06a', rot: p.r }); }
      if (age < 2.4) requestAnimationFrame(step); else cv.remove(); }; requestAnimationFrame(step); }
  // the warehouse floor before the first round: one open box per shelf, its things taking turns above it. Nothing is in them yet.
  // the warehouse floor before the first round: one open box per shelf, its things taking turns above it. Nothing is in them yet.
  // Click a box (or wait) and it throws a handful of its shelf's real things into the air; they fall back in.
  function floor(el, c) { el.innerHTML = '<div class="card wfloor"><canvas aria-label="One empty box per shelf. Click one to see what it holds."></canvas></div>';
    const cats = ['everyday', 'energy', 'farm', 'metals', 'money', 'stocks', 'crypto', 'memes', 'life'], by = {}; for (const k of cats) by[k] = c ? c.things.filter(t => t.cat === k) : [];
    const cv = $('canvas', el); let parts = [], kicks = {}, geo = null, nextAuto = 3; cv.style.cursor = 'pointer';
    const toss = (i, many) => { if (!geo || !geo.list[i]) return; const k = geo.list[i], items = by[k]; if (!items.length) return; kicks[i] = 1; const { gap, s, cy } = geo, cx = gap * (i + .5), my = cy - s * .25 - s * .3;
      for (let n = 0; n < (many ? 12 : 7); n++) { const a = -Math.PI / 2 + (Math.random() - .5) * 1.5, v = s * (2.9 + Math.random() * 1.6); parts.push({ t: items[(Math.random() * items.length) | 0], x: cx + (Math.random() - .5) * s * .2, y: my, vx: Math.cos(a) * v * .55, vy: Math.sin(a) * v, r: 0, vr: (Math.random() - .5) * 8, z: s * (.26 + Math.random() * .12), my, out: false }); } };
    cv.addEventListener('click', e => { if (!geo) return; const r = cv.getBoundingClientRect(), i = Math.floor((e.clientX - r.left) / geo.gap); toss(Math.max(0, Math.min(geo.list.length - 1, i)), true); nextAuto = performance.now() / 1000 + 6; });
    loop(cv, (T, dt) => { const [x, w, h] = fit(cv); x.clearRect(0, 0, w, h); const n = w < 640 ? 4 : w < 1100 ? 7 : 9, list = cats.slice(0, n), gap = w / n, s = Math.min(gap * .62, 110), t = T / 1000;
      geo = { list, gap, s, cy: h * .56 }; if (!RM && t > nextAuto) { nextAuto = t + 4.5 + Math.random() * 3; toss((Math.random() * n) | 0, false); }
      x.strokeStyle = 'rgba(242,241,236,.12)'; x.lineWidth = 1; x.beginPath(); x.moveTo(24, h * .56 + s * .3); x.lineTo(w - 24, h * .56 + s * .3); x.stroke();
      list.forEach((k, i) => { kicks[i] = Math.max(0, (kicks[i] || 0) - dt * 2.2); const bob = Math.sin((1 - kicks[i]) * Math.PI) * (kicks[i] > 0 ? s * .07 : 0);
        const cx = gap * (i + .5), cy = h * .56 - bob, items = by[k], cur = items.length ? items[Math.floor(t / 2.4 + i * .7) % items.length] : null, ph = (t / 2.4 + i * .7) % 1;
        const P = (a, b, cc) => [cx + (a - b) * .866, cy + (a + b) * .5 - cc - s * .25], W = s * .5, H = s * .38, lid = kicks[i] * s * .09;
        const poly = (pts, f) => { x.beginPath(); pts.forEach((p, j) => j ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); x.fillStyle = f; x.fill(); };
        // the back flaps open up when it throws
        if (lid > .5) { poly([P(0, 0, H), P(0, W, H), P(-lid, W, H + lid * 1.6), P(-lid, 0, H + lid * 1.6)], '#8fa595'); poly([P(0, 0, H), P(W, 0, H), P(W, -lid, H + lid * 1.6), P(0, -lid, H + lid * 1.6)], '#b9cbbd'); }
        poly([P(0, 0, H), P(W, 0, H), P(W, W, H), P(0, W, H)], '#070908');
        const fy = cy - s * .62 + Math.sin(t * 2 + i) * 5, a = ph < .12 ? ph / .12 : ph > .88 ? (1 - ph) / .12 : 1;
        x.globalAlpha = Math.max(0, a) * (1 - Math.min(1, kicks[i] * 2)); if (cur) ANYI.drawT(x, cur, cx, fy, s * .46, { rot: Math.sin(t + i) * .08 }); x.globalAlpha = 1;
        poly([P(0, W, H), P(W, W, H), P(W, W, 0), P(0, W, 0)], '#f2f1ec'); poly([P(W, W, H), P(W, 0, H), P(W, 0, 0), P(W, W, 0)], '#a9bfae');
        x.fillStyle = '#f2f1ec'; x.font = `600 ${Math.max(12, s * .14)}px SG`; x.textAlign = 'center'; x.fillText(CATS[k], cx, h * .56 + s * .62);
        x.fillStyle = '#6c776f'; x.font = `500 ${Math.max(10, s * .1)}px JB`; x.fillText(`${items.length} THING${items.length === 1 ? '' : 'S'}${n > 4 ? ' · NONE IN' : ''}`, cx, h * .56 + s * .62 + Math.max(15, s * .17)); x.textAlign = 'left'; });
      // what was thrown: up, over, and back down into its box
      parts = parts.filter(p => { p.vy += s * 9.5 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; if (p.vy < 0) p.out = true; return !(p.out && p.vy > 0 && p.y > p.my) && p.y < h + 40; });
      for (const p of parts) ANYI.drawT(x, p.t, p.x, p.y, p.z, { rot: p.r * .2 }); }); }
  // a coin's default picture: the real logo in the ANY box for a token or a share (drawn by /api/pic), the picture in /img/p otherwise
  const pic = t => !t ? '/img/p/coins.png' : (t.logo && ['stocks', 'crypto', 'memes', 'coins'].includes(t.cat)) ? '/api/pic?id=' + encodeURIComponent(t.id) : '/img/p/' + (String(t.id).startsWith('m-') ? 'coins' : t.id) + '.png';
  const txLink = sig => `<a href="https://solscan.io/tx/${sig}" target="_blank" rel="noopener">${short(sig)} ↗</a>`;
  return { roll, flipList, countTo, $, $$, esc, short, sleep, RM, floor, burst, pic, one, api, usd, big, num, qty, px, label, per, ago, toast, CATS, catalog, onCatalog, find, pairBox, goPair, config, reveal, loop, fit, connect, signSend, txLink, WL, MINT };
})();
