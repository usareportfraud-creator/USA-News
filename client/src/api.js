const isDevVite = typeof window !== 'undefined' && window.location.port === '5173';
export const isGitHubPages = typeof window !== 'undefined' && window.location.hostname.endsWith('github.io');
const API_BASE = isDevVite ? 'http://localhost:4000/api' : '/api';

const STATIC_OVERRIDE_KEY = 'usa_news_static_override_v1';
const GH_TOKEN_KEY = 'usa_news_gh_token';
const GH_REPO = 'usareportfraud-creator/USA-News';
const GH_DB_PATH = 'server/data/news.json';

let cachedStaticDb = null;

function broadcastStaticChange(eventName, data = {}) {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel('usa_news_live');
      ch.postMessage({ eventName, data });
      ch.close();
    }
  } catch {}
  try {
    window.dispatchEvent(new CustomEvent('usa_news_local_update', { detail: { eventName, data } }));
  } catch {}
}

export function getGitHubToken() {
  try {
    return localStorage.getItem(GH_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setGitHubToken(token) {
  try {
    if (token && token.trim()) {
      localStorage.setItem(GH_TOKEN_KEY, token.trim());
    } else {
      localStorage.removeItem(GH_TOKEN_KEY);
    }
  } catch {}
}

function encodeBase64Utf8(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decodeBase64Utf8(b64) {
  const binary = atob(b64.replace(/\n/g, ''));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

async function loadStaticDb() {
  if (cachedStaticDb) return cachedStaticDb;

  try {
    const saved = localStorage.getItem(STATIC_OVERRIDE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.articles)) {
        cachedStaticDb = parsed;
        return cachedStaticDb;
      }
    }
  } catch {}

  const res = await fetch(`./data/news.json?t=${Date.now()}`);
  if (!res.ok) throw new Error('Failed to load static news data');
  cachedStaticDb = await res.json();
  return cachedStaticDb;
}

async function commitToGitHub(mutatorFn, commitMessage) {
  const token = getGitHubToken();
  if (!token) return { pushed: false };

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json'
  };

  const getRes = await fetch(`https://api.github.com/repos/${GH_REPO}/contents/${GH_DB_PATH}?ref=main`, {
    headers
  });
  if (!getRes.ok) {
    const errText = await getRes.text();
    throw new Error(`GitHub API read failed (${getRes.status}): ${errText}`);
  }
  const fileData = await getRes.json();
  const remoteDb = JSON.parse(decodeBase64Utf8(fileData.content));
  mutatorFn(remoteDb);

  const putRes = await fetch(`https://api.github.com/repos/${GH_REPO}/contents/${GH_DB_PATH}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      message: commitMessage,
      content: encodeBase64Utf8(JSON.stringify(remoteDb, null, 2)),
      sha: fileData.sha,
      branch: 'main'
    })
  });

  if (!putRes.ok) {
    const errText = await putRes.text();
    throw new Error(`GitHub API save failed (${putRes.status}): ${errText}`);
  }
  return { pushed: true };
}

async function mutateStaticDb(mutatorFn, commitMessage, eventName = 'articles_updated', eventData = {}) {
  const db = await loadStaticDb();
  const result = mutatorFn(db);
  cachedStaticDb = db;
  try {
    localStorage.setItem(STATIC_OVERRIDE_KEY, JSON.stringify(db));
  } catch {}

  broadcastStaticChange(eventName, eventData);

  const token = getGitHubToken();
  if (token) {
    await commitToGitHub(mutatorFn, commitMessage);
  }
  return { result, publishedToGitHub: Boolean(token) };
}

async function safeParseJson(res) {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('Backend API server is not reachable (static hosting mode).');
  }
  return res.json();
}

async function fetchJsonWithStaticFallback(url, staticBuilder) {
  if (isGitHubPages) {
    const db = await loadStaticDb();
    return staticBuilder(db);
  }
  try {
    const res = await fetch(url);
    const data = await safeParseJson(res);
    if (!res.ok) throw new Error(data.message || 'Request failed');
    return data;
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
  if (isGitHubPages) {
    const newId = 'art-' + Date.now();
    const { result, publishedToGitHub } = await mutateStaticDb((db) => {
      const newArticle = {
        id: newId,
        slug: (payload.title || 'story').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60) + '-' + Date.now().toString(36),
        title: payload.title || 'Untitled Story',
        summary: payload.summary || '',
        content: payload.content || '',
        category: payload.category || 'US',
        author: payload.author || 'US News 24 Staff',
        imageUrl: payload.imageUrl || 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=1200&q=80',
        imageCaption: payload.imageCaption || '',
        publishedAt: new Date().toISOString(),
        isBreaking: Boolean(payload.isBreaking),
        isFeatured: Boolean(payload.isFeatured),
        isLive: false,
        views: 0,
        source: 'editorial',
        sourceUrl: payload.sourceUrl || ''
      };
      if (newArticle.isFeatured && Array.isArray(db.articles)) {
        db.articles.forEach(a => { a.isFeatured = false; });
      }
      db.articles = [newArticle, ...(db.articles || [])];
      return newArticle;
    }, `Admin: Create article "${payload.title}"`);
    return { success: true, article: result, publishedToGitHub };
  }

  const res = await fetch(`${API_BASE}/articles`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return safeParseJson(res);
}

export async function updateArticle(id, payload) {
  if (isGitHubPages) {
    const { result, publishedToGitHub } = await mutateStaticDb((db) => {
      if (!Array.isArray(db.articles)) return null;
      const idx = db.articles.findIndex(a => a.id === id);
      if (idx === -1) return null;
      if (payload.isFeatured) {
        db.articles.forEach(a => { a.isFeatured = false; });
      }
      db.articles[idx] = {
        ...db.articles[idx],
        ...payload,
        updatedAt: new Date().toISOString()
      };
      return db.articles[idx];
    }, `Admin: Update article ${id}`);
    return { success: true, article: result, publishedToGitHub };
  }

  const res = await fetch(`${API_BASE}/articles/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return safeParseJson(res);
}

export async function deleteArticle(id) {
  if (isGitHubPages) {
    const { publishedToGitHub } = await mutateStaticDb((db) => {
      db.articles = (db.articles || []).filter(a => a.id !== id);
      return true;
    }, `Admin: Delete article ${id}`);
    return { success: true, publishedToGitHub };
  }

  const res = await fetch(`${API_BASE}/articles/${id}`, {
    method: 'DELETE'
  });
  return safeParseJson(res);
}

export async function fetchTicker() {
  return fetchJsonWithStaticFallback(`${API_BASE}/ticker`, (db) => ({
    success: true,
    ticker: db.breakingTicker || ''
  }));
}

export async function updateTicker(ticker) {
  if (isGitHubPages) {
    const { publishedToGitHub } = await mutateStaticDb((db) => {
      db.breakingTicker = ticker;
      return ticker;
    }, 'Admin: Update breaking news ticker', 'ticker_updated', { ticker });
    return { success: true, ticker, publishedToGitHub };
  }

  const res = await fetch(`${API_BASE}/ticker`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ticker })
  });
  return safeParseJson(res);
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
  if (isGitHubPages) {
    const { publishedToGitHub } = await mutateStaticDb((db) => {
      db.settings = { ...(db.settings || {}), ...settings };
      return db.settings;
    }, 'Admin: Update site settings');
    return { success: true, settings, publishedToGitHub };
  }

  const res = await fetch(`${API_BASE}/settings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settings)
  });
  return safeParseJson(res);
}

export async function syncRssNow() {
  if (isGitHubPages) {
    cachedStaticDb = null;
    try {
      localStorage.removeItem(STATIC_OVERRIDE_KEY);
    } catch {}
    const db = await loadStaticDb();
    return {
      success: true,
      result: { added: 0, total: (db.articles || []).length, note: 'Refreshed from latest GitHub Pages build' }
    };
  }

  const res = await fetch(`${API_BASE}/sync-rss`, {
    method: 'POST'
  });
  return safeParseJson(res);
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
  return safeParseJson(res);
}

// Server-Sent Events listener for real-time live sync
export function subscribeToLiveUpdates(onMessage) {
  if (isGitHubPages) {
    const handleStorage = (e) => {
      if (e.key === STATIC_OVERRIDE_KEY) {
        cachedStaticDb = null;
        onMessage('articles_updated', { source: 'local-storage' });
      }
    };
    const handleLocalCustom = (e) => {
      cachedStaticDb = null;
      const detail = e.detail || {};
      onMessage(detail.eventName || 'articles_updated', detail.data || {});
    };

    let bc = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        bc = new BroadcastChannel('usa_news_live');
        bc.onmessage = (msg) => {
          cachedStaticDb = null;
          const { eventName, data } = msg.data || {};
          onMessage(eventName || 'articles_updated', data || {});
        };
      }
    } catch {}

    window.addEventListener('storage', handleStorage);
    window.addEventListener('usa_news_local_update', handleLocalCustom);

    const poll = setInterval(() => {
      if (!localStorage.getItem(STATIC_OVERRIDE_KEY)) {
        cachedStaticDb = null;
        onMessage('articles_updated', { source: 'github-pages-refresh' });
      }
    }, 60000);

    return () => {
      clearInterval(poll);
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('usa_news_local_update', handleLocalCustom);
      if (bc) bc.close();
    };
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
