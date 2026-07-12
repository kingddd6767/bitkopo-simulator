import { useQuery } from '@tanstack/react-query';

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
  // Try direct first (no CORS proxy) — works if the node has permissive CORS headers
  try {
    return await tryFetchUtxoOracle(UTXORACLE_URL);
  } catch { /* fall through to proxy */ }

  // Fall back to CORS proxy
  return tryFetchUtxoOracle(`${CORS_PROXY}${encodeURIComponent(UTXORACLE_URL)}`);
}

async function fetchKesRate(): Promise<number> {
  // Try direct first, fall back to CORS proxy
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

async function fetchBtcPriceData(): Promise<BtcPriceData> {
  // Fetch both in parallel
  const [utxoResult, kesResult] = await Promise.allSettled([
    fetchUtxoOraclePrice(),
    fetchKesRate(),
  ]);

  const kesRate = kesResult.status === 'fulfilled' ? kesResult.value : MOCK_KES_RATE;

  if (utxoResult.status === 'fulfilled') {
    const { priceUsd, updatedAt, date } = utxoResult.value;
    const result: BtcPriceData = { priceUsd, kesRate, source: 'utxoracle', updatedAt, date };
    // Cache the successful price
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(result));
    } catch { /* ignore */ }
    return result;
  }

  // UTXOracle failed — try cache
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached) as BtcPriceData;
      if (typeof parsed.priceUsd === 'number' && parsed.priceUsd > 1000) {
        return { ...parsed, kesRate, source: 'cached' };
      }
    }
  } catch { /* ignore */ }

  // Full fallback
  return { priceUsd: MOCK_BTC_PRICE_USD, kesRate, source: 'mock' };
}

export function useBtcPrice() {
  return useQuery({
    queryKey: ['btcPrice'],
    queryFn: fetchBtcPriceData,
    staleTime: 60_000,
    gcTime: 10 * 60_000,
    refetchInterval: 60_000,
    initialData: (): BtcPriceData => {
      // Use cached price as initial data if available
      try {
        const cached = localStorage.getItem(CACHE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached) as BtcPriceData;
          if (typeof parsed.priceUsd === 'number' && parsed.priceUsd > 1000) {
            return { ...parsed, source: 'cached' };
          }
        }
      } catch { /* ignore */ }
      return { priceUsd: MOCK_BTC_PRICE_USD, kesRate: MOCK_KES_RATE, source: 'mock' };
    },
  });
}
