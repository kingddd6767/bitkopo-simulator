# BitKopo — Product Specification

> **Bitcoin-Backed Savings & Credit for Kenya**
>
> Version 1.0 — July 2026

---

## Table of Contents

1. [Why BitKopo Exists](#1-why-bitkopo-exists)
2. [The Problem](#2-the-problem)
3. [The Solution](#3-the-solution)
4. [Core Principles](#4-core-principles)
5. [How It Works](#5-how-it-works)
6. [User Journey](#6-user-journey)
7. [Financial Model](#7-financial-model)
8. [User Interface](#8-user-interface)
9. [Identity & KYC](#9-identity--kyc)
10. [Bitcoin Operations](#10-bitcoin-operations)
11. [Credit Operations](#11-credit-operations)
12. [Repayment](#12-repayment)
13. [Alert System](#13-alert-system)
14. [Price Feed](#14-price-feed)
15. [Risk Management](#15-risk-management)
16. [Education](#16-education)
17. [Internationalisation](#17-internationalisation)
18. [Technical Architecture](#18-technical-architecture)
19. [Regulatory Considerations](#19-regulatory-considerations)
20. [Competitive Landscape](#20-competitive-landscape)
21. [Roadmap](#21-roadmap)
22. [Glossary](#22-glossary)

---

## 1. Why BitKopo Exists

Most Kenyans have no savings instrument that protects their purchasing power. The shilling loses value year after year. Land is illiquid and expensive. Bank accounts pay interest below inflation.

Bitcoin is the best savings technology ever created — scarce, portable, permissionless, and impossible to confiscate. But for Bitcoin to be *useful* as savings, you need to be able to access its value without selling it. Selling Bitcoin to pay rent is like selling land to buy groceries — it works once, then you have nothing.

BitKopo lets Kenyans **save in Bitcoin and borrow in KES**. Your Bitcoin stays in your account. You get cash when you need it. When Bitcoin's price rises, your collateral grows and you can borrow more — or repay cheaply. This is how the wealthy have used land and gold for generations. BitKopo brings that same strategy to every Kenyan with a phone.

---

## 2. The Problem

### 2.1 No Good Savings

- **M-Pesa**: convenient but not a savings tool. KES inflation erodes value.
- **Bank savings**: sub-inflation interest rates. Barriers to entry.
- **SACCOs/Chamas**: community-dependent, opaque, limited liquidity.
- **Land**: illiquid, expensive entry, subject to title fraud.

### 2.2 Bitcoin Holders Can't Access Value Without Selling

Kenyans who discover Bitcoin face a dilemma: they believe in it long-term, but they need KES *now* for school fees, rent, medical bills, or business capital. Their only option is to sell — permanently giving up their position.

### 2.3 Existing Lending Platforms Are Dangerous

Platforms like Binance Loans, Firefish, and others offer Bitcoin-backed lending, but they all have **liquidation**: if the BTC price drops below a threshold, the platform automatically sells your Bitcoin to cover the loan. This is devastating, permanent, and often happens at the worst possible time (during a crash).

- **Binance Flexible Loans**: liquidates at 83% LTV. Custodial — Binance holds your BTC.
- **Firefish**: liquidates at 50% LTV. Non-custodial, but still auto-sells via pre-signed transactions.
- **Debifi**: liquidates at 50% LTV. Multisig non-custodial, but $20,000 minimum.

Kenyan users — often with small amounts and limited financial literacy — are the most vulnerable to liquidation.

---

## 3. The Solution

**BitKopo is a Bitcoin savings and credit product that never liquidates.**

| Feature | BitKopo | Others |
|---|---|---|
| Liquidation | **Never** | Automatic at 50–83% LTV |
| Minimum | **KSh 1** (~$0.01) | $1–$20,000 |
| Payout | **KES via M-Pesa** | USDT, EUR, USDC (need P2P) |
| Language | **English + Swahili** | English only |
| Target user | **Kenyan smartphone owners** | Global crypto traders |
| KYC | **M-Pesa identity** (Safaricom name lookup) | ID documents, selfies |

### The Core Guarantee

> **Your Bitcoin is always yours. We block new draws at 80% LTV — but we never sell your Bitcoin. Ever.**

When Bitcoin's price drops and your LTV gets high, other platforms panic-sell your collateral. BitKopo simply pauses new credit draws. Your Bitcoin sits safely in your account. When the price recovers — as it historically has, every time — your position is intact and you can borrow again.

---

## 4. Core Principles

### 4.1 No Liquidation, Ever

This is the product's reason for existence. It is not a feature — it is the *identity*. Every design decision serves this principle. The UI constantly reinforces it: the green "🔒 No Liquidation. Ever." badge is always visible.

### 4.2 Bitcoin is Land

BitKopo's educational philosophy frames Bitcoin as "digital land" — scarce, valuable, and something you accumulate and hold across generations. You don't sell land to pay for groceries. You borrow against it. This mental model resonates deeply in Kenya, where land ownership is the primary form of inter-generational wealth.

### 4.3 Mobile-First, M-Pesa Native

Every interaction is designed for a Kenyan smartphone screen (~360–414px width). KES is the primary currency. M-Pesa is the payment rail. Swahili is a first-class language.

### 4.4 Education Before Action

Users must understand LTV, interest, and the no-liquidation guarantee *before* they can borrow. The onboarding flow, the Education tab, the LTV meter, and the Simulator all exist to build financial literacy.

### 4.5 Repay from Income, Not Collateral

The entire UX is biased toward repaying loans with M-Pesa (income) rather than burning Bitcoin collateral. When users choose to repay with BTC, the app shows opportunity cost warnings and labels it "Advanced · Last Resort Only."

---

## 5. How It Works

### 5.1 The Cycle

```
┌─────────────────────────────────────────────────────┐
│                                                     │
│   1. SAVE                                           │
│   User buys Bitcoin with M-Pesa                     │
│   BTC is held as collateral                         │
│                                                     │
│   2. BORROW                                         │
│   User draws KES against their Bitcoin              │
│   Funds arrive instantly via M-Pesa                 │
│   Interest accrues at 15% per year                  │
│                                                     │
│   3. REPAY                                          │
│   User repays loan via M-Pesa (recommended)         │
│   Or burns BTC collateral (last resort)             │
│   Interest is always cleared first                  │
│                                                     │
│   4. GROW                                           │
│   Bitcoin price rises → collateral value grows      │
│   Credit line expands automatically                 │
│   User can borrow more or repay cheaply             │
│                                                     │
│   ↻ Repeat                                          │
│                                                     │
└─────────────────────────────────────────────────────┘
```

### 5.2 The Safety Net

If Bitcoin's price drops:

- **LTV rises** — the loan is now a larger fraction of the collateral.
- **At 80% LTV**: new credit draws are blocked.
- **At any LTV**: Bitcoin is **never** sold. The user waits for recovery.
- The user can always: (a) repay some loan to reduce LTV, (b) deposit more BTC to increase collateral, or (c) simply wait.

---

## 6. User Journey

### 6.1 Onboarding (3 screens + verification)

**Screen 1 — "Bitcoin is Digital Land"**
> Bitcoin is scarce, portable, and nobody can take it from you. Just like owning land, the goal is to HOLD it — not sell it. Every Kenyan deserves a piece of the most powerful savings technology ever created.

**Screen 2 — "Don't Sell — Borrow Against It"**
> When you need KES, you do NOT have to sell your Bitcoin. You can use it as collateral and borrow against it. Your Bitcoin stays safe, and you get cash. This is how the wealthy have used land and gold for generations.

**Screen 3 — "We NEVER Sell Your Bitcoin"**
> Many platforms will automatically sell your Bitcoin if the price drops — this is called liquidation. BitKopo is different: No matter what the price does, your Bitcoin stays in your account. Always.

**Screen 4 — M-Pesa Identity Verification**
> Send KSh 1 to Paybill [number], Account: VERIFY. Safaricom will share your registered name with us — no ID upload needed.

The verification flow uses Safaricom's Daraja API (M2B callback). When the user sends KSh 1, Safaricom returns their registered name and phone number. This serves as lightweight KYC: the user's identity is confirmed through their existing M-Pesa registration, which already includes national ID verification done by Safaricom.

### 6.2 Dashboard (Home)

After onboarding, the user lands on the Dashboard — the nerve centre of the app:

- **M-Pesa Balance** — tappable green card showing KES balance, expandable to send M-Pesa
- **Bitcoin Held** — orange card showing BTC balance in BTC, sats, and KES equivalent
- **BTC Price** — live price chip with source indicator (ON-CHAIN / CACHED / MOCK)
- **LTV Meter** — segmented gauge bar with needle (0–49% green, 50–69% yellow, 70–79% orange, 80%+ red)
- **Loan Breakdown** — Principal / Interest owed / Total owed, with a note that interest is always repaid first
- **Credit Available** — how much KES the user can still draw
- **Daily/Monthly Interest** — static estimates of current interest cost
- **Action Buttons** — Draw KES / Repay / Withdraw BTC
- **Smart Alert Banners** — contextual nudges (see [Alert System](#13-alert-system))
- **No Liquidation Badge** — always visible: "🔒 No Liquidation. Ever."

### 6.3 Ongoing Use

The user's ongoing interaction follows a natural rhythm:

1. **Buy Bitcoin** when they have spare KES (e.g. after payday)
2. **Draw KES** when they need cash (school fees, emergency, business)
3. **Watch their position** — LTV meter, price, credit available
4. **Repay** when they have income — the app nudges them at optimal times
5. **Explore scenarios** — the Simulator lets them see "what if BTC goes up 50%?" or "what if it drops 40%?"

---

## 7. Financial Model

### 7.1 Key Parameters

| Parameter | Value | Rationale |
|---|---|---|
| Annual interest rate | **15%** | Competitive with Kenyan microfinance (20–30% typical). Sustainable for the business. |
| Daily interest rate | **15% ÷ 365 = 0.0411%** | Accrues daily on the total outstanding (principal + accrued interest). |
| Interest compounding | **Daily** | Interest accrues on (principal + previously accrued interest). |
| Maximum LTV | **80%** | New draws blocked at this level. No liquidation above it either. |
| Maximum loan | **KSh 100,000** | Initially capped to manage risk exposure while the product scales. |
| Minimum draw | **KSh 1** | Ultra-low floor to encourage experimentation and learning. |

### 7.2 Interest Calculation

Interest accrues daily on the total outstanding balance (principal + already-accrued interest):

```
daily_interest = (principal + accrued_interest) × (1 + 0.15/365) − (principal + accrued_interest)
```

Or equivalently, for `n` days of compound interest:

```
interest_for_n_days = total_loan × ((1 + 0.15/365)^n − 1)
```

Interest is **committed** (written to state) before every transaction that changes the loan balance: draws, repayments, and BTC collateral repayments. Between transactions, interest is displayed as a static daily/monthly estimate to avoid anxiety-inducing real-time ticking.

### 7.3 LTV Calculation

```
LTV = total_loan_kes ÷ collateral_value_kes
```

Where:
- `total_loan_kes = principal + accrued_interest`
- `collateral_value_kes = btc_sats ÷ 100,000,000 × btc_price_usd × usd_kes_rate`

### 7.4 Credit Available

```
max_borrowable = min(collateral_value_kes × 0.80, KSh 100,000)
credit_available = max(0, max_borrowable − total_loan_kes)
```

### 7.5 Repayment Waterfall

When the user repays any amount:

1. **Interest is cleared first.** The full repayment amount goes toward accrued interest.
2. **Remaining amount reduces principal.** Only after all interest is paid off does the repayment touch the principal.
3. If the repayment exceeds the total owed, the excess is returned (not applied).

This is critical to communicate to users. The UI shows the interest owed separately and explains: *"When you repay, interest is cleared first."*

### 7.6 Revenue Model

BitKopo earns revenue from the interest spread:

- **Cost of capital**: BitKopo must source Bitcoin to lend against (or hold it on behalf of users). This has a cost — either opportunity cost of holding BTC, or borrowing cost from LPs.
- **Interest income**: 15% APR on outstanding loans.
- **No fees**: No origination fees, no withdrawal fees, no hidden charges. Revenue comes purely from the interest rate.

---

## 8. User Interface

### 8.1 Design Language

| Element | Value |
|---|---|
| Layout | Mobile-first, `max-w-lg` centered |
| Min viewport | ~360px (entry-level Android smartphones) |
| Navigation | Bottom tab bar — 5 tabs: Home / Bitcoin / Credit / History / More |
| Colour: Bitcoin | **Orange** (`orange-500`) |
| Colour: M-Pesa/Credit | **Green** (`green-600`, `emerald-600`) |
| Colour: Simulation/Demo | **Purple** |
| Colour: Danger/Liquidation | **Red** |
| Typography | System sans-serif. Bold/black weights for numbers and headings. |
| Corners | `rounded-2xl` on cards, `rounded-xl` on inputs and badges |
| Iconography | Emoji-based (₿, 📱, 💸, 💰, 🔒, ⬆️, etc.) — universally understood, no icon library needed |
| i18n | All text from `translations.ts`. English + Swahili. |

### 8.2 Tab Structure

| Tab | Purpose |
|---|---|
| **Home** (🏠) | Dashboard: balances, LTV, price, alerts, quick actions |
| **Bitcoin** (₿) | Buy BTC (M-Pesa / On-Chain / Lightning), Withdraw BTC |
| **Credit** (💸) | Draw KES, Repay (M-Pesa or BTC), Send M-Pesa |
| **History** (📋) | Full activity log, grouped by date |
| **More** (⋯) | Price Simulator, Learn, Settings, verified identity |

### 8.3 Key UI Components

**LTV Meter** — A horizontal segmented gauge bar with a needle indicator:
- Green: 0–49% (Safe Zone)
- Yellow: 50–69% (Caution)
- Orange: 70–79% (High Risk)
- Red: 80%+ (Hard Cap — draws blocked)

A white needle slides along the bar to show the current LTV. The needle animates smoothly. A triangle pointer sits below the needle. At >100% LTV, the needle pulses red at the right edge.

**Loan Breakdown Card** — Shows three rows:
1. Principal (the original amount borrowed)
2. ⚡ Interest owed (highlighted in yellow when > 0)
3. Total owed (bold, separated by a divider line)
Plus a yellow callout: "When you repay, interest is cleared first."

**Price Chip** — Displays the current BTC price in both USD and KES, with a source badge:
- 🟢 ON-CHAIN (live, pulsing green dot) — price from UTXOracle on-chain feed
- 🟡 CACHED (yellow dot) — last fetched price from localStorage
- ⚫ MOCK (grey dot) — hardcoded fallback price
- 🟣 SIM (purple dot) — simulated/overridden price

---

## 9. Identity & KYC

### 9.1 M-Pesa Identity Verification

BitKopo uses Safaricom's Daraja API for lightweight KYC:

1. User sends **KSh 1** to the BitKopo Paybill number.
2. Safaricom triggers an **M2B (Merchant-to-Business) callback** containing the sender's registered name and phone number.
3. BitKopo stores this as the verified identity.

**Why this works:**
- Every Safaricom M-Pesa user has already completed national ID verification with Safaricom (a legal requirement in Kenya).
- The KSh 1 payment proves the user controls the phone number.
- The name returned by Safaricom is the legal registered name.
- No ID documents, selfies, or manual review needed.

### 9.2 Verified Identity Usage

- The verified name and phone are displayed in the More tab.
- M-Pesa transactions (draws, repayments, sends) use the verified phone number.
- Bitcoin deposits require identity verification first (shown as a warning on On-Chain and Lightning deposit screens).
- The verified identity could be used for AML/CTF compliance reporting if required by regulators.

### 9.3 Future KYC Enhancements

- **Tiered KYC**: higher loan limits with additional verification (e.g. national ID scan).
- **Business accounts**: for SMEs using BitKopo for working capital.
- **M-Pesa statement analysis**: to assess repayment capacity.

---

## 10. Bitcoin Operations

### 10.1 Buying Bitcoin

**Via M-Pesa (primary method):**
1. User enters a KES amount.
2. App shows the BTC equivalent at the current price (sats + BTC).
3. User confirms → KSh is debited from M-Pesa balance → BTC is credited.
4. M-Pesa receipt generated with reference number.

Quick amount buttons: KSh 500 / 1,000 / 2,000 / 5,000.

**Via On-Chain deposit:**
- App generates a Bitcoin address for the user.
- User sends BTC from any external wallet.
- Requires completed M-Pesa identity verification.

**Via Lightning:**
- App generates a Lightning invoice.
- User pays from any Lightning wallet.
- Requires completed M-Pesa identity verification.

### 10.2 Withdrawing Bitcoin

- User enters a BTC amount and a destination address (on-chain) or invoice (Lightning).
- App shows the remaining BTC balance and new LTV after withdrawal.
- **LTV guard**: withdrawal is blocked if it would push LTV above 80% with an outstanding loan.
- Withdrawal receipt generated.

### 10.3 Bitcoin Custody

> **This is the most important architectural decision in the product.**

Options (to be decided during real product development):

1. **Custodial**: BitKopo holds all user BTC in a hot/cold wallet. Simplest for users, highest trust requirement.
2. **Multi-sig custodial**: BitKopo holds 2-of-3 keys (user, BitKopo, recovery partner). Better security, more complex.
3. **Non-custodial with pre-signed transactions**: User holds their own keys with pre-signed liquidation transactions (not applicable here since BitKopo doesn't liquidate — this option needs rethinking for a no-liquidation model).

For the initial product, **custodial with cold storage** is likely the pragmatic choice, with a clear roadmap to multi-sig. The no-liquidation model means the custody risk is *only* about security (hack/theft), not about algorithmic selling of the user's BTC.

---

## 11. Credit Operations

### 11.1 Drawing KES

1. Interest is accrued (committed to state) at the moment of the draw.
2. The draw amount is added to the principal.
3. KES is credited to the user's M-Pesa balance.
4. `loanDrawnAt` timestamp is set (if first draw) for smart alert calculations.

**Guards:**
- LTV must be below 80% after the draw.
- Total loan must not exceed KSh 100,000.
- Minimum draw: KSh 1.

**UX:**
- Quick draw amounts: KSh 1,000 / 5,000 / 10,000 / 50% of available credit.
- "New LTV after draw" preview shown as user types.
- Receipt with M-Pesa reference.

### 11.2 Sending M-Pesa

Users can send their M-Pesa balance to any Safaricom number (simulating cash-out):
- Sends only to the verified phone number on file (security measure).
- Quick amounts: KSh 500 / 1,000 / 2,000 / All.
- Receipt on success.

This is how drawn KES becomes spendable in the real economy.

---

## 12. Repayment

### 12.1 Repay with M-Pesa (Recommended)

The primary and recommended repayment method. The UX strongly encourages this:

1. User enters an amount or selects a quick preset (25% / 50% / Full).
2. Interest is accrued at the moment of repayment.
3. **Repayment waterfall**: interest is cleared first, then principal.
4. M-Pesa balance is debited.
5. "New LTV after repay" preview shown.
6. Receipt with M-Pesa reference.

**UX emphasis:**
- "✅ Recommended" badge on M-Pesa repay button.
- Tagline: "Keep your Bitcoin. Pay from income."
- Loan breakdown shows interest owed separately with the note: *"Your repayment clears interest first (KSh X), then reduces the principal."*

### 12.2 Repay with Bitcoin Collateral (Last Resort)

This option burns BTC to pay down the loan. It is **strongly discouraged** in the UI:

- Labelled "Advanced · reduces your BTC."
- Yellow warning: "⚠️ Last Resort Only — This permanently reduces your Bitcoin. Every sat you burn today could be worth far more tomorrow."
- **Opportunity cost display**: "Those 50,000 sats are worth KSh 7,200 today. If BTC doubles: KSh 14,400. If BTC triples: KSh 21,600. Are you sure you can't repay with M-Pesa instead?"
- **Context-aware LTV nudge**: at low LTV (≤25%), a green message says "safest time to use BTC collateral." At high LTV (>50%), a red message warns "your safety buffer is already low."
- Quick presets: 25% / 50% / Full (of sats needed to clear loan).

**Mechanics:**
1. Interest is accrued at the moment of repayment.
2. BTC is valued at the current price → KES equivalent.
3. Repayment waterfall: interest first, then principal (same as M-Pesa).
4. Sats are deducted from the user's BTC balance.

### 12.3 When the Loan is Fully Repaid

- `loanDrawnAt` is reset to `null`.
- `interestAccruedKes` is reset to 0.
- The "Draw Available" alert may fire, nudging the user to use their now-free credit line.

---

## 13. Alert System

BitKopo has a smart, contextual alert system that nudges users at the right moment — never nagging, always helpful.

### 13.1 Alert Types

| Alert | When | Colour | Message |
|---|---|---|---|
| **Draw Available** 🏦 | Has BTC, no loan, credit ≥ KSh 100 | Emerald | "You have KSh X available to borrow." |
| **Repay or Draw** 🎯 | LTV < 10%, held 30+ days, loan 14+ days old | Blue | "Your LTV is only X% — great time to repay or draw more." |
| **Repay Opportunity** 🎉 | LTV below threshold (10–40%), held 30+ days, loan 14+ days old | Green | "Great time to repay! Your LTV is now X%." |
| **Buy More Bitcoin** ₿ | LTV below threshold but recently bought BTC (< 30 days) or fresh loan (< 14 days) | Orange | "Your LTV is low — keep stacking!" |
| **High LTV Info** ℹ️ | LTV ≥ 80%, has a loan | Blue | "Most platforms would liquidate you here — we won't." |

### 13.2 Alert Intelligence

The system considers multiple factors:

- **LTV level** — must be below the user's chosen threshold (default 25%).
- **Time holding BTC** — at least 30 days since last purchase (the user is a "holder," not just buying to borrow immediately).
- **Loan age** — at least 14 days since the draw (not a same-day nudge to repay what they just borrowed).
- **Alert enabled** — user can toggle alerts on/off.
- **Alert threshold** — configurable from 10% to 40% LTV (default 25%).

### 13.3 Alert Controls

Every alert banner includes:
- A primary action button (e.g. "Repay", "Draw KES", "Buy More Bitcoin").
- A "Lower alert to X%" button (reduces threshold by 5%).
- A "Disable alerts" button.

The **High LTV info banner** is dismissable (✕ button) and reappears only when LTV drops below 80% and then rises above it again — so it fires once per "episode."

---

## 14. Price Feed

### 14.1 BTC/USD Price

**Primary source: UTXOracle** — an on-chain Bitcoin price oracle that derives the BTC/USD price from Bitcoin block data itself (no external API dependency, no single point of failure).

- Endpoint: `https://nutmix.note-teeth.ts.net/latest.json`
- Returns: `{ price_usd: number, date: string, updated_at: string }`
- Refreshes every 5 minutes.

**Fallback chain:**
1. Live UTXOracle fetch (via CORS proxy).
2. Cached price from localStorage.
3. Mock price: $108,000 (hardcoded).

### 14.2 USD/KES Rate

**Source: open.er-api.com** — a free, open exchange rate API.

- Endpoint: `https://open.er-api.com/v6/latest/USD`
- Returns KES rate in `rates.KES`.
- Fallback: hardcoded 130 KES/USD.

### 14.3 Price Source Control

Users can override the price source in Settings:
- **Auto** (default) — tries on-chain, falls back to cached, then mock.
- **On-Chain** — forces UTXOracle fetch (falls to mock on failure).
- **Cached** — uses the last successfully fetched price.
- **Mock** — uses the hardcoded $108,000.

### 14.4 Price Display

The Dashboard shows a price chip with the current BTC price in USD and KES, plus a source indicator badge. The badge suppresses "CACHED" flash on initial page load by showing "..." until the first live fetch completes.

---

## 15. Risk Management

### 15.1 BitKopo's Risk (as the Lender)

Since BitKopo never liquidates, it carries the risk that a user's loan could exceed their collateral value if BTC price drops far enough:

- **At 80% LTV**: new draws are blocked. Interest continues to accrue.
- **At 100% LTV**: the loan equals the collateral. BitKopo is underwater.
- **Above 100% LTV**: the loan exceeds the collateral. BitKopo has a real loss on its books.

**Mitigations:**
1. **Low max loan (KSh 100,000)** — limits individual exposure.
2. **15% interest rate** — generates a buffer against price drops. Over time, interest income from the portfolio offsets losses from underwater positions.
3. **Behavioural nudges** — the alert system encourages repayment at low LTV. Users who repay early reduce BitKopo's exposure.
4. **Portfolio diversification** — losses from some users' underwater positions are offset by profitable positions and interest income across the portfolio.
5. **Reserve fund** — a portion of interest income should be reserved for underwater positions.
6. **Dynamic max LTV** — future enhancement: lower the max LTV during high-volatility periods.

### 15.2 User's Risk

- **Interest accrual** — the loan grows over time. A small loan at 15% APR becomes meaningful if held for years without repayment.
- **Opportunity cost of BTC repayment** — burning BTC to repay means missing future upside.
- **Custodial risk** — if BitKopo is custodial, users trust BitKopo to safeguard their BTC.
- **Regulatory risk** — regulatory changes in Kenya could affect the product.

### 15.3 What Users Can Never Lose

**Their Bitcoin.** This is the absolute guarantee. No matter what the price does, no matter how high the LTV goes, the user's BTC stays in their account. They may owe interest. They may be blocked from new draws. But their Bitcoin is never sold.

---

## 16. Education

The Education tab ("Learn") exists to prepare users for the broader Bitcoin lending ecosystem, specifically the risks of platforms that *do* liquidate.

### 16.1 Content Sections

1. **How This App Is Different** — explains the no-liquidation guarantee.
2. **What Liquidation Means** — detailed explanation of how liquidation works on other platforms, with a visual example (50% LTV → 40% price drop → 83% LTV → liquidated).
3. **Safe LTV Ladder**:
   - 🟢 10% — Ideal. Safe against any realistic crash.
   - 🟡 25% — Comfortable. Good buffer for volatility.
   - 🟠 50% — Maximum on any real platform.
   - 🔴 80%+ — Danger Zone. Never go here on real platforms.
4. **Real Platform Comparison** — Binance, Firefish, Debifi with pros/cons/advice.
5. **Golden Rule** — "Stay below 50% LTV on any platform. The lower the better. At 10% LTV you are essentially safe from any realistic price crash."

### 16.2 Price Simulator

A dedicated tool (accessible from More tab) that lets users explore hypothetical scenarios:

**Price slider:** -80% to +200% of the current price, with quick presets (-60%, -40%, -20%, Now, +50%, +100%, +150%).

**Time slider:** 0 to 2 years ahead, with presets (Now, 1w, 1mo, 3mo, 6mo, 1yr, 2yr). Shifts the demo clock globally — all interest accrual and alerts update in real-time.

**Shows:**
- Simulated BTC price in USD and KES.
- Your LTV at the simulated price.
- BTC value change.
- Extra credit unlocked (on upside).
- What other platforms would do at this price (Firefish: liquidated at 50%, Binance: liquidated at 83%, BitKopo: 🔒 YOURS).

The Simulator reinforces the core lesson: even in worst-case scenarios, your Bitcoin is safe with BitKopo.

---

## 17. Internationalisation

### 17.1 Languages

- **English** — default.
- **Kiswahili** — complete translation of all UI text.
- Language can be switched at any time in Settings.

### 17.2 Translation Architecture

All UI text lives in a single `translations.ts` file with `en` and `sw` objects. Components never hardcode strings — they always reference translation keys. Some translation values are functions that interpolate dynamic data (e.g. `lowLtvAlertTitle: (currentLtv: number) => ...`).

### 17.3 Future Languages

The architecture supports adding any language by adding a new object to `translations.ts`. Potential additions:
- Sheng (Kenyan slang — high engagement value for urban youth)
- French (for East African Francophone markets)

---

## 18. Technical Architecture

### 18.1 Current State (Simulator)

The simulator is a client-side-only React app:
- **React 19** + TypeScript
- **TailwindCSS 4** + shadcn/ui components
- **Vite** bundler
- **All state in localStorage** — no backend, no database
- **All transactions simulated** — no real Bitcoin or KES moves

### 18.2 Real Product Architecture

The real product requires:

**Backend:**
- **User accounts** — linked to M-Pesa verified identity.
- **BTC custody** — hot wallet for quick operations, cold storage for majority of funds.
- **Loan ledger** — double-entry bookkeeping for all credit operations.
- **Interest engine** — daily accrual computation, batch processing.
- **M-Pesa integration** — Safaricom Daraja API for payments (C2B, B2C, M2B).
- **Bitcoin node** — for on-chain deposits and withdrawals.
- **Lightning node** — for Lightning deposits and withdrawals.
- **Price feed** — UTXOracle (primary), with exchange price feeds as backup.
- **Exchange rate** — open.er-api.com or similar for USD/KES.

**Mobile:**
- **PWA or native app** (Capacitor wrapper for app stores).
- **Offline-capable** — cache last-known balances and prices.
- **Push notifications** — for repay opportunity alerts, transaction confirmations.
- **USSD fallback** — for users without smartphones (Safaricom USSD API).

**Infrastructure:**
- **KYC service** — Safaricom Daraja M2B verification.
- **AML/CTF monitoring** — transaction monitoring for regulatory compliance.
- **Audit trail** — complete, immutable log of all operations.
- **Backup & recovery** — for custodial BTC and user data.

### 18.3 Key Technical Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Interest calculation | Compound daily, commit-before-transaction | Accurate, fair, and prevents manipulation |
| Repayment waterfall | Interest first, then principal | Industry standard; protects revenue |
| LTV calculation | Total loan (incl. interest) ÷ collateral value | Interest must be included — it's real debt |
| Price source | UTXOracle (on-chain) | Decentralised, no single API dependency |
| Max LTV hard cap | 80% | Blocks draws, never sells BTC |
| Max loan | KSh 100,000 | Manageable risk for initial product |
| KYC | M-Pesa Daraja M2B | Leverages Safaricom's existing KYC |

---

## 19. Regulatory Considerations

### 19.1 Kenya-Specific

- **Capital Markets Authority (CMA)** — Bitcoin is not currently regulated as a security in Kenya, but CMA has shown interest in crypto regulation. BitKopo should engage proactively.
- **Central Bank of Kenya (CBK)** — has issued warnings about crypto but no outright ban. BitKopo's lending model may fall under microfinance regulation.
- **M-Pesa/Safaricom** — partnership or licensing required for Daraja API access and Paybill registration.
- **Data Protection Act 2019** — user data (M-Pesa identity, transaction history) must comply with Kenya's data protection law.
- **Anti-Money Laundering** — transaction monitoring and suspicious activity reporting required.

### 19.2 Approach

BitKopo should:
1. Register as a microfinance institution or seek appropriate licensing.
2. Partner with Safaricom for official Daraja API access.
3. Implement AML/CTF transaction monitoring.
4. Maintain clear terms of service that explain custody, interest, and the no-liquidation guarantee.
5. Engage with CMA and CBK proactively as crypto regulation evolves.

---

## 20. Competitive Landscape

### 20.1 Direct Competitors (Bitcoin-Backed Lending)

| Platform | Min Loan | LTV | Liquidation | Payout | Custody |
|---|---|---|---|---|---|
| **BitKopo** | KSh 1 | 80% max | **Never** | KES (M-Pesa) | Custodial |
| Binance Flex | ~$1 | 83% | Auto-sell | USDT | Custodial |
| Firefish | ~$1,000 | 50% | Pre-signed | EUR/USDC | Non-custodial |
| Debifi | ~$20,000 | 50% | Multisig | Multiple | Non-custodial |

### 20.2 Indirect Competitors (Kenyan Credit)

| Product | Interest | Collateral | Access |
|---|---|---|---|
| M-Shwari | ~7.5%/mo | None (credit score) | M-Pesa |
| Fuliza | ~1%/day | None (overdraft) | M-Pesa |
| SACCOs | Varies | Savings guarantee | In-person |
| Banks | 13–20% APR | Property/salary | Branch |

### 20.3 BitKopo's Moat

1. **No liquidation** — unique in the Bitcoin lending market.
2. **M-Pesa native** — direct KES payout and repayment. No USDT→P2P conversion.
3. **Kenyan-first** — Swahili UI, M-Pesa KYC, KES denominated.
4. **Ultra-low minimum** — KSh 1 minimum draw vs $1,000+ on competitors.
5. **Educational mission** — teaches safe Bitcoin lending practices.

---

## 21. Roadmap

### Phase 1: Simulator (Current)
- ✅ Full simulation of all BitKopo features
- ✅ Live BTC price feed (UTXOracle)
- ✅ English + Swahili
- ✅ Price & time simulator
- ✅ Educational content

### Phase 2: MVP (Real Product)
- [ ] Backend: user accounts, loan ledger, interest engine
- [ ] Safaricom Daraja API integration (M2B KYC, C2B payments, B2C disbursements)
- [ ] Bitcoin custody (hot/cold wallet)
- [ ] On-chain deposits and withdrawals
- [ ] Lightning Network support
- [ ] PWA with push notifications
- [ ] Regulatory engagement (CMA, CBK)

### Phase 3: Scale
- [ ] App store listing (Capacitor wrapper)
- [ ] USSD interface for feature phones
- [ ] Tiered KYC (higher limits with additional verification)
- [ ] Dynamic max LTV (adjust during high-volatility periods)
- [ ] Multi-sig custody option
- [ ] Portfolio analytics for users
- [ ] Referral program

### Phase 4: Expand
- [ ] Other East African markets (Uganda, Tanzania, Rwanda)
- [ ] Additional local payment rails (MTN Mobile Money, Airtel Money)
- [ ] Business accounts
- [ ] Bitcoin savings plans (auto-buy schedules)
- [ ] Yield on idle BTC (optional, transparent)

---

## 22. Glossary

| Term | Definition |
|---|---|
| **BTC** | Bitcoin. 1 BTC = 100,000,000 satoshis (sats). |
| **Sats** | Satoshis. The smallest unit of Bitcoin. 1 sat = 0.00000001 BTC. |
| **KES** | Kenyan Shilling. The local currency. |
| **M-Pesa** | Mobile money service by Safaricom. The dominant payment method in Kenya. |
| **LTV** | Loan-to-Value ratio. The loan amount divided by the collateral value. Higher = riskier. |
| **Liquidation** | Automatic selling of collateral to cover a loan. **BitKopo never does this.** |
| **Collateral** | The Bitcoin held in the user's account that backs their loan. |
| **Principal** | The original amount borrowed (excluding interest). |
| **Interest** | The cost of borrowing. Accrues daily at 15% per year. |
| **Draw** | Taking out KES against your Bitcoin collateral. |
| **Repay** | Paying back some or all of the loan. Interest is cleared first. |
| **UTXOracle** | An on-chain Bitcoin price oracle. Derives price from block data. |
| **Daraja API** | Safaricom's API for M-Pesa integration (payments, identity verification). |
| **Hard Cap** | The 80% LTV limit where new draws are blocked. |
| **HODL** | "Hold On for Dear Life" — Bitcoin community term for long-term holding. |

---

*This spec describes the intended production product. The BitKopo Simulator (bitkopo-simulator.shakespeare.wtf) is a fully interactive demo of these features — all transactions are simulated, no real Bitcoin or money is involved.*
