import { useQuery } from '@tanstack/react-query';

const MOCK_BTC_PRICE_USD = 108000;

// CoinGecko simple price API — no API key required, generous rate limit
const COINGECKO_URL = 'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd';

async function fetchBtcPrice(): Promise<number> {
  try {
    const res = await fetch(COINGECKO_URL, {
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json() as { bitcoin?: { usd?: number } };
    const price = data?.bitcoin?.usd;
    if (typeof price === 'number' && price > 1000) return price;
    throw new Error('Unexpected response shape');
  } catch {
    return MOCK_BTC_PRICE_USD;
  }
}

export function useBtcPrice() {
  return useQuery({
    queryKey: ['btcPrice'],
    queryFn: fetchBtcPrice,
    staleTime: 60_000,
    gcTime: 5 * 60_000,
    refetchInterval: 60_000,
    initialData: MOCK_BTC_PRICE_USD,
  });
}
