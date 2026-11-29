// ANY API: launch a memecoin on Raydium LaunchLab and pair it to anything. 1% of every curve trade stacks that thing's pile:
// bought for real when the thing trades on Solana, set aside in USDC and counted in its own unit when it doesn't.
// GET  a=catalog (everything, priced live) · a=resolve&q=<mint> (any Solana token) · a=thing&id= · a=live (SOL) · a=coins · a=coin&m=
//      a=warehouse · a=history · a=t (token metadata: the pairing is part of the link, so it's on-chain) · a=pad&admin= · a=holdings&wallet= · a=config
// POST a=buildPad · a=buildLaunch · a=claim · a=receipt · a=send   (every transaction is signed in the visitor's own wallet)
const { Connection, PublicKey, Keypair, SystemProgram, Transaction, TransactionInstruction } = require('@solana/web3.js');
const BN = require('bn.js');
const R = require('@raydium-io/raydium-sdk-v2');
const CFG = require('./any-config.json');
const THINGS = require('./any-things.json');
const LAST = require('./any-last.json').things;   // last published monthly values: used only when the live fetch fails

const RPC = process.env.RPC_URL || 'https://api.mainnet-beta.solana.com';
const LAUNCH_API = 'https://launch-mint-v1.raydium.io';
const JUP = process.env.JUP_API_KEY ? 'https://api.jup.ag' : 'https://lite-api.jup.ag';   // a free key from portal.jup.ag lifts the shared rate limit
const JUPH = process.env.JUP_API_KEY ? { 'x-api-key': process.env.JUP_API_KEY } : {};
const WSOL = new PublicKey('So11111111111111111111111111111111111111112');
const USDC = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
const PROGRAM = R.LAUNCHPAD_PROGRAM, RAYDIUM_PLATFORM = R.LAUNCHPAD_PLATFORM;
const CONFIG = R.getPdaLaunchpadConfigId(PROGRAM, WSOL, 0, 0).publicKey;
const TAG = new PublicKey(process.env.ANY_TAG || '9pcVBmVHdEr59jS1koBmcdvZdYVuJPBB4U2ezzSPvRAN'); // every ANY launch and pile receipt sends 0 SOL here, so all of it can be found on-chain
const MEMO = new PublicKey('MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr');
const SUPPLY = new BN('1000000000000000'), SELL = new BN('793100000000000');
const PPM = 1e6;
const conn = new Connection(RPC, 'confirmed');
const PIN = { pad: process.env.ANY_PAD || CFG.pad, mint: process.env.ANY_MINT || CFG.mint, reserve: process.env.ANY_RESERVE || CFG.reserve };
const BY = Object.fromEntries(THINGS.map(t => [t.id, t]));

