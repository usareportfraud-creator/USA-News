import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import BreakingBanner from './components/BreakingBanner';
import MarketTicker from './components/MarketTicker';
import HeroSection from './components/HeroSection';
import CategorySection from './components/CategorySection';
import ArticleDetail from './components/ArticleDetail';
import AdminPanel from './components/AdminPanel';
import AdminLoginPage from './components/AdminLoginPage';
import Footer from './components/Footer';
import { fetchArticles, fetchTicker, subscribeToLiveUpdates } from './api';
import { Radio } from 'lucide-react';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=1200&q=80';

function getDisplayImage(url) {
  if (!url || typeof url !== 'string' || url.includes('pixel') || url.includes('tracking') || !url.startsWith('http')) {
    return FALLBACK_IMAGE;
  }
  return url;
}

export default function App() {
  const [currentRoute, setCurrentRoute] = useState(window.location.pathname);
  const [articles, setArticles] = useState([]);
  const [ticker, setTicker] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedArticle, setSelectedArticle] = useState(null);

  // Admin authentication state saved in sessionStorage
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => {
    return Boolean(sessionStorage.getItem('usa_news_admin_token'));
  });

  // Real-time live status & toast
  const [liveConnected, setLiveConnected] = useState(false);
  const [liveToast, setLiveToast] = useState(null);

  const loadData = useCallback(async () => {
    try {
      const [artRes, tickRes] = await Promise.all([
        fetchArticles({ limit: 80 }),
        fetchTicker()
      ]);
      if (artRes.articles) setArticles(artRes.articles);
      if (tickRes.ticker) setTicker(tickRes.ticker);
    } catch (err) {
      console.error('Failed to load initial data:', err);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Listen to browser Back/Forward buttons and deep link sync
  useEffect(() => {
    const handlePopState = () => {
      setCurrentRoute(window.location.pathname);
      const params = new URLSearchParams(window.location.search);
      const artId = params.get('article');
      if (artId && articles.length > 0) {
        const found = articles.find(a => a.id === artId || a.slug === artId);
        if (found) setSelectedArticle(found);
      } else if (!artId) {
        setSelectedArticle(null);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [articles]);

  // Check URL search params for deep-linked article on initial load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const artId = params.get('article');
    if (artId && articles.length > 0) {
      const found = articles.find(a => a.id === artId || a.slug === artId);
      if (found) setSelectedArticle(found);
    }
  }, [articles]);

  // Connect to live SSE Stream for instant auto updates + auto polling every 45s
  useEffect(() => {
    // 1. Continuous auto-refresh timer every 30 seconds
    const autoRefreshTimer = setInterval(() => {
      loadData();
    }, 30000);

    // 2. Real-time instant SSE stream listener
    const unsubscribe = subscribeToLiveUpdates((eventType, data) => {
      setLiveConnected(true);

      if (eventType === 'articles_updated' || eventType === 'article_created' || eventType === 'article_updated' || eventType === 'article_deleted') {
        loadData();
        setLiveToast({
          title: 'Live News Feed Updated',
          message: 'Fresh stories or editorial modifications have been broadcast.'
        });
        setTimeout(() => setLiveToast(null), 4500);
      }

      if (eventType === 'ticker_updated' && data.ticker) {
        setTicker(data.ticker);
        setLiveToast({
          title: 'Breaking News Alert Updated',
          message: data.ticker
        });
        setTimeout(() => setLiveToast(null), 4500);
      }
    });

    setLiveConnected(true);
    return () => {
      clearInterval(autoRefreshTimer);
      unsubscribe();
    };
  }, [loadData]);

  const navigateTo = (path) => {
    const targetPath = path === '/'
      ? (window.location.pathname.replace(/\/admin\/?$/, '') || '/')
      : path;
    if (path === '/' && window.location.hash) {
      window.history.pushState({}, '', targetPath);
    } else if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setCurrentRoute(targetPath);
    setSelectedArticle(null);
    loadData();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategory = (cat) => {
    setActiveCategory(cat);
    setSelectedArticle(null);
    window.history.pushState({}, '', window.location.pathname);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectArticle = (article) => {
    setSelectedArticle(article);
    window.history.pushState({}, '', `?article=${article.id}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToFront = () => {
    setSelectedArticle(null);
    window.history.pushState({}, '', window.location.pathname);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // -------------------------------------------------------------
  // DEDICATED ADMIN PANEL PAGE ROUTE (/admin)
  // -------------------------------------------------------------
  const isAdminRoute =
    currentRoute.endsWith('/admin') ||
    currentRoute.endsWith('/admin/') ||
    window.location.hash === '#/admin';

  if (isAdminRoute) {
    if (!isAdminAuthenticated) {
      return (
        <AdminLoginPage
          onLoginSuccess={() => setIsAdminAuthenticated(true)}
          onBackToSite={() => navigateTo('/')}
        />
      );
    }

    return (
      <AdminPanel
        onExitAdmin={() => navigateTo('/')}
        onLogout={() => {
          sessionStorage.removeItem('usa_news_admin_token');
          setIsAdminAuthenticated(false);
        }}
        liveConnected={liveConnected}
      />
    );
  }

  // -------------------------------------------------------------
  // PUBLIC NEWS WEBSITE ROUTE (/)
  // -------------------------------------------------------------
  const filteredArticles = articles.filter((a) => {
    const matchesCat = activeCategory === 'All' || a.category === activeCategory;
    const matchesSearch =
      !searchQuery ||
      a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const politicsArticles = articles.filter(a => a.category === 'Politics');
  const businessArticles = articles.filter(a => a.category === 'Business');
  const techArticles = articles.filter(a => a.category === 'Tech');
  const entertainmentArticles = articles.filter(a => a.category === 'Entertainment');
  const usArticles = articles.filter(a => a.category === 'US');
  const sportsArticles = articles.filter(a => a.category === 'Sports');

  return (
    <div className="min-h-screen bg-white text-zinc-900 flex flex-col font-sans">
      {/* Real-time Live Toast Alert */}
      {liveToast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#0C0C0C] text-white p-3.5 rounded shadow-2xl border-l-4 border-red-600 max-w-sm flex items-start space-x-3 animate-bounce">
          <Radio className="w-5 h-5 text-red-500 shrink-0 mt-0.5 animate-pulse" />
          <div className="text-xs">
            <div className="font-bold uppercase tracking-wider text-red-400">{liveToast.title}</div>
            <div className="text-zinc-300 mt-0.5 line-clamp-2">{liveToast.message}</div>
          </div>
        </div>
      )}

      {/* Main Header */}
      <Header
        activeCategory={activeCategory}
        onSelectCategory={handleSelectCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        liveConnected={liveConnected}
      />

      {/* Breaking News Marquee Banner */}
      <BreakingBanner
        tickerText={ticker}
        onRefresh={loadData}
      />

      {/* Financial Market Index Ticker */}
      <MarketTicker />

      {/* Content Area */}
      <div className="flex-1">
        {selectedArticle ? (
          <ArticleDetail
            article={selectedArticle}
            relatedArticles={articles.filter(a => a.category === selectedArticle.category)}
            onBack={handleBackToFront}
            onSelectArticle={handleSelectArticle}
          />
        ) : (
          <div>
            {/* If user is filtering or searching, show filtered grid */}
            {activeCategory !== 'All' || searchQuery ? (
              <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8">
                <div className="border-b-2 border-black pb-2 mb-6 flex items-center justify-between">
                  <h1 className="text-2xl font-black text-black font-cnn uppercase tracking-tight">
                    {searchQuery ? `SEARCH RESULTS FOR "${searchQuery}"` : `${activeCategory} NEWS`}
                  </h1>
                  <span className="text-xs font-bold text-zinc-500">
                    {filteredArticles.length} stories found
                  </span>
                </div>

                {filteredArticles.length === 0 ? (
                  <div className="py-16 text-center text-zinc-500">
                    <p className="text-base font-semibold">No stories found matching your criteria.</p>
                    <button
                      onClick={() => { setActiveCategory('All'); setSearchQuery(''); }}
                      className="mt-3 text-xs font-bold text-red-600 hover:underline uppercase"
                    >
                      Clear Filters & Return Home
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredArticles.map((art) => (
                      <article
                        key={art.id}
                        onClick={() => handleSelectArticle(art)}
                        className="cursor-pointer group flex flex-col justify-between border-b sm:border-b-0 pb-6 sm:pb-0"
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
                                e.currentTarget.src = FALLBACK_IMAGE;
                              }}
                            />
                            <span className="absolute top-2 left-2 bg-black/80 text-white text-[10px] font-bold px-1.5 py-0.5 uppercase tracking-wider rounded-xs">
                              {art.category}
                            </span>
                          </div>

                          <h2 className="font-bold text-lg text-black font-cnn leading-snug group-hover:text-[#CC0000] transition mb-2">
                            {art.title}
                          </h2>

                          <p className="text-xs text-zinc-600 line-clamp-3 font-serif leading-relaxed mb-3">
                            {art.summary}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-zinc-100 text-[11px] text-zinc-400 flex items-center justify-between">
                          <span>{new Date(art.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                          <span className="font-medium text-zinc-700">{art.author}</span>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              /* CNN Homepage Layout */
              <div>
                {/* Hero 3-Tier Grid */}
                <HeroSection
                  articles={articles}
                  onSelectArticle={handleSelectArticle}
                />

                {/* Politics Category Showcase */}
                {politicsArticles.length > 0 && (
                  <CategorySection
                    title="Politics & Capitol Hill"
                    articles={politicsArticles}
                    onSelectArticle={handleSelectArticle}
                    onSeeMore={() => handleSelectCategory('Politics')}
                  />
                )}

                {/* Business & Wall Street Showcase */}
                {businessArticles.length > 0 && (
                  <CategorySection
                    title="Business & Economy"
                    articles={businessArticles}
                    onSelectArticle={handleSelectArticle}
                    onSeeMore={() => handleSelectCategory('Business')}
                  />
                )}

                {/* Tech & AI Showcase */}
                {techArticles.length > 0 && (
                  <CategorySection
                    title="Technology & Innovation"
                    articles={techArticles}
                    onSelectArticle={handleSelectArticle}
                    onSeeMore={() => handleSelectCategory('Tech')}
                  />
                )}

                {/* US National Focus */}
                {usArticles.length > 0 && (
                  <CategorySection
                    title="US National Dispatch"
                    articles={usArticles}
                    onSelectArticle={handleSelectArticle}
                    onSeeMore={() => handleSelectCategory('US')}
                  />
                )}

                {/* Sports & Entertainment */}
                {sportsArticles.length > 0 && (
                  <CategorySection
                    title="Sports & Athletics"
                    articles={sportsArticles}
                    onSelectArticle={handleSelectArticle}
                    onSeeMore={() => handleSelectCategory('Sports')}
                  />
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* CNN Deep Footer */}
      <Footer
        onSelectCategory={handleSelectCategory}
      />
    </div>
  );
}
