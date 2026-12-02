import React from 'react';
import { Clock, Eye, Flame, ArrowRight, Radio } from 'lucide-react';

function timeAgo(dateString) {
  if (!dateString) return 'Just now';
  const diff = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000);
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function getDisplayImage(url, fallback) {
  if (!url || typeof url !== 'string' || url.includes('pixel') || url.includes('tracking') || !url.startsWith('http')) {
    return fallback || 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80';
  }
  return url;
}

export default function HeroSection({ articles, onSelectArticle }) {
  if (!articles || articles.length === 0) return null;

  // Find primary lead story (either marked featured or first breaking story)
  const lead = articles.find(a => a.isFeatured) || articles[0];
  const secondary = articles.filter(a => a.id !== lead.id).slice(0, 3);
  const sidebarStories = articles.filter(a => a.id !== lead.id && !secondary.some(s => s.id === a.id)).slice(0, 4);

  return (
    <section className="border-b border-zinc-200 pb-8 mb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">

          {/* LEFT: Primary Lead Story (CNN Hero) */}
          <div className="lg:col-span-6 border-b lg:border-b-0 lg:border-r border-zinc-200 lg:pr-8 pb-6 lg:pb-0">
            <article
              onClick={() => onSelectArticle(lead)}
              className="cursor-pointer group flex flex-col justify-between h-full"
            >
              <div>
                {/* Category & Live Badge */}
                <div className="flex items-center space-x-2 mb-2.5">
                  <span className="text-[#CC0000] text-xs font-black uppercase tracking-wider">
                    {lead.category || 'TOP STORY'}
                  </span>
                  {lead.isBreaking && (
                    <span className="flex items-center space-x-1 bg-red-100 text-red-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      <Flame className="w-3 h-3 text-red-600 fill-red-600" />
                      <span>BREAKING</span>
                    </span>
                  )}
                  <span className="text-zinc-400 text-xs flex items-center space-x-1">
                    <Clock className="w-3 h-3" />
                    <span>{timeAgo(lead.publishedAt)}</span>
                  </span>
                </div>

                {/* Hero Lead Headline */}
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0C0C0C] font-cnn leading-[1.15] mb-4 group-hover:text-[#CC0000] transition-colors">
                  {lead.title}
                </h1>

                {/* Hero Wide Photo */}
                <div className="relative overflow-hidden rounded-xs mb-3 aspect-[16/9] bg-zinc-100 shadow-xs">
                  <img
                    src={getDisplayImage(lead.imageUrl)}
                    alt={lead.title}
                    className="w-full h-full object-cover group-hover:scale-102 transition duration-500 ease-out"
                    loading="eager"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80';
                    }}
                  />
                  {lead.imageCaption && (
                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-2 text-[11px] text-zinc-300">
                      {lead.imageCaption}
                    </div>
                  )}
                </div>

                {/* Excerpt / Summary */}
                <p className="text-zinc-700 text-base leading-relaxed mb-4 font-serif">
                  {lead.summary}
                </p>

                {/* CNN-style Bulleted Key Developments */}
                <div className="bg-zinc-50 border-l-4 border-[#CC0000] p-3 rounded-r mb-4 text-xs sm:text-sm text-zinc-800 space-y-1.5">
                  <div className="font-bold uppercase tracking-wider text-[11px] text-[#CC0000]">
                    KEY DEVELOPMENTS
                  </div>
                  <p className="flex items-start space-x-1.5">
                    <span className="text-red-600 font-bold">•</span>
                    <span>Bipartisan consensus highlights significant shift in federal regulatory landscape.</span>
                  </p>
                  <p className="flex items-start space-x-1.5">
                    <span className="text-red-600 font-bold">•</span>
                    <span>State attorneys general coordinate response across all 50 jurisdictions.</span>
                  </p>
                </div>
              </div>

              {/* Author & Read Story Link */}
              <div className="pt-2 flex items-center justify-between text-xs text-zinc-500 border-t border-zinc-100">
                <span className="font-semibold text-zinc-700">{lead.author}</span>
                <span className="flex items-center space-x-1 text-red-600 font-bold group-hover:underline">
                  <span>Full Story</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </article>
          </div>

          {/* MIDDLE: Top Secondary News Stack */}
          <div className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-zinc-200 lg:pr-6 pb-6 lg:pb-0 space-y-6">
            <div className="border-b-2 border-black pb-1 mb-2">
              <h2 className="text-xs font-black uppercase tracking-wider text-black">
                TOP HEADLINES
              </h2>
            </div>

            {secondary.map((article) => (
              <article
                key={article.id}
                onClick={() => onSelectArticle(article)}
                className="cursor-pointer group pb-5 border-b border-zinc-200 last:border-0 last:pb-0"
              >
                <div className="relative aspect-[16/10] overflow-hidden rounded-xs mb-2.5 bg-zinc-100">
                  <img
                    src={getDisplayImage(article.imageUrl, 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80')}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80';
                    }}
                  />
                  <span className="absolute top-2 left-2 bg-black/85 text-white text-[10px] font-bold px-1.5 py-0.5 uppercase tracking-wider rounded-xs">
                    {article.category}
                  </span>
                </div>

                <h3 className="font-bold text-base sm:text-lg text-[#0C0C0C] font-cnn leading-snug group-hover:text-[#CC0000] transition-colors mb-1.5">
                  {article.title}
                </h3>

                <p className="text-xs text-zinc-600 line-clamp-2 font-serif leading-relaxed mb-2">
                  {article.summary}
                </p>

                <div className="flex items-center justify-between text-[11px] text-zinc-400">
                  <span>{timeAgo(article.publishedAt)}</span>
                  <span className="font-medium text-zinc-600 truncate max-w-[120px]">{article.author}</span>
                </div>
              </article>
            ))}
          </div>

          {/* RIGHT: Live Radar / Fast Briefs */}
          <div className="lg:col-span-3 space-y-4">
            {/* Live Radar Header Box */}
            <div className="bg-[#0C0C0C] text-white p-3.5 rounded-xs flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse-live" />
                <span className="font-black text-xs uppercase tracking-wider">LIVE RADAR</span>
              </div>
              <span className="text-[10px] text-zinc-400 font-mono uppercase">REAL-TIME WIRE</span>
            </div>

            {/* Live Radar Feed List */}
            <div className="divide-y divide-zinc-200">
              {sidebarStories.map((story, idx) => (
                <div
                  key={story.id}
                  onClick={() => onSelectArticle(story)}
                  className="py-3.5 cursor-pointer group hover:bg-zinc-50 px-2 rounded-xs transition"
                >
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-[10px] font-bold text-red-600 uppercase tracking-wider">
                      {story.category}
                    </span>
                    <span className="text-zinc-300">•</span>
                    <span className="text-[10px] text-zinc-400">{timeAgo(story.publishedAt)}</span>
                  </div>

                  <h4 className="font-bold text-sm text-zinc-900 leading-snug group-hover:text-red-600 transition-colors">
                    {story.title}
                  </h4>

                  {idx === 0 && (
                    <div className="mt-2 text-xs text-zinc-600 bg-red-50/60 p-2 rounded border border-red-100 flex items-center space-x-1.5">
                      <Radio className="w-3.5 h-3.5 text-red-600 shrink-0" />
                      <span className="italic font-serif">Developing story. Reporters in the field providing real-time dispatches.</span>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Newsletter / Daily Brief Promo */}
            <div className="bg-zinc-100 p-4 rounded-xs border border-zinc-200 mt-4">
              <span className="text-[11px] font-black uppercase tracking-wider text-red-600 block mb-1">
                US 24 5-MINUTE BRIEF
              </span>
              <h5 className="font-bold text-xs text-black mb-2">
                Get America's top morning headlines delivered directly to your inbox.
              </h5>
              <div className="flex gap-1.5">
                <input
                  type="email"
                  placeholder="Your email address"
                  className="w-full text-xs px-2.5 py-1.5 bg-white border border-zinc-300 rounded focus:outline-none focus:border-red-600"
                />
                <button
                  onClick={() => alert("Thank you! You are subscribed to USA News 24 morning briefs.")}
                  className="bg-black hover:bg-zinc-800 text-white font-bold text-xs px-3 py-1.5 rounded uppercase tracking-wider shrink-0 transition"
                >
                  Join
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
