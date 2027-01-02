import { XMLParser } from 'fast-xml-parser';
import { Article, NewsTopic } from '@/types/news';

interface FeedSource {
  name: string;
  url: string;
  category: NewsTopic;
  domain: string;
}

const FEED_SOURCES: FeedSource[] = [
  // Technology
  { name: 'BBC News', url: 'http://feeds.bbci.co.uk/news/technology/rss.xml', category: 'technology', domain: 'bbc.com' },
  { name: 'Ars Technica', url: 'https://feeds.arstechnica.com/arstechnica/index', category: 'technology', domain: 'arstechnica.com' },
  { name: 'NYT Technology', url: 'https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml', category: 'technology', domain: 'nytimes.com' },
  
  // World Affairs
  { name: 'BBC World', url: 'http://feeds.bbci.co.uk/news/world/rss.xml', category: 'world', domain: 'bbc.com' },
  { name: 'NYT World', url: 'https://rss.nytimes.com/services/xml/rss/nyt/World.xml', category: 'world', domain: 'nytimes.com' },
  { name: 'NPR News', url: 'https://feeds.npr.org/1004/rss.xml', category: 'world', domain: 'npr.org' },

  // Business & Markets
  { name: 'BBC Business', url: 'http://feeds.bbci.co.uk/news/business/rss.xml', category: 'business', domain: 'bbc.com' },
  { name: 'NYT Business', url: 'https://rss.nytimes.com/services/xml/rss/nyt/Business.xml', category: 'business', domain: 'nytimes.com' },

  // Science & Discovery
  { name: 'BBC Science', url: 'http://feeds.bbci.co.uk/news/science_and_environment/rss.xml', category: 'science', domain: 'bbc.com' },
  { name: 'NYT Science', url: 'https://rss.nytimes.com/services/xml/rss/nyt/Science.xml', category: 'science', domain: 'nytimes.com' },

  // Arts & Culture
  { name: 'NYT Arts', url: 'https://rss.nytimes.com/services/xml/rss/nyt/Arts.xml', category: 'culture', domain: 'nytimes.com' },
  { name: 'BBC Arts', url: 'http://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml', category: 'culture', domain: 'bbc.com' },

  // Health
  { name: 'NYT Health', url: 'https://rss.nytimes.com/services/xml/rss/nyt/Health.xml', category: 'health', domain: 'nytimes.com' },
  { name: 'BBC Health', url: 'http://feeds.bbci.co.uk/news/health/rss.xml', category: 'health', domain: 'bbc.com' },

  // Climate / Environment
  { name: 'NYT Climate', url: 'https://rss.nytimes.com/services/xml/rss/nyt/Climate.xml', category: 'environment', domain: 'nytimes.com' },

  // Opinion / Ideas
  { name: 'NYT Opinion', url: 'https://rss.nytimes.com/services/xml/rss/nyt/Opinion.xml', category: 'opinion', domain: 'nytimes.com' },
];

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  textNodeName: '#text',
  trimValues: true,
});

function stripHtml(html: string): string {
  if (!html) return '';
  // Unwrap CDATA before removing tags so its text survives. Decode
  // escaped angle brackets later to preserve them as literal characters.
  return html
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/gi, '$1')
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    // Collapse whitespace after decoding entities so adjacent nonbreaking spaces become one
    // separator.
    .replace(/\s+/g, ' ')
    .trim();
}

