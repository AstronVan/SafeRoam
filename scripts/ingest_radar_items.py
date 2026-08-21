#!/usr/bin/env python3
"""
SafeRoam - Community Radar News Ingestion Pipeline
Fetches news/RSS items and inserts them into the Supabase 'radar_items' table.

Image Extraction Pipeline (Strict Priority Order):
  1. <enclosure url="..." type="image/..."> tag
  2. <media:content url="..."> or <media:thumbnail url="..."> (Media RSS)
  3. <img src="..."> tag embedded inside item description/content HTML
  4. <meta property="og:image"> or <meta name="twitter:image"> from article page
  Fallback: None (null in DB) - Zero fabricated URLs
"""

import os
import sys
import ssl
import json
import re
import uuid
import argparse
import urllib.request
import urllib.parse
from datetime import datetime, timezone
import xml.etree.ElementTree as ET
from html import unescape

# Namespaces for RSS / Media RSS
NAMESPACES = {
    "media": "http://search.yahoo.com/mrss/",
    "content": "http://purl.org/rss/1.0/modules/content/",
    "dc": "http://purl.org/dc/elements/1.1/",
}

# Default SSL context
SSL_CTX = ssl.create_default_context()
SSL_CTX.check_hostname = False
SSL_CTX.verify_mode = ssl.CERT_NONE

HTTP_HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
}


def load_env_credentials():
    """Load Supabase credentials from js/env.js, .env, or system environment."""
    supabase_url = os.environ.get("SUPABASE_URL", "").strip()
    supabase_key = (os.environ.get("SUPABASE_ANON_KEY") or os.environ.get("SUPABASE_KEY", "")).strip()

    # 1. Try reading from js/env.js
    env_js_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "js", "env.js")
    if os.path.exists(env_js_path):
        try:
            with open(env_js_path, "r", encoding="utf-8") as f:
                content = f.read()
                url_m = re.search(r'SUPABASE_URL\s*:\s*["\']([^"\']+)["\']', content)
                key_m = re.search(r'SUPABASE_ANON_KEY\s*:\s*["\']([^"\']+)["\']', content)
                if url_m and not supabase_url:
                    supabase_url = url_m.group(1).strip()
                if key_m and not supabase_key:
                    supabase_key = key_m.group(1).strip()
        except Exception:
            pass

    # 2. Try reading from root .env
    env_file_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), ".env")
    if os.path.exists(env_file_path):
        try:
            with open(env_file_path, "r", encoding="utf-8") as f:
                for line in f:
                    line = line.strip()
                    if not line or line.startswith("#"):
                        continue
                    if "=" in line:
                        k, v = line.split("=", 1)
                        k = k.strip()
                        v = v.strip().strip('"').strip("'")
                        if (k == "SUPABASE_URL" or k.endswith("_SUPABASE_URL")) and not supabase_url:
                            supabase_url = v
                        if (k in ("SUPABASE_ANON_KEY", "SUPABASE_KEY") or k.endswith("_SUPABASE_ANON_KEY")) and not supabase_key:
                            supabase_key = v
        except Exception:
            pass

    # Clean Supabase URL (strip /rest/v1 if appended, ensure scheme, strip whitespace)
    if supabase_url:
        supabase_url = supabase_url.strip()
        supabase_url = re.sub(r"/rest/v1/?$", "", supabase_url).rstrip("/")
        if supabase_url and not supabase_url.startswith("http://") and not supabase_url.startswith("https://"):
            supabase_url = f"https://{supabase_url}"

    if supabase_key:
        supabase_key = supabase_key.strip()

    return supabase_url, supabase_key


