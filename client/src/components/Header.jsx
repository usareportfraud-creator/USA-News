import React, { useState, useEffect } from 'react';
import { Search, Radio, Shield, Globe, Sun, X, Bell } from 'lucide-react';

const CATEGORIES = [
  'All',
  'US',
  'Politics',
  'Business',
  'Tech',
  'Entertainment',
  'Sports',
  'Opinion',
  'Health'
];

export default function Header({
  activeCategory,
  onSelectCategory,
  onOpenAdmin,
  searchQuery,
  onSearchChange,
  liveConnected
}) {
  const [showSearch, setShowSearch] = useState(false);
  const [currentDate, setCurrentDate] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options = {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'America/New_York'
      };
      const formatted = now.toLocaleDateString('en-US', options);
      const timeStr = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'America/New_York'
      });
      setCurrentDate(`${formatted} • ${timeStr} EST`);
    };
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="w-full bg-white border-b border-gray-200 sticky top-0 z-40 shadow-xs">
      {/* Top Utility Bar */}
      <div className="bg-[#0C0C0C] text-gray-300 text-xs py-1.5 px-4 sm:px-8 border-b border-zinc-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Left: Edition & Date */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1 font-semibold text-white">
              <Globe className="w-3.5 h-3.5 text-red-500" />
              <span>EDITION:</span>
              <span className="text-red-500 font-bold tracking-wider">US</span>
            </div>
            <span className="text-zinc-600 hidden sm:inline">|</span>
            <span className="text-zinc-400 font-medium hidden sm:inline">{currentDate}</span>
          </div>

          {/* Center: Live Weather & Markets */}
          <div className="hidden lg:flex items-center space-x-6 text-zinc-300">
            <div className="flex items-center space-x-1.5">
              <Sun className="w-3.5 h-3.5 text-amber-400" />
              <span>Washington, D.C. 68°F</span>
            </div>
            <span className="text-zinc-700">|</span>
            <div className="flex items-center space-x-3 text-[11px] font-mono">
              <span>S&P 500 <strong className="text-emerald-400">+0.74%</strong></span>
              <span>DOW <strong className="text-emerald-400">+0.62%</strong></span>
              <span>NASDAQ <strong className="text-emerald-400">+1.12%</strong></span>
            </div>
          </div>

          {/* Right: Live Connection & Admin Access */}
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-1.5 px-2 py-0.5 rounded bg-zinc-900 border border-zinc-700 text-[11px]">
              <span className={`w-2 h-2 rounded-full ${liveConnected ? 'bg-emerald-500 animate-pulse-live' : 'bg-amber-500'}`} />
              <span className="font-semibold text-zinc-300">
                {liveConnected ? 'LIVE FEED ACTIVE' : 'CONNECTING...'}
              </span>
            </div>

            <button
              onClick={onOpenAdmin}
              className="flex items-center space-x-1.5 bg-red-600 hover:bg-red-700 text-white font-bold px-2.5 py-0.5 rounded text-[11px] transition duration-150 shadow-sm"
              title="Open Admin Newsroom"
            >
              <Shield className="w-3 h-3" />
              <span>ADMIN PANEL</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main CNN-Style Red/White Masthead */}
      <div className="px-4 sm:px-8 py-3.5 bg-white">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo & Headline */}
          <div
            onClick={() => onSelectCategory('All')}
            className="flex items-center space-x-3 cursor-pointer group select-none"
          >
            {/* Iconic Red Box Brand Badge */}
            <div className="w-12 h-12 bg-[#CC0000] text-white flex items-center justify-center font-black text-2xl tracking-tighter shadow-md rounded-xs group-hover:bg-[#990000] transition">
              US
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-black text-2xl sm:text-3xl tracking-tight text-[#0C0C0C] font-cnn uppercase">
                  USA NEWS <span className="text-[#CC0000]">24</span>
                </span>
                <span className="hidden md:inline-block bg-black text-white text-[10px] font-bold px-1.5 py-0.5 uppercase tracking-widest rounded-xs">
                  EDITION
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-zinc-500 font-medium tracking-wide">
                Live Breaking News & In-Depth American Reporting
              </p>
            </div>
          </div>

          {/* Quick Actions / Audio / Watch TV */}
          <div className="flex items-center space-x-2 sm:space-x-4">
            <button
              onClick={() => setShowSearch(!showSearch)}
              className="p-2 hover:bg-zinc-100 rounded-full text-zinc-700 transition"
              title="Search news"
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              onClick={() => alert("USA NEWS 24 Live Audio stream is streaming broadcast coverage.")}
              className="hidden sm:flex items-center space-x-1.5 text-xs font-bold text-zinc-800 border border-zinc-300 hover:border-black px-3 py-1.5 rounded-full transition"
            >
              <Radio className="w-4 h-4 text-red-600 animate-pulse" />
              <span>LIVE AUDIO</span>
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Search Input Bar */}
      {showSearch && (
        <div className="bg-zinc-50 border-t border-b border-zinc-200 px-4 py-2">
          <div className="max-w-3xl mx-auto flex items-center space-x-2">
            <Search className="w-4 h-4 text-zinc-500" />
            <input
              type="text"
              placeholder="Search US breaking news, politics, business, tech..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              autoFocus
              className="w-full bg-transparent border-none focus:outline-none text-sm text-zinc-900 placeholder-zinc-400 font-medium py-1"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="text-xs text-zinc-500 hover:text-black font-semibold"
              >
                Clear
              </button>
            )}
            <button
              onClick={() => setShowSearch(false)}
              className="p-1 text-zinc-400 hover:text-zinc-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Navigation Categories Strip */}
      <nav className="bg-white border-t border-zinc-200 px-4 sm:px-8 overflow-x-auto no-scrollbar">
        <div className="max-w-7xl mx-auto flex items-center space-x-1 sm:space-x-2 text-sm font-bold tracking-tight">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => onSelectCategory(cat)}
                className={`py-2.5 px-3 sm:px-4 whitespace-nowrap transition-colors relative font-semibold text-xs sm:text-sm ${
                  isActive
                    ? 'text-[#CC0000] font-black'
                    : 'text-zinc-700 hover:text-black hover:bg-zinc-50'
                }`}
              >
                {cat}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#CC0000]" />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
