import React, { useState, useEffect, useCallback } from 'react';
import { useSeoMeta } from '@unhead/react';
import { useBtcPrice } from '@/hooks/useBtcPrice';
import type { PriceSourceOverride } from '@/components/BitKopo/Settings';
import {
  WalletState,
  loadWalletState,
  saveWalletState,
  resetWalletState,
} from '@/lib/walletState';
import { Language } from '@/lib/translations';
import { Onboarding } from '@/components/BitKopo/Onboarding';
import { Dashboard } from '@/components/BitKopo/Dashboard';
import { BuyBitcoin } from '@/components/BitKopo/BuyBitcoin';
import { CreditActions } from '@/components/BitKopo/CreditActions';
import { Simulator } from '@/components/BitKopo/Simulator';
import { Education } from '@/components/BitKopo/Education';
import { Settings } from '@/components/BitKopo/Settings';
import { cn } from '@/lib/utils';

type Tab = 'dashboard' | 'buy' | 'credit' | 'simulator' | 'education' | 'settings';

const MOCK_BTC_PRICE_USD = 108000;

export default function Index() {
  useSeoMeta({
    title: 'BitKopo — Bitcoin Savings & Credit for Kenya',
    description: 'Borrow against your Bitcoin without selling. No liquidation, ever. The safest Bitcoin-backed credit for Kenya.',
  });

  const [wallet, setWallet] = useState<WalletState>(() => loadWalletState());
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [creditDefaultTab, setCreditDefaultTab] = useState<string | undefined>(undefined);
  const [overridePrice, setOverridePrice] = useState<number | null>(null);
  const [priceSourceOverride, setPriceSourceOverride] = useState<PriceSourceOverride>('auto');
  const [simulatedDaysAhead, setSimulatedDaysAhead] = useState(0);
  const [simulatedPriceChangePct, setSimulatedPriceChangePct] = useState(0);

  const { data: priceData, isFetching: isPriceFetching, isSuccess: isPriceSettled } = useBtcPrice(priceSourceOverride);
  const liveBtcPrice = priceData?.priceUsd ?? MOCK_BTC_PRICE_USD;
  const kesRate = priceData?.kesRate ?? 130;
  // Simulator price change takes precedence over the Settings manual override when active
  const simulatorPrice = simulatedPriceChangePct !== 0
    ? liveBtcPrice * (1 + simulatedPriceChangePct / 100)
    : null;
  const btcPriceUsd = simulatorPrice ?? overridePrice ?? liveBtcPrice;
  const isSimulatorPrice = simulatorPrice !== null;
  const isPriceLive = priceData?.source === 'utxoracle';
  // Only show source badge once the fetch has settled — hides the "CACHED" flash on load
  const priceSource = isPriceFetching && !isPriceSettled ? 'loading' : (priceData?.source ?? 'mock');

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

  // Handlers
  function handleBuy(kesAmount: number, satsAmount: number) {
    updateWallet(prev => ({
      ...prev,
      mpesaBalance: prev.mpesaBalance - kesAmount,
      btcSats: prev.btcSats + satsAmount,
      btcPurchaseHistory: [...(prev.btcPurchaseHistory ?? []), { sats: satsAmount, timestampMs: Date.now() }],
    }));
  }

  function handleSimDeposit(sats: number) {
    updateWallet(prev => ({
      ...prev,
      btcSats: prev.btcSats + sats,
      btcPurchaseHistory: [...(prev.btcPurchaseHistory ?? []), { sats, timestampMs: Date.now() }],
    }));
  }

  function handleDraw(kesAmount: number) {
    updateWallet(prev => ({
      ...prev,
      loanBalanceKes: prev.loanBalanceKes + kesAmount,
      mpesaBalance: prev.mpesaBalance + kesAmount,
      lastInterestUpdate: Date.now(),
      // Record when the loan was first drawn; don't overwrite if already set
      loanDrawnAt: prev.loanDrawnAt ?? Date.now(),
    }));
  }

  function handleRepay(kesAmount: number) {
    updateWallet(prev => {
      const totalLoan = prev.loanBalanceKes + prev.interestAccruedKes;
      const actualRepay = Math.min(kesAmount, totalLoan);
      // Apply repayment: first to interest, then principal
      let interestLeft = prev.interestAccruedKes;
      let principalLeft = prev.loanBalanceKes;
      let remaining = actualRepay;

      if (remaining >= interestLeft) {
        remaining -= interestLeft;
        interestLeft = 0;
      } else {
        interestLeft -= remaining;
        remaining = 0;
      }
      principalLeft = Math.max(0, principalLeft - remaining);

      return {
        ...prev,
        mpesaBalance: prev.mpesaBalance - actualRepay,
        loanBalanceKes: principalLeft,
        interestAccruedKes: interestLeft,
        lastInterestUpdate: Date.now(),
        // Clear loanDrawnAt when fully repaid so next draw gets a fresh timestamp
        loanDrawnAt: principalLeft <= 0 && interestLeft <= 0 ? null : prev.loanDrawnAt,
      };
    });
  }

  function handleRepayWithBtc(sats: number) {
    updateWallet(prev => {
      const btcValueKes = (sats / 100_000_000) * btcPriceUsd * kesRate;
      const totalLoan = prev.loanBalanceKes + prev.interestAccruedKes;
      const actualRepay = Math.min(btcValueKes, totalLoan);
      let interestLeft = prev.interestAccruedKes;
      let principalLeft = prev.loanBalanceKes;
      let remaining = actualRepay;
      if (remaining >= interestLeft) {
        remaining -= interestLeft;
        interestLeft = 0;
      } else {
        interestLeft -= remaining;
        remaining = 0;
      }
      principalLeft = Math.max(0, principalLeft - remaining);
      return {
        ...prev,
        btcSats: prev.btcSats - sats,
        loanBalanceKes: principalLeft,
        interestAccruedKes: interestLeft,
        lastInterestUpdate: Date.now(),
        loanDrawnAt: principalLeft <= 0 && interestLeft <= 0 ? null : prev.loanDrawnAt,
      };
    });
  }

  function handleWithdraw(sats: number, _destination: string) {
    updateWallet(prev => ({ ...prev, btcSats: prev.btcSats - sats }));
  }

  function handleReset() {
    const fresh = resetWalletState();
    setWallet(fresh);
    setSimulatedDaysAhead(0);
    setSimulatedPriceChangePct(0);
    setActiveTab('dashboard');
  }

  function handleCompleteOnboarding() {
    updateWallet({ onboardingComplete: true });
  }

  function navigateToCreditDraw() {
    setCreditDefaultTab('draw');
    setActiveTab('credit');
  }
  function navigateToCreditRepay() {
    setCreditDefaultTab('repay');
    setActiveTab('credit');
  }
  function navigateToCreditWithdraw() {
    setCreditDefaultTab('withdraw');
    setActiveTab('credit');
  }

  // Show onboarding
  if (!wallet.onboardingComplete) {
    return <Onboarding lang={lang} onComplete={handleCompleteOnboarding} />;
  }

  const navItems: { id: Tab; emoji: string; labelEn: string; labelSw: string }[] = [
    { id: 'dashboard', emoji: '🏠', labelEn: 'Home', labelSw: 'Nyumbani' },
    { id: 'buy', emoji: '₿', labelEn: 'Buy', labelSw: 'Nunua' },
    { id: 'credit', emoji: '💸', labelEn: 'Credit', labelSw: 'Mkopo' },
    { id: 'simulator', emoji: '📉', labelEn: 'Sim', labelSw: 'Igiza' },
    { id: 'education', emoji: '📚', labelEn: 'Learn', labelSw: 'Jifunza' },
    { id: 'settings', emoji: '⚙️', labelEn: 'Settings', labelSw: 'Mipangilio' },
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
            isPriceLive={isPriceLive && overridePrice === null && !isSimulatorPrice}
            isOverridePrice={overridePrice !== null && !isSimulatorPrice}
            isSimulatorPrice={isSimulatorPrice}
            simulatedPriceChangePct={simulatedPriceChangePct}
            priceSource={overridePrice !== null && !isSimulatorPrice ? 'utxoracle' : priceSource}
            lang={lang}
            simulatedDaysAhead={simulatedDaysAhead}
            onDraw={navigateToCreditDraw}
            onRepay={navigateToCreditRepay}
            onWithdraw={navigateToCreditWithdraw}
            onBuy={() => setActiveTab('buy')}
            onGoToSimulator={() => setActiveTab('simulator')}
            onUpdateWallet={updates => updateWallet(updates)}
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
            onWithdraw={handleWithdraw}
            defaultTab={creditDefaultTab}
          />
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
            overridePrice={overridePrice}
            onOverridePrice={setOverridePrice}
            priceUpdatedAt={priceData?.updatedAt}
            priceDate={priceData?.date}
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
