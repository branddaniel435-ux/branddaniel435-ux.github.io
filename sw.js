// Offline support: serve the app from cache, update in the background.
// Bump VERSION whenever you change index.html so phones pick up the new copy.
const VERSION = "leancut-v3";
const FILES = ["./", "index.html", "manifest.json", "icon.svg",
  "demos/ab-wheel-rollout-0.jpg",
  "demos/ab-wheel-rollout-1.jpg",
  "demos/bayesian-cable-curl-0.jpg",
  "demos/bayesian-cable-curl-1.jpg",
  "demos/bulgarian-split-squat-0.jpg",
  "demos/bulgarian-split-squat-1.jpg",
  "demos/cable-crunch-0.jpg",
  "demos/cable-crunch-1.jpg",
  "demos/cable-lateral-raise-0.jpg",
  "demos/cable-lateral-raise-1.jpg",
  "demos/chest-supported-row-0.jpg",
  "demos/chest-supported-row-1.jpg",
  "demos/db-lateral-raise-0.jpg",
  "demos/db-lateral-raise-1.jpg",
  "demos/db-skull-crusher-0.jpg",
  "demos/db-skull-crusher-1.jpg",
  "demos/ez-bar-curl-0.jpg",
  "demos/ez-bar-curl-1.jpg",
  "demos/hack-squat-0.jpg",
  "demos/hack-squat-1.jpg",
  "demos/hammer-curl-0.jpg",
  "demos/hammer-curl-1.jpg",
  "demos/hanging-knee-raise-0.jpg",
  "demos/hanging-knee-raise-1.jpg",
  "demos/hip-thrust-0.jpg",
  "demos/hip-thrust-1.jpg",
  "demos/incline-db-curl-0.jpg",
  "demos/incline-db-curl-1.jpg",
  "demos/incline-db-press-0.jpg",
  "demos/incline-db-press-1.jpg",
  "demos/lat-pulldown-0.jpg",
  "demos/lat-pulldown-1.jpg",
  "demos/leg-extension-0.jpg",
  "demos/leg-extension-1.jpg",
  "demos/leg-press-0.jpg",
  "demos/leg-press-1.jpg",
  "demos/low-to-high-cable-fly-0.jpg",
  "demos/low-to-high-cable-fly-1.jpg",
  "demos/lying-leg-curl-0.jpg",
  "demos/lying-leg-curl-1.jpg",
  "demos/machine-chest-press-0.jpg",
  "demos/machine-chest-press-1.jpg",
  "demos/overhead-cable-triceps-ext-0.jpg",
  "demos/overhead-cable-triceps-ext-1.jpg",
  "demos/pull-up-0.jpg",
  "demos/pull-up-1.jpg",
  "demos/reverse-pec-deck-0.jpg",
  "demos/reverse-pec-deck-1.jpg",
  "demos/romanian-deadlift-0.jpg",
  "demos/romanian-deadlift-1.jpg",
  "demos/seated-cable-row-0.jpg",
  "demos/seated-cable-row-1.jpg",
  "demos/seated-calf-raise-0.jpg",
  "demos/seated-calf-raise-1.jpg",
  "demos/seated-db-shoulder-press-0.jpg",
  "demos/seated-db-shoulder-press-1.jpg",
  "demos/seated-leg-curl-0.jpg",
  "demos/seated-leg-curl-1.jpg",
  "demos/standing-calf-raise-0.jpg",
  "demos/standing-calf-raise-1.jpg",
  "demos/triceps-pushdown-0.jpg",
  "demos/triceps-pushdown-1.jpg"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  // The app page itself: always try the network first so updates show up straight away.
  // Fall back to the saved copy when offline (or the network takes over 4 s).
  if (e.request.mode === "navigate" || url.pathname.endsWith("/index.html") || url.pathname.endsWith("/manifest.json")) {
    e.respondWith((async () => {
      try {
        const res = await Promise.race([
          fetch(e.request, { cache: "no-store" }),
          new Promise((_, rej) => setTimeout(() => rej(new Error("slow")), 4000))
        ]);
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
        return res;
      } catch (err) {
        return (await caches.match(e.request)) || (await caches.match("index.html")) || Response.error();
      }
    })());
    return;
  }
  // Everything else (photos, icon): saved copy first, refreshed in the background.
  e.respondWith(
    caches.match(e.request).then(cached => {
      const fresh = fetch(e.request)
        .then(res => {
          if (res.ok && new URL(e.request.url).origin === location.origin) {
            const copy = res.clone();
            caches.open(VERSION).then(c => c.put(e.request, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || fresh;
    })
  );
});
