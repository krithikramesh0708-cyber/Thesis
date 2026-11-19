# Thesis

Write what you think will happen. Thesis finds the live Gemini prediction markets that pay if you're right, prices them as one basket, and lets you buy the whole thing in one tap.

Built for the University Blockchain Conference 2026 hackathon on Gemini Prediction Markets data.

## What it does

- **Type a thesis, get a basket.** "AI spending slows and rates stay high" becomes five to eight live markets, each with the side that wins under that view, a weight and a one-line reason. With a Jev key, TypeSafe AI's decision model judges every candidate market against the view and the legs, sides and weights come from its probabilities. With an Anthropic key, Claude picks them from the full catalog. Without either, a keyword matcher does a rougher job and says so.
- **Stories.** About 70 ready-made baskets are live at a time: economy and commodities, politics, team seasons, this week's game slates in eight leagues, and weather. Game, team, commodity and weather baskets rebuild themselves from whatever Gemini lists.
- **Build and publish your own.** Search every quotable market, pick sides and weights, see the price update live, and publish. Anyone can buy a published story, and its creator earns 1% of every buy.
- **Story Index.** The mid price of the whole basket, from 0 to 100: the sum of each market's weight times its mid. "No" legs use 1 minus the price.
- **Bid and ask.** Buying a unit costs every leg at its ask; selling returns every leg at its bid. Shown for each market and for the basket.
- **Tiered pools: choose your return, see your odds.** Each story runs a pool. Everyone's money buys the same basket, and the payout goes down a line: Tier 1 (+3%) is paid first, then Tier 2 (+5%), Tier 3 (+10%) and Tier 4 (+25%), and Uncapped takes everything left. If nobody holds Uncapped, the leftover is shared across the tiers. The page shows each tier like an options chain, with the chance of being paid in full and the likely result (the middle outcome) if you joined, both updating as people join.
- **Buy now.** The whole basket at today's ask, sellable any time at the bid, for people who don't want to wait for a pool.
- **Correlation-aware odds.** Markets in one story move together, so the pool's odds come from simulating correlated outcomes (a Gaussian copula) instead of assuming independence. Correlations are measured from two weeks of hourly price changes and blended with a prior for the kind of story.
- **Settlement.** When a held market resolves on Gemini, it counts as $1 or $0. Once every market in a position has resolved, you collect the payout and see which ones hit.
- **Portfolio.** Account value over time, gain per position, the markets inside each one, and a risk panel: your biggest single exposure, exposure by theme, markets shared across positions, and a story that hedges what you hold.
- **Alerts and limit orders.** Get told when an index crosses a level, or set aside cash to buy a side only if its price drops to your limit.
- **Charts and "why it moved".** One day of 5-minute prices, a week of 15-minute or a month of hourly, with each market's contribution to the change and a one-sentence explanation worked out from prices.
- **Leaderboard.** Biggest risers and fallers this week, community stories ranked by return since launch, and creators ranked by fees earned.
- **Share cards.** Every story link unfurls as an image with the live index and its markets.
- **Story tokens on Solana devnet.** Each story side (Whole, Safe, Bold) is its own SPL token. A buy mints tokens to your wallet; a sell burns them.

## How a pool works

1. **It opens** with a lock time everyone can see. Games lock at the first kickoff, weather the evening before the forecast day, markets settling within a week 27 hours before the first one settles, and everything else at Friday noon each week.
2. **People join a tier.** They can move tiers freely until lock, so there is no advantage to waiting, and withdraw until the last 30 minutes.
3. **It locks at a random moment in the last 30 minutes.** The random number is fixed when the pool opens and only its SHA-256 hash is shown; it is revealed at lock so anyone can check it. Deposits after the random close are refunded and moves after it are undone. This stops people timing the last move, like a candle auction.
4. **At lock, all the money buys the basket** at its ask.
5. **When every market resolves on Gemini,** the pool pays down the line and people collect.

