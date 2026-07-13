import React, { useState } from 'react';
import { WalletState, formatKes, formatBtc, formatSats, kesToSats, btcToSats, satsToKes, calculateLtv, formatLtv, getLtvStatus, generateBtcAddress, generateLightningInvoice, generateMpesaRef, DEFAULT_USD_TO_KES, SATS_PER_BTC } from '@/lib/walletState';
import { translations, Language } from '@/lib/translations';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

interface BuyBitcoinProps {
  wallet: WalletState;
  btcPriceUsd: number;
  kesRate?: number;
  lang: Language;
  onBuy: (kesAmount: number, satsAmount: number, ref?: string) => void;
  onSimDeposit: (sats: number, type?: 'btc_deposit' | 'btc_lightning') => void;
  onWithdraw: (sats: number, destination: string) => void;
}

type Mode = 'mpesa' | 'onchain' | 'lightning' | 'withdraw';

export function BuyBitcoin({ wallet, btcPriceUsd, kesRate = DEFAULT_USD_TO_KES, lang, onBuy, onSimDeposit, onWithdraw }: BuyBitcoinProps) {
  const t = translations[lang];
  const b = t.buy;
  const c = t.credit;

  const [mode, setMode] = useState<Mode>('mpesa');

  // Add state
  const [kesAmount, setKesAmount] = useState('');
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<{ ref: string; kes: string; btc: string; sats: string } | null>(null);

  // Withdraw state
  const [withdrawBtc, setWithdrawBtc] = useState('');
  const [destination, setDestination] = useState('');
  const [withdrawError, setWithdrawError] = useState('');
  const [withdrawReceipt, setWithdrawReceipt] = useState<{ sats: string } | null>(null);

  const amount = parseFloat(kesAmount) || 0;
  const satsOut = kesToSats(amount, btcPriceUsd, kesRate);
  const btcOut = formatBtc(satsOut);
  const satsOutFmt = formatSats(satsOut);
  const btcPriceKes = Math.round(btcPriceUsd * kesRate);

  const fakeAddress = generateBtcAddress();
  const fakeLnInvoice = generateLightningInvoice();

  // Withdraw calculations
  const withdrawSats = Math.floor((parseFloat(withdrawBtc) || 0) * SATS_PER_BTC);
  const btcAfterWithdraw = wallet.btcSats - withdrawSats;
  const totalLoan = wallet.loanBalanceKes + wallet.interestAccruedKes;
  const newLtvAfterWithdraw = btcAfterWithdraw > 0
    ? calculateLtv(totalLoan, btcAfterWithdraw, btcPriceUsd, kesRate)
    : totalLoan > 0 ? 999 : 0;
  const ltvStatus = getLtvStatus(calculateLtv(totalLoan, wallet.btcSats, btcPriceUsd, kesRate));

  function handleBuy() {
    setError('');
    if (amount < 1) { setError(b.minAmount); return; }
    if (amount > wallet.mpesaBalance) { setError(b.insufficientFunds); return; }
    const ref = generateMpesaRef();
    setReceipt({ ref, kes: formatKes(amount), btc: btcOut, sats: satsOutFmt });
    onBuy(amount, satsOut, ref);
    setKesAmount('');
  }

  function handleSimDeposit() {
    const sats = btcToSats(0.001);
    onSimDeposit(sats, 'btc_deposit');
    setReceipt({ ref: generateMpesaRef(), kes: '0', btc: formatBtc(sats), sats: formatSats(sats) });
  }

  function handleSimLightning() {
    const sats = 100_000;
    onSimDeposit(sats, 'btc_lightning');
    setReceipt({ ref: generateMpesaRef(), kes: '0', btc: formatBtc(sats), sats: formatSats(sats) });
  }

  function handleWithdraw() {
    setWithdrawError('');
    if (withdrawSats <= 0) { setWithdrawError(lang === 'en' ? 'Enter a BTC amount' : 'Ingiza kiasi cha BTC'); return; }
    if (withdrawSats > wallet.btcSats) { setWithdrawError(lang === 'en' ? 'Not enough Bitcoin' : 'Bitcoin haitoshi'); return; }
    if (!destination) { setWithdrawError(lang === 'en' ? 'Enter an address or invoice' : 'Ingiza anwani au ankara'); return; }
    if (newLtvAfterWithdraw > 0.80 && totalLoan > 0) { setWithdrawError(c.ltvWithdrawBlocked); return; }
    setWithdrawReceipt({ sats: formatSats(withdrawSats) });
    onWithdraw(withdrawSats, destination);
    setWithdrawBtc('');
    setDestination('');
  }

  const quickAmounts = [500, 1000, 2000, 5000];

  const tabs: { id: Mode; label: string }[] = [
    { id: 'mpesa',    label: '📱 M-Pesa' },
    { id: 'onchain',  label: '⛓️ On-Chain' },
    { id: 'lightning',label: '⚡ Lightning' },
    { id: 'withdraw', label: '⬆️ ' + (lang === 'en' ? 'Withdraw' : 'Toa') },
  ];

  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div className="flex items-center gap-2 mb-2">
        <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center">
          <span className="text-white font-black text-sm">₿</span>
        </div>
        <h2 className="text-xl font-black text-gray-900 dark:text-white">{b.title}</h2>
      </div>

      {/* Balance chips */}
      <div className="grid grid-cols-2 gap-2">
        <Card className="bg-green-600 border-0 text-white rounded-2xl">
          <CardContent className="p-3">
            <div className="text-green-100 text-xs">{t.dashboard.mpesaBalance}</div>
            <div className="text-lg font-black">KSh {formatKes(wallet.mpesaBalance)}</div>
          </CardContent>
        </Card>
        <Card className="bg-orange-500 border-0 text-white rounded-2xl">
          <CardContent className="p-3">
            <div className="text-orange-100 text-xs">{t.dashboard.btcHeld}</div>
            <div className="text-lg font-black">{formatBtc(wallet.btcSats)} ₿</div>
            <div className="text-orange-200 text-xs">≈ KSh {formatKes(satsToKes(wallet.btcSats, btcPriceUsd, kesRate))}</div>
          </CardContent>
        </Card>
      </div>

      {/* Mode tabs — 4 tabs in 2x2 grid */}
      <div className="grid grid-cols-4 gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => { setMode(tab.id); setReceipt(null); setError(''); setWithdrawReceipt(null); setWithdrawError(''); }}
            className={cn(
              'rounded-lg py-2 text-xs font-bold transition-all',
              mode === tab.id
                ? 'bg-white dark:bg-gray-700 shadow text-gray-900 dark:text-white'
                : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            )}
          >
            {tab.label}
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
            {!wallet.mpesaVerified && (
              <div className="bg-yellow-50 dark:bg-yellow-950 border border-yellow-300 dark:border-yellow-700 rounded-xl p-3 text-xs text-yellow-800 dark:text-yellow-200">
                ⚠️ {lang === 'en'
                  ? 'Bitcoin deposits require identity verification. Complete M-Pesa verification first (Settings → verify).'
                  : 'Amana za Bitcoin zinahitaji uthibitisho wa utambulisho. Kamilisha uthibitisho wa M-Pesa kwanza.'}
              </div>
            )}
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
            {!wallet.mpesaVerified && (
              <div className="bg-yellow-50 dark:bg-yellow-950 border border-yellow-300 dark:border-yellow-700 rounded-xl p-3 text-xs text-yellow-800 dark:text-yellow-200">
                ⚠️ {lang === 'en'
                  ? 'Bitcoin deposits require identity verification. Complete M-Pesa verification first.'
                  : 'Amana za Bitcoin zinahitaji uthibitisho wa utambulisho. Kamilisha uthibitisho wa M-Pesa kwanza.'}
              </div>
            )}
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

      {/* Withdraw mode */}
      {mode === 'withdraw' && (
        <Card className="rounded-2xl">
          <CardContent className="p-4 space-y-4">
            <div className="flex items-center gap-2">
              <div className="text-2xl">⬆️</div>
              <h3 className="font-bold">{c.withdrawBtcTitle}</h3>
            </div>

            <div className="bg-orange-50 dark:bg-orange-950 rounded-xl p-3 text-sm space-y-1">
              <div className="flex justify-between">
                <span className="text-gray-500">{t.dashboard.btcHeld}</span>
                <span className="font-bold">{formatBtc(wallet.btcSats)} ₿</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Sats</span>
                <span className="font-bold">{formatSats(wallet.btcSats)} sats</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">{lang === 'en' ? 'Value' : 'Thamani'}</span>
                <span className="font-bold">KSh {formatKes(satsToKes(wallet.btcSats, btcPriceUsd, kesRate))}</span>
              </div>
            </div>

            {totalLoan > 0 && (
              <div className="bg-blue-50 dark:bg-blue-950 rounded-xl p-3 text-xs text-blue-700 dark:text-blue-300">
                ℹ️ {lang === 'en'
                  ? `You have an outstanding loan of KSh ${formatKes(totalLoan)}. Withdrawing too much may push your LTV above 80% and block new draws.`
                  : `Una mkopo unaobaki wa KSh ${formatKes(totalLoan)}. Kutoa sana kunaweza kusukuma LTV yako zaidi ya 80% na kuzuia michango mipya.`}
              </div>
            )}

            <div className="space-y-2">
              <Label>{c.btcAmountLabel}</Label>
              <Input
                type="number"
                placeholder={c.btcAmountPlaceholder}
                value={withdrawBtc}
                onChange={e => { setWithdrawBtc(e.target.value); setWithdrawError(''); setWithdrawReceipt(null); }}
                className="rounded-xl h-12 text-lg font-mono"
                step="0.00000001"
              />
              {withdrawSats > 0 && (
                <p className="text-xs text-gray-500">{formatSats(withdrawSats)} sats</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>{c.addressLabel}</Label>
              <Input
                placeholder={c.addressPlaceholder}
                value={destination}
                onChange={e => { setDestination(e.target.value); setWithdrawError(''); }}
                className="rounded-xl h-12 text-sm font-mono"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setDestination(fakeAddress)}
                  className="text-xs text-blue-500 hover:text-blue-400 text-left truncate"
                >
                  ⛓️ {lang === 'en' ? 'Use demo address' : 'Tumia anwani ya demo'}
                </button>
                <button
                  onClick={() => setDestination(fakeLnInvoice)}
                  className="text-xs text-purple-500 hover:text-purple-400 text-left truncate"
                >
                  ⚡ {lang === 'en' ? 'Use demo invoice' : 'Tumia ankara ya demo'}
                </button>
              </div>
            </div>

            {withdrawSats > 0 && btcAfterWithdraw >= 0 && (
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-gray-500">{lang === 'en' ? 'BTC remaining' : 'BTC inayobaki'}</span>
                  <span className="font-bold">{formatBtc(btcAfterWithdraw)} ₿</span>
                </div>
                {totalLoan > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">{lang === 'en' ? 'New LTV' : 'LTV mpya'}</span>
                    <span className={cn(
                      'font-bold',
                      newLtvAfterWithdraw < 0.5 ? 'text-green-600' :
                      newLtvAfterWithdraw < 0.7 ? 'text-yellow-600' :
                      newLtvAfterWithdraw < 0.8 ? 'text-orange-600' : 'text-red-600'
                    )}>
                      {newLtvAfterWithdraw > 2 ? '>200%' : formatLtv(newLtvAfterWithdraw)}
                    </span>
                  </div>
                )}
              </div>
            )}

            {withdrawError && <p className="text-red-500 text-sm">{withdrawError}</p>}

            <Button
              onClick={handleWithdraw}
              className="w-full h-12 rounded-xl bg-orange-500 hover:bg-orange-400 text-white font-bold"
            >
              {c.withdrawBtn}
            </Button>

            {withdrawReceipt && (
              <div className="border-2 border-orange-500 rounded-xl p-3">
                <div className="flex items-center gap-2">
                  <span>✅</span>
                  <span className="font-bold text-orange-600 text-sm">{c.withdrawSuccess(withdrawReceipt.sats)}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Receipt (add modes) */}
      {receipt && mode !== 'withdraw' && (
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
