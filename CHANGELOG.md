# Changelog

All notable changes to BitKopo are documented here.
Format: `## [version] — date`, sections: **Added**, **Changed**, **Fixed**, **Removed**.

---

## [1.1.0] — 2026-07-12

### Added
- **Simulator: price going up** — slider now covers -80% to +300% (was 0 to -80% only)
- **Simulator: upside panel** — when price rises, shows BTC value gain, LTV drop, and extra credit unlocked
- **Simulator: HODL message** — explains that holding Bitcoin grows your collateral and credit line automatically
- **Simulator: 7 quick presets** — `-60%` `-40%` `-20%` `Now` `+50%` `+100%` `+200%`
- **Repay: opportunity cost warning** — when repaying with BTC, shows current KES value of those sats plus what they'd be worth if BTC doubles or triples
- **Repay: M-Pesa recommended** — M-Pesa button is now full-width, listed first, with a "✅ Recommended" badge and tagline
- **Repay: BTC labelled "Advanced"** — second option clearly marked "Advanced · reduces your BTC"
- **Repay: context-aware LTV nudge** — green nudge at ≤25% LTV ("safest time"), red warning at >50% LTV ("buffer already low")
- **Repay with BTC wired up** — `handleRepayWithBtc` in Index.tsx now correctly deducts sats and reduces loan (interest-first, then principal)

### Changed
- Simulator header icon changes dynamically: 📉 red (down) / 📊 grey (flat) / 📈 green (up)
- Simulator liquidation comparison (Firefish/Binance) only shown when price is falling, not cluttering upside view
- Simulator title changed to "Price Simulator" (was "Price Drop Simulator")

---

## [1.0.0] — 2026-07 (initial release)

### Added
- **Core wallet state** — `WalletState` type, localStorage persistence (`bitkopo_wallet_v2`), all financial math (LTV, interest, conversions)
- **Onboarding** — 3-screen animated intro: Bitcoin as digital land → borrow don't sell → no liquidation ever
- **Dashboard** — M-Pesa balance card, BTC balance card, LTV meter with needle, credit stats grid (available credit, outstanding loan, daily/monthly interest, alert threshold), action buttons
- **Buy Bitcoin tab** — M-Pesa (simulated paybill 400200), on-chain (fake address), Lightning (fake invoice); quick amount buttons; receipt display
- **Credit tab** — Draw KES (quick amounts, new LTV preview), Repay with M-Pesa, Repay with BTC collateral (25%/50%/Full presets), Withdraw BTC
- **Simulator tab** — price drop scenarios vs Firefish/Binance liquidation thresholds
- **Education tab** — liquidation explainer, safe LTV ladder (10%/25%/50%/80%+), real platform comparison (Binance, Firefish, Debifi)
- **Settings tab** — language toggle, LTV alert threshold slider, price source switcher, BTC price override slider, version badge, demo reset
- **LTV alerts** — low LTV green banner (good repay opportunity) with Lower threshold / Disable alerts controls
- **High LTV info banner** — blue, dismissable, non-panicking; resets when LTV drops back below 80%
- **UTXOracle price feed** — real on-chain BTC price via CORS proxy; live KES rate via open.er-api.com
- **Price source badge** — ON-CHAIN (green pulse) / CACHED (yellow) / MOCK (grey) / SIM (purple)
- **BTC price override slider** — drag $10k–$200k to simulate any price; purple SIM badge shown on dashboard
- **English + Swahili** — full i18n, all UI text in `translations.ts`
- **Version badge** — Settings About section, reads from `__APP_VERSION__` injected by Vite

### Design decisions
- No liquidation, ever — core differentiator; even at 80%+ LTV Bitcoin is never sold, new draws just blocked
- Mobile-first, max-w-lg — designed for Kenyan smartphone users
- Bottom tab navigation — 6 tabs: Home / Buy / Credit / Sim / Learn / Settings
- Orange = Bitcoin, Green = M-Pesa/credit, Purple = simulated
- Interest shown as static daily/monthly estimates only — no live accrual ticker (reduces anxiety)
- CORS proxy always used for external API calls (`https://proxy.shakespeare.diy/?url=`)

---
