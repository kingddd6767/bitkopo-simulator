import React, { useState } from 'react';
import { translations, Language } from '@/lib/translations';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface OnboardingProps {
  lang: Language;
  onComplete: () => void;
}

export function Onboarding({ lang, onComplete }: OnboardingProps) {
  const [screen, setScreen] = useState(0);
  const t = translations[lang];
  const ob = t.onboarding;

  const screens = [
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

  const current = screens[screen];
  const isLast = screen === screens.length - 1;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-950 px-4">
      {/* Card */}
      <div className={cn(
        'relative w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl',
        'bg-gradient-to-br', current.bg
      )}>
        {/* Skip button */}
        <button
          onClick={onComplete}
          className="absolute top-4 right-4 text-white/70 text-sm hover:text-white transition-colors"
        >
          {ob.skip}
        </button>

        <div className="p-8 pt-12 pb-10 text-white">
          {/* Emoji */}
          <div className="text-6xl mb-6 text-center">{current.emoji}</div>

          {/* Title */}
          <h2 className="text-2xl font-extrabold mb-4 leading-tight text-center">
            {current.title}
          </h2>

          {/* Body */}
          <p className="text-base leading-relaxed text-white/90 mb-4 text-center">
            {current.body}
          </p>

          {/* Sub */}
          <div className="bg-white/15 rounded-xl px-4 py-3 mb-4 text-sm text-center text-white/90">
            {current.sub}
          </div>

          {/* Badge */}
          {current.badge && (
            <div className="bg-white text-gray-900 rounded-full px-4 py-2 font-bold text-sm text-center mb-4 shadow-lg">
              {current.badge}
            </div>
          )}
        </div>
      </div>

      {/* Dots */}
      <div className="flex gap-2 mt-6 mb-6">
        {screens.map((_, i) => (
          <button
            key={i}
            onClick={() => setScreen(i)}
            className={cn(
              'rounded-full transition-all duration-300',
              i === screen ? 'w-6 h-3 bg-orange-400' : 'w-3 h-3 bg-gray-600 hover:bg-gray-500'
            )}
          />
        ))}
      </div>

      {/* Action button */}
      <Button
        onClick={() => isLast ? onComplete() : setScreen(s => s + 1)}
        className="w-full max-w-sm h-14 text-lg font-bold rounded-2xl bg-orange-500 hover:bg-orange-400 text-white border-0"
      >
        {isLast ? ob.getStarted : ob.next}
      </Button>

      {/* App name */}
      <div className="mt-8 text-center">
        <div className="text-2xl font-black text-orange-400">₿itaKopi</div>
        <div className="text-xs text-gray-500 mt-1">{t.appTagline}</div>
      </div>
    </div>
  );
}