export function upgradeImageUrl(url: string): string {
  if (!url) return url;

  // 1. Upgrade NYT images:
  // NYT feeds often serve mediumSquareAt3X (tight square crop) or low-res thumbnails like mThumb/thumbStandard.
  // Upgrading them to threeByTwoMediumAt2X gives a high-resolution, uncropped 3:2 landscape editorial photo.
  if (url.includes('nytimes.com') || url.includes('nyt.com')) {
    url = url
      .replace(/-mediumSquareAt3X\.(jpg|jpeg|png|webp)/i, '-threeByTwoMediumAt2X.$1')
      .replace(/-mThumb\.(jpg|jpeg|png|webp)/i, '-threeByTwoMediumAt2X.$1')
      .replace(/-thumbStandard\.(jpg|jpeg|png|webp)/i, '-threeByTwoMediumAt2X.$1')
      .replace(/-thumbLarge\.(jpg|jpeg|png|webp)/i, '-threeByTwoMediumAt2X.$1')
      .replace(/-mediumThreeByTwo210\.(jpg|jpeg|png|webp)/i, '-threeByTwoMediumAt2X.$1')
      .replace(/-articleLarge\.(jpg|jpeg|png|webp)/i, '-threeByTwoMediumAt2X.$1');
  }

  // 2. Upgrade BBC thumbnail URLs:
  // BBC feeds produce URLs like:
  // https://ichef.bbci.co.uk/news/240/cpsprodpb/...
  // https://ichef.bbci.co.uk/ace/standard/240/...
  // Upgrading to 1024 provides razor-sharp, high-fidelity photos.
  if (url.includes('bbci.co.uk')) {
    url = url
      .replace(/\/news\/(?:144|240|320|480|640|800)\//, '/news/1024/')
      .replace(/\/ace\/(?:standard|ws)\/(?:144|240|320|480|640)\//, '/ace/standard/1024/');
  }

  return url;
}

function extractImage(item: any): string | undefined {
  let foundUrl: string | undefined;

  // 1. Check media:content (could be array or single object)
  const mediaContent = item['media:content'];
  if (Array.isArray(mediaContent)) {
    // Sort by largest width first to pick highest quality
    const sorted = [...mediaContent].sort((a, b) => {
      // Width attributes arrive as strings. Numeric comparison keeps a 1024-pixel image ahead
      // of a 900-pixel one.
      const wa = parseInt(a['@_width'] || '0', 10);
      const wb = parseInt(b['@_width'] || '0', 10);
      return wb - wa;
    });
    const img = sorted.find((m) => m['@_medium'] === 'image' || m['@_url']);
    if (img && img['@_url']) foundUrl = img['@_url'];
  } else if (mediaContent && mediaContent['@_url']) {
    foundUrl = mediaContent['@_url'];
  }

  // 2. Check media:thumbnail
  if (!foundUrl) {
    const mediaThumb = item['media:thumbnail'];
    if (Array.isArray(mediaThumb)) {
      const sorted = [...mediaThumb].sort((a, b) => {
        const wa = parseInt(a['@_width'] || '0', 10);
        const wb = parseInt(b['@_width'] || '0', 10);
        return wb - wa;
      });
      if (sorted[0] && sorted[0]['@_url']) foundUrl = sorted[0]['@_url'];
    } else if (mediaThumb && mediaThumb['@_url']) {
      foundUrl = mediaThumb['@_url'];
    }
  }

  // 3. Check enclosure
  if (!foundUrl) {
    const enclosure = item.enclosure;
    // An RSS enclosure can contain audio or video. Only image media types qualify as a story
    // thumbnail.
    if (enclosure && enclosure['@_url'] && enclosure['@_type']?.startsWith('image/')) {
      foundUrl = enclosure['@_url'];
    }
  }

  // 4. Check HTML in description or content:encoded
  if (!foundUrl) {
    const htmlContent = item['content:encoded'] || item.description || '';
    if (typeof htmlContent === 'string') {
      const match = htmlContent.match(/<img[^>]+src=["']([^"']+)["']/i);
      if (match && match[1]) {
        foundUrl = match[1];
      }
    }
  }

  if (foundUrl) {
    // Apply the same resolution adjustments regardless of which feed field supplied the URL.
    return upgradeImageUrl(foundUrl);
  }

  return undefined;
}

function generateSimpleId(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    // Coerce each intermediate value to a signed 32-bit integer before processing the next
    // character.
    hash |= 0;
  }
  return 'art_' + Math.abs(hash).toString(36);
}

function estimateReadTime(text: string): number {
  const words = text.split(/\s+/).filter(Boolean).length;
  // Estimate assuming full article is about 4x the summary
  const estimatedFullWords = Math.max(words * 4, 300);
  const minutes = Math.ceil(estimatedFullWords / 200); // 200 words per minute
  // Keep short summaries at two minutes and cap unusually long feed entries at ten for the
  // pace filter.
  return Math.min(Math.max(minutes, 2), 10);
}

export async function fetchFeedArticles(source: FeedSource): Promise<Article[]> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 6000);

  try {
    const res = await fetch(source.url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) MorningPaper/1.0',
        'Accept': 'application/rss+xml, application/xml, text/xml, */*',
      },
      next: { revalidate: 300 }, // Cache server-side for 5 minutes
    });

    // The timer covers waiting for the response. Reading the body and parsing XML happen after
    // cancellation is cleared.
    clearTimeout(timeoutId);

    if (!res.ok) {
      console.warn(`[RSS] Failed to fetch ${source.name}: ${res.status}`);
      return [];
    }

    const xmlText = await res.text();
    const articles = parseRssFeed(xmlText, source.name, source.category, source.domain);
    // Limit each source before merging feeds, so a prolific publisher contributes at most
    // fifteen candidates.
    return articles.slice(0, 15); // Take top 15 from each feed
  } catch (error: any) {
    clearTimeout(timeoutId);
    console.warn(`[RSS Error] ${source.name}: ${error?.message || error}`);
    return [];
  }
}

