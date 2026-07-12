import React, { useState } from 'react';
import { WalletState, formatKes, formatBtc, formatSats, satsToKes, calculateLtv, maxBorrowKes, getLtvStatus, getLowLtvAlertType, DAILY_INTEREST_RATE, DEFAULT_USD_TO_KES } from '@/lib/walletState';
import { translations, Language } from '@/lib/translations';
import { LtvMeter } from './LtvMeter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface DashboardProps {
  wallet: WalletState;
  btcPriceUsd: number;
  kesRate?: number;
  isPriceLive: boolean;
  isOverridePrice?: boolean;
  isSimulatorPrice?: boolean;
  simulatedPriceChangePct?: number;
  priceSource?: 'utxoracle' | 'cached' | 'mock' | 'loading';
  lang: Language;
  simulatedDaysAhead?: number;
  onDraw: () => void;
  onRepay: () => void;
  onWithdraw: () => void;
  onBuy: () => void;
  onGoToSimulator?: () => void;
  onUpdateWallet: (updates: Partial<WalletState>) => void;
}

export function Dashboard({
  wallet,
  btcPriceUsd,
  kesRate = DEFAULT_USD_TO_KES,
  isPriceLive,
  isOverridePrice,
  isSimulatorPrice = false,
  simulatedPriceChangePct = 0,
  priceSource = 'mock',
  lang,
  simulatedDaysAhead = 0,
  onDraw,
  onRepay,
  onWithdraw,
  onBuy,
  onGoToSimulator,
  onUpdateWallet,
}: DashboardProps) {
  const t = translations[lang];
  const d = t.dashboard;

  const btcValueKes = satsToKes(wallet.btcSats, btcPriceUsd, kesRate);
  const totalLoan = wallet.loanBalanceKes + wallet.interestAccruedKes;
  const ltv = calculateLtv(totalLoan, wallet.btcSats, btcPriceUsd, kesRate);
  const creditAvailable = maxBorrowKes(wallet.btcSats, btcPriceUsd, totalLoan, kesRate);
  const ltvStatus = getLtvStatus(ltv);
  const btcPriceKes = btcPriceUsd * kesRate;

  // Low LTV alert — smart: repay nudge vs buy-more nudge depending on holding history
  const currentLtvPct = parseFloat((ltv * 100).toFixed(1));
  const simulatedNowMs = Date.now() + simulatedDaysAhead * 24 * 60 * 60 * 1000;
  const lowLtvAlertType = getLowLtvAlertType(
    ltv,
    wallet.alertThresholdLtv,
    wallet.alertEnabled,
    totalLoan,
    wallet.btcPurchaseHistory ?? [],
    wallet.loanDrawnAt ?? null,
    simulatedNowMs,
  );
  const showLowLtvAlert = lowLtvAlertType !== 'none';
  const showRepayAlert = lowLtvAlertType === 'repay';
  const showBuyMoreAlert = lowLtvAlertType === 'buyMore';

  // High LTV info — educational, not a crisis
  const showHighLtvInfo = totalLoan > 0 && ltvStatus === 'danger';

  const canLowerThreshold = wallet.alertThresholdLtv > 10;
  const lowerThreshold = Math.max(10, wallet.alertThresholdLtv - 5);

  // Static interest estimates (no live accrual)
  const dailyInterestKes = wallet.loanBalanceKes * DAILY_INTEREST_RATE;
  const monthlyInterestKes = dailyInterestKes * 30;

  // High LTV info banner — dismissed until LTV drops back below 80% then rises again
  const [highLtvDismissedAt, setHighLtvDismissedAt] = useState<number | null>(null);
  // Reset dismiss if LTV drops below 80% (so it reappears next time it crosses 80%)
  React.useEffect(() => {
    if (!showHighLtvInfo && highLtvDismissedAt !== null) {
      setHighLtvDismissedAt(null);
    }
  }, [showHighLtvInfo, highLtvDismissedAt]);
  const showHighLtvBanner = showHighLtvInfo && highLtvDismissedAt === null;

  return (
    <div className="space-y-4 pb-6">

      {/* 🎉 Low LTV repay alert — held for a while, good time to pay down loan */}
      {showRepayAlert && (
        <div className="bg-green-50 dark:bg-green-950 border border-green-400 dark:border-green-700 rounded-2xl p-4">
          <div className="flex items-start gap-3">
            <span className="text-2xl">🎉</span>
            <div className="flex-1">
              <p className="font-bold text-green-800 dark:text-green-200 text-sm">
                {d.lowLtvAlertTitle(currentLtvPct)}
              </p>
              <p className="text-green-700 dark:text-green-300 text-xs mt-1 leading-relaxed">
                {d.lowLtvAlertBody}
              </p>
              {totalLoan > 0 && (
                <p className="text-green-700 dark:text-green-300 text-xs mt-1 font-medium">
                  {d.repayToTarget(formatKes(totalLoan), wallet.alertThresholdLtv)}
                </p>
              )}
              <div className="flex flex-wrap gap-2 mt-3">
                <Button
                  size="sm"
                  className="bg-green-600 hover:bg-green-500 text-white text-xs h-8"
                  onClick={onRepay}
                >
                  💰 {d.repay}
                </Button>
                {canLowerThreshold && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-green-400 text-green-800 dark:text-green-200 text-xs h-8"
                    onClick={() => onUpdateWallet({ alertThresholdLtv: lowerThreshold })}
                  >
                    🔔 {lang === 'en' ? `Lower alert to ${lowerThreshold}%` : `Punguza hadi ${lowerThreshold}%`}
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  className="border-green-300 text-green-700 dark:text-green-400 text-xs h-8"
                  onClick={() => onUpdateWallet({ alertEnabled: false })}
                >
                  🔕 {lang === 'en' ? 'Disable alerts' : 'Zima arifa'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ₿ Low LTV buy-more alert — recently bought or fresh loan, savings mode */}
      {showBuyMoreAlert && (
        <div className="bg-orange-50 dark:bg-orange-950 border border-orange-400 dark:border-orange-700 rounded-2xl p-4">
          <div className="flex items-start gap-3">
            <span className="text-2xl">₿</span>
            <div className="flex-1">
              <p className="font-bold text-orange-800 dark:text-orange-200 text-sm">
                {d.buyMoreAlertTitle(currentLtvPct)}
              </p>
              <p className="text-orange-700 dark:text-orange-300 text-xs mt-1 leading-relaxed">
                {d.buyMoreAlertBody}
              </p>
              <div className="flex flex-wrap gap-2 mt-3">
                <Button
                  size="sm"
                  className="bg-orange-500 hover:bg-orange-400 text-white text-xs h-8"
                  onClick={onBuy}
                >
                  ₿ {d.buyMoreBtn}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-orange-300 text-orange-700 dark:text-orange-400 text-xs h-8"
                  onClick={() => onUpdateWallet({ alertEnabled: false })}
                >
                  🔕 {lang === 'en' ? 'Disable alerts' : 'Zima arifa'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 🔵 High LTV info — educational banner, not a crisis */}
      {showHighLtvBanner && (
        <div className="bg-blue-50 dark:bg-blue-950 border border-blue-300 dark:border-blue-700 rounded-2xl p-4">
          <div className="flex items-start gap-3">
            <span className="text-2xl">ℹ️</span>
            <div className="flex-1">
              <p className="font-bold text-blue-800 dark:text-blue-200 text-sm">
                {d.highLtvInfoTitle}
              </p>
              <p className="text-blue-700 dark:text-blue-300 text-xs mt-1 leading-relaxed">
                {d.highLtvInfoBody(currentLtvPct)}
              </p>
              <Button
                size="sm"
                className="mt-3 bg-blue-600 hover:bg-blue-500 text-white text-xs h-8"
                onClick={onRepay}
              >
                💰 {lang === 'en' ? 'Repay when ready' : 'Lipa utakapokuwa tayari'}
              </Button>
            </div>
            <button
              onClick={() => setHighLtvDismissedAt(Date.now())}
              className="text-blue-400 hover:text-blue-600 dark:hover:text-blue-200 text-lg leading-none flex-shrink-0 mt-0.5"
              aria-label="Dismiss"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* No Liquidation badge */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center">
            <span className="text-white font-black text-sm">₿</span>
          </div>
          <div>
            <div className="font-black text-lg leading-none text-gray-900 dark:text-white">BitKopo</div>
            <div className="text-xs text-gray-500">{t.appTagline}</div>
          </div>
        </div>
        <Badge className="bg-green-600 hover:bg-green-600 text-white text-xs py-1">
          🔒 {t.noLiquidation}
        </Badge>
      </div>

      {/* ⏩ Time fast-forward chip — shown whenever time is shifted */}
      {simulatedDaysAhead > 0 && (
        <button
          onClick={onGoToSimulator}
          className="w-full flex items-center justify-between bg-purple-100 dark:bg-purple-950 border border-purple-300 dark:border-purple-700 rounded-xl px-3 py-2 text-xs text-purple-700 dark:text-purple-300 font-medium hover:bg-purple-200 dark:hover:bg-purple-900 transition-colors"
        >
          <span>
            {t.simulator.timeBadge(simulatedDaysAhead)}
            <span className="font-normal ml-1 text-purple-500">
              — {lang === 'en' ? 'demo clock is fast-forwarded' : 'saa ya demo imesogezwa mbele'}
            </span>
          </span>
          <span className="text-purple-400 text-[10px]">{lang === 'en' ? 'tap to adjust ›' : 'gusa kubadilisha ›'}</span>
        </button>
      )}

      {/* BTC Price chip */}
      <div className={cn(
        'flex items-center gap-2 rounded-xl px-3 py-2',
        isSimulatorPrice
          ? 'bg-purple-100 dark:bg-purple-950 border border-purple-300 dark:border-purple-700'
          : isOverridePrice
            ? 'bg-purple-100 dark:bg-purple-950 border border-purple-300 dark:border-purple-700'
            : 'bg-gray-100 dark:bg-gray-800'
      )}>
        <span className="text-orange-500 font-bold text-sm">₿</span>
        <span className="text-xs text-gray-600 dark:text-gray-400">
          {isSimulatorPrice
            ? (lang === 'en' ? 'Sim price' : 'Bei ya sim')
            : isOverridePrice
              ? (lang === 'en' ? 'Simulated price' : 'Bei iliyoigizwa')
              : isPriceLive ? t.common.livePrice : t.common.mockPrice}:
        </span>
        <span className="font-bold text-gray-900 dark:text-white text-sm">
          ${Math.round(btcPriceUsd).toLocaleString()} / KSh {Math.round(btcPriceKes).toLocaleString()}
        </span>
        <span className="ml-auto flex items-center gap-1">
          {isSimulatorPrice ? (
            <>
              <span className="w-2 h-2 rounded-full bg-purple-500" />
              <span className={cn(
                'text-[10px] font-semibold',
                simulatedPriceChangePct > 0 ? 'text-emerald-600' : 'text-red-500'
              )}>
                {simulatedPriceChangePct > 0 ? `+${simulatedPriceChangePct}%` : `${simulatedPriceChangePct}%`}
              </span>
            </>
          ) : isOverridePrice ? (
            <>
              <span className="w-2 h-2 rounded-full bg-purple-500" />
              <span className="text-[10px] text-purple-600 font-semibold">SIM</span>
            </>
          ) : priceSource === 'loading' ? (
            <span className="text-[10px] text-gray-400 animate-pulse">...</span>
          ) : priceSource === 'utxoracle' ? (
            <>
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] text-green-600 font-semibold">ON-CHAIN</span>
            </>
          ) : priceSource === 'cached' ? (
            <>
              <span className="w-2 h-2 rounded-full bg-yellow-400" />
              <span className="text-[10px] text-yellow-600 font-semibold">CACHED</span>
            </>
          ) : (
            <>
              <span className="w-2 h-2 rounded-full bg-gray-400" />
              <span className="text-[10px] text-gray-500">MOCK</span>
            </>
          )}
        </span>
      </div>

      {/* M-Pesa Balance */}
      <Card className="bg-green-600 border-0 text-white rounded-2xl">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-green-100 text-xs font-medium">{d.mpesaBalance}</div>
              <div className="text-3xl font-black mt-0.5">KSh {formatKes(wallet.mpesaBalance)}</div>
            </div>
            <div className="text-right">
              <div className="text-4xl">📱</div>
              <div className="text-[10px] text-green-200 mt-1">M-PESA</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* BTC Held */}
      <Card className="bg-orange-500 border-0 text-white rounded-2xl">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-orange-100 text-xs font-medium">{d.btcHeld}</div>
              <div className="text-2xl font-black mt-0.5">
                {formatBtc(wallet.btcSats)} {t.common.btc}
              </div>
              <div className="text-orange-100 text-sm font-medium">
                {formatSats(wallet.btcSats)} {t.common.sats}
              </div>
              <div className="text-white/80 text-xs mt-0.5">
                ≈ KSh {formatKes(btcValueKes)}
              </div>
            </div>
            <div className="text-right">
              <div className="text-4xl">₿</div>
              {wallet.btcSats === 0 && (
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-2 border-white text-white hover:bg-white/20 text-xs"
                  onClick={onBuy}
                >
                  {t.nav.buy}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* LTV Meter */}
      {wallet.btcSats > 0 && (
        <Card className="rounded-2xl">
          <CardContent className="p-4">
            <LtvMeter ltv={ltv} lang={lang} />
            {ltvStatus === 'danger' && (
              <div className="mt-3 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-xl p-3 text-sm text-red-800 dark:text-red-200">
                ⚠️ {d.ltvDanger}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Credit Stats Grid */}
      {wallet.btcSats > 0 && (
        <div className="grid grid-cols-2 gap-3">
          <Card className="rounded-2xl">
            <CardContent className="p-4">
              <div className="text-xs text-gray-500 dark:text-gray-400">{d.creditAvailable}</div>
              <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                KSh {formatKes(creditAvailable)}
              </div>
            </CardContent>
          </Card>
          <Card className="rounded-2xl">
            <CardContent className="p-4">
              <div className="text-xs text-gray-500 dark:text-gray-400">{d.outstandingLoan}</div>
              <div className="text-xl font-bold text-gray-900 dark:text-white mt-1">
                KSh {formatKes(wallet.loanBalanceKes)}
              </div>
            </CardContent>
          </Card>
          <Card className="rounded-2xl">
            <CardContent className="p-4">
              <div className="text-xs text-gray-500 dark:text-gray-400">{d.dailyInterest}</div>
              <div className="text-xl font-bold text-yellow-600 dark:text-yellow-400 mt-1">
                KSh {formatKes(dailyInterestKes)}
              </div>
              <div className="text-[10px] text-gray-400 mt-1">
                {d.monthlyInterest}: KSh {formatKes(monthlyInterestKes)}
              </div>
            </CardContent>
          </Card>
          <Card className="rounded-2xl">
            <CardContent className="p-4">
              <div className="text-xs text-gray-500 dark:text-gray-400">{d.alertThreshold}</div>
              <div className="text-xl font-bold text-blue-600 dark:text-blue-400 mt-1">
                {wallet.alertThresholdLtv}% LTV
              </div>
              <div className="text-[10px] text-gray-400 mt-1">
                {wallet.alertEnabled ? '🔔 Active' : '🔕 Off'}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Action buttons */}
      {wallet.btcSats > 0 && (
        <div className="grid grid-cols-3 gap-3">
          <Button
            onClick={onDraw}
            disabled={ltvStatus === 'danger'}
            className={cn(
              'h-14 flex-col rounded-2xl text-sm font-bold',
              ltvStatus === 'danger'
                ? 'bg-gray-300 dark:bg-gray-700 text-gray-500'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white'
            )}
          >
            <span className="text-xl">💸</span>
            {d.drawKes}
          </Button>
          <Button
            onClick={onRepay}
            disabled={totalLoan <= 0}
            variant="outline"
            className="h-14 flex-col rounded-2xl text-sm font-bold border-2"
          >
            <span className="text-xl">💰</span>
            {d.repay}
          </Button>
          <Button
            onClick={onWithdraw}
            variant="outline"
            className="h-14 flex-col rounded-2xl text-sm font-bold border-2 border-orange-500 text-orange-600"
          >
            <span className="text-xl">⬆️</span>
            {d.withdrawBtc}
          </Button>
        </div>
      )}

      {/* Empty state */}
      {wallet.btcSats === 0 && (
        <Card className="border-dashed rounded-2xl">
          <CardContent className="py-10 text-center">
            <div className="text-5xl mb-4">₿</div>
            <p className="text-gray-500 dark:text-gray-400 mb-4 max-w-xs mx-auto text-sm">
              {lang === 'en'
                ? 'You have no Bitcoin yet. Buy some to unlock your credit line.'
                : 'Bado huna Bitcoin. Nunua kidogo ili kufungua mstari wako wa mkopo.'}
            </p>
            <Button
              onClick={onBuy}
              className="bg-orange-500 hover:bg-orange-400 text-white rounded-2xl font-bold h-12 px-8"
            >
              {lang === 'en' ? '₿ Buy Bitcoin Now' : '₿ Nunua Bitcoin Sasa'}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
