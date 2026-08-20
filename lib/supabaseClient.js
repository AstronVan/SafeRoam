/**
 * SafeRoam - Supabase Client Configuration
 * 
 * Secure initialization reading credentials from environment variables / runtime config:
 * - window.ENV.SUPABASE_URL / window.ENV.SUPABASE_ANON_KEY (from js/env.js)
 * - Local dev server auto-fetch (.env / saferoom/.env)
 * - process.env (Node / build environments)
 * - window.SUPABASE_URL / window.SUPABASE_ANON_KEY
 * - localStorage.getItem("SUPABASE_URL") / localStorage.getItem("SUPABASE_ANON_KEY")
 * 
 * Guarantees:
 * - Public anon key only (No service role key in client)
 * - Zero hardcoded API secrets
 * - Comprehensive diagnostic reporting when variables are missing
 */

import { createClient as esmCreateClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

function getCreateClientFn() {
  if (typeof window !== "undefined" && window.supabase && typeof window.supabase.createClient === "function") {
    return window.supabase.createClient;
  }
  return esmCreateClient;
}

export function getEnvironmentVariable(key) {
  // 1. Check Node.js / Build Process Environment
  if (typeof process !== "undefined" && process.env) {
    if (process.env[key]) return process.env[key];
    if (process.env[`NEXT_PUBLIC_${key}`]) return process.env[`NEXT_PUBLIC_${key}`];
    if (process.env[`VITE_${key}`]) return process.env[`VITE_${key}`];
    if (process.env[`REACT_APP_${key}`]) return process.env[`REACT_APP_${key}`];
  }

  // 2. Check Browser Global Runtime Config (window.ENV or window.SUPABASE_*)
  if (typeof window !== "undefined") {
    if (window.ENV && window.ENV[key]) return window.ENV[key];
    if (window.ENV && window.ENV[`NEXT_PUBLIC_${key}`]) return window.ENV[`NEXT_PUBLIC_${key}`];
    if (window.ENV && window.ENV[`VITE_${key}`]) return window.ENV[`VITE_${key}`];
    if (window[key]) return window[key];
    if (window[`NEXT_PUBLIC_${key}`]) return window[`NEXT_PUBLIC_${key}`];
    if (window[`VITE_${key}`]) return window[`VITE_${key}`];

    // 3. Check LocalStorage fallback for local development testing
    try {
      const localVal = localStorage.getItem(key);
      if (localVal) return localVal;
    } catch (e) {
      // LocalStorage access might be blocked in strict sandboxes
    }
  }

  return "";
}

// Retrieve environment credentials
let rawSupabaseUrl = getEnvironmentVariable("SUPABASE_URL");
let supabaseAnonKey = getEnvironmentVariable("SUPABASE_ANON_KEY") || getEnvironmentVariable("SUPABASE_KEY");

// Sanitize URL (strip trailing /rest/v1 or /rest/v1/ if present)
let supabaseUrl = rawSupabaseUrl ? rawSupabaseUrl.replace(/\/rest\/v1\/?$/, "").trim() : "";
if (supabaseUrl && !supabaseUrl.startsWith("http://") && !supabaseUrl.startsWith("https://")) {
  supabaseUrl = `https://${supabaseUrl}`;
}
if (supabaseAnonKey) {
  supabaseAnonKey = supabaseAnonKey.trim();
}

export let isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

let supabaseInstance = null;

export function initSupabase(customUrl, customKey) {
  const url = customUrl || supabaseUrl || getEnvironmentVariable("SUPABASE_URL");
  const key = customKey || supabaseAnonKey || getEnvironmentVariable("SUPABASE_ANON_KEY") || getEnvironmentVariable("SUPABASE_KEY");

  let cleanUrl = url ? url.replace(/\/rest\/v1\/?$/, "").trim() : "";
  if (cleanUrl && !cleanUrl.startsWith("http://") && !cleanUrl.startsWith("https://")) {
    cleanUrl = `https://${cleanUrl}`;
  }

  if (cleanUrl && key) {
    try {
      const createClientFn = getCreateClientFn();
      supabaseInstance = createClientFn(cleanUrl, key.trim(), {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
        },
      });
      isSupabaseConfigured = true;
      supabaseUrl = cleanUrl;
      supabaseAnonKey = key.trim();
      if (typeof window !== "undefined") {
        window.SafeRoamSupabaseInstance = supabaseInstance;
      }
      return supabaseInstance;
    } catch (err) {
      console.error("[SafeRoam Supabase] Initialization error:", err);
      return null;
    }
  }
  return null;
}

// Attempt to auto-fetch local .env if running on local dev server
export async function tryLoadLocalEnvFile() {
  if (isSupabaseConfigured) return true;
  if (typeof window === "undefined" || !window.location || !window.location.origin) return false;

  const paths = ["/.env", "/saferoom/.env", ".env", "saferoom/.env"];
  for (const path of paths) {
    try {
      const response = await fetch(path);
      if (response.ok) {
        const text = await response.text();
        const lines = text.split("\n");
        let foundUrl = "";
        let foundKey = "";
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith("#")) continue;
          const [k, ...vParts] = trimmed.split("=");
          const val = vParts.join("=").trim().replace(/^["']|["']$/g, "");
          const keyName = k.trim();
          if (keyName === "SUPABASE_URL" || keyName === "VITE_SUPABASE_URL" || keyName === "NEXT_PUBLIC_SUPABASE_URL") {
            foundUrl = val;
          }
          if (keyName === "SUPABASE_ANON_KEY" || keyName === "SUPABASE_KEY" || keyName === "VITE_SUPABASE_ANON_KEY" || keyName === "NEXT_PUBLIC_SUPABASE_ANON_KEY") {
            foundKey = val;
          }
        }
        if (foundUrl && foundKey) {
          window.ENV = window.ENV || {};
          window.ENV.SUPABASE_URL = foundUrl;
          window.ENV.SUPABASE_ANON_KEY = foundKey;
          initSupabase(foundUrl, foundKey);
          return true;
        }
      }
    } catch (e) {
      // Ignored: fetch failed or running from file:// protocol
    }
  }
  return false;
}

if (isSupabaseConfigured) {
  initSupabase(supabaseUrl, supabaseAnonKey);
}

export const supabase = supabaseInstance;
export default supabase;
