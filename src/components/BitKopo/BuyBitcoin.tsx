import React, { useState } from 'react';
import { WalletState, formatKes, formatBtc, formatSats, kesToSats, btcToSats, generateBtcAddress, generateLightningInvoice, generateMpesaRef, DEFAULT_USD_TO_KES } from '@/lib/walletState';
import { translations, Language } from '@/lib/translations';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface BuyBitcoinProps {
  wallet: WalletState;
  btcPriceUsd: number;
  kesRate?: number;
  lang: Language;
  onBuy: (kesAmount: number, satsAmount: number) => void;
  onSimDeposit: (sats: number) => void;
}

type Mode = 'mpesa' | 'onchain' | 'lightning';

export function BuyBitcoin({ wallet, btcPriceUsd, kesRate = DEFAULT_USD_TO_KES, lang, onBuy, onSimDeposit }: BuyBitcoinProps) {
  const t = translations[lang];
  const b = t.buy;

  const [mode, setMode] = useState<Mode>('mpesa');
  const [kesAmount, setKesAmount] = useState('');
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<{ ref: string; kes: string; btc: string; sats: string } | null>(null);

  const amount = parseFloat(kesAmount) || 0;
  const satsOut = kesToSats(amount, btcPriceUsd, kesRate);
  const btcOut = formatBtc(satsOut);
  const satsOutFmt = formatSats(satsOut);
  const btcPriceKes = Math.round(btcPriceUsd * kesRate);

  const fakeAddress = generateBtcAddress();
  const fakeLnInvoice = generateLightningInvoice();

  function handleBuy() {
    setError('');
    if (amount < 1) { setError(b.minAmount); return; }
    if (amount > wallet.mpesaBalance) { setError(b.insufficientFunds); return; }
    const ref = generateMpesaRef();
    setReceipt({ ref, kes: formatKes(amount), btc: btcOut, sats: satsOutFmt });
    onBuy(amount, satsOut);
    setKesAmount('');
  }

  function handleSimDeposit() {
    // Simulate receiving 0.001 BTC via on-chain
    const sats = btcToSats(0.001);
    onSimDeposit(sats);
    setReceipt({ ref: generateMpesaRef(), kes: '0', btc: formatBtc(sats), sats: formatSats(sats) });
  }

  function handleSimLightning() {
    // Simulate receiving 100,000 sats via Lightning
    const sats = 100_000;
    onSimDeposit(sats);
    setReceipt({ ref: generateMpesaRef(), kes: '0', btc: formatBtc(sats), sats: formatSats(sats) });
  }

  const quickAmounts = [500, 1000, 2000, 5000];

  return (
    <div className="space-y-4 pb-6">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center">
          <span className="text-white font-black text-sm">₿</span>
        </div>
        <h2 className="text-xl font-black text-gray-900 dark:text-white">{b.title}</h2>
      </div>

      {/* M-Pesa balance */}
      <Card className="bg-green-600 border-0 text-white rounded-2xl">
        <CardContent className="p-3 flex items-center justify-between">
          <div>
            <div className="text-green-100 text-xs">{t.dashboard.mpesaBalance}</div>
            <div className="text-xl font-black">KSh {formatKes(wallet.mpesaBalance)}</div>
          </div>
          <div className="text-3xl">📱</div>
        </CardContent>
      </Card>

      {/* Mode tabs */}
      <div className="grid grid-cols-3 gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
        {(['mpesa', 'onchain', 'lightning'] as Mode[]).map(m => (
          <button
            key={m}
            onClick={() => { setMode(m); setReceipt(null); setError(''); }}
            className={cn(
              'rounded-lg py-2 text-xs font-bold transition-all',
              mode === m
                ? 'bg-white dark:bg-gray-700 shadow text-gray-900 dark:text-white'
                : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            )}
          >
            {m === 'mpesa' ? '📱 M-Pesa' : m === 'onchain' ? '⛓️ On-Chain' : '⚡ Lightning'}
          </button>
        ))}
      </div>

      {/* M-Pesa mode */}
      {mode === 'mpesa' && (
        <Card className="rounded-2xl">
          <CardContent className="p-4 space-y-4">
            <div className="bg-green-50 dark:bg-green-950 rounded-xl p-3 space-y-1">
              <div className="text-xs text-green-700 dark:text-green-300 font-medium">{b.paybill}</div>
              <div className="text-xs text-green-700 dark:text-green-300 font-medium">{b.account}</div>
            </div>

            <div className="text-xs text-center text-gray-500">
              1 BTC = KSh {btcPriceKes.toLocaleString()}
            </div>

            {/* Quick amounts */}
            <div className="grid grid-cols-4 gap-2">
              {quickAmounts.map(q => (
                <button
                  key={q}
                  onClick={() => setKesAmount(String(q))}
                  className={cn(
                    'rounded-xl py-2 text-xs font-bold border-2 transition-all',
                    kesAmount === String(q)
                      ? 'border-orange-500 bg-orange-50 dark:bg-orange-950 text-orange-600'
                      : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'
                  )}
                >
                  {q.toLocaleString()}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-semibold">{b.amountLabel}</Label>
              <Input
                type="number"
                placeholder={b.amountPlaceholder}
                value={kesAmount}
                onChange={e => { setKesAmount(e.target.value); setError(''); setReceipt(null); }}
                className="rounded-xl h-12 text-lg"
              />
            </div>

            {amount > 0 && satsOut > 0 && (
              <div className="bg-orange-50 dark:bg-orange-950 rounded-xl p-3 text-center">
                <div className="text-xs text-gray-500 mb-1">{b.youWillGet}</div>
                <div className="text-2xl font-black text-orange-600">{btcOut} ₿</div>
                <div className="text-sm text-orange-400">{satsOutFmt} sats</div>
              </div>
            )}

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <Button
              onClick={handleBuy}
              className="w-full h-12 rounded-xl bg-green-600 hover:bg-green-500 text-white font-bold"
              disabled={!amount || amount < 1}
            >
              {b.buyNow}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* On-chain mode */}
      {mode === 'onchain' && (
        <Card className="rounded-2xl">
          <CardContent className="p-4 space-y-3">
            <p className="text-xs text-gray-500">{b.btcAddress}</p>
            <div className="bg-gray-100 dark:bg-gray-800 rounded-xl p-3 font-mono text-xs break-all text-gray-700 dark:text-gray-300">
              {fakeAddress}
            </div>
            <div className="bg-orange-50 dark:bg-orange-950 rounded-xl p-3 text-center text-xs text-orange-600">
              ⚠️ {lang === 'en' ? 'This is a demo address. Do not send real Bitcoin.' : 'Hii ni anwani ya demo. Usitume Bitcoin halisi.'}
            </div>
            <Button
              onClick={handleSimDeposit}
              className="w-full h-12 rounded-xl bg-orange-500 hover:bg-orange-400 text-white font-bold"
            >
              {b.simDeposit} (0.001 BTC)
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Lightning mode */}
      {mode === 'lightning' && (
        <Card className="rounded-2xl">
          <CardContent className="p-4 space-y-3">
            <p className="text-xs text-gray-500">{b.lightningInvoice}</p>
            <div className="bg-gray-100 dark:bg-gray-800 rounded-xl p-3 font-mono text-xs break-all text-gray-700 dark:text-gray-300">
              {fakeLnInvoice}
            </div>
            <div className="bg-purple-50 dark:bg-purple-950 rounded-xl p-3 text-center text-xs text-purple-600">
              ⚡ {lang === 'en' ? 'Simulated 100,000 sats Lightning invoice' : 'Ankara ya Lightning ya sats 100,000 iliyoigizwa'}
            </div>
            <Button
              onClick={handleSimLightning}
              className="w-full h-12 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold"
            >
              {b.simLightning} (100,000 sats)
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Receipt */}
      {receipt && (
        <Card className="border-2 border-green-500 rounded-2xl">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">✅</span>
              <div className="font-bold text-green-700 dark:text-green-400">
                {mode === 'mpesa' ? t.credit.receipt : lang === 'en' ? 'Bitcoin Received!' : 'Bitcoin Imepokelewa!'}
              </div>
            </div>
            <div className="space-y-1 text-sm">
              {receipt.kes !== '0' && (
                <div className="flex justify-between">
                  <span className="text-gray-500">{lang === 'en' ? 'Paid' : 'Kulipwa'}</span>
                  <span className="font-bold">KSh {receipt.kes}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-500">Bitcoin</span>
                <span className="font-bold text-orange-600">{receipt.btc} ₿</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Sats</span>
                <span className="font-bold">{receipt.sats} sats</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">{t.credit.receiptRef}</span>
                <span className="font-mono text-xs text-gray-600">{receipt.ref}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
