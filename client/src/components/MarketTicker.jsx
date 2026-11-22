import React from 'react';
import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react';

const MARKETS = [
  { name: 'S&P 500', value: '5,942.30', change: '+38.50', pct: '+0.65%', up: true },
  { name: 'DOW JONES', value: '43,870.15', change: '+240.80', pct: '+0.55%', up: true },
  { name: 'NASDAQ', value: '19,280.45', change: '+185.30', pct: '+0.97%', up: true },
  { name: '10-YR YIELD', value: '4.28%', change: '-0.04', pct: '-0.92%', up: false },
  { name: 'CRUDE OIL (WTI)', value: '$71.40', change: '+0.85', pct: '+1.20%', up: true },
  { name: 'GOLD (OZ)', value: '$2,684.10', change: '+14.20', pct: '+0.53%', up: true }
];

export default function MarketTicker() {
  return (
    <div className="w-full bg-zinc-900 text-zinc-100 py-2 border-y border-zinc-800 text-xs font-mono select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 flex items-center justify-between overflow-x-auto no-scrollbar gap-6">
        <div className="flex items-center space-x-1.5 font-bold uppercase text-zinc-400 shrink-0 text-[11px] font-sans">
          <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
          <span>MARKETS:</span>
        </div>

        <div className="flex items-center space-x-8 shrink-0">
          {MARKETS.map((m) => (
            <div key={m.name} className="flex items-center space-x-2">
              <span className="font-bold text-zinc-300">{m.name}</span>
              <span className="text-zinc-100">{m.value}</span>
              <span
                className={`flex items-center space-x-0.5 font-semibold ${
                  m.up ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {m.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                <span>{m.pct}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
