import React, { useState } from 'react';
import { translations, Language } from '@/lib/translations';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface OnboardingProps {
  lang: Language;
  onComplete: (mpesaName: string, mpesaPhone: string) => void;
}

const PAYBILL = '522522';   // fictional — BitKopo would register a real one with Safaricom
const ACCOUNT = 'VERIFY';

export function Onboarding({ lang, onComplete }: OnboardingProps) {
  const [screen, setScreen] = useState(0);
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);

  const t = translations[lang];
  const ob = t.onboarding;

  // Simulate the Safaricom M2B callback returning a name
  function simulateVerify() {
    const phoneClean = phone.replace(/\s/g, '');
    if (!/^(07|01)\d{8}$/.test(phoneClean)) {
      setPhoneError(lang === 'en' ? 'Enter a valid Safaricom number (07XX or 01XX)' : 'Ingiza nambari halali ya Safaricom (07XX au 01XX)');
      return;
    }
    setPhoneError('');
    setVerifying(true);
    // Simulate ~1.5s round-trip to Daraja API
    setTimeout(() => {
      // In production: the name comes from the M2B callback
      // In demo: use whatever the user typed, or generate a placeholder
      const resolvedName = name.trim() || (lang === 'en' ? 'Demo User' : 'Mtumiaji wa Demo');
      setName(resolvedName);
      setVerifying(false);
      setVerified(true);
    }, 1500);
  }

  // Pitch screens — keep the product story
  const pitchScreens = [
    {
      emoji: '🌍',
      title: ob.screen1Title,
      body: ob.screen1Body,
      sub: ob.screen1Sub,
      bg: 'from-orange-500 to-yellow-400',
    },
    {
      emoji: '💰',
      title: ob.screen2Title,
      body: ob.screen2Body,
      sub: ob.screen2Sub,
      bg: 'from-emerald-600 to-teal-400',
    },
    {
      emoji: '🔒',
      title: ob.screen3Title,
      body: ob.screen3Body,
      sub: ob.screen3Sub,
      bg: 'from-indigo-700 to-blue-500',
      badge: ob.screen3Badge,
    },
  ];

  const totalScreens = pitchScreens.length + 1; // +1 for verify screen

  // Pitch screens
  if (screen < pitchScreens.length) {
    const current = pitchScreens[screen];
    const isLastPitch = screen === pitchScreens.length - 1;

    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-950 px-4">
        <div className={cn(
          'relative w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-br',
          current.bg
        )}>
          <button
            onClick={() => setScreen(pitchScreens.length)} // skip to verify
            className="absolute top-4 right-4 text-white/70 text-sm hover:text-white transition-colors"
          >
            {ob.skip}
          </button>

          <div className="p-8 pt-12 pb-10 text-white">
            <div className="text-6xl mb-6 text-center">{current.emoji}</div>
            <h2 className="text-2xl font-extrabold mb-4 leading-tight text-center">{current.title}</h2>
            <p className="text-base leading-relaxed text-white/90 mb-4 text-center">{current.body}</p>
            <div className="bg-white/15 rounded-xl px-4 py-3 mb-4 text-sm text-center text-white/90">
              {current.sub}
            </div>
            {'badge' in current && current.badge && (
              <div className="bg-white text-gray-900 rounded-full px-4 py-2 font-bold text-sm text-center mb-4 shadow-lg">
                {current.badge}
              </div>
            )}
          </div>
        </div>

        {/* Dots */}
        <div className="flex gap-2 mt-6 mb-6">
          {Array.from({ length: totalScreens }).map((_, i) => (
            <button
              key={i}
              onClick={() => i < pitchScreens.length && setScreen(i)}
              className={cn(
                'rounded-full transition-all duration-300',
                i === screen ? 'w-6 h-3 bg-orange-400' : 'w-3 h-3 bg-gray-600 hover:bg-gray-500'
              )}
            />
          ))}
        </div>

        <Button
          onClick={() => setScreen(s => s + 1)}
          className="w-full max-w-sm h-14 text-lg font-bold rounded-2xl bg-orange-500 hover:bg-orange-400 text-white border-0"
        >
          {isLastPitch ? ob.next : ob.next}
        </Button>

        <div className="mt-8 text-center">
          <div className="text-2xl font-black text-orange-400">BitKopo <span className="text-base text-purple-400">Simulator</span></div>
          <div className="text-xs text-gray-500 mt-1">{t.appTagline}</div>
        </div>
      </div>
    );
  }

  // Verify screen
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-950 px-4">

      {/* Verified state — welcome confirmation */}
      {verified ? (
        <div className="w-full max-w-sm space-y-6">
          <div className="rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-br from-green-600 to-emerald-400">
            <div className="p-8 text-white text-center">
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-2xl font-extrabold mb-2">
                {lang === 'en' ? `Welcome, ${name}!` : `Karibu, ${name}!`}
              </h2>
              <p className="text-white/90 text-sm mb-4">
                {lang === 'en'
                  ? 'Your M-Pesa identity has been verified via Safaricom.'
                  : 'Utambulisho wako wa M-Pesa umethibitishwa kupitia Safaricom.'}
              </p>
              <div className="bg-white/20 rounded-xl px-4 py-3 text-sm font-mono">
                📱 {phone.replace(/\s/g, '')}
              </div>
            </div>
          </div>

          {/* Dots */}
          <div className="flex gap-2 justify-center">
            {Array.from({ length: totalScreens }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  'rounded-full transition-all duration-300',
                  i === totalScreens - 1 ? 'w-6 h-3 bg-green-400' : 'w-3 h-3 bg-gray-600'
                )}
              />
            ))}
          </div>

          <Button
            onClick={() => onComplete(name, phone.replace(/\s/g, ''))}
            className="w-full h-14 text-lg font-bold rounded-2xl bg-green-500 hover:bg-green-400 text-white border-0"
          >
            {ob.getStarted} →
          </Button>
        </div>

      ) : (
        /* Verification form */
        <div className="w-full max-w-sm space-y-6">
          <div className="rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-br from-green-700 to-teal-500">
            <div className="p-8 text-white text-center">
              <div className="text-6xl mb-4">📱</div>
              <h2 className="text-2xl font-extrabold mb-2">
                {lang === 'en' ? 'Verify Your Identity' : 'Thibitisha Utambulisho Wako'}
              </h2>
              <p className="text-white/90 text-sm leading-relaxed">
                {lang === 'en'
                  ? 'Send KSh 1 to the paybill below. Safaricom will share your registered name with us — no ID upload needed.'
                  : 'Tuma KSh 1 kwa paybill hapa chini. Safaricom atashiriki jina lako lililosajiliwa nasi — hakuna upakiaji wa kitambulisho unaohitajika.'}
              </p>

              {/* Paybill box */}
              <div className="bg-white/20 rounded-2xl p-4 mt-4 space-y-2 text-left">
                <div className="flex justify-between text-sm">
                  <span className="text-white/70">{lang === 'en' ? 'Paybill' : 'Paybill'}</span>
                  <span className="font-black text-lg tracking-widest">{PAYBILL}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/70">{lang === 'en' ? 'Account' : 'Akaunti'}</span>
                  <span className="font-black tracking-widest">{ACCOUNT}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/70">{lang === 'en' ? 'Amount' : 'Kiasi'}</span>
                  <span className="font-black">KSh 1</span>
                </div>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="space-y-4 bg-gray-900 rounded-2xl p-5">
            <p className="text-gray-300 text-sm text-center">
              {lang === 'en'
                ? 'Then enter your Safaricom number below to confirm:'
                : 'Kisha ingiza nambari yako ya Safaricom hapa chini kuthibitisha:'}
            </p>

            {/* Name field — demo only */}
            <div className="space-y-1">
              <label className="text-xs text-gray-400 font-medium">
                {lang === 'en' ? 'Your Name (demo — auto-filled in production)' : 'Jina Lako (demo — itajazwa kiotomatiki)'}
              </label>
              <Input
                placeholder={lang === 'en' ? 'e.g. John Kamau' : 'mf. John Kamau'}
                value={name}
                onChange={e => setName(e.target.value)}
                className="rounded-xl h-11 bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-gray-400 font-medium">
                {lang === 'en' ? 'Your Safaricom Number' : 'Nambari Yako ya Safaricom'}
              </label>
              <Input
                type="tel"
                placeholder="07XX XXX XXX"
                value={phone}
                onChange={e => { setPhone(e.target.value); setPhoneError(''); }}
                className="rounded-xl h-11 bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 font-mono tracking-wider"
              />
              {phoneError && <p className="text-red-400 text-xs">{phoneError}</p>}
            </div>

            <p className="text-xs text-gray-500 text-center">
              {lang === 'en'
                ? '🔒 In production, your name is retrieved directly from Safaricom — we never ask for ID documents.'
                : '🔒 Katika uzalishaji, jina lako linapatikana moja kwa moja kutoka Safaricom — hatuombi nyaraka za kitambulisho.'}
            </p>

            <Button
              onClick={simulateVerify}
              disabled={verifying || !phone}
              className="w-full h-12 rounded-xl bg-green-600 hover:bg-green-500 text-white font-bold"
            >
              {verifying
                ? (lang === 'en' ? '⏳ Verifying with Safaricom...' : '⏳ Inathibitisha na Safaricom...')
                : (lang === 'en' ? '✓ I have sent KSh 1 — verify me' : '✓ Nimetuma KSh 1 — nithibitishe')}
            </Button>
          </div>

          {/* Dots */}
          <div className="flex gap-2 justify-center">
            {Array.from({ length: totalScreens }).map((_, i) => (
              <button
                key={i}
                onClick={() => i < pitchScreens.length && setScreen(i)}
                className={cn(
                  'rounded-full transition-all duration-300',
                  i === screen ? 'w-6 h-3 bg-green-400' : 'w-3 h-3 bg-gray-600 hover:bg-gray-500'
                )}
              />
            ))}
          </div>
        </div>
      )}

      <div className="mt-8 text-center">
        <div className="text-2xl font-black text-orange-400">BitKopo <span className="text-base text-purple-400">Simulator</span></div>
        <div className="text-xs text-gray-500 mt-1">{t.appTagline}</div>
      </div>
    </div>
  );
}
