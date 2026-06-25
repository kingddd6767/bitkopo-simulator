import React, { useState } from 'react';
import { WalletState, satsToKes, calculateLtv, formatLtv, formatKes, getLtvStatus, DEFAULT_USD_TO_KES } from '@/lib/walletState';
import { translations, Language } from '@/lib/translations';
import { Card, CardContent } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';

interface SimulatorProps {
  wallet: WalletState;
  btcPriceUsd: number;
  kesRate?: number;
  lang: Language;
}

export function Simulator({ wallet, btcPriceUsd, kesRate = DEFAULT_USD_TO_KES, lang }: SimulatorProps) {
  const t = translations[lang];
  const s = t.simulator;
  const [dropPct, setDropPct] = useState(0);

  const simulatedPrice = btcPriceUsd * (1 - dropPct / 100);
  const simulatedKesPrice = simulatedPrice * kesRate;
  const totalLoan = wallet.loanBalanceKes + wallet.interestAccruedKes;
  const simulatedLtv = calculateLtv(totalLoan, wallet.btcSats, simulatedPrice, kesRate);
  const ltvStatus = getLtvStatus(simulatedLtv);
  const simulatedBtcValueKes = satsToKes(wallet.btcSats, simulatedPrice, kesRate);

  // Liquidation thresholds for comparison
  const binanceLtv = 0.83;
  const firefishLtv = 0.50;
  // At what price drop would Binance / Firefish liquidate?
  function liquidationDropPct(liqLtv: number): number | null {
    if (totalLoan <= 0 || wallet.btcSats === 0) return null;
    const collateralKes = satsToKes(wallet.btcSats, btcPriceUsd, kesRate);
    const liqPrice = totalLoan / (liqLtv * wallet.btcSats / 1e8);
    const dropNeeded = (1 - liqPrice / btcPriceUsd) * 100;
    if (dropNeeded < 0) return null; // already liquidated
    return Math.max(0, Math.min(100, dropNeeded));
  }

  const binanceDrop = liquidationDropPct(binanceLtv);
  const firefishDrop = liquidationDropPct(firefishLtv);

  const currentLtv = calculateLtv(totalLoan, wallet.btcSats, btcPriceUsd, kesRate);

  return (
    <div className="space-y-4 pb-6">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center">
          <span className="text-white font-black text-sm">📉</span>
        </div>
        <h2 className="text-xl font-black text-gray-900 dark:text-white">{s.title}</h2>
      </div>

      <p className="text-sm text-gray-600 dark:text-gray-400">{s.subtitle}</p>

      {/* Drop slider */}
      <Card className="rounded-2xl">
        <CardContent className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{s.dropLabel}</span>
            <span className={cn(
              'text-2xl font-black',
              dropPct === 0 ? 'text-gray-600' :
              dropPct <= 20 ? 'text-yellow-600' :
              dropPct <= 40 ? 'text-orange-600' : 'text-red-600'
            )}>
              -{dropPct}%
            </span>
          </div>

          <Slider
            min={0}
            max={80}
            step={5}
            value={[dropPct]}
            onValueChange={([v]) => setDropPct(v)}
            className="w-full"
          />

          <div className="flex justify-between text-xs text-gray-400">
            <span>No drop</span>
            <span>-20%</span>
            <span>-40%</span>
            <span>-60%</span>
            <span>-80%</span>
          </div>

          {/* Quick presets */}
          <div className="grid grid-cols-4 gap-2">
            {[0, 20, 40, 60].map(pct => (
              <button
                key={pct}
                onClick={() => setDropPct(pct)}
                className={cn(
                  'rounded-xl py-2 text-xs font-bold border-2 transition-all',
                  dropPct === pct
                    ? 'border-red-500 bg-red-50 dark:bg-red-950 text-red-600'
                    : 'border-gray-200 dark:border-gray-700 text-gray-600'
                )}
              >
                {pct === 0 ? 'Now' : `-${pct}%`}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Price comparison */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="rounded-2xl">
          <CardContent className="p-3">
            <div className="text-xs text-gray-500">{s.currentPrice}</div>
            <div className="text-lg font-black text-gray-900 dark:text-white">
              ${btcPriceUsd.toLocaleString()}
            </div>
            <div className="text-xs text-gray-400">KSh {Math.round(btcPriceUsd * kesRate).toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card className={cn('rounded-2xl', dropPct > 0 ? 'bg-red-50 dark:bg-red-950' : '')}>
          <CardContent className="p-3">
            <div className="text-xs text-gray-500">{s.simulatedPrice}</div>
            <div className={cn(
              'text-lg font-black',
              dropPct === 0 ? 'text-gray-900 dark:text-white' :
              dropPct <= 20 ? 'text-yellow-700' :
              dropPct <= 40 ? 'text-orange-700' : 'text-red-700'
            )}>
              ${Math.round(simulatedPrice).toLocaleString()}
            </div>
            <div className="text-xs text-gray-400">KSh {Math.round(simulatedKesPrice).toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>

      {/* Your position */}
      {wallet.btcSats > 0 && (
        <Card className="rounded-2xl">
          <CardContent className="p-4 space-y-3">
            <h3 className="font-bold text-sm">{lang === 'en' ? 'Your Position' : 'Nafasi Yako'}</h3>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">{lang === 'en' ? 'BTC value (simulated)' : 'Thamani ya BTC (imeigizwa)'}</span>
                <span className="font-bold">KSh {formatKes(simulatedBtcValueKes)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">{lang === 'en' ? 'Loan balance' : 'Salio la mkopo'}</span>
                <span className="font-bold">KSh {formatKes(totalLoan)}</span>
              </div>
              <div className="flex justify-between text-sm items-center">
                <span className="text-gray-500">{s.yourLtv}</span>
                <span className={cn(
                  'font-black text-lg',
                  ltvStatus === 'safe' || ltvStatus === 'none' ? 'text-green-600' :
                  ltvStatus === 'caution' ? 'text-yellow-600' :
                  ltvStatus === 'high' ? 'text-orange-600' : 'text-red-600'
                )}>
                  {formatLtv(simulatedLtv)}
                </span>
              </div>
            </div>

            {/* Status */}
            <div className={cn(
              'rounded-xl p-3 text-sm font-medium',
              ltvStatus === 'none' || ltvStatus === 'safe' ? 'bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-300' :
              ltvStatus === 'caution' ? 'bg-yellow-50 dark:bg-yellow-950 text-yellow-700 dark:text-yellow-300' :
              ltvStatus === 'high' ? 'bg-orange-50 dark:bg-orange-950 text-orange-700 dark:text-orange-300' :
              'bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300'
            )}>
              {ltvStatus === 'none' || ltvStatus === 'safe' ? `✅ ${s.safe}` :
               ltvStatus === 'caution' ? `🟡 ${lang === 'en' ? 'Caution — consider repaying' : 'Tahadhari — fikiria kulipa'}` :
               ltvStatus === 'high' ? `🔴 ${s.blocked}` :
               `⚠️ ${s.blocked}`}
            </div>

            {/* The key message */}
            <div className="bg-gray-900 dark:bg-gray-700 rounded-xl p-4 text-center">
              <div className="text-3xl mb-2">🔒</div>
              <p className="text-white font-bold text-sm">{s.yourBtcSafe}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* What other platforms would do */}
      {wallet.btcSats > 0 && totalLoan > 0 && (
        <Card className="rounded-2xl border-2 border-red-200 dark:border-red-800">
          <CardContent className="p-4 space-y-3">
            <h3 className="font-bold text-sm text-red-700 dark:text-red-400">{s.otherPlatforms}</h3>

            <div className="space-y-2">
              {/* Firefish */}
              <div className={cn(
                'rounded-xl p-3 text-xs flex items-center justify-between',
                simulatedLtv >= firefishLtv
                  ? 'bg-red-100 dark:bg-red-950 border border-red-300 dark:border-red-700'
                  : 'bg-gray-50 dark:bg-gray-800'
              )}>
                <div>
                  <div className="font-bold">Firefish / Debifi</div>
                  <div className="text-gray-500">Liquidates at 50% LTV</div>
                  {firefishDrop !== null && (
                    <div className="text-gray-400 text-[10px]">
                      {lang === 'en' ? `Liquidates at -${firefishDrop.toFixed(0)}% price drop` : `Inauza kwa -${firefishDrop.toFixed(0)}% kushuka kwa bei`}
                    </div>
                  )}
                </div>
                {simulatedLtv >= firefishLtv ? (
                  <span className="text-red-600 font-black">💀 LIQUIDATED</span>
                ) : (
                  <span className="text-green-600 font-bold">✅ Safe</span>
                )}
              </div>

              {/* Binance */}
              <div className={cn(
                'rounded-xl p-3 text-xs flex items-center justify-between',
                simulatedLtv >= binanceLtv
                  ? 'bg-red-100 dark:bg-red-950 border border-red-300 dark:border-red-700'
                  : 'bg-gray-50 dark:bg-gray-800'
              )}>
                <div>
                  <div className="font-bold">Binance Flexible</div>
                  <div className="text-gray-500">Liquidates at 83% LTV</div>
                  {binanceDrop !== null && (
                    <div className="text-gray-400 text-[10px]">
                      {lang === 'en' ? `Liquidates at -${binanceDrop.toFixed(0)}% price drop` : `Inauza kwa -${binanceDrop.toFixed(0)}% kushuka kwa bei`}
                    </div>
                  )}
                </div>
                {simulatedLtv >= binanceLtv ? (
                  <span className="text-red-600 font-black">💀 LIQUIDATED</span>
                ) : (
                  <span className="text-green-600 font-bold">✅ Safe</span>
                )}
              </div>

              {/* BitKopo */}
              <div className="rounded-xl p-3 text-xs bg-green-50 dark:bg-green-950 border border-green-300 dark:border-green-700 flex items-center justify-between">
                <div>
                  <div className="font-black text-green-800 dark:text-green-300">₿itKopo</div>
                  <div className="text-green-600">{t.noLiquidation}</div>
                </div>
                <span className="text-green-700 dark:text-green-400 font-black text-sm">🔒 YOURS</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* No Bitcoin state */}
      {wallet.btcSats === 0 && (
        <Card className="rounded-2xl border-dashed">
          <CardContent className="py-8 text-center text-sm text-gray-500">
            {lang === 'en'
              ? 'Buy Bitcoin first to see how price drops affect your loan position.'
              : 'Nunua Bitcoin kwanza kuona jinsi kushuka kwa bei kunaathiri nafasi yako ya mkopo.'}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
