/**
 * SafeRoam - Supabase Client Bridge & Data Service
 * 
 * Secure initialization using public anon keys and environment variables.
 * Handles fetching, mapping, and lifecycle synchronization of Community Radar items.
 */

import {
  supabase,
  isSupabaseConfigured,
  initSupabase,
  getEnvironmentVariable,
  tryLoadLocalEnvFile
} from "../lib/supabaseClient.js";

/**
 * Format relative timestamps (e.g., '2m ago', '3h ago', '2d ago')
 */
export function formatRelativeTime(dateString) {
  if (!dateString) return "Recently";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "Recently";

  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return "Just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)}d ago`;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

/**
 * Category fallback imagery pools when image_url is null in database (5 curated placeholder images per category)
 */
export const CATEGORY_FALLBACK_POOLS = {
  SCAMS: [
    "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=800&q=80", // Delhi Red Fort alert zone
    "https://images.unsplash.com/photo-1599813393081-b514d4a8c919?auto=format&fit=crop&w=800&q=80", // Auto rickshaw transit fare alert
    "https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=800&q=80", // Bustling street market advisory
    "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=800&q=80", // Railway & transit security hub
    "https://images.unsplash.com/photo-1517404215738-15263e9f9178?auto=format&fit=crop&w=800&q=80", // Cyber fraud & digital safety
  ],
  ACTIVITIES: [
    "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=800&q=80", // Classical cultural arts festival
    "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=80", // Studio pottery & handcrafts
    "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80", // Sunrise heritage yoga walk
    "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80", // Live indie music & night events
    "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=800&q=80", // Heritage guided walking tour
  ],
  PLACES: [
    "https://images.unsplash.com/photo-1592635196078-9fdc757f27f4?auto=format&fit=crop&w=800&q=80", // Mughal architecture & monuments
    "https://images.unsplash.com/photo-1585136917192-3a81f33f1146?auto=format&fit=crop&w=800&q=80", // Lodhi public art murals
    "https://images.unsplash.com/photo-1588416936097-41850ab3d86d?auto=format&fit=crop&w=800&q=80", // Historic stepwell reservoir
    "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=800&q=80", // Ancient garden sanctuary
    "https://images.unsplash.com/photo-1580977276076-ae4b7c933242?auto=format&fit=crop&w=800&q=80", // Old Delhi haveli rooftop
  ],
  FOOD: [
    "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80", // Traditional North Indian thali
    "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80", // Fresh fried samosas & snacks
    "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80", // Heritage tandoori delicacies
    "https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=800&q=80", // Old Delhi street chaat
    "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80", // Authentic slow-cooked curry & naan
  ],
  TOOLS: [
    "https://images.unsplash.com/photo-1512428559087-560fa5ceab42?auto=format&fit=crop&w=800&q=80", // Spatial safety GPS radar
    "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=800&q=80", // Digital cartography & safe routes
    "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80", // Real-time threat detection
    "https://images.unsplash.com/photo-1555774698-0b77e0d5fac6?auto=format&fit=crop&w=800&q=80", // Verified fair-fare digital payment
    "https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?auto=format&fit=crop&w=800&q=80", // Emergency 24/7 hotline helpline
  ],
};

/**
 * Randomly select a placeholder image from the category's array
 * Uses deterministic hashing when seedId is provided so the image stays consistent per card across re-renders
 */
export function getRandomCategoryFallbackImage(category, seedId = null) {
  const norm = (category || "SCAMS").toString().toUpperCase().trim();
  const pool = CATEGORY_FALLBACK_POOLS[norm] || CATEGORY_FALLBACK_POOLS.SCAMS;

  if (seedId) {
    let hash = 0;
    const str = String(seedId);
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    const index = Math.abs(hash) % pool.length;
    return pool[index];
  }

  const randomIndex = Math.floor(Math.random() * pool.length);
  return pool[randomIndex];
}

/**
 * Map raw Supabase database row ('radar_items') to Community Radar Flashcard Schema
 * 
 * Real Schema Fields on 'radar_items':
 * - id -> report.id (UUID string)
 * - city -> report.location fallback (String, e.g. 'Delhi')
 * - category -> report.category ('scam', 'activities', 'places', 'food', 'tools')
 * - location_tag -> report.location (String or null)
 * - headline -> report.title (String)
 * - description -> report.description (String)
 * - hashtags -> report.hashtags (Array, JSON string, or null)
 * - image_url -> report.image (String or null)
 * - source_url -> report.url (String)
 * - source_name -> report.author.name (String, e.g. 'Hindustan Times')
 * - safety_tip -> report.safetyTip (String or null)
 * - likes -> report.likes (Integer)
 * - published_at -> report.createdAt & report.author.timeAgo (ISO string)
 * - fetched_at -> secondary timestamp fallback
 */
export function mapSupabaseToRadarReport(row) {
  if (!row) return null;

  // 1. Category Normalization & Color Token Mapping
  const categoryRaw = (row.category || "SCAM").toString().toUpperCase().trim();
  let normalizedCategory = categoryRaw;
  if (categoryRaw === "SCAM") normalizedCategory = "SCAMS";
  if (categoryRaw === "ACTIVITY") normalizedCategory = "ACTIVITIES";
  if (categoryRaw === "PLACE") normalizedCategory = "PLACES";
  if (categoryRaw === "TOOL") normalizedCategory = "TOOLS";

  let categoryColor = "#ef4444";
  if (normalizedCategory === "TOOLS") categoryColor = "#10b981";
  if (normalizedCategory === "ACTIVITIES") categoryColor = "#a855f7";
  if (normalizedCategory === "PLACES") categoryColor = "#3b82f6";
  if (normalizedCategory === "FOOD") categoryColor = "#f97316";

  // 2. Location (location_tag || city || 'Delhi')
  const location = row.location_tag || row.city || row.location || "Delhi";

  // 3. Hashtags Normalization
  let hashtags = [];
  if (Array.isArray(row.hashtags)) {
    hashtags = row.hashtags;
  } else if (typeof row.hashtags === "string") {
    try {
      const parsed = JSON.parse(row.hashtags);
      if (Array.isArray(parsed)) hashtags = parsed;
      else hashtags = row.hashtags.split(",").map((s) => s.trim()).filter(Boolean);
    } catch (e) {
      hashtags = row.hashtags.split(",").map((s) => s.trim()).filter(Boolean);
    }
  }
  if (hashtags.length === 0) {
    hashtags = [`#${location.replace(/\s+/g, "")}`, `#${normalizedCategory}`, `#SafeTravel`];
  }

  // 4. Author & Source Information
  const authorName = row.source_name || row.author_name || "Verified Local Source";
  const authorInitials = authorName
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "SR";

  const rawCreatedAt = row.published_at || row.fetched_at || row.created_at;
  const recordId = row.id != null ? String(row.id) : `radar-${Math.random().toString(36).substr(2, 9)}`;

  // 5. Image URL with randomized category fallback pool
  const fallbackImage = getRandomCategoryFallbackImage(normalizedCategory, recordId);
  const image = row.image_url || row.image || fallbackImage;

  return {
    id: recordId,
    category: normalizedCategory,
    categoryColor: row.category_color || categoryColor,
    location: location,
    title: row.headline || row.title || "Community Incident Report",
    image: image,
    description: row.description || row.content || row.summary || "",
    safetyTip: row.safety_tip || row.safetyTip || null,
    hashtags: hashtags,
    author: {
      name: authorName,
      avatar: row.author_avatar || fallbackImage,
      initials: authorInitials,
      timeAgo: formatRelativeTime(rawCreatedAt),
    },
    likes: typeof row.likes === "number" ? row.likes : 0,
    url: row.source_url || row.url || null,
    createdAt: rawCreatedAt || new Date().toISOString(),
  };
}

const ALL_RADAR_CATEGORIES = ["SCAMS", "ACTIVITIES", "PLACES", "FOOD", "TOOLS"];

/**
 * Fetch a balanced mix across all 5 categories (1-2 items per category per batch of 6)
 * using parallel range queries for each category slice.
 */
async function fetchBalancedAllCategories(activeClient, tableName, offset = 0, limit = 6) {
  const fromIndex = Math.max(0, parseInt(offset) || 0);
  const pageSize = Math.max(1, parseInt(limit) || 6);

  // Map each global slot in [0 ... fromIndex + pageSize - 1] to a category in round-robin order
  const categoryRequests = {};
  ALL_RADAR_CATEGORIES.forEach((cat) => {
    categoryRequests[cat] = {
      priorCount: 0,
      neededCount: 0,
      slotIndices: [], // batch relative slots (0 ... pageSize - 1)
    };
  });

  for (let i = 0; i < fromIndex + pageSize; i++) {
    const cat = ALL_RADAR_CATEGORIES[i % ALL_RADAR_CATEGORIES.length];
    if (i < fromIndex) {
      categoryRequests[cat].priorCount++;
    } else {
      const batchSlot = i - fromIndex;
      categoryRequests[cat].neededCount++;
      categoryRequests[cat].slotIndices.push(batchSlot);
    }
  }

  // Execute queries for each category in parallel
  const queryPromises = ALL_RADAR_CATEGORIES.map(async (catKey) => {
    const req = categoryRequests[catKey];
    if (req.neededCount === 0) {
      return { category: catKey, data: [], count: 0, error: null };
    }

    const catFrom = req.priorCount;
    const catTo = req.priorCount + req.neededCount - 1;

    let query = activeClient
      .from(tableName)
      .select("*", { count: "exact" })
      .order("published_at", { ascending: false, nullsFirst: false })
      .range(catFrom, catTo);

    if (catKey === "SCAMS") {
      query = query.ilike("category", "%scam%");
    } else if (catKey === "ACTIVITIES") {
      query = query.ilike("category", "%activit%");
    } else if (catKey === "PLACES") {
      query = query.ilike("category", "%place%");
    } else if (catKey === "FOOD") {
      query = query.ilike("category", "%food%");
    } else if (catKey === "TOOLS") {
      query = query.ilike("category", "%tool%");
    }

    const { data, error, count } = await query;
    return { category: catKey, data: data || [], count: count || 0, error };
  });

  const results = await Promise.all(queryPromises);

  // Check for any hard query errors
  const criticalError = results.find((r) => r.error && !r.data)?.error;
  if (criticalError) {
    console.error(`[SafeRoam Supabase] Balanced query failed on table '${tableName}':`, criticalError);
    return {
      data: null,
      error: criticalError,
      isConfigured: true,
      tableName: tableName,
    };
  }

  // Build the interleaved batch preserving the balanced round-robin category order
  const batchSlots = new Array(pageSize).fill(null);
  let anyCategoryHasMore = false;
  let totalAvailableCount = 0;
  const surplusItems = [];

  results.forEach((res) => {
    const req = categoryRequests[res.category];
    const mappedItems = (res.data || []).map(mapSupabaseToRadarReport).filter(Boolean);
    totalAvailableCount += (res.count || 0);

    if ((res.count || 0) > (req.priorCount + mappedItems.length)) {
      anyCategoryHasMore = true;
    }

    mappedItems.forEach((item, idx) => {
      if (idx < req.slotIndices.length) {
        const slot = req.slotIndices[idx];
        batchSlots[slot] = item;
      } else {
        surplusItems.push(item);
      }
    });
  });

  // If any scheduled category slot was empty (e.g. category has fewer rows), backfill with surplus items
  for (let i = 0; i < batchSlots.length; i++) {
    if (!batchSlots[i] && surplusItems.length > 0) {
      batchSlots[i] = surplusItems.shift();
    }
  }

  const finalItems = batchSlots.filter(Boolean);
  const hasMore = anyCategoryHasMore || (finalItems.length === pageSize && (fromIndex + finalItems.length) < totalAvailableCount);

  return {
    data: finalItems,
    rawCount: finalItems.length,
    totalCount: totalAvailableCount,
    hasMore: hasMore,
    offset: fromIndex,
    limit: pageSize,
    error: null,
    isConfigured: true,
    tableName: tableName,
  };
}

/**
 * Fetch Community Radar items from Supabase ordered by published_at DESC (newest first)
 * with server-side pagination support via .range(from, to)
 * 
 * - When filterCategory is "ALL": Fetches a balanced mix across all 5 categories
 * - When filterCategory is specific: Fetches chronological items for that category
 * 
 * @param {string} filterCategory - 'ALL', 'SCAMS', 'ACTIVITIES', 'PLACES', 'FOOD', 'TOOLS'
 * @param {number} offset - starting row index for pagination (0-based)
 * @param {number} limit - number of items to fetch per page (default: 6)
 */
export async function fetchCommunityRadarFromSupabase(filterCategory = "ALL", offset = 0, limit = 6) {
  // Check active client or attempt re-initialization from runtime ENV / local .env
  let activeClient = supabase;
  if (!activeClient) {
    activeClient = initSupabase();
  }
  if (!activeClient) {
    await tryLoadLocalEnvFile();
    activeClient = initSupabase();
  }

  if (!activeClient) {
    const errorMsg = "SUPABASE_NOT_CONFIGURED: SUPABASE_URL and SUPABASE_ANON_KEY are missing in js/env.js, .env, or window.ENV.";
    console.warn(`[SafeRoam Supabase] ${errorMsg}`);
    return {
      data: null,
      error: new Error(errorMsg),
      isConfigured: false,
    };
  }

  const tableName = "radar_items";
  const fromIndex = Math.max(0, parseInt(offset) || 0);
  const pageSize = Math.max(1, parseInt(limit) || 6);

  try {
    // 1. "ALL" Tab: Balanced Category Mix
    if (!filterCategory || filterCategory === "ALL") {
      return await fetchBalancedAllCategories(activeClient, tableName, fromIndex, pageSize);
    }

    // 2. Specific Category Tab: Direct Range Query for that category
    const toIndex = fromIndex + pageSize - 1;
    let query = activeClient
      .from(tableName)
      .select("*", { count: "exact" })
      .order("published_at", { ascending: false, nullsFirst: false })
      .range(fromIndex, toIndex);

    const norm = filterCategory.trim().toLowerCase();
    if (norm === "scams" || norm === "scam") {
      query = query.ilike("category", "%scam%");
    } else if (norm === "activities" || norm === "activity") {
      query = query.ilike("category", "%activit%");
    } else if (norm === "places" || norm === "place") {
      query = query.ilike("category", "%place%");
    } else if (norm === "food") {
      query = query.ilike("category", "%food%");
    } else if (norm === "tools" || norm === "tool") {
      query = query.ilike("category", "%tool%");
    } else {
      query = query.ilike("category", `%${norm}%`);
    }

    const { data, error, count } = await query;

    if (error) {
      console.error(`[SafeRoam Supabase] Query failed on table '${tableName}':`, error);
      return {
        data: null,
        error: error,
        isConfigured: true,
        tableName: tableName,
      };
    }

    if (Array.isArray(data)) {
      const mappedReports = data.map(mapSupabaseToRadarReport).filter(Boolean);
      const hasMore = mappedReports.length === pageSize && (count == null || (fromIndex + mappedReports.length) < count);

      return {
        data: mappedReports,
        rawCount: data.length,
        totalCount: count,
        hasMore: hasMore,
        offset: fromIndex,
        limit: pageSize,
        error: null,
        isConfigured: true,
        tableName: tableName,
      };
    }

    return {
      data: [],
      rawCount: 0,
      totalCount: 0,
      hasMore: false,
      offset: fromIndex,
      limit: pageSize,
      error: null,
      isConfigured: true,
      tableName: tableName,
    };
  } catch (err) {
    console.error(`[SafeRoam Supabase] Exception querying table '${tableName}':`, err);
    return {
      data: null,
      error: err,
      isConfigured: true,
      tableName: tableName,
    };
  }
}

// Expose on global window object for universal access
const api = {
  client: supabase,
  isConfigured: isSupabaseConfigured,
  initClient: initSupabase,
  tryLoadLocalEnv: tryLoadLocalEnvFile,
  fetchCommunityRadar: fetchCommunityRadarFromSupabase,
  mapRecord: mapSupabaseToRadarReport,
  fallbackPools: CATEGORY_FALLBACK_POOLS,
  getRandomFallback: getRandomCategoryFallbackImage,
};

if (typeof window !== "undefined") {
  window.SafeRoamSupabase = api;
  window.SafeRoamSupabaseReady = Promise.resolve(api);

  // Trigger render if DOM ready
  if (typeof window.renderCommunityRadar === "function" && document.getElementById("radar-feed-container")) {
    window.renderCommunityRadar("ALL");
  }
}
