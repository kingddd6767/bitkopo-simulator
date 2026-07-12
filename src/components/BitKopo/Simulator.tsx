import React, { useState } from 'react';
import { WalletState, satsToKes, calculateLtv, maxBorrowKes, formatLtv, formatKes, getLtvStatus, DEFAULT_USD_TO_KES } from '@/lib/walletState';
import { translations, Language } from '@/lib/translations';
import { Card, CardContent } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';

interface SimulatorProps {
  wallet: WalletState;
  btcPriceUsd: number;       // live/settings price — the baseline
  kesRate?: number;
  lang: Language;
  simulatedDaysAhead: number;
  onSimulatedDaysAheadChange: (days: number) => void;
  simulatedPriceChangePct: number;
  onSimulatedPriceChangePctChange: (pct: number) => void;
}

// Preset buttons — symmetric around 0
const PRESETS = [-60, -40, -20, 0, 50, 100, 150];

// Time presets in days
const TIME_PRESETS = [
  { label: 'Now', days: 0 },
  { label: '1w', days: 7 },
  { label: '1mo', days: 30 },
  { label: '3mo', days: 90 },
  { label: '6mo', days: 180 },
  { label: '1yr', days: 365 },
  { label: '2yr', days: 730 },
];

export function Simulator({ wallet, btcPriceUsd, kesRate = DEFAULT_USD_TO_KES, lang, simulatedDaysAhead, onSimulatedDaysAheadChange, simulatedPriceChangePct, onSimulatedPriceChangePctChange }: SimulatorProps) {
  const t = translations[lang];
  const s = t.simulator;

  // Clamp to new range in case a previously stored value was outside -80..200
  const changePct = Math.max(-80, Math.min(200, simulatedPriceChangePct));
  const setChangePct = onSimulatedPriceChangePctChange;

  const isUp = changePct > 0;
  const isDown = changePct < 0;

  const simulatedPrice = btcPriceUsd * (1 + changePct / 100);
  const simulatedKesPrice = simulatedPrice * kesRate;
  const totalLoan = wallet.loanBalanceKes + wallet.interestAccruedKes;
  const simulatedLtv = calculateLtv(totalLoan, wallet.btcSats, simulatedPrice, kesRate);
  const ltvStatus = getLtvStatus(simulatedLtv);
  const simulatedBtcValueKes = satsToKes(wallet.btcSats, simulatedPrice, kesRate);
  const currentBtcValueKes = satsToKes(wallet.btcSats, btcPriceUsd, kesRate);

  // Credit available at simulated price
  const currentCreditAvailable = maxBorrowKes(wallet.btcSats, btcPriceUsd, totalLoan, kesRate);
  const simulatedCreditAvailable = maxBorrowKes(wallet.btcSats, simulatedPrice, totalLoan, kesRate);
  const extraCreditUnlocked = Math.max(0, simulatedCreditAvailable - currentCreditAvailable);
  const btcValueGain = simulatedBtcValueKes - currentBtcValueKes;

  // Liquidation thresholds for comparison
  const binanceLtv = 0.83;
  const firefishLtv = 0.50;

  function liquidationDropPct(liqLtv: number): number | null {
    if (totalLoan <= 0 || wallet.btcSats === 0) return null;
    const liqPrice = totalLoan / (liqLtv * wallet.btcSats / 1e8);
    const dropNeeded = (1 - liqPrice / btcPriceUsd) * 100;
    if (dropNeeded < 0) return null;
    return Math.max(0, Math.min(100, dropNeeded));
  }

  const binanceDrop = liquidationDropPct(binanceLtv);
  const firefishDrop = liquidationDropPct(firefishLtv);

  // Change label colour
  function changeLabelClass() {
    if (changePct === 0) return 'text-gray-600 dark:text-gray-300';
    if (isUp) {
      if (changePct <= 50) return 'text-emerald-600';
      if (changePct <= 100) return 'text-green-600';
      return 'text-green-500';
    }
    if (changePct >= -20) return 'text-yellow-600';
    if (changePct >= -40) return 'text-orange-600';
    return 'text-red-600';
  }

  function formatChange() {
    if (changePct === 0) return lang === 'en' ? 'No change' : 'Hakuna mabadiliko';
    return `${isUp ? '+' : ''}${changePct}%`;
  }

  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div className="flex items-center gap-2 mb-2">
        <div className={cn(
          'w-8 h-8 rounded-full flex items-center justify-center',
          isUp ? 'bg-emerald-500' : isDown ? 'bg-red-500' : 'bg-gray-500'
        )}>
          <span className="text-white font-black text-sm">
            {isUp ? '📈' : isDown ? '📉' : '📊'}
          </span>
        </div>
        <h2 className="text-xl font-black text-gray-900 dark:text-white">{s.title}</h2>
      </div>

      <p className="text-sm text-gray-600 dark:text-gray-400">{s.subtitle}</p>

      {/* ⏩ Time fast-forward */}
      <Card className={cn(
        'rounded-2xl border-2 transition-colors',
        simulatedDaysAhead > 0
          ? 'border-purple-400 dark:border-purple-600 bg-purple-50 dark:bg-purple-950'
          : 'border-gray-200 dark:border-gray-700'
      )}>
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-bold text-gray-900 dark:text-white">{s.timeTitle}</div>
              <div className="text-xs text-gray-500 mt-0.5">{s.timeSubtitle}</div>
            </div>
            {simulatedDaysAhead > 0 && (
              <button
                onClick={() => onSimulatedDaysAheadChange(0)}
                className="text-xs text-purple-600 dark:text-purple-400 font-semibold hover:underline flex-shrink-0 ml-2"
              >
                {s.timeReset}
              </button>
            )}
          </div>

          {/* Current value display */}
          <div className={cn(
            'rounded-xl px-4 py-2.5 text-center font-black text-lg transition-colors',
            simulatedDaysAhead > 0
              ? 'bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-500'
          )}>
            {s.timeDaysAhead(simulatedDaysAhead)}
          </div>

          <Slider
            min={0}
            max={730}
            step={1}
            value={[simulatedDaysAhead]}
            onValueChange={([v]) => onSimulatedDaysAheadChange(v)}
            className="w-full"
          />

          <div className="flex justify-between text-[10px] text-gray-400">
            <span>Now</span>
            <span>6mo</span>
            <span>1yr</span>
            <span>18mo</span>
            <span>2yr</span>
          </div>

          {/* Quick presets */}
          <div className="grid grid-cols-7 gap-1">
            {TIME_PRESETS.map(p => (
              <button
                key={p.days}
                onClick={() => onSimulatedDaysAheadChange(p.days)}
                className={cn(
                  'rounded-lg py-1.5 text-[10px] font-bold border transition-all',
                  simulatedDaysAhead === p.days
                    ? 'border-purple-500 bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300'
                    : 'border-gray-200 dark:border-gray-700 text-gray-500 hover:border-purple-300'
                )}
              >
                {p.label}
              </button>
            ))}
          </div>

          {simulatedDaysAhead > 0 && (
            <p className="text-[10px] text-purple-600 dark:text-purple-400 text-center leading-relaxed">
              {s.timeNote}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Slider card */}
      <Card className="rounded-2xl">
        <CardContent className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{s.changeLabel}</span>
            <span className={cn('text-2xl font-black', changeLabelClass())}>
              {formatChange()}
            </span>
          </div>

          <Slider
            min={-80}
            max={200}
            step={5}
            value={[changePct]}
            onValueChange={([v]) => setChangePct(v)}
            className="w-full"
          />

          {/* Tick marks — positions calculated as % of range (-80 to +200 = span 280)
              0% sits at 80/280 = 28.6% from left — use absolute positioning so it's accurate */}
          <div className="relative h-3">
            {[
              { label: '-80%', pct: -80 },
              { label: '-40%', pct: -40 },
              { label: 'Now',  pct: 0   },
              { label: '+100%', pct: 100 },
              { label: '+200%', pct: 200 },
            ].map(({ label, pct: tickPct }) => {
              const pos = ((tickPct - (-80)) / (200 - (-80))) * 100;
              return (
                <span
                  key={tickPct}
                  className={cn(
                    'absolute text-[10px] -translate-x-1/2',
                    tickPct === 0 ? 'text-gray-600 dark:text-gray-300 font-semibold' : 'text-gray-400'
                  )}
                  style={{ left: `${pos}%` }}
                >
                  {label}
                </span>
              );
            })}
          </div>

          {/* Quick preset buttons */}
          <div className="grid grid-cols-7 gap-1">
            {PRESETS.map(pct => (
              <button
                key={pct}
                onClick={() => setChangePct(pct)}
                className={cn(
                  'rounded-lg py-1.5 text-[10px] font-bold border transition-all',
                  changePct === pct
                    ? pct > 0
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950 text-emerald-700'
                      : pct < 0
                        ? 'border-red-500 bg-red-50 dark:bg-red-950 text-red-600'
                        : 'border-gray-400 bg-gray-100 dark:bg-gray-700 text-gray-700'
                    : 'border-gray-200 dark:border-gray-700 text-gray-500 hover:border-gray-400'
                )}
              >
                {pct === 0 ? 'Now' : pct > 0 ? `+${pct}%` : `${pct}%`}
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
        <Card className={cn(
          'rounded-2xl',
          isUp ? 'bg-emerald-50 dark:bg-emerald-950' : isDown ? 'bg-red-50 dark:bg-red-950' : ''
        )}>
          <CardContent className="p-3">
            <div className="text-xs text-gray-500">{s.simulatedPrice}</div>
            <div className={cn('text-lg font-black', changeLabelClass())}>
              ${Math.round(simulatedPrice).toLocaleString()}
            </div>
            <div className="text-xs text-gray-400">KSh {Math.round(simulatedKesPrice).toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>

      {/* === UPSIDE PANEL === */}
      {wallet.btcSats > 0 && isUp && (
        <Card className="rounded-2xl border-2 border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950">
          <CardContent className="p-4 space-y-3">
            <h3 className="font-bold text-sm text-emerald-800 dark:text-emerald-300">{s.upsideTitle}</h3>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">{s.btcValueLabel}</span>
                <div className="text-right">
                  <span className="font-black text-emerald-700 dark:text-emerald-300">
                    KSh {formatKes(simulatedBtcValueKes)}
                  </span>
                  <div className="text-[10px] text-emerald-600">
                    +KSh {formatKes(btcValueGain)}
                  </div>
                </div>
              </div>

              {totalLoan > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">{s.ltvDropLabel}</span>
                  <span className={cn(
                    'font-black text-lg',
                    ltvStatus === 'safe' || ltvStatus === 'none' ? 'text-green-600' :
                    ltvStatus === 'caution' ? 'text-yellow-600' : 'text-orange-600'
                  )}>
                    {formatLtv(simulatedLtv)}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">{s.creditUnlockedLabel}</span>
                <span className="font-black text-emerald-700 dark:text-emerald-300">
                  +KSh {formatKes(extraCreditUnlocked)}
                </span>
              </div>
            </div>

            {/* Upside message */}
            {extraCreditUnlocked > 0 && (
              <div className="bg-emerald-100 dark:bg-emerald-900 rounded-xl p-3 text-xs text-emerald-800 dark:text-emerald-200 leading-relaxed">
                💡 {s.upsideMessage(changePct, formatKes(extraCreditUnlocked))}
              </div>
            )}

            <div className="bg-gray-900 dark:bg-gray-700 rounded-xl p-3 text-center">
              <div className="text-2xl mb-1">🚀</div>
              <p className="text-white font-bold text-xs">{s.hodlMessage}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* === YOUR POSITION (no change or downside) === */}
      {wallet.btcSats > 0 && !isUp && (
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

      {/* === WHAT OTHER PLATFORMS WOULD DO (downside only) === */}
      {wallet.btcSats > 0 && totalLoan > 0 && isDown && (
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
                      {lang === 'en'
                        ? `Liquidates at -${firefishDrop.toFixed(0)}% price drop`
                        : `Inauza kwa -${firefishDrop.toFixed(0)}% kushuka kwa bei`}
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
                      {lang === 'en'
                        ? `Liquidates at -${binanceDrop.toFixed(0)}% price drop`
                        : `Inauza kwa -${binanceDrop.toFixed(0)}% kushuka kwa bei`}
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
              ? 'Buy Bitcoin first to see how price changes affect your position.'
              : 'Nunua Bitcoin kwanza kuona jinsi mabadiliko ya bei yanaathiri nafasi yako.'}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