export function parseRssFeed(
  xmlText: string,
  sourceName: string,
  category: NewsTopic,
  domain?: string
): Article[] {
  const parsed = parser.parse(xmlText);

  // RSS items and Atom entries can both arrive as single objects or arrays.
  let rawItems: any[] = [];
  // Feed parsers can return a single item as an object. Normalize both feed formats before
  // iterating.
  if (parsed.rss && parsed.rss.channel && parsed.rss.channel.item) {
    rawItems = Array.isArray(parsed.rss.channel.item) ? parsed.rss.channel.item : [parsed.rss.channel.item];
  } else if (parsed.feed && parsed.feed.entry) {
    rawItems = Array.isArray(parsed.feed.entry) ? parsed.feed.entry : [parsed.feed.entry];
  }

  const articles: Article[] = [];
  // An explicit domain takes precedence over publisher-name guesses for syndicated stories.
  const resolvedDomain =
    domain ||
    (sourceName.toLowerCase().includes('bbc')
      ? 'bbc.com'
      : sourceName.toLowerCase().includes('nyt') || sourceName.toLowerCase().includes('times')
      ? 'nytimes.com'
      : 'daymark.news');

  for (const item of rawItems) {
    const title = stripHtml(typeof item.title === 'string' ? item.title : item.title?.['#text'] || '');
    // Prefer a publisher's summary when both a description and the full encoded article are
    // available.
    const rawDesc = item.description || item.summary || item['content:encoded'] || '';
    const description = stripHtml(typeof rawDesc === 'string' ? rawDesc : rawDesc?.['#text'] || '');

    let link = '';
    if (typeof item.link === 'string') {
      link = item.link;
    } else if (item.link && item.link['@_href']) {
      link = item.link['@_href'];
    } else if (Array.isArray(item.link)) {
      // Atom can advertise several links. Prefer the alternate page over a link back to the
      // feed itself.
      const alt = item.link.find((l: any) => l['@_rel'] === 'alternate' || !l['@_rel']);
      link = alt ? alt['@_href'] : item.link[0]?.['@_href'] || '';
    }


    // Downstream article cards need a headline and a link to the source.
    if (!title || !link) continue;

    // Undated items inherit the import time, so they can appear near the top of a
    // chronological feed.
    const publishedAt = item.pubDate || item.published || item.updated || new Date().toISOString();
    const imageUrl = extractImage(item);
    const author = item['dc:creator'] || item.author?.name || undefined;
    // Estimate from the original summary before substituting placeholder copy for a missing
    // description.
    const readTime = estimateReadTime(description);

    articles.push({
      // Title edits change article identity even if the destination URL stays the same.
      id: generateSimpleId(link + title),
      title,
      description: description || 'No summary provided. Tap to read the full report.',
      url: link,
      source: {
        name: sourceName,
        domain: resolvedDomain,
      },
      category,
      publishedAt: new Date(publishedAt).toISOString(),
      imageUrl,
      author: author ? stripHtml(author) : undefined,
      readTimeMinutes: readTime,
    });
  }

  return articles;
}

export async function fetchAllNews(selectedTopics?: NewsTopic[]): Promise<Article[]> {
  // An empty topic list requests every desk. A nonempty list is matched against source
  // categories before fetching.
  const sourcesToFetch = selectedTopics && selectedTopics.length > 0
    ? FEED_SOURCES.filter((s) => selectedTopics.includes(s.category))
    : FEED_SOURCES;

  // Run in parallel with Promise.allSettled
  // Wait for every source independently so a rejected request cannot discard successful feeds.
  const results = await Promise.allSettled(sourcesToFetch.map((src) => fetchFeedArticles(src)));

  const allArticles: Article[] = [];
  const seenUrls = new Set<string>();

  // Settled results follow the input order. The first matching feed keeps a shared article
  // regardless of network timing.
  for (const res of results) {
    if (res.status === 'fulfilled') {
      for (const article of res.value) {
        // Deduplicate
        // Dropping the query groups tracking variants but also merges stories distinguished
        // only by query parameters.
        const cleanUrl = article.url.split('?')[0].toLowerCase();
        // A repeated headline can suppress an item from a different URL because both
        // identifiers must be new.
        if (!seenUrls.has(cleanUrl) && !seenUrls.has(article.title.toLowerCase())) {
          seenUrls.add(cleanUrl);
          seenUrls.add(article.title.toLowerCase());
          allArticles.push(article);
        }
      }
    }
  }

  // Sort after duplicate removal so publication time orders the survivors without changing
  // which copy won.
  return allArticles.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
}
