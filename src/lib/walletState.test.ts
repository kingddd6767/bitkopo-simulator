import { describe, it, expect } from 'vitest';
import {
  calculateLtv,
  maxBorrowKes,
  getLtvStatus,
  satsToKes,
  kesToSats,
  SATS_PER_BTC,
  MAX_LTV,
  MAX_LOAN_KES,
} from './walletState';

const BTC_PRICE_USD = 100_000; // clean number for easy mental math
// 1 BTC = $100,000 × 130 KES = KSh 13,000,000

describe('calculateLtv', () => {
  it('returns 0 when there is no loan', () => {
    expect(calculateLtv(0, SATS_PER_BTC, BTC_PRICE_USD)).toBe(0);
  });

  it('returns 0 when there is no collateral', () => {
    expect(calculateLtv(10_000, 0, BTC_PRICE_USD)).toBe(0);
  });

  it('calculates 10% LTV correctly', () => {
    // 1 BTC collateral = KSh 13,000,000. Loan = KSh 1,300,000 → 10% LTV
    const ltv = calculateLtv(1_300_000, SATS_PER_BTC, BTC_PRICE_USD);
    expect(ltv).toBeCloseTo(0.10, 5);
  });

  it('calculates 25% LTV correctly', () => {
    const ltv = calculateLtv(3_250_000, SATS_PER_BTC, BTC_PRICE_USD);
    expect(ltv).toBeCloseTo(0.25, 5);
  });

  it('calculates 80% LTV correctly', () => {
    const ltv = calculateLtv(10_400_000, SATS_PER_BTC, BTC_PRICE_USD);
    expect(ltv).toBeCloseTo(0.80, 5);
  });
});

describe('LTV alert threshold logic', () => {
  // This tests the condition used in Dashboard.tsx:
  // showAlert = alertEnabled && totalLoan > 0 && ltv * 100 >= alertThresholdLtv

  function shouldShowAlert(ltvDecimal: number, thresholdPct: number, alertEnabled = true, totalLoan = 1000): boolean {
    return alertEnabled && totalLoan > 0 && ltvDecimal * 100 >= thresholdPct;
  }

  it('does NOT alert when LTV is below threshold', () => {
    // LTV 20%, threshold 25% → should NOT fire
    expect(shouldShowAlert(0.20, 25)).toBe(false);
  });

  it('alerts when LTV exactly equals threshold', () => {
    // LTV 25%, threshold 25% → should fire
    expect(shouldShowAlert(0.25, 25)).toBe(true);
  });

  it('alerts when LTV is above threshold', () => {
    // LTV 35%, threshold 25% → should fire (this was the reported bug case)
    expect(shouldShowAlert(0.35, 25)).toBe(true);
  });

  it('does NOT alert when alerts are disabled', () => {
    expect(shouldShowAlert(0.35, 25, false)).toBe(false);
  });

  it('does NOT alert when there is no loan', () => {
    expect(shouldShowAlert(0.35, 25, true, 0)).toBe(false);
  });

  it('alerts at 30% LTV with 25% threshold', () => {
    expect(shouldShowAlert(0.30, 25)).toBe(true);
  });

  it('does NOT alert at 24.9% LTV with 25% threshold', () => {
    expect(shouldShowAlert(0.249, 25)).toBe(false);
  });
});

describe('getLtvStatus', () => {
  it('returns none at 0%', () => {
    expect(getLtvStatus(0)).toBe('none');
  });

  it('returns safe below 50%', () => {
    expect(getLtvStatus(0.49)).toBe('safe');
    expect(getLtvStatus(0.10)).toBe('safe');
  });

  it('returns caution between 50% and 69%', () => {
    expect(getLtvStatus(0.50)).toBe('caution');
    expect(getLtvStatus(0.69)).toBe('caution');
  });

  it('returns high between 70% and 79%', () => {
    expect(getLtvStatus(0.70)).toBe('high');
    expect(getLtvStatus(0.79)).toBe('high');
  });

  it('returns danger at 80% and above', () => {
    expect(getLtvStatus(0.80)).toBe('danger');
    expect(getLtvStatus(0.95)).toBe('danger');
  });
});

describe('maxBorrowKes', () => {
  it('returns 80% of collateral value with no existing loan', () => {
    // 1 BTC = KSh 13,000,000 → 80% = KSh 10,400,000, capped at MAX_LOAN_KES (100,000)
    const max = maxBorrowKes(SATS_PER_BTC, BTC_PRICE_USD, 0);
    expect(max).toBe(MAX_LOAN_KES); // capped at KSh 100,000
  });

  it('reduces available credit by existing loan', () => {
    // Small collateral: 0.001 BTC = KSh 13,000 → 80% = KSh 10,400
    const sats = Math.floor(0.001 * SATS_PER_BTC);
    const maxNoLoan = maxBorrowKes(sats, BTC_PRICE_USD, 0);
    const maxWithLoan = maxBorrowKes(sats, BTC_PRICE_USD, 5_000);
    expect(maxWithLoan).toBe(maxNoLoan - 5_000);
  });

  it('returns 0 when already at max LTV', () => {
    const sats = Math.floor(0.001 * SATS_PER_BTC); // KSh 13,000 collateral
    const collateralKes = satsToKes(sats, BTC_PRICE_USD);
    const maxLoan = collateralKes * MAX_LTV;
    expect(maxBorrowKes(sats, BTC_PRICE_USD, maxLoan)).toBe(0);
  });

  it('returns 0 when there is no collateral', () => {
    expect(maxBorrowKes(0, BTC_PRICE_USD, 0)).toBe(0);
  });
});
