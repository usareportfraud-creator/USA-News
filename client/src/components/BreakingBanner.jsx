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

        {/* Refresh / Update Indicator */}
        <button
          onClick={onRefresh}
          className="shrink-0 flex items-center space-x-1 text-[11px] bg-red-800 hover:bg-red-900 text-red-100 px-2 py-0.5 rounded transition"
          title="Click to check for newest breaking updates"
        >
          <RefreshCw className="w-3 h-3" />
          <span className="hidden md:inline">Live Ticker</span>
        </button>
      </div>
    </div>
  );
}