**Why it balances itself.** Each tier's target return is fixed, but its risk depends on how much money is ahead of it and behind it. A crowded front of the line has little cushion, so its odds fall and Uncapped's expected return rises; a crowded Uncapped makes the capped tiers safer and Uncapped less rewarding. Because every tier's odds are shown live, money moves toward whichever side is the better deal until people settle at the risk level they actually want. Thinly funded tiers are left to depositors to judge; there are no forced limits.

**As derivatives:** a tier is a claim on a slice of the basket's payout. Uncapped is a call option on the pool struck at everything the capped tiers are owed; each capped tier is a capped, senior slice, like a tranche.

## Simulated depositors (demo)

So pools behave like live ones during the demo, simulated depositors join them over time and are labelled as simulated on every pool. The money they bring is a fifth of the last day's Gemini volume across the basket's markets, between $300 and $8,000. Arrivals bunch toward the lock, as real deposits do. Each one picks a tier from the odds it sees at that moment, by its appetite: cautious ones take the best target with at least a 90% chance of being paid in full, balanced ones the best average return among tiers with at least a 65% chance, and bold ones Uncapped unless it rarely makes a profit. Real deposits sit in the same pool and are paid by the same rules.

## Current state

| Part | State |
|---|---|
| Market data, index, bid and ask, charts | Live, from Gemini's public API |
| Settlement | Live: resolved Gemini contracts pay $1 or $0 |
| Thesis to basket | Jev (TypeSafe AI) or Claude with an API key; keyword fallback without one |
| Community stories and creator fees | Working; stored on the server in a local file |
| Tiered pools | Working on the server with practice money: shared pools, live odds, random close, settlement from Gemini results, plus labelled simulated depositors. The Solana vault that will hold the money is not built yet |
| Accounts | Email and password, scrypt-hashed, with 30-day httpOnly session cookies. Each user's practice account is saved on the server and follows them across devices |
| Buy now, sell, limit orders, alerts | Practice money, saved to the user's account on the server; orders and alerts run while the app is open |
| Story tokens | Built on Solana devnet; turned on once the treasury has devnet SOL (see below) |
| Wallet | A devnet keypair created on the server at sign-up and fixed after that. It's sent to the browser to sign burns, which is fine for devnet only; a real version would use an embedded wallet such as Privy |
| Orders on Gemini | Not built: buys don't place Gemini orders |

## On chain

- **Cluster:** Solana devnet. **Program:** the standard SPL Token program, `TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA`. There is no custom program.
- **Treasury:** one key that is mint authority for every story token and pays every fee, so users never need SOL. A sell is a burn signed by the user's wallet with the treasury as fee payer.
- **Mints** are created the first time each story side is bought. The `/chain` page lists the treasury address, its balance and every mint with explorer links.
- **Funding:** the devnet RPC faucet is closed, so send devnet SOL to the treasury address shown on `/chain` from faucet.solana.com. Until then, buys still work in the demo and say they weren't minted.
- The treasury key is read from `SOLANA_TREASURY_SECRET` (a JSON byte array) or created in `.data/solana-treasury.json`, which is not committed.

## How it works

