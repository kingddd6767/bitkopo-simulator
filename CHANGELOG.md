# Changelog

All notable changes to BitKopo are documented here.
Format: `## [version] — date`, sections: **Added**, **Changed**, **Fixed**, **Removed**.

---

## [1.6.0] — 2026-07-12

### Removed
- **Settings price override slider** — removed the duplicate "Simulate BTC Price" slider from Settings; the Simulator tab is the single source of truth for price simulation
- `overridePrice` state fully removed from Index.tsx

### Changed
- Settings now shows a "Simulate price & time" card with an **Open Simulator** button that navigates directly to the Simulator tab
- Price simulation is now one place, one slider, one system — no more two competing overrides

---

## [1.5.0] — 2026-07-12

### Fixed
- Simulator price change now actually affects the Dashboard — LTV meter, credit available, BTC value, and all alerts update live as you drag the price slider
- Simulator receives `liveBtcPrice` as its baseline (not already-overridden price) so the % change always applies cleanly to the real price
- Price chip on Dashboard shows the change percentage (e.g. `+100%` in green, `-40%` in red) when Simulator price is active, not just "SIM"

### Changed
- `simulatedPriceChangePct` lifted from local Simulator state to global Index.tsx state, so it persists when switching tabs
- Demo reset now also resets the simulated price change back to 0%

---

## [1.4.0] — 2026-07-12

### Added
- **Time Fast-Forward slider** in Simulator tab — drag 0 to 2 years ahead; quick presets: Now / 1w / 1mo / 3mo / 6mo / 1yr / 2yr
- **Global demo clock** — `simulatedDaysAhead` is app-level state; shifts perceived "now" for all alert calculations across the whole app
- **Persistent time chip on Dashboard** — purple "⏩ 3mo ahead — demo clock is fast-forwarded" banner when time is shifted; tapping it navigates to Simulator to adjust
- **"Now" resets on demo reset** — `simulatedDaysAhead` resets to 0 when user resets demo data

### Changed
- `getLowLtvAlertType`, `daysSinceLastPurchase`, `daysSinceLoanDrawn` helpers now accept optional `nowMs` parameter so simulated time is injected cleanly

---

## [1.3.0] — 2026-07-12

### Added
- **BTC purchase history** — every buy and simulated deposit is now recorded in `btcPurchaseHistory[]` on the wallet (timestamp + sats)
- **Loan drawn timestamp** — `loanDrawnAt` records when the loan was first taken; cleared automatically when fully repaid
- **Smart alert logic** — `getLowLtvAlertType()` distinguishes between two low-LTV scenarios:
  - **Repay nudge** (green): held BTC for 30+ days AND loan is 14+ days old — genuinely a good time to pay down
  - **Buy more nudge** (orange): recently bought BTC or fresh loan — savings mode, not repay mode
- **"Keep stacking" alert** — new orange banner when LTV is low but user is in savings mode: "Your LTV is low — keep stacking! Consider buying more Bitcoin."

### Changed
- `localStorage` key bumped to `v3` to clear stale state after wallet shape change
- Alert system no longer incorrectly tells new buyers to repay their loan

### Fixed
- Alert was firing immediately after buying BTC even with no meaningful loan history, suggesting repayment when the user was clearly in savings mode

---

## [1.2.0] — 2026-07-12

### Added
- **In-app changelog** — "What's New" section in Settings shows recent changes grouped by version
- **Changelog policy** — future sessions always update CHANGELOG.md and bump version alongside changes

### Changed
- Repay tab: M-Pesa is now the clear primary option with "✅ Recommended" badge and tagline "Keep your Bitcoin. Pay from income."
- Repay tab: BTC collateral option moved to second, labelled "Advanced · reduces your BTC"
- Repay with BTC: context-aware LTV nudge — green at ≤25% LTV ("safest time"), red at >50% ("buffer already low")
- Repay with BTC: opportunity cost warning shows exactly what those sats would be worth if BTC doubles or triples

### Fixed
- Version badge in Settings was showing v1.0.0 due to stale build cache — now correctly reads from Vite-injected `__APP_VERSION__`
- `handleRepayWithBtc` was missing from Index.tsx — "Repay with Bitcoin" button silently did nothing; now fully wired up

---

## [1.1.0] — 2026-07-12

### Added
- **Simulator: price going up** — slider now covers -80% to +300% (was 0 to -80% only)
- **Simulator: upside panel** — when price rises, shows BTC value gain, LTV drop, and extra credit unlocked
- **Simulator: HODL message** — explains that holding Bitcoin grows your collateral and credit line automatically
- **Simulator: 7 quick presets** — `-60%` `-40%` `-20%` `Now` `+50%` `+100%` `+200%`
- **Repay: opportunity cost warning** — when repaying with BTC collateral, shows current KES value of those sats plus what they'd be worth if BTC doubles or triples
- **Repay: M-Pesa as primary** — M-Pesa button is now full-width, listed first, with a "✅ Recommended" badge and tagline "Keep your Bitcoin. Pay from income."
- **Repay: BTC labelled "Advanced"** — second option clearly marked "Advanced · reduces your BTC"
- **Repay: context-aware LTV nudge** — green nudge at ≤25% LTV ("safest time to use collateral"), red warning at >50% LTV ("buffer already low")
- **Repay with BTC fully wired** — `handleRepayWithBtc` in Index.tsx now correctly deducts sats and reduces loan (interest-first, then principal); was previously missing
- **AGENTS.md context log** — project context, architecture, design decisions and known quirks written to AGENTS.md so future AI sessions never lose context
- **CHANGELOG.md** — this file; changelog policy added to AGENTS.md so future sessions always update it

