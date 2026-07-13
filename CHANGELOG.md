# Changelog

All notable changes to BitKopo are documented here.
Format: `## [version] — date`, sections: **Added**, **Changed**, **Fixed**, **Removed**.

---

## [1.4.0] — 2026-07-13

### Added
- **Simulated interest accrual** — interest now compounds over `simulatedDaysAhead` days using `computeInterestForDays()`; outstanding loan card shows simulated total with a purple ⏩ note showing how much is accrued interest
- **Interest committed on transactions** — draw/repay/repayWithBtc all call `accrueInterestToNow(prev, simNow())` before applying, so the loan balance is always accurate at the moment of the transaction
- **SIMULATION branding** — "SIMULATION" badge next to BitKopo name on Dashboard; "₿itKopo Simulator" on Onboarding; simulation disclaimer footer on Dashboard; page title updated to "BitKopo Simulator"

### Changed
- Package name renamed from `mkstack` to `bitkopo-simulator`
- `accrueInterest()` replaced with `accrueInterestToNow(state, nowMs)` — takes explicit simulated timestamp instead of `Date.now()`
- AGENTS.md project context updated to reflect simulator identity

---

## [1.3.0] — 2026-07-13

### Added
- **KYC onboarding via M-Pesa** — new 4th onboarding screen: user sends KSh 1 to Paybill 522522 / Account: VERIFY; simulates Safaricom Daraja M2B callback returning name + number; welcome screen on success
- **Verified identity stored** — `mpesaName`, `mpesaPhone`, `mpesaVerified` in WalletState; shown in More tab
- **5-tab nav** — collapsed from 7 tabs to Home / Bitcoin / Credit / History / More; Simulator, Learn, Settings live in a clean More menu
- **M-Pesa Send uses verified number only** — no free-text phone input; send always goes to the verified number on file
- **BTC deposit KYC notice** — On-Chain and Lightning deposit screens warn if M-Pesa not yet verified
- **More tab** — menu with Simulator, Learn, Settings + verified identity card

### Changed
- `localStorage` key bumped to `v5` (added `mpesaVerified`, `mpesaPhone`, `mpesaName`)
- Onboarding skip now jumps directly to the verify screen rather than bypassing it

---

## [1.2.0] — 2026-07-12

### Added
- **M-Pesa Send** — new "Send" tab in the Credit section; enter a Safaricom number and amount to cash out your M-Pesa balance; quick-amount buttons (500 / 1000 / 2000 / All); Safaricom number validation (07XX/01XX); receipt on success; recorded in History as 📱 Sent M-Pesa

### Added (earlier)
- **History tab** — full activity log showing every BTC buy, on-chain/Lightning deposit, BTC withdrawal, credit draw, M-Pesa repayment, and BTC collateral repayment; grouped by date with icons, amounts (+/-), and M-Pesa refs
- **Transaction log in WalletState** — `txHistory: Transaction[]` records every action with type, timestamp, KES/sats amounts, and refs; persisted to localStorage

### Changed
- Reorganised **Bitcoin tab** (formerly Buy) — now contains all Bitcoin actions: Buy (M-Pesa/On-Chain/Lightning) + Withdraw; **Credit tab** is now credit-only (Draw + Repay)
- `localStorage` key bumped to `v4` after wallet shape change (added `txHistory`)

### Fixed
- Withdraw BTC was orphaned in CreditActions with undefined variable refs; now fully removed and lives only in the Bitcoin tab

---

## [1.1.0] — 2026-07-12

### Added
- **Simulator: price going up AND down** — slider covers -80% to +200% (was drop-only); price change now feeds through to Dashboard live — LTV, credit, BTC value all update as you drag
- **Simulator: upside panel** — when price rises, shows BTC value gain, LTV drop, and extra credit unlocked with HODL message
- **Simulator: time fast-forward** — drag 0 to 2 years ahead (presets: Now / 1w / 1mo / 3mo / 6mo / 1yr / 2yr); global demo clock shifts alert calculations app-wide
- **Simulator: quick presets** — `-60%` `-40%` `-20%` `Now` `+50%` `+100%` `+150%`
- **Dashboard: persistent time chip** — purple "⏩ 3mo ahead" banner when demo clock is shifted; taps through to Simulator
- **Smart alerts** — app tracks BTC purchase history and loan draw date; repay nudge only fires after 30+ days holding and 14+ days with a loan
- **"Keep stacking" alert** — orange banner shown instead of repay nudge when user recently bought BTC or loan is fresh
- **Repay: opportunity cost warning** — when repaying with BTC, shows what those sats would be worth if BTC doubles or triples
- **Repay: M-Pesa as primary** — full-width "✅ Recommended" button; BTC option labelled "Advanced · reduces your BTC"
- **Repay: context-aware LTV nudge** — green at ≤25% LTV ("safest time"), red at >50% ("buffer already low")
- **Repay with BTC fully wired** — was silently broken; now correctly deducts sats and reduces loan interest-first then principal
- **Price source switcher** in Settings — Auto / On-Chain / Cached / Mock
- **In-app changelog** — "What's New" section in Settings
- **CHANGELOG.md + AGENTS.md context log** — full project history and AI session continuity

### Changed
- Simulator title changed from "Price Drop Simulator" to "Price Simulator"
- Simulator liquidation comparison only shown when price is falling, not on upside view
- Simulator header icon changes dynamically: 📉 / 📊 / 📈
- Simulator price slider tick marks now accurately positioned (0% = "Now" sits at correct position on track)
- Settings price override slider removed — Simulator is the single place for price simulation; Settings has an "Open Simulator" button instead
- `localStorage` key bumped to `v3` after wallet shape change (added `btcPurchaseHistory`, `loanDrawnAt`)

### Fixed
- "Repay with Bitcoin" button did nothing (handler was never wired up in Index.tsx)
- Price badge showed "CACHED" on every startup — switched from `initialData` to `placeholderData` so badge stays as `...` until live fetch completes, then shows "ON-CHAIN"
- Version badge showed v1.0.0 — now correctly reads `__APP_VERSION__` from Vite
- Settings tab crashed with "Slider is not defined" after accidental import removal
- Alert incorrectly told new BTC buyers to repay their loan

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
