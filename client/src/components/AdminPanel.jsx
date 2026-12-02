import React, { useState, useEffect } from 'react';
import {
  Shield,
  Plus,
  RefreshCw,
  Edit3,
  Trash2,
  Flame,
  Star,
  Eye,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Settings,
  Radio,
  FileText,
  Search,
  X,
  Sparkles,
  Save,
  LogOut,
  Link as LinkIcon
} from 'lucide-react';
import {
  fetchArticles,
  createArticle,
  updateArticle,
  deleteArticle,
  fetchTicker,
  updateTicker,
  fetchStats,
  fetchSettings,
  updateSettings,
  syncRssNow,
  isGitHubPages,
  getGitHubToken,
  setGitHubToken
} from '../api';

const CATEGORIES = ['US', 'Politics', 'Business', 'Tech', 'Entertainment', 'Sports', 'Opinion', 'Health'];

const SAMPLE_IMAGES = [
  { label: 'Supreme Court', url: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80' },
  { label: 'Wall Street / Finance', url: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=80' },
  { label: 'Capitol Hill', url: 'https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?auto=format&fit=crop&w=1200&q=80' },
  { label: 'Space / Tech', url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80' },
  { label: 'Clean Energy', url: 'https://images.unsplash.com/photo-1466611653911-95081537e5b7?auto=format&fit=crop&w=1200&q=80' }
];

export default function AdminPanel({ onExitAdmin, onLogout, liveConnected }) {
  const [activeTab, setActiveTab] = useState('articles'); // 'articles' | 'auto-sync' | 'settings'
  const [articles, setArticles] = useState([]);
  const [stats, setStats] = useState(null);
  const [tickerText, setTickerText] = useState('');
  const [editingTicker, setEditingTicker] = useState('');
  const [tickerSaved, setTickerSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');
  const [searchFilter, setSearchFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Article Modal Form State
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingArticleId, setEditingArticleId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    summary: '',
    content: '',
    category: 'US',
    author: 'US News 24 Staff',
    sourceUrl: '',
    imageUrl: '',
    imageCaption: '',
    isBreaking: false,
    isFeatured: false
  });
  const [formSaving, setFormSaving] = useState(false);

  // Settings State
  const [siteSettings, setSiteSettings] = useState({
    siteName: 'USA NEWS 24',
    tagline: 'Live Breaking News & In-Depth American Reporting',
    autoSyncEnabled: true,
    syncIntervalMinutes: 5,
    adminPasscode: ''
  });
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [ghTokenInput, setGhTokenInput] = useState(() => getGitHubToken());

  const loadData = async () => {
    try {
      setLoading(true);
      const [artRes, tickRes, statRes, setRes] = await Promise.all([
        fetchArticles({ limit: 100 }),
        fetchTicker(),
        fetchStats(),
        fetchSettings()
      ]);

      if (artRes.articles) setArticles(artRes.articles);
      if (tickRes.ticker) {
        setTickerText(tickRes.ticker);
        setEditingTicker(tickRes.ticker);
      }
      if (statRes.stats) setStats(statRes.stats);
      if (setRes.settings) setSiteSettings(setRes.settings);
    } catch (err) {
      console.error('Error loading admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveTicker = async (e) => {
    e.preventDefault();
    try {
      await updateTicker(editingTicker);
      setTickerText(editingTicker);
      setTickerSaved(true);
      setTimeout(() => setTickerSaved(false), 2500);
    } catch (err) {
      alert('Error updating ticker: ' + err.message);
    }
  };

  const handleTriggerSync = async () => {
    try {
      setSyncing(true);
      setSyncMessage('Contacting US wire feeds (CNN, NPR, etc.)...');
      const res = await syncRssNow();
      if (res.success) {
        setSyncMessage(`Sync complete! Added ${res.result.added} new stories.`);
        await loadData();
      } else {
        setSyncMessage('Sync failed: ' + (res.message || 'Unknown error'));
      }
    } catch (err) {
      setSyncMessage('Sync failed: ' + err.message);
    } finally {
      setSyncing(false);
      setTimeout(() => setSyncMessage(''), 5000);
    }
  };

  const handleOpenCreateModal = () => {
    setEditingArticleId(null);
    setFormData({
      title: '',
      summary: '',
      content: '',
      category: 'US',
      author: 'US News 24 Staff',
      sourceUrl: '',
      imageUrl: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80',
      imageCaption: '',
      isBreaking: false,
      isFeatured: false
    });
    setIsEditorOpen(true);
  };

  const handleOpenEditModal = (article) => {
    setEditingArticleId(article.id);
    setFormData({
      title: article.title || '',
      summary: article.summary || '',
      content: article.content || '',
      category: article.category || 'US',
      author: article.author || 'US News 24 Staff',
      sourceUrl: article.sourceUrl || '',
      imageUrl: article.imageUrl || '',
      imageCaption: article.imageCaption || '',
      isBreaking: Boolean(article.isBreaking),
      isFeatured: Boolean(article.isFeatured)
    });
    setIsEditorOpen(true);
  };

  const handleInsertLink = () => {
    const rawUrl = window.prompt('Enter target URL (e.g. https://www.reuters.com):', 'https://');
    if (!rawUrl || rawUrl.trim() === '' || rawUrl.trim() === 'https://') return;
    const cleanUrl = rawUrl.trim();
    const rawText = window.prompt('Enter clickable text for this link (leave empty to show the URL):', '');
    const linkText = (rawText && rawText.trim()) ? rawText.trim() : cleanUrl;
    const markdownFormatted = `[${linkText}](${cleanUrl})`;

    setFormData(prev => ({
      ...prev,
      content: prev.content ? `${prev.content}\n\n${markdownFormatted}` : markdownFormatted
    }));
  };

  const handleSaveArticle = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      alert('Please enter a headline title');
      return;
    }

    try {
      setFormSaving(true);
      const payload = {
        ...formData,
        imageUrl: (formData.imageUrl && formData.imageUrl.trim())
          ? formData.imageUrl.trim()
          : 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=1200&q=80'
      };

      if (editingArticleId) {
        await updateArticle(editingArticleId, payload);
      } else {
        await createArticle(payload);
      }
      setIsEditorOpen(false);
      await loadData();
    } catch (err) {
      alert('Error saving article: ' + err.message);
    } finally {
      setFormSaving(false);
    }
  };

  const handleDeleteArticle = async (id, title) => {
    if (window.confirm(`Are you sure you want to delete this story?\n\n"${title}"`)) {
      try {
        await deleteArticle(id);
        await loadData();
      } catch (err) {
        alert('Error deleting article: ' + err.message);
      }
    }
  };

  const handleToggleBreaking = async (article) => {
    try {
      await updateArticle(article.id, { isBreaking: !article.isBreaking });
      await loadData();
    } catch (err) {
      alert('Error toggling breaking: ' + err.message);
    }
  };

  const handleToggleFeatured = async (article) => {
    try {
      await updateArticle(article.id, { isFeatured: !article.isFeatured });
      await loadData();
    } catch (err) {
      alert('Error setting hero: ' + err.message);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await updateSettings(siteSettings);
      setSettingsSaved(true);
      setTimeout(() => setSettingsSaved(false), 2500);
    } catch (err) {
      alert('Error saving settings: ' + err.message);
    }
  };

  // Filtered articles
  const filteredArticles = articles.filter((a) => {
    const matchesCat = categoryFilter === 'All' || a.category === categoryFilter;
    const matchesSearch =
      !searchFilter ||
      a.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
      a.author.toLowerCase().includes(searchFilter.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-zinc-100 text-zinc-900">
      {/* Top Admin Header Bar */}
      <header className="bg-[#0C0C0C] text-white border-b border-zinc-800 sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-[#CC0000] text-white font-black text-sm flex items-center justify-center rounded-xs shadow">
              US
            </div>
            <div>
              <h1 className="font-black text-sm sm:text-base tracking-tight font-cnn flex items-center space-x-2">
                <span>USA NEWS 24</span>
                <span className="text-red-500 text-xs font-mono">EDITORIAL ADMIN</span>
              </h1>
              <p className="text-[10px] text-zinc-400">Content Management & Real-Time Broadcast Control</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden sm:flex items-center space-x-1.5 px-2.5 py-1 rounded bg-zinc-900 border border-zinc-700 text-xs text-zinc-300">
              <span className={`w-2 h-2 rounded-full ${liveConnected ? 'bg-emerald-500 animate-pulse-live' : 'bg-amber-500'}`} />
              <span>{liveConnected ? 'Real-Time Sync Active' : 'Connecting Engine...'}</span>
            </div>

            <button
              onClick={onExitAdmin}
              className="flex items-center space-x-1.5 bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold px-3 py-1.5 rounded transition"
            >
              <span>View Public Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>

            {onLogout && (
              <button
                onClick={onLogout}
                className="flex items-center space-x-1.5 bg-red-950/70 hover:bg-red-900 border border-red-800/60 text-red-200 text-xs font-bold px-3 py-1.5 rounded transition"
                title="Sign out of editorial session"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-6">

        {/* 1. Live Breaking News Alert Controller */}
        <section className="bg-white p-4 sm:p-5 rounded-xs border border-zinc-200 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <Flame className="w-4 h-4 text-red-600 fill-red-600" />
              <h2 className="font-black text-xs uppercase tracking-wider text-black">
                LIVE BREAKING NEWS TICKER BANNER
              </h2>
            </div>
            <span className="text-[11px] text-zinc-500">
              Instantly appears across the top red alert bar for all readers
            </span>
          </div>

          <form onSubmit={handleSaveTicker} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={editingTicker}
              onChange={(e) => setEditingTicker(e.target.value)}
              placeholder="Enter urgent breaking headline (e.g. BREAKING NEWS: Supreme Court issues ruling...)"
              className="flex-1 bg-zinc-50 border border-zinc-300 rounded px-3 py-2 text-sm font-semibold focus:outline-none focus:border-red-600"
            />
            <button
              type="submit"
              className="bg-[#CC0000] hover:bg-[#990000] text-white font-bold text-xs uppercase tracking-wider px-5 py-2 rounded flex items-center justify-center space-x-1.5 shrink-0 transition"
            >
              <Radio className="w-3.5 h-3.5 animate-pulse" />
              <span>Broadcast Alert</span>
            </button>
          </form>

          {tickerSaved && (
            <div className="mt-2 flex items-center space-x-1 text-xs text-emerald-600 font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Breaking banner updated and broadcasted to all active readers!</span>
            </div>
          )}
        </section>

        {/* 2. Key Metrics & Automated Wire Controller */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xs border border-zinc-200 shadow-xs">
            <div className="text-zinc-500 text-xs font-bold uppercase tracking-wider mb-1">
              Total Published Stories
            </div>
            <div className="text-2xl font-black text-black">
              {stats ? stats.totalArticles : articles.length}
            </div>
            <div className="text-[11px] text-zinc-400 mt-1">Across all categories</div>
          </div>

          <div className="bg-white p-4 rounded-xs border border-zinc-200 shadow-xs">
            <div className="text-zinc-500 text-xs font-bold uppercase tracking-wider mb-1">
              Total Reader Views
            </div>
            <div className="text-2xl font-black text-emerald-600">
              {stats ? stats.totalViews.toLocaleString() : '18,450'}
            </div>
            <div className="text-[11px] text-zinc-400 mt-1">Real-time engagement counter</div>
          </div>

          <div className="bg-white p-4 rounded-xs border border-zinc-200 shadow-xs">
            <div className="text-zinc-500 text-xs font-bold uppercase tracking-wider mb-1">
              Breaking Stories
            </div>
            <div className="text-2xl font-black text-red-600">
              {articles.filter(a => a.isBreaking).length}
            </div>
            <div className="text-[11px] text-zinc-400 mt-1">Highlighted with alert badge</div>
          </div>

          <div className="bg-white p-4 rounded-xs border border-zinc-200 shadow-xs flex flex-col justify-between">
            <div>
              <div className="text-zinc-500 text-xs font-bold uppercase tracking-wider mb-1 flex items-center justify-between">
                <span>Automatic Updates</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
              </div>
              <div className="text-xs font-bold text-zinc-800">
                {siteSettings.autoSyncEnabled ? `Auto-sync: Every ${siteSettings.syncIntervalMinutes}m` : 'Auto-sync: Paused'}
              </div>
            </div>
            <button
              onClick={handleTriggerSync}
              disabled={syncing}
              className="mt-2 w-full bg-black hover:bg-zinc-800 text-white font-bold text-xs py-1.5 px-2 rounded flex items-center justify-center space-x-1.5 transition disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? 'Fetching US News...' : '⚡ Fetch Latest News Now'}</span>
            </button>
          </div>
        </div>

        {syncMessage && (
          <div className="bg-blue-50 border border-blue-200 text-blue-800 px-4 py-2.5 rounded text-xs font-semibold flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span>{syncMessage}</span>
          </div>
        )}

        {/* 3. Navigation Tabs */}
        <div className="flex border-b border-zinc-200 space-x-4">
          <button
            onClick={() => setActiveTab('articles')}
            className={`pb-2.5 px-3 text-xs sm:text-sm font-bold flex items-center space-x-1.5 transition border-b-2 ${
              activeTab === 'articles'
                ? 'border-[#CC0000] text-[#CC0000]'
                : 'border-transparent text-zinc-500 hover:text-black'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Articles Management ({articles.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('auto-sync')}
            className={`pb-2.5 px-3 text-xs sm:text-sm font-bold flex items-center space-x-1.5 transition border-b-2 ${
              activeTab === 'auto-sync'
                ? 'border-[#CC0000] text-[#CC0000]'
                : 'border-transparent text-zinc-500 hover:text-black'
            }`}
          >
            <Radio className="w-4 h-4" />
            <span>Automatic Wire Feeds</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`pb-2.5 px-3 text-xs sm:text-sm font-bold flex items-center space-x-1.5 transition border-b-2 ${
              activeTab === 'settings'
                ? 'border-[#CC0000] text-[#CC0000]'
                : 'border-transparent text-zinc-500 hover:text-black'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Site & Access Settings</span>
          </button>
        </div>

        {/* TAB 1: ARTICLES MANAGEMENT */}
        {activeTab === 'articles' && (
          <div className="space-y-4">
            {/* Filter & Action Toolbar */}
            <div className="bg-white p-4 rounded-xs border border-zinc-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Filter articles..."
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    className="pl-9 pr-3 py-1.5 text-xs bg-zinc-50 border border-zinc-300 rounded focus:outline-none focus:border-red-600 w-56"
                  />
                </div>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="py-1.5 px-2.5 text-xs bg-zinc-50 border border-zinc-300 rounded focus:outline-none focus:border-red-600 font-semibold"
                >
                  <option value="All">All Categories</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <button
                onClick={handleOpenCreateModal}
                className="bg-[#CC0000] hover:bg-[#990000] text-white font-bold text-xs uppercase tracking-wider px-4 py-2 rounded flex items-center space-x-1.5 transition shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Write New Article</span>
              </button>
            </div>

            {/* Articles Table / List */}
            <div className="bg-white rounded-xs border border-zinc-200 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 font-bold uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Story</th>
                      <th className="py-3 px-3">Category</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3">Views</th>
                      <th className="py-3 px-3">Published</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 font-sans">
                    {filteredArticles.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center py-8 text-zinc-400">
                          No articles found matching filters.
                        </td>
                      </tr>
                    ) : (
                      filteredArticles.map((art) => (
                        <tr key={art.id} className="hover:bg-zinc-50/80 transition">
                          <td className="py-3 px-4 max-w-md">
                            <div className="flex items-start space-x-3">
                              {art.imageUrl ? (
                                <img
                                  src={art.imageUrl}
                                  alt=""
                                  className="w-14 h-10 object-cover rounded shrink-0 bg-zinc-200"
                                  onError={(e) => {
                                    e.currentTarget.onerror = null;
                                    e.currentTarget.src = 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=1200&q=80';
                                  }}
                                />
                              ) : (
                                <div className="w-14 h-10 bg-zinc-200 rounded shrink-0" />
                              )}
                              <div>
                                <div className="font-bold text-zinc-900 text-xs sm:text-sm leading-snug line-clamp-2">
                                  {art.title}
                                </div>
                                <div className="text-[11px] text-zinc-400 mt-0.5">
                                  By {art.author} • {art.source === 'rss' ? 'Wire Ingest' : 'Editorial'}
                                </div>
                              </div>
                            </div>
                          </td>

                          <td className="py-3 px-3 whitespace-nowrap">
                            <span className="bg-zinc-100 text-zinc-700 font-bold px-2 py-0.5 rounded text-[10px] uppercase">
                              {art.category}
                            </span>
                          </td>

                          <td className="py-3 px-3 whitespace-nowrap space-x-1">
                            {art.isFeatured && (
                              <span className="bg-amber-100 text-amber-800 font-black px-1.5 py-0.5 rounded text-[10px] uppercase">
                                ★ HERO LEAD
                              </span>
                            )}
                            {art.isBreaking && (
                              <span className="bg-red-100 text-red-800 font-black px-1.5 py-0.5 rounded text-[10px] uppercase">
                                BREAKING
                              </span>
                            )}
                            {!art.isFeatured && !art.isBreaking && (
                              <span className="text-zinc-400 text-[11px]">Standard</span>
                            )}
                          </td>

                          <td className="py-3 px-3 whitespace-nowrap font-mono text-zinc-600">
                            {art.views || 0}
                          </td>

                          <td className="py-3 px-3 whitespace-nowrap text-zinc-500">
                            {new Date(art.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </td>

                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end space-x-1.5">
                              {/* Hero Toggle */}
                              <button
                                onClick={() => handleToggleFeatured(art)}
                                className={`p-1.5 rounded transition ${
                                  art.isFeatured ? 'bg-amber-100 text-amber-600' : 'text-zinc-400 hover:text-amber-500 hover:bg-amber-50'
                                }`}
                                title={art.isFeatured ? 'Unset Homepage Hero Lead' : 'Set as Homepage Main Hero Story'}
                              >
                                <Star className="w-3.5 h-3.5 fill-current" />
                              </button>

                              {/* Breaking Toggle */}
                              <button
                                onClick={() => handleToggleBreaking(art)}
                                className={`p-1.5 rounded transition ${
                                  art.isBreaking ? 'bg-red-100 text-red-600' : 'text-zinc-400 hover:text-red-500 hover:bg-red-50'
                                }`}
                                title={art.isBreaking ? 'Remove Breaking status' : 'Flag as Breaking News'}
                              >
                                <Flame className="w-3.5 h-3.5 fill-current" />
                              </button>

                              {/* Edit */}
                              <button
                                onClick={() => handleOpenEditModal(art)}
                                className="p-1.5 text-zinc-600 hover:text-black hover:bg-zinc-100 rounded transition"
                                title="Edit Story"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>

                              {/* Delete */}
                              <button
                                onClick={() => handleDeleteArticle(art.id, art.title)}
                                className="p-1.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded transition"
                                title="Delete Story"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: AUTOMATIC WIRE FEEDS */}
        {activeTab === 'auto-sync' && (
          <div className="bg-white p-6 rounded-xs border border-zinc-200 space-y-6">
            <div>
              <h3 className="font-black text-base text-black uppercase font-cnn">
                AUTOMATED US NEWS INGESTION ENGINE
              </h3>
              <p className="text-xs text-zinc-600 mt-1">
                The engine automatically polls live USA news feeds (NPR, CNN Top Stories, Reuters wire) in the background and updates the database with fresh breaking articles.
              </p>
            </div>

            <div className="bg-zinc-50 p-4 rounded border border-zinc-200 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="autoSyncCheck"
                  checked={siteSettings.autoSyncEnabled}
                  onChange={(e) => setSiteSettings({ ...siteSettings, autoSyncEnabled: e.target.checked })}
                  className="w-4 h-4 text-red-600 rounded"
                />
                <label htmlFor="autoSyncCheck" className="text-sm font-bold text-zinc-900 cursor-pointer">
                  Enable Automatic Background Updates
                </label>
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-xs font-semibold text-zinc-600">Update Frequency:</span>
                <select
                  value={siteSettings.syncIntervalMinutes}
                  onChange={(e) => setSiteSettings({ ...siteSettings, syncIntervalMinutes: Number(e.target.value) })}
                  className="text-xs font-bold bg-white border border-zinc-300 rounded py-1 px-2 focus:outline-none focus:border-red-600"
                >
                  <option value={1}>Every 1 Minute (Rapid)</option>
                  <option value={5}>Every 5 Minutes (Recommended)</option>
                  <option value={15}>Every 15 Minutes</option>
                  <option value={30}>Every 30 Minutes</option>
                </select>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-bold text-xs uppercase text-zinc-700 tracking-wider">
                Configured Wire Feed Sources
              </h4>
              <div className="space-y-2">
                {[
                  { name: 'NPR US National News', url: 'https://feeds.npr.org/1001/rss.xml', cat: 'US' },
                  { name: 'CNN Top Stories', url: 'http://rss.cnn.com/rss/cnn_topstories.rss', cat: 'US' },
                  { name: 'NPR Politics & White House', url: 'https://feeds.npr.org/1014/rss.xml', cat: 'Politics' },
                  { name: 'NPR Business & Economy', url: 'https://feeds.npr.org/1006/rss.xml', cat: 'Business' },
                  { name: 'NPR Tech & AI', url: 'https://feeds.npr.org/1019/rss.xml', cat: 'Tech' }
                ].map((feed) => (
                  <div key={feed.url} className="flex items-center justify-between p-3 bg-zinc-50 rounded border border-zinc-200 text-xs">
                    <div>
                      <div className="font-bold text-zinc-900">{feed.name}</div>
                      <div className="text-[11px] text-zinc-500 font-mono">{feed.url}</div>
                    </div>
                    <span className="bg-zinc-200 text-zinc-800 px-2 py-0.5 rounded font-bold text-[10px] uppercase">
                      {feed.cat}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-200 flex justify-end">
              <button
                onClick={handleSaveSettings}
                className="bg-[#CC0000] hover:bg-[#990000] text-white font-bold text-xs uppercase tracking-wider px-5 py-2 rounded transition"
              >
                Save Wire Settings
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: SITE & ACCESS SETTINGS */}
        {activeTab === 'settings' && (
          <form onSubmit={handleSaveSettings} className="bg-white p-6 rounded-xs border border-zinc-200 space-y-5 max-w-2xl">
            <h3 className="font-black text-base text-black uppercase font-cnn">
              WEBSITE & EDITORIAL SETTINGS
            </h3>

            <div>
              <label className="block text-xs font-bold text-zinc-700 uppercase mb-1">
                Site Brand Title
              </label>
              <input
                type="text"
                value={siteSettings.siteName}
                onChange={(e) => setSiteSettings({ ...siteSettings, siteName: e.target.value })}
                className="w-full bg-zinc-50 border border-zinc-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-red-600 font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 uppercase mb-1">
                Editorial Tagline
              </label>
              <input
                type="text"
                value={siteSettings.tagline}
                onChange={(e) => setSiteSettings({ ...siteSettings, tagline: e.target.value })}
                className="w-full bg-zinc-50 border border-zinc-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-red-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-700 uppercase mb-1">
                Admin Security Passcode
              </label>
              <input
                type="text"
                placeholder="Leave blank to keep current (default: admin123)"
                value={siteSettings.adminPasscode || ''}
                onChange={(e) => setSiteSettings({ ...siteSettings, adminPasscode: e.target.value })}
                className="w-full bg-zinc-50 border border-zinc-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-red-600 font-mono"
              />
              <p className="text-[11px] text-zinc-400 mt-1">Default passcode is <code className="text-red-600 font-bold">admin123</code></p>
            </div>

            {isGitHubPages && (
              <div className="p-4 bg-zinc-50 border border-zinc-200 rounded space-y-2">
                <label className="block text-xs font-bold text-zinc-800 uppercase">
                  GitHub Pages Live Publish Token (Optional)
                </label>
                <input
                  type="password"
                  placeholder="ghp_... (GitHub Personal Access Token with repo write access)"
                  value={ghTokenInput}
                  onChange={(e) => {
                    setGhTokenInput(e.target.value);
                    setGitHubToken(e.target.value);
                  }}
                  className="w-full bg-white border border-zinc-300 rounded px-3 py-2 text-xs font-mono focus:outline-none focus:border-red-600"
                />
                <p className="text-[11px] text-zinc-500 leading-relaxed">
                  Without a token, Admin changes save to your browser preview only. Adding your GitHub token (stored only in your browser) lets edits commit directly to GitHub so all visitors see them live in ~45 seconds.
                </p>
              </div>
            )}

            <div className="pt-4 border-t border-zinc-200 flex items-center justify-between">
              {settingsSaved ? (
                <span className="text-emerald-600 text-xs font-semibold flex items-center space-x-1">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Settings updated successfully!</span>
                </span>
              ) : <div />}

              <button
                type="submit"
                className="bg-[#CC0000] hover:bg-[#990000] text-white font-bold text-xs uppercase tracking-wider px-6 py-2 rounded transition"
              >
                Save Settings
              </button>
            </div>
          </form>
        )}

      </main>

      {/* ARTICLE EDITOR MODAL */}
      {isEditorOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-3xl rounded shadow-2xl overflow-hidden my-8 border border-zinc-200 flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="bg-[#0C0C0C] text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Edit3 className="w-4 h-4 text-red-500" />
                <h3 className="font-black text-sm uppercase tracking-wider">
                  {editingArticleId ? 'EDIT ARTICLE / STORY' : 'CREATE NEW ARTICLE'}
                </h3>
              </div>
              <button
                onClick={() => setIsEditorOpen(false)}
                className="text-zinc-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form Body */}
            <form onSubmit={handleSaveArticle} className="p-6 space-y-4 overflow-y-auto flex-1">
              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase mb-1">
                  Headline Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Supreme Court Delivers Major Ruling on Technology..."
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-zinc-50 border border-zinc-300 rounded px-3 py-2 text-base font-bold focus:outline-none focus:border-red-600"
                />
              </div>

              {/* Category & Author */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 uppercase mb-1">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-zinc-50 border border-zinc-300 rounded px-3 py-2 text-xs font-bold focus:outline-none focus:border-red-600"
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 uppercase mb-1">
                    Author / Byline
                  </label>
                  <input
                    type="text"
                    value={formData.author}
                    onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                    className="w-full bg-zinc-50 border border-zinc-300 rounded px-3 py-2 text-xs focus:outline-none focus:border-red-600"
                  />
                </div>
              </div>

              {/* Flags: Breaking & Hero */}
              <div className="flex flex-wrap items-center gap-6 p-3 bg-zinc-50 rounded border border-zinc-200">
                <label className="flex items-center space-x-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formData.isBreaking}
                    onChange={(e) => setFormData({ ...formData, isBreaking: e.target.checked })}
                    className="w-4 h-4 text-red-600 rounded"
                  />
                  <span className="text-xs font-bold text-red-700 flex items-center space-x-1">
                    <Flame className="w-3.5 h-3.5 fill-current" />
                    <span>Flag as Breaking News Alert</span>
                  </span>
                </label>

                <label className="flex items-center space-x-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formData.isFeatured}
                    onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                    className="w-4 h-4 text-amber-600 rounded"
                  />
                  <span className="text-xs font-bold text-amber-800 flex items-center space-x-1">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <span>Set as Primary Homepage Hero Lead</span>
                  </span>
                </label>
              </div>

              {/* Image URL & Preview */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase mb-1">
                  Photo URL
                </label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  className="w-full bg-zinc-50 border border-zinc-300 rounded px-3 py-1.5 text-xs font-mono focus:outline-none focus:border-red-600"
                />

                {/* Quick Presets */}
                <div className="flex flex-wrap items-center gap-1.5 mt-1.5 text-[11px] text-zinc-500">
                  <span>Presets:</span>
                  {SAMPLE_IMAGES.map((img) => (
                    <button
                      type="button"
                      key={img.label}
                      onClick={() => setFormData({ ...formData, imageUrl: img.url })}
                      className="px-2 py-0.5 bg-zinc-100 hover:bg-zinc-200 rounded text-zinc-700"
                    >
                      {img.label}
                    </button>
                  ))}
                </div>

                {formData.imageUrl && (
                  <div className="mt-2 relative aspect-[16/7] rounded overflow-hidden bg-zinc-100 border border-zinc-200 max-h-48">
                    <img
                      src={formData.imageUrl}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              {/* Image Caption */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase mb-1">
                  Photo Caption
                </label>
                <input
                  type="text"
                  placeholder="e.g. The Capitol dome illuminated at sunset in Washington, D.C."
                  value={formData.imageCaption}
                  onChange={(e) => setFormData({ ...formData, imageCaption: e.target.value })}
                  className="w-full bg-zinc-50 border border-zinc-300 rounded px-3 py-1.5 text-xs focus:outline-none focus:border-red-600"
                />
              </div>

              {/* Lead Summary */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase mb-1">
                  Lead Summary / Excerpt *
                </label>
                <textarea
                  rows="2"
                  placeholder="Brief 1-2 sentence lead overview..."
                  value={formData.summary}
                  onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                  className="w-full bg-zinc-50 border border-zinc-300 rounded px-3 py-2 text-xs focus:outline-none focus:border-red-600 font-serif"
                />
              </div>

              {/* External / Wire Reference Source URL */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase mb-1">
                  Source / Reference URL (Optional)
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="url"
                    placeholder="https://edition.cnn.com/... or https://reuters.com/..."
                    value={formData.sourceUrl || ''}
                    onChange={(e) => setFormData({ ...formData, sourceUrl: e.target.value })}
                    className="w-full bg-zinc-50 border border-zinc-300 rounded px-3 py-1.5 text-xs font-mono focus:outline-none focus:border-red-600"
                  />
                  {formData.sourceUrl && (
                    <a
                      href={formData.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded text-xs shrink-0"
                      title="Test URL in new tab"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
                <p className="text-[11px] text-zinc-500 mt-1">
                  Adds a prominent "Source Dispatch" link badge at the bottom of the story.
                </p>
              </div>

              {/* Full Content */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-zinc-700 uppercase">
                    Full Story Body Text
                  </label>
                  <button
                    type="button"
                    onClick={handleInsertLink}
                    className="flex items-center space-x-1 text-xs bg-zinc-100 hover:bg-zinc-200 text-zinc-800 font-bold px-2.5 py-1 rounded border border-zinc-300 transition shadow-2xs"
                    title="Insert a clickable hyperlink"
                  >
                    <LinkIcon className="w-3.5 h-3.5 text-red-600" />
                    <span>🔗 Add Link to Text</span>
                  </button>
                </div>

                {/* Helper info banner */}
                <div className="mb-2 bg-red-50/70 border border-red-200 rounded p-2 text-[11px] text-zinc-700 leading-snug">
                  <span className="font-bold text-red-800">💡 How to insert links in text:</span>
                  <ul className="list-disc ml-4 mt-0.5 space-y-0.5">
                    <li>Click <strong>"🔗 Add Link to Text"</strong> above, or</li>
                    <li>Type Markdown: <code className="bg-white px-1 py-0.5 rounded border border-red-200 font-mono text-[10px]">[Click Here](https://example.com)</code>, or</li>
                    <li>Simply paste any URL directly: <code className="bg-white px-1 py-0.5 rounded border border-red-200 font-mono text-[10px]">https://cnn.com</code> (it automatically turns into a live clickable link).</li>
                  </ul>
                </div>

                <textarea
                  rows="7"
                  placeholder="Write full article content. Separate paragraphs with double newlines. You can paste URLs or use [Text](https://url)..."
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  className="w-full bg-zinc-50 border border-zinc-300 rounded px-3 py-2 text-xs leading-relaxed focus:outline-none focus:border-red-600 font-serif"
                />
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-zinc-200 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsEditorOpen(false)}
                  className="px-4 py-2 border border-zinc-300 text-zinc-700 font-bold text-xs uppercase tracking-wider rounded hover:bg-zinc-100 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSaving}
                  className="bg-[#CC0000] hover:bg-[#990000] text-white font-bold text-xs uppercase tracking-wider px-6 py-2 rounded flex items-center space-x-1.5 transition disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{formSaving ? 'Publishing...' : 'Save & Publish Live'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