def resolve_article_url(url):
    """If url is a Google News redirect URL, resolve to target publisher URL."""
    if not url:
        return ""
    if "news.google.com" in url:
        try:
            req = urllib.request.Request(url, headers=HTTP_HEADERS)
            with urllib.request.urlopen(req, context=SSL_CTX, timeout=6.0) as resp:
                final_url = resp.geturl()
                if "news.google.com" not in final_url:
                    print(f"      [Diagnostic] Resolved HTTP redirect to: {final_url}")
                    return final_url
                # Parse HTML for outbound link
                html = resp.read(65536).decode("utf-8", errors="ignore")
                link_match = re.search(r'<a[^>]+href=["\'](https?://(?!news\.google|www\.google)[^"\']+)["\']', html)
                if link_match:
                    found_url = link_match.group(1)
                    print(f"      [Diagnostic] Resolved HTML <a href> redirect to: {found_url}")
                    return found_url
                cwiz_m = re.search(r'data-n-au=["\'](https?://[^"\']+)["\']', html)
                if cwiz_m:
                    found_url = cwiz_m.group(1)
                    print(f"      [Diagnostic] Resolved data-n-au redirect to: {found_url}")
                    return found_url
                print(f"      [Diagnostic] Could not find outbound publisher link in Google News redirect page (Page length: {len(html)} bytes)")
        except Exception as e:
            print(f"      [Diagnostic] Google News redirect resolution failed with exception: {type(e).__name__} - {e}")
    return url


def extract_image_url(item_elem, article_url=None, fetch_page=True):
    """
    Extracts image URL using strict 4-tier priority order:
      Priority 1: <enclosure url="..." type="image/...">
      Priority 2: <media:content url="..."> or <media:thumbnail url="...">
      Priority 3: <img src="..."> embedded inside description / content:encoded HTML
      Priority 4: <meta property="og:image"> or <meta name="twitter:image"> from article page
      Fallback: None
    """
    title_text = item_elem.find("title").text if item_elem.find("title") is not None else "Unknown"
    print(f"\n  [Image Extraction Diagnostics for: '{title_text[:45]}...']")

    # -------------------------------------------------------------------------
    # Priority 1: <enclosure> tag
    # -------------------------------------------------------------------------
    enclosure = item_elem.find("enclosure")
    if enclosure is not None:
        enc_url = enclosure.get("url", "").strip()
        enc_type = enclosure.get("type", "").lower()
        if enc_url and (not enc_type or enc_type.startswith("image/")):
            if enc_url.startswith("http://") or enc_url.startswith("https://"):
                print(f"    -> Priority 1 SUCCESS: Found <enclosure> URL: {enc_url}")
                return enc_url
    print("    -> Priority 1 (<enclosure>): None found in RSS XML")

    # -------------------------------------------------------------------------
    # Priority 2: <media:content> or <media:thumbnail> tag
    # -------------------------------------------------------------------------
    found_media = False
    for tag_name in ("{http://search.yahoo.com/mrss/}content", "media:content"):
        for media_node in item_elem.findall(tag_name):
            m_url = media_node.get("url", "").strip()
            m_type = media_node.get("type", "").lower()
            m_medium = media_node.get("medium", "").lower()
            if m_url and (m_medium == "image" or not m_type or m_type.startswith("image/")):
                if m_url.startswith("http://") or m_url.startswith("https://"):
                    print(f"    -> Priority 2 SUCCESS: Found <media:content> URL: {m_url}")
                    return m_url

    for tag_name in ("{http://search.yahoo.com/mrss/}thumbnail", "media:thumbnail"):
        thumb_node = item_elem.find(tag_name)
        if thumb_node is not None:
            t_url = thumb_node.get("url", "").strip()
            if t_url and (t_url.startswith("http://") or t_url.startswith("https://")):
                print(f"    -> Priority 2 SUCCESS: Found <media:thumbnail> URL: {t_url}")
                return t_url
    print("    -> Priority 2 (<media:content>/thumbnail): None found in RSS XML")

    # -------------------------------------------------------------------------
    # Priority 3: <img src="..."> in <description> or <content:encoded>
    # -------------------------------------------------------------------------
    html_snippets = []
    desc_node = item_elem.find("description")
    if desc_node is not None and desc_node.text:
        html_snippets.append(desc_node.text)

    content_node = item_elem.find("{http://purl.org/rss/1.0/modules/content/}encoded")
    if content_node is not None and content_node.text:
        html_snippets.append(content_node.text)

    found_img_tag = False
    for snippet in html_snippets:
        if not snippet or "<img" not in snippet:
            continue
        raw_html = unescape(snippet)
        img_match = re.search(r'<img[^>]+src=["\']([^"\']+)["\']', raw_html, re.IGNORECASE)
        if img_match:
            candidate_url = img_match.group(1).strip()
            if candidate_url.startswith("http://") or candidate_url.startswith("https://"):
                if "tracking" not in candidate_url.lower() and "pixel" not in candidate_url.lower():
                    print(f"    -> Priority 3 SUCCESS: Found <img> in description: {candidate_url}")
                    return candidate_url
                else:
                    print(f"    -> Priority 3 Ignored tracking pixel: {candidate_url}")
    print("    -> Priority 3 (<img> in description/content): None found")

    # -------------------------------------------------------------------------
    # Priority 4: Article page OpenGraph / Twitter Image meta tag
    # -------------------------------------------------------------------------
    if fetch_page and article_url:
        print(f"    -> Priority 4: Attempting article page fetch for URL: {article_url[:60]}...")
        resolved_url = resolve_article_url(article_url)
        print(f"    -> Priority 4: Target resolved URL: {resolved_url[:60]}...")
        if resolved_url and (resolved_url.startswith("http://") or resolved_url.startswith("https://")):
            try:
                req = urllib.request.Request(resolved_url, headers=HTTP_HEADERS)
                with urllib.request.urlopen(req, context=SSL_CTX, timeout=6.0) as resp:
                    page_bytes = resp.read(65536)
                    page_text = page_bytes.decode("utf-8", errors="ignore")

                    og_m = re.search(r'<meta[^>]+(?:property|name)=["\'](?:og:image|twitter:image|image)["\'][^>]+content=["\']([^"\']+)["\']', page_text, re.IGNORECASE)
                    if not og_m:
                        og_m = re.search(r'<meta[^>]+content=["\']([^"\']+)["\'][^>]+(?:property|name)=["\'](?:og:image|twitter:image|image)["\']', page_text, re.IGNORECASE)

                    if og_m:
                        meta_img = unescape(og_m.group(1).strip())
                        if meta_img.startswith("http://") or meta_img.startswith("https://"):
                            print(f"    -> Priority 4 SUCCESS: Found og:image/twitter:image: {meta_img}")
                            return meta_img
                    else:
                        print(f"    -> Priority 4 FAILED: No og:image or twitter:image found in page HTML (fetched {len(page_bytes)} bytes)")
            except Exception as page_err:
                print(f"    -> Priority 4 FAILED with exception: {type(page_err).__name__} - {page_err}")
    else:
        print("    -> Priority 4: fetch_page is False or article_url is empty")

    print("    -> FINAL RESULT: No image found across any priority tiers (returning None)")
    return None


