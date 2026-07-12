import { useQuery } from '@tanstack/react-query';
import type { PriceSourceOverride } from '@/components/BitKopo/Settings';

const CORS_PROXY = 'https://proxy.shakespeare.diy/?url=';
const UTXORACLE_URL = 'https://nutmix.note-teeth.ts.net/latest.json';
const FIAT_RATES_URL = 'https://open.er-api.com/v6/latest/USD';
const CACHE_KEY = 'utxoracle:cached-price';
const MOCK_BTC_PRICE_USD = 108000;
const MOCK_KES_RATE = 130;

export interface BtcPriceData {
  priceUsd: number;
  kesRate: number;
  source: 'utxoracle' | 'cached' | 'mock';
  updatedAt?: string;
  date?: string;
}

interface UtxoOracleResponse {
  price_usd: number;
  date?: string;
  name?: string;
  source?: string;
  updated_at?: string;
}

interface FiatRatesResponse {
  rates: Record<string, number>;
}

async function tryFetchUtxoOracle(url: string): Promise<{ priceUsd: number; updatedAt?: string; date?: string }> {
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json() as UtxoOracleResponse;
  if (typeof data.price_usd !== 'number' || data.price_usd < 1000) {
    throw new Error('Invalid price_usd');
  }
  return { priceUsd: data.price_usd, updatedAt: data.updated_at, date: data.date };
}

async function fetchUtxoOraclePrice(): Promise<{ priceUsd: number; updatedAt?: string; date?: string }> {
  // Always use CORS proxy — avoids browser local network permission prompts
  // for .ts.net Tailscale Funnel domains
  return tryFetchUtxoOracle(`${CORS_PROXY}${encodeURIComponent(UTXORACLE_URL)}`);
}

async function fetchKesRate(): Promise<number> {
  for (const url of [FIAT_RATES_URL, `${CORS_PROXY}${encodeURIComponent(FIAT_RATES_URL)}`]) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
      if (!res.ok) continue;
      const data = await res.json() as FiatRatesResponse;
      const rate = data?.rates?.KES;
      if (typeof rate === 'number' && rate > 50) return rate;
    } catch { /* try next */ }
  }
  throw new Error('Could not fetch KES rate');
}

function getCached(kesRate: number): BtcPriceData | null {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return null;
    const parsed = JSON.parse(cached) as BtcPriceData;
    if (typeof parsed.priceUsd === 'number' && parsed.priceUsd > 1000) {
      return { ...parsed, kesRate, source: 'cached' };
    }
  } catch { /* ignore */ }
  return null;
}

async function fetchBtcPriceData(sourceOverride: PriceSourceOverride): Promise<BtcPriceData> {
  // Always fetch KES rate regardless of source override
  let kesRate = MOCK_KES_RATE;
  try { kesRate = await fetchKesRate(); } catch { /* use mock */ }

  // Forced mock
  if (sourceOverride === 'mock') {
    return { priceUsd: MOCK_BTC_PRICE_USD, kesRate, source: 'mock' };
  }

  // Forced cached
  if (sourceOverride === 'cached') {
    return getCached(kesRate) ?? { priceUsd: MOCK_BTC_PRICE_USD, kesRate, source: 'mock' };
  }

  // Forced on-chain (no fallback)
  if (sourceOverride === 'utxoracle') {
    try {
      const { priceUsd, updatedAt, date } = await fetchUtxoOraclePrice();
      const result: BtcPriceData = { priceUsd, kesRate, source: 'utxoracle', updatedAt, date };
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(result)); } catch { /* ignore */ }
      return result;
    } catch {
      // Still show error clearly — return mock with source=mock so UI shows ⚫
      return { priceUsd: MOCK_BTC_PRICE_USD, kesRate, source: 'mock' };
    }
  }

  // Auto — try on-chain, then cache, then mock
  try {
    const { priceUsd, updatedAt, date } = await fetchUtxoOraclePrice();
    const result: BtcPriceData = { priceUsd, kesRate, source: 'utxoracle', updatedAt, date };
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(result)); } catch { /* ignore */ }
    return result;
  } catch { /* fall through */ }

  return getCached(kesRate) ?? { priceUsd: MOCK_BTC_PRICE_USD, kesRate, source: 'mock' };
}

export function useBtcPrice(sourceOverride: PriceSourceOverride = 'auto') {
  // placeholderData gives us a value to display before the first fetch completes
  // but crucially: the query is still considered "pending" (isFetching=true,
  // isPlaceholderData=true) until the real fetch lands — so the badge can stay
  // as 'loading' until we have a genuine result.
  const placeholderData = sourceOverride === 'auto' ? (): BtcPriceData => {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as BtcPriceData;
        if (typeof parsed.priceUsd === 'number' && parsed.priceUsd > 1000) {
          // Keep price value from cache for display, but mark as loading
          // so the source badge isn't shown until the live fetch confirms
          return { ...parsed, source: 'cached' };
        }
      }
    } catch { /* ignore */ }
    return { priceUsd: MOCK_BTC_PRICE_USD, kesRate: MOCK_KES_RATE, source: 'mock' };
  } : undefined;

  return useQuery({
    queryKey: ['btcPrice', sourceOverride],
    queryFn: () => fetchBtcPriceData(sourceOverride),
    staleTime: 5 * 60_000,
    gcTime: 30 * 60_000,
    refetchInterval: sourceOverride === 'mock' ? false : 5 * 60_000,
    placeholderData,
  });
}
