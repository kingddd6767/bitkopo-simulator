import React from 'react';
import { WalletState, resetWalletState } from '@/lib/walletState';
import { translations, Language } from '@/lib/translations';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface SettingsProps {
  wallet: WalletState;
  lang: Language;
  onUpdate: (updates: Partial<WalletState>) => void;
  onReset: () => void;
}

export function Settings({ wallet, lang, onUpdate, onReset }: SettingsProps) {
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

      {/* About */}
      <Card className="rounded-2xl">
        <CardContent className="p-4 space-y-3">
          <div className="text-center">
            <div className="text-4xl mb-2">₿</div>
            <div className="text-xl font-black text-orange-500">BitKopo</div>
            <div className="text-xs text-gray-500 mt-1">{t.appTagline}</div>
            <Badge className="mt-2 bg-green-600 hover:bg-green-600 text-white">
              🔒 {t.noLiquidation}
            </Badge>
          </div>
          <div className="text-xs text-gray-400 text-center space-y-0.5">
            <p>{lang === 'en' ? 'Demo Mode — All balances are simulated' : 'Hali ya Demo — Salio zote zimeigizwa'}</p>
            <p>{lang === 'en' ? 'Interest: 15% per year (1 sec = 1 day in demo)' : 'Riba: 15% kwa mwaka (1 sekunde = siku 1 katika demo)'}</p>
            <p>{lang === 'en' ? 'Max loan: KSh 100,000 · Max LTV: 80%' : 'Mkopo wa juu: KSh 100,000 · LTV ya juu: 80%'}</p>
          </div>
        </CardContent>
      </Card>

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
