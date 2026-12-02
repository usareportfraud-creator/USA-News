import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'news.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initial realistic seed articles with high-res editorial images
const SEED_ARTICLES = [
  {
    id: "lead-us-supreme-court-decision-2026",
    slug: "supreme-court-landmark-digital-privacy-ruling",
    title: "Supreme Court Issues Landmark 7-2 Ruling on Digital Privacy and AI Surveillance in the United States",
    summary: "In a historic bipartisan decision, the US Supreme Court established unprecedented privacy protections restricting automated federal warrantless surveillance.",
    content: `WASHINGTON — In one of the most consequential decisions of the modern tech era, the Supreme Court ruled 7-2 on Thursday that federal agencies must obtain specific judicial warrants before deploying automated AI-driven mass surveillance across public communication networks.

Chief Justice John Roberts, writing for the majority, emphasized that constitutional Fourth Amendment protections against unreasonable searches apply decisively to algorithmic collection systems.

"Technological advances cannot be permitted to erode the sacred barrier between individual liberty and state overreach," the opinion noted.

Reactions across Capitol Hill were swift. Bipartisan congressional leaders commended the judgment, noting it provides clear boundaries for both technology innovators and law enforcement agencies navigating the AI transition. Civil liberties organizations celebrated the verdict outside the Supreme Court steps as legal scholars termed it the most impactful digital rights precedent since Carpenter v. United States.

Tech sector representatives in Silicon Valley responded positively, indicating the clarity will assist cloud and security infrastructure providers in setting uniform compliance baselines across all 50 states.`,
    category: "Politics",
    author: "Jessica Williams, Senior Congressional Correspondent",
    imageUrl: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80",
    imageCaption: "The Supreme Court of the United States in Washington, D.C.",
    publishedAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    isBreaking: true,
    isFeatured: true,
    isLive: false,
    views: 4520,
    source: "editorial"
  },
  {
    id: "fed-interest-rates-cut-economy",
    slug: "federal-reserve-lowers-benchmark-rate-jobs-surge",
    title: "Federal Reserve Adjusts Benchmark Rates as US Job Growth Exceeds Wall Street Forecasts",
    summary: "Chairman Jerome Powell indicates sustained economic resilience with inflation cooling towards 2% target, sending major US stock indices to fresh records.",
    content: `NEW YORK — The Federal Reserve announced an adjustment to its benchmark interest rates on Wednesday afternoon, citing a favorable combination of cooling consumer inflation figures and continued hiring strength across manufacturing and tech sectors.

Speaking at the post-meeting press conference in Washington, the Fed Chair highlighted that the United States economy has exhibited unexpected momentum.

"The dual mandate remains in balance," Powell stated. "We observe stable wage growth, healthy productivity gains, and a gradual alignment with our sustainable 2 percent inflation target."

Following the announcement, the Dow Jones Industrial Average rose 380 points, while the S&P 500 and Nasdaq Composite both logged intraday all-time highs. Treasury yields eased as investors priced in favorable borrowing terms for American home buyers and small businesses heading into the upcoming quarters.`,
    category: "Business",
    author: "Marcus Vance, Chief Financial Editor",
    imageUrl: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=80",
    imageCaption: "Wall Street trading floor reacting to the Federal Reserve interest rate decision.",
    publishedAt: new Date(Date.now() - 1000 * 60 * 65).toISOString(),
    isBreaking: true,
    isFeatured: false,
    isLive: false,
    views: 3180,
    source: "editorial"
  },
  {
    id: "nasa-artemis-lunar-base-module",
    slug: "nasa-artemis-reveals-first-crew-lunar-gateway-module",
    title: "NASA and Commercial Partners Unveil First Habitable Lunar Space Station Module in Florida",
    summary: "Astronauts test high-altitude life support systems at Kennedy Space Center as preparations accelerate for deep-space human exploration.",
    content: `CAPE CANAVERAL, Fla. — Engineers and international astronaut crews gathered at NASA's Kennedy Space Center today for the public unveiling of the primary habitat module for the Lunar Gateway station.

Designed to orbit the Moon and act as a staging platform for surface missions, the pressurized habitat features advanced radiation shielding, autonomous agriculture experiments, and laser-based high-speed communication relays linked directly to Houston Mission Control.

"This is not just another spacecraft; it is humanity's first permanent base station in deep space," said NASA's Associate Administrator during the televised presentation. Testing of docking systems with commercial heavy-lift rockets will continue through the month.`,
    category: "Tech",
    author: "Elena Rostova, Aerospace & Science",
    imageUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80",
    imageCaption: "The Lunar Gateway habitat module undergoing final integration testing at Kennedy Space Center.",
    publishedAt: new Date(Date.now() - 1000 * 60 * 110).toISOString(),
    isBreaking: false,
    isFeatured: false,
    isLive: false,
    views: 2240,
    source: "editorial"
  },
  {
    id: "us-infrastructure-high-speed-rail-california-vegas",
    slug: "california-nevada-high-speed-rail-milestone",
    title: "Groundbreaking 220 MPH Clean-Energy Rail Line Connects Southern California and Las Vegas",
    summary: "Federal infrastructure funds propel the nation's fastest bullet train forward, aiming to eliminate 3 million vehicle trips along Interstate 15 annually.",
    content: `LOS ANGELES — Construction on the Brightline West bullet train reached a crucial milestone this week as heavy track-laying machinery began installing zero-emission high-speed corridors along the Mojave Desert route.

When fully operational, the electric train will whisk passengers between Rancho Cucamonga, California and the Las Vegas Strip in just over two hours, reaching speeds of up to 220 mph (354 km/h).

Transportation Secretary officials emphasized that the project supports thousands of union construction jobs while demonstrating that modern American infrastructure can match global high-speed transit standards.`,
    category: "US",
    author: "Devon Miller, US Transit & Energy",
    imageUrl: "https://images.unsplash.com/photo-1515165562839-978bbcf18277?auto=format&fit=crop&w=1200&q=80",
    imageCaption: "A high-speed train traveling along a modern electrified transit corridor.",
    publishedAt: new Date(Date.now() - 1000 * 60 * 160).toISOString(),
    isBreaking: false,
    isFeatured: false,
    isLive: false,
    views: 1890,
    source: "editorial"
  },
  {
    id: "us-healthcare-breakthrough-cancer-mrna",
    slug: "nih-breakthrough-personalized-mrna-cancer-vaccine",
    title: "NIH Clinical Trials Report 80% Remission Rate in Personalized mRNA Oncology Therapies",
    summary: "Physicians in Boston and Bethesda report groundbreaking clinical data that customizes immunotherapy to individual patient genetic fingerprints.",
    content: `BETHESDA, Md. — Groundbreaking clinical results published by researchers at the National Institutes of Health (NIH) and Dana-Farber Cancer Institute show that customized mRNA cancer vaccines, when combined with checkpoint inhibitors, demonstrated an 80% prolonged remission rate among patients with aggressive solid tumors.

Unlike conventional chemotherapy, the treatment synthesizes synthetic mRNA tailored to a biopsy of the patient's specific tumor cells, training their immune T-cells to identify and neutralize cancer without destroying healthy tissue.

The Food and Drug Administration (FDA) has granted breakthrough therapy designation, speeding the pathway towards broad hospital availability across the country.`,
    category: "Health",
    author: "Dr. Rachel Chen, Medical Contributor",
    imageUrl: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1200&q=80",
    imageCaption: "Medical researchers analyzing molecular sequencing in a biotechnology laboratory.",
    publishedAt: new Date(Date.now() - 1000 * 60 * 220).toISOString(),
    isBreaking: false,
    isFeatured: false,
    isLive: false,
    views: 4120,
    source: "editorial"
  },
  {
    id: "hollywood-box-office-cinema-renaissance",
    slug: "hollywood-summer-box-office-sets-record-turnaround",
    title: "Summer Box Office Shatters Domestic Records with Original Sci-Fi and Animated Blockbusters",
    summary: "Moviegoers flock back to IMAX and traditional theaters in record numbers, generating over $4.2 billion in domestic ticket sales.",
    content: `LOS ANGELES — Defying predictions of streaming dominance, theatrical cinema in North America is enjoying its most lucrative season in over a decade.

According to box office tracking data released Sunday, North American theaters exceeded $4.2 billion in cumulative receipts, fueled by audience demand for high-fidelity large-format experiences, innovative storytelling, and director-driven original productions.

Industry analysts note that young audiences between 18 and 34 represented the largest demographic surge, frequently turning cinema attendance into communal social experiences.`,
    category: "Entertainment",
    author: "Chloe Adams, Culture & Film",
    imageUrl: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80",
    imageCaption: "Historic cinema marquee illuminated during premiere evening in downtown Los Angeles.",
    publishedAt: new Date(Date.now() - 1000 * 60 * 290).toISOString(),
    isBreaking: false,
    isFeatured: false,
    isLive: false,
    views: 1650,
    source: "editorial"
  },
  {
    id: "sports-nfl-championship-preview",
    slug: "nfl-super-bowl-contenders-clash-record-viewership",
    title: "NFL Prime-Time Ratings Surge 14% as Playoff Race Tightens Across AFC and NFC",
    summary: "Record television and streaming audiences tune in for thrilling overtime showdowns, cementing football as America's unrivaled broadcast powerhouse.",
    content: `NEW YORK — National Football League broadcasts reached peak viewership this weekend, averaging 28.4 million viewers across network and digital simulcasts.

With multiple division titles hinging on final-quarter drives and rising quarterback talents rewriting franchise records, advertisers are reporting unprecedented engagement.

League commissioner representatives confirmed that new ultra-low latency 4K camera arrays and enhanced tactical drone footage have significantly improved the at-home viewing experience for fans nationwide.`,
    category: "Sports",
    author: "Tyler Vance, Sports Analyst",
    imageUrl: "https://images.unsplash.com/photo-1566577739112-5180d4bf9390?auto=format&fit=crop&w=1200&q=80",
    imageCaption: "Night football game underway under the stadium lights before a packed crowd.",
    publishedAt: new Date(Date.now() - 1000 * 60 * 350).toISOString(),
    isBreaking: false,
    isFeatured: false,
    isLive: false,
    views: 2980,
    source: "editorial"
  },
  {
    id: "opinion-energy-independence-renewables",
    slug: "opinion-how-clean-energy-boom-strengthens-american-sovereignty",
    title: "Opinion: Why the Clean Energy Boom Is America's Greatest Geopolitical Advantage",
    summary: "Domestic battery gigafactories, solar manufacturing, and advanced nuclear micro-reactors are insulating the US from global fossil supply shocks.",
    content: `When historians evaluate the pivotal economic shifts of the twenty-first century, the rapid reshoring of the American energy supply chain will stand as a defining turning point.

Over the past three years, private and public investments exceeding $250 billion have transformed states from Ohio and Tennessee to Arizona into global hubs of battery manufacturing, next-generation semiconductor fabrication, and clean grid technologies.

Energy security is national security. By generating power domestically through diverse clean sources and regional microgrids, the United States not only curtails emissions but permanently immunizes its manufacturing economy from volatile foreign cartel politics.`,
    category: "Opinion",
    author: "Ambassador David S. Palmer (Ret.)",
    imageUrl: "https://images.unsplash.com/photo-1466611653911-95081537e5b7?auto=format&fit=crop&w=1200&q=80",
    imageCaption: "Wind turbines and solar installations across the American heartland.",
    publishedAt: new Date(Date.now() - 1000 * 60 * 410).toISOString(),
    isBreaking: false,
    isFeatured: false,
    isLive: false,
    views: 1420,
    source: "editorial"
  }
];

