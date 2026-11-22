const API_BASE = (typeof window !== 'undefined' && window.location.port === '5173')
  ? 'http://localhost:4000/api'
  : '/api';

export async function fetchArticles(params = {}) {
  const query = new URLSearchParams();
  if (params.category && params.category !== 'All') query.set('category', params.category);
  if (params.search) query.set('search', params.search);
  if (params.breaking) query.set('breaking', params.breaking);
  if (params.featured) query.set('featured', params.featured);
  if (params.limit) query.set('limit', params.limit);

  const res = await fetch(`${API_BASE}/articles?${query.toString()}`);
  return res.json();
}

export async function fetchArticle(id) {
  const res = await fetch(`${API_BASE}/articles/${id}`);
  return res.json();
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
  const res = await fetch(`${API_BASE}/ticker`);
  return res.json();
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
  const res = await fetch(`${API_BASE}/stats`);
  return res.json();
}

export async function fetchSettings() {
  const res = await fetch(`${API_BASE}/settings`);
  return res.json();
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
  const res = await fetch(`${API_BASE}/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passcode })
  });
  return res.json();
}

// Server-Sent Events listener for real-time live sync
export function subscribeToLiveUpdates(onMessage) {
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
