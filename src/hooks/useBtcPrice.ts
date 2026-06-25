import { useQuery } from '@tanstack/react-query';

const MOCK_BTC_PRICE_USD = 108000;
const UTXORACLE_URL = 'https://utxoracle-btc-calculator.shakespeare.wtf/';

interface UtxoOracleResponse {
  price?: number;
  usd?: number;
  bitcoin_price_usd?: number;
  [key: string]: unknown;
}

async function fetchBtcPrice(): Promise<number> {
  try {
    const res = await fetch(UTXORACLE_URL, {
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error('Non-OK response');
    const text = await res.text();
    // Try to parse JSON
    try {
      const data: UtxoOracleResponse = JSON.parse(text);
      const price = data.price ?? data.usd ?? data.bitcoin_price_usd;
      if (typeof price === 'number' && price > 1000) return price;
    } catch {
      // Try to extract a number from text
      const match = text.match(/(\d{4,7}(?:\.\d+)?)/);
      if (match) {
        const val = parseFloat(match[1]);
        if (val > 1000) return val;
      }
    }
    throw new Error('Could not parse price');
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
