// Waits that end when the page has nothing left to do (task 763). Used by tools/regress.mjs only; the site never loads this file.
//
// A test that waits 700 ms wants the page as it is 700 ms later. If nothing can happen before then, that page is already there.
// So pageClock() runs before the page's own scripts and keeps a list of what is still to come: every timer and when it is due, every
// frame callback, request, animation, scroll, sound and image on its way. wait(ms) then goes through those ms:
//   - something is scrolling, loading or speaking, or a script draws frame by frame: it waits in real time, as before;
//   - only timers and CSS animations are left: the page's clock (Date, performance.now, every timer, every animation) goes on to the
//     next one that is due or ends, and it runs;
//   - nothing is left before the end of the wait: the clock goes on to the end.
// Every timer that would have fired during the fixed wait has fired, in the same order, and the page's clock shows the same time as
// after the fixed wait. So "a second press within 0.4 s does nothing", and a test that nothing happens, mean what they meant.
// A page without this clock (another context, a page being left) gets the plain fixed wait.
export function pageClock(start) {
  if (window.__pageClock) return;
  const N = { set: window.setTimeout.bind(window), clear: window.clearTimeout.bind(window), clearI: window.clearInterval.bind(window), raf: window.requestAnimationFrame.bind(window), caf: window.cancelAnimationFrame.bind(window), perf: performance.now.bind(performance), Date };
  let off = start || 0, ids = 1e9, scrolled = -1e9, changed = 0, asked = 0, dirty = true;
  const now = () => N.perf() + off, timers = new Map(), frames = new Set(), media = new Set(), scripts = new Set();

  /* ---------- the clock ---------- */
  performance.now = now;
  const today = N.Date.now.bind(N.Date), date = () => Math.floor(today() + off); N.Date.now = date;   // a test may still put its own Date.now over this
  window.Date = new Proxy(N.Date, { construct: (t, a, nt) => Reflect.construct(t, a.length ? a : [date()], nt), apply: () => new N.Date(date()).toString() });

  /* ---------- timers ---------- */
  const arm = t => { N.clear(t.nat); t.nat = N.set(() => fire(t), Math.max(0, t.due - now())); };
  const fire = t => { if (timers.get(t.id) !== t) return; if (t.every != null) { t.due = Math.max(t.due + t.every, now()); arm(t); } else timers.delete(t.id);
    if (typeof t.fn === "function") t.fn.apply(window, t.args); else (0, eval)(String(t.fn)); };
  const add = (fn, ms, args, rep) => { ms = Math.max(0, +ms || 0); const t = { id: ++ids, fn, args, due: now() + ms, every: rep ? Math.max(4, ms) : null }; timers.set(t.id, t); arm(t); return t.id; };
  window.setTimeout = (fn, ms, ...a) => add(fn, ms, a, false); window.setInterval = (fn, ms, ...a) => add(fn, ms, a, true);
  window.clearTimeout = window.clearInterval = id => { const t = timers.get(id); if (t) { N.clear(t.nat); timers.delete(id); } else N.clear(id); };
  window.requestAnimationFrame = fn => { const id = N.raf(ts => { frames.delete(id); fn(ts + off); }); frames.add(id); return id; };
  window.cancelAnimationFrame = id => { frames.delete(id); N.caf(id); };
  const skip = ms => { if (!(ms > 0)) return; off += ms; [...timers.values()].sort((a, b) => a.due - b.due || a.id - b.id).forEach(arm); };

  /* ---------- what else is on its way ---------- */
  const held = (o, k) => { const f = o && o[k]; if (typeof f === "function") o[k] = function (...a) { asked++; const p = f.apply(this, a), done = () => { asked--; }; Promise.resolve(p).then(done, done); return p; }; };
  held(window, "fetch"); if (window.Response) for (const k of ["text", "json", "blob", "arrayBuffer"]) held(Response.prototype, k);
  if (navigator.clipboard) for (const k of ["writeText", "readText", "write"]) held(Object.getPrototypeOf(navigator.clipboard), k);
  { const send = XMLHttpRequest.prototype.send; XMLHttpRequest.prototype.send = function (...a) { asked++; this.addEventListener("loadend", () => { asked--; }, { once: true }); return send.apply(this, a); }; }
  { const play = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function (...a) { media.add(this); return play.apply(this, a); }; }
  // a worker at work (the PDF reader reads the pages in one): busy from a message to it until its answer, at most 3 s without one, and 30 ms after
  // any message, for the next one in a row
  const workers = new Set();
  if (window.Worker) window.Worker = new Proxy(Worker, { construct: (t, a, nt) => { const w = Reflect.construct(t, a, nt), x = { at: N.perf(), open: true }, post = w.postMessage; workers.add(x);
    w.postMessage = function (...m) { x.at = N.perf(); x.open = true; return post.apply(this, m); };
    w.addEventListener("message", () => { x.at = N.perf(); x.open = false; dirty = true; }); w.addEventListener("error", () => { x.open = false; });
    const end = w.terminate; w.terminate = function () { workers.delete(x); return end.call(this); }; return w; } });
  const working = () => { for (const x of workers) if (N.perf() - x.at < (x.open ? 3000 : 30)) return true; return false; };
  for (const k of ["back", "forward", "go"]) { const f = history[k].bind(history); history[k] = (...a) => { asked++; let d = 0; const done = () => { if (!d++) asked--; }; addEventListener("popstate", () => N.set(done, 0), { once: true }); N.set(done, 500); return f(...a); }; }
  // a scroll ends with the browser's own "scrollend"; 120 ms without a scroll event counts as the end too. A smooth one counts from the call on
  addEventListener("scroll", () => { scrolled = N.perf(); dirty = true; }, { capture: true, passive: true }); addEventListener("scrollend", () => { scrolled = -1e9; dirty = true; }, { capture: true, passive: true });
  for (const o of [window, Element.prototype]) for (const k of ["scrollIntoView", "scrollTo", "scrollBy", "scroll"]) if (typeof o[k] === "function") { const f = o[k]; o[k] = function (...a) { dirty = true;
    if (a[0] && a[0].behavior === "smooth") scrolled = N.perf(); return f.apply(this, a); }; }
  for (const k of ["scrollTop", "scrollLeft"]) { const d = Object.getOwnPropertyDescriptor(Element.prototype, k); Object.defineProperty(Element.prototype, k, { ...d, set(v) { dirty = true; d.set.call(this, v); } }); }
  { const f = HTMLElement.prototype.focus; HTMLElement.prototype.focus = function (...a) { dirty = true; return f.apply(this, a); }; }
  const loaded = e => scripts.delete(e.target); addEventListener("load", loaded, true); addEventListener("error", loaded, true);
  new MutationObserver(l => { changed = now(); dirty = true; for (const m of l) for (const n of m.addedNodes) if (n.nodeType === 1) for (const x of n.matches("script[src],link[rel=stylesheet],iframe[src]") ? [n] : n.firstElementChild ? n.querySelectorAll("script[src],link[rel=stylesheet],iframe[src]") : []) if (document.readyState === "complete") scripts.add(x); })
    .observe(document, { subtree: true, childList: true, attributes: true, characterData: true });
  // CSS animations and transitions go on with the clock, each by the same time; one that runs for ever is left alone
  const running = () => document.getAnimations().filter(a => a.playState === "running" && a.effect && a.effect.getComputedTiming().endTime !== Infinity);
  const ends = l => Math.min(Infinity, ...l.map(a => now() + Math.max(0, a.effect.getComputedTiming().endTime - a.currentTime) / (Math.abs(a.playbackRate) || 1)));
  const clocked = a => !a.pending && typeof a.currentTime === "number" && a.timeline === document.timeline && a.playbackRate > 0;
  // what the page is busy with, or "" (the name goes to the profile, REGRESS_PROFILE)
  const busy = still => frames.size ? "frame" : asked ? "request" : document.readyState !== "complete" ? "load" : N.perf() - scrolled < 120 ? "scroll" : document.fonts && document.fonts.status === "loading" ? "font"
    : [...scripts].some(x => x.isConnected) ? "script" : [...media].some(m => !m.paused && !m.ended) ? "sound" : window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending) ? "voice"
    : working() ? "worker"
    : [...document.images].some(i => !i.complete && i.loading !== "lazy") ? "image" : !still && running().some(a => !clocked(a)) ? "animation" : "";

  /* ---------- the waits ---------- */
  const real = ms => new Promise(r => N.set(r, ms)), frame = () => new Promise(r => N.raf(() => N.set(r, 0)));
  const due = () => { let d = Infinity; for (const t of timers.values()) if (t.due < d) d = t.due; return d; };
  // goes through `ms` of the page's time; quiet: may end sooner, once the document hasn't changed for that long (drawing, not movement: settle())
  async function go(ms, quiet) {
    const t0 = N.perf(), end = now() + ms, why = {}; let last = t0, ran = false; dirty = true; if (quiet) changed = Math.max(changed, now());
    if (ms < 40 && !quiet) { await real(ms); return [0, {}]; }
    const over = () => now() >= end || (quiet && now() - changed >= quiet && !busy(true));
    while (!over()) {
      if (dirty) { dirty = false; await frame(); await frame(); }   // what the last step drew reports its sizes, and what it put into view; a timer that changed nothing draws nothing
      if (over()) break;
      const b = busy(!!quiet); if (b) { const t = last; await (b === "frame" ? frame() : real(Math.min(16, Math.max(0, end - now())))); dirty = true; last = N.perf(); why[b] = (why[b] || 0) + last - t; continue; }
      if (ran && due() > end) { ran = false; dirty = true; continue; }   // timers ran and nothing seemed to change: two frames all the same before the end
      const l = running().filter(clocked), next = due(), to = Math.min(next, end, quiet ? changed + quiet : ends(l)), d = to - now();
      if (d > 0) { skip(d); for (const a of l) { a.currentTime += d * a.playbackRate; dirty = true; } }
      if (next <= to) { ran = true; await real(0); }   // its turn: it runs now
    }
    if (now() >= end && due() <= end) await real(0);   // one due at the very end runs, as it would have
    last = N.perf() - t0; why.rest = last - Object.values(why).reduce((a, b) => a + b, 0); return [ms - last, why];   // the real time saved, and where the rest went
  }
  window.__pageClock = { wait: ms => go(ms), settle: (ms, quiet) => go(ms, quiet), now, add: skip, get off() { return off; } };
  window.pageWait = ms => go(ms);
}
