import React, { useState } from 'react';
import { translations, Language } from '@/lib/translations';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface EducationProps {
  lang: Language;
}

export function Education({ lang }: EducationProps) {
  const t = translations[lang];
  const e = t.education;
  const [expandedPlatform, setExpandedPlatform] = useState<number | null>(null);

  const ltvColors = ['bg-green-500', 'bg-yellow-400', 'bg-orange-500', 'bg-red-600'];
  const ltvEmojis = ['🟢', '🟡', '🟠', '🔴'];

  return (
    <div className="space-y-4 pb-6">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
          <span className="text-white font-black text-sm">📚</span>
        </div>
        <h2 className="text-lg font-black text-gray-900 dark:text-white leading-tight">{e.title}</h2>
      </div>

      {/* How we're different */}
      <Card className="rounded-2xl border-2 border-green-200 dark:border-green-800">
        <CardContent className="p-4 space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🔒</span>
            <h3 className="font-black text-green-800 dark:text-green-400">{e.differentTitle}</h3>
          </div>
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{e.differentBody}</p>
        </CardContent>
      </Card>

      {/* What is liquidation */}
      <Card className="rounded-2xl border-2 border-red-200 dark:border-red-800">
        <CardContent className="p-4 space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-2xl">💀</span>
            <h3 className="font-black text-red-700 dark:text-red-400">{e.liquidationTitle}</h3>
          </div>
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{e.liquidationBody}</p>

          {/* Visual: LTV journey */}
          <div className="bg-red-50 dark:bg-red-950 rounded-xl p-3 mt-2">
            <p className="text-xs font-semibold text-red-700 dark:text-red-400 mb-2">
              {lang === 'en' ? 'Example: 50% LTV → price drops 40% → LTV becomes 83%' : 'Mfano: 50% LTV → bei inashuka 40% → LTV inakuwa 83%'}
            </p>
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-yellow-400 h-4 rounded-l-full" style={{ width: '50%' }} />
              <span className="text-[10px] font-bold text-gray-600">→</span>
              <div className="flex-1 bg-red-600 h-4 rounded-r-full" />
            </div>
            <div className="flex justify-between text-[10px] text-gray-500 mt-1">
              <span>50% LTV (safe)</span>
              <span>83% LTV (liquidated)</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* LTV Ladder */}
      <Card className="rounded-2xl">
        <CardContent className="p-4 space-y-3">
          <h3 className="font-black text-gray-900 dark:text-white">{e.ltvLadderTitle}</h3>
          <div className="space-y-2">
            {e.ltvLadder.map((rung, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className={cn(
                  'w-16 h-7 rounded-full flex items-center justify-center text-white text-xs font-black flex-shrink-0',
                  ltvColors[i]
                )}>
                  {rung.ltv}
                </div>
                <div>
                  <div className="text-sm font-bold text-gray-800 dark:text-gray-200">
                    {ltvEmojis[i]} {rung.label}
                  </div>
                  <div className="text-xs text-gray-500">{rung.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Platform recommendations */}
      <h3 className="font-black text-gray-900 dark:text-white text-base mt-4">{e.platformsTitle}</h3>

      {e.platforms.map((platform, i) => (
        <Card
          key={i}
          className={cn(
            'rounded-2xl cursor-pointer transition-all',
            expandedPlatform === i ? 'ring-2 ring-blue-400' : ''
          )}
          onClick={() => setExpandedPlatform(expandedPlatform === i ? null : i)}
        >
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-black text-gray-900 dark:text-white">{platform.name}</span>
                  <Badge variant="outline" className="text-[10px]">{platform.custodial}</Badge>
                  <Badge
                    className={cn(
                      'text-[10px]',
                      parseFloat(platform.maxLtv) >= 80
                        ? 'bg-red-600 hover:bg-red-600'
                        : parseFloat(platform.maxLtv) >= 60
                        ? 'bg-orange-500 hover:bg-orange-500'
                        : 'bg-yellow-500 hover:bg-yellow-500',
                      'text-white'
                    )}
                  >
                    {platform.maxLtv}
                  </Badge>
                </div>
                <div className="text-xs text-gray-500 mt-0.5">
                  Min: {platform.min} · Payout: {platform.payout}
                </div>
              </div>
              <span className="text-gray-400 text-lg">{expandedPlatform === i ? '▲' : '▼'}</span>
            </div>

            {expandedPlatform === i && (
              <div className="mt-3 space-y-2 border-t border-gray-100 dark:border-gray-800 pt-3">
                <div>
                  <div className="text-xs font-bold text-green-700 dark:text-green-400 mb-1">✅ {lang === 'en' ? 'Pros' : 'Faida'}</div>
                  <p className="text-xs text-gray-700 dark:text-gray-300">{platform.pros}</p>
                </div>
                <div>
                  <div className="text-xs font-bold text-red-700 dark:text-red-400 mb-1">⚠️ {lang === 'en' ? 'Watch out' : 'Jihadhari'}</div>
                  <p className="text-xs text-gray-700 dark:text-gray-300">{platform.cons}</p>
                </div>
                <div className="bg-blue-50 dark:bg-blue-950 rounded-xl p-2">
                  <p className="text-xs font-semibold text-blue-700 dark:text-blue-300">💡 {platform.advice}</p>
                </div>
                <a
                  href={platform.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={e => e.stopPropagation()}
                  className="inline-block text-xs text-blue-500 underline"
                >
                  {lang === 'en' ? 'Visit website →' : 'Tembelea tovuti →'}
                </a>
              </div>
            )}
          </CardContent>
        </Card>
      ))}

      {/* Golden Rule */}
      <Card className="rounded-2xl bg-yellow-50 dark:bg-yellow-950 border-2 border-yellow-300 dark:border-yellow-700">
        <CardContent className="p-4">
          <p className="text-sm text-yellow-900 dark:text-yellow-200 font-medium leading-relaxed">{e.goldenRule}</p>
        </CardContent>
      </Card>

      {/* Final message */}
      <Card className="rounded-2xl bg-gray-900 dark:bg-gray-800 border-0">
        <CardContent className="p-5">
          <div className="text-3xl mb-3 text-center">🌍</div>
          <p className="text-sm text-gray-200 leading-relaxed text-center">{e.finalMessage}</p>
        </CardContent>
      </Card>
    </div>
  );
}
