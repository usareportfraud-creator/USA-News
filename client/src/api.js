const isDevVite = typeof window !== 'undefined' && window.location.port === '5173';
const isGitHubPages = typeof window !== 'undefined' && window.location.hostname.endsWith('github.io');
const API_BASE = isDevVite ? 'http://localhost:4000/api' : '/api';

let cachedStaticDb = null;

async function loadStaticDb() {
  if (cachedStaticDb) return cachedStaticDb;
  const res = await fetch(`./data/news.json?t=${Date.now()}`);
  if (!res.ok) throw new Error('Failed to load static news data');
  cachedStaticDb = await res.json();
  return cachedStaticDb;
}

async function fetchJsonWithStaticFallback(url, staticBuilder) {
  if (isGitHubPages) {
    const db = await loadStaticDb();
    return staticBuilder(db);
  }
  try {
    const res = await fetch(url);
    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes('application/json')) {
      throw new Error('Backend unavailable');
    }
    return await res.json();
  } catch {
    const db = await loadStaticDb();
    return staticBuilder(db);
  }
}

export async function fetchArticles(params = {}) {
  const query = new URLSearchParams();
  if (params.category && params.category !== 'All') query.set('category', params.category);
  if (params.search) query.set('search', params.search);
  if (params.breaking) query.set('breaking', params.breaking);
  if (params.featured) query.set('featured', params.featured);
  if (params.limit) query.set('limit', params.limit);

  return fetchJsonWithStaticFallback(`${API_BASE}/articles?${query.toString()}`, (db) => {
    let list = Array.isArray(db.articles) ? [...db.articles] : [];
    if (params.category && params.category !== 'All') {
      list = list.filter(a => a.category?.toLowerCase() === params.category.toLowerCase());
    }
    if (params.breaking === 'true') list = list.filter(a => a.isBreaking);
    if (params.featured === 'true') list = list.filter(a => a.isFeatured);
    if (params.search) {
      const q = params.search.toLowerCase();
      list = list.filter(a =>
        (a.title && a.title.toLowerCase().includes(q)) ||
        (a.summary && a.summary.toLowerCase().includes(q)) ||
        (a.content && a.content.toLowerCase().includes(q))
      );
    }
    list.sort((a, b) => {
      if (a.isFeatured && !b.isFeatured) return -1;
      if (!a.isFeatured && b.isFeatured) return 1;
      return new Date(b.publishedAt) - new Date(a.publishedAt);
    });
    const limit = parseInt(params.limit, 10) || 50;
    return { success: true, articles: list.slice(0, limit), total: list.length };
  });
}

export async function fetchArticle(id) {
  return fetchJsonWithStaticFallback(`${API_BASE}/articles/${id}`, (db) => {
    const found = (db.articles || []).find(a => a.id === id || a.slug === id);
    return found ? { success: true, article: found } : { success: false, message: 'Not found' };
  });
}

export async function createArticle(payload) {
  const res = await fetch(`${API_BASE}/articles`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

export async function updateArticle(id, payload) {
  const res = await fetch(`${API_BASE}/articles/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

export async function deleteArticle(id) {
  const res = await fetch(`${API_BASE}/articles/${id}`, {
    method: 'DELETE'
  });
  return res.json();
}

export async function fetchTicker() {
  return fetchJsonWithStaticFallback(`${API_BASE}/ticker`, (db) => ({
    success: true,
    ticker: db.breakingTicker || ''
  }));
}

export async function updateTicker(ticker) {
  const res = await fetch(`${API_BASE}/ticker`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ticker })
  });
  return res.json();
}

export async function fetchStats() {
  return fetchJsonWithStaticFallback(`${API_BASE}/stats`, (db) => {
    const articles = db.articles || [];
    const byCategory = {};
    for (const a of articles) {
      byCategory[a.category] = (byCategory[a.category] || 0) + 1;
    }
    return {
      success: true,
      stats: {
        totalArticles: articles.length,
        breakingCount: articles.filter(a => a.isBreaking).length,
        featuredCount: articles.filter(a => a.isFeatured).length,
        totalViews: articles.reduce((sum, a) => sum + (a.views || 0), 0),
        byCategory,
        lastSyncAt: db.settings?.lastSyncAt || new Date().toISOString()
      }
    };
  });
}

export async function fetchSettings() {
  return fetchJsonWithStaticFallback(`${API_BASE}/settings`, (db) => ({
    success: true,
    settings: db.settings || {}
  }));
}

export async function updateSettings(settings) {
  const res = await fetch(`${API_BASE}/settings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settings)
  });
  return res.json();
}

export async function syncRssNow() {
  const res = await fetch(`${API_BASE}/sync-rss`, {
    method: 'POST'
  });
  return res.json();
}

export async function loginAdmin(passcode) {
  if (isGitHubPages) {
    return passcode === 'admin123'
      ? { success: true, token: 'static_session_' + Date.now() }
      : { success: false, message: 'Invalid admin passcode. Default is admin123' };
  }
  const res = await fetch(`${API_BASE}/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passcode })
  });
  return res.json();
}

// Server-Sent Events listener for real-time live sync
export function subscribeToLiveUpdates(onMessage) {
  if (isGitHubPages) {
    // Poll static news.json every 60s when hosted on GitHub Pages
    const poll = setInterval(() => {
      cachedStaticDb = null;
      onMessage('articles_updated', { source: 'github-pages-refresh' });
    }, 60000);
    return () => clearInterval(poll);
  }

  const eventSource = new EventSource(`${API_BASE}/stream`);

  eventSource.addEventListener('articles_updated', (e) => {
    try {
      const data = JSON.parse(e.data);
      onMessage('articles_updated', data);
    } catch {}
  });

  eventSource.addEventListener('article_created', (e) => {
    try {
      const data = JSON.parse(e.data);
      onMessage('article_created', data);
    } catch {}
  });

  eventSource.addEventListener('article_updated', (e) => {
    try {
      const data = JSON.parse(e.data);
      onMessage('article_updated', data);
    } catch {}
  });

  eventSource.addEventListener('article_deleted', (e) => {
    try {
      const data = JSON.parse(e.data);
      onMessage('article_deleted', data);
    } catch {}
  });

  eventSource.addEventListener('ticker_updated', (e) => {
    try {
      const data = JSON.parse(e.data);
      onMessage('ticker_updated', data);
    } catch {}
  });

  eventSource.addEventListener('settings_updated', (e) => {
    try {
      const data = JSON.parse(e.data);
      onMessage('settings_updated', data);
    } catch {}
  });

  return () => {
    eventSource.close();
  };
}
