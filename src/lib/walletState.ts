// Wallet state types and helpers for BitKopo demo

export interface BtcPurchase {
  sats: number;
  timestampMs: number;
}

export type TxType =
  | 'btc_buy'       // bought BTC with M-Pesa
  | 'btc_deposit'   // on-chain deposit simulated
  | 'btc_lightning' // lightning deposit simulated
  | 'btc_withdraw'  // withdrew BTC to address/invoice
  | 'credit_draw'   // drew KES credit
  | 'credit_repay'  // repaid loan with M-Pesa
  | 'credit_repay_btc' // repaid loan by burning BTC collateral
  | 'mpesa_send';   // sent KES out via M-Pesa

export interface Transaction {
  id: string;
  type: TxType;
  timestampMs: number;
  // amounts — only the relevant ones are set per type
  kesAmount?: number;  // KES involved (positive = received, negative = spent)
  satsAmount?: number; // sats involved (positive = received, negative = spent)
  ref?: string;        // M-Pesa ref or destination address
  note?: string;       // optional freeform note
}

export interface WalletState {
  // Balances
  mpesaBalance: number;       // KES
  btcSats: number;            // satoshis (1 BTC = 100,000,000 sats)

  // Loan
  loanBalanceKes: number;     // outstanding loan in KES
  interestAccruedKes: number; // interest accrued in KES
  lastInterestUpdate: number; // unix ms
  loanDrawnAt: number | null; // unix ms — when the first/most recent draw was made

  // History
  btcPurchaseHistory: BtcPurchase[]; // chronological list of BTC buys
  txHistory: Transaction[];          // full activity log

  // Settings
  alertThresholdLtv: number;  // 10–40
  alertEnabled: boolean;
  language: 'en' | 'sw';
  darkMode: boolean;

  // Onboarding / KYC
  onboardingComplete: boolean;
  mpesaVerified: boolean;
  mpesaPhone: string;
  mpesaName: string;

  // Demo
  demoStartTime: number;
}

export const INITIAL_STATE: WalletState = {
  mpesaBalance: 10000,
  btcSats: 0,
  loanBalanceKes: 0,
  interestAccruedKes: 0,
  lastInterestUpdate: Date.now(),
  loanDrawnAt: null,
  btcPurchaseHistory: [],
  txHistory: [],
  alertThresholdLtv: 25,
  alertEnabled: true,
  language: 'en',
  darkMode: false,
  onboardingComplete: false,
  mpesaVerified: false,
  mpesaPhone: '',
  mpesaName: '',
  demoStartTime: Date.now(),
};

export const STORAGE_KEY = 'bitkopo_wallet_v5';

export function loadWalletState(): WalletState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...INITIAL_STATE, demoStartTime: Date.now(), lastInterestUpdate: Date.now() };
    return { ...INITIAL_STATE, ...JSON.parse(raw) };
  } catch {
    return { ...INITIAL_STATE, demoStartTime: Date.now(), lastInterestUpdate: Date.now() };
  }
}

