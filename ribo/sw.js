// Offline support: keeps the app and question bank on the phone. Audio and video stream from the network and are never stored.
const CACHE = "ribo-prep-v167";
const SHELL = ["./", "index.html", "questions.js", "tracks.js", "bookdeck.js", "topics.js", "extras.js", "side.js", "source.js", "cites.js", "realdocs.js", "sample-policy.html", "votes.js", "night-before.html", "night-before.pdf", "formulas.html", "opcf.js", "cardpics.js", "calc.js", "examday.js", "feedback.js", "explainers.js", "think.js", "icons.js", "pics.js", "steps.js", "concepts.js", "mathsteps.js", "procsteps.js", "laws/laws.js", "laws/laws.css", "laws/ui.js", "laws/oap.js", "laws/oap2.js", "laws/rib.js", "laws/reg991.js", "laws/fsra.js", "laws/sabs.js", "laws/fdr.js", "laws/sabs-play.js", "laws/fsra-play.js", "laws/fdr-play.js", "laws/rib-play.js", "laws/reg991-play.js", "laws/drill-play.js", "mock/exam1.js", "mock/exam2.js", "mock/exam3.js", "mock/exam4.js", "mock/exam5.js", "mock/gaps.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || /\/(audio|video)\//.test(url.pathname)) return;
  // Network first so updates arrive quickly; fall back to the cached copy when offline.
  e.respondWith(
    fetch(e.request, { cache: "no-cache" }).then(res => {
      if (res.status === 200) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match(e.request, { ignoreSearch: true })).then(r => r || caches.match("index.html")))
  );
});
