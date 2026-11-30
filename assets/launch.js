// ANY launch: pick a thing, name the coin, build it on Raydium LaunchLab through /api/any, sign it in the visitor's wallet.
(() => {
  const { $, $$, esc, api, qty, px, label, per, CATS, catalog, pairBox, config, connect, signSend, txLink, WL } = A;
  const Q = new URLSearchParams(location.search);
  const S = { c: null, thing: null, cat: 'all', mode: 'n', pad: null };
  const st = (m, c = '') => { const el = $('#st'); el.className = 'stat ' + c; el.innerHTML = m; };
  const img = () => S.mode === 'u' && /^https:\/\//.test($('#imgUrl').value.trim()) ? $('#imgUrl').value.trim() : null;
  const ORDER = ['all', 'everyday', 'energy', 'farm', 'metals', 'life', 'money', 'stocks', 'crypto', 'memes'];
  const MAJOR = ['usd', 'eur', 'jpy', 'gbp', 'chf', 'cny', 'inr', 'krw', 'brl', 'try', 'mxn', 'ngn', 'cad', 'aud'];

  function fly(t, from) { if (A.RM || !from) return; const to = $('#pvPic'), a = from.getBoundingClientRect(), b = to.getBoundingClientRect(); if (!a.width || !b.width) return; const el = ANYI.el(t, 40); el.className += ' flyer'; el.style.left = a.left + 'px'; el.style.top = a.top + 'px'; document.body.append(el);
    el.animate([{ transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 }, { transform: `translate(${(b.left - a.left) * .55}px,${(b.top - a.top) * .55 - 90}px) scale(1.5) rotate(-14deg)`, opacity: 1, offset: .55 }, { transform: `translate(${b.left - a.left + b.width / 2 - 20}px,${b.top - a.top + b.height / 2 - 20}px) scale(.6) rotate(8deg)`, opacity: .2 }], { duration: 720, easing: 'cubic-bezier(.3,.7,.3,1)' }).onfinish = () => { el.remove(); to.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 360, easing: 'ease-out' }); }; }
  function pickThing(t, from) { fly(t, from); S.thing = t; $$('#pick button').forEach(b => b.classList.toggle('on', b.dataset.id === t.id)); history.replaceState(null, '', '?thing=' + encodeURIComponent(t.id));
    if (!$('#name').value && !$('#ticker').value && t.cat !== 'money') { } preview();
    if (!A.RM) { const pv = $('#pvPic'), card = $('#pvIcon') && $('#pvIcon').closest('.pvpair, .pvp, div');
      if (pv) pv.animate([{ transform: 'scale(1)' }, { transform: 'scale(.9) rotate(-3deg)', offset: .35 }, { transform: 'scale(1.06) rotate(1.5deg)', offset: .7 }, { transform: 'none' }], { duration: 620, delay: from ? 520 : 0, easing: 'ease-out' });
      if (card) card.animate([{ boxShadow: '0 0 0 0 rgba(227,192,106,0)', borderColor: 'rgba(227,192,106,.7)' }, { boxShadow: '0 0 0 0 rgba(227,192,106,0)' }], { duration: 1100, delay: from ? 560 : 0, easing: 'ease-out' }); } }
  function grid() { if (!S.c) return; const list = S.c.things.filter(t => (S.cat === 'all' || t.cat === S.cat) && t.price != null)
      .sort((a, b) => S.cat === 'money' || S.cat === 'all' ? (rank(a) - rank(b)) || a.name.localeCompare(b.name) : a.name.localeCompare(b.name)).slice(0, S.cat === 'all' ? 60 : 200);
    if (S.thing && !list.find(t => t.id === S.thing.id)) list.unshift(S.thing);
    A.flipList($('#pick'), () => { $('#pick').innerHTML = ''; for (const t of list) { const b = document.createElement('button'); b.type = 'button'; b.dataset.id = t.id; if (S.thing && S.thing.id === t.id) b.className = 'on'; b.append(ANYI.el(t, 34)); b.insertAdjacentHTML('beforeend', `<span><b>${esc(t.name)}</b><small>${esc(t.held ? 'held · ' + t.held.symbol : 'counted · ' + per(t))}</small></span>`); b.onclick = () => pickThing(t, b.querySelector('.ti')); $('#pick').append(b); } }, ':scope > [data-id]'); }
  const rank = t => { const i = MAJOR.indexOf(t.id); return t.cat === 'money' ? (i < 0 ? 50 : i) : ({ everyday: 0, energy: 1, farm: 2, metals: 3, life: 4, stocks: 5, crypto: 6, memes: 7, coins: 8 })[t.cat] - 10; };

  function preview() {
    const name = $('#name').value.trim(), t = $('#ticker').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    $('#nCnt').textContent = name.length + '/32'; $('#tCnt').textContent = t.length + '/10';
    $('#pvTick').textContent = '$' + (t || 'TOKEN'); $('#pvName').textContent = name || 'My coin';
    const th = S.thing, u = img(), pic = $('#pvPic'); pic.innerHTML = '';
    if (u) { const i = new Image(); i.src = u; i.alt = ''; i.onerror = () => { pic.textContent = '?'; }; pic.append(i); } else if (th) { const i = new Image(); i.alt = ''; i.src = A.pic(th); pic.append(i); } else pic.append(ANYI.canvas('box', 60));
    $('#pvIcon').innerHTML = ''; if (th) $('#pvIcon').append(ANYI.el(th, 44));
    $('#pvThing').textContent = th ? th.name : 'Pick something';
    $('#pvHow').innerHTML = th ? (th.held ? `<span class="held">Held for real</span> as ${esc(th.held.symbol)} · ${px(th.price)} per ${esc(per(th))}` : `<span class="counted">Counted</span> in ${esc(label(th))} · ${px(th.price)} per ${esc(per(th))}`) : 'Search, pick from the shelf, or paste a mint';
    const b = Math.max(0, +$('#buy').value || 0); A.roll($('#cBuy'), b ? A.num(b, 3) + ' SOL' : '—'); A.roll($('#cTot'), '~' + A.num(0.02 + b, 3) + ' SOL');
    const sol = S.c && S.c.sol.price; $('#cUnitN').textContent = th ? label(th) : 'the thing';
    A.roll($('#cUnit'), th && sol && th.price ? (b ? qty(b * sol / th.price) : '1 SOL = ' + qty(sol / th.price)) : '—');
    button();
  }
  function button() { const b = $('#go');
    if (!S.pad) { b.disabled = true; b.textContent = 'Launches open soon'; return; }
    if (!S.thing) { b.disabled = true; b.textContent = 'Pick something to pair it to'; return; }
    b.disabled = false; b.textContent = WL.pk ? 'Launch $' + ($('#ticker').value.toUpperCase().replace(/[^A-Z0-9]/g, '') || 'TOKEN') + ' paired to ' + S.thing.name : 'Connect wallet to launch'; }
  addEventListener('any:wallet', button);
  ['#name', '#ticker', '#buy', '#imgUrl'].forEach(s => $(s).addEventListener('input', preview));
  $('#buyQ').onclick = e => { const b = e.target.closest('button'); if (!b) return; $('#buy').value = b.dataset.b === '0' ? '' : b.dataset.b; preview(); };
  $('#imgMode').onclick = e => { const b = e.target.closest('button'); if (!b) return; S.mode = b.dataset.m; $$('#imgMode button').forEach(x => x.classList.toggle('on', x === b));
    $('#imgUrl').style.display = S.mode === 'u' ? '' : 'none'; $('#imgHint').textContent = S.mode === 'u' ? 'An https link to a square image (png, jpg, webp). It goes into the on-chain metadata, so keep it short.' : 'Your coin’s picture is its thing’s card. Or paste a link to your own image.'; preview(); };
  $('#lcat').innerHTML = ORDER.map(c => `<button class="${c === 'all' ? 'on' : ''}" data-c="${c}">${c === 'all' ? 'All' : esc(CATS[c])}</button>`).join('');
  $('#lcat').onclick = e => { const b = e.target.closest('button'); if (!b) return; S.cat = b.dataset.c; $$('#lcat button').forEach(x => x.classList.toggle('on', x === b)); grid(); };
  const box = pairBox($('#lSearch'), t => { pickThing(t); if (!$$('#pick button').find(b => b.dataset.id === t.id)) grid(); $('#lq').value = ''; }, { noEnter: true, limit: 10 });

  $('#go').onclick = async () => {
    try {
      if (!WL.pk) { await connect(); return; }
      const name = $('#name').value.trim(), symbol = $('#ticker').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (!S.thing) throw new Error('pick something to pair it to'); if (name.length < 2) throw new Error('give your coin a name'); if (symbol.length < 2) throw new Error('give your coin a ticker');
      if (S.mode === 'u' && !img()) throw new Error('paste an https image link, or use the thing’s picture');
      st('building the LaunchLab transaction…');
      const r = await api('buildLaunch', '', { wallet: WL.pk, pad: S.pad, name, symbol, thing: S.thing.id, image: img() || 'n', buySol: +$('#buy').value || 0 });
      const s = await signSend(r.txs, m => st(m));
      A.burst(S.thing);
      st(`$${esc(symbol)} is live, paired to ${esc(S.thing.name)}.<br>mint <b>${esc(r.mint)}</b><br>transaction ${txLink(s.sigs[0])} · <a href="/coin?m=${r.mint}">open its page →</a> · <a href="https://raydium.io/launchpad/token/?mint=${r.mint}" target="_blank" rel="noopener">trade on Raydium ↗</a>`, 'ok');
    } catch (e) { if (e.message !== 'no wallet') st(esc(e.message), 'err'); }
  };
  catalog().then(async c => { S.c = c; const id = Q.get('thing');
    if (id && id.startsWith('m-')) { try { const r = await api('resolve', '&q=' + id.slice(2)); if (r.ok !== false) S.thing = r.thing; } catch (e) { } }
    else if (id && c.by[id]) S.thing = c.by[id];
    grid(); preview(); const q = Q.get('q'); if (q && !S.thing) box.set(q);
    const on = $('#pick .on'), pk = $('#pick'); if (on) pk.scrollTop = Math.max(0, on.offsetTop - pk.offsetTop - 8); }).catch(() => { $('#pick').innerHTML = '<div class="empty" style="grid-column:1/-1"><b>The catalog is offline.</b>Couldn’t load prices just now. <a href="" style="text-decoration:underline">Try again ↻</a></div>'; });
  config().then(c => { S.pad = c.pad; const ch = $('#padChip'); ch.innerHTML = c.pad ? '<i class="d"></i>Launchpad open' : '<i class="d off"></i>Launches open soon'; button(); });
  preview();
})();
