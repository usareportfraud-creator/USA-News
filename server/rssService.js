import Parser from 'rss-parser';
import { db } from './db.js';

const parser = new Parser({
  customFields: {
    item: [
      ['media:content', 'mediaContent', { keepArray: true }],
      ['media:thumbnail', 'mediaThumbnail'],
      ['enclosure', 'enclosure'],
      ['content:encoded', 'contentEncoded']
    ]
  }
});

// Category-themed curated editorial images for articles that don't have an RSS image
const CATEGORY_IMAGES = {
  US: [
    "https://images.unsplash.com/photo-1508873696983-2df570464756?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1485738422979-f5c462d49f74?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80"
  ],
  Politics: [
    "https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1520690214124-2405c5217036?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1555848962-6e79363ec58f?auto=format&fit=crop&w=1200&q=80"
  ],
  Business: [
    "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80"
  ],
  Tech: [
    "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80"
  ],
  Entertainment: [
    "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80"
  ],
  Sports: [
    "https://images.unsplash.com/photo-1566577739112-5180d4bf9390?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1200&q=80"
  ],
  Health: [
    "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1200&q=80"
  ],
  Opinion: [
    "https://images.unsplash.com/photo-1466611653911-95081537e5b7?auto=format&fit=crop&w=1200&q=80"
  ]
};

function getRandomImage(category = 'US') {
  const images = CATEGORY_IMAGES[category] || CATEGORY_IMAGES.US;
  return images[Math.floor(Math.random() * images.length)];
}

function extractImage(item, category) {
  if (item.enclosure && item.enclosure.url && item.enclosure.type && item.enclosure.type.startsWith('image')) {
    return item.enclosure.url;
  }
  if (item.mediaThumbnail && item.mediaThumbnail.$ && item.mediaThumbnail.$.url) {
    return item.mediaThumbnail.$.url;
  }
  if (item.mediaContent && Array.isArray(item.mediaContent) && item.mediaContent.length > 0) {
    const found = item.mediaContent.find(m => m.$ && m.$.url && (!m.$.medium || m.$.medium === 'image'));
    if (found) return found.$.url;
  }
  // Try regex in contentEncoded or content
  const content = item.contentEncoded || item.content || '';
  const match = content.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (match && match[1] && match[1].startsWith('http')) {
    return match[1];
  }
  return getRandomImage(category);
}

export class RssSyncService {
  constructor(broadcastFn) {
    this.broadcast = broadcastFn || (() => {});
    this.timer = null;
    this.isSyncing = false;
  }

  start() {
    const settings = db.getSettings();
    if (this.timer) clearInterval(this.timer);

    if (settings.autoSyncEnabled) {
      const intervalMs = Math.max(1, settings.syncIntervalMinutes || 5) * 60 * 1000;
      console.log(`[RSS Service] Auto-sync scheduled every ${settings.syncIntervalMinutes || 5} minutes.`);
      this.timer = setInterval(() => {
        this.syncAll().catch(err => console.error('[RSS Service] Scheduled sync error:', err));
      }, intervalMs);
    }
  }

  stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  async syncAll() {
    if (this.isSyncing) {
      console.log('[RSS Service] Sync already in progress, skipping.');
      return { status: 'already_syncing', added: 0 };
    }

    this.isSyncing = true;
    console.log('[RSS Service] Starting live news fetch from US feeds...');

    const settings = db.getSettings();
    const feeds = (settings.rssFeeds || []).filter(f => f.enabled !== false);
    let totalAdded = 0;

    for (const feed of feeds) {
      try {
        console.log(`[RSS Service] Fetching from ${feed.name} (${feed.url})...`);
        const parsed = await parser.parseURL(feed.url);
        if (!parsed.items || parsed.items.length === 0) continue;

        const candidateItems = parsed.items.slice(0, 10).map((item, idx) => {
          const category = feed.category || 'US';
          const img = extractImage(item, category);
          return {
            title: item.title,
            summary: item.contentSnippet || item.summary || (item.content ? item.content.replace(/<[^>]*>?/gm, '').slice(0, 200) : ''),
            content: item.contentEncoded || item.content || item.contentSnippet || item.title,
            category,
            author: item.creator || item.author || `${feed.name} Wire`,
            imageUrl: img,
            imageCaption: `Photo reporting via ${feed.name}`,
            isoDate: item.isoDate || item.pubDate || new Date().toISOString(),
            isBreaking: idx === 0 && feed.category === 'US', // flag very top item as breaking
            link: item.link,
            feedName: feed.name
          };
        });

        const added = db.batchUpsertRss(candidateItems);
        totalAdded += added;
        console.log(`[RSS Service] ${feed.name}: +${added} fresh stories.`);
      } catch (err) {
        console.warn(`[RSS Service] Error fetching feed ${feed.name}:`, err.message);
      }
    }

    // Update settings with last sync time
    db.updateSettings({ lastSync: new Date().toISOString() });
    this.isSyncing = false;

    if (totalAdded > 0) {
      this.broadcast('articles_updated', {
        type: 'articles_updated',
        added: totalAdded,
        timestamp: new Date().toISOString()
      });
    }

    return { status: 'ok', added: totalAdded, lastSync: new Date().toISOString() };
  }
}