def fetch_rss_feed_items(feed_url, default_category="scam", limit=10):
    """Fetches RSS XML and parses items matching the radar_items schema."""
    items_parsed = []
    try:
        req = urllib.request.Request(feed_url, headers=HTTP_HEADERS)
        with urllib.request.urlopen(req, context=SSL_CTX, timeout=8.0) as resp:
            xml_data = resp.read().decode("utf-8", errors="replace")
            root = ET.fromstring(xml_data)

            channel = root.find("channel")
            if channel is None:
                return []

            for item_elem in channel.findall("item")[:limit]:
                title_elem = item_elem.find("title")
                link_elem = item_elem.find("link")
                desc_elem = item_elem.find("description")
                pub_elem = item_elem.find("pubDate")
                source_elem = item_elem.find("source")

                headline = title_elem.text.strip() if title_elem is not None and title_elem.text else "Untitled Incident"
                source_url = link_elem.text.strip() if link_elem is not None and link_elem.text else ""

                # Extract source publisher name
                source_name = "Verified Source"
                if source_elem is not None and source_elem.text:
                    source_name = source_elem.text.strip()
                elif " - " in headline:
                    parts = headline.rsplit(" - ", 1)
                    source_name = parts[-1].strip()
                    headline = parts[0].strip()

                # Clean description text
                raw_desc = desc_elem.text.strip() if desc_elem is not None and desc_elem.text else ""
                clean_desc = re.sub(r"<[^>]+>", " ", raw_desc)
                clean_desc = re.sub(r"\s+", " ", clean_desc).strip()
                if not clean_desc or clean_desc == headline:
                    clean_desc = f"Reported by {source_name}: {headline}"

                # Parse publication date to ISO 8601
                published_at = datetime.now(timezone.utc).isoformat()
                if pub_elem is not None and pub_elem.text:
                    try:
                        from email.utils import parsedate_to_datetime
                        dt = parsedate_to_datetime(pub_elem.text)
                        published_at = dt.astimezone(timezone.utc).isoformat()
                    except Exception:
                        pass

                # Extract image URL with priority pipeline
                image_url = extract_image_url(item_elem, article_url=source_url, fetch_page=True)

                record = {
                    "id": str(uuid.uuid4()),
                    "city": "Delhi",
                    "category": default_category,
                    "location_tag": None,
                    "headline": headline,
                    "description": clean_desc,
                    "hashtags": [f"#{default_category.capitalize()}", "#Delhi", "#SafeRoam"],
                    "image_url": image_url,
                    "source_url": source_url,
                    "source_name": source_name,
                    "safety_tip": None,
                    "likes": 0,
                    "published_at": published_at,
                    "fetched_at": datetime.now(timezone.utc).isoformat(),
                }
                items_parsed.append(record)
    except Exception as err:
        print(f"[Error fetching feed '{feed_url}']: {err}", file=sys.stderr)

    return items_parsed


