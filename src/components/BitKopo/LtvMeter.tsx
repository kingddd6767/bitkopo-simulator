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

  // Needle position capped at 100% visually, but LTV can exceed 100%
  const ltvPct = ltv * 100;
  const needlePct = Math.min(ltvPct, 100);
  const isOverflow = ltvPct > 100;

  const segments = [
    { from: 0,  to: 50,  color: 'bg-green-400',  label: '0–49%' },
    { from: 50, to: 70,  color: 'bg-yellow-400', label: '50–69%' },
    { from: 70, to: 80,  color: 'bg-orange-400', label: '70–79%' },
    { from: 80, to: 100, color: 'bg-red-500',    label: '80%+' },
  ];

  return (
    <div className={cn('w-full', className)}>
      {/* LTV number + label */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-gray-600 dark:text-gray-400">{t.common.ltv}</span>
        <div className="flex items-center gap-2">
          <span className={cn(
            'text-2xl font-bold',
            status === 'none' || status === 'safe' ? 'text-green-600' :
            status === 'caution' ? 'text-yellow-600' :
            status === 'high' ? 'text-orange-600' : 'text-red-600'
          )}>
            {formatLtv(ltv)}
          </span>
          <span className={cn(
            'text-xs font-semibold px-2 py-0.5 rounded-full text-white',
            bgColor
          )}>
            {label}
          </span>
        </div>
      </div>

      {/* Segmented bar — always fully visible, needle shows position */}
      <div className="relative">
        {/* Segments */}
        <div className="relative h-5 rounded-full overflow-hidden flex shadow-inner">
          {segments.map((seg) => (
            <div
              key={seg.from}
              className={cn('h-full', seg.color)}
              style={{ width: `${seg.to - seg.from}%` }}
            />
          ))}
        </div>

        {/* Needle — white line that rides along the bar */}
        <div
          className={cn(
            'absolute top-0 h-5 w-0.5 transition-all duration-500',
            isOverflow ? 'bg-red-800 animate-pulse' : 'bg-white shadow-md'
          )}
          style={{ left: `calc(${needlePct}% - 1px)` }}
        />

        {/* Triangle pointer below needle */}
        <div
          className="absolute transition-all duration-500"
          style={{ left: `calc(${needlePct}% - 5px)`, top: '20px' }}
        >
          <div className={cn(
            'w-0 h-0',
            'border-l-[5px] border-r-[5px] border-b-[6px]',
            'border-l-transparent border-r-transparent',
            isOverflow ? 'border-b-red-700' : 
            status === 'safe' || status === 'none' ? 'border-b-green-600' :
            status === 'caution' ? 'border-b-yellow-600' :
            status === 'high' ? 'border-b-orange-600' : 'border-b-red-600'
          )} />
        </div>
      </div>

      {/* Segment labels — pushed down to make room for pointer */}
      <div className="flex justify-between mt-4">
        {segments.map((seg) => (
          <div key={seg.from} className="text-center" style={{ width: `${seg.to - seg.from}%` }}>
            <span className="text-[9px] text-gray-400 font-medium">{seg.label}</span>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex gap-3 mt-2 text-xs text-gray-500 flex-wrap">
        <span>🟢 0–49%: {t.dashboard.ltvSafe}</span>
        <span>🟡 50–69%: {t.dashboard.ltvCaution}</span>
        <span>🔴 70–79%: {t.dashboard.ltvHigh}</span>
        <span>⚠️ 80%+: Hard cap</span>
      </div>
    </div>
  );
}
