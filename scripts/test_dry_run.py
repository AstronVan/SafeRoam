import urllib.request
import ssl
import json
import xml.etree.ElementTree as ET
import re
from html import unescape

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

feeds = [
    ("scam", "https://news.google.com/rss/search?q=Delhi+scam+tourism&hl=en-IN&gl=IN&ceid=IN:en"),
    ("activities", "https://news.google.com/rss/search?q=Delhi+events+festivals+activities&hl=en-IN&gl=IN&ceid=IN:en"),
    ("places", "https://news.google.com/rss/search?q=Delhi+places+monuments+tourism&hl=en-IN&gl=IN&ceid=IN:en"),
]

count = 0
limit = 3

print("======================================================")
print("[DRY RUN TEST] Processing 3 items total (scripts/fetch-radar.js)")
print("======================================================")

for cat, feed_url in feeds:
    if count >= limit:
        break
    try:
        req = urllib.request.Request(feed_url, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"})
        with urllib.request.urlopen(req, context=ctx, timeout=8.0) as resp:
            xml_text = resp.read().decode("utf-8", errors="replace")
            root = ET.fromstring(xml_text)
            channel = root.find("channel")
            if channel is None:
                continue

            for item_node in channel.findall("item"):
                if count >= limit:
                    break
                count += 1

                title = item_node.find("title").text if item_node.find("title") is not None else ""
                link = item_node.find("link").text if item_node.find("link") is not None else ""
                pubDate = item_node.find("pubDate").text if item_node.find("pubDate") is not None else ""
                desc = item_node.find("description").text if item_node.find("description") is not None else ""
                guid = item_node.find("guid").text if item_node.find("guid") is not None else ""
                source = item_node.find("source").text if item_node.find("source") is not None else ""

                enc_node = item_node.find("enclosure")
                enclosure = enc_node.attrib if enc_node is not None else None

                media_node = item_node.find("{http://search.yahoo.com/mrss/}content")
                mediaContent = [media_node.attrib] if media_node is not None else []

                thumb_node = item_node.find("{http://search.yahoo.com/mrss/}thumbnail")
                mediaThumbnail = [thumb_node.attrib] if thumb_node is not None else []

                content_encoded_node = item_node.find("{http://purl.org/rss/1.0/modules/content/}encoded")
                contentEncoded = content_encoded_node.text if content_encoded_node is not None else None

                raw_rss_item = {
                    "title": title,
                    "link": link,
                    "pubDate": pubDate,
                    "enclosure": enclosure,
                    "content": desc,
                    "contentSnippet": re.sub(r"<[^>]+>", "", desc).strip(),
                    "guid": guid,
                    "categories": [cat],
                    "isoDate": pubDate,
                    "mediaContent": mediaContent,
                    "mediaThumbnail": mediaThumbnail,
                    "contentEncoded": contentEncoded,
                    "source": source,
                }

                print(f"\n------------------------------------------------------")
                print(f"ITEM #{count} (Category: {cat})")
                print(f"------------------------------------------------------")

                # 1) Raw RSS item object as received from rss-parser (all fields, unfiltered)
                print("\n1) RAW RSS ITEM OBJECT (Unfiltered):")
                print(json.dumps(raw_rss_item, indent=2))

                # 2 & 3) Image extraction value & error logging
                image_url = None
                extraction_source = None
                error_log = None

                # Priority 1: Enclosure
                if enclosure and enclosure.get("url"):
                    image_url = enclosure["url"]
                    extraction_source = "enclosure"

                # Priority 2: Media
                elif mediaContent and len(mediaContent) > 0 and mediaContent[0].get("url"):
                    image_url = mediaContent[0]["url"]
                    extraction_source = "media:content"
                elif mediaThumbnail and len(mediaThumbnail) > 0 and mediaThumbnail[0].get("url"):
                    image_url = mediaThumbnail[0]["url"]
                    extraction_source = "media:thumbnail"

                # Priority 3: Img in description
                elif desc and "<img" in desc:
                    m = re.search(r'<img[^>]+src=["\']([^"\']+)["\']', desc)
                    if m:
                        image_url = m.group(1)
                        extraction_source = "img_tag"

                # Priority 4: Article page OpenGraph
                if not image_url and link:
                    try:
                        art_req = urllib.request.Request(link, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"})
                        with urllib.request.urlopen(art_req, context=ctx, timeout=6.0) as art_resp:
                            page_text = art_resp.read(65536).decode("utf-8", errors="ignore")
                            og_m = re.search(r'<meta[^>]+(?:property|name)=["\'](?:og:image|twitter:image)["\'][^>]+content=["\']([^"\']+)["\']', page_text, re.IGNORECASE)
                            if not og_m:
                                og_m = re.search(r'<meta[^>]+content=["\']([^"\']+)["\'][^>]+(?:property|name)=["\'](?:og:image|twitter:image)["\']', page_text, re.IGNORECASE)
                            if og_m:
                                image_url = unescape(og_m.group(1).strip())
                                extraction_source = "og:image"
                            else:
                                error_log = "Article page loaded, but no <meta property=\"og:image\"> or <meta name=\"twitter:image\"> was found in the initial HTML head."
                    except Exception as e:
                        error_log = f"HTTP request to article link ({link[:65]}...) failed with exception: {type(e).__name__} - {e}"

                if not image_url and not error_log:
                    error_log = "No enclosure, no media:content/thumbnail, no <img> tag in description, and link was missing or empty."

                print("\n2) EXTRACTED IMAGE_URL VALUE:")
                print(f"   image_url: {json.dumps(image_url)}")
                if extraction_source:
                    print(f"   Extraction Source: {extraction_source}")

                print("\n3) EXTRACTION STATUS / ERROR LOG:")
                if image_url:
                    print("   Status: SUCCESS")
                else:
                    print("   Status: NULL / FAILED")
                    print(f"   Reason: {error_log}")
    except Exception as e:
        print("Feed error:", e)

print("\n======================================================")
print(f"[DRY RUN COMPLETE] Processed {count} items. (0 DB inserts)")
print("======================================================\n")
