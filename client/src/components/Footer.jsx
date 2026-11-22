import React from 'react';
import { Globe, Shield, ArrowUp } from 'lucide-react';

export default function Footer({ onSelectCategory, onOpenAdmin }) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#0C0C0C] text-white border-t border-zinc-800 pt-12 pb-8 mt-16 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Top Footer Row */}
        <div className="flex flex-wrap items-center justify-between pb-8 border-b border-zinc-800 gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-[#CC0000] text-white flex items-center justify-center font-black text-xl rounded-xs">
              US
            </div>
            <div>
              <span className="font-black text-xl tracking-tight uppercase font-cnn">
                USA NEWS <span className="text-red-500">24</span>
              </span>
              <p className="text-[11px] text-zinc-400">Independent Journalism & Real-Time American Dispatches</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={onOpenAdmin}
              className="flex items-center space-x-1.5 text-zinc-400 hover:text-white transition font-semibold"
            >
              <Shield className="w-3.5 h-3.5 text-red-500" />
              <span>Editorial Newsroom Admin</span>
            </button>
            <span className="text-zinc-700">|</span>
            <button
              onClick={scrollToTop}
              className="flex items-center space-x-1 text-zinc-400 hover:text-white transition font-semibold"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Categories Link Columns */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-6 py-8 border-b border-zinc-800 text-zinc-400">
          <div>
            <h4 className="font-bold text-white uppercase text-[11px] tracking-wider mb-3">NEWS</h4>
            <ul className="space-y-2">
              <li><button onClick={() => onSelectCategory('US')} className="hover:text-white transition">US National</button></li>
              <li><button onClick={() => onSelectCategory('Politics')} className="hover:text-white transition">Politics & Congress</button></li>
              <li><button onClick={() => onSelectCategory('Opinion')} className="hover:text-white transition">Opinion & Columns</button></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white uppercase text-[11px] tracking-wider mb-3">BUSINESS</h4>
            <ul className="space-y-2">
              <li><button onClick={() => onSelectCategory('Business')} className="hover:text-white transition">Wall Street Markets</button></li>
              <li><button onClick={() => onSelectCategory('Tech')} className="hover:text-white transition">Tech & Silicon Valley</button></li>
              <li><button onClick={() => onSelectCategory('Business')} className="hover:text-white transition">Federal Reserve</button></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white uppercase text-[11px] tracking-wider mb-3">CULTURE</h4>
            <ul className="space-y-2">
              <li><button onClick={() => onSelectCategory('Entertainment')} className="hover:text-white transition">Entertainment & Film</button></li>
              <li><button onClick={() => onSelectCategory('Sports')} className="hover:text-white transition">NFL & American Sports</button></li>
              <li><button onClick={() => onSelectCategory('Health')} className="hover:text-white transition">Health & Wellness</button></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white uppercase text-[11px] tracking-wider mb-3">EDITIONS</h4>
            <ul className="space-y-2">
              <li className="text-white font-bold">USA Edition</li>
              <li className="text-zinc-600">International (Global)</li>
              <li className="text-zinc-600">Español</li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white uppercase text-[11px] tracking-wider mb-3">BROADCAST</h4>
            <ul className="space-y-2">
              <li className="text-zinc-400">Live TV Channel</li>
              <li className="text-zinc-400">Audio Podcasts</li>
              <li className="text-zinc-400">Newsletters</li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white uppercase text-[11px] tracking-wider mb-3">ABOUT</h4>
            <ul className="space-y-2">
              <li className="text-zinc-400">Masthead & Ethics</li>
              <li className="text-zinc-400">Corrections Policy</li>
              <li className="text-zinc-400">Careers & Press</li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Disclaimer */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between text-zinc-500 text-[11px] gap-4">
          <p>© 2026 USA NEWS 24. A Warner / CNN style independent American digital publishing platform. All Rights Reserved.</p>
          <div className="flex flex-wrap gap-4 text-zinc-400">
            <span className="hover:text-white cursor-pointer">Terms of Use</span>
            <span className="hover:text-white cursor-pointer">Privacy Policy</span>
            <span className="hover:text-white cursor-pointer">Ad Choices</span>
            <span className="hover:text-white cursor-pointer">FCC Public Files</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
