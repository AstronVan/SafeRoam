/**
 * SafeRoam - fetch-radar.js
 * RSS Ingestion & Diagnostic Dry-Run for radar_items
 */

const RSSParser = require("rss-parser");

const parser = new RSSParser({
  customFields: {
    item: [
      ["media:content", "mediaContent", { keepArray: true }],
      ["media:thumbnail", "mediaThumbnail", { keepArray: true }],
      ["enclosure", "enclosure"],
      ["content:encoded", "contentEncoded"],
    ],
  },
});

const FEEDS = [
  { category: "scam", url: "https://news.google.com/rss/search?q=Delhi+scam+tourism&hl=en-IN&gl=IN&ceid=IN:en" },
  { category: "activities", url: "https://news.google.com/rss/search?q=Delhi+events+festivals+activities&hl=en-IN&gl=IN&ceid=IN:en" },
  { category: "places", url: "https://news.google.com/rss/search?q=Delhi+places+monuments+tourism&hl=en-IN&gl=IN&ceid=IN:en" },
];

async function extractImageUrl(item) {
  // Priority 1: <enclosure>
  if (item.enclosure && item.enclosure.url) {
    return { url: item.enclosure.url, source: "enclosure", error: null };
  }

  // Priority 2: <media:content> or <media:thumbnail>
  if (item.mediaContent && item.mediaContent.length > 0) {
    const m = item.mediaContent[0];
    const mUrl = m.$ ? m.$.url : m.url;
    if (mUrl) return { url: mUrl, source: "media:content", error: null };
  }
  if (item.mediaThumbnail && item.mediaThumbnail.length > 0) {
    const t = item.mediaThumbnail[0];
    const tUrl = t.$ ? t.$.url : t.url;
    if (tUrl) return { url: tUrl, source: "media:thumbnail", error: null };
  }

  // Priority 3: <img> tag in description / content:encoded
  const htmlContent = (item.contentEncoded || "") + " " + (item.description || "") + " " + (item.content || "");
  const imgMatch = htmlContent.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (imgMatch && imgMatch[1]) {
    const candidate = imgMatch[1];
    if (!candidate.includes("tracking") && !candidate.includes("pixel")) {
      return { url: candidate, source: "img_tag", error: null };
    }
  }

  // Priority 4: Article page OpenGraph / Twitter image meta tag
  if (item.link) {
    try {
      const resp = await fetch(item.link, {
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" },
        signal: AbortSignal.timeout(5000),
      });
      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status} ${resp.statusText}`);
      }
      const html = await resp.text();
      const ogMatch = html.match(/<meta[^>]+(?:property|name)=["'](?:og:image|twitter:image)["'][^>]+content=["']([^"']+)["']/i) ||
                      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["'](?:og:image|twitter:image)["']/i);
      if (ogMatch && ogMatch[1]) {
        return { url: ogMatch[1], source: "og:image", error: null };
      } else {
        return { url: null, source: null, error: "No og:image or twitter:image meta tags found in article HTML" };
      }
    } catch (err) {
      return { url: null, source: null, error: `Article fetch failed: ${err.message}` };
    }
  }

  return { url: null, source: null, error: "No image found in raw RSS item and no valid link to scrape" };
}

async function runDryRun(limit = 3) {
  console.log(`\n======================================================`);
  console.log(`[DRY RUN TEST] Processing ${limit} items total`);
  console.log(`======================================================\n`);

  let count = 0;

  for (const feedConfig of FEEDS) {
    if (count >= limit) break;

    try {
      const feed = await parser.parseURL(feedConfig.url);

      for (const item of feed.items) {
        if (count >= limit) break;
        count++;

        console.log(`\n------------------------------------------------------`);
        console.log(`ITEM #${count} (Category: ${feedConfig.category})`);
        console.log(`------------------------------------------------------`);

        // 1) Raw RSS item object as received from rss-parser (all fields, unfiltered)
        console.log(`\n1) RAW RSS ITEM OBJECT (Unfiltered):`);
        console.log(JSON.stringify(item, null, 2));

        // 2 & 3) Image extraction value and error logging
        console.log(`\n2) EXTRACTED IMAGE_URL VALUE:`);
        const extraction = await extractImageUrl(item);
        console.log(`   image_url: ${extraction.url ? JSON.stringify(extraction.url) : "null"}`);
        if (extraction.source) {
          console.log(`   Extraction source: ${extraction.source}`);
        }

        console.log(`\n3) EXTRACTION STATUS / ERROR LOG:`);
        if (extraction.url) {
          console.log(`   Status: SUCCESS`);
        } else {
          console.log(`   Status: NULL / FAILED`);
          console.log(`   Detailed Reason: ${extraction.error}`);
        }
      }
    } catch (feedErr) {
      console.error(`Feed fetch error (${feedConfig.url}):`, feedErr.message);
    }
  }

  console.log(`\n======================================================`);
  console.log(`[DRY RUN COMPLETE] Processed ${count} items. (0 DB inserts)`);
  console.log(`======================================================\n`);
}

runDryRun(3);
