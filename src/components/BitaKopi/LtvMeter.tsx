import React from 'react';
import { getLtvStatus, getLtvBgColor, getLtvStatusLabel, formatLtv } from '@/lib/walletState';
import { cn } from '@/lib/utils';
import { translations, Language } from '@/lib/translations';

interface LtvMeterProps {
  ltv: number;
  lang: Language;
  className?: string;
}

export function LtvMeter({ ltv, lang, className }: LtvMeterProps) {
  const t = translations[lang];
  const status = getLtvStatus(ltv);
  const bgColor = getLtvBgColor(status);
  const label = getLtvStatusLabel(status, t.dashboard as unknown as Record<string, string>);
  const pct = Math.min(ltv * 100, 100);

  const segments = [
    { from: 0, to: 50, color: 'bg-green-400', label: '0–49%' },
    { from: 50, to: 70, color: 'bg-yellow-400', label: '50–69%' },
    { from: 70, to: 80, color: 'bg-orange-400', label: '70–79%' },
    { from: 80, to: 100, color: 'bg-red-500', label: '80%+' },
  ];

  return (
    <div className={cn('w-full', className)}>
      {/* LTV number */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-600 dark:text-gray-400">{t.common.ltv}</span>
        <div className="flex items-center gap-2">
          <span
            className={cn(
              'text-2xl font-bold',
              status === 'none' || status === 'safe' ? 'text-green-600' :
              status === 'caution' ? 'text-yellow-600' :
              status === 'high' ? 'text-orange-600' : 'text-red-600'
            )}
          >
            {formatLtv(ltv)}
          </span>
          <span
            className={cn(
              'text-xs font-semibold px-2 py-0.5 rounded-full text-white',
              bgColor
            )}
          >
            {label}
          </span>
        </div>
      </div>

      {/* Segmented bar */}
      <div className="relative h-5 rounded-full overflow-hidden flex shadow-inner bg-gray-100 dark:bg-gray-800">
        {segments.map((seg) => (
          <div
            key={seg.from}
            className={cn('h-full', seg.color)}
            style={{ width: `${seg.to - seg.from}%`, opacity: 0.35 }}
          />
        ))}
        {/* Filled indicator */}
        <div
          className={cn('absolute top-0 left-0 h-full rounded-full transition-all duration-500', bgColor)}
          style={{ width: `${pct}%`, opacity: 0.9 }}
        />
        {/* Needle */}
        <div
          className="absolute top-0 h-full w-1 bg-white shadow-md transition-all duration-500"
          style={{ left: `calc(${pct}% - 2px)` }}
        />
      </div>

      {/* Segment labels */}
      <div className="flex justify-between mt-1">
        {segments.map((seg) => (
          <div key={seg.from} className="text-center" style={{ width: `${seg.to - seg.from}%` }}>
            <span className="text-[9px] text-gray-400 font-medium">{seg.label}</span>
          </div>
        ))}
      </div>

      {/* Emoji indicators */}
      <div className="flex gap-3 mt-2 text-xs text-gray-500 flex-wrap">
        <span>🟢 0–49%: {t.dashboard.ltvSafe}</span>
        <span>🟡 50–69%: {t.dashboard.ltvCaution}</span>
        <span>🔴 70–79%: {t.dashboard.ltvHigh}</span>
        <span>⚠️ 80%+: Hard cap</span>
      </div>
    </div>
  );
}
