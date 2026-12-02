import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { db } from '../db.js';
import { RssSyncService } from '../rssService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const sourceNewsPath = path.join(__dirname, '..', 'data', 'news.json');
const targetDir = path.join(__dirname, '..', '..', 'client', 'public', 'data');
const targetNewsPath = path.join(targetDir, 'news.json');

async function main() {
  const rssService = new RssSyncService(() => {});
  console.log('[Static Sync] Fetching latest US news feeds...');
  const result = await rssService.syncAll();
  console.log('[Static Sync] Sync result:', result);

  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  // Ensure sanitized data is written to client/public/data/news.json
  const articles = db.getArticles({ limit: 150 });
  const payload = {
    articles,
    breakingTicker: db.getBreakingTicker(),
    settings: {
      siteName: db.getSettings().siteName,
      tagline: db.getSettings().tagline,
      lastSyncAt: new Date().toISOString()
    }
  };

  fs.writeFileSync(targetNewsPath, JSON.stringify(payload, null, 2), 'utf-8');
  console.log(`[Static Sync] Exported ${articles.length} articles to ${targetNewsPath}`);
}

main().catch((err) => {
  console.error('[Static Sync] Error:', err);
  if (fs.existsSync(sourceNewsPath)) {
    if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true });
    fs.copyFileSync(sourceNewsPath, targetNewsPath);
    console.log('[Static Sync] Copied existing news.json as fallback.');
  }
  process.exit(0);
});
