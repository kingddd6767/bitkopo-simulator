import React, { useState, useEffect, useCallback } from 'react';
import { useSeoMeta } from '@unhead/react';
import { useBtcPrice } from '@/hooks/useBtcPrice';
import type { PriceSourceOverride } from '@/components/BitKopo/Settings';
import {
  WalletState,
  loadWalletState,
  saveWalletState,
  resetWalletState,
  accrueInterestToNow,
} from '@/lib/walletState';
import { Language } from '@/lib/translations';
import { Onboarding } from '@/components/BitKopo/Onboarding';
import { Dashboard } from '@/components/BitKopo/Dashboard';
import { BuyBitcoin } from '@/components/BitKopo/BuyBitcoin';
import { CreditActions } from '@/components/BitKopo/CreditActions';
import { Simulator } from '@/components/BitKopo/Simulator';
import { Education } from '@/components/BitKopo/Education';
import { History } from '@/components/BitKopo/History';
import { Settings } from '@/components/BitKopo/Settings';
import { cn } from '@/lib/utils';

type Tab = 'dashboard' | 'buy' | 'credit' | 'history' | 'more' | 'simulator' | 'education' | 'settings';

const MOCK_BTC_PRICE_USD = 108000;

export default function Index() {
  useSeoMeta({
    title: 'BitKopo Simulator — Bitcoin Savings & Credit for Kenya',
    description: 'Interactive demo of BitKopo — borrow against your Bitcoin without selling. No liquidation, ever. This is a simulation only.',
  });

  const [wallet, setWallet] = useState<WalletState>(() => loadWalletState());
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [creditDefaultTab, setCreditDefaultTab] = useState<string | undefined>(undefined);
  const [priceSourceOverride, setPriceSourceOverride] = useState<PriceSourceOverride>('auto');
  const [simulatedDaysAhead, setSimulatedDaysAhead] = useState(0);
  const [simulatedPriceChangePct, setSimulatedPriceChangePct] = useState(0);

  const { data: priceData, isFetching: isPriceFetching, isPlaceholderData } = useBtcPrice(priceSourceOverride);
  const liveBtcPrice = priceData?.priceUsd ?? MOCK_BTC_PRICE_USD;
  const kesRate = priceData?.kesRate ?? 130;
  // Simulator price change takes precedence over the Settings manual override when active
  const simulatorPrice = simulatedPriceChangePct !== 0
    ? liveBtcPrice * (1 + simulatedPriceChangePct / 100)
    : null;
  const btcPriceUsd = simulatorPrice ?? liveBtcPrice;
  const isSimulatorPrice = simulatorPrice !== null;
  const isPriceLive = priceData?.source === 'utxoracle' && !isPlaceholderData;
  // Show 'loading' badge while the first live fetch is in flight (isPlaceholderData=true)
  // or while a subsequent refetch is happening — never flash 'cached' on startup
  const priceSource = (isPlaceholderData || isPriceFetching) ? 'loading' : (priceData?.source ?? 'mock');

  const lang: Language = wallet.language;

  // Persist wallet state
  const updateWallet = useCallback((updates: Partial<WalletState> | ((prev: WalletState) => WalletState)) => {
    setWallet(prev => {
      const next = typeof updates === 'function' ? updates(prev) : { ...prev, ...updates };
      saveWalletState(next);
      return next;
    });
  }, []);

  // No live interest accrual ticker — interest is shown as static daily/monthly estimates

  // simNow() returns current time shifted by the demo clock offset
  // All transactions are stamped with this so history reflects simulated time
  function simNow() {
    return Date.now() + simulatedDaysAhead * 24 * 60 * 60 * 1000;
  }

  function makeTxId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  // Handlers
  function handleBuy(kesAmount: number, satsAmount: number, ref?: string) {
    const now = simNow();
    const tx = { id: makeTxId(), type: 'btc_buy' as const, timestampMs: now, kesAmount: -kesAmount, satsAmount, ref };
    updateWallet(prev => ({
      ...prev,
      mpesaBalance: prev.mpesaBalance - kesAmount,
      btcSats: prev.btcSats + satsAmount,
      btcPurchaseHistory: [...(prev.btcPurchaseHistory ?? []), { sats: satsAmount, timestampMs: now }],
      txHistory: [...(prev.txHistory ?? []), tx],
    }));
  }

  function handleSimDeposit(sats: number, type: 'btc_deposit' | 'btc_lightning' = 'btc_deposit') {
    const now = simNow();
    const tx = { id: makeTxId(), type, timestampMs: now, satsAmount: sats };
    updateWallet(prev => ({
      ...prev,
      btcSats: prev.btcSats + sats,
      btcPurchaseHistory: [...(prev.btcPurchaseHistory ?? []), { sats, timestampMs: now }],
      txHistory: [...(prev.txHistory ?? []), tx],
    }));
  }

  function handleDraw(kesAmount: number, ref?: string) {
    const now = simNow();
    const tx = { id: makeTxId(), type: 'credit_draw' as const, timestampMs: now, kesAmount, ref };
    updateWallet(prev => {
      const accrued = accrueInterestToNow(prev, now);
      return {
        ...accrued,
        loanBalanceKes: accrued.loanBalanceKes + kesAmount,
        mpesaBalance: accrued.mpesaBalance + kesAmount,
        loanDrawnAt: accrued.loanDrawnAt ?? now,
        txHistory: [...(accrued.txHistory ?? []), tx],
      };
    });
  }

  function handleRepay(kesAmount: number, ref?: string) {
    const now = simNow();
    updateWallet(prev => {
      const prev2 = accrueInterestToNow(prev, now);
      const totalLoan = prev2.loanBalanceKes + prev2.interestAccruedKes;
      const actualRepay = Math.min(kesAmount, totalLoan);
      let interestLeft = prev2.interestAccruedKes;
      let principalLeft = prev2.loanBalanceKes;
      let remaining = actualRepay;

      if (remaining >= interestLeft) {
        remaining -= interestLeft;
        interestLeft = 0;
      } else {
        interestLeft -= remaining;
        remaining = 0;
      }
      principalLeft = Math.max(0, principalLeft - remaining);

      const tx = { id: makeTxId(), type: 'credit_repay' as const, timestampMs: now, kesAmount: -actualRepay, ref };
      return {
        ...prev2,
        mpesaBalance: prev2.mpesaBalance - actualRepay,
        loanBalanceKes: principalLeft,
        interestAccruedKes: interestLeft,
        loanDrawnAt: principalLeft <= 0 && interestLeft <= 0 ? null : prev2.loanDrawnAt,
        txHistory: [...(prev2.txHistory ?? []), tx],
      };
    });
  }

  function handleRepayWithBtc(sats: number) {
    const now = simNow();
    updateWallet(prev => {
      const prev2 = accrueInterestToNow(prev, now);
      const btcValueKes = (sats / 100_000_000) * btcPriceUsd * kesRate;
      const totalLoan = prev2.loanBalanceKes + prev2.interestAccruedKes;
      const actualRepay = Math.min(btcValueKes, totalLoan);
      let interestLeft = prev2.interestAccruedKes;
      let principalLeft = prev2.loanBalanceKes;
      let remaining = actualRepay;
      if (remaining >= interestLeft) {
        remaining -= interestLeft;
        interestLeft = 0;
      } else {
        interestLeft -= remaining;
        remaining = 0;
      }
      principalLeft = Math.max(0, principalLeft - remaining);
      const tx = { id: makeTxId(), type: 'credit_repay_btc' as const, timestampMs: now, satsAmount: -sats, kesAmount: -actualRepay };
      return {
        ...prev2,
        btcSats: prev2.btcSats - sats,
        loanBalanceKes: principalLeft,
        interestAccruedKes: interestLeft,
        loanDrawnAt: principalLeft <= 0 && interestLeft <= 0 ? null : prev2.loanDrawnAt,
        txHistory: [...(prev2.txHistory ?? []), tx],
      };
    });
  }

  function handleMpesaSend(kesAmount: number, phone: string) {
    const now = simNow();
    const tx = { id: makeTxId(), type: 'mpesa_send' as const, timestampMs: now, kesAmount: -kesAmount, ref: phone };
    updateWallet(prev => ({
      ...prev,
      mpesaBalance: prev.mpesaBalance - kesAmount,
      txHistory: [...(prev.txHistory ?? []), tx],
    }));
  }

  function handleWithdraw(sats: number, destination: string) {
    const now = simNow();
    const tx = { id: makeTxId(), type: 'btc_withdraw' as const, timestampMs: now, satsAmount: -sats, ref: destination };
    updateWallet(prev => ({
      ...prev,
      btcSats: prev.btcSats - sats,
      txHistory: [...(prev.txHistory ?? []), tx],
    }));
  }

  function handleReset() {
    const fresh = resetWalletState();
    setWallet(fresh);
    setSimulatedDaysAhead(0);
    setSimulatedPriceChangePct(0);
    setActiveTab('dashboard');
  }


  function handleCompleteOnboarding(mpesaName: string, mpesaPhone: string) {
    updateWallet({ onboardingComplete: true, mpesaVerified: true, mpesaName, mpesaPhone });
  }

  function navigateToCreditDraw() {
    setCreditDefaultTab('draw');
    setActiveTab('credit');
  }
  function navigateToCreditRepay() {
    setCreditDefaultTab('repay');
    setActiveTab('credit');
  }
  function navigateToBitcoinWithdraw() {
    setActiveTab('buy');
  }

  // Show onboarding
  if (!wallet.onboardingComplete) {
    return <Onboarding lang={lang} onComplete={(name, phone) => handleCompleteOnboarding(name, phone)} />;
  }

  const navItems: { id: Tab; emoji: string; labelEn: string; labelSw: string }[] = [
    { id: 'dashboard', emoji: '🏠', labelEn: 'Home', labelSw: 'Nyumbani' },
    { id: 'buy', emoji: '₿', labelEn: 'Bitcoin', labelSw: 'Bitcoin' },
    { id: 'credit', emoji: '💸', labelEn: 'Credit', labelSw: 'Mkopo' },
    { id: 'history', emoji: '📋', labelEn: 'History', labelSw: 'Historia' },
    { id: 'more', emoji: '⋯', labelEn: 'More', labelSw: 'Zaidi' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col max-w-lg mx-auto">
      {/* Main content */}
      <main className="flex-1 overflow-y-auto px-4 pt-4 pb-24">
        {activeTab === 'dashboard' && (
          <Dashboard
            wallet={wallet}
            btcPriceUsd={btcPriceUsd}
            kesRate={kesRate}
            isPriceLive={isPriceLive && !isSimulatorPrice}
            isOverridePrice={false}
            isSimulatorPrice={isSimulatorPrice}
            simulatedPriceChangePct={simulatedPriceChangePct}
            priceSource={priceSource}
            lang={lang}
            simulatedDaysAhead={simulatedDaysAhead}
            onDraw={navigateToCreditDraw}
            onRepay={navigateToCreditRepay}
            onWithdraw={navigateToBitcoinWithdraw}
            onBuy={() => setActiveTab('buy')}
            onGoToSimulator={() => setActiveTab('simulator')}
            onUpdateWallet={updates => updateWallet(updates)}
            onMpesaSend={handleMpesaSend}
          />
        )}

        {activeTab === 'buy' && (
          <BuyBitcoin
            wallet={wallet}
            btcPriceUsd={btcPriceUsd}
            kesRate={kesRate}
            lang={lang}
            onBuy={handleBuy}
            onSimDeposit={handleSimDeposit}
            onWithdraw={handleWithdraw}
          />
        )}

        {activeTab === 'credit' && (
          <CreditActions
            wallet={wallet}
            btcPriceUsd={btcPriceUsd}
            kesRate={kesRate}
            lang={lang}
            onDraw={handleDraw}
            onRepay={handleRepay}
            onRepayWithBtc={handleRepayWithBtc}
            onMpesaSend={handleMpesaSend}
            defaultTab={creditDefaultTab}
          />
        )}

        {activeTab === 'history' && (
          <History
            txHistory={wallet.txHistory ?? []}
            lang={lang}
            simulatedDaysAhead={simulatedDaysAhead}
          />
        )}

        {activeTab === 'more' && (
          <div className="space-y-3 pb-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center">
                <span className="text-white font-black text-sm">⋯</span>
              </div>
              <h2 className="text-xl font-black text-gray-900 dark:text-white">
                {lang === 'en' ? 'More' : 'Zaidi'}
              </h2>
            </div>
            {[
              { id: 'simulator' as Tab, emoji: '📉', labelEn: 'Price Simulator', labelSw: 'Kisimulizi cha Bei', descEn: 'See how price changes affect your position', descSw: 'Ona jinsi mabadiliko ya bei yanavyoathiri nafasi yako' },
              { id: 'education' as Tab, emoji: '📚', labelEn: 'Learn', labelSw: 'Jifunza', descEn: 'LTV safety, real platforms, liquidation risks', descSw: 'Usalama wa LTV, majukwaa halisi, hatari za liquidation' },
              { id: 'settings' as Tab, emoji: '⚙️', labelEn: 'Settings', labelSw: 'Mipangilio', descEn: 'Language, alerts, price source, reset', descSw: 'Lugha, arifa, chanzo cha bei, weka upya' },
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className="w-full flex items-center gap-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <div className="w-12 h-12 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-2xl flex-shrink-0">
                  {item.emoji}
                </div>
                <div>
                  <div className="font-bold text-gray-900 dark:text-white">{lang === 'en' ? item.labelEn : item.labelSw}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{lang === 'en' ? item.descEn : item.descSw}</div>
                </div>
                <span className="ml-auto text-gray-300 dark:text-gray-600 text-lg">›</span>
              </button>
            ))}

            {/* Verified identity card */}
            {wallet.mpesaVerified && (
              <div className="bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-2xl p-4 flex items-center gap-3">
                <span className="text-2xl">✅</span>
                <div>
                  <div className="font-bold text-green-800 dark:text-green-200 text-sm">{wallet.mpesaName}</div>
                  <div className="text-xs text-green-600 dark:text-green-400 font-mono">{wallet.mpesaPhone}</div>
                  <div className="text-xs text-green-500 mt-0.5">{lang === 'en' ? 'M-Pesa identity verified' : 'Utambulisho wa M-Pesa umethibitishwa'}</div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'simulator' && (
          <Simulator
            wallet={wallet}
            btcPriceUsd={liveBtcPrice}
            kesRate={kesRate}
            lang={lang}
            simulatedDaysAhead={simulatedDaysAhead}
            onSimulatedDaysAheadChange={setSimulatedDaysAhead}
            simulatedPriceChangePct={simulatedPriceChangePct}
            onSimulatedPriceChangePctChange={setSimulatedPriceChangePct}
          />
        )}

        {activeTab === 'education' && (
          <Education lang={lang} />
        )}

        {activeTab === 'settings' && (
          <Settings
            wallet={wallet}
            lang={lang}
            onUpdate={updates => updateWallet(updates)}
            onReset={handleReset}
            liveBtcPrice={liveBtcPrice}
            kesRate={kesRate}
            priceSource={priceData?.source ?? 'mock'}
            priceSourceOverride={priceSourceOverride}
            onPriceSourceOverride={setPriceSourceOverride}
            isPriceFetching={isPriceFetching}
            priceUpdatedAt={priceData?.updatedAt}
            priceDate={priceData?.date}
            onGoToSimulator={() => setActiveTab('simulator')}
          />
        )}
      </main>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 z-50 shadow-xl">
        <div className="flex">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => {
                if (item.id !== 'credit') setCreditDefaultTab(undefined);
                setActiveTab(item.id);
              }}
              className={cn(
                'flex-1 flex flex-col items-center justify-center py-2 px-1 transition-all',
                activeTab === item.id
                  ? 'text-orange-500'
                  : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
              )}
            >
              <span className={cn(
                'text-xl transition-transform',
                activeTab === item.id ? 'scale-110' : ''
              )}>
                {item.emoji}
              </span>
              <span className="text-[10px] font-semibold mt-0.5">
                {lang === 'en' ? item.labelEn : item.labelSw}
              </span>
              {activeTab === item.id && (
                <span className="w-1 h-1 rounded-full bg-orange-500 mt-0.5" />
              )}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
