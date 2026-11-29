// A coin's default picture when its thing has a real logo (a token or a share): the ANY box with that logo dropping
// in. Drawn once per thing and then kept by the CDN. If anything fails, the plain picture from /img/p is sent instead,
// which shows the ANY coin and the thing's ticker: never a made-up logo. Currencies use their flag pictures in /img/p.
const fs = require('fs'), path = require('path');
const THINGS = require('./any-things.json'), BY = Object.fromEntries(THINGS.map(t => [t.id, t]));
const CX = 256, CY = 167, R = 90;   // where the thing sits in the 512px box (see dev/cards.html)
const JUP = process.env.JUP_API_KEY ? 'https://api.jup.ag' : 'https://lite-api.jup.ag', JUPH = process.env.JUP_API_KEY ? { 'x-api-key': process.env.JUP_API_KEY } : {};
const MINT = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
let base = null, front = null;

async function get(url, ms = 6000, headers = {}) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(url, { signal: c.signal, headers: { 'user-agent': 'any-pad', ...headers } }); if (!r.ok) throw new Error('http ' + r.status); return r; } finally { clearTimeout(t); }
}
// the sharpest real logo: Jupiter's own copy for a token, the xStocks logo for a share
async function logoOf(id) {
  const t = BY[id], mint = t ? t.src && t.src.mint : id.startsWith('m-') && MINT.test(id.slice(2)) ? id.slice(2) : null;
  if (mint && (!t || t.cat === 'crypto' || t.cat === 'memes')) {
    try { const arr = await (await get(`${JUP}/tokens/v2/search?query=${mint}`, 5000, JUPH)).json(); const j = (Array.isArray(arr) ? arr : []).find(x => x.id === mint); if (j && j.icon) return j.icon; } catch { }
  }
  return t ? t.logo : null;
}

module.exports = async (req, res) => {
  const id = String(new URL(req.url, 'http://x').searchParams.get('id') || '').slice(0, 48), t = BY[id];
  const plain = () => { res.statusCode = 302; res.setHeader('location', '/img/p/' + (t ? t.id : 'coins') + '.png'); res.setHeader('cache-control', 'public, s-maxage=600'); res.end(); };
  if (t ? (!t.logo || t.cat === 'metals' || t.cat === 'money') : !(id.startsWith('m-') && MINT.test(id.slice(2)))) return plain();
  try {
    const sharp = require('sharp');
    base = base || fs.readFileSync(path.join(__dirname, 'pic-base.png')); front = front || fs.readFileSync(path.join(__dirname, 'pic-front.png'));
    const url = await logoOf(id); if (!url || !/^https:\/\//.test(url)) return plain();
    const buf = Buffer.from(await (await get(url)).arrayBuffer()); if (buf.length > 6e6) return plain();
    const d = R * 2, P = 8;
    const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${d}" height="${d}"><circle cx="${R}" cy="${R}" r="${R}" fill="#fff"/></svg>`);
    const ring = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${d + P * 2}" height="${d + P * 2}"><circle cx="${R + P}" cy="${R + P}" r="${R}" fill="none" stroke="#0f1311" stroke-opacity=".55" stroke-width="7.5"/></svg>`);
    const disc = await sharp(buf, { limitInputPixels: 4e7 }).resize(d, d, { fit: 'cover' }).ensureAlpha().composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
    const png = await sharp(base).composite([{ input: disc, left: CX - R, top: CY - R }, { input: ring, left: CX - R - P, top: CY - R - P }, { input: front, left: 0, top: 0 }])
      .png({ compressionLevel: 9, palette: true, colors: 192 }).toBuffer();
    res.statusCode = 200; res.setHeader('content-type', 'image/png'); res.setHeader('cache-control', 'public, max-age=86400, s-maxage=2592000, stale-while-revalidate=604800'); res.end(png);
  } catch { plain(); }
};
