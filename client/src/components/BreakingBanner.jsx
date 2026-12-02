import React from 'react';
import { Flame, Bell, RefreshCw } from 'lucide-react';

export default function BreakingBanner({ tickerText, lastUpdated, onRefresh }) {
  if (!tickerText) return null;

  return (
    <div className="w-full bg-[#CC0000] text-white overflow-hidden shadow-sm">
      <div className="max-w-7xl mx-auto flex items-center px-4 sm:px-8 py-2 text-xs sm:text-sm">
        {/* Flashing Breaking Badge */}
        <div className="flex items-center space-x-1.5 bg-black text-white px-2.5 py-1 rounded-xs font-black uppercase text-[11px] tracking-wider shrink-0 mr-3 shadow-inner">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse-live" />
          <span>BREAKING</span>
        </div>

        {/* Ticker Headline Content */}
        <div className="flex-1 overflow-hidden font-bold tracking-tight truncate pr-2 text-white">
          <span>{tickerText}</span>
        </div>

        {/* Live Automatic Updates Status */}
        <div className="shrink-0 flex items-center space-x-1.5 text-[10px] sm:text-[11px] bg-red-950/70 border border-red-800/80 text-red-200 px-2 py-0.5 rounded font-mono select-none">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse-live" />
          <span>AUTO-UPDATED 24/7</span>
        </div>
      </div>
    </div>
  );
}
