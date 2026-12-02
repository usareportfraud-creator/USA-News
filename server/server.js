import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { db } from './db.js';
import { RssSyncService } from './rssService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDist = path.join(__dirname, '..', 'client', 'dist');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Active Server-Sent Events (SSE) subscriber connections
const sseClients = new Set();

function broadcastEvent(eventName, data) {
  const payload = `event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(payload);
    } catch {
      sseClients.delete(client);
    }
  }
}

// Keep-alive heartbeat every 25s to prevent proxy/tunnel disconnections
setInterval(() => {
  for (const client of sseClients) {
    try {
      client.write(': keep-alive\n\n');
    } catch {
      sseClients.delete(client);
    }
  }
}, 25000);

// Initialize RSS Sync Engine
const rssService = new RssSyncService((event, data) => {
  broadcastEvent(event, data);
});

// SSE Real-Time Stream Endpoint
app.get('/api/stream', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'Access-Control-Allow-Origin': '*'
  });

  res.write(`event: connected\ndata: ${JSON.stringify({ time: new Date().toISOString() })}\n\n`);
  sseClients.add(res);

  req.on('close', () => {
    sseClients.delete(res);
  });
});

// GET Articles with filtering
app.get('/api/articles', (req, res) => {
  const { category, search, breaking, featured, limit } = req.query;
  const articles = db.getArticles({ category, search, breaking, featured, limit });
  res.json({
    success: true,
    count: articles.length,
    articles
  });
});

// GET Single Article
app.get('/api/articles/:id', (req, res) => {
  const article = db.getArticle(req.params.id);
  if (!article) {
    return res.status(404).json({ success: false, message: 'Article not found' });
  }
  res.json({ success: true, article });
});

// POST Create Article
app.post('/api/articles', (req, res) => {
  try {
    const created = db.createArticle(req.body);
    broadcastEvent('article_created', { article: created });
    broadcastEvent('articles_updated', { type: 'create', id: created.id });
    res.status(201).json({ success: true, article: created });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT Update Article
app.put('/api/articles/:id', (req, res) => {
  try {
    const updated = db.updateArticle(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Article not found' });
    }
    broadcastEvent('article_updated', { article: updated });
    broadcastEvent('articles_updated', { type: 'update', id: updated.id });
    res.json({ success: true, article: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE Article
app.delete('/api/articles/:id', (req, res) => {
  const success = db.deleteArticle(req.params.id);
  if (!success) {
    return res.status(404).json({ success: false, message: 'Article not found' });
  }
  broadcastEvent('article_deleted', { id: req.params.id });
  broadcastEvent('articles_updated', { type: 'delete', id: req.params.id });
  res.json({ success: true, message: 'Article deleted successfully' });
});

// GET & POST Breaking News Ticker
app.get('/api/ticker', (req, res) => {
  res.json({ success: true, ticker: db.getBreakingTicker() });
});

app.post('/api/ticker', (req, res) => {
  const { ticker } = req.body;
  if (!ticker || typeof ticker !== 'string') {
    return res.status(400).json({ success: false, message: 'Ticker text is required' });
  }
  const updated = db.updateBreakingTicker(ticker);
  broadcastEvent('ticker_updated', { ticker: updated });
  res.json({ success: true, ticker: updated });
});

// GET System & News Stats
app.get('/api/stats', (req, res) => {
  const stats = db.getStats();
  res.json({ success: true, stats, liveSubscribers: sseClients.size });
});

// GET & POST Settings
app.get('/api/settings', (req, res) => {
  const settings = db.getSettings();
  const safeSettings = { ...settings, hasPasscode: Boolean(settings.adminPasscode) };
  delete safeSettings.adminPasscode;
  res.json({ success: true, settings: safeSettings });
});

app.post('/api/settings', (req, res) => {
  const { siteName, tagline, autoSyncEnabled, syncIntervalMinutes, rssFeeds, adminPasscode } = req.body;
  const updates = {};
  if (siteName !== undefined) updates.siteName = siteName;
  if (tagline !== undefined) updates.tagline = tagline;
  if (autoSyncEnabled !== undefined) updates.autoSyncEnabled = Boolean(autoSyncEnabled);
  if (syncIntervalMinutes !== undefined) updates.syncIntervalMinutes = Number(syncIntervalMinutes);
  if (rssFeeds !== undefined) updates.rssFeeds = rssFeeds;
  if (adminPasscode) updates.adminPasscode = adminPasscode;

  const updatedSettings = db.updateSettings(updates);
  rssService.start();

  broadcastEvent('settings_updated', { settings: updatedSettings });
  res.json({ success: true, settings: updatedSettings });
});

// Trigger Manual RSS Sync
app.post('/api/sync-rss', async (req, res) => {
  try {
    const result = await rssService.syncAll();
    res.json({ success: true, result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin Passcode Check
app.post('/api/admin/login', (req, res) => {
  const { passcode } = req.body;
  const currentSettings = db.getSettings();
  if (passcode === (currentSettings.adminPasscode || 'admin123')) {
    return res.json({ success: true, token: 'session_auth_' + Date.now() });
  }
  res.status(401).json({ success: false, message: 'Invalid admin passcode. Default is admin123' });
});

// Serve frontend static build if present
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(clientDist, 'index.html'));
    }
  });
}

// Start listening & background service
app.listen(PORT, () => {
  console.log(`[USA News Backend] Running on http://localhost:${PORT}`);
  rssService.start();
});