const DEFAULT_DB = {
  settings: {
    siteName: "USA NEWS 24",
    tagline: "Live Breaking News & In-Depth American Reporting",
    autoSyncEnabled: true,
    syncIntervalMinutes: 1,
    lastSync: null,
    adminPasscode: "admin123",
    rssFeeds: [
      { name: "NPR US National News", url: "https://feeds.npr.org/1001/rss.xml", enabled: true, category: "US" },
      { name: "CNN Top Stories", url: "http://rss.cnn.com/rss/cnn_topstories.rss", enabled: true, category: "US" },
      { name: "CBS News US", url: "https://www.cbsnews.com/latest/rss/main", enabled: true, category: "US" },
      { name: "CNN Politics", url: "http://rss.cnn.com/rss/cnn_allpolitics.rss", enabled: true, category: "Politics" },
      { name: "NPR Politics", url: "https://feeds.npr.org/1014/rss.xml", enabled: true, category: "Politics" },
      { name: "NPR Business & Economy", url: "https://feeds.npr.org/1006/rss.xml", enabled: true, category: "Business" },
      { name: "CNN Tech", url: "http://rss.cnn.com/rss/cnn_tech.rss", enabled: true, category: "Tech" },
      { name: "NPR Technology & AI", url: "https://feeds.npr.org/1019/rss.xml", enabled: true, category: "Tech" },
      { name: "NPR Culture & Entertainment", url: "https://feeds.npr.org/1008/rss.xml", enabled: true, category: "Entertainment" },
      { name: "Yahoo Sports National", url: "https://sports.yahoo.com/rss/", enabled: true, category: "Sports" },
      { name: "NPR Sports Wire", url: "https://feeds.npr.org/1055/rss.xml", enabled: true, category: "Sports" },
      { name: "NPR Health & Science", url: "https://feeds.npr.org/1128/rss.xml", enabled: true, category: "Health" },
      { name: "NPR American Opinion", url: "https://feeds.npr.org/1057/rss.xml", enabled: true, category: "Opinion" }
    ]
  },
  breakingTicker: "BREAKING NEWS: US Supreme Court delivers landmark 7-2 privacy ruling on AI surveillance • Federal Reserve signals continued economic stability as job growth tops expectations • NASA unveils Artemis lunar module in Florida",
  articles: SEED_ARTICLES
};

