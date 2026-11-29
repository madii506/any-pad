// ANY console: open the launchpad, claim the 1%, run a round (split by volume, one Jupiter swap per thing, receipts tagged to ANY).
(() => {
  const { $, esc, api, num, usd, catalog, connect, signSend, txLink, WL } = A;
  const JUP = 'https://lite-api.jup.ag', SOL = 'So11111111111111111111111111111111111111112', USDC = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
  const stat = id => (m, c = '') => { const el = $(id); el.className = 'stat ' + c; el.innerHTML = m; };
  const S = { plan: null };
  const quote = (out, lam) => fetch(`${JUP}/swap/v1/quote?inputMint=${SOL}&outputMint=${out}&amount=${lam}&slippageBps=150`).then(r => r.json()).catch(() => ({}));
  async function refresh() { if (!WL.pk) return; try { const p = await api('pad', '&admin=' + WL.pk);
      $('#padInfo').innerHTML = p.exists ? `launchpad <b style="color:var(--ink)">${esc(p.id)}</b> · ${p.feePct}% to the piles · LP ${p.lp.burn}% burned` : 'no ANY launchpad on this wallet yet';
      $('#vaultInfo').textContent = p.exists ? `${num(p.unclaimedSol, 5)} SOL waiting in LaunchLab’s vault` : ''; } catch (e) { $('#padInfo').textContent = e.message; } }
  addEventListener('any:wallet', refresh);
  $('#padBtn').onclick = async () => { const st = stat('#padStat'); try { await connect(); st('building the LaunchLab transaction…');
      const r = await api('buildPad', '', { wallet: WL.pk, web: location.origin, img: location.origin + '/fav-512.png' }); const s = await signSend(r.txs, st);
      st(`the ANY launchpad is open: <b>${esc(r.pad)}</b><br>transaction ${txLink(s.sigs[0])}<br>set <b>ANY_PAD=${esc(r.pad)}</b> in Vercel and redeploy, and the launch page opens.`, 'ok'); setTimeout(refresh, 2500); } catch (e) { if (e.message !== 'no wallet') st(esc(e.message), 'err'); } };
  $('#claimBtn').onclick = async () => { const st = stat('#claimStat'); try { await connect(); st('building the claim…'); const r = await api('claim', '', { wallet: WL.pk }); const s = await signSend(r.txs, st); st(`claimed. ${txLink(s.sigs[0])}`, 'ok'); setTimeout(refresh, 2500); } catch (e) { if (e.message !== 'no wallet') st(esc(e.message), 'err'); } };

  // a round: each coin's share = its new volume since its last receipt; each thing's share is swapped once, into the real token or USDC
  $('#planBtn').onclick = async () => { const st = stat('#runStat'); try { await connect(); st('reading coins, receipts and this wallet…');
      const [cat, c, h, w] = await Promise.all([catalog(), api('coins'), api('history'), api('holdings', '&wallet=' + WL.pk)]);
      const lastVol = {}; for (const r of h.rows || []) lastVol[r.mint] = Math.max(lastVol[r.mint] || 0, r.vol);
      const coins = (c.coins || []).map(k => ({ ...k, delta: Math.max(0, (k.volumeUsd || 0) - (lastVol[k.mint] || 0)) })).filter(k => k.delta > 0);
      if (!coins.length) throw new Error('no coin has traded since its last receipt');
      const spend = Math.min(+$('#spend').value || 0, Math.max(0, w.sol - 0.05)); if (spend < 0.005) throw new Error(`enter SOL to stack: this wallet has ${num(w.sol, 4)} SOL and keeps 0.05 for fees`);
      const total = coins.reduce((a, k) => a + k.delta, 0); coins.forEach(k => { k.sol = spend * k.delta / total; });
      const by = {}; for (const k of coins) { const g = by[k.thing] || (by[k.thing] = { id: k.thing, sol: 0, coins: [] }); g.sol += k.sol; g.coins.push(k); }
      const groups = Object.values(by).filter(g => g.sol >= 0.002);
      st('reading the things and pricing the routes…');
      for (const g of groups) { g.t = cat.by[g.id]; if (!g.t && g.id.startsWith('m-')) { const r = await api('resolve', '&q=' + g.id.slice(2)).catch(() => null); g.t = r && r.thing; } if (!g.t) g.t = { name: g.id, held: null }; }
      const solUsd = await quote(USDC, 1e9).then(q => +q.outAmount / 1e6);
      for (const g of groups) { const lam = Math.floor(g.sol * 1e9), H = g.t.held && g.t.held.mint !== USDC ? g.t.held : null;
        let mint = H ? H.mint : USDC, sym = H ? H.symbol : 'USDC', dec = H ? H.decimals : 6, why = '';
        let q = await quote(mint, lam);
        if (H && (!q.outAmount || +q.priceImpactPct > 0.03)) { why = q.outAmount ? 'impact over 3%' : 'no route'; mint = USDC; sym = 'USDC'; dec = 6; q = await quote(USDC, lam); }
        if (!q.outAmount) throw new Error('no Jupiter route for ' + g.t.name); Object.assign(g, { q, mint, sym, dec, out: +q.outAmount / 10 ** dec, lam, why }); }
      S.plan = { groups, solUsd };
      $('#plan').innerHTML = `<div class="card" style="padding:6px 0;overflow:auto"><table class="tbl"><tr><th>Thing</th><th>Coins</th><th class="r">SOL</th><th class="r">Buys</th></tr>${groups.map(g => `<tr><td>${esc(g.t.name)}${g.why ? ` <small style="color:var(--dim)">(set aside: ${esc(g.why)})</small>` : ''}</td><td class="mono">${g.coins.map(k => '$' + esc(k.symbol)).join(' ')}</td><td class="r mono">${num(g.sol, 5)}</td><td class="r mono">${num(g.out, 6)} ${esc(g.sym)}</td></tr>`).join('')}</table></div>`;
      $('#runBtn').disabled = !groups.length; st(`ready: ${groups.length} swap${groups.length === 1 ? '' : 's'}, then receipts for ${coins.length} coin${coins.length === 1 ? '' : 's'}. SOL at ${usd(solUsd)}.`); } catch (e) { if (e.message !== 'no wallet') st(esc(e.message), 'err'); } };
  $('#runBtn').onclick = async () => { const st = stat('#runStat'); try { await connect(); const P = S.plan; if (!P) throw new Error('plan first'); st('building the swaps…'); const swaps = [];
      for (const g of P.groups) { const s = await fetch(`${JUP}/swap/v1/swap`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ quoteResponse: g.q, userPublicKey: WL.pk, wrapAndUnwrapSol: true, dynamicComputeUnitLimit: true, prioritizationFeeLamports: { priorityLevelWithMaxLamports: { maxLamports: 300000, priorityLevel: 'high' } } }) }).then(r => r.json());
        if (!s.swapTransaction) throw new Error('Jupiter returned no swap for ' + g.t.name); swaps.push(s.swapTransaction); }
      const sigs = []; for (let i = 0; i < swaps.length; i += 6) { const r = await signSend(swaps.slice(i, i + 6), st, true); sigs.push(...r.sigs); }
      st('swapped. writing the receipts…'); const rows = [];
      for (const g of P.groups) for (const k of g.coins) { const share = k.sol / g.sol;
        rows.push({ thing: g.id, mint: k.mint, lamports: Math.round(k.sol * 1e9), usdCents: Math.round((g.sym === 'USDC' ? g.out * share : k.sol * P.solUsd) * 100), volCents: Math.round((k.volumeUsd || 0) * 100), token: g.sym, amount: +(g.out * share).toFixed(Math.min(9, g.dec)) }); }
      const rsigs = []; for (let i = 0; i < rows.length; i += 8) { const r = await api('receipt', '', { wallet: WL.pk, rows: rows.slice(i, i + 8) }); const s = await signSend(r.txs, st); rsigs.push(...s.sigs); }
      st(`round done. swaps ${sigs.map(txLink).join(' · ')}<br>receipts ${rsigs.map(txLink).join(' · ')}`, 'ok'); $('#runBtn').disabled = true; S.plan = null; } catch (e) { if (e.message !== 'no wallet') st(esc(e.message), 'err'); } };
})();