- `lib/gemini.ts` reads Gemini's public prediction-market endpoints (events by ticker, events by category, candles). No API key. Responses are cached in memory and refreshed in the background.
- `lib/stories.ts` builds the ready-made stories and the history, and quotes the exact contracts a position holds, including settled ones.
- `lib/catalog.ts` is every quotable market, for search and for the thesis matcher. `lib/thesis.ts` sends the view and the catalog to Claude (`claude-opus-5-5`, structured JSON output, server-side refusal fallback) or falls back to keywords. With a Jev key it uses `lib/jev.ts` instead: one call asks which categories the view touches and whether a ready-made story says it, a second asks of up to 160 candidate markets whether the view makes each resolve Yes, No or neither.
- `lib/community.ts` stores published stories and creator fees. `lib/leaders.ts` builds the leaderboard.
- `lib/pool-math.ts` is the tier waterfall, the per-tier odds and the random close. `lib/pools.ts` runs the pools: lock schedule, deposits and moves, commit and reveal, locking and settlement.
- `lib/math.ts` works out every payout a basket can make and its chance: exact outcomes for independent legs, a deterministic Gaussian-copula simulation for correlated ones. `lib/corr.ts` estimates the correlations.
- `lib/risk.ts` works out exposure and the hedge suggestion. `lib/solana.ts` and `lib/chain-client.ts` mint and burn story tokens.
- `lib/store.ts` mirrors the signed-in user's account in the browser and saves every change to `app/api/account` (batched, with a version number so two tabs or devices can't silently overwrite each other; the newer save wins). `lib/auth.ts` and `lib/db.ts` hold users, sessions and accounts in SQLite. A position stores the exact contracts, Safe cap and correlations it was bought with, because stories re-pick their legs over time.
- `tests/` checks the pricing against brute-force enumeration and closed-form answers, the tier waterfall against worked examples, the random close, the risk maths and the mood reader. Run with `npm test`.

## Assumptions and risks

- **Fixed targets.** A tier's target return doesn't adjust to its risk. A crowded or poorly placed tier can lose money on average even when it is paid early; the chance of being paid in full falls when that happens, which is the signal to move.
- **Locked money.** Pool money can't leave between lock and settlement. Game and weather pools settle within days; weekly pools on long stories can hold money for weeks.
- **Trust.** In the intended design the app holds the Gemini positions and the story token is a receipt for a share of them. Holders trust the app, not the exchange. Today the tokens are receipts for practice-money positions.
- **Correlation.** Measured correlations on thin markets are noisy, so they are blended with a prior; team baskets assume legs move together strongly. The copula captures how often legs hit together, not every shape of dependence.
- **Thin markets.** When a contract has no two-sided quote, its mid is the last trade or the one quoted side, the missing side is estimated 5¢ away, and it is marked with an asterisk.
- **History.** The chart's shape comes from traded prices. Each market's line is shifted by a constant to end at its live mid, so moves are as traded and levels are anchored to now. Contracts that never trade are recorded once a minute while the server runs.
- **Keyword fallback.** Without an API key the thesis matcher only matches words and guesses one side for every market. Review before publishing.
- **Storage.** Users, sessions and accounts (`thesis.db`, SQLite built into Node), community stories, recorded prices and token mints all live in `DATA_DIR` (`.data/` by default). It must be on a persistent disk in production.
- **Trades are trusted from the browser.** The server checks that an account is well formed and never goes below zero cash, but it doesn't re-price each trade. Fine for practice money; before any real money or a user leaderboard, buys and sells should execute on the server.
- **No password reset or email verification yet.** Both need an email provider.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

### Deploy

Thesis is one Node server plus a SQLite file, so it needs a host that runs a long-lived container with a persistent disk: Railway, Fly.io, Render or any VPS. Serverless hosts such as Vercel don't keep a disk, so accounts would be lost.

```bash
docker build -t thesis .
docker run -p 3000:3000 -v thesis-data:/data thesis
```

On a host, deploy the Dockerfile, mount a volume at `/data`, and serve it over HTTPS (session cookies are `Secure` in production). The image has a health check at `/api/health`. Back up `/data/thesis.db` to keep accounts safe.

Optional environment variables: `AIMLAPI_KEY` for Jev thesis matching through AI/ML API (or `TYPESAFE_API_KEY` for TypeSafe's own endpoint, with `JEV_URL` and `JEV_MODEL` to override the endpoint and model), `ANTHROPIC_API_KEY` for Claude thesis matching, `SOLANA_TREASURY_SECRET` and `SOLANA_RPC_URL` for devnet tokens.

## Stack

Next.js (App Router, TypeScript), the Anthropic TypeScript SDK, `@solana/web3.js` and `@solana/spl-token`, Zod, Vaul for the buy sheet, Sonner for toasts, hand-written CSS and SVG charts.
