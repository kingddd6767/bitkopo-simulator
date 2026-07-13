import React, { useState } from 'react';
import {
  WalletState, formatKes, formatBtc, formatSats, formatLtv,
  satsToKes, calculateLtv, maxBorrowKes,
  getLtvStatus, generateMpesaRef,
  MAX_LOAN_KES, MIN_DRAW_KES, SATS_PER_BTC, DAILY_INTEREST_RATE, DEFAULT_USD_TO_KES,
} from '@/lib/walletState';
import { translations, Language } from '@/lib/translations';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

interface CreditActionsProps {
  wallet: WalletState;
  btcPriceUsd: number;
  kesRate?: number;
  lang: Language;
  onDraw: (kesAmount: number, ref?: string) => void;
  onRepay: (kesAmount: number, ref?: string) => void;
  onRepayWithBtc: (sats: number) => void;
  onMpesaSend: (kesAmount: number, phone: string) => void;
  defaultTab?: string;
}

export function CreditActions({ wallet, btcPriceUsd, kesRate = DEFAULT_USD_TO_KES, lang, onDraw, onRepay, onRepayWithBtc, onMpesaSend, defaultTab }: CreditActionsProps) {
  const t = translations[lang];
  const c = t.credit;

  const [drawAmount, setDrawAmount] = useState('');
  const [repayAmount, setRepayAmount] = useState('');
  const [drawError, setDrawError] = useState('');
  const [repayError, setRepayError] = useState('');
  const [drawReceipt, setDrawReceipt] = useState<{ ref: string; amount: string } | null>(null);
  const [repayReceipt, setRepayReceipt] = useState<{ ref: string; amount: string } | null>(null);
  const [repayBtcAmount, setRepayBtcAmount] = useState('');
  const [repayBtcError, setRepayBtcError] = useState('');
  const [repayBtcReceipt, setRepayBtcReceipt] = useState<{ sats: string; kes: string } | null>(null);
  const [repayMode, setRepayMode] = useState<'mpesa' | 'btc'>('mpesa');

  // M-Pesa send state
  const [sendAmount, setSendAmount] = useState('');
  const [sendError, setSendError] = useState('');
  const [sendReceipt, setSendReceipt] = useState<{ amount: string; phone: string } | null>(null);

  const totalLoan = wallet.loanBalanceKes + wallet.interestAccruedKes;
  const ltv = calculateLtv(totalLoan, wallet.btcSats, btcPriceUsd, kesRate);
  const creditAvailable = maxBorrowKes(wallet.btcSats, btcPriceUsd, totalLoan, kesRate);
  const ltvStatus = getLtvStatus(ltv);
  const collateralKes = satsToKes(wallet.btcSats, btcPriceUsd, kesRate);

  // Draw
  const drawKes = parseFloat(drawAmount) || 0;
  const newLtvAfterDraw = calculateLtv(totalLoan + drawKes, wallet.btcSats, btcPriceUsd, kesRate);

  function handleDraw() {
    setDrawError('');
    if (ltvStatus === 'danger') { setDrawError(c.ltvBlocked); return; }
    if (drawKes < MIN_DRAW_KES) { setDrawError(c.minDraw); return; }
    if (drawKes > creditAvailable) { setDrawError(`Max available: KSh ${formatKes(creditAvailable)}`); return; }
    if (totalLoan + drawKes > MAX_LOAN_KES) { setDrawError(c.maxLoan); return; }
    const ref = generateMpesaRef();
    setDrawReceipt({ ref, amount: formatKes(drawKes) });
    onDraw(drawKes, ref);
    setDrawAmount('');
  }

  // Repay
  const repayKes = parseFloat(repayAmount) || 0;
  const newLtvAfterRepay = calculateLtv(Math.max(0, totalLoan - repayKes), wallet.btcSats, btcPriceUsd, kesRate);

  function handleRepay() {
    setRepayError('');
    if (totalLoan <= 0) { setRepayError(c.noLoan); return; }
    if (repayKes <= 0) { setRepayError(c.minDraw); return; }
    if (repayKes > wallet.mpesaBalance) { setRepayError(c.insufficientFunds); return; }
    const ref = generateMpesaRef();
    setRepayReceipt({ ref, amount: formatKes(repayKes) });
    onRepay(repayKes, ref);
    setRepayAmount('');
  }

  // Repay with BTC collateral
  const repayBtcSats = Math.floor((parseFloat(repayBtcAmount) || 0) * SATS_PER_BTC);
  const repayBtcValueKes = satsToKes(repayBtcSats, btcPriceUsd, kesRate);
  const newLoanAfterBtcRepay = Math.max(0, totalLoan - repayBtcValueKes);
  const btcAfterBtcRepay = wallet.btcSats - repayBtcSats;
  const newLtvAfterBtcRepay = btcAfterBtcRepay > 0
    ? calculateLtv(newLoanAfterBtcRepay, btcAfterBtcRepay, btcPriceUsd, kesRate)
    : 0;
  // How many sats needed to fully clear the loan
  const satsToFullyClear = Math.ceil((totalLoan / (btcPriceUsd * kesRate)) * SATS_PER_BTC);

  function handleRepayWithBtc() {
    setRepayBtcError('');
    if (totalLoan <= 0) { setRepayBtcError(c.noLoan); return; }
    if (repayBtcSats <= 0) { setRepayBtcError(lang === 'en' ? 'Enter a BTC amount' : 'Ingiza kiasi cha BTC'); return; }
    if (repayBtcSats > wallet.btcSats) { setRepayBtcError(lang === 'en' ? 'Not enough Bitcoin' : 'Bitcoin haitoshi'); return; }
    setRepayBtcReceipt({ sats: formatSats(repayBtcSats), kes: formatKes(repayBtcValueKes) });
    onRepayWithBtc(repayBtcSats);
    setRepayBtcAmount('');
  }

  const quickDrawAmounts = [1000, 5000, 10000, Math.floor(creditAvailable * 0.5)].filter(a => a > 0 && a <= creditAvailable);
  const quickRepayAmounts = [Math.floor(totalLoan * 0.25), Math.floor(totalLoan * 0.5), Math.ceil(totalLoan)].filter(a => a > 0 && a <= wallet.mpesaBalance);

  // M-Pesa send
  const sendKes = parseFloat(sendAmount) || 0;
  function handleMpesaSend() {
    setSendError('');
    if (sendKes < 1) { setSendError(c.mpesaSendMinAmount); return; }
    if (sendKes > wallet.mpesaBalance) { setSendError(c.mpesaSendInsufficientFunds); return; }
    setSendReceipt({ amount: formatKes(sendKes), phone: wallet.mpesaPhone });
    onMpesaSend(sendKes, wallet.mpesaPhone);
    setSendAmount('');
  }

  return (
    <div className="space-y-4 pb-6">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center">
          <span className="text-white font-black text-sm">₍</span>
        </div>
        <h2 className="text-xl font-black text-gray-900 dark:text-white">{c.title}</h2>
      </div>

      {/* Info bar */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="bg-emerald-50 dark:bg-emerald-950 rounded-xl p-2 text-center">
          <div className="text-gray-500">{t.dashboard.creditAvailable}</div>
          <div className="font-bold text-emerald-600">KSh {formatKes(creditAvailable)}</div>
        </div>
        <div className="bg-gray-100 dark:bg-gray-800 rounded-xl p-2 text-center">
          <div className="text-gray-500">{t.dashboard.currentLtv}</div>
          <div className={cn(
            'font-bold',
            ltvStatus === 'safe' || ltvStatus === 'none' ? 'text-green-600' :
            ltvStatus === 'caution' ? 'text-yellow-600' :
            ltvStatus === 'high' ? 'text-orange-600' : 'text-red-600'
          )}>
            {formatLtv(ltv)}
          </div>
        </div>
      </div>

      {/* Rate info */}
      <div className="bg-blue-50 dark:bg-blue-950 rounded-xl px-3 py-2 text-xs text-blue-700 dark:text-blue-300 text-center font-medium">
        {c.rateInfo}
      </div>

      {/* Blocked warning */}
      {ltvStatus === 'danger' && (
        <div className="bg-red-50 dark:bg-red-950 border border-red-300 dark:border-red-700 rounded-xl p-3 text-sm text-red-700 dark:text-red-300">
          ⚠️ {c.ltvBlocked}
        </div>
      )}

      <Tabs defaultValue={defaultTab ?? 'draw'} className="w-full">
        <TabsList className="grid grid-cols-3 w-full rounded-xl mb-4">
          <TabsTrigger value="draw" className="rounded-lg text-xs font-bold">💸 {t.dashboard.drawKes}</TabsTrigger>
          <TabsTrigger value="repay" className="rounded-lg text-xs font-bold">💰 {t.dashboard.repay}</TabsTrigger>
          <TabsTrigger value="send" className="rounded-lg text-xs font-bold">📱 {lang === 'en' ? 'Send' : 'Tuma'}</TabsTrigger>
        </TabsList>

        {/* DRAW TAB */}
        <TabsContent value="draw">
          <Card className="rounded-2xl">
            <CardContent className="p-4 space-y-4">
              <div className="flex items-center gap-2">
                <div className="text-2xl">💸</div>
                <h3 className="font-bold">{c.drawTitle}</h3>
              </div>

              {/* Quick draw amounts */}
              {quickDrawAmounts.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {quickDrawAmounts.slice(0, 3).map(q => (
                    <button
                      key={q}
                      onClick={() => setDrawAmount(String(q))}
                      className={cn(
                        'rounded-xl py-2 text-xs font-bold border-2 transition-all',
                        drawAmount === String(q)
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950 text-emerald-600'
                          : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'
                      )}
                    >
                      {q.toLocaleString()}
                    </button>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <Label>{c.amountLabel}</Label>
                <Input
                  type="number"
                  placeholder={c.amountPlaceholder}
                  value={drawAmount}
                  onChange={e => { setDrawAmount(e.target.value); setDrawError(''); setDrawReceipt(null); }}
                  className="rounded-xl h-12 text-lg"
                />
              </div>

              {drawKes > 0 && (
                <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-gray-500">{lang === 'en' ? 'New LTV after draw' : 'LTV mpya baada ya kutoa'}</span>
                    <span className={cn(
                      'font-bold',
                      newLtvAfterDraw < 0.5 ? 'text-green-600' :
                      newLtvAfterDraw < 0.7 ? 'text-yellow-600' :
                      newLtvAfterDraw < 0.8 ? 'text-orange-600' : 'text-red-600'
                    )}>
                      {formatLtv(newLtvAfterDraw)}
                    </span>
                  </div>
                </div>
              )}

              {drawError && <p className="text-red-500 text-sm">{drawError}</p>}

              <Button
                onClick={handleDraw}
                disabled={!drawKes || ltvStatus === 'danger'}
                className="w-full h-12 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
              >
                {c.drawBtn}
              </Button>

              {drawReceipt && (
                <div className="border-2 border-green-500 rounded-xl p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <span>✅</span>
                    <span className="font-bold text-green-700 text-sm">{c.drawSuccess(drawReceipt.amount)}</span>
                  </div>
                  <div className="text-xs text-gray-500">{c.receiptRef}: {drawReceipt.ref}</div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* REPAY TAB */}
        <TabsContent value="repay">
          <Card className="rounded-2xl">
            <CardContent className="p-4 space-y-4">
              <div className="flex items-center gap-2">
                <div className="text-2xl">💰</div>
                <h3 className="font-bold">{c.repayTitle}</h3>
              </div>

              {/* Loan summary */}
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 text-sm space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-gray-500">{lang === 'en' ? 'Principal' : 'Mkopo'}</span>
                  <span className="font-bold">KSh {formatKes(wallet.loanBalanceKes)}</span>
                </div>
                <div className="flex justify-between">
                  <span className={wallet.interestAccruedKes > 0 ? 'text-yellow-600 dark:text-yellow-400 font-medium' : 'text-gray-500'}>
                    {lang === 'en' ? '⚡ Interest owed' : '⚡ Riba inayodaiwa'}
                  </span>
                  <span className={`font-bold ${wallet.interestAccruedKes > 0 ? 'text-yellow-600 dark:text-yellow-400' : 'text-gray-500'}`}>
                    KSh {formatKes(wallet.interestAccruedKes)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-gray-200 dark:border-gray-700 pt-1.5 mt-0.5">
                  <span className="font-semibold">{lang === 'en' ? 'Total owed' : 'Jumla inayodaiwa'}</span>
                  <span className="font-bold">KSh {formatKes(totalLoan)}</span>
                </div>
                {wallet.interestAccruedKes > 0 && (
                  <div className="text-[10px] text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-950 rounded-lg px-2 py-1.5 mt-1 leading-relaxed">
                    ⚡ {lang === 'en'
                      ? `Your repayment clears interest first (KSh ${formatKes(wallet.interestAccruedKes)}), then reduces the principal.`
                      : `Malipo yako yanaondoa riba kwanza (KSh ${formatKes(wallet.interestAccruedKes)}), kisha yanapunguza mkopo.`}
                  </div>
                )}
                <div className="flex justify-between pt-1 border-t border-gray-100 dark:border-gray-700">
                  <span className="text-gray-500">{lang === 'en' ? 'Daily interest' : 'Riba ya kila siku'}</span>
                  <span className="font-medium text-yellow-600">KSh {formatKes(wallet.loanBalanceKes * DAILY_INTEREST_RATE)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">{lang === 'en' ? 'Monthly interest' : 'Riba ya kila mwezi'}</span>
                  <span className="font-medium text-yellow-600">KSh {formatKes(wallet.loanBalanceKes * DAILY_INTEREST_RATE * 30)}</span>
                </div>
              </div>

              {/* Repay mode toggle — M-Pesa is primary/recommended */}
              <div className="space-y-2">
                {/* M-Pesa — primary, recommended */}
                <button
                  onClick={() => { setRepayMode('mpesa'); setRepayError(''); setRepayBtcError(''); setRepayReceipt(null); setRepayBtcReceipt(null); }}
                  className={cn(
                    'w-full rounded-xl px-4 py-3 text-sm font-bold border-2 transition-all flex items-center justify-between',
                    repayMode === 'mpesa'
                      ? 'border-green-500 bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-300'
                      : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-green-300'
                  )}
                >
                  <span>📱 {lang === 'en' ? 'Repay with M-Pesa' : 'Lipa na M-Pesa'}</span>
                  <span className={cn(
                    'text-[10px] font-semibold px-2 py-0.5 rounded-full',
                    repayMode === 'mpesa'
                      ? 'bg-green-200 dark:bg-green-800 text-green-800 dark:text-green-200'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-500'
                  )}>
                    {c.repayMpesaRecommended}
                  </span>
                </button>
                <p className={cn(
                  'text-xs px-1 transition-all',
                  repayMode === 'mpesa' ? 'text-green-700 dark:text-green-400 font-medium' : 'text-gray-400'
                )}>
                  {c.repayMpesaTagline}
                </p>

                {/* BTC collateral — secondary, advanced */}
                <button
                  onClick={() => { setRepayMode('btc'); setRepayError(''); setRepayBtcError(''); setRepayReceipt(null); setRepayBtcReceipt(null); }}
                  className={cn(
                    'w-full rounded-xl px-4 py-3 text-sm font-bold border-2 transition-all flex items-center justify-between',
                    repayMode === 'btc'
                      ? 'border-orange-500 bg-orange-50 dark:bg-orange-950 text-orange-700 dark:text-orange-300'
                      : 'border-gray-200 dark:border-gray-700 text-gray-500 hover:border-orange-300'
                  )}
                >
                  <span>₿ {lang === 'en' ? 'Repay with Bitcoin' : 'Lipa na Bitcoin'}</span>
                  <span className={cn(
                    'text-[10px] font-semibold px-2 py-0.5 rounded-full',
                    repayMode === 'btc'
                      ? 'bg-orange-200 dark:bg-orange-800 text-orange-800 dark:text-orange-200'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-500'
                  )}>
                    {c.repayBtcTagline}
                  </span>
                </button>
              </div>

              {/* M-PESA REPAY */}
              {repayMode === 'mpesa' && (
                <div className="space-y-4">
                  {quickRepayAmounts.length > 0 && (
                    <div className="grid grid-cols-3 gap-2">
                      {quickRepayAmounts.map((q, i) => (
                        <button
                          key={i}
                          onClick={() => setRepayAmount(String(Math.min(q, wallet.mpesaBalance)))}
                          className="rounded-xl py-2 text-xs font-bold border-2 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-green-500 hover:text-green-600 transition-all"
                        >
                          {i === 0 ? '25%' : i === 1 ? '50%' : lang === 'en' ? 'Full' : 'Yote'}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label>{c.amountLabel}</Label>
                    <Input
                      type="number"
                      placeholder={c.amountPlaceholder}
                      value={repayAmount}
                      onChange={e => { setRepayAmount(e.target.value); setRepayError(''); setRepayReceipt(null); }}
                      className="rounded-xl h-12 text-lg"
                    />
                    <p className="text-xs text-gray-400">{t.dashboard.mpesaBalance}: KSh {formatKes(wallet.mpesaBalance)}</p>
                  </div>
                  {repayKes > 0 && (
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 text-xs">
                      <div className="flex justify-between">
                        <span className="text-gray-500">{lang === 'en' ? 'New LTV after repay' : 'LTV mpya baada ya kulipa'}</span>
                        <span className={cn('font-bold', newLtvAfterRepay < 0.5 ? 'text-green-600' : newLtvAfterRepay < 0.7 ? 'text-yellow-600' : 'text-orange-600')}>
                          {formatLtv(newLtvAfterRepay)}
                        </span>
                      </div>
                    </div>
                  )}
                  {repayError && <p className="text-red-500 text-sm">{repayError}</p>}
                  <Button onClick={handleRepay} disabled={!repayKes || totalLoan <= 0} className="w-full h-12 rounded-xl bg-green-600 hover:bg-green-500 text-white font-bold">
                    {c.repayBtn}
                  </Button>
                  {repayReceipt && (
                    <div className="border-2 border-green-500 rounded-xl p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <span>✅</span>
                        <span className="font-bold text-green-700 text-sm">{c.repaySuccess(repayReceipt.amount)}</span>
                      </div>
                      <div className="text-xs text-gray-500">{c.receiptRef}: {repayReceipt.ref}</div>
                    </div>
                  )}
                </div>
              )}

              {/* BTC COLLATERAL REPAY */}
              {repayMode === 'btc' && (
                <div className="space-y-4">
                  <div className="bg-orange-50 dark:bg-orange-950 rounded-xl p-3 text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="text-gray-500">{lang === 'en' ? 'Bitcoin held' : 'Bitcoin iliyoshikiliwa'}</span>
                      <span className="font-bold">{formatBtc(wallet.btcSats)} ₿</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">{lang === 'en' ? 'Sats to clear loan' : 'Sats za kumaliza mkopo'}</span>
                      <span className="font-bold text-orange-600">{formatSats(satsToFullyClear)} sats</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">{lang === 'en' ? 'BTC to clear loan' : 'BTC ya kumaliza mkopo'}</span>
                      <span className="font-bold text-orange-600">{formatBtc(satsToFullyClear)} ₿</span>
                    </div>
                  </div>

                  {/* Quick BTC repay presets */}
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: '25%', sats: Math.floor(satsToFullyClear * 0.25) },
                      { label: '50%', sats: Math.floor(satsToFullyClear * 0.5) },
                      { label: lang === 'en' ? 'Full' : 'Yote', sats: satsToFullyClear },
                    ].filter(p => p.sats > 0 && p.sats <= wallet.btcSats).map((p, i) => (
                      <button
                        key={i}
                        onClick={() => setRepayBtcAmount(formatBtc(p.sats))}
                        className="rounded-xl py-2 text-xs font-bold border-2 border-gray-200 dark:border-gray-700 text-gray-600 hover:border-orange-500 hover:text-orange-600 transition-all"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <Label>{lang === 'en' ? 'BTC Amount' : 'Kiasi cha BTC'}</Label>
                    <Input
                      type="number"
                      placeholder="0.00000000"
                      value={repayBtcAmount}
                      onChange={e => { setRepayBtcAmount(e.target.value); setRepayBtcError(''); setRepayBtcReceipt(null); }}
                      className="rounded-xl h-12 text-lg font-mono"
                      step="0.00000001"
                    />
                    {repayBtcSats > 0 && (
                      <p className="text-xs text-gray-500">
                        ≈ KSh {formatKes(repayBtcValueKes)} · {formatSats(repayBtcSats)} sats
                      </p>
                    )}
                  </div>

                  {repayBtcSats > 0 && (
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 text-xs space-y-1">
                      <div className="flex justify-between">
                        <span className="text-gray-500">{lang === 'en' ? 'Loan cleared' : 'Mkopo ulioondolewa'}</span>
                        <span className="font-bold text-green-600">KSh {formatKes(Math.min(repayBtcValueKes, totalLoan))}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">{lang === 'en' ? 'Loan remaining' : 'Mkopo uliobaki'}</span>
                        <span className="font-bold">KSh {formatKes(newLoanAfterBtcRepay)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">{lang === 'en' ? 'New LTV' : 'LTV mpya'}</span>
                        <span className={cn('font-bold', newLtvAfterBtcRepay < 0.5 ? 'text-green-600' : newLtvAfterBtcRepay < 0.7 ? 'text-yellow-600' : 'text-orange-600')}>
                          {formatLtv(newLtvAfterBtcRepay)}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Context-aware LTV nudge */}
                  {ltv > 0 && ltv <= 0.25 ? (
                    <div className="bg-green-50 dark:bg-green-950 border border-green-300 dark:border-green-700 rounded-xl p-3 text-xs text-green-800 dark:text-green-200 leading-relaxed">
                      🟢 {c.repayBtcLowLtvOk(formatLtv(ltv))}
                    </div>
                  ) : ltv > 0.50 ? (
                    <div className="bg-red-50 dark:bg-red-950 border border-red-300 dark:border-red-700 rounded-xl p-3 text-xs text-red-800 dark:text-red-200 leading-relaxed">
                      🔴 {c.repayBtcHighLtvWarn}
                    </div>
                  ) : null}

                  {/* Static last-resort warning */}
                  <div className="bg-yellow-50 dark:bg-yellow-950 border border-yellow-300 dark:border-yellow-700 rounded-xl p-3 text-xs text-yellow-800 dark:text-yellow-300 space-y-1">
                    <p className="font-bold">{c.repayBtcWarningTitle}</p>
                    <p className="leading-relaxed">{c.repayBtcWarningBody}</p>
                    <p className="font-semibold text-yellow-900 dark:text-yellow-200 mt-1">{c.repayBtcAdvice}</p>
                  </div>

                  {/* Dynamic opportunity cost — shown once user enters an amount */}
                  {repayBtcSats > 0 && (
                    <div className="bg-orange-50 dark:bg-orange-950 border border-orange-300 dark:border-orange-700 rounded-xl p-3 text-xs text-orange-800 dark:text-orange-200 leading-relaxed">
                      💡 {c.repayBtcOpportunityCost(
                        formatSats(repayBtcSats),
                        formatKes(repayBtcValueKes),
                        formatKes(repayBtcValueKes * 2),
                        formatKes(repayBtcValueKes * 3),
                      )}
                    </div>
                  )}

                  {repayBtcError && <p className="text-red-500 text-sm">{repayBtcError}</p>}

                  <Button
                    onClick={handleRepayWithBtc}
                    disabled={!repayBtcSats || totalLoan <= 0}
                    className="w-full h-12 rounded-xl bg-orange-500 hover:bg-orange-400 text-white font-bold"
                  >
                    ₿ {lang === 'en' ? 'Repay with Bitcoin' : 'Lipa na Bitcoin'}
                  </Button>

                  {repayBtcReceipt && (
                    <div className="border-2 border-orange-500 rounded-xl p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <span>✅</span>
                        <span className="font-bold text-orange-600 text-sm">
                          {lang === 'en' ? `${repayBtcReceipt.sats} sats used to repay KSh ${repayBtcReceipt.kes}` : `Sats ${repayBtcReceipt.sats} zimetumika kulipa KSh ${repayBtcReceipt.kes}`}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* SEND M-PESA TAB */}
        <TabsContent value="send">
          <Card className="rounded-2xl">
            <CardContent className="p-4 space-y-4">
              <div className="flex items-center gap-2">
                <div className="text-2xl">📱</div>
                <div>
                  <h3 className="font-bold">{c.mpesaSendTitle}</h3>
                  <p className="text-xs text-gray-500">{c.mpesaSendDesc}</p>
                </div>
              </div>

              {/* M-Pesa balance */}
              <div className="bg-green-50 dark:bg-green-950 rounded-xl p-3 flex justify-between items-center">
                <span className="text-xs text-gray-500">{t.dashboard.mpesaBalance}</span>
                <span className="font-bold text-green-700 dark:text-green-300">KSh {formatKes(wallet.mpesaBalance)}</span>
              </div>

              {/* Verified recipient */}
              <div className="bg-green-50 dark:bg-green-950 rounded-xl px-3 py-2 flex items-center gap-2">
                <span className="text-green-600">✅</span>
                <div>
                  <div className="text-xs text-gray-500">{lang === 'en' ? 'Sending to' : 'Inatumwa kwa'}</div>
                  <div className="font-bold text-sm text-gray-900 dark:text-white">{wallet.mpesaName} · <span className="font-mono">{wallet.mpesaPhone}</span></div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>{c.amountLabel}</Label>
                <Input
                  type="number"
                  placeholder={c.amountPlaceholder}
                  value={sendAmount}
                  onChange={e => { setSendAmount(e.target.value); setSendError(''); setSendReceipt(null); }}
                  className="rounded-xl h-12 text-lg"
                />
              </div>

              {/* Quick amounts */}
              <div className="grid grid-cols-4 gap-2">
                {[500, 1000, 2000, Math.floor(wallet.mpesaBalance)].filter((v, i, a) => v > 0 && a.indexOf(v) === i).map(q => (
                  <button
                    key={q}
                    onClick={() => setSendAmount(String(q))}
                    className={cn(
                      'rounded-xl py-2 text-xs font-bold border-2 transition-all',
                      sendAmount === String(q)
                        ? 'border-green-500 bg-green-50 dark:bg-green-950 text-green-600'
                        : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'
                    )}
                  >
                    {q === Math.floor(wallet.mpesaBalance) ? (lang === 'en' ? 'All' : 'Yote') : q.toLocaleString()}
                  </button>
                ))}
              </div>

              {sendError && <p className="text-red-500 text-sm">{sendError}</p>}

              <Button
                onClick={handleMpesaSend}
                disabled={!sendKes}
                className="w-full h-12 rounded-xl bg-green-600 hover:bg-green-500 text-white font-bold"
              >
                📱 {c.mpesaSendBtn}
              </Button>

              {sendReceipt && (
                <div className="border-2 border-green-500 rounded-xl p-3">
                  <div className="flex items-center gap-2">
                    <span>✅</span>
                    <span className="font-bold text-green-700 dark:text-green-400 text-sm">
                      {c.mpesaSendSuccess(sendReceipt.amount, sendReceipt.phone)}
                    </span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>
    </div>
  );
}
