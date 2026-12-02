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
export const CATEGORY_IMAGES = {
  US: [
    "https://images.unsplash.com/photo-1508873696983-2df570464756?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1485738422979-f5c462d49f74?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1515165562839-978bbcf18277?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=1200&q=80"
  ],
  Politics: [
    "https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1520690214124-2405c5217036?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1555848962-6e79363ec58f?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1575320181282-9afab399332c?auto=format&fit=crop&w=1200&q=80"
  ],
  Business: [
    "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1444653614773-995cb1ef902f?auto=format&fit=crop&w=1200&q=80"
  ],
  Tech: [
    "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=80"
  ],
  Entertainment: [
    "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=1200&q=80"
  ],
  Sports: [
    "https://images.unsplash.com/photo-1566577739112-5180d4bf9390?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80"
  ],
  Health: [
    "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?auto=format&fit=crop&w=1200&q=80"
  ],
  Opinion: [
    "https://images.unsplash.com/photo-1466611653911-95081537e5b7?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=1200&q=80"
  ]
};

export function getRandomImage(category = 'US') {
  const images = CATEGORY_IMAGES[category] || CATEGORY_IMAGES.US;
  return images[Math.floor(Math.random() * images.length)];
}

export function isValidImageUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const lower = url.toLowerCase();
  // Filter out 1x1 tracking pixels, beacons, analytics tags
  if (
    lower.includes('pixel') ||
    lower.includes('tracking') ||
    lower.includes('beacon') ||
    lower.includes('1x1') ||
    lower.includes('doubleclick') ||
    lower.includes('quantserve') ||
    lower.includes('scorecardresearch')
  ) {
    return false;
  }
  return lower.startsWith('http://') || lower.startsWith('https://');
}

function extractImage(item, category) {
  if (item.enclosure && item.enclosure.url && item.enclosure.type && item.enclosure.type.startsWith('image')) {
    if (isValidImageUrl(item.enclosure.url)) return item.enclosure.url;
  }
  if (item.mediaThumbnail && item.mediaThumbnail.$ && item.mediaThumbnail.$.url) {
    if (isValidImageUrl(item.mediaThumbnail.$.url)) return item.mediaThumbnail.$.url;
  }
  if (item.mediaContent && Array.isArray(item.mediaContent) && item.mediaContent.length > 0) {
    const found = item.mediaContent.find(m => m.$ && m.$.url && isValidImageUrl(m.$.url) && (!m.$.medium || m.$.medium === 'image'));
    if (found) return found.$.url;
  }

  // Try finding real photos in HTML content (skipping tracking pixels)
  const content = item.contentEncoded || item.content || '';
  const imgRegex = /<img[^>]+src=["']([^"']+)["']/gi;
  let match;
  while ((match = imgRegex.exec(content)) !== null) {
    if (match[1] && isValidImageUrl(match[1])) {
      return match[1];
    }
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
      const intervalMinutes = settings.syncIntervalMinutes || 1;
      const intervalMs = Math.max(1, intervalMinutes) * 60 * 1000;
      console.log(`[RSS Service] Auto-sync scheduled every ${intervalMinutes} minute(s).`);

      // Immediate initial fetch on start
      setTimeout(() => {
        this.syncAll().catch(err => console.error('[RSS Service] Initial sync error:', err));
      }, 1500);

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
            isBreaking: idx === 0 && feed.category === 'US',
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
      // Auto-update breaking news banner with the newest breaking stories
      const topBreaking = db.getArticles({ breaking: true, limit: 3 });
      if (topBreaking.length > 0) {
        const autoTicker = 'BREAKING: ' + topBreaking.map(a => a.title).join(' • ');
        db.updateBreakingTicker(autoTicker);
        this.broadcast('ticker_updated', { ticker: autoTicker });
      }

      this.broadcast('articles_updated', {
        type: 'articles_updated',
        added: totalAdded,
        timestamp: new Date().toISOString()
      });
    }

    return { status: 'ok', added: totalAdded, lastSync: new Date().toISOString() };
  }
}