### Changed
- Simulator header icon and colour changes dynamically: 📉 red (price down) / 📊 grey (no change) / 📈 green (price up)
- Simulator liquidation comparison (Firefish/Binance) only shown when price is falling — not shown on upside view
- Simulator title changed from "Price Drop Simulator" to "Price Simulator"

---

## [1.0.1] — 2026-07-12

### Added
- **Price source switcher** in Settings — choose Auto / On-Chain / Cached / Mock; active source displayed with status and last-updated time
- **Version badge** in Settings About section — reads from `__APP_VERSION__` injected by Vite

### Fixed
- Forced price source override was being masked by stale `initialData` from localStorage cache
- CACHED badge would flash briefly on every page load before the live fetch settled — now suppressed until fetch completes
- Price refetch interval increased from 60s to 5 minutes to avoid hammering UTXOracle
- UTXOracle always fetched via CORS proxy (previously tried direct first, causing browser permission prompts for Tailscale Funnel domains)
- Restored missing `isPriceLive` variable that was accidentally dropped in a refactor
- `__APP_VERSION__` guarded with `typeof` check to prevent crash in preview environments where Vite define injection doesn't run

---

## [1.0.0] — 2026-06-25

### Added
- **Core wallet state** — `WalletState` type, localStorage persistence (`bitkopo_wallet_v2`), all financial math: LTV, interest accrual, sats↔KES conversions
- **Onboarding** — 3-screen animated intro: Bitcoin as digital land → borrow don't sell → no liquidation ever; skip button; dot navigation
- **Dashboard** — M-Pesa balance card (green), BTC balance card (orange), LTV needle meter, credit stats grid (credit available, outstanding loan, daily/monthly interest, alert threshold), Draw/Repay/Withdraw action buttons
- **Buy Bitcoin tab** — M-Pesa mode (simulated paybill 400200, account BITCOIN), on-chain mode (fake bc1q address), Lightning mode (fake lnbc invoice); quick amount buttons (500/1000/2000/5000); receipt display with M-Pesa reference
- **Credit tab** — Draw KES (quick amounts, new LTV preview after draw), Repay with M-Pesa (25%/50%/Full presets, new LTV preview), Repay with BTC collateral (25%/50%/Full presets based on sats needed), Withdraw BTC (address or invoice, LTV guard)
- **Simulator tab** — drag slider to simulate price drops; shows your LTV at each price; compares Firefish (50% liquidation) and Binance (83% liquidation) vs BitKopo (never liquidates)
- **Education tab** — liquidation explainer, safe LTV ladder (10% ideal / 25% comfortable / 50% max / 80%+ danger), real platform comparison: Binance Flexible Loans, Firefish, Debifi with minimums, LTV limits, custody model, and advice
- **Settings tab** — language toggle (EN/SW), LTV alert threshold slider (10–40%), demo reset with confirmation
- **LTV alert system** — low LTV green banner when BTC price rises and LTV drops below threshold (good repay opportunity); includes Lower threshold (−5%) and Disable alerts buttons
- **High LTV info banner** — blue, dismissable; shown when LTV ≥ 80%; educational and non-panicking ("most platforms would liquidate you — we won't"); resets when LTV drops back below 80% so it reappears next time
- **UTXOracle price feed** — real on-chain BTC price fetched via CORS proxy from `nutmix.note-teeth.ts.net/latest.json`; live KES/USD rate from open.er-api.com; fallback chain: live → cached (localStorage) → mock ($108,000)
- **Price source badge** on dashboard — ON-CHAIN (green pulse) / CACHED (yellow) / MOCK (grey) / SIM (purple)
- **BTC price override slider** — drag $10k–$200k in Settings to simulate any price; purple SIM badge shown on dashboard
- **English + Swahili i18n** — all UI text lives in `translations.ts`; never hardcoded in components
- **"Vibed with Shakespeare"** footer link in Settings

### Changed
- App renamed from **BitaKopi** to **BitKopo** (2026-06-25)
- Max loan cap lowered from KSh 1,000,000 to KSh 100,000 — keeps the demo educational and realistic for Kenyan micro-loans
- Interest display changed from live accrual ticker to static daily/monthly estimates — removes anxiety-inducing number that ticks up in real time
- LTV meter reworked from filled colour overlay to needle/gauge style

### Fixed
- Binance minimum corrected from ~$10–100 to $1 (actual product)
- LTV alert banner message clarified to show current LTV vs threshold (was ambiguous)
- localStorage key bumped from `v1` to `v2` after translation shape change to clear stale state

---

## [0.1.0] — 2026-06-17

- Project created with Shakespeare / MKStack template
- Initial scaffold: React 19, TailwindCSS 4, Vite, shadcn/ui, Nostrify

---
