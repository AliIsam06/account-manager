"use strict";

/*
 * Service worker — makes Account Manager open and work with no internet.
 *
 * On install it downloads every file the app needs (APP_FILES) into a cache.
 * After that, each request for one of the app's own files goes:
 *   1. to the network first, so a new deploy shows up on the next load, and
 *      every good response refreshes the cached copy;
 *   2. to the cache if the network fails, returns an error, or takes longer
 *      than NETWORK_TIMEOUT_MS (e.g. Wi-Fi that's connected but has no internet).
 * The app's data lives in localStorage, never in here, so clearing or
 * replacing this cache can't lose any accounts.
 *
 * Keep APP_FILES in sync with the files the app loads. When that list
 * changes, bump CACHE_VERSION so old caches are cleared out.
 */

const CACHE_VERSION = "v1";
const CACHE = `account-manager-${CACHE_VERSION}`;
const NETWORK_TIMEOUT_MS = 3000;

// Paths are relative to this file, so the app works from any sub-folder
// (GitHub Pages serves it from /account-manager/).
const APP_FILES = [
  "./",
  "index.html",
  "styles.css",
  "app.js",
  "manifest.webmanifest",
  "favicon.ico",
  "icons/icon.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "icons/apple-touch-icon.png",
  "fonts/inter-latin.woff2",
  "fonts/inter-latin-ext.woff2",
];

// Download everything up front. cache: "reload" skips the browser's HTTP cache
// so the stored copies are current. skipWaiting() lets a new version of this
// worker take over straight away instead of waiting for every tab to close.
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(APP_FILES.map(url => new Request(url, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

// Delete caches left by older versions, then take control of open pages.
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith("account-manager-") && key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const { request } = event;
  const url = new URL(request.url);
  // Only the app's own files; anything else goes to the network untouched.
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  // Cache entries are stored without the query string, so "./?source=pwa"
  // and "./" share one copy.
  url.search = "";
  const cacheKey = url.href;

  const fromNetwork = fetch(request);
  const refreshCache = fromNetwork.then(response => {
    networkDownAt = 0;
    if (response.ok && response.type === "basic") {
      const copy = response.clone();
      return caches.open(CACHE).then(cache => cache.put(cacheKey, copy));
    }
  }).catch(() => {});

  // Keep the worker alive until the cache is refreshed, even when the page
  // was already answered from the cache.
  event.waitUntil(refreshCache);
  event.respondWith(respond(request, cacheKey, fromNetwork));
});

// When the network has just failed or timed out, don't wait on it again for a
// little while: the rest of the page (styles, script, fonts) then comes
// straight from the cache instead of each sitting out its own timeout.
const NETWORK_RETRY_MS = 10000;
let networkDownAt = 0;

async function respond(request, cacheKey, fromNetwork) {
  let response;
  if (Date.now() - networkDownAt > NETWORK_RETRY_MS) {
    try {
      response = await Promise.race([fromNetwork, timeout(NETWORK_TIMEOUT_MS)]);
    } catch {
      // Offline, or the network is too slow: fall through to the cache.
      networkDownAt = Date.now();
    }
  }
  // A redirect is a good answer too; the browser follows it itself.
  if (response && (response.ok || response.type === "opaqueredirect")) return response;

  const cached = await caches.match(cacheKey, { ignoreSearch: true })
    // Any page inside the app opens the app itself.
    ?? (request.mode === "navigate" ? await caches.match("index.html") : undefined);
  if (cached) return cached;

  // Nothing cached: hand back whatever the network gives (or wait for it).
  return response ?? fromNetwork;
}

function timeout(ms) {
  return new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), ms));
}