export function saveWalletState(state: WalletState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetWalletState(): WalletState {
  const fresh = { ...INITIAL_STATE, demoStartTime: Date.now(), lastInterestUpdate: Date.now() };
  saveWalletState(fresh);
  return fresh;
}

// Constants
export const ANNUAL_INTEREST_RATE = 0.15; // 15%
export const DAILY_INTEREST_RATE = ANNUAL_INTEREST_RATE / 365;
export const MAX_LTV = 0.80;
export const MAX_LOAN_KES = 100_000;
export const MIN_DRAW_KES = 1;
export const DEFAULT_USD_TO_KES = 130; // fallback only — live rate from open.er-api.com
export const SATS_PER_BTC = 100_000_000;

// Demo time acceleration: 1 second = 1 day
export const DEMO_TIME_MULTIPLIER = 86400; // 86400 seconds in a day

// BTC helpers
export function satsToBtc(sats: number): number {
  return sats / SATS_PER_BTC;
}

export function btcToSats(btc: number): number {
  return Math.round(btc * SATS_PER_BTC);
}

export function btcPriceKes(btcPriceUsd: number, kesRate = DEFAULT_USD_TO_KES): number {
  return btcPriceUsd * kesRate;
}

export function satsToKes(sats: number, btcPriceUsd: number, kesRate = DEFAULT_USD_TO_KES): number {
  return (sats / SATS_PER_BTC) * btcPriceUsd * kesRate;
}

export function kesToSats(kes: number, btcPriceUsd: number, kesRate = DEFAULT_USD_TO_KES): number {
  const btcPriceKesVal = btcPriceUsd * kesRate;
  return Math.floor((kes / btcPriceKesVal) * SATS_PER_BTC);
}

// LTV calculation
export function calculateLtv(loanKes: number, btcSats: number, btcPriceUsd: number, kesRate = DEFAULT_USD_TO_KES): number {
  const collateralKes = satsToKes(btcSats, btcPriceUsd, kesRate);
  if (collateralKes === 0) return 0;
  return loanKes / collateralKes;
}

// Max borrowable at current LTV
export function maxBorrowKes(btcSats: number, btcPriceUsd: number, currentLoanKes: number, kesRate = DEFAULT_USD_TO_KES): number {
  const collateralKes = satsToKes(btcSats, btcPriceUsd, kesRate);
  const maxLoan = Math.min(collateralKes * MAX_LTV, MAX_LOAN_KES);
  const available = Math.max(0, maxLoan - currentLoanKes);
  return Math.floor(available);
}

// Interest accrual
// Computes how much interest would accrue over a given number of days on the current loan.
// Used both for committing interest before transactions and for display in the simulator.
export function computeInterestForDays(loanBalanceKes: number, interestAccruedKes: number, days: number): number {
  if (loanBalanceKes <= 0 || days <= 0) return 0;
  const totalLoan = loanBalanceKes + interestAccruedKes;
  // Compound daily: totalLoan * ((1 + r)^days - 1)
  return totalLoan * (Math.pow(1 + DAILY_INTEREST_RATE, days) - 1);
}

// Commits accrued interest into wallet state up to nowMs (simulated or real).
// Call this before any transaction that changes the loan balance.
export function accrueInterestToNow(state: WalletState, nowMs: number): WalletState {
  if (state.loanBalanceKes <= 0 || nowMs <= state.lastInterestUpdate) {
    return { ...state, lastInterestUpdate: nowMs };
  }
  const elapsedDays = (nowMs - state.lastInterestUpdate) / (1000 * 60 * 60 * 24);
  const newInterest = computeInterestForDays(state.loanBalanceKes, state.interestAccruedKes, elapsedDays);
  return {
    ...state,
    interestAccruedKes: state.interestAccruedKes + newInterest,
    lastInterestUpdate: nowMs,
  };
}

// Format helpers
export function formatKes(amount: number): string {
  return amount.toLocaleString('en-KE', { maximumFractionDigits: 2, minimumFractionDigits: 0 });
}

export function formatBtc(sats: number): string {
  const btc = satsToBtc(sats);
  return btc.toFixed(8);
}

export function formatSats(sats: number): string {
  return sats.toLocaleString('en-KE', { maximumFractionDigits: 0 });
}

export function formatLtv(ltv: number): string {
  return (ltv * 100).toFixed(1) + '%';
}

export function formatUsd(amount: number): string {
  return amount.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
}

// LTV color
export type LtvStatus = 'none' | 'safe' | 'caution' | 'high' | 'danger';

export function getLtvStatus(ltv: number): LtvStatus {
  if (ltv === 0) return 'none';
  if (ltv < 0.50) return 'safe';
  if (ltv < 0.70) return 'caution';
  if (ltv < 0.80) return 'high';
  return 'danger';
}

export function getLtvColor(status: LtvStatus): string {
  switch (status) {
    case 'none': return 'text-green-600';
    case 'safe': return 'text-green-600';
    case 'caution': return 'text-yellow-600';
    case 'high': return 'text-orange-600';
    case 'danger': return 'text-red-600';
  }
}

export function getLtvBgColor(status: LtvStatus): string {
  switch (status) {
    case 'none': return 'bg-green-500';
    case 'safe': return 'bg-green-500';
    case 'caution': return 'bg-yellow-500';
    case 'high': return 'bg-orange-500';
    case 'danger': return 'bg-red-500';
  }
}

export function getLtvStatusLabel(status: LtvStatus, t: Record<string, string>): string {
  switch (status) {
    case 'none': return t.ltvNone ?? 'No Loan';
    case 'safe': return t.ltvSafe ?? 'Safe Zone';
    case 'caution': return t.ltvCaution ?? 'Caution';
    case 'high': return t.ltvHigh ?? 'High Risk';
    case 'danger': return t.ltvDanger ?? 'Hard Cap';
  }
}

// How many days since the most recent BTC purchase (null = never bought)
// nowMs allows simulated time to be injected (demo fast-forward)
export function daysSinceLastPurchase(history: BtcPurchase[], nowMs = Date.now()): number | null {
  // Filter out any malformed entries (e.g. stale localStorage from older versions)
  const valid = history.filter(p => p && typeof p.timestampMs === 'number');
  if (valid.length === 0) return null;
  const lastMs = valid[valid.length - 1].timestampMs;
  return (nowMs - lastMs) / (1000 * 60 * 60 * 24);
}

// How many days since the loan was first drawn (null = no loan)
export function daysSinceLoanDrawn(loanDrawnAt: number | null, nowMs = Date.now()): number | null {
  if (loanDrawnAt === null) return null;
  return (nowMs - loanDrawnAt) / (1000 * 60 * 60 * 24);
}

// Should we show the repay alert, or a "buy more BTC" nudge instead?
// Repay suggestion only makes sense if:
//   - They have a loan (caller checks this)
//   - They've held BTC for at least HOLD_DAYS_MIN without buying more recently
//   - The loan has existed for at least LOAN_DAYS_MIN (not just drawn today)
export const HOLD_DAYS_MIN = 30;   // must have held without buying for 30+ days
export const LOAN_DAYS_MIN = 14;   // loan must be at least 14 days old
export const LOW_LTV_THRESHOLD = 0.10; // below 10% = very well collateralised

// Alert types:
//  'repayOrDraw' — LTV < 10%, loan exists, held a while → best time to repay OR draw more
//  'repay'       — LTV below threshold but ≥ 10%, loan exists, held a while → good time to repay
//  'drawAvailable' — no loan, has BTC → nudge to use available credit
//  'buyMore'     — LTV low but recently bought or fresh loan → keep stacking
//  'none'        — no alert
export type LowLtvAlertType = 'repayOrDraw' | 'repay' | 'drawAvailable' | 'buyMore' | 'none';

export function getLowLtvAlertType(
  ltv: number,
  alertThresholdLtv: number,
  alertEnabled: boolean,
  totalLoan: number,
  btcSats: number,
  creditAvailable: number,
  btcPurchaseHistory: BtcPurchase[],
  loanDrawnAt: number | null,
  nowMs = Date.now(),
): LowLtvAlertType {
  // No BTC at all — nothing to show
  if (btcSats <= 0) return 'none';

  // No loan — nudge to use available credit if they have meaningful BTC
  if (totalLoan <= 0) {
    if (!alertEnabled) return 'none';
    if (creditAvailable >= 100) return 'drawAvailable';
    return 'none';
  }

  // Has a loan — only fire if LTV is below the alert threshold
  if (!alertEnabled || ltv * 100 > alertThresholdLtv) return 'none';

  const daysSinceBuy = daysSinceLastPurchase(btcPurchaseHistory, nowMs);
  const daysSinceDraw = daysSinceLoanDrawn(loanDrawnAt, nowMs);

  const recentlyBought = daysSinceBuy !== null && daysSinceBuy < HOLD_DAYS_MIN;
  const freshLoan = daysSinceDraw === null || daysSinceDraw < LOAN_DAYS_MIN;

  if (recentlyBought || freshLoan) return 'buyMore';

  // Held long enough — now check how low the LTV is
  if (ltv < LOW_LTV_THRESHOLD) return 'repayOrDraw'; // < 10%: both options make sense
  return 'repay';                                      // 10–threshold%: lean toward repay
}

// Generate random M-Pesa reference
export function generateMpesaRef(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let ref = '';
  for (let i = 0; i < 10; i++) {
    ref += chars[Math.floor(Math.random() * chars.length)];
  }
  return ref;
}

// Generate fake BTC address
export function generateBtcAddress(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let addr = 'bc1q';
  for (let i = 0; i < 38; i++) {
    addr += chars[Math.floor(Math.random() * chars.length)];
  }
  return addr;
}

// Generate fake Lightning invoice
export function generateLightningInvoice(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let inv = 'lnbc';
  for (let i = 0; i < 60; i++) {
    inv += chars[Math.floor(Math.random() * chars.length)];
  }
  return inv;
}
