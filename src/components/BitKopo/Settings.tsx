import React, { useState } from 'react';
import { WalletState, resetWalletState } from '@/lib/walletState';
import { translations, Language } from '@/lib/translations';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

// In-app changelog — keep in sync with CHANGELOG.md
const CHANGELOG: { version: string; date: string; items: string[] }[] = [
  {
    version: '1.6.0',
    date: '2026-07-12',
    items: [
      'Removed duplicate price slider from Settings — Simulator is now the one place for price simulation',
      'Settings now has an "Open Simulator" button linking directly to the Simulator tab',
    ],
  },
  {
    version: '1.5.0',
    date: '2026-07-12',
    items: [
      'Simulator price now affects Dashboard — LTV, credit, BTC value all update live',
      'Price chip shows the % change (+100%, -40%) when Simulator is active',
      'Simulated price persists when switching tabs',
    ],
  },
  {
    version: '1.4.0',
    date: '2026-07-12',
    items: [
      'Time Fast-Forward in Simulator: drag 0–2 years to simulate holding time',
      'Quick presets: Now / 1w / 1mo / 3mo / 6mo / 1yr / 2yr',
      'Persistent purple time chip on Dashboard when clock is shifted',
      'Alerts now respond to simulated time — see repay nudge after 1mo!',
    ],
  },
  {
    version: '1.3.0',
    date: '2026-07-12',
    items: [
      'Smart alerts: app now checks your purchase history before suggesting repayment',
      'If you recently bought BTC, you\'ll see "Keep stacking!" instead of "Repay"',
      'Repay nudge only shown after 30+ days of holding and 14+ days with a loan',
      'BTC purchase history and loan draw date now tracked in wallet',
    ],
  },
  {
    version: '1.2.0',
    date: '2026-07-12',
    items: [
      'M-Pesa is now the clear recommended repay method',
      'BTC collateral repay labelled "Advanced" with opportunity cost warning',
      'Context-aware LTV nudge when repaying with BTC (green ≤25%, red >50%)',
      '"Repay with Bitcoin" now correctly reduces your loan and BTC balance',
      'In-app changelog added (you\'re reading it!)',
    ],
  },
  {
    version: '1.1.0',
    date: '2026-07-12',
    items: [
      'Simulator now covers price going UP (+300%) as well as down',
      'Upside panel shows BTC value gain, LTV drop, and extra credit unlocked',
      '7 quick presets: -60% -40% -20% Now +50% +100% +200%',
    ],
  },
  {
    version: '1.0.1',
    date: '2026-07-12',
    items: [
      'Price source switcher in Settings (Auto / On-Chain / Cached / Mock)',
      'Version badge in Settings About section',
      'Fixed: CACHED badge flash on app load suppressed',
      'Fixed: UTXOracle always fetched via CORS proxy',
    ],
  },
  {
    version: '1.0.0',
    date: '2026-06-25',
    items: [
      'Initial release: Buy, Credit, Simulator, Education, Settings tabs',
      'Live BTC price from UTXOracle on-chain feed',
      'Live KES/USD rate from open.er-api.com',
      'LTV alerts: low LTV repay nudge + high LTV info banner',
      'English + Swahili language support',
      'No liquidation — ever',
    ],
  },
];

export type PriceSourceOverride = 'auto' | 'mock' | 'cached' | 'utxoracle';

interface SettingsProps {
  wallet: WalletState;
  lang: Language;
  onUpdate: (updates: Partial<WalletState>) => void;
  onReset: () => void;
  liveBtcPrice: number;
  kesRate?: number;
  priceSource: 'utxoracle' | 'cached' | 'mock';
  priceSourceOverride: PriceSourceOverride;
  onPriceSourceOverride: (src: PriceSourceOverride) => void;
  isPriceFetching?: boolean;
  priceUpdatedAt?: string;
  priceDate?: string;
  onGoToSimulator: () => void;
}