const CATEGORY_IMAGES = {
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

function sanitizeArticle(a) {
  if (!a) return a;
  const url = a.imageUrl;
  if (!url || typeof url !== 'string' || url.includes('pixel') || url.includes('tracking') || url.includes('beacon') || url.includes('1x1') || !url.startsWith('http')) {
    const list = CATEGORY_IMAGES[a.category] || CATEGORY_IMAGES.US;
    a.imageUrl = list[Math.floor(Math.random() * list.length)];
  }
  return a;
}

// Safe DB Read/Write helper
class Database {
  constructor() {
    this.data = this.load();
  }

  load() {
    try {
      if (!fs.existsSync(DB_FILE)) {
        this.saveData(DEFAULT_DB);
        return DEFAULT_DB;
      }
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      // Fallback if empty
      if (!parsed.articles || parsed.articles.length === 0) {
        parsed.articles = SEED_ARTICLES;
      }
      parsed.articles.forEach(sanitizeArticle);
      this.saveData(parsed);
      return parsed;
    } catch (err) {
      console.error('[DB] Error loading database:', err);
      return DEFAULT_DB;
    }
  }

  saveData(data) {
    const tmpFile = `${DB_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tmpFile, DB_FILE);
    this.data = data;
  }

  getArticles({ category, search, breaking, featured, limit } = {}) {
    let list = [...this.data.articles];

    if (category && category !== 'All') {
      const catLower = category.toLowerCase();
      list = list.filter(a => a.category && a.category.toLowerCase() === catLower);
    }

    if (breaking === 'true' || breaking === true) {
      list = list.filter(a => a.isBreaking);
    }

    if (featured === 'true' || featured === true) {
      list = list.filter(a => a.isFeatured);
    }

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(a =>
        (a.title && a.title.toLowerCase().includes(q)) ||
        (a.summary && a.summary.toLowerCase().includes(q)) ||
        (a.content && a.content.toLowerCase().includes(q)) ||
        (a.category && a.category.toLowerCase().includes(q))
      );
    }

    // Sort newest first
    list.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

    if (limit && Number(limit) > 0) {
      list = list.slice(0, Number(limit));
    }

    return list.map(sanitizeArticle);
  }

  getArticle(idOrSlug) {
    const article = this.data.articles.find(a => a.id === idOrSlug || a.slug === idOrSlug);
    if (article) {
      sanitizeArticle(article);
      article.views = (article.views || 0) + 1;
      this.saveData(this.data);
    }
    return article ? sanitizeArticle(article) : null;
  }

  createArticle(payload) {
    const slug = (payload.title || 'news-article')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '') + '-' + Math.floor(Math.random() * 10000);

    const newArticle = {
      id: 'art-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
      slug: payload.slug || slug,
      title: payload.title || 'Untitled Story',
      summary: payload.summary || '',
      content: payload.content || '',
      category: payload.category || 'US',
      author: payload.author || 'US News Staff',
      imageUrl: payload.imageUrl || 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=1200&q=80',
      imageCaption: payload.imageCaption || '',
      publishedAt: payload.publishedAt || new Date().toISOString(),
      isBreaking: Boolean(payload.isBreaking),
      isFeatured: Boolean(payload.isFeatured),
      isLive: Boolean(payload.isLive),
      views: 0,
      source: 'editorial',
      sourceUrl: payload.sourceUrl || ''
    };

    // If marked featured, unmark others or keep as lead
    if (newArticle.isFeatured) {
      this.data.articles.forEach(a => { a.isFeatured = false; });
    }

    this.data.articles.unshift(newArticle);
    this.saveData(this.data);
    return newArticle;
  }

  updateArticle(id, updates) {
    const index = this.data.articles.findIndex(a => a.id === id);
    if (index === -1) return null;

    if (updates.isFeatured) {
      this.data.articles.forEach(a => { a.isFeatured = false; });
    }

    this.data.articles[index] = {
      ...this.data.articles[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };

    this.saveData(this.data);
    return this.data.articles[index];
  }

  deleteArticle(id) {
    const prevCount = this.data.articles.length;
    this.data.articles = this.data.articles.filter(a => a.id !== id);
    const deleted = this.data.articles.length < prevCount;
    if (deleted) this.saveData(this.data);
    return deleted;
  }

  getBreakingTicker() {
    return this.data.breakingTicker || DEFAULT_DB.breakingTicker;
  }

  updateBreakingTicker(ticker) {
    this.data.breakingTicker = ticker;
    this.saveData(this.data);
    return this.data.breakingTicker;
  }

  getSettings() {
    return this.data.settings || DEFAULT_DB.settings;
  }

  updateSettings(newSettings) {
    this.data.settings = {
      ...this.data.settings,
      ...newSettings
    };
    this.saveData(this.data);
    return this.data.settings;
  }

  getStats() {
    const articles = this.data.articles;
    const totalViews = articles.reduce((acc, a) => acc + (a.views || 0), 0);
    const breakingCount = articles.filter(a => a.isBreaking).length;
    const categories = {};
    articles.forEach(a => {
      categories[a.category] = (categories[a.category] || 0) + 1;
    });

    return {
      totalArticles: articles.length,
      totalViews,
      breakingCount,
      categories,
      lastSync: this.data.settings.lastSync,
      autoSyncEnabled: this.data.settings.autoSyncEnabled
    };
  }

  batchUpsertRss(items) {
    let addedCount = 0;
    const existingTitles = new Set(this.data.articles.map(a => a.title.toLowerCase().trim()));
    const existingUrls = new Set(this.data.articles.map(a => a.sourceUrl).filter(Boolean));

    for (const item of items) {
      if (!item.title) continue;
      const titleClean = item.title.toLowerCase().trim();
      if (existingTitles.has(titleClean) || (item.link && existingUrls.has(item.link))) {
        continue;
      }

      const slug = (item.title || 'usa-news')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '')
        .slice(0, 60) + '-' + Math.floor(Math.random() * 10000);

      const newArticle = {
        id: 'rss-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
        slug,
        title: item.title,
        summary: item.summary || item.contentSnippet || '',
        content: item.content || item.summary || item.contentSnippet || item.title,
        category: item.category || 'US',
        author: item.creator || item.author || 'US Wire Network',
        imageUrl: item.imageUrl || 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1200&q=80',
        imageCaption: item.imageCaption || (item.feedName ? `Photo via ${item.feedName}` : 'News wire photograph'),
        publishedAt: item.isoDate || item.pubDate || new Date().toISOString(),
        isBreaking: Boolean(item.isBreaking),
        isFeatured: false,
        isLive: false,
        views: Math.floor(Math.random() * 500) + 50,
        source: 'rss',
        sourceUrl: item.link || ''
      };

      this.data.articles.unshift(newArticle);
      existingTitles.add(titleClean);
      if (item.link) existingUrls.add(item.link);
      addedCount++;
    }

    if (addedCount > 0) {
      // Keep database balanced (max 300 articles across all categories)
      if (this.data.articles.length > 300) {
        this.data.articles = this.data.articles.slice(0, 300);
      }
      this.saveData(this.data);
    }

    return addedCount;
  }
}

export const db = new Database();