const out = (res, code, body, cache) => { res.statusCode = code; res.setHeader('content-type', 'application/json'); res.setHeader('cache-control', cache || 'no-store'); res.end(JSON.stringify(body)); };
const b64u = s => Buffer.from(s).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => Buffer.from(String(s).replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString();
const host = req => process.env.ANY_HOST || ('https://' + (req.headers['x-forwarded-host'] || req.headers.host));
const body = req => new Promise(ok => { if (req.body) return ok(typeof req.body === 'string' ? JSON.parse(req.body) : req.body); let d = ''; req.on('data', c => d += c); req.on('end', () => { try { ok(JSON.parse(d || '{}')); } catch { ok({}); } }); });
const clean = (s, n) => String(s || '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, n);
const str = b => Buffer.from(b).toString('utf8').replace(/\0/g, '').trim();
const pk = (s, what) => { try { return new PublicKey(String(s)); } catch { throw new Error(what || 'bad address'); } };
const padIdOf = admin => R.getPdaPlatformId(PROGRAM, admin).publicKey;
const vaultOf = padId => R.getPdaPlatformVault(PROGRAM, padId, WSOL).publicKey;
const pct = n => +(+n.toString() / PPM * 100).toFixed(4);
const getJ = async (url, ms = 8000, opt = {}) => { const r = await fetch(url, { signal: AbortSignal.timeout(ms), headers: { accept: 'application/json', ...(opt.headers || {}) }, ...opt }); if (!r.ok) throw new Error(url.split('/')[2] + ' ' + r.status); return r.json(); };
const n = v => (v === undefined || v === null || v === '' || isNaN(+v)) ? null : +v;
const wait = ms => new Promise(r => setTimeout(r, ms));
// Jupiter, with one polite retry when it says slow down
const jget = async (path, ms = 9000) => { for (let k = 0; ; k++) { try { return await getJ(JUP + path, ms, { headers: { accept: 'application/json', ...JUPH } }); } catch (e) { if (k >= 1 || !/ 429$/.test(e.message)) throw e; await wait(800); } } };
const THIN = 5000;   // an xStock pool under $5K deep has a stale price: the share price from xStocks is used instead

// names a coin can't have: slurs and the like stay off the board (checked on the name and the ticker, letters only)
const BLOCK_IN = ['nigger', 'nigga', 'faggot', 'retard', 'tranny', 'wetback', 'hitler', 'kike'], BLOCK_WORD = ['fag', 'goy', 'goys', 'spic', 'coon', 'gook', 'paki', 'chink', 'nazi', 'rape', 'pedo'];
const blocked = s => { const t = String(s || '').toLowerCase().replace(/0/g, 'o').replace(/[1!|]/g, 'i').replace(/3/g, 'e').replace(/4|@/g, 'a').replace(/5|\$/g, 's');
  const flat = t.replace(/[^a-z]/g, ''); return BLOCK_IN.some(w => flat.includes(w)) || t.split(/[^a-z]+/).some(w => BLOCK_WORD.includes(w)); };

// ---------------------------------------------------------------- prices: currencies (open.er-api.com), everyday prices (BLS), tokens (Jupiter)
let fxCache = null;
async function fx() {
  if (fxCache && Date.now() - fxCache.t < 30 * 60000) return fxCache.v;
  const j = await getJ('https://open.er-api.com/v6/latest/USD', 9000);
  if (j.result !== 'success' || !j.rates) throw new Error('exchange rates unavailable');
  const v = { updated: j.time_last_update_unix * 1000, rates: j.rates }; fxCache = { t: Date.now(), v }; return v;
}
// a few at a time, so no upstream sees a burst
const pool = async (list, k, fn) => { const out = []; for (let i = 0; i < list.length; i += k) out.push(...await Promise.all(list.slice(i, i + k).map(fn))); return out; };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// FRED's public CSV (no key): EIA daily spot prices, IMF monthly commodity prices, Census and the BLS average prices it mirrors
let fredCache = { t: 0, v: {} };
async function fredMany(ids) {
  const fresh = Date.now() - fredCache.t < 12 * 3600000, want = ids.filter(id => !(fresh && fredCache.v[id]));
  if (!want.length) return fredCache.v;
  const v = fresh ? { ...fredCache.v } : {}, since = new Date(Date.now() - 3 * 365 * 864e5).toISOString().slice(0, 10);
  await pool(want, 6, async id => { try {
    const r = await fetch(`https://fred.stlouisfed.org/graph/fredgraph.csv?id=${encodeURIComponent(id)}&cosd=${since}`, { signal: AbortSignal.timeout(9000), headers: { accept: 'text/csv' } });
    if (!r.ok) return; const rows = (await r.text()).trim().split('\n').slice(1).map(l => l.split(','));
    for (let i = rows.length - 1; i >= 0; i--) { const val = n(rows[i][1]); if (val != null) { const [y, m] = rows[i][0].split('-'); v[id] = { value: val, date: rows[i][0], month: `${MONTHS[+m - 1]} ${y}` }; break; } }
  } catch { } });
  fredCache = { t: fresh ? fredCache.t : Date.now(), v: { ...fredCache.v, ...v } }; return fredCache.v;
}
// US city average prices from the Bureau of Labor Statistics (monthly): the BLS API when BLS_KEY is set, FRED's copy of the same series otherwise
let blsCache = null;
async function bls() {
  if (blsCache && Date.now() - blsCache.t < 12 * 3600000) return blsCache.v;
  const ids = THINGS.filter(t => t.src.bls).map(t => t.src.bls), key = process.env.BLS_KEY, v = {};
  if (key) await pool(Array.from({ length: Math.ceil(ids.length / 50) }, (_, i) => ids.slice(i * 50, i * 50 + 50)), 2, async part => { try {
    const j = await getJ('https://api.bls.gov/publicAPI/v2/timeseries/data/', 12000, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ seriesid: part, registrationkey: key }) });
    for (const s of (j.Results && j.Results.series) || []) { const d = (s.data || []).find(x => n(x.value) != null); if (d) v[s.seriesID] = { price: +d.value, asOf: `${d.periodName} ${d.year}`, via: 'bls' }; }
  } catch { } });
  const miss = ids.filter(id => !v[id]);
  if (miss.length) { const f = await fredMany(miss); for (const id of miss) if (f[id]) v[id] = { price: f[id].value, asOf: f[id].month, via: 'fred' }; }
  if (!Object.keys(v).length) throw new Error('BLS unavailable');
  blsCache = { t: Date.now(), v }; return v;
}
// tokenized stocks, gold and silver are found by symbol once in a while (only verified tokens; xStocks always start with "Xs"). Found ones are kept; misses retry.
let symCache = { t: 0, v: {}, tried: 0 };
async function symbols() {
  const fresh = Date.now() - symCache.t < 6 * 3600000, want = THINGS.filter(t => t.src.sym && !t.src.mint && !(fresh && symCache.v[t.id]));
  if (!want.length || (fresh && Date.now() - symCache.tried < 120000)) return symCache.v;
  const v = fresh ? { ...symCache.v } : {};
  await pool(want, 6, async t => { try {
    const arr = await jget(`/tokens/v2/search?query=${encodeURIComponent(t.src.sym)}`, 8000);
    const ok = (Array.isArray(arr) ? arr : []).filter(x => x.symbol === t.src.sym && (x.isVerified || (x.tags || []).includes('verified')) && (!t.src.xs || String(x.id).startsWith('Xs')));
    ok.sort((a, b) => (n(b.liquidity) || 0) - (n(a.liquidity) || 0)); if (ok[0]) v[t.id] = { mint: ok[0].id, decimals: ok[0].decimals, icon: ok[0].icon || null };
  } catch { } });
  symCache = { t: fresh ? symCache.t : Date.now(), v, tried: Date.now() }; return v;
}
let jupCache = { t: 0, v: {} }, metaCache = { t: 0, v: {} };
// names, icons and the verified flag change rarely: kept six hours
async function jupMeta(mints) {
  const fresh = Date.now() - metaCache.t < 6 * 3600000, want = mints.filter(m => !(fresh && metaCache.v[m]));
  if (!want.length) return metaCache.v;
  const v = fresh ? { ...metaCache.v } : {};
  for (let i = 0; i < want.length; i += 100) { const arr = await jget(`/tokens/v2/search?query=${want.slice(i, i + 100).join(',')}`).catch(() => []);
    for (const x of Array.isArray(arr) ? arr : []) v[x.id] = { icon: x.icon || null, symbol: x.symbol, name: x.name, decimals: x.decimals, verified: !!(x.isVerified || (x.tags || []).includes('verified')), liquidity: n(x.liquidity) }; }
  metaCache = { t: fresh && metaCache.t ? metaCache.t : Date.now(), v }; return v;
}
// prices: one light call per 50 tokens, every 45 seconds at most. xStocks also carry the real share price.
async function jupPrices(mints) {
  if (Date.now() - jupCache.t < 45000 && mints.every(m => jupCache.v[m])) return jupCache.v;
  const v = { ...jupCache.v }; let got = 0;
  await pool(Array.from({ length: Math.ceil(mints.length / 50) }, (_, i) => mints.slice(i * 50, i * 50 + 50)), 2, async part => {
    const j = await jget(`/price/v3?ids=${part.join(',')}`).catch(() => null);
    for (const [m, x] of Object.entries(j || {})) { if (!x || n(x.usdPrice) == null) continue; got++; const sd = x.stockData;
      v[m] = { ...(v[m] || {}), price: n(x.usdPrice), change: n(x.priceChange24h), liquidity: n(x.liquidity), decimals: x.decimals, stock: sd && n(sd.price) != null ? { price: n(sd.price), at: Date.parse(sd.updatedAt) || null } : null }; } });
  const meta = await jupMeta(mints).catch(() => ({}));
  for (const m of mints) if (meta[m]) v[m] = { ...(v[m] || {}), icon: meta[m].icon, symbol: meta[m].symbol, name: meta[m].name, verified: meta[m].verified, decimals: (v[m] && v[m].decimals) ?? meta[m].decimals, liquidity: (v[m] && v[m].liquidity) ?? meta[m].liquidity };
  if (got) jupCache = { t: Date.now(), v }; return v;
}
const SRC = { fx: 'open.er-api.com (daily)', bls: 'US Bureau of Labor Statistics, US city average (monthly)', blsf: 'US Bureau of Labor Statistics via FRED, US city average (monthly)', jup: 'Jupiter (live)', xs: 'xStocks share price via Jupiter (live)' };
const JI = u => typeof u === 'string' && u.startsWith('https://static.datapi.jup.ag/') ? u : null;   // Jupiter's own icon copies: sharp and quick
const symOk = (want, got) => !want || !got || String(got || '').replace(/^\$/, '').toUpperCase() === String(want).replace(/^\$/, '').toUpperCase();
let catCache = null;
async function catalog() {
  if (catCache && Date.now() - catCache.t < 45000) return catCache.v;
  const [f, b, sy, fr] = await Promise.all([fx().catch(() => null), bls().catch(() => null), symbols().catch(() => ({})), fredMany(THINGS.filter(t => t.src.fred).map(t => t.src.fred)).catch(() => ({}))]);
  const mints = [...new Set([WSOL.toBase58(), ...THINGS.map(t => (t.src.mint) || (t.held && t.held.mint) || (sy[t.id] && sy[t.id].mint)).filter(Boolean)])];
  const jp = await jupPrices(mints).catch(() => ({}));
  const things = THINGS.map(t => {
    const o = { id: t.id, name: t.name, cat: t.cat, unit: t.unit, label: t.label || null, icon: t.icon, sym: t.sym || null, color: t.color || null, region: t.region || null, price: null, src: null, asOf: null, logo: t.logo || null, held: null, series: null, link: null };
    if (t.src.fx) { const r = f && f.rates[t.src.fx]; o.price = r ? 1 / r : null; o.src = SRC.fx; o.asOf = f ? f.updated : null; }
    if (t.src.fx) o.link = 'https://www.exchangerate-api.com/';
    if (t.src.bls) { const d = b && b[t.src.bls]; o.price = d ? d.price : null; o.src = d && d.via === 'fred' ? SRC.blsf : SRC.bls; o.asOf = d ? d.asOf : null; o.series = t.src.bls; o.link = 'https://data.bls.gov/timeseries/' + t.src.bls; }
    if (t.src.fred) { const d = fr[t.src.fred]; o.price = d ? d.value * (t.src.mult || 1) : null; o.src = t.src.by || 'FRED'; o.asOf = d ? (/daily/.test(t.src.by || '') ? d.date : d.month) : null; o.series = t.src.fred; o.link = 'https://fred.stlouisfed.org/series/' + t.src.fred; }
    if ((t.src.bls || t.src.fred) && o.price == null && LAST[t.id]) { o.price = LAST[t.id][0]; o.asOf = LAST[t.id][1]; }
    const mint = t.src.mint || (sy[t.id] && sy[t.id].mint);
    if (mint) { const j = jp[mint], good = j && symOk(t.src.check, j.symbol); let p = good && j.price != null ? j.price : null; o.src = SRC.jup; o.asOf = Date.now();
      if (t.src.xs && j) { if (j.stock && j.stock.price != null) { p = j.stock.price; o.src = SRC.xs; o.asOf = j.stock.at || Date.now(); } else if ((j.liquidity || 0) < THIN) { p = null; o.thin = true; } }
      o.price = p != null ? p * (t.src.per || 1) : null; o.logo = ((t.cat === 'crypto' || t.cat === 'memes') && good && JI(j.icon)) || t.logo || (good && j.icon) || (sy[t.id] && sy[t.id].icon) || null; o.change = good && !(t.src.xs && (j.liquidity || 0) < THIN) ? j.change : null; o.link = 'https://solscan.io/token/' + mint; o.mint = mint; o.per = t.src.per || 1; if (t.src.xs) o.xs = true; }
    if (t.held) { const hm = t.held.mint || t.src.mint || (sy[t.id] && sy[t.id].mint); if (hm) o.held = { symbol: t.held.symbol, mint: hm, decimals: t.held.decimals || (jp[hm] && jp[hm].decimals) || (sy[t.id] && sy[t.id].decimals) || 6, issuer: t.held.issuer || null, per: t.src.per || 1 }; }
    return o; });
  const sol = jp[WSOL.toBase58()] || {};
  const v = { at: Date.now(), sol: { price: sol.price ?? null, change: sol.change ?? null, logo: JI(sol.icon) || 'https://img-v1.raydium.io/icon/' + WSOL.toBase58() + '.png' }, count: things.length, things };
  catCache = { t: Date.now(), v }; return v;
}
// a thing's price over the last six years, for its chart: FRED's copy of the BLS, EIA, IMF and Census series. Tokens and currencies keep no history here.
const serCache = {};
async function series(q) {
  const id = String(q.get('id') || ''), t = BY[id]; if (!t) throw new Error('that isn’t on the shelf');
  const sid = t.src.fred || t.src.bls; if (!sid) return { id, points: [], why: t.src.fx ? 'Currencies are priced from daily reference rates; no history is kept here.' : 'Tokens are priced live on Solana; see the token page on Solscan for its chart.' };
  const c = serCache[sid]; if (c && Date.now() - c.t < 12 * 3600000) return c.v;
  const since = new Date(Date.now() - 6 * 365 * 864e5).toISOString().slice(0, 10), mult = t.src.fred ? (t.src.mult || 1) : 1;
  const r = await fetch(`https://fred.stlouisfed.org/graph/fredgraph.csv?id=${encodeURIComponent(sid)}&cosd=${since}`, { signal: AbortSignal.timeout(9000), headers: { accept: 'text/csv' } });
  if (!r.ok) throw new Error('the price history is unavailable right now');
  const pts = (await r.text()).trim().split('\n').slice(1).map(l => l.split(',')).map(([dd, v]) => [dd, n(v)]).filter(([dd, v]) => v != null && /^\d{4}-\d\d-\d\d$/.test(dd)).map(([dd, v]) => [dd, +(v * mult).toPrecision(6)]);
  let pick = pts; if (pts.length > 600) { const step = Math.ceil(pts.length / 520); pick = pts.filter((_, i) => i % step === 0 || i === pts.length - 1); }   // daily series thinned to ~weekly
  const v = { id, series: sid, link: 'https://fred.stlouisfed.org/series/' + sid, src: t.src.by || SRC.blsf, points: pick };
  if (pick.length) serCache[sid] = { t: Date.now(), v }; return v;
}
async function live() { const c = await catalog(); return { at: c.at, source: 'Jupiter', sol: c.sol }; }
// any token on Solana: found on Jupiter by its mint. Only verified tokens, or ones with real liquidity, can be paired.
async function resolve(q) {
  const m = pk(q.get('q') || q.get('m'), 'paste a token’s mint address').toBase58();
  const known = THINGS.find(t => t.src.mint === m); if (known) return { thing: (await catalog()).things.find(x => x.id === known.id) };
  const jp = await jupPrices([m]); const j = jp[m]; if (!j || !j.symbol) throw new Error('Jupiter doesn’t know that token');
  const ok = j.verified || (j.liquidity || 0) >= 100000;
  return { ok, why: ok ? null : 'only verified tokens, or tokens with at least $100K of liquidity, can be paired', thing: { id: 'm-' + m, name: clean(j.name, 40), cat: 'coins', unit: clean(j.symbol, 12), icon: 'coin', price: j.price, src: SRC.jup, asOf: Date.now(), logo: j.icon, held: { symbol: clean(j.symbol, 12), mint: m, decimals: j.decimals || 6, per: 1 }, liquidity: j.liquidity, verified: j.verified } };
}
async function thingOf(id) {
  if (/^m-[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(id || '')) { const r = await resolve(new URLSearchParams('q=' + id.slice(2))); if (r.ok === false) throw new Error(r.why); return r.thing; }
  const c = await catalog(); const t = c.things.find(x => x.id === id); if (!t) throw new Error('pick something to pair it to'); return t;
}

// ---------------------------------------------------------------- the launchpad (the LaunchLab engine WRLD runs on)
let chainCache = null;
async function chain() {
  if (chainCache && Date.now() - chainCache.t < 60000) return chainCache.v;
  const [ca, pa] = await conn.getMultipleAccountsInfo([CONFIG, RAYDIUM_PLATFORM]);
  if (!ca) throw new Error('LaunchLab config not found');
  const v = { cfg: R.LaunchpadConfig.decode(ca.data), ray: pa ? R.PlatformConfig.decode(pa.data) : null };
  chainCache = { t: Date.now(), v }; return v;
}
function decodePad(id, data) { const p = R.PlatformConfig.decode(data); return { id: id.toBase58(), name: str(p.name), web: str(p.web), img: str(p.img), feePct: pct(p.feeRate), creatorFeePct: pct(p.creatorFeeRate), lp: { burn: pct(p.burnScale), platform: pct(p.platformScale), creator: pct(p.creatorScale) }, claimWallet: p.platformClaimFeeWallet.toBase58() }; }
async function pad(q) {
  const id = q.get('id') ? pk(q.get('id'), 'bad pad id') : padIdOf(pk(q.get('admin'), 'bad wallet'));
  const [acc, vault] = await conn.getMultipleAccountsInfo([id, vaultOf(id)]);
  if (!acc || !acc.owner.equals(PROGRAM)) return { exists: false, id: id.toBase58() };
  let unclaimedSol = 0; if (vault && vault.data.length >= 72) unclaimedSol = Number(vault.data.readBigUInt64LE(64)) / 1e9;
  return { exists: true, ...decodePad(id, acc.data), vault: vaultOf(id).toBase58(), unclaimedSol };
}
const tagIx = (from, extra) => { const ix = SystemProgram.transfer({ fromPubkey: from, toPubkey: TAG, lamports: 0 }); if (extra) ix.keys.push({ pubkey: extra, isSigner: false, isWritable: false }); return ix; };
const memoIx = (signer, text) => new TransactionInstruction({ programId: MEMO, keys: [{ pubkey: signer, isSigner: true, isWritable: false }], data: Buffer.from(text, 'utf8') });
const fits = t => { try { t.serialize({ requireAllSignatures: false, verifySignatures: false }); return true; } catch { return false; } };
async function finish(txs, wallet, signers, tagFn, simulate) {
  const { blockhash } = await conn.getLatestBlockhash('confirmed');
  const mk = ixs => { const t = new Transaction(); t.add(...ixs); t.feePayer = wallet; t.recentBlockhash = blockhash; const need = signers.filter(s => t.instructions.some(ix => ix.keys.some(k => k.isSigner && k.pubkey.equals(s.publicKey)))); if (need.length) t.partialSign(...need); return t; };
  let list = txs.map((tx, i) => mk(i === 0 && tagFn ? [...tx.instructions, tagFn(false)] : tx.instructions));
  if (tagFn && !fits(list[0])) { list = txs.map(tx => mk(tx.instructions)); list.push(mk([tagFn(true)])); }
  let sim = null;
  if (simulate) sim = await Promise.all(list.slice(0, 1).map(async t => { const r = await conn.simulateTransaction(t); return { err: r.value.err, units: r.value.unitsConsumed, logs: (r.value.logs || []).slice(-16) }; }));
  return { txs: list.map(t => Buffer.from(t.serialize({ requireAllSignatures: false, verifySignatures: false })).toString('base64')), sim };
}
const txsOf = m => m.transactions ? m.transactions : [{ instructions: m.transaction && m.transaction.instructions && m.transaction.instructions.length ? m.transaction.instructions : m.builder.allInstructions }];
async function sdk(owner) { const r = await R.Raydium.load({ connection: conn, owner, cluster: 'mainnet', disableLoadToken: true, disableFeatureCheck: true, blockhashCommitment: 'confirmed' }); if (module.exports._t && module.exports._t.onLoad) module.exports._t.onLoad(r); return r; }

// the ANY launchpad: 1% of every curve trade to the pile wallet; at graduation 90% of the LP is burned and 10% kept as a Raydium fee key
async function buildPad(req) {
  const b = await body(req); const wallet = pk(b.wallet, 'connect a wallet first');
  const id = padIdOf(wallet); if (await conn.getAccountInfo(id)) throw new Error(`this wallet already has a launchpad (${id.toBase58()}). one per wallet.`);
  const { ray } = await chain(); if (!ray) throw new Error('could not read Raydium’s platform settings');
  const feePct = 1, burn = 90 * 1e4;
  const raydium = await sdk(wallet);
  const made = await raydium.launchpad.createPlatformConfig({
    programId: PROGRAM, platformAdmin: wallet, platformClaimFeeWallet: wallet, platformLockNftWallet: wallet, platformVestingWallet: wallet,
    cpConfigId: ray.cpConfigId, migrateCpLockNftScale: { platformScale: new BN(PPM - burn), creatorScale: new BN(0), burnScale: new BN(burn) },
    transferFeeExtensionAuth: wallet, creatorFeeRate: new BN(0), feeRate: new BN(Math.round(feePct * 1e4)),
    name: CFG.name, web: clean(b.web || host(req), 120), img: clean(b.img || host(req) + '/fav-512.png', 200), txVersion: R.TxVersion.LEGACY, feePayer: wallet,
  });
  const r = await finish(txsOf(made), wallet, [], () => tagIx(wallet), !!b.simulate);
  return { pad: id.toBase58(), ...r };
}
async function buildLaunch(req) {
  const b = await body(req); const wallet = pk(b.wallet, 'connect a wallet first'), padId = pk(b.pad || PIN.pad || '', 'ANY isn’t taking launches yet');
  const padAcc = await conn.getAccountInfo(padId); if (!padAcc || !padAcc.owner.equals(PROGRAM)) throw new Error('ANY isn’t taking launches yet');
  const { cfg } = await chain(); const raise = 85;
  const name = clean(b.name, 32), symbol = String(b.symbol || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
  if (name.length < 2) throw new Error('give your coin a name'); if (symbol.length < 2) throw new Error('give your coin a ticker (2 to 10 letters)');
  if (blocked(name) || blocked(symbol)) throw new Error('that name isn’t allowed on ANY');
  const thing = await thingOf(String(b.thing || ''));
  let img = String(b.image || 'n'); if (img === 'n') img = 'n'; else if (/^https:\/\/[^\s"'<>]{6,140}$/.test(img)) img = 'u' + b64u(img); else throw new Error('use the thing’s picture, or paste an https image link');
  const uri = host(req) + '/api/any?a=t&n=' + encodeURIComponent(name) + '&s=' + symbol + '&p=' + thing.id + '&i=' + img;
  const kk = thing.id.startsWith('m-') ? String(thing.unit || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 12) : '', uriK = kk ? uri + '&k=' + kk : uri;
  if (uri.length > 200) throw new Error('name or image link too long for on-chain metadata. use the thing’s picture or a shorter link');
  const metaUri = uriK.length <= 200 ? uriK : uri;
  const buySol = Math.max(0, +b.buySol || 0); if (buySol > 20) throw new Error('the dev buy is capped at 20 SOL here');
  const mint = Keypair.generate(); const raydium = await sdk(wallet);
  const { transactions, extInfo } = await raydium.launchpad.createLaunchpad({
    programId: PROGRAM, mintA: mint.publicKey, decimals: 6, name, symbol, uri: metaUri, migrateType: 'cpmm', configId: CONFIG, configInfo: cfg, mintBDecimals: 9, platformId: padId,
    txVersion: R.TxVersion.LEGACY, slippage: new BN(100), buyAmount: new BN(Math.round(buySol * 1e9)), createOnly: buySol === 0,
    supply: SUPPLY, totalSellA: SELL, totalFundRaisingB: new BN(Math.round(raise * 1e9)), totalLockedAmount: new BN(0), cliffPeriod: new BN(0), unlockPeriod: new BN(0),
    extraSigners: [mint], feePayer: wallet, computeBudgetConfig: { units: 600000, microLamports: 60000 },
  });
  const r = await finish(transactions, wallet, [mint], extra => tagIx(wallet, extra ? mint.publicKey : null), !!b.simulate);
  return { mint: mint.publicKey.toBase58(), pool: extInfo?.address?.poolId?.toBase58() || R.getPdaLaunchpadPoolId(PROGRAM, mint.publicKey, WSOL).publicKey.toBase58(), uri: metaUri, thing: thing.id, ...r };
}
const picOf = (t, id) => (t ? t.logo && ['stocks', 'crypto', 'memes'].includes(t.cat) : /^m-[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(id)) ? '/api/pic?id=' + (t ? t.id : id) : '/img/p/' + (t ? t.id : 'coins') + '.png';
// the token's metadata: the pairing lives in the link, so anyone can read a coin's thing from the chain
function tokenMeta(req, q) {
  const name = clean(q.get('n'), 32), symbol = clean(q.get('s'), 10), id = String(q.get('p') || ''), i = String(q.get('i') || 'n'), t = BY[id];
  const kk = clean(q.get('k') || '', 12).replace(/[^A-Za-z0-9]/g, ''), what = t ? t.name : id.startsWith('m-') ? (kk ? '$' + kk : 'the token ' + id.slice(2, 8) + '…') : 'something';
  const image = i[0] === 'u' ? unb64u(i.slice(1)) : host(req) + picOf(t, id);
  return { name, symbol, image, description: `Paired to ${what} on ANY. 1% of every trade of $${symbol} on its bonding curve stacks ${what}’s pile.`, external_url: host(req), attributes: [{ trait_type: 'Paired to', value: t ? t.name : id }, { trait_type: 'Counted in', value: t ? (t.label || t.unit) : 'tokens' }], createdOn: host(req) };
}
const thingIdOf = url => { try { return new URL(url).searchParams.get('p') || ''; } catch { return ''; } };
async function coins() {
  if (!PIN.pad) return { open: false, coins: [] };
  const j = await getJ(`${LAUNCH_API}/get/list?sort=new&size=100&mintType=default&platformId=${PIN.pad}`).catch(() => null);
  const rows = (j && j.data && j.data.rows) || [];
  return { open: true, pad: PIN.pad, coins: rows.filter(r => !r.platformInfo || r.platformInfo.pubKey === PIN.pad).map(r => { const id = thingIdOf(r.metadataUrl);
    return { mint: r.mint, pool: r.poolId, name: r.name, symbol: r.symbol, image: r.imgUrl, created: r.createAt, mcapUsd: r.marketCap, progress: r.finishingRate, volumeUsd: r.volumeU, thing: (BY[id] || id.startsWith('m-')) ? id : null, graduated: r.status === 'Migrated' || r.finishingRate >= 100 }; }).filter(c => c.thing && !blocked(c.name) && !blocked(c.symbol)) };
}
async function coinOne(q) {
  const m = pk(q.get('m'), 'bad mint').toBase58(); const all = await coins(); const c = (all.coins || []).find(x => x.mint === m);
  if (!c) throw new Error('not an ANY coin');
  return c;
}
async function claim(req) {
  const b = await body(req); const wallet = pk(b.wallet, 'connect a wallet first'), id = padIdOf(wallet);
  if (!(await conn.getAccountInfo(id))) throw new Error('this wallet has no launchpad');
  const raydium = await sdk(wallet);
  const made = await raydium.launchpad.claimVaultPlatformFee({ programId: PROGRAM, platformId: id, mintB: WSOL, claimFeeWallet: wallet, txVersion: R.TxVersion.LEGACY, feePayer: wallet });
  return finish(txsOf(made), wallet, [], null, !!b.simulate);
}
// a pile receipt: one memo per coin, 'any:s:<thing>:<mint>:<sol lamports>:<usd cents>:<coin volume cents>:<token>:<amount>' + the 0 SOL tag
async function receipt(req) {
  const b = await body(req); const wallet = pk(b.wallet, 'connect a wallet first');
  const rows = Array.isArray(b.rows) ? b.rows.slice(0, 8) : []; if (!rows.length) throw new Error('nothing to record');
  const ixs = rows.map(r => { const id = String(r.thing || ''); if (!BY[id] && !/^m-[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(id)) throw new Error('bad thing in receipt'); pk(r.mint, 'bad coin in receipt');
    return memoIx(wallet, ['any', 's', id, r.mint, Math.round(+r.lamports || 0), Math.round(+r.usdCents || 0), Math.round(+r.volCents || 0), String(r.token || 'USDC').replace(/[^A-Za-z0-9]/g, '').slice(0, 10), String(+r.amount || 0)].join(':')); });
  return finish([{ instructions: [...ixs, tagIx(wallet)] }], wallet, [], null, !!b.simulate);
}

// ---------------------------------------------------------------- the warehouse: one public wallet, read live; every receipt read back from the chain
function pileWallet(padInfo) { return PIN.reserve || (padInfo && padInfo.claimWallet) || null; }
// the operator: the pile wallet set by ANY_RESERVE, or the launchpad's fee-claim wallet. Only receipts it signed count.
let opCache = null;
async function operator() {
  if (opCache && Date.now() - opCache.t < 600000) return opCache.v;
  let claim = null; if (PIN.pad) { try { const acc = await conn.getAccountInfo(new PublicKey(PIN.pad)); if (acc) claim = decodePad(new PublicKey(PIN.pad), acc.data).claimWallet; } catch { } }
  const v = [...new Set([claim, PIN.reserve].filter(Boolean))]; opCache = { t: Date.now(), v }; return v;
}
let histCache = null;
async function history() {
  if (histCache && Date.now() - histCache.t < 30000) return histCache.v;
  const op = await operator().catch(() => []); if (!op.length) { const v = { at: Date.now(), rows: [] }; histCache = { t: Date.now(), v }; return v; }
  const sigs = (await conn.getSignaturesForAddress(TAG, { limit: 200 })).filter(s => !s.err);
  const rows = [];
  for (let i = 0; i < sigs.length && i < 120; i += 20) {
    const batch = sigs.slice(i, i + 20);
    const txs = await Promise.all(batch.map(s => conn.getTransaction(s.signature, { maxSupportedTransactionVersion: 0 }).catch(() => null)));
    txs.forEach((tx, k) => { if (!tx) return; const m = tx.transaction.message, keys = m.staticAccountKeys || m.accountKeys || []; if (!keys[0] || !op.includes(keys[0].toBase58())) return;
      const logs = (tx.meta && tx.meta.logMessages) || [];
      for (const l of logs) { const mm = l.match(/Memo \(len \d+\): "(any:s:[^"]+)"/); if (!mm) continue; const p = mm[1].split(':');
        rows.push({ sig: batch[k].signature, time: batch[k].blockTime, thing: p[2], mint: p[3], lamports: +p[4], usd: +p[5] / 100, vol: +p[6] / 100, token: p[7], amount: +p[8] }); } });
  }
  const v = { at: Date.now(), signers: op, rows }; histCache = { t: Date.now(), v }; return v;
}
async function warehouse() {
  let padInfo = null; if (PIN.pad) { try { const acc = await conn.getAccountInfo(new PublicKey(PIN.pad)); if (acc) padInfo = decodePad(new PublicKey(PIN.pad), acc.data); } catch { } }
  const who = pileWallet(padInfo); const [cat, hist] = await Promise.all([catalog(), history().catch(() => ({ rows: [] }))]);
  // each thing's pile, from its receipts: tokens bought for real, or USDC set aside (counted in the thing's unit at today's price)
  const per = {};
  for (const r of hist.rows) { const p = per[r.thing] || (per[r.thing] = { thing: r.thing, deposits: 0, coins: new Set(), tokens: 0, token: null, usdSetAside: 0, usdIn: 0 }); p.deposits++; p.coins.add(r.mint); p.usdIn += r.usd;
    if (r.token === 'USDC' && r.thing !== 'usd') p.usdSetAside += r.amount; else { p.tokens += r.amount; p.token = r.token; } }
  const piles = Object.values(per).map(p => { const t = cat.things.find(x => x.id === p.thing) || { id: p.thing, name: p.thing, unit: 'tokens', price: null };
    const per1 = t.held && t.held.per ? t.held.per : 1;
    const units = p.token && p.token !== 'USDC' ? p.tokens / per1 : (t.price ? p.usdSetAside / t.price : null);
    return { thing: p.thing, name: t.name, unit: t.unit, label: t.label, icon: t.icon, sym: t.sym, color: t.color, logo: t.logo, held: !!(p.token && p.token !== 'USDC'), token: p.token, tokens: p.tokens, usdSetAside: p.usdSetAside, units, usdIn: p.usdIn, deposits: p.deposits, coins: p.coins.size }; })
    .sort((a, b) => b.usdIn - a.usdIn);
  if (!who) return { live: false, things: cat.count, piles, deposits: hist.rows.slice(0, 60) };
  const owner = new PublicKey(who);
  const [bal, t1, t2] = await Promise.all([conn.getBalance(owner), conn.getParsedTokenAccountsByOwner(owner, { programId: new PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA') }), conn.getParsedTokenAccountsByOwner(owner, { programId: new PublicKey('TokenzQdBNbLqP5VEhdkAS6EPFLuK7RcNNL4yuV5Tc6') }).catch(() => ({ value: [] }))]);
  const held = {}; for (const a of [...t1.value, ...t2.value]) { const i = a.account.data.parsed.info; held[i.mint] = (held[i.mint] || 0) + (+i.tokenAmount.uiAmount || 0); }
  let unclaimedSol = 0; if (PIN.pad) { try { const v = await conn.getAccountInfo(vaultOf(new PublicKey(PIN.pad))); if (v && v.data.length >= 72) unclaimedSol = Number(v.data.readBigUInt64LE(64)) / 1e9; } catch { } }
  return { live: true, wallet: who, sol: bal / 1e9, usdc: held[USDC] || 0, unclaimedSol, tokens: Object.entries(held).map(([mint, amount]) => ({ mint, amount })), things: cat.count, piles, deposits: hist.rows.slice(0, 60) };
}
async function holdings(q) {
  const owner = pk(q.get('wallet'), 'bad wallet');
  const [bal, t1] = await Promise.all([conn.getBalance(owner), conn.getParsedTokenAccountsByOwner(owner, { programId: new PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA') })]);
  return { wallet: owner.toBase58(), sol: bal / 1e9, tokens: t1.value.map(a => ({ mint: a.account.data.parsed.info.mint, amount: +a.account.data.parsed.info.tokenAmount.uiAmount || 0 })) };
}
async function sendTxs(req) {
  const b = await body(req); if (!Array.isArray(b.txs) || !b.txs.length || b.txs.length > 6) throw new Error('nothing to send');
  const sigs = [];
  for (const t of b.txs) { const sig = await conn.sendRawTransaction(Buffer.from(t, 'base64'), { skipPreflight: false, maxRetries: 3 }); sigs.push(sig);
    for (let k = 0; k < 30; k++) { const s = (await conn.getSignatureStatuses([sig])).value[0]; if (s && s.err) throw new Error('transaction failed: ' + JSON.stringify(s.err)); if (s && /confirmed|finalized/.test(s.confirmationStatus || '')) break; await new Promise(r => setTimeout(r, 800)); } }
  return { sigs };
}

module.exports = async (req, res) => { if (req.method === 'GET') res.setHeader('access-control-allow-origin', '*');
  const q = new URL(req.url, 'http://x').searchParams, a = q.get('a');
  try {
    if (a === 'catalog') return out(res, 200, await catalog(), 's-maxage=60, stale-while-revalidate=600');
    if (a === 'live') return out(res, 200, await live(), 's-maxage=30, stale-while-revalidate=120');
    if (a === 'series') return out(res, 200, await series(q), 's-maxage=43200, stale-while-revalidate=86400');
    if (a === 'resolve') return out(res, 200, await resolve(q), 's-maxage=60, stale-while-revalidate=300');
    if (a === 'thing') return out(res, 200, await thingOf(q.get('id')), 's-maxage=60, stale-while-revalidate=300');
    if (a === 'coins') return out(res, 200, await coins(), 's-maxage=15, stale-while-revalidate=60');
    if (a === 'coin') return out(res, 200, await coinOne(q), 's-maxage=15, stale-while-revalidate=60');
    if (a === 'warehouse') return out(res, 200, await warehouse(), 's-maxage=20, stale-while-revalidate=60');
    if (a === 'history') return out(res, 200, await history(), 's-maxage=20, stale-while-revalidate=60');
    if (a === 't') return out(res, 200, tokenMeta(req, q), 'public, max-age=31536000, immutable');
    if (a === 'pad') return out(res, 200, await pad(q), 's-maxage=10');
    if (a === 'holdings') return out(res, 200, await holdings(q));
    if (a === 'config') return out(res, 200, { pad: PIN.pad || null, mint: PIN.mint || null, reserve: PIN.reserve || null, tag: TAG.toBase58(), things: THINGS.length, x: process.env.ANY_X || CFG.x || null }, 's-maxage=60');
    if (req.method === 'POST' && a === 'buildPad') return out(res, 200, await buildPad(req));
    if (req.method === 'POST' && a === 'buildLaunch') return out(res, 200, await buildLaunch(req));
    if (req.method === 'POST' && a === 'claim') return out(res, 200, await claim(req));
    if (req.method === 'POST' && a === 'receipt') return out(res, 200, await receipt(req));
    if (req.method === 'POST' && a === 'send') return out(res, 200, await sendTxs(req));
    return out(res, 404, { error: 'unknown action' });
  } catch (e) { return out(res, 400, { error: e.message || String(e) }); }
};
module.exports._t = { catalog, resolve, buildPad, buildLaunch, claim, receipt, tokenMeta, blocked, conn, setChain: v => { chainCache = { t: Date.now() + 1e9, v }; } };
