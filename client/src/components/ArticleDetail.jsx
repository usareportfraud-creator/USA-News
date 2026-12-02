import React, { useState } from 'react';
import { ArrowLeft, Clock, Share2, Bookmark, Check, Copy, Eye, Flame, ExternalLink, Link as LinkIcon } from 'lucide-react';

function getDisplayImage(url) {
  if (!url || typeof url !== 'string' || url.includes('pixel') || url.includes('tracking') || !url.startsWith('http')) {
    return 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=1200&q=80';
  }
  return url;
}

// Converts markdown links [Label](url) and raw URLs (https://...) into active clickable hyperlinks
export function renderFormattedText(text) {
  if (!text || typeof text !== 'string') return text;

  // Regex matches [Link Text](https?://...) OR raw (https?://[^\s]+)
  const tokenRegex = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s<]+[^<.,:;"')\]\s])/g;
  const elements = [];
  let lastIndex = 0;
  let match;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      elements.push(text.substring(lastIndex, match.index));
    }

    if (match[1] && match[2]) {
      // Markdown link [Label](URL)
      elements.push(
        <a
          key={match.index}
          href={match[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#CC0000] underline font-semibold hover:text-[#990000] transition-colors inline-flex items-center space-x-0.5"
        >
          <span>{match[1]}</span>
          <ExternalLink className="w-3 h-3 inline ml-0.5 opacity-80" />
        </a>
      );
    } else if (match[3]) {
      // Raw URL
      elements.push(
        <a
          key={match.index}
          href={match[3]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#CC0000] underline font-semibold hover:text-[#990000] transition-colors break-all inline-flex items-center space-x-0.5"
        >
          <span>{match[3]}</span>
          <ExternalLink className="w-3 h-3 inline ml-0.5 opacity-80" />
        </a>
      );
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    elements.push(text.substring(lastIndex));
  }

  return elements.length > 0 ? elements : text;
}

export default function ArticleDetail({ article, relatedArticles = [], onBack, onSelectArticle }) {
  const [copied, setCopied] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);

  if (!article) return null;

  const handleCopy = () => {
    const shareUrl = window.location.origin + '?article=' + (article.id || article.slug);
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const formattedDate = new Date(article.publishedAt || Date.now()).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short'
  });

  return (
    <article className="min-h-screen bg-white">
      {/* Top Breadcrumb & Back Strip */}
      <div className="border-b border-zinc-200 bg-zinc-50 py-3 px-4 sm:px-8">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center space-x-1.5 text-xs font-bold text-zinc-700 hover:text-red-600 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>BACK TO FRONT PAGE</span>
          </button>

          <div className="flex items-center space-x-3 text-xs text-zinc-500">
            <span className="flex items-center space-x-1">
              <Eye className="w-3.5 h-3.5" />
              <span>{article.views || 0} reads</span>
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8">
        {/* Category & Status */}
        <div className="flex items-center space-x-2.5 mb-3">
          <span className="bg-[#CC0000] text-white text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-xs">
            {article.category || 'US'}
          </span>
          {article.isBreaking && (
            <span className="flex items-center space-x-1 bg-red-100 text-red-800 text-xs font-bold px-2 py-0.5 rounded-full">
              <Flame className="w-3 h-3 text-red-600 fill-red-600" />
              <span>BREAKING NEWS</span>
            </span>
          )}
        </div>

        {/* Headline */}
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#0C0C0C] font-cnn leading-[1.12] mb-4">
          {article.title}
        </h1>

        {/* Lead Excerpt */}
        {article.summary && (
          <p className="text-lg sm:text-xl text-zinc-700 font-serif leading-relaxed mb-6 font-normal">
            {renderFormattedText(article.summary)}
          </p>
        )}

        {/* Author Byline & Social Bar */}
        <div className="flex flex-wrap items-center justify-between border-y border-zinc-200 py-3.5 my-6 gap-4">
          <div>
            <div className="font-bold text-sm text-zinc-900">{article.author || 'US News 24 Staff'}</div>
            <div className="text-xs text-zinc-500 flex items-center space-x-1 mt-0.5">
              <Clock className="w-3 h-3" />
              <span>Published {formattedDate}</span>
            </div>
          </div>

          {/* Social Share Buttons */}
          <div className="flex items-center space-x-2">
            <button
              onClick={handleCopy}
              className="flex items-center space-x-1 text-xs border border-zinc-300 hover:border-black px-2.5 py-1.5 rounded-xs font-semibold text-zinc-700 transition"
              title="Copy Story Link"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Share Link'}</span>
            </button>

            <button
              onClick={() => setBookmarked(!bookmarked)}
              className={`p-1.5 border rounded-xs transition ${
                bookmarked ? 'bg-red-50 border-red-500 text-red-600' : 'border-zinc-300 text-zinc-600 hover:text-black'
              }`}
              title="Save Article"
            >
              <Bookmark className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Editorial Hero Image */}
        {article.imageUrl && (
          <figure className="mb-8">
            <div className="relative aspect-[16/9] overflow-hidden rounded-xs bg-zinc-100 shadow-sm">
              <img
                src={getDisplayImage(article.imageUrl)}
                alt={article.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=1200&q=80';
                }}
              />
            </div>
            {article.imageCaption && (
              <figcaption className="text-xs text-zinc-500 mt-2 italic font-serif flex items-center justify-between">
                <span>{article.imageCaption}</span>
                <span className="text-zinc-400 font-sans text-[10px]">Photo: News Wire / AP</span>
              </figcaption>
            )}
          </figure>
        )}

        {/* Main Content & Sidebar Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Article Body */}
          <div className="lg:col-span-8 font-serif text-lg leading-relaxed text-zinc-800 space-y-5">
            {article.content ? (
              article.content.split('\n\n').map((paragraph, idx) => (
                <p key={idx} className={idx === 0 ? "first-letter:float-left first-letter:text-5xl first-letter:pr-3 first-letter:font-black first-letter:text-[#CC0000]" : ""}>
                  {renderFormattedText(paragraph)}
                </p>
              ))
            ) : (
              <p>{renderFormattedText(article.summary)}</p>
            )}

            {article.sourceUrl && (
              <div className="mt-8 pt-4 border-t border-zinc-200 text-xs text-zinc-600 font-sans flex items-center space-x-2">
                <span className="font-bold uppercase tracking-wider text-zinc-400">Source Dispatch:</span>
                <a
                  href={article.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1 text-[#CC0000] hover:text-[#990000] font-bold underline transition-colors"
                >
                  <span>{article.sourceUrl.replace(/^https?:\/\/(www\.)?/, '').split('/')[0] || 'View Original Source Coverage'}</span>
                  <ExternalLink className="w-3.5 h-3.5 ml-0.5 inline" />
                </a>
              </div>
            )}
          </div>

          {/* Sidebar / More Stories */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="border-t-2 border-black pt-2">
              <h3 className="font-black text-xs uppercase tracking-wider text-black mb-4">
                MORE IN {article.category || 'US NEWS'}
              </h3>
            </div>

            <div className="space-y-4 divide-y divide-zinc-200">
              {relatedArticles
                .filter(a => a.id !== article.id)
                .slice(0, 4)
                .map(rel => (
                  <div
                    key={rel.id}
                    onClick={() => onSelectArticle(rel)}
                    className="pt-3.5 first:pt-0 cursor-pointer group"
                  >
                    <div className="text-[10px] font-bold text-red-600 uppercase mb-1">
                      {rel.category}
                    </div>
                    <h4 className="font-bold text-sm text-zinc-900 group-hover:text-red-600 leading-snug">
                      {rel.title}
                    </h4>
                  </div>
                ))}
            </div>

            {/* CNN-style Newsletter Card */}
            <div className="bg-zinc-100 p-4 rounded-xs border border-zinc-200 text-xs">
              <h4 className="font-bold uppercase text-black mb-1">THE LEAD WITH USA NEWS 24</h4>
              <p className="text-zinc-600 mb-3">
                Comprehensive reporting straight from Washington, Wall Street, and beyond.
              </p>
              <button
                onClick={() => alert("Subscribed!")}
                className="w-full bg-[#CC0000] hover:bg-[#990000] text-white font-bold py-1.5 rounded-xs uppercase tracking-wider transition"
              >
                Get Daily Alerts
              </button>
            </div>
          </aside>
        </div>
      </div>
    </article>
  );
}