export function Settings({ wallet, lang, onUpdate, onReset, liveBtcPrice, kesRate = 130, priceSource, priceSourceOverride, onPriceSourceOverride, isPriceFetching, priceUpdatedAt, priceDate, onGoToSimulator }: SettingsProps) {
  const t = translations[lang];
  const s = t.settings;

  function handleReset() {
    if (window.confirm(s.resetConfirm)) {
      onReset();
    }
  }

  return (
    <div className="space-y-4 pb-6">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center">
          <span className="text-white font-black text-sm">⚙️</span>
        </div>
        <h2 className="text-xl font-black text-gray-900 dark:text-white">{s.title}</h2>
      </div>

      {/* Language */}
      <Card className="rounded-2xl">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-semibold">{s.language}</Label>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(['en', 'sw'] as Language[]).map(l => (
              <button
                key={l}
                onClick={() => onUpdate({ language: l })}
                className={`rounded-xl py-3 text-sm font-bold border-2 transition-all ${
                  lang === l
                    ? 'border-orange-500 bg-orange-50 dark:bg-orange-950 text-orange-600'
                    : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'
                }`}
              >
                {l === 'en' ? '🇬🇧 English' : '🇰🇪 Kiswahili'}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Auto-payoff alert */}
      <Card className="rounded-2xl">
        <CardContent className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-semibold">{s.alertThreshold}</Label>
              <p className="text-xs text-gray-500 mt-0.5">{s.alertDesc}</p>
            </div>
            <Switch
              checked={wallet.alertEnabled}
              onCheckedChange={v => onUpdate({ alertEnabled: v })}
            />
          </div>

          {wallet.alertEnabled && (
            <>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">{s.alertOptIn}</span>
                <Badge className="bg-green-600 hover:bg-green-600 text-white">
                  {wallet.alertThresholdLtv}% LTV
                </Badge>
              </div>

              <Slider
                min={10}
                max={40}
                step={5}
                value={[wallet.alertThresholdLtv]}
                onValueChange={([v]) => onUpdate({ alertThresholdLtv: v })}
                className="w-full"
              />

              <div className="flex justify-between text-xs text-gray-400">
                <span>10%</span>
                <span>25% ({lang === 'en' ? 'Default' : 'Chaguo-msingi'})</span>
                <span>40%</span>
              </div>

              <div className="bg-green-50 dark:bg-green-950 rounded-xl p-3 text-xs text-green-700 dark:text-green-300 leading-relaxed">
                {lang === 'en'
                  ? `When Bitcoin's price rises and your LTV drops to ${wallet.alertThresholdLtv}% or below, you'll get a nudge that now is a great time to repay. A notification only — your Bitcoin is never touched.`
                  : `Bei ya Bitcoin ikipanda na LTV yako ikishuka hadi ${wallet.alertThresholdLtv}% au chini, utapata onyo kwamba sasa ni wakati mzuri wa kulipa. Arifa tu — Bitcoin yako haigusiwi kamwe.`}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Price Source */}
      <Card className="rounded-2xl">
        <CardContent className="p-4 space-y-3">
          <Label className="text-sm font-semibold">
            {lang === 'en' ? '📡 Price Source' : '📡 Chanzo cha Bei'}
          </Label>
          <div className="grid grid-cols-3 gap-2">
            {([
              { id: 'auto',      label: lang === 'en' ? 'Auto' : 'Otomatiki',  emoji: '🔄' },
              { id: 'utxoracle', label: lang === 'en' ? 'On-Chain' : 'Mnyororo', emoji: '🟢' },
              { id: 'cached',    label: lang === 'en' ? 'Cached' : 'Akiba',     emoji: '🟡' },
              { id: 'mock',      label: lang === 'en' ? 'Mock' : 'Bandia',      emoji: '⚫' },
            ] as { id: PriceSourceOverride; label: string; emoji: string }[]).map(opt => (
              <button
                key={opt.id}
                onClick={() => onPriceSourceOverride(opt.id)}
                className={`rounded-xl py-2 px-1 text-xs font-bold border-2 transition-all flex flex-col items-center gap-0.5 ${
                  priceSourceOverride === opt.id
                    ? 'border-orange-500 bg-orange-50 dark:bg-orange-950 text-orange-600'
                    : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'
                }`}
              >
                <span>{opt.emoji}</span>
                <span>{opt.label}</span>
              </button>
            ))}
          </div>

          {/* Status */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3 space-y-1 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-gray-500">{lang === 'en' ? 'Active source' : 'Chanzo kinachotumika'}</span>
              {isPriceFetching ? (
                <span className="text-blue-500 font-bold animate-pulse">
                  ⏳ {lang === 'en' ? 'Fetching...' : 'Inapakia...'}
                </span>
              ) : (
                <span className={`font-bold ${
                  priceSource === 'utxoracle' ? 'text-green-600' :
                  priceSource === 'cached' ? 'text-yellow-600' : 'text-gray-500'
                }`}>
                  {priceSource === 'utxoracle' ? '🟢 ON-CHAIN' :
                   priceSource === 'cached' ? '🟡 CACHED' : '⚫ MOCK'}
                </span>
              )}
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">{lang === 'en' ? 'Price' : 'Bei'}</span>
              <span className="font-bold">${liveBtcPrice.toLocaleString()}</span>
            </div>
            {priceDate && (
              <div className="flex justify-between">
                <span className="text-gray-500">{lang === 'en' ? 'Blocks' : 'Vitalu'}</span>
                <span className="font-mono text-gray-600">{priceDate}</span>
              </div>
            )}
            {priceUpdatedAt && (
              <div className="flex justify-between">
                <span className="text-gray-500">{lang === 'en' ? 'Updated' : 'Imesasishwa'}</span>
                <span className="text-gray-600">{new Date(priceUpdatedAt).toLocaleTimeString()}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-500">{lang === 'en' ? 'KES rate (open.er-api.com)' : 'Kiwango KES'}</span>
              <span className="font-bold">1 USD = {kesRate.toFixed(2)} KES</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Simulate price → go to Simulator */}
      <Card className="rounded-2xl border-2 border-purple-200 dark:border-purple-800">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl">📉</span>
            <div className="flex-1">
              <div className="text-sm font-bold text-gray-900 dark:text-white">
                {lang === 'en' ? 'Simulate price & time' : 'Igiza bei na wakati'}
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                {lang === 'en'
                  ? 'Use the Simulator tab to test price changes and fast-forward time — it all feeds through to the Dashboard live.'
                  : 'Tumia kichupo cha Kisimulizi kupima mabadiliko ya bei na kusonga mbele wakati — yote yanaonekana kwenye Dashibodi moja kwa moja.'}
              </p>
            </div>
          </div>
          <Button
            onClick={onGoToSimulator}
            className="w-full mt-3 bg-purple-600 hover:bg-purple-500 text-white rounded-xl h-10 text-sm font-bold"
          >
            📉 {lang === 'en' ? 'Open Simulator' : 'Fungua Kisimulizi'}
          </Button>
        </CardContent>
      </Card>

      {/* About */}
      <Card className="rounded-2xl">
        <CardContent className="p-4 space-y-3">
          <div className="text-center">
            <div className="text-4xl mb-2">₿</div>
            <div className="text-xl font-black text-orange-500">BitKopo</div>
            <div className="text-xs text-gray-500 mt-1">{t.appTagline}</div>
            <div className="flex items-center justify-center gap-2 mt-2">
              <Badge className="bg-green-600 hover:bg-green-600 text-white">
                🔒 {t.noLiquidation}
              </Badge>
              <Badge variant="outline" className="font-mono text-xs">
                v{(typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.6.0')}
              </Badge>
            </div>
          </div>
          <div className="text-xs text-gray-400 text-center space-y-0.5">
            <p>{lang === 'en' ? 'Demo Mode — All balances are simulated' : 'Hali ya Demo — Salio zote zimeigizwa'}</p>
            <p>{lang === 'en' ? 'Interest: 15% per year' : 'Riba: 15% kwa mwaka'}</p>
            <p>{lang === 'en' ? 'Max loan: KSh 100,000 · Max LTV: 80%' : 'Mkopo wa juu: KSh 100,000 · LTV ya juu: 80%'}</p>
          </div>
        </CardContent>
      </Card>

      {/* Changelog */}
      <ChangelogSection lang={lang} />

      {/* Reset */}
      <Card className="rounded-2xl border-red-200 dark:border-red-800">
        <CardContent className="p-4">
          <Button
            onClick={handleReset}
            variant="outline"
            className="w-full border-red-400 text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
          >
            🔄 {s.resetDemo}
          </Button>
        </CardContent>
      </Card>

      {/* Footer */}
      <div className="text-center pt-2">
        <a
          href="https://shakespeare.diy"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-gray-400 hover:text-gray-600 underline"
        >
          {t.vibed}
        </a>
      </div>
    </div>
  );
}

function ChangelogSection({ lang }: { lang: Language }) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? CHANGELOG : CHANGELOG.slice(0, 1);

  return (
    <Card className="rounded-2xl">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-semibold">
            📋 {lang === 'en' ? "What's New" : 'Nini Kipya'}
          </Label>
          <button
            onClick={() => setExpanded(v => !v)}
            className="text-xs text-orange-500 hover:text-orange-400 font-semibold"
          >
            {expanded
              ? (lang === 'en' ? 'Show less ▲' : 'Onyesha kidogo ▲')
              : (lang === 'en' ? 'Full history ▼' : 'Historia yote ▼')}
          </button>
        </div>

        {visible.map((entry, i) => (
          <div key={entry.version} className={i > 0 ? 'border-t border-gray-100 dark:border-gray-800 pt-3' : ''}>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline" className="font-mono text-xs px-2 py-0.5">
                v{entry.version}
              </Badge>
              <span className="text-[10px] text-gray-400">{entry.date}</span>
              {i === 0 && (
                <Badge className="bg-orange-500 hover:bg-orange-500 text-white text-[10px] px-1.5 py-0">
                  {lang === 'en' ? 'Latest' : 'Mpya'}
                </Badge>
              )}
            </div>
            <ul className="space-y-1">
              {entry.items.map((item, j) => (
                <li key={j} className="text-xs text-gray-600 dark:text-gray-400 flex gap-2">
                  <span className="text-orange-400 flex-shrink-0">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
