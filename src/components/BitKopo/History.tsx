import React from 'react';
import { Transaction, TxType, formatKes, formatSats, formatBtc } from '@/lib/walletState';
import { translations, Language } from '@/lib/translations';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface HistoryProps {
  txHistory: Transaction[];
  lang: Language;
  simulatedDaysAhead?: number;
}

const TX_ICON: Record<TxType, string> = {
  btc_buy: '₿',
  btc_deposit: '⛓️',
  btc_lightning: '⚡',
  btc_withdraw: '⬆️',
  credit_draw: '💸',
  credit_repay: '💰',
  credit_repay_btc: '🔥',
  mpesa_send: '📱',
};

const TX_COLOR: Record<TxType, string> = {
  btc_buy: 'bg-orange-500',
  btc_deposit: 'bg-orange-500',
  btc_lightning: 'bg-purple-600',
  btc_withdraw: 'bg-gray-500',
  credit_draw: 'bg-emerald-600',
  credit_repay: 'bg-emerald-600',
  credit_repay_btc: 'bg-orange-600',
  mpesa_send: 'bg-green-600',
};

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function displayMs(timestampMs: number, simulatedDaysAhead: number): number {
  return timestampMs + simulatedDaysAhead * MS_PER_DAY;
}

function formatDate(ms: number): string {
  const d = new Date(ms);
  return d.toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatTime(ms: number): string {
  const d = new Date(ms);
  return d.toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' });
}

function groupByDate(txs: Transaction[], simulatedDaysAhead: number): { date: string; items: Transaction[] }[] {
  const map = new Map<string, Transaction[]>();
  for (const tx of [...txs].reverse()) {
    const key = formatDate(displayMs(tx.timestampMs, simulatedDaysAhead));
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(tx);
  }
  return Array.from(map.entries()).map(([date, items]) => ({ date, items }));
}

export function History({ txHistory, lang, simulatedDaysAhead = 0 }: HistoryProps) {
  const t = translations[lang];
  const h = t.history;

  if (!txHistory || txHistory.length === 0) {
    return (
      <div className="space-y-4 pb-6">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center">
            <span className="text-white font-black text-sm">📋</span>
          </div>
          <h2 className="text-xl font-black text-gray-900 dark:text-white">{h.title}</h2>
        </div>
        <Card className="border-dashed rounded-2xl">
          <CardContent className="py-16 text-center">
            <div className="text-5xl mb-4">📭</div>
            <p className="text-gray-500 dark:text-gray-400 text-sm max-w-xs mx-auto">{h.empty}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const groups = groupByDate(txHistory, simulatedDaysAhead);

  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div className="flex items-center gap-2 mb-2">
        <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center">
          <span className="text-white font-black text-sm">📋</span>
        </div>
        <h2 className="text-xl font-black text-gray-900 dark:text-white">{h.title}</h2>
        <span className="ml-auto text-xs text-gray-400 font-medium">{txHistory.length} {lang === 'en' ? 'transactions' : 'miamala'}</span>
      </div>

      {/* Sim time badge */}
      {simulatedDaysAhead > 0 && (
        <div className="bg-purple-50 dark:bg-purple-950 border border-purple-300 dark:border-purple-700 rounded-xl px-3 py-2 text-xs text-purple-700 dark:text-purple-300 font-medium text-center">
          ⏩ {lang === 'en' ? `Dates shown ${simulatedDaysAhead} day${simulatedDaysAhead !== 1 ? 's' : ''} ahead (demo clock)` : `Tarehe zinaonyeshwa siku ${simulatedDaysAhead} mbele (saa ya demo)`}
        </div>
      )}

      {groups.map(group => (
        <div key={group.date}>
          {/* Date divider */}
          <div className="flex items-center gap-2 mb-2">
            <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
            <span className="text-xs text-gray-400 font-semibold px-2">{group.date}</span>
            <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
          </div>

          <div className="space-y-2">
            {group.items.map(tx => (
              <TxRow key={tx.id} tx={tx} lang={lang} h={h} simulatedDaysAhead={simulatedDaysAhead} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function TxRow({ tx, lang, h, simulatedDaysAhead }: { tx: Transaction; lang: Language; h: typeof translations['en']['history']; simulatedDaysAhead: number }) {
  const icon = TX_ICON[tx.type];
  const color = TX_COLOR[tx.type];
  const label = h[tx.type];
  const shiftedMs = displayMs(tx.timestampMs, simulatedDaysAhead);

  return (
    <Card className="rounded-2xl overflow-hidden">
      <CardContent className="p-0">
        <div className="flex items-center gap-3 p-3">
          {/* Icon bubble */}
          <div className={cn('w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 text-white text-base', color)}>
            {icon}
          </div>

          {/* Label + meta */}
          <div className="flex-1 min-w-0">
            <div className="font-bold text-sm text-gray-900 dark:text-white">{label}</div>
            <div className="text-xs text-gray-400 mt-0.5">
              {formatTime(shiftedMs)}
              {tx.ref && (
                <span className="ml-2 font-mono text-[10px] bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded">
                  {tx.ref.length > 20 ? tx.ref.slice(0, 12) + '…' : tx.ref}
                </span>
              )}
            </div>
          </div>

          {/* Amounts column */}
          <div className="text-right flex-shrink-0 space-y-0.5">
            {tx.satsAmount !== undefined && tx.satsAmount !== 0 && (
              <div className={cn('text-sm font-black', tx.satsAmount > 0 ? 'text-orange-500' : 'text-gray-500')}>
                {tx.satsAmount > 0 ? '+' : ''}{formatBtc(Math.abs(tx.satsAmount))} ₿
              </div>
            )}
            {tx.kesAmount !== undefined && tx.kesAmount !== 0 && (
              <div className={cn('text-xs font-semibold', tx.kesAmount > 0 ? 'text-emerald-600' : 'text-gray-500')}>
                {tx.kesAmount > 0 ? '+' : ''}KSh {formatKes(Math.abs(tx.kesAmount))}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
