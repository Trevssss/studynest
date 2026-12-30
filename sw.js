/* StudyNest service worker.
   Lessons and the timer work offline because the whole app shell and content
   are cached. API calls are never cached. Bump VERSION when files change. */
"use strict";
const VERSION = "studynest-v5";
const ASSETS = [
  "./",
  "index.html",
  "404.html",
  "manifest.webmanifest",
  "favicon.svg",
  "favicon.ico",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "css/tokens.css",
  "css/base.css",
  "css/components.css",
  "css/views.css",
  "css/reading.css",
  "css/tests.css",
  "css/timer.css",
  "css/landing.css",
  "css/motion.css",
  "css/print.css",
  "js/config.js",
  "js/data.js",
  "js/store.js",
  "js/content.js",
  "js/icons.js",
  "js/anim.js",
  "js/audio.js",
  "js/views-core.js",
  "js/views-landing.js",
  "js/views-reader.js",
  "js/views-tests.js",
  "js/views-timer.js",
  "js/views-learn.js",
  "js/views-bank.js",
  "js/report.js",
  "js/app.js",
  "content/careers.js",
  "content/lessons.js",
  "content/questions.js",
  "assets/hero-study.svg",
  "assets/study-mark.svg",
  "assets/og-card.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => Promise.all(ASSETS.map((a) => cache.add(a).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/uploads/")) return;

  /* Navigations go to the network first so a deploy is picked up immediately;
     offline they fall back to the cached shell. */
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) caches.open(VERSION).then((cache) => cache.put("index.html", res.clone()));
          return res;
        })
        .catch(() => caches.match("index.html"))
    );
    return;
  }

  /* Assets: stale-while-revalidate. The cached copy is instant and the next
     load gets the fresh one, so edits reach students without a version bump. */
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      const fresh = fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(VERSION).then((cache) => cache.put(req, copy));
        }
        return res;
      }).catch(() => hit);
      return hit || fresh;
    })
  );
});
