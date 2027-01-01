// Offline support: keeps the app and question bank on the phone. Audio and video stream from the network and are never stored.
const CACHE = "ribo-prep-v321";
const TTS = "ribo-tts-v1";   // read-aloud clips that were played once, and the list of clips; kept across site updates, never downloaded ahead
const TTS_MAX = 1000;         // about 40 MB; past this the oldest 200 go
const TTS_HOST = "audio.readyincanada.com";   // where the clips live; on a test computer they come from this site's own /tts/
const SHELL = ["./", "index.html", "mocksave.js", "questions.js", "tracks.js", "bookdeck.js", "wordcards.js", "topics.js", "tts.js", "extras.js", "side.js", "mustknow.js", "source.js", "cites.js", "realdocs.js", "sample-policy.html", "votes.js", "night-before.html", "night-before.pdf", "formulas.html", "opcf.js", "cardpics.js", "calc.js", "recipes.js", "examday.js", "finalplan.js", "plan.js", "night.js", "book.js", "eopic.js", "pforms.js", "share.js", "last-look.html", "feedback.js", "explainers.js", "think.js", "hard.js", "gloss.js", "figmap.js", "icons.js", "dcpd.js", "penmap.js", "pics.js", "steps.js", "quarters.js", "concepts.js", "mathsteps.js", "procsteps.js", "laws/laws.js", "laws/laws.css", "laws/ui.js", "laws/oap.js", "laws/oap2.js", "laws/rib.js", "laws/reg991.js", "laws/fsra.js", "laws/sabs.js", "laws/fdr.js", "laws/sabs-play.js", "laws/fsra-play.js", "laws/fdr-play.js", "laws/rib-play.js", "laws/reg991-play.js", "laws/drill-play.js", "mock/exam1.js", "mock/exam2.js", "mock/exam3.js", "mock/exam4.js", "mock/exam5.js", "mock/gaps.js", "mock/weak.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== TTS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// task 382: an open tab's "New version, tap to update" asks a waiting version to take over now
self.addEventListener("message", e => { if (e.data === "skip") self.skipWaiting(); });

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  if (url.hostname === TTS_HOST || (url.origin === location.origin && url.pathname.startsWith("/tts/"))) {
    // A read-aloud clip never changes (its name is a hash of its words): the stored copy first, else fetch it whole and keep it.
    if (/\/tts\/[0-9a-f]{16}\.mp3$/.test(url.pathname)) {
      e.respondWith(caches.open(TTS).then(c => c.match(url.href).then(hit => hit || fetch(e.request).then(res => {
        if (res.status === 200) c.put(url.href, res.clone()).then(() => c.keys()).then(ks => ks.length > TTS_MAX ? Promise.all(ks.slice(0, 200).map(k => c.delete(k))) : 0).catch(() => {});
        return res;
      }))));
    } else if (/\/tts\/index\.json$/.test(url.pathname)) {
      // The list of clips: the network first, the stored copy when offline (so clips already played still play offline).
      e.respondWith(caches.open(TTS).then(c => fetch(e.request).then(res => { if (res.status === 200) c.put(url.href, res.clone()); return res; }).catch(() => c.match(url.href).then(r => r || Response.error()))));
    }
    return;
  }
  if (url.origin !== location.origin || /\/(audio|video)\//.test(url.pathname)) return;
  // Network first so updates arrive quickly; fall back to the cached copy when offline.
  e.respondWith(
    fetch(e.request, { cache: "no-cache" }).then(res => {
      if (res.status === 200) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match(e.request, { ignoreSearch: true })).then(r => r || caches.match("index.html")))
  );
});