def insert_records_to_supabase(records, supabase_url, supabase_key, dry_run=False):
    """Inserts or upserts records into Supabase 'radar_items' table."""
    if not records:
        print("No records to insert.")
        return

    if dry_run:
        print("\n--- [DRY RUN PREVIEW - NO DATABASE CHANGES] ---")
        for i, rec in enumerate(records):
            img_status = rec['image_url'] if rec['image_url'] else "(null - no image found)"
            print(f"{i+1}. [{rec['category']}] {rec['headline'][:50]}...")
            print(f"   Source: {rec['source_name']}")
            print(f"   Image URL: {img_status}")
            print(f"   Published: {rec['published_at']}\n")
        return

    if not supabase_url or not supabase_key:
        print("Error: SUPABASE_URL or SUPABASE_ANON_KEY is missing. Check js/env.js or .env.", file=sys.stderr)
        sys.exit(1)

    rest_endpoint = f"{supabase_url}/rest/v1/radar_items"
    headers = {
        "apikey": supabase_key,
        "Authorization": f"Bearer {supabase_key}",
        "Content-Type": "application/json",
        "Prefer": "return=minimal",
    }

    try:
        req = urllib.request.Request(
            rest_endpoint,
            data=json.dumps(records).encode("utf-8"),
            headers=headers,
            method="POST"
        )
        with urllib.request.urlopen(req, context=SSL_CTX) as resp:
            print(f"Successfully inserted {len(records)} records into 'radar_items' (HTTP {resp.status})!")
            for i, rec in enumerate(records):
                print(f"  {i+1}. {rec['headline'][:40]}... -> image_url: {rec['image_url']}")
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8")
        print(f"Supabase Insertion Error (HTTP {e.code}): {err_body}", file=sys.stderr)
        sys.exit(1)


def main():
    parser = argparse.ArgumentParser(description="Ingest news RSS items into Supabase 'radar_items' table.")
    parser.add_argument("--limit", type=int, default=3, help="Max items to fetch per feed (default: 3 for small batch testing)")
    parser.add_argument("--dry-run", action="store_true", help="Print extracted items and image_urls without inserting to DB")
    parser.add_argument("--category", type=str, default="scam", help="Category for fetched items (scam, activities, places, food, tools)")
    args = parser.parse_args()

    supabase_url, supabase_key = load_env_credentials()
    print(f"DEBUG: URL length={len(supabase_url)}, repr={repr(supabase_url)}", file=sys.stderr)
    print(f"SafeRoam Radar Ingestion Pipeline")
    print(f"Supabase Endpoint: {supabase_url if supabase_url else 'Not found'}")
    print(f"Batch Limit: {args.limit} items | Dry-Run: {args.dry_run}")

    # Standard RSS feed for Delhi tourism & incident news
    query_encoded = urllib.parse.quote(f"Delhi {args.category} tourism")
    feed_url = f"https://news.google.com/rss/search?q={query_encoded}&hl=en-IN&gl=IN&ceid=IN:en"

    print(f"\nFetching feed: {feed_url}...")
    records = fetch_rss_feed_items(feed_url, default_category=args.category, limit=args.limit)
    print(f"Fetched {len(records)} items.")

    insert_records_to_supabase(records, supabase_url, supabase_key, dry_run=args.dry_run)


if __name__ == "__main__":
    main()
