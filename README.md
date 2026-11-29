# ANY — launch a coin, pair it to anything

Static pages + one Vercel function (`api/any.js`). No build step, no database, no keys on the server.
Every transaction is built by the API and signed in the visitor's own wallet.

## Deploy (about 10 minutes)

1. **GitHub**: create a new repo (for example `any-pad`) and upload everything in this folder.
   Wait until GitHub says all files are uploaded before you press Commit.
   GitHub's web uploader takes 100 files at a time: upload `img/p` (210 coin pictures) in its own commits, or push with git / GitHub Desktop.
2. **Vercel**: Add New → Project → import the repo. Framework preset: **Other**. No build command, no output directory.
   Name the project `any-pad` so the site lands on `any-pad.vercel.app` (the share image points there).
   If you use another domain, ask Claude to rebuild the pages with `ANY_SITE=https://your-domain`.
3. **Environment variables** (Project → Settings → Environment Variables), then Redeploy:

| Variable | Needed | What it is |
|---|---|---|
| `RPC_URL` | yes | A Solana mainnet RPC URL from Helius, QuickNode or Triton. The public RPC rate-limits. |
| `BLS_KEY` | optional | Free key from data.bls.gov/registrationEngine. With it, grocery and pump prices come straight from the BLS in one request; without it they come from FRED's copy of the same series. |
| `ANY_PAD` | after step 4 | The launchpad id the console gives you. Until it is set, the site says "Launches open soon". |
| `ANY_X` | optional | Your X profile URL. Shows the X link in the menu. |
| `ANY_MINT` | optional | The $ANY contract address once it is live. Shows the $ANY pill on the home page and in the docs. |
| `ANY_RESERVE` | optional | Only if the piles live in a different wallet than the operator wallet. |
| `JUP_API_KEY` | optional | A free key from portal.jup.ag. Jupiter's keyless API is shared and rate-limited; with a key the server prices every token itself. Without it, the visitor's browser fills in any live price the server missed. |

4. **Open the launchpad**: go to `/console` on the live site, connect the operator wallet (Phantom),
   press **Open the ANY launchpad** and sign. Copy the id it prints into `ANY_PAD`, then Redeploy.
   `/launch` is now open: 1% of every curve trade goes to the operator wallet's LaunchLab vault.
5. **Rounds**: in `/console`, press **Claim fees**, type how much SOL to stack, **Plan**, then **Run the round**.
   It swaps each thing's share through Jupiter and writes one receipt memo per coin.

## Notes

- Never paste a private key or seed phrase anywhere. Everything is signed in the wallet.
- Prices: Jupiter (tokens, live), open.er-api.com (currencies, daily), US Bureau of Labor Statistics (groceries and pump prices, monthly), FRED (EIA daily energy spot prices, IMF monthly commodity prices, Census house prices and incomes). No keys needed.
- Each coin's default picture is the ANY box with its thing inside. For a token or a stock, `api/pic.js` draws it with the thing's real logo (Jupiter's copy for tokens, xStocks for stocks) and Vercel caches it; everything else uses `img/p/<thing>.png`, with currencies shown by their flag. No coin or currency is ever drawn as a made-up symbol.
- Local screenshots used sample prices because the build machine can't reach the price APIs. The live site reads real ones.
