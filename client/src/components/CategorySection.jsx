import React from 'react';
import { ArrowRight, Clock } from 'lucide-react';

function timeAgo(dateString) {
  if (!dateString) return 'Recent';
  const diff = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000);
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function getDisplayImage(url) {
  if (!url || typeof url !== 'string' || url.includes('pixel') || url.includes('tracking') || !url.startsWith('http')) {
    return 'https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?auto=format&fit=crop&w=1200&q=80';
  }
  return url;
}

export default function CategorySection({ title, articles, onSelectArticle, onSeeMore }) {
  if (!articles || articles.length === 0) return null;

  return (
    <section className="mb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Section Header */}
        <div className="flex items-center justify-between border-b-2 border-black pb-2 mb-6">
          <div className="flex items-center space-x-3">
            <span className="w-3 h-3 bg-[#CC0000]" />
            <h2 className="text-xl sm:text-2xl font-black text-black font-cnn uppercase tracking-tight">
              {title}
            </h2>
          </div>
          {onSeeMore && (
            <button
              onClick={onSeeMore}
              className="flex items-center space-x-1 text-xs font-bold text-red-600 hover:text-black uppercase tracking-wider transition"
            >
              <span>See More {title}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* 4-Card Responsive Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {articles.slice(0, 4).map((art) => (
            <article
              key={art.id}
              onClick={() => onSelectArticle(art)}
              className="cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[16/10] overflow-hidden rounded-xs mb-3 bg-zinc-100">
                  <img
                    src={getDisplayImage(art.imageUrl)}
                    alt={art.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = 'https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?auto=format&fit=crop&w=1200&q=80';
                    }}
                  />
                  {art.isBreaking && (
                    <span className="absolute top-2 left-2 bg-red-600 text-white text-[10px] font-black px-1.5 py-0.5 uppercase tracking-wider rounded-xs">
                      BREAKING
                    </span>
                  )}
                </div>

                <h3 className="font-bold text-base text-[#0C0C0C] font-cnn leading-snug group-hover:text-[#CC0000] transition-colors mb-2">
                  {art.title}
                </h3>

                <p className="text-xs text-zinc-600 line-clamp-3 font-serif leading-relaxed mb-3">
                  {art.summary}
                </p>
              </div>

              <div className="pt-2 border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-400">
                <span className="flex items-center space-x-1">
                  <Clock className="w-3 h-3" />
                  <span>{timeAgo(art.publishedAt)}</span>
                </span>
                <span className="font-medium text-zinc-700 truncate max-w-[120px]">{art.author}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
