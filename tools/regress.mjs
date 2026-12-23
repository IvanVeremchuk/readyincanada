// Regression run for the RIBO study site: clicks through every feature on a phone (390 px, touch) and a desktop (1440 px),
// headless and muted, and reports pass/fail per feature. Run it before every push.
//
//   PLAYWRIGHT_DIR=<folder whose node_modules has playwright> node tools/regress.mjs [base URL]
//   base URL defaults to http://127.0.0.1:8791/ribo/ (serve the repo root, e.g. `python3 -m http.server 8791`)
//   REGRESS_LOCK=<folder path>: optional; a browser slot is taken with mkdir before the browser starts and removed at the end (task 356:
//     slot 1 is this folder, the one other jobs take too; slots 2..N are <folder>.2 ... <folder>.N, N from HQ_BROWSER_SLOTS, default 3;
//     while memory is short, memory_pressure free below 25% or swap used above 3.2 GB, a run waits as if no slot were free;
//     a run frees only the slot it took, so one killed while it waits leaves the others alone),
//   so only one browser job runs at a time when several tools share a machine.
//   REGRESS_ONLY=<text>: optional; run only the features whose name contains it (e.g. REGRESS_ONLY=practice).
//   REGRESS_SHARDS=<n>: optional, default 3 (task 381): the features are split into n shards, balanced by the seconds in
//     tools/regress-times.json; each shard takes its own browser slot (as above, never one another job holds), launches one
//     browser and gives each feature a new context and page. A shard that finds no free slot waits for the next one to free up;
//     a shard that is done takes over features the others have not started, in the slot it holds. The end lists the 10 slowest features.
//   REGRESS_TIMES_OUT=<file>: optional; writes this run's seconds per feature there (copy it over tools/regress-times.json to rebalance).
//   REGRESS_NO_STATIC=1: optional; skips the checks that need no browser (tools/regress-static.mjs), which otherwise run first and stop the run on a failure.
//
// Every feature, on both screens, also checks: no page errors, no sideways scroll, and no element inside an answer,
// explanation or attached picture taller than 3,000 px (this is how the folded-lesson picture bug would have shown).
import fs from "fs";
import { execFile } from "child_process";
import { createRequire } from "module";
import { fileURLToPath } from "url";
import { staticChecks } from "./regress-static.mjs";

const BASE = (process.argv[2] || "http://127.0.0.1:8791/ribo/").replace(/\/?$/, "/");
const req = createRequire(process.env.PLAYWRIGHT_DIR ? process.env.PLAYWRIGHT_DIR.replace(/\/?$/, "/") : import.meta.url);
const { chromium } = req("playwright");
const LOCK = process.env.REGRESS_LOCK;
const W = ms => new Promise(r => setTimeout(r, ms));
const TALL = 3000;

const SLOTS = LOCK ? Array.from({ length: Math.max(1, parseInt(process.env.HQ_BROWSER_SLOTS || "3", 10) || 3) }, (_, k) => k ? `${LOCK}.${k + 1}` : LOCK) : [];
const held = new Set();   // the slots this run took (one per shard); only those are freed
const unlock = d => { if (held.delete(d)) try { fs.rmdirSync(d); } catch (e) {} };
process.on("exit", () => [...held].forEach(unlock)); process.on("SIGINT", () => process.exit(130)); process.on("SIGTERM", () => process.exit(143)); process.on("SIGHUP", () => process.exit(129));
// (asynchronous since task 381: a shard waiting for a slot must not hold up the shards already running)
const memOK = async () => { try { const run = (c, a) => new Promise((res, rej) => execFile(c, a, { encoding: "utf8", timeout: 15000 }, (e, out) => e ? rej(e) : res(out)));
  const free = +(((await run("memory_pressure", [])).match(/free percentage:\s*(\d+)%/) || [])[1] ?? 100), swap = (await run("sysctl", ["-n", "vm.swapusage"])).match(/used = ([\d.]+)([MG])/);
  const swapGB = swap ? +swap[1] / (swap[2] === "M" ? 1024 : 1) : 0; return free >= 25 && swapGB <= 3.2; } catch (e) { return true; } };   // no such tools (not a Mac): no guard
// a free slot is one whose folder mkdir can make; a taken one is never touched. With no REGRESS_LOCK there are no slots to take.
async function takeSlot(want = () => true) { while (SLOTS.length && want()) { if (await memOK()) for (const d of SLOTS) { try { fs.mkdirSync(d); held.add(d); return d; } catch (e) {} } await W(5000); } return null; }

const SCREENS = {
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },   // a phone at DPR 3, as the project tests games and pages
  desktop: { viewport: { width: 1440, height: 900 } },
};
const isPhone = s => s === "phone";
// a file of ribo/ as it was in v301 (task 478), from the git history
const V301 = new Map(), v301 = f => { if (!V301.has(f)) V301.set(f, new Promise((res, rej) => execFile("git", ["show", "a71346a:ribo/" + f], { cwd: fileURLToPath(new URL(".", import.meta.url)), encoding: "buffer", maxBuffer: 5e7 }, (e, out) => e ? rej(e) : res(out)))); return V301.get(f); };

/* ---------- the features: each gets a fresh page; throw (or call bad) to fail ---------- */
const FEATURES = {
  "Today: final-days card": async (p, s, bad) => {
    await go(p, "#plan");
    await p.evaluate(() => { const d = new Date(Date.now() + 2 * 864e5), z = n => String(n).padStart(2, "0");
      const v = `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; store.set("ribo-examdate", v); $("#examDate").value = v; renderToday(); });
    await W(300);
    const n = await p.$$eval("ol.final [data-fd]", b => b.length);
    if (!n) bad("no final-days steps with 2 days to go");
    await tap(p, s, "ol.final [data-fd]"); await W(800);
    if (!(await p.evaluate(() => location.hash))) bad("first final-days button went nowhere");
  },

  "Today: final-days steps know what is done": async (p, s, bad) => {
    // round 3 #6: after the Gaps mock, step 1 still said "Start it" and nothing was ticked
    await go(p, "#plan");
    const setDays = n => p.evaluate(n => { const d = new Date(Date.now() + n * 864e5), z = x => String(x).padStart(2, "0");
      const v = `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; store.set("ribo-examdate", v); $("#examDate").value = v; renderToday(); }, n);
    await setDays(3);
    const before = await p.$$eval("ol.final li.fdone", x => x.length);
    await p.evaluate(() => { const g = Object.keys(SETS).find(k => SETS[k].q.length < 115); setMode("mock"); mockStart(g); mock.ans = mock.ans.map(() => 0); mockFinish();
      for (let k = 0; k < 10; k++) { deckKey = "num"; grade(true); } location.hash = "#plan"; });
    await W(600); await setDays(3);
    // textContent: a done step is folded (task 248), its button inside the closed <details>
    const r = await p.evaluate(() => [...document.querySelectorAll("ol.final li")].map(li => ({ done: li.classList.contains("fdone"), t: li.textContent.replace(/\s+/g, " ").slice(0, 200),
      primary: !!li.querySelector(".btn:not(.ghost)") })));
    if (before) bad(`${before} steps ticked on a fresh profile`);
    if (!r[0] || !r[0].done || !/Done today: \d+%/.test(r[0].t) || !/Redo its misses/.test(r[0].t)) bad("Gaps mock not ticked after taking it: " + (r[0] && r[0].t));
    const nums = r.find(x => /^Numbers cards/.test(x.t)); if (!nums || !nums.done) bad("Numbers cards not ticked after 10 cards");
    const firstOpen = r.findIndex(x => !x.done); if (firstOpen < 0 || !r[firstOpen].primary) bad("the filled button is not on the first step not done");
    if (r.filter(x => x.primary).length !== 1) bad(`${r.filter(x => x.primary).length} filled buttons`);
    await setDays(5);
    if (!(await p.evaluate(() => /Your mistakes \(\d+\)/.test(document.querySelector("ol.final").innerText)))) bad("4+ days: no 'Your mistakes (N)' step with mistakes on the list");
    // round 3 #6 part 4: in the last week the rest of Today folds into one closed "About the exam"; outside it, everything is back in place
    const st = async n => { await setDays(n); return p.evaluate(() => { const d = document.querySelector("details.aboutfold"), road = document.getElementById("road");
      return { shown: !!d && !d.hidden, open: !!d && d.open, roadIn: !!d && d.contains(road), roadVis: road.getBoundingClientRect().height > 0,
        h: Math.round(document.getElementById("v-plan").getBoundingClientRect().height), order: [...document.querySelectorAll("#v-plan > h2")].map(h => h.textContent.slice(0, 12)).join("|") }; }); };
    const far = await st(30), near = await st(3), back = await st(30);
    if (far.shown || far.roadIn || !far.roadVis) bad("30 days out: 'About the exam' fold is showing");
    if (!near.shown || near.open || !near.roadIn) bad("3 days out: the road is not inside a closed 'About the exam'");
    if (near.h > far.h * 0.7) bad(`3 days out the Today tab is ${near.h}px, was ${far.h}px`);
    if (back.order !== far.order || back.roadIn) bad("after the last week the Today tab is not back in its order");
  },

  "Today: countdown box agrees with the Today card": async (p, s, bad) => {
    // round 3 #5: before 9 am the box said one day more than the card
    for (const [now, exam, want] of [["2026-12-17T03:45:00", "2026-12-21", 4], ["2026-12-21T07:00:00", "2026-12-21", 0], ["2026-12-20T23:30:00", "2026-12-21", 1]]) {
      await p.clock.setFixedTime(new Date(now));
      await p.goto(BASE + "#plan"); await W(1000);
      const r = await p.evaluate(v => { store.set("ribo-examdate", v); $("#examDate").value = v; showCountdown(); renderToday();
        return { card: document.querySelector("#today h2").textContent, box: document.getElementById("examLeft").textContent }; }, exam);
      const cardN = /exam day/i.test(r.card) ? 0 : +((r.card.match(/(\d+) days? to your exam/) || [])[1] ?? NaN);
      const boxN = /^Today/.test(r.box) ? 0 : +((r.box.match(/(\d+) days? to go/) || [])[1] ?? NaN);
      if (cardN !== want || boxN !== want) bad(`at ${now} with the exam on ${exam}: card '${r.card.trim()}', box '${r.box.trim()}', expected ${want}`);
    }
    // task 124: the date box is above the Today card, and the date is written out (the picker shows 12/21/2026)
    const d = await p.evaluate(() => ({ above: !!(document.querySelector(".countdown").compareDocumentPosition(document.getElementById("today")) & Node.DOCUMENT_POSITION_FOLLOWING),
      day: document.getElementById("examDay").textContent }));
    if (!d.above) bad("the exam date box is below the Today card");
    if (d.day !== "Mon, Dec 21, 2026") bad(`the date reads '${d.day}', expected 'Mon, Dec 21, 2026'`);
  },

  "Practice: answer, keys, why-not list": async (p, s, bad) => {
    await go(p, "#practice");
    if (!(await p.$("#quiz .opts .opt"))) return bad("no question on the Practice tab");
    if (isPhone(s)) {
      const top = await p.evaluate(() => Math.round(document.querySelector("#quiz .qcard").getBoundingClientRect().top));
      if (top > 600) bad(`question starts at ${top}px on the phone`);
      await tap(p, s, "#quiz .opts .opt");
      // tapping an answer must not scroll the verdict off the screen (round 3, #1): 8 answers in a row
      for (let k = 0; k < 8; k++) {
        if (k) { await p.evaluate(() => { const n = document.getElementById("next"); if (n) n.click(); }); if (!(await p.waitForSelector("#quiz .opts .opt:not([disabled])", { timeout: 5000 }).catch(() => null))) {
            bad(`answer ${k + 1}: no new question after Next (${JSON.stringify(await p.evaluate(() => ({ i, n: deck.length, answered })))})`); break; }
          await tap(p, s, "#quiz .opts .opt:not([disabled])"); }
        if (!(await p.waitForSelector("#quiz .explain b", { timeout: 5000 }).catch(() => null))) {   // wait for the answer
          const st = await p.evaluate(() => ({ answered, i, n: deck.length, hash: location.hash, top: document.elementFromPoint(195, 600)?.className }));
          bad(`answer ${k + 1}: no verdict after the tap (${JSON.stringify(st)})`); break; }
        // wait for the smooth scroll to end (both lines on screen and the page still), not a fixed time; past 3 s the checks below say what is wrong
        await p.waitForFunction(() => { const y = scrollY, w = window.__y8 || {}; window.__y8 = w.y === y ? { y, n: w.n + 1 } : { y, n: 0 }; const on = e => { const r = e && e.getBoundingClientRect(); return r && r.top >= 0 && r.bottom <= 844; };
          return window.__y8.n >= 6 && on(document.querySelector("#quiz .explain b")) && on(document.getElementById("next")); }, null, { timeout: 3000, polling: 50 }).catch(() => {});
        const v = await p.evaluate(() => { const b = document.querySelector("#quiz .explain b").getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom) }; });
        if (v.top < 0 || v.bottom > 844) { bad(`answer ${k + 1}: the verdict is off the screen (top ${v.top}px)`); break; }
        // round 3 #8: "Next question" is on screen right after the answer
        const nx = await p.evaluate(() => { const r = document.getElementById("next").getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom) }; });
        if (nx.top < 0 || nx.bottom > 844) { bad(`answer ${k + 1}: 'Next question' is off the screen (top ${nx.top}px)`); break; }
      }
    } else {
      await p.mouse.click(5, 300); await p.keyboard.press("b"); await W(250);
      if (!(await p.evaluate(() => answered))) bad("key B did not answer");
      const i0 = await p.evaluate(() => i); await p.keyboard.press("Enter"); await W(300);
      if ((await p.evaluate(() => i)) !== i0 + 1) bad("Enter did not go to the next question");
      await p.focus("#q"); await p.keyboard.type("ab"); await W(200);
      if (await p.evaluate(() => answered)) bad("typing in search answered the question");
      await p.evaluate(() => { const q = document.getElementById("q"); q.value = ""; q.dispatchEvent(new Event("input")); q.blur(); });
    }
    const r = await p.evaluate(async () => { const W = ms => new Promise(r => setTimeout(r, ms)); const q = Q.find(x => whyNot(x));
      deck = [q]; i = 0; right = 0; answered = false; render(); document.querySelector("#quiz .opts .opt").click(); await W(400);
      return { list: document.querySelectorAll("#quiz .wnl li").length, n: q.o.length }; });
    if (r.list !== r.n - 1) bad(`why-not list has ${r.list} items for ${r.n} options`);
    // task 124: plain round label; a drill's summary leaves out the round size it ignores
    const lab = await p.evaluate(() => { topic = "weak10"; buildFilters(); const ts = $("#topicSel"); ts.value = "weak10"; ts.dispatchEvent(new Event("change", { bubbles: true }));
      return { sum: $("#rsetSum").textContent, smart: [...ts.options].find(o => o.value === "smart").text }; });
    if (/questions/.test(lab.sum)) bad(`drill summary still shows a round size: '${lab.sum}'`);
    if (lab.smart !== "Mixed topics (weak spots first)") bad(`round label reads '${lab.smart}'`);
    // one answer per picture an answer can attach: nothing in the answer may grow past the tall limit
    const tall = await p.evaluate(async TALL => { const W = ms => new Promise(r => setTimeout(r, ms)), seen = new Set(), out = [];
      for (const q of Q) { const r = ruleFor(q); if (!r || seen.has(r[1])) continue; seen.add(r[1]); figSeen.clear();
        deck = [q]; i = 0; right = 0; answered = false; render(); document.querySelector("#quiz .opts .opt").click(); await W(150);
        document.querySelectorAll("#quiz .fb > *").forEach(e => { const h = e.getBoundingClientRect().height; if (h > TALL) out.push(`'${r[1]}' picture: ${e.className} is ${Math.round(h)}px`); }); }
      return { n: seen.size, out }; }, TALL);
    if (tall.n < 5) bad(`only ${tall.n} pictures attach to answers`);
    tall.out.forEach(bad);
  },

  "Source pane": async (p, s, bad) => {
    await go(p, "#practice");
    await p.evaluate(() => { const q = Q.find(x => x.id === "4oj0q0") || Q[0]; deck = [q]; i = 0; right = 0; answered = false; render();
      document.querySelector("#quiz .opts .opt").click(); });
    await W(500); await p.evaluate(() => SIDE.source());
    await settle(p, 5000, isPhone(s) ? () => { const q = document.querySelector(".srcquote"); return !!q && q.getBoundingClientRect().height > 0 && /says:/.test(q.innerText) && !!document.querySelector(".srczoom [data-z='2']"); }
      : () => document.querySelectorAll(".srchl.cur").length > 0);   // the document is drawn to the item's part
    if (isPhone(s)) {
      const c = await p.evaluate(() => { const q = document.querySelector(".srcquote"); return q && q.getBoundingClientRect().height > 0 ? q.innerText : ""; });
      if (!/says:/.test(c)) bad("phone: no readable quote card");
      if (!(await p.$(".srczoom [data-z='2']"))) bad("phone: no 2x button");
    } else {
      if (!(await p.evaluate(() => document.querySelectorAll(".srchl.cur").length))) bad("desktop: the item's part is not highlighted");
      const sx = await p.evaluate(() => { const r = document.querySelector(".side").getBoundingClientRect(); return r.left + r.width / 2; });
      await p.mouse.move(sx, 500); await p.mouse.wheel(0, 200); await W(900);
      const out = () => p.evaluate(() => !document.querySelector(".side").classList.contains("tabsout"));
      if (await out()) bad("desktop: tabs still out after scrolling");
      await p.mouse.move(1434, 500); await W(300); const early = await out(); await W(900);
      if (early) bad("desktop: tabs came out before the 0.8 s rest");
      if (!(await out())) bad("desktop: tabs did not come out after resting at the edge");
      const w0 = await p.evaluate(() => document.querySelector(".side").getBoundingClientRect().width);
      const g = await p.evaluate(() => { const r = document.querySelector(".sidegrip").getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
      await p.mouse.move(g.x, g.y); await p.mouse.down(); await p.mouse.move(g.x - 120, g.y, { steps: 6 }); await p.mouse.up(); await W(300);
      const w1 = await p.evaluate(() => document.querySelector(".side").getBoundingClientRect().width);
      if (w1 < w0 + 60) bad(`desktop: dragging the grip did not widen the panel (${Math.round(w0)} -> ${Math.round(w1)})`);
      await p.evaluate(() => localStorage.removeItem("ribo-side-w"));
    }
    await p.evaluate(() => SIDE.close());
  },

  "See it in the law: the cited fault rule, and back": async (p, s, bad) => {
    // round 3 #4: every Reg. 668 cite opened the top of the crash player (s. 6 (2)), and nothing led back to the question
    await go(p, "#practice");
    const got = await p.evaluate(async () => { const W = ms => new Promise(r => setTimeout(r, ms));
      for (const q of Q) { if (!/Reg\.? 668,? s\. ?1[0-9] \(/.test(q.e)) continue;
        deck = [q]; i = 0; right = 0; answered = false; render(); document.querySelector("#quiz .opts .opt").click(); await W(250);
        const b = document.querySelector("#quiz .fb > .srcbtn.srccite"), m = b && /Reg\. 668/.test(b.textContent) && b.textContent.match(/s\. ([^)]+\))/);
        if (m && m[1] !== "6 (2)") return m[1]; }   // not the player's first slide, or a wrong landing would look right
      return null; });
    if (!got) return bad("no Practice question with a 'See it in the law (Reg. 668, s. 1x (n))' button");
    const y0 = await p.evaluate(() => { const b = document.querySelector("#quiz .fb > .srcbtn.srccite"); b.scrollIntoView({ block: "center" }); return scrollY; });
    await tap(p, s, "#quiz .fb > .srcbtn.srccite"); await W(1200);
    // task 174: the button opens the Laws text in the side panel with the cited rule highlighted; "Go to the Laws tab" goes on to the crash player
    const pane = await p.evaluate(() => { const sd = document.querySelector("#side"); return { open: !!sd && !sd.hidden, cur: sd ? [...sd.querySelectorAll(".lwrcur")].map(x => x.textContent).join(" | ") : "" }; });
    if (!pane.open) return bad("the side panel did not open");
    if (!pane.cur.includes("s. " + got)) bad(`the side panel highlights '${pane.cur.slice(0, 90)}', not s. ${got}`);
    await tap(p, s, "#side .lwrgo button"); await W(2200);
    const r = await p.evaluate(() => ({ hash: location.hash, sn: (document.querySelector("#law-fdr .lw-fdr-sn") || {}).textContent || "",
      chip: (b => b && !b.hidden && b.getBoundingClientRect().height > 0 ? b.textContent : "")(document.getElementById("lawBack")) }));
    const want = await p.evaluate(sec => window.FDR_RULE ? FDR_RULE(sec) : "s. " + sec, got);
    if (r.hash !== "#laws") bad("did not open the Laws tab");
    if (!want || r.sn.replace(/^s\.\s*/, "") !== want.replace(/^s\.\s*/, "")) bad(`cited s. ${got}, the crash player shows '${r.sn}'`);
    if (!/Back to your question/.test(r.chip)) return bad("no 'Back to your question' chip");
    // task 457: once back at the answer the page stays there: a second scroll went to the question card and, on a busy computer, won
    await p.evaluate(() => { const c = document.getElementById("lawBack"), L = window.__back = { want: c._y, at: false, left: null }; const see = () => { if (location.hash === "#practice") { if (Math.abs(scrollY - L.want) <= 60) L.at = true; else if (L.at && L.left === null) L.left = Math.round(scrollY); } }; addEventListener("scroll", see); });
    await tap(p, s, "#lawBack"); await W(900);
    const moved = await p.evaluate(() => window.__back);
    if (!moved.at || moved.left !== null) bad(`Back: ${moved.at ? `the page left the answer again, to ${moved.left}px` : "never reached the answer"} (${Math.round(moved.want)}px)`);
    const b = await p.evaluate(() => ({ hash: location.hash, y: scrollY, ans: !!document.querySelector("#quiz .fb > .srcbtn.srccite") }));
    if (b.hash !== "#practice" || !b.ans) bad(`Back went to ${b.hash}, answer shown: ${b.ans}`);
    if (Math.abs(b.y - y0) > 60) bad(`Back landed at ${Math.round(b.y)}px, the answer was at ${Math.round(y0)}px`);
  },

  // task 532: a running mock gives only what the exam room gives: the exam book (its PDF), the calculator, the student's own notes and the browser's own Ctrl+F.
  // Every way into the course's help is tried here: pins, tabs, back and forward, links to a law or a term, Recipes, search, cards, a panel left open.
  "Mocks: only what the exam room gives, no pins, terms, laws, recipes or search (task 532)": async (p, s, bad) => {
    await go(p, "#practice"); const ph = isPhone(s);
    const seen = q => p.evaluate(q => [...document.querySelectorAll(q)].filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden").map(e => (e.id || e.className) + ": " + e.textContent.trim().slice(0, 24)), q);
    const HELP = "#nightPractice, #lastPractice, #xplHead, #xplList, .searchbar, .gfab, #side .sidepins button, #side .sidepin, #side .srcmean, #side .lwrlist, #side [data-stab]:not([data-stab='src']), .calc .crec:not(.cnb), .mrpanel";
    const panel = () => p.evaluate(() => { const d = document.getElementById("side"); return d.hidden ? "shut" : document.getElementById("sideT").textContent.trim() + (d.querySelector(".srcpages") ? "" : " (not the book)"); });
    const course = x => x !== "shut" && !/^OAP 1[^(]*$/.test(x);
    // before it: a pin of the student's own, a card with help on the page, and course notes left open in the panel
    await p.evaluate(() => { SIDE.pin("term", ["Subrogation", (GLOSSARY.find("Subrogation") || {}).meaning || ""], "Subrogation"); document.body.classList.add("exam3"); });
    if (!(await seen("#lastPractice")).length) bad("the check can't see the card 'The last 50' before the mock");
    for (const [name, open] of [["the OPCF list", () => SIDE.opcf()], ["a term", () => SIDE.term("DCPD", "x")], ["a law", () => SIDE.source({ law: "sabs", sec: "3" })], ["the recipes", () => RECIPES.open()]]) {
      await p.evaluate(open); await W(500);
      await p.evaluate(() => { setMode("mock"); mockStart("gaps"); }); await W(500);
      const at = await panel(), rec = await p.evaluate(() => RECIPES.isOpen()); if (course(at) || rec) bad(`${name}, left open, is still open when the mock starts: ${rec ? "Recipes" : at}`);
      await p.evaluate(() => { SIDE.close(); RECIPES.close(); mockLeave(); setMode("practice"); }); await W(250);
    }
    await p.evaluate(() => SOURCE.cite("oap1", "1.7.3")); await settle(p, 3000, () => document.querySelector("#side .srcpages canvas, #side .srcpages img"));   // the same document, read before the mock with its list of laws
    await p.evaluate(() => { setMode("mock"); mockStart("gaps"); }); await W(500);
    let h = await seen(HELP); if (h.length) bad("on the page during a mock: " + h.join(" | "));
    // the exam book: its own tab and nothing else; the documents are PDFs only, not the Laws tab's own words
    await tap(p, s, "#mBook"); await settle(p, 3000, () => document.querySelector("#side .srcpages canvas, #side .srcpages img"));
    await p.evaluate(() => document.getElementById("side").classList.remove("tabsout")); await W(300);
    if (course(await panel())) bad("Exam book shows " + (await panel()));
    h = await seen(HELP); if (h.length) bad("in the exam book's panel during a mock: " + h.join(" | "));
    const laws = await p.evaluate(() => [...document.querySelectorAll("#side .srcdoc option")].filter(o => /Laws text/.test(o.textContent) || /^law:/.test(o.value)).map(o => o.textContent)); if (laws.length) bad("the exam book offers the site's own text of the laws: " + laws.join(", "));
    // every other way in, with the panel open and with it shut
    for (const shut of [false, true]) for (const [name, f] of [["the starter pin", () => { const b = document.querySelector('[data-pin^="opcf"]'); if (b) b.click(); }], ["the student's own pin", () => { const b = document.querySelector('[data-pin^="term"]'); if (b) b.click(); }],
      ["the Terms tab", () => document.querySelector('#side [data-stab="term"]').click()], ["a term", () => SIDE.term("DCPD", "x")], ["the OPCF list", () => SIDE.opcf()], ["the big picture", () => SIDE.big("broker")], ["the real documents", () => SIDE.docs()],
      ["a law", () => SIDE.source({ law: "sabs", sec: "3" })], ["a law's official page", () => SIDE.source({ link: "sabs", sec: "3" })], ["a picture", () => SIDE.open("pic", { q: Q[0].id, b: "why" })], ["back", () => SIDE.back()], ["forward", () => SIDE.forward()], ["the recipes", () => RECIPES.open()]]) {
      await p.evaluate(shut => { RECIPES.close(); SIDE.close(); if (!shut) document.getElementById("mBook").click(); }, shut); await W(shut ? 60 : 350);
      await p.evaluate(f); await W(350); const at = await panel(), rec = await p.evaluate(() => RECIPES.isOpen()); if (course(at) || rec) bad(`${name} opens during a mock (panel ${shut ? "shut" : "open"}): ${rec ? "Recipes" : at}`);
    }
    await p.evaluate(() => { RECIPES.close(); SIDE.close(); });
    // the calculator stays, with the notes, without the recipes
    await p.evaluate(async () => { mock.cur = mock.qs.findIndex((_, j) => CALC.needsMath(mq(j).q, mq(j).o)); mockRender(); mockToCard(); await new Promise(r => setTimeout(r, 350)); }); if (!(await p.evaluate(() => CALC.isOpen()))) { await tap(p, s, "#mockUI .calcbtn"); await W(400); }
    if (!(await seen(".calc .cnb")).length) bad("the calculator has no Notes in a mock"); h = await seen(HELP); if (h.length) bad("with the calculator open: " + h.join(" | "));
    // the browser's own search is left alone
    const kept = await p.evaluate(() => ["ctrlKey", "metaKey"].every(k => document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "f", [k]: true, bubbles: true, cancelable: true })))); if (!kept) bad("Ctrl+F is taken by the page");
    if (await p.evaluate(() => mock.flags.some(Boolean))) bad("Ctrl+F flags the question");
    // another tab and back: what was opened there is shut; the same after a reload and Resume
    await p.evaluate(() => { location.hash = "#course"; }); await W(500); await p.evaluate(() => SIDE.opcf()); await W(300); await p.evaluate(() => { location.hash = "#practice"; }); await W(600);
    let at = await panel(); if (course(at)) bad("opened on another tab, still open back in the mock: " + at);
    await p.reload(); await W(1200); await p.evaluate(() => { SIDE.close(); document.body.classList.add("exam3"); if (!mock) SIDE.opcf(); }); await W(300); await p.evaluate(() => { if (!mock) mockResumeSaved(); }); await W(500);
    at = await panel(); if (course(at)) bad("left open before Resume, still open in the mock: " + at); h = await seen(HELP); if (h.length) bad("after Resume: " + h.join(" | "));
    // left: all of it is back, the student's pin too
    await p.evaluate(() => { mockLeave(); setMode("practice"); document.body.classList.add("exam3"); }); await W(400);
    if (!(await seen("#lastPractice")).length) bad("the card does not come back after the mock");
    await p.evaluate(() => SIDE.opcf()); await W(400); await p.evaluate(() => document.getElementById("side").classList.remove("tabsout")); await W(200);
    if ((await seen("#side .pinopen")).length !== 2 || !/OPCF/.test(await panel())) bad("the pins or the OPCF list do not come back after the mock: " + (await panel()));
    await p.evaluate(() => { SIDE.source({ law: "sabs", sec: "3" }); }); await W(700); if (!/SABS/.test(await panel())) bad("the laws do not open after the mock");
  },
  "Mocks: exam book, pace, leave, unfinished, redo, My mistakes": async (p, s, bad) => {
    await go(p, "#practice");
    await p.evaluate(() => { setMode("mock"); mockStart("gaps"); }); await W(500);
    if (!/On pace/.test(await p.textContent("#mPace").catch(() => ""))) bad("no pace line");
    await tap(p, s, "#mBook"); await settle(p, 2500, () => /Exam book/.test((document.querySelector(".srcnote") || {}).textContent || ""));
    const head = await p.evaluate(() => (document.querySelector(".srcnote") || {}).textContent || "");
    if (!/Exam book/.test(head)) bad("Exam book button did not open the book");
    await p.evaluate(() => SIDE.close()); await W(200);
    if (!isPhone(s)) { await p.mouse.click(5, 300); await p.keyboard.press("a"); await W(200);
      if ((await p.evaluate(() => mock.ans[0])) === null) bad("key A did not answer in the mock"); }
    await tap(p, s, "#mLeave"); await W(150); await tap(p, s, "#mLeave"); await W(300);
    if (await p.evaluate(() => !!mock)) bad("Leave without scoring did not leave");
    // unfinished: 2 answers then finish
    await p.evaluate(() => { mockStart("gaps"); mock.ans[0] = 0; mock.ans[1] = 1; mockFinish(); }); await W(400);
    if (!(await p.evaluate(() => (log.unfinished || []).length))) bad("a 2-answer mock was not kept as unfinished");
    // a scored run: answer all, then redo the wrong ones
    await p.evaluate(() => { mockStart("gaps"); mock.ans = mock.ans.map(() => 0); mockFinish(); }); await W(500);
    if (!(await p.$("#mRedoW"))) return bad("no 'Redo the ones I got wrong' button after a scored mock");
    const before = await p.evaluate(() => mistakes().length);
    await tap(p, s, "#mRedoW"); await W(500);
    const r = await p.evaluate(() => ({ topic, n: deck.length, mode: document.querySelector("#practiceUI") && getComputedStyle(document.querySelector("#practiceUI")).display }));
    if (r.topic !== "mockredo" || !r.n) bad(`redo did not start a round (topic ${r.topic}, ${r.n} questions)`);
    if (!before) bad("mock misses did not reach My mistakes");
  },

  "Cards, incl. the book deck": async (p, s, bad) => {
    await go(p, "#cards");
    const chip = p.locator("#deckChips button", { hasText: "Where is it in the book?" });
    if (!(await chip.count())) return bad("no 'Where is it in the book?' deck");
    await (isPhone(s) ? chip.tap() : chip.click()); await W(300);
    if ((await p.evaluate(() => queue.length + 1)) !== 10) bad("book deck round is not 10 cards");
    // task 124: deck counts say what they count; the book deck says what OAP 1 is
    const ck = await p.evaluate(() => ({ chip: document.querySelector("#deckChips button[aria-pressed='true']").textContent, note: (n => n && !n.hidden ? n.textContent : "")(document.getElementById("deckNote")) }));
    if (!/\(\d+ of \d+ known\)$/.test(ck.chip)) bad(`deck button reads '${ck.chip}'`);
    if (!/OAP 1 = Ontario Automobile Policy/.test(ck.note)) bad("the book deck does not say what OAP 1 is");
    await tap(p, s, "#fcard"); await W(200);
    if (!(await p.evaluate(() => !document.getElementById("fsee").hidden))) bad("no 'See it in the policy' after the flip");
    const f0 = await p.textContent("#ffront"); await p.evaluate(() => document.getElementById("fGot").click()); await W(100);
    if ((await p.textContent("#ffront")) !== f0) bad("Got it right after the flip graded the card");
    await W(500); await tap(p, s, "#fGot"); await W(200);
    if ((await p.textContent("#ffront")) === f0) bad("Got it did not move on");
  },

  "Laws: OAP 1 folds + Continue": async (p, s, bad) => {
    await go(p, "#laws");
    await p.evaluate(() => LAWS.open("oap")); await W(1500);
    const n = await p.$$eval("#law-oap details.lw-oap-part", d => d.length);
    if (n !== 8) bad(`${n} folded Sections, expected 8`);
    await p.evaluate(() => LAWS.open("oap", "lw-oap-3-3-4|lw-oap-3")); await W(1500);
    const st = await p.evaluate(() => ({ open: [...document.querySelectorAll("details.lw-oap-part[open]")].map(d => d.dataset.s).join(","),
      top: Math.round(document.getElementById("lw-oap-3-3-4").getBoundingClientRect().top) }));
    if (st.open !== "3") bad(`open Sections: '${st.open}', expected '3'`);
    if (st.top < 0 || st.top > 400) bad(`3.3.4 is at ${st.top}px after the jump`);
    await W(3000); await p.reload(); await W(1500);
    if (!(await p.evaluate(() => { const c = document.querySelector(".lw-continue"); return c && !c.hidden && /3\.3\.4/.test(c.textContent); })))
      bad("no 'Continue in OAP 1: 3.3.4' after reading it");
  },

  "Night-before page + Test me": async (p, s, bad) => {
    await p.goto(BASE + "night-before.html"); await W(600);
    // hidden answers are drawn in transparent ink: rgba(r, g, b, 0)
    const col = () => p.evaluate(() => /rgba\(.*,\s*0\)$/.test(getComputedStyle(document.querySelector("td .ans")).color) ? "0)" : "shown");
    await tap(p, s, "#testme"); await W(200);
    if ((await col()) !== "0)") bad("Test me did not hide the answers");
    await tap(p, s, "tr:has(.ans)"); await W(150);
    if ((await col()) === "0)") bad("tapping a row did not show its answer");
    if (!(await p.evaluate(() => document.querySelector(".intro").getBoundingClientRect().height > 0))) bad("no 'What this page is' line on screen");
    await p.emulateMedia({ media: "print" });
    if ((await col()) === "0)") bad("answers hidden in print");
    if (await p.evaluate(() => document.querySelector(".intro").getBoundingClientRect().height > 0)) bad("the screen-only intro shows in print");
    // task 194: the sheet prints in a few pages, Letter and A4; the added deadlines are tested like the others, after the older rows.
    // Task 255 follow-up: the web page comes first, so up to 3 pages is fine (it was held at 2 until the Section 5 rows got "or as soon as possible if unable")
    if (!isPhone(s)) for (const format of ["Letter", "A4"]) { const pdf = (await p.pdf({ format })).toString("latin1"), pages = (pdf.match(/\/Type\s*\/Page[^s]/g) || []).length; if (pages < 1 || pages > 3) bad(`the night-before sheet prints on ${pages} ${format} pages`); }
    { const m = await p.evaluate(() => [...document.querySelectorAll(".more tr")].filter(r => r.querySelector(".ans")).length); if (m < 15) bad(`only ${m} of the added deadline rows have a hidden answer`); }
    // task 218 fact check (OAP 1 s. 4.2.1; RIB Act s. 1): attendant care counts from its own form, the 10-business-day bought benefits have their own row,
    // and no 8+ word quote of the Act's agent definition
    { const t = await p.evaluate(() => document.body.textContent.replace(/\s+/g, " "));
      if (!/attendant care, after the completed Assessment of Attendant Care Needs form/.test(t)) bad("attendant care payment row doesn't count from the Assessment of Attendant Care Needs form");
      if (!/income replacement, non-earner, caregiver, housekeeping \(if bought\), after the complete application ?10 business days/.test(t)) bad("no 10-business-day row for the bought weekly benefits");
      if (/other bought benefits|within the meaning of the Insurance Act/.test(t)) bad("an old wrong line is back on the night-before sheet"); }
    await p.emulateMedia({ media: "screen" });
    // round 3 #7: Test me only wraps words already there, covers every section, never hides a section number, counts, and stays on
    const r = await p.evaluate(async () => { const raw = await (await fetch(location.href)).text(), d = new DOMParser().parseFromString(raw, "text/html");
      const txt = doc => [...doc.querySelectorAll(".cols")].map(x => x.textContent).join("|").replace(/\s+/g, " ");
      const secs = [...document.querySelectorAll(".ans")].filter(a => /^(OAP|Stat\.|Reg\.|SABS|By-Law|RIB)/.test(a.textContent.trim())).map(a => a.textContent);
      const heads = [...document.querySelectorAll("h2")].filter(h => { let e = h.nextElementSibling; while (e && e.tagName !== "H2") { if (e.querySelector(".ans")) return false; e = e.nextElementSibling; } return true; }).map(h => h.textContent.slice(0, 30));
      return { same: txt(d) === txt(document), n: document.querySelectorAll(".ans").length, secs, heads, count: (document.getElementById("testcount") || {}).textContent || "" }; });
    if (!r.same) bad("Test me changed the page text");
    if (r.n < 80) bad(`only ${r.n} answers hidden`);
    if (r.secs.length) bad("section numbers hidden: " + r.secs.slice(0, 3).join("; "));
    const allowed = /^(Agent, broker|General|Commercial)/; r.heads.filter(h => !allowed.test(h)).forEach(h => bad(`nothing to test in '${h}'`));
    if (!/^1 of \d+ shown$/.test(r.count)) bad(`counter reads '${r.count}' after one tap`);
    await p.reload(); await W(500);
    if (!(await p.evaluate(() => document.body.classList.contains("testme")))) bad("Test me is off again after a reload");
    // task 147 #7: the bar stays in view; a second tap marks a row missed; "Test only my N missed" dims the rest; the marks survive a reload
    await p.evaluate(() => { localStorage.removeItem("ribo-nb-missed"); }); await p.reload(); await W(500);
    await p.evaluate(() => scrollTo(0, document.body.scrollHeight * 0.6)); await W(200);
    const barTop = await p.evaluate(() => Math.round(document.querySelector(".bar").getBoundingClientRect().top));
    if (barTop < -2 || barTop > 30) bad(`Test me bar not in view after scrolling (top ${barTop}px)`);
    await tap(p, s, "tr:has(.ans)"); await W(120); await tap(p, s, "tr:has(.ans)"); await W(120);
    const m1 = await p.evaluate(() => ({ count: document.getElementById("testcount").textContent, btn: !document.getElementById("onlymissed").hidden && document.getElementById("onlymissed").textContent }));
    if (!/^1 of \d+ shown · 1 missed$/.test(m1.count)) bad(`after two taps the counter reads '${m1.count}'`);
    if (m1.btn !== "Test only my 1 missed") bad(`missed-only button: '${m1.btn}'`);
    await tap(p, s, "#onlymissed"); await W(150);
    const m2 = await p.evaluate(() => ({ only: document.body.classList.contains("missedonly"), dim: getComputedStyle([...document.querySelectorAll("tr:has(.ans)")][1]).opacity, shown: document.querySelectorAll(".shown").length }));
    if (!m2.only || m2.dim !== "0.35" || m2.shown) bad(`missed-only pass: on ${m2.only}, other rows opacity ${m2.dim}, ${m2.shown} still shown`);
    await p.reload(); await W(500);
    if (!(await p.evaluate(() => document.querySelector("tr:has(.ans)").classList.contains("missed")))) bad("the missed mark is gone after a reload");
    await p.evaluate(() => localStorage.removeItem("ribo-nb-missed"));
  },

  "Progress: weakest spots": async (p, s, bad) => {
    await go(p, "#progress");
    await p.evaluate(() => { let n = 0; for (const q of Q) { if (n++ > 260) break; const bad = /cancel|OPCF|co-?insurance/i.test(q.q + " " + q.o.join(" "));
      stats[q.id] = { s: 2, c: bad ? 0 : 2, t: Date.now() }; } renderProgress(); });
    await W(300);
    const rows = await p.$$eval("#pWeak .wkrow", r => r.length);
    if (rows < 1) return bad("no weak spots listed");
    await tap(p, s, "#pWeak .wkrow button"); await W(700);
    if ((await p.evaluate(() => topic)) !== "custom") bad("'Practise this' did not start that topic");
  },

  "Progress counts mock answers": async (p, s, bad) => {
    // round 3 #2: after a mock (and nothing else) Progress said 0 seen, accuracy "—", and "Am I ready?" used the Gaps mock as the last exam
    await go(p, "#practice");
    await p.evaluate(() => { setMode("mock"); mockStart("gaps"); mock.ans = mock.ans.map(() => 0); mockFinish(); }); await W(500);
    await p.evaluate(() => { location.hash = "#plan"; }); await W(400);   // "Am I ready?" is drawn when Today opens: read it after the mock, not the one from before it (task 484)
    await p.evaluate(() => { location.hash = "#progress"; }); await W(800);
    const r = await p.evaluate(() => ({ tiles: document.getElementById("pTiles").innerText.replace(/\s+/g, " "),
      topics: [...document.querySelectorAll("#pDomains .num")].map(x => x.textContent.trim()),
      ready: document.getElementById("readiness").innerText.replace(/\s+/g, " ") }));
    if (/— accuracy/.test(r.tiles) || !/mock questions answered: [1-9]/.test(r.tiles)) bad("Progress tiles ignore the mock: " + r.tiles.slice(0, 160));
    if (r.topics.every(t => /^—/.test(t))) bad("every topic bar is still — after a mock");
    if (!/Take a full timed mock/.test(r.ready)) bad("'Am I ready?' shows the short Gaps mock as the last exam");
    // weakest spots from mock answers alone
    await p.evaluate(() => { for (const q of MQ.slice(0, 200)) stats[q.id] = { s: 1, c: /cancel|OPCF/i.test(q.q + q.o.join(" ")) ? 0 : 1, t: Date.now() }; renderProgress(); });
    await W(200);
    if (!(await p.$$eval("#pWeak .wkrow", x => x.length))) bad("no weakest spots from mock answers");
  },

  // Dec 17 request: on the zoomable OAP 1 map, tapping the zoomed part again zooms back out to the whole policy (animated, like zooming in),
  // and the title, which a zoomed view would cut, is hidden while zoomed
  // task 208: a tap outside a zoomed map zooms out (OAP 1 map and a law map), a zoomed map stays shorter than a phone screen,
  // the list toggle drops the zoom, taps on a source-reader page throw no error, and 2× is a toggle on phones
  "Zoom: outside tap zooms out, phone height capped, list drops the zoom, source-reader taps throw no errors": async (p, s, bad) => {
    const errs = [], onErr = e => errs.push(e.message); p.on("pageerror", onErr);
    const outside = async () => { if (isPhone(s)) await p.touchscreen.tap(3, 420); else await p.mouse.click(3, 420); await W(800); };
    const zoomFirst = async M => { await p.locator(M + " svg").scrollIntoViewIfNeeded(); await tap(p, s, M + " .ompart .omh"); await W(800);
      return p.evaluate(m => { const d = document.querySelector(m), r = d.querySelector("svg").getBoundingClientRect(); return { z: d.classList.contains("zoomed"), h: Math.round(r.height), ih: innerHeight }; }, M); };
    const zoomed = M => p.evaluate(m => document.querySelector(m).classList.contains("zoomed"), M);
    // the OAP 1 map in Lesson 3
    await go(p, "#course");
    await p.evaluate(() => { [...document.querySelectorAll("details.lesson")].find(d => /^3\./.test(d.querySelector("summary h3").textContent.trim())).open = true; }); await W(500);
    const O = '[data-explainer="oap-map"] .omap';
    if (isPhone(s)) { await tap(p, s, O + " .omview"); await W(300); }
    let z = await zoomFirst(O);
    if (!z.z) bad("OAP 1 map: tapping a part did not zoom in");
    await outside(); if (await zoomed(O)) bad("OAP 1 map: a tap outside the picture did not zoom out");
    if (isPhone(s)) { z = await zoomFirst(O); await tap(p, s, O + " .omview"); await W(800);
      if (await zoomed(O)) bad("OAP 1 map: 'Show as a list' left the picture zoomed"); }
    // a law map: Reg. 991, the tallest one
    await p.evaluate(() => LAWS.open("reg991")); await W(1500);
    const L = await p.evaluate(() => { const m = [...document.querySelectorAll(".omap")].find(d => d.getClientRects().length && !d.closest('[data-explainer="oap-map"]')); if (!m) return null; m.id = m.id || "t208law"; return "#" + m.id; });
    if (!L) bad("no law map shown on the Reg. 991 page");
    else {
      if (isPhone(s) && await p.$(L + " .omview")) { await tap(p, s, L + " .omview"); await W(300); }
      z = await zoomFirst(L);
      if (!z.z) bad("Reg. 991 map: tapping a part did not zoom in");
      if (isPhone(s) && z.h > z.ih * 0.75) bad(`Reg. 991 map: zoomed it is ${z.h}px on a ${z.ih}px screen (want 75% or less, so the page still scrolls)`);
      await outside(); if (await zoomed(L)) bad("Reg. 991 map: a tap outside the picture did not zoom out");
    }
    // the source reader: a tap on a page throws nothing; on phones 2× is a toggle
    const sr = await p.evaluate(async () => { const Wt = ms => new Promise(r => setTimeout(r, ms)); SOURCE.book(document.body);
      let pg = null; for (let k = 0; k < 60 && !pg; k++) { await Wt(200); pg = [...document.querySelectorAll("#side .srcpage")].find(e => e._rect && e.getClientRects().length); }
      if (!pg) return { err: "no painted source page" }; pg.scrollIntoView({ block: "center" }); await Wt(300);
      const r = pg.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; });
    if (sr.err) bad(sr.err);
    else {
      if (isPhone(s)) await p.touchscreen.tap(sr.x, sr.y); else await p.mouse.click(sr.x, sr.y); await W(600);
      if (isPhone(s)) {
        const zz = async () => p.evaluate(() => !!document.querySelector("#side .srcwrap.z2"));
        await tap(p, s, '#side .srczoom [data-z="2"]'); await W(800); const on = await zz();
        await tap(p, s, '#side .srczoom [data-z="2"]'); await W(800); const off = await zz();
        if (!on || off) bad(`2× is not a toggle: first tap ${on ? "2×" : "fit"}, second tap ${off ? "2×" : "fit"}`);
      }
      await p.evaluate(() => SIDE.close());
    }
    p.off("pageerror", onErr);
    errs.slice(0, 3).forEach(m => bad(`page error: ${m}`));
  },

  "OAP 1 map: tap the zoomed part again to zoom out": async (p, s, bad) => {
    await go(p, "#course");
    await p.evaluate(() => { [...document.querySelectorAll("details.lesson")].find(d => /^3\./.test(d.querySelector("summary h3").textContent.trim())).open = true; });
    await W(500);
    const M = '[data-explainer="oap-map"] .omap';
    if (!(await p.$(M))) return bad("no OAP 1 map in Lesson 3");
    if (isPhone(s)) { await tap(p, s, M + " .omview"); await W(300); }
    await p.locator(M + " svg").scrollIntoViewIfNeeded();
    const st = () => p.evaluate(m => { const d = document.querySelector(m), sv = d.querySelector("svg"), t = sv.querySelector(".omtitle");
      return { zoomed: d.classList.contains("zoomed"), vb: sv.getAttribute("viewBox"), title: getComputedStyle(t).opacity, on: (d.querySelector(".ompart.on") || {}).dataset?.part || "" }; }, M);
    const whole = await st();
    await tap(p, s, M + ' .ompart[data-part="liab"] .omh'); await W(150);
    const mid = await st(); await W(700);
    const z = await st();
    if (!z.zoomed || z.on !== "liab") bad(`tapping Liability didn't zoom to it: ${JSON.stringify(z)}`);
    if (mid.vb === whole.vb || mid.vb === z.vb) bad("zooming in isn't animated");
    if (z.title !== "0") bad(`the map title shows while zoomed (opacity ${z.title})`);
    await tap(p, s, M + ' .ompart[data-part="liab"] .omh'); await W(150);
    const mid2 = await st(); await W(700);
    const back = await st();
    if (back.zoomed || back.on) bad(`tapping the zoomed part again didn't go back to the whole policy: ${JSON.stringify(back)}`);
    if (mid2.vb === z.vb || mid2.vb === back.vb) bad("zooming out isn't animated");
    if (back.title !== "1") bad(`the map title is hidden in the whole view (opacity ${back.title})`);
    // plain-words pop-ups: every chip and every line of every part has one; each chip points at a line of its part
    const pw = await p.evaluate(m => { const d = document.querySelector(m), out = [];
      for (const g of d.querySelectorAll(".ompart")) { const id = g.dataset.part; d.querySelector(`.omj[data-j="${id}"]`).click();
        const lis = [...d.querySelectorAll(".ompanel li")], refs = new Set(lis.map(l => l.dataset.ref).filter(Boolean));
        lis.forEach((l, i) => { if (!l.dataset.pw) out.push(`${id}: line ${i + 1} has no plain words`); });
        g.querySelectorAll(":scope > .omc").forEach(k => { if (!k.dataset.pw) out.push(`${id}: chip "${k.textContent}" has no plain words`); if (!refs.has(k.dataset.ref)) out.push(`${id}: chip "${k.textContent}" points at no line`); }); }
      d.querySelector('.omctl [data-m="all"]').click(); return out; }, M);
    pw.slice(0, 5).forEach(x => bad(x));
    await W(700);
    const pop = () => p.evaluate(m => { const e = document.getElementById("pwpop"), hl = document.querySelector(m + " .ompanel li.hl"), d = document.querySelector(m);
      const r = e && !e.hidden ? e.getBoundingClientRect() : null, l = e && e._for ? e._for.getBoundingClientRect() : null;
      return { open: !!r, text: r ? e.textContent : "", inScreen: r ? r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight : null,
        covers: r && l ? !(r.bottom <= l.top + 1 || r.top >= l.bottom - 1) : false, hl: hl ? hl.dataset.ref : "", zoomed: d.classList.contains("zoomed") }; }, M);
    // zoomed in: a chip lights up its line and shows its plain words, and stays zoomed; the card itself zooms out
    await tap(p, s, M + ' .ompart[data-part="unins"] .omh'); await W(800);
    await tap(p, s, M + ' .ompart[data-part="unins"] .omc[data-ref="l3"]'); await W(700);
    const c = await pop();
    if (!c.zoomed) bad("tapping the 95% / 5% chip zoomed out");
    if (c.hl !== "l3") bad(`the 95% / 5% chip didn't light up its 5.5 line (lit: '${c.hl}')`);
    if (!c.open || !/95%/.test(c.text)) bad(`no plain words for the 95% / 5% line: ${JSON.stringify(c)}`);
    if (c.open && (!c.inScreen || c.covers)) bad(`the pop-up leaves the screen or covers its line: ${JSON.stringify(c)}`);
    await tap(p, s, M + ' .ompart[data-part="unins"] .omh'); await W(800);
    if ((await pop()).zoomed) bad("tapping the zoomed card (not a chip) didn't zoom out");
    // a line's pop-up: hover on desktop (gone when the mouse leaves); tap on a phone (a second tap closes it)
    await p.evaluate(m => document.querySelector(m + ' .omj[data-j="liab"]').click(), M); await W(800);
    const L = M + ' .ompanel li[data-ref="l1"]';
    await p.locator(L).scrollIntoViewIfNeeded();
    if (isPhone(s)) {
      await tap(p, s, L); await W(250); const a = await pop();
      if (!a.open || !/anyone driving your car/.test(a.text)) bad(`phone: tapping a line didn't show its plain words: ${JSON.stringify(a)}`);
      if (a.open && (!a.inScreen || a.covers)) bad(`phone: the pop-up leaves the screen or covers its line: ${JSON.stringify(a)}`);
      await tap(p, s, L); await W(250); if ((await pop()).open) bad("phone: a second tap didn't close the pop-up");
    } else {
      await p.hover(L); await W(250); const a = await pop();
      if (!a.open || !/anyone driving your car/.test(a.text)) bad(`desktop: hovering a line didn't show its plain words: ${JSON.stringify(a)}`);
      if (a.open && (!a.inScreen || a.covers)) bad(`desktop: the pop-up leaves the screen or covers its line: ${JSON.stringify(a)}`);
      await p.hover(M + " .ompanel h4"); await W(250); if ((await pop()).open) bad("desktop: the pop-up stays after the mouse leaves");
    }
    if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) bad("the page scrolls sideways with the pop-ups");
  },

  "Course: Lesson 3 folds and poster": async (p, s, bad) => {
    await go(p, "#course");
    await p.evaluate(() => { [...document.querySelectorAll("details.lesson")].find(d => /^3\./.test(d.querySelector("summary h3").textContent.trim())).open = true; });
    await W(600);
    const r = await p.evaluate(() => ({ folds: document.querySelectorAll(".pfold").length, open: document.querySelectorAll(".pfold[open]").length, names: [...document.querySelectorAll(".pfold > summary .pft")].map(x => { const c = x.cloneNode(true); c.querySelectorAll(".abx").forEach(a => a.remove()); return c.textContent.trim(); }),   // without the spelled-out "(Ontario Policy Change Form)"
      list: !!document.querySelector('[data-explainer="oap-map"] .omlist') && getComputedStyle(document.querySelector('[data-explainer="oap-map"] .omlist')).display !== "none" }));
    if (r.folds !== 14) bad(`${r.folds} folds in Lesson 3, expected 14`);   // 10 since task 152 (uninsured car damage); 14 since tasks 461 and 404: the four parts named below
    for (const h of ["The car is stolen: two separate payments", "OPCF 44R: the gap above their limit", "What counts as an automobile?", "The named insured dies: who is covered now?"]) if (r.names.filter(n => n === h).length !== 1) bad(`Lesson 3 has no one part "${h}": ${r.names.join(" | ")}`);
    if (new Set(r.names).size !== r.folds || r.names.some(n => !n)) bad("Lesson 3: two parts share a name, or one has none: " + r.names.join(" | "));
    if (isPhone(s) && (r.open || !r.list)) bad(`phone: ${r.open} folds open / poster list shown: ${r.list}`);
    if (!isPhone(s) && r.open !== 14) bad(`desktop: ${r.open} of 14 folds open`);
    // every picture a Practice answer can attach stays picture-sized
    const big = await p.evaluate(() => [...document.querySelectorAll("#v-course h4.figt")].map(h => { const t = h.textContent.trim(), n = figNodes(t) || [];
      return [t, n.reduce((a, e) => a + (e.outerHTML || "").length, 0)]; }).filter(x => x[1] > 20000).map(x => x[0]));
    if (big.length) bad("picture copies over 20 KB: " + big.join("; "));
  },

  // tasks 142 and 152: step-only explainers (DCPD + Collision at 50%, fault rules as the cars move, non-earner timing,
  // insurer cancellation, uninsured car damage; the co-insurance one is one screen since task 266):
  // no "Play all steps", voice off at first, every step reachable with Next; and a matching Practice answer offers one, folded, before "Next"
  // task 267: an explainer's voice is a speaker button "Listen" (pressed = read aloud), never a "Computer voice" checkbox; it moves while a step is read
  // task 361: Listen is for this player and this visit only: not saved, so a reload starts it off
  "Course: explainer voice is a Listen speaker button": async (p, s, bad) => {
    const open = id => p.evaluate(id => { const h = document.querySelector(`[data-explainer="${id}"]`); if (!h) return null;
      for (let d = h.closest("details"); d; d = d.parentElement.closest("details")) d.open = true; h.scrollIntoView({ block: "center" });
      const b = h.querySelector(".xspk"); return b && { label: b.getAttribute("aria-label"), on: b.getAttribute("aria-pressed"), talk: b.classList.contains("talking"), h: Math.round(b.getBoundingClientRect().height),
        panel: !!h.querySelector('.xopt [data-x="panel"]'), saved: store.get("ribo-xpl-voice-manual", false) }; }, id);
    await go(p, "#course");
    const all = await p.evaluate(() => { document.querySelectorAll("details").forEach(d => d.open = true); const xs = [...document.querySelectorAll(".xbox")];
      return { n: xs.length, steps: xs.filter(x => x.querySelector(".xctl,.xone")).length, spk: xs.filter(x => x.querySelector(".xspk")).length, box: xs.filter(x => x.querySelector('input[type="checkbox"][data-x="voice"], .xopt input[type="checkbox"]')).length, word: xs.filter(x => /computer/i.test(x.textContent + [...x.querySelectorAll("[aria-label],[title]")].map(e => e.getAttribute("aria-label") + e.getAttribute("title")).join(" "))).length }; });
    const cv = await p.evaluate(() => { const v = document.getElementById("vpanel") || document.querySelector(".gvnote"); return /computer voice/i.test(document.body.textContent) || /computer voice/i.test((v || {}).innerHTML || ""); });
    if (cv) bad('"Computer voice" is still on the page');
    if (!all.n || all.box || all.word || all.spk !== all.steps) bad(`explainers: ${JSON.stringify(all)}`);
    await go(p, "#course");
    let r = await open("dcpd-collision-50");
    if (!r) return bad("no speaker button on the DCPD + Collision explainer");
    if (r.label !== "Listen" || r.on !== "false" || !r.panel || r.h < 44) bad(`at first: ${JSON.stringify(r)}`);
    await p.evaluate(() => { window.riboVoice.say = (me, t, done) => { window.__said = t; setTimeout(done, 900); return true; }; });
    await tap(p, s, '[data-explainer="dcpd-collision-50"] .xspk'); await W(250); r = await open("dcpd-collision-50");
    const said = await p.evaluate(() => { const c = document.querySelector('[data-explainer="dcpd-collision-50"] .xsay').cloneNode(true); c.querySelectorAll(".abx").forEach(x => x.remove()); return [window.__said, c.textContent]; });   // task 362: the full line sits behind Details, where the page may add an abbreviation's long form
    if (r.on !== "true" || !r.talk || r.saved || !said[0] || said[0] !== said[1]) bad(`after Listen: ${JSON.stringify({ on: r.on, talk: r.talk, saved: r.saved, said: said[0] === said[1] })}`);
    await W(1200); r = await open("dcpd-collision-50");
    if (r.talk) bad("the speaker still moves after the step was read");
    await p.reload(); await W(1200); r = await open("dcpd-collision-50");   // a real reload: going to the same #hash is not one
    if (r.on !== "false") bad("Listen is still on after a reload: it must start off on every visit (task 361)");
    await tap(p, s, '[data-explainer="dcpd-collision-50"] .xspk'); await W(250); await tap(p, s, '[data-explainer="dcpd-collision-50"] .xspk'); await W(250); r = await open("dcpd-collision-50");
    if (r.on !== "false" || r.saved || r.talk) bad(`after a second tap: ${JSON.stringify(r)}`);
  },
  "Course: step-only explainers, and their link under an answer": async (p, s, bad) => {
    await go(p, "#course");
    for (const [id, n] of [["dcpd-collision-50", 6], ["fault-moves", 9], ["non-earner-18", 6], ["cancel-notice", 7], ["uninsured-car-damage", 7]]) {
      const r0 = await p.evaluate(id => { const h = document.querySelector(`[data-explainer="${id}"]`); if (!h) return null;
        for (let d = h.closest("details"); d; d = d.parentElement.closest("details")) d.open = true; h.scrollIntoView();
        const b = h.querySelector(".xbox"); return b && { play: !!b.querySelector('[data-x="play"]'), voice: (b.querySelector('[data-x="voice"]') || { getAttribute: () => "" }).getAttribute("aria-pressed") === "true" }; }, id);
      if (!r0) { bad(`${id}: not in a lesson`); continue; }
      if (r0.play || r0.voice) bad(`${id}: play button ${r0.play}, voice on ${r0.voice}`);
      for (let k = 1; k < n; k++) await p.click(`[data-explainer="${id}"] [data-x="next"]`);
      const last = await p.evaluate(id => document.querySelector(`[data-explainer="${id}"] .xn`).textContent, id);
      if (last !== `Step ${n} of ${n}`) bad(`${id}: after Next × ${n - 1}: "${last}"`);
    }
    await go(p, "#practice");
    const a = await p.evaluate(() => { const q = Q.concat(MQ).find(q => q.d === "auto" && /non-earner/i.test(q.q)); if (!q) return null; deck = [q]; i = 0; answered = false; render(); return q.a; });   // task 263: a DC-PD fault-split answer has its one-bar picture and no stepped link; the non-earner answer still links its step-only explainer
    if (a == null) return bad("no non-earner question in Auto");
    await tap(p, s, `#quiz .opt[data-oi="${a}"]`); await W(400);
    const q = await p.evaluate(() => { const d = document.querySelector("#quiz .fb > .qxpl"), nr = document.querySelector("#quiz .fb > .nextrow");
      return d && { open: d.open, before: !!nr && !!(d.compareDocumentPosition(nr) & Node.DOCUMENT_POSITION_FOLLOWING) }; });
    if (!q) bad("no step-by-step link under the non-earner answer"); else if (q.open || !q.before) bad(`step-by-step link: open ${q.open}, before Next ${q.before}`);
  },

  // task 147 #2: a topic-map filter is a "spot" only if it is narrow: at most 15% of Practice, and (20+ matches) mostly in its own area.
  // "lien" matched "client" and put a fake weakest spot on Progress.
  "Progress: topic filters stay narrow": async (p, s, bad) => {
    if (isPhone(s)) return;   // data only, once
    await go(p, "#progress");
    const wide = await p.evaluate(() => { const out = [], P = Q.filter(q => !q.law), matches = f => { const re = f.re || f, d = f.d; return P.filter(q => (!d || q.d === d) && re.test(q.q + " " + q.o.join(" "))); };   // the Practice bank: law sets are on-topic by design
      TOPICS.forEach(t => t.groups.forEach(g => g.items.forEach(it => { const m = matches(it[3]), off = m.filter(q => q.d !== t.d).length;
        if (m.length > 0.15 * P.length || (m.length >= 20 && off * 2 > m.length)) out.push(`${it[0]}: ${m.length} (${off} outside ${t.d})`); })));
      return out; });
    if (wide.length) bad("too wide: " + wide.join("; "));
    const lien = await p.evaluate(() => { const it = TOPICS.flatMap(t => t.groups.flatMap(g => g.items)).find(x => /^23A/.test(x[0])), f = it && it[3], re = f && (f.re || f);
      return it ? Q.filter(q => (!f.d || q.d === f.d) && re.test(q.q + " " + q.o.join(" "))).filter(q => /client/i.test(q.q) && !/\b23A\b|lienholder|\bliens?\b/i.test(q.q + " " + q.o.join(" "))).length : -1; });
    if (lien !== 0) bad(`23A filter still matches ${lien} questions only through "client"`);
  },

  // round 3, #3: the question must start right under the sticky timer (from the intro, after Next, Previous and a grid jump),
  // and nothing but the mock is around it: no hard-rules explainers, best scores, night-before card, or Term/OPCFs/Big picture tabs
  // task 147 #3: the last days add the area answered least (by exam share) and the weakest topic; the drill has one name
  "Today: last days add an area step and the weakest spot": async (p, s, bad) => {
    await go(p, "#plan");
    const setDays = n => p.evaluate(n => { const d = new Date(Date.now() + n * 864e5), z = x => String(x).padStart(2, "0");
      const v = `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; store.set("ribo-examdate", v); $("#examDate").value = v; renderToday(); }, n);
    const steps = () => p.evaluate(() => [...document.querySelectorAll("ol.final li")].map(li => li.innerText.replace(/\s+/g, " ")));
    await setDays(3);
    const w = await p.evaluate(() => Object.fromEntries(TOPICS.map(t => [t.name, t.w])));
    let r = await steps(); const area = r.find(t => /^(General|Auto|Habitational|Commercial|Travel) questions/.test(t));
    if (!area) bad("3 days: no area step"); else { const nm = area.split(" ")[0], m = area.match(/You have answered 0 of (\d+)\. It is (\d+)% of the exam\./);
      if (!m || +m[2] !== w[nm]) bad(`3 days, fresh profile: area step reads '${area.slice(0, 120)}'`); }
    if (r.findIndex(t => /questions/.test(t) && t === area) !== r.findIndex(t => /^Your mistakes/.test(t)) + 1) bad("the area step is not right after 'Your mistakes'");
    // three Indemnity questions answered wrong twice each: Indemnity becomes the weakest spot
    await p.evaluate(() => { const it = TOPICS.flatMap(t => t.groups.flatMap(g => g.items)).find(x => x[0] === "Indemnity");
      Q.filter(q => !q.law && it[3].test(q.q + " " + q.o.join(" "))).slice(0, 3).forEach(q => { stats[q.id] = { s: 2, c: 0 }; }); });
    await setDays(3); r = await steps();
    if (!r.some(t => /^Your weakest spot: Indemnity General · 0% right \(0 of 6\)/.test(t))) bad("no 'Your weakest spot: Indemnity' step: " + r.map(t => t.slice(0, 40)).join(" | "));
    await setDays(6); r = await steps();
    if (!r.some(t => /questions You have answered|questions Your lowest area/.test(t)) || !r.some(t => /^Your weakest spot/.test(t))) bad("4+ days: area or weakest-spot step missing");
    await p.evaluate(() => [...document.querySelectorAll("ol.final [data-fd]")].find(b => /^Practise this/.test(b.textContent)).click()); await W(600);
    const t = await p.evaluate(() => ({ hash: location.hash, topic, sel: $("#topicSel") && $("#topicSel").selectedOptions[0].text, sum: $("#rsetSum").textContent }));
    if (t.hash !== "#practice" || t.topic !== "custom" || !/^This topic: Indemnity/.test(t.sel)) bad("Practise this from Today: " + JSON.stringify(t));
    if (!/^This topic: Indemnity/.test(t.sum)) bad(`Round settings line still reads '${t.sum}'`);   // #2.4: written before the option existed
    await go(p, "#plan"); await setDays(1); r = await steps();
    if (!r.some(t => /10 questions on the hard topics: OPCFs( \(Ontario Policy Change Forms\))?, driving other cars, agent vs broker and deductible by fault\. Stop after it\./.test(t)) || r.some(t => /your weak spots/i.test(t))) bad("1 day: the morning drill does not say what it is: " + r.join(" | ").slice(0, 400));
    const names = await p.evaluate(() => [...document.querySelectorAll("#topicSel option, #v-progress *")].map(x => x.textContent).filter(x => /Weak-spot drill|^Weak spots/.test(x)));
    if (names.length) bad("old drill names left: " + names.join("; "));
  },

  // task 147 #4: a Practice round ends with "Redo the N I got wrong" and the misses folded; a redo round never says exam-ready
  // task 532, row 2: on a phone 0 to 2 of the 4 answers were on the screen when Practice opened, on a computer the first question began at the very bottom
  "Practice opens with the question in view: the timer's line once, lists and cards below (task 532)": async (p, s, bad) => {
    await go(p, "#practice"); const ph = isPhone(s);
    const M = () => p.evaluate(() => { const T = q => { const e = document.querySelector(q); return e && e.getClientRects().length ? Math.round(e.getBoundingClientRect().top + scrollY) : null; }; return { note: T("#ftNote"), card: T("#quiz .qcard"), end: Math.round(document.querySelector("#quiz").getBoundingClientRect().bottom + scrollY), ol: T("#practiceUI .opcflink"), night: T("#nightPractice"), last: T("#lastPractice"), desc: document.getElementById("ftime").getAttribute("aria-describedby"),
      n: [...document.querySelectorAll("#quiz .opts .opt")].filter(o => o.getBoundingClientRect().bottom <= innerHeight).length }; });
    let r = await M(); if (r.note === null) bad("the first visit does not explain the timer");
    if (ph && (r.ol === null || r.ol < r.end)) bad(`phone: "OPCF list" at ${r.ol}px is not below the question (ends at ${r.end}px)`);
    if (!ph && (r.night === null || r.last === null || r.night < r.end || r.last < r.end)) bad(`computer: the cards at ${r.night} and ${r.last}px are not below the question (ends at ${r.end}px)`);
    await tap(p, s, "#quiz .opts .opt"); await W(500); if ((await M()).note === null) bad("the line goes away under the finger, on the first answer");
    await p.evaluate(() => { store.set("ribo-round-run", null); }); 
    for (let k = 0; k < 3; k++) { await p.reload(); await settle(p, 1200); await p.evaluate(() => { scrollTo(0, 0); topic = "all"; start(); }); await W(150); await p.evaluate(() => scrollTo(0, 0)); r = await M(); if (ph && r.note !== null) bad("the timer's line shows again on a later visit"); if (r.desc !== "ftNote") bad("the clock lost its description");
      if (r.card > (ph ? 500 : 620)) { bad(`the question starts at ${r.card}px`); break; } }
    // counted over every question, not over a few random ones: before, a phone showed 2 or more of the 4 answers on 4 questions of 10, a computer none
    const c = await p.evaluate(() => { const c = [0, 0, 0, 0, 0]; Q.forEach(q => { deck = [q]; i = 0; answered = false; render(); ftDraw(); scrollTo({ top: 0, behavior: "instant" }); c[[...document.querySelectorAll("#quiz .opts .opt")].filter(o => o.getBoundingClientRect().bottom <= innerHeight).length]++; }); return c; }), all = c.reduce((a, b) => a + b, 0), min = ph ? 2 : 3, ok = c.slice(min).reduce((a, b) => a + b, 0);
    console.log("      questions with 0, 1, 2, 3, 4 answers in view on opening: " + c.join(" ")); if (ok < all * .9) bad(`only ${ok} of ${all} questions open with ${min} answers or more in view: ${c.join(", ")}`);
  },
  // task 532, row 6: the score came to rest, and a quarter of a second later slid 60 px up under the tabs, when the clock's own tick hid the timer lines
  "Practice: the round's score stays where it lands (task 532)": async (p, s, bad) => {
    for (const redo of [false, true]) { await go(p, "#practice");
      await p.evaluate(() => { topic = "all"; roundSize = 10; buildFilters(); start(); i = deck.length - 1; right = 9; render(); }); await W(400);
      await tap(p, s, "#quiz .opts .opt"); await W(400);
      const r = await p.evaluate(async () => { const at = () => { const a = document.querySelector("#quiz .eyebrow"), n = document.querySelector("nav.tabs").getBoundingClientRect(), b = a.getBoundingClientRect(); return { t: a.textContent, y: Math.round(b.top), nav: Math.round(n.bottom), on: !document.getElementById("ftime").hidden, note: !document.getElementById("ftNote").hidden }; };
        document.getElementById("next").click(); const o = [at()]; for (let k = 0; k < 12; k++) { await new Promise(r => setTimeout(r, 100)); o.push(at()); } return o; });
      if (r[0].t !== "Set complete") return bad("not the round's end: " + r[0].t);
      if (r[0].on || r[0].note) bad("the timer lines are still there when the score is drawn");
      const y = r[r.length - 1].y; if (r.slice(6).some(x => Math.abs(x.y - y) > 1)) bad("the score still moves half a second later: " + r.map(x => x.y).join(" ")); if (r.some((x, k) => k && Math.abs(x.y - r[k - 1].y) > 40 && k > 5)) bad("a late jump");
      if (y < r[r.length - 1].nav) bad(`"Set complete" ends at ${y}px, under the tabs (${r[r.length - 1].nav}px)`); }
  },
  // task 532, row 11: after an answer "Next question" was 994 to 2,368 px down a computer's page; now the phone's bar is there too
  "Practice: Next question stays on the screen after an answer, on a computer too (task 532)": async (p, s, bad) => {
    await go(p, "#practice"); const out = [];
    for (const w of isPhone(s) ? [null] : [null, 1000, 700]) { if (w) { await p.setViewportSize({ width: w, height: 900 }); await W(300); }
      for (const pick of ["math", "long", "pic"]) { await p.evaluate(pick => { const q = pick === "math" ? Q.find(q => CALC.needsMath(q.q, q.o)) : pick === "long" ? Q.slice().sort((a, b) => b.e.length - a.e.length)[0] : Q.find(q => { const f = window.PICS && PICS.figure && PICS.figure(q, null); return !!f; }); topic = "all"; deck = [q, Q[0], Q[1]]; i = 0; right = 0; answered = false; render(); }, pick); await W(250);
        await tap(p, s, "#quiz .opts .opt"); await W(900);
        const r = await p.evaluate(async () => { const n = document.getElementById("next"), f = document.querySelector(".gfab"), hit = () => { const b = n.getBoundingClientRect(), e = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2), g = f && f.getClientRects().length ? f.getBoundingClientRect() : null;
              return { top: Math.round(b.top), seen: b.top >= 0 && b.bottom <= innerHeight + 1, hit: e === n || n.contains(e), fab: !!g && Math.min(b.right, g.right) - Math.max(b.left, g.left) > 0 && Math.min(b.bottom, g.bottom) - Math.max(b.top, g.top) > 0 }; };
          const o = [hit()], max = document.querySelector("#quiz .qcard").getBoundingClientRect().bottom + scrollY - innerHeight, y0 = scrollY; for (const t of [.25, .5, .75]) { if (max <= y0) break; scrollTo({ top: y0 + (max - y0) * t, behavior: "instant" }); await new Promise(r => setTimeout(r, 60)); o.push(hit()); } return { o, h: document.querySelector("#quiz .nextrow").offsetHeight }; });
        if (r.o.some(x => !x.seen || !x.hit || x.fab)) bad(`${w || "full"} wide, ${pick}: ${JSON.stringify(r.o)}`); if (r.h > 90) bad(`the bar is ${r.h}px tall`); } }
  },
  "Practice: round end redoes what was missed": async (p, s, bad) => {
    await go(p, "#practice");
    const play = wrongIdx => p.evaluate(wrongIdx => { const n = deck.length; for (let k = 0; k < n; k++) { const q = deck[i];
        [...document.querySelectorAll("#quiz .opts .opt")].find(b => (+b.dataset.oi === q.a) !== wrongIdx.includes(k)).click(); document.getElementById("next").click(); } }, wrongIdx);
    await p.evaluate(() => { topic = "all"; roundSize = 10; buildFilters(); start(); });
    await play([0, 4, 7]); await W(300);
    let e = await p.evaluate(() => ({ eb: $("#quiz .eyebrow").textContent, b: [...document.querySelectorAll("#quiz .rowbtns .btn")].map(x => x.textContent + (x.classList.contains("ghost") ? "~" : "")),
      p: $("#quiz .qcard p").textContent, n: document.querySelectorAll("#quiz details.rmiss details.miss").length, open: document.querySelector("#quiz details.rmiss").open }));
    if (e.b[0] !== "Redo the 3 I got wrong" || e.b[1] !== "Next round~") bad("round end buttons: " + e.b.join(" | "));
    if (e.n !== 3 || !e.open) bad(`miss list (task 423: starts open): ${e.n} items, open ${e.open}`);
    if (!/^Below the 75% pass mark\. Missed: \d+ \w+/.test(e.p) || /matching lesson/.test(e.p)) bad(`mixed round text: '${e.p}'`);
    await tap(p, s, "#redoRound"); await W(400);
    const r = await p.evaluate(() => ({ topic, n: deck.length, sel: $("#topicSel").selectedOptions[0].text, top: Math.round($("#quiz .qcard").getBoundingClientRect().top) }));
    if (r.topic !== "mockredo" || r.n !== 3 || r.sel !== "Redo from your last round (3)") bad("redo round: " + JSON.stringify(r));
    await play([1]); await W(300);
    e = await p.evaluate(() => ({ eb: $("#quiz .eyebrow").textContent, b: [...document.querySelectorAll("#quiz .rowbtns .btn")].map(x => x.textContent), p: $("#quiz .qcard p").textContent }));
    if (e.eb !== "Redo complete" || e.b[0] !== "Redo again (1)" || e.b[1] !== "Back to mixed practice" || /exam-ready/i.test(e.p)) bad("redo end: " + JSON.stringify(e));
    await tap(p, s, "#toMixed"); await W(400);
    if ((await p.evaluate(() => topic)) !== "smart") bad("'Back to mixed practice' did not start a mixed round");
  },

  // task 237: Numbers and OPCF cards match their sources: OPCF 2 has a card (the sheet lists it); the accident card is about injury or damage
  // (OAP 1 1.4.4); the outside-law numbers name their law (HTA s. 199 (1) and Reg. 596 s. 11, CAIA s. 2 (3), O. Reg. 419/15 s. 3, Reg. 552 s. 1.5 (1))
  // task 246: the last 50 and the math recipes, a page to read on the site (#last, from last-look.html, HQ's checked sheet and cards):
  // the same reader as #night; every recipe example adds up; the night view and the cards lead to it.
  "Last look: the last 50 and the math recipes": async (p, s, bad) => {
    await go(p, "#night"); await settle(p, 2000, () => !!document.querySelector("#v-night .nbody .nrow"));
    if (!(await p.$('#v-night .nprint a[href="#last"]'))) bad("no link from the night view to #last");
    await go(p, "#last"); await settle(p, 3000, () => !!document.querySelector("#v-last .nbody .nrow"));
    const v = await p.evaluate(() => { const V = document.getElementById("v-last"), ch = [...V.querySelectorAll(".njump button")];
      return { shown: !V.hidden, lines: V.querySelectorAll(".nbody ol.l50 > li.nrow").length, cards: V.querySelectorAll(".nbody section.rcp.nrow").length, one: V.querySelectorAll(".nbody table.one tr.nrow").length,
        chips: ch.length, parts: ch.filter(b => b.classList.contains("part")).length, low: ch.filter(b => b.getBoundingClientRect().height < 40).length,
        stepRows: V.querySelectorAll(".rcp li.nrow").length, ab: V.querySelectorAll(".nbody abbr.ab").length, cites: V.querySelectorAll(".nbody a.cite").length,
        wide: document.scrollingElement.scrollWidth > innerWidth + 1, print: !!V.querySelector('.nprint a[href="last-look.html"]'),
        hq: /Notes for HQ|Picture:|Drawn:|Unverified|mathsteps|\bgp\b|\bL\d\b/.test(V.querySelector(".nbody").textContent) }; });
    if (!v.shown || v.lines !== 50 || v.cards !== 32 || v.one < 20) bad(`last view: ${JSON.stringify(v)}`);
    if (v.parts !== 2 || v.chips < 10) bad(`jump chips: ${v.chips} (${v.parts} parts)`);
    if (v.low) bad(`${v.low} jump chips under 40px`);
    if (v.stepRows) bad(`${v.stepRows} recipe steps open on their own (the card is one line)`);
    if (v.ab < 30 || v.cites < 40) bad(`last view: ${v.ab} terms, ${v.cites} cite links`);
    if (v.wide) bad("the last view scrolls sideways");
    if (!v.print) bad("no Print or PDF link");
    if (v.hq) bad("HQ's notes or picture notes are on the page");
    // every worked step "a op b = c" adds up
    const sums = await p.evaluate(() => { const out = [], re = /((?:\$?\d[\d,]*(?:\.\d+)?%?\s*[×÷+−-]\s*)+\$?\d[\d,]*(?:\.\d+)?)\s*=\s*\$?(\d[\d,]*(?:\.\d+)?)(%?)/g; let n = 0;
      document.querySelectorAll("#v-last .rcp li, #v-last .rcp p, #v-last table.one td").forEach(el => { const t = el.textContent; let m; re.lastIndex = 0;
        while ((m = re.exec(t))) { const e = m[1].replace(/[$,]/g, "").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/(\d+(?:\.\d+)?)%/g, "($1/100)"); let x; try { x = Function("return " + e)(); } catch (er) { continue; }
          const r = +m[2].replace(/,/g, ""); n++; if (!(Math.abs(x - r) < 0.006 || (m[3] && Math.abs(Math.round(x * 100) - r) < 0.5))) out.push(`${m[0]} (is ${+x.toFixed(4)})`); } }); return { n, out }; });
    if (sums.n < 100) bad(`only ${sums.n} worked steps found`);
    if (sums.out.length) bad(`steps that don't add up: ${sums.out.slice(0, 5).join("; ")}`);
    // a line and a card each open one "more"; the card's has the calculator
    const pick = async sel => { await p.evaluate(sel => { document.querySelectorAll("[data-t246]").forEach(x => delete x.dataset.t246); const el = document.querySelector(sel); el.scrollIntoView({ block: "center" }); (el.querySelector("h3") || el).dataset.t246 = "1"; }, sel); await W(300);
      await tap(p, s, "#v-last [data-t246]").catch(e => bad(`tapping ${sel}: ` + String(e).slice(0, 80))); await W(700); };
    await pick("#l50-1");
    const m1 = await p.evaluate(() => { const m = document.querySelectorAll("#v-last .nmore"); return { n: m.length, t: m[0] ? m[0].textContent : "" }; });
    if (m1.n !== 1 || !/1\.7\.3/.test(m1.t)) bad(`line 1's more: ${JSON.stringify(m1).slice(0, 200)}`);
    await pick("#rcp-18");
    const m2 = await p.evaluate(() => { const m = document.querySelectorAll("#v-last .nmore"); return { n: m.length, inCard: !!document.querySelector("#rcp-18 .nmore"), b: m[0] ? [...m[0].querySelectorAll("button")].map(b => b.textContent) : [] }; });
    if (m2.n !== 1 || !m2.inCard || !m2.b.includes("Open the calculator")) bad(`co-insurance card's more: ${JSON.stringify(m2)}`);
    await p.evaluate(() => [...document.querySelectorAll("#rcp-18 .nmore button")].find(b => b.textContent === "Open the calculator").click()); await W(500);
    if (!(await p.evaluate(() => window.CALC && CALC.isOpen()))) bad("the calculator didn't open");
    // Read to me reads it; the cards on Plan lead here
    const said = await p.evaluate(() => { document.querySelector(".gfab").click(); const t = guide.steps.filter(x => x.el && x.el.closest && x.el.closest("#v-last")).length; const b = document.querySelector('.gbar [data-g="stop"]'); if (b) b.click(); return t; });
    if (said < 150) bad(`Read to me has ${said} lines in the last view`);
    await go(p, "#plan"); const pc = await p.evaluate(() => { const a = document.getElementById("lastPlan"); return a ? a.getAttribute("href") : null; });
    if (pc !== "#last") bad(`Plan card: ${pc}`);
  },

  // task 254: a bare "x.y" counts as an OAP 1 section only after OAP or inside brackets, and never when it belongs to a Statutory Condition or the Exam Rules.
  "Cites: Statutory Condition and Exam Rules numbers are not linked as OAP sections": async (p, s, bad) => {
    const NOTOAP = "(?:Stat(?:utory)?\\.?\\s*Cond(?:ition)?s?\\.?|Exam\\s+Rules?)\\s*(?:\\d+(?:\\.\\d+)*|[\\s(),;]|and|or|to|–|-)*$";
    const sweep = where => p.evaluate(([NOTOAP, where]) => { const re = new RegExp(NOTOAP, "i"), out = [];
      document.querySelectorAll("a.cite[data-law=oap]").forEach(a => { if (a.closest("#side")) return; const b = a.closest("p,li,td,th,dd,figcaption,.explain,.what,.cap,div"); if (!b) return;
        const r = document.createRange(); r.setStart(b, 0); r.setEndBefore(a); const pre = r.toString().replace(/\s+/g, " ").slice(-60); if (re.test(pre)) out.push(`${where}: "…${pre.slice(-30)}[${a.textContent}]"`); }); return out; }, [NOTOAP, where]);
    const wrong = [];
    // fixed cases: each wrong form, and the right ones still linked
    await go(p, "#practice");
    const unit = await p.evaluate(async () => { const W = ms => new Promise(r => setTimeout(r, ms)); const q = Q[0]; deck = [q]; i = 0; right = 0; answered = false; render(); document.querySelector("#quiz .opts .opt").click(); await W(300);
      const fb = document.querySelector("#quiz .fb"), mk = t => { const e = document.createElement("p"); e.className = "t254"; e.textContent = t; fb.appendChild(e); CITES.scan(e); return e.querySelectorAll("a.cite[data-law=oap]").length; };
      return { sc1: mk("Refund (Stat. Cond. 11 (1.2))."), sc2: mk("Statutory Condition 8 (1.1), (1.3)."), er: mk("Arrive early (Exam Rules 3.3, 3.7)."), er2: mk("(RIBO Exam Rules 2.22; 2.4)"),
        oap: mk("Cancelling (OAP 1, 1.7.3)."), br: mk("Notice to the insurer (1.4.2)."), both: mk("(Stat. Cond. 11 (1.2); OAP 1, 1.7.2)") }; });
    for (const k of ["sc1", "sc2", "er", "er2"]) if (unit[k]) wrong.push(`sample ${k}: ${unit[k]} OAP links`);
    if (unit.oap !== 1 || unit.br !== 1 || unit.both !== 1) bad(`OAP cites no longer linked: ${JSON.stringify(unit)}`);
    // the site: lessons, the night view, and every Practice question that names either
    await go(p, "#course"); await p.evaluate(() => document.querySelectorAll("details.lesson").forEach(d => { d.open = true; })); await W(1800);
    wrong.push(...await sweep("lessons"));
    await go(p, "#night"); await settle(p, 2500, () => !!document.querySelector("#v-night .nbody .nrow")); wrong.push(...await sweep("night before"));
    await go(p, "#practice");
    const ids = await p.evaluate(() => Q.filter(q => /Stat(utory)?\.? ?Cond|Exam Rule/i.test(JSON.stringify(q))).map(q => q.id));
    for (const id of ids) { await p.evaluate(id => { const q = Q.find(x => x.id === id); topic = "all"; deck = [q]; i = 0; right = 0; answered = false; render(); const o = document.querySelectorAll("#quiz .opts .opt")[q.a]; if (o) o.click(); }, id); await W(300); wrong.push(...await sweep("practice " + id)); }
    if (ids.length < 5) bad(`only ${ids.length} Practice questions name a Statutory Condition or the Exam Rules`);
    if (wrong.length) bad(`${wrong.length} numbers linked as OAP sections: ${wrong.slice(0, 6).join("; ")}`);
  },

  // task 253: a law's name (SABS, OAP 1, RIB Act, Reg. 991, Reg. 668) opens the panel on a plain one-line meaning first, then the law text.
  "Law names: the panel says what the law is before its text": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(async () => { const W = ms => new Promise(r => setTimeout(r, ms));
      const q = Q.find(x => /SABS,? s\. ?2 \(1\.0\.1\)/.test(x.e)) || Q.find(x => /SABS,? s\. ?\d/.test(x.e)); if (!q) return { err: "no Practice question citing SABS" };
      deck = [q]; i = 0; right = 0; answered = false; render(); document.querySelector("#quiz .opts .opt").click(); await W(400);
      const a = document.querySelector("#quiz .fb a.cite[data-law=sabs]"); if (!a) return { err: "no SABS link in the answer" };
      a.id = "t253cite"; a.scrollIntoView({ block: "center" }); return { t: a.textContent }; });
    if (r.err) return bad(r.err);
    await W(400); await p.focus("#t253cite"); await W(300);
    if (isPhone(s)) await tap(p, s, "#t253cite"); else await tap(p, s, ".citepop button");
    await W(1500);
    const v = await p.evaluate(() => { const b = document.querySelector("#side .sidebody"), m = b && b.querySelector(".srcmean"), l = b && b.querySelector(".lwrlist");
      const mr = m && m.getBoundingClientRect(), br = b && b.getBoundingClientRect();
      return { m: m ? m.textContent : "", first: !!(m && l && (m.compareDocumentPosition(l) & Node.DOCUMENT_POSITION_FOLLOWING)), seen: !!(mr && br && mr.top >= br.top - 1 && mr.top < br.top + 200) }; });
    if (!/^SABS: Statutory Accident Benefits Schedule/.test(v.m)) bad(`after tapping '${r.t}': no plain meaning first (${JSON.stringify(v.m)})`);
    if (!v.first) bad("the meaning is not above the law text");
    if (!v.seen) bad("the meaning is not in view when the panel opens");
    // the other laws, and the OAP 1 page view
    const all = await p.evaluate(async () => { const W = ms => new Promise(r => setTimeout(r, ms)), out = {};
      for (const [law, sec] of [["rib", "8 (3)"], ["reg991", "14"], ["fdr", "10 (5)"]]) { SOURCE.law(law, sec); await W(900); const m = document.querySelector("#side .sidebody .srcmean"); out[law] = m ? m.textContent : ""; }
      SOURCE.cite("oap1", "1.7.3"); await W(1500); const m = document.querySelector("#side .sidebody .srcmean"); out.oap1 = m ? m.textContent : ""; return out; });
    const want = { rib: /^RIB Act: Registered Insurance Brokers Act/, reg991: /^Reg\. 991: Regulation 991 under the RIB Act/, fdr: /^Reg\. 668: Fault Determination Rules/, oap1: /^OAP 1: Ontario Automobile Policy, owner's form/ };
    for (const k in want) if (!want[k].test(all[k] || "")) bad(`${k}: meaning card ${JSON.stringify(all[k])}`);
    // the word itself (a dotted term) opens the Term panel with the glossary's plain line first
    await p.evaluate(() => SIDE.close && SIDE.close()); await W(400);
    await p.evaluate(() => { const a = [...document.querySelectorAll("#quiz .fb abbr.ab")].find(x => x.textContent === "SABS"); if (a) { a.id = "t253ab"; a.scrollIntoView({ block: "center" }); } });
    if (!(await p.$("#t253ab"))) return bad("no dotted SABS in the answer");
    await W(300); await tap(p, s, "#t253ab"); await W(900);
    const t = await p.evaluate(() => { const c = document.querySelector("#side .sidebody .sidecard"); return { c: c ? c.textContent : "", n: document.querySelector("#side .sidebody").textContent.split("Statutory Accident Benefits Schedule").length - 1 }; });
    if (!/^SABSStatutory Accident Benefits Schedule[.:] [Tt]he regulation that sets accident benefits/.test(t.c)) bad(`SABS Term panel's first card: ${JSON.stringify(t.c.slice(0, 120))}`);
    if (t.n > 1) bad(`the Term panel spells out SABS ${t.n} times`);
    const terms = await p.evaluate(() => ["FSRA", "CAIA", "RIB Act", "OAP 1", "Reg. 668"].map(w => { SIDE.term(w, ""); const c = document.querySelector("#side .sidebody .sidegloss .what"); return [w, c ? c.textContent : ""]; }));
    for (const [w, t2] of terms) if (t2.length < 30) bad(`${w}: no plain line in the Term panel (${JSON.stringify(t2)})`);
  },

  // task 250: the night before is a page to read on the site (#night), from night-before.html's own words (that page stays the print/PDF one):
  // jump chips, one column on a phone, terms and cites live, a tap on a line opens one "more" (cite summaries, Practise this); Read to me says the
  // sheet's own lines. The Practice and Today cards say "one page to read", not "printable" or "two pages".
  "Night before: one page to read on the site": async (p, s, bad) => {
    await go(p, "#practice");
    const card = await p.evaluate(() => { const a = document.getElementById("nightPractice"); return a ? { href: a.getAttribute("href"), t: a.textContent } : null; });
    if (!card || card.href !== "#night" || !/one page to read/.test(card.t) || /print|two pages|PDF/i.test(card.t)) bad(`Practice card: ${JSON.stringify(card)}`);
    await go(p, "#night"); await settle(p, 2500, () => !!document.querySelector("#v-night .nbody .nrow"));
    const v = await p.evaluate(() => { const V = document.getElementById("v-night"), ch = [...V.querySelectorAll(".njump button")];
      return { shown: !V.hidden, h2: V.querySelectorAll(".nbody h2").length, chips: ch.length, low: ch.filter(b => b.getBoundingClientRect().height < 40).length,
        ab: V.querySelectorAll(".nbody abbr.ab").length, cites: V.querySelectorAll(".nbody a.cite").length, bad: [...V.querySelectorAll(".nbody a.cite")].filter(a => /Stat\. Cond\. \d+\s*\($|Exam Rules/.test(a.closest("td,li,p").textContent.slice(0, a.closest("td,li,p").textContent.indexOf(a.textContent)))).map(a => a.textContent),
        wide: document.scrollingElement.scrollWidth > innerWidth + 1, print: !!V.querySelector('.nprint a[href="night-before.html"]'), rows: V.querySelectorAll(".nrow").length }; });
    if (!v.shown || v.h2 < 12 || v.chips !== v.h2) bad(`night view: ${JSON.stringify(v)}`);
    if (v.low) bad(`${v.low} jump chips under 40px`);
    if (v.ab < 30 || v.cites < 40) bad(`night view: ${v.ab} terms, ${v.cites} cite links`);
    if (v.bad.length) bad(`Statutory Condition or Exam Rules numbers linked as OAP sections: ${v.bad.join(", ")}`);
    if (v.wide) bad("the night view scrolls sideways");
    if (!v.print) bad("no Print or PDF link");
    // a chip jumps to its section
    await p.evaluate(() => { document.querySelectorAll("#v-night .njump button")[4].dataset.t250 = "1"; });
    await tap(p, s, "#v-night .njump button[data-t250]").catch(e => bad("tapping a jump chip: " + String(e).slice(0, 80))); await W(800);
    const top = await p.evaluate(() => Math.round(document.getElementById("nb-4").getBoundingClientRect().top));
    if (top < 0 || top > 260) bad(`the "${await p.evaluate(() => document.getElementById("nb-4").textContent)}" chip left its heading at ${top}px`);
    // a line opens its "more"; another line closes the first
    const pick = async re => { await p.evaluate(re => { const tr = [...document.querySelectorAll("#v-night tr.nrow")].find(t => new RegExp(re).test(t.textContent)); tr.scrollIntoView({ block: "center" }); document.querySelectorAll("[data-t250r]").forEach(x => delete x.dataset.t250r); tr.cells[1].dataset.t250r = "1"; }, re); await W(300); await tap(p, s, "#v-night [data-t250r]").catch(e => bad(`tapping the line ${re}: ` + String(e).slice(0, 80))); await W(700); };
    await pick("^Cancel for non-payment");
    const m1 = await p.evaluate(() => { const m = document.querySelectorAll("#v-night .nmore"); return { n: m.length, t: m[0] ? m[0].textContent : "", pr: m[0] ? [...m[0].querySelectorAll("button")].map(b => b.textContent) : [] }; });
    if (m1.n !== 1 || !/1\.7\.3/.test(m1.t) || !m1.pr.some(t => /^Practise this \(\d+\)$/.test(t))) bad(`the cancel line's more: ${JSON.stringify(m1).slice(0, 200)}`);
    await pick("^Newly acquired car");
    const m2 = await p.evaluate(() => [document.querySelectorAll("#v-night .nmore").length, document.querySelectorAll('#v-night .nrow[aria-expanded="true"]').length]);
    if (m2[0] !== 1 || m2[1] !== 1) bad(`after a second line: ${m2[0]} boxes, ${m2[1]} lines open (want 1)`);
    // Read to me: the sheet's own lines (header rows not read; only the view's title and intro are new)
    const said = await p.evaluate(() => { document.querySelector(".gfab").click(); const t = guide.steps.filter(x => x.el && x.el.closest && x.el.closest("#v-night")).map(x => typeof x.kt === "function" ? x.kt() : ""); return t; });
    await p.evaluate(() => { const b = document.querySelector('.gbar [data-g="stop"]'); if (b) b.click(); });
    if (said.length < 80) bad(`Read to me has ${said.length} lines in the night view`);
    if (said.some(t => /^What: Time: Book$/.test(t))) bad("Read to me reads the table headers");
  },

  // task 252: a dotted underline promises a meaning. Every dotted term (abbreviations, coverage terms, the RIBO bodies with icons) found in the
  // lessons, the cards and answered Practice questions must open the Term panel with its meaning; and a tap inside an answered option (a disabled
  // button, which gets no click events) must open it too, for terms and cite links alike.
  "Terms: every dotted term opens its meaning, also inside an answered option": async (p, s, bad) => {
    await go(p, "#course");
    const seen = {}, empty = [];
    const collect = async where => { const r = await p.evaluate(() => [...document.querySelectorAll("abbr.ab")].filter(a => !a.closest("#side")).map(a => [a.textContent.trim(), a.dataset.mean || ""]));
      r.forEach(([t, f]) => { if (!f.trim()) empty.push(`${t} (${where})`); else seen[t + "|" + f] = [t, f, where]; }); };
    await p.evaluate(() => document.querySelectorAll("details.lesson").forEach(d => { d.open = true; })); await W(1500);
    await collect("lessons");
    await go(p, "#cards");
    for (const k of await p.evaluate(() => Object.keys(DECKS))) {
      await p.evaluate(k => { deckKey = k; window.__q = DECKS[k].c.slice(); }, k);
      for (let b = 0; b < 400; b += 40) {
        const more = await p.evaluate(b => { const f = document.querySelector("#fcard"), part = __q.slice(b, b + 40); if (!part.length) return false;
          let box = document.getElementById("t252"); if (!box) { box = document.createElement("div"); box.id = "t252"; f.after(box); }
          box.innerHTML = ""; part.forEach(c => { const d = document.createElement("p"); d.textContent = c[0] + " — " + c[1]; box.appendChild(d); }); return true; }, b);
        if (!more) break; await W(150); await collect("cards " + k);
      }
    }
    await p.evaluate(() => { const b = document.getElementById("t252"); if (b) b.remove(); });
    await go(p, "#night"); await settle(p, 2500, () => !!document.querySelector("#v-night .nbody .nrow")); await collect("night before");
    await go(p, "#practice");
    const ids = await p.evaluate(() => Q.filter(q => /Court|Committee|Council|Chief Executive|CEO|Superintendent|FSRA|Ombud|Registrar|Tribunal|DCPD|OPCF|SABS|Collision|All Perils/.test(q.q + q.o.join(" "))).map(q => q.id));
    for (const id of ids.slice(0, 40)) {
      await p.evaluate(id => { const q = Q.find(x => x.id === id); topic = "all"; deck = [q]; i = 0; right = 0; render(); const o = document.querySelectorAll("#quiz .opts .opt")[q.a]; if (o) o.click(); }, id);
      await W(250); await collect("practice " + id);
    }
    if (empty.length) bad(`${empty.length} dotted terms with no meaning: ${[...new Set(empty)].slice(0, 8).join("; ")}`);
    const all = Object.values(seen);
    if (all.length < 40) bad(`only ${all.length} different dotted terms found`);
    const blank = await p.evaluate(list => list.filter(([t, f]) => { SIDE.term(t, f); const b = document.querySelector("#side .sidebody"); return !b || b.textContent.replace(/\s+/g, " ").trim().length < t.length + 8; }).map(x => x[0] + " (" + x[2] + ")"), all);
    await p.evaluate(() => SIDE.close());
    if (blank.length) bad(`${blank.length} terms open an empty Term panel: ${blank.slice(0, 8).join("; ")}`);
    // the live bug: Divisional Court inside the answered (disabled) option, RIB Act s. 21 (1)
    await p.evaluate(() => { const q = Q.find(q => /Divisional Court/.test(q.o.join(" ")) && /Discipline/.test(q.q)); topic = "all"; deck = [q]; i = 0; right = 0; render(); document.querySelectorAll("#quiz .opts .opt")[q.a].click(); });
    await W(900);
    const dis = await p.evaluate(() => { const a = [...document.querySelectorAll("#quiz .opts abbr.ab")].find(a => /Divisional Court/.test(a.textContent)); if (!a) return null; a.scrollIntoView({ block: "center" }); a.dataset.t252 = "1"; return a.closest("button").disabled; });
    if (dis === null) return bad("no Divisional Court term in the answered option");
    if (!dis) bad("the answered option is not disabled (this check assumes it is)");
    // at the term's place on the screen, as a finger or mouse does (Playwright won't target anything inside a disabled button)
    const tapAt = async sel => { await W(300); const b = await p.evaluate(sel => { const r = document.querySelector(sel).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, sel);
      if (isPhone(s)) await p.touchscreen.tap(b[0], b[1]); else await p.mouse.click(b[0], b[1]); };
    await tapAt('#quiz abbr[data-t252]'); await W(700);
    const sd = await p.evaluate(() => { const side = document.querySelector("#side"); return { open: !!side && !side.hidden, h: (document.querySelector("#sideT") || {}).textContent, body: ((side || document).querySelector(".sidebody") || {}).textContent || "" }; });
    if (!sd.open || sd.h !== "Divisional Court" || !/Discipline Committee/.test(sd.body)) bad(`tapping Divisional Court in the answered option: ${JSON.stringify(sd).slice(0, 160)}`);
    await p.evaluate(() => SIDE.close()); await W(300);
    const ci = await p.evaluate(() => { const a = document.querySelector("#quiz .opts a.cite"); if (!a) return false; a.scrollIntoView({ block: "center" }); a.dataset.t252 = "1"; return true; });
    if (ci) { await tapAt('#quiz a.cite[data-t252]'); await W(800);
      const c = await p.evaluate(() => { const pop = document.querySelector(".citepop"), side = document.querySelector("#side"); return !!(pop && !pop.hidden) || !!(side && !side.hidden); });
      if (!c) bad("tapping a cite link in the answered option opens nothing"); }
  },

  // task 248: in the last 3 days, Today says what to click next: a "Do this next" badge (CSS only: Read to me says the same words) on the first open step,
  // finished steps fold to one line with a ✓, and a finished round's result has one big button back to the plan that names the next step.
  "Today, last 3 days: Do this next, folded done steps, back to the plan": async (p, s, bad) => {
    await go(p, "#plan");
    await p.evaluate(() => { const d = new Date(); d.setDate(d.getDate() + 3); const i = document.getElementById("examDate");
      i.value = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); i.dispatchEvent(new Event("change")); });
    await W(400);
    const a = await p.evaluate(() => { const box = document.querySelector("#today"), now = box.querySelectorAll(".final li.fnow"), li = now[0];
      return { head: (box.querySelector(".next b") || {}).textContent || "", n: now.length, cur: li && li.getAttribute("aria-current"), badge: li ? getComputedStyle(li, "::before").content : "",
        filled: li ? !!li.querySelector("button.btn:not(.ghost)") : false, words: li ? /Do this next/.test(li.textContent) : true, name: box._next }; });
    if (!/3 days to go/.test(a.head)) return bad(`Today is not the 3-days plan: '${a.head}'`);
    if (a.n !== 1 || a.cur !== "step") bad(`${a.n} steps marked as next (aria-current: ${a.cur})`);
    if (!/Do this next/.test(a.badge)) bad(`no "Do this next" badge: ${a.badge}`);
    if (!a.filled) bad("the next step's button is not the filled one");
    if (a.words) bad("the badge put words into the step's text (Read to me would change)");
    // Numbers cards done today: that step folds to one line with a ✓, and opens on a tap
    await p.evaluate(() => { const d = dayEntry(); d.kd = Object.assign(d.kd || {}, { num: 10 }); store.set("ribo-log", log); renderToday(); });
    const f = await p.evaluate(() => { const li = [...document.querySelectorAll("#today .final li")].find(l => /^Numbers cards/.test(l.textContent)), sm = li && li.querySelector("summary");
      return { done: !!li && li.classList.contains("fdone"), sum: sm ? sm.textContent : "", h: sm ? Math.round(sm.getBoundingClientRect().height) : 0, open: !!(li && li.querySelector("details[open]")), btn: !!(li && li.querySelector("button") && li.querySelector("button").checkVisibility()) }; });
    if (!f.done || !/✓ Done today/.test(f.sum)) bad(`Numbers cards done but not folded with a ✓: ${JSON.stringify(f)}`);
    else { if (f.h > 60) bad(`the folded step is ${f.h}px tall`); if (f.open || f.btn) bad(`the folded step shows its text or button before a tap (${JSON.stringify(f)})`); }
    // a finished drill round: one big button back to the plan, naming the next step; the plan then shows the drill as done
    await p.evaluate(() => { topic = "weak"; setMode("practice"); location.hash = "#practice"; buildFilters(); start(); deck = deck.slice(0, 1); render(); });
    await W(500);
    await tap(p, s, "#quiz .opts .opt"); await W(400);
    await p.evaluate(() => { const n = document.getElementById("next"); if (n) n.click(); }); await W(600);
    const r = await p.evaluate(() => { const b = document.querySelectorAll("#quiz a.tdnext"), f = document.querySelectorAll("#quiz .qcard .btn:not(.ghost)");
      return { n: b.length, t: b[0] ? b[0].textContent : "", filled: f.length, h: b[0] ? Math.round(b[0].getBoundingClientRect().height) : 0, next: document.querySelector("#today")._next }; });
    if (r.n !== 1) return bad(`round result: ${r.n} back-to-plan buttons`);
    if (!/^Back to today's plan: next is \S/.test(r.t)) bad(`round result button: '${r.t}'`);
    if (/Hard-topics drill/.test(r.t)) bad("the drill just finished is still named as next");
    if (r.filled !== 1) bad(`round result has ${r.filled} filled buttons (want one: back to the plan)`);
    if (r.h < 44) bad(`the back-to-plan button is ${r.h}px tall`);
    await tap(p, s, "#quiz a.tdnext"); await W(700);
    const back = await p.evaluate(() => ({ hash: location.hash, drill: ([...document.querySelectorAll("#today .final li")].find(l => /Hard-topics drill/.test(l.textContent)) || { className: "" }).className }));
    if (back.hash !== "#plan") bad(`the button went to ${back.hash}`);
    if (!/fdone/.test(back.drill)) bad("after the drill round, the plan doesn't show the drill as done");
    await p.evaluate(() => { const i = document.getElementById("examDate"); i.value = ""; i.dispatchEvent(new Event("change")); });
  },

  // task 240: in cancellation notice text, the reason (missed payment / other reasons) and the method (registered mail / in person / courier / e-mail)
  // stand out, each method with an aria-hidden icon; the words don't change (Read to me clips still match); never in a stem or option.
  // Collision, Comprehensive, Specified Perils, All Perils are tappable terms like DCPD, with "See it in OAP 1 (s. 7.1.2)".
  "Cancellation keys and coverage terms": async (p, s, bad) => {
    await go(p, "#practice");
    await p.evaluate(() => { const q = Q.find(q => /reason other than non-payment, and sends the notice by registered mail/.test(q.q)); topic = "all"; deck = [q]; i = 0; right = 0; render(); });
    await W(300);
    const wrong = await p.evaluate(() => { const q = deck[0]; return q.o.findIndex((_, k) => k !== q.a); });
    await tap(p, s, `#quiz .opts .opt >> nth=${wrong}`);
    await p.waitForSelector("#quiz .explain b", { timeout: 5000 }).catch(() => null); await W(400);
    const r = await p.evaluate(() => { const q = document.querySelector("#quiz"), ex = q.querySelector(".explain"), nk = [...ex.querySelectorAll(".nk")];
      return { kinds: [...new Set(nk.map(x => x.className.replace(/.*nk-/, "")))], inQ: q.querySelectorAll(".qtext .nk, .opts .nk").length,
        icons: nk.filter(x => x.querySelector("svg")).every(x => x.querySelector("svg").getAttribute("aria-hidden") === "true" && !x.querySelector("svg").textContent),
        words: nk.every(x => /^(registered mail|registered letter|in person|personal delivery|prepaid courier|courier|e-mail|email|electronic means|electronically|electronic|missed payments?|non-payment( of premium)?|any other reasons?|other reasons?|another reason)$/i.test(x.textContent)),
        key: typeof keyText === "function" ? keyText(ex) : null, plain: (() => { const c = ex.cloneNode(true); c.querySelectorAll(".nk").forEach(x => x.replaceWith(x.textContent)); return c.textContent; })(), now: ex.textContent }; });
    if (!r.kinds.includes("reg") || !(r.kinds.includes("oth") || r.kinds.includes("pay"))) bad(`cancellation explanation keys: ${r.kinds.join(", ") || "none"}`);
    if (r.inQ) bad(`${r.inQ} keys marked in the question or its options`);
    if (!r.icons) bad("a method icon is not aria-hidden or has text");
    if (!r.words) bad("a marked key is not one of the notice words");
    if (r.plain !== r.now) bad("marking the keys changed the explanation's text");
    const big = await p.evaluate(() => [...document.querySelectorAll("#quiz strong.nk>svg")].filter(x => x.getBoundingClientRect().width > 30).map(x => x.closest("[class]:not(.nk)").className));
    if (big.length) bad(`a method icon is oversized in: ${[...new Set(big)].join(", ")}`);
    // the cancellation cards: the reason and the methods stand out
    await go(p, "#cards");
    const c = await p.evaluate(() => { deckKey = "num"; const card = DECKS.num.c.find(c => /^Insurer cancels for another reason/.test(c[0])); queue = [card]; nextCard();
      return [...new Set([...document.querySelectorAll("#fcard .nk")].map(x => x.className.replace(/.*nk-/, "")))]; });
    await W(200); await p.evaluate(() => document.querySelector("#fcard").click()); await W(500);
    const c2 = await p.evaluate(() => [...new Set([...document.querySelectorAll("#fcard .nk")].map(x => x.className.replace(/.*nk-/, "")))]);
    if (!c2.includes("oth") || !c2.includes("reg")) bad(`cancellation card keys: ${c2.join(", ") || "none"}`);
    // Collision is a tappable term with its OAP 1 section
    await go(p, "#course");
    await p.evaluate(() => { [...document.querySelectorAll("details.lesson")].find(d => /^3\./.test(d.querySelector("summary h3").textContent.trim())).open = true; });
    await W(600);
    const t = await p.evaluate(() => { const all = [...document.querySelectorAll("#v-course abbr.cv")]; const v = all.find(a => a.getClientRects().length && a.textContent === "Collision" && !a.closest("button,a[href],summary"));
      if (v) { v.scrollIntoView({ block: "center" }); v.dataset.t240 = "1"; } return { n: all.length, kinds: [...new Set(all.map(a => a.textContent))], has: !!v }; });
    if (!t.has) return bad(`no tappable Collision in Lesson 3 (${t.n} coverage terms: ${t.kinds.join(", ")})`);
    await W(300);
    await tap(p, s, '#v-course abbr[data-t240]');
    await W(700);
    const sd = await p.evaluate(() => { const side = document.querySelector("#side"); return { open: !!side && !side.hidden, h: (document.querySelector("#sideT") || {}).textContent, src: ((side || document).querySelector(".termsrc") || {}).textContent || "", body: ((side || document).querySelector(".sidebody") || {}).textContent || "" }; });
    if (!sd.open || sd.h !== "Collision") bad(`tapping Collision didn't open its Term panel: ${JSON.stringify(sd).slice(0, 160)}`);
    else { if (!/7\.1\.2/.test(sd.src)) bad(`Collision panel has no "See it in OAP 1 (s. 7.1.2)": '${sd.src}'`); if (!/tips (or rolls )?over/.test(sd.body)) bad("Collision panel has no meaning"); }
  },

  // task 462: a deck of short sentences that contain an insurance word. The word is marked, nothing on the front gives its meaning away (no tip, no
  // tappable word), every meaning names its section or says that wordings differ, and every "See it" link opens a place that exists.
  "Cards: words in a sentence, the word marked, each meaning with its source (task 462)": async (p, s, bad) => {
    await go(p, "#cards"); const chip = p.locator("#deckChips button", { hasText: "Words in a sentence" }); if (!(await chip.count())) return bad("no 'Words in a sentence' deck");
    const before = await p.evaluate(() => document.querySelector("#fhint").textContent);
    await (isPhone(s) ? chip.tap() : chip.click()); await W(300);
    const r = await p.evaluate(async () => { const out = [], F = document.querySelector("#ffront"), B = document.querySelector("#fback"), C = DECKS.word.c, wait = ms => new Promise(ok => setTimeout(ok, ms));
      if (C.length !== 40 || new Set(C.map(c => c[4].toLowerCase())).size !== 40) out.push(`${C.length} cards, not 40 different words`);
      for (const c of C) { queue = [c]; nextCard(); await wait(20); const n = c[4], m = F.querySelectorAll("mark");
        if (m.length !== 1 || m[0].textContent !== n || F.textContent !== c[0]) out.push(`${n}: the word is not marked once in its sentence`);
        if (F.querySelector("abbr,a,[title],[data-mean]")) out.push(`${n}: the front gives the meaning away`); if (!B.hidden) out.push(`${n}: the back shows before the tap`);
        if (c[0].split(/\s+/).length > 26) out.push(`${n}: the sentence is long`);
        document.querySelector("#fcard").click(); await wait(20); const a = document.querySelector("#fsee a");
        if (B.hidden || B.textContent.trim() !== c[1]) out.push(`${n}: the back is not its meaning`);
        if (!/\((?:for example, )?(?:OAP 1|RIB Act|Reg\. 991|By-Law No\. 3|general insurance principle)|Wordings differ by (?:insurer|bond)|Ontario Policy Change Form/.test(c[1])) out.push(`${n}: the meaning names no source`);
        const law = /OAP 1, \d/.test(c[1]) ? "oap" : ""; if (law ? c[2] !== "oap" : c[2] === "oap") out.push(`${n}: its link is not to the law it cites`); if (!!c[3] !== !document.querySelector("#fsee").hidden || (c[3] && (!a || a.dataset.at !== c[3]))) out.push(`${n}: its link is wrong`);
        if (document.scrollingElement.scrollWidth > innerWidth + 1) out.push(`${n}: sideways scroll`); }
      const at = [...new Set(C.filter(c => c[3]).map(c => c[2] + " " + c[3]))]; for (const x of at) { const [law, a] = x.split(" "); LAWS.open(law, a); await wait(350); if (!document.getElementById(a.split("|")[0])) out.push(`no such place: ${x}`); }
      return out; });
    r.slice(0, 12).forEach(bad);
    // the progress is kept, and the next deck is a plain one again
    await go(p, "#cards"); const k = await p.evaluate(async () => { deckKey = "word"; const c = DECKS.word.c[0]; queue = [c]; nextCard(); document.querySelector("#fcard").click(); await new Promise(ok => setTimeout(ok, 450)); grade(true); const id = "word|" + c[4].toLowerCase(), one = JSON.parse(localStorage.getItem("ribo-cards") || "{}")[id];
      cardMem[id] = { k: 2, t: 1 }; const was = c[0]; c[0] = was + " Reworded."; buildDeckChips(); newQueue(); const chip = [...document.querySelectorAll("#deckChips button")].find(b => /Words in a sentence/.test(b.textContent)).textContent, stat = document.querySelector("#v-cards .fstat").textContent; c[0] = was; return { one, chip, stat }; });
    if (!k.one || k.one.k !== 1) bad("a card got right is not saved under its word: " + JSON.stringify(k.one));
    if (!/\(1 of 40 known\)/.test(k.chip) || !/1 of 40 known/.test(k.stat)) bad(`a reworded sentence loses its card's progress: "${k.chip}", "${k.stat.slice(0, 40)}"`);
    const o = await p.evaluate(() => { deckKey = "term"; buildDeckChips(); newQueue(); const f = document.querySelector("#fcard"); return { c: f.className, m: !!f.querySelector("mark"), h: document.querySelector("#fhint").textContent, na: f.hasAttribute("data-noabbr") }; });
    if (/wordc/.test(o.c) || o.m || o.h !== before || o.na) bad("the next deck keeps the word deck's look: " + JSON.stringify(o));
  },

  "Cards: Numbers and OPCF sources": async (p, s, bad) => {
    if (isPhone(s)) return;
    await go(p, "#cards");
    const r = await p.evaluate(() => { const num = Object.fromEntries(DECKS.num.c.map(c => [c[0], c[1]])), op = DECKS.opcf.c.map(c => c[0]);
      return { op2: op.includes("OPCF 2"), num, any: Object.keys(num).some(k => /about any accident/.test(k)) }; });
    if (!r.op2) bad("no OPCF 2 card");
    if (r.any || !/1\.4\.4/.test(r.num["Tell your broker or insurer about an accident with injury or damage"] || "")) bad("accident card is not the injury-or-damage one with OAP 1 1.4.4");
    const want = { "Report a collision to police": /\$5,000.*s\. 199 \(1\).*Reg\. 596 s\. 11/, "Driving uninsured, first offence": /\$5,000 to \$25,000.*suspension of up to 1 year.*CAIA s\. 2 \(3\)/,
      "Driving uninsured, later offence": /\$10,000 to \$50,000.*suspension of up to 1 year.*CAIA s\. 2 \(3\)/, "CVOR needed above": /4,500 kg.*O\. Reg\. 419\/15 s\. 3/,
      "OHIP limit outside Canada": /212 days.*153 days.*Reg\. 552 s\. 1\.5 \(1\)/, "Home vacancy limit (common)": /not a law/ };
    for (const [k, re] of Object.entries(want)) if (!re.test(r.num[k] || "")) bad(`card '${k}' lost its source: '${(r.num[k] || "missing").slice(0, 80)}'`);
  },

  // task 147 #6: the book deck shows exam favourites first, 7 OAP 1 + 3 broker law a round, and counts "right once"
  "Cards: book deck exam favourites first": async (p, s, bad) => {
    if (isPhone(s)) return;
    await go(p, "#cards");
    await p.evaluate(() => { deckKey = "book"; buildDeckChips(); newQueue(); });
    const r = await p.evaluate(() => { const all = [curCard, ...queue]; return { n: all.length, oap: all.filter(c => c[2] === "oap").length, high: all.filter(c => c[4] === "high").length,
      note: $("#deckNote").textContent, total: DECKS.book.c.filter(c => c[4] === "high").length }; });
    if (r.n !== 10 || r.oap !== 7 || r.high !== 7) bad(`first round: ${r.n} cards, ${r.oap} OAP 1, ${r.high} exam favourites`);
    if (!new RegExp(`Exam favourites first: 0 of ${r.total} seen\\.$`).test(r.note)) bad(`deck note: '${r.note}'`);
    const fav = await p.evaluate(() => { const f = curCard[4] === "high"; flipped = true; grade(true); return f ? 1 : 0; }); await W(100);   // the round is shuffled: the first card may be broker law
    const c = await p.evaluate(() => ({ f: $("#fcount").textContent, note: $("#deckNote").textContent }));
    if (!/^0 of \d+ known · 1 right once · 9 left in this round$/.test(c.f)) bad(`counter after one 'Got it': '${c.f}'`);
    if (!new RegExp(`: ${fav} of \\d+ seen\\.$`).test(c.note)) bad(`deck note after one card (${fav ? "a favourite" : "not a favourite"}): '${c.note}'`);
  },

  // task 147 #8: an unanswered option has no glossary links (a tap there picks it); they come back with the answer; the verdict clears the Next bar
  "Practice: options pick on any tap, verdict above the Next bar": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(() => { const q = Q.find(q => q.o.some(o => /\b(RIBO|FSRA|OPCF|DCPD)\b/.test(o))); topic = "custom"; customPool = [q]; customLabel = "t"; deck = [q]; i = 0; render();
      const o = $("#quiz .opts"), before = { attr: o.hasAttribute("data-noabbr"), n: o.querySelectorAll("abbr,.abx").length };
      [...o.querySelectorAll(".opt")].find(b => +b.dataset.oi === q.a).click();
      return { before, after: { attr: o.hasAttribute("data-noabbr"), n: o.querySelectorAll("abbr,.abx").length } }; });
    if (!r.before.attr || r.before.n) bad("an unanswered option has glossary links: " + JSON.stringify(r.before));
    if (r.after.attr || !r.after.n) bad("the glossary links did not come back with the answer: " + JSON.stringify(r.after));
    if (!isPhone(s)) return;
    await p.evaluate(() => { topic = "all"; roundSize = 20; buildFilters(); start(); });
    for (let k = 0; k < 8; k++) {
      if (k) { await p.evaluate(() => document.getElementById("next").click()); await W(300); }
      await tap(p, s, "#quiz .opts .opt:not([disabled])"); await W(900);
      const v = await p.evaluate(() => { const b = document.querySelector("#quiz .explain b"), n = document.querySelector("#quiz .nextrow"); if (!b || !n) return null;
        return { gap: Math.round(n.getBoundingClientRect().top - b.getBoundingClientRect().bottom), top: Math.round(b.getBoundingClientRect().top) }; });
      if (!v) { bad(`answer ${k + 1}: no verdict`); break; }
      if (v.gap < 60 || v.top < 0) { bad(`answer ${k + 1}: verdict ${v.gap}px above the Next bar (top ${v.top}px)`); break; }
    }
  },

  "Mocks: question under the timer, nothing around it": async (p, s, bad) => {
    await go(p, "#practice");
    await tap(p, s, "#m-mock"); await W(300);
    await tap(p, s, "#mShort button"); await W(300); await tap(p, s, "#mGo"); await W(500);
    const gap = () => p.evaluate(() => { const c = document.querySelector("#mockUI .qcard").getBoundingClientRect(), h = document.querySelector("#mockUI .mockhead").getBoundingClientRect();
      return { d: Math.round(c.top - h.bottom), top: Math.round(c.top), next: Math.round(document.getElementById("mNext").getBoundingClientRect().bottom) }; });
    const under = async what => { const g = await gap();
      if (g.d < 0 || g.d > 16) bad(`${what}: the question's top is ${g.d < 0 ? -g.d + "px under the timer" : g.d + "px below the timer"}`);
      return g; };
    const g0 = await under("start from the intro");
    if (!isPhone(s) && g0.next > 900) bad(`desktop start: Next is below the screen (${g0.next}px)`);
    for (let k = 1; k <= 4; k++) { await tap(p, s, "#mockUI .opts .opt"); await W(200);
      if (k === 1 && (await gap()).d < -2) bad("tapping an answer scrolled the question under the timer");
      await tap(p, s, "#mNext"); await W(300); await under(`after Next to question ${k + 1}`); }
    await tap(p, s, "#mPrev"); await W(300); await under("after Previous");
    await tap(p, s, ".navgrid button:nth-child(20)"); await W(300); await under("after a grid jump to 20");
    const shown = await p.evaluate(() => ["#xplHead", "#xplList", "#scores", "#nightPractice", "#lastPractice"].filter(q => { const e = document.querySelector(q); return e && e.getClientRects().length; }));
    if (shown.length) bad("still shown during the mock: " + shown.join(", "));
    await tap(p, s, "#mBook"); await W(800);
    const tabs = await p.evaluate(() => [...document.querySelectorAll(".sidetabs [data-stab]")].filter(b => b.getClientRects().length).map(b => b.dataset.stab).join(","));
    if (tabs !== "src") bad(`side panel tabs during the mock: ${tabs || "none"} (want only the exam book)`);
    await p.evaluate(() => SIDE.close()); await W(200);
    await tap(p, s, "#mLeave"); await W(150); await tap(p, s, "#mLeave"); await W(300);
    const back = await p.evaluate(() => ["#xplHead", "#scores"].every(q => document.querySelector(q).getClientRects().length));
    if (!back) bad("the explainers and best scores did not come back after leaving the mock");
  },

  // task 123: a running mock gives no meaning for abbreviations (no underline, tip, spell-out or Term panel); the result screen does
  "Mocks: no abbreviation help while the mock runs": async (p, s, bad) => {
    await go(p, "#practice");
    await p.evaluate(() => { setMode("mock"); mockStart("gaps"); mock.cur = 12; mockRender(); }); await W(700);
    const q = await p.evaluate(() => ({ txt: document.querySelector("#mockUI .qtext").textContent, ab: document.querySelectorAll("#mockUI .qcard abbr, #mockUI .qcard .abx").length }));
    if (!/\bOAP\b/.test(q.txt)) bad(`Gaps question 13 no longer mentions the OAP (check needs a new question): ${q.txt.slice(0, 60)}`);
    if (q.ab) bad(`${q.ab} abbreviation mark(s) in the running mock's question card`);
    await tap(p, s, "#mockUI .qtext"); await W(300);
    if (await p.evaluate(() => !document.getElementById("side").hidden)) bad("tapping the mock question opened the side panel");
    await p.evaluate(() => { mock.ans = mock.qs.map((x, k) => { const a = mq(k).a; return k === 12 ? (a + 1) % 4 : a; }); mockFinish(); }); await W(800);
    // the misses are folded (task 147): a tap on the summary opens the fold, so the Term check uses the opened explanation
    await p.evaluate(() => document.querySelectorAll("#mMiss details.miss").forEach(d => { d.open = true; })); await W(300);
    const n = await p.evaluate(() => document.querySelectorAll("#mMiss .mbody abbr.ab").length);
    if (!n) return bad("the mock result shows no abbreviation underlines");
    await tap(p, s, "#mMiss .mbody abbr.ab"); await W(500);
    const t = await p.evaluate(() => !document.getElementById("side").hidden && document.getElementById("sideT").textContent);
    if (!t) bad("tapping an abbreviation on the result screen did not open the Term panel");
    await p.evaluate(() => SIDE.close());
  },

  // task 124 (struggling-student walk, a6-a8): the Gaps mock has its own button, a short page comes before its timer,
  // and "Stop and leave" stays in the sticky header, far from "Finish and see my score" at the bottom
  // task 226: the weak-topics mock is built from the answers saved in the browser
  "Weak-topics mock: built from saved wrong answers, 40 questions in 1 hour, survives a reload": async (p, s, bad) => {
    await go(p, "#practice");
    await tap(p, s, "#m-mock"); await W(300);
    const lbl = await p.textContent("#mWeak button").catch(() => "");
    if (!/^Weak-topics mock: 40 questions, 1 hour/.test(lbl)) return bad(`the weak-topics button reads "${lbl}"`);
    // nothing saved yet: the page says so and still offers 40 questions
    await tap(p, s, "#mWeak button"); await W(400);
    const r0 = await p.evaluate(() => ({ t: document.querySelector("#mockUI .mready").innerText, n: SETS.weak.pending ? SETS.weak.pending.q.length : 0, mock: !!mock }));
    if (r0.mock) bad("the timer started before Start");
    if (!/No answers saved on this device yet/.test(r0.t)) bad("with no saved answers the page doesn't say so");
    if (r0.n !== 40 || !/Weak-topics mock: 40 questions, 1 hour/.test(r0.t)) bad(`with no saved answers: ${r0.n} questions`);
    // saved answers: 30 Practice questions wrong (one of them 3 times), 6 questions of a full mock wrong, 30 right twice
    const seed = await p.evaluate(() => { const inQ = new Set(Q.map(q => q.id)), full = Object.keys(SETS).find(k => SETS[k].q.length >= 115);
      const m = SETS[full].q.filter(q => !inQ.has(q.id)).slice(0, 6), pr = Q.slice(0, 30), ok = Q.slice(30, 60);
      m.concat(pr).forEach(q => record(q, false)); record(Q[0], false); record(Q[0], false); ok.forEach(q => { record(q, true); record(q, true); });
      mockReady("weak"); return { top: Q[0].id, t: document.querySelector("#mockUI .mready").textContent, seen: document.querySelector("#mockUI .mready").innerText.replace(/\s+/g, " ") }; });
    const said = +(seed.t.match(/(\d+) questions you got wrong/) || [0, 0])[1];
    if (said < 24 || !/most-missed of your 36/.test(seed.t)) bad(`the page doesn't count the wrong answers: ${seed.t.slice(0, 300)}`);
    if (!/saved on this device/.test(seed.t)) bad("the page doesn't say where the answers come from");
    if (!new RegExp(`This build: ${said} you got wrong`).test(seed.seen)) bad(`the short line doesn't say what this build holds: "${seed.seen.slice(0, 200)}"`);
    if (/most-missed of your/.test(seed.seen)) bad("the long account of the build is on show, not folded");
    await tap(p, s, "#mGo"); await W(500);
    const run = await p.evaluate(top => { if (!mock) return null; const inQ = new Set(Q.map(q => q.id)), qs = mock.qs.map((x, k) => mq(k));
      return { set: mock.set, n: qs.length, ms: mock.ms, uniq: new Set(qs.map(q => q.id)).size, hasTop: qs.some(q => q.id === top), miss: qs.filter(needsReview).length,
        spoiled: qs.filter(q => !inQ.has(q.id) && !stats[q.id]).length, ids: qs.map(q => q.id), head: document.querySelector(".mockhead").textContent }; }, seed.top);
    if (!run) return bad("Start did not start the weak-topics mock");
    if (run.set !== "weak" || run.n !== 40 || run.uniq !== 40) bad(`the run has ${run.n} questions (${run.uniq} different), set ${run.set}`);
    if (run.ms !== 60 * 60000) bad(`the timer is ${run.ms / 60000} minutes`);
    if (!run.hasTop) bad("the question missed 3 times is not in it");
    if (run.miss < 24 || run.miss !== said) bad(`${run.miss} of the student's wrong answers are in it; the page said ${said} (at least 24 expected)`);
    if (run.spoiled) bad(`${run.spoiled} questions come from a full mock the student hasn't answered`);
    if (!/Weak-topics mock/.test(run.head)) bad("the header doesn't name the mock");
    // a reload: the same questions come back
    await p.evaluate(() => { mock.ans[0] = 0; saveMock(); }); await p.reload(); await W(1500);
    const back = await p.evaluate(() => { mockResumeSaved(); return mock ? mock.qs.map((x, k) => mq(k).id) : null; });
    if (!back || back.join() !== run.ids.join()) bad("after a reload the unfinished weak-topics mock has different questions");
    // finish it; then a newer build must not break the saved result
    const fin = await p.evaluate(() => { mock.ans = mock.ans.map((a, k) => mq(k).a === 0 ? 1 : 0); mockFinish(); const t = document.querySelector("#mockUI").innerText;
      mockReady("weak"); mockStart("weak"); mockLeave(); mock = null; mockResult(mockLastAll().weak);
      return { t, later: document.querySelector("#mockUI").innerText, log: log.mocks[log.mocks.length - 1].set }; });
    if (!/weakest questions only/.test(fin.t) || !/0 of 40 correct/.test(fin.t)) bad(`the result screen is wrong: ${fin.t.slice(0, 200)}`);
    if (fin.log !== "weak") bad("the finished run is not in the mock log");
    if (!/0 of 40 correct/.test(fin.later)) bad("the saved result can't be shown after a newer weak-topics mock was built");
  },

  "Last 3 days plan: three days, today marked, buttons go to the right place": async (p, s, bad) => {
    await go(p, "#plan");
    const setDays = n => p.evaluate(n => { const d = new Date(Date.now() + n * 864e5), z = x => String(x).padStart(2, "0");
      const v = `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; store.set("ribo-examdate", v); $("#examDate").value = v; renderToday(); }, n);
    await setDays(9); await W(200);
    if (await p.$("#today [data-finalplan]")) bad("the plan link shows on Today 9 days before the exam");
    await setDays(1); await W(200);
    if (!(await p.$("#today [data-finalplan]"))) return bad("no plan link on Today the day before the exam");
    await tap(p, s, "#today [data-finalplan]"); await W(400);
    const d = await p.evaluate(() => { const g = document.querySelector("dialog.fplan"); if (!g || !g.open) return null; const days = [...g.querySelectorAll(".fpday")];
      return { n: days.length, now: days.findIndex(x => x.classList.contains("now")), heads: days.map(x => x.querySelector("h3").innerText.replace(/\s+/g, " ")), txt: g.innerText,
        low: [...g.querySelectorAll("button")].filter(b => b.getBoundingClientRect().height < 43.5).map(b => b.textContent).slice(0, 3),
        wide: g.scrollWidth - g.clientWidth, w: Math.round(g.getBoundingClientRect().width), iw: innerWidth }; });
    if (!d) return bad("the plan did not open from Today");
    if (d.n !== 3) bad(`${d.n} days in the plan`);
    if (d.now !== 1) bad(`"Today" is on day ${d.now + 1}, expected the day before the exam`);
    if (!/day/i.test(d.heads[0]) || !/2 days before/.test(d.heads[0]) || !/Exam morning/.test(d.heads[2])) bad(`day headings: ${d.heads.join(" | ")}`);
    for (const w of ["Weak-topics mock, timed", "night-before sheet", "3 to 4 hours a day", "Rule 3.1", "Rule 2.12", "our study advice", "valid government photo ID", "up to 24 you got wrong"]) if (!d.txt.includes(w)) bad(`the plan does not mention "${w}"`);
    if (/flag it|as in the real exam|yesterday's included/.test(d.txt)) bad("the plan still has a line the fact-check removed (a flag button, \"as in the real exam\", \"yesterday's included\")");
    if (d.low.length) bad(`buttons under 44px: ${d.low.join(", ")}`);
    if (d.wide > 1 || d.w > d.iw) bad(`the plan scrolls sideways (${d.wide}px) or is wider than the screen`);
    // its buttons: the weak-topics mock opens "Before you start"; the Exam day list swaps cards both ways
    await p.locator("dialog.fplan button", { hasText: "Start the weak-topics mock" }).scrollIntoViewIfNeeded();
    await tap(p, s, 'dialog.fplan button:has-text("Start the weak-topics mock")'); await W(700);
    const w = await p.evaluate(() => ({ open: document.querySelector("dialog.fplan").open, t: (document.querySelector("#mockUI .mready") || {}).innerText || "", mock: !!mock }));
    if (w.open || !/Weak-topics mock: 40 questions, 1 hour/.test(w.t) || w.mock) bad("the weak-topics button did not lead to its Before you start page");
    await p.evaluate(() => { location.hash = "#finalplan"; }); await W(500);
    await tap(p, s, "dialog.fplan .fpintro [data-examday]"); await W(400);
    let o = await p.evaluate(() => [...document.querySelectorAll("dialog.xday[open]")].map(x => x.className).join());
    if (!/xday/.test(o) || /fplan/.test(o)) bad(`after the Exam day link, open cards: ${o || "none"}`);
    await tap(p, s, "dialog.xday[open] [data-finalplan]"); await W(400);
    o = await p.evaluate(() => [...document.querySelectorAll("dialog.xday[open]")].map(x => x.className).join());
    if (o !== "xday fplan") bad(`after the plan link on Exam day, open cards: ${o || "none"}`);
    await setDays(6); await p.evaluate(() => FINALPLAN.open()); await W(300);
    const far = await p.evaluate(() => ({ t: document.querySelector("dialog.fplan .fpwhen")?.innerText || "", now: document.querySelectorAll("dialog.fplan .fpday.now").length }));
    if (!/in 6 days\. This plan starts on/.test(far.t) || far.now) bad(`6 days out: "${far.t}", ${far.now} day marked as today`);
  },

  "Mocks: Gaps button, intro before the timer, exits apart": async (p, s, bad) => {
    await go(p, "#practice");
    await tap(p, s, "#m-mock"); await W(300);
    const lbl = await p.textContent("#mShort button").catch(() => "");
    if (!/^Gaps mini mock: 25 questions, 39 minutes/.test(lbl)) bad(`Gaps button reads "${lbl}"`);
    await tap(p, s, "#mShort button"); await W(400);
    const ready = await p.evaluate(() => ({ mock: !!mock, txt: document.querySelector("#mockUI").textContent, top: Math.round(document.querySelector("#mockUI .qcard").getBoundingClientRect().top) }));
    if (ready.mock) bad("the timer started before the intro's Start");
    for (const w of ["25 questions, 39 minutes", "On pace", "Exam book", "Stop and leave", "Finish and see my score"]) if (!ready.txt.includes(w)) bad(`intro does not mention "${w}"`);
    if (ready.top < 0 || ready.top > 400) bad(`intro card starts at ${ready.top}px`);
    // task 233: one short line and the two buttons; the rest is folded under "How it works" (4 bullets at most)
    const sh = await p.evaluate(() => { const c = document.querySelector("#mockUI .mready"), h = c.querySelector("details.mhow"), g = document.getElementById("mGo").getBoundingClientRect();
      return { seen: c.innerText.replace(/\s+/g, " ").trim(), fold: !!h, open: !!h && h.open, li: h ? h.querySelectorAll("li").length : -1, goBottom: Math.round(g.bottom), ih: innerHeight,
        sumH: h ? Math.round(h.querySelector("summary").getBoundingClientRect().height) : 0, before: h ? !!(document.getElementById("mGo").compareDocumentPosition(h) & 4) : false }; });
    if (!sh.fold || sh.open) bad("'How it works' is missing or open at first");
    if (!sh.seen.includes("Timer starts when you tap Start. Answers at the end.")) bad("the one-line intro is missing");
    if (sh.seen.length > 200) bad(`the intro shows ${sh.seen.length} characters before any tap: "${sh.seen.slice(0, 120)}…"`);
    if (sh.li < 1 || sh.li > 4) bad(`'How it works' has ${sh.li} bullets`);
    if (!sh.before || sh.goBottom > sh.ih) bad(`Start is not above the fold of the screen and 'How it works' (button bottom ${sh.goBottom}px of ${sh.ih}px)`);
    if (sh.sumH < 43.5) bad(`'How it works' is ${sh.sumH}px tall`);
    await tap(p, s, "#mockUI .mhow summary"); await W(200);
    if (!(await p.evaluate(() => { const h = document.querySelector("#mockUI .mhow"); return h.open && /Stop and leave/.test(h.innerText); }))) bad("a tap on 'How it works' did not open it");
    await tap(p, s, "#mPick"); await W(300);
    if (!(await p.$("#mShort button"))) bad("'Back to the list' did not return to the mock list");
    await tap(p, s, "#mShort button"); await W(300); await tap(p, s, "#mGo"); await W(500);
    if (!(await p.evaluate(() => !!mock && mock.set === "gaps"))) return bad("Start did not start the Gaps mock");
    const pos = await p.evaluate(() => { scrollTo(0, document.body.scrollHeight); const l = document.getElementById("mLeave"), f = document.getElementById("mFinish");
      const r = l.getBoundingClientRect(); return { inHead: !!l.closest(".mockhead"), finInHead: !!f.closest(".mockhead"), vis: r.top >= 0 && r.bottom <= innerHeight, apart: Math.round(f.getBoundingClientRect().top - r.bottom), head: Math.round(document.querySelector(".mockhead").offsetHeight) }; });
    if (!pos.inHead || !pos.vis) bad("Stop and leave is not in view in the sticky header at the bottom of the page");
    if (pos.finInHead || pos.apart < 150) bad(`Finish is only ${pos.apart}px from Stop and leave`);
    if (pos.head > 130) bad(`the sticky header is ${pos.head}px tall`);
    await tap(p, s, "#mLeave"); await W(200);
    if (!(await p.evaluate(() => !!mock && /Tap again/.test(document.getElementById("mLeave").textContent)))) bad("one tap on Stop and leave did not ask again");
    await tap(p, s, "#mLeave"); await W(300);
    if (await p.evaluate(() => !!mock)) bad("two taps on Stop and leave did not leave");
    // Today's final-days "Start it" (the Gaps mock) also goes through the intro
    await go(p, "#plan");
    await p.evaluate(() => { const d = new Date(Date.now() + 2 * 864e5), z = n => String(n).padStart(2, "0");
      const v = `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; store.set("ribo-examdate", v); $("#examDate").value = v; renderToday(); }); await W(300);
    const start = p.locator("ol.final [data-fd]", { hasText: "Start it" });
    if (!(await start.count())) return bad("Today has no 'Start it' step for the Gaps mock 2 days out");
    if (isPhone(s)) await start.first().tap(); else await start.first().click(); await W(700);
    const t = await p.evaluate(() => ({ mock: !!mock, go: !!document.getElementById("mGo"), top: Math.round((document.querySelector("#mockUI .qcard") || { getBoundingClientRect: () => ({ top: -1 }) }).getBoundingClientRect().top) }));
    if (t.mock || !t.go) bad("Today's 'Start it' started the timer without the intro");
    else if (t.top < 0 || t.top > 400) bad(`from Today, the intro card starts at ${t.top}px`);
  },

  // task 141: Mock exam 4 is in the list, and every question of every mock set is well formed
  // (4 different options, a key in range, and a why-not list that splits into one line per wrong option)
  "Mocks: Mock exam 4 listed, every set well formed": async (p, s, bad) => {
    await go(p, "#practice");
    await tap(p, s, "#m-mock"); await W(300);
    const names = await p.$$eval("#mSets button", b => b.map(x => x.textContent));
    if (!names.some(n => /^Mock exam 4/.test(n))) bad("no 'Mock exam 4' button: " + names.join(", "));
    const probs = await p.evaluate(() => { const out = [];
      for (const [k, x] of Object.entries(SETS)) (x.q || []).forEach((q, i) => {
        const w = whyNot(q), id = `${k}#${i + 1}`;
        if (!Array.isArray(q.o) || q.o.length !== 4 || new Set(q.o).size !== 4) out.push(id + ": options");
        else if (!(q.a >= 0 && q.a <= 3)) out.push(id + ": key");
        else if (k === "exam4" && (!w || w.items.length !== 3)) out.push(id + ": why-not list " + (w ? w.items.length : "not split"));
      });
      if (!SETS.exam4 || SETS.exam4.q.length !== 115) out.push("exam4 has " + (SETS.exam4 ? SETS.exam4.q.length : 0) + " questions");
      return out; });
    if (probs.length) bad(probs.slice(0, 8).join("; "));
    await tap(p, s, '#mSets button:has-text("Mock exam 4")'); await W(400);
    const r = await p.evaluate(() => ({ mock: !!mock, txt: (document.querySelector("#mockUI .qtext") || {}).textContent || "" }));
    if (r.mock || !/Mock exam 4: 115 questions, 3 hours/.test(r.txt)) bad(`Mock exam 4 intro reads "${r.txt}"`);
  },

  // task 165: Mock exam 5 (the final mock) is listed right after Mock exam 4; 115 questions in blueprint proportions,
  // each why-not list splits into one line per wrong option, and its intro opens without starting the timer
  "Mocks: Mock exam 5 listed after Mock exam 4, 115 questions, why-nots split": async (p, s, bad) => {
    await go(p, "#practice");
    await tap(p, s, "#m-mock"); await W(300);
    const names = await p.$$eval("#mSets button", b => b.map(x => x.textContent));
    const i4 = names.findIndex(n => /^Mock exam 4/.test(n)), i5 = names.findIndex(n => /^Mock exam 5/.test(n));
    if (i5 < 0) return bad("no 'Mock exam 5' button: " + names.join(", "));
    if (i4 < 0 || i5 !== i4 + 1) bad("Mock exam 5 isn't right after Mock exam 4: " + names.join(", "));
    const probs = await p.evaluate(() => { const out = [], x = SETS.exam5, c = {};
      if (!x || x.q.length !== 115) return ["exam5 has " + (x ? x.q.length : 0) + " questions"];
      if (x.minutes !== 180 || x.pass !== 75) out.push(`minutes ${x.minutes}, pass ${x.pass}`);
      x.q.forEach((q, i) => { c[q.d] = (c[q.d] || 0) + 1; const w = whyNot(q);
        if (!w || w.items.length !== 3) out.push(`exam5#${i + 1}: why-not list ` + (w ? w.items.length : "not split"));
        if (!q.s) out.push(`exam5#${i + 1}: no source`); });
      const want = { gen: 29, auto: 29, hab: 29, com: 23, trv: 5 };
      for (const d in want) if (c[d] !== want[d]) out.push(`exam5 ${d}: ${c[d] || 0}, want ${want[d]}`);
      const ids = new Set(Q.map(q => q.id)); x.q.forEach((q, i) => { if (ids.has(q.id)) out.push(`exam5#${i + 1}: same id as a Practice question`); });
      return out; });
    if (probs.length) bad(probs.slice(0, 8).join("; "));
    await tap(p, s, '#mSets button:has-text("Mock exam 5")'); await W(400);
    const r = await p.evaluate(() => ({ mock: !!mock, txt: (document.querySelector("#mockUI .qtext") || {}).textContent || "" }));
    if (r.mock || !/Mock exam 5: 115 questions, 3 hours/.test(r.txt)) bad(`Mock exam 5 intro reads "${r.txt}"`);
  },

  // task 174: a cite to a law with no PDF here opens that law's Laws-tab text in the side panel (a full-screen sheet on phones),
  // scrolled to the cited rule and highlighted; a section the Laws tab has no rule for gets no button; no "PDF coming" anywhere
  "Open in Laws: the cited rule highlighted in the side panel, no dead button": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(async () => { const W = ms => new Promise(r => setTimeout(r, ms));
      const q = Q.find(x => /RIB Act,? s\. ?8 \(3\)/.test(x.e)); if (!q) return { err: "no Practice question citing RIB Act s. 8 (3)" };
      deck = [q]; i = 0; right = 0; answered = false; render(); document.querySelector("#quiz .opts .opt").click(); await W(400);
      const a = [...document.querySelectorAll("#quiz .fb a.cite[data-law=rib]")].find(x => x.dataset.sec === "8 (3)"); if (!a) return { err: "no link on 's. 8 (3)'" };
      a.id = "t174cite"; a.scrollIntoView({ block: "center" }); return {}; });
    if (r.err) return bad(r.err);
    await W(400);
    await p.focus("#t174cite"); await W(300);   // the box, as on hover or the first touch
    const label = await p.evaluate(() => { const b = document.querySelector(".citepop:not([hidden]) button"); return b ? b.textContent : "(no button)"; });
    if (label !== "Open in Laws") return bad(`the box's button says '${label}'`);
    if (isPhone(s)) await tap(p, s, "#t174cite"); else await tap(p, s, ".citepop button");   // a phone: the tap on the shown cite opens it
    await W(1200);
    const v = await p.evaluate(() => { const sd = document.querySelector("#side"), b = sd.querySelector(".sidebody"), c = b.querySelector(".lwrcur"), cr = c && c.getBoundingClientRect(), br = b.getBoundingClientRect(), sr = sd.getBoundingClientRect();
      return { open: !sd.hidden, head: sd.querySelector("#sideT").textContent, cur: c ? c.textContent : "", seen: !!cr && cr.top >= br.top && cr.bottom <= br.bottom,
        left: sr.left, w: sr.width, right: sr.right, q: document.querySelector("#quiz .qtext").getBoundingClientRect().left, hash: location.hash,
        close: (b => b && b.getBoundingClientRect().height > 0)(sd.querySelector(".sideclose")),
        text: sd.innerText + " " + [...sd.querySelectorAll("option")].map(o => o.textContent).join(" ") + " " + document.body.innerText }; });
    if (!v.open) return bad("the side panel did not open");
    if (v.hash !== "#practice") bad(`left the question for ${v.hash}`);
    if (v.head !== "RIB Act, s. 8 (3)") bad(`panel title '${v.head}'`);
    if (!/s\. 8 \(3\)/.test(v.cur)) bad(`highlighted '${v.cur.slice(0, 80)}', not s. 8 (3)`);
    if (!v.seen) bad("the highlighted rule is not scrolled into view");
    if (!v.close) bad("no Close button");
    if (isPhone(s) && v.w < 370) bad(`phone: the panel is ${Math.round(v.w)}px wide, not a full-screen sheet`);
    if (!isPhone(s) && !(v.right >= 1279 && v.left > v.q)) bad(`desktop: the panel is not on the right of the question (left ${Math.round(v.left)}, question ${Math.round(v.q)})`);
    if (/PDF coming/i.test(v.text)) bad("'PDF coming' is still shown");
    const none = await p.evaluate(async () => { const fb = document.querySelector("#quiz .fb"), a = document.createElement("a");
      a.className = "cite"; a.href = "#"; a.dataset.law = "sabs"; a.dataset.sec = "13 (3)"; a.textContent = "s. 13 (3)"; fb.appendChild(a); a.focus(); await new Promise(r => setTimeout(r, 200));
      const pop = document.querySelector(".citepop"), out = { shown: !!pop && !pop.hidden && /13 \(3\)/.test(pop.textContent), btn: !!(pop && pop.querySelector("button")) }; a.remove(); return out; });
    if (!none.shown) bad("no box for SABS s. 13 (3)");
    if (none.btn) bad("SABS s. 13 (3) has no rule in the Laws tab, yet its box has a button");
    await tap(p, s, "#side .sideclose"); await W(300);
    if (!(await p.evaluate(() => document.querySelector("#side").hidden))) bad("Close did not close the panel");
  },

  // task 174 add-on: a fault rule with a sketch (pics.js picForCite) shows it in the cite box (inside a 390 px phone) and above the rule in the side panel
  "Open in Laws: the rule's sketch in the box and the side panel, none when there is no sketch": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(async () => { const W = ms => new Promise(r => setTimeout(r, ms));
      if (typeof window.picForCite !== "function")   // until pics.js has it: a stand-in with the same signature
        window.picForCite = (law, sec) => law === "reg668" && String(sec).replace(/^s\.\s*|\s+/g, "") === "10(5)" ? '<svg viewBox="0 0 300 120" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="10" width="280" height="100" fill="none" stroke="currentColor"/></svg>' : null;
      deck = [Q[0]]; i = 0; right = 0; answered = false; render(); document.querySelector("#quiz .opts .opt").click(); await W(300);
      const fb = document.querySelector("#quiz .fb"), box = async (law, sec) => { const a = document.createElement("a"); a.className = "cite"; a.href = "#"; a.dataset.law = law; a.dataset.sec = sec; a.textContent = "s. " + sec;
        fb.appendChild(a); a.scrollIntoView({ block: "center" }); await W(300); /* desktop: a scroll closes the box, so let it settle */ a.focus(); await W(250); const pop = document.querySelector(".citepop"), rr = pop.getBoundingClientRect();
        const o = { shown: !pop.hidden, svg: !!pop.querySelector(".citepic svg"), gap: !!pop.querySelector(".citepic"), left: rr.left, right: rr.right, w: rr.width, vw: innerWidth, btn: (pop.querySelector("button") || {}).textContent || "" }; a.remove(); return o; };
      const fdr = await box("fdr", "10 (5)"), rib = await box("rib", "8 (3)");
      await CITES.load(); SOURCE.law("fdr", "10 (5)"); await W(1000);
      const b = document.querySelector("#side .sidebody"), pic = b.querySelector("li.lwrpic"), pr = pic && pic.getBoundingClientRect(), br = b.getBoundingClientRect();
      const pane = { pic: !!(pic && pic.querySelector("svg")), above: !!pic && pic.nextElementSibling && pic.nextElementSibling.classList.contains("lwrcur"), seen: !!pr && pr.top >= br.top - 1 && pr.top < br.bottom - 40 };
      SIDE.close(); return { fdr, rib, pane }; });
    if (!r.fdr.shown || !r.fdr.svg) bad("Reg. 668 s. 10 (5): no sketch in the cite box");
    if (r.fdr.btn !== "Open in Laws") bad(`Reg. 668 s. 10 (5): box button '${r.fdr.btn}'`);
    if (r.fdr.left < 0 || r.fdr.right > r.fdr.vw || (isPhone(s) && r.fdr.w > 390)) bad(`the box with the sketch leaves the screen (${Math.round(r.fdr.left)}–${Math.round(r.fdr.right)} of ${r.fdr.vw})`);
    if (r.rib.gap) bad("RIB Act s. 8 (3) has no sketch, yet its box has a picture slot");
    if (!r.pane.pic) bad("no sketch in the side panel for Reg. 668 s. 10 (5)");
    if (!r.pane.above) bad("the side panel's sketch is not right above the highlighted rule");
    if (!r.pane.seen) bad("the side panel's sketch is not in view");
  },

  // task 176: four Map pictures (trust account, extra expense vs BI, CGL covered / not covered, Lloyd's / MGA / reinsurance)
  "Map: trust, extra expense, CGL and Lloyd's pictures, found by title, no sideways overflow": async (p, s, bad) => {
    await go(p, "#map");
    const r = await p.evaluate(() => ["Trust account: the rules in one picture", "Extra expense or business interruption?", "CGL: covered and not covered", "Lloyd's, MGAs and reinsurance: who is who"].map(t => {
      const n = typeof figNodes === "function" ? figNodes(t) : null, vw = document.documentElement.clientWidth;
      const wide = (n || []).filter(e => e.getBoundingClientRect().right > vw + 1 || e.scrollWidth > e.clientWidth + 1).length;
      const dup = (n || []).flatMap(e => [...e.querySelectorAll(".steps li > b:first-child")]).filter(b => /^\d/.test(b.textContent)).length;
      return { t, n: n ? n.length : 0, wide, dup }; }));
    for (const x of r) {
      if (x.n < 3) bad(`'${x.t}': ${x.n} parts found by its title`);
      if (x.wide) bad(`'${x.t}': ${x.wide} part(s) wider than the screen`);
      if (x.dup) bad(`'${x.t}': a step title starts with a number (the step badge already numbers it)`);
    }
    const sw = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (sw > 1) bad(`the Map page scrolls sideways by ${sw}px`);
  },

  // task 180: the copyright notice and the King's Printer line under every page
  "Legal notice: copyright line and King's Printer line in the footer": async (p, s, bad) => {
    for (const u of ["#plan", "formulas.html", "night-before.html", "../"]) {
      await p.goto(BASE + u); await W(700);
      const t = await p.evaluate(() => document.body.innerText.replace(/\s+/g, " "));
      if (!/© 2026 Ready in Canada\. Free for personal study\. Do not copy, republish or sell without permission\./.test(t)) bad(`${u}: no copyright line`);
      if (!/Laws and the Ontario Automobile Policy are © King's Printer for Ontario and are shown for study\./.test(t)) bad(`${u}: no King's Printer line`);
    }
  },

  // task 183: opening or closing the side panel must not move what the student is reading
  "Side panel: opening and closing it keeps the paragraph being read in place": async (p, s, bad) => {
    if (isPhone(s)) return;   // on a phone the panel covers the screen: nothing moves underneath
    const vp = p.viewportSize();
    for (const width of [1440, 1180]) {
      await p.setViewportSize({ width, height: 900 }); await go(p, "#course");
      const r = await p.evaluate(async () => { const W = ms => new Promise(r => setTimeout(r, ms));
        document.querySelectorAll("details.lesson").forEach(d => d.open = true); await W(600);
        const a = [...document.querySelectorAll("#v-course a.cite[data-law=oap]")].find(x => x.closest("p,li") && x.closest("p,li").textContent.length > 160);
        if (!a) return { err: "no lesson paragraph with an OAP 1 cite" };
        const blk = a.closest("p,li"); scrollTo(0, scrollY + blk.getBoundingClientRect().top - 400); await W(300);
        const y = () => blk.getBoundingClientRect().top, w = () => blk.getBoundingClientRect().width, c = CITES.find("oap", a.dataset.sec);
        const y0 = y(), w0 = w(); a.focus();
        await SOURCE.cite("oap1", a.dataset.sec, c && c.quote); await W(1200);
        const y1 = y(), w1 = w(), pw = document.querySelector("#side").getBoundingClientRect().width;
        SIDE.close(); await W(500); const y2 = y();
        return { open: Math.round(Math.abs(y1 - y0)), close: Math.round(Math.abs(y2 - y1)), rewrap: Math.round(w0) !== Math.round(w1), pw: Math.round(pw) }; });
      if (r.err) { bad(r.err); break; }
      if (r.open > 4) bad(`${width}px: the paragraph moved ${r.open}px when the panel opened`);
      if (r.close > 4) bad(`${width}px: the paragraph moved ${r.close}px when the panel closed`);
      if (width >= 1280 && r.rewrap) bad(`${width}px: the reading column narrowed (its lines rewrap)`);
      if (width >= 1280 && (r.pw < 400 || r.pw > 640)) bad(`${width}px: the panel opened ${r.pw}px wide (want 400 to 640)`);
    }
    await p.setViewportSize(vp);
  },

  // task 353: a learner selected "aggregate" in an E&O picture and the Term tab still showed "insurers", the word tapped on an earlier question.
  // The Term tab shows the word just tapped or selected (its glossary line, or that it has none), and an old question's word is gone after Next.
  "Side panel: the Term tab shows the word tapped or selected, never an older one": async (p, s, bad) => {
    await go(p, "#practice");
    const k = await p.evaluate(() => { const q = Q.concat(MQ).find(q => /^Under By-Law No\. 3, what errors and omissions/.test(q.q)); if (!q) return null; deck = [q, Q[0]]; i = 0; answered = false; render(); return q.a; });
    if (k == null) return bad("no By-Law No. 3 E&O question");
    await tap(p, s, `#quiz .opts .opt[data-oi="${k}"]`); await W(900);
    const [agg, per] = await p.evaluate(() => ["Aggregate limit", "Per claim / per occurrence limit"].map(n => (GLOSSARY.all().find(e => e.name === n) || {}).meaning || ""));
    if (!/all claims together in one policy term/.test(agg)) bad("no glossary entry 'Aggregate limit'");
    if (/\b(share|proportion)/i.test(agg + " " + per)) bad("a limits entry says 'share' or 'proportion'");
    if (!(await p.evaluate(() => /one claim/.test((GLOSSARY.find("per claim") || {}).meaning || "") && GLOSSARY.find("per-occurrence") === GLOSSARY.find("per claim")))) bad("'per claim' and 'per-occurrence' do not find the per-claim entry");
    // the panel opens on another word first (By-Law No. 3), like the earlier "insurers"
    await p.evaluate(() => document.querySelector("#quiz .fb .explain abbr.ab").scrollIntoView({ block: "center" }));
    await tap(p, s, "#quiz .fb .explain abbr.ab"); await W(400);
    const panel = () => p.evaluate(() => { const sd = document.getElementById("side"); return { open: !sd.hidden, head: sd.querySelector("#sideT").textContent, body: sd.querySelector(".sidebody").textContent.replace(/\s+/g, " ") }; });
    const select = (re, word) => p.evaluate(([re, word]) => { const box = [...document.querySelectorAll("#quiz .sp .sps.cur .spx, #quiz .sp .spx, #quiz .eop .eosrc")].find(e => new RegExp(re).test(e.textContent));   // since task 403 the E&O card is a picture: its source line
      const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode()) && !n.nodeValue.includes(word));
      if (!n) return false; const r = document.createRange(), at = n.nodeValue.indexOf(word); r.setStart(n, at); r.setEnd(n, at + word.length); getSelection().removeAllRanges(); getSelection().addRange(r); return true; }, [re, word]);
    if (!(await select("aggregate", "aggregate"))) return bad("no 'aggregate' in the E&O picture");
    await W(700); let t = await panel();
    if (!t.open || t.head !== "aggregate" || !t.body.includes(agg.slice(0, 60))) bad(`after selecting "aggregate" the panel shows ${JSON.stringify(t).slice(0, 160)}`);
    // a selection with no entry: that word and "not in the glossary", not the word before
    await select("aggregate", "dishonesty of employees"); await W(700); t = await panel();
    if (t.head !== "aggregate" || /No meaning saved/.test(t.body) || !t.body.includes(agg.slice(0, 40))) bad(`a word with no entry changed the panel: ${JSON.stringify(t).slice(0, 160)}`);   // since task 407: nothing changes
    // a tap on the underlined "aggregate" (Why not the others) shows it too; a trip to OPCFs and back keeps it
    await p.evaluate(() => getSelection().removeAllRanges());
    const ab = await p.evaluate(() => { const a = [...document.querySelectorAll("#quiz .fb abbr.gl")].find(a => a.dataset.g === "Aggregate limit"); if (!a) return false; a.scrollIntoView({ block: "center" }); a.id = "aggTap"; return true; });
    if (!ab) bad("'aggregate' is not underlined in the answer");
    else if (!isPhone(s)) { await p.click("#aggTap"); await W(400); t = await panel(); if (t.head !== "aggregate" || !t.body.includes(agg.slice(0, 60))) bad(`a tap on "aggregate" shows ${JSON.stringify(t).slice(0, 160)}`); }
    else { await p.evaluate(() => SIDE.close()); await W(300); await p.tap("#aggTap"); await W(500); t = await panel(); if (!t.open || t.head !== "aggregate" || !t.body.includes(agg.slice(0, 60))) bad(`a tap on "aggregate" shows ${JSON.stringify(t).slice(0, 160)}`); }
    if (isPhone(s) && ab) { await tap(p, s, "#side .sidemore"); await W(300); }   // task 489: a tapped word opens a small card; "More" is the whole panel with its tabs
    await tap(p, s, '#side [data-stab="opcf"]'); await W(300); await tap(p, s, '#side [data-stab="term"]'); await W(300); t = await panel();
    if (t.head !== "aggregate") bad(`OPCFs and back to Term shows "${t.head}"`);
    // Next: the old question's word is not left on show as if it belonged to the new one
    await p.evaluate(() => document.getElementById("next").click()); await W(700); t = await panel();
    if (t.head === "aggregate" || !/select a word/.test(t.body)) bad(`after Next the Term tab still shows ${JSON.stringify(t).slice(0, 120)}`);
  },

  // task 354: with the side panel open, the floating Read to me button and the player bar were behind it. They stay in sight and take the tap:
  // left of the panel on a wide screen (over it where the space is too narrow), over the full-screen sheet on a phone with room under the text
  "Side panel: Read to me and its player stay visible and clickable": async (p, s, bad) => {
    const vp = p.viewportSize(), widths = isPhone(s) ? [vp.width] : [1440, 800];
    for (const width of widths) {
      if (!isPhone(s)) await p.setViewportSize({ width, height: 900 });
      await go(p, "#practice");
      for (const t of ["term", "opcf", "big"]) {
        await p.evaluate(t => { SIDE.close(); if (t === "term") SIDE.term("E&O", "Errors and Omissions"); else if (t === "opcf") SIDE.opcf(); else SIDE.big(); }, t); await W(500);
        const hit = sel => p.evaluate(sel => { const e = document.querySelector(sel), sd = document.getElementById("side"); if (!e || e.hidden) return { gone: true };
          const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, at = document.elementFromPoint(x, y), pr = sd.getBoundingClientRect();
          return { on: !!at && e.contains(at), inView: r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, left: r.left < pr.left - 1 && r.right <= pr.left, panel: !sd.hidden,
            pad: parseFloat(getComputedStyle(sd.querySelector(".sidebody")).paddingBottom) }; }, sel);
        const f = await hit(".gfab");
        if (!f.panel) { bad(`${width}px ${t}: the panel did not open`); continue; }
        if (f.gone || !f.on || !f.inView) bad(`${width}px ${t}: Read to me is not visible and on top with the panel open ${JSON.stringify(f)}`);
        if (width >= 1100 && !f.left) bad(`${width}px ${t}: Read to me is not left of the panel`);
        if (isPhone(s) && f.pad < 80) bad(`phone ${t}: the panel's text has ${f.pad}px under it, so Read to me covers its last line`);
      }
      await tap(p, s, ".gfab"); await W(800);
      for (const b of ['[data-g="play"]', '[data-g="next"]', '[data-g="stop"]', '.gpos']) {
        const r = await p.evaluate(b => { const e = document.querySelector(".gbar " + b); if (!e || document.querySelector(".gbar").hidden) return { gone: true }; const q = e.getBoundingClientRect(), at = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
          return { on: !!at && e.contains(at), inView: q.left >= 0 && q.right <= innerWidth && q.bottom <= innerHeight }; }, b);
        if (r.gone || !r.on || !r.inView) bad(`${width}px: the player's ${b} is hidden behind the panel ${JSON.stringify(r)}`);
      }
      await p.evaluate(() => { const b = document.querySelector('.gbar [data-g="stop"]'); if (b) b.click(); SIDE.close(); });
    }
    if (!isPhone(s)) await p.setViewportSize(vp);
  },

  // task 353 (add-on): on desktop the tab rail slid away to a thin "Tabs" handle, the panel's text column grew by ~48px and every line rewrapped.
  // The column keeps one width on every tab and with the rail out or away; the same paragraph keeps its line count; the page's text doesn't move.
  "Side panel: tapping a rail tab or moving the rail never rewraps the text": async (p, s, bad) => {
    await go(p, "#course");
    await p.evaluate(() => { document.querySelectorAll("details.lesson").forEach(d => d.open = true); SIDE.term("Indemnity", "After a covered loss the client is put back where they were before, no better and no worse. Nobody should profit from a claim."); });
    await W(600);
    const m = () => p.evaluate(() => { const sd = document.getElementById("side"), b = sd.querySelector(".sidebody"), para = b.querySelector(".what,p"), pg = [...document.querySelectorAll("#v-course p")].find(x => x.textContent.length > 200 && x.getClientRects().length);
      const lines = e => e ? Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight || 20)) : -1;
      return { w: Math.round(b.clientWidth), lines: lines(para), pw: pg ? Math.round(pg.getBoundingClientRect().width) : -1, pl: lines(pg), out: sd.classList.contains("tabsout") }; });
    const base = await m();
    if (base.w < 200) return bad(`the panel's text column is ${base.w}px wide`);
    const seen = [];
    for (const t of ["opcf", "big", "src", "docs", "term"]) {
      await tap(p, s, `#side [data-stab="${t}"]`); await W(500);
      const r = await m(); seen.push(r);
      if (r.w !== base.w || r.pw !== base.pw || r.pl !== base.pl) bad(`after the ${t} tab: column ${r.w}px (was ${base.w}), page paragraph ${r.pw}px / ${r.pl} lines (was ${base.pw} / ${base.pl})`);
    }
    const back = seen[seen.length - 1];
    if (back.lines !== base.lines) bad(`the Term paragraph went from ${base.lines} to ${back.lines} lines after a trip through the tabs`);
    if (!isPhone(s)) {   // the rail slides away and comes back (on a phone it is a row at the top and never moves)
      await p.evaluate(() => document.getElementById("side").classList.add("tabsout")); await W(400); const away = await m();
      await p.evaluate(() => document.querySelector("#side .sidepeek").click()); await W(400); const out = await m();
      if (!away.out) bad("the rail did not slide away");
      for (const [k, r] of [["away", away], ["back out", out]]) if (r.w !== base.w || r.lines !== base.lines || r.pw !== base.pw || r.pl !== base.pl) bad(`rail ${k}: column ${r.w}px / ${r.lines} lines (was ${base.w} / ${base.lines}), page paragraph ${r.pw}px / ${r.pl} lines`);
    }
  },

  // task 178: the "Real docs" tab of the side panel (links only) and "See a real one" under an answer that names a public wording
  "Real docs: See a real one opens the side panel at that wording, links only": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(async () => { const W = ms => new Promise(r => setTimeout(r, ms));
      const all = Object.values(window.RIBO_MOCKS || {}).flatMap(x => x.q || []);
      const q = all.find(x => x.s && /PS-CGL-2201/.test(x.s)), none = all.find(x => x.s && !/TD Insurance|PS-CGL/.test(x.s + x.e));
      if (!q || !none) return { err: "no test questions" };
      const box = document.createElement("div"); box.id = "t178"; document.querySelector("#v-practice").prepend(box);
      for (const x of [q, none]) { const el = missEl(x, (x.a + 1) % x.o.length, false); el.open = true; box.appendChild(el); }
      let b = null; for (let k = 0; k < 30 && !b; k++) { await W(100); b = box.querySelector(".rdsee button"); }
      if (!b) return { err: "no 'See a real one' button under a PS-CGL-2201 answer" };
      const extra = box.querySelectorAll(".rdsee").length, lbl = b.textContent;
      b.click(); await W(800);
      const side = document.querySelector("#side"), bd = side.querySelector(".sidebody"), cur = side.querySelector(".rdcur"), R = side.getBoundingClientRect();
      const out = { extra, lbl, open: !side.hidden, head: side.querySelector("#sideT").textContent, cur: cur && cur.dataset.rd,
        inView: !!cur && cur.getBoundingClientRect().top >= bd.getBoundingClientRect().top - 1 && cur.getBoundingClientRect().top < innerHeight - 40,
        links: [...side.querySelectorAll(".rdcard:not([data-rd=sample]) a")].map(a => ({ h: a.href, t: a.target, rel: a.rel })), frames: side.querySelectorAll("iframe").length,
        sample: (e => e && e.getAttribute("href"))(side.querySelector("[data-rd=sample] a")),
        over: bd.scrollWidth - bd.clientWidth, w: R.width, right: R.right, show: [...side.querySelectorAll(".rdshow")].filter(x => getComputedStyle(x).display !== "none").length,
        oap: !!side.querySelector("[data-rd-oap]") };
      side.querySelector(".sideclose").click(); box.remove(); return out; });
    if (r.err) return bad(r.err);
    if (r.extra !== 1) bad(`${r.extra} 'See a real one' rows (want 1: none under an answer that names no public wording)`);
    if (/\(Commercial General Liability\)/.test(r.lbl)) bad(`the abbreviation helper changed the button: '${r.lbl}'`);
    if (!r.open || r.head !== "Real documents") bad(`side panel: open ${r.open}, title '${r.head}'`);
    if (r.cur !== "premier-cgl" || !r.inView) bad(`the cited wording is not highlighted in view (${r.cur}, in view ${r.inView})`);
    if (r.links.length !== 4) bad(`${r.links.length} wording links (want 4)`);
    for (const l of r.links) if (!/^https:\/\//.test(l.h) || l.t !== "_blank" || !/noopener/.test(l.rel)) bad(`link not a safe new-tab link: ${JSON.stringify(l)}`);
    if (r.frames) bad(`${r.frames} insurer page(s) loaded in the panel before anyone asked`);
    if (r.over > 1) bad(`the panel scrolls sideways by ${r.over}px`);
    if (!r.oap) bad("no 'Open the OAP 1' button");
    if (r.sample !== "sample-policy.html") bad(`the sample policy card links to '${r.sample}' (want sample-policy.html)`);
    if (isPhone(s)) { if (r.w < 370) bad(`phone: the panel is only ${r.w}px wide`); if (r.show) bad("phone: 'Show it here' is offered"); }
    else if (r.show !== 1) bad(`desktop: ${r.show} 'Show it here' buttons (want 1, the one site that allows framing)`);
  },

  // task 215: ‹ › arrows next to "Question n of 20" in Practice and the mock; after Next the new question sits mid-screen
  "Question arrows: ‹ › next to the counter work like Back/Next, and the next question lands mid-screen": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(async () => { const Wt = ms => new Promise(r => setTimeout(r, ms)), out = {};
      topic = "smart"; buildFilters(); start(); await Wt(300);
      // the same questions every run: two of ordinary height, then the tallest on a phone (a random draw hit one that can't fit, Dec 22)
      const [qa, qb, qt] = ["qahth0", "nlmw3b", "6o0u7x"].map(id => Q.find(q => q.id === id)); if (!qa || !qb || !qt) return { gone: true };
      const put = (...qs) => { deck.splice(0, deck.length, ...qs); i = 0; right = 0; roundMiss = []; picks = []; ftReset(); render(); ftTick(); }; put(qa, qb, qt); await Wt(100);
      const nv = $("#qnav"), pv = $("#qPrev"), nx = $("#qNext"), cn = $("#counter"), R = b => b.getBoundingClientRect();
      out.vis = !nv.hidden && !!nv.getClientRects().length; out.size = [pv, nx].map(b => [Math.round(R(b).width), Math.round(R(b).height)]);
      out.beside = Math.abs((R(pv).top + R(pv).bottom) / 2 - (R(cn).top + R(cn).bottom) / 2) < 30 && R(pv).left >= R(cn).right - 2;
      out.dis0 = [pv.disabled, nx.disabled];
      const q0 = deck[0], wrong = (q0.a + 1) % q0.o.length; document.querySelector(`#quiz .opt[data-oi="${wrong}"]`).click(); await Wt(300);
      out.after = nx.disabled; const right0 = right;
      scrollTo(0, document.body.scrollHeight); await Wt(200);   // from the bottom of the page
      nx.click(); await Wt(400);
      for (let k = 0, y = -1; k < 16 && y !== scrollY; k++) { y = scrollY; await Wt(100); }   // let a smooth scroll settle (a busy machine is slower)
      const c = $("#quiz .qcard").getBoundingClientRect(), nb = document.querySelector("nav.tabs").getBoundingClientRect().bottom;
      out.n2 = cn.textContent; out.inView = c.top >= nb - 1 && c.bottom <= innerHeight + 1;
      const top = Math.min(cn.getBoundingClientRect().top, c.top);   // the counter with its arrows and the question card, centred together
      out.mid = Math.round(Math.abs((top + c.bottom) / 2 - (nb + innerHeight) / 2)); out.tall = c.bottom - top > innerHeight - nb - 60;
      out.cntVis = R(cn).top >= nb - 1 && R(cn).bottom <= innerHeight;
      out.pvOn = !pv.disabled; pv.click(); await Wt(400);
      out.back = { n: cn.textContent, fb: !$("#quiz .fb").hidden, locked: [...document.querySelectorAll("#quiz .opt")].every(b => b.disabled), yours: !!document.querySelector(`#quiz .opt[data-oi="${wrong}"] .yours`), right: right === right0, nxOn: !nx.disabled };
      nx.click(); await Wt(400); out.fwd = { n: cn.textContent, open: [...document.querySelectorAll("#quiz .opt")].every(b => !b.disabled), fbHidden: $("#quiz .fb").hidden, nxOff: nx.disabled };
      put(qa, qt); document.querySelector(`#quiz .opt[data-oi="${qa.a}"]`).click(); await Wt(300); scrollTo(0, document.body.scrollHeight); await Wt(200); nx.click(); await Wt(400);
      for (let k = 0, y = -1; k < 16 && y !== scrollY; k++) { y = scrollY; await Wt(100); }
      { const c = $("#quiz .qcard").getBoundingClientRect(), nb = document.querySelector("nav.tabs").getBoundingClientRect().bottom, top = Math.min(R(cn).top, c.top);
        out.big = { fits: c.bottom - top <= innerHeight - nb - 16, under: Math.round(top - nb), start: c.top >= nb - 1 && c.top < innerHeight / 2, cut: Math.round(c.bottom - innerHeight) }; }
      // the mock: the top arrows press Previous / Next; the header with them stays on screen
      setMode("mock"); mockStart("gaps"); await Wt(400);
      const mp = $("#mPrevT"), mn = $("#mNextT"); out.m = { has: !!mp && !!mn, size: mn ? [Math.round(R(mn).width), Math.round(R(mn).height)] : null, p0: mp && mp.disabled };
      $("#mNextT").click(); await Wt(400); out.m.cur1 = mock.cur;
      const mc = $("#mockUI .qcard").getBoundingClientRect(), mh = $("#mockUI .mockhead").getBoundingClientRect();
      out.m.inView = mc.top >= mh.bottom - 1 && mc.bottom <= innerHeight + 1; out.m.head = mh.top >= -1 && mh.bottom <= innerHeight;
      out.m.over = document.documentElement.scrollWidth - innerWidth;
      $("#mPrevT").click(); await Wt(300); out.m.cur0 = mock.cur;
      mockLeave(); setMode("practice"); return out; });
    if (r.gone) return bad("a fixed question of this check is gone: pick new ones, with the tallest of the bank");
    // the tallest question: whole on screen where it fits; where it can't, it starts right under the tabs, and what is below the screen is printed
    if (r.big.fits ? r.big.cut > 1 || !r.big.start : r.big.under < 4 || r.big.under > 14 || !r.big.start) bad("after › the tallest question: " + JSON.stringify(r.big));
    if (!r.big.fits) console.log(`      the tallest question doesn't fit: its last ${r.big.cut}px are below the screen (known, next batch)`);
    if (!r.vis) bad("no ‹ › arrows next to the Practice counter");
    if (!r.beside) bad("the arrows are not on the counter's line, right of it");
    for (const [w, h] of r.size) if (w < 44 || h < 44) bad(`arrow ${w}×${h}px (want 44+)`);
    if (r.dis0.join() !== "true,true") bad(`before answering: ‹ disabled ${r.dis0[0]}, › disabled ${r.dis0[1]} (want both disabled)`);
    if (r.after) bad("› still disabled after answering");
    if (!/^Question 2 of/.test(r.n2)) bad(`› did not go to question 2 (${r.n2})`);
    if (!r.inView) bad("after › the new question is not on screen");
    else if (!r.tall && r.mid > 40) bad(`after › the new question is ${r.mid}px off the middle of the screen`);
    if (!r.cntVis) bad("after › the counter and arrows are off screen");
    if (!r.pvOn) bad("‹ disabled on question 2 after answering question 1");
    if (!/^Question 1 of/.test(r.back.n) || !r.back.fb || !r.back.locked || !r.back.yours) bad(`‹ did not show question 1 as answered: ${JSON.stringify(r.back)}`);
    if (!r.back.right) bad("going back changed the score");
    if (!r.back.nxOn) bad("› disabled on an answered question");
    if (!/^Question 2 of/.test(r.fwd.n) || !r.fwd.open || !r.fwd.fbHidden || !r.fwd.nxOff) bad(`› from the answered question 1 did not return to an open question 2: ${JSON.stringify(r.fwd)}`);
    if (!r.m.has) return bad("no arrows in the mock header");
    if (r.m.size[0] < 44 || r.m.size[1] < 44) bad(`mock arrow ${r.m.size.join("×")}px`);
    if (!r.m.p0) bad("mock ‹ enabled on question 1");
    if (r.m.cur1 !== 1 || r.m.cur0 !== 0) bad(`mock arrows: › went to ${r.m.cur1}, ‹ back to ${r.m.cur0}`);
    if (!r.m.inView || !r.m.head) bad(`mock: after › question in view ${r.m.inView}, header in view ${r.m.head}`);
    if (r.m.over > 1) bad(`mock header scrolls sideways by ${r.m.over}px`);
  },

  // task 217: the sample policy opens inside the side panel, like the OAP 1 reader; the page still works on its own
  "Sample policy in the side panel: opens from Real docs, scrolls in the panel, contents links work, back to the list": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(async () => { const Wt = ms => new Promise(r => setTimeout(r, ms));
      SIDE.docs(null); await Wt(500);
      const side = document.querySelector("#side"), body = side.querySelector(".sidebody"), b = side.querySelector("[data-rd-sample]");
      if (!b) return { err: "no 'Open it here' button on the sample card" };
      const R = b.getBoundingClientRect(); b.click();
      let f = null; for (let k = 0; k < 40; k++) { await Wt(150); f = side.querySelector("iframe.rdsample"); if (f && f.contentDocument && f.contentDocument.readyState === "complete" && parseFloat(f.style.height) > 1000) break; }
      if (!f) return { err: "no sample frame in the panel" };
      const d = f.contentDocument, out = { btn: [Math.round(R.width), Math.round(R.height)], head: side.querySelector("#sideT").textContent, src: f.getAttribute("src"),
        inpanel: d.documentElement.classList.contains("inpanel"), bar: !!d.querySelector(".bar") && d.querySelector(".bar").getClientRects().length > 0,
        parts: d.querySelectorAll("section.pg").length, fit: Math.abs(parseFloat(f.style.height) - d.documentElement.scrollHeight) <= 2,
        inner: d.documentElement.scrollWidth - d.documentElement.clientWidth, over: body.scrollWidth - body.clientWidth, open: !side.hidden };
      const a = d.querySelector('a[href="#p6"]'); a.click(); await Wt(400);
      const t6 = d.getElementById("p6").getBoundingClientRect().top + f.getBoundingClientRect().top - body.getBoundingClientRect().top;
      out.jump = Math.round(t6); out.scrolled = body.scrollTop > 300;
      side.querySelector("[data-rd-list]").click(); await Wt(400);
      out.back = { head: side.querySelector("#sideT").textContent, cur: (side.querySelector(".rdcur") || {}).dataset?.rd, frame: !!side.querySelector("iframe.rdsample") };
      SIDE.close(); return out; });
    if (r.err) return bad(r.err);
    if (r.btn[1] < 44) bad(`'Open it here' is ${r.btn[1]}px tall`);
    if (!/SAMPLE/.test(r.head) || !/not real/i.test(r.head)) bad(`panel title '${r.head}' doesn't say SAMPLE, not real`);
    if (!/sample-policy\.html\?panel=1/.test(r.src)) bad(`frame src '${r.src}'`);
    if (!r.inpanel || r.bar) bad(`panel mode: inpanel ${r.inpanel}, own top bar shown ${r.bar}`);
    if (r.parts !== 6) bad(`${r.parts} parts in the panel (want 6)`);
    if (!r.fit) bad("the frame is not as tall as the policy (it would scroll inside a scroll)");
    if (r.inner > 1 || r.over > 1) bad(`sideways scroll: in the policy ${r.inner}px, in the panel ${r.over}px`);
    if (!r.scrolled || r.jump < -4 || r.jump > 40) bad(`the contents link to Part 6 did not scroll the panel to it (Part 6 at ${r.jump}px)`);
    if (!/Real documents/.test(r.back.head) || r.back.cur !== "sample" || r.back.frame) bad(`'All real documents' did not go back to the list at the sample card: ${JSON.stringify(r.back)}`);
  },

  // task 192: our own sample home policy. Made-up insurer, SAMPLE on every part, six parts in order, an exam note on each, 15 statutory conditions
  "Sample policy: six parts in order, SAMPLE on every part, an exam note on each, Ontario's 15 statutory conditions": async (p, s, bad) => {
    await p.goto(BASE + "sample-policy.html"); await W(600);
    const r = await p.evaluate(() => {
      const pg = [...document.querySelectorAll("section.pg")];
      return { title: document.title, parts: pg.map(x => x.dataset.part),
        stamp: pg.map(x => getComputedStyle(x, "::before").content), foot: pg.map(x => (x.querySelector(".pf") || {}).textContent || ""),
        notes: pg.map(x => /^What the exam asks here/i.test(((x.querySelector(".exam b.t") || {}).textContent || "").trim())),
        sc: [...document.querySelectorAll("#p6 ol.sc > li")].map(li => li.querySelector("b").textContent),
        body: document.body.innerText, over: document.documentElement.scrollWidth - innerWidth,
        back: (e => e && e.getAttribute("href"))(document.querySelector(".bar a.main")),
        tap: [...document.querySelectorAll(".bar a,.bar button")].map(x => Math.round(x.getBoundingClientRect().height)) };
    });
    if (!/not a real policy/i.test(r.title)) bad(`title doesn't say it isn't a real policy: '${r.title}'`);
    const want = ["declarations", "insuring agreement", "definitions", "coverages", "exclusions", "conditions"];
    if (r.parts.join("|") !== want.join("|")) bad(`parts: ${r.parts.join(", ")} (want ${want.join(", ")})`);
    r.stamp.forEach((c, k) => { if (!/SAMPLE.+not a real policy/i.test(c)) bad(`part ${k + 1} has no SAMPLE stamp (${c})`); });
    r.foot.forEach((f, k) => { if (!/SAMPLE/.test(f)) bad(`part ${k + 1}'s footer doesn't say SAMPLE`); });
    r.notes.forEach((n, k) => { if (!n) bad(`part ${k + 1} has no "What the exam asks here" note`); });
    if (r.sc.length !== 15) bad(`${r.sc.length} statutory conditions (Ontario has 15, Insurance Act s. 148)`);
    if (r.sc[13] !== "Action." || !/within one year after the loss/.test(r.body)) bad(`condition 14 isn't the one-year limit to sue (${r.sc[13]})`);
    if (!/Sample Mutual/.test(r.body) || /\b(Intact|TD Insurance|Desjardins|Aviva|Square One)\b/.test(r.body)) bad("the insurer is not only the made-up Sample Mutual");
    if (/OPCF\s?\d/.test(r.body)) bad("an OPCF table or number is on the sample page");
    // task 302: the "Auto is different" box says what the law files say (OAP 1 s. 1.4.4, 7.5; Stat. Cond. 6 (1) (c)), and the page does not say "share"
    for (const x of ["any accident with injury or property damage to your agent, broker or insurer within seven days, whoever is at fault", "statutory declaration within 90 days of the loss", "a formal written statement that you declare to be true", "the OAP 1 (Ontario Automobile Policy, Owner's Policy)", "we pay only our part of it", "the insurer pays its part of the reasonable cost"])
      if (!r.body.replace(/\s+/g, " ").includes(x)) bad(`the sample page lost "${x}"`);
    if (/\bshares?\b|\bsworn\b|every insurer uses|not a proof of loss form/i.test(r.body)) bad(`the sample page says "${r.body.match(/\bshares?\b|\bsworn\b|every insurer uses|not a proof of loss form/i)[0]}" again`);
    if (r.back !== "./#practice") bad(`'Back to the course' goes to '${r.back}'`);
    if (r.tap.some(h => h < 44)) bad(`top buttons ${r.tap.join("/")}px tall (want 44+ to tap)`);
    if (r.over > 1) bad(`the page scrolls sideways by ${r.over}px`);
  },

  // HQ bug (Dec 17): "OAP 1 s. 5.2.3" opened at page ii, the summary line "Section 5 - Uninsured Automobile Coverage…"
  "OAP 1: no cite and no item opens on the front pages (cover, About This Policy, contents)": async (p, s, bad) => {
    if (isPhone(s)) return;   // text only: one screen is enough
    await go(p, "#course");
    const r = await p.evaluate(async () => {
      const j = u => fetch(u).then(x => x.json()), idx = await j("src/index.json"), out = { n: 0, front: [], none: [] };
      const cites = await j("src/cites-oap.json");
      for (const c of cites) { const l = await SOURCE.landing("oap1", c.sec, c.quote); out.n++; out.start = l.start;
        if (!l.page) out.none.push("cite " + c.sec); else if (l.page < l.start) out.front.push(`cite ${c.sec} -> PDF page ${l.page}`); }
      const ids = new Set(); for (const f of idx.files) for (const m of (await j("src/" + f)) || []) if (m && m.doc === "oap1" && m.quote) ids.add(m.id);
      for (const id of ids) { if (id === "card:abbr:oap-1") continue;   // the "OAP 1" abbreviation card quotes the policy's title, on its cover
        const l = await SOURCE.landing(id); out.n++;
        // "What Insurance is Required by Law" (PDF pages 6 and 7) is policy text before the rules: fine to open there
        if (l && l.page && l.page < l.start && !/^What Insurance is Required by Law$/i.test(String(l.sec).trim())) out.front.push(`${id} (${l.sec}) -> PDF page ${l.page}`); }
      const t = await SOURCE.landing("oap1", "5.2.3"), t5 = await SOURCE.landing("oap1", "Section 5"), c5 = await SOURCE.landing("card:cov:oap-section-5");
      out.spot = [t.page, t5.page, c5 && c5.page];
      // the Course links ("Sections 3 to 7" in OAP 1 "In one minute"): cites.js opens them with its own quote, as here
      try { if (window.CITES && CITES.load) await CITES.load(); } catch (e) {}
      out.secs = []; for (let n = 1; n <= 7; n++) { const c = window.CITES && CITES.find ? CITES.find("oap", "Section " + n) : null;
        out.secs.push((await SOURCE.landing("oap1", "Section " + n, c && c.quote)).page); }
      return out; });
    if (r.secs.join() !== "8,17,25,31,35,43,48") bad(`Section 1 to 7 links open at PDF pages ${r.secs.join(", ")} (want 8, 17, 25, 31, 35, 43, 48)`);
    if (r.start < 4) bad(`the rules start on PDF page ${r.start}: the front-page test is not working`);
    for (const x of r.front) bad(`opens on a front page: ${x}`);
    for (const x of r.none) bad(`not found in the PDF: ${x}`);
    if (r.spot[0] !== 36 || r.spot[1] !== 35 || r.spot[2] !== 35) bad(`5.2.3 / Section 5 / the Uninsured card open at PDF pages ${r.spot.join(", ")} (want 36, 35, 35)`);
    if (r.n < 400) bad(`only ${r.n} OAP 1 cites and items checked`);
  },

  // task 182: body icons and memory hooks only after an answer, deadline chips under the explanation (Practice and mock results),
  // the CEO rule (By-Law No. 3: RIBO's; RIB Act / Reg. 991: FSRA's), and the Who's who picture on the Map
  "Icons: body icons and hooks after an answer, deadline chips, Who's who on the Map": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(async () => {
      const W = ms => new Promise(r => setTimeout(r, ms)), all = [...Q, ...MQ];
      if (!window.ICONS) return { err: "no window.ICONS" };
      const q = all.find(x => /Qualification and Registration Committee proposes to refuse/.test(x.q));
      if (!q) return { err: "no QRC hearing question" };
      deck = [q]; i = 0; right = 0; answered = false; render(); await W(400);
      const pre = document.querySelectorAll("#quiz .qtext .bico, #quiz .opts .bico").length, qt0 = document.querySelector("#quiz .qtext").textContent;
      document.querySelector(`#quiz .opts .opt[data-oi="${q.a}"]`).click(); await W(600);
      const keys = [...document.querySelectorAll("#quiz .bico")].map(b => b.dataset.key);
      const hooks = [...document.querySelectorAll("#quiz abbr[data-hook]")].map(a => a.dataset.mean);
      const chips = [...document.querySelectorAll("#quiz .fb .dlchip")].map(c => ({ rule: c.dataset.rule, t: c.textContent }));
      const dl = document.querySelector("#quiz .fb .dlchips"), prev = dl && dl.previousElementSibling, placed = !!prev && prev.matches(".explain, .srcbtn");   // right under the explanation (and its source button)
      const qtSame = document.querySelector("#quiz .qtext").textContent === qt0;
      // mock results: a missed question's explanation gets its chips and icons too
      const q2 = all.find(x => /notify RIBO's CEO in writing/.test(x.q));
      const el = missEl(q2, (q2.a + 1) % q2.o.length, false); document.querySelector("#quiz").after(el); el.open = true; await W(500);
      const miss = { chips: [...el.querySelectorAll(".ex .dlchip")].map(c => c.dataset.rule), keys: [...el.querySelectorAll(".bico")].map(b => b.dataset.key) }; el.remove();
      const I = window.ICONS;
      return { pre, qtSame, keys, hooks, chips, placed, prev: prev && prev.className, miss,
        ceoBy: I.keyFor("CEO", null, "By-Law No. 3 s. 2.7"), ceoReg: I.keyFor("the CEO", null, "Reg. 991 s. 10 (3)"),
        noCCIR: I.find("the Canadian Council of Insurance Regulators").length, noPublic: I.find("members of the public", "RIB Act s. 1").filter(h => h.key === "broker").length };
    });
    if (r.err) { bad(r.err); return; }
    if (r.pre) bad(`${r.pre} icon(s) in the question or options before an answer`);
    if (!r.qtSame) bad("the question's text changed after the answer");
    if (!r.keys.includes("committee-qrc")) bad("no Qualification and Registration Committee icon after the answer: " + r.keys.join(","));
    if (!r.hooks.some(h => /ID card/.test(h))) bad("no QRC memory hook in a tooltip");
    if (!r.chips.some(c => c.rule === "rib-qrc" && /15/.test(c.t))) bad("no 15-day chip for RIB Act s. 14 (3): " + JSON.stringify(r.chips));
    if (!r.placed) bad("the chips are not right under the explanation: after " + r.prev);
    if (!r.miss.chips.includes("bl-notify")) bad("mock result: no 10-calendar-day chip: " + JSON.stringify(r.miss));
    if (!r.miss.keys.includes("manager")) bad("mock result (By-Law No. 3): 'the CEO' should get RIBO's Manager icon: " + r.miss.keys.join(","));
    if (r.ceoBy !== "manager" || r.ceoReg !== "fsra-ceo") bad(`CEO rule: By-Law ${r.ceoBy}, Reg. 991 ${r.ceoReg}`);
    if (r.noCCIR) bad("CCIR's 'Council' got RIBO's Council icon");
    if (r.noPublic) bad("'members of the public' got the broker icon");
    if (await p.evaluate(() => document.querySelectorAll("#mockUI .bico, #mockUI .dlchip").length)) bad("icons or chips inside a timed mock");
    await go(p, "#map");
    const m = await p.evaluate(() => { const f = document.getElementById("fig-whos-who"), box = f && f.nextElementSibling && f.nextElementSibling.nextElementSibling, vw = document.documentElement.clientWidth;
      if (!box || !box.matches(".ww")) return { err: "no Who's who picture" };
      const rows = [...box.querySelectorAll(".wwr")];
      return { rows: rows.length, nocite: rows.filter(r => !/^(RIB Act|Reg\. 991)\b[^]*\bss?\. \d/.test((r.querySelector(".wwc") || {}).textContent || "")).length,
        empty: [...box.querySelectorAll("i.wk")].filter(i => !i.querySelector("svg")).length, wide: rows.filter(r => r.getBoundingClientRect().right > vw + 1).length }; });
    if (m.err) bad(m.err);
    else { if (m.rows < 15) bad(`Who's who has ${m.rows} rows`); if (m.nocite) bad(`${m.nocite} Who's who row(s) without a RIB Act / Reg. 991 cite`);
      if (m.empty) bad(`${m.empty} Who's who icon(s) not drawn`); if (m.wide) bad(`${m.wide} Who's who row(s) wider than the screen`); }
  },

  // task 147 (Fable round 4 #1): a reload mid-mock opens on the mock; Today says Resume; Start asks twice before erasing the run
  "Mocks: a reload keeps the unfinished mock, Start asks before erasing it": async (p, s, bad) => {
    await go(p, "#practice");
    await p.evaluate(() => { setMode("mock"); mockStart("exam1"); mock.ans[0] = 0; mock.ans[1] = 1; mock.ans[2] = 2; saveMock(); });
    await p.reload(); await W(1500);
    const a = await p.evaluate(() => { const c = document.querySelector("#mockUI .qcard"), b = c && c.getBoundingClientRect();
      return { set: mock && mock.set, n: mock ? mock.ans.filter(x => x !== null).length : 0, ui: !$("#mockUI").hidden, top: b ? Math.round(b.top) : -999, h: innerHeight }; });
    if (a.set !== "exam1" || a.n !== 3 || !a.ui) bad(`after a reload on Practice: mock ${a.set}, ${a.n} answers, mock shown ${a.ui}`);
    else if (a.top < 0 || a.top > a.h - 200) bad(`after a reload the mock question starts at ${a.top}px`);
    // Today (4+ days and 2 days out): step 1 is Resume, and it goes back into the run
    await go(p, "#plan");
    const setDays = n => p.evaluate(n => { const d = new Date(Date.now() + n * 864e5), z = x => String(x).padStart(2, "0");
      const v = `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; store.set("ribo-examdate", v); $("#examDate").value = v; renderToday(); }, n);
    for (const n of [5, 2]) { await setDays(n); await W(200);
      const f = await p.evaluate(() => { const li = document.querySelector("ol.final li"); return li ? { t: li.innerText.replace(/\s+/g, " "), btn: (li.querySelector(".btn:not(.ghost)") || {}).textContent } : null; });
      if (!f || !/^Resume Mock exam 1: 3 of 115 answered, \d:\d\d left/.test(f.t) || f.btn !== "Resume") bad(`${n} days out, Today's step 1 reads "${f && f.t.slice(0, 90)}"`);
      if (await p.evaluate(() => [...document.querySelectorAll("ol.final li")].some(li => /Start Mock exam 1/.test(li.innerText)))) bad(`${n} days out, Today still offers "Start Mock exam 1"`); }
    await tap(p, s, "ol.final [data-fd]"); await W(700);
    const t = await p.evaluate(() => { const c = document.querySelector("#mockUI .qcard"), b = c && c.getBoundingClientRect(); return { n: mock ? mock.ans.filter(x => x !== null).length : -1, top: b ? Math.round(b.top) : -999, h: innerHeight }; });
    if (t.n !== 3) bad(`Today's Resume: ${t.n} answers`); else if (t.top < 0 || t.top > t.h - 200) bad(`after Today's Resume the question starts at ${t.top}px`);
    // the list's Mock exam 1 -> "Before you start": the unfinished run is on screen; one tap on Start over keeps it, two erase it
    await go(p, "#plan"); await p.reload(); await W(1500);   // a hash-only goto doesn't reload: reload for real, on Today
    if (await p.evaluate(() => !!mock)) bad("a reload on Today resumed the mock by itself");
    await p.evaluate(() => { location.hash = "#practice"; }); await W(500);
    await tap(p, s, "#m-mock"); await W(300);
    await tap(p, s, '#mSets button:has-text("Mock exam 1")'); await W(400);
    const r = await p.evaluate(() => { const u = document.getElementById("mUnf"), b = u && u.getBoundingClientRect();
      return { mock: !!mock, txt: u ? u.textContent : "", top: b ? Math.round(b.top) : -999, h: innerHeight, go: (document.getElementById("mGo") || {}).textContent, res: !!document.getElementById("mResumeR") }; });
    if (r.mock) bad("opening Mock exam 1 from the list started something");
    if (!/unfinished Mock exam 1: 3 of 115 answered/.test(r.txt) || !r.res) bad(`"Before you start" does not offer the unfinished run: "${r.txt}"`);
    else if (r.top < 0 || r.top > r.h - 120) bad(`the unfinished-run line is at ${r.top}px`);
    if (!/^Start over/.test(r.go || "")) bad(`the start button reads "${r.go}"`);
    await tap(p, s, "#mGo"); await W(300);
    const one = await p.evaluate(() => ({ mock: !!mock, n: savedMock() ? savedMock().ans.filter(x => x !== null).length : -1, go: document.getElementById("mGo").textContent }));
    if (one.mock || one.n !== 3 || !/Tap again/.test(one.go)) bad(`one tap on Start over: mock ${one.mock}, saved answers ${one.n}, button "${one.go}"`);
    await tap(p, s, "#mGo"); await W(400);
    const two = await p.evaluate(() => ({ set: mock && mock.set, n: mock ? mock.ans.filter(x => x !== null).length : -1 }));
    if (two.set !== "exam1" || two.n !== 0) bad(`two taps on Start over: mock ${two.set}, ${two.n} answers`);
  },

  // task 147 (Fable round 4 #5): a full mock's result is a summary, folded misses and filters, not 40 screens
  "Mocks: result folded, area and flagged filters": async (p, s, bad) => {
    await go(p, "#practice");
    await p.evaluate(() => { setMode("mock"); mockStart("exam2"); mock.ans = mock.ans.map((_, k) => k % 4 === 3 ? null : mock.orders[k][0]); mock.flags[1] = mock.flags[5] = mock.flags[9] = true; mockFinish(); });
    await W(800);
    const r = await p.evaluate(() => { const ds = [...document.querySelectorAll("#mockUI details.miss")];
      const avg = ds.length ? ds.reduce((t, d) => t + d.getBoundingClientRect().height, 0) / ds.length : 0;
      return { n: ds.filter(d => !d.hidden).length, open: ds.filter(d => d.open).length, avg: Math.round(avg), h: document.documentElement.scrollHeight,
        sum: (document.getElementById("mSum") || {}).textContent || "", chips: [...document.querySelectorAll("#mFilt .chip")].map(b => b.textContent),
        saved: ((store.get("ribo-mock-last", {}).exam2 || {}).flags || []).filter(Boolean).length }; });
    if (!r.n) return bad("no folded misses on the result");
    if (r.open) bad(`${r.open} misses open on arrival`);
    if (r.avg > (isPhone(s) ? 330 : 200)) bad(`a folded miss is ${r.avg}px tall on average`);
    if (!/^To review: \d+ wrong, \d+ not answered, \d+ flagged\. By area: /.test(r.sum)) bad(`summary reads "${r.sum.slice(0, 100)}"`);
    if (!r.chips.length || !/^All \(\d+\)$/.test(r.chips[0]) || !r.chips.some(c => /^Flagged \(3\)$/.test(c))) bad("filter chips: " + r.chips.join(", "));
    if (r.saved !== 3) bad(`the saved result keeps ${r.saved} flags, not 3`);
    // one area: only its misses show, and the headings count them
    const chip = r.chips.find(c => !/^(All|Flagged)/.test(c)), want = chip && +chip.match(/\((\d+)\)/)[1];
    if (chip) { await tap(p, s, `#mFilt .chip:has-text("${chip}")`); await W(200);
      const f = await p.evaluate(() => { const vis = [...document.querySelectorAll("#mockUI details.miss")].filter(d => !d.hidden);
        return { n: vis.length, areas: [...new Set(vis.map(d => d.dataset.d))], heads: [...document.querySelectorAll("#mockUI section:not([hidden]) .mcount")].reduce((t, x) => t + +x.textContent, 0) }; });
      if (f.n !== want || f.areas.length !== 1 || f.heads !== want) bad(`filter "${chip}": ${f.n} shown from ${f.areas.join("/")}, headings count ${f.heads}`); }
    await tap(p, s, '#mFilt .chip:has-text("Flagged")'); await W(200);
    const fl = await p.evaluate(() => [...document.querySelectorAll("#mockUI details.miss")].filter(d => !d.hidden).map(d => !!d.dataset.flag));
    if (fl.length !== 3 || fl.some(x => !x)) bad(`Flagged filter shows ${fl.length} (${fl.filter(Boolean).length} flagged)`);
    // opening one shows its explanation; All brings everything back
    await tap(p, s, "#mockUI details.miss:not([hidden]) > summary"); await W(200);
    if (!(await p.evaluate(() => { const d = [...document.querySelectorAll("#mockUI details.miss")].find(x => x.open); return d && d.querySelector(".ex").getBoundingClientRect().height > 20; }))) bad("opening a miss did not show its explanation");
    await tap(p, s, '#mFilt .chip:has-text("All")'); await W(200);
    if ((await p.evaluate(() => [...document.querySelectorAll("#mockUI details.miss")].filter(d => !d.hidden).length)) !== r.n) bad("All did not bring every miss back");
    // the Gaps mock has two areas: "your weakest domain"
    await p.evaluate(() => { mockStart("gaps"); mock.ans = mock.ans.map(() => 0); mockFinish(); }); await W(500);
    const g = await p.evaluate(() => document.querySelector("#mockUI .qcard p").textContent);
    if (/two weakest/.test(g)) bad("the Gaps result still says 'your two weakest domains'");
  },

  // task 156: the co-insurance explainer also shows the "insured enough" case (mock exam 1, #8: $500,000, 90%, $450,000, $40,000 loss),
  // with its three traps, and it is offered under EVERY co-insurance question, with or without numbers
  "Practice: co-insurance step by step under every co-insurance question": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(() => { const all = Q.concat(MQ), out = { n: 0, miss: [] };
      all.filter(q => ["hab", "com"].includes(q.d) && /co-?insurance/i.test(q.q + " " + q.o[q.a])).forEach(q => { out.n++;
        const el = missEl(q, q.a, false), b = el.querySelector(".qxpl summary b"); if (!b || !/^(Example \([^)]*\): )?Co-insurance/i.test(b.textContent)) out.miss.push(q.q.slice(0, 60)); });
      return out; });
    if (r.n < 20) bad(`only ${r.n} co-insurance questions found`);
    r.miss.forEach(m => bad("no co-insurance step by step under: " + m));
    // the mock exam 1 #8 answer: open its step by step and walk to the "insured enough" case
    const q8 = await p.evaluate(() => { const q = MQ.find(q => /^A warehouse worth \$500,000 is insured for \$450,000/.test(q.q)); if (!q) return null; deck = [q]; i = 0; answered = false; render(); return q.a; });
    if (q8 == null) return bad("mock exam 1 #8 not found");
    await tap(p, s, `#quiz .opt[data-oi="${q8}"]`); await W(400);
    await tap(p, s, "#quiz .fb > .qxpl > summary"); await W(400);
    // since task 266 the example is one screen: every step's words are on it
    const says = await p.evaluate(() => [...document.querySelectorAll("#quiz .fb .qxpl .xone .spc")].map(e => e.textContent));
    if (says.length !== 11) bad(`the co-insurance example shows ${says.length} steps, not 11`);
    const all = says.join(" | ");
    for (const w of ["$450,000", "whole $40,000", "$36,000", "$32,400", "$45,000"]) if (!all.includes(w)) bad(`the steps never say ${w}`);
  },

  // task 158: the document pane remembers the last place READ (3+ pages scrolled by hand), per document, on this device.
  // A short look from a link or cite must not overwrite it; reopening goes back there.
  "Source pane: reading memory survives a link and a reload": async (p, s, bad) => {
    await go(p, "#practice");
    await p.evaluate(() => localStorage.removeItem("ribo-src-read"));
    const inView = () => p.evaluate(() => { const b = document.querySelector(".sidebody"), top = b.getBoundingClientRect().top + 8;
      const el = [...b.querySelectorAll(".srcpage")].find(e => e.getBoundingClientRect().bottom > top); return el ? +el.dataset.n : 0; });
    const read = async ticks => { const r = await p.evaluate(() => { const b = document.querySelector(".sidebody").getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
      await p.mouse.move(r.x, r.y); for (let k = 0; k < ticks; k++) { await p.mouse.wheel(0, 450); await W(120); } await W(500); };
    await p.evaluate(() => SIDE.source()); await W(4500);
    if (!(await p.$(".sidebody .srcpage"))) return bad("the document did not open");
    await read(isPhone(s) ? 10 : 14);
    const at = await inView(), saved = await p.evaluate(() => SOURCE.readPlace("oap1"));
    if (!saved) return bad(`scrolled by hand to page ${at}, nothing saved`);
    if (Math.abs(saved.p - at) > 1) bad(`saved page ${saved.p}, reading page ${at}`);
    // a link: a short look elsewhere, one small scroll, must not move the saved place
    await p.evaluate(() => SOURCE.cite("oap1", "1.7.2")); await W(3000);
    const linkAt = await inView();
    if (Math.abs(linkAt - saved.p) <= 1) bad(`the cite landed on page ${linkAt}, too near the saved page to test`);
    const backBtn = await p.evaluate(() => { const b = document.querySelector(".srcnote .srcback"); return b ? b.textContent : ""; });
    if (!/Back to where you were reading \(page \d+\)/.test(backBtn)) bad(`no "Back to where you were reading" button after the cite: "${backBtn}"`);
    await read(1);
    const after = await p.evaluate(() => SOURCE.readPlace("oap1"));
    if (!after || after.p !== saved.p) bad(`the short look moved the saved place from page ${saved.p} to ${after && after.p}`);
    // reopen without a target (the Source tab): back where they were reading
    await p.evaluate(() => { SIDE.close(); SIDE.source(); }); await W(2500);
    let now = await inView();
    if (Math.abs(now - saved.p) > 1) bad(`reopened on page ${now}, the reading place is page ${saved.p}`);
    if (!/Back where you were reading: page \d+/.test(await p.evaluate(() => document.querySelector(".srcnote").textContent))) bad("no 'Back where you were reading' line on reopening");
    // a reload: still there, on this device
    await go(p, "#practice"); await p.evaluate(() => SIDE.source()); await W(4500);
    now = await inView();
    if (Math.abs(now - saved.p) > 1) bad(`after a reload: page ${now}, the reading place is page ${saved.p}`);
    await p.evaluate(() => { SIDE.close(); localStorage.removeItem("ribo-src-read"); });
  },

  // task 159: "How to think" under the answer of questions worked out from two or more numbers: terms, steps, why each trap is wrong.
  "Practice: How to think under number questions": async (p, s, bad) => {
    await go(p, "#practice");
    if (!isPhone(s)) {   // data, once: every block matches one question and has one trap line per wrong option
      const d = await p.evaluate(() => { const all = Q.concat(MQ), out = [];
        THINK.list.forEach(e => { const m = all.filter(q => q.q.includes(e[2])), u = [...new Set(m.map(q => q.q))];
          if (u.length !== 1) return out.push(`${e[0]} #${e[1]}: matches ${u.length} questions`);
          const q = m[0]; if (e[5].length !== q.o.length || e[5].some((t, k) => (t === null) !== (k === q.a))) out.push(`${e[0]} #${e[1]}: traps don't fit the options`);
          e[3].forEach(t => { if (!Array.isArray(t) && !THINK.terms[t]) out.push(`${e[0]} #${e[1]}: unknown term ${t}`); }); });
        return { n: THINK.list.length, out }; });
      if (d.n < 90) bad(`only ${d.n} How to think blocks`);
      d.out.forEach(bad);
    }
    // the equity question from mock exam 1 (#20), answered with the trap
    const a = await p.evaluate(() => { const q = MQ.find(q => /E&O policy has a \$10,000 deductible/.test(q.q)); if (!q) return null; deck = [q]; i = 0; answered = false; render(); return q.o.indexOf("$12,500"); });
    if (a == null || a < 0) return bad("mock exam 1 #20 (equity) not found");
    await tap(p, s, `#quiz .opt[data-oi="${a}"]`); await W(400);
    const r = await p.evaluate(() => { const t = document.querySelector("#quiz .fb > .think"), nr = document.querySelector("#quiz .fb > .nextrow"), x = document.querySelector("#quiz .fb > .qxpl");
      return t && { text: t.innerText, before: !!nr && !!(t.compareDocumentPosition(nr) & Node.DOCUMENT_POSITION_FOLLOWING), beforeX: !x || !!(t.compareDocumentPosition(x) & Node.DOCUMENT_POSITION_FOLLOWING), h: t.getBoundingClientRect().height }; });
    if (!r) return bad("no How to think block under the equity answer");
    for (const w of ["How to think", "E&O", "the brokerage's mistake", "Fidelity", "pays when someone inside steals", "$10,000", "$12,500", "adds the two deductibles"]) if (!r.text.includes(w)) bad(`block lacks "${w}"`);
    if (!r.before || !r.beforeX) bad(`block is not above the step-by-step link and Next (before Next ${r.before}, before link ${r.beforeX})`);
    if (r.h > 1200) bad(`block is ${Math.round(r.h)} px tall`);
    // a question with no numbers gets none; a missed mock question shows it in the result list too
    const none = await p.evaluate(() => { const q = Q.find(q => /What is the MAIN purpose of a deductible/.test(q.q)); const el = missEl(q, q.a, false); return !!el.querySelector(".think"); });
    if (none) bad("a question with no calculation got a How to think block");
    const inMock = await p.evaluate(() => { const q = MQ.find(q => /A warehouse worth \$500,000 is insured for \$450,000/.test(q.q)); const el = missEl(q, 0, false); return !!el.querySelector(".mbody > .think"); });
    if (!inMock) bad("no How to think block in a missed mock question");
    // task 167 follow-up: a long trap option must wrap. A nowrap one made Practice #372 458 px wide on a phone,
    // so the phone zoomed out and the sticky Next bar slid off the screen (the flaky "answer 7" check)
    if (isPhone(s)) {
      const wide = await p.evaluate(() => { const fb = document.querySelector("#quiz .fb"), out = [];
        Q.concat(MQ).forEach(q => { if (!THINK.find(q)) return; const h = document.createElement("div"); h.className = "fb"; fb.parentElement.appendChild(h);
          THINK.block(h, q); const w = Math.max(...[...h.querySelectorAll("*")].map(e => e.getBoundingClientRect().right)); if (w > 391) out.push(`${Math.round(w)}px: ${q.q.slice(0, 50)}`); h.remove(); });
        return { out, sw: document.documentElement.scrollWidth, iw: innerWidth }; });
      wide.out.slice(0, 5).forEach(w => bad(`a block runs off a phone screen (${w})`));
    }
  },

  // task 159 add-on: a first-time reader of mock exam 4 was lost in the jargon. The stems stay; each answer gets the words in plain English,
  // the math ones say which numbers to use, and every block links the glossary (Course > Abbreviations and names > Words in exam questions).
  "Mocks: plain words under mock 4 answers, and the glossary": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(() => { const all = Q.concat(MQ), m4 = window.RIBO_MOCKS.exam4.q, out = { bad: [] };
      THINK.words.forEach(e => { const u = new Set(all.filter(q => q.q.includes(e[2])).map(q => q.q)); if (u.size !== 1) out.bad.push(`words ${e[0]} #${e[1]} matches ${u.size}`);
        e[3].forEach(t => { if (!Array.isArray(t) && !THINK.terms[t]) out.bad.push(`words ${e[0]} #${e[1]}: unknown term ${t}`); }); });
      out.worst = [8, 16, 75, 111, 115].map(n => { const el = missEl(m4[n - 1], 0, false), t = el.querySelector(".mbody > .think"); return t ? t.innerText : ""; });
      const t108 = missEl(m4[107], 0, false).querySelector(".think"); out.n108 = t108 ? t108.innerText : "";
      out.covered = m4.filter(q => THINK.find(q)).length;
      return out; });
    r.bad.forEach(bad);
    r.worst.forEach((t, k) => { if (!/In plain words|How to think/.test(t)) bad(`exam4 #${[8, 16, 75, 111, 115][k]}: no plain-words block`); });
    if (!/Excluded driver/.test(r.worst[1])) bad("exam4 #16 block doesn't explain 'excluded driver'");
    if (!/Statutory Conditions/.test(r.worst[2]) || !/material to the contract/.test(r.worst[2])) bad("exam4 #75 block lacks Statutory Conditions or 'material to the contract'");
    if (!/Numbers to use/.test(r.n108)) bad("exam4 #108: no 'Numbers to use' step");
    if (r.covered < 80) bad(`only ${r.covered} of 115 mock 4 questions have a block`);
    // the glossary link from a block opens the table in the Course
    await p.evaluate(() => { const q = window.RIBO_MOCKS.exam4.q[15]; deck = [q]; i = 0; answered = false; render(); });
    await tap(p, s, "#quiz .opt"); await W(400);
    await tap(p, s, "#quiz .fb > .think [data-tk-gloss]"); await W(900);
    const g = await p.evaluate(() => { const w = document.getElementById("tkGloss"), r = w && w.getBoundingClientRect();
      return { hash: location.hash, rows: w ? w.querySelectorAll("tbody tr").length : 0, seen: !!r && r.top < innerHeight && r.bottom > 0, excl: !!w && /Excluded driver/.test(w.innerText) }; });
    if (g.hash !== "#course" || !g.seen) bad(`glossary link: ${g.hash}, table in view ${g.seen}`);
    if (g.rows < 100 || !g.excl) bad(`glossary table: ${g.rows} rows, has 'Excluded driver' ${g.excl}`);
  },
  // task 243: the fault split in plain words. The dense "x% of A less x% of B" explanations are gone; each of the 12 questions carries a 3-step calculator recipe
  // with its own numbers (the 0.25 lines orange, the 0.75 line green); the policy's $5,000 example offers $4,800, the answer of someone who takes 25% of both deductibles.
  "Fault split: plain explanations, the 3-step recipe with a calculator button, the $4,800 trap": async (p, s, bad) => {
    await go(p, "#practice");
    const q0 = await p.evaluate(async () => { const d = document.querySelector('#xplList [data-xid="dcpd-collision-50"]'); if (!d) return null; d.open = true; await new Promise(r => setTimeout(r, 600));
      const z = d.querySelector(".xquiz"); if (!z) return null; z.id = "t243q"; z.scrollIntoView({ block: "start" });
      return { opts: [...z.querySelectorAll(".opt")].map(o => o.lastChild.textContent), trap: [...z.querySelectorAll(".opt")].findIndex(o => o.lastChild.textContent === "$4,800") }; });
    if (!q0) return bad("the 50% explainer has no 'Your turn'");
    if (q0.trap < 0 || !q0.opts.includes("$4,650")) return bad(`the $5,000 question offers ${q0.opts.join(", ")}`);
    const sw = q0.opts.indexOf("$4,550");   // the swap: 75% off Collision's deductible and 25% off DCPD's
    if (sw < 0) bad("the $5,000 question has no $4,550 choice");
    else { await tap(p, s, `#t243q .opt:nth-child(${sw + 1})`); await W(250);
      const f2 = await p.evaluate(() => document.querySelector("#t243q .xfb").textContent);
      if (!/Not \$4,550: that swaps them\. It takes 75% of the \$500 off Collision and 25% of the \$300 off DCPD\b.*\(\$125\).*\(\$225\)/.test(f2)) bad(`a tap on $4,550 says "${f2}"`); }
    await tap(p, s, `#t243q .opt:nth-child(${q0.trap + 1})`); await W(250);
    const fb = await p.evaluate(() => document.querySelector("#t243q .xfb").textContent);
    if (!/Not \$4,800: that takes 25% of both deductibles.*\$225, not \$75/.test(fb)) bad(`a tap on $4,800 says "${fb}"`);
    await tap(p, s, "#t243q > .btn"); await W(300);
    const rc = await p.evaluate(() => { const z = document.getElementById("t243q"), r = z.querySelector(".xsol .rcp"), li = [...z.querySelectorAll(".xsol > ol > li")].map(l => l.textContent); if (!r) return { li };
      r.scrollIntoView({ block: "center" }); const col = sel => { const e = r.querySelector(sel); return e ? getComputedStyle(e).color : ""; };
      return { li, text: r.innerText.replace(/\s+/g, " ").trim(), o: col("ol.ro"), g: col("p.rg"), ink: getComputedStyle(r).color, h: Math.round(r.querySelector("button").getBoundingClientRect().height), wide: r.getBoundingClientRect().right > innerWidth + 1 }; });
    if (!rc.li.some(t => /for every block a coverage pays, one coin of its own deductible comes off/i.test(t))) bad("the solution does not state the rule before the deductibles");
    if (!rc.li.some(t => /^Why not \$4,800\?.*\$3,750 − \$75.*\$3,750 − \$225/.test(t))) bad("the solution has no 'Why not $4,800?' line");
    if (rc.li.some(t => /\bshares?\b|proportion/i.test(t))) bad("a solution line says 'share' or 'proportion'");
    if (!rc.text) bad("no 3-step recipe under the solution steps");
    else { const want = "Without brackets, do it in pieces. You caused 25%. The exam calculator has no % key, so press × 25 ÷ 100. Collision: 3 steps with 25% (the orange side): Bill × 25 ÷ 100 → 5000 × 25 ÷ 100 = 1250 Deductible × 25 ÷ 100 → 500 × 25 ÷ 100 = 125 First answer minus second → 1250 − 125 = 1125 DCPD: the same 3 steps with 75% (the green side): 5000 × 75 ÷ 100 = 3750; 300 × 75 ÷ 100 = 225; 3750 − 225 = 3525. Try it on the calculator";
      if (rc.text !== want) bad(`the recipe reads: "${rc.text}"`);
      if (!rc.o || rc.o === rc.g || rc.o === rc.ink || rc.g === rc.ink) bad(`recipe colours: 0.25 lines ${rc.o}, 0.75 line ${rc.g}, plain text ${rc.ink}`);
      if (rc.h < 44 || rc.wide) bad(`the recipe's button is ${rc.h}px tall, wider than the screen: ${rc.wide}`);
      await p.evaluate(() => { if (CALC.isOpen()) document.querySelector(".calc .cx").click(); });
      await tap(p, s, "#t243q .rcp button"); await W(300);
      if (!(await p.evaluate(() => CALC.isOpen() && !document.querySelector(".calc").hidden))) bad("'Try it on the calculator' did not open the calculator");
      for (const k of ["5", "0", "0", "0", "×", "2", "5", "÷", "1", "0", "0", "="]) await tap(p, s, `.calc [data-k="${k}"]`);
      const v = await p.evaluate(() => document.querySelector(".calc .cres").textContent); if (v !== "1,250") bad(`5000 × 25 ÷ 100 = shows "${v}"`);
      await p.evaluate(() => document.querySelector(".calc .cx").click()); }
    // every explanation with a recipe: the recipe's own results are the numbers its text arrives at; a DC-PD-only question gets the green 3 steps
    const rq = await p.evaluate(() => { const fm = v => "$" + v.toLocaleString("en-CA"), out = [], all = Q.concat(MQ).filter(q => q.rc); let tomTxt = "";
      all.forEach(q => { const c = q.rc, f = c.f / 100, g = (100 - c.f) / 100, need = [];
        if (c.co != null) need.push(Math.round(c.bill * f - c.co * f)); if (c.dc) need.push(Math.round(c.bill * g - c.dc * g)); else need.push(Math.round(c.bill * g));
        need.forEach(n => { if (!q.e.includes(fm(n))) out.push(q.q.slice(0, 40) + ": " + fm(n)); });
        if (/\bshares?\b|proportion/i.test(q.e.split("Why not the others")[0])) out.push(q.q.slice(0, 40) + ": says 'share'");
        if (/^Tom is 20% at fault/.test(q.q)) { const h = document.createElement("div"); XPL.qlink(h, q); tomTxt = (h.querySelector(".rcp") || { textContent: "" }).textContent; } });
      return { n: all.length, out, tomTxt, dense: Q.concat(MQ).filter(q => /less \d+% (of|x|×) /i.test(q.e || "")).length,
        card: DECKS.num.c.some(c => /3 calculator steps/.test(c[0]) && /1250 − 125 = \$1,125/.test(c[1]) && /3750 − 225 = \$3,525/.test(c[1])) }; });
    if (rq.n !== 12) bad(`${rq.n} explanations carry a recipe, not 12`);
    if (rq.out.length) bad("explanations: " + rq.out.join("; "));
    if (rq.dense) bad(`${rq.dense} explanations still pack two percentages and a subtraction into one line`);
    if (!/The other driver caused 80%\. The exam calculator has no % key, so press × 80 ÷ 100\.DC-PD: 3 steps with 80% \(the green side\):/.test(rq.tomTxt) || !/6000 × 80 ÷ 100 = 4800/.test(rq.tomTxt) || !/4800 − 240 = 4560/.test(rq.tomTxt)) bad(`the 20% question's recipe reads "${rq.tomTxt}"`);
    if (!rq.card) bad("no Numbers card with the 3 calculator steps");
    // under an answer in Practice: the recipe sits before "Next question", with that question's numbers
    const a = await p.evaluate(() => { const q = MQ.find(q => /^Mia is 50% at fault/.test(q.q)); if (!q) return null; setMode("practice"); deck = [q]; i = 0; answered = false; render(); return q.a; });
    if (a == null) return bad("gaps#16 (Mia, 50% at fault) not found");
    await tap(p, s, `#quiz .opt[data-oi="${a}"]`); await W(400);
    const m = await p.evaluate(() => { const r = document.querySelector("#quiz .fb > .rcp"), nr = document.querySelector("#quiz .fb > .nextrow");
      return r && { t: r.textContent, before: !!nr && !!(r.compareDocumentPosition(nr) & Node.DOCUMENT_POSITION_FOLLOWING), wide: r.getBoundingClientRect().right > innerWidth + 1 }; });
    if (!m) bad("no recipe under Mia's answer in Practice");
    else if (!/8000 × 50 ÷ 100 = 4000/.test(m.t) || !/4000 − 250 = 3750/.test(m.t) || !/Collision: 3 steps with 50% \(the orange side\)/.test(m.t) || !/DC-PD: the same 3 steps with 50%/.test(m.t) || !m.before || m.wide) bad(`the recipe under Mia's answer: ${JSON.stringify(m)}`);
  },

  // task 242: "Your turn" under a step-by-step explainer gets the same Calculator button as a math question in Practice or a mock
  // task 245: the math recipes in three forms (recipes.js): a picture that plays only when tapped, the calculator keys one by one, a worked example.
  // A panel beside the calculator, a Cards deck, and a button on every recipe card of #last. The words and sums are the checked cards' own (last-look.html).
  // task 276: common words that had no glossary line now have one, each from the site's own law page or lesson text with its cite;
  // "income replacement" and "catastrophic" find their full entries; words with two meanings link only where the auto policy's one is meant
  "Glossary: lines for common words, each with its cite, and no link where the word means something else": async (p, s, bad) => {
    await go(p, "#practice"); await W(500);
    const NEW = [["Certificate (auto policy)", "certificate"], ["Cancellation (auto policy)", "cancellation"], ["Short-rate", "short-rate"], ["Pro-rata", "pro-rata"], ["Negligence", "negligence"], ["Misrepresentation", "misrepresentation"], ["Non-disclosure", "non-disclosure"], ["Attendant care", "attendant care"], ["Adjuster", "adjuster"], ["Non-earner", "non-earner"], ["Caregiver", "caregiver"], ["Rebate", "rebate"], ["Inducement", "inducement"], ["Commission", "commission"]];   // the entry's name, the word the text has
    const r = await p.evaluate(NEW => { const out = { bad: [] }, forms = GLOSSLINK.forms();
      NEW.forEach(([name, word]) => { const e = GLOSSARY.find(name), f = forms.get(word);
        if (!e || e.name !== name) return out.bad.push(name + ": no glossary entry");
        if (!f || f.name !== name) out.bad.push(`"${word}" in the text does not find ${name}`);
        if (!/\((?:[^()]|\([^()]*\))*(OAP 1|SABS s\.|Reg\. 991 s\.|Lesson \d)(?:[^()]|\([^()]*\))*\)\.$/.test(e.meaning)) out.bad.push(name + ": its line ends with no cite");
        if (/\bshares?\b|proportion/i.test(e.meaning)) out.bad.push(name + ": says share or proportion");
        if (e.meaning.split(/\s+/).length > 50) out.bad.push(name + ": " + e.meaning.split(/\s+/).length + " words"); });
      // after the fact-check of 63d43f8: each consequence sits under the cite that says it; the one-benefit rule is in; no "only" about commission
      const M = n => GLOSSARY.find(n).meaning;
      if (!/void it\) or refuse the claim \(Lesson 1; the Laws page at OAP 1, 4\.3 defines material: /.test(M("Misrepresentation"))) out.bad.push("Misrepresentation: the consequence is not under Lesson 1's cite: " + M("Misrepresentation"));
      if (!/not paid if the person chose income replacement or caregiver instead \(SABS s\. 12 \(1\), \(3\)\)\.$/.test(M("Non-earner"))) out.bad.push("Non-earner: the choose-one rule is missing");
      if (/\bonly\b/i.test(M("Commission")) || !/^Paid by the insurer to the broker; .*money that belongs to the brokerage may go from the trust account to its general account \(Practice explanation on consideration; Reg\. 991 s\. 16 \(4\), para\. 5\)\.$/.test(M("Commission"))) out.bad.push("Commission: " + M("Commission"));
      [["income replacement", "Income Replacement Benefit"], ["catastrophic", "Catastrophic impairment"]].forEach(([w, n]) => { const f = forms.get(w); if (!f || f.name !== n) out.bad.push(`"${w}" does not find ${n}`); });
      // the same word, two meanings: [text, the entry it must link, or "" for none]
      const box = document.createElement("div"); box.id = "t276"; document.querySelector("#v-practice").appendChild(box);
      const T = [["Trip cancellation pays the non-refundable costs when she cannot travel.", "Trip cancellation"], ["Her travel policy has cancellation cover.", ""], ["Under OAP 1 the insurer must send its notice of cancellation by registered mail.", "Cancellation (auto policy)"],
        ["The landlord asks the tenant for a certificate of insurance naming the landlord.", ""], ["RIBO may revoke the broker's certificate of registration.", ""], ["His trailer is not shown on his Certificate, but his car is.", "Certificate (auto policy)"],
        ["Both policies cover the loss, so the two insurers pay pro rata by their limits.", ""], ["When the insurer cancels an auto policy, the refund is pro-rata.", "Pro-rata"], ["When the insurer cancels, the refund is pro-rata.", ""], ["When she cancels, the refund is short rate.", "Short-rate"],
        ["The adjuster, not the broker, decides coverage.", "Adjuster"], ["Statutory Condition 5 of the home policy sets how notice of cancellation is given, by registered mail.", ""], ["Pro-rata billing is charging by exact days of cover; a negative option is not a cancellation.", ""], ["She has the optional non-earner benefit.", "Non-earner"], ["The injury is catastrophic.", "Catastrophic impairment"]];
      T.forEach(([t]) => { const q = document.createElement("p"); q.textContent = t; box.appendChild(q); }); GLOSSLINK.run(box);
      const WATCH = new Set(NEW.map(x => x[0]).concat("Trip cancellation", "Catastrophic impairment"));   // other glossary words in a test line do not matter
      [...box.children].forEach((q, i) => { const a = [...q.querySelectorAll("abbr.gl")].find(x => WATCH.has(x.dataset.g)), got = a ? a.dataset.g : "", want = T[i][1];
        if (got !== want) out.bad.push(`"${T[i][0].slice(0, 44)}…" links "${got}", not "${want}"`);
        else if (a && a.dataset.mean !== GLOSSARY.find(want).meaning) out.bad.push(want + ": the link's line is not the glossary's"); });
      box.remove(); return out; }, NEW);
    if (r.bad.length) bad(r.bad.slice(0, 8).join("; "));
  },

  // task 263: the calm one-bar picture (dcpd.js) is THE picture of every DC-PD / Collision fault-split sum: under the answer, in the "?" panel,
  // in mock results and in recipes 1 to 4, with the card's own numbers. One slider, one damage bar in two parts, each deductible a red piece cut off
  // its own part, two pay numbers and "You pay". The explanation is in layers: one fixed line under the slider; a tap on a part or a red piece
  // shows the site glossary's own line with its cite, and the piece's sum; "How it works" holds three lines, closed until tapped.
  "DC-PD and Collision: one bar with the card's own numbers, and a glossary line on each tap": async (p, s, bad) => {
    await go(p, "#practice"); await W(500);
    // (1) every fault-split question gets it, only when the sum it works out is the key; nothing older beside it; a cited fault rule keeps its crash above it
    const d = await p.evaluate(() => { const out = { bad: [], n: 0, rule: 0 }, all = Q.concat(MQ), r = v => Math.round(v * 100) / 100, num = t => (String(t).match(/\$\d[\d,]*/g) || []).map(x => +x.replace(/[$,]/g, "")).sort((a, b) => a - b).join();
      all.forEach(q => { const c = DCPD.ofQ(q), pr = PICS.parse(q), id = q.q.slice(0, 44), should = !!(q.rc || q.dp || (pr && (pr.kind === "fault" || (pr.kind === "fdr" && pr.bar))));
        if (!c) { if (should) out.bad.push("no one-bar picture: " + id); return; } if (!should) out.bad.push("a picture for a question that is not this sum: " + id);
        out.n++; const g = (100 - c.f) / 100, f = c.f / 100, D = typeof c.dc === "number" ? r(c.bill * g - c.dc * g) : null, C = typeof c.co === "number" ? r(c.bill * f - c.co * f) : null;
        const you = typeof c.dc === "number" && c.co != null ? r(c.dc * g + (c.co === "none" ? c.bill * f : c.co * f)) : null;
        const want = { d: [D], c: [C], t: [r((D || 0) + (C || 0))], y: [you], dc: [D, C] }[c.ask].sort((a, b) => a - b).join();
        if (want !== num(q.o[q.a])) out.bad.push(`${id}: the picture works out ${want}, the key is "${q.o[q.a]}"`);
        const o = DCPD.calc(c, c.f); if ((D != null && D !== o.dPay) || (C != null && C !== o.cPay) || (you != null && you !== o.you)) out.bad.push(id + ": the picture's amounts are not the card's arithmetic");
        const h = document.createElement("div"); XPL.qlink(h, q); RECIPES.qlink(h, q); const figs = h.querySelectorAll(".qpic"), x = h.querySelector(".dx");
        if (figs.length !== 1 || figs[0].dataset.kind !== "dcpd" || h.querySelectorAll(".dx").length !== 1 || h.querySelector(".sp")) out.bad.push(id + ": not exactly one one-bar picture");
        if (h.querySelector(".mrq")) out.bad.push(id + ": a link to a second picture of the same sum");
        if ([...h.querySelectorAll(".qxpl summary")].some(e => /split the bill/.test(e.textContent))) out.bad.push(id + ": the stepped DC-PD explainer is offered too");
        if (figs[0] && figs[0].dataset.fdr) { out.rule++; if (!figs[0].querySelector(".pfdr svg") || !/only illustrate/.test((figs[0].querySelector("figcaption") || {}).textContent || "")) out.bad.push(id + ": the rule's crash or its caption is missing"); }
        if (!x) return; const T = sel => x.querySelector(sel).textContent;
        if (x.dataset.f !== String(c.f) || T(".dxfv") !== c.f + "%" || T(".dxticks .cur") !== String(c.f)) out.bad.push(id + ": the slider does not start at the card's fault %");
        if (T(".dxtotal") !== "$" + c.bill.toLocaleString("en-US") + " damage") out.bad.push(id + ": the damage on the picture is " + T(".dxtotal"));
        if (D != null && T(".dxpay.d b") !== DCPD.money(D)) out.bad.push(id + ": DC-PD pays " + T(".dxpay.d b"));
        if (C != null && T(".dxpay.c b") !== DCPD.money(C)) out.bad.push(id + ": Collision pays " + T(".dxpay.c b"));
        if (you != null && T(".dxyv") !== DCPD.money(you)) out.bad.push(id + ": you pay " + T(".dxyv"));
        if (/\bshares?\b|proportion|Next step|DCPD/i.test(x.textContent + ["d", "c", "dd", "cd"].map(k => { const t = x.DX.tipOf(k); return t.name + " " + t.text + " " + t.sum; }).join(" "))) out.bad.push(id + ": says share, proportion, Next step or DCPD (the site writes DC-PD)"); });
      return out; });
    if (d.bad.length) bad(d.bad.slice(0, 6).join("; "));
    if (d.n !== 27 || d.rule !== 12) bad(`${d.n} questions have the one-bar picture (27 expected), ${d.rule} of them under their rule's crash (12 expected)`);
    // (2) the policy's own example ($5,000, deductibles $300 and $500) on the page: at every stop both parts, both pieces and all three results are the arithmetic
    const st = await p.evaluate(async () => { const out = { bad: [], at: {} }, host = document.createElement("div"); host.id = "t263"; document.querySelector("#v-practice").prepend(host);
      const x = DCPD.el({ bill: 5000, f: 25, dc: 300, co: 500, name: "DCPD", auto: false }); host.appendChild(x); await new Promise(r => setTimeout(r, 400));
      const T = sel => x.querySelector(sel).textContent, m = DCPD.money, shown = e => e.getClientRects().length > 0, box = sel => x.querySelector(sel).getBoundingClientRect();
      out.stops = x.DX.stops.join(); out.start = x.dataset.f + " " + T(".dxfv") + " " + T(".dxticks .cur") + " " + x.querySelector(".dxrng").value;
      for (const b of x.querySelectorAll(".dxticks button")) { b.click(); const v = +b.dataset.v, tag = v + "%: ", cD = 5000 * v / 100, dD = 5000 - cD, cut = 500 * v / 100, dut = 300 * (100 - v) / 100;
        if (x.dataset.f !== String(v) || T(".dxfv") !== v + "%" || +x.querySelector(".dxrng").value !== v || T(".dxticks .cur") !== String(v)) out.bad.push(tag + "the slider reads " + T(".dxfv"));
        if (x.querySelector(".dxseg.c").style.width !== v + "%" || x.querySelector(".dxseg.d").style.width !== (100 - v) + "%") out.bad.push(tag + "the bar is not split " + v + " / " + (100 - v));
        if (T(".dxpay.c") !== "Collision pays" + m(cD - cut) || T(".dxpay.d") !== "DC-PD pays" + m(dD - dut) || T(".dxyou") !== "You pay" + m(cut + dut)) out.bad.push(`${tag}${T(".dxpay.c")}, ${T(".dxpay.d")}, ${T(".dxyou")}`);
        for (const [L, c0, part] of [["c", cut, cD], ["d", dut, dD]]) { const sg = x.querySelector(".dxseg." + L), tg = sg.querySelector(".dxtag"), bit = sg.querySelector(".dxbit");
          if (c0 > 0) { if (!shown(tg) || tg.textContent !== "−" + m(c0)) out.bad.push(`${tag}the ${L} piece reads "${tg.textContent}", not −${m(c0)}`);
            if (Math.abs(parseFloat(bit.style.width) - c0 / part * 100) > 0.01 || Math.abs(parseFloat(sg.querySelector(".dxkeep").style.width) - (100 - c0 / part * 100)) > 0.01) out.bad.push(tag + "the " + L + " piece is not cut to scale off its own part");
            const tb = tg.getBoundingClientRect(), bb = box(".dxbar"); if (tb.left < bb.left - 1 || tb.right > bb.right + 1) out.bad.push(tag + "a −$ label leaves the bar"); }
          else if (shown(tg) || shown(bit)) out.bad.push(tag + "a piece shows where nothing comes off (" + L + ")"); }
        const tc = box(".dxseg.c .dxtag"), td = box(".dxseg.d .dxtag"); if (tc.width && td.width && tc.right > td.left) out.bad.push(tag + "the two −$ labels sit on each other");
        for (const b2 of x.querySelectorAll(".dxpay b")) if (b2.offsetWidth > b2.parentNode.clientWidth) out.bad.push(tag + "a pay number is cut off");
        out.at[v] = [T(".dxpay.c b"), T(".dxpay.d b"), T(".dxyv"), T(".dxseg.c .dxtag"), T(".dxseg.d .dxtag")].join(" "); }
      const rng = x.querySelector(".dxrng"), drag = v => { rng.value = v; rng.dispatchEvent(new Event("input", { bubbles: true })); return x.dataset.f + "/" + rng.value; };
      out.drag = [drag(60), drag(90), drag(3), drag(75)].join(" "); await new Promise(r => setTimeout(r, 1500));   // the red pieces have dropped
      out.cut = [...x.querySelectorAll(".dxseg")].map(sg => { const bit = sg.querySelector(".dxbit"), cs = getComputedStyle(bit), k = sg.querySelector(".dxkeep").getBoundingClientRect(), b = bit.getBoundingClientRect(), h = sg.querySelector(".dxhole");
        return cs.transform !== "none" && b.bottom > k.bottom + 8 && /255, 123, 107/.test(cs.backgroundColor) && k.width < sg.getBoundingClientRect().width - 2 && +getComputedStyle(h).opacity > 0.9 && h.getBoundingClientRect().width > 2; }).join();
      x.scrollIntoView({ block: "start" }); const b = x.getBoundingClientRect();
      out.fit = { right: Math.round(b.right), tall: Math.round(b.height), vh: innerHeight, vw: innerWidth, wide: document.scrollingElement.scrollWidth > innerWidth + 1,
        low: [...x.querySelectorAll(".dxticks button, .dxtag, .dxhow, .dxrng")].filter(e => e.getClientRects().length && e.getBoundingClientRect().height < 43.5).length,
        old: x.querySelectorAll(".dxcalc, .dxwk, .dxsw, .dxagain, .dxlane").length, read: !x.closest("[data-noread]"), rule: T(".dxrule"), hint: T(".dxtip"), how: x.querySelector(".dxhowl").hidden + " " + x.querySelector(".dxhow").getAttribute("aria-expanded"),
        words: [".dxfl span", ".dxrule", ".dxtotal", ".dxpay.c .dxpl", ".dxpay.d .dxpl", ".dxyou", ".dxhow"].map(T).join(" ").replace(/[$\d,%→.]/g, " ").trim().split(/\s+/).length };
      return out; });
    if (st.bad.length) bad(st.bad.slice(0, 5).join("; "));
    if (st.stops !== "0,25,50,75,100" || st.start !== "25 25% 25 25") bad(`the stops are ${st.stops}; it starts at "${st.start}"`);
    if (st.at[75] !== "$3,375 $1,175 $450 −$375 −$75") bad(`at 75% of $5,000: "${st.at[75]}" (Collision $3,375, DCPD $1,175, you pay $450)`);
    if (st.at[25] !== "$1,125 $3,525 $350 −$125 −$225" || st.at[0] !== "$0 $4,700 $300 −$0 −$300" || st.at[100] !== "$4,500 $0 $500 −$500 −$0") bad(`at 25%: "${st.at[25]}"; at 0%: "${st.at[0]}"; at 100%: "${st.at[100]}"`);
    if (st.drag !== "50/50 100/100 0/0 75/75") bad(`a drag does not stop at the nearest stop: ${st.drag}`);
    if (st.cut !== "true,true") bad(`each deductible is not a red piece cut off its own part and dropped: ${st.cut}`);
    if (st.fit.rule !== "Not your fault → DC-PD. Your fault → Collision.") bad(`the fixed line reads "${st.fit.rule}"`);
    if (st.fit.right > st.fit.vw + 1 || st.fit.wide || st.fit.low || st.fit.old || st.fit.read || st.fit.how !== "true false" || !/^Tap a part/.test(st.fit.hint) || st.fit.words > 22) bad(`the picture on the page: ${JSON.stringify(st.fit)}`);
    if (st.fit.tall > st.fit.vh) bad(`the picture is ${st.fit.tall}px tall: more than one screen (${st.fit.vh}px)`);
    // (3) the layers, at 75%: a tap on a part or a red piece shows the glossary's own line with its cite, and the sum; a second tap closes it
    const tipNow = () => p.evaluate(() => { const x = document.querySelector("#t263 .dx"), e = x.querySelector(".dxtip"), g = n => GLOSSARY.find(n).meaning, upTo = (m, c) => m.slice(0, m.indexOf(c) + c.length) + ".", first = m => m.split(";")[0] + ".";
      return { k: x.dataset.tip, hint: e.classList.contains("hint"), name: (e.querySelector(".dxtn") || {}).textContent || "", text: (e.querySelector(".dxtm") || {}).textContent || "", sum: (e.querySelector(".dxts") || {}).textContent || "", on: [...x.querySelectorAll(".on")].map(o => o.className.replace(" on", "")).join(),
        under: e.getBoundingClientRect().top >= x.querySelector(".dxbar").getBoundingClientRect().bottom && e.getBoundingClientRect().bottom <= x.querySelector(".dxpays").getBoundingClientRect().top + 1,
        G: { d: upTo(g("DC-PD"), "(OAP 1, 6.1)"), c: upTo(g("Collision or Upset"), "(OAP 1, 7.3)").replace(/^Upset means[^.]*\.\s*/, ""), dd: first(g("Deductible")) + " " + g("DC-PD deductible"), cd: first(g("Deductible")) + " " + g("Collision deductible") } }; });
    const LAY = [["d", ".dxseg.d .dxkeep", "DC-PD.", "$5,000 × 25 ÷ 100 = $1,250", /pays for your car.*\(OAP 1, 6\.4\.1\); only for an accident in Ontario where at least one other car involved is insured \(OAP 1, 6\.1\)\.$/], ["c", ".dxseg.c .dxkeep", "Collision.", "$5,000 × 75 ÷ 100 = $3,750", /Collision pays only.*\(OAP 1, 7\.3\)\.$/],
      ["cd", ".dxseg.c .dxtag", "Collision deductible.", "$500 × 75 ÷ 100 = $375 comes off", /^The part of a claim you pay yourself\. When DC-PD also pays, it counts only at your at-fault % \(OAP 1, 7\.3\)\.$/], ["dd", ".dxseg.d .dxtag", "DC-PD deductible.", "$300 × 25 ÷ 100 = $75 comes off", /^The part of a claim you pay yourself\. .*not-at-fault % \(OAP 1, 6\.4\.2\)\.$/]];
    for (const [k, sel, name, sum, re] of LAY) { await tap(p, s, "#t263 " + sel); await W(200); const t = await tipNow();
      if (t.k !== k || t.hint || t.name !== name || t.sum !== sum) bad(`a tap on ${sel}: "${t.name}" "${t.sum}" (${t.k}), not "${name}" "${sum}"`);
      if (t.text !== t.G[k] || !re.test(t.text) || t.text.split(/\s+/).length > 42) bad(`a tap on ${sel}: its line is not the glossary's own, with its cite: "${t.text}"`);
      if (!t.under) bad(`a tap on ${sel}: the line is not under the bar`); if (!t.on) bad(`a tap on ${sel}: nothing is marked`); }
    await p.evaluate(() => document.querySelector("#t263 .dxseg.d .dxbit").click()); await W(150);   // the same thing again (its red piece): closed
    const shut = await tipNow(); if (shut.k || !shut.hint || shut.on) bad(`a second tap did not close the line: ${JSON.stringify([shut.k, shut.hint, shut.on])}`);
    await p.evaluate(() => document.querySelector("#t263 .dxseg.c .dxbit").click()); await W(150); await tap(p, s, '#t263 .dxticks button[data-v="50"]'); await W(200);
    const moved = await tipNow(); if (moved.k !== "cd" || moved.sum !== "$500 × 50 ÷ 100 = $250 comes off") bad(`with a red piece's line open, a new fault % does not update its sum: "${moved.sum}"`);
    await tap(p, s, '#t263 .dxticks button[data-v="0"]'); await W(200); const gone = await tipNow(); if (gone.k) bad("the line of a piece stays open at 0%, where nothing comes off Collision");
    await tap(p, s, '#t263 .dxticks button[data-v="75"]'); await W(200);
    if (!isPhone(s)) { await p.hover("#t263 .dxseg.d .dxkeep"); await W(250); const h1 = await tipNow(); await p.hover("#t263 .dxfl"); await W(250); const h2 = await tipNow();
      if (h1.k !== "d" || h1.sum !== "$5,000 × 25 ÷ 100 = $1,250" || h2.k) bad(`a mouse over the DCPD part: "${h1.k}" "${h1.sum}", and after it leaves "${h2.k}"`); }
    await tap(p, s, "#t263 .dxhow"); await W(200);
    const how = await p.evaluate(() => { const x = document.querySelector("#t263 .dx"); return { open: !x.querySelector(".dxhowl").hidden && x.querySelector(".dxhow").getAttribute("aria-expanded") === "true", li: [...x.querySelectorAll(".dxhowl li")].map(l => l.textContent), tall: Math.round(x.getBoundingClientRect().height), vh: innerHeight }; });
    if (!how.open || how.li.length !== 3 || how.li[0] !== "In Ontario with another insured car (OAP 1, 6.1), DC-PD pays what the other driver caused; Collision, if bought, your at-fault part." || how.li[1] !== "Each deductible counts only at its own %: DC-PD's × your not-at-fault %, Collision's × your at-fault %." || how.li[2] !== "You pay the deductible pieces yourself, and the at-fault part too if you have no Collision or All Perils (OAP 1, 7.1.2).") bad(`"How it works": ${JSON.stringify(how)}`);
    if (how.li.some(l => /\bshares?\b|proportion/i.test(l) || l.split(/\s+/).length > 22)) bad('"How it works" says share or proportion, or a line is long');
    await tap(p, s, "#t263 .dxhow"); await W(150); if (await p.evaluate(() => !document.querySelector("#t263 .dxhowl").hidden)) bad('a second tap did not close "How it works"');
    // other cards: the card's own % is a stop and the start; five-figure amounts fit; no Collision = you pay that part; a coverage the question leaves out shows no pay and no "You pay"
    const big = await p.evaluate(async () => { const host = document.getElementById("t263"); host.innerHTML = ""; const out = [];
      for (const c of [{ bill: 16000, f: 30, dc: 500, co: 1000 }, { bill: 12000, f: 75, dc: 400, co: "none" }, { bill: 8000, f: 25, dc: 0, co: null }]) { const x = DCPD.el(Object.assign({ auto: false }, c)); host.appendChild(x); await new Promise(r => setTimeout(r, 350));
        const T = sel => x.querySelector(sel).textContent, shown = sel => x.querySelector(sel).getClientRects().length > 0;
        out.push([[...x.querySelectorAll(".dxticks button")].map(b => b.textContent + (b.classList.contains("cur") ? "*" : "")).join(" "), T(".dxrule"), T(".dxpay.c"), T(".dxpay.d"), x.querySelector(".dxyou").hidden ? "-" : T(".dxyou"),
          shown(".dxseg.c .dxtag") ? T(".dxseg.c .dxtag") : "-", shown(".dxseg.d .dxtag") ? T(".dxseg.d .dxtag") : "-", x.querySelector(".dxseg.c").className.replace("dxseg c", "").trim(), x.DX.tipOf("c").sum,
          [...x.querySelectorAll(".dxpay b")].every(b => b.offsetWidth <= b.parentNode.clientWidth) && Math.round(x.getBoundingClientRect().right) <= innerWidth + 1].join(" | ")); x.remove(); }
      host.remove(); return out; });
    const wantBig = ["0 25 30* 50 75 100 | Not your fault → DC-PD. Your fault → Collision. | Collision pays$4,500 | DC-PD pays$10,850 | You pay$650 | −$300 | −$350 |  | $16,000 × 30 ÷ 100 = $4,800 | true",
      "0 25 50 75* 100 | Not your fault → DC-PD. Your fault → Collision. | No Collision: you pay$9,000 | DC-PD pays$2,900 | You pay$9,100 | - | −$100 | nocut none | No Collision here: you pay this $9,000 | true",
      "0 25* 50 75 100 | Not your fault → DC-PD. Your fault → Collision. | Collision, if you bought it$2,000 | DC-PD pays$6,000 | - | - | - | nocut na | $8,000 × 25 ÷ 100 = $2,000 | true"];
    big.forEach((b, k) => { if (b !== wantBig[k]) bad(`card ${k + 1}: ${b}`); });
    // task 283: a card with no deductible to cut off (DC-PD with no deductible, Collision not given) keeps no empty room under the bar and says plainly
    // what the at-fault part is; a card that has red pieces keeps the room; the picture writes DC-PD even when the card is named "DCPD"
    const t283 = await p.evaluate(async () => { const host = document.createElement("div"); host.id = "t283"; document.querySelector("#v-practice").prepend(host); const out = [];
      for (const c of [{ bill: 8000, f: 25, dc: 0, co: null, name: "DCPD" }, { bill: 8000, f: 25, dc: 500, co: null, name: "DCPD" }]) { const x = DCPD.el(Object.assign({ auto: false }, c)); host.appendChild(x); await new Promise(r => setTimeout(r, 350));
        const gap = Math.round(x.querySelector(".dxtip").getBoundingClientRect().top - x.querySelector(".dxbar").getBoundingClientRect().bottom);
        out.push({ gap, c: x.querySelector(".dxpay.c").textContent, d: x.querySelector(".dxpay.d").textContent, you: x.querySelector(".dxyou").hidden, old: /DCPD/.test(x.textContent + x.DX.tipOf("d").name + x.DX.tipOf("dd").name), tall: Math.round(x.getBoundingClientRect().height) }); x.remove(); }
      host.remove(); return out; });
    if (t283[0].gap > 24 || t283[0].c !== "Collision, if you bought it$2,000" || t283[0].d !== "DC-PD pays$6,000" || !t283[0].you) bad(`no Collision given, no deductible: a ${t283[0].gap}px gap under the bar; "${t283[0].c}", "${t283[0].d}"`);
    if (t283[1].gap < 60 || t283[1].tall <= t283[0].tall) bad(`a card with a red piece lost the room for it (${t283[1].gap}px)`);
    if (t283[0].old || t283[1].old) bad('the picture says "DCPD" (the site writes DC-PD)');
    // (4) under an answer in Practice (Mia: $8,000, 50%, $300 and $500): after the explanation, before Next; then the "?" panel holds the same one
    const a = await p.evaluate(() => { const q = MQ.find(q => /^Mia is 50% at fault/.test(q.q)); if (!q) return null; setMode("practice"); deck = [q]; i = 0; answered = false; render(); return q.a; });
    if (a == null) return bad("Mia's question (50% at fault) not found");
    await tap(p, s, `#quiz .opt[data-oi="${a}"]`); await W(500);
    const u = await p.evaluate(() => { const fb = document.querySelector("#quiz .fb"), f = fb.querySelector(":scope > .qpic"), x = f && f.querySelector(".dx"); if (!x) return null;
      const kids = [...fb.children].map(e => e.className.split(" ")[0]), at = k => kids.indexOf(k), T = sel => x.querySelector(sel).textContent;
      return { kind: f.dataset.kind, order: at("explain") < at("qpic") && at("qpic") < at("nextrow"), text: [T(".dxfv"), T(".dxticks .cur"), T(".dxtotal"), T(".dxpay.c"), T(".dxpay.d"), T(".dxyou"), T(".dxrule")].join(" | "),
        extra: !!fb.querySelector(".mrq") || !!fb.querySelector(".qxpl") || fb.querySelectorAll(".dx").length !== 1, wide: document.scrollingElement.scrollWidth > innerWidth + 1, right: Math.round(x.getBoundingClientRect().right) <= innerWidth + 1,
        tall: Math.round(x.getBoundingClientRect().height) <= innerHeight, help: !!document.querySelector("#quiz .qtext .qhelp") }; });
    if (!u) return bad("no one-bar picture under Mia's answer");
    if (u.kind !== "dcpd" || !u.order || u.extra || u.wide || !u.right || !u.tall || !u.help) bad(`under Mia's answer: ${JSON.stringify(u)}`);
    if (u.text !== "50% | 50 | $8,000 damage | Collision pays$3,750 | DC-PD pays$3,850 | You pay$400 | Not your fault → DC-PD. Your fault → Collision.") bad(`Mia's picture reads: ${u.text}`);
    await p.evaluate(() => document.querySelector("#quiz .fb > .qpic .dxseg.c .dxtag").scrollIntoView({ block: "center" })); await W(250); await tap(p, s, "#quiz .fb > .qpic .dxseg.c .dxtag"); await W(200);
    const ut = await p.evaluate(() => { const x = document.querySelector("#quiz .fb > .qpic .dx"); return x.querySelector(".dxtip .dxts").textContent + " | " + !!document.querySelector("#quiz .fb") + " | " + !!document.querySelector(".side.open, .glpanel.open"); });
    if (ut !== "$500 × 50 ÷ 100 = $250 comes off | true | false") bad(`a tap on the red piece under Mia's answer: ${ut}`);
    // task 283: "How it works", opened while its button sits at the very bottom of the screen, comes into view above the answer's bar (stuck to the bottom on a phone)
    const hv = await p.evaluate(async () => { const x = document.querySelector("#quiz .fb > .qpic .dx"), b = x.querySelector(".dxhow"), l = x.querySelector(".dxhowl"), bar = document.querySelector("#quiz .fb .nextrow");
      b.scrollIntoView({ block: "end" }); await new Promise(r => setTimeout(r, 200)); b.click(); await new Promise(r => setTimeout(r, 600));
      const r = l.getBoundingClientRect(), stuck = getComputedStyle(bar).position === "sticky", lim = Math.min(innerHeight, stuck ? bar.getBoundingClientRect().top : innerHeight);
      const mid = document.elementFromPoint(r.left + 30, r.bottom - 6), out = { open: !l.hidden, bottom: Math.round(r.bottom), lim: Math.round(lim), top: Math.round(r.top), onTop: !!mid && l.contains(mid), stuck };
      b.click(); return out; });
    if (!hv.open || hv.bottom > hv.lim + 1 || hv.top < 0 || !hv.onTop) bad(`"How it works" opens out of view or behind the answer's bar: ${JSON.stringify(hv)}`);
    if (isPhone(s) && !hv.stuck) bad("on a phone the answer's bar is not stuck to the bottom, so the check above proves nothing");
    await p.evaluate(() => document.querySelector("#quiz .qtext .qhelp").scrollIntoView({ block: "center" })); await W(200); await tap(p, s, "#quiz .qhelp"); await W(700);
    const h = await p.evaluate(() => { const c = document.querySelector("#quiz .qcard"), e = c.querySelector(".qinl"), x = e && e.querySelector(".dx"), b = x && x.getBoundingClientRect(), k = e && e.getBoundingClientRect();
      return { inPanel: !!x, copies: c.querySelectorAll(".dx").length, inside: !!x && b.left >= k.left - 1 && b.right <= k.right + 1, wide: document.scrollingElement.scrollWidth > innerWidth + 1, you: x ? x.querySelector(".dxyou").textContent : "",
        fits: !!x && [...x.querySelectorAll(".dxpay b")].every(n => n.offsetWidth <= n.parentNode.clientWidth) }; });
    if (!h.inPanel || h.copies !== 1 || !h.inside || h.wide || h.you !== "You pay$400" || !h.fits) bad(`the "?" panel: ${JSON.stringify(h)}`);
    await p.evaluate(() => document.querySelector("#quiz .qinl .qpopx").click()); await W(300);
    if (await p.evaluate(() => !!document.querySelector("#quiz .qinl") || !document.querySelector("#quiz .fb > .qpic .dx"))) bad("Close did not put the picture back under the answer");
    // a mock result: the same picture, with that question's numbers (Nora pays $875 herself, at 75%, under the crash of s. 10 (5))
    const mr = await p.evaluate(() => { const q = MQ.find(q => /^Nora drives car B/.test(q.q)), el = q && missEl(q, (q.a + 1) % 4, false), x = el && el.querySelector('.mbody .qpic[data-kind="dcpd"] .dx');
      return x ? x.querySelector(".dxyou").textContent + " " + x.querySelector(".dxfv").textContent + " " + !!el.querySelector(".mbody .pfdr svg") : ""; });
    if (mr !== "You pay$875 75% true") bad(`Nora's mock result: "${mr}" (she pays $875 at 75%, under the crash of s. 10 (5))`);
    // (5) recipes 1 to 4: the same picture with the card's example numbers; it works out the card's own last line; the other recipes keep theirs
    const rc = await p.evaluate(async () => { const out = { bad: [] };
      for (const n of [1, 2, 3, 4]) { RECIPES.open(n); await new Promise(r => setTimeout(r, 1200)); const r = RECIPES.list.find(x => x.n === n), c = document.querySelector(".mrpanel .mr"), x = c && c.querySelector(".mrpicbox .dx"), tag = "recipe " + n + ": ";
        if (!x || c.querySelector(".mrpic")) { out.bad.push(tag + "no one-bar picture, or the stepped one is still there"); continue; }
        const o = DCPD.calc(r.dx, r.dx.f), asked = { d: o.dPay, c: o.cPay, t: o.tot }[r.dx.ask], last = (r.lines.join(" ").match(/\*\*\$([\d,]+)\*\*/) || [])[1];
        if (!last || asked !== +last.replace(/,/g, "")) out.bad.push(`${tag}the picture works out ${asked}, the card's line says $${last}`);
        if (!r.ex.includes("$" + r.dx.bill.toLocaleString("en-US")) || !r.ex.includes(r.dx.f + "%") || !r.ex.includes("$" + r.dx.dc) || (typeof r.dx.co === "number" ? !r.ex.includes("$" + r.dx.co.toLocaleString("en-US")) : !/no Collision/.test(r.ex))) out.bad.push(tag + "its numbers are not the card's example: " + r.ex);
        const shownPay = { d: x.querySelector(".dxpay.d b").textContent, c: x.querySelector(".dxpay.c b").textContent }[r.dx.ask];
        if (x.dataset.f !== String(r.dx.f) || x.querySelector(".dxtotal").textContent !== "$" + r.dx.bill.toLocaleString("en-US") + " damage" || (shownPay && shownPay !== "$" + last)) out.bad.push(`${tag}it shows ${x.dataset.f}%, ${x.querySelector(".dxtotal").textContent}, ${shownPay}`);
        if (x.classList.contains("go")) out.bad.push(tag + "it moved before a tap");
        if ([".mrplay", ".mrnext", ".mrprev", ".mrcap"].some(q => c.querySelector(q).offsetParent !== null)) out.bad.push(tag + "the stepped picture's Play, Next or caption still shows");
        if (c.querySelectorAll(".mrkrow").length < 3 || c.querySelectorAll(".mrlines li").length < 3) out.bad.push(tag + "the keys or the worked example are gone");
        const st = c.querySelector(".mrstage").getBoundingClientRect(), room = document.querySelector(".mrpbody").clientHeight; if (st.height > room) out.bad.push(`${tag}the picture is ${Math.round(st.height)}px tall, the panel shows ${room}px`);
        if (x.getBoundingClientRect().right > innerWidth + 1 || c.scrollWidth > c.clientWidth + 1) out.bad.push(tag + "it runs off the side"); }
      RECIPES.open(5); await new Promise(r => setTimeout(r, 200)); const c5 = document.querySelector(".mrpanel .mr"); out.five = !!c5.querySelector(".mrpic") && !c5.querySelector(".dx") && c5.querySelector(".mrnext").offsetParent !== null;
      RECIPES.close(); return out; });
    if (rc.bad.length) bad(rc.bad.slice(0, 5).join("; "));
    if (!rc.five) bad("recipe 5 lost its stepped picture or its Next step");
  },

  // task 280: "share" and "proportion" are gone from the mock explanations (outside a quoted answer, which is the option's own text),
  // from the step captions, labels and wrong-answer notes, and from three glossary lines; the words used are the last-look page's
  "No 'share' or 'proportion' in mock explanations, step captions or the glossary's fault, contribution and loss assessment lines": async (p, s, bad) => {
    await go(p, "#practice"); await W(500);
    const r = await p.evaluate(() => { const BAN = /\bshar(e|es|ed|ing)\b|proportion/i, out = { bad: [], n: 0, steps: 0 };
      for (const f of ["exam1", "exam2", "exam3", "exam4", "exam5", "gaps"]) window.RIBO_MOCKS[f].q.forEach((q, i) => { out.n++;
        if (BAN.test(q.e.replace(/“[^”]*”/g, "“”"))) out.bad.push(`${f} Q${i + 1}: its explanation says share or proportion`); });
      Object.entries(window.MATHSTEPS).forEach(([k, v]) => { out.steps++;
        v.steps.forEach(st => { if (BAN.test(st.cap)) out.bad.push(k + ": caption: " + st.cap.slice(0, 50)); (st.parts || []).forEach(x => { if (BAN.test(x.label)) out.bad.push(k + ": label " + x.label); }); });
        Object.values(v.wrongWhy || {}).forEach(t => { if (BAN.test(t)) out.bad.push(k + ": wrong-answer note: " + t.slice(0, 50)); }); });
      ["Fault %", "Contribution", "Loss assessment"].forEach(n => { const e = GLOSSARY.find(n); if (!e || BAN.test(e.meaning)) out.bad.push("glossary: " + n); });
      const has = (f, i, t) => { if (!window.RIBO_MOCKS[f].q[i].e.includes(t)) out.bad.push(`${f} Q${i + 1} lost "${t}"`); };
      has("exam1", 4, "DC-PD pays only the not-at-fault part (OAP 1 s. 6.4.2)"); has("exam1", 3, "the 80% sets the insurance required, not how much of the loss is paid");
      has("exam4", 60, "DC-PD pays her not-at-fault part, less the deductible at that same % (OAP 1 s. 6.4.2)"); has("exam1", 65, "B's part is $500,000 / $2,500,000 = 1/5");
      if (!window.RIBO_MOCKS.exam5.q[60].o.some(o => /far out of proportion to the work/.test(o))) out.bad.push("mock 5 Q61: an option's own words changed");   // options are left as they are
      const el = missEl(window.RIBO_MOCKS.exam1.q[4], null, false); const ex = el.querySelector(".mbody .ex").textContent; out.page = /DC-PD pays only the not-at-fault part/.test(ex) && !BAN.test(ex);   // the explanation itself; the "How to think" steps beside it are another file's text
      return out; });
    if (r.n < 500 || r.steps !== 121) bad(`${r.n} mock questions and ${r.steps} step sets were checked`);
    if (r.bad.length) bad(r.bad.slice(0, 6).join("; "));
    if (!r.page) bad("mock 1 Q5's explanation still says share on the page");
  },

  // task 272: the 40 longest mock explanations were cut to the rule, the sum and one short line per wrong answer;
  // a sum that has a math recipe links to that recipe's picture, under the answer and in a mock's results
  "Mock explanations cut short: rule, sum, one line per wrong answer, and a link to the recipe's picture": async (p, s, bad) => {
    await go(p, "#practice"); await W(500);
    const CUT = [["exam1", 9, 3], ["exam4", 17, 0], ["exam4", 7, 0], ["exam5", 30, 4], ["exam5", 20, 5], ["gaps", 15, 3], ["exam4", 73, 0], ["exam3", 71, 3], ["exam5", 36, 3], ["exam5", 11, 4], ["exam5", 52, 8], ["exam5", 0, 6], ["exam5", 106, 0], ["exam4", 3, 0], ["exam4", 110, 0], ["exam1", 35, 0], ["exam5", 19, 4], ["exam4", 114, 0], ["exam5", 61, 0], ["exam5", 78, 0], ["exam4", 12, 0], ["exam5", 57, 0], ["exam3", 29, 0], ["exam1", 11, 0], ["exam1", 25, 4], ["exam5", 60, 0], ["exam3", 13, 0], ["exam3", 4, 0], ["exam4", 49, 4], ["exam3", 15, 4], ["exam5", 45, 0], ["exam1", 28, 0], ["exam2", 27, 0], ["exam3", 89, 2], ["exam4", 4, 0], ["exam5", 29, 0], ["exam1", 47, 0], ["exam2", 25, 0], ["exam4", 74, 0], ["exam5", 10, 18]];   // file, place in the file (from 0), math recipe (0 = none)
    const CUT2 = [["exam2", 33, 0], ["exam3", 90, 0], ["exam5", 108, 0], ["exam5", 14, 0], ["exam5", 51, 0], ["exam2", 15, 0], ["exam2", 23, 0], ["exam3", 18, 0], ["exam3", 81, 0], ["exam4", 100, 14], ["exam5", 49, 0], ["exam4", 65, 0], ["exam5", 25, 0], ["exam5", 33, 0], ["exam5", 4, 0], ["exam1", 38, 0], ["exam3", 10, 0], ["exam3", 5, 0], ["exam5", 112, 0], ["exam5", 93, 0], ["exam3", 31, 0], ["exam3", 78, 0], ["exam5", 101, 0], ["exam5", 2, 0], ["exam5", 89, 24], ["exam1", 10, 0], ["exam3", 43, 0], ["exam3", 83, 0], ["exam4", 15, 0], ["exam4", 21, 0], ["exam5", 7, 0], ["exam2", 16, 0], ["exam3", 36, 0], ["exam3", 38, 0], ["exam3", 65, 0], ["exam3", 68, 0], ["exam4", 37, 0], ["exam4", 57, 0], ["exam4", 8, 0], ["exam5", 68, 0]];   // task 285: the next 40, cut the same way
    const CUT3 = [["gaps", 13, 0], ["exam3", 20, 0], ["exam3", 55, 0], ["exam3", 66, 0], ["exam4", 18, 0], ["exam4", 78, 0], ["exam5", 64, 0], ["exam5", 79, 0], ["exam1", 17, 0], ["exam2", 30, 0], ["exam3", 25, 0], ["exam3", 40, 0], ["exam3", 49, 0], ["exam3", 52, 0], ["exam3", 98, 0], ["exam4", 66, 0], ["exam4", 84, 0], ["exam5", 24, 0], ["exam5", 97, 0], ["exam1", 92, 0], ["exam2", 90, 0], ["exam3", 104, 0], ["exam3", 34, 0], ["exam3", 99, 0], ["exam4", 42, 0], ["exam5", 73, 0], ["exam2", 105, 13], ["exam2", 50, 0], ["exam3", 23, 0], ["exam3", 30, 0], ["exam3", 32, 0], ["exam5", 17, 0], ["exam5", 50, 0], ["exam5", 54, 0], ["exam5", 59, 0], ["exam5", 80, 0], ["exam1", 16, 0], ["exam1", 41, 0], ["exam1", 93, 0], ["exam2", 106, 0]];   // task 287: the third 40
    const r = await p.evaluate(([CUT, CUT2, CUT3]) => { const out = { bad: [], links: 0, dx: 0 }, words = t => t.trim().split(/\s+/).length;
      CUT.concat(CUT2, CUT3).forEach(([f, i, mr]) => { const q = window.RIBO_MOCKS[f].q[i], id = f + " Q" + (i + 1), w = whyNot(q);
        if (!w || w.items.length !== 3 || w.items.some(it => it.ois.length !== 1)) out.bad.push(id + ": not one line per wrong answer");
        if (/\bshares?\b|proportion/i.test(q.e)) out.bad.push(id + ": says share or proportion");
        if (words(q.e) > 115) out.bad.push(id + ": " + words(q.e) + " words");
        if ((q.mr || 0) !== mr) out.bad.push(id + ": recipe " + q.mr + ", not " + mr);
        const el = missEl(q, null, false), a = el.querySelector(".mbody .mrq a");
        if (DCPD.ofQ(q)) { out.dx++; if (a) out.bad.push(id + ": a recipe link beside the one-bar DC-PD picture"); if (el.querySelectorAll('.mbody .qpic[data-kind="dcpd"] .dx').length !== 1) out.bad.push(id + ": no one-bar DC-PD picture in the mock result"); }   // task 263
        else if (mr) { out.links++; const rec = RECIPES.list.find(x => x.n === mr); if (!a || +a.dataset.recipe !== mr || !rec || !a.textContent.includes(rec.t)) out.bad.push(id + ": no link to recipe " + mr + " in the mock result"); }
        else if (a) out.bad.push(id + ": a recipe link with no recipe");
        if (el.querySelectorAll(".mbody .wnl li").length !== 3) out.bad.push(id + ": the mock result does not list three wrong answers"); });
      out.all = new Set(MQ.filter(q => q.mr)).size; out.words = CUT.reduce((n, [f, i]) => n + words(window.RIBO_MOCKS[f].q[i].e), 0); out.words2 = CUT2.reduce((n, [f, i]) => n + words(window.RIBO_MOCKS[f].q[i].e), 0);
      out.words3 = CUT3.reduce((n, [f, i]) => n + words(window.RIBO_MOCKS[f].q[i].e), 0);
      out.law = [window.RIBO_MOCKS.exam3.q[68].e.includes("unless the insurance is replaced or the Manager is satisfied first (Reg. 991 s. 20 (3); s. 20 (4))"), window.RIBO_MOCKS.exam3.q[36].e.includes("(OAP 1 s. 6.7.3; s. 7.8)")];
      out.n = new Set(CUT.concat(CUT2, CUT3).map(x => x[0] + x[1])).size; return out; }, [CUT, CUT2, CUT3]);
    if (r.bad.length) bad(r.bad.slice(0, 8).join("; "));
    if (!r.law[0] || !r.law[1]) bad(`two law lines are not whole: mock 3 Q69 ${r.law[0] ? "ok" : "lost 'or the Manager is satisfied first' (Reg. 991 s. 20 (4))"}, mock 3 Q37 ${r.law[1] ? "ok" : "does not cite s. 7.8 for the Section 7 appraisal"}`);
    if (r.links !== 7 || r.dx !== 14 || r.all !== 18 || r.n !== 120) bad(`${r.links} cut explanations link a recipe, ${r.dx} show the one-bar DC-PD picture and ${r.all} mock questions carry a recipe, not 7, 14 and 18; ${r.n} of 120 listed once`);
    if (r.words > 3415) bad(`the 40 explanations are ${r.words} words together (5,369 before the cut; 3,335 after it, then task 310 added a condition to six of them)`);
    if (r.words2 > 3604) bad(`the next 40 explanations are ${r.words2} words together (4,707 before the cut)`);
    if (r.words3 > 3484) bad(`the third 40 explanations are ${r.words3} words together (4,490 before the cut)`);
    // under an answer in Practice: the rule and the sum, three lines, and the link before "Next question"; a tap opens that recipe's picture
    const a = await p.evaluate(() => { const q = window.RIBO_MOCKS.exam5.q[52]; setMode("practice"); deck = [q]; i = 0; answered = false; render(); return q.a; });
    await tap(p, s, `#quiz .opt[data-oi="${a}"]`); await W(400);
    const v = await p.evaluate(() => { const fb = document.querySelector("#quiz .fb"), l = fb.querySelector(".mrq a"), nr = fb.querySelector(".nextrow");
      return { link: l ? l.textContent : "", h: l ? Math.round(l.getBoundingClientRect().height) : 0, lines: fb.querySelectorAll(".wnl li").length, main: (fb.querySelector(".explain span") || {}).textContent || "",
        before: !!l && !!nr && !!(l.compareDocumentPosition(nr) & Node.DOCUMENT_POSITION_FOLLOWING), wide: document.scrollingElement.scrollWidth > innerWidth + 1 }; });
    if (!/An identified uninsured driver damages your car/.test(v.link) || v.h < 44 || !v.before || v.wide) bad(`the recipe link under the answer: ${JSON.stringify(v)}`);
    if (v.lines !== 3 || !/\$5,300 − \$300 = \$5,000/.test(v.main) || /Why not/.test(v.main)) bad(`under the answer: ${v.lines} lines for the wrong answers, main part "${v.main.slice(0, 90)}"`);
    await p.evaluate(() => document.querySelector("#quiz .fb .mrq a").scrollIntoView({ block: "center" })); await W(150);
    await tap(p, s, "#quiz .fb .mrq a"); await W(700);
    const o = await p.evaluate(() => { const c = document.querySelector(".mrpanel:not([hidden]) .mr"); return { open: RECIPES.isOpen(), n: c ? c.dataset.n : "" }; });
    if (!o.open || o.n !== "8") bad(`the link opened ${JSON.stringify(o)}, not recipe 8`);
    await p.evaluate(() => RECIPES.close());
  },

  "Math recipes: picture, keys and worked example for all 32, beside the calculator, in Cards and on #last": async (p, s, bad) => {
    await go(p, "#practice"); await W(600);
    const d = await p.evaluate(async () => { const R = window.RECIPES; if (!R || !R.list || !window.CALC || !CALC.press) return null;
      const doc = new DOMParser().parseFromString(await (await fetch("last-look.html")).text(), "text/html");
      const tx = el => { if (!el) return ""; const c = el.cloneNode(true); c.querySelectorAll("br").forEach(b => b.replaceWith("\n")); return c.textContent.trim(); };
      // every word is the card's own: last-look.html no longer says "share", so no line is exempt
      const OWN = new Set(), diff = [];
      const same = (key, mine, theirs) => { if (!OWN.has(key) && mine !== theirs) diff.push(`${key}: "${String(mine).slice(0, 70)}" is not the card's "${String(theirs).slice(0, 70)}"`); };
      R.list.forEach(r => { const sec = doc.getElementById("rcp-" + r.n); if (!sec) { diff.push(r.n + ": no such card"); return; }
        const ols = [...sec.querySelectorAll("ol.rsteps")].map(o => [...o.children].map(tx)), part = c => tx(sec.querySelector(c)).replace(/^(Use when|Trap|Source):\s*/, "");
        same(r.n + ".title", r.n + ". " + r.t, tx(sec.querySelector("h3"))); same(r.n + ".use", r.use, part(".ruse")); same(r.n + ".trap", r.trap, part(".rtrap")); same(r.n + ".src", r.src, part(".rsource"));
        same(r.n + ".example", ("Example (" + r.exl + "): " + r.ex).trim(), tx(sec.querySelector(".rex")));
        if (ols.length < 2 || ols[0].length !== r.steps.length || ols[1].length !== r.lines.length) { diff.push(r.n + ": not the card's steps"); return; }
        r.steps.forEach((x, k) => same(r.n + ".steps." + k, x, ols[0][k])); r.lines.forEach((x, k) => same(r.n + ".lines." + k, x.replace(/\*\*/g, ""), ols[1][k])); });
      const wrong = []; let n = 0;   // every row of keys, through the calculator's own arithmetic
      R.list.forEach(r => r.steps.forEach((x, k) => R.sums(r.lines[k] || (r.more && r.more[k]) || "").forEach(q => { if (!q.keys) return; n++;
        const v = CALC.calc(q.keys.slice(0, -1).join("")), want = parseFloat(q.res.replace(/[$,%]/g, "")); if (v !== want) wrong.push(`${r.n}: ${q.txt} (the calculator says ${v})`); })));
      const words = JSON.stringify(R.list) + JSON.stringify(window.MATHCARDS || []);
      return { n: R.list.length, check: R.check(), diff, sums: n, wrong, banned: (words.match(/[^"]{0,30}(?:\bshare|proportion)[^"]{0,20}/gi) || []).slice(0, 3),
        noPic: R.list.filter(r => !r.pic || r.pic.st.length !== r.steps.length || r.pic.st.some(x => !x.c)).map(r => r.n), deck: (window.MATHCARDS || []).length }; });
    if (!d) return bad("recipes.js or the calculator's press() did not load");
    if (d.n !== 32 || d.deck !== 32) bad(`${d.n} recipes, ${d.deck} cards (32 each)`);
    if (d.check.length) bad(`sums or pictures that don't add up: ${d.check.slice(0, 4).join("; ")}`);
    // task 294: six cards keep the condition a fact-check found missing (OAP 1 s. 5.5; SABS s. 7 (1); and the formula sheet's own words)
    const lostC = await p.evaluate(HOLD => { const t = JSON.stringify(RECIPES.list); return HOLD.filter(x => !t.includes(x)); }, ["the car comes first on this part", "injuries come first on this part", "Here the 95/5 priority decides (OAP 1 s. 5.5)", "gross weekly income × 70 ÷ 100. Any other income replacement assistance", "step 3 × loss, never more than the limit", "replacement cost basis, and it is actually replaced", "(usually no deductible on D)", "splits its deductible equally among the units"]);
    if (lostC.length) bad(`a recipe lost a condition: ${lostC.join("; ")}`);
    if (d.diff.length) bad(`not the checked card's words: ${d.diff.slice(0, 3).join("; ")}`);
    if (d.sums < 80) bad(`only ${d.sums} rows of keys`);
    if (d.wrong.length) bad(`keys that give another result: ${d.wrong.slice(0, 3).join("; ")}`);
    if (d.banned.length) bad(`"share" or "proportion": ${d.banned.join(" | ")}`);
    if (d.noPic.length) bad(`no picture step for each calculator step: recipes ${d.noPic.join(", ")}`);
    // the panel opens from the calculator's Recipes button and sits clear of the calculator
    await p.evaluate(() => { document.querySelectorAll("#quiz .calcbtn").forEach(b => { if (CALC.isOpen()) b.click(); }); CALC.openFor(document.querySelector("#quiz .qcard") || document.querySelector("#v-practice")); }); await W(300);
    const rb = await p.evaluate(() => { const b = document.querySelector(".calc .crec"); return b && !b.hidden ? Math.round(b.getBoundingClientRect().height) : 0; });
    if (rb < 36) return bad(`the Recipes button on the calculator is ${rb}px tall`);
    await tap(p, s, ".calc .crec"); await W(400);
    const v = await p.evaluate(() => { const P = document.querySelector(".mrpanel"), c = document.querySelector(".calc").getBoundingClientRect(), r = P ? P.getBoundingClientRect() : null;
      return { open: !!P && !P.hidden && RECIPES.isOpen(), n: P ? P.querySelectorAll(".mrl").length : 0, groups: P ? P.querySelectorAll(".mrg").length : 0,
        low: P ? [...P.querySelectorAll(".mrl, .mrphead button:not([hidden]), input")].filter(b => b.getBoundingClientRect().height < 43.5).length : -1,
        over: r ? !(r.right <= c.left + 1 || r.left >= c.right - 1 || r.bottom <= c.top + 1 || r.top >= c.bottom - 1) : true,
        inView: r ? r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1 : false, calc: CALC.isOpen(), read: P ? !P.closest("[data-noread]") : true }; });
    if (!v.open || v.n !== 32 || v.groups !== 9) return bad(`the panel after a tap on Recipes: ${JSON.stringify(v)}`);
    if (v.low) bad(`${v.low} things to tap in the panel are under 44px`);
    if (v.over || !v.inView || !v.calc) bad(`the panel covers the calculator, is off the screen, or closed it: ${JSON.stringify(v)}`);
    if (v.read) bad("the panel would be read aloud");
    // on a computer the open panel pushes the page aside: nothing covers the question column, at this width and at 1280
    const hitJs = "(a, b) => !(a.right <= b.left + 1 || a.left >= b.right - 1 || a.bottom <= b.top + 1 || a.top >= b.bottom - 1)";
    if (!isPhone(s)) { const size = p.viewportSize();
      for (const w of [size.width, 1280]) { await p.setViewportSize({ width: w, height: w === 1280 ? 800 : size.height }); await W(500);
        const g = await p.evaluate(hitJs => { const hit = eval(hitJs), r = e => e.getBoundingClientRect(), P = r(document.querySelector(".mrpanel")), q = r(document.querySelector("#quiz .qcard") || document.querySelector("#v-practice")), c = r(document.querySelector(".calc")), wr = r(document.querySelector(".wrap"));
          return { panelOnPage: hit(P, wr), calcOnQuestion: hit(c, q), calcOnPanel: hit(c, P), width: Math.round(q.width), wide: document.scrollingElement.scrollWidth > innerWidth + 1, docked: document.body.classList.contains("calcdock"), calc: CALC.isOpen() }; }, hitJs);
        if (g.panelOnPage || g.calcOnQuestion || g.calcOnPanel || g.wide || g.docked || !g.calc || g.width < 480) bad(`at ${w}px wide with the Recipes panel open: ${JSON.stringify(g)}`); }
      await p.setViewportSize(size); await W(400); }
    const find = async w => { await p.evaluate(w => { const i = document.querySelector(".mrpanel input"); i.value = w; i.dispatchEvent(new Event("input", { bubbles: true })); }, w); await W(200); return p.$$eval(".mrpanel .mrl", b => b.map(x => x.dataset.n).join(",")); };
    const f1 = await find("trailer"); if (f1 !== "7") bad(`"trailer" finds recipes "${f1}", not 7`);
    await find("");
    await p.evaluate(() => document.querySelector('.mrpanel .mrl[data-n="7"]').scrollIntoView({ block: "center" })); await W(150); await tap(p, s, '.mrpanel .mrl[data-n="7"]'); await W(400);
    const cs = () => p.evaluate(() => { const c = document.querySelector(".mrpanel .mr"); if (!c) return null; const g = sel => [...c.querySelectorAll(sel)];
      return { cap: c.querySelector(".mrcap").textContent, pos: c.dataset.step, on: g("ol li.on").map(li => li.dataset.k).join(","), green: g('.mrpic .pc[data-s="g"]').length, orange: g('.mrpic .pc[data-s="O"]').length, drop: g('.mrpic .pc[data-s="O"]').map(e => getComputedStyle(e).transform)[0] || "",
        coins: g('.mrpic .cn[data-s="O"]').length, cut: (() => { const x = c.querySelector('.sl[data-s="o"]'); return x ? getComputedStyle(x.querySelector(".cut")).transform + " " + x.querySelector("text").textContent : ""; })(), dim: g(".mrrow.dim").length, val: g(".mrval").map(b => b.textContent).join("|"), play: c.querySelector(".mrplay").textContent, forms: g(".mrh").map(h => h.textContent).join(" / "),
        keys: g(".mrkrow").length, lines: g(".mrlines li").length, text: c.textContent, low: g("button").filter(b => b.getBoundingClientRect().height < 43.5).length,
        wide: c.scrollWidth > c.clientWidth + 1 || document.scrollingElement.scrollWidth > innerWidth + 1, res: document.querySelector(".calc .cres").textContent }; });
    let c = await cs();
    if (!c) return bad("a tap on recipe 7 did not open it");
    if (c.forms !== "1. The picture / 2. The calculator, key by key / 3. A worked example") bad(`the three forms: ${c.forms}`);
    if (c.keys !== 3 || c.lines !== 3 || !/Mock exam 4, Q26/.test(c.text) || !/Trap:/.test(c.text) || !/OAP 1 s\. 2\.4\.1/.test(c.text)) bad(`recipe 7: ${c.keys} rows of keys, ${c.lines} example lines`);
    if (/\bshare|proportion/i.test(c.text)) bad("recipe 7 says share or proportion");
    if (c.low) bad(`${c.low} buttons in the recipe are under 44px`);
    if (c.wide) bad("the recipe scrolls sideways");
    await W(3200); c = await cs();
    if (c.pos !== "0" || c.on || c.green || c.dim) bad(`the picture moved before a tap: ${JSON.stringify({ pos: c.pos, on: c.on, green: c.green })}`);
    const next = async () => { await p.evaluate(() => document.querySelector(".mrpanel .mrnext").scrollIntoView({ block: "center" })); await W(120); await tap(p, s, ".mrpanel .mrnext"); await W(900); };
    await next(); await next(); c = await cs();
    if (c.pos !== "2" || c.on !== "1,1" || c.green !== 2 || c.orange !== 0 || !/^Step 2 of 3\s*900 − 500 = 400/.test(c.cap) || !/\$3,700\|\$400/.test(c.val)) bad(`step 2 of recipe 7: ${JSON.stringify({ pos: c.pos, on: c.on, green: c.green, orange: c.orange, val: c.val })}`);
    if (!c.dim) bad("the rows step 2 doesn't use are not dimmed");
    if (!/^matrix\(1, 0, 0, 1, 0, 14\) −\$500$/.test(c.cut)) bad(`"4,200 − 500": the deductible is not cut out of the SUV's bar (it has not dropped): "${c.cut}"`);
    // one tap on Play runs the whole picture, from the start, on one screen; what is subtracted is cut off; the words stay few
    await p.evaluate(() => { const c = document.querySelector(".mrpanel .mr"); c._go(0); c.querySelector(".mrplay").scrollIntoView({ block: "center" }); }); await W(200); await tap(p, s, ".mrpanel .mrplay"); await W(1200);
    const one = await p.evaluate(() => { const c = document.querySelector(".mrpanel .mr"), b = c.querySelector(".mrstage").getBoundingClientRect(), v = document.querySelector(".mrpbody").getBoundingClientRect(); return { top: Math.round(b.top - v.top), under: Math.round(v.bottom - b.bottom) }; });
    if (one.top < -1 || one.under < -1) bad(`while it plays, the picture with its sum and buttons is not all on screen: ${JSON.stringify(one)}`);
    await settle(p, 7000, () => { const c = document.querySelector(".mrpanel .mr"), x = c && c.querySelector('.sl[data-s="o"] .cut');   // the play has run to its end
      return !!c && c.dataset.step === "3" && /Again/.test(c.querySelector(".mrplay").textContent) && !!x && getComputedStyle(x).transform === "matrix(1, 0, 0, 1, 0, 14)"; }); c = await cs();
    if (c.pos !== "3" || c.coins !== 2 || !/\$3,700\|\$400\|\|\$4,100/.test(c.val) || !/Again/.test(c.play)) bad(`after one tap on Play: ${JSON.stringify({ pos: c.pos, coins: c.coins, val: c.val, play: c.play })}`);
    if (!/^matrix\(1, 0, 0, 1, 0, 14\) −\$500$/.test(c.cut)) bad(`the $500 is not cut out of the green bar and dropped: "${c.cut}"`);
    const fit = await p.evaluate(() => { let tall = 0, worst = 0, words = 0, long = ""; const room = document.querySelector(".mrpbody").clientHeight; RECIPES.list.forEach(r => { RECIPES.open(r.n); const c = document.querySelector(".mrpanel .mr");
        for (let k = 1; k <= r.pic.st.length; k++) { c._go(k); const h = Math.round(c.querySelector(".mrstage").getBoundingClientRect().height); if (h > tall) { tall = h; worst = r.n; }
          const t = c.querySelector(".mrlb").textContent; if (t.split(/\s+/).length > words) { words = t.split(/\s+/).length; long = t; } } }); RECIPES.open(7); return { tall, worst, words, long, room }; });
    if (fit.tall > fit.room) bad(`the picture of recipe ${fit.worst} with its sum and buttons is ${fit.tall}px tall: more than the ${fit.room}px on screen`);
    if (fit.words > 9) bad(`${fit.words} words under a picture: "${fit.long}"`);
    // a row of keys: the calculator presses them one by one
    await p.evaluate(() => document.querySelectorAll(".mrpanel .mrkrow")[1].scrollIntoView({ block: "center" })); await W(150); await tap(p, s, '.mrpanel .mrkrow[data-k="1"]'); await W(3600); c = await cs();
    if (c.res !== "400" || c.pos !== "2") bad(`a tap on the keys 900 − 500 = left the calculator at "${c.res}" and the picture at "${c.pos}"`);
    if (await p.evaluate(() => { const a = document.querySelector(".mrpanel").getBoundingClientRect(), b = document.querySelector(".calc").getBoundingClientRect(); return document.body.classList.contains("calcdock") && a.bottom > b.top + 1; })) bad("after a tap on a row of keys the panel still covers the docked calculator");
    await tap(p, s, ".mrpanel .mrback"); await W(300);
    if ((await p.$$eval(".mrpanel .mrl", b => b.length)) !== 32) bad("All recipes did not bring the list back");
    await tap(p, s, ".mrpanel .mrx"); await W(300);
    if (await p.evaluate(() => RECIPES.isOpen() || !CALC.isOpen())) bad("the × did not close the panel, or closed the calculator opened for the question");
    if (await p.evaluate(() => document.body.classList.contains("mrpush") || parseFloat(getComputedStyle(document.body).paddingRight) > 0)) bad("the page stays pushed aside after the panel is closed");
    // Cards: the deck, and the link from a turned card to its picture
    await go(p, "#cards"); await W(400);
    const dk = await p.evaluate(() => { const b = [...document.querySelectorAll("#deckChips .chip")].find(b => /^Math recipes \(\d+ of 32 known\)/.test(b.textContent)); if (!b) return null; b.click(); return { front: document.getElementById("ffront").textContent }; });
    if (!dk || !/^Math: .+ Which calculator steps\?$/.test(dk.front)) bad(`the Math recipes deck: ${JSON.stringify(dk)}`);
    else { await tap(p, s, "#fcard"); await W(600);
      const bk = await p.evaluate(() => { const a = document.querySelector("#fsee:not([hidden]) a[data-recipe]"); return { back: document.getElementById("fback").textContent, link: a ? a.textContent : "", n: a ? a.dataset.recipe : "", h: a ? Math.round(a.getBoundingClientRect().height) : 0 }; });
      if (!/^1\. .+ Example \(.+\): /.test(bk.back)) bad(`the back of a math card: ${bk.back.slice(0, 80)}`);
      if (!/picture/.test(bk.link)) bad("a turned math card has no link to its picture");
      else { await tap(p, s, "#fsee a[data-recipe]"); await W(500);
        const o = await p.evaluate(() => { const c = document.querySelector(".mrpanel:not([hidden]) .mr"); return c ? c.dataset.n : ""; });
        if (!o || o !== bk.n) bad(`the card's link opened recipe "${o}", not ${bk.n}`);
        if (!isPhone(s)) {   // a row of keys opens the calculator from the panel: it stands left of the page, not on the card
          await p.evaluate(() => document.querySelector(".mrpanel .mrkrow").scrollIntoView({ block: "center" })); await W(150); await tap(p, s, ".mrpanel .mrkrow"); await W(900);
          const k = await p.evaluate(hitJs => { const hit = eval(hitJs), r = e => e.getBoundingClientRect(), c = r(document.querySelector(".calc")); return { open: CALC.isOpen(), onCard: hit(c, r(document.getElementById("fcard"))), onPanel: hit(c, r(document.querySelector(".mrpanel"))), panelOnCard: hit(r(document.querySelector(".mrpanel")), r(document.getElementById("fcard"))) }; }, hitJs);
          if (!k.open || k.onCard || k.onPanel || k.panelOnCard) bad(`Cards, a row of keys in the panel: ${JSON.stringify(k)}`); }
        await p.evaluate(() => RECIPES.close()); }
      const other = await p.evaluate(() => { [...document.querySelectorAll("#deckChips .chip")].find(b => /^Numbers/.test(b.textContent)).click(); document.getElementById("fcard").click(); return !!document.querySelector("#fsee:not([hidden]) a[data-recipe]"); });
      if (other) bad("a Numbers card shows the recipe link"); }
    // #last: every recipe card has the button; it opens the picture in place and leaves the card's own "more" alone
    await go(p, "#last"); await settle(p, 3000, () => !!document.querySelector("#v-last .nbody .nrow"));
    const L = await p.evaluate(() => { const bs = [...document.querySelectorAll("#v-last section.rcp .mrgo button")]; return { n: bs.length, low: bs.filter(b => b.getBoundingClientRect().height < 43.5).length, read: bs.filter(b => !b.closest("[data-noread]")).length }; });
    if (L.n !== 32 || L.low || L.read) return bad(`the buttons on #last: ${JSON.stringify(L)}`);
    const lt = async sel => { await p.evaluate(sel => document.querySelector(sel).scrollIntoView({ block: "center" }), sel); await W(200); await tap(p, s, sel); await W(700); };
    await lt("#rcp-18 .mrgo button");
    const ws = () => p.evaluate(() => { const c = document.querySelector("#rcp-18 .mr"); return { rows: c ? c.querySelectorAll(".mrrow").length : 0, more: document.querySelectorAll("#v-last .nmore").length, exp: document.querySelector("#rcp-18").getAttribute("aria-expanded"),
      wide: document.scrollingElement.scrollWidth > innerWidth + 1, val: c ? [...c.querySelectorAll(".mrval")].map(b => b.textContent).join("|") : "", third: c ? c.querySelectorAll(".mrlines").length : 0 }; });
    let w = await ws();
    if (w.rows !== 4 || w.third) bad(`the picture on the co-insurance card: ${JSON.stringify(w)}`);
    if (w.wide) bad("#last scrolls sideways with a picture open");
    for (let k = 0; k < 4; k++) await lt("#rcp-18 .mr .mrnext");
    await lt("#rcp-18 .mr .mrcap"); w = await ws();
    if (!/paid \$60,000/.test(w.val)) bad(`step 4 of the co-insurance picture: ${w.val}`);
    if (w.more || w.exp === "true") bad("a tap inside the picture opened the card's own 'more'");
    await lt("#rcp-18 .mrgo button"); w = await ws();
    if (w.rows) bad("the button did not hide the picture again");
  },

  "Calculator on 'Your turn': the button opens the same calculator, by touch too": async (p, s, bad) => {
    await go(p, "#practice");
    const info = await p.evaluate(async () => { const Wt = ms => new Promise(r => setTimeout(r, ms)), ds = [...document.querySelectorAll("#xplList details")];
      ds.forEach(d => { d.open = true; }); await Wt(1200);
      const zs = [...document.querySelectorAll("#xplList .xquiz")], opts = z => [...z.querySelectorAll(".opts .opt")].map(o => o.lastChild.textContent);
      const wrong = zs.filter(z => CALC.wantsCalc(z.querySelector(".xq").textContent, opts(z)) !== !!z.querySelector(".calcbtn")).length, m = zs.filter(z => z.querySelector(".calcbtn"));
      const z = m[0]; ds.forEach(d => { if (!z || !d.contains(z)) d.open = false; }); await Wt(300);
      if (z) { z.id = "t242z"; z.querySelector(".calcbtn").scrollIntoView({ block: "center" }); }
      return { n: zs.length, m: m.length, wrong, auto: CALC.isOpen(), h: z ? Math.round(z.querySelector(".calcbtn").getBoundingClientRect().height) : 0, q: z ? z.querySelector(".xq").textContent : "" }; });
    if (!info.m) return bad(`none of the ${info.n} "Your turn" questions has a Calculator button`);
    if (info.wrong) bad(`${info.wrong} "Your turn" questions have the button without amounts to work out, or lack it with them`);
    if (info.h < 43.5) bad(`the Calculator button on "Your turn" is ${info.h}px tall`);
    const st = () => p.evaluate(() => { const b = document.querySelector(".calc"), r = b.getBoundingClientRect(), z = document.getElementById("t242z");
      return { open: CALC.isOpen(), seen: !b.hidden && r.width > 0 && r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, res: b.querySelector(".cres").textContent,
        pressed: z.querySelector(".calcbtn").getAttribute("aria-pressed"), picked: z.querySelectorAll(".opt.right, .opt.wrong").length }; });
    await p.evaluate(() => { [...document.querySelectorAll("#quiz .calcbtn")].forEach(b => { if (CALC.isOpen()) b.click(); }); });   // a computer may have opened it for the Practice question above
    await tap(p, s, "#t242z .calcbtn"); await W(300);
    let a = await st();
    if (!a.open || !a.seen) return bad(`a tap on the "Your turn" Calculator button did not show the calculator (${JSON.stringify(a)})`);
    if (a.pressed !== "true") bad("the button isn't marked as pressed while the calculator is open");
    for (const k of ["5", "0", "0", "0", "×", "2", "5", "÷", "1", "0", "0", "="]) await tap(p, s, `.calc [data-k="${k}"]`);
    await W(150); a = await st();
    if (a.res !== "1,250") bad(`5000 × 25 ÷ 100 = shows "${a.res}"`);
    if (a.picked) bad("using the calculator picked an answer");
    // brackets: by touch, and from the keyboard on a computer
    for (const k of ["C", "(", "5", "0", "0", "0", "−", "5", "0", "0", ")", "×", "2", "5", "÷", "1", "0", "0", "="]) await tap(p, s, `.calc [data-k="${k}"]`);
    await W(150); a = await st();
    if (a.res !== "1,125") bad(`(5000 − 500) × 25 ÷ 100 = shows "${a.res}"`);
    if (!isPhone(s)) { await p.click(".calc .cres"); await p.keyboard.press("c"); await p.keyboard.type("2*(3+4)*(1-5)"); await p.keyboard.press("Enter"); await W(150); a = await st();
      if (a.res !== "-56" && a.res !== "−56") bad(`typed 2*(3+4)*(1-5) Enter, the calculator shows "${a.res}"`); }
    const kh = await p.evaluate(() => [...document.querySelectorAll('.calc [data-k="("], .calc [data-k=")"]')].map(b => Math.round(b.getBoundingClientRect().height)));
    if (kh.length !== 2 || kh.some(h => h < 36)) bad(`bracket keys: ${JSON.stringify(kh)}`);
    await tap(p, s, "#t242z .calcbtn"); await W(250); a = await st();
    if (a.open) bad("a second tap on the button did not close the calculator");
    await tap(p, s, "#t242z .calcbtn"); await W(250);
    await p.evaluate(() => { document.getElementById("t242z").closest("details").open = false; }); await W(400);
    if (await p.evaluate(() => CALC.isOpen())) bad("the calculator stayed open after its explainer was folded");
    // Practice: a question whose amounts are inside the options (the DC-PD and Collision split) has the button too
    const pr = await p.evaluate(async () => { const q = Q.find(q => !CALC.needsMath(q.q, q.o) && CALC.wantsCalc(q.q, q.o)); if (!q) return null;
      setMode("practice"); deck = [q]; i = 0; right = 0; render(); await new Promise(r => setTimeout(r, 300)); return { q: q.q.slice(0, 60), btn: !!document.querySelector("#quiz .qcard .calcbtn") }; });
    if (!pr) bad("no Practice question with its amounts inside the options was found");
    else if (!pr.btn) bad(`no Calculator button on "${pr.q}…"`);
  },

  // task 532: with the bar on a computer, the Tab key could stop on a link behind it; and a section's box, opened by the key, was shut again by the page's own
  // scroll to that link
  "Practice: the Tab key never stops behind the Next bar, and a section's box stays open (task 532)": async (p, s, bad) => {
    if (isPhone(s)) return; await go(p, "#practice"); let n = 0, cites = 0;
    for (const re of ["RIB Act,? s\\. ?8 \\(3\\)", "Reg\\. 991", "SABS,? s\\."]) {
      await p.evaluate(re => { const q = Q.find(q => new RegExp(re).test(q.e) && q.e.length > 250); topic = "all"; deck = [q, Q[1]]; i = 0; answered = false; render(); document.querySelector(`#quiz .opt[data-oi="${q.a}"]`).click(); scrollTo(0, 0); const o = document.querySelector("#quiz .fb .explain"); o.tabIndex = -1; o.focus({ preventScroll: true }); }, re); await W(700);
      for (let k = 0; k < 40; k++) { await p.keyboard.press("Tab"); await W(250);
        const r = await p.evaluate(() => { const e = document.activeElement, f = document.querySelector("#quiz .fb"), bar = f && f.querySelector(".nextrow"); if (!f || !f.contains(e) || bar.contains(e)) return null; const b = e.getBoundingClientRect(), c = bar.getBoundingClientRect(); return { cov: Math.round(b.bottom - c.top), t: (e.textContent || e.getAttribute("aria-label") || "").trim().slice(0, 30), cite: e.matches("a.cite"), box: !!document.querySelector(".citepop:not([hidden])") }; });
        if (!r) break; n++; if (r.cov > 1) bad(`"${r.t}" stops ${r.cov}px behind the bar`); if (r.cite) { cites++; if (!r.box) bad(`the box of ${r.t} shuts by itself`); } } }
    if (n < 15 || cites < 5) bad(`only ${n} stops and ${cites} section links tried`);
    // far below the screen: the page scrolls to the link, the box stays with it
    for (let k = 0; k < 6; k++) { const r = await p.evaluate(async () => { const W = ms => new Promise(r => setTimeout(r, ms)), f = document.querySelector("#quiz .fb"), a = document.createElement("a"), g = document.createElement("div"); g.style.height = "1500px"; a.className = "cite"; a.href = "#"; a.dataset.law = "sabs"; a.dataset.sec = "13 (3)"; a.textContent = "s. 13 (3)"; f.prepend(g); g.after(a); scrollTo({ top: 0, behavior: "instant" }); await W(500); a.focus(); await W(300);
        const b = document.querySelector(".citepop:not([hidden])"), x = a.getBoundingClientRect(), y = b && b.getBoundingClientRect(), o = { box: !!b, near: b ? Math.round(Math.min(Math.abs(y.top - x.bottom), Math.abs(x.top - y.bottom))) : -1 }; scrollBy({ top: -200, behavior: "instant" }); await W(500); scrollBy({ top: 60, behavior: "instant" }); await W(150); o.later = !!document.querySelector(".citepop:not([hidden])"); a.remove(); g.remove(); return o; });
      if (!r.box || r.near > 12) bad("a link below the screen, reached with the key: " + JSON.stringify(r)); if (r.later) bad("the box no longer goes away when the student scrolls"); }
  },
  // task 532, rows 3 and 5: the button was 17 px tall; the keys and the word card appeared at once while the page jumped. Both now come up from the bottom edge
  // (a card above its word comes down from the top edge) in the same 0.2 s, and the page glides with the keys. With "reduce motion" nothing moves.
  "Calculator and word card: a full-size target, one slide from their own edge (task 532)": async (p, s, bad) => {
    await go(p, "#practice"); const ph = isPhone(s);
    const show = () => p.evaluate(async () => { const q = Q.find(q => CALC.needsMath(q.q, q.o) && q.q.length > 200); if (CALC.isOpen()) document.querySelector(".calc .cx").click(); topic = "all"; deck = [q, Q[0]]; i = 0; answered = false; render(); await new Promise(r => setTimeout(r, 400)); if (CALC.isOpen()) document.querySelector(".calc .cx").click(); scrollTo({ top: 0, behavior: "instant" }); await new Promise(r => setTimeout(r, 200)); });
    await show();
    const t = await p.evaluate(() => { const b = document.querySelector("#quiz .calcbtn"); b.scrollIntoView({ block: "center" }); const r = b.getBoundingClientRect(), x = r.left + r.width / 2; let a = r.top, z = r.bottom; const on = y => { const e = document.elementFromPoint(x, y); return e === b; }; while (on(a - 1)) a--; while (on(z + 1)) z++; const c = document.querySelector("#quiz .qtext"), rg = document.createRange(); rg.selectNodeContents(c); const ln = rg.getClientRects()[0];
      return { tall: Math.round(z - a), look: Math.round(r.height), row: Math.round(document.querySelector("#quiz .qmeta").getBoundingClientRect().height), over: Math.round(z - ln.top) }; });
    if (t.tall < 44) bad(`the Calculator button can be hit over ${t.tall}px, not 44`); if (t.look > 18 || t.row > 18) bad(`the button or its row grew: ${JSON.stringify(t)}`); if (t.over > 2) bad(`its target covers ${t.over}px of the question's first line`);
    const film = go => p.evaluate(async go => { const o = [], t0 = performance.now(); (0, eval)("(" + go + ")")(); const d = document.getElementById("side"), c = document.querySelector(".calc"); for (;;) { const e = !c.hidden && c.getClientRects().length ? c : d; const r = e.getBoundingClientRect(), a = e.getAnimations().map(x => x.animationName + " " + x.effect.getTiming().duration); o.push({ t: Math.round(performance.now() - t0), top: Math.round(r.top), left: Math.round(r.left), y: Math.round(scrollY), a: a.join() }); if (performance.now() - t0 > 700) return o; await new Promise(r => requestAnimationFrame(r)); } }, go.toString());
    if (ph) {
      const f = await film(() => document.querySelector("#quiz .calcbtn").click()), end = f[f.length - 1], y0 = 0, move = Math.max(...f.slice(1).map((x, k) => Math.abs(x.y - f[k].y)));
      if (f[0].top < 700 || f[0].top <= end.top || !/200/.test(f[0].a)) bad(`the keys do not come up from the bottom edge: ${JSON.stringify(f.slice(0, 3))}`);
      if (f.some(x => x.t > 450 && (x.top !== end.top || x.y !== end.y))) bad("still moving after 0.45 s"); if (end.y - y0 > 60 && move > (end.y - y0) * .7) bad(`the page jumps ${move} of its ${end.y - y0}px in one frame`);
      const q = await p.evaluate(() => { const o = document.querySelector("#quiz .opts").getBoundingClientRect(), c = document.querySelector(".calc").getBoundingClientRect(), t = document.querySelector("#quiz .qtext").getBoundingClientRect(); return { gap: Math.round(c.top - o.bottom), top: Math.round(t.top) }; }); if (q.gap < 0 && q.top > 60) bad("the answers end under the keys: " + JSON.stringify(q));
      await p.evaluate(() => document.querySelector(".calc .cx").click());
      // the word card: below its word it comes from the bottom edge, above it from the top edge
      await p.evaluate(() => { const q = Q.find(q => /\bDCPD\b/.test(q.e) && q.e.length > 200); deck = [q, Q[0]]; i = 0; answered = false; render(); document.querySelector(`#quiz .opt[data-oi="${q.a}"]`).click(); }); await W(700);
      for (const [block, side, at] of [["start", "bottom", "edgeup"], ["end", "top", "edgedown"]]) { await p.evaluate(block => { SIDE.close(); const w = [...document.querySelectorAll("#quiz .fb abbr")].find(e => e.getClientRects().length); w.id = "w532"; w.scrollIntoView({ block, behavior: "instant" }); scrollBy({ top: block === "start" ? -160 : 110, behavior: "instant" }); }, block); await W(300);
        const g = await film(() => { const w = document.getElementById("w532"); SIDE.term(w.textContent, w.title || "x", w, w); }), z = g[g.length - 1]; if (!g[0].a.includes(at) || !/200/.test(g[0].a)) bad(`a card at the ${side}: ${g[0].a || "no movement"}`); if (Math.abs(g[0].left - z.left) > 1) bad(`a card at the ${side} slides sideways`); if (at === "edgeup" ? g[0].top <= z.top : g[0].top >= z.top) bad(`a card at the ${side} does not come from its edge: ${g[0].top} to ${z.top}`); }
      const more = await p.evaluate(async () => { const b = [...document.querySelectorAll("#side button")].find(b => /^More/.test(b.textContent) && b.getClientRects().length); if (!b) return "no More"; b.click(); const d = document.getElementById("side"); return d.classList.contains("peek") ? "still small" : d.getAnimations().map(a => a.animationName).join(); }); if (more) bad("More, from the card to the whole panel: " + more);
      await p.evaluate(() => SIDE.close());
    }
    await p.emulateMedia({ reducedMotion: "reduce" }); await show();
    const f = await film(() => document.querySelector("#quiz .calcbtn").click()), z = f[f.length - 1]; if (f[0].a || f[0].top !== z.top || f.slice(1).some(x => x.y !== z.y)) bad("with reduced motion the calculator still moves"); await p.emulateMedia({ reducedMotion: "no-preference" });
  },
  "Calculator: opens on math questions on a computer, not by itself on a phone": async (p, s, bad) => {
    // task 160: a math question (dollar or percent options) opens it on a computer and answering closes it; phones get only the button
    await go(p, "#practice");
    const show = () => p.evaluate(() => { const b = document.querySelector(".calc"), c = document.querySelector(".qcard:not([hidden]) .opts") && [...document.querySelectorAll("#mockUI .qcard, #quiz .qcard")].find(x => x.getClientRects().length);
      const r = b.getBoundingClientRect(), q = c ? c.getBoundingClientRect() : null;
      return { open: CALC.isOpen(), vis: !b.hidden && r.width > 0, btn: !!(c && c.querySelector(".calcbtn")), dock: b.classList.contains("dock"),
        right: Math.round(r.right), left: Math.round(r.left), top: Math.round(r.top), bottom: Math.round(r.bottom), cardLeft: q ? Math.round(q.left) : null,
        meta: c ? c.querySelector(".qmeta").offsetHeight : 0 }; });
    const practice = () => p.evaluate(() => { const m = Q.find(q => CALC.needsMath(q.q, q.o)), n = Q.find(q => !CALC.needsMath(q.q, q.o));
      setMode("practice"); deck = [m, n]; i = 0; right = 0; render(); });
    await practice(); await W(300);
    let a = await show();
    if (!isPhone(s)) {
      if (!a.open || !a.vis) bad("a math question in Practice did not open the calculator");
      else if (a.right > a.cardLeft) bad(`the calculator covers the question (its right edge ${a.right}px, the question starts at ${a.cardLeft}px)`);
      // keys after a click on it: 420000/480000*90000 Enter = 78,750, and no answer is picked
      await p.click(".calc .ckeys [data-k='C']");
      await p.keyboard.type("420000/480000*90000"); await p.keyboard.press("Enter"); await W(150);
      const r = await p.evaluate(() => ({ res: document.querySelector(".calc .cres").textContent, answered }));
      if (r.res !== "78,750") bad(`typed 420000/480000*90000 Enter, the calculator shows "${r.res}"`);
      if (r.answered) bad("typing into the calculator answered the question");
      const h0 = a.meta;
      await p.click("#quiz .opts .opt"); await W(300);
      if ((await show()).open) bad("answering did not close the calculator");
      await p.click("#next"); await W(300); a = await show();
      if (a.open || a.btn) bad("a question with no math opened the calculator or got its button");
      if (a.meta !== h0) bad(`the Calculator button changes the question's top row height (${h0}px vs ${a.meta}px)`);
      // a mock: opens on a math question, closes on the answer, stays shut when you come back to it
      await p.evaluate(() => { setMode("mock"); mockStart("exam4"); const k = SETS.exam4.q.findIndex(q => CALC.needsMath(q.q, q.o)); mock.cur = k; mockRender(); window.__k = k; }); await W(300);
      if (!(await show()).open) bad("a math question in the mock did not open the calculator");
      await p.click("#mockUI .opts .opt"); await W(300);
      if ((await show()).open) bad("answering in the mock did not close the calculator");
      await p.evaluate(() => { mock.cur = window.__k + 1; mockRender(); }); await W(200);
      await p.evaluate(() => { mock.cur = window.__k; mockRender(); }); await W(200);
      if ((await show()).open) bad("going back to an answered math question reopened the calculator");
      // a narrow window has no room beside the question: no auto-open, the button still works
      await p.setViewportSize({ width: 1000, height: 800 }); await practice(); await W(300);
      if ((await show()).open) bad("at 1000 px wide the calculator opened by itself over the page");
      await p.setViewportSize({ width: 1440, height: 900 });
    } else {
      if (a.open || a.vis) bad("the calculator opened by itself on a phone");
      if (!a.btn) bad("no Calculator button on a math question on a phone");
      await tap(p, s, "#quiz .calcbtn"); await W(250); a = await show();
      if (!a.open || !a.vis || !a.dock) bad("the Calculator button did not open it at the bottom of the phone screen");
      else if (a.left < 0 || a.bottom > 844) bad(`the calculator is off the phone screen (${a.left}, ${a.bottom})`);
      await tap(p, s, ".calc .ckeys [data-k='9']"); await tap(p, s, ".calc .ckeys [data-k='×']"); await tap(p, s, ".calc .ckeys [data-k='5']"); await tap(p, s, ".calc .ckeys [data-k='=']"); await W(100);
      const res = await p.evaluate(() => document.querySelector(".calc .cres").textContent); if (res !== "45") bad(`9 × 5 = shows "${res}"`);
      await tap(p, s, ".calc .cx"); await W(200);
      if ((await show()).open) bad("the close button did not close the calculator");
      await p.evaluate(() => { setMode("mock"); mockStart("exam4"); mock.cur = SETS.exam4.q.findIndex(q => CALC.needsMath(q.q, q.o)); mockRender(); }); await W(300);
      if ((await show()).open) bad("the calculator opened by itself in a mock on a phone");
    }
  },

  // task 242 (asked again): the same Calculator opener as the mock on a Practice question with a sum, in Practice by topic and in mixed Practice,
  // and on "Your turn". A DC-PD sum shows the button beside its topic tag and it opens the one calculator; a question with no sum has no button;
  // the button sits above the answers, and the open calculator covers no answer (or the question has reached the top) with no sideways scroll
  "Calculator opener: a DC-PD sum in Practice by topic and mixed Practice, none without a sum, and on 'Your turn'": async (p, s, bad) => {
    await go(p, "#practice");
    const hitJs = "(a, b) => !(a.right <= b.left + 1 || a.left >= b.right - 1 || a.bottom <= b.top + 1 || a.top >= b.bottom - 1)";
    const look = (sel, optSel) => p.evaluate(([sel, optSel, hitJs]) => { const hit = eval(hitJs), z = document.querySelector(sel), box = document.querySelector(".calc"), b = box.getBoundingClientRect();
      const os = z ? [...z.querySelectorAll(optSel)].map(o => o.getBoundingClientRect()) : [], bt = z && z.querySelector(".calcbtn"), br = bt && bt.getBoundingClientRect();
      const nav = document.querySelector("nav.tabs"), nb = nav && /sticky|fixed/.test(getComputedStyle(nav).position) ? nav.getBoundingClientRect().bottom : 0, q = z && z.querySelector(".qtext, .xq");
      return { btn: !!bt, pressed: bt ? bt.getAttribute("aria-pressed") : null, open: CALC.isOpen(), seen: !box.hidden && b.width > 0 && b.left >= -1 && b.right <= innerWidth + 1 && b.top >= -1 && b.bottom <= innerHeight + 1,
        covered: box.hidden ? 0 : os.filter(o => hit(b, o)).length, qTop: q ? Math.round(q.getBoundingClientRect().top - nb) : null, btnOnOpts: !!br && os.some(o => hit(br, o)), btnAbove: !!br && os.every(o => br.bottom <= o.top + 1),
        wide: document.scrollingElement.scrollWidth > innerWidth + 1, picked: z ? z.querySelectorAll(".opt.right, .opt.wrong, .opt.sel").length : 0 }; }, [sel, optSel, hitJs]);
    for (const [tp, name] of [["auto", "Practice by topic (Auto)"], ["smart", "mixed Practice"]]) {
      const set = await p.evaluate(tp => { if (CALC.isOpen()) document.querySelector(".calc .cx").click(); sessionStorage.removeItem("ribo-calc-pos");
        setMode("practice"); topic = tp; buildFilters(); start();
        const inTopic = q => tp === "smart" || q.d === tp, sum = Q.find(q => inTopic(q) && /DC-?PD/.test(q.q) && CALC.wantsCalc(q.q, q.o)), none = Q.find(q => inTopic(q) && /DC-?PD/.test(q.q + q.o.join(" ")) && !CALC.wantsCalc(q.q, q.o));
        if (!sum || !none) return null; deck = [sum, none]; i = 0; right = 0; answered = false; render();
        const c = document.querySelector("#quiz .qcard"); scrollTo(0, scrollY + c.getBoundingClientRect().top - 120); return { sum: sum.q.slice(0, 60), none: none.q.slice(0, 60) }; }, tp);
      if (!set) { bad(`${name}: no DC-PD question with a sum, or none without one`); continue; }
      await W(400);
      let a = await look("#quiz .qcard", ".opts .opt");
      if (!a.btn) { bad(`${name}: no Calculator button on "${set.sum}…"`); continue; }
      if (!(await p.$("#quiz .qcard .qmeta .calcbtn"))) bad(`${name}: the Calculator button is not in the question's top row`);
      if (a.btnOnOpts || !a.btnAbove) bad(`${name}: the Calculator button sits on or below the answers`);
      if (a.open) { await tap(p, s, "#quiz .calcbtn"); await W(250); if ((await look("#quiz .qcard", ".opts .opt")).open) bad(`${name}: the button did not close the calculator a computer opened by itself`); }
      await tap(p, s, "#quiz .calcbtn"); await W(500); a = await look("#quiz .qcard", ".opts .opt");
      if (!a.open || !a.seen) { bad(`${name}: a tap on the Calculator button did not show the calculator (${JSON.stringify(a)})`); continue; }
      if (a.pressed !== "true") bad(`${name}: the button is not marked as pressed while the calculator is open`);
      if (a.covered && a.qTop > 8) bad(`${name}: the open calculator covers ${a.covered} answers while the question could still move up (${JSON.stringify(a)})`);
      if (a.wide) bad(`${name}: the page scrolls sideways with the calculator open`);
      if (isPhone(s) && !(await p.evaluate(() => document.querySelector(".calc").classList.contains("dock")))) bad(`${name}: on a phone the calculator is not docked at the bottom`);
      for (const k of ["C", "8", "0", "0", "0", "×", "7", "5", "÷", "1", "0", "0", "="]) await tap(p, s, `.calc [data-k="${k}"]`);
      await W(150);
      const res = await p.evaluate(() => document.querySelector(".calc .cres").textContent);
      if (res !== "6,000") bad(`${name}: 8000 × 75 ÷ 100 = shows "${res}"`);
      if ((await look("#quiz .qcard", ".opts .opt")).picked) bad(`${name}: using the calculator picked an answer`);
      if (await p.evaluate(() => document.querySelectorAll(".calc").length) !== 1) bad(`${name}: more than one calculator on the page`);
      await tap(p, s, "#quiz .calcbtn"); await W(250);
      if ((await look("#quiz .qcard", ".opts .opt")).open) bad(`${name}: a second tap on the button did not close the calculator`);
      await tap(p, s, "#quiz .opts .opt"); await W(400); await tap(p, s, "#next"); await W(400);
      a = await look("#quiz .qcard", ".opts .opt");
      if (a.btn || a.open) bad(`${name}: "${set.none}…" (no sum) has the Calculator button or opened the calculator`);
    }
    // "Your turn" under the DC-PD step-by-step explainer: the same button, the same calculator, and on a phone the answers stay readable above it
    const z = await p.evaluate(async () => { if (CALC.isOpen()) document.querySelector(".calc .cx").click(); const ds = [...document.querySelectorAll("#xplList details")]; ds.forEach(d => { d.open = true; });
      await new Promise(r => setTimeout(r, 1200));
      const t = [...document.querySelectorAll("#xplList .xquiz")].find(x => /DCPD|DC-PD/.test(x.querySelector(".xq").textContent) && x.querySelector(".calcbtn"));
      ds.forEach(d => { if (!t || !d.contains(t)) d.open = false; }); await new Promise(r => setTimeout(r, 300));
      if (!t) return null; t.id = "t242dc"; t.querySelector("h4").scrollIntoView({ block: "start" }); scrollBy(0, -80); return t.querySelector(".xq").textContent.slice(0, 60); });
    if (!z) return bad('no "Your turn" with a DC-PD sum has a Calculator button');
    await W(300); await tap(p, s, "#t242dc .calcbtn"); await W(500);
    const t = await look("#t242dc", ".opts .opt");
    if (!t.open || !t.seen) return bad(`"Your turn" (${z}…): the Calculator button did not show the calculator (${JSON.stringify(t)})`);
    if (t.pressed !== "true") bad('"Your turn": the button is not marked as pressed while the calculator is open');
    if (t.covered && t.qTop > 8) bad(`"Your turn": the open calculator covers ${t.covered} answers while the question could still move up (${JSON.stringify(t)})`);
    if (t.wide) bad('"Your turn": the page scrolls sideways with the calculator open');
    if (await p.evaluate(() => document.querySelectorAll(".calc").length) !== 1) bad('"Your turn": more than one calculator on the page');
  },

  // task 162: OPCF 19 and 39 are not in FSRA's current OPCF table (checked Dec 2026). No question may treat them as current forms.
  "OPCF 19 and 39 only as old forms, never as a current key": async (p, s, bad) => {
    if (isPhone(s)) return;
    await go(p, "#practice");
    const r = await p.evaluate(() => { const out = [], old = /OPCF ?(19|39)(?![0-9A-Z])/,
        banks = Q.concat(MQ).concat(Object.values(window.RIBO_MOCKS || {}).flatMap(m => m.q || []));
      banks.forEach(q => { const all = q.q + " " + q.o.join(" ") + " " + q.e;
        if (old.test(q.o[q.a]) && !/not in FSRA's current/.test(q.o[q.a])) out.push("keys on it: " + q.q.slice(0, 70));
        if (old.test(all) && !/not in FSRA's current OPCF table/.test(q.e)) out.push("no 'not in FSRA's current OPCF table' note: " + q.q.slice(0, 70)); });
      ["19", "39"].forEach(n => { const c = window.OPCFREF && OPCFREF.card(n) || ""; if (!/checked Dec 2026/.test(c)) out.push(`OPCF ${n} card lacks the note`); });
      // the Map's "Endorsements in four groups" picture marks both as old forms too
      document.querySelectorAll("#v-map span, #v-course span").forEach(sp => { const e = sp.querySelector(":scope > em"); if (e && /^(19|39)$/.test(e.textContent.trim()) && !/old form/.test(sp.textContent)) out.push(`a picture lists OPCF ${e.textContent} as current`); });
      return out; });
    r.forEach(bad);
  },
  // batch 2: the wait after two failed exams (RIBO's page) and the Insurance Act cites, which open Ontario's official copy: the Act isn't on this site
  "Retake wait with both dates; Insurance Act cites are links with their condition (tasks 459, 475)": async (p, s, bad) => {
    await go(p, "#plan");
    const t = await p.evaluate(() => { const r = [...document.querySelectorAll("#v-plan td")].find(x => x.textContent === "Retakes"); return r ? r.nextElementSibling.textContent : ""; });
    // task 491: RIBO's own pages disagree about December, and the line says so
    if (!/From January 1, 2027:.*three months/.test(t) || !/Until December 31, 2026, RIBO's .*pages disagree.*eight months.*already say three/.test(t) || !/ask your exam provider which wait applies/.test(t) || !/without that wait/.test(t)) bad("the Retakes line: " + t);
    await go(p, "#practice"); await p.evaluate(() => CITES.load());
    for (const [id, want, say] of [["1thr1jm", ["148, condition 1"], /Condition 1: misrepresentation/], ["1owhded", ["148, conditions 6 and 9"], /Condition 6.*Condition 9/s], ["1gho9ya", ["128", "148, condition 11"], /umpire/]]) {
      await p.evaluate(id => { const q = Q.concat(MQ).find(z => z.id === id); topic = "mockredo"; redoDeck = [q]; start(); document.querySelector(`#quiz .opt[data-oi="${q.tw.o}"]`).click(); }, id); await W(500);
      const r = await p.evaluate(() => { const l = [...document.querySelectorAll('#quiz .fb a.cite[data-law="ins"]')], a = l[0]; if (!a) return { secs: [] };
        a.dispatchEvent(new FocusEvent("focusin", { bubbles: true })); const b = document.querySelector(".citepop"), go = b.querySelector("button"); let url = ""; const w = window.open; window.open = u => { url = u; return null; }; const box = b.textContent; go.click(); window.open = w;
        return { secs: l.map(x => x.dataset.sec), box, btn: go.textContent, url }; });
      if (r.secs.join("|") !== want.join("|") || !say.test(r.box || "") || r.btn !== "Open on e-Laws" || r.url !== "https://www.ontario.ca/laws/statute/90i08") bad(`${id}: ${JSON.stringify(r)}`); }
    const other = await p.evaluate(() => { const d = document.createElement("p"); d.textContent = "Compulsory Automobile Insurance Act, s. 128. Insurance Act s. 268 (2). Under the Insurance Act (Reg. 991 s. 10 (2))."; document.body.append(d); CITES.scan(d, null); const o = [...d.querySelectorAll("a.cite")].map(a => a.dataset.law + " " + a.dataset.sec).join("|"); d.remove(); return o; });
    if (other !== "reg991 10 (2)") bad("other Acts' sections: " + other);
  },
  // task 475: the numbers a visitor reads before opening the course are the course's own: the home page's four boxes and the description search engines and link previews show
  "Public counts: the home page and the page descriptions match the course (task 475)": async (p, s, bad) => {
    await go(p, "#course");
    const r = await p.evaluate(async () => { const out = [], D = new DOMParser().parseFromString(await (await fetch("../index.html")).text(), "text/html");
      const has = { practice: Q.length, mocks: Object.values(RIBO_MOCKS).filter(x => (x.q || []).length === 115).length, lessons: [...document.querySelectorAll("details.lesson>summary")].filter(x => /^\s*\d\. /.test(x.textContent)).length, tracks: TRACKS.length };
      for (const k in has) { const e = D.querySelector(`[data-n="${k}"]`); if (!e || Number(e.textContent) !== has[k]) out.push(`home page, ${k}: "${e && e.textContent}", the course has ${has[k]}`); }
      const metas = d => [...d.querySelectorAll('meta[name="description"],meta[property="og:description"],meta[name="twitter:description"]')].map(m => m.content).concat([...d.querySelectorAll('script[type="application/ld+json"]')].map(x => x.textContent));
      const man = (await (await fetch("manifest.webmanifest")).json()).description;
      for (const t of metas(D).concat(metas(document), man)) for (const [k, re] of [["practice", /(\d+)(\+?) (?:original )?practice questions/], ["mocks", /(\d+)(\+?) full mock exams/], ["lessons", /(\d+)(\+?) lessons/], ["tracks", /(\d+)(\+?) audio tracks/]]) {
        const m = t.match(re); if (m && (m[2] ? !(+m[1] <= has[k] && has[k] < +m[1] + 50) : +m[1] !== has[k])) out.push(`a description says "${m[0]}", the course has ${has[k]}`); }
      return out; }); r.forEach(bad);
    const L = await p.evaluate(() => document.body.textContent); if (/in person or virtual/i.test(L)) bad("the course still offers a virtual exam, which RIBO ends on January 1, 2027");
    await p.evaluate(() => EXAMDAY.open()); await W(300);
    if (!/In person only from January 1, 2027/.test(await p.evaluate(() => document.querySelector("dialog.xday").innerText))) bad("the Exam day card doesn't say the exam is in person only");
  },
  "Exam day card from Today and the mock start; the behind-pace line": async (p, s, bad) => {
    // task 90: the card opens from Today and from "Before you start"; more than 10 questions behind, the pace line says so without blocking anything
    await go(p, "#plan");
    await tap(p, s, "#examDayLink"); await W(300);
    const c = await p.evaluate(() => { const d = document.querySelector("dialog.xday"), r = d && d.getBoundingClientRect();
      return d ? { open: d.open, t: d.innerText, w: Math.round(r.width), l: Math.round(r.left), rows: d.querySelectorAll("#xdayRows tr").length } : null; });
    if (!c || !c.open) return bad("the Exam day link on Today did not open the card");
    if (!/1\.5 minutes a question/.test(c.t) || !/Rule 3\.1/.test(c.t) || !/Rule 1\.2/.test(c.t) || !/pilot questions don.t count/.test(c.t)) bad("the card is missing the timing, Rule 3.1, Rule 1.2 or the pilot line");
    if (/flag/i.test(c.t) || !/best guess, then move on/.test(c.t)) bad("the card assumes the real exam has a flag button (RIBO's pages don't say it has one)");
    if (c.rows !== 4) bad(`the timing table has ${c.rows} rows`);
    if (c.l < 0 || c.l + c.w > (isPhone(s) ? 390 : 1440)) bad(`the card is off the screen (${c.l}px + ${c.w}px)`);
    await p.fill("#xdayStart", "08:30"); await p.dispatchEvent("#xdayStart", "change"); await W(150);
    const clk = await p.$$eval("#xdayRows .xclk", x => x.map(e => e.textContent).join(","));
    if (clk !== "9:30 am,10:30 am,11:15 am,11:30 am") bad(`start 8:30 gives clock times "${clk}"`);
    if ((await p.evaluate(() => store.get("ribo-examtime", ""))) !== "08:30") bad("the start time was not saved");
    await tap(p, s, "dialog.xday .xdx"); await W(200);
    if (await p.evaluate(() => document.querySelector("dialog.xday").open)) bad("the close button did not close the card");
    await p.evaluate(() => { location.hash = "#practice"; setMode("mock"); mockReady("exam1"); }); await W(300);
    await tap(p, s, "#mockUI .mhow summary"); await W(200); await tap(p, s, "#mockUI [data-examday]"); await W(300);
    if (!(await p.evaluate(() => document.querySelector("dialog.xday").open))) bad("the Exam day link on Before you start did not open the card");
    await p.evaluate(() => document.querySelector("dialog.xday").close());
    // pace: 72 of 180 minutes gone puts an even pace at question 47
    await p.evaluate(() => { mockStart("exam1"); mockRender(); }); await W(200);
    const h0 = await p.evaluate(() => document.querySelector(".mockhead").offsetHeight);
    await p.evaluate(() => { mock.end = Date.now() + mock.ms * 0.6; mockRender(); }); await W(1300);
    const b = await p.evaluate(() => { const e = $("#mPace"); return { t: e.textContent, cls: e.classList.contains("behind"), h: document.querySelector(".mockhead").offsetHeight }; });
    if (b.t !== "Behind pace: guess, flag, move on" || !b.cls) bad(`on question 1 with 72 minutes gone the pace line reads "${b.t}"`);
    if (b.h !== h0) bad(`the behind-pace line changes the timer bar's height (${h0}px to ${b.h}px)`);
    await tap(p, s, "#mockUI .opts .opt"); await W(200);
    if (await p.evaluate(() => mock.ans[0] === null)) bad("with the behind-pace line showing, an answer tap did nothing");
    await p.evaluate(() => { mock.cur = 45; mockRender(); }); await W(200);
    const o = await p.evaluate(() => $("#mPace").textContent);
    if (!/^On pace: question 4[78] by now$/.test(o)) bad(`on question 46 the pace line reads "${o}"`);
  },
  // task 299: twelve lines of the "Everything on the exam" grids keep the condition a fact-check found missing (each read in ribo/laws first:
  // OAP 1 s. 1.7.2 to 1.7.4, 4.1.1, 4.1.2, 5.5, 6.1, 6.4.2, 6.4.3, 7.1.1, 7.2.3, 7.3; Stat. Cond. 6, 7; SABS s. 18; Reg. 668 s. 2, 5, 6, 20; Reg. 991 s. 14 rule 7.1, 16 (4))
  "Topic grids: twelve lines keep their condition": async (p, s, bad) => {
    await go(p, "#plan"); await W(300);
    const r = await p.evaluate(HOLD => { const all = []; TOPICS.forEach(t => t.groups.forEach(g => g.items.forEach(it => all.push(it)))); const out = [];
      HOLD.forEach(([label, must, never]) => { const it = all.filter(x => x[0] === label); if (it.length !== 1) { out.push(`${it.length} items called "${label}"`); return; }
        must.forEach(m => { if (!it[0][2].includes(m)) out.push(`"${label}" lost "${m}"`); }); never.forEach(m => { if (it[0][2].includes(m)) out.push(`"${label}" says "${m}" again`); });
        if (it[0][2].trim().split(/\s+/).length > 75) out.push(`"${label}" is ${it[0][2].trim().split(/\s+/).length} words`); });
      const banned = all.filter(x => /\bshare\b|\bshares\b|\bshared\b/i.test(x[2])).map(x => x[0]); if (banned.length) out.push("says share: " + banned.join(", "));
      return { out, n: all.length }; }, [["Trust account", ["within 3 banking days at the latest", "only on the terms it was received under", "Only money that belongs to the brokerage"], ["never to cover rent"]], ["Disclose conflicts", ["in writing", "rule 7.1"], []], ["4 · Accident benefits", ["unless they are a named insured (or the spouse or dependant of one) on another policy", "or the policy of a car they were in or that hit them covers them"], []], ["7 · Your car", ["theft by someone in your household or by an employee", "only damage DCPD doesn't cover"], []], ["47R · Optional benefits", ["agrees in writing to drop or change them", "can't be bought back"], ["Buys back"]], ["49 · DCPD opt-out", ["elects in writing", "can't offer or issue Collision or Upset"], ["for a lower premium"]], ["Fault Determination Rules", ["the diagrams only illustrate them", "A stopped or moving forward", "the ordinary rules of law decide (s. 5 (1), 20 (2))"], ["premiums"]], ["DCPD = damage × % not at fault", ["minus the same % of the DCPD deductible", "$6,000 − $375 = $5,625", "only if you bought Collision"], ["DCPD pays $6,000"]], ["95% injuries, 5% car", ["A priority, not a fixed split", "the most paid is $200,000: $190,000 and $10,000"], []], ["Statutory conditions", ["written notice within 7 days, a statutory declaration within 90", "after two earlier notices"], ["Proof of loss for the car within 90 days"]], ["Mandatory benefits (2026)", ["$3,500 plus HST for a minor injury", "$65,000 plus HST for other injuries", "$1,000,000 plus HST"], ["for most injuries"]], ["Take All Comers", ["refuse or not renew only on grounds it has filed", "in the first 60 days only for a filed reason", "the four reasons in OAP 1, 1.7.2"], ["refuse, cancel or not renew"]]]);
    if (r.n < 120) bad(`only ${r.n} items in the grids`);
    if (r.out.length) bad(r.out.slice(0, 8).join("; "));
  },

  // task 304: the explainers and step pictures keep the conditions a fact-check found missing (each read in ribo/laws first: OAP 1 s. 1.7.4, 2.3.2, 3.3.5, 5.3.4, 5.3.5, 5.4.4,
  // 5.5, 5.7.1, 6.1, 6.2, 6.4.2, 7.1.2, 7.3, 7.7; Reg. 668 s. 4 (2); SABS s. 12 (3) (d)). Added conditions sit in the note under the picture or a small grey line, not in a new paragraph.
  "Explainers and step pictures keep their conditions": async (p, s, bad) => {
    await go(p, "#practice"); await W(300);
    const r = await p.evaluate(async ([MUST, NEVER, SLINES]) => { const out = [], by = id => EXPLAINERS.find(x => x.id === id), txt = x => JSON.stringify(x);
      Object.keys(MUST).forEach(id => { const x = by(id); if (!x) { out.push("no explainer " + id); return; } const t = txt(x); MUST[id].forEach(m => { if (!t.includes(m)) out.push(`${id} lost "${m}"`); }); });
      const all = txt(EXPLAINERS); NEVER.forEach(m => { if (all.includes(m)) out.push(`an explainer says "${m}" again`); });
      const st = await (await fetch("steps.js", { cache: "no-store" })).text(); SLINES.forEach(m => { if (!st.includes(m)) out.push(`steps.js lost "${m}"`); });
      // drawn: the fault picture carries its two small lines, the refund says who cancelled, and "a car you don't own" is only on the highest-limit picture
      const pic = d => { const e = window.STEPS.typed(d, null); return e ? e.textContent : ""; };
      const f = pic({ kind: "fault", f: 0.25, L: 8000, Dd: 500, Dc: 500, dcpd: 5625, col: 1875 });
      if (!f.includes("never more than the car's actual cash value") || !f.includes("in Ontario · another insured car · not elected out") || !f.includes("$5,625")) out.push("the fault picture lost a small line: " + f.slice(0, 160));
      if (!pic({ kind: "refund", P: 1200, T: 12, U: 4, r: 800 }).includes("The insurer cancelled: the other 8 months come back, pro rata")) out.push("the refund picture doesn't say the insurer cancelled");
      const two = { lim: [{ n: "A", v: 200000 }, { n: "B", v: 300000 }], tot: 500000 };
      if (!pic({ kind: "share", mode: "highest", base: 300000, ...two }).includes("In a car you don't own: add up both limits")) out.push("the two-policies picture lost 'a car you don't own'");
      if (pic({ kind: "share", mode: "loss", base: 100000, ...two }).includes("don't own")) out.push("the pro rata picture says 'a car you don't own'");
      return { out }; }, [{"oap-map": ["Driving a car you don't own, with two policies of your own", "The most is $25,000 for the car and what was in it together", "The rule matters only when the claims are more than the limit", "within 30 days of the accident", "Hurt in a hit and run", "$12,000 car, total loss, deductible $500", "$12,000 car, total loss, Collision deductible $500", "The $12,000 car is a total loss: Collision pays", "a formal written statement you declare to be true", "other than hitting something or tipping over"], "rented-car": ["All three pay equal amounts", "only illustrate Insurance Act s. 277"], "uninsured-95-5": ["and the claims are more than the limit", "Who is paid first?"], "dcpd-collision-50": ["in Ontario with another insured car", "Mia has not elected out of DCPD, and she bought Collision", "The most each pays is the car's actual cash value"], "fault-moves": ["What is each driver's % of fault?", "the insured is 50% at fault (s. 4 (2))"], "cancel-notice": ["after two earlier non-payment notices in the term"], "uninsured-car-damage": ["up to $25,000 for the car and its contents together", "the lower of the repair cost and the car's actual cash value"], "non-earner-18": ["chose the income replacement or caregiver benefit instead (s. 12 (3) (d))"]}, ["All three share equally", "How is fault shared", "sworn statement", "from the last 5%", "almost anything", "How is the $200,000 split", "third missed payment"], ["In a car you don't own: add up both limits", "never more than the car's actual cash value", "in Ontario · another insured car · not elected out", "The insurer cancelled: the other", "(check for a holiday too)"]]);
    if (r.out.length) bad(r.out.slice(0, 8).join("; "));
  },

  // task 310: 21 mock explanations keep the condition a fact-check of all 520 unchecked questions found missing (each read in ribo/laws first:
  // OAP 1 s. 1.7.2 to 1.7.4, 2.2.4, 3.5.3, 4.2.1, 5.5, 6.1, 7.3; Reg. 668 s. 10 (5); Reg. 991 s. 15 (1), 16 (2)). Explanations only: no question text changed.
  "Mock explanations: 21 keep their condition, DC-PD says Ontario and another insured car": async (p, s, bad) => {
    await go(p, "#practice"); await W(300);
    const r = await p.evaluate(HOLD => { const out = [];
      HOLD.forEach(([id, must]) => { const [k, i] = id.split("#"), q = ((window.RIBO_MOCKS || {})[k] || { q: [] }).q[+i]; if (!q) { out.push("no question " + id); return; }
        if (!q.e.includes(must)) out.push(`${id} lost "${must.slice(0, 60)}"`);
        const w = q.e.split("Why not the others:"); if (w.length !== 2 || (w[1].match(/“[^”]+”/g) || []).length !== 3) out.push(`${id}: not three wrong-answer lines`); });
      const e = k => window.RIBO_MOCKS[k.split("#")[0]].q[+k.split("#")[1]].e;
      // task 442: exam1#9 stands alone now, so the condition is in the question itself, not "assumed here"
      if (!/30% at fault in an Ontario collision with an insured car/.test(window.RIBO_MOCKS.exam1.q[9].q)) out.push("exam1#9: the question no longer says Ontario and an insured car");
      // task 312: mock 3 Q100 (boarder's belongings) has one right answer: no option says "unless the boarder is listed as a named insured", which was also true
      { const q = window.RIBO_MOCKS.exam3.q[99]; if (!/unrelated boarder/.test(q.q) || q.a !== 2 || q.o.some(o => /named insured/i.test(o)) || /named insured/i.test(q.e) || !q.o[3].includes("fire is not an insured peril")) out.push("exam3#99: option D can be read as right again"); }
      if (/95\/5 split|part that goes to bodily injury/.test(e("exam1#74"))) out.push("exam1#74 reads as a split again");
      if (/Expenses of Visitors, Housekeeping/.test(e("exam2#69"))) out.push("exam2#69 puts Housekeeping in the 30-day group again");
      return out; }, [["exam1#4", "DC-PD needs an Ontario accident with another insured car involved (OAP 1 s. 6.1); assumed here. "], ["exam1#9", "DC-PD needs an Ontario accident with another insured car involved (OAP 1 s. 6.1). "], ["exam1#25", "DC-PD needs an Ontario accident with another insured car involved (OAP 1 s. 6.1); assumed here. "], ["exam2#93", "DC-PD needs an Ontario accident with another insured car involved (OAP 1 s. 6.1); assumed here. "], ["exam2#100", "DC-PD needs an Ontario accident with another insured car involved (OAP 1 s. 6.1); assumed here. "], ["exam3#15", "DC-PD needs an Ontario accident with another insured car involved (OAP 1 s. 6.1); assumed here. "], ["exam3#95", "DC-PD needs an Ontario accident with another insured car involved (OAP 1 s. 6.1); assumed here. "], ["gaps#15", "DC-PD needs an Ontario accident with another insured car involved (OAP 1 s. 6.1); assumed here. "], ["gaps#24", "DC-PD needs an Ontario accident with another insured car involved (OAP 1 s. 6.1); assumed here. "], ["exam1#15", "a left turn at an intersection while being passed"], ["exam1#40", "or, if the insured agreed to it, electronically"], ["exam1#45", "or, if the insured consented, electronically"], ["exam1#61", "only for the renter's liability for the driver's negligence"], ["exam1#74", "the 95/5 priority applies here"], ["exam1#74", "the 95% on which injury claims come first"], ["exam2#57", "only if the insured is covered for a nuclear hazard under it and is also insured under a nuclear energy hazard liability policy"], ["exam2#69", "Housekeeping and Home Maintenance is in the 10-business-day group"], ["exam3#29", "(Alberta is taken to be one of the five here)"], ["exam5#0", "forgets that $150 of the deductible is left after the car ($300 − $150)"], ["exam5#58", "when the policy insures them, and Specified Perils does"], ["exam5#82", "Being convicted, after October 1, 1981,"], ["gaps#16", "knowingly misrepresenting or not disclosing information required in the application"], ["gaps#16", "to the insurer's prejudice"]]);
    if (r.length) bad(r.slice(0, 8).join("; "));
  },

  // task 313: five "How to think" terms keep the condition a fact-check found missing (OAP 1 s. 2.2.3, 7.4.4, 7.7; SABS s. 2 (1.0.1), 6 (2), 7 (1), 18 (1)),
  // the two named insureds are protected "for claims against each other" (s. 3.3.4), 95/5 is a priority (s. 5.5), and no term is called "Sharing"
  "How to think: five terms keep their condition, 95/5 is a priority": async (p, s, bad) => {
    await go(p, "#practice"); await W(300);
    const r = await p.evaluate(TERMS => { const out = [], T = THINK.terms, all = JSON.stringify(THINK.list);
      Object.keys(TERMS).forEach(k => { if (!T[k]) { out.push("no term " + k); return; } TERMS[k].forEach(m => { if (!T[k][1].includes(m)) out.push(`${k} lost "${m.slice(0, 50)}"`); }); });
      if (/the whole loss less the full deductible/.test(T.collision[1])) out.push("Collision pays 'the whole loss' again");
      if (!all.includes("For claims against each other, each partner is protected as if under a separate policy (OAP 1, 3.3.4).")) out.push("mock 2 Q50 lost 'for claims against each other'");
      if (/95\/5 split|Sharing by limits/.test(all) || !all.includes('"95/5 priority"') || !all.includes("the 95/5 priority applies here")) out.push("95/5 reads as a split again, or a term is called Sharing");
      return out; }, {"collision": ["the lower of the repair cost and the car's actual cash value, less the full deductible (OAP 1, 7.7)"], "otherauto": ["(except for Accident Benefits) not owned or regularly used by you or anyone in your home", "Liability, Accident Benefits, Uninsured Automobile and DC-PD"], "irb": ["optional in policies made or renewed on or after July 1, 2026, so only if bought", "the lesser of 70% of gross weekly income and the weekly amount bought", "nothing for the first week"], "rental": ["with All Perils, Comprehensive or Specified Perils (not Collision alone)", "reported to the insurer or the police, up to $900"], "mig": ["medical and rehabilitation together capped at $3,500 plus HST (SABS s. 18 (1))"]});
    if (r.length) bad(r.slice(0, 8).join("; "));
  },

  // task 317: few words on the main screen. A word cap per kind of line: step caption 35, topic-grid line 35, explainer step line 35, explainer note 35,
  // Formula line on the formula sheet 50. A longer checked line shows a short form, and the full line, word for word, opens under a "Details" tap
  // below it (steps.js capFit; short forms in concepts.js, topics.js TOPICSHORT, explainers.js noteShort). A card's list of cases opens under a tap too.
  // The named lines are held on both screens; every picture under every answer and every explainer is read on the phone.
  // task 362, learner: "double work to read slides and undertext". Every step-by-step explainer: the slide carries the step; the step's full line is
  // folded behind a "Details" chip (closed at first), its cite stays in view as one grey line. Desktop: hovering the slide or the chip shows the line,
  // and it hides when the pointer leaves; keyboard focus on the chip shows it. Phone: a tap on the chip opens and closes it. Read to me keeps the full line.
  "Explainers: the slide carries the step, the full line behind Details (hover on desktop, tap on phone)": async (p, s, bad) => {
    await go(p, "#practice"); await W(300);
    const r = await p.evaluate(async () => { const out = { odd: [], steps: 0, rows: 0, ids: [] }, Wt = ms => new Promise(r => setTimeout(r, ms)), shown = e => !!e && getComputedStyle(e).display !== "none" && e.getBoundingClientRect().height > 0;
      const own = (t, src) => t.replace(/ \(([^)]*)\)/g, g => src.includes(g) ? g : "").replace(/\s+/g, " ").trim();
      for (const d of document.querySelectorAll("#xplList [data-xid]")) { const id = d.dataset.xid, x = EXPLAINERS.find(x => x.id === id); if (!x || !x.steps) continue; d.open = true; await Wt(150); out.ids.push(id);
        const h = [d, ...d.querySelectorAll("*")].find(e => typeof e.xplSteps === "function"), sts = h.xplSteps();
        if (sts.length !== x.steps.length) out.odd.push(`${id}: ${sts.length} read steps for ${x.steps.length}`);
        for (let k = 0; k < sts.length; k++) { const st = sts[k], say = x.steps[k].say; if (st.text !== say) out.odd.push(`${id} step ${k + 1}: Read to me does not read the full line`);
          if (st.before) st.before(); await Wt(0);
          const row = x.one ? d.querySelectorAll(".xone .sps")[k] : d.querySelector(".xcap"); if (!row) { out.odd.push(`${id}: no caption`); break; }
          const chip = row.querySelector(".xdchip"), pop = row.querySelector(".xdpop"), cite = row.querySelector(".xcite");
          if (!chip || !pop || !cite) { out.odd.push(`${id} step ${k + 1}: no Details chip, pop-up or cite line`); continue; }
          if (shown(pop) || chip.getAttribute("aria-expanded") !== "false") out.odd.push(`${id} step ${k + 1}: Details open at first`);
          if (!x.one && (!cite.textContent.trim() || !shown(cite))) out.odd.push(`${id} step ${k + 1}: no cite line in view`);
          if (x.one && cite.textContent.trim() && !shown(cite)) out.odd.push(`${id} row ${k + 1}: its cite is hidden`);
          if (!x.one && /\b(OAP 1|Statutory Condition|Fault Determination Rules|SABS)\b[^.]*\d/.test(say) && !/\d/.test(cite.textContent)) out.odd.push(`${id} step ${k + 1}: the line's cite is not in the cite line`);
          if (!x.one) { const n = d.querySelector(".xcap .xn").textContent; if (n !== `Step ${k + 1} of ${x.steps.length}`) out.odd.push(`${id}: "${n}"`); }
          const vis = row.innerText.replace(/ⓘ|Details/g, " ").replace(/\s+/g, " ").trim(); if (!x.one && vis.includes(say.slice(0, 40))) out.odd.push(`${id} step ${k + 1}: the full line is in view`);
          chip.click(); await Wt(0);
          if (!shown(pop) || own(pop.textContent, say) !== say || chip.getAttribute("aria-expanded") !== "true") out.odd.push(`${id} step ${k + 1}: opening Details does not show the full line`);
          chip.click(); await Wt(0); if (shown(pop)) out.odd.push(`${id} step ${k + 1}: a second tap does not close Details`);
          if (x.one) out.rows++; else out.steps++; }
        d.open = false; }
      // the slide, its caption and the Details line, which Listen and Read to me say aloud (content checklist: no banned word anywhere a learner reads or hears)
      out.ban = EXPLAINERS.filter(x => x.steps).flatMap(x => x.steps.flatMap(st => Object.values(st.on).map(v => v[2]).concat(st.cap || [], st.say || []))).filter(t => /\bshar(e|es|ed|ing)\b|proportion|computer voice|printable/i.test(t || "")).map(t => String(t).slice(0, 60));
      return out; });
    if (r.steps < 55 || r.rows < 11 || r.ids.length < 9) bad(`checked too little: ${JSON.stringify({ steps: r.steps, rows: r.rows, ids: r.ids })}`);
    if (r.odd.length) bad(r.odd.slice(0, 8).join("; "));
    if (r.ban.length) bad("a slide or its spoken line has a banned word (share, proportion, computer voice, printable): " + r.ban.join(" | "));
    // the learner's screen: Cancel, step 4 of 7. The slide holds the fee and "keep it"; the full line is behind Details
    const open = async () => { await p.evaluate(() => { const d = document.querySelector('#xplList [data-xid="cancel-notice"]'); d.open = true; for (let k = 0; k < 7; k++) d.querySelector('[data-x="back"]').click(); for (let k = 0; k < 3; k++) d.querySelector('[data-x="next"]').click(); d.querySelector(".xstage").scrollIntoView({ block: "start" }); }); await W(500); };
    const st = () => p.evaluate(() => { const d = document.querySelector('#xplList [data-xid="cancel-notice"]'), pop = d.querySelector(".xcap .xdpop");
      return { n: d.querySelector(".xn").textContent, cite: d.querySelector(".xcite").textContent, pop: getComputedStyle(pop).display !== "none", t: pop.textContent, chip: d.querySelector(".xdchip").getAttribute("aria-expanded"),
        slide: [...d.querySelectorAll(".xstage .xp:not(.off) text")].map(t => t.textContent).join(" | "), hover: matchMedia("(hover: hover)").matches }; });
    await go(p, "#practice"); await open(); let c = await st();
    if (c.n !== "Step 4 of 7" || c.pop || !/Statutory Condition 11 \(1\.3\), \(1\.5\)/.test(c.cite)) bad(`cancel step 4 at first: ${JSON.stringify(c)}`);
    for (const w of ["administration fee", "Keep it", "12:00 noon", "12:01 a.m."]) if (!c.slide.includes(w)) bad(`the cancel step 4 slide lacks "${w}": ${c.slide}`);
    const sel = '#xplList [data-xid="cancel-notice"]';
    if (isPhone(s)) {
      if (c.hover) bad("the phone screen reports a hover pointer");
      await p.locator(`${sel} .xstage`).tap(); await W(200); c = await st(); if (c.pop) bad("a tap on the slide opened Details on the phone");
      await p.locator(`${sel} .xdchip`).tap(); await W(200); c = await st();
      if (!c.pop || c.chip !== "true" || !c.t.includes("plus the administration fee by noon on the business day before the last day")) bad(`phone: a tap on Details did not show the full line: ${JSON.stringify(c)}`);
      await p.locator(`${sel} .xdchip`).tap(); await W(200); c = await st(); if (c.pop) bad("phone: a second tap did not close Details");
    } else {
      if (!c.hover) bad("the desktop screen reports no hover pointer");
      await p.hover(`${sel} .xstage`); await W(200); c = await st();
      if (!c.pop || !c.t.includes("plus the administration fee by noon")) bad(`desktop: hovering the slide did not show the full line: ${JSON.stringify(c)}`);
      await p.mouse.move(2, 2); await W(200); c = await st(); if (c.pop) bad("desktop: Details stayed after the pointer left the slide");
      await p.hover(`${sel} .xdchip`); await W(200); c = await st(); if (!c.pop) bad("desktop: hovering the Details chip did not show it");
      await p.mouse.move(2, 2); await W(200); c = await st(); if (c.pop) bad("desktop: Details stayed after the pointer left the chip");
      await p.evaluate(sel => { const d = document.querySelector(sel); d.querySelector('[data-x="back"]').focus(); }, sel); await p.keyboard.press("Shift+Tab"); await p.keyboard.press("Tab"); await W(100);
      let k = 0; while (k++ < 8 && !(await p.evaluate(() => document.activeElement && document.activeElement.classList.contains("xdchip")))) await p.keyboard.press("Shift+Tab");
      await W(150); c = await st(); if (!c.pop) bad("desktop: keyboard focus on the Details chip did not show it");
      await p.keyboard.press("Escape"); await p.evaluate(() => document.activeElement.blur()); await W(100);
      await p.click(`${sel} .xdchip`); await p.mouse.move(2, 2); await W(200); c = await st(); if (!c.pop || c.chip !== "true") bad("desktop: a click on Details did not keep it open");
    }
  },

  "Word caps: step captions, topic lines and notes are 35 words or fewer, the full line opens under Details": async (p, s, bad) => {
    await go(p, "#practice"); await W(300);
    const unit = await p.evaluate(() => { const f = STEPS.capFit, w = t => t.trim().split(/\s+/).length, out = [], rep = (x, k) => Array(k).fill(x).join(" ");
      if (STEPS.CAPMAX !== 35) out.push("the limit is " + STEPS.CAPMAX);
      const a = "A line of ten words stays just as it is here."; if (f(a)[0] !== a || f(a)[1] !== "") out.push("a short line changed");
      const b = rep("word", 34) + ". (SABS s. 12 (1))", fb = f(b); if (fb[0] !== rep("word", 34) + "." || fb[1] !== b) out.push("a closing cite is not dropped first: " + fb[0].slice(-30));
      const c = rep("one", 20) + ". " + "Two " + rep("two", 29) + ".", fc = f(c); if (fc[0] !== rep("one", 20) + "." || fc[1] !== c) out.push("whole sentences are not kept: " + fc[0].slice(-30));
      const d = rep("alpha", 20) + "; " + rep("beta", 10) + "; " + rep("gamma", 20) + ".", fd = f(d); if (fd[0] !== rep("alpha", 20) + "; " + rep("beta", 10) + "…" || fd[1] !== d) out.push("clauses: " + fd[0].slice(-30));
      const e = rep("x", 50), fe = f(e); if (w(fe[0]) > 35 || !fe[0].endsWith("…") || fe[1] !== e) out.push("a line with no stops: " + w(fe[0]) + " words");
      const g = f(c, "The short form."); if (g[0] !== "The short form." || g[1] !== c) out.push("the step's own short form is not used");
      const h = f(a, "Shorter."); if (h[0] !== "Shorter." || h[1] !== a || f(a, a)[1] !== "") out.push("the step's own short form is not used on a line that fits");
      return out; });
    if (unit.length) bad("capFit: " + unit.join("; "));
    const held = await p.evaluate(async HELD => { const Wt = ms => new Promise(r => setTimeout(r, ms)), out = [], all = Q.concat(MQ), w = t => t.trim().split(/\s+/).length; setMode("practice");
      for (const [id, start, must] of HELD) { const q = all.find(x => qid(x.q) === id); if (!q) { out.push("no question " + id); continue; }
        deck = [q]; i = 0; right = 0; answered = false; try { figSeen.clear(); } catch (e) {} render(); document.querySelector(`#quiz .opts .opt[data-oi="${(q.a + 1) % q.o.length}"]`).click(); await Wt(120);
        let hit = null; for (const e of document.querySelectorAll("#quiz .fb .sp")) { if (e.STEP) e.STEP.go(e.STEP.n - 1); for (const st of e.querySelectorAll(".sps")) { const c = st.querySelector(".spc"); if (c && c.textContent.includes(start)) hit = st; } }
        if (!hit) { out.push(`${id}: no caption starts "${start}"`); continue; }
        const cap = hit.querySelector(".spc").textContent, m = hit.querySelector(".spc + details.spm"), full = m ? m.querySelector(".spk").textContent : "";
        if (w(cap) > 36) out.push(`${id}: "${start}" is ${w(cap) - 1} words`);
        if (!m || m.open || m.querySelector("summary").textContent !== "Details") { out.push(`${id}: "${start}" has no closed Details under it`); continue; }
        if (hit.querySelectorAll(".spm").length !== 1) out.push(`${id}: ${hit.querySelectorAll(".spm").length} Details in one step`);
        must.forEach(x => { if (!full.includes(x)) out.push(`${id}: Details lost "${x.slice(0, 50)}"`); });
        if (cap.includes(must[0])) out.push(`${id}: "${must[0].slice(0, 40)}" is on the main screen again`); }
      return out; }, [["d82zl4", "Section 4: Accident benefits:", ["unless they are a named insured (or the spouse or dependant of one) on another policy", "(OAP 1, 4.1.1)"]], ["r8wo4x", "Section 7: Loss or damage to your car:", ["theft by someone in your household or by an employee", "Section 7 pays only damage DCPD doesn't cover (OAP 1, 7.1.1, 7.2.3)"]], ["1nz7bbg", "Premiums are trust money:", ["only on the terms it was received under", "Only money that belongs to the brokerage"]], ["4fyxkk", "Disclose conflicts of interest:", ["Examples: an insurer owning part of the brokerage"]], ["ni21r9", "Income replacement is paid weekly:", ["after 104 weeks the 70% figure is at least $185"]], ["xm7izk", "Income replacement for the first 104 weeks", ["for people who become entitled before age 65"]], ["1cb4r21", "Non-earner benefit:", ["up to the weekly amount the option fixes, less other income replacement assistance"]], ["y2g35o", "Caregiver benefit:", ["for the unpaid primary caregiver who lived with the person in need of care", "for the first person, and more for each extra person"]], ["10j7p71", "Payment times:", ["after the Assessment of Attendant Care Needs form", "after the complete application"]], ["1g8731k", "Time limit: 260 weeks", ["(SABS s. 20 (1)–(2))"]], ["legp23", "A broker or agent regulator outside Ontario", ["only if the Discipline Committee finds the facts would amount to it in Ontario", "s. 15.1"]], ["1yil072", "Acting as a broker needs registration.", ["(RIB Act s. 2 (1), (2))"]], ["13x3tf6", "Charging a fee as well as keeping part of the premium?", ["(Reg. 991 s. 12 (1))"]], ["gsj30p", "Only the five kinds listed in the boxes.", ["top-rated short-term debt of non-financial companies (1 year or less)", "Top-rated non-financial company debt of 1 year or less"]],   /* a DO / DON'T picture is one step now: its lists are under the rule's Details */ ["bfqd48", "Also: Qualification and Registration Committee:", ["means RIBO's Manager"]]]);
    if (held.length) bad(held.slice(0, 8).join("; "));
    // a real tap opens it, and the full line is on the screen, inside the picture
    await p.evaluate(() => { const q = Q.concat(MQ).find(x => qid(x.q) === "d82zl4"); deck = [q]; i = 0; answered = false; try { figSeen.clear(); } catch (e) {} render(); });
    await tap(p, s, `#quiz .opts .opt[data-oi="${await p.evaluate(() => (deck[0].a + 1) % 4)}"]`); await W(500);
    await p.evaluate(() => { const e = document.querySelector("#quiz .fb > .qpic .sp"); e.STEP.go(e.STEP.n - 1); e.querySelector(".spm").scrollIntoView({ block: "center" }); }); await W(200);
    await tap(p, s, "#quiz .fb > .qpic .sp .spm > summary"); await W(300);
    const fam = () => p.evaluate(() => { const e = document.querySelector("#quiz .fb > .qpic .sp"), st = [...e.querySelectorAll(".sps")][1], m = st.querySelector(".spm"), k = m && m.querySelector(".spk"), r = k ? k.getBoundingClientRect() : null, pr = e.getBoundingClientRect();
      return { cap: st.querySelector(".spc").textContent, n: st.querySelectorAll(".spm").length, open: !!(m && m.open), full: k ? k.textContent : "", inside: !!r && r.height > 10 && r.left >= pr.left - 1 && r.right <= pr.right + 1 && r.right <= document.documentElement.clientWidth,
        sum: m ? Math.round(m.querySelector("summary").getBoundingClientRect().height) : 0, sx: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
    let a = await fam(); const W35 = t => t.trim().split(/\s+/).length - 1;
    if (!a.open || !a.inside || a.sx > 0) bad(`after a tap on Details: ${JSON.stringify({ open: a.open, inside: a.inside, sideways: a.sx })}`);
    if (a.sum < 30) bad(`the Details tap is ${a.sum} px tall`);
    if (!/^2\. Section 4: Accident benefits: Your own injuries, whoever caused the accident\./.test(a.cap) || W35(a.cap) > 35 || !a.full.includes("(OAP 1, 4.1.1)")) bad(`Section 4 caption: "${a.cap.slice(0, 80)}" (${W35(a.cap)} words)`);
    // a tap on another box swaps the caption and its Details together; a second tap brings the answer's line back
    const box = await p.evaluate(() => [...document.querySelectorAll("#quiz .fb .fg1 .fgb")].findIndex(x => /^7 · Your car/.test(x.firstChild.textContent.trim())));
    if (box < 0) bad("no Section 7 box in the Section 4 picture");
    else { await tap(p, s, `#quiz .fb .fg1 .fgb >> nth=${box}`); await W(300); a = await fam();
      if (!/^2\. Section 7: Loss or damage to your car: Collision: hitting something/.test(a.cap) || W35(a.cap) > 35 || a.n !== 1 || a.open || !a.full.includes("only damage DCPD doesn't cover")) bad(`after a tap on the Section 7 box: ${JSON.stringify({ cap: a.cap.slice(0, 60), words: W35(a.cap), details: a.n, open: a.open })}`);
      await tap(p, s, `#quiz .fb .fg1 .fgb >> nth=${box}`); await W(300); a = await fam();
      if (!/^2\. Section 4: /.test(a.cap) || a.n !== 1 || !a.full.includes("(OAP 1, 4.1.1)")) bad(`a second tap shows "${a.cap.slice(0, 50)}" with ${a.n} Details`); }
    // topic grids: every line shown is 35 words or fewer; a long one opens in full under Details
    await go(p, "#course"); await W(300);
    const tl = await p.evaluate(() => { const w = t => t.trim().split(/\s+/).length, out = [], labels = []; let long = 0;
      TOPICS.forEach(t => t.groups.forEach(g => g.items.forEach(it => { labels.push(it[0]); const f = STEPS.capFit(it[2], TOPICSHORT[it[0]]); if (w(f[0]) > 35) out.push(`${it[0]}: ${w(f[0])} words`);
        if (f[1]) { long++; if (f[1] !== it[2]) out.push(it[0] + ": Details is not the full line"); } })));
      Object.keys(TOPICSHORT).forEach(k => { if (labels.filter(x => x === k).length !== 1) out.push("a short form for no item: " + k); });
      return { out, long, n: labels.length }; });
    if (tl.out.length || tl.long < 15 || tl.n < 120) bad(`topic lines: ${tl.out.slice(0, 5).join("; ")} (${tl.long} long of ${tl.n})`);
    const chip = async label => { const k = await p.evaluate(label => { document.querySelector("#topicsLesson").open = true; const k = [...document.querySelectorAll("#topicsCourse .tchip")].findIndex(x => x.textContent.trim() === label); if (k >= 0) document.querySelectorAll("#topicsCourse .tchip")[k].scrollIntoView({ block: "center" }); return k; }, label);
      if (k < 0) { bad("no topic chip " + label); return null; } await W(200); await tap(p, s, `#topicsCourse .tchip >> nth=${k}`); await W(300);
      return p.evaluate(label => { const d = document.querySelector("#topicsCourse .tdet"); if (!d) return null; const m = d.querySelector("details.mtap"), ps = d.querySelector("p");
        const fit = STEPS.capFit(TOPICS.flatMap(t => t.groups.flatMap(g => g.items)).find(it => it[0] === label)[2], TOPICSHORT[label])[0], own = ps.textContent.replace(/ \([^)]*\)/g, x => fit.includes(x) ? x : "");
        return { words: own.trim().split(/\s+/).length, same: own === fit, line: ps.textContent, more: !!m, open: !!(m && m.open), full: m ? m.querySelector("p").textContent : "" }; }, label); };
    let c = await chip("Fault Determination Rules");
    if (!c || c.words > 35 || !c.same || !c.more || c.open || !c.full.includes("the ordinary rules of law decide (s. 5 (1), 20 (2))") || !c.full.includes("the diagrams only illustrate them") || /ordinary rules of law/.test(c.line)) bad(`the Fault Determination Rules line: ${JSON.stringify(c).slice(0, 200)}`);
    else { await tap(p, s, "#topicsCourse .tdet details.mtap > summary"); await W(300);
      const o = await p.evaluate(() => { const m = document.querySelector("#topicsCourse .tdet details.mtap"), r = m.querySelector("p").getBoundingClientRect(); return { open: m.open, ok: r.height > 10 && r.left >= 0 && r.right <= document.documentElement.clientWidth, sx: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
      if (!o.open || !o.ok || o.sx > 0) bad(`a tap on Details in the topic grid: ${JSON.stringify(o)}`); }
    c = await chip("Advisories"); if (!c || c.more || !/travel advisory/.test(c.line)) bad(`a short topic line: ${JSON.stringify(c).slice(0, 160)}`);
    // explainer notes: four long ones show a short form; what was cut is under Details
    await go(p, "#practice"); await W(300);
    const notes = await p.evaluate(async HOLD => { const Wt = ms => new Promise(r => setTimeout(r, ms)), out = [], w = t => t.trim().split(/\s+/).length;
      for (const [id, must] of HOLD) { const d = document.querySelector(`#xplList [data-xid="${id}"]`); if (!d) { out.push("no explainer " + id); continue; } d.open = true; await Wt(350);
        const n = d.querySelector("p.xsrc"), m = d.querySelector("details.mtap.xmore"), t = n ? n.textContent.replace(/\s*Source:[^]*$/, "") : "";
        if (!n || w(t) > 35) out.push(`${id}: the note is ${w(t)} words`);
        if (!m || m.open) out.push(`${id}: no closed Details under the note`); else must.forEach(x => { if (!m.textContent.includes(x)) out.push(`${id}: Details lost "${x}"`); if (t.includes(x)) out.push(`${id}: "${x}" is on the main screen`); });
        d.open = false; }
      return out; }, [["dcpd-collision-50", ["(6.2, 7.7)"]], ["fault-moves", ["(s. 4 (2))", "Weather and road conditions"]], ["uninsured-car-damage", ["(5.4.4)", "(5.7.1)"]], ["non-earner-18", ["(s. 12 (3) (d))"]]]);
    if (notes.length) bad(notes.slice(0, 6).join("; "));
    // the formula sheet: a Formula line is 50 words or fewer; when a rule applies is in the heading's small line
    const fsh = await p.evaluate(async () => { const t = await (await fetch("formulas.html", { cache: "no-store" })).text(), doc = new DOMParser().parseFromString(t, "text/html"), w = x => x.trim().split(/\s+/).length, out = [];
      const sec = n => [...doc.querySelectorAll("section.f")].find(x => new RegExp("^" + n + "\. ").test(x.querySelector("h2").textContent)), fl = x => [...x.querySelectorAll("p")].find(y => y.querySelector(".lab") && y.querySelector(".lab").textContent === "Formula");
      const all = [...doc.querySelectorAll("section.f")].map(fl); if (all.length !== 8 || all.some(x => !x)) out.push("not 8 Formula lines");
      all.forEach(x => { if (x && w(x.textContent) > 50) out.push(`a Formula line is ${w(x.textContent)} words: "${x.textContent.slice(8, 50)}"`); });
      const s2 = sec(2), s8 = sec(8), sm = x => x.querySelector("h2 small").textContent;
      if (!sm(s2).includes("only in Ontario with at least one other insured car involved") || /only in Ontario/.test(fl(s2).textContent) || w(fl(s2).textContent) > 35) out.push("formula 2: when DC-PD applies is not in the small line");
      if (!s2.textContent.includes("Collision pays the lower of the repair cost and the actual cash value, less the full deductible")) out.push("formula 2 lost the 100% rule");
      if (!sm(s8).includes("Only when you charge a fee and also keep part of the premium") || !sm(s8).includes("Interest on overdue or instalment accounts is not a fee") || /Only when/.test(fl(s8).textContent) || w(fl(s8).textContent) > 35) out.push("formula 8: when it applies is not in the small line");
      return out; });
    if (fsh.length) bad(fsh.join("; "));
    if (!isPhone(s)) return;
    // every picture under every answer, every step; then every explainer step
    const all = await p.evaluate(async () => { const Wt = ms => new Promise(r => setTimeout(r, ms)), w = t => t.trim().split(/\s+/).length, over = [], odd = []; let pics = 0, caps = 0, more = 0, lists = 0, nts = 0; setMode("practice");
      const read = (e, who) => { e.querySelectorAll(".spc").forEach(c => { const t = c.textContent.replace(/^\d+\.\s*/, ""); if (!t.trim()) return; caps++; if (w(t) > 35) over.push(`${who}: ${w(t)} words "${t.slice(0, 50)}"`); });
        e.querySelectorAll(".spm").forEach(m => { const k = m.querySelector(":scope > .spk"); if (!k) return; more++; const c = m.previousElementSibling; if (m.open || !c || !c.classList.contains("spc") || w(k.textContent) <= w(c.textContent) - 1) odd.push(who); });
        e.querySelectorAll(".ablist").forEach(l => { lists++; const d = l.parentElement; if (!d.matches("details.spm") || d.open || !/^The \d+ cases$/.test(d.querySelector("summary").textContent)) odd.push(who + ": an open list"); }); };
      for (const q of Q.concat(MQ)) { deck = [q]; i = 0; right = 0; answered = false; try { figSeen.clear(); } catch (e) {} render(); const o = document.querySelector(`#quiz .opts .opt[data-oi="${(q.a + 1) % q.o.length}"]`); if (!o) continue; o.click(); await Wt(15);
        for (const e of document.querySelectorAll("#quiz .fb .sp")) { if (!e.STEP) continue; pics++; e.STEP.go(e.STEP.n - 1); read(e, qid(q.q)); } }
      let xs = 0, xm = 0;
      for (const d of document.querySelectorAll("#xplList [data-xid]")) { d.open = true; await Wt(200); const id = d.dataset.xid; d.querySelectorAll(".sp").forEach(e => read(e, "explainer " + id));
        const h = [d, ...d.querySelectorAll("*")].find(e => typeof e.xplSteps === "function"); if (h) for (const st of h.xplSteps()) { if (st.before) st.before(); await Wt(0); const c = d.querySelector(".xcap .xdpop .xsay"); if (!c) continue; xs++; const own = (t, src) => t.replace(/ \(([^)]*)\)/g, g => src.includes(g) ? g : "");   // the page adds an abbreviation's long form at its first mention: not the line's own words
          // task 362: the slide carries the step; under it only the step number and the cite show, the full line waits behind "Details"
          const vis = (d.querySelector(".xcap .xcite") || {}).textContent || ""; if (w(vis) > 35) over.push(`explainer ${id}: its cite line is ${w(vis)} words`);
          if (getComputedStyle(c.closest(".xdpop")).display !== "none" || own(c.textContent, st.text) !== st.text) odd.push(`explainer ${id}: Details of a step line`); if (w(st.text) > 35) xm++; }
        const nt = d.querySelector("p.xsrc"); if (nt) { nts++; const t = nt.textContent.replace(/\s*Source:[^]*$/, ""); if (t.trim() && w(t) > 35) over.push(`explainer ${id}: its note is ${w(t)} words`); }
        d.open = false; }
      return { pics, caps, more, xs, xm, lists, nts, over: [...new Set(over)], odd: [...new Set(odd)] }; });
    console.log("      word caps read: " + JSON.stringify({ pictures: all.pics, captions: all.caps, details: all.more, lists: all.lists, explainerSteps: all.xs, longExplainerSteps: all.xm, notes: all.nts }));
    if (all.pics < 500 || all.caps < 1000 || all.more < 30 || all.lists < 1 || all.xs < 40 || all.xm < 5 || all.nts < 12) bad(`read too little: ${JSON.stringify({ pictures: all.pics, captions: all.caps, details: all.more, lists: all.lists, explainerSteps: all.xs, longExplainerSteps: all.xm, notes: all.nts })}`);
    if (all.over.length) bad(`${all.over.length} captions over 35 words: ${all.over.slice(0, 6).join("; ")}`);
    if (all.odd.length) bad(`Details that are not right under a caption, or no longer than it: ${all.odd.slice(0, 6).join(", ")}`);
  },

  // task 532, row 1: each question was centred on the screen, so the › arrow stood in another place after 52 of 59 taps on a phone. Every question starts
  // right under the timer bar now, and the bar and its arrows never move
  "Mocks: the arrows stay in one place from question to question (task 532)": async (p, s, bad) => {
    for (const [set, taps] of [["exam2", 40], ["gaps", 24]]) {   // Gaps: 25 questions, a page too short to scroll on a computer until it was made as tall as the screen
    await go(p, "#practice"); await p.evaluate(set => { setMode("mock"); mockStart(set); }, set); await W(500);
    const at = () => p.evaluate(() => { const R = q => document.querySelector(q).getBoundingClientRect(), a = R("#mNextT"), h = R("#mockUI .mockhead"), c = R("#mockUI .qcard"); return { x: Math.round(a.left), y: Math.round(a.top), gap: Math.round(c.top - h.bottom), under: Math.round(h.top - document.querySelector("nav.tabs").getBoundingClientRect().bottom), cur: mock.cur }; });
    const a0 = await at(), moved = [], gaps = []; const b = await p.locator("#mNextT").boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2;
    // the finger (or the mouse) stays where it is and taps 40 times; half of the questions are answered on the way
    for (let k = 0; k < taps; k++) { if (k % 2) { await tap(p, s, "#mockUI .opts .opt"); await W(40); } if (isPhone(s)) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await W(120); const q = await at(); if (q.cur !== k + 1) { bad(`tap ${k + 1} in the same place did not go on (question ${q.cur + 1})`); break; } if (Math.abs(q.x - a0.x) > 1 || Math.abs(q.y - a0.y) > 1) moved.push(q.cur + 1); if (q.gap < 4 || q.gap > 16 || Math.abs(q.under) > 8) gaps.push(q.cur + 1 + ": " + q.gap + "/" + q.under); }
    if (moved.length) bad(`${set}: the arrow moves on ${moved.length} of ${taps} questions: ${moved.slice(0, 10).join(", ")}`); if (gaps.length) bad(`the question is not right under the timer bar on ${gaps.length}: ${gaps.slice(0, 5).join(", ")}`);
    const far = set === "gaps" ? 9 : 90; await p.evaluate(n => { document.querySelectorAll("#mockUI .navgrid button")[n].click(); }, far); await W(200); const g = await at(); if (g.cur !== far || g.y !== a0.y || g.gap < 4 || g.gap > 16) bad(set + ", a jump from the number grid: " + JSON.stringify(g));
    await p.evaluate(() => { mockLeave(); setMode("practice"); }); }
  },
  // task 532: with the arrows in one place, four quick taps on › went 114, 115, confirm, finished: scored before "2 not answered" could be read
  "Mocks: quick taps on the arrow, or a held key, never finish the mock (task 532)": async (p, s, bad) => {
    const open = async () => { await go(p, "#practice"); await p.evaluate(() => { if (mock) mockLeave(); setMode("mock"); mockStart("exam1"); mock.ans = mock.ans.map((_, k) => k < 113 ? 0 : null); mock.cur = 112; saveMock(); mockRender(); mockToCard(); }); await W(400); };
    const st = () => p.evaluate(() => ({ on: !!mock && !mock.done, armed: !!mock && mock.armed, cur: mock ? mock.cur : -1, line: (document.querySelector("#mockUI .mleft") || {}).textContent || "", seen: (r => !!r && r.top >= 0 && r.bottom <= innerHeight)((document.querySelector("#mFinish") || { getBoundingClientRect() { return null; } }).getBoundingClientRect()), foc: document.activeElement.id }));
    const is = (r, what) => { if (!r.on) bad(what + " finished the mock"); else if (!r.armed || r.cur !== 114 || !/^2 not answered: 114, 115\b/.test(r.line) || !r.seen || r.foc !== "mFinish") bad(`${what}: ${JSON.stringify(r)}`); };
    for (const sel of ["#mNextT", "#mNext"]) for (const gap of [40, 180]) { await open(); const b = await p.locator(sel).boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2;
      // four taps on the same spot of the screen for ›; "Next" moves with the question, so it is tapped where it stands
      for (let k = 0; k < 4; k++) { if (sel === "#mNext") await p.evaluate(() => document.querySelector("#mNext").click()); else if (isPhone(s)) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); await W(gap); } await W(400); is(await st(), `four taps on ${sel}, ${gap} ms apart`); }
    // scrolled back up to the question, Finish shows the line again
    await p.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); await W(150); await tap(p, s, "#mNext"); await W(500); is(await st(), "Finish once more, from the question");
    if (!isPhone(s)) { for (const key of ["Enter", "ArrowRight"]) { await open(); await p.evaluate(() => { document.activeElement.blur(); }); for (let k = 0; k < 4; k++) { await p.keyboard.press(key); await W(120); } await W(500); is(await st(), `four quick presses of ${key}`);
        await open(); await p.evaluate(() => { document.activeElement.blur(); mock.cur = 114; mockRender(); }); for (let k = 0; k < 20; k++) { await p.keyboard.down(key); await W(40); } await p.keyboard.up(key); await W(400); is(await st(), `${key} held down`); }
      await p.keyboard.press("ArrowRight"); await W(200); is(await st(), "the → key on the confirm"); await p.keyboard.press("Enter"); await W(600); if ((await st()).on) bad("Enter on the confirm does not finish"); }
    else { await tap(p, s, "#mFinish"); await W(600); if ((await st()).on) bad("the confirm does not finish"); }
    await p.evaluate(() => { mock = null; store.set(MOCKSAVE.KEY, null); setMode("practice"); });
  },
  // task 532: the time ran out with the exam book open, and the book stayed over the result
  "Mocks: the exam book shuts when the mock ends, by time, by Finish or by leaving (task 532)": async (p, s, bad) => {
    for (const how of ["time", "finish", "leave"]) { await go(p, "#practice"); await p.evaluate(() => { setMode("mock"); mockStart("gaps"); mock.ans = mock.ans.map(() => 0); saveMock(); mockRender(); }); await W(300);
      await tap(p, s, "#mBook"); await settle(p, 3000, () => document.querySelector("#side .srcpages canvas, #side .srcpages img")); if (await p.evaluate(() => document.getElementById("side").hidden)) return bad("the exam book did not open");
      await p.evaluate(how => { if (how === "time") mock.end = Date.now() - 10; else if (how === "finish") mockFinish(); else mockLeave(); }, how); await W(1600);
      const r = await p.evaluate(() => { const ui = document.querySelector("#mockUI .qcard").getBoundingClientRect(), h = document.elementFromPoint(innerWidth / 2, Math.max(ui.top + 20, 130)); return { shut: document.getElementById("side").hidden, on: !!mock && !mock.done, top: Math.round(ui.top), hit: !!h && !h.closest("#side"), score: /\b\d+ of 25\b/.test(document.getElementById("mockUI").textContent) }; });
      if (r.on || !r.shut || !r.hit || (how !== "leave" && !r.score)) bad(`${how}: ${JSON.stringify(r)}`); }
    // what is open on another tab when the time runs out is the student's reading there: it stays
    await p.evaluate(() => { setMode("mock"); mockStart("gaps"); location.hash = "#course"; }); await W(400); await p.evaluate(() => { SIDE.opcf(); mock.end = Date.now() - 10; }); await W(1500); if (await p.evaluate(() => document.getElementById("side").hidden)) bad("the time running out shuts the panel on another tab");
    await p.evaluate(() => { SIDE.close(); mock = null; store.set(MOCKSAVE.KEY, null); setMode("practice"); });
  },
  // task 532: "Finish" on the last question used to throw the page 806 px down to a confirm under the numbers. Now it lands where the unanswered ones are named,
  // the confirm next to that line and the number grid right below, all under the timer bar.
  "Mocks: Finish lands on the unanswered numbers, the confirm beside them (task 532)": async (p, s, bad) => {
    for (const [set, open, want] of [["exam1", [110, 111, 114], /^3 not answered: 111, 112, 115\b/], ["gaps", [], /^All 25 are answered/], ["exam1", [...Array(24).keys()], /^24 not answered: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12 and 12 more/]]) for (const sel of ["#mNext", "#mFinish"]) {
      await go(p, "#practice");
      await p.evaluate(([set, open]) => { setMode("mock"); mockStart(set); mock.ans = mock.ans.map((_, k) => open.includes(k) ? null : mock.orders[k][0]); mock.cur = mock.qs.length - 1; saveMock(); mockRender(); mockToCard(); }, [set, open]); await W(400);
      if (await p.$("#mockUI .mleft")) bad("the unanswered line shows before Finish");
      await tap(p, s, sel); await W(900);
      const r = await p.evaluate(() => { const R = q => { const e = document.querySelector(q); return e && e.getBoundingClientRect(); }, l = R("#mockUI .mleft"), f = R("#mFinish"), g = R("#mockUI .navgrid"), h = R("#mockUI .mockhead"), b = document.querySelector("#mFinish");
        return l && { t: document.querySelector("#mockUI .mleft").textContent.trim(), under: Math.round(l.top - h.bottom), fin: Math.round(f.top - l.bottom), grid: Math.round(g.top - f.bottom), row: Math.round(document.querySelector("#mockUI .navgrid button").getBoundingClientRect().bottom), fb: Math.round(f.bottom), n: document.querySelectorAll("#mFinish").length, ih: innerHeight, foc: document.activeElement === b, end: scrollY + innerHeight >= document.documentElement.scrollHeight - 1 }; });
      if (!r) { bad(`${sel}: no line with the unanswered questions`); continue; }
      if (!want.test(r.t)) bad(`${sel}: the line reads "${r.t}"`);
      if (r.under < 0 || (r.under > 24 && !r.end) ||   // a short page ends before the line reaches the bar: all of it is on the screen then
         r.fin < 0 || r.fin > 24 || r.grid < 0 || r.grid > 32 || r.fb > r.ih || r.row > r.ih || r.n !== 1 || !r.foc) bad(`${sel}: line, confirm and numbers should stand together under the timer bar: ${JSON.stringify(r)}`);
      await tap(p, s, "#mockUI .navgrid button:nth-child(21)"); await W(500); const b = await p.evaluate(() => ({ cur: mock.cur, armed: mock.armed, l: !!document.querySelector("#mockUI .mleft"), below: document.querySelector("#mFinish").getBoundingClientRect().top > document.querySelector("#mockUI .navgrid").getBoundingClientRect().bottom - 1 }));
      if (b.cur !== 20 || b.armed || b.l || !b.below) bad(`${sel}: a tap on number 21: ${JSON.stringify(b)}`);
      await p.evaluate(() => { mockLeave(); setMode("practice"); });
    }
  },
  // task 532: the list of mocks starts with the full exams (they stood 1,355 px down a phone's page), and their buttons come before the small print
  "Mocks: the full exams come first in the list (task 532)": async (p, s, bad) => {
    await go(p, "#practice"); await tap(p, s, "#m-mock"); await W(400);
    const r = await p.evaluate(() => ({ h: [...document.querySelectorAll("#mockUI h4.mpick")].map(x => x.textContent), b: [...document.querySelectorAll("#mockUI .rowbtns button")].map(x => x.textContent.slice(0, 13)), main: [...document.querySelectorAll("#mockUI .rowbtns .btn:not(.ghost)")].map(x => x.textContent),
      y: Math.round(document.querySelector("#mSets button").getBoundingClientRect().bottom + scrollY), page: innerHeight, p: document.querySelector("#mSets").compareDocumentPosition([...document.querySelectorAll("#mockUI p")].find(x => /draws 115 questions/.test(x.textContent))) & Node.DOCUMENT_POSITION_FOLLOWING }));
    if (!/^Full mock exams/.test(r.h[0]) || r.b[0] !== "Mock exam 1") bad(`the list starts with "${r.h[0]}", first button "${r.b[0]}"`);
    if (isPhone(s) && r.y > r.page) bad(`the first full mock is at ${r.y}px on a ${r.page}px screen`);
    if (!r.p) bad("the small print stands before the full mocks' buttons");
    if (r.main.length !== 1 || r.main[0] !== "Mock exam 1") bad("one main button, the first full exam not taken yet; it is: " + r.main.join(" | "));
    // taken once: the next one is the main button; with a saved run, Resume is
    await p.evaluate(() => { log.mocks = [{ t: Date.now(), pct: 70, used: 1, set: "exam1" }]; mockIntro(); }); let m = await p.evaluate(() => [...document.querySelectorAll("#mockUI .rowbtns .btn:not(.ghost)")].map(x => x.textContent)); if (m.join() !== "Mock exam 2") bad("after Mock exam 1 the main button is " + m.join(" | "));
    await p.evaluate(() => { mockStart("gaps"); mock = null; setMode("practice"); setMode("mock"); }); m = await p.evaluate(() => [...document.querySelectorAll("#mockUI .rowbtns .btn:not(.ghost)")].map(x => x.textContent)); if (m.join() !== "Resume your unfinished exam") bad("with an unfinished exam the main button is " + m.join(" | "));
    await p.evaluate(() => { mockLeave(); setMode("practice"); });
  },
  // task 331 (named "Finish" since task 532): on the last question of a mock, "Finish" and the › arrow in the top bar are "Finish and see my score" itself: the same confirm
  // (the one tap that guards a slip of the finger), then the score. Before the last question they stay Next. Seen on the Gaps mini mock, all answered.
  "Mocks: on the last question Finish and › finish like Finish and see my score, same confirm": async (p, s, bad) => {
    for (const [sel, name, skip] of [["#mNext", "Finish", 0], ["#mNextT", "the › arrow", 0], ["#mFinish", "Finish and see my score", 0], ["#mNext", "Finish with 3 unanswered", 3]]) {
      await go(p, "#practice");
      await p.evaluate(skip => { setMode("mock"); mockStart("gaps"); mock.ans = mock.ans.map((_, k) => k < skip ? null : mock.orders[k][0]); mock.cur = mock.qs.length - 2; saveMock(); mockRender(); }, skip); await W(400);
      const st = () => p.evaluate(() => { const f = document.querySelector("#mFinish"), r = f ? f.getBoundingClientRect() : null, ui = document.querySelector("#mockUI");
        return { run: !!document.querySelector("#mockUI .qcard #mNext"), cur: typeof mock === "object" && mock ? mock.cur : -1, n: typeof mock === "object" && mock ? mock.qs.length : 0, armed: !!(mock && mock.armed), done: !!(mock && mock.done),
          next: (document.querySelector("#mNext") || {}).textContent || "", arr: (document.querySelector("#mNextT") || { getAttribute() { return ""; } }).getAttribute("aria-label"), fin: f ? f.textContent : "",
          seen: !!r && r.top >= 0 && r.bottom <= innerHeight + 1, score: /\b\d+ of 25\b/.test(ui.textContent), last: (store.get("ribo-mock-last", {}).gaps || {}).t || 0 }; });
      if (sel !== "#mFinish") { const a = await st(); if (a.next !== "Next" || a.arr !== "Next question") bad(`${name}: before the last question the buttons read "${a.next}" and "${a.arr}"`);
        await tap(p, s, sel); await W(400); const b = await st(); if (b.cur !== b.n - 1 || b.armed || b.done || !b.run) bad(`${name}: before the last question it did not just go on (question ${b.cur + 1} of ${b.n})`); }
      else await p.evaluate(() => { mock.cur = mock.qs.length - 1; saveMock(); mockRender(); });
      await W(200); const c = await st(), t0 = c.last;   // an earlier case saved a result: only a newer one counts
      if (c.cur !== c.n - 1 || c.next !== "Finish" || c.fin !== "Finish and see my score") { bad(`${name}: the last question reads "${c.next}" and "${c.fin}"`); continue; }
      await tap(p, s, sel); await W(500); const d = await st();
      if (d.done || !d.run || d.last > t0) bad(`${name}: the first tap finished the mock with no confirm`);
      if (!d.armed || d.fin !== `Confirm: finish now (${skip} unanswered)`) bad(`${name}: the first tap on the last question shows "${d.fin}", not the confirm`);
      if (!d.seen) bad(`${name}: the confirm button is not on the screen after the first tap`);
      // the same button again never finishes (task 532): only the confirm does
      if (sel !== "#mFinish") { await tap(p, s, sel); await W(500); const d2 = await st(); if (!d2.run || d2.done || !d2.armed || !d2.seen || d2.last > t0) bad(`${name}: a second tap on it finished the mock or lost the confirm`); }
      await tap(p, s, "#mFinish"); await W(900); const e = await st();
      if (e.run || !e.score || !(e.last > t0)) bad(`${name}: the tap on the confirm did not finish the mock (score on the page: ${e.score}, result saved: ${e.last > t0})`);
    }
  },
  // task 457: a random mock is saved by each question's place in Q. Parking two questions moved 350 others, so an unfinished mock would have come back
  // with other questions against its answers. Mocks are saved by id since task 478 (next check); the order still matters for the saves made before.
  "Question places: no question moves (tasks 457, 462)": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(() => { const ids = Q.map(q => q.id); return { back: ["kdc85r", "cdc150"].map(x => ids.lastIndexOf(x) + (ids.indexOf(x) === ids.lastIndexOf(x) ? "" : " twice")), notes: Q.filter(q => ["kdc85r", "cdc150"].includes(q.id)).filter(q => q.o[q.a].startsWith("OPCF 27B") && /written agreements/.test(q.e) && /OPCF 27B, 2\.1, 3\.2/.test(q.e)).length,
      at: [["6tq6vo", 181], ["1onkixq", 258], ["hzd9p0", 270]].filter(([id, k]) => ids[k] !== id).map(x => x.join(" not at ")), last: ids.indexOf(Q.find(q => q.q.startsWith("During one policy term, Priya's insurer")).id), swap: [Q[166].q, Q[454].q] }; });
    // task 462: the two OPCF 27B questions are asked again, with their old ids, after every other question
    if (r.back.join() !== "651,652" || r.notes !== 2) bad(`the two OPCF 27B questions are at ${r.back.join(" and ")}, not 651 and 652; ${r.notes} of 2 explain the written agreement`);
    if (r.at.length || r.last !== 515) bad(`questions moved: ${r.at.join("; ")}; the live bank's last one is at ${r.last}, not 515`);
    // every place, not only questions.js's own: the law questions join the list too, and four new questions once moved all 131 of them. The fingerprint is the
    // order of the live bank (647 questions) before task 461, places 166 and 454 left out. If it differs, a question moved or lost its id: fix that, not this line
    const live = await p.evaluate(() => { const ids = Q.map(q => q.id); [166, 454].forEach(k => ids[k] = "-"); const s = ids.slice(0, 647).join(" "); let h = 5381; for (let k = 0; k < s.length; k++) h = ((h << 5) + h + s.charCodeAt(k)) >>> 0;
      return { h: h.toString(36), law: Q.map((q, k) => q.law ? k : -1).filter(k => k >= 0) }; });
    if (live.h !== "rw9tca") bad(`the first 647 places are not the live bank's (${live.h}); law questions at ${live.law[0]} to ${live.law[live.law.length - 1]}, not 516 to 646`);
    if (!/^Which of these needs auto insurance/.test(r.swap[0]) || !/^A client takes the pedals off an e-bike/.test(r.swap[1])) bad("places 166 and 454: " + r.swap.map(x => x.slice(0, 40)).join(" | "));
  },
  // task 478: an unfinished mock is saved by question id. A save by place (every version until then) is turned into ids once, and an answer stays only where
  // it is certain which question it was given to. Real 115-question mocks, drawn from the lists that were live; the last two lines of the table are the
  // live bank of December 20 to 22 and today's own.
  "Mocks: saved by question id; an old save keeps only the answers that are certain (task 478)": async (p, s, bad) => {
    await p.addInitScript(() => { window.T478 = { N: { gen: 29, auto: 29, hab: 29, com: 23, trv: 5 }, un: (L, qs) => qs.filter(x => !L.every(a => a[x].id && a[x].id === L[0][x].id)).length,   // the places where the lists that fit don't agree
      draw(n, want, must = []) { const at = MOCKSAVE.list(MOCKSAVE.LISTS[n], Q); for (let r = 0; r < 4000; r++) { const qs = []; for (const d in this.N) { const m = must.filter(k => at[k].d === d); qs.push(...m, ...shuffle(at.map((x, k) => x.d === d && !m.includes(k) ? k : -1).filter(k => k >= 0)).slice(0, this.N[d] - m.length)); }
        if (want(MOCKSAVE.possible(qs, Q), qs)) return { qs, ids: qs.map(k => at[k].id) }; } return null; },
      save(x, set) { return { set: set || null, qs: x.qs, orders: x.qs.map(() => [3, 1, 0, 2]), ans: x.qs.map((q, k) => k % 6 === 5 ? null : k % 4), flags: x.qs.map((q, k) => k % 7 === 0), cur: 8, ms: 108e5, end: Date.now() + 6e6, done: false, armed: false }; } }; });
    await go(p, "#practice");
    const fp = await p.evaluate(() => Object.keys(MOCKSAVE.FP).filter(k => k !== "n" && MOCKSAVE.print(k === "Q" ? Q : SETS[k].q, k === "Q" ? MOCKSAVE.FP.n : SETS[k].q.length) !== MOCKSAVE.FP[k])); if (fp.length) return bad(`questions or options changed since the table was made (${fp}): run node tools/mock-places.mjs`);
    const put = (n, must, uniq) => p.evaluate(([n, must, uniq]) => { const x = T478.draw(MOCKSAVE.LISTS.length + n, (L, qs) => T478.un(L, qs) <= 10 && (uniq ? L.length === uniq : L.length > 2), must); if (!x) return null; const o = T478.save(x); localStorage.removeItem("ribo-mock-save"); localStorage.setItem("ribo-mock-run", JSON.stringify(o)); return { ...o, ids: x.ids, changed: MOCKSAVE.CHANGED, un: MOCKSAVE.convert(o, Q, SETS, null).ids.map((x, k) => x === null ? k : -1).filter(k => k >= 0) }; }, [n, must, uniq]);
    const back = async () => { await p.reload(); await W(1100); return p.evaluate(() => { const s = JSON.parse(localStorage.getItem("ribo-mock-save") || "null"), by = {}; Q.forEach(q => by[q.id] = q); const mix = {}; ((s && s.ids) || []).forEach(id => { const d = (by[id] || {}).d; mix[d] = (mix[d] || 0) + 1; });
      return { old: localStorage.getItem("ribo-mock-run"), s, mix, run: !!mock && !mock.done, n: mock && mock.qs.length, cur: mock && mock.cur, onScreen: mock ? mq(mock.cur).id : "", note: (document.querySelector("#mockUI .mlost") || {}).textContent || "", hid: (() => { const m = document.querySelector("#mockUI .mlost"), h = document.querySelector("#mockUI .mockhead"); if (!m) return false; const b = m.getBoundingClientRect(); return b.top < h.getBoundingClientRect().bottom - 1 || b.bottom > innerHeight; })(), wide: document.scrollingElement.scrollWidth > innerWidth + 1 }; }); };
    const same = (o, r, name) => { if (!r.s) return bad(`${name}: the save is gone`); if (r.old) bad(`${name}: the old save is still there`); if (!r.run || r.n !== 115 || r.cur !== 8 || r.onScreen !== r.s.ids[8]) bad(`${name}: it doesn't resume at question 9 of 115 (${r.n}, ${r.cur})`);
      if (new Set(r.s.ids).size !== 115 || JSON.stringify(r.mix) !== JSON.stringify(Object.fromEntries(Object.keys(r.mix).map(d => [d, { gen: 29, auto: 29, hab: 29, com: 23, trv: 5 }[d]])))) bad(`${name}: a question twice, or another mix: ${JSON.stringify(r.mix)}`); if (r.wide) bad(`${name}: sideways scroll`); if (r.hid) bad(`${name}: the line about blank questions is under the timer or off the screen`);
      let kept = 0, wrong = 0, lost = []; o.ids.forEach((id, k) => { if (r.s.ids[k] === id && !o.un.includes(k)) { kept++; const gone = o.changed.includes(id + ":" + o.ans[k]); if (gone) lost.push(k); if (r.s.ans[k] !== (gone ? null : o.ans[k]) || r.s.flags[k] !== o.flags[k] || r.s.orders[k].join() !== o.orders[k].join()) wrong++; } else { if (r.s.ans[k] !== null || r.s.flags[k]) wrong++; if (o.ans[k] !== null || o.flags[k]) lost.push(k); } });
      if (wrong) bad(`${name}: ${wrong} answers or flags are not their question's own`); const said = [...(r.s.blank || []), ...(r.s.fresh || [])].sort((a, b) => a - b), must = [...new Set([...lost, ...o.un])].sort((a, b) => a - b); if (said.join() !== must.join() || (r.s.fresh || []).join() !== o.un.join()) bad(`${name}: the blank or new questions are ${said}, not ${must}`); return kept; };
    // the live bank before task 461, places 166 and 454 in it (the two OPCF 27B questions, at 651 and 652 now). Their subject changed with the swap, so the mix
    // rules today's list out and both are certain. The list of December 19 always fits too: only the six places it held other questions at can come back blank
    let o = await put(-2, [166, 454], 2), r; if (!o) return bad("no mock drawn from the live bank fits only two lists");
    if (o.ids[o.qs.indexOf(166)] !== "kdc85r" || o.ids[o.qs.indexOf(454)] !== "cdc150") bad("the table doesn't have the live bank's places 166 and 454");
    r = await back(); if (same(o, r, "a save by the live version") !== 115 - o.un.length || o.un.some(k => ![24, 116, 118, 319, 321, 567].includes(o.qs[k]))) bad("a save by the live version: uncertain at places " + o.un.map(k => o.qs[k]));
    const again = await back(); if (JSON.stringify(again.s) !== JSON.stringify(r.s)) bad("a second load changed the save");
    // today's list, with the four questions added since
    o = await put(-1, [647, 166], 1); if (!o) return bad("no mock drawn from today's list is certain"); r = await back(); if (same(o, r, "a save by the last version by place") !== 115) bad("a save by the last version by place lost questions");
    // a tab closed halfway: the new save is written, the old one still there
    await p.evaluate(o => localStorage.setItem("ribo-mock-run", JSON.stringify(o)), o); r = await back(); if (same(o, r, "closed halfway") !== 115) bad("closed halfway: answers lost");
    // more lists fit: only the places where all of them agree stay, and the learner is told which are blank
    o = await put(-2, [166, 24], 0); if (o) { r = await back(); const kept = same(o, r, "several lists possible"); if (kept > 114) bad("several lists possible: place 24 was guessed"); if (!/^The site was updated during your mock\..*(are new ones: \d+(, \d+)*( and more)?\. Please answer them|is a new one: please answer it)/.test(r.note)) bad("the learner isn't told which questions are new: " + r.note); }
    // unknown list (the fingerprint differs), a mix no list gives, a broken save, a fixed mock's changed slot
    const c = await p.evaluate(() => { const x = T478.draw(MOCKSAVE.LISTS.length - 1, () => true), o = T478.save(x), C = (o, q = Q, w = null) => MOCKSAVE.convert(o, q, SETS, w), nul = r => r === null, e = T478.save({ qs: SETS.exam3.q.map((q, k) => k) }, "exam3"), w = T478.save({ qs: [0, 1, 2] }, "weak");
      return { other: nul(C(o, [Q[1], Q[0], ...Q.slice(2)])), mix: nul(C({ ...o, qs: o.qs.map((x, k) => k) })), broken: [C({ ...o, ans: [1] }), C({ ...o, qs: null }), C({ set: "exam9", ...e, set: "exam9" })].filter(Boolean).length, e3: C(e).ids.map((x, k) => x === SETS.exam3.q[k].id ? -1 : k).filter(k => k >= 0).join(),
        weak: C(w, Q, { t: w.end - w.ms, ids: ["a", "b", "c"] }).ids.join(), weakOld: nul(C(w, Q, { t: 5, ids: ["a", "b", "c"] })),
        many: (() => { const x = T478.draw(MOCKSAVE.LISTS.length - 2, (L, qs) => T478.un(L, qs) > 10, [166, 24]); return !x || nul(C(T478.save(x))); })() }; });
    if (!c.other || !c.mix || !c.weakOld || !c.many) bad(`a save nobody can place was converted: ${JSON.stringify(c)}`); if (c.broken) bad("a broken save was converted"); if (c.e3 !== "67") bad(`exam 3: slots ${c.e3} come back empty, not only 67`); if (c.weak !== "a,b,c") bad(`weak-topics mock: ${c.weak}`);
    // on screen such a save stays exactly as it was, no other mock opens in its place, and one sentence says so
    const u = await p.evaluate(() => { const o = T478.save(T478.draw(MOCKSAVE.LISTS.length - 1, () => true)); o.qs = o.qs.map((x, k) => k); localStorage.removeItem("ribo-mock-save"); const t = JSON.stringify(o); localStorage.setItem("ribo-mock-run", t); return t; });
    await p.reload(); await W(1100); const z = await p.evaluate(() => { setMode("mock"); const m = document.querySelector("#mockUI .mlost"); return { run: !!mock, old: localStorage.getItem("ribo-mock-run"), now: localStorage.getItem("ribo-mock-save"), resume: !!document.querySelector("#mResume"), note: m && m.offsetHeight ? m.textContent : "", wide: document.scrollingElement.scrollWidth > innerWidth + 1 }; });
    if (z.run || z.old !== u || z.now || z.resume || z.wide || !/can't be opened, because we can't tell for sure which questions it had; it is kept on this device as it was\./.test(z.note)) bad("a save nobody can place: " + JSON.stringify({ ...z, old: z.old === u }));
    await p.evaluate(() => localStorage.removeItem("ribo-mock-run"));
    // v301's own rule needs all three: the start after its release, the mark of its pages, and its list's mix
    const g = await p.evaluate(() => { const n = MOCKSAVE.LISTS.length, x = T478.draw(n - 1, L => L.length > 2, [24]), k = x.qs.indexOf(24), y = T478.draw(n - 2, (L, qs) => !L.some(a => a.length === 653) && T478.un(L, qs) <= 10, [166, 454]), at = (x, t) => MOCKSAVE.convert({ ...T478.save(x), end: t + 108e5 }, Q, SETS, null), sure = c => !!c && c.ids[k] !== null, F = MOCKSAVE.FROM, out = [];
      localStorage.removeItem(MOCKSAVE.MARK); out.push(sure(at(x, F))); localStorage.setItem(MOCKSAVE.MARK, "1"); out.push(sure(at(x, F - 1)), sure(at(x, F)), at(y, F).ids.includes("kdc85r")); localStorage.removeItem(MOCKSAVE.MARK); return out.join(); });
    if (g !== "false,false,true,true") bad("v301's rule: no mark, too early, all three, another mix: " + g);
    // saved by id: one question removed from the site, one moved. The removed one gives way to an unanswered one, the moved one keeps its answer
    const m = await p.evaluate(() => { mock = null; mockStart(); mock.ans = mock.ans.map((a, k) => k % 4); mock.flags[3] = true; mock.cur = 5; saveMock(); const s = JSON.parse(localStorage.getItem("ribo-mock-save")), dom = mq(3).d, was = s.ids.slice(); s.ids[3] = "gone478"; localStorage.setItem("ribo-mock-save", JSON.stringify(s));
      Q.push(Q.shift()); const r = mockRead(); const out = { places: "qs" in s, ok: r.ids.filter((x, k) => k !== 3 && (x !== was[k] || Q[r.qs[k]].id !== x || r.ans[k] !== k % 4)).length, new3: r.ids[3] !== "gone478" && Q[r.qs[3]].d === dom && !was.filter((x, k) => k !== 3).includes(r.ids[3]) && r.ans[3] === null && !r.flags[3], blank: r.blank.join(), fresh: r.fresh.join(), cur: r.cur }; Q.unshift(Q.pop());
      mock = savedMock(); mockRender(); out.note = document.querySelector("#mockUI .mlost").textContent; mock.ans[3] = 1; mockRender(); out.after = !!document.querySelector("#mockUI .mlost"); mock = null; store.set("ribo-mock-save", null); return out; });
    if (m.places || m.ok || !m.new3 || m.blank !== "" || m.fresh !== "3" || m.cur !== 5) bad("a removed or a moved question: " + JSON.stringify(m)); if (!/Question 4 is a new one: please answer it\. Your other answers are kept\./.test(m.note) || m.after) bad(`the note: "${m.note}", after answering: ${m.after}`);
    // an option that moved takes its answer along; an option whose text was replaced comes back unanswered
    const v = await p.evaluate(() => { mock = null; mockStart(); mock.ans = mock.ans.map(() => 2); mock.cur = 0; saveMock(); const a = mq(1), b = mq(2), oa = a.o, ob = b.o; a.o = [oa[2], oa[1], oa[0], oa[3]]; b.o = [ob[0], ob[1], "Another answer 478", ob[3]]; const r = mockRead(), again = mockRead(); a.o = oa; b.o = ob; mock = null; store.set("ribo-mock-save", null);
      return [r.ans.slice(0, 4).join(), r.blank.join(), again.ans.slice(0, 4).join(), r.ans.filter(x => x === 2).length].join(" | "); });
    if (v !== "2,0,,2 | 2 | 2,0,,2 | 113") bad("a moved option and a replaced one: " + v);
    // the live version's option "Ask RIBO to decide the value" was replaced: that answer is not kept, the same question's other answers are
    const w = await p.evaluate(() => { const q = Q.find(q => q.o.some(t => /^Appraisal: each side picks an appraiser, and RIBO decides/.test(t))), n = q ? q.o.findIndex(t => /and RIBO decides/.test(t)) : -1, x = T478.draw(MOCKSAVE.LISTS.length - 1, L => L.length === 1, [Q.indexOf(q), 647]), k = x.qs.indexOf(Q.indexOf(q)); return [0, 1, 2, 3].map(a => { const o = T478.save(x); o.ans = o.ans.map(() => a); const c = MOCKSAVE.convert(o, Q, SETS, null); return !c || c.ids[k] === null ? "?" : c.ans[k] === null ? (a === n || MOCKSAVE.CHANGED.includes(q.id + ":" + a) ? "cleared" : "lost") : "kept"; }).join() + (n < 0 ? " no question" : ""); });
    if (!/cleared/.test(w) || !/kept/.test(w) || /lost|\?|no question/.test(w)) bad("a replaced option's answer: " + w);
    // a round and a finished mock go on without a removed question
    const f = await p.evaluate(() => { const ids = Q.slice(0, 8).map(q => q.id); ids[1] = "gone478"; store.set("ribo-round-run", { topic: "smart", ids, i: 4, right: 3, p: null, seed: 7, miss: [[ids[2], 0]], from: null, picks: [0, 1, 2, 3] }); const ok = restoreRound(), out = { ok, n: deck.length, i, right, picks: picks.join() };
      store.set("ribo-round-run", null); setMode("mock"); mockResult({ t: Date.now(), pct: 50, used: 0, set: null, ids: [Q[0].id, "gone478", Q[1].id], ans: [Q[0].a, 1, (Q[1].a + 1) % 4], flags: [false, true, false] }); const u = document.querySelector("#mockUI"); out.res = u.querySelector(".qtext").textContent; out.note = (u.querySelector(".mlost") || {}).textContent; return out; });
    if (!f.ok || f.n !== 7 || f.i !== 3 || f.right !== 2 || f.picks !== "0,2,3") bad("a round with a removed question: " + JSON.stringify(f)); if (!/^1 of 2 correct: 50%/.test(f.res) || !/1 question from this exam is no longer on the site/.test(f.note || "")) bad(`a result with a removed question: "${f.res}", "${f.note}"`);
    // a reworded card keeps its mark
    await p.evaluate(() => { const c = DECKS.book.c.find(c => qid(c[0]) === "1j9t2bv"), old = c[0].replace("visitors' and personal-items benefits within 30 days.", "visitors', housekeeping and personal-items benefits within 30 days (the policy lists housekeeping in both groups)."); store.set("ribo-cards", { ["book|" + old]: { k: 2, t: 1 } }); }); await p.reload(); await W(900);
    const k = await p.evaluate(() => { const c = DECKS.book.c.find(c => qid(c[0]) === "1j9t2bv"), m = store.get("ribo-cards", {}); store.set("ribo-cards", {}); return Object.keys(m).length + " " + JSON.stringify(m["book|" + c[0]]); }); if (k !== '1 {"k":2,"t":1}') bad("the reworded book card lost its mark: " + k);
  },
  // task 332: Section 7 (loss or damage). Three Practice answers keep a condition the audit found missing, two out-of-Ontario answers cite the
  // territory section, and three new Practice questions cover missiles against Specified Perils, the surface of the ground, and what All Perils is.
  // No stem of an existing question changed: the ids below are the ids from before.
  // v301 is the last version that saved a mock by place, so its saves are the most common ones: they must open with the same questions, order and answers.
  // The saves are made by v301's own pages, read from the git history and served in place of today's
  "Mocks: one begun on v301 opens exactly as it was, every kind (task 478)": async (p, s, bad) => {
    const kinds = { html: "text/html", js: "text/javascript", css: "text/css", json: "application/json", svg: "image/svg+xml" }; let old = true, miss = "";
    await p.route(u => u.href.startsWith(BASE), async r => { if (!old) return r.continue(); const f = decodeURIComponent(new URL(r.request().url()).pathname.slice(new URL(BASE).pathname.length)) || "index.html"; if (f === "sw.js") return r.fulfill({ status: 404, body: "" });
      try { r.fulfill({ body: await v301(f), contentType: kinds[f.split(".").pop()] || "application/octet-stream", headers: { "cache-control": "no-store" } }); } catch (e) { if (/\.(html|js)$/.test(f)) miss = miss || f; r.fulfill({ status: 404, body: "" }); } });
    const open = async v => { old = v; await p.goto("about:blank"); await go(p, "#practice"); await p.waitForFunction(() => typeof Q !== "undefined" && Q.length > 600 && typeof mockStart === "function" && !!document.querySelector("#mockUI")); await W(700); return p.evaluate(() => !!window.MOCKSAVE); };
    const look = () => p.evaluate(() => mock && !mock.done ? { set: mock.set, end: mock.end, ms: mock.ms, cur: mock.cur, notes: mock.notes || "", rows: mock.qs.map((x, k) => [mq(k).id, mock.orders[k].map(j => mq(k).o[j]).join("|"), mock.ans[k] === null ? null : mq(k).o[mock.ans[k]], mock.flags[k]]) } : null);
    for (const set of [null, "exam1", "exam2", "exam3", "exam4", "exam5", "gaps", "weak"]) { const name = set || "random";
      if (await open(true)) return bad("the old pages are not v301's"); if (miss) return bad("v301's file isn't in the git history here: " + miss);
      await p.evaluate(set => { localStorage.removeItem("ribo-mock-save"); if (set === "weak") Q.slice(0, 40).forEach((q, k) => record(q, k % 3 === 0)); setMode("mock"); mockStart(set || undefined); mock.ans = mock.ans.map((a, k) => k % 11 === 10 ? null : (k * 7 + (k >> 2)) % 4); mock.flags = mock.flags.map((f, k) => k % 9 === 1); mock.cur = 12; mock.notes = "limit 3 x 200"; saveMock(); }, set);
      const a = await look(); if (!a || !a.rows.length) { bad(`${name}: v301 didn't start it`); continue; }
      if (!(await open(false))) return bad("the new pages didn't load"); const z = await look(), note = await p.evaluate(() => [!!document.querySelector("#mockUI .mlost"), !!localStorage.getItem("ribo-mock-run")].join());
      if (JSON.stringify(a) !== JSON.stringify(z)) bad(`${name}: ${!z ? "it doesn't resume" : a.rows.filter((r, k) => JSON.stringify(r) !== JSON.stringify(z.rows[k])).length + " of " + a.rows.length + " questions differ"}`); if (note !== "false,false") bad(`${name}: a notice, or the old save is still there: ${note}`);
      await p.evaluate(() => { mock = null; localStorage.removeItem("ribo-mock-save"); }); }
    // 100 random ones, with every question answered
    await open(true); const runs = await p.evaluate(() => { const out = []; for (let n = 0; n < 100; n++) { mockStart(); mock.ans = mock.ans.map((a, k) => (k + n) % 4); saveMock(); out.push([localStorage.getItem("ribo-mock-run"), mock.qs.map(x => Q[x].id).join()]); } mock = null; localStorage.removeItem("ribo-mock-run"); return out; });
    await open(false); const n = await p.evaluate(runs => runs.filter(([t, ids]) => { const o = JSON.parse(t), c = MOCKSAVE.convert(o, Q, SETS, null); return !c || c.ids.join() !== ids || c.ans.join() !== o.ans.join() || JSON.stringify(c.orders) !== JSON.stringify(o.orders) || c.blank.length; }).length, runs); if (n) bad(`${n} of 100 random mocks lose something`);
  },
  "Section 7 questions: conditions kept, same ids, and three new ones (missiles, the surface of the ground, All Perils)": async (p, s, bad) => {
    await go(p, "#practice"); await W(400);
    const r = await p.evaluate(() => { const out = [], find = t => Q.concat(MQ).filter(q => q.q.startsWith(t)), words = t => t.trim().split(/\s+/).length;
      const OLD = [["Your client hits another insured car in Ontario and is 100% at fault. They have no collision or all perils coverage", "1tki5ij", 2, ["A loss with no collision, such as fire, theft or hail, is a different claim: comprehensive or specified perils, if bought (OAP 1, 7.1.2)"]],
        ["Your client's car is damaged in a collision in New York State", "qh8u2f", 1, ["covers incidents in Canada and the United States (OAP 1, 1.2)"]],
        ["A client's car is stolen and not recovered. Which coverage pays?", "1fzvwvm", 1, ["unless the option is all perils (OAP 1, 7.2.3)", "a sale the client agreed to, even one brought about by fraud (OAP 1, 7.2.1)"]],
        ["Lucy is driving in Winnipeg, Manitoba", "hkik9v", 3, ["anywhere in Canada (OAP 1 s. 1.2, 7.1.2)"]]];
      for (const [t, id, a, must] of OLD) { const f = find(t); if (f.length !== 1) { out.push(`${f.length} questions start "${t.slice(0, 40)}"`); continue; } const q = f[0];
        if (qid(q.q) !== id) out.push(`"${t.slice(0, 40)}": its id changed (${qid(q.q)}), saved progress is lost`); if (q.a !== a) out.push(`"${t.slice(0, 40)}": the key moved`);
        must.forEach(m => { if (!q.e.includes(m)) out.push(`"${t.slice(0, 40)}": the explanation lost "${m.slice(0, 50)}"`); }); const w = whyNot(q); if (!w || w.items.length !== 3) out.push(`"${t.slice(0, 40)}": not one line per wrong answer`); }
      // the car-wash question: the facts decide now (the car hits the equipment), so its stem is new and the old one is gone
      const wash = find("A client's car rolls forward in an automatic car wash and hits the wash equipment."), old = find("A client's car is damaged in a car wash.");
      if (wash.length !== 1 || old.length || wash[0].o[wash[0].a] !== "Collision or Upset (or All Perils), because the car collided with another object" || /Collision or comprehensive|claim against the car wash/i.test(wash[0].o.join() + wash[0].e) || !wash[0].e.includes("collides with another object, and the wash equipment is an object (OAP 1, 7.1.2)")) out.push("the car-wash question: " + (wash[0] ? wash[0].o[wash[0].a] : "missing") + (old.length ? ", and the old one is still there" : ""));
      else { const w = whyNot(wash[0]); if (!w || w.items.length !== 3 || w.items.some(it => it.ois.length !== 1)) out.push("the car-wash question: not one line per wrong answer"); const nb = Q.findIndex(q => qid(q.q) === "2ezj29"); if (nb < 0 || Q.indexOf(wash[0]) !== nb + 1) out.push("the car-wash question moved in the bank"); }   // its place: right after the admits-fault question (new questions elsewhere may shift both; task 346)
      const NEW = [["A client has only the Specified Perils option under Section 7. Which loss is NOT covered?", "A rock thrown at the car (a missile) smashes the windshield", ["no flying objects or missiles (OAP 1, 7.1.2)"]],
        ["Kenji's car drops off a broken road edge and its underside strikes the surface of the ground.", "Collision or Upset (or All Perils), because the surface of the ground counts as an object", ["includes the surface of the ground and any object in or on the ground (OAP 1, 7.1.2)"]],
        ["Which statement about the All Perils option under Section 7 is correct?", "It combines Collision or Upset and Comprehensive, and it also covers theft by a household member or an employee", ["(OAP 1, 7.1.2, 7.2.3)", "subject to the exclusions in 7.2"]]];
      for (const [t, key, must] of NEW) { const f = Q.filter(q => q.q.startsWith(t)); if (f.length !== 1) { out.push(`${f.length} Practice questions start "${t.slice(0, 40)}"`); continue; } const q = f[0];
        if (q.d !== "auto" || q.o.length !== 4 || q.o[q.a] !== key) out.push(`"${t.slice(0, 40)}": the key is "${q.o[q.a]}"`); if (/pothole/i.test(q.q + q.o.join() + q.e)) out.push(`"${t.slice(0, 40)}": says pothole (the law says the surface of the ground)`);
        must.forEach(m => { if (!q.e.includes(m)) out.push(`"${t.slice(0, 40)}": the explanation lost "${m.slice(0, 50)}"`); }); const w = whyNot(q); if (!w || w.items.length !== 3 || w.items.some(it => it.ois.length !== 1)) out.push(`"${t.slice(0, 40)}": not one line per wrong answer`);
        const last = Q.findIndex(x => x.e.endsWith("that list applies after 60 days.")), k = NEW.findIndex(x => x[0] === t);   // the bank's old last question, then the three new ones
        if (last < 0 || Q.indexOf(q) !== last + 1 + k) out.push(`"${t.slice(0, 40)}": not right after the bank's old last question, older questions moved`); }
      // task 335: six small fixes from the FSRA and travel audit; same stems, same keys
      const M = (f, i) => window.RIBO_MOCKS[f].q[i], F = [[Q[258], "1onkixq", 1, "Yes, unless its approved rules allow it to non-renew; the price can change within approved rates", []],
        [Q[270], "hzd9p0", 1, "The named insured chooses; on a renewal, a change needs the named insured and the insurer to agree in writing", ["(SABS s. 2 (1.0.2)-(1.0.3))"]],
        [M("exam5", 96), "v8rg3m", 3, "The legislated standard covering all impairments", ["(FSRA Q&A on optional accident benefits, Individual coverages)", "optional (SABS s. 2 (1.0.1))"]],
        [M("exam1", 62), "1duscy", 2, "July 30", ["the premium taxes are paid to the Minister of Finance at the same time (Reg. 991 s. 10 (3))"]],
        [M("exam2", 40), "bdfei8", 1, "A Superior Court judge, on RIBO's application", ["to preserve, carry on or wind up the business (RIB Act s. 24 (2))"]],
        [M("exam4", 75), "154r9ns", 3, "$28,500", ["“$30,000, on top of OHIP's $1,500”: OHIP's part is already paid"]]];
      F.forEach(([q, id, a, key, must], k) => { const t = q.q.slice(0, 40); if (qid(q.q) !== id) out.push(`"${t}": its id changed (${qid(q.q)})`); if (q.a !== a || q.o[a] !== key) out.push(`"${t}": the key reads "${q.o[q.a]}"`);
        must.forEach(m => { if (!q.e.includes(m)) out.push(`"${t}": the explanation lost "${m.slice(0, 50)}"`); }); const w = whyNot(q); if (!w || w.items.length !== 3 || w.items.some(it => it.ois.length !== 1)) out.push(`"${t}": not one line per wrong answer`); });
      if (/SABS s\. 13 \(1\)/.test(M("exam5", 96).e + M("exam5", 96).s) || /without notice/.test(M("exam2", 40).e) || M("exam4", 75).o[0] !== "$30,000, on top of OHIP's $1,500") out.push("an old cite or wording is back (exam 5 Q97, exam 2 Q41 or exam 4 Q76)");
      // OHIP days: the official rule first (153 days in Ontario in any 12-month period), 212 only as what is left; same stems
      const O = [[Q[181], "6tq6vo", 1, "Being in Ontario fewer than 153 days in the 12 months could cost them OHIP, which most travel plans need"], [M("exam5", 31), "1un53mh", 1, "His total would be 220 days away, leaving 145 in Ontario: fewer than the 153 OHIP needs"]];
      O.forEach(([q, id, a, key]) => { const t = q.q.slice(0, 40); if (qid(q.q) !== id) out.push(`"${t}": its id changed (${qid(q.q)})`); if (q.a !== a || q.o[a] !== key) out.push(`"${t}": the key reads "${q.o[q.a]}"`);
        if (!/physically in Ontario for 153 days in any 12-month period, so at most about 212 days away/.test(q.e) || !q.e.includes("ontario.ca, Apply for OHIP and get a health card") || /allows up to 212|212-day limit|lets a resident be away/.test(q.e + q.o.join())) out.push(`"${t}": does not lead with the 153-day rule`);
        const w = whyNot(q); if (!w || w.items.length !== 3 || w.items.some(it => it.ois.length !== 1)) out.push(`"${t}": not one line per wrong answer`); });
      const oh = TOPICS.flatMap(t => t.groups.flatMap(g => g.items)).filter(it => /OHIP/.test(it[0])); if (oh.length !== 1 || oh[0][0] !== "OHIP 153 days" || !/^OHIP \(Ontario Health Insurance Plan\) needs you in Ontario for 153 days in any 12-month period, so at most about 212 days away\./.test(oh[0][2]) || oh[0][2].trim().split(/\s+/).length > 35) out.push("the OHIP topic line: " + (oh[0] || [])[2]);
      // task 417: a mock may reuse a checked question word for word (the same question, so the same id); two DIFFERENT questions must never share one
      const all = Q.concat(MQ), ids = all.map(q => qid(q.q)); if (new Set(ids).size !== new Set(all.map(q => q.q)).size) out.push("two questions share an id");
      return out; });
    if (r.length) bad(r.slice(0, 6).join("; "));
    // a new question on the page, by a real tap: the answer and its explanation show
    await p.evaluate(() => { const q = Q.find(q => q.q.startsWith("Kenji's car drops off a broken road edge")); setMode("practice"); deck = [q]; i = 0; right = 0; answered = false; try { figSeen.clear(); } catch (e) {} render(); }); await W(200);
    await tap(p, s, '#quiz .opts .opt[data-oi="1"]'); await W(500);
    const k = await p.evaluate(() => ({ ok: !!document.querySelector('#quiz .opts .opt.right[data-oi="1"]'), fb: (document.querySelector("#quiz .fb") || { textContent: "" }).textContent, sx: document.documentElement.scrollWidth - innerWidth }));
    if (!k.ok || !k.fb.includes("the surface of the ground") || k.sx > 1) bad(`the new question on the page: marked right ${k.ok}, sideways scroll ${k.sx}px, text "${k.fb.slice(0, 80)}"`);
  },
  // task 323: a wrong pick on a DC-PD sum that is a known mistake gets ONE small "Your answer" step, first in the one-bar picture (right under the
  // explanation, above the bar): the same bar, his deductible piece next to the right one, one short line, and the sums on a tap. Found from the
  // question's own numbers (dcpd.js slipOf); a question's ml lines cover options a sum can't (text options, "what she pays herself").
  // Tom's question (Gaps mock: 20% at fault, $6,000, DC-PD deductible $300) is the worked case; its options don't hold the wrong-% sum ($4,740:
  // 20% of the deductible cut, not 80%), so that pick is tried on a copy of the question. A right answer, or no pick, gets nothing.
  "DC-PD mistakes: a known wrong pick gets one 'Your answer' step above the bar, a right answer none": async (p, s, bad) => {
    await go(p, "#practice"); await W(500);
    // (1) every question with the one-bar picture: nothing for the key or no pick; each step's sums are the question's own arithmetic
    const d = await p.evaluate(() => { const out = { bad: [], n: 0, opts: 0, by: {} }, num = t => (String(t).match(/\$\d[\d,]*(?:\.\d\d)?/g) || []).map(x => +x.replace(/[$,]/g, ""));
      const val = t => { const [l, r] = t.split(" = "), ev = x => Function('"use strict";return (' + x.replace(/[$,]/g, "").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/(\d+)%/g, "($1/100)") + ")")(); return r == null ? [ev(l), ev(l)] : [ev(l), ev(r)]; };
      Q.concat(MQ).forEach(q => { const c = DCPD.ofQ(q), id = q.q.slice(0, 40); if (q.ml) Object.keys(q.ml).forEach(o => { if (q.o.indexOf(o) < 0 || o === q.o[q.a]) out.bad.push(`${id}: a line for "${o}", which is not a wrong option`); });
        if (!c) { if (q.ml) out.bad.push(id + ": lines for a question with no one-bar picture"); return; } out.n++;
        if (DCPD.slipOf(c, q, q.a) || DCPD.slip(q, q.a) || DCPD.slip(q, null)) out.bad.push(id + ": a step for the right answer or for no answer");
        q.o.forEach((o, i) => { if (i === q.a) return; out.opts++; const m = DCPD.slipOf(c, q, i), k = m ? m.k + (m.hand ? "*" : "") : "-"; out.by[k] = (out.by[k] || 0) + 1; if (!m) return;
          const sums = (m.you || []).map(x => x.s).concat((m.okSum || []).map(x => x.s));
          for (const t of sums.flatMap(x => x.split("; "))) { let r; try { r = val(t); } catch (e) { r = [NaN, NaN]; } if (!(Math.abs(r[0] - r[1]) < 0.011)) out.bad.push(`${id}: the sum "${t}" is not right`); }
          if (m.k !== "line") { const last = x => val(x.s.split("; ").pop())[1], mine = (m.you || []).map(last), key = (m.okSum || []).map(last), V = num(o), K = num(q.o[q.a]);
            const nz = a => a.filter(v => Math.abs(v) > 0.5).sort((x, y) => x - y), a1 = nz(mine), a2 = nz(V);   // "nothing" and "$0" are both $0
            if (a1.length !== a2.length || a1.some((v, j) => Math.abs(v - a2[j]) > 1)) out.bad.push(`${id}: "${o}" is shown as ${mine.join(" and ")}`);
            if (key.reduce((a, b) => a + b, 0) !== (K.length ? K.reduce((a, b) => a + b, 0) : NaN) && !(K.length === 1 && key.includes(K[0]))) out.bad.push(`${id}: the right sum is ${key.join(" and ")}, the key is "${q.o[q.a]}"`); }
          if (m.line.split(/\s+/).length > 16 || /\bshares?\b|proportion|DCPD|\bNext\b/i.test(m.line + " " + sums.join(" "))) out.bad.push(`${id}: the line is long or uses a banned word: "${m.line}"`); }); });
      return out; });
    if (d.bad.length) bad(d.bad.slice(0, 6).join("; "));
    const wantBy = {"pct": 1, "whole": 10, "other": 2, "line*": 7, "fault": 19, "cnone": 1, "cfull": 1, "part": 2, "conly": 3, "donly": 4, "swapped": 1, "none": 11, "bothfull": 3, "full": 5, "dedx": 2, "swap": 1, "swap*": 1, "dfull*": 1, "dnone*": 1, "bothfull*": 1, "swapped*": 1, "conly*": 1, "half": 1, "cut*": 1};
    if (d.n !== 27 || d.opts !== 81) bad(`${d.n} questions have the one-bar picture and ${d.opts} wrong options (27 and 81 expected)`);
    if (JSON.stringify(Object.entries(d.by).sort()) !== JSON.stringify(Object.entries(wantBy).sort())) bad(`mistakes found: ${JSON.stringify(d.by)}; expected ${JSON.stringify(wantBy)}`);
    // (2) one pick per mistake, by its line and sums (a copy of the question carries a pick that is not among its options)
    const one = await p.evaluate(T => { const out = [], all = Q.concat(MQ);
      for (const [start, opt, k, line, you] of T) { const q0 = all.find(q => q.q.startsWith(start)); if (!q0) { out.push("no question " + start); continue; }
        const q = Object.assign({}, q0, { o: q0.o.slice() }); let i = q.o.indexOf(opt); if (i < 0) { i = q.a === 0 ? 1 : 0; q.o[i] = opt; } const m = DCPD.slipOf(DCPD.ofQ(q), q, i);
        if ((m ? m.k : null) !== k) { out.push(`"${start.slice(0, 20)}" "${opt}" is ${m ? m.k : "nothing"}, not ${k || "nothing"}`); continue; } if (!m) continue;
        if (line && m.line !== line) out.push(`"${opt}": "${m.line}"`); if (you && (m.you || []).map(x => x.s).join(" ; ") !== you) out.push(`"${opt}": his sum is "${(m.you || []).map(x => x.s).join(" ; ")}"`); }
      return out; }, [["Tom is 20%", "$4,740 from DC-PD only", "pct", "You cut 20% of the deductible. DC-PD cuts 80%.", "$6,000 × 80 ÷ 100 = $4,800; $300 × 20 ÷ 100 = $60; $4,800 − $60 = $4,740"],
      ["Tom is 20%", "$4,500 from DC-PD only", "full", "You cut the full deductible. DC-PD cuts 80% of it.", "$6,000 × 80 ÷ 100 = $4,800; $4,800 − $300 = $4,500"],
      ["Tom is 20%", "$4,800 from DC-PD only", "none", "You cut no deductible. DC-PD cuts 80% of it.", "$6,000 × 80 ÷ 100 = $4,800"],
      ["Tom is 20%", "$5,700 from DC-PD only", "whole", "You took the whole damage. DC-PD pays 80% of it.", "$6,000 − $300 = $5,700"],
      ["Tom is 20%", "$4,742 from DC-PD only", null], ["Tom is 20%", "$5,040 from DC-PD only", null], ["Tom is 20%", "$4,740 from Collision", null],
      ["Sam is 75%", "$8,700", "other", "You took the at-fault 75%. DC-PD pays the other driver's 25%.", "$12,000 × 75 ÷ 100 = $9,000; $400 × 75 ÷ 100 = $300; $9,000 − $300 = $8,700"],
      ["Lee is 0%", "$3,850", "half", "You cut half the deductible. DC-PD cuts all of it.", "$300 × 50 ÷ 100 = $150; $4,000 − $150 = $3,850"],
      ["Lee is 0%", "$3,500", "cut", "You cut $500. Lee's DC-PD deductible is $300.", "$4,000 − $500 = $3,500"],
      ["Lee is 0%", "$4,000", "none", "You cut no deductible. DC-PD cuts all of it.", "$4,000"],
      ["Mei is 25%", "$3,500", "dedx", "You cut the DC-PD deductible. Collision's is $1,000.", "$16,000 × 25 ÷ 100 = $4,000; $4,000 − $500 = $3,500"],
      ["Mei is 25%", "$11,625", "swap", "You gave what DC-PD pays. The question asks for Collision.", "$16,000 × 75 ÷ 100 = $12,000; $500 × 75 ÷ 100 = $375; $12,000 − $375 = $11,625"],
      ["Mark is driving straight", "$2,750", "fault", "You used 50% at fault. Here it is 0%.", "$6,000 × 50 ÷ 100 = $3,000; $500 × 50 ÷ 100 = $250; $3,000 − $250 = $2,750"],
      ["Ken's insurer", "$0", "fault", "You used 100% at fault. Here it is 50%.", "$6,000 × 0 ÷ 100 = $0"],
      ["Mia is 50%", "$7,200", "bothfull", "You cut both deductibles in full. DC-PD's counts at 50%, Collision's at 50%.", "$8,000 − $300 − $500 = $7,200"],
      ["Mia is 50%", "$7,500", "conly", "", "$8,000 − $500 = $7,500"], ["Mia is 50%", "$7,700", "donly", "", "$8,000 − $300 = $7,700"],
      ["Grace is 50%", "$4,250", "part", "You gave only what DC-PD pays. Collision pays the at-fault 50% too.", "$9,000 × 50 ÷ 100 = $4,500; $500 × 50 ÷ 100 = $250; $4,500 − $250 = $4,250"],
      ["Your client is 50% at fault. The car damage", "$9,000", "cfull", "You cut Collision's deductible in full. It counts only at 50%.", "$10,000 − $1,000 = $9,000"],
      ["Your client is 50% at fault. The car damage", "$10,000", "cnone", "You left out Collision's deductible. It counts at 50%.", "$10,000"],
      ["Your client is 40% at fault", "DCPD $5,800 and Collision $3,700", "swapped", "You used each deductible at the other %. DC-PD's counts at 60%, Collision's at 40%.", "$10,000 × 60 ÷ 100 = $6,000; $500 × 40 ÷ 100 = $200; $6,000 − $200 = $5,800 ; $10,000 × 40 ÷ 100 = $4,000; $500 × 60 ÷ 100 = $300; $4,000 − $300 = $3,700"],
      ["Ben's car", "$0 from DC-PD; $2,900 from Collision", "dedx", "You cut DC-PD's $500 deductible from Collision. Collision's is $1,000.", "$3,400 × 0 ÷ 100 = $0 ; $3,400 − $500 = $2,900"],
      ["Ben's car", "$2,900 from DC-PD; nothing from Collision", "fault", "You used 0% at fault. Here it is 100%.", "$3,400 − $500 = $2,900 ; $3,400 × 0 ÷ 100 = $0"],
      ["Two insured cars collide", "$4,500", "dnone", "You left out her $250 piece of the DC-PD deductible.", "$9,000 × 50 ÷ 100 = $4,500"],
      ["Nora drives", "$625", "swapped", "You used each deductible at the other %. DC-PD's counts at 25%, Collision's at 75%.", "$500 × 75 ÷ 100 = $375; $1,000 × 25 ÷ 100 = $250; $375 + $250 = $625"],
      ["Raj is 100% at fault.", "$5,000 from DC-PD", "line", "Right amount, wrong coverage. At 100% at fault, Collision pays it."],
      ["At an Ontario all-way stop", "$3,900 from DC-PD; $300 from Collision", "line", "Collision doesn't pay back the DC-PD deductible. At 0% at fault, it pays nothing."]]);
    if (one.length) bad("one pick per mistake: " + one.slice(0, 5).join("; "));
    // (3) Practice, real taps, Tom's numbers: the 20% piece (on a copy) and the full deductible; one step, first in the picture, his piece next to the right one
    const tom = 'MQ.find(q => q.q.startsWith("Tom is 20%"))';
    for (const [opt, k, line, tags, sumYou] of [["$4,740 from DC-PD only", "pct", "You cut 20% of the deductible. DC-PD cuts 80%.", "−$60|−$240", "$6,000 × 80 ÷ 100 = $4,800; $300 × 20 ÷ 100 = $60; $4,800 − $60 = $4,740"],
      ["$4,500 from DC-PD only", "full", "You cut the full deductible. DC-PD cuts 80% of it.", "−$300|−$240", "$6,000 × 80 ÷ 100 = $4,800; $4,800 − $300 = $4,500"]]) {
      const oi = await p.evaluate(async ([opt, tom]) => { const q0 = eval(tom), q = Object.assign({}, q0, { o: q0.o.slice() }); let oi = q.o.indexOf(opt);
        if (oi < 0) { oi = q.o.indexOf("$4,800 from DC-PD only"); q.o[oi] = opt; } setMode("practice"); deck = [q]; i = 0; right = 0; answered = false; try { figSeen.clear(); } catch (e) {} render(); await new Promise(r => setTimeout(r, 200)); return oi; }, [opt, tom]);
      await tap(p, s, `#quiz .opts .opt[data-oi="${oi}"]`); await W(700);
      await p.evaluate(() => { const m = document.querySelector("#quiz .dxm"); if (m) { m.scrollIntoView({ block: "start" }); scrollBy(0, -80); } }); await W(2000);
      const r = await p.evaluate(() => { const fig = document.querySelector('#quiz .fb .qpic[data-kind="dcpd"]'), m = fig && fig.querySelector(".dxm"), x = fig && fig.querySelector(".dx"); if (!m || !x) return { err: "no step under the wrong answer" };
        const R = e => e.getBoundingClientRect(), pcs = [...m.querySelectorAll(".dxmpc")], blk = c => { const e = m.querySelector(`.dxmpc.${c} i`); return e ? R(e) : null; }, you = blk("you"), ok = blk("ok"), hole = m.querySelector(".dxmsg.d .hole");
        return { n: document.querySelectorAll("#quiz .dxm").length, first: fig.firstElementChild === m, above: R(m).bottom <= R(x).top + 1, under: fig.previousElementSibling && R(fig.previousElementSibling).bottom <= R(m).top + 1,
          k: m.dataset.slip, head: m.querySelector(".dxmh").textContent, line: m.querySelector(".dxml").textContent, ps: m.querySelectorAll("p").length, bars: m.querySelectorAll(".dxmbar").length,
          tags: pcs.map(e => e.querySelector("b").textContent).join("|"), names: pcs.map(e => e.querySelector("span").textContent).join("|"), next: you && ok ? Math.round(ok.left - you.right) : null,
          sizes: you && ok ? [Math.round(you.width), Math.round(ok.width)] : null, hole: hole ? Math.round(R(hole).width) : 0, below: you && ok ? Math.min(you.top, ok.top) >= R(m.querySelector(".dxmbar")).bottom : false,
          go: m.classList.contains("go"), hint: m.querySelector(".dxmsum").textContent, h: Math.round(R(m).height), wide: R(m).right > innerWidth + 1 || R(m).left < -1, sw: document.documentElement.scrollWidth - innerWidth,
          txt: m.textContent, noread: m.hasAttribute("data-noread"), btns: m.querySelectorAll("button").length, role: m.getAttribute("role") }; });
      if (r.err) { bad(`${opt}: ${r.err}`); continue; }
      if (r.n !== 1 || !r.first || !r.above || !r.under) bad(`${opt}: ${r.n} steps; first in the picture: ${r.first}; above the bar: ${r.above}; under the explanation: ${r.under}`);
      if (r.k !== k || r.head !== "Your answer" || r.line !== line || r.ps !== 1 || r.bars !== 1 || r.btns || r.role !== "button") bad(`${opt}: the step is "${r.k}" "${r.line}" with ${r.ps} lines, ${r.bars} bars, ${r.btns} buttons inside`);
      if (r.tags !== tags || r.names !== "You|DC-PD") bad(`${opt}: the pieces read ${r.tags} / ${r.names}`);
      if (!(r.next >= 4 && r.next <= 30) || !r.below || Math.abs(r.hole - r.sizes[1]) > 1) bad(`${opt}: the pieces are not side by side under the cut (gap ${r.next}px, hole ${r.hole}px, right piece ${r.sizes && r.sizes[1]}px)`);
      if (k === "pct" ? !(r.sizes[1] > r.sizes[0] * 3) : !(r.sizes[0] > r.sizes[1] + 8)) bad(`${opt}: his piece is ${r.sizes[0]}px wide, the right piece ${r.sizes[1]}px`);
      if (!r.go || r.hint !== "Tap for the sums." || /\bNext\b|\bshares?\b|proportion|DCPD/.test(r.txt)) bad(`${opt}: animated: ${r.go}; the hint reads "${r.hint}", or a banned word is on the step`);
      if (r.h > 330 || r.wide || r.sw > 1 || !r.noread) bad(`${opt}: ${r.h}px tall, off the screen: ${r.wide}, sideways scroll ${r.sw}px, read aloud: ${!r.noread}`);
      await tap(p, s, "#quiz .dxm .dxmbar"); await W(250); const t1 = await p.evaluate(() => document.querySelector("#quiz .dxm .dxmsum").innerText.replace(/\s+/g, " ").trim());
      await tap(p, s, "#quiz .dxm .dxml"); await W(250); const t2 = await p.evaluate(() => document.querySelector("#quiz .dxm .dxmsum").innerText.replace(/\s+/g, " ").trim());
      if (t1 !== `You ${sumYou} Right $6,000 × 80 ÷ 100 = $4,800; $300 × 80 ÷ 100 = $240; $4,800 − $240 = $4,560` || t2 !== "Tap for the sums.") bad(`${opt}: the taps show "${t1}", then "${t2}"`);
      if (!(await p.evaluate(() => !!document.querySelector("#quiz .fb .dxm") && answered === true))) bad(`${opt}: a tap on the step moved the question on`);
    }
    // the right answer, by a real tap: the bar alone; a step that is only a line (Raj: an option in words) has no bar and shows the right sum on a tap
    const ra = await p.evaluate(async tom => { const q = eval(tom); setMode("practice"); deck = [q]; i = 0; right = 0; answered = false; try { figSeen.clear(); } catch (e) {} render(); await new Promise(r => setTimeout(r, 200)); return q.a; }, tom);
    await tap(p, s, `#quiz .opts .opt[data-oi="${ra}"]`); await W(700);
    const rr = await p.evaluate(() => ({ dx: document.querySelectorAll("#quiz .fb .dx").length, m: document.querySelectorAll("#quiz .dxm").length }));
    if (rr.dx !== 1 || rr.m) bad(`a right answer shows ${rr.m} "Your answer" steps and ${rr.dx} bars`);
    const ri = await p.evaluate(async () => { const q = MQ.find(q => q.q.startsWith("Raj is 100% at fault.")); setMode("practice"); deck = [q]; i = 0; right = 0; answered = false; try { figSeen.clear(); } catch (e) {} render(); await new Promise(r => setTimeout(r, 200)); return q.o.indexOf("Nothing at all, because he caused the accident"); });
    await tap(p, s, `#quiz .opts .opt[data-oi="${ri}"]`); await W(700); await tap(p, s, "#quiz .dxm"); await W(250);
    const rl = await p.evaluate(() => { const m = document.querySelector("#quiz .dxm"); return m && { k: m.dataset.slip, line: m.querySelector(".dxml").textContent, bar: !!m.querySelector(".dxmbar"), sum: m.querySelector(".dxmsum").innerText.replace(/\s+/g, " ").trim() }; });
    if (!rl || rl.k !== "line" || rl.bar || rl.line !== "He has Collision. It pays the part he caused, less $1,000." || rl.sum !== "Right DC-PD: $6,000 × 0 ÷ 100 = $0 Collision: $6,000 − $1,000 = $5,000") bad(`Raj's option in words: ${JSON.stringify(rl)}`);
    // (4) a mock's results: the wrong pick's step inside its row, above its bar; nothing for a question left unanswered
    const mk = await p.evaluate(async () => { const Wt = ms => new Promise(r => setTimeout(r, ms)), out = { bad: [] }; setMode("mock"); mockStart("gaps");
      const find = st => mock.qs.findIndex((_, k) => mq(k).q.startsWith(st)), kt = find("Tom is 20%"), km = find("Mia is 50%"); if (kt < 0 || km < 0) return { bad: ["Tom's or Mia's question is not in the Gaps mock"] };
      mock.ans = mock.ans.map((_, k) => mq(k).a); mock.ans[kt] = mq(kt).o.indexOf("$4,800 from DC-PD only"); mock.ans[km] = null; mockFinish(); await Wt(700);
      const rows = [...document.querySelectorAll("#mockUI details.miss")]; out.rows = rows.length;
      for (const [k, want] of [[kt, "none"], [km, null]]) { const row = rows.find(d => d.textContent.includes(mq(k).q.slice(0, 40))); if (!row) { out.bad.push("no row for question " + (k + 1)); continue; }
        row.open = true; row.dispatchEvent(new Event("toggle")); await Wt(700); const m = row.querySelectorAll(".dxm"), x = row.querySelectorAll(".dx");
        if (x.length !== 1) out.bad.push(`question ${k + 1}: ${x.length} bars in its row`);
        if (want ? (m.length !== 1 || m[0].dataset.slip !== want || !(m[0].getBoundingClientRect().bottom <= x[0].getBoundingClientRect().top + 1)) : m.length) out.bad.push(`question ${k + 1}: ${m.length} "Your answer" steps (${m[0] ? m[0].dataset.slip : "none"}), ${want || "none"} expected`); }
      return out; });
    if (mk.bad.length) bad("mock results: " + mk.bad.join("; "));
    if (mk.rows !== 2) bad(`the results list ${mk.rows} rows to review, 2 expected`);
  },

  // task 360: OAP 1 s. 1.7.3 / 1.7.4. A 1st or 2nd missed payment gets a 1.7.3 notice; after two notices in the term a 3rd gets the 1.7.4 one.
  // The "5 days" / "15 days" why-not lines for "other reasons" say so, the 3-step picture comes before the day count (alone on Hugo's question), and one new
  // Practice question asks for the 3rd notice. No stem changed: the ids are the ids from before.
  "Non-payment: 1st, 2nd and 3rd missed payment, why-not lines and the 3-step picture (task 360, 360b)": async (p, s, bad) => {
    await go(p, "#practice"); await W(400);
    const r = await p.evaluate(() => { const out = [], all = Q.concat(MQ), byId = id => all.filter(q => qid(q.q) === id), T3 = "3rd non-payment after two notices in the term";
      const CAL = { vvxqtf: [3, 1], "75p010": [1, 1], "1b54h5d": [3, 0], wf4rlf: [3, 1], hf5w1a: [1, 0], "8r1mgy": [1, 1], "1ylm3l9": [3, 0] };   // rung the answer is on, registered mail
      for (const [id, [on, mail]] of Object.entries(CAL)) { const f = byId(id); if (f.length !== 1) { out.push(`${id}: ${f.length} questions (a stem changed?)`); continue; } const q = f[0];
        const lines = q.e.split("Why not the others:")[1] || ""; ["5 days", "15 days"].forEach(o => { const k = q.o.indexOf(o); if (k >= 0 && k !== q.a) { const l = lines.split(/(?=“)/).find(x => x.startsWith(`“${o}”`)) || ""; if (/other reasons/.test(l) && !l.includes(T3)) out.push(`${id}: the “${o}” line has no 3rd non-payment`); } });
        if (/\ba first non-payment\b/.test(lines)) out.push(`${id}: a why-not line still says "a first non-payment"`);
        const w = whyNot(q); if (!w || w.items.length !== 3) out.push(`${id}: not one line per wrong answer`);
        const e = PICS.figure(q), t = e ? e.textContent : "";
        // task 442: a reason other than a missed payment (these three) shows only the 1.7.4 notice periods, then the day count
        if (["vvxqtf", "1b54h5d", "wf4rlf"].includes(id)) { if (!e || /1st miss(?!ed)|2nd miss(?!ed)|3rd miss(?!ed)|missed payment, then/.test(t) || !/OAP 1 1\.7\.4/.test(t) || !/is the last day/.test(t)) out.push(`${id}: another reason, but the picture is about missed payments (${e ? e.dataset.kind : "none"})`); if (!!mail !== /second day after mailing/.test(t)) out.push(`${id}: registered-mail start ${mail ? "missing" : "shown for in person"}`); continue; }
        if (!e || !/1st miss/.test(t) || !/3rd miss/.test(t) || !/OAP 1 1\.7\.4/.test(t) || !/is the last day/.test(t)) { out.push(`${id}: no 3-step picture before the day count (${e ? e.dataset.kind : "none"})`); continue; }
        if (t.indexOf("1st miss") > t.indexOf("is the last day")) out.push(`${id}: the day count comes before the 3 steps`);
        if (!!mail !== /second day after mailing/.test(t)) out.push(`${id}: registered-mail start ${mail ? "missing" : "shown for in person or e-mail"}`);
        const wa = e ? [...e.querySelectorAll(".spx.wa")].map(x => x.textContent).filter(x => /miss$/.test(x)) : []; if (!wa.length || wa.some(x => x !== ["", "1st miss", "2nd miss", "3rd miss"][on])) out.push(`${id}: the answer rung is ${JSON.stringify([...new Set(wa)])}`); }
      const hu = byId("6o0u7x")[0], he = hu && PICS.figure(hu); if (!he || he.dataset.kind !== "np" || !/3rd miss/.test(he.textContent) || /is the last day/.test(he.textContent)) out.push(`Hugo: 3-step picture ${he ? he.dataset.kind : "none"}`);
      const nq = byId("1ylm3l9")[0]; const ap = Q.findIndex(q => q.q.startsWith("Which statement about the All Perils option"));   // the bank ends with task 332's questions, law drills follow
      if (!nq || ap < 0 || Q.indexOf(nq) !== ap + 1 || nq.o[nq.a] !== "5 days" || !/OAP 1, 1\.7\.3, 1\.7\.4/.test(nq.e)) out.push("the new question: " + (nq ? `index ${Q.indexOf(nq)} of ${Q.length}, key ${nq.o[nq.a]}` : "missing"));
      // task 360b: a wrong pick lights its own rung in the second colour and gets its why-not line; a right pick gets neither
      const nw = nq && PICS.figure(nq, nq.o.indexOf("10 days")), nr = nq && PICS.figure(nq, nq.a), n15 = nq && PICS.figure(nq, nq.o.indexOf("15 days"));
      const wb = e => e ? [...e.querySelectorAll(".spx.wb")].map(x => x.textContent).filter(x => /miss$/.test(x)) : [], sw = e => e && e.querySelector(".spw") ? e.querySelector(".spw").textContent : "";
      if (!nw || !wb(nw).includes("1st miss") || !wb(nw).includes("2nd miss") || wb(nw).includes("3rd miss") || !sw(nw).startsWith("Your pick: “10 days”: that is a 1st or 2nd non-payment notice")) out.push(`pick 10 days: rungs ${JSON.stringify([...new Set(wb(nw))])}, line "${sw(nw).slice(0, 60)}"`);
      if (!nr || wb(nr).length || sw(nr)) out.push("a right pick lights a wrong rung or gets a Your pick line");
      if (!n15 || wb(n15).length || !sw(n15).startsWith("Your pick: “15 days”: that is the 1.7.4 notice by registered mail")) out.push(`pick 15 days (same rung, other method): ${JSON.stringify(wb(n15))}, "${sw(n15).slice(0, 60)}"`);
      const hw = hu && PICS.figure(hu, hu.o.findIndex(o => /noon/.test(o))); if (!hw || !wb(hw).includes("1st miss") || !sw(hw).startsWith("Your pick: “The insurer must accept the payment if it arrives by noon")) out.push(`Hugo, the noon pick: ${JSON.stringify(wb(hw))}, "${sw(hw).slice(0, 60)}"`);
      if (he && /arrears|1\.7\.3 notice|need not/.test(he.textContent)) out.push("the picture still has a word a fresh reader didn't know (arrears, a 1.7.3 notice, need not)");
      const oh = Q.filter(q => q.o.some(o => o.startsWith("Pay OHIP back for its"))); if (oh.length !== 1 || !oh[0].o.includes("Pay OHIP back for its part of the costs before coming home")) out.push("the OHIP option still says share");   // HQ: no "share"
      const caps = he ? [...he.querySelectorAll(".sps > .spc")].map(x => x.textContent) : [];   // the 3 captions, each within the step-caption cap (35 words)
      if (caps.length !== 3 || caps.some(c => c.trim().split(/\s+/).length > 36 || /▸|Details/.test(c))) out.push(`Hugo's captions: ${caps.length}, ${caps.map(c => c.split(/\s+/).length).join("/")} words`);
      return out; });
    r.forEach(x => bad(x));
    // a real tap: the new question, a wrong pick, the picture under the explanation, nothing sideways on a phone
    await p.evaluate(() => { const q = Q.find(q => qid(q.q) === "1ylm3l9"); topic = "all"; deck = [q]; i = 0; right = 0; render(); }); await W(300);
    const wrong = await p.evaluate(() => deck[0].o.indexOf("10 days"));
    await tap(p, s, `#quiz .opts .opt >> nth=${wrong}`); await p.waitForSelector("#quiz .explain", { timeout: 5000 }).catch(() => null); await W(600);
    const t = await p.evaluate(() => { const z = document.querySelector("#quiz"); return { pic: /1st miss/.test(z.textContent) && /3rd miss/.test(z.textContent), right: !!z.querySelector('.opt.right[data-oi="1"]'), wide: document.scrollingElement.scrollWidth > innerWidth + 1 }; });
    if (!t.pic) bad("the new question: no 3-step picture after a wrong pick"); if (!t.right) bad("the new question: the right option is not marked"); if (t.wide) bad("the page scrolls sideways");
  },

  "Formula sheet: from Today and the exam-day card, one printed page, examples match their mocks": async (p, s, bad) => {
    // task 163: every cited mock question exists and its right answer is the one the sheet shows; the sheet prints on one page
    await go(p, "#plan");
    if (!(await p.$('#formulaLink[href="formulas.html"]'))) bad("no Formula sheet link on Today");
    await p.evaluate(() => EXAMDAY.open()); await W(200);
    if (!(await p.$('dialog.xday a[href="formulas.html"]'))) bad("no Formula sheet link on the Exam day card");
    // HQ's rules check: RIBO says 100 questions + 15 pilots, not whether the pilots are extra; 115 is only our planning number
    if (!/in case the pilots are extra/.test(await p.evaluate(() => document.querySelector("dialog.xday").innerText))) bad("the Exam day card doesn't say 115 is a plan in case the pilots are extra");
    if (await p.evaluate(() => /115 questions in 3 hours|On the real exam 15 of the 115|like the real exam<\/h4>/.test(document.documentElement.innerHTML))) bad("a line still says the real exam has 115 questions");
    await p.evaluate(() => document.querySelector("dialog.xday").close());
    const keys = await p.evaluate(() => { const o = {}; Object.keys(SETS).forEach(k => o[k] = SETS[k].q.map(q => q.o[q.a])); return o; });
    await tap(p, s, "#formulaLink"); await W(1000);
    if (!/formulas\.html$/.test(p.url())) return bad(`the Today link went to ${p.url()}`);
    const f = await p.evaluate(() => ({ n: document.querySelectorAll("section.f").length,
      cites: [...document.querySelectorAll("[data-mock]")].map(e => ({ m: e.dataset.mock, q: +e.dataset.q, k: e.dataset.key, t: e.innerText })) }));
    if (f.n !== 8) bad(`${f.n} formulas on the sheet, not 8`);
    // task 294: the conditions a fact-check found missing (OAP 1 s. 6.1, 7.7, 5.2.3; Reg. 991 s. 12 (1), (2)), and the Code's own words for a fee (s. 14, para. 8)
    const lost = await p.evaluate(HOLD => { const t = document.querySelector(".grid").innerText.replace(/\s+/g, " "); return HOLD.filter(x => !t.includes(x)).concat(/out of proportion/.test(t) ? ['it says "out of proportion"'] : []); }, ["only in Ontario with at least one other insured car involved", "Collision, if you bought it", "the lower of the repair cost and the actual cash value", "never below $0", "usually once it is actually replaced", "damage to the car and its contents + loss of use", "Only when you charge a fee and also keep part of the premium", "Interest on overdue or instalment accounts is not a fee", "so disproportionate to the service provided as to be unconscionable"]);
    if (lost.length) bad(`the sheet lost a condition: ${lost.join("; ")}`);
    for (const c of f.cites) { const k = keys[c.m] && keys[c.m][c.q - 1];
      if (k === undefined) bad(`${c.m} Q${c.q} doesn't exist`); else if (k !== c.k) bad(`${c.m} Q${c.q}: its answer is "${k}", the sheet says "${c.k}"`); }
    if (!isPhone(s)) {
      for (const format of ["Letter", "A4"]) { const pdf = (await p.pdf({ format })).toString("latin1"); const pages = (pdf.match(/\/Type\s*\/Page[^s]/g) || []).length;
        if (pages !== 1) bad(`the sheet prints on ${pages} ${format} pages`); }
    }
  },

  // task 171: after the exam, one short question card; good luck the day before. Asked once per state, "Not now" works,
  // the email field shows only when its box is ticked, nothing is sent from a test address.
  "Today: good luck card, then one feedback ask after the exam": async (p, s, bad) => {
    if (isPhone(s)) return;
    const setDate = (off) => p.evaluate((off) => { const d = new Date(); d.setDate(d.getDate() + off);
      const v = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      const i = document.getElementById("examDate"); i.value = v; i.dispatchEvent(new Event("change")); return v; }, off);
    const card = () => p.evaluate(() => { const b = document.getElementById("fbCard"); return { text: b ? b.innerText : "", form: !!(b && b.querySelector("form")), later: !!document.querySelector(".countdown .fblater") }; });
    const reload = async () => { await p.reload(); await W(1200); };
    await go(p, "#plan");
    await p.evaluate(() => localStorage.removeItem("ribo-feedback"));
    if (await p.evaluate(() => RIBOFB.canSend())) bad("feedback would be sent from a test address");
    // the day before
    await setDate(1); let c = await card();
    if (!/Good luck tomorrow/.test(c.text)) bad("no good-luck card the day before");
    await p.click("#fbCard [data-fb='luck']"); await reload();
    if (/Good luck/.test((await card()).text)) bad("the good-luck card came back after 'Thanks'");
    // after the exam: the form; the email field only with its box; no answer = an error
    await setDate(-1); c = await card();
    if (!c.form || !/How did your exam go/.test(c.text)) return bad("no feedback form the day after the exam");
    // CASL: no mailing address yet, so no "Email me" box and no email field at all (the other questions stay)
    const noMail = await p.evaluate(() => ({ contact: RIBOFB.contact, mail: !!document.querySelector("#fbCard input[name=mail], #fbEmail"), boxes: document.querySelectorAll("#fbCard input[type=checkbox]").length, priv: /Email me/.test(document.querySelector("#fbCard .fbpriv").innerText), pass: !!document.querySelector("#fbCard input[name=pass]"), rating: !!document.querySelector("#fbCard input[name=rating]") }));
    if (noMail.contact !== "" || noMail.mail || noMail.boxes !== 1 || noMail.priv || !noMail.pass || !noMail.rating) bad(`no email box while CONTACT_ADDR is empty: ${JSON.stringify(noMail)}`);
    const TEST_ADDR = "1 Test St, Toronto ON A1A 1A1, test@example.com";
    await p.evaluate((a) => { RIBOFB.contact = a; RIBOFB.render(); }, TEST_ADDR);
    const f = await p.evaluate(() => ({ mailHidden: document.querySelector("#fbCard .fbmail").hidden, boxes: [...document.querySelectorAll("#fbCard input[type=checkbox]")].map(x => x.checked), priv: /What we keep/.test(document.getElementById("fbCard").innerText), name: !!document.querySelector("#fbCard [name*=name]") }));
    if (!f.mailHidden || f.boxes.length !== 2 || f.boxes.some(Boolean) || !f.priv || f.name) bad(`form: ${JSON.stringify(f)}`);
    await p.click("#fbCard input[name=mail]");
    if (await p.evaluate(() => document.querySelector("#fbCard .fbmail").hidden)) bad("the email field stays hidden after ticking 'Email me'");
    await p.click("#fbCard input[name=mail]");
    await p.click("#fbCard .fbsend");
    if (!(await p.evaluate(() => !document.querySelector("#fbCard .fberr").hidden))) bad("sent with no answer to 'Did you pass?'");
    // "Not now": gone after a reload, a quiet link stays and opens it again
    await p.click("#fbCard [data-fb='later']"); await reload(); c = await card();
    if (c.form || !c.later) bad(`after 'Not now': form ${c.form}, link ${c.later}`);
    await p.evaluate((a) => { RIBOFB.contact = a; }, TEST_ADDR);
    await p.click(".countdown .fblater"); c = await card();
    if (!c.form) bad("the 'Tell us how your exam went' link doesn't open the form");
    // answer "waiting", ask to be emailed, and the send fails: it waits on the device, with the consent wording
    await p.evaluate(() => { RIBOFB.transport = () => Promise.reject(new Error("offline")); });
    await p.click("#fbCard input[value=waiting]"); await p.click("#fbCard input[name=rating][value='5']");
    await p.click("#fbCard input[name=mail]"); await p.fill("#fbEmail", "student@example.com"); await p.click("#fbCard .fbsend"); await W(300);
    const q = await p.evaluate(() => { const f = JSON.parse(localStorage.getItem("ribo-feedback")); return { q: f.queue, text: document.getElementById("fbCard").innerText }; });
    const one = q.q && q.q[0];
    if (!one || one.pass !== "waiting" || one.rating !== 5 || one.email !== "student@example.com" || !/unsubscribe/.test(one.consent || "") || !(one.consent || "").includes(TEST_ADDR) || one.quote !== false) bad(`queued answer: ${JSON.stringify(one)}`);
    if (one && Object.keys(one).some(k => /name|date|ua|agent/i.test(k))) bad(`the answer carries extra fields: ${Object.keys(one)}`);
    if (!/couldn't send it just now/.test(q.text)) bad("no honest message when sending fails");
    // no second ask right away; one more ask 3+ days later ("final"), sent fine, then nothing more
    await reload(); if ((await card()).form) bad("asked again right after answering");
    await p.evaluate(() => { const f = JSON.parse(localStorage.getItem("ribo-feedback")); const d = Object.keys(f.asked)[0]; f.asked[d].at = new Date(Date.now() - 4 * 864e5).toISOString(); localStorage.setItem("ribo-feedback", JSON.stringify(f)); });
    await reload(); c = await card();
    if (!/Have you got your result/.test(c.text)) return bad(`no follow-up ask after a 'waiting' answer (${JSON.stringify(c)} ${await p.evaluate(() => localStorage.getItem("ribo-feedback"))})`);
    const sent = await p.evaluate(async () => { let got = null; RIBOFB.transport = (x) => { got = x; return Promise.resolve(); };
      document.querySelector("#fbCard input[value=yes]").click(); document.querySelector("#fbCard .fbsend").click(); await new Promise(r => setTimeout(r, 300)); return got; });
    if (!sent || sent.ask !== "final" || sent.pass !== "yes" || "email" in sent) bad(`follow-up answer: ${JSON.stringify(sent)}`);
    await reload(); c = await card();
    if (c.form || c.later) bad("still asking after the final answer");
    await p.evaluate(() => { localStorage.removeItem("ribo-feedback"); const i = document.getElementById("examDate"); i.value = ""; i.dispatchEvent(new Event("change")); });
  },

  // task 173: pictures with the question's own numbers, under the explanation (Practice and mock results, never during a mock).
  // Drawn only when the parser's own result equals the key; every picture fits a 390 px phone, text inside the SVG too.
  "Practice: pictures with the question's numbers": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(() => { const out = { kinds: {}, wide: [], coins: 0, coinsAll: 0 }, fb = document.querySelector("#quiz");
      Q.concat(MQ).forEach(q => { const d = PICS.parse(q); if (/co-?insurance/i.test(q.q) && /\$\d/.test(q.o[q.a])) { out.coinsAll++; if (d) out.coins++; }
        if (!d) return; out.kinds[d.kind] = (out.kinds[d.kind] || 0) + 1;
        const h = document.createElement("div"); fb.appendChild(h); PICS.place(h, q); const f = h.querySelector(".qpic");
        if (!f) out.wide.push("no figure: " + q.q.slice(0, 40)); else {
          const right = Math.max(...[...f.querySelectorAll("*")].map(e => e.getBoundingClientRect().right)); if (right > 391) out.wide.push(`${Math.round(right)}px: ${q.q.slice(0, 40)}`);
          f.querySelectorAll("svg text").forEach(t => { const b = t.getBoundingClientRect(), sv = t.ownerSVGElement.getBoundingClientRect(); if (b.width && (b.left < sv.left - 1 || b.right > sv.right + 1)) out.wide.push(`text cut (${Math.round(b.right - sv.left)} of ${Math.round(sv.width)}): ${t.textContent.slice(0, 40)}`); }); }
        h.remove(); });
      return out; });
    for (const k of ["coins", "fault", "equity", "share", "refund", "burden", "fdr"]) if (!r.kinds[k]) bad(`no ${k} picture anywhere`);
    if (r.coins < r.coinsAll - 2) bad(`only ${r.coins} of ${r.coinsAll} co-insurance questions with a number key have a picture`);
    if (isPhone(s)) r.wide.slice(0, 5).forEach(w => bad(`picture runs off a phone screen: ${w}`));
    // mock exam 1 #4 answered in Practice: the picture uses its numbers, sits under the explanation, above How to think and Next
    await p.evaluate(() => { const q = MQ.find(q => /A building worth \$1,000,000 is insured for \$600,000/.test(q.q)); deck = [q]; i = 0; answered = false; render(); });
    await tap(p, s, "#quiz .opts .opt"); await W(400);
    const c = await p.evaluate(() => { const f = document.querySelector("#quiz .fb > .qpic"), kids = [...document.querySelector("#quiz .fb").children].map(e => e.className.split(" ")[0]);
      return f && { text: f.textContent, order: kids }; });
    if (!c) return bad("no picture under the co-insurance answer");
    for (const w of ["$800,000", "$600,000 ÷ $800,000 = 3/4", "4 equal pieces of $20,000", "$60,000", "$20,000"]) if (!c.text.includes(w)) bad(`co-insurance picture lacks "${w}"`);
    const at = k => c.order.indexOf(k);
    if (!(at("explain") < at("qpic") && at("qpic") < at("think") && at("think") < at("nextrow"))) bad(`picture order: ${c.order}`);
    // a question with no calculation gets none; a missed mock question in the results shows it
    const none = await p.evaluate(() => !!PICS.parse(Q.find(q => /What is the MAIN purpose of a deductible/.test(q.q))));
    if (none) bad("a question with no numbers got a picture");
    const inRes = await p.evaluate(() => { const q = MQ.find(q => /40% at fault for a collision in Ontario/.test(q.q)) || MQ.find(q => PICS.parse(q)); return !!missEl(q, (q.a + 1) % 4, false).querySelector(".qpic"); });
    if (!inRes) bad("no picture in a mock result");
    // task 173 (a): DC-PD + Collision, mock 1: the 70/30 split, each part less its share of its own deductible, and the client's $650
    const f = await p.evaluate(() => { const q = MQ.find(q => /^Your client is 30% at fault in an Ontario collision with an insured car\. Her car has \$8,000/.test(q.q)); if (!q) return null;
      const el = missEl(q, (q.a + 1) % 4, false), pic = el.querySelector(".qpic"), x = el.querySelector(".qxpl summary");
      return { pic: pic && pic.textContent, xpl: x && x.textContent }; });
    if (!f || !f.pic) bad("no fault picture for the DC-PD + Collision question");
    else for (const w of ["$8,000 damage", "Not your fault → DC-PD. Your fault → Collision.", "Collision pays$2,100", "DC-PD pays$5,250", "−$300", "−$350", "You pay$650"]) if (!f.pic.includes(w)) bad(`fault picture lacks "${w}"`);
    // (b): an explainer worked on other numbers says "Example (…)" in its title under this question
    if (f && f.xpl) bad(`the stepped DC-PD explainer is offered beside the one-bar picture: "${f.xpl}"`);   // task 263: one DC-PD picture under the answer; titles that say "Example (…)" are held by the check below
    const xt = await p.evaluate(() => { const out = [];
      Q.concat(MQ).forEach(q => { const t = q.q + " " + q.o[q.a], x = XPL.EXPLAINERS.find(z => z.asks && z.asks.d.includes(q.d) && [].concat(z.asks.re).every(r => r.test(t)) && !(z.asks.not && z.asks.not.test(t)));
        if (!x) return; const shown = XPL.qtitle(x, t);
        // a percent or dollar figure in the shown title must be in the question, be a rule number, or the title says it is an example
        const rule = { "uninsured-car-damage": ["$25,000", "$300"] }[x.id] || [];
        (shown.match(/\d+%|\$[\d,]+/g) || []).forEach(n => { if (!t.includes(n) && !rule.includes(n) && !/^Example \(/.test(shown)) out.push(`"${shown}" under: ${q.q.slice(0, 50)}`); }); });
      return [...new Set(out)]; });
    xt.slice(0, 5).forEach(bad);
    // (c): named perils burden-of-proof question: the two-column picture, and not the Policy forms table
    const bp = await p.evaluate(() => { const q = MQ.find(q => /Under a named perils contract, who must show/.test(q.q)); if (!q) return null;
      const el = missEl(q, (q.a + 1) % 4, false), pic = el.querySelector(".qpic[data-kind=burden]");
      return { pic: pic && pic.textContent, fig: !!el.querySelector(".qfig") }; });
    if (!bp || !bp.pic) bad("no burden-of-proof picture for the named perils question");
    else { for (const w of ["The INSURED must prove a listed peril caused the loss.", "The INSURER must prove an exclusion applies.", "burst pipe", "The list is the client's job, the exclusions are the insurer's job."]) if (!bp.pic.includes(w)) bad(`burden picture lacks "${w}"`);
      if (bp.fig) bad("the named perils burden question still shows the Policy forms table"); }
    // the picture audit: every dropped id still names a question (a reworded question would quietly get its old picture back)
    const off = await p.evaluate(() => { const ids = new Set(Q.concat(MQ).map(q => qid(q.q))); return [...FIGOFF].filter(i => !ids.has(i)); });
    if (off.length) bad(`${off.length} FIGOFF ids name no question (reworded?): ${off.slice(0, 4)}`);
    // task 177: Fault Determination Rules crash of the rule the source cites; s. 10 (5) beside 10 (6); the DC-PD bar with the question's numbers
    const fd = await p.evaluate(() => { const q = MQ.find(q => /^Your client \(Car A\) is turning left at an intersection/.test(q.q)), d = q && PICS.parse(q);
      return d && { kind: d.kind, s: d.sk && d.sk.s, pair: d.pair && d.pair.s, dcpd: d.bar && d.bar.dcpd,
        cite: (picForCite("reg668", "10 (5)") || "").slice(0, 4), cite2: picForCite("reg668", "s. 10 (6)") ? 1 : 0, css: !!document.getElementById("lw-fdr-css"), none: picForCite("reg668", "4 (1)"), other: picForCite("ribact", "10 (5)") }; });
    if (!fd || fd.kind !== "fdr" || fd.s !== "10 (5)" || fd.pair !== "10 (6)" || fd.dcpd !== 2775) bad(`10 (5) picture: ${JSON.stringify(fd)}`);
    if (fd && !fd.css) bad("a crash sketch was made without its styles (it draws black)");
    // task 199: a crash for every question whose source cites one drawn rule ("s. 8", "s. 19 (a)", worded and "100% at fault" keys);
    // never when the stem's car letters are the reverse of the rule's; a math picture citing one rule shows that crash above its steps
    const f9 = await p.evaluate(() => { const all = Q.concat(MQ), by = id => all.find(q => qid(q.q) === id), kindOf = id => { const q = by(id), d = q && PICS.parse(q); return q ? (d ? d.kind + " " + (d.sk ? d.sk.s : "") : "none") : "missing"; };
      const fdr = all.filter(q => { const d = PICS.parse(q); return d && d.kind === "fdr"; }).length;
      const math = all.map(q => PICS.figure(q)).filter(f => f && (f.dataset.kind === "steps" || f.dataset.kind === "dcpd") && f.dataset.fdr && f.querySelector(".pfdr svg")).length;
      const want = { "15p257n": "fdr 8", "5622r7": "fdr 19 (a)", "1mprt8m": "fdr 18 (b)", "1i8r97l": "fdr 9 (3)", "4z9ueb": "fdr 9 (4)", "1d4jyj9": "fdr 6 (2)",
        // task 385d: four questions now use the law's own letters (B hits A), so each one draws its crash
        "1rllpvl": "fdr 6 (2)", "1fsfe37": "fdr 10 (4)", "5efbw5": "fdr 15 (2)", "11e523r": "fdr 14 (2)" }, got = {};
      for (const id of Object.keys(want)) got[id] = kindOf(id);
      const rev = ["52o141"].filter(id => /^fdr/.test(kindOf(id)));
      const m = by("176em1h"), mf = m && PICS.figure(m);
      return { fdr, math, want, got, rev, m176: mf ? mf.dataset.kind + " " + (mf.dataset.fdr || "") + " " + !!mf.querySelector(".pfdr svg") : "none" }; });
    console.log(`      fault-rule crashes: ${f9.fdr}, math pictures with a crash: ${f9.math}`);
    if (f9.fdr < 45) bad(`only ${f9.fdr} questions show a fault-rule crash (45 expected)`);
    if (f9.math < 9) bad(`only ${f9.math} math pictures show their rule's crash (9 expected)`);
    for (const [id, w] of Object.entries(f9.want)) if (f9.got[id] !== w) bad(`${id}: ${f9.got[id]}, not ${w}`);
    if (f9.rev.length) bad(`a crash whose letters contradict the question (or a rule it doesn't cite): ${f9.rev.join(" ")}`);
    if (f9.m176 !== "dcpd 10 (5) true") bad(`176em1h math picture: ${f9.m176}`);
    if (fd && (fd.cite !== "<svg" || !fd.cite2 || fd.none !== null || fd.other !== null)) bad(`picForCite: ${JSON.stringify(fd)}`);
    // task 261: the "?" after the question text: not before the answer, there after it; it opens the picture in the page, full width, right under the
    // question (the answers move down, nothing covers them); the picture placed lower moves up (one copy) and comes back on Close; the text is unchanged
    await p.evaluate(() => { const q = MQ.find(q => /^Your client \(Car A\) is turning left at an intersection/.test(q.q)); deck = [q]; i = 0; answered = false; render(); });
    if (await p.$("#quiz .qhelp")) bad('a "?" shows before the question is answered');
    const before = await p.$eval("#quiz .qtext", e => e.textContent);
    await tap(p, s, "#quiz .opts .opt"); await W(300);
    if (!(await p.$("#quiz .qtext .qhelp"))) bad('no "?" after the question text once answered');
    else { if ((await p.$eval("#quiz .qtext", e => e.textContent)) !== before) bad('the "?" changed the question text');
      await tap(p, s, "#quiz .qhelp"); await W(400);
      const pp = await p.evaluate(() => { const e = document.querySelector("#quiz .qinl"); if (!e) return null; const c = document.querySelector("#quiz .qcard"), r = e.getBoundingClientRect(), cr = c.getBoundingClientRect(),
          cs = getComputedStyle(c), inner = cr.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth),
          opts = [...c.querySelectorAll(".opts .opt")], covered = [];
        opts.forEach((o, k) => { o.scrollIntoView({ block: "center" }); const b = o.getBoundingClientRect(), hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); if (!hit || !o.contains(hit)) covered.push(k); });
        const fresh = e.getBoundingClientRect(), firstOpt = opts[0].getBoundingClientRect();
        return { kind: e.querySelector(".qpic") ? e.querySelector(".qpic").dataset.kind : "", after: e.previousElementSibling && e.previousElementSibling.classList.contains("qtext"), pos: getComputedStyle(e).position,
          w: Math.round(r.width), inner: Math.round(inner), above: fresh.bottom <= firstOpt.top + 1, covered, pics: c.querySelectorAll(".qpic").length,
          exp: document.querySelector("#quiz .qhelp").getAttribute("aria-expanded"), sw: document.documentElement.scrollWidth, iw: innerWidth }; });
      if (!pp || pp.kind !== "dcpd") bad(`the "?" picture: ${JSON.stringify(pp)}`);
      else { if (!pp.after || pp.pos !== "static") bad(`the "?" picture is not in the page right under the question (after the question: ${pp.after}, position ${pp.pos})`);
        if (pp.w < pp.inner - 2) bad(`the "?" picture is not full width: ${pp.w} of ${pp.inner} px`);
        if (!pp.above) bad("the \"?\" picture is not above the answers");
        if (pp.covered.length) bad(`answers covered while the picture is open: ${pp.covered.map(k => "ABCD"[k]).join(", ")}`);
        if (pp.pics !== 1) bad(`${pp.pics} copies of the picture in the question's box`);
        if (pp.exp !== "true") bad('the "?" does not say it is expanded');
        if (pp.sw > pp.iw + 1) bad(`sideways overflow with the picture open: ${pp.sw}/${pp.iw}`);
        await tap(p, s, "#quiz .qinl .qpopx"); await W(200);
        const cl = await p.evaluate(() => ({ open: !!document.querySelector("#quiz .qinl"), back: !!document.querySelector("#quiz .fb > .qpic"), exp: document.querySelector("#quiz .qhelp").getAttribute("aria-expanded") }));
        if (cl.open || !cl.back || cl.exp !== "false") bad(`Close: ${JSON.stringify(cl)}`); } }
    // during a mock: answering shows nothing
    await p.evaluate(() => { setMode("mock"); mockStart("exam1"); }); await W(500);
    const k = await p.evaluate(() => { const k = mock.qs.findIndex(j => PICS.parse(window.RIBO_MOCKS.exam1.q[j])); mock.cur = k; mockRender(); return k; });
    if (k < 0) bad("no mock exam 1 question with a picture to try during the mock");
    await tap(p, s, "#mockUI .opts .opt"); await W(300);
    if (await p.$("#mockUI .qpic")) bad("a picture shows during a mock");
    if (await p.$("#mockUI .qhelp, #mockUI .qinl")) bad('a "?" or its picture shows during a mock');
    await p.evaluate(() => mockLeave());
  },
  // task 179: pictures as numbered steps; task 261: one screen that plays itself (no "Step x of n", no Back / Next): every step is on the screen,
  // future steps faded until they light up in turn, the answer last; "Play again" starts over; a wrong pick's grey line;
  // calendars for deadline questions; process scenes (who does what, by when); reduced motion shows every step. Every math question
  // (calc.js needsMath) has a picture: the ids without one are printed.
  "Practice: step-by-step pictures": async (p, s, bad) => {
    await go(p, "#practice"); await p.evaluate(() => { if (window.riboVoice) riboVoice.can = () => false; });   // the silent play (task 416: with a voice, Play again reads each step)
    await p.evaluate(() => { const q = MQ.find(q => /A building worth \$1,000,000 is insured for \$600,000/.test(q.q)); deck = [q]; i = 0; answered = false; render(); });
    const wrong = await p.evaluate(() => (deck[0].a + 1) % deck[0].o.length);
    await tap(p, s, `#quiz .opts .opt[data-oi="${wrong}"]`); await W(400);
    const st = () => p.evaluate(() => { const e = document.querySelector("#quiz .fb > .qpic .sp"); if (!e) return null; const a = e.querySelector(".spa");
      return { n: e.querySelectorAll(".sps").length, step: +e.dataset.step, done: e.classList.contains("done"), words: /Step \d+ of \d+|Next step/.test(e.textContent),
        btns: [...e.querySelectorAll(".spb")].filter(b => !b.hidden).map(b => b.textContent.trim()).join("|"), fut: e.querySelectorAll(".sps.fut").length, ansFut: a ? a.classList.contains("fut") : null, why: (e.querySelector(".spw") || {}).textContent || "" }; });
    let a = await st();
    if (!a) return bad("no step player under the co-insurance answer");
    if (a.n < 3 || a.words || a.btns !== "Play again") bad(`one screen: ${JSON.stringify(a)}`);
    // it plays by itself once in view, to the end: every step lit, the answer last
    const cl = await p.evaluate(() => document.querySelector("#quiz .fb > .qpic .sp .spcl2") ? 4300 : 0);   // task 266: a co-insurance picture's first step (the clause) stays 6.5 s
    await p.evaluate(() => document.querySelector("#quiz .fb > .qpic .sp").scrollIntoView({ block: "center" })); await W(a.n * 2200 + 900 + cl); a = await st();
    if (!a.done || a.step !== a.n || a.fut !== 0 || a.ansFut !== false) bad(`after it played: ${JSON.stringify(a)}`);
    if (!/^Your pick, \$/.test(a.why)) bad(`no line on the wrong pick: "${a.why}"`);
    // Play again: back to the first step, the rest faded, then the next step lights up by itself
    await tap(p, s, '#quiz .fb .sp [data-sp="again"]'); await W(300); a = await st();
    if (a.step !== 1 || a.done || a.fut !== a.n - 1 || a.ansFut !== true) bad(`Play again: ${JSON.stringify(a)}`);
    await W(2500 + cl); a = await st(); if (a.step !== 2 || a.fut !== a.n - 2) bad(`Play again, ${((2800 + cl) / 1000).toFixed(1)} s later: ${JSON.stringify(a)}`);
    // a right pick gets no such line; step data from the helper names real questions
    const ww = await p.evaluate(() => { const all = Q.concat(MQ), ids = new Set(all.map(q => qid(q.q))), q = all.find(q => { const m = MATHSTEPS[qid(q.q)]; return m && Object.keys(m.wrongWhy || {}).length && !PICS.parse(q); });
      const m = q && MATHSTEPS[qid(q.q)], k = q ? q.o.findIndex((o, j) => j !== q.a && m.wrongWhy[o]) : -1, w = q && PICS.figure(q, k), r = q && PICS.figure(q, q.a);
      return { kind: w && w.dataset.kind, why: w && (w.querySelector(".spw") || {}).textContent, right: !!(r && r.querySelector(".spw")), pick: q && q.o[k],
        mOff: Object.keys(MATHSTEPS).filter(i => !ids.has(i)), pOff: Object.keys(PROCSTEPS).filter(i => !ids.has(i)) }; });
    if (!ww.kind || ww.kind !== "steps" || !(ww.why || "").startsWith(`Your pick, ${ww.pick}:`) || ww.right) bad(`wrong-pick line from the step data: ${JSON.stringify(ww).slice(0, 200)}`);
    if (ww.mOff.length) bad(`${ww.mOff.length} math step ids name no question (reworded?): ${ww.mOff.slice(0, 4)}`);
    if (ww.pOff.length) bad(`${ww.pOff.length} process scene ids name no question (reworded?): ${ww.pOff.slice(0, 4)}`);
    // calendars and process scenes
    const cs = await p.evaluate(() => { const all = Q.concat(MQ), f = (t, kind) => { const q = all.find(q => t.test(q.q)), e = q && PICS.figure(q); return e ? { kind: e.dataset.kind, text: e.textContent } : null; };
      let proc = 0, box = 0; Object.keys(PROCSTEPS).forEach(i => { const q = all.find(q => qid(q.q) === i), e = q && PICS.figure(q); if (e && e.dataset.kind === "process") { proc++; if (e.querySelector(".spok")) box++; } });
      const bq = all.find(q => /hands a brokerage a premium cheque on Monday/.test(q.q)), bd = bq && STEPS.calParse(bq), be = bd && STEPS.typed(bd, bq);
      return { bank: be ? { kind: bd.kind, text: be.textContent } : null, days: f(/^The insurer sends accident benefit application forms, and the applicant receives them on March 1/), proc, box, n: Object.keys(PROCSTEPS).length }; });
    if (!cs.bank || cs.bank.kind !== "cal" || !/Thu 3/.test(cs.bank.text) || /\bSat\b/.test(cs.bank.text)) bad(`banking-day calendar: ${JSON.stringify(cs.bank).slice(0, 160)}`);
    if (!cs.days || !/March 31|Mar 31/.test(cs.days.text)) bad(`March 1 + 30 days calendar: ${JSON.stringify(cs.days).slice(0, 160)}`);
    if (cs.proc < cs.n - 3 || cs.box !== cs.proc) bad(`process scenes: ${cs.proc} of ${cs.n} shown, ${cs.box} with the answer box`);
    // every math question has a picture
    const cov = await p.evaluate(() => { const seen = new Set(), miss = []; let n = 0;
      Q.concat(MQ).forEach(q => { const id = qid(q.q); if (seen.has(id) || !CALC.needsMath(q.q, q.o)) return; seen.add(id); n++; if (!PICS.steps(q)) miss.push(id); }); return { n, miss }; });
    console.log(`      math questions with a step picture: ${cov.n - cov.miss.length} of ${cov.n}${cov.miss.length ? "; without: " + cov.miss.join(" ") : ""}`);
    if (cov.miss.length > Math.max(3, cov.n * 0.05)) bad(`${cov.miss.length} math questions have no step picture`);
    // with reduced motion every step shows at once, with no buttons
    await p.emulateMedia({ reducedMotion: "reduce" });
    const rm = await p.evaluate(() => { const q = MQ.find(q => /A building worth \$1,000,000 is insured for \$600,000/.test(q.q)), e = PICS.figure(q).querySelector(".sp");
      return { fut: e.querySelectorAll(".fut").length, btn: [...e.querySelectorAll(".spb")].filter(b => !b.hidden).length }; });
    await p.emulateMedia({ reducedMotion: "no-preference" });
    if (rm.fut || rm.btn) bad(`reduced motion: ${rm.fut} faded parts, ${rm.btn} buttons`);
  },
  // task 204 (phone check of the live site): step buttons 44 px tall, no long word clipped in the small step boxes,
  // a 44 px "Open the big picture" link, and no abbreviation spelled out inside a coloured bar segment
  // Home coverages A to H: one grid changed in place. Two bands, a deductible chip that tags A to C and stops at D ("usually not"),
  // the answer letter in purple, a wrong pick in coral with its glossary line; a tapped box shows its glossary line.
  // All 16 home-family Practice questions (28 with the mock sets); phone and desktop; the reduced-motion end state.
  // task 261 add-on: in a family grid picture (business property, CGL, OAP, broker rules) every box can be tapped; the line under the grid
  // swaps to that box's glossary line (TOPICS' own words); the answer's box keeps its ✓ and a second tap brings the answer's line back
  "Practice: family grid boxes tap to their glossary line": async (p, s, bad) => {
    await go(p, "#practice");
    await p.evaluate(() => { const q = Q.concat(MQ).find(q => /^A pharmaceutical warehouse has temperature-sensitive stock/.test(q.q)); deck = [q]; i = 0; answered = false; render(); });
    await tap(p, s, `#quiz .opts .opt[data-oi="${await p.evaluate(() => (deck[0].a + 1) % 4)}"]`); await W(500);
    const st = () => p.evaluate(() => { const e = document.querySelector("#quiz .fb > .qpic .sp"); if (!e) return null; const b = [...e.querySelectorAll(".fg1 .fgb")];
      return { n: b.length, key: b.filter(x => x.querySelector(".fgok")).map(x => x.firstChild.textContent.trim()), sel: b.filter(x => x.getAttribute("aria-pressed") === "true").map(x => x.firstChild.textContent.trim()),
        cap: [...e.querySelectorAll(".sps")][1].querySelector(".spc").textContent, minH: Math.min(...b.map(x => x.getBoundingClientRect().height)), keyLit: b.some(x => x.querySelector(".fgok") && x.classList.contains("wa")) }; });
    await p.evaluate(() => { const e = document.querySelector("#quiz .fb > .qpic .sp"); e.STEP.go(e.STEP.n - 1); e.scrollIntoView({ block: "center" }); });
    let a = await st();
    if (!a) return bad("no family grid under the warehouse answer");
    if (a.n !== 8 || a.key.join() !== "Equipment breakdown" || a.sel.join() !== "Equipment breakdown" || !a.keyLit || !/^2\. Equipment breakdown: /.test(a.cap)) bad(`at the end: ${JSON.stringify(a)}`);
    if (a.minH < 44) bad(`a box is ${Math.round(a.minH)} px tall`);
    const gl = await p.evaluate(() => { for (const d of TOPICS) for (const g of d.groups) if (g.h === "Property side") { const it = g.items.find(x => x[0] === "Stock"); return it ? `2. ${it[1]}: ${it[2]}` : null; } return null; });
    const stock = await p.evaluate(() => [...document.querySelectorAll("#quiz .fb .fg1 .fgb")].findIndex(x => x.firstChild.textContent.trim() === "Stock"));
    await tap(p, s, `#quiz .fb .fg1 .fgb >> nth=${stock}`); await W(300); a = await st();
    if (!gl || a.cap !== gl) bad(`tapping Stock shows "${a.cap.slice(0, 80)}", not the glossary line "${(gl || "").slice(0, 80)}"`);
    if (a.sel.join() !== "Stock" || a.key.join() !== "Equipment breakdown" || !a.keyLit) bad(`after tapping Stock: ${JSON.stringify({ sel: a.sel, key: a.key, lit: a.keyLit })}`);
    await tap(p, s, `#quiz .fb .fg1 .fgb >> nth=${stock}`); await W(300); a = await st();
    if (!/^2\. Equipment breakdown: /.test(a.cap) || a.sel.join() !== "Equipment breakdown") bad(`a second tap does not bring the answer's line back: "${a.cap.slice(0, 60)}"`);
    // every family picture: its boxes are buttons, one per box, the answer's box marked
    const all = await p.evaluate(() => { const seen = new Set(), out = { n: {}, bad: [] };
      Q.concat(MQ).forEach(q => { const id = qid(q.q); if (seen.has(id)) return; seen.add(id); const r = STEPS.concept(q); if (!r || !/^(bizprop|cgl|oap|rules)$/.test(r[0])) return;
        out.n[r[0]] = (out.n[r[0]] || 0) + 1; const b = r[1].querySelectorAll(".fg1 .fgb"), d = r[1].querySelectorAll(".fg1 .spx:not(button)");
        if (!b.length || d.length || r[1].querySelectorAll(".fg1 .fgok").length !== 1) out.bad.push(`${id} ${r[0]}: ${b.length} buttons, ${d.length} plain boxes`); });
      return out; });
    all.bad.slice(0, 6).forEach(m => bad(m));
    for (const f of ["bizprop", "cgl", "rules"]) if (!all.n[f]) bad(`no ${f} picture found to check`);
    console.log("      family grids checked: " + JSON.stringify(all.n));
  },
  // task 265: under an answer, the "Where this fits" map's boxes that the glossary names are buttons; a tap shows the glossary's own line in one
  // strip, full width under the map; the question's part glows; "Why not the others" lines light their own box
  // task 266 (1): a co-insurance picture opens with what the clause is (the site's own lines), both outcomes side by side, this question's
  // case marked; the Course's co-insurance example is one screen that plays itself (no Back / Next)
  "Practice: co-insurance pictures start with what the clause is": async (p, s, bad) => {
    await go(p, "#practice");
    const k = await p.evaluate(() => { const q = Q.concat(MQ).find(q => /\$1,000,000/.test(q.q) && /90%/.test(q.q) && /\$900,000/.test(q.q) && /co-?insurance/i.test(q.q)); if (!q) return null; deck = [q]; i = 0; answered = false; render(); return (q.a + 1) % q.o.length; });
    if (k == null) return bad("no co-insurance question with $1,000,000, 90% and $900,000");
    await tap(p, s, `#quiz .opts .opt[data-oi="${k}"]`); await W(600);
    const r = await p.evaluate(() => { const sp = [...document.querySelectorAll("#quiz .fb .sp")].find(e => e.querySelector(".spcl2")); if (!sp) return null; sp.STEP.go(sp.STEP.n - 1);
      const s0 = sp.querySelector(".sps"), cap = s0.querySelector(".spc").textContent, os = [...s0.querySelectorAll(".spo")];
      return { cap, want: "1. What the clause is: " + THINK.terms.coins[1], n: os.length, mark: os.map(o => o.classList.contains("this") + ":" + !!o.querySelector(".sptag")), short: os[1] && [os[1].querySelectorAll(".spx.wa").length, os[1].querySelectorAll(".spx.whoB").length],   /* the owner's piece: amber since task 374g */
        formula: s0.textContent.includes(THINK.terms.required[0] + " = " + THINK.terms.required[1]) && /Payment = carried ÷ required × loss/.test(s0.textContent), src: /Source: general principle \(not in the exam book\); formula sheet, co-insurance\./.test(s0.textContent),
        steps: sp.STEP.n, words: /Step \d+ of|Next step/.test(sp.textContent) }; });
    if (!r) return bad("no clause picture under the answer");
    if (r.cap !== r.want) bad(`first line: "${r.cap.slice(0, 80)}"`);
    if (r.n !== 2 || r.mark.join() !== "true:true,false:false" || (r.short || []).join() !== "3,1" || !r.formula || !r.src) bad(`clause picture: ${JSON.stringify(r)}`);
    if (r.steps < 4 || r.words) bad(`not one screen of steps: ${r.steps} steps, Step/Next words ${r.words}`);
    await go(p, "#course");
    const x = await p.evaluate(() => { const h = document.querySelector('[data-explainer="coinsurance-math"]'); if (!h) return null; for (let d = h.closest("details"); d; d = d.parentElement.closest("details")) d.open = true;
      const sp = h.querySelector(".xone"); return { one: !!sp, n: sp && sp.STEP && sp.STEP.n, rows: h.querySelectorAll(".xone .sps").length, next: !!h.querySelector('[data-x="next"],[data-x="back"]'), again: !!h.querySelector('.xone [data-sp="again"]'), spk: !!h.querySelector(".xspk"), quiz: !!h.querySelector(".xq,.xquiz,.xtry") || /Your turn/.test(h.textContent) }; });
    if (!x || !x.one || x.n !== 11 || x.rows !== 11 || x.next || !x.again || !x.spk) bad(`Course co-insurance example: ${JSON.stringify(x)}`);
  },
  // task 266 (2): the first use of a glossary term in a block is underlined with the glossary's own line; a tap shows it; never in the answers
  // before they are answered, in headings, buttons, links or the maps
  "Glossary words: underlined with their meaning, tap shows it": async (p, s, bad) => {
    await go(p, "#course");
    const c = await p.evaluate(() => { document.querySelectorAll("details").forEach(d => d.open = true); return new Promise(r => setTimeout(() => {
      const gl = [...document.querySelectorAll("abbr.gl")], all = GLOSSARY.all().concat(window.HARDWORDS ? HARDWORDS.forms().map(f => f[1]) : []);   // task 380: hard words too
      r({ n: gl.length, broken: gl.filter(a => !a.dataset.mean || !all.some(e => e.name === a.dataset.g && e.meaning === a.dataset.mean)).map(a => a.textContent).slice(0, 5),
        wrongPlace: gl.filter(a => a.closest("h1,h2,h3,h4,button,a,summary,.qfig,.figdef,[data-nogloss]")).map(a => a.textContent).slice(0, 5),
        twice: [...new Set(gl.map(a => a.parentElement.closest("p,li,td")))].filter(b => b && new Set([...b.querySelectorAll("abbr.gl")].map(a => a.dataset.g)).size !== b.querySelectorAll("abbr.gl").length).length }) }, 600)); });
    if (c.n < 150) bad(`only ${c.n} glossary words underlined in the Course`);
    if (c.broken.length) bad(`underlines with no glossary line: ${c.broken.join(", ")}`);
    if (c.wrongPlace.length) bad(`underlined in a heading, button, link or map: ${c.wrongPlace.join(", ")}`);
    if (c.twice) bad(`${c.twice} paragraphs underline the same term twice`);
    console.log(`      glossary words underlined in the Course: ${c.n}`);
    await go(p, "#practice");
    const k = await p.evaluate(() => { const q = Q.find(q => /subrogat/i.test(q.o[q.a]) && /subrogat/i.test(q.e || "")) || Q.find(q => /deductible/i.test(q.e || "")); deck = [q]; i = 0; answered = false; render(); return (q.a + 1) % q.o.length; });
    await W(400);
    if (await p.evaluate(() => document.querySelectorAll("#quiz .opts abbr.gl").length)) bad("an answer is underlined before it is answered");
    await tap(p, s, `#quiz .opts .opt[data-oi="${k}"]`); await W(700);
    const n = await p.evaluate(() => document.querySelectorAll("#quiz .fb .explain abbr.gl").length);
    if (!n) return bad("no glossary word underlined in the explanation");
    await p.evaluate(() => document.querySelector("#quiz .fb .explain abbr.gl").scrollIntoView({ block: "center" }));
    await tap(p, s, "#quiz .fb .explain abbr.gl"); await W(300);
    // a tap opens the word's meaning in the side panel (side.js), with the glossary's own line
    const t = await p.evaluate(() => { const a = document.querySelector("#quiz .fb .explain abbr.gl"), sd = document.getElementById("side"); return { open: !!sd && !sd.hidden && sd.getClientRects().length > 0, has: !!sd && sd.textContent.replace(/\s+/g, " ").includes(a.dataset.mean.slice(0, 60)), word: a.textContent }; });
    if (!t.open || !t.has) bad(`a tap on "${t.word}" does not open its glossary line: ${JSON.stringify(t)}`);
  },
  // task 275 (phone QA of d411d18): a tap in the middle of a map box that holds an abbreviation updates the strip (no side panel);
  // the "?" panel opens with its title and Close below the sticky tab bar; the docked calculator (a short band; the tab bar scrolls away while it is open) hides no answer
  "Phone: map box taps win, the ? panel stays below the tab bar, the calculator leaves the answers readable": async (p, s, bad) => {
    if (!isPhone(s)) return;
    await go(p, "#practice");
    const k = await p.evaluate(() => { const q = Q.concat(MQ).find(q => { const r = ruleFor(q); return r && r[1] === "Who regulates what"; }); if (!q) return null; deck = [q]; i = 0; answered = false; figSeen.clear(); render(); return (q.a + 1) % q.o.length; });
    if (k == null) return bad("no question with the regulators map");
    await tap(p, s, `#quiz .opts .opt[data-oi="${k}"]`); await W(600);
    const box = await p.evaluate(() => { const ps = [...document.querySelectorAll("#quiz .qfig .fmk")], f = ps.find(x => /^FSRA/.test(x.textContent.trim()));
      if (!f) return null; f.scrollIntoView({ block: "center" }); const r = f.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, abbr: document.querySelectorAll("#quiz .qfig .fmk abbr").length }; });
    if (!box) return bad("no FSRA box on the regulators map");
    if (box.abbr) bad(`${box.abbr} abbreviation links are still inside the map boxes`);
    await W(300); const c = await p.evaluate(() => { const f = [...document.querySelectorAll("#quiz .qfig .fmk")].find(x => /^FSRA/.test(x.textContent.trim())), r = f.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await p.touchscreen.tap(c.x, c.y); await W(400);
    const r = await p.evaluate(() => { const sd = document.getElementById("side"), d = document.querySelector("#quiz .qfig .figdef"); return { side: !!sd && !sd.hidden && sd.getClientRects().length > 0, def: d && !d.hidden ? d.textContent.slice(0, 40) : "" }; });
    if (r.side || !/^FSRA/.test(r.def)) bad(`a tap in the middle of the FSRA box: ${JSON.stringify(r)}`);
    // the "?" panel: open it with the question low on the screen; its title and Close end up below the sticky tab bar and can be tapped
    await go(p, "#practice");
    const ok = await p.evaluate(() => { const q = MQ.find(q => /^Your client \(Car A\) is turning left at an intersection/.test(q.q)); if (!q) return false; deck = [q]; i = 0; answered = false; render(); return true; });
    if (!ok) return bad("the left-turn question (a tall ? picture) is gone");
    await tap(p, s, "#quiz .opts .opt"); await W(400);
    if (!(await p.$("#quiz .qhelp"))) return bad('no "?" on the left-turn question');
    await p.evaluate(() => { const c = document.querySelector("#quiz .qcard"); scrollTo(0, scrollY + c.getBoundingClientRect().top - innerHeight * 0.8); });
    await W(300); await tap(p, s, "#quiz .qhelp"); await W(1200);
    const h = await p.evaluate(() => { const nav = document.querySelector("nav.tabs").getBoundingClientRect().bottom, hd = document.querySelector("#quiz .qinl .qinlhd"), x = document.querySelector("#quiz .qinl .qpopx");
      if (!hd) return null; const a = hd.getBoundingClientRect(), b = x.getBoundingClientRect(), hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
      return { nav: Math.round(nav), top: Math.round(a.top), closeIn: b.top >= nav - 1 && b.bottom <= innerHeight, hit: !!hit && (hit === x || x.contains(hit)) }; });
    if (!h) return bad("the ? panel did not open");
    if (h.top < h.nav - 1 || !h.closeIn || !h.hit) bad(`the ? panel's title and Close: ${JSON.stringify(h)}`);
    // the calculator on a phone: one short band across the bottom; the answers end above it (or, if they can't all fit, the question has reached the tab bar)
    await go(p, "#practice");
    await p.evaluate(() => { const m = Q.find(q => /^Your client is 0% at fault/.test(q.q) && CALC.needsMath(q.q, q.o)) || Q.find(q => CALC.needsMath(q.q, q.o)); setMode("practice"); deck = [m]; i = 0; answered = false; render(); });
    await W(400);
    if (!(await p.$("#quiz .calcbtn"))) return bad("no Calculator button on a math question");
    await p.evaluate(() => { const c = document.querySelector("#quiz .qcard"); scrollTo(0, scrollY + c.getBoundingClientRect().top - 120); });
    await tap(p, s, "#quiz .calcbtn"); await W(500);
    const cb = await p.evaluate(() => { const b = document.querySelector(".calc:not([hidden])"); if (!b) return null; const r = b.getBoundingClientRect(), nav = document.querySelector("nav.tabs").getBoundingClientRect().bottom;
      const os = [...document.querySelectorAll("#quiz .opts .opt")].map(o => o.getBoundingClientRect()), qt = document.querySelector("#quiz .qtext").getBoundingClientRect().top;
      return { w: Math.round(r.width), h: Math.round(r.height), iw: innerWidth, top: Math.round(r.top), end: Math.round(Math.max(...os.map(o => o.bottom))), qt: Math.round(qt), nav: Math.round(nav),
        covered: os.filter(o => o.bottom > r.top + 1 && o.top < r.bottom).length }; });
    if (!cb) return bad("the calculator did not open");
    if (cb.w < cb.iw - 24 || cb.h > 280) bad(`the docked calculator is ${cb.w} x ${cb.h} on a ${cb.iw} px screen`);
    if (cb.covered || cb.qt < 0) bad(`the docked calculator hides ${cb.covered} answers, or the question's first line is off screen: ${JSON.stringify(cb)}`);
    if (await p.evaluate(() => getComputedStyle(document.querySelector("nav.tabs")).position) !== "static") bad("the tab bar still sticks while the calculator is docked");
    // the digits read as on a phone calculator: 7 8 9 / 4 5 6 / 1 2 3, a 3 x 3 block on the left; then 0 . = in the next column
    const kp = await p.evaluate(() => { const at = k => { const r = document.querySelector(`.calc .ckeys button[data-k="${k}"]`).getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; };
      const g = [["7", "8", "9"], ["4", "5", "6"], ["1", "2", "3"]].map(r => r.map(at)), c4 = ["0", ".", "="].map(at), left = Math.min(...[...document.querySelectorAll(".calc .ckeys button")].map(b => b.getBoundingClientRect().left));
      const cols = [0, 1, 2].every(c => g.every(r => Math.abs(r[c].x - g[0][c].x) <= 1)), rows = g.every(r => r.every(k => Math.abs(k.y - r[0].y) <= 1));
      const order = g[0][0].x < g[0][1].x && g[0][1].x < g[0][2].x && g[0][0].y < g[1][0].y && g[1][0].y < g[2][0].y, onLeft = Math.abs(g[0][0].x - (left + (g[0][1].x - g[0][0].x) / 2)) <= 3;
      const next = c4.every((k, i) => Math.abs(k.y - g[i][0].y) <= 1 && k.x > g[0][2].x && Math.abs(k.x - c4[0].x) <= 1);
      return { cols, rows, order, onLeft, next }; });
    if (Object.values(kp).some(v => !v)) bad(`the phone keypad is not 7 8 9 / 4 5 6 / 1 2 3 on the left with 0 . = beside it: ${JSON.stringify(kp)}`);
    await tap(p, s, ".calc .cx"); await W(300);
    if (await p.evaluate(() => getComputedStyle(document.querySelector("nav.tabs")).position) !== "sticky") bad("the tab bar does not stick again once the calculator is closed");
  },
  // task 268: the calculator moves by its head (the handle, or the whole head), stays on screen, keeps its spot through a resize, the next question
  // and a reload (this visit), a double-click on the handle puts it back; docked on a phone it moves only up and down; arrow keys move it too
  // task 274: the 40 longest Practice explanations cut to the rule, the sum and one short line per wrong answer (4,411 words before);
  // two sums link their recipe picture; and on a phone no blank band sits above the tabs when the title is hidden
  "Practice explanations cut short: rule, sum, one line per wrong answer, a recipe link where one fits; no blank band above the tabs": async (p, s, bad) => {
    await go(p, "#practice"); await W(500);
    const IDS = ["xqvwe4","1yfjj5b","6o0u7x","hyrqlt","1dxv73i","28n4q6","2g3ykq","ni21r9","fzzpl6","1b0x2lw","1i5ohps","6a44ql","11vwuki","1aqjn7q","1x51btq","l21xqx","4oj0q0","q9cb3y","opdubq","1pf8c9e","1fpet9u","1vmb5jc","v51nwt","1rllpvl","rt6x7w","12ya8ie","f768xa","ktnkqv","508pnb","1ofouul","1if0gq","cecm9c","lqroy0","1vejht4","1fsfe37","u566c5","1o0ug5h","1hvpjnj","hzd9p0","nf3sez"];
    const MR = { fzzpl6: 3, "1x51btq": 1 };
    const r = await p.evaluate(([IDS, MR]) => { const out = { bad: [], n: 0, words: 0, links: 0, dx: 0 }, words = t => t.trim().split(/\s+/).length;
      IDS.forEach(id => { const q = Q.find(x => x.id === id); if (!q) { out.bad.push(id + ": not found"); return; } out.n++; out.words += words(q.e);
        const w = whyNot(q), mr = MR[id] || 0;
        if (!w || w.items.length !== q.o.length - 1 || w.items.some(it => it.ois.length !== 1)) out.bad.push(id + ": not one line per wrong answer");
        if (/\b(shares?|shared|proportion(s|al|ate|ately)?)\b/i.test(q.e.replace(/“[^”]*”/g, ""))) out.bad.push(id + ": says share or proportion");
        if ((q.mr || 0) !== mr) out.bad.push(id + ": recipe " + q.mr + ", not " + mr);
        const el = missEl(q, null, false), a = el.querySelector(".mbody .mrq a");
        if (DCPD.ofQ(q)) { out.dx++; if (a) out.bad.push(id + ": a recipe link beside the one-bar DC-PD picture"); }
        else if (mr) { out.links++; if (!a || +a.dataset.recipe !== mr) out.bad.push(id + ": no link to recipe " + mr); }
        else if (a) out.bad.push(id + ": a recipe link with no recipe"); });
      return out; }, [IDS, MR]);
    if (r.n !== 40) bad(`${r.n} of the 40 questions found`);
    if (r.bad.length) bad(r.bad.slice(0, 8).join("; "));
    if (r.links + r.dx !== 2) bad(`${r.links} recipe links and ${r.dx} DC-PD pictures for the 2 recipe sums`);
    if (r.words > 3225) bad(`the 40 explanations are ${r.words} words together (4,411 before the cut; 3,064 after it, then tasks 286 and 292 added the law's conditions to five of them, and task 390 the two lines a learner asked for on the friend's car)`);
    // task 286: two right answers say only what the law or the wording backs
    const t286 = await p.evaluate(() => { const v = Q.find(x => /^A homeowner leaves on a 6-week trip/.test(x.q)), b = Q.find(x => /^A broker finds out a coworker is using client premiums/.test(x.q));
      return { v: v && v.o[v.a], ve: v && v.e, b: b && b.o[b.a], be: b && b.e }; });
    if (!t286.v || /30 days/.test(t286.v) || !/not the law \(30 days in a row is common\)/.test(t286.ve)) bad(`vacancy question: right answer "${t286.v}" should give no day count; the explanation says the wording sets it`);
    const f286 = await p.evaluate(() => { const g = re => (Q.find(x => re.test(x.q)) || {}).e || ""; return { car: g(/^A client drives a friend's car occasionally/), ab: g(/^Which statement about Ontario's no-fault accident benefits/), tr: g(/^The brokerage is short of cash for this month's rent/) }; });
    if (/Uninsured Automobile and DCPD/.test(f286.car) || !/Not DCPD: the friend's car is described in the friend's own policy \(2\.2\.3 \(7\)\)/.test(f286.car)) bad("friend's car: DCPD is listed without its condition (OAP 1, 2.2.3 (7))");
    if (!/for a minor injury, medical and rehab together up to \$3,500 plus HST \(s\. 18 \(1\)\)/.test(f286.ab) || /attendant care are mandatory, up to \$3,500/.test(f286.ab) || !/a car you own or regularly use gets only Accident Benefits \(2\.2\.3 \(5\)\)/.test(f286.car) || !/Parts II, IV, V and VI/.test(f286.ab)) bad("no-fault benefits: the minor-injury cap or the optional Parts are missing");
    if (!/Premiums are trust money \(RIB Act, s\. 32 \(1\)\)/.test(f286.tr)) bad("trust account: premiums as trust money should cite RIB Act s. 32 (1)");
    if (!t286.b || /RIBO/.test(t286.b) || !/s\. 16 \(4\), para\. 4/.test(t286.be) || !/s\. 15 \(1\), para\. 16/.test(t286.be)) bad(`coworker question: right answer "${t286.b}"; the explanation needs Reg. 991 s. 16 (4) para. 4 and s. 15 (1) para. 16`);
    // under an answer in Practice: the main part and one line per wrong answer
    const a = await p.evaluate(() => { const q = Q.find(x => x.id === "hyrqlt"); setMode("practice"); deck = [q]; i = 0; answered = false; render(); return q.a; });
    await tap(p, s, `#quiz .opt[data-oi="${a}"]`); await W(400);
    const v = await p.evaluate(() => { const fb = document.querySelector("#quiz .fb"); return { lines: fb.querySelectorAll(".wnl li").length, main: (fb.querySelector(".explain span") || {}).textContent || "", wide: document.scrollingElement.scrollWidth > innerWidth + 1 }; });
    if (v.lines !== 3 || /Why not/.test(v.main) || !v.main || v.wide) bad(`under the answer: ${v.lines} lines for the wrong answers, main part "${v.main.slice(0, 90)}"`);
    // phone: the tabs start at the top on every tab but Today (the title is hidden there)
    if (isPhone(s)) for (const h of ["#map", "#practice", "#course"]) {
      await go(p, h); await p.evaluate(() => scrollTo(0, 0)); await W(200);
      const t = await p.evaluate(() => Math.round(document.querySelector("nav.tabs").getBoundingClientRect().top));
      if (t > 12) bad(`${h}: the tabs start ${t}px from the top (a blank band above them)`);
    }
  },

  "Night before and last look keep each rule's condition (task 292)": async (p, s, bad) => {
    // a fact-check found lines that left out the law's condition; each must keep it (OAP 1, Reg. 668, Reg. 991, SABS, Stat. Cond., RIB Act)
    const txt = async u => { await p.goto(BASE + u); await W(400); return p.evaluate(() => document.body.textContent.replace(/\s+/g, " ")); };
    const nb = await txt("night-before.html"), ll = await txt("last-look.html");
    const need = [[nb, "night-before", [/at-fault %, less that % of the Collision deductible, when DC-PD also applies; if not, Collision pays all the damage less its full deductible/,
        /two cars, two rules giving 100 and 0 = 50% \(s\. 4 \(2\)\)/, /except acting as a licensed life insurance agent \(Reg\. 991 s\. 15 \(1\) para\. 10, 15 \(2\)\)/,
        /Theft rental \(All Perils, Comprehensive or Specified Perils, not Collision\): from 72 hours after the theft is reported/, /Fire or lightning, if you are insured for them: no deductible/,
        /\$3,500 plus HST, for medical and rehabilitation only, less what was paid under the Minor Injury Guideline/, /\$1M catastrophic, plus HST/,
        /Insurer pays \(if it doesn't repair, rebuild or replace\)/, /tell insurer and pay any extra premium/, /places insurance \(not life insurance\)/]],
      [ll, "last-look", [/\$1,800 back, if no minimum retained premium was set/, /14 days of delivery and pay any extra premium/, /no deductible, if you are insured for them/,
        /same lane, the car in front stopped or moving forward: the car behind is 100%/, /Two cars, and two rules apply, one gives 100% and the other 0%/,
        /charged, as a result of the incident, with impaired driving/, /when the other driver is wholly or partly at fault/, /except acting as a licensed life insurance agent/,
        /Damage − your deductible, but at most owner's deductible − your deductible/, /damage \$800, owner's deductible \$1,000: \$300/, /The local minimum, but never more than the \$200,000 Ontario minimum/]]];
    for (const [t, where, res] of need) for (const re of res) if (!re.test(t)) bad(`${where}: no "${re.source.replace(/\\/g, "").slice(0, 70)}"`);
    if (/In another province/i.test(ll) || /Two rules apply, one gives/.test(ll)) bad("last-look: an old line without its condition is back");
    // concepts: the fee line uses laws/reg991.js's line for s. 14 para. 8 (not quoted), not "grossly out of proportion"
    const fee = await p.evaluate(async () => { const t = await (await fetch("concepts.js", { cache: "no-store" })).text(), m = t.match(/"fee-code":\[[^\]]*/); return m ? m[0] : ""; });
    if (!/not so out of proportion that it is unconscionable \(far too high\)/.test(fee) || /grossly/.test(fee)) bad(`fee line: "${fee.slice(0, 90)}"`);
  },

  "Course cards keep each law line's condition (task 297)": async (p, s, bad) => {
    // a fact-check of concepts.js against ribo/laws: each card keeps the condition word of its law line
    await go(p, "#course");
    const t = await p.evaluate(async () => (await (await fetch("concepts.js", { cache: "no-store" })).text()).replace(/\s+/g, " "));
    const need = [/"knew or should have known they drove uninsured","drove when not authorized by law",/, /"was convicted of a criminal offence involving operating a car"\]\]/,
      /qualify for more than one of income replacement, non-earner and caregiver/, /neither minor nor catastrophic: at most \$65,000 plus HST/,
      /after 104 weeks the 70% figure is at least \$185/, /up to the weekly amount the option fixes, less other income replacement assistance/,
      /the unpaid primary caregiver who lived with the person in need of care/, /30 days after the complete application for death, funeral, education, visitors and personal items/,
      /by the insurer liable under Insurance Act s\. 268 \(2\)/, /except a minimum premium shown on the Certificate/, /never a minimum premium shown on the Certificate/,
      /only if the Discipline Committee finds the facts would amount to it in Ontario/, /Exempt include:/, /An individual whose certificate is suspended follows a different rule/,
      /Charging a fee as well as keeping part of the premium\?/, /A conviction after October 1, 1981/, /at reasonable rates or on the form needed\./,
      /director, officer, partner or principal broker who knowingly agrees to the brokerage's misconduct commits misconduct too/,
      /only on the terms the money was received under/, /The sole proprietor or its employee, a partner, or an officer or director/,
      /another financial guarantee the Manager approves/, /if RIBO shows possible misconduct involving that property/, /a described car with the owner's consent/,
      /Tell the insurer promptly, in writing,/, /Give out client information only if/, /if there are none, or you are in doubt/, /to anyone who asks, and published/];
    for (const re of need) if (!re.test(t)) bad(`concepts.js: no "${re.source.replace(/\\/g, "").slice(0, 70)}"`);
    for (const old of ["is guilty too", "Share client information", "May share", "(any province)", "a general insurance agent", "if satisfied of their integrity", "your own insurer pays accident benefits"])
      if (t.includes(old)) bad(`concepts.js: an old line is back: "${old}"`);
  },

  "Exam day card says only what the exam-day notes say (task 303)": async (p, s, bad) => {
    await go(p, "#examday"); await W(500);
    const t = await p.evaluate(() => (document.querySelector("dialog.xday") || document.body).innerText.replace(/\s+/g, " "));
    if (/unless approved/i.test(t) || !/No food\./.test(t)) bad("Exam day: the food line should be just \"No food.\"");
    if (/tablet/i.test(t)) bad("Exam day: tablets are not in the Rule 2.3 list");
    if (!/Answer every question \(our plan\)\. A blank can't earn a mark/.test(t)) bad("Exam day: the blank line is not marked as our plan");
  },

  // task 459: 12 questions whose right answer has a near twin; the words that decide are marked in both options once answered, never before
  "Near twins: the words that decide are marked in both options after answering (task 459)": async (p, s, bad) => {
    await go(p, "#practice");
    const ids = await p.evaluate(() => { const seen = new Set(); return Q.concat(MQ).filter(q => q.tw && !seen.has(q.id) && seen.add(q.id)).map(q => { const n = x => x.toLowerCase().split(/\s+/), A = n(q.o[q.a]), B = n(q.o[q.tw.o]), at = (t, w) => t.split(w).length - 1;
      return { id: q.id, d: q.d, key: q.o[q.a], twin: q.o[q.tw.o], wrong: q.tw.o === q.a, k: at(q.o[q.a], q.tw.k), t: at(q.o[q.tw.o], q.tw.t), rest: q.o[q.a].replace(q.tw.k, "#") === q.o[q.tw.o].replace(q.tw.t, "#"), why: !!whyNot(q) }; }); });
    const per = {}; ids.forEach(x => { per[x.d] = (per[x.d] || 0) + 1; if (x.wrong || !x.k || !x.t || !x.why) bad(`${x.id}: ${JSON.stringify(x)}`); if (!x.rest && x.id !== "1yfjj5b") bad(`${x.id}: the two options differ in more than the marked words`); });
    if (ids.length < 12 || ["auto", "hab", "com", "gen"].some(d => (per[d] || 0) < 3)) bad("near twins per area: " + JSON.stringify(per));
    for (const pickTwin of [true, false]) for (const x of ids) {
      const r = await p.evaluate(([id, tw]) => { const q = Q.concat(MQ).find(z => z.id === id); topic = "mockredo"; redoDeck = [q]; start(); const i0 = deck.findIndex(z => z.id === id); i = i0; render();
        const before = document.querySelectorAll("#quiz .twm").length; document.querySelector(`#quiz .opt[data-oi="${tw ? q.tw.o : q.a}"]`).click();
        const m = oi => [...document.querySelectorAll(`#quiz .opt[data-oi="${oi}"] .twm`)].map(e => e.textContent).join("|"), l = document.querySelector("#quiz .explain .twl"), K = oi => document.querySelector(`#quiz .opt[data-oi="${oi}"] .k`).textContent, t = document.querySelector(`#quiz .opt[data-oi="${q.a}"] .k+span`).textContent;
        return { before, k: m(q.a) === q.tw.k, t: m(q.tw.o) === q.tw.t, line: l && l.textContent, want: `What decides: ${q.tw.k} (${K(q.a)}), not ${q.tw.t} (${K(q.tw.o)}).`, text: t === q.o[q.a], wide: document.documentElement.scrollWidth - innerWidth }; }, [x.id, pickTwin]);
      if (r.before || !r.k || !r.t || r.line !== r.want || !r.text || r.wide > 0) bad(`${x.id}, ${pickTwin ? "twin" : "right"} picked: ${JSON.stringify(r)}`); }
    const miss = await p.evaluate(id => { const q = Q.concat(MQ).find(z => z.id === id), e = missEl(q, q.tw.o, false); return { c: [...e.querySelectorAll("summary .twm")].map(x => x.textContent).join("|"), w: q.tw.t + "|" + q.tw.k, l: (e.querySelector(".twl") || {}).textContent }; }, "1fkk4k3");
    if (miss.c !== miss.w || miss.l !== "What decides: in excess of, not up to.") bad("the missed-question card: " + JSON.stringify(miss));
  },
  "Practice explanations keep the law's condition (task 307)": async (p, s, bad) => {
    // a check of all Practice questions against ribo/laws: 18 explanations get the law's condition or the right cite; questions and answers are unchanged
    await go(p, "#practice");
    const r = await p.evaluate(() => { const e = re => (Q.find(x => re.test(x.q)) || {}), out = [];
      const need = [[/^A client pays their annual premium to the brokerage by cheque/, /only money that belongs to the brokerage, such as earned commission, may move to its general account/],
        [/^A broker's brokerage is partly owned by one of the insurers/, /in writing, tied to the recommendation \(Reg\. 991, s\. 14, para\. 7\.1\)/],
        [/^An insurer wants to cancel an auto policy for a reason other than non-payment/, /electronically if the client consented/],
        [/^A client starts using their personal car for paid food delivery/, /promptly, in writing \(OAP 1, 1\.4\.1\)/],
        [/^A client's 19-year-old son lives at home/, /is an added driver, so list him/],
        [/^A client wants to rent their personal car to strangers/, /excluded, except certain accident benefits \(OAP 1, 1\.8\.3\)/],
        [/^Your client's car is damaged in a collision in New York State/, /its owner or driver is identified \(OAP 1, 5\.1\.2, 5\.2\.3\)/],
        [/^What is the purpose of the deductible under Section 7/, /none for fire or lightning, if you are insured for them/],
        [/^What is the most Section 5 \(uninsured automobile\) pays for one accident in Ontario/, /Section 5's limit is the minimum liability limit, \$200,000 in Ontario: the most it pays/],
        [/^A client's car is written off\. They still owe \$25,000/, /at most the actual cash value, less the deductible/],
        [/^A client owns a rare classic car/, /set the car's value in advance/],
        [/^OPCF 28 \(reduction of coverage for named persons\)/, /except the accident benefits the law requires \(OAP 1, 1\.3\)/],
        [/^A client asks if their OAP 1 covers personal belongings stolen/, /damage caused by another person's use of a car in Ontario, with another insured car involved, not theft/],
        [/^A client's car rolls forward in an automatic car wash/, /DCPD needs another insured car involved, in Ontario \(OAP 1, 6\.1\)/]];   // task 332 gave this question a new stem: the facts decide
      need.forEach(([q, re]) => { const x = e(q); if (!x.e) out.push("not found: " + q.source.slice(1, 50)); else if (!re.test(x.e)) out.push("no condition: " + q.source.slice(1, 50)); });
      if (Q.some(x => /Statutory Condition 5 \(2\) \(a\)|SABS s\. 2 \(1\.0\.4\) \(d\)/.test(x.e))) out.push("a cite with a paragraph the law file doesn't have is back");
      const c = e(/^A client cancels their auto policy mid-term/); if (!c.o || c.o[c.a] !== "Short-rate: the refund is less the insurer's handling costs" || c.o.some(o => /share|depending/i.test(o))) out.push("mid-term cancel: options " + JSON.stringify(c.o));
      return out; });
    const oq = await p.evaluate(async () => (await (await fetch("laws/oap.js", { cache: "no-store" })).text()).includes("All three share equally"));
    if (oq) bad('laws/oap.js: the s. 3.3.5 quiz still says "All three share equally"');
    r.forEach(x => bad(x));
  },

  "Step pictures keep the law's condition, and no step twice (task 314)": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(async () => { const out = [], M = window.MATHSTEPS || {}, P = window.PROCSTEPS || {}, cap = (o, n) => ((o || {}).steps || [])[n] ? o.steps[n].cap : "";
      if (!/^1\. For claims against each other/.test(cap(M.fag4a, 0))) out.push("fag4a: no 'for claims against each other'");
      if (!/the uninsured driver is identified \(OAP 1, 5\.2\.3\)/.test(cap(M.z1hi1j, 0))) out.push("z1hi1j: no 'identified'");
      if (!/each collision between two cars is 50\/50 \(Reg\. 668 s\. 11 \(2\)\)/.test(cap(M.ta2cmb, 0))) out.push("ta2cmb: no 'two cars'");
      if (/95\/5 split|shared between|higher share/.test(JSON.stringify(M))) out.push("mathsteps: a split or share word is back");
      if (/without a hearing/.test(JSON.stringify(P))) out.push("procsteps: 'without a hearing' is back");
      if (!/or the Manager is satisfied/.test(cap(P.dgpwjk, 1)) || !/the Manager is not satisfied first/.test(cap(P["1c8v9ao"], 2))) out.push("E&O expiry: no 'Manager is satisfied'");
      if (!/neglected, or its clients aren't protected, or trust funds were converted/.test(cap(P.bdfei8, 0))) out.push("bdfei8: the three grounds are not 'or'");
      if (!/unless the member, in good faith, didn't get it/.test(cap(P.tnv287, 1))) out.push("tnv287: no s. 29 (1) exception");
      Object.keys(P).forEach(k => { const t = P[k].steps.map(x => x.cap.replace(/^\d+\.\s*/, "")); if (new Set(t).size < t.length) out.push(k + ": a step twice");
        P[k].steps.forEach((x, n) => { if (!x.cap.startsWith((n + 1) + ". ")) out.push(k + ": step " + (n + 1) + " is numbered wrong"); }); });
      const all = Q.concat(MQ), opt = (re, o) => { const q = all.find(x => re.test(x.q)); return q && q.o.includes(o) && Object.keys((M[qid(q.q)] || {}).wrongWhy || {}).concat([(M[qid(q.q)] || {}).answer]).includes(o); };
      if (!opt(/^A client has two home policies by mistake/, "$100,000, split between the insurers")) out.push("two home policies: option and its step key differ");
      if (Q.some(x => /Section 5 has no minimum/.test(x.e))) out.push("the uninsured-limit explanation says 'no minimum' under a stem that asks for the minimum");
      const lq = Q.concat(MQ).find(x => (STEPS.concept(x) || [])[0] === "ab" && /Seven cases cut off/.test(STEPS.concept(x)[1].textContent));
      if (!lq) out.push("no accident benefits picture shows the 4.3 card"); else if (STEPS.concept(lq)[1].querySelectorAll(".ablist li").length !== 7) out.push("the 4.3 card's seven cases are not a list of 7");
      const rd = await (await fetch("realdocs.js", { cache: "no-store" })).text();
      if (!/15 statutory conditions Ontario sets for home policies \(Insurance Act s\. 148\)/.test(rd)) out.push("realdocs: the 15 conditions are not named as the home policy's");
      return out; });
    r.forEach(x => bad(x));
  },

  "Words in exam questions fit a phone: no sideways scroll, no text under 12px (task 316)": async (p, s, bad) => {
    await go(p, "#course"); await W(300);
    const r = await p.evaluate(async () => { const d = [...document.querySelectorAll("details.lesson")].find(x => /Abbreviations and names/.test((x.querySelector("summary") || {}).textContent || ""));
      if (!d) return { err: "no Abbreviations and names lesson" }; d.open = true; await new Promise(f => setTimeout(f, 300));
      const w = d.querySelector("#tkGloss"); if (!w) return { err: "no Words in exam questions table" };
      w.scrollIntoView({ block: "start" }); await new Promise(f => setTimeout(f, 200));
      const t = w.querySelector(".tbl"), cells = [...w.querySelectorAll("td")], small = cells.filter(c => parseFloat(getComputedStyle(c).fontSize) < 12).length;
      const wr = w.getBoundingClientRect(), out = cells.filter(c => { const b = c.getBoundingClientRect(); return b.right > wr.right + 1 || b.left < wr.left - 1; }).length;
      return { rows: w.querySelectorAll("tbody tr").length, over: t.scrollWidth - t.clientWidth, page: document.scrollingElement.scrollWidth - innerWidth, small, out,
        head: getComputedStyle(w.querySelector("thead")).display, w: innerWidth }; });
    if (r.err) return bad(r.err);
    if (r.rows < 50) bad(`only ${r.rows} words in the table`);
    if (r.over > 1 || r.page > 1 || r.out) bad(`the table needs sideways scrolling (${r.over} px in its box, ${r.page} px on the page, ${r.out} cells outside) at ${r.w} px`);
    if (r.small) bad(`${r.small} cells have text under 12px`);
    if (isPhone(s) && r.head !== "none") bad("on a phone the words are not stacked as cards");
    if (!isPhone(s) && r.head === "none") bad("on a computer the table lost its header row");
  },

  "Calculator: the caret goes mid-sum, and keys and ⌫ work there (task 321)": async (p, s, bad) => {
    await go(p, "#practice");
    const opened = await p.evaluate(() => { const ms = Q.filter(q => CALC.needsMath(q.q, q.o)); setMode("practice"); deck = ms.slice(0, 1); i = 0; answered = false; render();
      const c = document.querySelector("#quiz .qcard"); if (!c) return false; c.scrollIntoView({ block: "start" }); if (!CALC.isOpen()) CALC.openFor(c); return CALC.isOpen(); });
    if (!opened) return bad("the calculator does not open on a math question");
    await W(300);
    for (const k of [..."4800", "−", "(", ..."300", "×", ..."0.2", ")"]) await tap(p, s, `.calc .ckeys [data-k="${k}"]`);
    const st = () => p.evaluate(() => ({ ...CALC.state(), line: document.querySelector(".calc .cexpr").textContent, res: document.querySelector(".calc .cres").textContent, car: document.querySelectorAll(".calc .cexpr .ccar").length }));
    let r = await st();
    if (r.ex !== "4800−(300×0.2)" || r.res !== "4,740" || r.line !== "4,800 − (300 × 0.2)") return bad(`typing the sum: ${JSON.stringify(r)}`);
    if (r.car !== 1 || r.cp !== r.ex.length) bad(`after typing, the caret is not at the end: ${JSON.stringify(r)}`);
    // a click or tap on the right half of the 8 puts the caret after it; ⌫ takes the 8 away, 9 goes in its place
    const pt = await p.evaluate(() => { const sp = document.querySelector('.calc .cexpr [data-i="1"]'); sp.scrollIntoView({ block: "nearest", inline: "nearest" }); const b = sp.getBoundingClientRect(); return { x: b.right - 1.5, y: b.top + b.height / 2, w: b.width }; });
    if (isPhone(s)) await p.touchscreen.tap(pt.x, pt.y); else await p.mouse.click(pt.x, pt.y);
    await W(150); r = await st();
    if (r.cp !== 2) bad(`a ${isPhone(s) ? "tap" : "click"} on the right of the 8 put the caret at ${r.cp}, not 2 (the sign is ${pt.w.toFixed(1)} px wide)`);
    await tap(p, s, '.calc .ckeys [data-k="⌫"]'); await tap(p, s, '.calc .ckeys [data-k="9"]'); r = await st();
    if (r.ex !== "4900−(300×0.2)" || r.res !== "4,840" || r.cp !== 2) bad(`⌫ then 9 at the caret: ${JSON.stringify(r)}`);
    // the keyboard: End, five steps left (before ×), Backspace, then 5: 300 becomes 305
    for (const k of ["End", "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft", "ArrowLeft", "Backspace", "5"]) await p.keyboard.press(k);
    r = await st();
    if (r.ex !== "4900−(305×0.2)" || r.res !== "4,839" || r.cp !== 9) bad(`arrow keys, Backspace and a digit at the caret: ${JSON.stringify(r)}`);
    // = still gives the answer; a tap on the sum after it brings the sum back to edit; Esc still closes
    await tap(p, s, '.calc .ckeys [data-k="="]'); r = await st();
    if (r.res !== "4,839" || !r.done || r.car) bad(`= : ${JSON.stringify(r)}`);
    await tap(p, s, ".calc .cexpr"); r = await st();
    if (r.done || r.ex !== "4900−(305×0.2)") bad(`a tap on the sum after = does not bring it back to edit: ${JSON.stringify(r)}`);
    const small = await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector(".calc .cexpr")).fontSize));
    if (isPhone(s) && small < 15) bad(`on a phone the sum line is ${small}px, too small to tap between signs`);
    await p.keyboard.press("Escape"); await W(150);
    if (await p.evaluate(() => CALC.isOpen())) bad("Esc does not close the calculator");
    // task 325: the random mock's blurb gives RIBO's split of 100 and says the 115 is our scaling
    await go(p, "#practice"); await W(300);
    const mb = await p.evaluate(() => { setMode("mock"); return document.querySelector("#mockUI").textContent.replace(/\s+/g, " "); });
    if (/blueprint's mix/.test(mb)) bad("the mock page still calls our 115-question split the blueprint's mix");
    if (!/RIBO's split is of 100 questions: 25 general, 25 habitational, 25 auto, 20 commercial, 5 travel health\. Our mock scales it to 115/.test(mb)) bad("the mock page does not give RIBO's split of 100 and our scaling to 115");
  },

  "Today: the end of a plan task has a button on to the next one (task 333)": async (p, s, bad) => {
    // task 333: a learner finished task 1 (the Gaps mini mock) from Today and, at the end of its results, found no way on to task 2
    await go(p, "#plan");
    await p.evaluate(() => { const d = new Date(Date.now() + 2 * 864e5), z = n => String(n).padStart(2, "0");
      const v = `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; store.set("ribo-examdate", v); $("#examDate").value = v; renderToday(); });
    await W(300);
    const first = await p.evaluate(() => (document.querySelector("ol.final li b") || {}).textContent || "");
    if (!/Gaps/.test(first)) return bad(`task 1 on Today is not the Gaps mini mock: "${first}"`);
    await tap(p, s, 'ol.final [data-fd="0"]'); await W(600);
    await p.evaluate(() => { mockStart("gaps"); mock.ans = mock.qs.map((x, k) => k < 4 ? (mq(k).a + 1) % 4 : mq(k).a); mockFinish(); }); await W(800);
    const r = await p.evaluate(() => { const box = document.querySelector("#mockUI"), b = box.querySelector(".plannext .btn"), last = box.lastElementChild;
      const x = document.getElementById("xplHead"), bb = b ? b.getBoundingClientRect() : null, ml = box.querySelector("#mMissS");
      return { t: b ? b.textContent.trim() : "", last: !!last && last.classList.contains("plannext"), below: !!(b && ml && bb.top >= ml.getBoundingClientRect().bottom - 1),
        aboveX: !!(b && x && x.getBoundingClientRect().top >= bb.bottom - 1), h: bb ? Math.round(bb.height) : 0, sw: document.documentElement.scrollWidth - innerWidth }; });
    if (r.t !== "Next: 2. Your mistakes ›") return bad(`the end of the Gaps result does not say "Next: 2. Your mistakes ›": "${r.t}"`);
    if (!r.last || !r.below || !r.aboveX) bad(`the Next button is not at the end of the results, above "Hard rules, step by step": ${JSON.stringify(r)}`);
    if (r.h < 44 || r.sw > 1) bad(`the Next button is ${r.h}px tall, or the page scrolls sideways (${r.sw}px)`);
    await tap(p, s, "#mockUI .plannext .btn"); await W(800);
    const g = await p.evaluate(() => ({ hash: location.hash, topic, q: !!document.querySelector("#quiz .qcard .opts"), mode: document.querySelector("#mockUI").hidden }));
    if (g.hash !== "#practice" || g.topic !== "review" || !g.q || !g.mode) bad(`the Next button does not start the Review mistakes round: ${JSON.stringify(g)}`);
    // the end of that round names task 3, from the live plan; after the last task, "Back to Today ›"
    const e = await p.evaluate(() => { const st = $("#today")._steps; const k3 = st.findIndex((x, j) => j > 1 && !x[4] && x[2] && x[3]);
      const want = k3 < 0 ? "Back to Today ›" : `Next: ${k3 + 1}. ${plainT(st[k3][0])} ›`;
      deck = deck.slice(0, 1); i = 0; right = 0; answered = false; render(); document.querySelector("#quiz .opts .opt").click(); i = deck.length; render();
      const b = document.querySelector("#quiz .plannext .btn"), got = b ? b.textContent.trim() : "";
      planAt = plainT(st[st.length - 1][0]); const lastHtml = planNext(); planAt = null;
      return { want, got, last: /Back to Today ›/.test(lastHtml) && /href="#plan"/.test(lastHtml), none: planNext() === "" }; });
    if (e.got !== e.want) bad(`the end of the Your mistakes round says "${e.got}", not "${e.want}"`);
    if (!e.last) bad('after the last task the button is not "Back to Today ›"');
    if (!e.none) bad("a task not started from Today still shows a Next button");
  },

  "Listen: older recordings say so, and the rules fixed since are listed (task 322)": async (p, s, bad) => {
    await go(p, "#listen"); await W(300);
    const r = await p.evaluate(() => { const L = document.getElementById("lold"), li = L ? [...L.querySelectorAll("li")] : [], lt = x => x.textContent.replace(x.querySelector("small").textContent, "").trim();
      const note = f => { const b = document.querySelectorAll("#tracks .trk")[TRACKS.findIndex(t => t.f.startsWith(f))];
        const e = b && b.querySelector(".told"); return e ? e.textContent : ""; };
      return { sum: L ? L.querySelector("summary").textContent : "", n: li.length, noCite: li.filter(x => !/\((Reg\. 991|OAP 1|SABS|Exam Rules|Lesson 4)[^)]*\)/.test(lt(x)) && !/^OPCF/.test(lt(x))).map(x => lt(x).slice(0, 50)), abbr: L ? L.querySelectorAll("abbr,.abx").length : -1,
        t16: note("16-"), t00: note("00-"), t01: note("01-"), t27: note("27-"), t08: note("08-"), short: li.every(x => lt(x).split(/\s+/).length <= 30), rules: li.map(lt),
        banned: li.filter(x => /\b(share|proportion)/i.test(x.textContent)).length, sw: document.documentElement.scrollWidth - innerWidth }; });
    if (!/Older recordings\..*Nov 30 to Dec 17.*The site's text wins/.test(r.sum)) bad(`the Listen tab does not say the recordings are older: "${r.sum.slice(0, 120)}"`);
    if (r.n !== 13) bad(`${r.n} changed rules listed, not 13`);
    if (r.noCite.length) bad(`a changed rule without its section: ${r.noCite.join(" | ")}`);
    if (!r.short) bad("a changed rule runs over 30 words");
    if (r.abbr) bad(`${r.abbr} abbreviations expanded inside the list (it is data-noabbr, to stay short)`);
    if (r.banned) bad('"share" or "proportion" in the list');
    // task 337: five rules keep the law's condition (HQ's check against ribo/laws)
    for (const [no, want, not] of [[1, /money that is the brokerage's own may move to its general account \(Reg\. 991 s\. 16 \(4\) paras\. 4, 5\)/, /earned commission/],
        [3, /^Unpaid premium, first notice: 10 days in person, by courier, or electronic if agreed; 30 by registered mail/, null],
        [6, /^OPCF 19 is not a current form; use OPCF 19A/, /is now OPCF 19A/],
        [8, /made or renewed from July 1, 2026; a renewal keeps it unless declined in writing \(SABS s\. 2 \(1\.0\.1\), \(1\.0\.2\)\)/, null],
        [10, /a statutory declaration within 90 days after the loss \(OAP 1, Statutory Condition 6 \(1\) \(c\)\)/, /if (the insurer )?ask/]]) {
      const t = r.rules[no - 1] || ""; if (!want.test(t) || (not && not.test(t))) bad(`rule ${no} does not keep the law's condition: "${t.slice(0, 120)}"`); }
    if (r.t16 !== "Older recording: rules 4, 6, 7, 8, 9 changed (list above)") bad(`track 16's note: "${r.t16}"`);
    if (r.t08 !== "Older recording: rules 11, 13 changed (list above)") bad(`track 08's note: "${r.t08}"`);
    if (r.t27 !== "Older recording: some rules changed; the site's text wins") bad(`track 27's note: "${r.t27}"`);
    if (r.t01 !== "Older wording: the site's text wins") bad(`track 01's note: "${r.t01}"`);
    if (r.t00) bad(`track 00 is marked though it is fine: "${r.t00}"`);
    if (r.sw > 1) bad(`the Listen tab scrolls sideways (${r.sw}px)`);
    // the player says it too
    const pl = await p.evaluate(() => { const a = document.getElementById("audio"); a.play = () => Promise.resolve(); play(TRACKS.findIndex(t => t.f.startsWith("16-"))); a.pause();
      const e = document.getElementById("nowOld"); const o = { on: !e.hidden && e.textContent }; play(0); a.pause(); o.off = e.hidden; return o; });
    if (!/^Older recording: rules 4, 6/.test(pl.on || "") || !pl.off) bad(`the player's note: ${JSON.stringify(pl)}`);
  },

  "Votes: a 👎 on an explanation that has changed since shows unpressed, with \"Updated\" (task 345)": async (p, s, bad) => {
    await go(p, "#practice"); await W(300);
    const ask = () => p.evaluate(() => { setMode("practice"); deck = [Q[5]]; i = 0; answered = false; render(); document.querySelector("#quiz .opts .opt").click();
      const r = document.querySelector("#quiz .fb .vote"); return r ? { dn: r.querySelector(".vdn").getAttribute("aria-pressed"), upd: (r.querySelector(".vupd") || {}).textContent || "" } : null; });
    let r = await ask(); if (!r) return bad("no vote row under the Practice explanation");
    await tap(p, s, "#quiz .fb .vote .vdn"); await W(150);
    r = await ask();
    if (r.dn !== "true" || r.upd) bad(`a 👎 on the same explanation is not kept pressed: ${JSON.stringify(r)}`);
    // the explanation changes: the row is unpressed, says so once, and the old vote stays for the export as superseded
    await p.evaluate(() => { Q[5].e = Q[5].e + " (changed)"; });
    r = await ask();
    if (r.dn !== "false" || r.upd !== "Updated since your 👎. Clearer now?") bad(`after the explanation changed: ${JSON.stringify(r)}`);
    const st = await p.evaluate(() => { const v = VOTES.get()["q:" + qid(Q[5].q)] || {}; return { v: v.v || 0, sup: (v.superseded || []).map(x => x.v), n: (document.querySelector("#vCount") || {}).textContent || "" }; });
    if (st.v || st.sup.join() !== "-1") bad(`the old 👎 is not kept as superseded: ${JSON.stringify(st)}`);
    r = await ask(); if (r.upd) bad('"Updated" shows again on the next visit');
    await tap(p, s, "#quiz .fb .vote .vdn"); await W(150); r = await ask();
    if (r.dn !== "true") bad("a new 👎 on the new explanation is not kept");
    // an old 👎 saved before votes had a hash: "Updated" once
    const old = await p.evaluate(() => { const all = VOTES.get(); all["q:" + qid(Q[6].q)] = { v: -1, why: ["Confusing"], t: 1 }; localStorage.setItem("ribo-votes", JSON.stringify(all));
      setMode("practice"); deck = [Q[6]]; i = 0; answered = false; render(); document.querySelector("#quiz .opts .opt").click();
      const r = document.querySelector("#quiz .fb .vote"); return { dn: r.querySelector(".vdn").getAttribute("aria-pressed"), upd: (r.querySelector(".vupd") || {}).textContent || "" }; });
    if (old.dn !== "false" || !old.upd) bad(`an old 👎 with no hash: ${JSON.stringify(old)}`);
  },

  "Night before, last look and exam day keep the rule's condition (task 338)": async (p, s, bad) => {
    // "if asked" is the policy's claim duty (OAP 1 s. 5.4.2, 6.5, 7.5); Statutory Condition 6 (1) (c) has no "if asked"
    await p.goto(BASE + "night-before.html"); await W(500);
    const nb = await p.evaluate(() => [...document.querySelectorAll("tr")].map(r => [...r.cells].map(c => c.textContent.trim())).find(r => /^Statutory declaration/.test(r[0])) || null);
    if (!nb || nb[2] !== "OAP 1 s. 5.4.2, 6.5, 7.5") bad(`night-before: the declaration row cites ${JSON.stringify(nb)}`);
    await p.goto(BASE + "last-look.html"); await W(500);
    const ll = await p.evaluate(() => ({ d: (document.getElementById("l50-7") || {}).textContent || "", pb: (document.getElementById("l50-36") || {}).textContent || "" }));
    if (/Stat\. Cond\. 6 \(1\) \(c\)/.test(ll.d) || !/only if the insurer asks.*\(OAP 1 s\. 5\.4\.2, 6\.5, 7\.5;/.test(ll.d)) bad(`last look, the declaration line: ${ll.d.slice(0, 160)}`);
    if (!/Principal Broker, once appointed/.test(ll.pb) || !/s\. 3\.3 to 3\.5, 6\.1\)/.test(ll.pb)) bad(`last look, the Principal Broker line: ${ll.pb.slice(0, 160)}`);
    await go(p, "#examday"); await W(500);
    const t = await p.evaluate(() => (document.querySelector("dialog.xday") || document.body).innerText.replace(/\s+/g, " "));
    if (!/A religious or cultural head covering that is essential can stay on\.\s*\(Rule 2\.17\)/.test(t)) bad("Exam day: no Rule 2.17 head-covering line after the bag-and-hat rule");
    // every "why it's wrong" note in a worked answer names an option its question still has
    const ww = await p.evaluate(() => { const opts = {}; Q.forEach(q => opts[qid(q.q)] = q.o); Object.values(SETS).forEach(x => (x.q || []).forEach(q => opts[qid(q.q)] = q.o));
      const out = []; let n = 0; Object.entries(window.MATHSTEPS || {}).forEach(([id, m]) => { if (!m.wrongWhy || !opts[id]) return;
        Object.keys(m.wrongWhy).forEach(k => { n++; if (!opts[id].includes(k)) out.push(`${id}: "${k}"`); }); }); return { n, out }; });
    if (ww.n < 20) bad(`only ${ww.n} wrong-answer notes found`);
    if (ww.out.length) bad(`wrong-answer notes for options the question no longer has: ${ww.out.slice(0, 5).join("; ")}`);
  },

  "Voice: Read to me starts on the question at once, never skips it, and starts at a tapped block (task 348)": async (p, s, bad) => {
    // a learner tapped the question, then Read to me: nothing for a while, then the answers. Stand-in for Chrome: a line sent within 200 ms
    // of a cancel is dropped (no sound, no events); "drop1" also drops the first real line; "dead" drops every line.
    await p.addInitScript(() => { window.__said = []; window.__mode = "race"; window.__t0 = 0; let at = 0, dropped = false;
      try { speechSynthesis.cancel = () => { at = performance.now(); };
        speechSynthesis.speak = u => { const t = (u.text || "").trim(); if (!t) return; const now = performance.now();
          if (__mode === "dead" || now - at < 200 || (__mode === "drop1" && !dropped && (dropped = true))) return;
          __said.push([Math.round(now - __t0), u.text]); setTimeout(() => u.onstart && u.onstart({}), 10); setTimeout(() => u.onend && u.onend({}), 300); }; } catch (e) {} });
    const unside = () => p.evaluate(() => { const sd = document.getElementById("side"), c = sd && sd.querySelector(".sideclose"); if (c && !sd.hidden) c.click(); });   // the side panel comes back open after a reload; on a phone it covers the read button
    const T = async sel => { if (sel === ".gfab") { await unside(); await W(150); const vis = await p.evaluate(() => { const f = document.querySelector(".gfab"), r = f && f.getBoundingClientRect(), t = r && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return !f ? "none" : f.hidden ? "hidden" : t && !f.contains(t) ? "covered by " + (t.id || t.className || t.tagName) : ""; }); if (vis) throw new Error(`the read button is ${vis}`); }
      try { await tap(p, s, sel); } catch (e) { throw new Error(`can't tap ${sel}: ${String(e.message).split("\n")[0]}`); } };
    await go(p, "#practice"); await W(300);
    const lz = t => String(t).toLowerCase().replace(/[^a-z0-9]+/g, "");
    for (const mode of ["race", "drop1", "dead"]) {
      const q = await p.evaluate(mode => { window.__mode = mode; __said.length = 0; if (guide.on) document.querySelector('.gbar [data-g="stop"]').click();
        topic = "weak"; buildFilters(); start(); document.querySelector("#quiz .qcard").scrollIntoView({ block: "center" }); return riboTTS.speakable(deck[0].q); }, mode);
      await W(300); await T("#quiz .qtext"); await W(200);
      await p.evaluate(() => { __t0 = performance.now(); }); await T(".gfab"); await W(mode === "dead" ? 6000 : 1500);
      const r = await p.evaluate(() => ({ said: __said.slice(), i: guide.i, paused: guide.paused, on: guide.on, stem: guide.steps.findIndex(x => x.el && x.el.matches && x.el.matches(".qtext")) }));
      await p.evaluate(() => { if (guide.on) document.querySelector('.gbar [data-g="stop"]').click(); });
      const first = r.said[0];
      if (mode === "dead") { if (!r.on || !r.paused || r.i !== r.stem) bad(`dead: a line that can't be spoken is skipped (line ${r.i + 1}, paused ${r.paused}), not paused on`); continue; }
      if (!first || !lz(first[1]).startsWith(lz(q).slice(0, 20))) { bad(`${mode}: the first line said is not the question: "${first ? first[1].slice(0, 50) : "nothing"}" (line ${r.i + 1})`); continue; }
      if (first[0] > (mode === "race" ? 700 : 1300)) bad(`${mode}: the question starts ${first[0]} ms after the tap`);
    }
    // a tapped block is where reading starts: a lesson paragraph in the middle of the screen
    await go(p, "#course"); await W(300);
    const want = await p.evaluate(() => { const d = document.querySelector("details.lesson"); d.open = true; const ps = [...d.querySelectorAll(".body > p")].filter(x => x.textContent.trim().length > 60);
      const el = ps[3] || ps[ps.length - 1]; el.id = "t348p"; el.scrollIntoView({ block: "center" }); window.__mode = "race"; __said.length = 0; return riboTTS.speakable(el.textContent.trim()); });
    await W(300); await T("#t348p"); await W(200); await T(".gfab"); await W(1200);
    const c = await p.evaluate(() => __said.slice(0, 1)); await p.evaluate(() => { if (guide.on) document.querySelector('.gbar [data-g="stop"]').click(); });
    if (!c[0] || !lz(want).startsWith(lz(c[0][1]).slice(0, 20))) bad(`Course: Read to me does not start at the tapped paragraph: "${c[0] ? c[0][1].slice(0, 50) : "nothing"}"`);
  },

  // task 351: the car letters in every fault-rule picture are clear: one white badge with a dark ring and a dark bold letter per lettered car
  // (contrast 4.5+ in light and dark mode), 18+ CSS px across in the Practice step picture, clear of every crash star and of its car's windows,
  // and nearer its own car than any other. Seen first in Practice: a chain-reaction question, "Step by step", step 1 (s. 9 (3)).
  "Fault pictures: every car has a clear letter badge": async (p, s, bad) => {
    await go(p, "#practice");
    const q = await p.evaluate(() => { const q = Q.concat(MQ).find(q => /^Three cars are moving in the same lane: A in front, B behind A, C behind B\. B hits the back of A/.test(q.q)); if (!q) return null; setMode("practice"); deck = [q]; i = 0; answered = false; render(); return q.a; });
    if (q == null) return bad("no chain-reaction question (A, B and C all moving)");
    await tap(p, s, `#quiz .opts .opt[data-oi="${q}"]`); await W(600);
    const check = () => p.evaluate(() => {
      const lum = c => { const m = c.match(/[\d.]+/g).map(Number).slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * m[0] + .7152 * m[1] + .0722 * m[2]; };
      const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
      const pt = (el, x, y) => { const m = el.getCTM(); return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; };
      // distance from a point to an element's own rect, in the picture's units (the rect may be turned)
      const gap = (el, x0, y0, w, h, P) => { const m = el.getCTM().inverse(), lx = m.a * P[0] + m.c * P[1] + m.e, ly = m.b * P[0] + m.d * P[1] + m.f, k = Math.hypot(el.getCTM().a, el.getCTM().b);
        return Math.hypot(Math.max(0, x0 - lx, lx - x0 - w), Math.max(0, y0 - ly, ly - y0 - h)) * k; };
      const one = (svg, sec) => { const out = [], cars = [...svg.querySelectorAll(".lw-fdr-car")], ls = [...svg.querySelectorAll(".lw-fdr-lbl")];
        // each crash star as its points in the picture's units; starGap: a point's distance from the star's outline (0 inside it)
        const stars = [...svg.querySelectorAll(".lw-fdr-hit")].map(h => { const v = h.getAttribute("d").match(/-?[\d.]+/g).map(Number), o = [];
          for (let k = 0; k < v.length; k += 2) o.push(pt(h, v[k], v[k + 1])); return o; });
        const starGap = (q, P) => { let ins = false, g = 1e9; for (let k = 0, j = q.length - 1; k < q.length; j = k++) { const [x1, y1] = q[j], [x2, y2] = q[k];
          if ((y1 > P[1]) !== (y2 > P[1]) && P[0] < (x2 - x1) * (P[1] - y1) / (y2 - y1) + x1) ins = !ins;
          const dx = x2 - x1, dy = y2 - y1, t = Math.max(0, Math.min(1, ((P[0] - x1) * dx + (P[1] - y1) * dy) / (dx * dx + dy * dy))); g = Math.min(g, Math.hypot(P[0] - x1 - t * dx, P[1] - y1 - t * dy)); }
          return ins ? 0 : g; };
        const bodies = cars.map(c => c.querySelector(".lw-fdr-body"));
        let n = 0, px = 99, low = 99;
        cars.forEach((c, i) => { const lettered = bodies[i].getAttribute("fill") !== "var(--muted)", l = ls[i], cb = l && l.querySelector("circle.lw-fdr-cb"), t = l && l.querySelector("text.lw-fdr-ct");
          if (!lettered) return; if (!cb || !t || t.textContent.trim().length !== 1) return out.push(`${sec}: car ${i + 1} has no letter badge`);
          n++; const name = t.textContent.trim(), k = Math.hypot(cb.getCTM().a, cb.getCTM().b), C = pt(cb, +cb.getAttribute("cx"), +cb.getAttribute("cy")), R = +cb.getAttribute("r") * k;
          px = Math.min(px, cb.getBoundingClientRect().width);
          const fs = getComputedStyle(cb), ts = getComputedStyle(t), c1 = cr(ts.fill, fs.fill), c2 = cr(fs.stroke, fs.fill); low = Math.min(low, c1);
          if (c1 < 4.5) out.push(`${sec} ${name}: letter contrast ${c1.toFixed(1)}`);
          if (c2 < 4.5 || !(parseFloat(fs.strokeWidth) > 0)) out.push(`${sec} ${name}: the badge's ring does not stand out (${c2.toFixed(1)})`);
          if (parseFloat(ts.fontWeight) < 700) out.push(`${sec} ${name}: the letter is not bold`);
          stars.forEach(S => { const g = starGap(S, C) - R; if (g < 0) out.push(`${sec} ${name}: the badge is ${(-g).toFixed(1)} into a crash star`); });
          c.querySelectorAll(".lw-fdr-gl").forEach(w => { const g = gap(w, +w.getAttribute("x"), +w.getAttribute("y"), +w.getAttribute("width"), +w.getAttribute("height"), C) - R; if (g < -.5) out.push(`${sec} ${name}: the badge covers a window stripe`); });
          const own = gap(bodies[i], -16, -8.5, 32, 17, C);
          bodies.forEach((b, j) => { if (j !== i && gap(b, -16, -8.5, 32, 17, C) <= own) out.push(`${sec} ${name}: the badge is as near another car as its own`); });
        });
        if (!n) out.push(`${sec}: no lettered car`);
        return { out, px, low }; };
      const step = document.querySelector("#quiz .fb > .qpic .sp"), cap = step ? step.textContent : "", real = step && step.querySelector(".spsvg svg");
      const res = { cap: /The rule: s\. 9 \(3\), chain reaction, all moving/.test(cap), out: [], px: 99, low: 99, n: 0 };
      if (!real) return res;
      const r0 = one(real, "Practice 9 (3)"); res.out.push(...r0.out); res.px = r0.px; res.low = r0.low;
      const host = document.createElement("div"); host.style.width = real.getBoundingClientRect().width + "px"; real.closest(".spsvg").after(host);
      for (const sec of FDR_SKETCHES()) { host.innerHTML = FDR_SKETCH(sec).svg; const r = one(host.querySelector("svg"), sec); res.out.push(...r.out); res.px = Math.min(res.px, r.px); res.low = Math.min(res.low, r.low); res.n++; }
      host.remove(); return res; });
    for (const scheme of ["light", "dark"]) {
      await p.emulateMedia({ colorScheme: scheme }); await W(200);
      const r = await check();
      if (!r.cap) bad(`${scheme}: the Practice step picture is not "The rule: s. 9 (3), chain reaction, all moving"`);
      if (r.n < 40) bad(`${scheme}: only ${r.n} fault pictures checked`);
      if (isPhone(s) && r.px < 18) bad(`${scheme}: a letter badge is ${r.px.toFixed(1)} px across on the phone (under 18)`);
      r.out.slice(0, 12).forEach(m => bad(`${scheme}: ${m}`)); if (r.out.length > 12) bad(`${scheme}: ${r.out.length - 12} more`);
      console.log(`      ${scheme}: ${r.n} pictures, smallest badge ${r.px.toFixed(1)} px, lowest letter contrast ${r.low.toFixed(1)}`);
    }
    await p.emulateMedia({ colorScheme: null });
  },

  "Explainers: nothing speaks without a Listen tap, and one sound at a time (task 361)": async (p, s, bad) => {
    // a learner pressed Next step in "When the insurer cancels" and step 2 was read aloud with no tap: Listen had been saved on from another explainer,
    // and a one-screen explainer further down read its steps as they lit up. Count every way the page can make a sound.
    await p.addInitScript(() => { window.__spk = 0; window.__media = 0;
      try { speechSynthesis.speak = u => { if ((u.text || "").trim()) window.__spk++; setTimeout(() => u.onstart && u.onstart({}), 10); setTimeout(() => u.onend && u.onend({}), 200); }; } catch (e) {}
      const pl = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { if (!/^data:/.test(this.src || "")) window.__media++; return pl.call(this).catch(() => {}); }; });
    await go(p, "#course");
    await p.evaluate(() => { store.set("ribo-xpl-voice-manual", true); store.set("ribo-xpl-voice", true); });   // as if Listen was used before this fix
    await p.reload(); await W(1500);   // a real reload: going to the same #hash is not one
    const sound = () => p.evaluate(() => ({ spk: __spk, media: __media, speaking: speechSynthesis.speaking, playing: [...document.querySelectorAll("audio,video")].filter(a => !a.paused).length }));
    const open = id => p.evaluate(id => { const h = document.querySelector(`[data-explainer="${id}"]`); for (let d = h.closest("details"); d; d = d.parentElement.closest("details")) d.open = true;
      h.scrollIntoView({ block: "center" }); return (h.querySelector(".xspk") || { getAttribute: () => "" }).getAttribute("aria-pressed"); }, id);
    if (await open("coinsurance-math") !== "false") bad("the one-screen explainer's Listen starts pressed");
    await W(4000);   // its steps light up by themselves while in view
    let r = await sound(); if (r.spk || r.media || r.speaking || r.playing) bad(`a one-screen explainer made a sound as its steps lit up: ${JSON.stringify(r)}`);
    if (await open("cancel-notice") !== "false") bad("Listen starts pressed on the cancellation explainer");
    for (let k = 0; k < 2; k++) { await tap(p, s, '[data-explainer="cancel-notice"] [data-x="next"]'); await W(600); }
    r = await sound(); const at = await p.evaluate(() => document.querySelector('[data-explainer="cancel-notice"] .xn').textContent);
    if (at !== "Step 3 of 7") bad(`after Next step twice: "${at}"`);
    if (r.spk || r.media || r.speaking || r.playing) bad(`Next step made a sound with no Listen tap: ${JSON.stringify(r)}`);
    // the learner's own tap: Listen reads this step; while it is on, Next step reads the next one; off again, Next step is silent
    await tap(p, s, '[data-explainer="cancel-notice"] .xspk'); await W(800);
    r = await sound(); if (!(r.spk + r.media)) bad("Listen did not read the step");
    let n = r.spk + r.media; await tap(p, s, '[data-explainer="cancel-notice"] [data-x="next"]'); await W(800);
    r = await sound(); if (r.spk + r.media <= n) bad("with Listen on, Next step did not read the next step");
    await tap(p, s, '[data-explainer="cancel-notice"] .xspk'); await W(300); n = (await sound()); n = n.spk + n.media;
    await tap(p, s, '[data-explainer="cancel-notice"] [data-x="next"]'); await W(800);
    r = await sound(); if (r.spk + r.media > n || r.speaking) bad("with Listen off again, Next step still made a sound");
    await p.reload(); await W(1500); if (await open("cancel-notice") !== "false") bad("Listen is pressed again after a reload");
    await W(800); r = await sound(); if (r.spk || r.media) bad(`a sound after a reload with no tap: ${JSON.stringify(r)}`);
    // one sound at a time: the Listen tab's recording starting stops Read to me
    await tap(p, s, ".gfab").catch(() => {}); await W(400);
    const g = await p.evaluate(() => { const on = guide.on; document.getElementById("audio").dispatchEvent(new Event("play")); return { was: on, now: guide.on }; });
    if (g.was && g.now) bad("Read to me kept going when a Listen-tab recording started");
  },

  // the check below timed out now and then on a phone: after a wrong pick the page glides and the question stops half under the sticky tabs. A tap on
  // its line a few px below them went to the nearest tab (the browser moves a finger's tap to a link close by), and the learner was thrown out of Practice
  "Tabs: a tap on a line just below them stays on the line; a tap on a tab still opens it": async (p, s, bad) => {
    if (!isPhone(s)) return;   // a mouse click is never moved
    await go(p, "#practice"); await W(300);
    const at = (gap, answer) => p.evaluate(([gap, answer]) => { location.hash = "#practice"; if (guide.on) document.querySelector('.gbar [data-g="stop"]').click(); setMode("practice"); deck = [Q[5], Q[6]]; i = 0; answered = false; render();
      if (answer) [...document.querySelectorAll("#quiz .opt")].find(b => +b.dataset.oi !== deck[0].a).click(); return gap; }, [gap, answer]);
    for (const gap of [2, 6, 10]) { await at(gap, true); await W(900);
      // the question's own text across the tabs' lower edge, under each tab in turn
      const xs = await p.evaluate(() => { const nb = document.querySelector("nav.tabs").getBoundingClientRect().bottom, q = document.querySelector("#quiz .qtext").getBoundingClientRect(); scrollBy({ top: q.top - (nb - 20), behavior: "instant" });
        return [...document.querySelectorAll("nav.tabs a")].map(a => a.getBoundingClientRect()).filter(r => r.bottom > nb - 30 && r.left + r.width / 2 > q.left && r.left + r.width / 2 < q.right).map(r => r.left + r.width / 2); });
      if (xs.length < 3) { bad("fewer than 3 tabs above the question's text: " + xs.length); continue; }
      for (const x of xs) { await W(120); const y = await p.evaluate(g => document.querySelector("nav.tabs").getBoundingClientRect().bottom + g, gap);
        const on = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return !!(e && e.closest("#quiz .qtext")); }, [x, y]); if (!on) { bad(`no question text ${gap} px below the tabs`); continue; }
        await p.touchscreen.tap(x, y); await W(250);
        const h = await p.evaluate(() => { const c = document.querySelector("#side .sideclose"); if (c && !document.getElementById("side").hidden) c.click(); return location.hash; });
        if (h !== "#practice") { bad(`a tap on the question ${gap} px below the tabs opened ${h}`); await at(gap, true); await W(900); break; } } }
    // Read to me still starts at the tapped line, and a tap on a tab opens it
    const c = await p.evaluate(() => { const r = document.querySelector('nav.tabs a[href="#book"]').getBoundingClientRect(); return [r.left + r.width / 2, r.bottom - 6]; });
    await p.touchscreen.tap(...c); await W(400); const h = await p.evaluate(() => location.hash); if (h !== "#book") bad(`a tap on the Exam book tab's lower edge opened ${h}`);
  },

  "Voice: Read to me follows the question: the answered order, Next question, a tapped line (task 348)": async (p, s, bad) => {
    // a learner's live cases: an answered question read only its stem; after Next question the player read the old question, or closed.
    // Stand-in for Chrome: a line sent within 200 ms of a cancel is dropped; "drop1" also drops the first real line.
    await p.addInitScript(() => { window.__said = []; window.__mode = "race"; let at = 0, dropped = false;
      try { speechSynthesis.cancel = () => { at = performance.now(); };
        speechSynthesis.speak = u => { const t = (u.text || "").trim(); if (!t) return; const now = performance.now();
          if (now - at < 200 || (__mode === "drop1" && !dropped && (dropped = true))) return;
          __said.push(u.text); setTimeout(() => u.onstart && u.onstart({}), 10); setTimeout(() => u.onend && u.onend({}), 250); }; } catch (e) {} });
    const unside = () => p.evaluate(() => { const sd = document.getElementById("side"), c = sd && sd.querySelector(".sideclose"); if (c && !sd.hidden) c.click(); });
    const lz = t => String(t).toLowerCase().replace(/[^a-z0-9]+/g, "");
    const until = async (f, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await p.evaluate(f)) return true; await W(100); } return false; };
    const deal = (ks, answer) => p.evaluate(([ks, answer]) => { if (guide.on) document.querySelector('.gbar [data-g="stop"]').click(); __said.length = 0;
      setMode("practice"); deck = ks.map(k => Q[k]); i = 0; answered = false; render(); document.querySelector("#quiz .qcard").scrollIntoView({ block: "center" });
      const q = deck[0], opts = [...document.querySelectorAll("#quiz .opt")];
      if (answer) opts.find(b => +b.dataset.oi !== q.a).click();
      return { stem: q.q, opts: opts.map(b => q.o[+b.dataset.oi]), next: deck[1] ? deck[1].q : "" }; }, [ks, answer]);
    const read = async () => { await unside(); await W(150); await tap(p, s, "#quiz .qtext"); await W(150); await unside(); await tap(p, s, ".gfab"); };
    const said = () => p.evaluate(() => __said.slice());
    await go(p, "#practice"); await W(300);
    // 1. an answered question is read in full: stem, A, B, C, D, the explanation; a dropped line is sent again, never skipped
    for (const mode of ["race", "drop1"]) {
      await p.evaluate(m => { window.__mode = m; }, mode); const d = await deal([5], true); await read();
      await until(() => __said.some(t => /^Not quite/.test(t)), 12000);
      const all = lz((await said()).join(" ")); let at = 0, miss = [];
      for (const t of [d.stem, ...d.opts, "Not quite"]) { const k = all.indexOf(lz(t).slice(0, 30), at); if (k < 0) miss.push(t.slice(0, 30)); else at = k + 1; }
      if (miss.length) bad(`${mode}: an answered question is not read stem, A to D, explanation; missing or out of order: ${miss.join(" | ")}`);
    }
    await p.evaluate(() => { window.__mode = "race"; });
    // 2. playing: Next question stops the old reading at once and goes on with the new stem, with no new tap
    let d = await deal([5, 6], true); await read(); await until(() => __said.length >= 3);
    let n = (await said()).length; await p.evaluate(() => document.getElementById("next").click());
    await until(() => __said.length > 0 && guide.steps[guide.i] && guide.steps[guide.i].q === deck[1], 4000); await W(600);
    let after = (await said()).slice(n), on = await p.evaluate(() => guide.on && !document.querySelector(".gbar").hidden);
    if (!on) bad("playing: the player closed on Next question");
    else if (!after.length || !lz(d.next).startsWith(lz(after[0]).slice(0, 20))) bad(`playing: after Next question the first line is "${(after[0] || "nothing").slice(0, 50)}", not the new stem`);
    if (after.some(t => d.opts.some(o => lz(o).startsWith(lz(t).slice(0, 20)) && lz(t).length > 3))) bad("playing: an old option was read after Next question");
    // 3. paused: Next question moves to the new stem and stays paused; ▶ reads it
    d = await deal([5, 6], true); await read(); await until(() => __said.length >= 2);
    await p.evaluate(() => document.querySelector('.gbar [data-g="play"]').click()); await W(300); n = (await said()).length;
    await p.evaluate(() => document.getElementById("next").click()); await W(1200);
    let st = await p.evaluate(() => ({ on: guide.on, paused: guide.paused, atNew: !!(guide.steps[guide.i] && guide.steps[guide.i].q === deck[1] && guide.steps[guide.i].el.matches(".qtext")) }));
    if (!st.on || !st.paused || !st.atNew || (await said()).length > n) bad(`paused: after Next question ${JSON.stringify(st)}, ${(await said()).length - n} lines read`);
    await p.evaluate(() => document.querySelector('.gbar [data-g="play"]').click()); await until(() => __said.length > 0 && guide.steps[guide.i].q === deck[1], 3000); await W(500);
    after = (await said()).slice(n); if (!after.length || !lz(d.next).startsWith(lz(after[0]).slice(0, 20))) bad(`paused: ▶ after Next question read "${(after[0] || "nothing").slice(0, 50)}"`);
    // 4. stopped with ⏹: nothing reads on the next question
    d = await deal([5, 6], true); await read(); await until(() => __said.length >= 2);
    await p.evaluate(() => document.querySelector('.gbar [data-g="stop"]').click()); await W(300); n = (await said()).length;
    await p.evaluate(() => document.getElementById("next").click()); await W(1500);
    if ((await said()).length > n || await p.evaluate(() => guide.on)) bad("stopped: Next question started reading again");
    // 5. tapping the question while the options are read goes back to it
    d = await deal([5], true); await read(); await until(() => { const c = guide.steps[guide.i]; return !!(c && c.el && c.el.matches && c.el.matches(".opt")) && __said.length >= 2; }, 6000);
    n = (await said()).length; await tap(p, s, "#quiz .qtext"); await W(900);
    after = (await said()).slice(n); if (!after.length || !lz(d.stem).startsWith(lz(after[0]).slice(0, 20))) bad(`a tap on the question while reading went to "${(after[0] || "nothing").slice(0, 50)}"`);
    await p.evaluate(() => { if (guide.on) document.querySelector('.gbar [data-g="stop"]').click(); });
    // 6. content checklist: Read to me is in view with the side panel open; on a phone, where the panel covers the page, it reads the panel
    await deal([5], true); await p.evaluate(() => { SOURCE.law("fdr", "10 (5)"); }); await W(1200);
    const fab = await p.evaluate(() => { const sd = document.getElementById("side"), f = document.querySelector(".gfab"), r = f.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return { side: !!sd && !sd.hidden, shown: !f.hidden && r.width > 0, top: !!t && f.contains(t), by: t && !f.contains(t) ? (t.id || String(t.className)).slice(0, 40) : "" }; });
    if (!fab.side) bad("the side panel did not open for the check");
    else if (!fab.shown || !fab.top) bad(`with the side panel open, the read button is ${fab.shown ? "covered by " + fab.by : "hidden"}`);
    else { await p.evaluate(() => { __said.length = 0; }); await tap(p, s, ".gfab"); await until(() => __said.length > 0, 4000);
      const r = await p.evaluate(() => { const sd = document.querySelector("#side .sidebody"), t = __said[0] || ""; return { t: t.slice(0, 60), inSide: !!sd && sd.textContent.replace(/\s+/g, " ").toLowerCase().replace(/[^a-z0-9]+/g, "").includes(t.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 25)) }; });
      if (isPhone(s) && !r.inSide) bad(`phone, side panel open: Read to me read "${r.t}", not the panel`);
      if (!r.t) bad("with the side panel open, Read to me said nothing"); }
    await p.evaluate(() => { if (guide.on) document.querySelector('.gbar [data-g="stop"]').click(); const c = document.querySelector("#side .sideclose"); if (c) c.click(); });
  },

  "Voice: a right answer while reading says \"Correct: D. <option>. <the rule>\"; a wrong one lets the options go on (task 364)": async (p, s, bad) => {
    await p.addInitScript(() => { window.__said = []; let at = 0;
      try { speechSynthesis.cancel = () => { at = performance.now(); };
        speechSynthesis.speak = u => { const t = (u.text || "").trim(); if (!t) return; if (performance.now() - at < 200) return;
          __said.push(u.text); setTimeout(() => u.onstart && u.onstart({}), 10); setTimeout(() => u.onend && u.onend({}), 250); }; } catch (e) {} });
    const unside = () => p.evaluate(() => { const sd = document.getElementById("side"), c = sd && sd.querySelector(".sideclose"); if (c && !sd.hidden) c.click(); });
    const lz = t => String(t).toLowerCase().replace(/[^a-z0-9]+/g, "");
    const until = async (f, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await p.evaluate(f)) return true; await W(100); } return false; };
    const deal = () => p.evaluate(() => { if (guide.on) document.querySelector('.gbar [data-g="stop"]').click(); __said.length = 0;
      setMode("practice"); deck = [Q[5]]; i = 0; answered = false; render(); document.querySelector("#quiz .qcard").scrollIntoView({ block: "center" });
      const q = deck[0], opts = [...document.querySelectorAll("#quiz .opt")], r = opts.find(b => +b.dataset.oi === q.a);
      return { opts: opts.map(b => riboTTS.speakable(q.o[+b.dataset.oi])), right: riboTTS.speakable(q.o[q.a]), rightSaid: riboTTS.speakable(q.o[q.a].replace(/[.\s]+$/, "")), key: r.querySelector(".k").textContent.trim() }; });
    const read = async () => { await unside(); await W(150); await tap(p, s, "#quiz .qtext"); await W(150); await unside(); await tap(p, s, ".gfab"); };
    const said = () => p.evaluate(() => __said.slice());
    const rule = () => p.evaluate(() => { const sp = document.querySelector("#quiz .explain > span"), c = sp && sp.cloneNode(true); if (c) c.querySelectorAll(".abx").forEach(x => x.remove()); return riboTTS.speakable((c && c.textContent) || ""); });   // as the reader says it
    await go(p, "#practice"); await W(300);
    for (const when of ["mid", "end"]) {
      const d = await deal(); await read();
      if (when === "mid") await until(() => __said.length >= 2); else await until(() => guide.hold === true, 12000);
      const n = (await said()).length; await p.evaluate(() => document.querySelector(`#quiz .opt[data-oi="${deck[0].a}"]`).click()); await W(1800);
      const after = (await said()).slice(n), all = lz(after.join(" ")), r = await rule();
      if (!all.startsWith(lz(`Correct: ${d.key}. ` + d.rightSaid))) bad(`${when}: after a right answer: "${after.join(" ").slice(0, 80)}"`);
      else if (!all.includes(lz(r).slice(0, 15))) bad(`${when}: the line has no rule from the explanation's first sentence: "${after.join(" ").slice(0, 120)}" (explanation: "${r.slice(0, 80)}")`);
      if (d.opts.filter(o => o !== d.right).some(o => all.includes(lz(o).slice(0, 25)))) bad(`${when}: an option was read after the right answer`);
      if (/why not/i.test(after.join(" "))) bad(`${when}: "Why not the others" was read`);
      if (!(await p.evaluate(() => guide.on))) bad(`${when}: the player closed after the Correct line`);
    }
    // wrong: the options go on, then the explanation
    let d = await deal(); await read(); await until(() => __said.length >= 2);
    let n = (await said()).length; await p.evaluate(() => [...document.querySelectorAll("#quiz .opt")].find(b => +b.dataset.oi !== deck[0].a).click());
    await until(() => __said.some(t => /^Not quite/.test(t)), 10000);
    let after = (await said()).slice(n), all = lz(after.join(" "));
    if (!/^Not quite/.test(after.find(t => /^(Not quite|Correct)/.test(t)) || "")) bad(`wrong: no "Not quite" explanation after the options: "${after.join(" ").slice(0, 80)}"`);
    if (after.some(t => /^Correct:/.test(t.trim()))) bad("wrong: a Correct line was said");
    if (!all.includes(lz(d.opts[3]).slice(0, 25))) bad(`wrong: the options stopped instead of going on: before ${JSON.stringify((await said()).slice(0, n).map(t => t.slice(0, 30)))}, after ${JSON.stringify(after.map(t => t.slice(0, 30)))}`);
    // not reading: nothing is said
    d = await deal(); await p.evaluate(() => document.querySelector(`#quiz .opt[data-oi="${deck[0].a}"]`).click()); await W(1000);
    if ((await said()).length) bad("an answer with Read to me off made a sound");
  },
  // task 357: learner, Practice, "Step by step", step 1 (s. 17 (2)): "not quite nice for who at fault". The tag B 0% sat behind B, A 100% and the
  // no-stopping sign sat off the road below A, the cars overlapped, and nothing showed that A stood still and B was moving.
  "Fault pictures: s. 17 (2), the stopped car and the moving car": async (p, s, bad) => {
    await go(p, "#practice");
    const q = await p.evaluate(() => { const q = Q.concat(MQ).find(q => /illegally stopped in the driving lane/.test(q.q)); if (!q) return null; setMode("practice"); deck = [q]; i = 0; answered = false; render(); return q.a; });
    if (q == null) return bad("no question about a car illegally stopped outside a city, town or village");
    await tap(p, s, `#quiz .opts .opt[data-oi="${q}"]`); await W(1900);   // the still's arrival animation is over by then
    const r = await p.evaluate(() => {
      const pt = (el, x, y) => { const m = el.getCTM(); return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; };
      const corners = (el, x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([a, b]) => pt(el, a, b));
      // how deep two convex shapes overlap (0 or less: they only touch or are apart)
      const pen = (A, B) => { let m = 1e9; for (const P of [A, B]) for (let k = 0; k < P.length; k++) { const [x1, y1] = P[k], [x2, y2] = P[(k + 1) % P.length], l = Math.hypot(y2 - y1, x2 - x1), u = -(y2 - y1) / l, v = (x2 - x1) / l;
        const pa = A.map(c => c[0] * u + c[1] * v), pb = B.map(c => c[0] * u + c[1] * v); m = Math.min(m, Math.min(Math.max(...pa), Math.max(...pb)) - Math.max(Math.min(...pa), Math.min(...pb))); } return m; };
      const gap = (A, B) => pen(A, B) > 0 ? 0 : -Math.max(...[A, B].flatMap(P => P.map((c, k) => { const d = P[(k + 1) % P.length], l = Math.hypot(d[1] - c[1], d[0] - c[0]), u = -(d[1] - c[1]) / l, v = (d[0] - c[0]) / l;
        const pa = A.map(z => z[0] * u + z[1] * v), pb = B.map(z => z[0] * u + z[1] * v); return Math.min(Math.max(...pa), Math.max(...pb)) - Math.max(Math.min(...pa), Math.min(...pb)); })));
      const look = (svg, sec) => { const out = [], cars = [...svg.querySelectorAll(".lw-fdr-car")], ls = [...svg.querySelectorAll(".lw-fdr-lbl")], by = {};
        cars.forEach((c, k) => { const t = ls[k].querySelector(".lw-fdr-ct"), b = c.querySelector(".lw-fdr-body"); by[t ? t.textContent : "X" + k] = { g: c, box: corners(b, -16, -8.5, 32, 17), hz: !!c.querySelector(".lw-fdr-hz circle"), trl: !!c.querySelector(".lw-fdr-trl line"), arv: c.querySelector(".lw-fdr-arv") }; });
        return { out, by }; };
      const step = document.querySelector("#quiz .fb > .qpic .sp"), cap = step ? step.textContent : "", svg = step && step.querySelector(".spsvg svg"), res = { cap: /The rule: s\. 17 \(2\), illegally stopped, outside town/.test(cap), out: [] };
      if (!svg) { res.out.push("no picture in step 1"); return res; }
      const { by } = look(svg), A = by.A, B = by.B, o = res.out, K = Math.hypot(svg.querySelector(".lw-fdr-gr").getCTM().a, svg.querySelector(".lw-fdr-gr").getCTM().b);   // getCTM is in screen px: K px per picture unit
      if (!A || !B) { o.push("cars A and B are not both in the picture"); return res; }
      if (!A.hz) o.push("A (stopped) shows no hazard lights"); if (A.trl) o.push("A (stopped) has a motion trail");
      if (!B.trl) o.push("B (moving) has no motion trail"); if (B.hz) o.push("B (moving) shows hazard lights");
      if (!B.arv || !/lw-fdr-arrive/.test(getComputedStyle(B.arv).animationName)) o.push("B does not arrive with an animation");
      const blink = svg.querySelector(".lw-fdr-hzg"); if (!blink || !/lw-fdr-blink/.test(getComputedStyle(blink).animationName)) o.push("A's hazard lights do not blink");
      const d = pen(A.box, B.box) / K; if (d > 1) o.push(`the cars overlap by ${d.toFixed(1)} beyond the contact point`); if (gap(A.box, B.box) / K > 1.5) o.push("the cars do not touch");
      const tags = {}; svg.querySelectorAll(".lw-fdr-bd[data-car]").forEach(t => { const rc = t.querySelector("rect"); tags[t.dataset.car] = { txt: t.textContent, cls: t.getAttribute("class"),
        box: corners(rc, +rc.getAttribute("x"), +rc.getAttribute("y"), +rc.getAttribute("width"), +rc.getAttribute("height")), fs: parseFloat(getComputedStyle(t.querySelector("text")).fontSize) }; });
      if (!tags.A || tags.A.txt !== "A 100%") o.push(`A's tag reads '${tags.A && tags.A.txt}'`); if (!tags.B || tags.B.txt !== "B 0%") o.push(`B's tag reads '${tags.B && tags.B.txt}'`);
      if (tags.A && tags.B) {
        for (const [me, other] of [["A", "B"], ["B", "A"]]) { const g1 = gap(tags[me].box, by[me].box), g2 = gap(tags[me].box, by[other].box);
          if (!(g1 < g2)) o.push(`${me}'s tag is ${g1.toFixed(1)} from ${me} but ${g2.toFixed(1)} from ${other}`); if (g1 / K > 24) o.push(`${me}'s tag is ${g1.toFixed(1)} away from its car`); }
        if (!/lw-fdr-bds/.test(tags.A.cls) || !/lw-fdr-bdw/.test(tags.B.cls) || !(tags.A.fs > tags.B.fs)) o.push(`the at-fault tag is not the stronger one: A '${tags.A.cls}' ${tags.A.fs}px, B '${tags.B.cls}' ${tags.B.fs}px`);
      }
      const ring = svg.querySelector("circle.lw-fdr-ring"); if (!ring) o.push("no no-stopping sign"); else { const c = pt(ring, +ring.getAttribute("cx"), +ring.getAttribute("cy")), R = +ring.getAttribute("r") * K;
        const sq = [[c[0] - R, c[1] - R], [c[0] + R, c[1] - R], [c[0] + R, c[1] + R], [c[0] - R, c[1] + R]], ga = gap(sq, A.box), gb = gap(sq, B.box);
        if (!(ga < gb) || ga / K > 20) o.push(`the no-stopping sign is ${ga.toFixed(1)} from A and ${gb.toFixed(1)} from B`);
        const yA = A.box.reduce((m, z) => m + z[1], 0) / 4, edge = [...svg.querySelectorAll("line.lw-fdr-edge")].map(l => pt(l, +l.getAttribute("x1"), +l.getAttribute("y1"))[1]).filter(y => y > yA).sort((a, b) => a - b)[0];
        if (edge == null || c[1] < edge) o.push("the no-stopping sign is not beside the road on A's side"); }
      if (![...svg.querySelectorAll("text.lw-fdr-lab")].some(t => t.textContent === "outside a city, town or village")) o.push("the 'outside a city, town or village' label is gone");
      // the other stopped-car rules drawn the same way
      const host = document.createElement("div"); host.style.width = svg.getBoundingClientRect().width + "px"; svg.closest(".spsvg").after(host);
      for (const [sec, stopped, moving, touch] of [["17 (1)", ["A"], ["B"], 1], ["19 (c)", ["A"], ["B"], 1], ["9 (4)", ["A", "B"], ["C"], 0], ["10 (7)", ["X0", "X1"], ["B"], 0]]) {
        host.innerHTML = FDR_SKETCH(sec).svg; const b2 = look(host.querySelector("svg")).by;
        stopped.forEach(k => { if (!b2[k] || !b2[k].hz || b2[k].trl) o.push(`${sec}: ${k} (stopped) has no hazard lights, or has a trail`); });
        moving.forEach(k => { if (!b2[k] || !b2[k].trl || b2[k].hz) o.push(`${sec}: ${k} (moving) has no motion trail, or has hazard lights`); });
        if (touch) { const dd = pen(b2.A.box, b2.B.box); if (dd > 1) o.push(`${sec}: the cars overlap by ${dd.toFixed(1)}`); }
      }
      host.remove(); return res; });
    if (!r.cap) bad("the Practice step picture is not 'The rule: s. 17 (2), illegally stopped, outside town'");
    r.out.forEach(m => bad(m));
  },

  // task 353 (one card per term): the Term tab for "deductible" showed the course glossary's card and the flashcard's card, both saying the same thing.
  // Every term (flashcards, glossary names and short names, every underlined word with its own meaning) opens at most one card per name; the card
  // kept is the one with the cite, and another card's number, cite, exclusion or contrast ("not a regulator") is kept in it as one more line.
  "Side panel: one card per term, the one with the cite, and no fact lost (task 353)": async (p, s, bad) => {
    await go(p, "#course"); await W(300);
    const r = await p.evaluate(() => {
      const keys = new Map(), add = (k, f) => { const x = k + "\u0000" + (f || ""); if (k && !keys.has(x)) keys.set(x, [k, f || ""]); };
      Object.values(DECKS).forEach(d => (d.c || []).forEach(c => add(String(c[0]), "")));
      if (window.GLOSSARY) GLOSSARY.all().forEach(e => { add(e.name, e.meaning); (e.alt || []).forEach(a => add(a, e.meaning)); });
      document.querySelectorAll("abbr.ab,abbr.gl").forEach(a => add(a.textContent.trim(), a.dataset.mean || (a.dataset.g && (GLOSSARY.all().find(e => e.name === a.dataset.g) || {}).meaning) || ""));
      const nm = t => String(t).toLowerCase().replace(/[^a-z0-9]/g, "").replace(/s$/, ""), cards = () => [...document.querySelectorAll("#side .sidebody .sidecard")];
      const dup = [];
      for (const [k, f] of keys.values()) { SIDE.term(k, f); const n = cards().map(c => nm((c.querySelector("b") || {}).textContent || "")); if (n.some((x, j) => x && n.indexOf(x) !== j)) dup.push(k); }
      const one = (k, f) => { SIDE.term(k, f || ""); return cards().map(c => c.innerText.replace(/\s+/g, " ")); };
      const gm = k => (GLOSSARY.all().find(e => e.name === k || (e.alt || []).includes(k)) || {}).meaning || "";
      const out = { n: keys.size, dup, ded: one("deductible", gm("Deductible")), mig: one("MIG", gm("MIG")), caia: one("CAIA", gm("CAIA")), cgl: one("CGL", gm("CGL")), ibao: one("IBAO", gm("IBAO")) };
      SIDE.close(); return out; });
    if (r.n < 300) bad(`only ${r.n} terms to check`);
    if (r.dup.length) bad(`${r.dup.length} terms show two cards with the same name: ${r.dup.slice(0, 8).join("; ")}`);
    if (r.ded.length !== 1 || !/OAP 1, 6\.4\.2/.test(r.ded[0])) bad(`"deductible": ${r.ded.length} cards, not one with its OAP 1 cite: ${JSON.stringify(r.ded).slice(0, 200)}`);
    if (r.mig.length !== 1 || !/\$3,500/.test(r.mig[0])) bad(`"MIG" lost its $3,500 cap: ${JSON.stringify(r.mig).slice(0, 200)}`);
    if (r.caia.length !== 1 || !/Compulsory Automobile Insurance Act/.test(r.caia[0])) bad(`"CAIA" lost its name in full: ${JSON.stringify(r.caia).slice(0, 200)}`);
    if (r.cgl.length !== 1 || !/excludes owned vehicles/.test(r.cgl[0])) bad(`"CGL" lost its exclusion: ${JSON.stringify(r.cgl).slice(0, 200)}`);
    if (r.ibao.length !== 1 || !/not a regulator/.test(r.ibao[0])) bad(`"IBAO" lost "not a regulator" (the trap: RIBO is the regulator): ${JSON.stringify(r.ibao).slice(0, 200)}`);
  },

  // task 484: "Open Lesson 1" opened the abbreviations table (it took the second lesson in the list). Every link that opens lesson N must open
  // that lesson, with its title on the screen right below the sticky tabs.
  "Course: every 'open lesson' link lands on that lesson's title (task 484)": async (p, s, bad) => {
    const at = () => p.evaluate(() => { const nb = document.querySelector("nav.tabs").getBoundingClientRect().bottom;
      const h = [...document.querySelectorAll("#v-course details.lesson")].map(d => ({ d, r: d.querySelector("summary").getBoundingClientRect() })).filter(x => x.r.height && x.r.top >= nb - 1).sort((a, b) => a.r.top - b.r.top)[0];
      return { hash: location.hash, first: h ? h.d.querySelector("summary h3").textContent.trim() : "", open: !!h && h.d.open, gap: h ? Math.round(h.r.top - nb) : -1, focus: !!h && document.activeElement === h.d.querySelector("summary") }; });
    // wait until the page has stood still for 5 looks (it glides inside the Course tab)
    const still = async () => { await W(250); await p.waitForFunction(() => { const y = scrollY, w = window.__y484 || {}; window.__y484 = w.y === y ? { y, n: w.n + 1 } : { y, n: 0 }; return window.__y484.n >= 5; }, null, { timeout: 5000, polling: 60 }).catch(() => {}); };
    const check = async (n, how) => { await still(); const r = await at();
      if (r.hash !== "#course" || !r.first.startsWith(n + ".") || !r.open || r.gap < 0 || r.gap > 40 || !r.focus) bad(`${how}: lesson ${n}'s title is not right below the tabs: ${JSON.stringify(r)}`); };
    await go(p, "#plan");
    const label = await p.$eval("#goNext", b => b.textContent.trim());
    if (label !== "Open Lesson 1") return bad(`a new student's button says "${label}"`);
    await tap(p, s, "#goNext"); await check(1, "Open Lesson 1 on Today");
    // the links by number (the topic map's "Lesson N", the week plan's): from another tab, and from inside the Course tab
    for (const from of ["#map", "#course"]) for (const n of [1, 2, 3, 4, 5, 6, 7, 8]) {
      await p.evaluate(h => { document.querySelectorAll("#v-course details.lesson").forEach(d => { d.open = false; }); location.hash = h; scrollTo(0, 0); }, from); await W(150);
      await p.evaluate(n => { const a = document.createElement("a"); a.href = "#course"; a.dataset.lesson = n; document.body.appendChild(a); a.click(); a.remove(); }, n);
      await check(n, `a Lesson ${n} link from ${from}`); }
  },

  // task 484: the first screen says what the site is, for whom, that it is free and needs no account, and the first step is still on it
  "Today: the first screen says what this is, and that it is free (task 484)": async (p, s, bad) => {
    await go(p, "#plan");
    const r = await p.evaluate(() => { const e = document.querySelector(".sitewhat"), R = x => x.getBoundingClientRect(), h = document.querySelector(".wrap > h1");
      if (!e) return null; const lh = parseFloat(getComputedStyle(e).lineHeight), b = R(document.getElementById("goNext"));
      return { t: e.textContent, under: R(e).top >= R(h).bottom - 1, bottom: R(e).bottom, lines: Math.round(R(e).height / lh), btn: Math.round(b.bottom), h: innerHeight,
        pass: document.querySelectorAll("input[type=password]").length }; });
    if (!r) return bad("no line under the title says what the site is");
    for (const w of [/\bfree\b/i, /exam/i, /Ontario/, /broker/, /beginners/i, /no account/i]) if (!w.test(r.t)) bad(`the line under the title lacks ${w}: "${r.t}"`);
    if (!r.under || r.bottom > r.h / 3) bad("the line is not right under the title: " + JSON.stringify(r));
    if (r.lines > 2) bad(`the line takes ${r.lines} lines`);
    if (r.btn > r.h) bad(`the Today button is below the first screen (${r.btn} of ${r.h})`);
    if (r.pass) bad("there is a password box, but the line says no account");
    if (isPhone(s)) { await p.evaluate(() => { location.hash = "#practice"; }); await W(400);
      if (await p.evaluate(() => document.querySelector(".sitewhat").getBoundingClientRect().height)) bad("the line shows on Practice on a phone, where the title is hidden"); }
  },

  // task 484: a new student read "Start with Lesson 1, then a 20-question round" at the top, "Start here: ... take your first mock" in red below, and 0/30
  "Today: a new student gets one start instruction, no red (task 484)": async (p, s, bad) => {
    await go(p, "#plan");
    const look = () => p.evaluate(() => { const c = document.createElement("i"); c.style.color = "var(--bad)"; document.body.appendChild(c); const red = getComputedStyle(c).color; c.remove();
      const v = document.querySelector("#readyVerdict .verdict");
      return { next: document.querySelector("#today .next").textContent, goals: [...document.querySelectorAll("#today .goal")].map(g => g.textContent.trim()), verdict: v.textContent, vred: getComputedStyle(v).color === red,
        rings: document.querySelector("#readiness").textContent, ringRed: [...document.querySelectorAll("#readiness .fg")].filter(x => getComputedStyle(x).stroke === red).length }; });
    let r = await look();
    if (!/^Start with Lesson 1, then a 20-question round/.test(r.next)) bad("the first step is: " + r.next);
    if (r.goals.join() !== "0/20questions") bad("a new student's goals don't match the 20-question round: " + r.goals.join(" | "));
    if (/\bstart\b|take|answer some/i.test(r.verdict + " " + r.rings)) bad(`"Am I ready?" gives a second start instruction: ${r.verdict} / ${r.rings}`);
    if (r.vred || r.ringRed) bad(`red for a new student: the line ${r.vred}, ${r.ringRed} rings`);
    // someone with answers keeps the card and the line as they were
    await p.evaluate(() => { record(Q[0], true); record(Q[1], false); renderReadiness(); renderToday(); }); r = await look();
    if (!/^Do a 20-question Smart round/.test(r.next) || r.goals.join() !== "2/30questions,0/15flashcards,0/20min listened") bad("a returning student's Today card changed: " + JSON.stringify(r));
    if (!/^Keep building/.test(r.verdict) || !/Take a full timed mock/.test(r.rings)) bad("a returning student's 'Am I ready?' changed: " + JSON.stringify(r));
  },

  // task 484: "premium" listed five flashcards that use the word and never said what it means
  "Search: a word the site explains shows its meaning first (task 484)": async (p, s, bad) => {
    await go(p, "#plan");
    const top = async v => { await p.locator("#q").fill(v); await W(300); return p.evaluate(() => [...document.querySelectorAll("#qres button")].map(b => ["kind", "tt", "ans"].map(k => b.querySelector("." + k).textContent))); };
    // [typed, the name shown, words of its meaning]; every meaning must be a line the site already has
    for (const [v, name, re] of [["premium", /^Premium$/, /price you pay for the insurance/], ["Deductible", /^Deductible$/, /part of a claim you pay yourself/], ["subrogation", /^Subrogation$/, /insurer recovers/],
      ["endorsements", /^Endorsement$/, /change added to a policy/], ["underwriter", /^Underwriter$/, /accepts and prices risks/], ["SABS", /^SABS$/, /Statutory Accident Benefits Schedule/]]) {
      const r = (await top(v))[0]; if (!r) { bad(`'${v}': no results`); continue; }
      if (!/^Meaning/.test(r[0]) || !name.test(r[1]) || !re.test(r[2])) { bad(`'${v}': the first result is ${JSON.stringify(r)}`); continue; }
      if (!(await p.evaluate(m => [].concat(WORDCARDS.map(c => c[1]), GLOSSARY.all().map(e => e.meaning), GLOSSLINK.forms ? [...GLOSSLINK.forms().values()].map(e => e.meaning) : []).includes(m), r[2]))) bad(`'${v}': the meaning is not a line of the site's own: ${r[2]}`); }
    for (const v of ["zebra", "a", "premium payment", "broker keep"]) { const r = await top(v); if (r.some(x => /^Meaning/.test(x[0]))) bad(`'${v}' is not a term, but has a meaning: ${JSON.stringify(r[0])}`); }
    if (((await top("OPCF"))[0] || [])[1] !== "OPCFs in four groups") bad("OPCF: the four groups lost the first place");
    if (!(await top("OPCF"))[1] || !/^Meaning/.test((await top("OPCF"))[1][0])) bad("OPCF: its meaning is not right after the four groups");
    // it opens the word in the side panel, by a tap and by Enter
    for (const how of ["tap", "Enter"]) { await top("premium"); if (how === "tap") await tap(p, s, "#qres button"); else await p.locator("#q").press("Enter"); await W(500);
      const r = await p.evaluate(() => ({ open: !document.getElementById("side").hidden, t: document.getElementById("side").textContent, list: document.getElementById("qres").hidden }));
      if (!r.open || !/price you pay for the insurance/.test(r.t) || !r.list) bad(`${how} on the meaning doesn't open the word: ${JSON.stringify({ ...r, t: r.t.slice(0, 120) })}`);
      await p.evaluate(() => SIDE.close()); await W(300); }
  },

  // on a phone the panel covered the whole page, so the sentence with the word was gone. Now a small card, above or below the sentence
  "Words on a phone: a small card beside the sentence, never on it (task 489)": async (p, s, bad) => {
    await go(p, "#practice");
    await p.evaluate(() => { const k = Q.findIndex(q => /subrogation/i.test(q.e) && q.d === "gen"); topic = "all"; deck = [Q[k]].concat(Q.slice(0, 5)); i = 0; right = 0; render(); });
    await p.evaluate(() => document.querySelector("#quiz .opt").click()); await W(600);
    const put = (n, at) => p.evaluate(([n, at]) => { const v = [...document.querySelectorAll(".view:not([hidden])")][0], a = [...v.querySelectorAll("abbr.ab")].filter(e => e.getClientRects().length && !e.closest("summary,button:not(.opt),a"))[n]; if (!a) return null; a.scrollIntoView({ block: at }); window.W489 = a;
      const r = a.getClientRects()[0], x = r.left + r.width / 2, y = r.top + r.height / 2, h = document.elementFromPoint(x, y); return h && (a.contains(h) || h.contains(a)) ? { x, y, t: a.textContent } : { skip: true }; }, [n, at]);
    const press = async a => { if (isPhone(s)) await p.touchscreen.tap(a.x, a.y); else await p.mouse.click(a.x, a.y); await W(300); };
    const look = () => p.evaluate(() => { const sd = document.getElementById("side"), q = sd.getBoundingClientRect(), a = window.W489, box = a.closest(".opt,p,li,td,.qtext,.explain,.legend>div") || a.parentElement;
      // the sentence, found here on its own: the text between the full stops around the word
      const tw = document.createTreeWalker(box, 4), ns = []; let n, t = "", k = 0; while ((n = tw.nextNode())) { if (a.contains(n)) k = t.length; ns.push([n, t.length]); t += n.nodeValue; }
      const pre = t.slice(0, k), from = Math.max(...[...pre.matchAll(/[.!?] +(?=[A-Z$])/g)].map(m => m.index + m[0].length), 0), rest = /[.!?](?= +[A-Z$]|\s*$)/.exec(t.slice(k + a.textContent.length)), to = rest ? k + a.textContent.length + rest.index : t.length;
      const at = x => { const f = ns.filter(e => e[1] <= x).pop(); return [f[0], Math.min(x - f[1], f[0].length)]; }, r = document.createRange(); r.setStart(...at(from)); r.setEnd(...at(to)); const rs = [...r.getClientRects()].filter(x => x.width > 1);
      const hit = rs.filter(x => x.bottom > q.top + 1 && x.top < q.bottom - 1).length;
      return { open: !sd.hidden, small: sd.classList.contains("peek"), h: q.height / innerHeight, hit, head: document.getElementById("sideT").textContent, tabs: !!sd.querySelector(".sidetabs").getClientRects().length, cut: document.querySelector("#side .sideclose").getBoundingClientRect().right <= innerWidth, fab: (() => { const f = document.querySelector(".gfab"), b = f && f.getBoundingClientRect(); return !!b && b.width > 0 && b.bottom > q.top && b.top < q.bottom && !f.hidden; })() }; });
    let n = 0, up = 0; const each = async (from, max) => { for (let k = from; k < max; k++) for (const at of ["center", "end"]) { const a = await put(k, at); if (!a) return; if (a.skip) continue; await press(a); const r = await look(); n++;
        if (!r.open) { bad(`'${a.t}' (${at}): nothing opened`); continue; }
        if (!isPhone(s)) { if (r.small) bad(`'${a.t}': the small card shows on a computer`); }
        else { if (!r.small || r.tabs || r.h > 0.46 || !r.cut) bad(`'${a.t}' (${at}): not a small card: ${JSON.stringify(r)}`); if (r.hit) bad(`'${a.t}' (${at}): the card covers ${r.hit} lines of its sentence`); if (r.fab) bad(`'${a.t}': Read to me sits on the card`); if (await p.evaluate(() => document.getElementById("side").classList.contains("peektop"))) up++; }
        await p.evaluate(() => SIDE.close()); await W(180); } };
    const free = async () => { for (let k = 4; k < 30; k++) { const a = await put(k, "center"); if (a && !a.skip) return a; } throw Error("no free word on screen"); };
    await each(0, isPhone(s) ? 12 : 3); await p.evaluate(() => { location.hash = "#course"; }); await W(500); await p.evaluate(() => { document.querySelectorAll("#v-course details.lesson")[2].open = true; }); await W(400); await each(4, isPhone(s) ? 14 : 6);
    if (n < 6) bad(`only ${n} words tried`); if (!isPhone(s)) return; if (!up) bad("no word low on the screen had its card above it");
    // More opens the whole panel with its tabs; a tap elsewhere puts the card away and still does its own job; a word inside the card stays small
    let a = await free(); await press(a); await tap(p, s, "#side .sidemore"); await W(300); let r = await look(); if (r.small || !r.tabs || r.h < 0.95) bad("More doesn't open the whole panel: " + JSON.stringify(r)); await tap(p, s, "#side .sideclose"); await W(200);
    await p.evaluate(() => { location.hash = "#practice"; }); await W(400); a = await free(); await press(a); if (!(await look()).small) bad("no small card after the whole panel was closed");
    const on = await p.evaluate(() => { const b = document.querySelector('nav.tabs a[href="#cards"]').getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2; return { x, y, free: !document.getElementById("side").contains(document.elementFromPoint(x, y)) }; });
    if (!on.free) bad("the card of a word in the middle covers the tabs"); else { await press(on); const z = await p.evaluate(() => [document.getElementById("side").hidden, location.hash, document.body.className].join()); if (!z.startsWith("true,#cards") || /peek/.test(z)) bad("a tap on a tab with the card open: " + z); }
    // a meaning found by the search leaves the search box in sight
    await go(p, "#plan"); await p.locator("#q").fill("premium"); await W(300); await tap(p, s, "#qres button"); await W(400); const q = await p.evaluate(() => { const s = document.getElementById("side").getBoundingClientRect(), b = document.getElementById("q").getBoundingClientRect(); return { small: document.getElementById("side").classList.contains("peek"), over: b.bottom > s.top && b.top < s.bottom }; }); if (!q.small || q.over) bad("search: " + JSON.stringify(q));
  },
  "Map: topics and picture groups start folded; what the student opened stays open (task 489)": async (p, s, bad) => {
    await go(p, "#map"); const open = () => p.evaluate(() => [...document.querySelectorAll("#v-map details[data-fold][open]")].map(d => d.dataset.fold).join()), back = async () => { await p.reload(); await W(1200); };
    const f = await p.evaluate(() => ({ n: document.querySelectorAll("#v-map details[data-fold]").length, h: document.documentElement.scrollHeight / innerHeight, t: [...document.querySelectorAll("#topicsMap summary")].map(e => e.textContent.replace(/\s+/g, " ")).join("|"), low: [...document.querySelectorAll("#v-map details[data-fold]>summary")].filter(e => e.getBoundingClientRect().height < 44).length, loose: document.querySelectorAll("#v-map > h3").length, wide: document.scrollingElement.scrollWidth > innerWidth + 1 }));
    if (f.n !== 10 || (await open())) bad(`${f.n} folds, open at the start: ${await open()}`); if (f.h > 5) bad(`the page is still ${f.h.toFixed(1)} screens long`); if ((f.t.match(/% of the exam/g) || []).length !== 5) bad("a folded topic doesn't show its % of the exam: " + f.t); if (f.low || f.loose || f.wide) bad("a low button, a picture outside its group or a sideways scroll: " + JSON.stringify(f));
    await tap(p, s, '#v-map [data-fold="t-auto"]>summary'); await tap(p, s, '#v-map [data-fold="p-home"]>summary'); await W(200); if (await open() !== "t-auto,p-home") bad("after two taps: " + await open());
    await tap(p, s, '#topicsMap [data-fold="t-auto"] .tchip'); await W(300); if (!(await p.evaluate(() => { const d = document.querySelector("#topicsMap .tdet"); return d && d.getBoundingClientRect().height > 40; }))) bad("an item in an opened topic shows no meaning");
    await p.evaluate(() => { location.hash = "#cards"; }); await W(300); await p.evaluate(() => { location.hash = "#map"; }); await W(300); if (await open() !== "t-auto,p-home") bad("after another tab: " + await open());
    await back(); if (await open() !== "t-auto,p-home") bad("after a reload: " + await open()); await tap(p, s, '#v-map [data-fold="t-auto"]>summary'); await W(200); await back(); if (await open() !== "p-home") bad("a closed topic came back open: " + await open());
    // a search opens the group its picture is in, for this visit only
    await go(p, "#plan"); await p.locator("#q").fill("Surety bond"); await W(300); await p.evaluate(() => { const b = [...document.querySelectorAll("#qres button")].find(b => b.querySelector(".kind").textContent === "Map"); b.id = "t489m"; }); await tap(p, s, "#t489m"); await W(700);
    if (!(await p.evaluate(() => { const r = document.getElementById("fig-bond").getBoundingClientRect(); return r.height > 0 && r.top > 0 && r.top < innerHeight; }))) bad("a picture found by the search stays folded away"); await go(p, "#map"); await back(); if (await open() !== "p-home") bad("the search's fold was kept as the student's own: " + await open());
    // Read the topic map to me reads the folded topics too, opening each when it gets there
    await p.evaluate(() => { [...document.querySelectorAll("#v-map button")].find(b => /Read the topic map/.test(b.textContent)).click(); }); await W(300); const g = await p.evaluate(() => { const n = guide.steps.length, d = [...document.querySelectorAll("#topicsMap details[open]")].length, last = guide.steps[n - 1]; const fold = last && last.el.closest("details"); if (last && last.before) last.before(); return { n, d, last: !!fold && fold.open }; }); if (g.n < 20 || g.d !== 1 || !g.last) bad("reading the topic map: " + JSON.stringify(g));
  },
  "First words: insurer, policy and claim have a plain meaning, and no dotted lines all over the site (task 489)": async (p, s, bad) => {
    await go(p, "#plan");
    for (const [v, name, re] of [["insurer", "Insurer", /insurance company/], ["Insurers", "Insurer", /insurance company/], ["policy", "Policy", /what the insurance covers/], ["policies", "Policy", /what the insurance covers/], ["claim", "Claim", /insurer to pay after a loss/], ["claims", "Claim", /insurer to pay after a loss/]]) {
      await p.locator("#q").fill(v); await W(300); const r = await p.evaluate(() => { const b = document.querySelector("#qres button"); return b && ["kind", "tt", "ans"].map(k => b.querySelector("." + k).textContent); });
      if (!r || !/^Meaning/.test(r[0]) || r[1] !== name || !re.test(r[2])) { bad(`'${v}': the first result is ${JSON.stringify(r)}`); continue; }
      await tap(p, s, "#qres button"); await W(400); const t = await p.evaluate(() => (document.querySelector("#side:not([hidden]) .sidebody") || {}).textContent || ""); if (!re.test(t)) bad(`'${v}': a tap on its meaning shows ${t.slice(0, 120)}`); await p.evaluate(() => SIDE.close()); await W(200); }
    await go(p, "#course"); await p.evaluate(() => document.querySelectorAll("#v-course details.lesson").forEach(d => { d.open = true; })); await W(1200);
    const u = await p.evaluate(() => { const l1 = [...document.querySelectorAll("#v-course details.lesson")].find(d => /^1\./.test(d.querySelector("summary h3").textContent.trim())), a = [...document.querySelectorAll("abbr.gl")].filter(e => /^(insurance )?(policy|policies|claims?)$/i.test(e.textContent.trim())); return { t: a.map(e => e.textContent.trim().toLowerCase()), out: a.filter(e => !l1.contains(e)).length }; });
    if (u.out || u.t.length !== 2) bad("dotted lines on policy and claim: " + JSON.stringify(u));
    const m = await p.evaluate(() => HARDWORDS.basics().map(([w, x]) => [w, x.split(/\s+/).length, /\bshare|\bproportion|computer voice|printable/i.test(x), !!GLOSSARY.find(w)])); m.forEach(([w, n, ban, g]) => { if (n > 40 || ban || g) bad(`${w}: ${n} words, banned word ${ban}, in the glossary too ${g}`); });
  },
  // an option reworded or moved after the student answered: the page showed today's words as "Your answer". Now their own words, or a note
  "Past answers: shown in the words the student picked, or with a note when those weren't kept (task 489)": async (p, s, bad) => {
    await go(p, "#practice"); const NOTE = /We have reworded this option since you answered/, MAY = /We may have reworded this option since you answered/;
    // a mock finished now keeps the words
    const kept = await p.evaluate(() => { setMode("mock"); mockStart(); mock.qs.forEach((x, k) => { mock.ans[k] = k === 5 ? null : (mq(k).a + 1) % 4; }); const want = mock.qs.map((x, k) => k === 5 ? null : mq(k).o[mock.ans[k]]); mockFinish(); const r = store.get("ribo-mock-last", {}).random; return { same: !!r && JSON.stringify(r.said) === JSON.stringify(want), notes: document.querySelectorAll("#mockUI .swas").length }; });
    if (!kept.same) bad("a finished mock doesn't keep the words of the answers"); if (kept.notes) bad(`${kept.notes} notes on a mock finished a moment ago`);
    // a result where one option has been reworded, one only moved, one is as it was; then the same without the words, old and new
    const r = await p.evaluate(() => { const qs = SETS.exam2.q.filter(q => !q.tw).slice(0, 4), w = q => (q.a + 1) % 4, o = q => (q.a + 2) % 4; const base = { t: Date.now(), pct: 0, used: 1, set: "exam2", ids: qs.map(q => q.id), ans: qs.map(w), flags: [] };
      const see = x => { mockResult(x); return [...document.querySelectorAll("#mockUI details.miss")].map(e => [e.querySelector(".mq").textContent, e.querySelector("summary .yours").textContent, (e.querySelector(".swas") || {}).textContent || "", e.querySelectorAll(".wnl .wy").length]); };
      const a = see({ ...base, said: ["An old wording", qs[1].o[o(qs[1])], qs[2].o[w(qs[2])], qs[3].o[qs[3].a]] });
      const [cid, coi] = MOCKSAVE.CHANGED.map(x => x.split(":")).find(([id, oi]) => SETS.exam2.q.some(q => q.id === id && q.a !== +oi)), cq = SETS.exam2.q.find(q => q.id === cid), one = { ...base, ids: [cid, qs[2].id], ans: [+coi, w(qs[2])] };
      return { a, q: qs.map(q => q.q), moved: qs[1].o[o(qs[1])], now: qs[2].o[w(qs[2])], score: a.length, old: see({ ...one, t: MOCKSAVE.FROM - 1e6 }), fresh: see(one), cq: cq.q }; });
    if (r.a.length !== 3) bad(`the option that moved to the right place isn't counted right: ${r.a.length} wrong`); const by = (l, q) => l.find(x => x[0] === q) || ["", "", "", 0];
    let x = by(r.a, r.q[0]); if (x[1] !== "Your answer: An old wording" || !NOTE.test(x[2]) || x[3]) bad("a reworded option: " + JSON.stringify(x)); x = by(r.a, r.q[1]); if (x[1] !== "Your answer: " + r.moved || x[2]) bad("a moved option: " + JSON.stringify(x)); x = by(r.a, r.q[2]); if (x[1] !== "Your answer: " + r.now || x[2]) bad("an option as it was: " + JSON.stringify(x));
    x = by(r.old, r.cq); if (!MAY.test(x[2]) || x[3]) bad("an old result with a changed option: " + JSON.stringify(x)); if (r.old.filter(y => y[2]).length !== 1) bad("notes on options that never changed"); if (r.fresh.some(y => y[2])) bad("a note on a result from after the change");
    // a round under way: the same, after a reload
    await p.evaluate(() => { mock = null; setMode("practice"); topic = "gen"; roundSize = 10; buildFilters(); start(); for (let k = 0; k < 3; k++) { document.querySelector(`#quiz .opt[data-oi="${k === 1 ? deck[i].a : (deck[i].a + 1) % 4}"]`).click(); document.getElementById("next").click(); }
      const v = store.get("ribo-round-run", {}), ids = v.ids; window.R489 = 1; v.said[ids[0]] = "An old wording"; store.set("ribo-round-run", v); });
    const n = await p.evaluate(() => Object.keys(store.get("ribo-round-run", {}).said).length); if (n !== 3) bad(`a round keeps the words of ${n} of 3 answers`);
    await p.reload(); await W(1200); await p.evaluate(() => { setMode("practice"); if (i !== 3) restoreRound(); }); const back = async () => { await tap(p, s, "#qPrev"); await W(250); return p.evaluate(() => ({ i, t: document.querySelector("#quiz .explain").textContent, mine: document.querySelectorAll("#quiz .opt .yours").length, wrong: document.querySelectorAll("#quiz .opt.wrong").length, right })); };
    let b = await back(); if (b.i !== 2 || b.mine !== 1 || b.wrong !== 1 || /reworded/.test(b.t)) bad("the third answer, as it was: " + JSON.stringify(b).slice(0, 200)); b = await back(); if (b.mine !== 1 || b.wrong || /reworded/.test(b.t)) bad("the second answer, a right one: " + JSON.stringify(b).slice(0, 200));
    b = await back(); if (b.i !== 0 || b.mine || b.wrong || !NOTE.test(b.t) || !b.t.includes("Your answer was “An old wording”") || b.right !== 1) bad("the first answer, reworded: " + JSON.stringify(b).slice(0, 300));
    const end = await p.evaluate(() => { const v = store.get("ribo-round-run", {}); i = deck.length; render(); const m = [...document.querySelectorAll("#quiz .rmlist .miss")]; return { said: v.said && v.said[v.ids[0]], l: m.map(e => [e.querySelector("summary .yours").textContent, !!e.querySelector(".swas")]) }; });
    if (end.said !== "An old wording") bad("looking back overwrote the kept words: " + end.said); if (end.l.length !== 2 || end.l[0][0] !== "Your answer: An old wording" || !end.l[0][1] || end.l[1][1]) bad("the round's end list: " + JSON.stringify(end.l));
  },
  // task 491: the site told students they had to move an exam 15 days ahead or pay $75. RIBO: free up to 48 hours before, then $100 (Rules 1.8, 1.9)
  "Exam facts: free change up to 48 hours before, in person only, on December 31 and January 1 (task 491)": async (p, s, bad) => {
    for (const day of ["2026-12-31T12:00:00-05:00", "2027-01-01T12:00:00-05:00"]) { const at = day.slice(0, 10), no = x => bad(at + ": " + x); await p.clock.setFixedTime(new Date(day)); await go(p, "#plan");
      await p.locator("#examDate").evaluate(e => { e.value = "2027-02-10"; e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); }); await W(400);
      const r = await p.evaluate(() => ({ now: new Date().toDateString(), road: [...document.querySelectorAll("#road li")].map(l => l.textContent), card: Object.values(DECKS).flatMap(d => d.c || []).filter(c => /^Free exam transfer/.test(c[0])).map(c => c[1]), all: document.body.textContent.replace(/\s+/g, " "),
        links: [...document.querySelectorAll("a[href]")].map(a => a.getAttribute("href")).filter(h => /Exam-2026|RIBO-Exam-Rules-1\.pdf/.test(h)), wide: document.scrollingElement.scrollWidth > innerWidth + 1 }));
      if (!/Dec 31 2026|Jan 01 2027/.test(r.now)) no("the clock is " + r.now); const k = r.road.findIndex(x => /Last safe day to change the exam free/.test(x));
      if (k < 0 || !/Feb 7Last/.test(r.road[k]) || !/48 hours before.*1\.8.*\$100.*1\.9/.test(r.road[k]) || !/Mock every/.test(r.road[k - 1]) || !/Light review/.test(r.road[k + 1])) no("the plan line: " + JSON.stringify(r.road));
      if (r.card.length !== 1 || !/48 hours.*\$100.*whole fee.*1\.8 to 1\.10/.test(r.card[0])) no("the flashcard: " + r.card); if (r.links.length) no("an old link: " + r.links); if (r.wide) no("sideways scroll");
      if (/more than 15 days before|After this, \$75|it isn't in the sources this course checked/.test(r.all)) no("an old line is still there"); for (const x of ["there are no online exams", "the fee stays the same", "exam rules December 22, 2026", "updated rules take effect in January 2027"]) if (!r.all.includes(x)) no("missing: " + x);
      await p.evaluate(() => { location.hash = "#examday"; }); await W(500); const c = await p.evaluate(() => (document.querySelector("dialog.xday[open]") || {}).innerText || ""); if (!/free up to 48 hours before/.test(c) || !/\$100/.test(c) || !/There are no online exams from that date on/.test(c) || !/updated exam rules take effect in January 2027/.test(c)) no("the Exam day card: " + c.slice(0, 200)); }
  },
  "Search on Practice: on a phone too, never in a running mock, and the round waits (task 489)": async (p, s, bad) => {
    await go(p, "#practice"); const vis = () => p.evaluate(() => { const b = document.getElementById("q"), r = b.getBoundingClientRect(); return r.width > 200 && r.height >= 40 && document.scrollingElement.scrollWidth <= innerWidth + 1; });
    if (!(await vis())) return bad("no search box on Practice");
    const own = await p.evaluate(() => { topic = "auto"; roundSize = 10; setMode("practice"); buildFilters(); start(); for (let k = 0; k < 3; k++) { document.querySelector(`#quiz .opt[data-oi="${deck[i].a}"]`).click(); document.getElementById("next").click(); }
      const q = Q.find(x => x.d === "hab" && x.q.length < 90 && !(stats[x.id] || {}).s); return { id: deck[i].id, q: q.q, qid: q.id, saved: localStorage.getItem("ribo-round-run") }; });
    const find = async () => { await p.locator("#q").fill(own.q); await W(300); await p.evaluate(t => { const b = [...document.querySelectorAll("#qres button")].find(b => /^Question/.test(b.querySelector(".kind").textContent) && b.querySelector(".tt").textContent === t); if (b) b.id = "t489"; }, own.q); await tap(p, s, "#t489"); await W(500); };
    await find(); let r = await p.evaluate(() => ({ n: deck.length, id: deck[0].id, saved: localStorage.getItem("ribo-round-run") })); if (r.n !== 1 || r.id !== own.qid) return bad("the question didn't open: " + JSON.stringify(r)); if (r.saved !== own.saved) bad("opening it changed the round under way");
    await p.evaluate(() => document.querySelector(`#quiz .opt[data-oi="${deck[0].a}"]`).click()); await W(300); r = await p.evaluate(id => ({ s: (stats[id] || {}).s, saved: localStorage.getItem("ribo-round-run") }), own.qid); if (r.s !== 1) bad("its answer isn't counted: " + r.s); if (r.saved !== own.saved) bad("answering it changed the round under way");
    await tap(p, s, "#next"); await W(300); const t = await p.textContent("#quiz"); if (!/Right\. ?Your round is waiting where you left it/.test(t) || /doesn't count|100%/.test(t)) bad("its end card: " + t.slice(0, 160));
    await tap(p, s, "#sharedBack"); await W(300); r = await p.evaluate(() => ({ n: deck.length, i, id: deck[i].id, topic, right })); if (r.n !== 10 || r.i !== 3 || r.id !== own.id || r.topic !== "auto" || r.right !== 3) bad("back to the round: " + JSON.stringify(r));
    // with no round under way it opens as before
    await p.evaluate(() => { store.set("ribo-round-run", null); deck = []; }); await find(); if (await p.evaluate(() => isShared())) bad("kept apart with no round to keep");
    if (isPhone(s)) { await p.evaluate(() => { setMode("mock"); mockStart(); }); await W(300); if (await vis()) bad("the search box shows in a running mock"); await p.evaluate(() => mockLeave()); await W(200); if (!(await vis())) bad("the search box doesn't come back after the mock"); }
  },

  "Practice: focus timer (task 379)": async (p, s, bad) => {
    // a fixed clock: Date.now() moves only when clk() moves it; the page's own timers keep running, so the 250 ms tick redraws
    let now = Date.parse("2026-12-19T15:00:00Z");
    await p.clock.setFixedTime(new Date(now));
    const clk = async sec => { now += sec * 1000; await p.clock.setFixedTime(new Date(now)); await W(400); };
    await go(p, "#practice");
    const st = () => p.evaluate(() => { const e = $("#ftime"), r = document.querySelector("#quiz .fread"), sk = e.querySelector(".fstreak"), m = e.querySelector(".fmath");
      return { left: ftLeft(), run: ft.run, out: ft.out, streak: ft.streak, shown: !e.hidden && e.getBoundingClientRect().height > 0, clock: e.querySelector(".fclock").textContent,
        streakT: sk.hidden ? "" : sk.textContent, plus: e.querySelector(".fplus").textContent, math: m.hidden ? "" : m.textContent, low: e.classList.contains("low"),
        read: r ? r.textContent.replace(/\s+/g, " ").trim() : "", nudge: !!document.querySelector("#next.nudge") && !!document.querySelector("#quiz .fread.nudge"), len: fx.len }; });
    const answer = async ok => { const a = await p.evaluate(() => deck[i].a); await tap(p, s, ok ? `#quiz .opt[data-oi="${a}"]` : `#quiz .opt:not([data-oi="${a}"])`); await W(300); return st(); };
    const next = async () => { await p.evaluate(() => document.getElementById("next").click()); await W(300); };
    const hide = h => p.evaluate(h => { Object.defineProperty(document, "visibilityState", { configurable: true, get: () => h ? "hidden" : "visible" });
      Object.defineProperty(document, "hidden", { configurable: true, get: () => h }); document.dispatchEvent(new Event("visibilitychange")); window.dispatchEvent(new Event(h ? "blur" : "focus")); }, h);
    await p.evaluate(() => { deck = Q.filter(q => !ftMath(q)).slice(0, 14); i = 0; right = 0; render(); }); await W(400);
    let r = await st();
    if (!r.shown || r.clock !== "1:00" || r.left !== 60000 || !r.run) bad("a round does not start at 1:00, running: " + JSON.stringify(r));
    // task 484: a beginner reads what the clock counts, and that nothing is lost at 0:00
    const say = await p.evaluate(() => ({ l: $("#ftime small").textContent, n: $("#ftNote").textContent, seen: $("#ftNote").getBoundingClientRect().height > 0, by: $("#ftime").getAttribute("aria-describedby") }));
    if (say.l !== "Time to answer" || !say.seen || say.by !== "ftNote" || !/0:00 the round only pauses.*score and your place are kept/.test(say.n)) bad("the clock is not explained: " + JSON.stringify(say));
    // the question clock: it stops on a pick; right +1:00, from the 3rd in a row +1:30, from the 5th +2:00; never above 5:00; wrong +0 and no streak
    await clk(10);
    r = await answer(true);
    if (r.left !== 110000 || r.run || r.plus !== "+1:00") bad(`1st right answer: expected 1:50, stopped, "+1:00": ${JSON.stringify(r)}`);
    await clk(100); r = await st();
    if (r.left !== 110000) bad(`the question clock ran on while the answer showed: ${r.left} ms`);
    if (!/^Time to read \d:\d\d$/.test(r.read)) bad(`no reading clock beside Next: "${r.read}"`);
    await next(); r = await st();
    if (!r.run || r.read) bad("the next question: the question clock does not run, or a reading clock is left: " + JSON.stringify(r));
    r = await answer(true);
    if (r.left !== 170000 || r.plus !== "+1:00" || r.streakT) bad(`2nd right answer: expected 2:50 and "+1:00", no streak shown: ${JSON.stringify(r)}`);
    await next(); r = await answer(true);
    if (r.left !== 260000 || r.plus !== "+1:30" || !/3/.test(r.streakT) || !/[×x]1\.5/.test(r.streakT)) bad(`3rd in a row: expected 4:20, "+1:30" and the streak x1.5: ${JSON.stringify(r)}`);
    await next(); await clk(200); r = await st();
    if (r.left !== 60000) bad(`200 s on a question: expected 1:00 left, got ${r.left} ms`);
    r = await answer(true);
    if (r.left !== 150000 || r.plus !== "+1:30") bad(`4th in a row: expected +1:30 to 2:30: ${JSON.stringify(r)}`);
    await next(); r = await answer(true);
    if (r.left !== 270000 || r.plus !== "+2:00" || !/5/.test(r.streakT) || !/[×x]2/.test(r.streakT)) bad(`5th in a row: expected +2:00 to 4:30 and x2: ${JSON.stringify(r)}`);
    await next(); r = await answer(true);
    if (r.left !== 300000 || r.plus !== "+0:30") bad(`the 5:00 cap: expected 5:00 and "+0:30": ${JSON.stringify(r)}`);
    await next(); await clk(100); r = await answer(false);
    if (r.left !== 200000 || r.streak !== 0 || r.streakT) bad(`a wrong answer: expected +0 (3:20) and the streak gone: ${JSON.stringify(r)}`);
    await next(); r = await answer(true);
    if (r.left !== 260000 || r.streak !== 1 || r.plus !== "+1:00") bad(`after a wrong answer the streak starts again (+1:00): ${JSON.stringify(r)}`);
    // the reading clock: 1 minute per 120 words, +1 with a picture or a step-by-step, 1 to 5
    const fm = await p.evaluate(() => { const mk = (w, pic) => { const d = document.createElement("div"); d.innerHTML = `<div class="explain">${"word ".repeat(w)}</div>${pic ? '<div class="qfig"></div>' : ""}`; return fxMinutes(d); };
      return [mk(5), mk(120), mk(130), mk(250, true), mk(600, true), mk(2000), mk(10, true)].join(); });
    if (fm !== "1,1,2,4,5,5,2") bad(`reading minutes for 5, 120, 130, 250+picture, 600+picture, 2000, 10+picture words: ${fm}, expected 1,1,2,4,5,5,2`);
    const wc = await p.evaluate(() => { const fb = document.querySelector("#quiz .fb"); return { w: (fb.querySelector(".explain").textContent.match(/\S+/g) || []).length, pic: !!fb.querySelector(".qfig,.qpic,.qxpl,.rcp") }; });
    const want = Math.min(5, Math.max(1, Math.ceil(wc.w / 120)) + (wc.pic ? 1 : 0));
    if (r.len !== want || r.read !== `Time to read ${want}:00`) bad(`reading clock for ${wc.w} words${wc.pic ? " and a picture" : ""}: ${r.len} min, "${r.read}", expected ${want}`);
    await clk(want * 60 - 2); r = await st();
    if (r.nudge || r.read !== "Time to read 0:02") bad(`2 s before the end: "${r.read}", glowing ${r.nudge}`);
    await clk(3); r = await st();
    const glow = await p.evaluate(() => ({ next: getComputedStyle(document.getElementById("next")).animationName, clock: getComputedStyle(document.querySelector("#quiz .fread b")).animationName }));
    if (!r.nudge || r.read !== "Time to read 0:00" || glow.next === "none" || glow.clock === "none") bad(`at 0:00 the reading clock and Next do not pulse: ${r.read} ${JSON.stringify(glow)}`);
    if (r.left !== 260000 || r.out) bad("the question clock moved while the answer was read");
    await p.emulateMedia({ reducedMotion: "reduce" }); await W(200);
    const calm = await p.evaluate(() => { const c = document.createElement("i"); c.style.color = "var(--coral)"; document.body.appendChild(c); const coral = getComputedStyle(c).color; c.remove();
      const n = getComputedStyle(document.getElementById("next")), b = getComputedStyle(document.querySelector("#quiz .fread b"));
      return { anim: n.animationName + "/" + b.animationName, color: b.color === coral, ring: n.boxShadow.includes(coral) }; });
    if (calm.anim !== "none/none" || !calm.color || !calm.ring) bad("reduced motion: expected no pulse, the clock and a ring on Next in coral: " + JSON.stringify(calm));
    await p.emulateMedia({ reducedMotion: "no-preference" });
    // nothing is blocked: the explanation is there and Next works
    const i0 = await p.evaluate(() => i);
    if (!(await p.$("#quiz .explain")) || await p.$eval("#next", b => b.disabled)) bad("at 0:00 the explanation or Next is not there");
    await tap(p, s, "#next"); await W(400);
    if ((await p.evaluate(() => i)) !== i0 + 1 || !(await p.$("#quiz .opt:not([disabled])"))) bad("Next does not go on after the reading clock ends");
    // a hidden tab: both the question clock and the end of the round keep their time
    r = await st(); if (!r.run || r.left !== 260000) bad("the next question's clock: " + JSON.stringify(r));
    await hide(true); await clk(200); await hide(false); r = await st();
    if (!r.run || r.left !== 60000 || r.clock !== "1:00") bad(`200 s in a hidden tab: expected 1:00 left, got ${r.clock} (${r.left} ms)`);
    await clk(50); r = await st();
    const low = await p.evaluate(() => { const c = document.createElement("i"); c.style.color = "var(--coral)"; document.body.appendChild(c); const coral = getComputedStyle(c).color; c.remove();
      return getComputedStyle(document.querySelector("#ftime .fclock")).color === coral; });
    if (r.clock !== "0:10" || !r.low || !low) bad(`10 s left: "${r.clock}", coral ${r.low && low}`);
    await hide(true); await clk(15); await hide(false); r = await st();
    const card = await p.evaluate(() => ({ t: $("#quiz").innerText, opts: document.querySelectorAll("#quiz .opt").length, right, n: ft.hi, keys: !!document.querySelector("#ftGo[data-key-next]") }));
    if (!r.out || r.clock !== "0:00" || !/Time ran out/.test(card.t)) bad("0:00 in a hidden tab does not stop the round with Time ran out: " + JSON.stringify(r));
    if (!new RegExp(`Score so far: ${card.right} of ${card.n} correct`).test(card.t)) bad("no score so far on the Time ran out card: " + card.t.slice(0, 200));
    if (card.opts) bad("the question's options still show after time ran out");
    if (/share|proportion|computer voice|printable/i.test(card.t)) bad("a banned word on the Time ran out card");
    const before = await p.evaluate(() => ({ i, id: deck[i].id }));
    await tap(p, s, "#ftGo"); await W(400); r = await st();
    const after = await p.evaluate(() => ({ i, id: deck[i].id, opts: document.querySelectorAll("#quiz .opt:not([disabled])").length }));
    if (after.i !== before.i || after.id !== before.id || after.opts !== 4) bad(`Keep going is not the same question: ${JSON.stringify(before)} -> ${JSON.stringify(after)}`);
    if (r.left !== 60000 || !r.run || r.streak || r.out) bad("Keep going does not restart at 1:00 with no streak: " + JSON.stringify(r));
    // fits a 390 px phone, with a long streak and the flash showing, and the reading clock beside Next
    await p.evaluate(() => { ft.streak = 12; ftDraw(); const f = $("#ftime .fplus"); f.textContent = "+2:00"; f.classList.add("on"); });
    const fit = await p.evaluate(() => { const R = e => e.getBoundingClientRect(), t = R($("#ftime")), c = R($("#counter")), n = R($("#qnav"));
      return { right: Math.round(t.right), w: innerWidth, oneLine: c.height < 20 && t.height < 22, side: n.left >= Math.max(c.right, t.right) - 1, below: t.top >= c.bottom - 1 }; });
    if (fit.right > fit.w || !fit.oneLine || !fit.side || !fit.below) bad("the timer does not fit beside the arrows under the counter: " + JSON.stringify(fit));
    await answer(true);
    const fit2 = await p.evaluate(() => { const r = document.querySelector("#quiz .fread").getBoundingClientRect(), n = document.getElementById("next").getBoundingClientRect();
      return { right: Math.round(r.right), w: innerWidth, apart: r.left >= n.right - 1 || r.top >= n.bottom - 1, h: Math.round(r.height) }; });
    if (fit2.right > fit2.w - (isPhone(s) ? 64 : 0) || !fit2.apart || fit2.h > 24) bad("the reading clock does not fit beside Next: " + JSON.stringify(fit2));
    // a math question: the question clock holds still and never reaches 0
    await p.evaluate(() => { deck = Q.filter(q => ftMath(q)).slice(0, 2); i = 0; right = 0; render(); }); await W(400);
    await clk(600); r = await st();
    if (r.run || r.out || r.left !== 60000 || r.math !== "\u23F8 math: take your time") bad("a math question: the clock is not held at 1:00 with the math note: " + JSON.stringify(r));
    r = await answer(true);
    if (r.left !== 120000 || r.math) bad("a right answer on a math question: " + JSON.stringify(r));
    // Hard-topics drill and Quick 10 start with it at 1:00
    for (const k of ["weak10", "weak"]) {
      if (isPhone(s)) await p.evaluate(() => { const d = document.querySelector("details.rset"); if (d) d.open = true; });
      await tap(p, s, `[data-weak="${k}"]`); await W(500); r = await st();
      if (!r.shown || r.left !== 60000 || r.clock !== "1:00") bad(`${k === "weak" ? "Hard-topics drill" : "Quick 10"}: the timer does not start at 1:00: ${JSON.stringify(r)}`);
      await clk(5);
    }
    // the switch: off, remembered after a reload, and on again
    const sw = async () => { if (isPhone(s)) await p.evaluate(() => { const d = document.querySelector("details.rset"); if (d) d.open = true; }); await tap(p, s, "#focusT"); await W(400); };
    const pre = (await st()).left;   // the drill may open on a math question, held at 1:00
    const swl = await p.$eval("#focusT", b => b.textContent.trim());
    if (swl !== "Focus timer") bad(`the switch says "${swl}"`);
    await sw(); r = await st();
    const off = await p.evaluate(() => ({ pressed: $("#focusT").getAttribute("aria-pressed"), stored: store.get("ribo-focus", true), sum: ($("#rsetSum") || {}).textContent || "" }));
    if (off.pressed !== "false" || off.stored !== false || r.shown || r.run) bad("Focus timer off: " + JSON.stringify({ ...off, shown: r.shown }));
    if (await p.$eval("#ftNote", e => e.getBoundingClientRect().height)) bad("the timer's line still shows with the timer off");
    if (!/no timer/.test(off.sum)) bad("the Round settings line does not say the timer is off: " + off.sum);
    await p.reload(); await W(1500); r = await st();
    if ((await p.$eval("#focusT", b => b.getAttribute("aria-pressed"))) !== "false" || r.shown) bad("Focus timer off is not remembered after a reload");
    await sw(); r = await st();
    if ((await p.$eval("#focusT", b => b.getAttribute("aria-pressed"))) !== "true" || !r.shown || r.left !== pre) bad(`Focus timer back on: expected it to carry on at ${pre} ms, not a fresh 1:00: ` + JSON.stringify(r));
    // a reload carries on with the same clock and counts the time away; a clock that ran out while away shows Time ran out;
    // only Keep going (or a new round) gives a fresh 1:00
    await p.evaluate(() => { deck = Q.filter(q => !ftMath(q)).slice(20, 26); i = 0; right = 0; render(); }); await W(400);
    await clk(20); await p.reload(); await W(1500); r = await st();
    if (!r.run || r.left !== 40000) bad(`a reload at 0:40: expected the clock to carry on at 0:40, got ${r.clock} (${r.left} ms)`);
    await answer(true); await p.reload(); await W(1500); r = await st();
    if (r.run || r.left !== 100000 || !/^Time to read \d:\d\d$/.test(r.read)) bad(`a reload with the answer showing: expected the clock held at 1:40 and the reading clock back: ${JSON.stringify(r)}`);
    await next(); await clk(30);
    await p.goto("about:blank"); now += 25000; await p.clock.setFixedTime(new Date(now)); await go(p, "#practice"); await W(1500); r = await st();
    if (!r.run || r.left !== 45000) bad(`25 s away from the page at 1:10: expected 0:45 left, got ${r.clock} (${r.left} ms)`);
    await p.goto("about:blank"); now += 60000; await p.clock.setFixedTime(new Date(now)); await go(p, "#practice"); await W(1500); r = await st();
    const away = await p.evaluate(() => ({ t: $("#quiz").innerText, opts: document.querySelectorAll("#quiz .opt").length }));
    if (!r.out || !/Time ran out/.test(away.t) || away.opts) bad("a clock that ran out while away: expected Time ran out on return: " + JSON.stringify({ ...r, t: away.t.slice(0, 80) }));
    await p.reload(); await W(1500); r = await st();
    if (!r.out) bad("a reload on the Time ran out card gives the clock back");
    await tap(p, s, "#ftGo"); await W(400); r = await st();
    if (r.left !== 60000 || !r.run || r.out) bad("Keep going after a reload: " + JSON.stringify(r));
    // the mock exam keeps its own clock and has none of this
    await p.evaluate(() => { const g = Object.keys(SETS).find(k => SETS[k].q.length < 115); setMode("mock"); mockStart(g); }); await W(600);
    await p.evaluate(() => { const b = document.querySelector("#mockUI .opt"); if (b) b.click(); }); await W(300);
    const mk = await p.evaluate(() => ({ q: !!document.querySelector("#mockUI .qcard"), ours: !!document.querySelector("#mockUI .ftime, #mockUI .fread, #mockUI .nudge"), vis: $("#ftime").getBoundingClientRect().height, run: ft.run }));
    if (!mk.q) bad("the mock exam did not start");
    if (mk.ours || mk.vis || mk.run) bad("the mock exam shows or runs the focus timer: " + JSON.stringify(mk));
  },

  // task 382: a tab left open finds the new version when it comes back, offers it in a bar, and never reloads by itself.
  // Its own small server (a free port) serves this site with a test cache name and a marker, so it can swap vN to vN+1 under an open tab.
  "Updates: a tab left open offers the new version with a tap, and never reloads by itself (task 382)": async (p, s, bad) => {
    const http = await import("node:http"), fs = await import("node:fs"), path = await import("node:path"), url = await import("node:url");
    const root = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), "..");
    let ver = 1;
    const srv = http.createServer((q, r) => { const u = decodeURIComponent(new URL(q.url, "http://x").pathname), f = path.join(root, u.endsWith("/") ? u + "index.html" : u);
      if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
      let b = fs.readFileSync(f); const ext = path.extname(f), type = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".pdf": "application/pdf" }[ext] || "application/octet-stream";
      if (u === "/ribo/sw.js") b = Buffer.from(String(b).replace(/ribo-prep-v\d+/, "ribo-prep-vtest" + ver));
      if (u === "/ribo/" || u === "/ribo/index.html") b = Buffer.from(String(b).replace("<head>", `<head><meta name="swtest" content="${ver}">`));
      r.writeHead(200, { "content-type": type, "cache-control": "no-cache" }); r.end(b); });
    await new Promise(ok => srv.listen(0, "127.0.0.1", ok));
    const ctx = await p.context().browser().newContext({ ...SCREENS[s], serviceWorkers: "allow", timezoneId: "America/Toronto" });
    try {
      const q = await ctx.newPage(), home = `http://127.0.0.1:${srv.address().port}/ribo/#practice`;
      const mark = () => q.evaluate(() => (document.querySelector('meta[name="swtest"]') || {}).content);
      await q.goto(home); await q.waitForFunction(() => navigator.serviceWorker.ready.then(() => true), null, { timeout: 15000 });
      await q.reload(); await q.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 15000 }); await W(800);
      if (await q.$("#swbar")) bad("the update bar shows with no new version");
      await q.evaluate(() => { window.__same = 1; });
      ver = 2;   // the site changes under the open tab
      await q.evaluate(() => { Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" }); document.dispatchEvent(new Event("visibilitychange"));
        Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "visible" }); document.dispatchEvent(new Event("visibilitychange")); });
      const shown = await q.waitForSelector("#swbar", { timeout: 15000 }).then(() => true).catch(() => false);
      if (!shown) bad("coming back to the tab after an update: no \"New version, tap to update\" bar");
      else {
        const bar = await q.evaluate(() => { const b = document.getElementById("swbar"), r = b.getBoundingClientRect(); return { t: b.textContent, r: [r.left, r.right, r.top, r.bottom].map(Math.round), w: innerWidth, h: innerHeight, top: document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === b }; });
        if (bar.t !== "New version, tap to update") bad(`the bar says "${bar.t}"`);
        if (bar.r[0] < 0 || bar.r[1] > bar.w || bar.r[3] > bar.h || !bar.top) bad("the update bar is cut off or covered: " + JSON.stringify(bar));
        await W(1500);
        if ((await q.evaluate(() => window.__same)) !== 1 || (await mark()) !== "1") bad("the page reloaded by itself after an update");
        await Promise.all([q.waitForNavigation({ timeout: 15000 }).catch(() => {}), q.click("#swbar")]); await W(1200);
        const after = await q.evaluate(async () => ({ m: (document.querySelector('meta[name="swtest"]') || {}).content, caches: await caches.keys(), bar: !!document.getElementById("swbar") }));
        if (after.m !== "2" || !after.caches.includes("ribo-prep-vtest2") || after.caches.includes("ribo-prep-vtest1") || after.bar) bad("a tap on the bar does not give the new version: " + JSON.stringify(after));
      }
    } finally { await ctx.close(); srv.close(); }
  },

  // A learner opened "See it in the law" on the code rule 5 question (its explanation cites "Reg. 991, s. 14, para. 5") and the panel lit
  // rule 7.1. The link kept only "s. 14", and the Laws map's "14, rule 7.1" read as a bare "s. 14". Every question with the button: the lit
  // line is the rule its explanation cites; a cite with no para lights its section's heading, not a rule.
  "Law links: \"See it in the law\" lights the rule the explanation cites, never an old one": async (p, s, bad) => {
    await go(p, "#practice");
    const all = await p.evaluate(() => Q.filter(q => /\b(?:Reg(?:ulation)?\.?\s?(?:991|668)|RIB Act|SABS)\b/.test(q.e || "")).map(q => q.id));
    const ids = isPhone(s) ? all.filter((x, k) => k % 6 === 0) : all;   // the phone: every 6th, the desktop: all
    const miss = [], seen = [];
    for (const id of ids) {
      const btn = await p.evaluate(async id => { const q = Q.find(x => x.id === id); deck = [q]; i = 0; right = 0; answered = false; render();
        const b = document.querySelector(`#quiz .opt[data-oi="${q.a}"]`); if (b) b.click();
        for (let k = 0; k < 30; k++) { await new Promise(r => setTimeout(r, 50)); const c = document.querySelector("#quiz .srccite"); if (c) return c.querySelector("small").textContent; }
        return null; }, id);
      if (!btn) continue;
      seen.push(id);
      await p.evaluate(() => document.querySelector("#quiz .srccite").click());
      const lit = await p.waitForFunction(want => { const h = document.getElementById("sideT"), L = document.querySelector("#side .lwrlist");
          if (!L || !h || !h.textContent.replace(/\s+/g, " ").includes(want)) return false;
          return [...document.querySelectorAll("#side .lwrcur")].map(e => e.tagName === "H4" ? "H4" : (e.querySelector(".lwrsec") || {}).textContent || "?"); },
        btn.replace(/^\(|\)$/g, "").split(", ").slice(1).join(", ").trim(), { timeout: 4000 }).then(h => h.jsonValue()).catch(() => null);
      const want = (/(?:para(?:graph)?\.?|rule)\s*(\d+(?:\.\d+)?)/i.exec(btn) || [])[1];
      const num = t => (/(?:para(?:graph)?\.?|rule)\s*(\d+(?:\.\d+)?)/i.exec(t) || /\)\s*(\d+(?:\.\d+)?)\s*$/.exec(t) || [])[1];   // "14, rule 5" or "15 (1) 3"
      const sec = btn.replace(/^\(|\)$/g, "").split(", ").slice(1).join(", ").replace(/^s\.\s*/, ""), nz = t => t.replace(/\s+/g, "").replace(/^ss?\./, "");
      const ok = lit && lit.length && (want ? lit.every(t => num(t) === want) : lit.every(t => { if (t === "H4") return true; const l = nz(t.split(";")[0]), c = nz(sec);
        if (num(t)) return false;   // no para in the cite, a numbered rule lit: the bug (every "s. 14" cite lit "14, rule 7.1")
        return l === c || l.startsWith(c + ",") || c.startsWith(l) || l.split(",").some(x => /^\d/.test(x) && (c === x || c.startsWith(x))) || (/–|-/.test(l) && c.startsWith(l.replace(/\([^()]*\)[–-]\([^()]*\)$/, ""))); }));   // that cite, a rule holding it, or a range with it   // no para: its heading, or a line citing exactly that
      if (!ok) miss.push(`${id} ${btn} -> ${lit ? (lit.length ? lit.slice(0, 4).join(" | ") : "nothing lit") : "the panel did not open it"}`);
      await p.evaluate(() => { if (window.SIDE) SIDE.close(); });
    }
    if (seen.length < (isPhone(s) ? 3 : 20)) bad(`only ${seen.length} questions had a "See it in the law" button`);
    if (miss.length) bad(`${miss.length} of ${seen.length} law links light the wrong line: ` + miss.slice(0, 8).join("; "));
  },

  // task 380: a dotted underline promises a meaning, anywhere: the page, the side panel, Details and explainers. In each view every element that
  // really draws a dotted line (its computed style) must be a kind that opens something: an abbreviation, glossary or coverage word with its
  // meaning, a cite, a law page's term, an explainer's line. None may sit inside a button, link or lesson heading, where a tap does that
  // control's own job. Then a few of each kind per view are tapped where they are on the screen, as a finger or a mouse does: a tip, a law
  // pop-up or the panel must show it, on top. A word inside the panel opens on the Term tab, with a Back button to the view it came from.
  "Dotted words: every underline opens its meaning, on the page and in the panel (task 380)": async (p, s, bad) => {
    await go(p, "#course");
    const seen = {};
    for (const [name, open] of Object.entries(VIEWS380)) {
      const inPanel = name.startsWith("panel");
      const items = await list380(p, open, inPanel);
      const dead = items.filter(it => it.why);
      if (dead.length) bad(`${name}: ${dead.length} of ${items.length} underlined words open nothing: ${dead.slice(0, 6).map(it => `'${it.w}' [${it.cls}] ${it.why}`).join("; ")}`);
      // a sample: the first and the last of each kind (a word in the panel is its own kind)
      const by = {}; items.filter(it => !it.why).forEach(it => (by[it.kind] = by[it.kind] || []).push(it));
      for (const [kind, l] of Object.entries(by)) { seen[(inPanel ? "panel " : "") + kind] = (seen[(inPanel ? "panel " : "") + kind] || 0) + l.length;
        const no = []; for (const it of [...new Set([l[0], l[l.length - 1]])]) { const r = await tap380(p, s, open, inPanel, it); if (r !== "ok") no.push(`'${it.w}' [${it.cls}] ${r}`); }
        if (no.length) bad(`${name}: tapped ${kind}: ${no.join("; ")}`); }
    }
    // task 457: every underlined word in an answered option, tapped once, opens its own meaning and keeps it: on a phone the panel opened under the
    // finger and the end of the same tap opened a word in the panel ("CCIR" showed RIBO). Not a sample: which option comes first is random.
    { await p.evaluate(() => SIDE.close()); await VIEWS380["practice, answered, every Details open"](p); await W(700);
      const n = await p.evaluate(() => { const l = [...document.querySelectorAll("#quiz .opts .opt abbr.ab")]; l.forEach((a, i) => { a.dataset.op457 = i; }); return l.length; });
      if (n < 4) bad(`only ${n} underlined words in the answered options`);
      for (let k = 0; k < n; k++) { await p.evaluate(k => { SIDE.close(); document.querySelector(`[data-op457="${k}"]`).scrollIntoView({ block: "center", behavior: "instant" }); }, k); await W(300);
        const at = await p.evaluate(k => { const a = document.querySelector(`[data-op457="${k}"]`), r = a.getClientRects()[0]; return { w: a.textContent.trim(), m: a.dataset.mean, x: r.left + Math.min(r.width / 2, 10), y: r.top + r.height / 2 }; }, k);
        if (isPhone(s)) await p.touchscreen.tap(at.x, at.y); else await p.mouse.click(at.x, at.y); await W(700);
        const g = await p.evaluate(() => ({ open: !document.getElementById("side").hidden, h: document.getElementById("sideT").textContent.trim(), t: document.querySelector("#side .sidebody").textContent }));
        if (!g.open || g.h !== at.w.replace(/['’]s$/, "") || !g.t.includes(at.m.slice(0, 30))) bad(`an answered option: tapping '${at.w}' shows ${g.open ? `'${g.h}'` : "nothing"}`); }
      await p.evaluate(() => SIDE.close()); }
    // every kind was found and tried somewhere
    for (const k of ["abbr.ab", "abbr.gl", "abbr.cv", "a.cite", ".lwterm", "[data-pw]", "panel abbr.gl"]) if (!seen[k]) bad(`no underlined ${k} found in any view`);
    // in the panel: a word in a law section opens on the Term tab; Back returns to the same section, at the same place
    await p.evaluate(() => { SIDE.close(); location.hash = "#course"; SOURCE.law("reg991", "14"); }); await W(1200);
    const at = await p.evaluate(() => { const b = document.querySelector("#side .sidebody"), a = b && [...b.querySelectorAll("abbr.gl")].pop(); if (!a) return null;
      a.scrollIntoView({ block: "center", behavior: "instant" }); const r = a.getBoundingClientRect(); return { w: a.textContent.trim(), x: r.left + Math.min(r.width / 2, 10), y: r.top + r.height / 2, h: document.getElementById("sideT").textContent, top: b.scrollTop }; });
    if (!at) return bad("no glossary word in Reg. 991 s. 14 in the panel");
    if (isPhone(s)) await p.touchscreen.tap(at.x, at.y); else await p.mouse.click(at.x, at.y); await W(600);
    const t = await p.evaluate(() => ({ h: document.getElementById("sideT").textContent, tab: (document.querySelector('#side [data-stab][aria-selected="true"]') || {}).dataset?.stab,
      back: (document.querySelector("#side .sidebody .sideret") || {}).textContent || "", n: document.querySelector("#side .sidebody").textContent.length }));
    if (t.tab !== "term" || t.h.toLowerCase() !== at.w.toLowerCase().replace(/['’]s$/, "") || t.n < at.w.length + 20) bad(`tapping '${at.w}' in Reg. 991 s. 14 in the panel: ${JSON.stringify(t)}`);
    if (!/^← Back to Reg\. 991, s\. 14/.test(t.back)) bad(`no Back button to the law section on the Term tab: '${t.back}'`);
    else { await tap(p, s, "#side .sidebody .sideret"); await W(700);
      const b = await p.evaluate(() => ({ h: document.getElementById("sideT").textContent, top: document.querySelector("#side .sidebody").scrollTop }));
      if (b.h !== at.h || Math.abs(b.top - at.top) > 4) bad(`Back went to '${b.h}' at ${b.top}px, expected '${at.h}' at ${at.top}px`); }
  },

  // task 380: a word with our own tip (the short box, a law page's term pop-up, an explainer line's pop-up, a cite's box) carries no title, and
  // no ancestor of it does (an svg <title> counts): the browser's own tooltip showed the same words under ours, read twice. On a mouse, hovering
  // a word (in an answered option, on the page, in the panel) shows exactly one tip.
  "No double tooltips: a word with our tip has no title (task 380)": async (p, s, bad) => {
    await go(p, "#course");
    for (const [name, open] of Object.entries(VIEWS380)) {
      const inPanel = name.startsWith("panel");
      await p.evaluate(() => { if (window.SIDE) SIDE.close(); }); await open(p); await W(700);
      const t = await p.evaluate(inPanel => { const root = inPanel ? document.querySelector("#side .sidebody") : document.querySelector(".view:not([hidden])"); if (!root) return { n: 0, out: ["no view"] };
        const els = [...root.querySelectorAll("abbr.ab,.lwterm[data-tip],[data-pw],a.cite")].filter(e => inPanel || !e.closest("#side")), out = [];
        els.forEach(e => { let t = e.closest("[title]");
          if (!t) for (let x = e; x && x !== document.body; x = x.parentElement) if (x.namespaceURI === "http://www.w3.org/2000/svg" && [...x.children].some(c => c.tagName === "title")) { t = x; break; }
          if (t) out.push(`'${e.textContent.trim().slice(0, 30)}' [${e.tagName.toLowerCase()}.${String(e.getAttribute("class") || "").trim().split(/\s+/).join(".")}${t === e ? "" : " in a titled " + t.tagName.toLowerCase()}]`); });
        return { n: els.length, out: [...new Set(out)] }; }, inPanel);
      if (t.out.length) bad(`${name}: ${t.out.length} of ${t.n} words with our tip also have a title: ${t.out.slice(0, 5).join("; ")}`);
    }
    if (isPhone(s)) return;
    // hovering: one tip, and nothing under the pointer with a title (the live bug: the shield icon's "insurer" in an answered option)
    const hov = async (sel, where) => { const at = await p.evaluate(sel => { const a = document.querySelector(sel); if (!a) return null; a.scrollIntoView({ block: "center", behavior: "instant" });
        const r = a.getClientRects()[0]; return { x: r.left + Math.min(r.width / 2, 10), y: r.top + r.height / 2 }; }, sel);   // its first line: the middle of a link that wraps is beside its words
      if (!at) return bad(`${where}: no word to hover (${sel})`);
      await p.mouse.move(1, 1); await W(150); await p.mouse.move(at.x, at.y, { steps: 3 }); await W(400);
      const r = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y), vis = el => !el.hidden && getComputedStyle(el).display !== "none" && el.getBoundingClientRect().height > 0;
        return { tips: [...document.querySelectorAll(".abtip,#lwpop,#pwpop,.citepop")].filter(vis).map(t => t.textContent.slice(0, 40)), title: e && e.closest("[title]") ? e.closest("[title]").getAttribute("title").slice(0, 40) : "" }; }, [at.x, at.y]);
      if (r.tips.length !== 1 || r.title) bad(`${where}: hovering shows ${r.tips.length} tips of ours ${JSON.stringify(r.tips)}${r.title ? " and the browser's title '" + r.title + "'" : ""}`); };
    await p.evaluate(() => { location.hash = "#practice"; }); await W(500);
    // an answered question with a body name (its icon and hook) in an option and a cite in the explanation, like the live bug's
    const found = await p.evaluate(async () => { const W = ms => new Promise(r => setTimeout(r, ms));
      for (const q of Q.filter(q => /\binsurers?\b/i.test(q.o.join(" "))).slice(0, 40)) { topic = "all"; deck = [q]; i = 0; right = 0; answered = false; render();
        document.querySelectorAll("#quiz .opts .opt")[q.a].click(); await W(500);
        if (document.querySelector("#quiz .opts abbr[data-hook]") && document.querySelector("#quiz .explain a.cite")) return q.id; } return null; });
    if (!found) bad("no answered question with a body name in an option and a cite in the explanation");
    await hov("#quiz .opts abbr[data-hook]", "an answered option's body name");
    await hov("#quiz .explain abbr.ab", "an explanation's word");
    await p.evaluate(() => { SOURCE.law("reg991", "14"); }); await W(1200);
    await hov("#side .sidebody abbr.gl", "a word in the panel");
    await p.evaluate(() => { SIDE.close(); }); await W(300);
    await hov("#quiz .explain a.cite", "a cite in the explanation");
    await p.evaluate(() => XPL.openExplainer("oap-map")); await W(1200);
    await p.evaluate(() => { const b = document.querySelector('#xplList [data-xid="oap-map"] .omj'); if (b && b.getAttribute("aria-pressed") !== "true") b.click(); }); await W(500);
    await hov('#xplList [data-xid="oap-map"] .ompanel li[data-pw]', "an OAP 1 map line");
    await p.evaluate(() => LAWS.open("oap")); await W(1800);
    await hov("#v-laws .lwterm[data-tip]", "a law page's term");
  },

  // task 520: nine words a first-time reader didn't know. Each opens its meaning inside its sentence; "real estate" is not a person's estate
  "Dotted words: nine words a first-time reader didn't know open their meaning in the sentence (task 520)": async (p, s, bad) => {
    await go(p, "#practice"); await W(500);
    const r = await p.evaluate(async () => { const out = [], T = [["Wait until probate is granted.", "probate", /^Court step confirming who handles an estate/], ["She handles the estate after the death.", "estate", /^Property and debts/], ["The landlord is an additional insured.", "additional insured", /the policy also covers/],
        ["The notice goes by registered mail.", "registered mail", /proof of sending and delivery/], ["The notice goes by prepaid courier.", "prepaid courier", /paid in advance by the sender/], ["The client sends the proof of loss.", "proof of loss", /^Formal statement about the loss/], ["Two proofs of loss were sent.", "proofs of loss", /^Formal statement about the loss/],
        ["A snowbird leaves in November.", "snowbird", /spends winters somewhere warm/], ["The car was hit by hail, one of the specified perils.", "specified perils", /only for the causes on its list.*OAP 1, 7\.1\.2/], ["The house is vacant now.", "vacant", /Wordings differ: one insurer's wording/], ["He is a real estate agent.", "estate", null]];
      const box = document.createElement("div"); document.querySelector("#v-practice").appendChild(box); T.forEach(([t]) => { const q = document.createElement("p"); q.textContent = t; box.appendChild(q); }); await new Promise(ok => setTimeout(ok, 700));
      [...box.children].forEach((q, i) => { const [t, w, re] = T[i], a = [...q.querySelectorAll("abbr.ab")].find(x => x.textContent.toLowerCase() === w), mean = a ? a.dataset.mean || a.title || "" : "";
        if (q.textContent !== t) out.push(`"${t}" changed to "${q.textContent}"`); if (re ? !a || !re.test(mean) : a) out.push(`"${w}" in "${t}": ${a ? "opens '" + mean.slice(0, 70) + "'" : "not underlined"}`); });
      box.remove(); return out; });
    r.forEach(bad);
  },

  // task 380: the Term tab follows a selected word, and never leaves the last card up. A hard word the glossary doesn't have (hard.js: divulge)
  // shows its plain meaning; a word with no meaning at all says so. The live bug: "divulge" selected in the answer to a question on code rule 5
  // left "Complaints Committee" on the tab.
  "Term tab: a hard word or a word with no entry never leaves an old card (task 380)": async (p, s, bad) => {
    await go(p, "#practice");
    await p.evaluate(() => { const q = Q.find(q => /\bdivulge\b/.test(q.e)); topic = "all"; deck = [q]; i = 0; right = 0; answered = false; render(); document.querySelectorAll("#quiz .opts .opt")[q.a].click(); });
    await W(900);
    // select a word in the explanation, as a long press or a double-click does; on a phone the panel covers the page, so it opens after
    const pick = async word => {
      await p.evaluate(() => { SIDE.term("Complaints Committee", ""); }); await W(400);
      if (isPhone(s)) { await p.evaluate(() => SIDE.close()); await W(300); }
      const ok = await p.evaluate(word => { const ex = document.querySelector("#quiz .explain"), w = document.createTreeWalker(ex, NodeFilter.SHOW_TEXT); let n;
        while ((n = w.nextNode())) { const k = n.nodeValue.search(new RegExp("\\b" + word + "\\b")); if (k >= 0) { const r = document.createRange(); r.setStart(n, k); r.setEnd(n, k + word.length);
          const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); return true; } } return false; }, word);
      if (!ok) { bad(`no '${word}' in the explanation`); return null; }
      await W(500); if (isPhone(s)) { await p.evaluate(() => SIDE.open("term")); await W(500); }
      return p.evaluate(() => ({ head: document.getElementById("sideT").textContent, body: document.querySelector("#side .sidebody").textContent.replace(/\s+/g, " ").trim() })); };
    const d = await pick("divulge");
    if (d && (d.head !== "divulge" || !/reveal/i.test(d.body) || /Complaints Committee/.test(d.body))) bad(`selecting 'divulge': ${JSON.stringify(d).slice(0, 200)}`);
    const n = await pick("authorizes");
    if (n && (/No meaning saved/.test(n.body) || /^authoriz/i.test(n.head) && n.body.length < 20)) bad(`selecting a word with no entry: ${JSON.stringify(n).slice(0, 200)}`);   // since task 407 (HQ): a form's meaning, or the panel stays as it was, under the old term's own name
    await p.evaluate(() => { getSelection().removeAllRanges(); SIDE.close(); }); await W(300);
    // the hard word is underlined in the explanation, and a tap on it opens its plain meaning
    const at = await p.evaluate(() => { const a = [...document.querySelectorAll("#quiz .explain abbr.gl")].find(a => /^divulge$/i.test(a.textContent)); if (!a) return null;
      a.scrollIntoView({ block: "center" }); const r = a.getBoundingClientRect(); return { x: r.left + Math.min(r.width / 2, 10), y: r.top + r.height / 2, mean: a.dataset.mean }; });
    if (!at) return bad("'divulge' is not underlined in the explanation");
    await W(300); if (isPhone(s)) await p.touchscreen.tap(at.x, at.y); else await p.mouse.click(at.x, at.y); await W(700);
    const t = await p.evaluate(() => ({ head: (document.getElementById("sideT") || {}).textContent, body: (document.querySelector("#side .sidebody") || {}).textContent || "" }));
    if (t.head !== "divulge" || !t.body.includes(at.mean.replace(/\.$/, ""))) bad(`tapping 'divulge': ${JSON.stringify(t).slice(0, 200)}`);
    // every hard word's meaning: 3 to 8 words, none of the banned ones, never a second card for a glossary word
    const h = await p.evaluate(() => { const out = []; HARDWORDS.list().forEach(([w, m]) => { if (typeof m !== "string") return; const n = m.split(/\s+/).length;
        if (n < 3 || n > 8) out.push(`${w}: ${n} words`); if (/\bshare|\bproportion|computer voice|printable/i.test(m)) out.push(`${w}: a banned word`);
        const g = GLOSSARY.find(w); if (g && GLOSSARY.norm(g.name).replace(/s$/, "") === GLOSSARY.norm(w).replace(/s$/, "")) out.push(`${w}: the glossary has it (${g.name})`); });
      return { n: HARDWORDS.list().length, out }; });
    if (h.n < 40) bad(`only ${h.n} hard words`);
    h.out.forEach(x => bad("hard word " + x));
  },

  // task 385: a learner read the Collision or Upset card and asked what "upset" is. The card and the coverage tip say it first; the word alone
  // is a hard word; every line of a Practice question that names it (not the answer buttons, which hold no underlines) opens that meaning;
  // and a person who is upset is never given a car's meaning.
  "Upset: the Collision or Upset card says what upset is, and the word opens it everywhere (task 385)": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(async () => { const W = ms => new Promise(ok => setTimeout(ok, ms)), out = { miss: [], seen: 0 };
      const g = GLOSSARY.find("Collision or Upset"); out.card = g && g.meaning; out.hard = (HARDWORDS.find("upset") || {}).meaning;
      for (const q of Q.filter(q => /upset/i.test(q.q + q.o.join(" ") + (q.e || "")))) {
        topic = "all"; deck = [q]; i = 0; right = 0; answered = false; render(); await W(200);
        document.querySelectorAll("#quiz .opts .opt")[q.a].click(); await W(500); out.seen++;
        const w = document.createTreeWalker(document.getElementById("quiz"), NodeFilter.SHOW_TEXT); let n;
        while ((n = w.nextNode())) { if (!/upset/i.test(n.nodeValue)) continue; const el = n.parentElement;
          if (el.closest("abbr,svg,button,a,summary")) continue;
          const blk = el.closest(".qtext,li,p") || el.parentElement;
          if (![...blk.querySelectorAll("abbr.ab")].some(a => /tips or rolls over/.test(a.dataset.mean || ""))) out.miss.push(q.id + ": " + n.nodeValue.trim().slice(0, 50)); } }
      const d = document.createElement("p"); d.textContent = "Medical payments don't pay for a lawsuit because she was upset by the event.";
      document.getElementById("quiz").appendChild(d); GLOSSLINK.run(d); await W(200);
      out.person = [...d.querySelectorAll("abbr")].filter(a => /upset/i.test(a.textContent)).length; d.remove();
      return out; });
    if (!/^Upset means your car tips or rolls over/.test(r.card || "")) bad(`the Collision or Upset card doesn't start with what upset is: ${String(r.card).slice(0, 80)}`);
    if (!/tips or rolls over/.test(r.hard || "")) bad(`"upset" is not a hard word: ${r.hard}`);
    if (r.seen < 8) bad(`only ${r.seen} questions name upset`);
    if (r.miss.length) bad(`${r.miss.length} lines name upset with no underline that opens its meaning: ` + r.miss.slice(0, 6).join("; "));
    if (r.person) bad("a person who is upset got the car meaning");
    // the coverage tip on the page says it too
    const tip = await p.evaluate(() => { const a = [...document.querySelectorAll("abbr.cv")].find(a => /Collision/.test(a.textContent)); return a ? a.dataset.mean : null; });
    if (tip && !/^Upset means your car tips or rolls over/.test(tip)) bad(`the Collision or Upset tip: ${tip.slice(0, 80)}`);
  },

  // task 385b: when the reading clock reaches 0, the top › arrow (beside the counter and the clock) pulses with the bottom Next, the same
  // animation and timing; reduced motion gives both a still ring. Pressing either one moves on, and neither still pulses.
  "Practice: the top › arrow pulses with Next when the reading clock ends (task 385b)": async (p, s, bad) => {
    let now = Date.parse("2026-12-19T15:00:00Z");
    await p.clock.setFixedTime(new Date(now));
    const clk = async sec => { now += sec * 1000; await p.clock.setFixedTime(new Date(now)); await W(400); };
    await go(p, "#practice");
    await p.evaluate(() => { deck = Q.filter(q => !ftMath(q)).slice(0, 4); i = 0; right = 0; render(); }); await W(400);
    // the arrow sits at the top of the question; on a phone the page has scrolled down to the answer, so look at it where it is
    const st = () => p.evaluate(() => { const q = $("#qNext"), n = $("#next"), a = getComputedStyle(q), b = n ? getComputedStyle(n) : null, y = scrollY; q.scrollIntoView({ block: "center", behavior: "instant" }); const r = q.getBoundingClientRect(), top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); scrollTo({ top: y, behavior: "instant" });
      return { top: q.classList.contains("nudge"), bot: !!n && n.classList.contains("nudge"), anim: [a.animationName, b && b.animationName], dur: [a.animationDuration, b && b.animationDuration],
        ring: [a.boxShadow, b && b.boxShadow], i, on: r.width > 0 && r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && !q.closest("[hidden]") && !!top && q.contains(top) }; });
    const toEnd = async () => { const a = await p.evaluate(() => deck[i].a); await tap(p, s, `#quiz .opt[data-oi="${a}"]`); await W(300);
      let r = await st(); if (r.top || r.bot) bad("a pulse before the reading clock ends: " + JSON.stringify(r));
      await clk((await p.evaluate(() => fx.len)) * 60 + 1); return st(); };
    for (const how of ["the top arrow", "Next"]) {
      let r = await toEnd();
      if (!r.top || !r.bot) bad(`at 0:00 (then pressing ${how}): top arrow pulses ${r.top}, Next pulses ${r.bot}`);
      if (r.anim[0] === "none" || r.anim[0] !== r.anim[1] || r.dur[0] !== r.dur[1]) bad("the top arrow and Next don't pulse alike: " + JSON.stringify({ anim: r.anim, dur: r.dur }));
      if (!r.on) bad("the pulsing top arrow is off screen or hidden");
      if (how === "Next") {
        await p.emulateMedia({ reducedMotion: "reduce" }); await W(200); const c = await st();
        if (c.anim.join() !== "none,none" || !/2px/.test(c.ring[0]) || c.ring[0] !== c.ring[1]) bad("reduced motion: expected no pulse and the same still ring on both: " + JSON.stringify(c));
        await p.emulateMedia({ reducedMotion: "no-preference" }); }
      const at = r.i;
      await tap(p, s, how === "Next" ? "#next" : "#qNext"); await W(500);
      r = await st();
      if (r.i !== at + 1) bad(`pressing ${how} did not move on`);
      if (r.top || r.bot) bad(`after pressing ${how} something still pulses: top ${r.top}, Next ${r.bot}`); }
  },

  // task 385d: a learner saw "Car A rear-ends Car B: Car A 100%" over a picture saying "B hits A from behind: B 100%". The site follows the
  // law's own letters (Reg. 668: "B" hits "A" from behind). For every fault-rule question with car letters that shows a picture (its own
  // crash sketch, or the "at a glance" figure's case for the section it cites), the car at fault in the key or explanation is the car at
  // fault in the picture.
  "Fault pictures: the car at fault in the picture is the car at fault in the question (task 385d)": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(() => {
      const fig = [...document.querySelectorAll("#v-course .faults figcaption")].map(c => ({ sec: ((c.textContent.match(/s\. (\d+ \(\d+\))\)/) || [])[1]), at: ((c.innerHTML.match(/<b>([AB]) 100%<\/b>/) || [])[1]) }));
      const keyAt = q => { const a = q.o[q.a];
        let m = a.match(/\b(?:[Cc]ar )?([AB])(?:'s driver)?(?: is)?,? 100%/); if (m) return m[1];
        m = (q.e || "").match(/\((?:Car |car )?([AB])\) is 100%|\b(?:Car |car )([AB])(?:'s driver)? is 100(?:%| per cent) at fault/); return m ? m[1] || m[2] : null; };
      const out = { checked: 0, miss: [], fig };
      for (const q of Q.concat(MQ)) {
        if (!/\b668\b|Fault Determination/i.test((q.s || "") + " " + (q.e || "") + " " + q.q) || !/\b(?:[Cc]ar )[AB]\b/.test(q.q)) continue;
        const k = keyAt(q); if (!k) continue;
        let pic = null, what = "";
        const d = PICS.parse(q);
        if (d && d.sk && d.sk.f) { const at = Object.keys(d.sk.f).filter(x => d.sk.f[x] === 100); if (at.length === 1) { pic = at[0]; what = "sketch s. " + d.sk.s; } }
        else { const rr = ruleFor(q); if (rr && /at a glance/i.test(rr[1])) { const sec = ((q.e || "").match(/s\. (\d+ \(\d+\))/) || [])[1], c = fig.find(f => f.sec === sec); if (c && c.at) { pic = c.at; what = "figure s. " + sec; } } }
        if (!pic) continue;
        out.checked++; if (pic !== k) out.miss.push(`${q.id} (${what}): question ${k} at fault, picture ${pic}: ${q.q.slice(0, 50)}`); }
      return out; });
    console.log(`      fault-rule questions with a picture checked: ${r.checked}`);
    if (r.fig.length < 4 || r.fig.some(f => !f.sec || !f.at)) bad("the at-a-glance figure's cases can't be read: " + JSON.stringify(r.fig));
    if (r.checked < 8) bad(`only ${r.checked} fault-rule questions with a picture were checked`);
    if (r.miss.length) bad(`${r.miss.length} pictures put the fault on the other car: ` + r.miss.slice(0, 6).join("; "));
    // the figure's cars say their role, so it reads without the letters
    const roles = await p.evaluate(() => [...document.querySelectorAll("#v-course .faults figure")].map(f => [...f.querySelectorAll(".crole")].map(t => t.textContent).join(" / ")));
    if (roles.length < 4 || roles.some(x => !/^B, .+ \/ A, .+$/.test(x))) bad("the at-a-glance cars lack their role words: " + JSON.stringify(roles));
  },

  // task 385f: a learner saw "catastrophic impairment" underlined in a picture, but "impairment" plain in the question, and selecting it
  // said "No meaning saved yet". A word with a meaning anywhere opens it everywhere, in every form (plural, capital, alone): every glossary or
  // hard word in a question, its options, its explanation and its picture is underlined, or a selection of it opens that same meaning.
  "Dotted words: a word with a meaning opens it everywhere, in every form (task 385f)": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(async ph => { const W = ms => new Promise(ok => setTimeout(ok, ms)), out = { n: 0, words: 0, under: 0, miss: [], diff: [] };
      const look = (w, ctx) => SIDE.lookup ? SIDE.lookup(w, ctx) : null, rx = GLOSSLINK.rx ? GLOSSLINK.rx() : null; if (!rx) return { none: 1 };
      const BLK = el => el.closest(".sp,.explain,.qtext,.opt,.mbody,.legend,.wn") || el.closest("p,li,td,th,dd,figcaption,div");
      const qs = Q.filter((q, k) => !ph || k % 6 === 0);
      for (const q of qs) { topic = "all"; deck = [q]; i = 0; right = 0; answered = false; render(); await W(60);
        const o = document.querySelectorAll("#quiz .opts .opt")[q.a]; if (!o) continue; o.click(); await W(250); out.n++;
        const w = document.createTreeWalker(document.getElementById("quiz"), NodeFilter.SHOW_TEXT); let t;
        while ((t = w.nextNode())) { const el = t.parentElement; if (!el || el.closest("script,style,svg,.k,.sr,.abx,.abtip,.yours,.fread,.qctr")) continue;
          const ab = el.closest("abbr.ab"); if (ab) { out.under++; continue; }
          const bt = (BLK(el) || el).textContent; rx.lastIndex = 0; let m;
          while ((m = rx.exec(t.nodeValue))) { if (!GLOSSLINK.gateOk(m[1], bt)) continue; out.words++;
            const e = look(m[0], bt); if (!e) out.miss.push(`${q.id}: "${m[0]}"`); } } }
      // an underlined word and the same word selected open the same meaning (first 40 kinds)
      const seen = new Set(); for (const a of document.querySelectorAll("abbr.ab.gl")) { const k = a.textContent.toLowerCase(); if (seen.has(k) || seen.size > 40) continue; seen.add(k);
        const e = look(a.textContent, (BLK(a) || a).textContent); if (!e || e.meaning !== a.dataset.mean) out.diff.push(`"${a.textContent}"`); }
      return out; }, isPhone(s));
    if (r.none) return bad("no shared lookup (SIDE.lookup, GLOSSLINK.rx)");
    console.log(`      ${r.n} questions: ${r.under} underlined words, ${r.words} plain words with a meaning`);
    if (r.n < (isPhone(s) ? 60 : 400)) bad(`only ${r.n} questions were checked`);
    if (r.miss.length) bad(`${r.miss.length} words with a meaning open nothing when selected: ` + r.miss.slice(0, 8).join("; "));
    if (r.diff.length) bad(`underlined and selected give a different meaning: ` + r.diff.slice(0, 8).join("; "));
    // the learner's case, by a real selection: "impairment" in the stem, and "impairments" in an option, open impairment's meaning
    const sel = async (word, where) => { await p.evaluate(() => { SIDE.term("Complaints Committee", ""); }); await W(300); if (isPhone(s)) { await p.evaluate(() => SIDE.close()); await W(250); }
      const ok = await p.evaluate(([word, where]) => { const box = document.querySelector(where), w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT); let n;
        while ((n = w.nextNode())) { const k = n.nodeValue.search(new RegExp("\\b" + word + "\\b")); if (k >= 0) { const r = document.createRange(); r.setStart(n, k); r.setEnd(n, k + word.length); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; } } return false; }, [word, where]);
      if (!ok) { bad(`no "${word}" in ${where}`); return null; }
      await W(450); if (isPhone(s)) { await p.evaluate(() => SIDE.open("term")); await W(450); }
      const v = await p.evaluate(() => document.querySelector("#side .sidebody").textContent.replace(/\s+/g, " ").trim()); await p.evaluate(() => { getSelection().removeAllRanges(); SIDE.close(); }); await W(200); return v; };
    await p.evaluate(() => { const q = Q.find(q => /catastrophic-only caregiver coverage and renews in September 2026/.test(q.q)); topic = "all"; deck = [q]; i = 0; right = 0; answered = false; render(); document.querySelectorAll("#quiz .opts .opt")[q.a].click(); });
    await W(700);
    for (const [w, where] of [["impairment", "#quiz .qtext"], ["impairments", "#quiz .opts"]]) { const v = await sel(w, where);
      if (v != null && (!/loss or problem in body or mind/i.test(v) || /No meaning saved yet|Complaints Committee/.test(v))) bad(`selecting "${w}" (${where}): ${v.slice(0, 120)}`); }
  },

  // task 385h: under a $1,000,000 question a learner got "Deadlines and numbers", ten tiles with the matching one not lit. Every question
  // with a picture: the picture holds what the question tests. A course overview of tiles lights the tile(s) with the cited section or the
  // right answer's number, under a "This question" label, and dims the rest (or is not shown); a one-figure picture with a number in the
  // right answer shows that number; the question's own drawn picture (made from its numbers) is checked the same way.
  "Pictures: every picture under a question shows what it tests (task 385h)": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(() => { const norm = t => String(t || "").replace(/\s+/g, " ").replace(/\$(\d+(?:\.\d+)?)M\b/g, (m, n) => "$" + (+n * 1e6).toLocaleString("en-US")).replace(/\$(\d+)K\b/g, (m, n) => "$" + (+n * 1e3).toLocaleString("en-US"));
      const out = { pics: 0, course: 0, tiled: 0, own: 0, miss: [] };
      // the tested number: one in the right answer that the stem doesn't give; none for a computed answer (a bare number from the stem's
      // own numbers: a picture of the method can't hold its result, so its topic is the stem's); an OPCF number in the answer is tested too
      const NUM = /\$[\d,]+(?:\.\d+)?|\b\d+ (?:days?|hours?|weeks?)\b|\b\d+%/g;
      // a NOT / EXCEPT question tests that its answer is the odd one out: the picture names one of its words ("jailing": "no jail"), or
      // the picture is the stem's own topic (its title's long words are in the stem: "business interruption")
      const STOP = /^(that|this|with|from|have|they|their|them|than|then|when|which|while|what|only|also|into|because|would|could|should|does|were|been|being|other|some|more|most|under|after|before|about|over|for|the|and|not|any|its|his|her|own|one)$/;
      for (const q of Q.concat(MQ)) { const a = norm(q.o[q.a]), st = norm(q.q), stn = (st.match(/\d[\d,]*/g) || []).length;
        const computed = /^\s*(?:\$[\d,]+(?:\.\d+)?|\d+(?: days?)?|\d+%)\s*$/.test(a) && stn >= 2;
        const odd = /\b(NOT|EXCEPT)\b/.test(q.q) ? [...new Set((a.toLowerCase().match(/[a-z]{4,}/g) || []).filter(w => !STOP.test(w)).map(w => "~" + w.slice(0, 4)))] : [];
        const topic = el => { const t = el.querySelector && el.querySelector(".figt"); const ws = t ? (t.textContent.toLowerCase().match(/[a-z]{5,}/g) || []) : []; return odd.length && ws.filter(w => st.toLowerCase().includes(w)).length >= 2; };
        const nums = computed ? [] : odd.length ? odd : [...a.matchAll(NUM)].map(m => m[0].replace(/s\b/, "")).concat([...a.matchAll(/\b\d{2,3}\b(?!,)/g)].map(m => m[0])).filter(n => !st.replace(/s\b/g, "").includes(n)).concat([...a.matchAll(/\bOPCF (\d{1,2}[A-Z]?)\b/g)].map(m => m[1]));
        const txt = el => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), a = []; let n; while ((n = w.nextNode())) a.push(n.nodeValue); return a.join(" "); };
        const has = (el, want) => { const t = norm(txt(el)).replace(/s\b/g, ""), tl = t.toLowerCase(); return want.some(n => n[0] === "~" ? new RegExp("\\b" + n.slice(1)).test(tl) : t.includes(n)); };
        const host = document.createElement("div"); addFigLink(host, q, true); const cf = host.querySelector(".qfig");
        if (cf) { out.pics++; out.course++; const tiles = cf.querySelectorAll(".qhit, .qdim");
          if (tiles.length) { out.tiled++; const lit = [...cf.querySelectorAll(".qhit")]; if (!lit.length) out.miss.push(`${q.id}: no tile lit`);
            else if (nums.length && !lit.some(t => has(t, nums)) && !/s\. \d|\d\.\d\.\d/.test(q.e || "")) out.miss.push(`${q.id}: the lit tile lacks ${nums[0]}`); }
          else if (nums.length && !has(cf, nums) && !topic(cf)) out.miss.push(`${q.id} (${cf.querySelector(".figt").textContent}): no ${nums[0]} in it`); }
        let own = null; try { own = PICS.figure(q); } catch (e) {}
        if (own) { out.pics++; out.own++; if (nums.length && !has(own, nums)) out.miss.push(`${q.id} (own ${own.dataset.kind || "picture"}): no ${nums[0]} in it`); } }
      return out; });
    console.log(`      pictures: ${r.pics} (course ${r.course}, of them tiled ${r.tiled}; drawn for the question ${r.own})`);
    if (r.pics < 100) bad(`only ${r.pics} pictures were checked`);
    if (r.miss.length) bad(`${r.miss.length} pictures don't show what the question tests: ` + r.miss.slice(0, 10).join("; "));
    // the learner's question: the $65K / $1M tile is lit with "This question", the other tiles dimmed
    const one = await p.evaluate(() => { const q = Q.concat(MQ).find(q => /^For a catastrophic impairment, what is the standard combined limit/.test(q.q)); if (!q) return null;
      const h = document.createElement("div"); addFigLink(h, q, true); const lit = [...h.querySelectorAll(".qhit")].map(t => t.textContent.replace(/\s+/g, " ").trim()); return { lit, dim: h.querySelectorAll(".qdim").length, fig: !!h.querySelector(".qfig"), all: (h.querySelector(".mgrid") || h).textContent.replace(/\s+/g, " ") }; });
    // task 385i: it is the 2 x 2 of limits, standard and optional (SABS s. 18 (3), s. 28 (1)), with only the catastrophic standard cell lit
    if (!one || !one.fig || one.lit.length !== 1 || !/^This question\s*\$1,000,000\s*\(s\. 18 \(3\) \(b\)\)/.test(one.lit[0]) || one.dim !== 3
      || !["$65,000", "$130,000", "$2,000,000", "no time limit", "s. 28 (1)"].every(x => one.all.includes(x))) bad("the $1,000,000 question's picture: " + JSON.stringify(one));
  },

  // task 390: a learner asked of "A client drives a friend's car occasionally": does my own Collision cover it, and who pays for the
  // friend's car? The Correct box and the picture each say both: no Loss or Damage goes with you (OAP 1, 2.2.3), and the friend's own DC-PD
  // pays the part the driver didn't cause, for a crash in Ontario with another insured car (6.1, 6.2).
  "Friend's car: the answer says there is no Collision from your policy, and who pays for the friend's car (task 390)": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(async () => { const q = Q.find(q => /drives a friend's car occasionally/.test(q.q)); if (!q) return null; topic = "all"; deck = [q]; i = 0; right = 0; answered = false; render();
      document.querySelectorAll("#quiz .opts .opt")[q.a].click(); await new Promise(ok => setTimeout(ok, 900)); const t = el => el ? el.textContent.replace(/\s+/g, " ") : "";
      return { e: t(document.querySelector("#quiz .explain")), fig: t(document.querySelector("#quiz .whyfig")), sp: t(document.querySelector("#quiz .sp")), sw: document.documentElement.scrollWidth, iw: innerWidth }; });
    if (!r) return bad("no friend's-car question");
    for (const [where, t] of [["Correct box", r.e], ["picture", r.fig]]) {
      if (!/No Collision|✗ Collision/.test(t) || !/not on the 2\.2\.3 list/.test(t)) bad(`${where}: no line saying your own policy has no Collision for the friend's car`);
      if (!/(friend claims under (the friend's|their) own DC-PD for|friend's own DC-PD pays) the part the driver didn't cause/.test(t) || !/in Ontario with another insured car/.test(t) || !/6\.1, 6\.2/.test(t)) bad(`${where}: no line saying who pays for the friend's car`); }
    // the step picture "Your policy in a friend's car" (task 374b) says both too
    if (!/No Collision/.test(r.sp) || !/friend's own DC-PD pays the part the driver didn't cause, in Ontario with another insured car/.test(r.sp)) bad("step picture: no Collision line or no line on who pays for the friend's car: " + r.sp.slice(0, 200));
    if (r.sw > r.iw + 1) bad(`sideways scroll ${r.sw}/${r.iw}`);
  },

  // task 391: a learner pointed at Surety, then at Obligee, and read the same line twice; the ring crossed the box's second line, only the word
  // reacted, the browser's grey tooltip lay over the picture, and the glowing word was hard to read in dark mode. In every "Where this fits"
  // picture: boxes with different names never show the same meaning; the ring never touches a text line; no svg <title> and no title attribute;
  // the whole box reacts (its words, its edge); its words keep 4.5:1 contrast, at rest, glowing and picked, light and dark.
  "Where this fits pictures: each box its own meaning, a ring clear of the words, no browser tooltip (task 391)": async (p, s, bad) => {
    await go(p, "#practice");
    for (const scheme of ["light", "dark"]) { await p.emulateMedia({ colorScheme: scheme }); await W(250);
      const r = await p.evaluate(async () => { const out = { pics: 0, boxes: 0, bad: [] }, seen = new Set(), wait = () => new Promise(ok => setTimeout(ok, 260));
        const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
        const over = (cols) => { cv.globalAlpha = 1; cv.clearRect(0, 0, 1, 1); cols.forEach(c => { cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); }); return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3); };
        const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
        const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
        const bgs = e => { const a = []; for (let x = e; x; x = x.parentElement) { const c = getComputedStyle(x); if (x.matches("g[data-box]")) a.unshift(getComputedStyle(x.querySelector("rect")).fill); else if (!(x instanceof SVGElement)) a.unshift(c.backgroundColor); } return a; };
        for (const q of Q.concat(MQ)) { if (!ruleFor(q)) continue;
          const host = document.createElement("div"); host.className = "qcard"; host.style.cssText = "position:relative;z-index:9999"; document.querySelector("#quiz").appendChild(host); figSeen.clear(); addFigLink(host, q, false);
          const f = host.querySelector(".qfig"), t = f && f.querySelector(".figt").textContent.trim(); if (!f || seen.has(t)) { host.remove(); continue; } seen.add(t); out.pics++;
          const say = m => out.bad.push(`${t}: ${m}`), tt = [...f.querySelectorAll("svg title,[title]")]; if (tt.length || f.closest("[title]")) say("a browser tooltip: " + (tt[0] || f).outerHTML.slice(0, 60));
          f.querySelectorAll("svg:not([aria-hidden=true])").forEach(v => { if (!v.getAttribute("aria-label")) say("a picture with no name for a screen reader"); if (v.querySelector(".fmk") && v.getAttribute("role") !== "group") say("buttons inside role=img"); });
          const ps = [...f.querySelectorAll(".fmk")], nm = x => x.dataset.box || (x.querySelector("b") || x).textContent.replace(/[\s\u00ad]+/g, m => m.includes(" ") ? " " : "").trim(), by = new Map(); out.boxes += ps.length;
          const lines = () => { const w = document.createTreeWalker(f, NodeFilter.SHOW_TEXT), a = []; let n; while ((n = w.nextNode())) { if (!n.nodeValue.trim() || n.parentElement.closest(".figdef,.fighint,desc,style")) continue;
              const g = document.createRange(); g.selectNodeContents(n); [...g.getClientRects()].forEach(b => { if (b.width > 1) { const h = Math.max(0, (b.height - 1.05 * parseFloat(getComputedStyle(n.parentElement).fontSize) * (n.parentElement instanceof SVGElement ? f.querySelector("svg").getBoundingClientRect().width / 400 : 1)) / 2); a.push({ t: n.nodeValue.trim(), l: b.left, r: b.right, top: b.top + h, b: b.bottom - h }); } }); } return a; };
          const words = (x, state) => { const w = document.createTreeWalker(x, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { if (!n.nodeValue.trim()) continue; const e = n.parentElement, c = getComputedStyle(e), k = ratio(over([...bgs(e), e instanceof SVGElement ? c.fill : c.color]), over(bgs(e)));
              if (k < 4.5 && !(e instanceof SVGElement && e.previousElementSibling && e.previousElementSibling.matches(".period"))) say(`"${n.nodeValue.trim().slice(0, 24)}" ${state}: contrast ${k.toFixed(1)}`); } };
          ps.forEach(x => words(x, x.classList.contains("fon") ? "glowing" : "at rest"));
          for (const x of ps) { x.scrollIntoView({ block: "center", behavior: "instant" });
            const svg = x.matches("g"), box = svg ? x.querySelector("rect") : x, b = box.getBoundingClientRect();
            // the whole box is the target: its middle, just inside each edge, and each of its text lines
            const pts = [[b.left + b.width / 2, b.top + 4], [b.left + 5, b.top + b.height / 2], [b.right - 5, b.top + b.height / 2], [b.left + b.width / 2, b.bottom - 4]].concat([...x.querySelectorAll("text")].map(e => { const c = e.getBoundingClientRect(); return [c.left + c.width / 2, c.top + c.height / 2]; }));
            const miss = pts.filter(([l, y]) => { const e = document.elementFromPoint(l, y), k = e && e.closest(".fmk"); return k !== x && !(k && svg && k.matches("g")); }); if (miss.length) say(`${nm(x)}: ${miss.length} of ${pts.length} points on the box do not react`);
            x.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true })); await wait();
            const def = f.querySelector(".figdef").textContent, n = nm(x); for (const [m, d] of by) if (m !== n && d.replace(/^[^:]*: /, "") === def.replace(/^[^:]*: /, "")) say(`${m} and ${n} show the same meaning`); by.set(n, def); if (!def) say(n + " shows no meaning");
            const cs = getComputedStyle(box), wd = parseFloat(svg ? cs.strokeWidth : cs.outlineWidth), off = svg ? -wd / 2 : parseFloat(cs.outlineOffset); if (!(wd >= 3)) say(n + ": no ring when picked");
            const z = box.getBoundingClientRect(), geo = svg && cs.vectorEffect === "non-scaling-stroke" ? 0 : 0, I = { l: z.left - off - geo, r: z.right + off, top: z.top - off, b: z.bottom + off }, O = { l: I.l - wd, r: I.r + wd, top: I.top - wd, b: I.b + wd };
            lines().forEach(L => { const hit = L.l < O.r - .5 && L.r > O.l + .5 && L.top < O.b - .5 && L.b > O.top + .5, inside = L.l >= I.l - .5 && L.r <= I.r + .5 && L.top >= I.top - .5 && L.b <= I.b + .5; if (hit && !inside) say(`the ring on ${n} touches "${L.t.slice(0, 24)}"`); });
            words(x, "picked"); x.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true })); }
          if (document.documentElement.scrollWidth > innerWidth + 1) say("sideways scroll"); host.remove(); }
        return out; });
      [...new Set(r.bad)].slice(0, 12).forEach(m => bad(`${scheme}: ${m}`)); if (r.pics < 18 || r.boxes < 60) bad(`${scheme}: only ${r.pics} pictures and ${r.boxes} boxes checked`);
      console.log(`      ${scheme}: ${r.pics} pictures, ${r.boxes} boxes, ${new Set(r.bad).size} faults`); }
    await p.emulateMedia({ colorScheme: null });
    // the learner's own steps on the surety picture, with a real mouse, finger and keyboard; and the glow: on the box the question asks about, on none when it names them all
    const show = re => p.evaluate(src => { const q = Q.concat(MQ).find(q => new RegExp(src).test(q.q) && ruleFor(q)); if (!q) return false; topic = "all"; deck = [q]; i = 0; right = 0; answered = false; figSeen.clear(); render(); document.querySelectorAll("#quiz .opts .opt")[q.a].click(); return true; }, re);
    const glow = () => p.evaluate(() => [...document.querySelectorAll("#quiz .qfig .fmk.fon")].map(x => x.dataset.box || x.textContent.trim()).join());
    if (!await show("^A surety bond involves three parties")) return bad("no three-parties question"); await W(700);
    const g0 = await glow(); if (g0) bad(`a question that names all three parties glows ${g0}`);
    const WANT = { Principal: /^Principal: Promises to do the work/, Obligee: /^Obligee: Is protected if the work isn't done/, Surety: /^Surety: The bond company\. It guarantees the work/ };
    const def = () => p.evaluate(() => { const d = document.querySelector("#quiz .qfig .figdef"); return d && !d.hidden ? d.textContent : ""; });
    for (const [n, re] of Object.entries(WANT)) { const at = await p.evaluate(n => { const g = document.querySelector(`#quiz .qfig g[data-box="${n}"]`); if (!g) return null; g.scrollIntoView({ block: "center", behavior: "instant" }); const b = g.querySelectorAll("text")[1].getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, n);
      if (!at) { bad("no box " + n); continue; }
      if (isPhone(s)) await p.touchscreen.tap(at.x, at.y); else { await p.mouse.move(2, 2); await p.mouse.move(at.x, at.y, { steps: 3 }); } await W(300);
      const d = await def(); if (!re.test(d)) bad(`${n}, pointed at on its second line, shows "${d.slice(0, 60)}"`); }
    if (!isPhone(s)) { await p.mouse.move(2, 2); await W(150); await p.focus('#quiz .qfig g[data-box="Obligee"]'); await p.keyboard.press("Enter"); await W(200); if (!WANT.Obligee.test(await def())) bad("Enter on Obligee shows no meaning"); await p.keyboard.press("Enter"); await W(150); if (await def()) bad("Enter again does not close it"); }
    for (const [re, want] of [["who is the obligee\\?$", "Obligee"], ["written on an OCCURRENCE form responds when", "Occurrence"], ["^Which of these is a 'peril'", "Peril"], ["^A 'broad form' homeowners policy typically insures", "Broad"]]) { if (!await show(re)) { bad("no question " + re); continue; } await W(500); const g = await glow(); if (!g.startsWith(want)) bad(`"${re}" glows "${g.slice(0, 30)}", not ${want}`); }
  },
  // task 393: a learner saw no icon on "police" and "named insured" beside names that had one, none in the "Why not" lines, and "named insured"
  // underlined in the explanation but plain in the option. After an answer every party with an icon gets it once per line: in each option, in the
  // main explanation and in each "Why not" line (the "Correct answer: ..." line is a line of its own); a word underlined in the explanation is underlined in the options too; nothing before the answer.
  // Task 392: no drawing under a question has an svg <title> (the browser's grey tooltip); each has an aria-label.
  "Icons: every named party in every line, the same dotted words in the options, no title on drawings (tasks 392, 393)": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(async ph => { const out = { n: 0, lines: 0, icons: 0, terms: 0, pics: 0, bad: [] }, W = ms => new Promise(ok => setTimeout(ok, ms)), all = Q.concat(MQ), party = /\b(police|named insureds?|insureds|policyholders?|insurance compan(y|ies)|adjusters)\b/i;
      const qs = all.filter((q, k) => /who decides whether optional accident benefits|drives a friend's car occasionally|OPCF 43 applies to a 6-year-old/.test(q.q) || (party.test(q.o.join(" ") + q.e) ? !ph || k % 3 === 0 : k % (ph ? 40 : 12) === 0));
      const key = h => h.key + (/^named insured/i.test(h.name) ? ":named" : ""), plain = e => { const c = e.cloneNode(true); c.querySelectorAll(".abx,.yours,.k,.wk,.wy").forEach(x => x.replaceWith(" ")); return c.textContent; };
      for (const q of qs) { topic = "all"; deck = [q]; i = 0; right = 0; answered = false; render(); await W(20); out.n++;
        if (document.querySelector("#quiz .bico,#quiz .opts abbr")) out.bad.push(q.id + ": an icon or underline before the answer");
        document.querySelectorAll("#quiz .opts .opt")[(q.a + 1) % q.o.length].click(); await W(230);
        const ctx = (q.s || "") + " " + (q.e || ""), say = m => out.bad.push(q.id + ": " + m), main = document.querySelector("#quiz .explain > span");
        for (const [w, el] of [...[...document.querySelectorAll("#quiz .opts .opt")].map(e => ["option", e]), ...[...document.querySelectorAll("#quiz .explain > b")].map(e => ["verdict line", e]), ["main explanation", main], ...[...document.querySelectorAll("#quiz .wnl li")].map(e => ["why-not line", e])]) { out.lines++;
          const want = [...new Set(ICONS.find(plain(el), ctx).map(key))].sort(), got = [...el.querySelectorAll(".bico")], keys = [...new Set(want.map(k => k.replace(":named", "")))].join(), have = [...new Set(got.map(b => b.dataset.key))].sort().join(); out.icons += got.length;
          if (keys !== have && got.length === want.length) say(`${w} has the wrong icon: ${have}, not ${keys}`);
          if (got.length !== want.length) say(`${w} has ${got.length} icons for ${want.length} parties (${want.join(", ")}): "${plain(el).trim().slice(0, 50)}"`);
          if (got.some(b => !b.querySelector("svg") || !b.style.color || b.getBoundingClientRect().width < 8)) say(w + ": an icon is empty or has no colour"); }
        // a term underlined in the explanation and present in an option is underlined there (a gated everyday word only where its gate holds)
        const under = new Set([...document.querySelectorAll("#quiz .explain abbr.gl")].map(a => a.dataset.g)); for (const o of document.querySelectorAll("#quiz .opts .opt")) { const have = new Set([...o.querySelectorAll("abbr.gl")].map(a => a.dataset.g)), w = document.createTreeWalker(o, NodeFilter.SHOW_TEXT); let t;
          while ((t = w.nextNode())) { if (t.parentElement.closest("abbr,.abx,.k,.yours")) continue; const rx = GLOSSLINK.rx(); let m; while ((m = rx.exec(t.nodeValue))) { const e = GLOSSLINK.entry(m[1], o.textContent); if (e && under.has(e.name) && !have.has(e.name)) say(`"${m[0]}" is underlined in the explanation, not in an option`); } } out.terms += have.size; }
        for (const v of document.querySelectorAll("#quiz .fb svg[role]:not(.lw-fdr-svg)")) { out.pics++; if (v.querySelector("title")) say("a drawing has an svg title"); if (!v.getAttribute("aria-label")) say("a drawing has no aria-label"); }
        if (document.documentElement.scrollWidth > innerWidth + 1) say("sideways scroll"); }
      // every drawing made for a question, not only the ones above, and every drawing on the page
      let d = 0; for (const q of all) { const f = window.PICS && PICS.figure(q); if (!f) continue; d++; if (f.querySelector("svg title")) out.bad.push(q.id + ": its drawing has an svg title"); } out.drawn = d;
      const left = document.querySelectorAll("svg title").length; if (left) out.bad.push(`${left} svg titles on the page`);
      const f = (t, n) => { const g = ICONS.find(t, "").length; if (g !== n) out.bad.push(`"${t}" finds ${g} parties, not ${n}`); };
      f("A police report is filed", 0); f("the nearest police station", 0); f("police report accidents", 1); f("insured persons", 0); f("the insured car", 0); f("the named insured's spouse", 1); return out; }, isPhone(s));
    [...new Set(r.bad)].slice(0, 12).forEach(m => bad(m)); console.log(`      ${r.n} questions, ${r.lines} lines, ${r.icons} icons, ${r.terms} underlined terms in options, ${r.pics} drawings shown, ${r.drawn} drawn`);
    if (r.n < 30 || r.icons < 100 || r.terms < 10 || r.drawn < 300) bad("too little was checked: " + JSON.stringify({ n: r.n, icons: r.icons, terms: r.terms, drawn: r.drawn }));
    // the learner's question, light and dark: the icons are there by name, and stand out from the option, right or wrong, they sit on
    for (const scheme of ["light", "dark"]) { await p.emulateMedia({ colorScheme: scheme }); await p.evaluate(() => { const q = Q.find(q => /who decides whether optional accident benefits/.test(q.q)), k = q.o.findIndex(o => /^The police/.test(o)); topic = "all"; deck = [q]; i = 0; right = 0; answered = false; render(); document.querySelector(`#quiz .opts .opt[data-oi="${k}"]`).click(); }); await W(700);
      const v = await p.evaluate(() => { const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true }), px = cs => { cv.clearRect(0, 0, 1, 1); cs.forEach(c => { cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); }); return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3); }, lum = c => { const [a, b, d] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * a + .7152 * b + .0722 * d; };
        const bg = e => { const a = []; for (let x = e; x; x = x.parentElement) a.unshift(getComputedStyle(x).backgroundColor); return a; };
        const row = (el, k) => [...el.querySelectorAll(".bico")].filter(b => b.dataset.key === k).map(b => { const [x, y] = [lum(px([...bg(b), getComputedStyle(b).color])), lum(px(bg(b)))].sort((m, n) => n - m); return (x + .05) / (y + .05); });
        const O = re => [...document.querySelectorAll("#quiz .opts .opt")].find(o => re.test(o.textContent)), L = re => [...document.querySelectorAll("#quiz .wnl li")].find(o => re.test(o.textContent));
        return { "option police": row(O(/The police/), "police"), "option named insured": row(O(/named insured chooses/), "client"), "line police": row(L(/The police/), "police"), "line broker": row(L(/broker alone/), "broker"), "line named insured": row(L(/broker alone/), "client"), "line insurer": row(L(/broker alone/), "insurer"), "main named insured": row(document.querySelector("#quiz .explain > span"), "client").slice(1),
          under: !!O(/named insured chooses/).querySelector('abbr.gl[data-g="Named insured"]') }; });
      if (!v.under) bad(scheme + ': "named insured" is not underlined in the option'); delete v.under;
      for (const [k, c] of Object.entries(v)) { if (!c.length) bad(`${scheme}: ${k} has no icon`); else if (Math.min(...c) < 3) bad(`${scheme}: ${k} icon contrast ${Math.min(...c).toFixed(1)}`); } }
    await p.emulateMedia({ colorScheme: null });
  },
  // task 394: the Term tab opened with "No meaning saved yet for 'Unlicensed insurer'", a name that has an icon and a memory hook but no
  // glossary line. Every name icons.js can produce opens a meaning, by a tap on its dotted line and by selecting it.
  "Term tab: every name with an icon has a saved meaning (task 394)": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(() => { const out = { n: 0, bad: [] }, box = document.createElement("div"); document.querySelector("#quiz").append(box);
      const body = () => document.querySelector("#side .sidebody"), names = [...new Set(ICONS.names.flatMap(n => [n, n.charAt(0).toUpperCase() + n.slice(1)]).concat("insured", "the insured", "Police"))];
      for (const law of ["RIB Act", "By-Law No. 3"]) for (const n of names) { box.className = "explain"; box.textContent = `${n} (${law})`; out.n++;
        SIDE.open("term"); SIDE.selView({ t: n, el: box }); let t = body().textContent;
        if (body().querySelector(".sidemiss") || t.replace(n, "").trim().length < 15) out.bad.push(`"${n}" selected: ${t.trim().slice(0, 60)}`);
        const f = ICONS.find(n, law)[0]; if (f && f.hook) { SIDE.open("term", [n, f.hook], box); t = body().textContent; if (body().querySelector(".sidemiss") || !t.includes(f.hook.slice(0, 30)) && !/From the .*(glossary|flashcards)/.test(t)) out.bad.push(`"${n}" tapped: ${t.trim().slice(0, 60)}`); } }
      // "CEO" is FSRA's in the RIB Act and RIBO's own in the By-Law
      const ceo = l => { box.textContent = `the CEO (${l})`; SIDE.selView({ t: "CEO", el: box }); return body().textContent; }; topic = "all";
      if (!/head of FSRA/.test(ICONS.mean("CEO", null)) || !/the Council appoints/.test(ICONS.mean("RIBO's CEO", null))) out.bad.push("the two CEOs have the wrong meanings"); void ceo;
      out.means = ICONS.means; out.un = ICONS.mean("Unlicensed insurer", null); out.none = ICONS.mean("banana", null); box.remove(); SIDE.close(); return out; });
    r.bad.slice(0, 10).forEach(m => bad(m)); if (r.n < 150) bad(`only ${r.n} names checked`); if (r.none) bad("a word with no icon got a body's meaning");
    if (!/not licensed under the Insurance Act.*told the risks.*in writing.*s\. 10 \(1\)/.test(r.un)) bad(`"Unlicensed insurer" says: ${r.un}`);
    // each section a meaning cites is on the site's own law page, and the cited lines say what the meaning says: it once cited s. 9 (1) for s. 10 (2)
    const fs = await import("node:fs"), page = f => [...fs.readFileSync(new URL(`../ribo/laws/${f}.js`, import.meta.url), "utf8").matchAll(/"((?:[^"\\]|\\.){12,700})","(?:s\. )?(\d[^"]{0,30})"/g)].map(m => [m[2].replace(/\s/g, ""), m[1]]), LAW = { "RIB Act": page("rib"), "Reg. 991": page("reg991") };
    const SAYS = { committee: /must set up.*Qualification and Registration.*Complaints.*Discipline.*may add others/, "committee-complaints": /investigates complaints[\s\S]*refer/, "committee-discipline": /hears[\s\S]*Penalties/, "committee-qrc": /decides who is eligible.*exams.*training/, "board-inquiry": /board of inquiry/, broker: /unless registered/, "broker-principal": /names an individual broker[\s\S]*Directs and supervises/,
      investigator: /appoint investigators of misconduct or incompetence/, "court-div": /appeal to the Divisional Court/, "court-superior": /order to comply[\s\S]*not be paid out[\s\S]*trustee/, council: /board of directors[\s\S]*8 individual members elected.*3 non-members/, "fsra-ceo": /examines RIBO's affairs every year and reports to the Minister/, manager: /appoints the Manager[\s\S]*issues or renews a certificate[\s\S]*registers[\s\S]*written complaints/i,
      "insurer-unlicensed": /the client consented in writing.*licensed insurers at reasonable rates or on the form needed/, lgic: /3 non-members appointed by the Lieutenant Governor/, minister: /annual report/ };
    let cited = 0; for (const [k, t] of Object.entries(r.means)) { // every bracket that cites a section is read, wherever it stands; one with no law's name belongs to the law named before it
      let act = ""; const br = [...t.matchAll(/\((?:(RIB Act|Reg\. 991) )?(s\. (?:[^()]|\([^()]*\))+)\)/g)].map(b => ({ act: act = b[1] || act, s: b[2] })), m = br.length && [0, br[0].act, br.map(b => b.s).join(", ")];
      if ((t.match(/\bs\. ?\d/g) || []).length !== br.reduce((n, b) => n + b.s.match(/\bs\. ?\d/g).length, 0) || br.some(b => !b.act || b.act !== br[0].act)) { bad(`${k}: a section can't be read`); continue; }
      if (!m) { if (SAYS[k]) bad(`${k} cites no section`); continue; } let lines = "", sec = "";
      for (const part of m[2].split(", ")) { if (part.startsWith("s. ")) sec = /^s\. ([\d.]+)/.exec(part)[1]; const c = (part.startsWith("s. ") ? part.slice(3) : sec + part).replace(/\s/g, ""), hit = LAW[m[1]].filter(([x]) => x === c || x.startsWith(c + "(") || x.startsWith(c + ",") || x.startsWith(c + "-") ); cited++;
        if (!hit.length) bad(`${k} cites ${m[1]} s. ${c}, which is not on the law page`); lines += hit.map(x => x[1]).join("\n") + "\n"; }
      if (!SAYS[k]) bad(`${k} cites a section this check doesn't compare`); else if (!SAYS[k].test(lines)) bad(`${k}: ${m[2]} doesn't say that on the law page`); }
    // task 442: the Council's size today is RIBO's page, 8 and 3 is the Act: each number stands with its own source, here and on the law page
    if (!/Today: 9 elected brokers and 4 public members \(RIBO's Council page\)\. The Act itself says 8 and 3 \(s\. 6 \(2\)\)\.$/.test(r.means.council)) bad("council: today's 9 and 4 and the Act's 8 and 3 are not told apart: " + r.means.council);
    if (!/9 elected brokers and 4 public members today \(the Act itself says 8 and 3\)/.test(fs.readFileSync(new URL("../ribo/laws/rib.js", import.meta.url), "utf8"))) bad("RIB Act page: the Council's line doesn't tell today from the Act");
    if (cited < 22) bad(`only ${cited} cited sections compared`); console.log(`      ${cited} cited sections compared with the law pages`);
    // the real way: select the words on the page with the Term tab open
    await p.evaluate(() => { const q = Q.concat(MQ).find(q => PROCSTEPS[qid(q.q)] && PROCSTEPS[qid(q.q)].actors.some(a => a.name === "Unlicensed insurer")); topic = "all"; deck = [q]; i = 0; right = 0; answered = false; render(); document.querySelectorAll("#quiz .opts .opt")[q.a].click(); }); await W(700);
    await p.evaluate(() => { SIDE.open("term"); const l = [...document.querySelectorAll("#quiz .sp *")].filter(e => !e.closest("svg") && !e.children.length && /unlicensed insurer/i.test(e.textContent)).concat([...document.querySelectorAll("#quiz .qtext, #quiz .explain")]);
      for (const e of l) { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const k = n.nodeValue.search(/unlicensed insurer/i); if (k >= 0) { const g = document.createRange(); g.setStart(n, k); g.setEnd(n, k + 18); getSelection().removeAllRanges(); getSelection().addRange(g); return; } } } });
    const t = await p.waitForFunction(() => { const b = document.querySelector("#side .sidebody"); return /nlicensed insurer/.test(b.textContent) && b.textContent; }, null, { timeout: 4000 }).then(h => h.jsonValue()).catch(() => "");
    if (!/not licensed under the Insurance Act/.test(t)) bad(`selecting "unlicensed insurer" shows: ${t.slice(0, 120) || "nothing"}`);
    await p.evaluate(() => { getSelection().removeAllRanges(); SIDE.close(); });
  },

  // task 394: an arrow said "form" where the caption said "extra exams or extra training". The word on an arrow names what its caption sends
  // (or another caption of the same picture: "it", "on RIBO's application"), and it stands clear of the two figures beside it. The learner's question: "The Council" in a "Why not" line has its icon and dotted line.
  "Step pictures: the word on an arrow fits its caption and its space (task 394)": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(async () => { const out = { n: 0, bad: [] }, W = ms => new Promise(ok => setTimeout(ok, ms)), all = Q.concat(MQ);
      const FIT = { form: /\bforms?\b/i, application: /appl(y|ies|ication)/i, records: /record/i, "bond required": /bond/i, address: /address/i, request: /request|asks/i, "exams or training": /exams.*training/i };
      for (const [id, v] of Object.entries(PROCSTEPS)) v.steps.forEach((st, k) => { if (FIT[st.item] && !FIT[st.item].test(v.steps.map(x => x.cap).join(" "))) out.bad.push(`${id} step ${k + 1}: "${st.item}" on the arrow, but the caption says "${st.cap.slice(0, 70)}"`); });
      const box = document.createElement("div"); box.style.cssText = "position:absolute;left:0;top:0;width:340px"; document.body.append(box);
      for (const id of Object.keys(PROCSTEPS)) { const q = all.find(q => qid(q.q) === id), f = q && PICS.figure(q); if (!f) continue; box.replaceChildren(f); await W(0);
        for (const v of f.querySelectorAll('.spsvg svg[aria-label]')) { const env = v.querySelector("g.spit"); if (!env) continue; out.n++;
          const T = [...v.querySelectorAll("text.spf")], hide = v.closest(".sps"), was = hide && hide.style.display; if (hide) hide.style.display = "block";
          const vb = v.viewBox.baseVal, ex = +env.dataset.x, lab = T.find(t => +t.getAttribute("x") === ex); if (!lab) { out.bad.push(id + ": an envelope with no word"); continue; }
          const a = lab.getBBox(); if (!a.width) { out.bad.push(id + ": a word that can't be measured"); continue; }
          if (a.x < 0 || a.x + a.width > vb.width || a.y + a.height > vb.height + 2) out.bad.push(`${id}: "${lab.textContent}" is cut off`);
          for (const o of [...T.filter(t => t !== lab), ...v.querySelectorAll('rect[width="120"],rect[width="32"]')]) { const b = o.getBBox(), w = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x), h = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
            if (w > 1 && h > 3) out.bad.push(`${id}: "${lab.textContent}" runs into ${o.textContent ? `"${o.textContent}"` : "a figure"} (${Math.round(w)}x${Math.round(h)})`); }
          if (hide) hide.style.display = was; } }
      box.remove();
      const q = all.find(q => /which body determines whether applicants are eligible for certificates/.test(q.q)); topic = "all"; deck = [q]; i = 0; right = 0; answered = false; render();
      document.querySelector(`#quiz .opts .opt[data-oi="${q.o.indexOf("The Council")}"]`).click(); await W(900);
      const li = [...document.querySelectorAll("#quiz .wnl li")].find(l => l.querySelector(".wo") && /^The Council/.test(l.querySelector(".wo").textContent.trim()));
      // a slow device: the dotted words come before the icons and must not split a body's name
      const slow = document.createElement("div"); slow.className = "explain"; slow.textContent = "The Discipline Committee hears it. The Qualification and Registration Committee does not."; document.querySelector("#quiz .fb").append(slow); GLOSSLINK.run(slow);
      const split = !!slow.querySelector("abbr.gl"); await W(400); const ks = [...slow.querySelectorAll(".bico")].map(b => b.dataset.key).join(); slow.remove();
      if (!split) out.bad.push("the slow-device test no longer splits a name: pick another word"); if (ks !== "committee-discipline,committee-qrc") out.bad.push(`dotted words first: the icons are "${ks}"`);
      if (!li) out.bad.push("no Why-not line for The Council"); else { if (!li.querySelector('.wo .bico[data-key="council"] svg')) out.bad.push('"The Council" in its Why-not line has no icon'); if (![...li.querySelectorAll(".wo abbr.ab")].some(a => /Council/.test(a.textContent))) out.bad.push('"The Council" in its Why-not line is not underlined'); }
      out.ex = document.querySelector("#quiz .sp") ? /exams or\s*training/.test([...document.querySelectorAll("#quiz .sp text")].map(t => [...t.querySelectorAll("tspan")].map(x => x.textContent).join(" ")).join("|")) : false; return out; });
    [...new Set(r.bad)].slice(0, 12).forEach(m => bad(m)); if (r.n < 80) bad(`only ${r.n} arrows checked`); if (!r.ex) bad('the learner\'s picture has no "exams or training"');
    console.log(`      ${r.n} arrows`);
  },

  // task 394: "New version, tap to update" covered the "See it in the law" button, and Read to me the end of the "Your pick" line. Each can be
  // scrolled clear of both, and at no scroll does the update bar sit on "Next question", Read to me or its player.
  "Floating buttons: the law button and the Your pick line scroll clear, and Next question stays free (task 394)": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(async () => { const out = { bad: [], clear: {} }, W = ms => new Promise(ok => setTimeout(ok, ms)), q = Q.concat(MQ).find(q => /which body determines whether applicants are eligible for certificates/.test(q.q));
      topic = "all"; deck = [q]; i = 0; right = 0; answered = false; render(); document.querySelector(`#quiz .opts .opt[data-oi="${q.o.indexOf("The Council")}"]`).click(); await W(900);
      const b = document.createElement("button"); b.id = "swbar"; b.className = "swbar"; b.type = "button"; b.textContent = "New version, tap to update"; document.body.append(b); swSeat(b);
      const R = e => e.getBoundingClientRect(), hit = (a, c) => Math.min(a.right, c.right) - Math.max(a.left, c.left) > 1 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 1, seen = e => e && R(e).height > 0 && getComputedStyle(e).visibility !== "hidden";
      const pick = [...document.querySelectorAll("#quiz .sp *")].filter(e => /^Your pick/.test(e.textContent.trim())).pop(), T = { "See it in the law": document.querySelector("#quiz .srccite"), "Your pick": pick, "Next question": document.querySelector("#quiz #next") };
      const fab = document.querySelector(".gfab"), next = document.querySelector("#quiz .nextrow"), nav = document.querySelector("nav"), name = {};
      for (const k in T) { out.clear[k] = 0; if (!T[k]) out.bad.push(`no "${k}" on this question`); }
      if (pick) { let e = pick.closest(".sps"); if (e && !R(pick).height) { for (let n = 0; n < 12 && !R(pick).height; n++) { const go = [...document.querySelectorAll("#quiz .sp button")].find(x => /next|›|→/i.test(x.textContent + (x.getAttribute("aria-label") || "")) && !x.disabled); if (!go) break; go.click(); await W(120); } } if (!R(pick).height) out.bad.push("the Your pick line never shows"); }
      const max = document.documentElement.scrollHeight - innerHeight;
      for (let y = 0; y <= max + 39; y += 40) { scrollTo({ top: Math.min(y, max), behavior: "instant" }); await new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok)));
        const over = [b, fab].filter(seen).map(R), top = nav && /sticky|fixed/.test(getComputedStyle(nav).position) ? R(nav).bottom : 0;
        if (seen(fab) && hit(R(b), R(fab))) out.bad.push("the update bar sits on Read to me"); const nx = T["Next question"];
        if (nx && hit(R(b), R(nx))) out.bad.push(`the update bar sits on Next question (scrolled ${Math.round(scrollY)})`);
        if (R(b).top < innerHeight * .3 || R(b).bottom > innerHeight) out.bad.push("the update bar left the bottom of the screen");
        for (const k in T) { const e = T[k]; if (!e) continue; const c = R(e), stick = next && !next.contains(e) && getComputedStyle(next).position === "sticky" ? [R(next)] : []; if (c.height && c.top >= top - 1 && c.bottom <= innerHeight && ![...over, ...stick].some(o => hit(c, o))) out.clear[k]++; } }
      // Read to me's player at the bottom: the bar goes above it
      const g = document.createElement("div"); g.className = "gbar"; g.style.cssText = "width:280px;height:52px"; document.body.append(g); scrollTo({ top: 0, behavior: "instant" }); dispatchEvent(new Event("resize")); if (hit(R(b), R(g))) out.bad.push("the update bar sits on the Read to me player"); g.remove();
      b.remove(); scrollTo({ top: 0, behavior: "instant" }); return out; });
    [...new Set(r.bad)].slice(0, 8).forEach(m => bad(m)); for (const [k, n] of Object.entries(r.clear)) if (n < 3) bad(`"${k}" is clear of the floating buttons at only ${n} scroll positions`);
    console.log("      clear scroll positions: " + JSON.stringify(r.clear));
  },
  // task 397: a certificate travelled to the applicant under "No certificate is issued", a court's decision went to the court, and a cancelled
  // registration arrived like mail. An arrow means something goes from one to the other: it names what goes, and it never carries a document
  // under a caption that says nothing is sent, or that something ends or stays where it is.
  "Step pictures: an arrow never sends what its caption says is not sent (task 397)": async (p, s, bad) => {
    await go(p, "#practice");
    for (const scheme of ["light", "dark"]) { await p.emulateMedia({ colorScheme: scheme });
      const r = await p.evaluate(async () => { const out = { n: 0, steps: 0, still: 0, bad: [] }, all = Q.concat(MQ), W = ms => new Promise(ok => setTimeout(ok, ms));
        const STILL = /\bno \w+ (?:is|was|are|were) (?:issued|sent|given|served)|\b(?:does|do|did|is|are|was|were)(?: not|n't) (?:report|issue|send|serve|file|notify|give)|\bnot (?:issued|sent|served|reported)|\bfail(?:s|ed|ing) to (?:report|send|notify|file)|registration expires|cancel the registration|suspension takes effect|keeps the records|examines the records|direct that it not be referred/i;
        const WORD = { notice: /noti(ce|fy|fi)/i, policy: /policy/i, "return": /\breturn\b/i, money: /pays/i, report: /report/i, cheque: /cheque/i, request: /request|asks/i, statement: /statement/i, decision: /deci|confirm|affirm|direct/i, order: /order|direct|appoint|revoke|suspend/i,
          referral: /refer/i, complaint: /complaint/i, appeal: /appeal/i, application: /appl(y|ies|ication)/i, records: /record/i, address: /address/i, proof: /showing/i, submissions: /submissions/i, explanation: /explanation/i, "bond required": /require a surety bond/i, "exams or training": /exams.*training/i,
          "no report": /not report/i, "certificate not issued": /no certificate is issued/i, "registration expires": /registration expires/i, "registration cancelled": /cancel the registration/i, "certificate suspended": /suspension/i };
        for (const [id, v] of Object.entries(PROCSTEPS)) v.steps.forEach((st, k) => { out.steps++; const say = m => out.bad.push(`${id} step ${k + 1}: ${m}`);
          if (st.item) { if (!WORD[st.item]) say(`"${st.item}" is a word this check doesn't know`); else if (!WORD[st.item].test(v.steps.map(x => x.cap).join(" "))) say(`"${st.item}" is in no caption`); }
          if (STILL.test(st.cap)) { out.still++; if (st.item && !st.mode) say(`"${st.item}" travels, but the caption says "${st.cap.slice(0, 60)}"`); } });
        // who sends to whom: [id, step, from, to]
        for (const [id, k, f, t] of [["1eq606e", 3, "Divisional Court", null], ["ntsd9x", 4, "Discipline Committee", null], ["144rfp0", 3, "Qualification and Registration Committee", "Applicant"], ["1570zns", 3, "RIBO Council", "Brokerage"], ["1duh72v", 3, "Principal broker", null]]) { const st = PROCSTEPS[id].steps[k - 1]; if (st.from !== f || st.to !== t) out.bad.push(`${id} step ${k}: goes from ${st.from} to ${st.to}`); }
        // the drawing itself
        const box = document.createElement("div"); box.style.cssText = "position:absolute;left:0;top:0;width:340px"; document.body.append(box);
        for (const id of Object.keys(PROCSTEPS)) { const q = all.find(q => qid(q.q) === id), f = q && PICS.figure(q); if (!f) continue; box.replaceChildren(f); await W(0);
          for (const v of f.querySelectorAll(".spsvg svg[aria-label]")) { out.n++; const cap = v.getAttribute("aria-label"), go = v.querySelector(".sparw"), it = v.querySelector(".spit"), x = v.querySelector(".spx0"), say = m => out.bad.push(`${id}: ${m}: "${cap.slice(0, 60)}"`);
            if (go && !it) say("an arrow with nothing on it"); if (go && STILL.test(cap)) say("an arrow carries a document"); if (go && x) say("a crossed-out document travels");
            if (it && !go && !v.querySelector(".spstop") && !/kept|off/.test((PROCSTEPS[id].steps.find(st => st.cap === cap) || {}).mode)) say("a document with no arrow"); } }
        box.remove(); return out; });
      [...new Set(r.bad)].slice(0, 12).forEach(m => bad(scheme + ": " + m)); if (r.n < 120 || r.still < 12) bad(`too little was checked: ${r.n} drawings, ${r.still} captions where nothing is sent`); console.log(`      ${scheme}: ${r.steps} steps, ${r.n} drawings, ${r.still} where nothing is sent`); }
    // the first learner case, on the page: the arrow stops, its envelope is crossed out, and the cross stands out from the card
    for (const scheme of ["light", "dark"]) { await p.emulateMedia({ colorScheme: scheme });
      await p.evaluate(() => { const q = Q.concat(MQ).find(q => qid(q.q) === "144rfp0"); topic = "all"; deck = [q]; i = 0; right = 0; answered = false; render(); document.querySelector(`#quiz .opts .opt[data-oi="${q.a}"]`).click(); }); await W(500);
      const v = await p.evaluate(() => { const g = [...document.querySelectorAll("#quiz .spsvg svg")].find(v => /No certificate is issued/.test(v.getAttribute("aria-label"))); if (!g) return null; const x = g.querySelector(".spx0"), lum = c => { const a = c.match(/[\d.]+/g).slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * a[0] + .7152 * a[1] + .0722 * a[2]; };
        let bg = "rgb(255,255,255)"; for (let e = g; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (/^rgb\(/.test(c)) { bg = c; break; } } const [a, b] = x ? [lum(getComputedStyle(x).stroke), lum(bg)].sort((m, n) => n - m) : [0, 0];
        return { x: !!x, go: !!g.querySelector(".sparw"), stop: !!g.querySelector(".spstop"), word: [...g.querySelectorAll("text")].map(t => [...t.querySelectorAll("tspan")].map(z => z.textContent).join(" ")).join("|"), c: (a + .05) / (b + .05), wide: document.documentElement.scrollWidth > innerWidth + 1 }; });
      if (!v) bad(scheme + ": the picture is not on the page"); else { if (v.go || !v.stop || !v.x || !/certificate not issued/.test(v.word)) bad(`${scheme}: "No certificate is issued" shows ${JSON.stringify(v)}`); if (v.c < 4.5) bad(`${scheme}: the cross is faint (${v.c.toFixed(1)})`); if (v.wide) bad(scheme + ": sideways scroll"); } }
    await p.emulateMedia({ colorScheme: null });
  },

  // task 397: RIBO itself has an icon, not its Council's, Manager's or a committee's, and none where "RIBO" is only part of another name.
  "Icons: RIBO has its own icon, but not as part of another name (task 397)": async (p, s, bad) => {
    await go(p, "#practice");
    for (const scheme of ["light", "dark"]) { await p.emulateMedia({ colorScheme: scheme });
      const r = await p.evaluate(async ph => { const out = { bad: [], n: 0, icons: 0, lines: 0, crowd: 0, worst: "" }, W = ms => new Promise(ok => setTimeout(ok, ms)), keys = t => ICONS.find(t, "RIB Act").map(h => h.key).join();
        for (const [t, k] of [["RIBO requires it", "ribo"], ["Report it to RIBO.", "ribo"], ["RIBO licenses brokers", "ribo,broker"], ["the RIB Act says", ""], ["the RIBO exam", ""], ["RIBO Level 1", ""], ["RIBO's Level 1 exam", ""], ["RIBO's Council", "council"], ["RIBO Council", "council"], ["RIBO's Manager", "manager"], ["RIBO's CEO", "manager"],
          ["the RIBO Discipline Committee", "committee-discipline"], ["RIBO's Consolidated By-Law No. 3", ""], ["a RIBO licence", ""], ["the Council of RIBO", "council"], ["RIBO's rules", ""]]) if (keys(t) !== k) out.bad.push(`"${t}" gets "${keys(t)}", not "${k}"`);
        const svgs = ["ribo", "council", "manager", "committee", "committee-discipline", "committee-complaints", "committee-qrc"].map(k => ICONS.svg(k)); if (svgs.some(x => !x) || new Set(svgs).size !== svgs.length) out.bad.push("RIBO's icon is missing or the same as another");
        const qs = Q.concat(MQ).filter(q => /\bRIBO\b/.test(q.o.join(" ") + q.e)).filter((q, k) => k % (ph ? 3 : 2) === 0);
        for (const q of qs) { topic = "all"; deck = [q]; i = 0; right = 0; answered = false; render(); await W(20); out.n++; if (document.querySelector("#quiz .bico")) out.bad.push(q.id + ": an icon before the answer");
          document.querySelectorAll("#quiz .opts .opt")[(q.a + 1) % q.o.length].click(); await W(230); const ctx = (q.s || "") + " " + (q.e || "");
          for (const e of document.querySelectorAll("#quiz .opts .opt, #quiz .explain > b, #quiz .explain > span, #quiz .wnl li")) { const c = e.cloneNode(true); c.querySelectorAll(".abx,.yours,.k,.wk,.wy").forEach(x => x.replaceWith("")); const want = ICONS.find(c.textContent, ctx).some(h => h.key === "ribo") ? 1 : 0, got = e.querySelectorAll('.bico[data-key="ribo"]').length; out.lines++; out.icons += got;
            if (got !== want) out.bad.push(`${q.id}: ${got} RIBO icons, not ${want}: "${c.textContent.trim().slice(0, 60)}"`);
            // crowding: icons on one row of text
            const rows = {}; e.querySelectorAll(".bico").forEach(b => { const y = Math.round(b.getBoundingClientRect().top / 12); rows[y] = (rows[y] || 0) + 1; }); const m = Math.max(0, ...Object.values(rows)); if (m > out.crowd) { out.crowd = m; out.worst = q.id + ": " + c.textContent.trim().slice(0, 60); } }
          if (document.documentElement.scrollWidth > innerWidth + 1) out.bad.push(q.id + ": sideways scroll"); }
        return out; }, isPhone(s));
      [...new Set(r.bad)].slice(0, 10).forEach(m => bad(scheme + ": " + m)); if (r.n < 25 || r.icons < 25) bad(`too little was checked: ${r.n} questions, ${r.icons} icons`);
      console.log(`      ${scheme}: ${r.n} questions, ${r.lines} lines, ${r.icons} RIBO icons; most icons on one row: ${r.crowd} (${r.worst})`); }
    await p.emulateMedia({ colorScheme: null });
  },
  // task 401: the Exam book page. Every row opens the right document at the right section: for OAP 1 the section is read from the PDF itself (the
  // numbers in its left margin), not from the site's own data, and every number in the row's words has to be in that section.
  "Exam book: every row opens its section, highlighted and on screen (task 401)": async (p, s, bad) => {
    await go(p, "#book"); await settle(p, 4000, () => !!window.BOOK && !!document.querySelector("#v-book .bkrow"));
    const r = await p.evaluate(async ph => { const W = ms => new Promise(r => setTimeout(r, ms)), out = { bad: [], pdf: 0, law: 0, link: [], nums: 0, slow: 0 }, $ = q => document.querySelector(q), bad = m => out.bad.push(m);
      const at0 = f => new URL("vendor/pdfjs/" + f, location.href).href, L = await import(at0("pdf.min.mjs")); L.GlobalWorkerOptions.workerSrc = at0("pdf.worker.min.mjs"); const d = await L.getDocument({ url: "docs/OAP1-EN.pdf", isEvalSupported: false }).promise;
      const sq = t => t.normalize("NFKC").replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/[–—‑]/g, "-").replace(/\s+/g, "").toLowerCase();
      // the PDF as one string, with the section each character belongs to
      let all = "", marksAt = [], pageAt = [], sec = "", cond = "", sub = ""; const text = {};
      for (let n = 8; n <= 66; n++) { const tc = await (await d.getPage(n)).getTextContent(); pageAt.push([all.length, n]); let sect8 = n >= 58, edge = true;
        for (const it of tc.items) { const t = (it.str || "").trim(); if (!t) { if (it.hasEOL) edge = true; continue; }
          if (edge || it.transform[4] < 130) { let m;
            if (!sect8 && (m = /^(\d\.\d+(?:\.\d+)?)(?:\s|$)/.exec(t)) && it.transform[4] < 110) { sec = m[1]; marksAt.push([all.length, sec]); }
            else if (sect8 && n > 57) { if (it.transform[4] < 100 && (m = /^(\d+(?:\.1)?)\.?(?:\s|$)/.exec(t)) && !/^Page/.test(t)) { if (+m[1] >= +cond && +m[1] <= Math.floor(+cond || 0) + 1.1) { cond = m[1]; sub = ""; marksAt.push([all.length, "Stat. Cond. " + cond]); } }
              if ((m = /^(?:\d+(?:\.1)?\.?\s*)?\((\d+(?:\.\d+)?)\)(?=$|\s*[A-Z])/.exec(t)) && cond && +m[1] > (+sub || 0)) { sub = m[1]; marksAt.push([all.length, `Stat. Cond. ${cond} (${sub})`]); } } }
          all += sq(it.str); edge = !!it.hasEOL; } }
      const last = (l, at) => { let v = ""; for (const [a, x] of l) { if (a > at) break; v = x; } return v; };
      const own = k => { const o = marksAt.findIndex(m => m[1] === k); if (o < 0) return null; let e = o + 1; const inK = x => x === k || x.startsWith(k + ".") && !/^Stat/.test(k) || x.startsWith(k + " ("); while (e < marksAt.length && inK(marksAt[e][1])) e++; return [marksAt[o][0], e < marksAt.length ? marksAt[e][0] : all.length]; };
      const WORD = { 1: "one", 2: "two", 3: "three", 5: "five", 6: "six", 7: "seven", 8: "eight", 9: "nine", 10: "ten", 15: "fifteen", 21: "twenty-one", 30: "thirty", 60: "sixty", 90: "ninety" };
      const numsIn = (w, t) => (w.replace(/[a-z]+ Act|OAP \d|#\d/gi, "").match(/\d[\d,]*(?:\.\d+)?/g) || []).filter(x => { out.nums++; const v = x.replace(/,/g, ""), u = t.replace(/(\d),(?=\d{3})/g, "$1"); return !new RegExp("(^|[^\\d])" + v + "(?!\\d)").test(u) && !(WORD[v] && u.includes(WORD[v])) && !(v === "5" && u.includes("fifth")) && !(v === "1" && u.includes("withinayear")) && !(x === "4" && /oneofthefollowingreasons/.test(u)); });
      const vis = () => { const b = $("#side .sidebody").getBoundingClientRect(), n = $("#side .lwr .srcnote"), z = [...document.querySelectorAll("#side .srczoom")].find(x => x.offsetHeight), top = n ? n.getBoundingClientRect().bottom : z ? Math.max(b.top, z.getBoundingClientRect().bottom) : b.top; return { top, bottom: b.bottom, left: b.left, right: b.right }; };
      for (const [k, w] of BOOK.rows.entries()) { const name = `${w.words} | ${BOOK.label(w) || w.law}`, pdf = w.law === "oap" || w.law === "stat"; BOOK.open(k, w.b); const t0 = performance.now(), Z = () => [...document.querySelectorAll(pdf ? "#side .srchl.cur" : "#side .lwrcur")];
        const want = w.law === "stat" ? w.sec : "s. " + w.sec, head = () => $("#sideT").textContent;
        const fine = () => { if (!pdf && !/^(rib|reg991)$/.test(w.law)) return !!$("#side .srcoff a"); const h = Z(), v = vis(); if (!h.length || !head().endsWith(want)) return false; const a = h[0].getBoundingClientRect(); return a.height > 0 && a.top >= v.top - 1 && a.top <= v.top + (v.bottom - v.top) * .6 && a.left >= v.left - 2 && a.right <= v.right + 2; };
        let ok = 0; while (ok < 3 && performance.now() - t0 < 5000) { ok = fine() ? ok + 1 : 0; await W(25); }   // three looks in a row: it stays there
        out.slow = Math.max(out.slow, Math.round(performance.now() - t0)); if (ok < 3) { const a = Z()[0], v = vis(); bad(`${name}: not open and on screen (${head()}; ${a ? Math.round(a.getBoundingClientRect().top - v.top) + "px" : "nothing highlighted"})`); continue; }
        if (!w.b.matches('[aria-current="true"]') || document.querySelectorAll("#v-book .bkrow[aria-current]").length !== 1) bad(name + ": the row isn't the only one marked");
        if (pdf) { out.pdf++; const q = w.quote || w.law === "stat" && (CITES.find("oap", w.sec) || {}).quote || "", o = own(w.sec), pg = +Z()[0].closest(".srcpage").dataset.n; if (!o) { bad(`${name}: the PDF has no section ${w.sec}`); continue; }
          const at = q ? all.indexOf(sq(q), w.law === "stat" ? pageAt[50][0] : 0) : o[0]; if (at < 0) { bad(`${name}: its words are not in the PDF`); continue; }
          const in8 = last(marksAt, at), lim = w.law === "stat" && !/\(/.test(w.sec) ? in8 === w.sec || in8.startsWith(w.sec + " (") : at >= o[0] && at < o[1]; if (!lim) bad(`${name}: lands in ${in8}`);
          if (last(pageAt, at) !== pg) bad(`${name}: highlighted on page ${pg}, the section's words are on page ${last(pageAt, at)}`);
          const miss = numsIn(w.words, all.slice(...(o[1] > o[0] ? o : [at, at + 900]))); if (miss.length) bad(`${name}: ${miss.join(", ")} not in that section`); }
        else if (/^(rib|reg991)$/.test(w.law)) { out.law++; const ref = Z().map(e => e.querySelector(".lwrsec").textContent).join(" ; "), [, n, par] = /^([\d.]+)\s*(\(.+)?$/.exec(w.sec), range = new RegExp("(^|[^\\d.])" + n.replace(".", "\\.") + "(?![\\d.]*\\d)");
          if (!range.test(ref) || par && !ref.replace(/\s/g, "").includes(par.replace(/\s/g, ""))) bad(`${name}: lights ${ref}`);
          const txt = Z().map(e => e.tagName === "H4" ? e.parentNode.textContent : e.textContent).join(" ").toLowerCase(), miss = numsIn(w.words, txt); if (miss.length) bad(`${name}: ${miss.join(", ")} not in the lines it lights`);
          const nt = $("#side .srcnote"); if (!/Plain English, not the official text/.test(nt.textContent) || !nt.querySelector('a[href^="https://www.ontario.ca/laws/"]')) bad(name + ": no label or no e-Laws link"); }
        else { const a = $("#side .srcoff a"); out.link.push(name); if (!/^https:\/\/www\.(ribo\.com|ontario\.ca)\//.test(a.href) || a.target !== "_blank" || $("#side .sidebody").textContent.trim().length < 30) bad(name + ": no official link"); } }
      return out; }, isPhone(s));
    r.bad.slice(0, 14).forEach(bad); if (r.pdf < 90 || r.law < 60 || r.link.length < 10 || r.nums < 50) bad(`too little was checked: ${r.pdf} PDF rows, ${r.law} law rows, ${r.link.length} link rows, ${r.nums} numbers`);
    console.log(`      ${r.pdf} rows in the PDF, ${r.law} on the law pages, ${r.link.length} with a link only; ${r.nums} numbers compared; slowest ${r.slow} ms`);
  },
  "Exam book: list, filter, arrow keys, Back, light and dark (task 401)": async (p, s, bad) => {
    const ph = isPhone(s); await go(p, "#plan"); if (!(await p.$('nav.tabs a[href="#book"]'))) return bad("no Exam book in the main nav");
    const rows = await p.evaluate(() => new Set([...document.querySelectorAll("nav.tabs a")].map(a => Math.round(a.getBoundingClientRect().top))).size); if (rows > (ph ? 2 : 1)) bad(`the menu takes ${rows} rows`);
    await tap(p, s, 'nav.tabs a[href="#book"]'); await settle(p, 4000, () => document.querySelectorAll("#v-book .bkrow").length > 100);
    const order = await p.evaluate(() => [...document.querySelectorAll("#v-book h3")].map(h => h.textContent.replace(/:.*/, "")).join("|"));
    if (order !== "OAP 1, Section 1|OAP 1, Section 2|OAP 1, Section 3|OAP 1, Section 4|OAP 1, Section 5|OAP 1, Section 6|OAP 1, Section 7|OAP 1, Section 8|RIBO By-Laws No. 1 and 2|RIBO By-Law No. 3|Reg. 990|O. Reg. 308/98|Reg. 991|RIB Act") bad("the list isn't in the exam book's order: " + order);
    const wild = await p.evaluate(() => { const key = r => r.law === "oap" ? r.sec.split(".") : r.sec.replace(/^Stat\. Cond\. /, "").match(/\d+(?:\.\d+)?|[a-z]/g) || [], cmp = (a, b) => { for (let k = 0; k < Math.max(a.length, b.length); k++) { const x = a[k] ?? "", y = b[k] ?? ""; if (x !== y) return x === "" ? -1 : y === "" ? 1 : /\d/.test(x) && /\d/.test(y) ? x - y : x < y ? -1 : 1; } return 0; }; return BOOK.rows.filter((r, k) => k && BOOK.rows[k - 1].g === r.g && cmp(key(BOOK.rows[k - 1]), key(r)) > 0).map(r => r.words); }); if (wild.length) bad("out of order: " + wild.join("; "));
    const opened = () => p.evaluate(() => { const s = document.getElementById("side"), c = document.querySelector("#v-book .bkrow[aria-current]"); return { open: !s.hidden, t: document.getElementById("sideT").textContent, row: c ? BOOK.label(BOOK.rows[+c.dataset.k]) : "", y: scrollY }; });
    const until = async (t, what) => { const ok = await settle(p, 5000, t => { const s = document.getElementById("side"); return !s.hidden && document.getElementById("sideT").textContent.endsWith(t) && !!document.querySelector("#side :is(.srchl.cur,.lwrcur,.srcoff)"); }, t); const o = await opened(); if (!o.open || !o.t.endsWith(t)) bad(`${what}: shows "${o.t}", open ${o.open}`); return o; };
    if (!ph) { await until("s. 1.1", "on arrival the first row");
      const g = await p.evaluate(() => { const a = document.querySelector("#v-book .bkrow").getBoundingClientRect(), b = document.getElementById("side").getBoundingClientRect(), n = document.querySelector("nav.tabs").getBoundingClientRect(); return { gap: b.left - a.right, w: b.width, list: a.width, under: n.bottom - b.top }; });
      if (g.gap < 0 || g.w < 500 || g.list < 250 || g.under > 8) bad("list and document are not side by side: " + JSON.stringify(g)); }
    else if ((await opened()).open) bad("on a phone the list should be the page, with nothing over it");
    // nothing else on the page
    const extra = await p.evaluate(() => [...document.querySelectorAll(".wrap > h1, .eyebrow, .searchbar, .gfab, .nightcard, .facts, #side .sidetabs, #side .srcbar, #side .srcmean, #side .srcquote")].filter(e => e.getClientRects().length).map(e => e.className || e.tagName)); if (extra.length) bad("also on the page: " + extra.join(", "));
    // filter
    const type = async t => { await p.fill("#v-book .bkfind input", t); await W(60); return p.evaluate(() => [...document.querySelectorAll("#v-book .bkrow")].filter(b => !b.hidden).map(b => b.textContent)); };
    const c = await type("cancel 30 days"); if (c.length < 3 || c.some(t => !/cancel/i.test(t) || !/30/.test(t))) bad(`filter "cancel 30 days": ${c.join(" / ")}`);
    const n = await type("s. 5.3"); if (n.length < 4 || n.some(t => !/\b5\.3/.test(t))) bad(`filter "s. 5.3": ${n.join(" / ")}`);
    const big = await type("25000"); if (big.length !== 2) bad(`filter "25000" finds ${big.length}`);
    const z = await type("zzz"); if (z.length || !(await p.isVisible("#v-book .bknone"))) bad("no message when nothing matches");
    const heads = await p.evaluate(() => [...document.querySelectorAll("#v-book h3")].filter(h => h.getClientRects().length).length); if (heads) bad(heads + " headings left with no rows");
    if (!ph) { // arrow keys walk the rows that are left, from the filter box and from the list; quick presses end on the last one
      await type("theft"); const th = await p.evaluate(() => BOOK.rows.filter(r => !r.b.hidden).map(BOOK.label)); await p.focus("#v-book .bkfind input"); await p.keyboard.press("ArrowDown"); await until(th[0], "arrow down from the filter");
      if (await p.evaluate(() => document.activeElement.matches(".bkfind input")) !== true) bad("the filter box lost the cursor"); await type("");
      await p.click('#v-book .bkrow:has-text("Report an accident")'); await until("s. 1.4.4", "a click"); await p.keyboard.press("ArrowDown"); await until("s. 1.4.5", "arrow down"); await p.keyboard.press("ArrowUp"); await until("s. 1.4.4", "arrow up");
      for (let k = 0; k < 7; k++) await p.keyboard.press("ArrowDown"); await until("s. 1.6.3", "seven quick presses");
      const look = await p.evaluate(async () => { await new Promise(r => setTimeout(r, 500)); const h = document.querySelector("#side .srchl.cur"), b = document.querySelector("#side .sidebody").getBoundingClientRect(), r = h && h.getBoundingClientRect(); return !!r && r.top >= b.top && r.top < b.bottom; }); if (!look) bad("after quick presses the highlight is not on screen");
      // from the PDF to a law and back, without waiting
      await p.evaluate(() => { const f = (l, x) => BOOK.rows.findIndex(r => r.law === l && r.sec === x); BOOK.open(f("oap", "7.8")); BOOK.open(f("rib", "14 (3)")); }); await until("s. 14 (3)", "a law right after the PDF"); await W(500); if (await p.evaluate(() => !!document.querySelector("#side .srcpage"))) bad("the PDF took the panel back from the law");
      await p.goto(p.url().replace(/#.*/, "#practice")); await W(200); if ((await opened()).open) bad("the document stays open on another tab"); if (await p.evaluate(() => document.querySelector("#side .sideclose").textContent) !== "Close") bad("the panel's Close button keeps the page's label");
      await go(p, "#book"); await until("s. 14 (3)", "coming back: the last row"); }
    else { await type(""); for (const how of ["button", "browser"]) { await p.evaluate(() => { BOOK.rows.find(r => r.sec === "5.3.5").b.scrollIntoView({ block: "center" }); document.activeElement.blur(); }); await W(150);
        await p.evaluate(() => { document.querySelectorAll("[data-t401]").forEach(x => delete x.dataset.t401); const b = BOOK.rows.find(r => r.sec === "5.3.5").b; b.dataset.t401 = "1"; b.addEventListener("click", () => { window.__y = scrollY; }, { capture: true, once: true }); }); await tap(p, s, "#v-book [data-t401]"); await until("s. 5.3.5", "a tap"); await W(350); const y = await p.evaluate(() => window.__y);
        const b = await p.evaluate(() => { const r = document.getElementById("side").getBoundingClientRect(), c = document.querySelector("#side .sideclose"), k = c.getBoundingClientRect(); return { full: r.left <= 0 && r.top <= 0 && r.right >= innerWidth - 1 && r.bottom >= innerHeight - 1, t: c.textContent, h: k.height, top: k.top, side: document.querySelector("#side .sidebody").scrollWidth - innerWidth }; }); if (!b.full || b.side > 1 || !/Back to the list/.test(b.t) || b.h < 40 || b.top > 80) bad("phone document: " + JSON.stringify(b));
        if (how === "button") await tap(p, s, "#side .sideclose"); else await p.goBack(); await settle(p, 1500, () => document.getElementById("side").hidden); await W(150);
        const a = await opened(); if (a.open || !(await p.evaluate(() => location.hash === "#book")) || Math.abs(a.y - y) > 2 || a.row !== "s. 5.3.5") bad(`Back (${how}): ${JSON.stringify(a)}, was at ${y}`); } }
    for (const scheme of ["light", "dark"]) { await p.emulateMedia({ colorScheme: scheme }); await W(120);
      const l = await p.evaluate(() => { const lum = c => { const m = c.match(/[\d.]+/g).map(Number), f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(m[0]) + .7152 * f(m[1]) + .0722 * f(m[2]); }, bg = lum(getComputedStyle(document.body).backgroundColor.startsWith("rgba(0, 0, 0, 0") ? getComputedStyle(document.documentElement).backgroundColor : getComputedStyle(document.body).backgroundColor), ratio = e => { const a = lum(getComputedStyle(e).color); return (Math.max(a, bg) + .05) / (Math.min(a, bg) + .05); };
        const b = [...document.querySelectorAll("#v-book .bkrow")], cut = b.filter(x => x.scrollWidth > x.clientWidth + 1 || x.getBoundingClientRect().height < 40).length; return { t: ratio(b[5]), sec: ratio(b[5].querySelector("span")), cut, wide: document.documentElement.scrollWidth > innerWidth + 1 }; });
      if (l.t < 7 || l.sec < 4.5 || l.cut || l.wide) bad(`${scheme}: ${JSON.stringify(l)}`); }
    await p.emulateMedia({ colorScheme: null });
  },
  // task 401: in the night page's tables every section number opens the panel with one click or tap
  "Night before: every section number in the tables opens with one tap (task 401)": async (p, s, bad) => {
    await go(p, "#night"); await settle(p, 4000, () => document.querySelectorAll("#v-night td a.cite").length > 40);
    if (!(await p.$('#v-night .nbody a[href="#book"]'))) bad("the exam book line has no link to the Exam book page");
    const r = await p.evaluate(async () => { const W = ms => new Promise(r => setTimeout(r, ms)), out = { bad: [], n: 0 }, tds = [...document.querySelectorAll("#v-night tr.nrow")].map(t => t.cells[2]).filter(Boolean);
      tds.forEach(td => { const c = td.cloneNode(true); c.querySelectorAll("a.cite,.abx").forEach(x => x.remove()); const left = c.textContent.replace(/OAP 1|Reg\. 991|By-Law No\. 3/g, ""); if (/\d/.test(left)) out.bad.push(`no link: "${td.textContent.trim()}" (left: ${left.trim()})`); });
      for (const a of tds.flatMap(td => [...td.querySelectorAll("a.cite")])) { const want = a.dataset.sec.replace(/^Section /, ""); SIDE.close(); a.scrollIntoView({ block: "center" }); await W(30); a.click(); const t0 = performance.now(), T = document.getElementById("sideT"), S = document.getElementById("side");
        const ok = () => !S.hidden && (T.textContent + (S.querySelector(".srcqsec") || {}).textContent).includes(want) && !!S.querySelector(".srchl.cur,.lwrcur,.srcoff a,.srcquote"); while (!ok() && performance.now() - t0 < 4000) await W(20); out.n++; if (!ok()) out.bad.push(`${a.textContent} (${a.dataset.law}): ${S.hidden ? "nothing opens" : `shows "${T.textContent}"`}`); }
      SIDE.close(); return out; });
    [...new Set(r.bad)].slice(0, 12).forEach(bad); if (r.n < 40) bad(`only ${r.n} section numbers`); console.log(`      ${r.n} section numbers opened`);
  },
  // task 403: the E&O and fidelity picture. Its numbers are read against the law page (laws/reg991.js s. 20 (1), (2)) and the site's
  // By-Law No. 3 s. 4.3 lines; while a block drains or a cup fills, no word in it shows and no word anywhere changes.
  "E&O picture: the law's numbers, words still while things move, #night and the E&O card (task 403)": async (p, s, bad) => {
    await go(p, "#night"); await settle(p, 4000, () => !!document.querySelector("#v-night .eop"));
    const pos = await p.evaluate(() => { const e = document.querySelector("#v-night .eop"), li = e && e.closest("li"); return li ? li.previousElementSibling.textContent.slice(0, 60) : ""; });
    if (!/E&O.*\$3M per claim, \$6M aggregate/.test(pos)) bad("the picture isn't under the E&O line: " + pos);
    const law = await p.evaluate(async () => { const t = await (await fetch("laws/reg991.js")).text(), l = k => ((t.match(new RegExp('\\["([^"]*)","' + k.replace(/[()]/g, "\\$&") + '"\\]')) || [])[1] || "");
      const e = document.querySelector("#v-night .eop"), txt = e.textContent, svg = [...e.querySelectorAll("svg text")].map(x => x.textContent).join(" | "), M = n => "$" + n / 1e6 + "M";
      const g = TOPICS.flatMap(t => t.groups.flatMap(g => g.items)).find(x => x[0] === "Aggregate");
      const e1 = +(l("20 (1)").match(/\$([\d,]+)/) || [, "0"])[1].replace(/,/g, ""), f2 = +(l("20 (2)").match(/\$([\d,]+)/) || [, "0"])[1].replace(/,/g, ""), [, pc, ag] = (g[2].match(/\$(\d+) million per claim and \$(\d+) million aggregate \(By-Law No\. 3 s\. 4\.3 \(c\)\)/) || []).map(Number);
      return { e1, f2, pc, ag, ok: [e1 === pc * 1e6, f2 === 100000, svg.includes("each claim: up to " + M(e1)), svg.includes("all claims: $" + ag + "M"), (svg.match(/\$3M paid/g) || []).length === 2 && 2 * pc === ag,
        txt.includes("at least $" + f2.toLocaleString("en-US") + " for any one occurrence"), /s\. 4\.3 \(c\): E&O \$3M per claim, \$6M aggregate/.test(txt), /s\. 20 \(1\): E&O \$3M per occurrence/.test(txt), /s\. 4\.3 \(b\): fidelity \$100,000/.test(txt),
        !/year|annual|policy term|period/i.test(txt)] }; });
    if (law.ok.some(x => !x)) bad("the picture's numbers don't match the law page: " + JSON.stringify(law));
    // the play: sample it, from the start
    const run = async () => p.evaluate(async () => { const e = document.querySelector("#v-night .eop"), W = ms => new Promise(r => setTimeout(r, ms)), op = c => +getComputedStyle(e.querySelector("." + c)).opacity;
      const sc = c => { const m = new DOMMatrix(getComputedStyle(e.querySelector("." + c)).transform); return /^b/.test(c) ? m.d : m.a; }, out = { bad: [], moved: 0, n: 0 }; let last = null;
      e.querySelector('[data-eo="again"]').click(); const t0 = performance.now();
      while (performance.now() - t0 < 5600) { const v = { b1: sc("b1"), b2: sc("b2"), f1: sc("f1"), f2: sc("f2") }, words = ["t1", "t2", "p1", "p2", "l6", "l3", "l0", "n3"].filter(c => op(c) > .05).join(" "), mv = Object.entries(v).filter(([, x]) => x > .03 && x < .97).map(([k]) => k);
        out.n++; if (mv.length) { out.moved++; if (last && last.mv.length && last.words !== words) out.bad.push(`words changed while ${mv} moved: ${last.words} → ${words}`);
          for (const [m, w] of [["b1", "t1"], ["b2", "t2"], ["f1", "p1"], ["f2", "p2"]]) if (mv.includes(m) && op(w) > .05) out.bad.push(`${w} shows while ${m} moves`); }
        last = { mv, words }; await W(40); }
      const end = { b1: sc("b1"), b2: sc("b2"), f1: sc("f1"), f2: sc("f2"), words: ["t1", "t2", "p1", "p2", "l6", "l3", "l0", "n3"].filter(c => op(c) > .5).join(" ") };
      if (end.b1 > .02 || end.b2 > .02 || end.f1 < .98 || end.f2 < .98 || end.words !== "p1 p2 l0 n3") out.bad.push("end: " + JSON.stringify(end)); return out; });
    const r = await run(); r.bad.slice(0, 6).forEach(bad); if (r.moved < 20) bad(`it hardly moved (${r.moved} of ${r.n} looks)`);
    const look = await p.evaluate(() => { const e = document.querySelector("#v-night .eop"), b = e.getBoundingClientRect(), small = Math.min(...[...e.querySelectorAll("svg text")].map(t => t.getBoundingClientRect().height).filter(h => h > 0));
      const li = e.closest("li"); e.querySelector(".eotwo").click(); return { small, out: [...e.querySelectorAll("svg,.spx")].some(x => x.getBoundingClientRect().right > b.right + 1), wide: document.documentElement.scrollWidth > innerWidth + 1, row: li.previousElementSibling.getAttribute("aria-expanded"), noread: li.hasAttribute("data-noread") }; });
    if (look.small < 12 || look.out || look.wide || look.row === "true" || !look.noread) bad("looks: " + JSON.stringify(look));
    for (const scheme of ["light", "dark"]) { await p.emulateMedia({ colorScheme: scheme }); await W(100);
      await settle(p, 3000, () => document.querySelector("#v-night .eop").getAnimations({ subtree: true }).every(a => a.playState !== "running"));   // the boxes fade to the new colours: measure the end
      const c = await p.evaluate(() => { const lum = c => { const m = c.match(/[\d.]+/g).map(Number), f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(m[0]) + .7152 * f(m[1]) + .0722 * f(m[2]); }, r = (a, b) => (Math.max(lum(a), lum(b)) + .05) / (Math.min(lum(a), lum(b)) + .05), e = document.querySelector("#v-night .eop"), cs = x => getComputedStyle(e.querySelector(x));
        return [r(cs(".eoeo").color, cs(".eoeo").backgroundColor), r(cs(".eofi").color, cs(".eofi").backgroundColor), r(cs(".eofcup + .eow").fill, cs(".eofcup").fill), r(cs(".p1").fill, cs(".f1").fill), r(cs(".eot").fill, getComputedStyle(e).backgroundColor)].map(x => Math.round(x * 10) / 10); });
      if (c.some(x => x < 4.5)) bad(`${scheme} contrast: ${c}`); }
    await p.emulateMedia({ colorScheme: null, reducedMotion: "reduce" }); await p.reload(); await settle(p, 1200); await settle(p, 4000, () => !!document.querySelector("#v-night .eop"));
    const rm = await p.evaluate(async () => { const e = document.querySelector("#v-night .eop"); e.scrollIntoView(); await new Promise(r => setTimeout(r, 300)); return { rm: e.classList.contains("rm"), anim: e.getAnimations({ subtree: true }).map(a => a.animationName || a.transitionProperty).join(" "), words: ["t1", "p1", "p2", "l0", "n3"].map(c => getComputedStyle(e.querySelector("." + c)).opacity).join() }; });
    if (!rm.rm || rm.anim || rm.words !== "0,1,1,1,1") bad("reduced motion: " + JSON.stringify(rm)); await p.emulateMedia({ reducedMotion: null });
    // the E&O card: the picture is on it, and waits for its own step
    await go(p, "#practice"); const card = await p.evaluate(async () => { const W = ms => new Promise(r => setTimeout(r, ms)), out = [];
      const EO = ["h23bbt", "v5ex94", "18hcrhs"], qs = Q.concat(window.MQ || []).filter(q => EO.includes(qid(q.q)));   // the questions concepts.js gives the E&O card
      for (const q of qs) { const k = PICS.steps(q), e = k && k[1].querySelector(".eop"); if (!e) { out.push(qid(q.q) + ": no picture"); continue; }
        document.querySelector("#v-practice").prepend(k[1]); k[1].scrollIntoView(); const sps = e.closest(".sps"), n = k[1].querySelectorAll(".sps").length; await W(400);
        const early = n > 1 && !sps.classList.contains("cur") && e.getAnimations({ subtree: true }).some(a => a.playState === "running"); if (k[1].STEP && n > 1) k[1].STEP.go(n - 1); await W(1500);
        const b1 = new DOMMatrix(getComputedStyle(e.querySelector(".b1")).transform).d; if (early || !(b1 < .99) || !(b1 >= 0)) out.push(`${qid(q.q)}: ${early ? "plays while its step is faded" : "doesn't play on its step"} (${b1})`);
        const box = [...k[1].querySelectorAll(".cfbody .spx b")].find(b => b.getBoundingClientRect().height > 1.6 * parseFloat(getComputedStyle(b).lineHeight)); if (box) out.push(qid(q.q) + `: the box name "${box.textContent}" breaks over ${Math.round(box.getBoundingClientRect().height)}px`); k[1].remove(); }
      return { n: qs.length, out }; });
    card.out.forEach(bad); if (!card.n) bad("no question shows the E&O card");
    console.log(`      ${law.e1} / ${law.f2} on the law page; ${r.moved} of ${r.n} looks while moving; card on ${card.n} question(s)`);
  },
  // task 406: a learner hovered "Accident benefits" in the panel card that already shows its meaning; the grey box covered that card and
  // stayed. Now: no box over the card of the same word, the box goes on a move away, a scroll, Esc or the pointer leaving, and comes back each hover.
  "Hover box: never over the panel card of its own word, goes away, shows again on each hover (task 406)": async (p, s, bad) => {
    await go(p, "#practice");
    const k = await p.evaluate(() => { const q = Q.find(q => /regardless of who caused the accident/.test(q.o[q.a]) && /accident benefits/i.test(q.q)); if (!q) return null; deck = [q, Q[0]]; i = 0; answered = false; render(); return q.a; });
    if (k == null) return bad("no accident benefits question");
    await tap(p, s, `#quiz .opts .opt[data-oi="${(k + 1) % 4}"]`); await W(800);
    const st = () => p.evaluate(() => { const t = document.querySelector(".abtip"), r = t.getBoundingClientRect(), sd = document.getElementById("side"), hd = document.getElementById("sideT").textContent.trim().toLowerCase();
      const own = [...sd.querySelectorAll(".sidecard")].filter(c => (c.querySelector("b") || {}).textContent?.trim().toLowerCase() === hd).map(c => c.getBoundingClientRect());
      return { tip: !t.hidden, side: !sd.hidden, covers: !t.hidden && own.some(c => r.top < c.bottom && r.bottom > c.top && r.left < c.right && r.right > c.left) }; });
    const word = p.locator("#quiz .fb abbr.ab", { hasText: /^Accident benefits$/ }).first(); await word.scrollIntoViewIfNeeded();
    if (!isPhone(s)) {
      for (let n = 1; n <= 3; n++) { await word.hover(); await W(150); const a = await st(); if (!a.tip) bad(`hover ${n} on the page word: no box`); await p.mouse.move(5, 450); await W(150); if ((await st()).tip) bad(`hover ${n}: the box stays after the pointer moves away`); }
      await word.click(); await W(600); let a = await st(); if (!a.side || a.tip) bad("click on the word: " + JSON.stringify(a));
      const head = p.locator("#side .sidecard > b abbr.ab").first();
      if (await head.count()) { for (let n = 1; n <= 2; n++) { await head.hover(); await W(150); a = await st(); if (a.covers) bad(`hover ${n} on the panel card's title: the box covers the card`); await p.mouse.move(1000, 850); await W(150); } }
      const other = await p.evaluate(() => { const hd = document.getElementById("sideT").textContent.trim().toLowerCase(), o = [...document.querySelectorAll("#side .sidebody abbr.ab")].find(x => x.textContent.trim().toLowerCase() !== hd && !x.closest(".sidecard>b,button,a[href],summary")); if (!o) return false; o.id = "t406o"; return true; });
      if (other) { await p.hover("#t406o"); await W(150); if (!(await st()).tip) bad("another word in the panel shows no box");
        await p.mouse.wheel(0, 200); await W(300); if ((await st()).tip) bad("the box stays when the panel scrolls"); }
      await word.scrollIntoViewIfNeeded(); await word.hover(); await W(150); await p.evaluate(() => document.querySelector("#quiz .fb abbr.ab").dispatchEvent(new PointerEvent("pointerout", { bubbles: true, pointerType: "mouse", relatedTarget: null })));
      await W(100); if ((await st()).tip) bad("the box stays when the pointer leaves the page");
      await p.mouse.move(5, 450); await word.hover(); await W(150); if (!(await st()).tip) bad("no box on the next hover"); await p.keyboard.press("Escape"); await W(150); if ((await st()).tip) bad("Esc leaves the box");
    } else {
      await tap(p, s, '#quiz .fb abbr.ab:text-is("Accident benefits")'); await W(700); let a = await st(); if (!a.side || a.tip) bad("tap on the word: " + JSON.stringify(a));
      await tap(p, s, "#side .sidemore"); await W(300);   // task 489: a word opens a small card first, without a second title; the whole panel has it
      const head = p.locator("#side .sidecard > b abbr.ab").first(); if (await head.count()) { await head.tap(); await W(600); a = await st(); if (a.tip) bad("tap on the panel card's title shows the box"); }
      await p.locator("#side .sidebody").tap({ position: { x: 20, y: 300 } }).catch(() => {}); await W(200); if ((await st()).tip) bad("a tap elsewhere leaves the box");
    }
  },
  // task 407: selecting "accidents" showed "No meaning saved yet for 'accidents'". A selected word now finds its term through its forms
  // (plural, capitals, -ed/-ing, a hyphen part); with no term nothing changes, and that line is gone from every shipped file.
  "Selected words: a term through its forms, else nothing changes; no 'No meaning saved yet' anywhere (task 407)": async (p, s, bad) => {
    const fs = await import("node:fs"), path = await import("node:path"), left = [];
    const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(f => { const x = path.join(d, f.name); if (f.isDirectory()) { if (!/^(audio|video|vendor|icons)$/.test(f.name)) walk(x); } else if (/\.(js|html|json|css)$/.test(f.name) && /No meaning saved yet/i.test(fs.readFileSync(x, "utf8"))) left.push(x); });
    walk("ribo"); if (left.length) bad("'No meaning saved yet' is still in " + left.join(", "));
    await go(p, "#practice");
    const ok = await p.evaluate(() => { const q = Q.find(q => /three recent at-fault accidents/.test(q.q)); if (!q) return false; deck = [q, Q[0]]; i = 0; answered = false; render(); return true; });
    if (!ok) return bad("no at-fault accidents question");
    await p.evaluate(() => SIDE.open("term", ["Deductible", (GLOSSARY.find("Deductible") || {}).meaning || ""])); await W(500);
    const pick = word => p.evaluate(async word => { const qt = document.querySelector("#quiz .qtext") || document.querySelector("#quiz"), w = document.createTreeWalker(qt, NodeFilter.SHOW_TEXT); let n;
      while ((n = w.nextNode())) { const k = n.nodeValue.indexOf(word); if (k >= 0) { const r = document.createRange(); r.setStart(n, k); r.setEnd(n, k + word.length); getSelection().removeAllRanges(); getSelection().addRange(r); break; } }
      if (!n) return null; document.dispatchEvent(new Event("selectionchange")); await new Promise(r => setTimeout(r, 600));
      const sd = document.getElementById("side"); return { open: !sd.hidden, head: document.getElementById("sideT").textContent.trim(), body: sd.querySelector(".sidebody").innerHTML }; }, word);
    const before = await p.evaluate(() => ({ head: document.getElementById("sideT").textContent.trim(), body: document.querySelector("#side .sidebody").innerHTML }));
    const a = await pick("accidents"); const accident = await p.evaluate(() => !!(GLOSSARY.find("accident") || GLOSSARY.find("accidents") || (window.HARDWORDS && HARDWORDS.find("accident"))));
    if (!a) bad("no 'accidents' in the question");
    else if (accident ? !/^accident/i.test(a.head) : (a.head !== before.head || a.body !== before.body)) bad(`selecting "accidents": the panel went from ${before.head} to ${a.head}`);
    const f = await pick("at-fault"); if (f && (!/fault/i.test(f.head) || !/fault/i.test(f.body))) bad(`selecting "at-fault": ${f.head}`);
    for (const [w, want] of [["Deductibles", /^Deductible/i], ["premiums", /^Premium/i]]) { await p.evaluate(w => { document.getElementById("t407")?.remove(); const box = document.createElement("p"); box.id = "t407"; box.dataset.nogloss = ""; box.dataset.noabbr = ""; box.textContent = "Test " + w + " here";   /* kept one text node: no underline pass */ document.querySelector("#quiz").append(box); const r = document.createRange(); r.setStart(box.firstChild, 5); r.setEnd(box.firstChild, 5 + w.length); getSelection().removeAllRanges(); getSelection().addRange(r); document.dispatchEvent(new Event("selectionchange")); }, w);
      await W(300); await p.evaluate(w => { if (String(getSelection()) === w) return; const box = document.getElementById("t407"), r = document.createRange(); r.setStart(box.firstChild, 5); r.setEnd(box.firstChild, 5 + w.length); getSelection().removeAllRanges(); getSelection().addRange(r); }, w);   // the panel's focus can clear a selection made as it opens
      await W(600); const h = await p.evaluate(() => document.getElementById("sideT").textContent.trim()); if (!want.test(h)) bad(`selecting "${w}" shows "${h}"`); }
    const shown = await p.evaluate(() => /No meaning saved/i.test(document.body.textContent) || !!document.querySelector(".sidemiss")); if (shown) bad("a no-meaning card is on the page");
    await p.evaluate(() => { document.getElementById("t407")?.remove(); getSelection().removeAllRanges(); SIDE.close(); });
  },
  // task 408: "At fault: $100" in a $7,000 picture; a $0 drawn as a filled box; a short part drawn wider than its share; a step that only
  // repeated the damage bar. Every step picture is drawn off screen at phone width and measured.
  "Bar pictures: a percent never shows as dollars, each bar is as wide as its share, $0 is an empty bar (task 408)": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(() => { const host = document.createElement("div"); host.style.cssText = "position:absolute;left:0;top:0;width:360px"; document.body.appendChild(host);
      const out = { pd: [], wide: [], n: 0 }, seen = new Set();
      for (const q of Q) { const id = qid(q.q); if (seen.has(id)) continue; seen.add(id); let k; try { k = PICS.steps(q); } catch (e) { continue; } if (!k) continue;
        const el = k[1]; host.innerHTML = ""; host.appendChild(el); el.classList.add("all", "done"); out.n++;
        for (const x of el.querySelectorAll(".spx,.spbl,.spleg span,.spk")) { const t = x.textContent;
          if (/\$\s?\d[\d,.]*\s*%/.test(t) || /\b(fault|share)\b[^=%]*:\s*\$\d{1,3}$/i.test(t.trim())) out.pd.push(id + ": " + t.trim()); }
        for (const rw of el.querySelectorAll(".sprow[data-tot]")) { const cs = [...rw.children], w = rw.clientWidth - (rw.classList.contains("spout") ? 4 : 0) - (cs.length - 1) * 3;
          for (const c of cs) { if (c.dataset.v == null) { out.wide.push(id + ": a part with no value"); continue; } const want = +c.dataset.v / +rw.dataset.tot, got = c.getBoundingClientRect().width / w; if (Math.abs(want - got) > 0.05) out.wide.push(id + ": " + (c.textContent || c.className) + " " + got.toFixed(2) + " for " + want.toFixed(2)); } }
        for (const t of el.querySelectorAll(".spbt")) { const got = t.firstElementChild.getBoundingClientRect().width / t.clientWidth; if (Math.abs(got - +t.dataset.share) > 0.02) out.wide.push(id + ": track " + got.toFixed(2) + " for " + t.dataset.share); } }
      host.remove(); return out; });
    if (r.n < 100) bad("only " + r.n + " step pictures drawn");
    r.pd.slice(0, 5).forEach(x => bad("a percent with a $ sign: " + x));
    r.wide.slice(0, 5).forEach(x => bad("bar width does not match its share: " + x));
    const t = await p.evaluate(() => { const q = Q.find(q => qid(q.q) === "1tki5ij"); if (!q) return null; const el = PICS.steps(q)[1]; document.body.appendChild(el); el.classList.add("all", "done");
      const ss = [...el.querySelectorAll(".sps")], labs = ss.map(s => [...s.querySelectorAll(".spbl")].map(x => x.textContent));
      const tr = x => { const b = [...el.querySelectorAll(".spbr")].find(r => r.querySelector(".spbl").textContent === x); return b && b.querySelector(".spbf").getBoundingClientRect().width / b.querySelector(".spbt").clientWidth; };
      const o = { labs, fault: tr("At fault: 100% = $7,000"), dmg: tr("Damage: $7,000"), zero: tr("Policy pays: $0"), dashed: el.querySelectorAll(".wn").length }; el.remove(); return o; });
    if (!t) return bad("the $7,000, 100% at fault question is gone");
    if (t.fault == null) bad("no 'At fault: 100% = $7,000' label: " + JSON.stringify(t.labs[0]));
    else if (Math.abs(t.fault - t.dmg) > 0.01) bad("100% at fault is not as wide as the damage: " + t.fault.toFixed(2) + " vs " + t.dmg.toFixed(2));
    if (t.labs[1] && t.labs[1].length) bad("step 2 draws the damage bar again: " + t.labs[1].join(", "));
    if (t.zero == null || t.zero > 0.01) bad("'Policy pays: $0' is not an empty bar (" + t.zero + ")");
    if (t.dashed) bad(t.dashed + " empty dashed box(es) in the picture");
  },
  // task 409: the Accident benefits picture's step 2 was the same nine boxes, only purple. Each step must add a shape or a label of its own:
  // the step is compared with the one before with colours taken out.
  "Step pictures: each step adds a shape or a word, colour alone fails; no-fault shows each driver's own insurer (task 409)": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(() => { const COL = /^(wa|wb|wp|wn|wn0|whoB|cur|fut|all|done|playing|lit|on|dim|this|spwk)$/;
      const sig = el => { const c = el.cloneNode(true); c.querySelectorAll(".spc,.spm").forEach(x => x.remove());
        c.querySelectorAll("*").forEach(x => { [...x.classList].forEach(k => { if (COL.test(k)) x.classList.remove(k); }); const st = x.getAttribute("style"); if (st) x.setAttribute("style", st.replace(/(background|color|border-color|opacity|filter|fill|stroke)[^;]*;?/g, "")); if (x.tagName === "rect" || x.tagName === "path") { x.removeAttribute("fill"); x.removeAttribute("class"); } });
        return c.innerHTML.replace(/\s+/g, " ").trim(); };
      const out = { bad: [], n: 0 }, seen = new Set();
      for (const q of Q) { const id = qid(q.q); if (seen.has(id)) continue; seen.add(id); let k; try { k = PICS.steps(q); } catch (e) { continue; } if (!k) continue; out.n++;
        const ss = [...k[1].querySelectorAll(".sps")];
        for (let i = 1; i < ss.length; i++) { const a = sig(ss[i - 1]), b = sig(ss[i]); if (b && a === b) out.bad.push(k[0] + " " + id + " step " + (i + 1)); } }
      const q = Q.find(q => qid(q.q) === "xqvwe4"), nf = q && [...PICS.steps(q)[1].querySelectorAll(".sps")].map(s => s.textContent);
      out.nf = nf ? nf.find(t => /^2\./.test(t.trim())) || "" : null; return out; });
    if (r.n < 100) bad("only " + r.n + " step pictures");
    if (r.bad.length) bad(r.bad.length + " step(s) only recolour the step before: " + r.bad.slice(0, 6).join("; "));
    if (r.nf == null) bad("the no-fault accident benefits question is gone");
    else for (const w of ["Driver A: at fault", "Driver B: not at fault", "A's own insurer pays", "B's own insurer pays", "only if that policy has them"]) if (!r.nf.includes(w)) bad("no-fault step 2 lacks '" + w + "'");
  },
  // task 411: a flashcard search result ("OPCF 16") opened nothing: flashcard entries had no target. Every result must open its target, by a
  // click or tap and by Enter in the box; a flashcard opens its own card face up on Cards. Then one result of each kind.
  "Search: every result opens its target by click, tap and Enter; a flashcard opens that card (task 411)": async (p, s, bad) => {
    const card = async how => { const r = await p.evaluate(() => { const f = document.getElementById("fcard"), b = f && f.getBoundingClientRect();
      return { hash: location.hash, front: (document.getElementById("ffront") || {}).textContent, seen: !!b && b.height > 0 && b.top < innerHeight && b.bottom > 0 && !f.closest("[hidden]") }; });
      if (r.hash !== "#cards" || r.front !== "OPCF 16" || !r.seen) return bad(how + ": the OPCF 16 card did not open: " + JSON.stringify(r));
      await tap(p, s, "#fcard"); await W(500);
      const back = await p.evaluate(() => { const b = document.getElementById("fback"); return b && !b.hidden ? b.textContent : ""; });
      if (!/Suspends? coverage/.test(back)) bad(how + ": the turned card does not say 'Suspend coverage': " + back); };
    const type = async v => { await go(p, "#plan");   // the search box: on Today on a phone, above every tab on a computer
      await p.locator("#q").fill(v); await W(400); };
    await type("OPCF 16");
    const has = await p.evaluate(() => { const b = [...document.querySelectorAll("#qres button")].find(b => b.querySelector(".tt").textContent === "OPCF 16"); if (b) b.dataset.t411 = "1"; return !!b; });
    if (!has) return bad("no 'OPCF 16' result for 'OPCF 16'");
    await tap(p, s, "#qres button[data-t411]"); await W(700); await card(isPhone(s) ? "tap" : "click");
    await type("OPCF 16"); const top = await p.evaluate(() => { const b = document.querySelector("#qres button .tt"); return b && b.textContent; });
    if (top !== "OPCF 16") bad("top result for 'OPCF 16' is " + top); else { await p.locator("#q").press("Enter"); await W(700); await card("Enter"); }
    // one result of each kind, opened by its button
    const kinds = await p.evaluate(() => [...new Set(SEARCH.map(x => x.k.replace(/ · .*/, "")))]);
    for (const k of kinds) {
      await go(p, "#plan");
      const t = await p.evaluate(k => { const it = SEARCH.find(x => x.k.replace(/ · .*/, "") === k && x.t.length > 6 && x.t.length < 70); return it ? it.t : null; }, k);
      if (!t) { bad("no '" + k + "' entry to try"); continue; }
      await p.locator("#q").fill(t); await W(400);
      const ok = await p.evaluate(([k, t]) => { const b = [...document.querySelectorAll("#qres button")].find(b => b.querySelector(".kind").textContent.startsWith(k) && b.querySelector(".tt").textContent === t); if (b) b.dataset.t411k = "1"; return !!b; }, [k, t]);
      if (!ok) { bad(k + ": '" + t + "' is not in its own results"); continue; }
      await tap(p, s, "#qres button[data-t411k]"); await W(900);
      const r = await p.evaluate(([k, t]) => { const vis = e => { if (!e) return false; const b = e.getBoundingClientRect(); return b.height > 0 && b.bottom > 0 && b.top < innerHeight && !e.closest("[hidden]"); };
        const n = s => s.replace(/\s+/g, " ").trim();
        if (k === "Flashcard") return { ok: location.hash === "#cards" && document.getElementById("ffront").textContent === t && vis(document.getElementById("fcard")) };
        if (k === "Question") return { ok: location.hash === "#practice" && vis(document.querySelector("#quiz")) && n(document.querySelector("#quiz").textContent).includes(n(t).slice(0, 40)) };
        if (k === "Big picture") return { ok: location.hash === "#map" && vis(document.getElementById("big")) };
        if (k === "Law") return { ok: location.hash === "#laws" && vis(document.querySelector("#v-laws details.lwdet[open]")) };
        if (k === "Step by step") return { ok: location.hash === "#practice" && !!document.querySelector("#xplList details[open]") };
        if (k === "OPCF") { const ok = vis(document.querySelector("#side .occompact")); SIDE.close(); return { ok }; }   // task 410: the pinned entry opens the four-groups card in the side panel, closed again for the next kind
        const h = [...document.querySelectorAll(k === "Map" ? "#v-map > .mfold > h3" : "#v-course h3, #v-course h4.figt")].find(h => n(h.textContent) === n(t));
        return { ok: vis(h), hash: location.hash }; }, [k, t]);
      if (!r.ok) bad(k + " result '" + t + "' did not open its target " + JSON.stringify(r));
    }
  },
  // task 410: on #night the OPCF paragraph gives way to the course's "Endorsements in four groups" card, the one the side panel shows for OPCF.
  // Every form number of night-before.html's paragraph is a chip on that card (2, 38 and 48 with the paragraph's own words); 19 and 39 say
  // "old form"; the heading says "not in the exam book"; the card on #night, in the course and in the side panel has the same chips;
  // OPCF list opens the cards; nothing runs off a phone screen.
  "Night before: the OPCF forms as the four-groups card, every number kept (task 410)": async (p, s, bad) => {
    await go(p, "#night"); await settle(p, 4000, () => !!document.querySelector("#v-night .nopcf .ogrid"));
    const r = await p.evaluate(async () => {
      const doc = new DOMParser().parseFromString(await (await fetch("night-before.html")).text(), "text/html"), h0 = [...doc.querySelectorAll("h2")].find(x => /^OPCF endorsements/.test(x.textContent));
      const items = h0.nextElementSibling.textContent.trim().replace(/\.$/, "").split(" · ").map(x => { const m = /^(\d{1,2}[A-Z]?)\*? (.+)$/.exec(x); return m ? [m[1], m[2]] : [x, ""]; });
      const chips = root => { const o = {}; root.querySelectorAll(".ogrid span").forEach(sp => { const e = sp.querySelector(":scope > em"); if (!e) return; const c = sp.cloneNode(true); c.querySelectorAll("em,.abx").forEach(x => x.remove());
        e.textContent.split("/").forEach(n => { o[n.trim()] = c.textContent.trim(); }); }); return o; };
      const card = document.querySelector("#v-night .nopcf"), night = chips(card), course = chips(document.querySelector("#v-course .ogrid").parentNode);
      const plain = el => { if (!el) return ""; const c = el.cloneNode(true); c.querySelectorAll(".abx").forEach(x => x.remove()); return c.textContent.replace(/\s+/g, " ").trim(); };
      const head = plain(card.previousElementSibling), link = card.nextElementSibling, note = plain(link && link.nextElementSibling);
      return { n: items.length, miss: items.filter(([n]) => !night[n]).map(([n]) => n), words: ["2", "38", "48"].map(n => [n, night[n], (items.find(x => x[0] === n) || [])[1]]).filter(([, a, b]) => a !== b),
        old: ["19", "39"].filter(n => !/old form, not in FSRA's current table/.test(night[n] || "")), same: JSON.stringify(night) === JSON.stringify(course), head, note,
        link: !!(link && link.querySelector(".opcflink")), para: [...document.querySelectorAll("#v-night .nbody p")].some(x => / · .* · /.test(x.textContent) && /\b19A\b/.test(x.textContent)),
        wide: document.documentElement.scrollWidth > innerWidth + 1, out: card.getBoundingClientRect().right > document.documentElement.clientWidth + 1, groups: [...card.querySelectorAll(".ogrid > div > b")].map(b => b.textContent) }; });
    if (r.n < 20) bad(`only ${r.n} forms in the paragraph`);
    if (r.miss.length) bad("numbers from the paragraph missing on the card: " + r.miss.join(", "));
    if (r.words.length) bad("2, 38, 48 don't use the paragraph's words: " + JSON.stringify(r.words));
    if (r.old.length) bad("not marked as old forms: " + r.old.join(", "));
    if (!r.same) bad("the #night card and the course card list different chips");
    if (r.para) bad("the old dotted paragraph still shows");
    if (!/^OPCF endorsements \(.*not in the exam book\)/.test(r.head)) bad("heading: " + r.head);
    if (!/^19 and 39 are not in FSRA's current OPCF table/.test(r.note)) bad("the note under the card: " + r.note.slice(0, 60));
    if (r.wide || r.out) bad("the card runs off the screen");
    if (r.groups.join("|") !== "Who drives|Value of the car|How it's used|Protection") bad("groups: " + r.groups);
    // the side panel's OPCF term shows the same card
    const side = await p.evaluate(async () => { SIDE.term("OPCF", "Ontario Policy Change Form", document.querySelector("#v-night .nopcf")); const W = ms => new Promise(r => setTimeout(r, ms)); let t = 0; while (!document.querySelector("#side .ogrid") && t++ < 60) await W(50);
      const g = document.querySelector("#side .ogrid"), em = el => [...el.querySelectorAll("em")].map(e => e.textContent).join(","); const o = g ? em(g) === em(document.querySelector("#v-night .nopcf .ogrid")) : null; SIDE.close(); return o; });
    if (side === false) bad("the side panel's card lists other chips"); else if (side === null) console.log("      (the OPCF term shows no card here)");
    if (!r.link) bad("no OPCF list link under the card");
    else { await tap(p, s, "#v-night .nopl .opcflink"); await settle(p, 3000, () => document.querySelectorAll(".occ").length > 15);
      const n = await p.evaluate(() => { const c = document.querySelectorAll(".occ").length; if (window.SIDE) SIDE.close(); return c; }); if (n < 16) bad(`OPCF list opened ${n} cards`); }
    // wherever the OPCF list opens (OPCF list › on Practice and #night, the OPCFs tab): the compact card first, the same chips as the course card;
    // a row is one target: hover (desktop) or a first tap (phone) shows its card's title in the hover box, not over the row; a click or a second
    // tap opens the card below; "← Back to the four groups" returns to the row
    await p.evaluate(() => SIDE.opcf(document.body)); await settle(p, 3000, () => !!document.querySelector("#side .occ"));
    const ls = await p.evaluate(() => { const sb = document.querySelector("#side .occompact"), first = sb && document.querySelector("#side .occ"), em = el => [...el.querySelectorAll("em")].map(e => e.textContent).join(",");
      return { has: !!sb, first: !!(sb && first && (sb.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING)), same: !!sb && em(sb) === em(document.querySelector("#v-course .ogrid")),
        rows: sb ? sb.querySelectorAll(".ocrow").length : 0, nocard: sb ? [...sb.querySelectorAll(".ocrow")].filter(r => !document.getElementById("oc-" + r.dataset.ocrow.split(",")[0])).length : 0,
        small: sb ? [...sb.querySelectorAll(".ocrow")].filter(r => r.getBoundingClientRect().height < 30).length : 0, cursor: sb ? getComputedStyle(sb.querySelector(".ocrow")).cursor : "" }; });
    if (!ls.has || !ls.first) bad("the OPCF list doesn't open with the compact card on top: " + JSON.stringify(ls));
    else {
      if (!ls.same) bad("the list's compact card isn't the course card"); if (ls.rows < 17 || ls.nocard) bad(`${ls.rows} rows, ${ls.nocard} with no card`); if (ls.small) bad(`${ls.small} rows under 30 px`); if (ls.cursor !== "pointer") bad("rows don't look tappable");
      const R = '#side .ocrow[data-ocrow="44R"]', state = () => p.evaluate(R => { const t = document.querySelector(".abtip"), row = document.querySelector(R), c = document.getElementById("oc-44R"), side = document.getElementById("side").getBoundingClientRect();
        const tr = t && !t.hidden ? t.getBoundingClientRect() : null, rr = row.getBoundingClientRect(), cr = c.getBoundingClientRect();
        return { tip: tr ? t.textContent : "", over: !!tr && tr.top < rr.bottom && tr.bottom > rr.top && tr.left < rr.right && tr.right > rr.left, card: cr.top >= side.top - 2 && cr.top < side.top + side.height * 0.6, back: !!document.querySelector("#side .ocback"),
          rowIn: rr.top >= side.top && rr.bottom <= side.bottom }; }, R);
      await p.locator(R).scrollIntoViewIfNeeded();
      if (isPhone(s)) await p.locator(R).tap(); else await p.hover(R); await W(200);
      let st = await state(); if (!/^OPCF 44R: Family protection/.test(st.tip) || st.over || st.card) bad(`${isPhone(s) ? "first tap" : "hover"} on 44R: ` + JSON.stringify(st));
      await tap(p, s, R); await W(400); st = await state(); if (!st.card || !st.back || st.tip) bad("44R's card doesn't open: " + JSON.stringify(st));
      await tap(p, s, "#side .ocback"); await W(300); st = await state(); if (!st.rowIn || st.back) bad("Back doesn't return to the four groups: " + JSON.stringify(st));
      if (!isPhone(s)) { await p.focus(R); await p.keyboard.press("Enter"); await W(300); st = await state(); if (!st.card) bad("Enter on 44R doesn't open its card"); }
    }
    await p.evaluate(() => SIDE.close());
    // one tap: the first search result for "OPCF", and Today's "OPCFs in four groups" link, open the list with the card on top
    const opened = async () => { await settle(p, 3000, () => !!document.querySelector("#side .occompact") && !document.getElementById("side").hidden); return p.evaluate(() => { const ok = !!document.querySelector("#side .occompact") && !document.getElementById("side").hidden; SIDE.close(); return ok; }); };
    await go(p, "#plan"); await p.fill("#q", "OPCF"); await W(300);
    const first = await p.evaluate(() => { const b = document.querySelector("#qres button"); return b ? b.querySelector(".tt").textContent : ""; });
    if (first !== "OPCFs in four groups") bad("search OPCF: the first result is " + first); else { await tap(p, s, "#qres button"); if (!(await opened())) bad("the first search result doesn't open the card"); }
    await go(p, "#plan"); const tl = await p.$("#opcfPlan");
    if (!tl || !(await tl.isVisible())) bad("no OPCFs in four groups link on Today"); else { await tap(p, s, "#opcfPlan"); if (!(await opened())) bad("Today's link doesn't open the card"); }
    console.log(`      ${r.n} forms, all on the card; side panel ${side ? "same chips" : "-"}; OPCF list, search and Today open the card`);
  },
  // task 415: "Coverage B" is a detached structure in a home question and personal and advertising injury in a CGL one. A tapped term gets a card
  // only from its own question's kind of policy: the home coverages card (never the CGL one) under a home question; the CGL card under a CGL
  // question; with no question to go by, no card for a lettered coverage; the OPCF term keeps its four-groups card.
  "Term panel: a lettered coverage gets only its own policy's card (task 415)": async (p, s, bad) => {
    await go(p, "#practice");
    for (const [d, stem, want] of [["hab", /The Coverage B limit is often set as a percentage of/, false], ["com", /A competitor sues a retailer for copying its slogan/, true]]) {
      const id = await p.evaluate(([d, src]) => { const q = Q.find(q => q.d === d && new RegExp(src).test(q.q)); if (!q) return ""; topic = "all"; setMode("practice"); deck = [q]; i = 0; right = 0; render(); return qid(q.q); }, [d, stem.source]);
      if (!id) { bad(`no ${d} question for this check`); continue; }
      await settle(p, 800); await tap(p, s, "#quiz .opt"); await settle(p, 800);
      const has = await p.evaluate(() => { const a = [...document.querySelectorAll("#quiz .explain abbr.ab")].find(a => a.textContent.trim() === "Coverage B"); if (a) a.setAttribute("data-t415", ""); return !!a; });
      if (!has) { bad(`${d}: no dotted "Coverage B" in the explanation`); continue; }
      await p.locator("#quiz .explain abbr[data-t415]").scrollIntoViewIfNeeded(); await tap(p, s, "#quiz .explain abbr[data-t415]");
      await settle(p, 2000, () => !document.getElementById("side").hidden && /Coverage B/.test(document.getElementById("sideT").textContent));
      const r = await p.evaluate(() => { const S = document.getElementById("side"); const f = [...S.querySelectorAll(".figt, .sp .spt")].map(x => x.textContent.trim()); SIDE.close(); return { figs: f }; });
      const cgl = r.figs.some(f => /Commercial liability \(CGL\)/.test(f)), home = r.figs.some(f => /^HOME COVERAGES/i.test(f));
      if (cgl !== want || home === want) bad(`${d} question ${id}: ${r.figs.join("; ") || "no card"} (want the ${want ? "CGL" : "home coverages"} card only)`);
    }
    const none = await p.evaluate(() => { SIDE.term("Coverage B", "Buildings not attached to the house: a detached garage, shed or fence.", document.querySelector("#v-course") || document.body); const f = [...document.querySelectorAll("#side .figt")].map(x => x.textContent); SIDE.close(); return f; });
    if (none.some(f => /CGL/.test(f))) bad("with no question, Coverage B still gets the CGL card");
    const opcf = await p.evaluate(() => { SIDE.term("OPCF", "Ontario Policy Change Form", document.querySelector("#v-course") || document.body); const f = [...document.querySelectorAll("#side .figt")].map(x => x.textContent); SIDE.close(); return f; });
    if (!opcf.some(f => /Endorsements in four groups/.test(f))) bad("the OPCF term lost its four-groups card");
  },
  // task 418: a lesson part copied into the side panel (the picture under a term) brings its 👍/👎 row; the copy must work like the page's:
  // 👎 is pressed and stored under the part's own id (one entry, the page's row shows it too), the "what was unclear" reasons open, 👍 works.
  "Votes: the 👍/👎 under a picture in the side panel work and count once (task 418)": async (p, s, bad) => {
    await go(p, "#night"); await settle(p, 4000, () => !!document.querySelector("#v-night .nbody li"));
    // the learner's way in: a tap on the dotted "Basic, broad, comprehensive" on #night
    const has = await p.evaluate(() => { localStorage.removeItem("ribo-votes"); const a = [...document.querySelectorAll("#v-night abbr")].find(x => /^basic, broad, comprehensive$/i.test(x.textContent.trim())); if (a) a.dataset.t418 = "1"; return !!a; });
    if (!has) { bad("no dotted 'Basic, broad, comprehensive' on #night"); return; }
    await p.locator("abbr[data-t418]").scrollIntoViewIfNeeded(); await tap(p, s, "abbr[data-t418]");
    await settle(p, 2500, () => !!document.querySelector("#side .vote .vdn"));
    const id = await p.evaluate(() => { const v = document.querySelector("#side .vote"); return v ? v.dataset.vote : ""; });
    if (!id) { bad("no vote row under the panel's picture"); return; }
    await p.locator("#side .vote .vdn").scrollIntoViewIfNeeded(); await tap(p, s, "#side .vote .vdn"); await W(200);
    const st = () => p.evaluate(id => { const sel = `.vote[data-vote="${CSS.escape(id)}"]`, side = document.querySelector("#side " + sel), page = document.querySelector("#v-course " + sel), all = JSON.parse(localStorage.getItem("ribo-votes") || "{}");
      return { v: (all[id] || {}).v, n: Object.keys(all).length, dn: side.querySelector(".vdn").getAttribute("aria-pressed"), up: side.querySelector(".vup").getAttribute("aria-pressed"), why: !side.querySelector(".vwhy").hidden,
        page: page ? page.querySelector(".vdn").getAttribute("aria-pressed") + "/" + page.querySelector(".vup").getAttribute("aria-pressed") : "none" }; }, id);
    let r = await st(); if (r.v !== -1 || r.n !== 1 || r.dn !== "true" || !r.why || r.page !== "true/false") bad("👎 in the panel: " + JSON.stringify(r));
    await tap(p, s, "#side .vote .vwhy button"); await W(150);
    const why = await p.evaluate(id => (JSON.parse(localStorage.getItem("ribo-votes") || "{}")[id] || {}).why || [], id); if (!why.length) bad("the reason after 👎 isn't saved");
    await tap(p, s, "#side .vote .vup"); await W(200); r = await st(); if (r.v !== 1 || r.n !== 1 || r.up !== "true" || r.dn !== "false" || r.page !== "false/true") bad("👍 in the panel: " + JSON.stringify(r));
    await p.evaluate(() => { localStorage.removeItem("ribo-votes"); SIDE.close(); });
    console.log(`      ${id}: 👎, a reason and 👍 in the panel, one entry, the page row follows`);
  },
  // task 419: "Policy forms: how wide is the coverage?" is a picture that plays: two rules, then the rug walks through Basic, Broad and
  // Comprehensive. Read off the drawing: 0, 1, 2 parts on all risks; the rug ✓ only under Comprehensive; on the course, the Map and the
  // side panel's copy (its Play again starts over); each caption at most 6 words; nothing runs off a phone screen.
  "Policy forms picture: two rules, the rug through three forms (task 419)": async (p, s, bad) => {
    await go(p, "#course");
    const look = sel => p.evaluate(sel => [...document.querySelectorAll(sel)].map(el => { const cols = [...el.querySelectorAll(".pfc")];
        return { names: cols.map(c => c.querySelector(".pfn").textContent.replace(/\u00ad/g, "")).join("|"), ar: cols.map(c => c.querySelectorAll(".pfk.ar").length).join(""),
          res: cols.map(c => c.querySelector(".pfres").textContent).join(""), rules: el.querySelectorAll(".pfrule").length,
          out: [...el.querySelectorAll(".pfc,.pfrule")].some(x => x.getBoundingClientRect().right > document.documentElement.clientWidth + 1) }; }), sel);
    const page = await look("#v-course [data-pfm], #v-map [data-pfm]");
    if (page.length !== 2) bad(`${page.length} pictures on the course and the Map (want 2)`);
    for (const r of page) if (r.names !== "Basic|Broad|Comprehensive" || r.ar !== "012" || r.res !== "✗✗✓" || r.rules !== 2 || r.out) bad("picture: " + JSON.stringify(r));
    const caps = await p.evaluate(() => PFORMS.CAPS.filter(c => c.replace(/^\d+\.\s*|[✓✗:]/g, " ").trim().split(/\s+/).length > 6));
    if (caps.length) bad("captions over 6 words: " + caps.join(" / "));
    if (await p.evaluate(() => !!document.querySelector("#v-course .forms .pill.np, #v-map .forms .pill.np"))) bad("the old table is still there");   // other Map tables use .forms too
    await go(p, "#night"); await settle(p, 4000, () => !!document.querySelector("#v-night .nbody li"));
    const has = await p.evaluate(() => { const a = [...document.querySelectorAll("#v-night abbr")].find(x => /^basic, broad, comprehensive$/i.test(x.textContent.trim())); if (a) a.dataset.t419 = "1"; return !!a; });
    if (!has) bad("no dotted 'Basic, broad, comprehensive' on #night");
    else { await p.locator("abbr[data-t419]").scrollIntoViewIfNeeded(); await tap(p, s, "abbr[data-t419]"); }
    await settle(p, 2500, () => !!document.querySelector("#side [data-pfm]"));
    const side = await look("#side [data-pfm]"); if (!side.length || side[0].ar !== "012" || side[0].res !== "✗✗✓") bad("side panel copy: " + JSON.stringify(side));
    else { await p.locator("#side [data-pf='again']").scrollIntoViewIfNeeded(); await tap(p, s, "#side [data-pf='again']"); await W(300);
      const st = await p.evaluate(() => { const el = document.querySelector("#side [data-pfm]"); return { step: el.dataset.step, cap: el.querySelector(".pfcap").textContent,
        hidden: [...el.querySelectorAll(".pfres")].filter(x => getComputedStyle(x).visibility === "hidden").length }; });
      if (st.step !== "0" || !/^1\./.test(st.cap) || st.hidden !== 3) bad("Play again in the panel: " + JSON.stringify(st)); }
    const wide = await p.evaluate(() => { const w = document.documentElement.scrollWidth > innerWidth + 1; SIDE.close(); return w; }); if (wide) bad("sideways scroll");
    console.log(`      ${page.length} pictures + the panel copy: 0/1/2 on all risks, the rug ✗ ✗ ✓`);
  },
  // task 420: the panel's resize handle is a divider line with a ⋮⋮ grip, not a grey bar like a scrollbar: the grip is there, the cursor
  // is col-resize, the title says "Drag to resize"; a drag changes the width, a double-click puts it back; a phone has no handle.
  "Side panel: the resize handle is a grip; drag resizes, double-click resets (task 420)": async (p, s, bad) => {
    await go(p, "#course"); await p.evaluate(() => { localStorage.removeItem("ribo-side-w"); SIDE.term("Deductible", ""); }); await settle(p, 800);
    const g = await p.evaluate(() => { const e = document.querySelector("#side .sidegrip"), k = e && e.querySelector(".sidegripk"), r = e && e.getBoundingClientRect();
      return e ? { shown: getComputedStyle(e).display !== "none" && r.height > 100, grip: !!k && k.textContent === "⋮⋮" && k.getBoundingClientRect().height > 30, cursor: getComputedStyle(e).cursor, title: e.title, label: e.getAttribute("aria-label"),
        w: parseFloat(getComputedStyle(document.getElementById("side")).width), x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; });
    if (isPhone(s)) { if (g && g.shown) bad("a phone shows the handle"); await p.evaluate(() => SIDE.close()); return; }
    if (!g || !g.shown || !g.grip || g.cursor !== "col-resize" || !/^Drag to resize/.test(g.title) || !g.label) { bad("handle: " + JSON.stringify(g)); await p.evaluate(() => SIDE.close()); return; }
    await p.mouse.move(g.x, g.y); await p.mouse.down(); await p.mouse.move(g.x - 60, g.y, { steps: 4 }); await p.mouse.move(g.x - 120, g.y, { steps: 4 }); await p.mouse.up(); await W(200);
    const w1 = await p.evaluate(() => parseFloat(getComputedStyle(document.getElementById("side")).width));
    if (!(w1 > g.w + 60)) bad(`a drag of 120 px left: width ${g.w} → ${w1}`);
    await p.dblclick("#side .sidegrip"); await W(200);
    const w2 = await p.evaluate(() => parseFloat(getComputedStyle(document.getElementById("side")).width));
    if (Math.abs(w2 - g.w) > 2) bad(`double-click: width ${w1} → ${w2}, default ${g.w}`);
    await p.evaluate(() => { localStorage.removeItem("ribo-side-w"); SIDE.close(); });
    console.log(`      width ${g.w} → ${w1} after a drag → ${w2} after a double-click`);
  },
  // task 417: "anywhere in the world" is a claim about where a policy applies; it stays only where the line names its source (a law section,
  // or a wording it was checked against). Also the Coverage E household line, which has no source. Questions (practice and every mock,
  // parked ones left out), their explanations, topics, glossary, cards, the course and Map pages, #night and #last.
  "No unsourced 'anywhere in the world' or Coverage E household rule in study text (task 417)": async (p, s, bad) => {
    if (s !== "desktop") return;
    await go(p, "#course");
    const hits = await p.evaluate(async () => {
      const W = /anywhere in the world/i, H = /liability[^.]{0,80}\b(own household|your household)/i,
        SRC = /\((OAP 1|By-Law|RIB Act|Reg\.|SABS|Insurance Act)[^)]*\)|checked against|\bOAP 1,? \d|By-Law No\. 3 s\./i, out = [];
      const bank = Q.concat(MQ).filter(q => !q.park);
      bank.forEach(q => { const all = [q.q, ...(q.o || []), q.e || ""].join(" "), note = (q.e || "") + " " + (q.s || "");
        // a wrong option may say it: the explanation then says why it's wrong, with a source
        if ((W.test(all) || H.test(all)) && !SRC.test(note)) out.push("question: " + q.q.slice(0, 70)); });
      const plain = (where, txt) => txt.split(/(?<=[.!?])\s+/).forEach(x => { if ((W.test(x) || H.test(x)) && !SRC.test(x)) out.push(where + ": " + x.slice(0, 90)); });
      (typeof TOPICS !== "undefined" ? TOPICS : []).forEach(t => plain("topic " + t[1], t[2] || ""));
      if (window.GLOSSARY) GLOSSARY.all().forEach(g => plain("glossary " + g.name, g.meaning || ""));
      (window.BOOKCARDS || []).forEach(c => plain("card", [].concat(c).join(" ")));
      ["#v-course", "#v-map"].forEach(id => { const el = document.querySelector(id); if (el) plain(id, el.textContent.replace(/\s+/g, " ")); });
      for (const f of ["night-before.html", "last-look.html"]) { const h = await (await fetch(f, { cache: "no-store" })).text(), d = new DOMParser().parseFromString(h, "text/html");
        d.querySelectorAll("script,style").forEach(x => x.remove()); plain(f, d.body.textContent.replace(/\s+/g, " ")); }
      return out; });
    hits.forEach(h => bad(h));
    console.log(`      ${hits.length} unsourced lines`);
  },
  // task 417 (part A): Share makes a link to what's on screen: open Practice question X with the term Y in the side panel, share, open
  // the link in a fresh browser (no stored progress): the same tab, question X, panel Y. The link carries only the tab, the question id,
  // the filter, the panel item and a heading: no key, name, answers or progress. A question id that is gone says "That question was updated".
  "Share: a link to the open question and panel item, nothing personal (task 417)": async (p, s, bad) => {
    await go(p, "#practice");
    const X = await p.evaluate(() => { const q = Q.find(q => q.d === "auto" && q.q.length < 120); topic = "all"; setMode("practice"); deck = [q]; i = 0; right = 0; render();
      localStorage.setItem("ribo-name-t417", "Secret Person"); const g = GLOSSARY.find("Deductible"); SIDE.term("Deductible", g ? g.meaning : ""); return { id: q.id, q: q.q }; });
    await W(400);
    // with the panel open the panel's own Share is the one to press (on a phone the panel covers the top bar); the top bar has one too
    if (!(await p.evaluate(() => !!document.querySelector("nav.tabs .sharebtn")))) bad("no Share button in the top bar");
    const sb = p.locator("#side .sharebtn");
    if (!(await sb.isVisible())) { bad("no Share button in the side panel"); return; }
    { const bb = await sb.boundingBox(); if (bb.height < 43) bad(`Share button ${Math.round(bb.height)} px high`); }
    await p.evaluate(() => { try { navigator.share = undefined; } catch (e) {} });   // headless: the copy path
    await tap(p, s, "#side .sharebtn"); await W(300);
    const said = await p.evaluate(() => { const m = document.querySelector(".sharemsg"); return m && !m.hidden ? m.textContent + "|" + ((m.querySelector("input") || {}).value || "") : ""; });
    if (!/^Link copied|^Copy this link/.test(said)) bad("no 'Link copied' after Share: " + said);
    const link = await p.evaluate(() => SHARE.link()), o = await p.evaluate(l => SHARE.dec(l.split("#s=")[1]), link);
    const keys = JSON.stringify(o).match(/"([a-z]+)":/gi).map(k => k.slice(1, -2));
    if (keys.some(k => !["v", "tab", "q", "t", "set", "p", "w", "b", "h"].includes(k))) bad("unexpected fields in the link: " + keys);
    if (/Secret Person/.test(JSON.stringify(o))) bad("the link carries the stored name");
    if (o.tab !== "practice" || o.q !== X.id || !o.p || o.p.w !== "Deductible") bad("the link's state: " + JSON.stringify(o));
    await p.evaluate(() => { localStorage.removeItem("ribo-name-t417"); SIDE.close(); });
    // open it in a fresh browser
    const c2 = await p.context().browser().newContext({ viewport: p.viewportSize(), hasTouch: isPhone(s), isMobile: isPhone(s), serviceWorkers: "block" }), p2 = await c2.newPage();
    try {
      await p2.goto(link); await W(2500);
      const r = await p2.evaluate(() => ({ hash: location.hash, q: (document.querySelector("#quiz .qtext") || {}).textContent || "", side: !document.getElementById("side").hidden, term: (document.getElementById("sideT") || {}).textContent }));
      if (r.hash !== "#practice" || !r.q.includes(X.q.slice(0, 50)) || !r.side || r.term !== "Deductible") bad("the link opened " + JSON.stringify(r));
      const gone = link.split("#s=")[0] + "#s=" + await p.evaluate(() => { const o = SHARE.state(); o.q = "zzzzzz"; delete o.p; return SHARE.enc(o); });
      await p2.goto("about:blank"); await p2.goto(gone); await W(2000);
      const g = await p2.evaluate(() => ({ hash: location.hash, msg: (document.querySelector(".sharemsg") || {}).textContent || "" }));
      if (g.hash !== "#practice" || !/That question was updated/.test(g.msg)) bad("a gone question: " + JSON.stringify(g));
    } finally { await c2.close(); }
    console.log(`      shared ${o.tab}, question ${o.q}, panel ${o.p.w}; the fresh browser opened the same`);
  },
  // task 416: a tap that changes a picture's line reads that line only (Read to me's voice), the last of quick taps wins; a picture's title
  // (tapped or selected) or Play again plays its steps with the voice, each step after the line before. Speech is faked: the text is recorded.
  "Picture voice: a tapped line is read alone; the title or Play again plays the steps with their captions (task 416)": async (p, s, bad) => {
    await go(p, "#practice");
    const fake = () => p.evaluate(() => { window.__spoken = []; const sy = speechSynthesis; if (window.riboTTS) { riboTTS.find = () => null; riboTTS.load = () => Promise.resolve(null); } riboVoice.can = () => true;   // a test browser has no voices
      sy.speak = u => { window.__spoken.push(u.text); setTimeout(() => { if (u.onstart) u.onstart({}); setTimeout(() => { if (u.onend) u.onend({}); }, 700); }, 20); }; sy.cancel = () => {}; });
    const show = id => p.evaluate(id => { const q = Q.find(q => qid(q.q) === id); if (!q) return false; deck = [q, Q[0]]; i = 0; answered = false; render();
      document.querySelector(`#quiz .opts .opt[data-oi="${q.a}"]`).click(); return true; }, id);
    const spoken = () => p.evaluate(() => window.__spoken.join(" "));
    const sp = t => p.evaluate(t => window.riboTTS.speakable(String(t).replace(/\s+/g, " ").trim()), t);
    // 1. Home coverages A to H: Read to me on, tap C, then F and G quickly
    if (!(await show("7efgyi"))) return bad("the Home coverages question is gone"); await W(500); await fake();
    if (!(await p.locator("#quiz .sp.cv").count())) return bad("no Home coverages picture under the answer");
    await p.evaluate(() => document.querySelector(".gfab").click()); await W(900);
    await p.evaluate(() => { window.__spoken = []; });
    await tap(p, s, '#quiz .sp.cv .cvx[data-k="2"]'); await W(1200);
    const c = await p.evaluate(() => ({ line: document.querySelector("#quiz .sp.cv .cvd").textContent, paused: guide.on && guide.paused, bar: !document.querySelector(".gbar").hidden }));
    const cs = await spoken(), cw = await sp(c.line);
    if (!/^Coverage C|Belongings|C\b/i.test(c.line) && !c.line) bad("tapping C shows no line");
    if (cs !== cw) bad("tap C: spoken '" + cs.slice(0, 80) + "', shown '" + cw.slice(0, 80) + "'");
    if (!c.paused || !c.bar) bad("Read to me did not pause with its bar kept: " + JSON.stringify(c));
    await p.evaluate(() => { window.__spoken = []; });
    await tap(p, s, '#quiz .sp.cv .cvx[data-k="5"]'); await tap(p, s, '#quiz .sp.cv .cvx[data-k="6"]'); await W(1500);
    const g = await p.evaluate(() => document.querySelector("#quiz .sp.cv .cvd").textContent), gs = await spoken(), gw = await sp(g);
    if (gs !== gw) bad("F then G: spoken '" + gs.slice(0, 90) + "', want only G '" + gw.slice(0, 60) + "'");
    await p.evaluate(() => { const b = document.querySelector('.gbar [data-g="stop"]'); if (b) b.click(); });
    // 2. Subrogation: select the title, then Play again
    await go(p, "#practice"); if (!(await show("1y8lwk8"))) return bad("the subrogation question is gone"); await W(400); await fake();
    const el = '#quiz .sp:has(.spt)';
    const ok = await p.evaluate(() => { const t = [...document.querySelectorAll("#quiz .sp .spt")].find(x => /SUBROGATION/i.test(x.textContent)); if (!t) return false;
      t.closest(".sp").id = "sub416"; const r = document.createRange(); r.selectNodeContents(t); getSelection().removeAllRanges(); getSelection().addRange(r); return true; });
    if (!ok) return bad("no SUBROGATION picture");
    await W(1000);   // the selection settles (350 ms), then the voice waits 250 ms after its cancel (Chrome drops a line sent sooner)
    const a = await p.evaluate(() => { const e = document.getElementById("sub416"), c = e.querySelector(".sps.cur .spc"); return { step: e.dataset.step, voiced: e.classList.contains("voiced"), cap: c && c.innerText, said: window.__spoken.join(" "), side: !document.getElementById("side").hidden && document.getElementById("sideT").textContent }; });
    if (a.step !== "1" || !a.voiced) bad("selecting the title did not start a voiced play at step 1: " + JSON.stringify(a));
    else if (a.said !== (await sp(a.cap))) bad("step 1 spoken '" + a.said + "' for caption '" + a.cap + "'");
    if (a.side && /subrogation/i.test(a.side)) bad("selecting the picture title opened the side panel term");
    const b2 = await p.evaluate(() => document.getElementById("sub416").dataset.step);
    if (b2 !== "1") bad("step 2 came before step 1's line ended (step " + b2 + ")");
    await W(1900);
    const c2 = await p.evaluate(() => { const e = document.getElementById("sub416"); return { step: e.dataset.step, n: window.__spoken.length }; });
    if (c2.step !== "2" || c2.n < 2) bad("step 2 did not follow with its line: " + JSON.stringify(c2));
    await p.evaluate(() => getSelection().removeAllRanges());
    await tap(p, s, "#sub416 [data-sp=again]"); await W(700);
    const d = await p.evaluate(() => { const e = document.getElementById("sub416"), c = e.querySelector(".sps.cur .spc"); return { step: e.dataset.step, last: window.__spoken[window.__spoken.length - 1], cap: c && c.innerText }; });
    if (d.step !== "1" || d.last !== (await sp(d.cap))) bad("Play again did not restart at step 1 with its line: " + JSON.stringify(d));
    await p.evaluate(() => document.getElementById("sub416").STEP.go(0));
  },
  // task 412: ← and → in the panel's header step through what it showed in this visit (the in-panel "← Back to" is the same step);
  // a new view drops the forward steps; both ends disabled; Alt+arrows; closing starts again; the browser's own history is untouched.
  "Side panel: back and forward through what it showed, like a browser (task 412)": async (p, s, bad) => {
    await go(p, "#course");
    const h0 = await p.evaluate(() => [history.length, location.hash]);
    const st = () => p.evaluate(() => ({ head: document.getElementById("sideT").textContent.trim(), b: document.querySelector("#side .sidenb").disabled, f: document.querySelector("#side .sidenf").disabled, n: SIDE.history().length }));
    await p.evaluate(() => SIDE.term("Subrogation", (GLOSSARY.find("Subrogation") || {}).meaning || "")); await W(400);
    let a = await st(); if (a.head !== "Subrogation" || !a.b || !a.f) bad("A: " + JSON.stringify(a));
    const ind = await p.evaluate(() => { const x = [...document.querySelectorAll("#side .sidebody abbr.ab")].find(x => x.dataset.g === "Indemnity"); if (x) x.id = "ab412"; return !!x; });
    if (!ind) return bad("no Indemnity word inside the Subrogation card");
    await tap(p, s, "#ab412"); await W(400);
    a = await st(); if (a.head !== "Indemnity" || a.b || !a.f) bad("B from inside A: " + JSON.stringify(a));
    if (await p.locator("#side .sideret").count()) { await tap(p, s, "#side .sideret"); await W(400); a = await st();
      if (a.head !== "Subrogation" || a.f || a.n !== 2) bad("the in-panel '← Back to' is not the same step: " + JSON.stringify(a));
      await tap(p, s, "#side .sidenf"); await W(400); }
    await p.evaluate(() => SOURCE.law("reg991", "20", null)); await W(900);
    a = await st(); const law = a.head; if (/^(Subrogation|Indemnity)$/.test(law) || a.b || !a.f || a.n !== 3) bad("C, a law section: " + JSON.stringify(a));
    await tap(p, s, "#side .sidenb"); await W(500); a = await st(); if (a.head !== "Indemnity" || a.f) bad("Back once: " + JSON.stringify(a));
    await tap(p, s, "#side .sidenb"); await W(500); a = await st(); if (a.head !== "Subrogation" || !a.b || a.f) bad("Back twice: " + JSON.stringify(a));
    await tap(p, s, "#side .sidenf"); await W(500); a = await st(); if (a.head !== "Indemnity" || a.b || a.f) bad("Forward: " + JSON.stringify(a));
    await p.evaluate(() => SIDE.term("Deductible", (GLOSSARY.find("Deductible") || {}).meaning || "")); await W(400);
    a = await st(); if (!/^Deductible/.test(a.head) || !a.f || a.n !== 3) bad("opening a new one did not drop Forward: " + JSON.stringify(a));
    if (!isPhone(s)) { await p.focus("#sideT"); await p.keyboard.press("Alt+ArrowLeft"); await W(400); a = await st(); if (a.head !== "Indemnity") bad("Alt+← did not go back: " + a.head);
      await p.keyboard.press("Alt+ArrowRight"); await W(400); a = await st(); if (!/^Deductible/.test(a.head)) bad("Alt+→ did not go forward: " + a.head); }
    await p.evaluate(() => SIDE.close()); await W(300); await p.evaluate(() => SIDE.term("Premium", (GLOSSARY.find("Premium") || {}).meaning || "")); await W(400);
    a = await st(); if (!a.b || !a.f || a.n !== 1) bad("after close and reopen the history did not start again: " + JSON.stringify(a));
    const sz = await p.evaluate(() => { const b = document.querySelector("#side .sidenb").getBoundingClientRect(); return [b.width, b.height]; });
    if (isPhone(s) && (sz[0] < 44 || sz[1] < 44)) bad("phone: the ← button is " + sz.join("×") + " px");
    const h1 = await p.evaluate(() => [history.length, location.hash]);
    if (h1[0] !== h0[0] || h1[1] !== h0[1]) bad("the browser's own history changed: " + JSON.stringify([h0, h1]));
    await p.evaluate(() => SIDE.close());
  },
  // task 413: ☆ pins what the panel shows; each pin is a tab under the five, opened as a 412 step, saved on reload; "OPCFs in four groups"
  // is pinned once for everyone and stays unpinned; a picture or explanation under a question has ⧉ (open in the panel) and ☆, drawn again
  // from the question; a pin whose question is gone says "moved" and can be unpinned; many pins scroll; phone buttons 44 px.
  // task 532, row 4: a tap on ☆ only changed the star; where the pin went was not said
  "Pins: a tapped ☆ says so beside it, and See pins opens the panel (task 532)": async (p, s, bad) => {
    await go(p, "#practice"); await p.evaluate(() => localStorage.removeItem("ribo-pins")); await p.reload(); await W(1500);
    await p.evaluate(() => { const q = Q.find(q => qid(q.q) === "7efgyi"); deck = [q, Q[0]]; i = 0; answered = false; render(); document.querySelector(`#quiz .opts .opt[data-oi="${q.a}"]`).click(); }); await W(900);
    for (const at of ["#quiz .qpic", "#quiz .fb > .explain"]) {
      await p.evaluate(at => document.querySelector(at + " .picpin").scrollIntoView({ block: "center", behavior: "instant" }), at); await W(200); const y0 = await p.evaluate(at => document.querySelector(at + " .picpin").getBoundingClientRect().top, at);
      await tap(p, s, at + " .picpin"); await W(400);
      const r = await p.evaluate(at => { const l = document.querySelector(at + " .pinsay"), b = document.querySelector(at + " .picpin").getBoundingClientRect(); if (!l || !l.getClientRects().length) return null; const q = l.getBoundingClientRect(), g = l.querySelector("button").getBoundingClientRect(), e = document.elementFromPoint(g.left + g.width / 2, g.top + g.height / 2);
        return { t: l.textContent.replace(/\s+/g, " ").trim(), role: l.getAttribute("role"), gap: Math.round(Math.max(q.top - b.bottom, b.top - q.bottom, b.left - q.right, 0)), left: Math.round(q.left), right: Math.round(innerWidth - q.right), h: Math.round(g.height), hit: l.contains(e), lines: Math.round(q.height), star: b.top }; }, at);
      if (!r) { bad(`${at}: nothing says the pin was made`); continue; }
      if (r.t !== "Pinned. See pins" || r.role !== "status") bad(`${at}: it says "${r.t}"`); if (r.gap > 12 || r.left < 0 || r.right < 0 || !r.hit || r.lines > 60) bad(`${at}: the line is not beside the star: ${JSON.stringify(r)}`); if (isPhone(s) && r.h < 44) bad(`${at}: See pins is ${r.h}px tall`); if (Math.abs(r.star - y0) > 1) bad(`${at}: the star moved ${r.star - y0}px under the finger`);
      await tap(p, s, at + " .pinsay button"); await W(700);
      const o = await p.evaluate(() => { const d = document.getElementById("side"); d.classList.remove("tabsout"); return { open: !d.hidden, pins: [...d.querySelectorAll(".pinopen")].filter(e => e.getClientRects().length).length, on: (d.querySelector(".pinopen.on") || { title: "" }).title, say: !!document.querySelector(".pinsay") }; });
      if (!o.open || o.pins < 2 || !o.on || o.say) bad(`${at}: See pins: ${JSON.stringify(o)}`); await p.evaluate(() => SIDE.close()); await W(200);
      // the second tap takes the pin away, and the line with it; so does a while
      await tap(p, s, at + " .picpin"); await W(300); if (await p.$(".pinsay")) bad(`${at}: unpinned, the line still says Pinned`);
      await tap(p, s, at + " .picpin"); await W(300); if (!(await p.$(at + " .pinsay"))) bad(`${at}: pinned again, nothing says so`); await W(7000); if (await p.$(".pinsay")) bad(`${at}: the line never goes away`);
    }
    if (/Pinned/.test(await p.evaluate(() => document.querySelector("#quiz .fb > .explain span") ? document.querySelector("#quiz .fb > .explain > span").textContent : ""))) bad("the line is part of the explanation's text");
  },
  "Pins: header ☆, tabs under the five, OPCF starter, pictures and explanations, moved, reload (task 413)": async (p, s, bad) => {
    const errs = [], onErr = e => errs.push(e.message); p.on("pageerror", onErr);
    await go(p, "#practice"); await p.evaluate(() => localStorage.removeItem("ribo-pins")); await p.reload(); await W(1500);
    const pins = () => p.evaluate(() => SIDE.pins());
    const rail = () => p.evaluate(() => document.getElementById("side").classList.remove("tabsout"));   // the rail slides out on a wide screen until the mouse comes near
    let ps = await pins(); if (ps.length !== 1 || ps[0].title !== "OPCFs in four groups") bad("a fresh profile does not show the OPCF starter pin: " + JSON.stringify(ps));
    await p.evaluate(() => SIDE.term("Subrogation", (GLOSSARY.find("Subrogation") || {}).meaning || "")); await W(400);
    await rail();
    await tap(p, s, '#side .pinopen[data-pin="opcf|null"]'); await W(700);
    if (!/OPCF/.test(await p.locator("#sideT").textContent())) bad("the OPCF pin did not open the OPCFs: " + await p.locator("#sideT").textContent());
    if (await p.locator("#side .sidepin").getAttribute("aria-pressed") !== "true") bad("the header ☆ is not ★ on a pinned view");
    await tap(p, s, "#side .sidenb"); await W(400); if ((await p.locator("#sideT").textContent()).trim() !== "Subrogation") bad("a pinned tab is not a history step: Back did not return to the term");
    await tap(p, s, "#side .sidepin"); await W(300); ps = await pins(); if (!ps.some(x => x.t === "term" && /Subrogation/.test(x.title))) bad("the header ☆ did not pin the term: " + JSON.stringify(ps));
    await rail(); await tap(p, s, '#side .pinx[data-unpin="opcf|null"]'); await W(300);
    await p.reload(); await W(1500); ps = await pins();
    if (ps.some(x => x.id === "opcf|null")) bad("the OPCF starter came back after unpin and reload");
    if (!ps.some(x => x.t === "term" && /Subrogation/.test(x.title))) bad("the term pin did not survive a reload");
    // a picture under a question: ☆ pins it, ⧉ opens it, the tab plays it after a reload
    const show = id => p.evaluate(id => { const q = Q.find(q => qid(q.q) === id); if (!q) return false; deck = [q, Q[0]]; i = 0; answered = false; render();
      document.querySelector(`#quiz .opts .opt[data-oi="${q.a}"]`).click(); return true; }, id);
    if (!(await show("7efgyi"))) return bad("the Home coverages question is gone"); await W(600);
    await p.evaluate(() => { if (window.riboVoice) riboVoice.can = () => false; });
    if (!(await p.locator("#quiz .qpic .sphd .pictools .picpin").count())) return bad("no ☆ in the picture's header next to Play again");
    if (!(await p.locator("#quiz .fb > .explain > .pictools .picopen").count())) bad("no ⧉ on the explanation");
    const lap = await p.evaluate(() => { const t = document.querySelector("#quiz .qpic .sphd .spt").getBoundingClientRect(), b = document.querySelector("#quiz .qpic .sphd .pictools").getBoundingClientRect();
      const bs = [...document.querySelectorAll("#quiz .pictools button")].map(x => x.getBoundingClientRect()); return { over: !(b.left >= t.right || b.right <= t.left || b.top >= t.bottom || b.bottom <= t.top), min: Math.min(...bs.map(r => Math.min(r.width, r.height))) }; });
    if (lap.over) bad("the picture's ⧉ ☆ cover its title");
    if (isPhone(s) && lap.min < 44) bad("phone: a ⧉ or ☆ button is " + lap.min + " px");
    await tap(p, s, "#quiz .qpic .picpin"); await W(300);
    ps = await pins(); const pic = ps.find(x => x.t === "pic"); if (!pic || !/^Home coverages A to H$/.test(pic.title)) bad("the picture's ☆ did not pin 'Home coverages A to H': " + JSON.stringify(ps));
    await tap(p, s, "#quiz .fb > .explain .picopen"); await W(600);
    if ((await p.locator("#sideT").textContent()).trim() !== "Why not the others" || !(await p.locator("#side .sidebody .explain").count())) bad("⧉ did not open the explanation in the panel");
    await p.evaluate(() => SIDE.close());
    await p.reload(); await W(1500); ps = await pins();
    if (!ps.some(x => x.t === "pic")) return bad("the picture pin did not survive a reload");
    await p.evaluate(() => SIDE.term("Indemnity", "")); await W(300); await rail();
    await p.evaluate(id => { const b = document.querySelector(`#side .pinopen[data-pin='${id}']`); b.scrollIntoView({ block: "nearest", inline: "nearest" }); b.id = "pin413"; }, ps.find(x => x.t === "pic").id);
    await rail(); await tap(p, s, "#pin413"); await W(900);
    if (!(await p.locator("#side .sidebody .sp.cv").count())) bad("the pinned picture did not open in the panel");
    const st0 = await p.evaluate(() => (document.querySelector("#side .sp.cv") || { dataset: {} }).dataset.step);
    await W(2600); const st1 = await p.evaluate(() => (document.querySelector("#side .sp.cv") || { dataset: {} }).dataset.step);
    if (st0 === st1) bad("the pinned picture does not play in the panel (step stays " + st0 + ")");
    await tap(p, s, "#side .sidepin"); await W(300); if ((await pins()).some(x => x.t === "pic")) bad("the header ★ did not unpin the picture");
    // a pin whose question is gone: "moved", unpinnable, no error
    await p.evaluate(() => { const d = JSON.parse(localStorage.getItem("ribo-pins")); d.items.push({ id: 'pic|{"q":"zz000gone","b":"pic"}', t: "pic", arg: { q: "zz000gone", b: "pic" }, title: "Gone picture", short: "Gone picture", at: Date.now() });
      for (let k = 0; k < 10; k++) d.items.push({ id: "big|" + k, t: "big", arg: null, title: "Big " + k, short: "Big " + k, at: Date.now() }); localStorage.setItem("ribo-pins", JSON.stringify(d)); });
    await p.reload(); await W(1500); await p.evaluate(() => SIDE.term("Indemnity", "")); await W(300); await rail();
    const mv = await p.evaluate(() => { const t = [...document.querySelectorAll("#side .pintab.pingone .pinopen")]; return t.map(x => x.textContent); });
    if (mv.join() !== "moved") bad("the gone question's pin does not say 'moved': " + JSON.stringify(mv));
    const scr = await p.evaluate(() => { const e = document.querySelector("#side .sidepins"); return e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 2; });
    if (!scr) bad("12 pins do not scroll in their strip");
    await p.evaluate(() => { const b = document.querySelector("#side .pintab.pingone .pinopen"); b.scrollIntoView({ block: "nearest", inline: "nearest" }); b.id = "pinmv"; }); await rail(); await tap(p, s, "#pinmv"); await W(400);
    if ((await p.locator("#sideT").textContent()).trim() !== "Moved") bad("opening a moved pin does not say Moved");
    await tap(p, s, "#side .sidebody [data-unpin]"); await W(300);
    if ((await pins()).some(x => x.title === "Gone picture")) bad("the moved pin could not be unpinned");
    if (isPhone(s)) { const m = await p.evaluate(() => Math.min(...[...document.querySelectorAll("#side .pinopen, #side .pinx, #side .sidepin")].filter(b => b.getBoundingClientRect().width).map(b => Math.min(b.getBoundingClientRect().width, b.getBoundingClientRect().height))));
      if (m < 44) bad("phone: a pin tab or ★ is " + m + " px"); }
    await p.evaluate(() => { SIDE.close(); localStorage.removeItem("ribo-pins"); });
    p.off("pageerror", onErr); if (errs.length) bad("page errors: " + errs.slice(0, 3).join(" | "));
  },
  // task 423: a learner did the night-before page and the Quick 10, but Today's "One day to go" still said "Do this next" on step 1 with nothing ticked
  "Today, one day to go: each step is ticked when done or by hand, per exam date; Do this next moves on (task 423)": async (p, s, bad) => {
    await go(p, "#plan");
    const setUp = () => p.evaluate(() => { const d = new Date(Date.now() + 864e5), z = n => String(n).padStart(2, "0");
      const v = `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; store.set("ribo-examdate", v); $("#examDate").value = v; renderToday(); return v; });
    const ed = await setUp();
    await p.evaluate(() => { store.set("ribo-lastread", {}); const dd = log.days[today()]; if (dd && dd.r) dd.r = dd.r.filter(t => t !== "weak10"); renderToday(); });
    const st = () => p.evaluate(() => { const lis = [...document.querySelectorAll("#today ol.final>li")];
      return { n: lis.length, now: lis.findIndex(l => l.classList.contains("fnow")), done: lis.map(l => l.classList.contains("fdone") ? 1 : 0).join(""),
        sub: document.querySelector("#today .next").textContent, hand: document.querySelectorAll("#today [data-fdm]").length }; });
    let r = await st();
    if (r.n !== 3 || r.now !== 0 || r.done !== "000" || r.hand !== 3) bad(`start: ${JSON.stringify(r)}, expected 3 steps, the first "Do this next", none done, 3 hand ticks`);
    // 1: open the night-before page with its own button and read to the end
    await tap(p, s, '#today ol.final>li:nth-child(1) [data-fd]'); await W(400);
    await p.waitForFunction(() => location.hash === "#night" && document.querySelector("#v-night .nbody h2"), null, { timeout: 15000 });
    if (await p.evaluate(() => LASTREAD.done("night"))) bad("the night page counted as read before it was scrolled");
    await p.locator("#v-night .ndone").scrollIntoViewIfNeeded(); await W(600);
    if (!(await p.evaluate(() => LASTREAD.done("night")))) bad("reading the night page to its end didn't tick step 1");
    if ((await p.textContent("#v-night [data-ndone]")).indexOf("✓") < 0) bad("the night page's end button doesn't show it's read");
    await go(p, "#plan"); await setUp(); r = await st();
    if (r.done !== "100" || r.now !== 1) bad(`after the night page: ${JSON.stringify(r)}, expected step 1 done and "Do this next" on step 2`);
    // 2: a Quick 10 round that finishes
    await tap(p, s, '#today ol.final>li:nth-child(2) [data-fd]'); await W(600);
    if (!(await p.evaluate(() => topic === "weak10" && deck.length === 10))) bad("Quick 10 didn't start 10 hard-topic questions");
    await p.evaluate(() => { i = deck.length; render(); }); await W(300);   // the round's own end screen
    await go(p, "#plan"); await setUp(); r = await st();
    if (r.done !== "110" || r.now !== 2) bad(`after the Quick 10: ${JSON.stringify(r)}, expected steps 1-2 done, "Do this next" on step 3`);
    // 3: open the exam-day list
    await tap(p, s, '#today ol.final>li:nth-child(3) [data-fd]'); await W(500);
    await go(p, "#plan"); await setUp(); r = await st();
    if (r.done !== "111" || r.now !== -1 || !/All done\. Rest; light review only\./.test(r.sub)) bad(`all three: ${JSON.stringify(r)}, expected all done and "All done. Rest; light review only."`);
    // by hand: untick step 2 (open its line first), then tick it back
    await tap(p, s, '#today ol.final>li:nth-child(2) summary'); await W(200);
    await tap(p, s, '#today ol.final>li:nth-child(2) [data-fdm]'); await W(300); r = await st();
    if (r.done !== "101" || r.now !== 1 || /All done/.test(r.sub)) bad(`untick step 2 by hand: ${JSON.stringify(r)}`);
    if (!(await p.evaluate(() => document.activeElement && document.activeElement.closest("#today ol.final>li:nth-child(2)")))) bad("focus left the step that was ticked");
    await tap(p, s, '#today ol.final>li:nth-child(2) [data-fdm]'); await W(300); r = await st();
    if (r.done !== "111") bad(`tick step 2 back by hand: ${JSON.stringify(r)}`);
    // the ticks are kept per exam date, and survive a reload
    const kept = await p.evaluate(ed => Object.keys(store.get("ribo-lastread", {})[ed] || {}).sort().join(","), ed);
    if (kept !== "list,night,q10") bad(`stored for ${ed}: "${kept}"`);
    await p.reload(); await W(1200); await go(p, "#plan"); await setUp(); r = await st();
    if (r.done !== "111") bad(`after a reload: ${JSON.stringify(r)}`);
    // the last-3-days plan shows the night-before step with the same tick, and its hand tick changes Today too
    await tap(p, s, "#today [data-finalplan]"); await W(500);
    const li = 'dialog.fplan li:has([data-fpm="night"])';
    if (!(await p.locator(li).count())) bad("the plan's night-before step has no tick");
    else {
      if (!/✓ Done/.test(await p.textContent(li))) bad("the plan doesn't show the night-before step as done");
      await tap(p, s, 'dialog.fplan [data-fpm="night"]'); await W(300);
      if (/✓ Done/.test(await p.textContent(li))) bad("the plan's hand tick didn't untick it");
      await p.evaluate(() => document.querySelector("dialog.fplan").close()); r = await st();
      if (r.done !== "011" || r.now !== 0) bad(`Today after the plan's untick: ${JSON.stringify(r)}`);
    }
    // a step ticked off by hand is not ticked again by scrolling the page; "Done reading" ticks it
    await go(p, "#night"); await p.waitForFunction(() => document.querySelector("#v-night .nbody h2"), null, { timeout: 15000 });
    await p.locator("#v-night .ndone").scrollIntoViewIfNeeded(); await W(600);
    if (await p.evaluate(() => LASTREAD.done("night"))) bad("scrolling the page undid a hand untick");
    await tap(p, s, "#v-night [data-ndone]"); await W(300);
    if (!(await p.evaluate(() => LASTREAD.done("night")))) bad('"Done reading" didn\'t tick step 1');
    // the end card of a round names no step when all three are done (a learner saw "next is The night-before page")
    await p.evaluate(() => { ["night", "q10", "list"].forEach(k => LASTREAD.set(k, 1)); });
    const tn = await p.evaluate(() => { const d = document.createElement("div"); d.innerHTML = todayNext(); return d.textContent; });
    if (/next is/.test(tn)) bad(`the round's end card with all three done: "${tn}"`);
    // the step buttons are big enough to tap
    await go(p, "#plan"); await setUp();
    const small = await p.$$eval("#today [data-fdm]", bs => bs.filter(b => b.offsetParent && b.getBoundingClientRect().height < 43).length);
    if (small) bad(`${small} hand-tick buttons under 44 px`);
  },

  // task 423: a learner finished a "My mistakes" round 18/20 and saw "The 2 you got wrong" with nothing under it
  "Practice: a My mistakes round with 2 wrong lists those 2 under its end card (task 423)": async (p, s, bad) => {
    await go(p, "#practice");
    await p.evaluate(() => { const qs = Q.slice(0, 20);   // 20 questions on the mistakes list
      qs.forEach(q => { stats[q.id] = { s: 1, c: 0, w: 1, k: 0 }; }); store.set("ribo-stats", stats);
      });
    const n0 = await p.evaluate(() => mistakes().length);
    if (n0 < 20) { bad(`setup: only ${n0} on the mistakes list`); return; }
    await p.evaluate(() => { topic = "review"; setMode("practice"); buildFilters(); start(); });
    await W(300);
    if (!(await p.evaluate(() => topic === "review" && deck.length >= 2))) { bad("the My mistakes round didn't start"); return; }
    const len = await p.evaluate(() => deck.length);
    for (let k = 0; k < len; k++) {   // two wrong, the rest right: picked by tapping the real option buttons
      const wrong = k < 2;
      await p.evaluate(w => { const q = deck[i], b = [...document.querySelectorAll("#quiz .opt")].find(x => (+x.dataset.oi === q.a) !== w); b.setAttribute("data-t423", ""); }, wrong);
      await p.locator("#quiz .opt[data-t423]").evaluate(b => b.scrollIntoView({ block: "center" }));
      await tap(p, s, "#quiz .opt[data-t423]"); await W(80);
      await tap(p, s, "#next"); await W(80);
    }
    await W(300);
    const r = await p.evaluate(() => { const d = document.querySelector("#quiz details.rmiss"); if (!d) return null;
      const rows = [...d.querySelectorAll(".rmlist>details.miss")];
      return { head: d.querySelector("summary").textContent, open: d.open, rows: rows.length, shown: rows.filter(x => x.offsetHeight > 20 && x.textContent.trim().length > 20).length }; });
    if (!r) bad("no list of misses on the end card");
    else if (r.rows !== 2 || r.shown !== 2 || !r.open || !/The 2 you got wrong/.test(r.head)) bad(`end card: ${JSON.stringify(r)}, expected "The 2 you got wrong" open with 2 rows showing`);
    else console.log(`      ${r.head}: ${r.shown} rows showing`);
  },

  // a card opened from the four groups is its own step in the panel's ← →: "← Back to the four groups" goes to the four groups, not to the
  // view before the OPCF list; the header's ← does the same; opened directly (a pin), Back opens the four groups
  "OPCF card: Back to the four groups is the panel's own back step (tasks 410, 412)": async (p, s, bad) => {
    await go(p, "#course");
    const st = () => p.evaluate(() => { const b = document.querySelector("#side .sidebody").getBoundingClientRect(), c = document.getElementById("oc-44R"), r = document.querySelector('#side .ocrow[data-ocrow="44R"]'), cr = c && c.getBoundingClientRect(), rr = r && r.getBoundingClientRect();
      return { head: document.getElementById("sideT").textContent.trim(), card: !!cr && cr.top >= b.top - 2 && cr.top < b.top + b.height * 0.6, row: !!rr && rr.top >= b.top - 2 && rr.bottom <= b.bottom + 2, back: document.querySelectorAll("#side .ocback").length,
        focus: r && document.activeElement === r, hist: SIDE.history().map(h => h.t + (h.cur ? "*" : "")).join(" ") }; });
    const openCard = async () => { const R = '#side .ocrow[data-ocrow="44R"]'; await p.locator(R).scrollIntoViewIfNeeded(); await tap(p, s, R); await W(250); if (isPhone(s)) { await tap(p, s, R); await W(250); } await W(200); };
    await p.evaluate(() => { SIDE.term("Subrogation", (GLOSSARY.find("Subrogation") || {}).meaning || ""); }); await W(300);
    await p.evaluate(() => SIDE.opcf()); await W(300); await openCard();
    let a = await st(); if (!a.card || a.back !== 1 || !/^OPCF 44R/.test(a.head) || a.hist !== "term opcf opcf*") bad("44R opened from the four groups: " + JSON.stringify(a));
    await tap(p, s, "#side .ocback"); await W(500);
    a = await st(); if (!a.row || a.back || !a.focus || a.head !== "Endorsements (OPCF)" || a.hist !== "term opcf* opcf") bad("Back from 44R: " + JSON.stringify(a) + ", expected the four groups at its row");
    await tap(p, s, "#side .sidenf"); await W(500); a = await st(); if (!a.card || a.back !== 1) bad("header → doesn't show the card again: " + JSON.stringify(a));
    await tap(p, s, "#side .sidenb"); await W(500); a = await st(); if (!a.row || a.back) bad("header ← from the card: " + JSON.stringify(a));
    await tap(p, s, "#side .sidenb"); await W(400); a = await st(); if (a.head !== "Subrogation") bad("a second ← should reach the term: " + JSON.stringify(a));
    await p.evaluate(() => { SIDE.close(); SIDE.open("opcf", { oc: "44R" }); }); await W(400); a = await st(); if (!a.card || a.hist !== "opcf*") bad("the card opened directly: " + JSON.stringify(a));
    await tap(p, s, "#side .ocback"); await W(500); a = await st(); if (a.head !== "Endorsements (OPCF)" || a.back || !a.focus) bad("Back from a card opened directly: " + JSON.stringify(a));
    const wide = await p.evaluate(() => { SIDE.open("opcf", { oc: "44R" }); const h = document.getElementById("sideT"); return [document.documentElement.scrollWidth - innerWidth, h.scrollWidth - h.clientWidth]; }); if (wide[0] > 0 || wide[1] > 0) bad(`page ${wide[0]} px too wide, heading ${wide[1]} px over its box`);
  },

  // task 424: a learner couldn't tell what the retroactive date does: claims-made's two tests in words, then one covered and one not covered
  // example with dates, under the picture (course and Map) and in the claims-made questions' step picture; the glossary says it plainly
  "Claims-made: two tests and a dated example, covered and not covered; retroactive date in plain words (task 424)": async (p, s, bad) => {
    for (const v of ["#course", "#map"]) {
      await go(p, v); const V = "#v-" + v.slice(1), n = await p.locator(V + " .cmtwo").count(); if (n !== 1) { bad(`${v}: ${n} two-test boxes`); continue; }
      await p.evaluate(V => { const e = document.querySelector(V + " .cmtwo"); for (let d = e.parentElement.closest("details"); d; d = d.parentElement.closest("details")) d.open = true; }, V); await W(200);
      const b = p.locator(V + " .cmtwo"); await b.scrollIntoViewIfNeeded();
      if (await b.locator("ol>li").count() !== 2) bad(v + ": not two tests");
      if (!(await p.evaluate(V => { const g = [...document.querySelectorAll(V + ' g[data-box="Claims-made"]')][0]; return g && /if both tests pass/.test(g.textContent); }, V))) bad(v + ": the picture's label names only one test");
      if (!/someone asks to be paid for a loss/.test(await b.locator("ol>li").first().innerText())) bad(v + ": \"claim made\" isn't in plain words");
      if (!/Many policies also ask for a third thing: the claim must be reported to the insurer/.test((await b.innerText()).replace(/\s+/g, " "))) bad(v + ": nothing says that many policies need the claim reported to the insurer");
      if (await b.locator(".cmex").evaluate(d => d.open)) bad(v + ": the example should wait for a tap");
      await tap(p, s, V + " .cmtwo summary"); await W(200);
      const r = await b.evaluate(e => ({ open: e.querySelector(".cmex").open, t: e.querySelector(".cmex").innerText.replace(/\s+/g, " "), wide: e.scrollWidth - e.clientWidth, sum: e.querySelector("summary").offsetHeight }));
      if (!r.open || !/✓ Covered Work done in 2024, claim made and reported to the insurer in 2026/.test(r.t) || !/✗ Not covered Work done in 2021 \(before the retro date\), claim made in 2026/.test(r.t)) bad(v + " example: " + JSON.stringify(r));
      if (r.wide > 0 || r.sum < 44) bad(v + ": " + JSON.stringify(r));
      if (!/▾/.test(await b.evaluate(e => getComputedStyle(e.querySelector("summary"), "::after").content))) bad(v + ": the example's heading has no arrow");
    }
    await go(p, "#practice");
    const g = await p.evaluate(() => (GLOSSARY.find("Retroactive date") || {}).meaning || ""); if (!/^The earliest date of covered work: a claims-made policy doesn't cover work done before it\.$/i.test(g)) bad("glossary: " + g);
    const pics = await p.evaluate(() => Q.filter(q => q.d === "com" && /claims[- ]made|occurrence/i.test(q.q + " " + q.o[q.a])).map(q => { deck = [q, Q[0]]; i = 0; answered = false; render(); document.querySelector(`#quiz .opts .opt[data-oi="${q.a}"]`).click();
      const e = [...document.querySelectorAll("#quiz .sp")].find(x => /OCCURRENCE: when it happens/.test(x.textContent)); return { id: qid(q.q), cm: /claims[- ]made|retroactive/i.test(q.q + " " + q.o[q.a]), t: e ? [...e.querySelectorAll(".sps")].map(x => x.textContent.replace(/\s+/g, " ")) : null }; }));
    const on = pics.filter(x => x.t); if (!on.some(x => x.cm) || !on.some(x => !x.cm)) bad("no claims-made or no occurrence question with the picture: " + JSON.stringify(on.map(x => [x.id, x.cm])));
    for (const x of on) { const all = x.t.join(" | "), two = /TWO tests/.test(all);
      if (two !== x.cm) bad(`${x.id}: two tests ${two ? "shown on an occurrence question" : "missing"}`);
      if (x.cm && !(/2024/.test(all) && /[Nn]ot covered/.test(x.t[x.t.length - 1]) && /2021/.test(x.t[x.t.length - 1]))) bad(`${x.id}: no covered (2024) and not covered (2021) example, not covered last`); }
    console.log(`      ${on.filter(x => x.cm).length} claims-made and ${on.filter(x => !x.cm).length} occurrence pictures`);
  },

  // task 425: the four groups and the course's OPCF table list the same forms, each with the icon of its card; a number and its words never share
  // a column, and the short names stay on one line; the phone picture is there and was made from today's four groups
  "OPCF forms: one row each, with its card's icon, the same in the four groups and the table; a phone picture (task 425)": async (p, s, bad) => {
    const look = sel => p.evaluate(sel => { const g = document.querySelector(sel); if (!g) return null; const R = e => e.getBoundingClientRect(), b = R(g);
      return { over: Math.round(b.right - document.documentElement.clientWidth), rows: [...g.querySelectorAll(":scope>div>span")].map(sp => { const em = sp.querySelector("em"), ic = sp.querySelector(".ocicon"), rg = document.createRange(); rg.setStartAfter(em); rg.setEndAfter(sp.lastChild);
        const w = [...rg.getClientRects()].filter(x => x.width > 1), e = R(em), i = ic && R(ic); return { n: em.textContent.trim(), t: OPCFREF.groups().flatMap(x => x.rows).find(x => x.n === em.textContent.trim())?.words || "", icon: ic ? ic.innerHTML : "", iw: i ? Math.round(i.width) : 0, spelled: !!sp.querySelector(".abx"),
          bad: !i || i.right > e.left + 1 || w.some(x => x.left < e.right || x.right > R(sp.parentNode).right + 1), lines: new Set(w.map(x => Math.round(x.bottom / 8))).size, h: Math.round(R(sp).height) }; }) }; }, sel);
    const test = (n, r) => { if (!r) return bad(n + ": no four groups"); if (r.rows.length !== 20) bad(`${n}: ${r.rows.length} rows, want 20`); if (r.over > 0) bad(`${n}: ${r.over}px off the screen`);
      for (const x of r.rows) { if (x.bad || x.iw < 40) bad(`${n}: ${x.n} runs into its icon, number or edge: ` + JSON.stringify([x.iw, x.lines])); if (!/old form/.test(x.t) && !x.spelled && x.h > 46)   // #night spells short names out
          bad(`${n}: ${x.n} "${x.t}" wraps (${x.h}px)`); } };
    for (const v of isPhone(s) ? [p.viewportSize()] : [{ width: 1280, height: 900 }, { width: 1440, height: 900 }]) { await p.setViewportSize(v); await go(p, "#course");
      await p.evaluate(() => { const e = document.querySelector("#v-course .ogrid"); openUp(e); e.scrollIntoView(); }); await W(200); const c = await look("#v-course .ogrid"); test(`Course ${v.width}`, c);
      await p.evaluate(() => openUp(document.querySelector("table.octbl"))); await W(300);   // on a phone one section of a lesson is open at a time
      const t = await p.evaluate(() => [...document.querySelectorAll("table.octbl tbody tr")].map(tr => { const td = tr.cells[0], a = td.querySelector(".ocicon"), e = td.querySelector("em"), r = td.getBoundingClientRect(); return { old: /^Old form/.test(tr.cells[1].textContent.trim()), n: [...td.querySelectorAll("em")].map(x => x.textContent.trim()).join(" / "), icon: a ? a.innerHTML : "", out: !e || [...td.querySelectorAll("em")].some(x => x.getBoundingClientRect().right > r.right + 1), w: Math.round(tr.cells[1].clientWidth), wide: tr.closest(".tbl").scrollWidth > tr.closest(".tbl").clientWidth + 1 }; }));
      const num = n => n.split("/")[0].trim(), key = l => l.map(x => num(x.n)).sort().join(); if (key(t) !== key(c.rows)) bad(`the table lists ${key(t)}, the four groups ${key(c.rows)}`);
      for (const x of t) { const g = c.rows.find(y => y.n === num(x.n)); if (x.old !== /^(19|39)$/.test(x.n)) bad(`table ${x.n}: "Old form" ${x.old ? "on a current form" : "missing"}`); if (x.out || x.wide || x.w < 200) bad(`table ${x.n}: ` + JSON.stringify([x.out, x.wide, x.w])); if (g && x.icon !== g.icon) bad(`table ${x.n}: another icon than in the four groups`); }
      await p.evaluate(() => SIDE.opcf()); await W(500); test(`panel ${v.width}`, await look("#side .occompact .ogrid"));
      const cards = await p.evaluate(() => [...document.querySelectorAll("#side .occ")].map(c => [c.id.slice(3), c.querySelector(".ocpic").innerHTML])); for (const [n, h] of cards) if ((c.rows.find(y => y.n === n) || {}).icon !== h) bad(`card ${n}: another picture than its row`); if (cards.length < 18) bad(`${cards.length} cards`);
      await p.evaluate(() => SIDE.close()); }
    await go(p, "#night"); await settle(p, 4000, () => !!document.querySelector("#v-night .nopcf .ogrid")); test("#night", await look("#v-night .nopcf .ogrid"));
    const f = await p.evaluate(async () => { const a = document.querySelector("#v-course .ocsave"), r = a && await fetch(a.href), im = new Image(); if (r) { im.src = URL.createObjectURL(await r.blob()); await im.decode().catch(() => {}); } SIDE.opcf(); await new Promise(z => setTimeout(z, 300)); const n = document.querySelectorAll("#side .ocsave").length; SIDE.close();
      return { a: !!a, dl: a && a.download, ok: r && r.ok, w: im.naturalWidth, h: im.naturalHeight, made: OPCFREF.phone.made, sum: OPCFREF.sum(), n }; });
    if (!f.a || !f.dl || !f.ok || f.w !== 1170 || f.h < 3000 || f.n !== 1) bad("the phone picture: " + JSON.stringify(f)); if (f.made !== f.sum) bad(`the phone picture is older than the four groups (${f.made}, now ${f.sum}): run tools/opcf-picture.mjs`);
  },
  // task 404: each form in the four groups has a card, and the ones compared with FSRA's forms name their source; the lines the forms don't support stay out;
  // a stolen car is two payments (the car, 7.7; getting around, 7.4.4): the picture is in lesson 3, under the theft answers and in both law sections
  "OPCF cards: every form has one, with its source; a stolen car is two payments (task 404)": async (p, s, bad) => {
    await go(p, "#course");
    const r = await p.evaluate(() => { const out = [], D = document.createElement("div"), rows = OPCFREF.groups().flatMap(g => g.rows), card = n => { D.innerHTML = OPCFREF.card(n) || ""; return D.textContent; };
      for (const x of rows) if (!card(x.n)) out.push(`no card for ${x.n}`);
      for (const n of ["2", "16", "17", "27B", "28", "28A", "38", "48"]) if (!/Source: \S/.test(card(n))) out.push(`card ${n} names no source`);
      for (const [n, re] of [["16", /Comprehensive isn't on the form's list/], ["16", /less than 45 days in a row/], ["16", /collision part of All Perils/], ["17", /doesn't reach back/], ["27B", /type of car the form names.*written agreement/], ["28", /Liability and Loss or Damage.*take away Collision or All Perils/], ["48", /spouse and dependent relatives, but not a friend/], ["38", /whichever is less.*\$1,500 in total \(7\.7\)/], ["48", /\$10,000 per accident.*large award.*died.*\$5,000/]]) if (!re.test(card(n))) out.push(`card ${n} lost ${re}`);
      if (/rent/i.test(card("27B"))) out.push("card 27B says rent: the form doesn't");
      if (Q.concat(MQ).some(q => /usually keeping comprehensive/i.test(q.e || ""))) out.push("a question says OPCF 16 usually keeps comprehensive");
      const deck = DECKS.opcf.c.map(c => c[0].replace("OPCF ", "")); for (const n of ["38", "48"]) if (!deck.includes(n)) out.push(`no flashcard for ${n}`);
      const z = XPL.EXPLAINERS.find(x => x.id === "theft-two-payments").quiz; z.o.forEach((o, i) => { if (i !== z.a && !(z.why && z.why[i])) out.push(`the stolen-car question has no "why not" for "${o}"`); });
      return out; }); r.forEach(bad);
    // the picture, step by step: every word inside the picture, no two labels on each other
    const T = '[data-explainer="theft-two-payments"]', has = await p.evaluate(T => { const h = document.querySelector(T); if (!h) return false; for (let d = h.closest("details"); d; d = d.parentElement.closest("details")) d.open = true; h.scrollIntoView(); return !!h.querySelector(".xbox"); }, T);
    if (!has) return bad("no theft picture in lesson 3");
    for (let k = 1; k <= 5; k++) { await W(700);
      const o = await p.evaluate(T => { const v = document.querySelector(T + " svg.xsvg"), b = v.getBoundingClientRect(), t = [...v.querySelectorAll(".xp:not(.off) text")].filter(x => x.textContent.trim()).map(x => [x.textContent, x.getBoundingClientRect()]), out = [];
        t.forEach(([a, x], i) => { if (x.left < b.left - 1 || x.right > b.right + 1 || x.bottom > b.bottom + 1) out.push(`"${a}" leaves the picture`); t.slice(i + 1).forEach(([c, y]) => { if (x.left < y.right - 1 && y.left < x.right - 1 && x.top < y.bottom - 3 && y.top < x.bottom - 3) out.push(`"${a}" on "${c}"`); }); });
        return { out, n: document.querySelector(T + " .xn").textContent }; }, T);
      o.out.forEach(x => bad(`step ${k}: ${x}`)); if (o.n !== `Step ${k} of 5`) bad(`want step ${k}, got "${o.n}"`); if (k < 5) await p.click(T + ' [data-x="next"]'); }
    await go(p, "#practice");
    for (const [re, want] of [["^A client's car is stolen and not recovered", true], ["^Lena's described car is stolen", true], ["personal belongings stolen from their car", false]]) {
      const a = await p.evaluate(re => { const q = Q.find(q => new RegExp(re).test(q.q) || q.q.includes(re)); if (!q) return null; deck = [q]; i = 0; answered = false; render(); return q.a; }, re);
      if (a == null) { bad("no question: " + re); continue; } await tap(p, s, `#quiz .opt[data-oi="${a}"]`); await W(400);
      const t = await p.evaluate(() => (document.querySelector("#quiz .fb > .qxpl summary") || {}).textContent || ""); if (/two separate payments/.test(t) !== want) bad(`${re}: the theft picture is ${want ? "missing" : "shown"} ("${t}")`); }
    // both law sections link the picture
    await p.evaluate(() => LAWS.open("oap", "lw-oap-7-4-4|lw-oap-7-4|lw-oap-7")); await W(1800);
    const L = await p.evaluate(() => ["7-4-4", "7-7"].filter(n => { const e = document.getElementById("lw-oap-" + n); return !e || !e.querySelector('[data-open-explainer="theft-two-payments"]'); })); if (L.length) bad("no theft picture link in OAP 1 " + L.join(", "));
  },

  // review of Dec 22, 1: beside Share, ← →, ☆ and Close a phone (and a narrow panel) left the title about 80px, less than most terms
  "Side panel: the whole title shows, beside or above its buttons (review 1)": async (p, s, bad) => {
    // on a desktop the panel is narrower in a smaller window, so both sizes
    for (const v of isPhone(s) ? [p.viewportSize()] : [{ width: 1280, height: 900 }, { width: 1440, height: 900 }]) { await p.setViewportSize(v); await go(p, "#course"); let first = true;
    for (const w of ["Deductible", "Subrogation", "Comprehensive", "Endorsement", "Statutory Accident Benefits Schedule"]) {
      await p.evaluate(w => SIDE.term(w, (GLOSSARY.find(w) || {}).meaning || "x"), w); await W(first ? 500 : 60); first = false;   // the panel slides in
      const r = await p.evaluate(w => { const h = document.getElementById("sideT"), rg = document.createRange(); rg.selectNodeContents(h);
        const t = [...rg.getClientRects()], b = h.getBoundingClientRect(), btn = [...document.querySelectorAll("#side .sidehead button")].filter(x => !(x.matches(".sidemore") && !x.getClientRects().length)).map(x => x.getBoundingClientRect());   // task 489: "More" is only on the small card
        return { t: h.textContent, over: Math.round(Math.max(...t.map(x => x.right)) - b.right), hit: t.some(x => btn.some(y => x.left < y.right - 1 && x.right > y.left + 1 && x.top < y.bottom - 1 && x.bottom > y.top + 1)), lines: Math.round(b.height / 24), w: Math.round(b.width), out: btn.filter(y => y.right > innerWidth + 1 || y.width < 30).length }; }, w);
      if (r.over > 0 || r.hit || r.lines > 2 || r.out) bad(`${v.width} px, "${r.t}": ` + JSON.stringify(r));
    } }
  },
  // review 2: a shared question must leave the receiver's own unfinished round, stats, day log, best score and ticks alone, also when it is answered
  "Share: opening and answering a shared question changes nothing the reader has saved (review 2)": async (p, s, bad) => {
    await go(p, "#practice");
    const own = await p.evaluate(() => { topic = "auto"; roundSize = 10; setMode("practice"); buildFilters(); start(); best.auto = 62; best.weak10 = 40; store.set("ribo-best", best);
      for (let k = 0; k < 3; k++) { const q = deck[i]; document.querySelector(`#quiz .opt[data-oi="${q.a}"]`).click(); document.getElementById("next").click(); }
      return { n: deck.length, i, id: deck[i].id, q: Q.find(x => x.d === "hab").id }; });
    if (own.i !== 3) return bad("setup: " + JSON.stringify(own));
    const KEYS = ["ribo-round-run", "ribo-best", "ribo-stats", "ribo-log", "ribo-lastread"], snap = () => p.evaluate(K => K.map(k => localStorage.getItem(k)), KEYS), same = (a, b, when) => a.forEach((x, k) => { if (x !== b[k]) bad(`${when}: ${KEYS[k]} changed`); });
    const base = p.url().split("#")[0], link = base + "#s=" + await p.evaluate(q => SHARE.enc({ v: 1, tab: "practice", q, t: "weak10" }), own.q), a = await snap();
    await p.goto("about:blank"); await p.goto(link); await W(2000);
    if (!(await p.evaluate(q => deck.length === 1 && deck[0].id === q, own.q))) return bad("the shared question didn't open");
    same(a, await snap(), "opening the link");
    const clock = () => p.evaluate(() => { const f = store.get("ribo-focus-run", {}); return JSON.stringify([f.run, f.left]); }), ck = await clock(); if (/^\[true/.test(ck)) bad("the reader's own round keeps its clock running behind the shared question");
    await p.evaluate(() => document.querySelector(`#quiz .opt[data-oi="${deck[0].a}"]`).setAttribute("data-r2", "")); await tap(p, s, "#quiz .opt[data-r2]"); await W(300);
    same(a, await snap(), "answering it"); await tap(p, s, "#next"); await W(300); same(a, await snap(), "its end card"); if (await clock() !== ck) bad("the round's clock moved: " + ck + " to " + await clock());
    const end = await p.textContent("#quiz"); if (/Exam-ready|100%/.test(end) || !/doesn't count in your progress/.test(end)) bad("end card: " + end.slice(0, 160));
    if (!(await p.$("#sharedBack"))) return bad("no way back to the reader's own round");
    await tap(p, s, "#sharedBack"); await W(300);
    const b = await p.evaluate(() => ({ n: deck.length, i, id: deck[i].id, topic })); if (b.n !== own.n || b.i !== 3 || b.id !== own.id || b.topic !== "auto") bad("back to the round: " + JSON.stringify(b));
  },
  // review 3: a tick made weeks before the exam is not the last read; on exam morning the plan still shows the day before's ticks
  "Today, one day to go: only what was done that day counts as done (review 3)": async (p, s, bad) => {
    await go(p, "#plan");
    const r = await p.evaluate(() => { const at = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; }, z = n => String(n).padStart(2, "0"), ymd = d => `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
      const set = (exam, when) => { const v = ymd(at(exam)), t = when === 0 ? Date.now() : +at(when); store.set("ribo-examdate", v); $("#examDate").value = v; store.set("ribo-lastread", { [v]: { night: t, q10: t, list: t } }); const d = log.days[today()]; if (d) d.r = []; renderToday();
        return [document.querySelectorAll("#today ol.final>li.fdone").length, /All done/.test($("#today").textContent), ["night", "q10", "list"].filter(k => LASTREAD.done(k)).length].join(); };
      return { old: set(1, -28), yesterday: set(1, -1), now: set(1, 0), morning: set(0, -1) }; });
    if (r.old !== "0,false,0" || r.yesterday !== "0,false,0") bad("ticks from an earlier day still count: " + JSON.stringify(r));
    if (r.now !== "3,true,3" || r.morning.split(",")[2] !== "3") bad("ticks of the day don't count: " + JSON.stringify(r));
  },
  // review 4: the button says "no progress, answers or name", so no filter (My mistakes), no mock, no heading that counts days or misses
  "Share: the link carries no filter, mock, days left or number wrong (review 4)": async (p, s, bad) => {
    await go(p, "#plan");
    await p.evaluate(() => { const d = new Date(Date.now() + 864e5), z = n => String(n).padStart(2, "0"), v = `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; store.set("ribo-examdate", v); $("#examDate").value = v; renderToday(); $("#today").scrollIntoView(); }); await W(200);
    const seen = [["Today", await p.evaluate(() => SHARE.state())]];
    await go(p, "#practice"); await p.evaluate(() => { topic = "review"; setMode("practice"); deck = Q.slice(0, 3); i = 0; render(); }); seen.push(["My mistakes", await p.evaluate(() => SHARE.state())]);
    if (!seen[1][1].q) bad("the question itself is missing from the link");
    await p.evaluate(() => { setMode("mock"); }); await W(200); const m = await p.evaluate(() => SHARE.state()); seen.push(["mock start page", m]); if (m.q) bad("the mock start page shares a hidden Practice question");
    await go(p, "#progress"); seen.push(["Progress", await p.evaluate(() => SHARE.state())]);
    for (const [n, o] of seen) { const k = Object.keys(o).filter(k => !["v", "tab", "q", "p"].includes(k)); if (k.length || /review|exam|wrong|\bday/i.test(JSON.stringify(o))) bad(`${n}: ${JSON.stringify(o)}`); }
  },
  // review 5 and 6: a heading in a closed lesson, or on a page that loads late, is opened and shown; one OPCF card is shared as that card;
  // landing on a page's end by a link is not reading it; "Link copied" shows above the panel
  "Share: a link opens its closed lesson and its OPCF card; the message shows over the panel (review 5, 6)": async (p, s, bad) => {
    await go(p, "#course"); const base = p.url().split("#")[0];
    const open = async o => { const l = base + "#s=" + await p.evaluate(o => SHARE.enc({ v: 1, ...o }), o); await p.goto("about:blank"); await p.goto(l); await W(2500); };
    const h = await p.evaluate(() => [...document.querySelectorAll("#v-course details:not([open]) h4.figt")].find(x => /Occurrence vs claims-made/.test(x.textContent)).textContent.replace(/\s+/g, " ").trim());
    await open({ tab: "course", h });
    const c = await p.evaluate(h => { const x = [...document.querySelectorAll("#v-course h4.figt")].find(x => x.textContent.replace(/\s+/g, " ").trim() === h), r = x.getBoundingClientRect(), nb = document.querySelector("nav.tabs").getBoundingClientRect().bottom; return { h: r.height, top: Math.round(r.top), nb: Math.round(nb), vh: innerHeight }; }, h);
    if (!c.h || c.top < c.nb - 2 || c.top > c.vh * 0.6) bad(`"${h}" in a closed lesson: ` + JSON.stringify(c));
    const nh = await p.evaluate(async () => { await NIGHT.load(); store.set("ribo-lastread", {}); return [...document.querySelectorAll("#v-night .nbody h2")].pop().textContent.replace(/\s+/g, " ").trim(); });
    await open({ tab: "night", h: nh }); await W(800);
    const n = await p.evaluate(h => { const x = [...document.querySelectorAll("#v-night .nbody h2")].find(x => x.textContent.replace(/\s+/g, " ").trim() === h); return { top: x ? Math.round(x.getBoundingClientRect().top) : null, vh: innerHeight, read: localStorage.getItem("ribo-lastread") }; }, nh);
    if (n.top === null || n.top < 0 || n.top > n.vh) bad(`night page heading "${nh}": ` + JSON.stringify(n)); if (/"night"/.test(n.read || "")) bad("opening a link marked the night page as read");
    await p.evaluate(() => SIDE.open("opcf", { oc: "44R" })); await W(300); const o = await p.evaluate(() => SHARE.state()); if (!o.p || o.p.oc !== "44R") bad("the open OPCF card isn't in the link: " + JSON.stringify(o));
    await open({ tab: "course", p: { tab: "opcf", oc: "44R" } }); const t = await p.textContent("#sideT"); if (t !== "OPCF 44R") bad("the shared card opened " + t);
    await p.evaluate(() => { try { navigator.share = undefined; } catch (e) {} }); await tap(p, s, "#side .sharebtn"); await W(300);
    const m = await p.evaluate(() => { const m = document.querySelector(".sharemsg"); if (!m || m.hidden) return "none"; const r = m.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + 8); return m.contains(e) ? "" : "covered by " + (e && (e.className || e.id)); });
    if (m) bad("the message after Share: " + m);
  },
  // review 7: ☆ on the empty Terms tab acted on the view before it and unpinned it
  "Side panel pins: the empty Terms tab has nothing to pin (review 7)": async (p, s, bad) => {
    await go(p, "#course"); await p.evaluate(() => { getSelection().removeAllRanges(); SIDE.opcf(); }); await W(200);
    const n = await p.evaluate(() => SIDE.pins().length); await tap(p, s, '#side [data-stab="term"]'); await W(200);
    const r = await p.evaluate(() => { const b = document.querySelector("#side .sidepin"); b.click(); return { head: document.getElementById("sideT").textContent, dis: b.disabled, n: SIDE.pins().length }; });
    if (r.head !== "Terms" || !r.dis || r.n !== n) bad(`empty Terms: ${JSON.stringify(r)}, pins before ${n}`);
    await tap(p, s, '#side [data-stab="opcf"]'); await W(200); if (await p.evaluate(() => document.querySelector("#side .sidepin").disabled)) bad("☆ stays off on the OPCF list");
  },

  // task 399: "CEO" in By-Law No. 3 is RIBO's Manager: every place that says so names the source, and no picture's caption on screen grew
  "Icons: 'CEO' is RIBO's Manager, with its by-law source (task 399)": async (p, s, bad) => {
    const SRC = /Consolidated By-Law No\. 1 & 2 s\. 1\.1; By-Law No\. 3 s\. 1\.1 \(a\)/;
    await go(p, "#practice");
    const r = await p.evaluate(() => { const I = window.ICONS, all = [...Q, ...MQ], out = { hook: I.hookFor ? I.hookFor("manager", "RIBO's CEO") : null, cards: [] };
      for (const id of ["1l9qjk5", "bfqd48", "cc7832", "z4qmav"]) { const q = all.find(q => qid(q.q) === id), k = q && PICS.steps(q); if (!k) { out.cards.push({ id, gone: true }); continue; }
        const e = [...k[1].querySelectorAll(".sps")].find(e => /means RIBO's Manager/.test(e.textContent)); if (!e) { out.cards.push({ id, none: true }); continue; }
        out.cards.push({ id, cap: e.querySelector(".spc").textContent, more: (e.querySelector(".spm .spk") || { textContent: "" }).textContent }); }
      return out; });
    if (r.hook != null && !SRC.test(r.hook)) bad("the Manager icon's CEO line has no source: " + r.hook);
    for (const c of r.cards) { if (c.gone || c.none) bad(`${c.id}: no picture step says who the CEO is`); else { if (!SRC.test(c.more)) bad(`${c.id}: Details has no source: ${c.more}`); if (/Consolidated/.test(c.cap)) bad(`${c.id}: the source is on the main screen: ${c.cap}`); } }
    // the tooltip a learner sees, after the answer
    const h = await p.evaluate(async () => { const q = [...Q, ...MQ].find(x => /notify RIBO's CEO in writing/.test(x.q)); deck = [q]; i = 0; answered = false; render(); document.querySelector(`#quiz .opts .opt[data-oi="${q.a}"]`).click(); await new Promise(r => setTimeout(r, 700));
      return [...document.querySelectorAll("#quiz abbr[data-hook]")].map(a => a.dataset.mean).filter(t => /own chief executive/.test(t)); });
    if (!h.length || !h.every(t => SRC.test(t))) bad("the CEO tooltip after the answer: " + JSON.stringify(h));
    await go(p, "#map");
    const m = await p.evaluate(() => { const c = [...document.querySelectorAll("#v-map p.cap")].find(x => /own chief executive/.test(x.textContent)); return c && { t: c.textContent, links: [...c.querySelectorAll("a,button")].map(a => a.textContent + " → " + JSON.stringify(a.dataset)), wide: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
    if (!m || !SRC.test(m.t)) bad("the Who's who caption has no source: " + JSON.stringify(m)); else if (m.wide > 1) bad("the Map runs off the screen by " + m.wide + " px");
    if (m) console.log("      caption links: " + (m.links.join(" · ") || "none"));
  },
  // task 388: a hit-and-run driver found later: not insured → Section 5 (5.2.3); insured → DCPD (6.1). The picture opens on the same hit-and-run
  // step as before; both branches fit the picture, name their section, and say they are the policy's wording applied.
  "Explainer: a hit-and-run driver found later, two branches, each with its section (task 388)": async (p, s, bad) => {
    await go(p, "#course");
    const X = '[data-explainer="uninsured-car-damage"]';
    if (!(await p.evaluate(sel => { const h = document.querySelector(sel); if (!h) return false; for (let d = h.closest("details"); d; d = d.parentElement.closest("details")) d.open = true; h.scrollIntoView(); return true; }, X))) return bad("the picture is not in the Course");
    const look = () => p.evaluate(sel => { const h = document.querySelector(sel), sv = h.querySelector("svg.xsvg"), f = sv.getBoundingClientRect(), R = e => e.getBoundingClientRect();
      const on = [...sv.querySelectorAll(".xp:not(.off)")], ts = on.map(g => g.querySelector("text")).filter(t => t && t.textContent.trim());
      const out = ts.filter(t => { const r = R(t); return r.left < f.left - 1 || r.right > f.right + 1 || r.top < f.top - 1 || r.bottom > f.bottom + 1; }).map(t => t.textContent);
      const box = on.filter(g => g.querySelector("rect.xf") && g.querySelector(".xbt")).filter(g => R(g.querySelector(".xbt")).width > R(g.querySelector("rect")).width - 4).map(g => g.textContent), over = [];
      ts.forEach((a, i) => ts.slice(i + 1).forEach(b => { const x = R(a), y = R(b); if (Math.min(x.right, y.right) - Math.max(x.left, y.left) > 1 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 5) over.push(a.textContent + " / " + b.textContent); }));
      return { n: h.querySelector(".xn").textContent, t: ts.map(t => t.textContent).join(" | "), cite: h.querySelector(".xcite").textContent, say: h.querySelector(".xdpop").textContent, out, box, over, wide: document.documentElement.scrollWidth - document.documentElement.clientWidth }; }, X);
    const next = async () => { await tap(p, s, X + ' [data-x="next"]'); await W(700); };
    for (let k = 0; k < 4; k++) await next();
    const a = await look(); await next(); const b = await look();
    for (const [r, n, words, cite, say] of [[a, "Step 5 of 7", ["Found later, not insured", "Section 5 pays", "up to $25,000", "less $300"], /^The policy's wording applied: OAP 1, 5\.1\.2 and 5\.2\.3$/, /no “found later” rule/], [b, "Step 6 of 7", ["Found later, insured", "DCPD pays", "own insurer"], /^The policy's wording applied: OAP 1, 6\.1 and 6\.4\.1$/, /must be in Ontario.*wording applied/]]) {
      if (r.n !== n) bad(`${r.n}, not ${n}`); for (const w of words) if (!r.t.includes(w)) bad(`${n}: the picture lacks "${w}": ${r.t}`);
      if (!cite.test(r.cite)) bad(`${n}: cite line: ${r.cite}`); if (!say.test(r.say)) bad(`${n}: the full line: ${r.say}`);
      if (r.out.length) bad(`${n}: text runs off the picture: ${r.out.join(", ")}`); if (r.box.length) bad(`${n}: text wider than its box: ${r.box.join(", ")}`); if (r.over.length) bad(`${n}: words on top of each other: ${r.over.join(", ")}`); if (r.wide > 1) bad(`${n}: the page runs ${r.wide} px off the screen`); }
    if (/DCPD pays/.test(a.t)) bad("the insured branch shows before its step");
  },

  // task 442, the high rows of the question-bank review: the picture under a question marks the rule its right answer uses, and the Council's
  // size is given twice, each with its source: the Act's own 8 + 3 (s. 6 (2)) and today's 9 + 4 (RIBO's Council page).
  "Question bank: cancellation, lost rent and boiler pictures, and the Council's size today (task 442, high)": async (p, s, bad) => {
    await go(p, "#practice"); await W(500);
    const r = await p.evaluate(() => { const out = [], all = Q.concat(MQ), by = id => all.find(q => q.id === id), lit = e => e ? [...e.querySelectorAll(".wa")].map(x => x.textContent) : [];
      for (const [id, box, days, why] of [["1b54h5d", "In person, courier or electronic: 5 days", 5, "here a material change in risk"], ["wf4rlf", "Registered mail: 15 days", 15, ""], ["vvxqtf", "Registered mail: 15 days", 15, ""]]) { const q = by(id); if (!q) { out.push(id + ": no such question"); continue; }
        const e = PICS.figure(q), t = e ? e.textContent.replace(/\s+/g, " ") : ""; if (!/^Any other reason: the notice days/.test(t)) out.push(`${id}: title "${t.slice(0, 40)}"`); if (!lit(e).includes(box) || lit(e).some(x => /days$/.test(x) && x !== box)) out.push(`${id}: lit ${JSON.stringify(lit(e))}`); if (/here a material change/.test(t) !== !!why) out.push(id + ": the reason named is not the question's");
        const other = q.o.indexOf(days === 5 ? "15 days" : "5 days"), w = PICS.figure(q, other), wb = w ? [...w.querySelectorAll(".spx.wb")].map(x => x.textContent) : []; if (!wb.includes(days === 5 ? "Registered mail: 15 days" : "In person, courier or electronic: 5 days")) out.push(`${id}: the other notice period, picked, isn't marked`); }
      for (const id of ["1b54h5d", "wf4rlf", "vvxqtf", "1ylm3l9"]) { figSeen.clear(); const h = document.createElement("div"); addFigLink(h, by(id), false); const k = [...h.querySelectorAll(".qhit")].map(x => x.textContent); if (k.length !== 1 || !/5 \/ 15 days/.test(k[0])) out.push(`${id}: "Deadlines and numbers" marks ${JSON.stringify(k.map(x => x.slice(0, 40)))}`); }
      for (const id of ["1g7vwo5", "1dd19l5"]) { const e = PICS.figure(by(id)); if (e && /Additional Living/.test(e.textContent)) out.push(id + ": the picture still points at living expenses"); }
      figSeen.clear(); const h = document.createElement("div"); addFigLink(h, by("1g7vwo5"), false); if (!/Landlord[^]*lost rent/.test(h.textContent)) out.push("the landlord question has no 'lost rent' row");
      const eb = PICS.figure(by("16sl1xj")), on = eb ? [...eb.querySelectorAll(".wa,.wb")].map(x => x.textContent).filter(x => /the answer/.test(x)) : []; if (on.length !== 1 || !/^Equipment breakdown/.test(on[0])) out.push("boilers: the box marked is " + JSON.stringify(on));
      const act = by("dj2zpm"), now = by("1x63soi"); if (!act || !/^8 individual members/.test(act.o[act.a]) || !/9 elected brokers and 4 public members \(RIBO's Council page/.test(act.e)) out.push("the Act's Council question doesn't give today's size"); if (!now || now.o[now.a] !== "9 elected members and 4 provincial appointees" || !/RIBO's Council page/.test(now.s) || /308\/98/.test(now.e + now.s + now.q)) out.push("today's Council question: " + (now ? now.o[now.a] + " / " + now.s : "its old id is gone"));
      const ids = all.map(q => q.id), dup = Object.entries(QKEPT).filter(([n, o]) => ids.includes(n) || !ids.includes(o)); if (dup.length) out.push("a reworded question lost its old id: " + JSON.stringify(dup));
      return out; });
    r.forEach(x => bad(x));
    // on screen, with the icons the page adds to "in person" and "registered mail": every word stays inside its notice box
    for (const id of ["1b54h5d", "wf4rlf"]) { await p.evaluate(id => { const q = Q.concat(MQ).find(q => q.id === id); figSeen.clear(); topic = "all"; deck = [q]; i = 0; right = 0; render(); }, id); await W(300); await tap(p, s, `#quiz .opt[data-oi="${await p.evaluate(() => deck[0].a)}"]`); await W(1500);
      const f = await p.evaluate(() => { const b = [...document.querySelectorAll("#quiz .qpic .spx")].filter(x => /5 days$/.test(x.textContent)); return { n: b.length, ic: b.some(x => x.querySelector("svg")), out: b.filter(x => { const r = x.getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(x); return [...g.getClientRects()].some(k => k.width && (k.left < r.left - 1 || k.right > r.right + 1 || k.top < r.top - 1 || k.bottom > r.bottom + 1)) || r.height > 130; }).map(x => x.textContent) }; });
      if (f.n !== 2 || !f.ic) bad(`${id}: ${f.n} notice boxes on screen${f.ic ? "" : ", without their icons"}`); if (f.out.length) bad(`${id}: words run out of their box: ${f.out.join(" | ")}`); }
    await p.evaluate(() => { location.hash = "#laws"; }); await W(500); await p.evaluate(() => LAWS.open("rib", "lw-rib-x-seats")); await p.waitForSelector("#lw-rib-x-seats button", { timeout: 6000 }).catch(() => null); await W(900);
    for (let k = 0; k < 4; k++) { await p.evaluate(() => [...document.querySelectorAll("#lw-rib-x-seats button")].find(b => /Next/.test(b.textContent)).click()); await W(700); }
    const c = await p.evaluate(() => { const x = document.querySelector("#lw-rib-x-seats"), v = x.querySelector("svg"), fr = v.getBoundingClientRect(), n = [...document.querySelectorAll(".lw-rib-n")].map(e => e.textContent);
      return { t: v.textContent.replace(/\s+/g, " "), n, wide: document.scrollingElement.scrollWidth > innerWidth + 1, out: [...v.querySelectorAll("text")].filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.left < fr.left - 1 || b.right > fr.right + 1); }).length }; });
    if (!/Today: 9 \+ 4RIBO's Council page/.test(c.t)) bad("the Council picture's 5th step: " + c.t.slice(0, 80)); if (!c.n.includes("9 + 4") || !c.n.includes("8 + 3")) bad("the RIB Act numbers miss a Council size"); if (c.wide || c.out) bad("the Council picture runs off the side");
  },

  // task 442, the medium rows: reworded questions keep their old id (saved progress, picture, source, shared link), no question names "the
  // Corporation" or a bare CEO in its options, no mock question has an empty source, and the pictures say what their question says.
  "Question bank: reworded questions keep their id, RIBO and FSRA named, sources filled (task 442, medium)": async (p, s, bad) => {
    await p.addInitScript(() => { if (!localStorage.getItem("ribo-stats")) localStorage.setItem("ribo-stats", JSON.stringify({ "1tki5ij": { s: 2, c: 1, w: 1, k: 0, l: 1 }, "18qrxyn": { s: 1, c: 0, w: 1, k: 0, l: 1 } })); });
    await go(p, "#practice"); await W(500);
    const r = await p.evaluate(() => { const out = [], all = Q.concat(MQ), by = id => all.find(q => q.id === id), key = id => { const q = by(id); return q ? q.o[q.a] : ""; }, pic = id => { const e = by(id) && PICS.figure(by(id)); return e ? e.textContent.replace(/\s+/g, " ") : ""; };
      for (const [id, t] of [["1hvpjnj", /^After an accident, the other driver asks the client to pay/], ["1tki5ij", /^Your client hits another insured car in Ontario/], ["9o6pqg", /^What is the most Section 5/], ["18qrxyn", /^Your client is 30% at fault in an Ontario collision/]]) if (!by(id) || !t.test(by(id).q)) out.push(id + ": the reworded question lost its id");
      const m = mistakes().map(q => q.id); for (const id of ["1tki5ij", "18qrxyn"]) if (!m.includes(id)) out.push(id + ": saved progress from before the rewording is not used");
      if (!/DC-PD pays only the not-at-fault part/.test(pic("1tki5ij")) || !/\$7,350/.test(pic("18qrxyn"))) out.push("a reworded question lost its picture");
      all.forEach(q => { q.o.forEach(o => { if (/\bthe Corporation\b/.test(o)) out.push(q.id + ": an option says the Corporation"); }); });
      Object.entries(SETS).forEach(([k, x]) => { if (/^exam/.test(k)) x.q.forEach((q, n) => { if (!q.s) out.push(`${k} #${n + 1}: no source`); if (/TD Insurance Homeowner[^)]*Coverage [A-D]\b/.test(q.s || "")) out.push(`${k} #${n + 1}: the source gives one insurer's own letter`); }); });
      if (!/^Notify RIBO's CEO/.test(key("1l9qjk5")) || !/FSRA's Chief Executive Officer/.test(key("omw8m6"))) out.push("a CEO without its body: " + key("1l9qjk5") + " / " + key("omw8m6"));
      if (!/after notice/.test(key("i6lj9t")) || !/30 calendar days/.test(by("i6lj9t").e.split("Why not")[0])) out.push("the missed renewal: no notice and 30 days");
      const j = pic("1hbiasi"); if (/Missed: ?\$2\b/.test(j) || !/Missed instalment 1: ?\$160/.test(j)) out.push("two missed instalments still show as $2");
      if (!/Example: \$300,000 carried/.test(pic("1codgn"))) out.push("the co-insurance clause's example isn't called an example"); if (!/E to H pay other people/.test(pic("17ip722"))) out.push("home coverages: E to H line");
      if (!/dishonesty or carelessness/.test(pic("lvwalo")) || /dishonesty or carelessness/.test(pic("1m2ubf2"))) out.push("moral hazard: carelessness is in, except where morale is asked separately");
      return out; });
    r.forEach(x => bad(x));
  },

  // task 442, the low rows: a picture is there only when it shows what the question asks, and every reworded stem still answers to its old id
  "Question bank: pictures on or off by what is asked, and plainer stems (task 442, low)": async (p, s, bad) => {
    await go(p, "#practice"); await W(500);
    const r = await p.evaluate(() => { const out = [], all = Q.concat(MQ), by = id => all.find(q => q.id === id), pic = id => { const e = PICS.figure(by(id)); return e ? e.textContent.replace(/\s+/g, " ") : ""; }, gen = id => { figSeen.clear(); const h = document.createElement("div"); addFigLink(h, by(id), false); return h; };
      const NEW = { "1xh2evr": /does the agency need to be registered/, o6apsp: /pays extra to rent temporary offices/, "1lkejw7": /^A sole proprietor's highest/, "1ez4p8p": /^What are 'secondary perils'/, qyu938: /which he legally has to pay\.$|which he legally has to pay\. /, "1hvpjnj": /asks the client to pay/, dj2zpm: /^What does the RIB Act itself/, "1x63soi": /today\?$/, "1l2o12t": /Nobody will live in the house again/, "1yuaykt": /^What is often the difference/, "1vknmab": /^Home policies define these words differently\. In a wording where the furniture doesn't matter, what is the difference/ };
      for (const [id, t] of Object.entries(NEW)) if (!by(id) || !t.test(by(id).q)) out.push(id + ": the reworded question lost its id"); if (Object.keys(QKEPT).length !== 14) out.push(Object.keys(QKEPT).length + " kept ids, not 14");   // 14 since task 520
      if (by("o6apsp") && gen("o6apsp").children.length) out.push("a question on the no-picture list got one after its rewording"); if (!/\$4,200/.test(pic("qyu938")) || !/\$10,000/.test(pic("1lkejw7"))) out.push("a reworded question lost its picture");
      if (!/Actual cash value/i.test(pic("jx6d0s")) || gen("jx6d0s").children.length) out.push("total loss without OPCF 43: the endorsement groups are still under it"); if (!/OPCF|43/.test([...gen("1mll5if").querySelectorAll(".ogrid")].map(x => x.textContent).join())) out.push("the OPCF 43 question lost the endorsement groups");
      if (pic("d94gwc") || gen("d94gwc").children.length) out.push("the order to comply still has the fines map");
      const k = [...gen("a4fr36").querySelectorAll(".qhit b")].map(x => x.textContent).join("|"); if (k !== "Property|Crime|Liability (CGL)") out.push("the restaurant's package lights " + k);
      if (!/Snow, poor visibility and pedestrians change nothing \(s\. 3\)/.test(pic("1d4jyj9"))) out.push("the snowy night: the picture doesn't say what changes nothing"); const m = pic("1dx1bec"); if (!/\$15,000 − \$1,000 = \$14,000/.test(m) || !/usually no deductible: \$14,000 \+ \$2,000 = \$16,000/.test(m)) out.push("the kitchen fire: the picture and the explanation use two methods");
      if (by("1ffc99n").mr) out.push("the fire deductible question still links the collision recipe"); return out; });
    r.forEach(x => bad(x));
  },

  // task 458: the exam calculator has no % key, so ours has none, and every recipe, step and sheet writes 75% of a number as × 75 ÷ 100. Each recipe
  // must reach its stated answer with nothing but the keys on screen; a % typed on a keyboard does nothing.
  "Calculator: no % key, and every recipe works with the keys we show (task 458)": async (p, s, bad) => {
    await go(p, "#practice"); await W(500);
    const r = await p.evaluate(async () => { const out = [], keys = new Set([...document.querySelectorAll(".calc .ckeys [data-k]")].map(b => b.dataset.k));
      if (keys.has("%") || /%/.test(document.querySelector(".calc .ckeys").textContent)) out.push("the calculator has a % key"); if (keys.size !== 20) out.push(keys.size + " keys, not 20"); if (!Number.isNaN(CALC.calc("8000×75%"))) out.push("the arithmetic still takes a %");
      const sum = ks => { CALC.press("C"); ks.forEach(k => (/^[\d.]+$/.test(k) ? [...k] : [k]).forEach(c => { if (!keys.has(c)) out.push("a recipe presses " + c); CALC.press(c); })); return +document.querySelector(".calc .cres").textContent.replace(/,/g, "").replace("−", "-"); };
      let n = 0, pc = 0; RECIPES.list.forEach(r => { let last = null; r.steps.forEach((x, k) => RECIPES.sums(r.lines[k] || (r.more && r.more[k]) || "").forEach(q => { if (!q.keys) return; n++; if (q.keys.includes("÷") && q.keys[q.keys.length - 2] === "100") pc++; const v = sum(q.keys), w = parseFloat(q.res.replace(/[$,%]/g, "")); if (Math.abs(v - w) > 1e-6) out.push("recipe " + r.n + ": " + q.txt + " shows " + v); })); });
      if (n < 60 || pc < 14) out.push(n + " rows of keys, " + pc + " with ÷ 100"); CALC.press("C");
      const OLD = /.{0,30}(?:\d% ?[×x] ?\$?\d|[×x] ?\$?\d+(?:\.\d+)?%|as a decimal|× 0\.\d\d ?(?:=|,)).{0,20}/g, see = (name, t) => (t.match(OLD) || []).slice(0, 2).forEach(x => out.push(name + ": " + x));
      see("step pictures", JSON.stringify(MATHSTEPS)); see("recipes", JSON.stringify(RECIPES.list)); for (const f of ["think.js", "explainers.js", "examday.js", "finalplan.js", "night.js"]) see(f, await (await fetch(f, { cache: "no-store" })).text());
      for (const f of ["formulas.html", "last-look.html", "night-before.html", "index.html"]) see(f, new DOMParser().parseFromString((await (await fetch(f, { cache: "no-store" })).text()).replace(/<(style|script)[\s\S]*?<\/\1>/g, ""), "text/html").body.textContent.replace(/\s+/g, " "));
      // one simple calculation at a time: no line mixes × or ÷ with + or −, and none needs brackets, so it works on any calculator
      const norm = t => t.replace(/(\d%?) x (?=\$?\d)/g, "$1 × ").replace(/(\d) - (?=\$?\d)/g, "$1 − "), N1 = "\\$?\\d[\\d,]*(?:\\.\\d+)?%?", MIX = new RegExp(".{0,30}(?:" + N1 + " ?[×÷] ?" + N1 + " ?[+−] ?\\$?\\d|" + N1 + " ?[+−] ?" + N1 + " ?[×÷] ?\\$?\\d|[×÷] ?\\(|[+−] ?\\(\\$?\\d|\\([^()]*[+−×÷][^()]*\\) ?[×÷+−]).{0,20}", "g");
      if (!MIX.test("$8,000 × 50 ÷ 100 − $300") || (MIX.lastIndex = 0, !MIX.test("$8,000 − $300 × 50"))) out.push("the mixed-sum search finds nothing");
      const one = (name, t) => (norm(t).match(MIX) || []).slice(0, 2).forEach(x => out.push(name + " mixes signs or needs brackets: " + x));
      RECIPES.list.forEach(r => r.steps.concat(r.lines, Object.values(r.more || {})).forEach(x => String(x).split("\n").forEach(l => one("recipe " + r.n, l)))); Object.entries(MATHSTEPS).forEach(([k, m]) => m.steps.forEach(st => one("step " + k, st.cap)));
      for (const f of ["formulas.html", "last-look.html", "night-before.html", "index.html"]) one(f, new DOMParser().parseFromString((await (await fetch(f, { cache: "no-store" })).text()).replace(/<(style|script)[\s\S]*?<\/\1>/g, "").replace(/<\/(?:li|p|td|h\d|div)>|<br>/g, "$& ; "), "text/html").body.textContent.replace(/\s+/g, " "));
      let kl = 0; Q.concat(MQ).forEach(q => { const c = DCPD.ofQ(q); if (c) q.o.forEach((o, i) => { const m = i !== q.a && DCPD.slipOf(c, q, i); if (m) (m.you || []).concat(m.okSum || []).forEach(x => one("mistake " + q.id, x.s)); });
        const k = CALC.keys(q); if (k) { kl++; const [l, v] = k.split(" = "), w = CALC.calc(l.replace(/[ ,]/g, "")); if (Math.abs(w - +v.replace(/,/g, "")) > 1e-6) out.push(q.id + ": the calculator line " + k + " shows " + w); if (/%/.test(k) || !CALC.wantsCalc(q.q, q.o)) out.push(q.id + ": " + k); } });
      if (kl !== 38) out.push(kl + " questions have a calculator line, not 38");
      Q.concat(MQ).forEach(q => { const f = PICS.figure(q); if (f) { const t = f.textContent; see("picture " + q.id, t); f.querySelectorAll(".spc,.pt,text").forEach(e => one("picture " + q.id, e.textContent)); if (/ ÷ 100 =/.test(t) && f.classList.contains("qsteps") && !/The exam calculator has no % key/.test(t)) out.push(q.id + ": ÷ 100 with no reason under it"); } });
      return out; });
    r.slice(0, 12).forEach(x => bad(x)); if (r.length > 12) bad((r.length - 12) + " more");
    // "80% × $400,000" in an explanation keeps its %; under it, once, the same sum in keys: in Practice after an answer, and in a mock's result row
    const kq = await p.evaluate(() => { const q = Q.find(q => CALC.keys(q) === "400,000 × 80 ÷ 100 = 320,000"), n = Q.find(q => CALC.wantsCalc(q.q, q.o) && !CALC.keys(q)), out = []; if (!q || !n) return ["no question to try"];
      const see = (where, box, want) => { const k = [...box.querySelectorAll(".ckline")]; if (k.length !== want) out.push(`${where}: ${k.length} calculator lines, not ${want}`); if (want && k[0] && (k[0].textContent !== "On the calculator: 400,000 × 80 ÷ 100 = 320,000" || !k[0].hasAttribute("data-noread") || !k[0].nextElementSibling || !k[0].nextElementSibling.matches(".wn"))) out.push(`${where}: "${k[0].textContent}"`); };
      for (const [x, want] of [[q, 1], [n, 0]]) { setMode("practice"); deck = [x]; i = 0; right = 0; answered = false; render(); document.querySelector(`#quiz .opts .opt[data-oi="${x.a}"]`).click(); see("Practice", document.querySelector("#quiz .fb"), want); see("mock result", missEl(x, null, false), want); }
      return out; }); kq.forEach(x => bad(x));
    // the keys fill whole rows, with no hole where % was; a % typed on a keyboard changes nothing
    await p.evaluate(() => { const q = Q.find(q => CALC.needsMath(q.q, q.o)); setMode("practice"); deck = [q]; i = 0; answered = false; render(); }); await W(400);
    if (!(await p.evaluate(() => CALC.isOpen()))) { await tap(p, s, "#quiz .calcbtn"); await W(400); }
    const g = await p.evaluate(() => { const b = document.querySelector(".calc .ckeys").getBoundingClientRect(), ks = [...document.querySelectorAll(".calc .ckeys button")].map(k => k.getBoundingClientRect()), gap = 6; let hole = 0;
      for (let x = b.left + 8; x < b.right - 4; x += 12) for (let y = b.top + 8; y < b.bottom - 4; y += 12) if (!ks.some(k => x >= k.left - gap && x <= k.right + gap && y >= k.top - gap && y <= k.bottom + gap)) hole++; return { hole, low: Math.min(...ks.map(k => k.height)), w: b.width }; });
    if (g.hole) bad("the keys leave a hole: " + g.hole + " points with no key"); if (g.low < 36) bad("a key is " + g.low + "px tall");
    if (!isPhone(s)) { await p.click(".calc .cres"); await p.keyboard.type("8000%*75%/100"); await p.keyboard.press("Enter"); await W(150); const v = await p.evaluate(() => document.querySelector(".calc .cres").textContent); if (v !== "6,000") bad("typed 8000%*75%/100, the calculator shows " + v + ", so % does something"); }
  },

  // task 460: notes with the calculator, in a mock only (Practice and "Your turn" have no button for them). Folded in every new mock; opened, the field is to the
  // right of the keys, and the answers stay clear of it. Kept with that mock's own run (a fold, another question, a reload), gone when the mock is finished, left or
  // started again, never in a shared link or a result. What is typed there picks no answer and presses no key.
  "Mock notes: folded in a mock, open to the right of the keys, for that mock only (task 460)": async (p, s, bad) => {
    const NOTE = "8,000 x 50 / 100 = 4000 abcd1 zq-note", ph = isPhone(s);
    await go(p, "#practice"); await W(500);
    // Practice has the calculator but no notes
    const pr = await p.evaluate(async () => { const q = Q.find(q => CALC.needsMath(q.q, q.o)); setMode("practice"); deck = [q]; i = 0; answered = false; render(); await new Promise(r => setTimeout(r, 300)); if (!CALC.isOpen()) document.querySelector("#quiz .calcbtn").click(); await new Promise(r => setTimeout(r, 200));
      const b = document.querySelector(".calc"), o = { open: CALC.isOpen(), note: !!b.querySelector(".cnote").getClientRects().length, btn: !!b.querySelector(".cnb").getClientRects().length }; b.querySelector(".cx").click(); const z = document.createElement("div"); z.className = "xquiz"; z.style.cssText = "margin:20px"; z.innerHTML = "<h4>Your turn</h4><p class=xq></p><div class=opts></div>"; document.querySelector("main,.wrap").prepend(z); CALC.openFor(z); await new Promise(r => setTimeout(r, 200)); o.turn = !!b.querySelector(".cnb").getClientRects().length || !!b.querySelector(".cnote").getClientRects().length; o.turnOpen = CALC.isOpen(); b.querySelector(".cx").click(); z.remove(); return o; });
    if (!pr.open || pr.note || pr.btn || !pr.turnOpen || pr.turn) bad(`Practice and Your turn must have no notes: ${JSON.stringify(pr)}`);
    const toMath = () => p.evaluate(async () => { const k = mock.qs.findIndex((_, j) => CALC.needsMath(mq(j).q, mq(j).o)); mock.cur = k; mock.ans[k] = null; saveMock(); mockRender(); mockToCard(); await new Promise(r => setTimeout(r, 350)); return k; });
    const openIt = async () => { if (!(await p.evaluate(() => CALC.isOpen()))) { await tap(p, s, "#mockUI .calcbtn"); await W(350); } };
    const R = () => p.evaluate(() => { const b = document.querySelector(".calc"), r = b.getBoundingClientRect(), n = b.querySelector("textarea"), a = document.querySelector("#mockUI .opts").getBoundingClientRect(), v = e => !!e.getClientRects().length, f = v(n) && n.getBoundingClientRect();
      return { dock: b.classList.contains("dock"), top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), ansBottom: Math.round(a.bottom), ansLeft: Math.round(a.left), field: v(n), fw: f ? Math.round(f.width) : 0, fh: f ? Math.round(f.height) : 0, fs: parseFloat(getComputedStyle(n).fontSize), keys: v(b.querySelector(".ckeys")), kr: Math.round(b.querySelector(".ckeys").getBoundingClientRect().right), kmin: Math.round(Math.min(...[...b.querySelectorAll(".ckeys button")].flatMap(e => [e.getBoundingClientRect().width, e.getBoundingClientRect().height]))), kn: new Set([...b.querySelectorAll(".ckeys button")].map(e => { const q = e.getBoundingClientRect(); return Math.round(q.left) + "," + Math.round(q.top); })).size, fl: f ? Math.round(f.left) : 0, gap: f ? Math.round(f.top - b.querySelector(".cnb").getBoundingClientRect().bottom) : 0, qTop: Math.round(document.querySelector("#mockUI .qtext").getBoundingClientRect().top), qw: Math.round(document.querySelector("#mockUI .qcard").getBoundingClientRect().width), res: v(b.querySelector(".cres")), btn: v(b.querySelector(".cnb")), pressed: b.querySelector(".cnb").getAttribute("aria-pressed"), val: n.value, vw: innerWidth, vh: innerHeight, sw: document.documentElement.scrollWidth - innerWidth, head: [...b.querySelectorAll(".chead>*")].filter(v).every(e => e.getBoundingClientRect().right <= r.right && e.getBoundingClientRect().left >= r.left) }; });
    await p.evaluate(() => { store.set("ribo-mock-save", null); setMode("mock"); mockStart("gaps"); }); await W(500);
    const k = await toMath(); await openIt(); const r0 = await R();
    if (!r0.btn || r0.field || !r0.keys || !r0.head || r0.pressed !== "false" || (!ph && !r0.dock && r0.right - r0.left !== 196)) bad(`a mock's calculator should open with one Notes button and the notes folded: ${JSON.stringify(r0)}`);
    if (ph && r0.ansBottom > r0.top + 1 && r0.qTop > 150) bad(`the calculator covers the answers by ${r0.ansBottom - r0.top}px`);
    await tap(p, s, ".calc .cnb"); await W(350); const r1 = await R();
    if (!r1.field || !r1.keys || !r1.res || !r1.head || r1.pressed !== "true" || r1.fl < r1.kr || r1.gap < 3 || r1.fs < 16 || r1.fw < 110 || r1.fh < 120 || r1.sw > 1 || r1.bottom > r1.vh + 1 || r1.right > r1.vw || r1.left < 0) bad(`opened, the notes should be right of the keys and on screen: ${JSON.stringify(r1)}`);
    if (r1.kn !== 20 || r1.kmin < (ph ? 36 : 34)) bad(`with the notes open, ${r1.kn} keys have their own place and the smallest side is ${r1.kmin}px`);
    if (r1.dock ? r1.ansBottom > r1.top + 1 && r1.qTop > 150 : r1.right > r1.ansLeft) bad(`the open notes cover the answers: ${JSON.stringify(r1)}`);
    if (!ph && r1.qw < r0.qw - 1) bad(`the question got narrower: ${r0.qw}px, then ${r1.qw}px`);
    await tap(p, s, ".calc .cnote textarea"); await p.keyboard.type(NOTE); await W(150);
    const ty = await p.evaluate(() => ({ note: mock.notes, saved: (store.get("ribo-mock-save", {}) || {}).notes, ans: mock.ans[mock.cur], cur: mock.cur, ex: CALC.state().ex }));
    if (ty.note !== NOTE || ty.saved !== NOTE || ty.ans !== null || ty.cur !== k || ty.ex) bad(`after typing: ${JSON.stringify(ty)}`);
    await p.keyboard.press("Escape"); await W(100);
    // the link and the page hold none of it
    const sh = await p.evaluate(() => { const l = SHARE.link(); return l + JSON.stringify(SHARE.dec(l.split("#s=")[1])); }); if (/zq-note|notes/.test(sh)) bad("the notes are in the shared link");
    // another question, then a reload and Resume: the same notes
    await p.evaluate(() => { mock.cur = mock.cur ? 0 : 1; saveMock(); mockRender(); }); await W(300); await toMath(); await openIt(); if ((await R()).val !== NOTE) bad("the notes are lost after another question");
    { const o = (await R()).field; await tap(p, s, ".calc .cnb"); await W(250); const f = await R(); if (f.field === o || f.val !== NOTE) bad(`a tap on Notes: field shown ${o}, then ${f.field}, text "${f.val}"`); if (f.field) { await tap(p, s, ".calc .cnb"); await W(200); } const e = await R(); if (e.field || e.sw > 1 || Math.abs(e.qw - r0.qw) > 1) bad(`folded again: ${JSON.stringify(e)}`); }
    await p.reload(); await W(1200); await p.evaluate(() => { setMode("mock"); mockResumeSaved(); }); await W(500); await toMath(); await openIt(); if ((await R()).val !== NOTE) bad("a reload and Resume lose the notes");
    // finished: gone from the saved run and not in the result; a new mock and a mock after Leave start empty
    const fin = await p.evaluate(async () => { mock.ans = mock.ans.map((_, j) => mq(j).a); mockFinish(); await new Promise(r => setTimeout(r, 500)); let all = ""; for (let j = 0; j < localStorage.length; j++) all += localStorage.getItem(localStorage.key(j)); return { left: /zq-note/.test(all), page: document.body.textContent.includes("zq-note"), open: CALC.isOpen() }; });
    if (fin.left || fin.page || fin.open) bad(`after Finish: notes still saved ${fin.left}, on the page ${fin.page}, calculator open ${fin.open}`);
    for (const how of ["start", "leave"]) { if (how === "leave") { await p.evaluate(() => { mock.notes = "zq-note"; saveMock(); mockLeave(); }); await W(200); if (await p.evaluate(() => /zq-note/.test(localStorage.getItem("ribo-mock-save") || ""))) bad("Leave keeps the notes"); }
      await p.evaluate(() => { setMode("mock"); mockStart("gaps"); }); await W(400); await toMath(); await openIt(); const v = await R(); if (v.val || v.field) bad(`a new mock (${how}) opens with "${v.val}", notes shown ${v.field}`); }
    await p.evaluate(() => { mockLeave(); setMode("practice"); });
  },

  // task 461: three topics a learner was unsure of: OPCF 44R's gap, what counts as an automobile, the named insured dies. Each has a picture in lesson 3 and under its
  // questions, and our own questions. 44R covers a low limit, no insurance and an unidentified car everywhere it is explained; no line gives a number of days after a death.
  "44R, what is an automobile, the named insured dies: a picture, lesson lines and questions for each (task 461)": async (p, s, bad) => {
    await go(p, "#course"); await W(400);
    const r = await p.evaluate(async () => { const o = { out: [] }, say = m => o.out.push(m), IDS = ["opcf44-gap", "what-is-auto", "named-dies"], Wt = ms => new Promise(r => setTimeout(r, ms));
      for (const id of IDS) { const x = EXPLAINERS.find(x => x.id === id), h = document.querySelector(`#v-course [data-explainer="${id}"], main [data-explainer="${id}"]`); if (!x || !h) { say("no picture in the lesson: " + id); continue; }
        for (let d = h.closest("details"); d; d = d.parentElement.closest("details")) d.open = true; h.scrollIntoView({ block: "center" }); await Wt(300);
        const svg = h.querySelector(".xsvg"); if (!svg) { say(id + " is not drawn"); continue; }
        for (let k = 0; k < x.steps.length; k++) { if (k) h.querySelector('[data-x="next"]').click(); await Wt(700); const b = svg.getBoundingClientRect(), T = [...svg.querySelectorAll(".xp:not(.off)")].flatMap(g => [...g.querySelectorAll("text")].filter(t => t.textContent.trim()).map(t => { const r = t.getBoundingClientRect(), f = g.querySelector("rect.xf"), fr = f && t.classList.contains("xbt") ? f.getBoundingClientRect() : null; return { t: t.textContent, r, fr }; }));
          T.forEach(a => { if (a.r.left < b.left - 1 || a.r.right > b.right + 1 || a.r.bottom > b.bottom + 1) say(`${id} step ${k + 1}: "${a.t}" is cut off`); if (a.fr && (a.r.left < a.fr.left || a.r.right > a.fr.right)) say(`${id} step ${k + 1}: "${a.t}" is wider than its box`); });
          T.forEach((a, i) => T.slice(i + 1).forEach(c => { if (Math.min(a.r.right, c.r.right) - Math.max(a.r.left, c.r.left) > 1 && Math.min(a.r.bottom, c.r.bottom) - Math.max(a.r.top, c.r.top) > 2) say(`${id} step ${k + 1}: "${a.t}" over "${c.t}"`); })); } }
      const h = document.querySelector('[data-explainer="opcf44-gap"] .xtool'), set = (k, v) => { const e = h.querySelector(`[data-i="${k}"]`); e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); }, paid = () => h.querySelector(".xpaid").textContent;
      if (!h) say("44R has no amounts to move"); else for (const [th, dm, want] of [[200000, 900000, "44R: $700,000"], [500000, 1300000, "44R: $500,000"], [1000000, 1400000, "44R: $0"], [2000000, 3000000, "44R: $0"], [300000, 200000, "44R: $0"]]) { set("their", th); set("dmg", dm); if (!paid().startsWith(want)) say(`their limit ${th}, damages ${dm}: ${paid()}, not ${want}`); }
      const dies = JSON.stringify(EXPLAINERS.find(x => x.id === "named-dies")) + Q.filter(q => /\bdies\b/.test(q.q) && /239 \(4\)|condition 3/.test(q.e)).map(q => JSON.stringify(q)).join(" "); if (/\b\d+ (consecutive |straight )?days?\b/i.test(dies)) say("a number of days after a death");
      const ll = new DOMParser().parseFromString(await (await fetch("last-look.html", { cache: "no-store" })).text(), "text/html").getElementById("l50-26").textContent; if (!/not identified/.test(ll) || !/Section 5 pays first/.test(ll) || !/lower than your 44R limit/.test(ll)) say("last look, 44R: " + ll);
      const oc = document.getElementById("oc-44R"); if (oc && !/none, or is never found/.test(oc.textContent)) say("the 44R card misses uninsured or unidentified drivers");
      const nq = [["The only named insured on an Ontario auto policy dies", "The spouse is treated as the insured", "named-dies"], ["A homeowner who lived alone dies", "Call the insurer now", "named-dies"], ["An at-fault driver with a $500,000 liability limit", "$500,000", "opcf44-gap"], ["Your client has OPCF 44R with a $1,000,000 limit", "Nothing, because", "opcf44-gap"], ["Which of these needs auto insurance", "A moped", "what-is-auto"], ["A client takes the pedals off an e-bike", "It needs a licence", "what-is-auto"]];
      for (const [a, k, id] of nq) { const q = Q.find(q => q.q.startsWith(a)); if (!q || !q.o[q.a].startsWith(k)) { say("question or its key: " + a); continue; } const t = q.q + " " + q.o[q.a], x = EXPLAINERS.find(z => z.asks && z.asks.d.includes(q.d) && [].concat(z.asks.re).every(r => r.test(t)) && !(z.asks.not && z.asks.not.test(t))); if (!x || x.id !== id) say(`under "${a}": ${x ? x.id : "no picture"}`); }
      o.sx = document.documentElement.scrollWidth - document.documentElement.clientWidth; return o; });
    r.out.slice(0, 12).forEach(bad); if (r.sx > 0) bad(`the page scrolls sideways by ${r.sx}px`);
  },
  "QA fixes: crash letters above the star, the calculator's x inside its box, a Map tap shows its line in view": async (p, s, bad) => {
    // 1. every crash on the Most tested screen: each car letter is painted after (above) every crash star
    await go(p, "#laws");
    await p.evaluate(() => LAWS.open("fdr", "lw-fdr-top")); await W(2200);
    if (!(await p.$("#lw-fdr-top .lw-fdr-mtc button"))) bad("Most tested did not open");
    else for (let i = 0; i < 6; i++) {
      await tap(p, s, `#lw-fdr-top .lw-fdr-mtc button[data-i="${i}"]`); await W(3200);
      const o = await p.evaluate(() => { const svg = document.querySelector("#lw-fdr-top .lw-fdr-mtp svg"), hs = [...svg.querySelectorAll(".lw-fdr-hit")], ts = [...svg.querySelectorAll(".lw-fdr-ct")];
        const after = ts.every(t => hs.every(h => h.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING));
        const on = hs.filter(h => h.classList.contains("on")).length;
        const near = ts.map(t => { const r = t.getBoundingClientRect(); return Math.round(r.width) > 0 && r.top > 0; }).every(Boolean);
        return { n: ts.length, hits: hs.length, on, after, near }; });
      if (!o.n || !o.after || !o.near || o.on !== o.hits) bad(`crash ${i}: letters ${o.n}, stars ${o.hits} (${o.on} shown), letters above the stars ${o.after}, letters placed ${o.near}`);
    }
    // 2. the calculator head: handle, title, Recipes and x all inside the box
    await go(p, "#practice");
    await p.evaluate(() => { sessionStorage.removeItem("ribo-calc-pos"); const ms = Q.filter(q => CALC.needsMath(q.q, q.o)); setMode("practice"); deck = ms.slice(0, 3); i = 0; answered = false; render(); });
    await W(300);
    if (!(await p.evaluate(() => CALC.isOpen()))) { await tap(p, s, "#quiz .calcbtn"); await W(300); }
    const c = await p.evaluate(() => { const b = document.querySelector(".calc"); if (!b) return null; const rb = b.getBoundingClientRect(), cs = getComputedStyle(b), pr = parseFloat(cs.paddingRight), pl = parseFloat(cs.paddingLeft);
      const parts = [".cdrag", ".chead>span", ".crec", ".cx"].map(q => { const e = b.querySelector(q); if (!e || e.hidden || !e.getClientRects().length) return null; const r = e.getBoundingClientRect(); return { q, l: Math.round(r.left - rb.left), r: Math.round(rb.right - r.right), w: Math.round(r.width) }; }).filter(Boolean);
      const x = b.querySelector(".cx").getBoundingClientRect(); return { parts, xw: Math.round(x.width), xh: Math.round(x.height), sw: b.scrollWidth, cw: b.clientWidth }; });
    if (!c) bad("the calculator did not open");
    else { const out = c.parts.filter(z => z.l < -1 || z.r < 1); if (out.length || c.sw > c.cw + 1 || c.xh < 32) bad(`the calculator head does not fit its box: ${JSON.stringify(c)}`); }
    await p.evaluate(() => { const x = document.querySelector(".calc .cx"); if (x) x.click(); });
    // 3. Map: a tap shows the item's line right under it, on screen
    await go(p, "#map"); await W(300);
    for (const id of ["fsra", "insurer", "claims"]) {
      await p.evaluate(id => document.querySelector(`#bigmap .node[data-node="${id}"]`).scrollIntoView({ block: "center" }), id); await W(250);
      await tap(p, s, `#bigmap .node[data-node="${id}"]`); await W(900);
      const m = await p.evaluate(id => { const b = document.querySelector(`#bigmap .node[data-node="${id}"]`), pn = document.getElementById("bigpanel"), r = pn.getBoundingClientRect(), nav = document.querySelector("nav.tabs").getBoundingClientRect().bottom;
        return { sel: b.classList.contains("sel"), next: b.nextElementSibling === pn, h3: (pn.querySelector("h3") || {}).textContent || "", name: b.textContent, top: Math.round(r.top), bot: Math.round(r.bottom), vh: innerHeight, nav: Math.round(Math.max(0, nav)), sw: document.documentElement.scrollWidth, iw: innerWidth }; }, id);
      if (!m.sel || !m.next || !m.h3 || !m.name.startsWith(m.h3.replace(/ PDF$/, "").trim()) || m.top < m.nav || m.bot > m.vh || m.sw > m.iw) bad(`Map ${id}: the line is not right under the tapped item, on screen: ${JSON.stringify(m)}`);
    }
    // QA: Complaints tapped right after Claims, with no scroll between: its line's heading is below the tab bar, not under it
    await tap(p, s, '#bigmap .node[data-node="complain"]'); await W(900);
    { const m = await p.evaluate(() => { const pn = document.getElementById("bigpanel"), h = pn.querySelector("h3"), nav = document.querySelector("nav.tabs").getBoundingClientRect().bottom;
        return { h3: (h || {}).textContent || "", top: h ? Math.round(h.getBoundingClientRect().top) : -1, bot: h ? Math.round(h.getBoundingClientRect().bottom) : -1, nav: Math.round(Math.max(0, nav)), vh: innerHeight }; });
      if (!/^Complaints/.test(m.h3) || m.top < m.nav || m.bot > m.vh) bad(`Map: Complaints after Claims, the heading is not on screen below the tab bar: ${JSON.stringify(m)}`); }
  },
  "Calculator: drag it by its head, it stays on screen and keeps its spot": async (p, s, bad) => {
    await go(p, "#practice");
    const ask = () => p.evaluate(() => { const ms = Q.filter(q => CALC.needsMath(q.q, q.o)); setMode("practice"); deck = ms.slice(0, 3); i = 0; answered = false; render(); });
    const R = () => p.evaluate(() => { const b = document.querySelector(".calc"), r = b.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), r: Math.round(r.right), b: Math.round(r.bottom), vw: innerWidth, vh: innerHeight, dock: b.classList.contains("dock"), open: !b.hidden }; });
    const cdp = isPhone(s) ? await p.context().newCDPSession(p) : null;   // a phone drags by touch (the mouse sends no moves in phone emulation)
    const drag = async (dx, dy) => { const h = await p.$(".calc .cdrag"), bb = await h.boundingBox(), x = bb.x + bb.width / 2, y = bb.y + bb.height / 2;
      if (cdp) { const T = (type, k) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x: x + dx * k / 5, y: y + dy * k / 5 }] });
        await T("touchStart", 0); for (let k = 1; k <= 5; k++) await T("touchMove", k); await T("touchEnd", 5); }
      else { await p.mouse.move(x, y); await p.mouse.down(); for (let k = 1; k <= 5; k++) await p.mouse.move(x + dx * k / 5, y + dy * k / 5); await p.mouse.up(); }
      await W(150); };
    await p.evaluate(() => sessionStorage.removeItem("ribo-calc-pos"));
    await ask(); await W(300);
    if (!(await R()).open) { await tap(p, s, "#quiz .calcbtn"); await W(300); }
    const a = await R();
    if (!a.open) return bad("the calculator did not open");
    const hd = await p.evaluate(() => { const h = document.querySelector(".calc .cdrag"), r = h.getBoundingClientRect(); return { t: h.textContent, l: h.getAttribute("aria-label"), w: r.width, h: r.height }; });
    if (hd.t !== "⠿" || !/Move the calculator/.test(hd.l || "") || hd.w < 36 || hd.h < 36) bad(`the handle: ${JSON.stringify(hd)}`);
    try {
      if (!isPhone(s)) {
        const card = await p.evaluate(() => Math.round(document.querySelector("#quiz .qcard").getBoundingClientRect().left));
        if (a.r > card) bad(`on first open the calculator covers the question (${a.r} > ${card})`);
        await drag(60, 80); const b = await R();
        if (Math.abs(b.x - a.x - 60) > 2 || Math.abs(b.y - a.y - 80) > 2) bad(`a drag of 60, 80 moved it from ${a.x},${a.y} to ${b.x},${b.y}`);
        await p.setViewportSize({ width: a.vw - 40, height: a.vh }); await W(300); await p.setViewportSize({ width: a.vw, height: a.vh }); await W(300);
        await p.evaluate(() => { i = 1; answered = false; render(); }); await W(400);
        if (!(await R()).open) { await tap(p, s, "#quiz .calcbtn"); await W(300); }
        const c = await R(); if (Math.abs(c.x - b.x) > 2 || Math.abs(c.y - b.y) > 2) bad(`after a resize and the next question it is at ${c.x},${c.y}, not ${b.x},${b.y}`);
        await drag(4000, 4000); const d = await R();
        if (d.r > d.vw - 7 || d.b > d.vh - 7 || d.x < 8 || d.y < 8) bad(`dragged far away it left the screen: ${JSON.stringify(d)}`);
        await p.reload(); await W(1500); await ask(); await W(400);
        if (!(await R()).open) { await tap(p, s, "#quiz .calcbtn"); await W(300); }
        const e = await R(); if (Math.abs(e.x - d.x) > 2 || Math.abs(e.y - d.y) > 2) bad(`after a reload it is at ${e.x},${e.y}, not the spot it was moved to (${d.x},${d.y})`);
        await p.dblclick(".calc .cdrag"); await W(200); const f = await R();
        if (Math.abs(f.x - a.x) > 2 || Math.abs(f.y - a.y) > 2) bad(`a double-click on the handle left it at ${f.x},${f.y}, not back at ${a.x},${a.y}`);
      } else {
        if (!a.dock) bad("on a phone the calculator is not docked");
        await drag(30, -200); const b = await R();
        if (!b.dock || Math.abs(b.y - (a.y - 200)) > 2 || b.x !== a.x || b.w !== a.w) bad(`docked, a drag of 30, -200 moved it from ${a.x},${a.y} to ${b.x},${b.y} (width ${a.w} → ${b.w})`);
        await drag(0, -4000); const c = await R(); if (c.y < 8) bad(`dragged up it left the screen: top ${c.y}`);
        await p.focus(".calc .cdrag"); await p.keyboard.press("ArrowDown"); await W(100); const d = await R();
        if (d.y !== c.y + 16) bad(`ArrowDown on the handle moved it from ${c.y} to ${d.y}`);
        await p.dblclick(".calc .cdrag"); await W(200); const e = await R();
        if (Math.abs(e.y - a.y) > 2) bad(`a double-click on the handle left it at top ${e.y}, not back at ${a.y}`);
      }
    } finally { await p.evaluate(() => { sessionStorage.removeItem("ribo-calc-pos"); CALC.close && CALC.close(); }); }
  },
  // task 278: Today's "Do this next" step in the last week is one calm tinted card: no outline or shadow, its number inside it and lined up with the
  // other steps' numbers, the pill on its own line above the title (it touches neither the number nor the title), the text where steps 2-4 start
  "Today: Do this next holds its whole step, number included, the pill on its own line": async (p, s, bad) => {
    await go(p, "#plan");
    await p.evaluate(() => { const d = new Date(Date.now() + 2 * 864e5), e = document.getElementById("examDate"); e.value = d.toISOString().slice(0, 10); e.dispatchEvent(new Event("change", { bubbles: true })); renderToday(); });
    await W(300);
    const g = await p.evaluate(() => { const li = document.querySelector("#today .final li.fnow"); if (!li) return null; const o = [...li.parentElement.children].find(x => x !== li && x.querySelector(":scope > b"));
      const R = x => x.getBoundingClientRect(), L = R(li), B = R(li.querySelector(":scope > b")), OB = o ? R(o.querySelector(":scope > b")) : null, C = R(li.closest(".today") || li.parentElement.parentElement);
      const cs = getComputedStyle(li), bf = getComputedStyle(li, "::before"), af = getComputedStyle(li, "::after");
      const pillTop = L.top + parseFloat(bf.top), pillBot = pillTop + parseFloat(bf.height), numL = L.left + parseFloat(af.left), numR = numL + parseFloat(af.width), numT = L.top + parseFloat(af.top);
      return { marker: cs.listStyleType, num: af.content, numInside: numL >= L.left && numR <= B.left - 2, numOnTitle: Math.abs(numT - B.top) <= 2, pillAbove: pillBot <= B.top - 2 && pillTop >= L.top + 4,
        pillClearOfNum: parseFloat(bf.left) >= parseFloat(af.width) + 2, textStart: OB ? Math.abs(B.left - OB.left) <= 1 : false, inCard: L.left >= C.left + 4 && L.right <= C.right - 4,
        calm: cs.outlineStyle === "none" && cs.boxShadow === "none" && parseFloat(cs.borderTopWidth) === 0 && cs.backgroundColor !== "rgba(0, 0, 0, 0)", radius: cs.borderTopLeftRadius }; });
    if (!g) return bad('no "Do this next" step on Today with the exam 2 days away');
    const off = Object.entries(g).filter(([k, v]) => v === false).map(([k]) => k);
    if (off.length || g.marker !== "none" || !/counter/.test(g.num) || g.radius !== "12px") bad(`"Do this next": ${off.join(", ") || "ok"}; ${JSON.stringify(g)}`);
  },
  // task 264: the six most tested crashes at the top of the Fault Determination Rules page, reached from the Course and the Map;
  // each chip plays its rule's own crash, then the bars show the rule's own % and section (fdr.js); on a phone chips, crash and bars fit one screen
  "Fault rules: Most tested, six crashes on one screen, each with the rule's % and section": async (p, s, bad) => {
    const KEYS = ["6-2", "10-5", "12-5", "15-2", "17-1", "19-a"];
    await go(p, "#course");
    const links = await p.evaluate(() => ["#v-course", "#v-map"].map(v => document.querySelectorAll(`${v} .fdrtop a[data-open-law="fdr"][data-at="lw-fdr-top"]`).length).join(","));
    if (links !== "1,1") bad(`links to Most tested in Course, Map: ${links}`);
    await p.evaluate(() => { const a = document.querySelector("#v-course .fdrtop a"); for (let d = a.closest("details"); d; d = d.parentElement.closest("details")) d.open = true; a.scrollIntoView({ block: "center" }); });
    await W(300); await tap(p, s, "#v-course .fdrtop a"); await W(2200);
    if (!(await p.$("#lw-fdr-top .lw-fdr-mtc button"))) return bad("the Course link did not open the Most tested screen");
    const first = await p.evaluate(() => { const sec = document.getElementById("lw-fdr-top"), law = document.getElementById("law-fdr");
      return { top: law.querySelector(".lw-fdr-sec") === sec, n: sec.querySelectorAll(".lw-fdr-mtc button").length }; });
    if (!first.top || first.n !== 6) bad(`Most tested is not the page's first section, or has ${first.n} chips`);
    if (isPhone(s)) {
      const f = await p.evaluate(() => { const nav = document.querySelector("nav.tabs").getBoundingClientRect().bottom, bk = document.getElementById("lawBack"), sec = document.getElementById("lw-fdr-top");
        const lim = Math.max(nav, bk && !bk.hidden ? bk.getBoundingClientRect().bottom : 0), r = x => sec.querySelector(x).getBoundingClientRect();
        return { lim: Math.round(lim), chips: Math.round(r(".lw-fdr-mtc").top), bars: Math.round(r(".lw-fdr-mtf").bottom), vh: innerHeight, sw: document.documentElement.scrollWidth, iw: innerWidth }; });
      if (f.chips < f.lim || f.bars > f.vh || f.sw > f.iw) bad(`on a phone the chips, crash and bars are not on one screen: ${JSON.stringify(f)}`);
    }
    const want = await p.evaluate(K => K.map(k => { const it = LAWS.items.fdr._data.I.find(x => x.k === k); return it ? { k, v: `${it.f.A}%/${it.f.B}%`, cite: "Reg. 668, s. " + it.s, cap: it.cap } : { k }; }), KEYS);
    const read = () => p.evaluate(() => ({ v: [...document.querySelectorAll("#lw-fdr-top .lw-fdr-mtv")].map(x => x.textContent).join("/"), cite: document.querySelector("#lw-fdr-top .lw-fdr-mts").textContent, cap: document.querySelector("#lw-fdr-top .lw-fdr-mtcap").textContent,
      w: [...document.querySelectorAll("#lw-fdr-top .lw-fdr-mtt i")].map(x => Math.round(x.getBoundingClientRect().width / x.parentElement.getBoundingClientRect().width * 100)).join("/"), svg: !!document.querySelector("#lw-fdr-top .lw-fdr-mtp svg .lw-fdr-car") }));
    for (let i = 0; i < KEYS.length; i++) {
      if (!want[i].v) { bad(`rule ${KEYS[i]} is not in fdr.js`); continue; }
      await tap(p, s, `#lw-fdr-top .lw-fdr-mtc button[data-i="${i}"]`);
      const early = await read();
      if (i === 1 && early.v.replace("/", "")) bad(`the bars show before the crash has played: ${early.v}`);
      await W(3500); const g = await read(), pc = want[i].v.replace(/%/g, "");
      if (g.v !== want[i].v || g.cite !== want[i].cite || g.cap !== want[i].cap || !g.svg) bad(`${KEYS[i]}: shows ${JSON.stringify(g)}, fdr.js has ${JSON.stringify(want[i])}`);
      else if (g.w.split("/").some((w, j) => Math.abs(+w - +pc.split("/")[j]) > 2)) bad(`${KEYS[i]}: bars ${g.w}, % ${pc}`);
    }
    // reduced motion: the end state right away
    await p.emulateMedia({ reducedMotion: "reduce" });
    await tap(p, s, '#lw-fdr-top .lw-fdr-mtc button[data-i="1"]'); await W(200);
    const rm = await read(); await p.emulateMedia({ reducedMotion: "no-preference" });
    if (rm.v !== want[1].v || rm.cite !== want[1].cite) bad(`with reduced motion the end state does not show at once: ${JSON.stringify(rm)}`);
  },
  "Practice: Where this fits maps tap to their glossary line": async (p, s, bad) => {
    await go(p, "#practice");
    const pick = await p.evaluate(() => { const qs = Q.concat(MQ).filter(q => { const r = ruleFor(q); return r && r[1] === "Six principles to know by name" && whyNot(q); });
      const q = qs.find(q => /^subrogation$/i.test(q.o[q.a])); if (!q) return null; deck = [q]; i = 0; answered = false; figSeen.clear(); render(); return (q.a + 1) % q.o.length; });
    if (pick == null) return bad("no Six principles question with Subrogation as its answer");
    await tap(p, s, `#quiz .opts .opt[data-oi="${pick}"]`); await W(600);
    const st = () => p.evaluate(() => { const f = document.querySelector("#quiz .qfig"); if (!f) return null; const ps = [...f.querySelectorAll(".fmk")], d = f.querySelector(".figdef"), nm = x => (x.querySelector("b")||x).textContent.trim();
      const last = Math.max(...ps.map(x => x.getBoundingClientRect().bottom));
      return { n: ps.length, on: ps.filter(x => x.classList.contains("fon") || x.classList.contains("qhit")).map(nm), /* task 385h: a lit "This question" tile is the glow */ sel: ps.filter(x => x.getAttribute("aria-pressed") === "true").map(nm), why: ps.filter(x => x.classList.contains("fwhy")).map(nm),
        btn: ps.every(x => x.getAttribute("role") === "button" && x.tabIndex === 0), def: d && !d.hidden ? d.textContent : "", below: d && !d.hidden ? d.getBoundingClientRect().top >= last : null,
        full: d && !d.hidden ? d.getBoundingClientRect().width / (f.clientWidth - 2 * parseFloat(getComputedStyle(f).paddingLeft)) : 0, lines: document.querySelectorAll("#quiz .wnl li.fwl").length }; });
    const gl = name => p.evaluate(n => { for (const d of TOPICS) for (const g of d.groups) for (const it of g.items) if (it[1] === n) return `${it[1]}: ${it[2]}`; return null; }, name);
    let a = await st();
    if (!a) return bad("no map under the answer");
    if (a.n !== 6 || !a.btn) bad(`the six principles are not six buttons: ${JSON.stringify({ n: a.n, btn: a.btn })}`);
    if (a.on.join() !== "Subrogation") bad(`the glowing box is "${a.on.join()}", not Subrogation`);
    if (a.def || a.sel.length) bad("a meaning shows before any tap");
    const k = await p.evaluate(() => [...document.querySelectorAll("#quiz .qfig .fmk")].findIndex(x => (x.querySelector("b")||x).textContent.trim() === "Indemnity"));
    await tap(p, s, `#quiz .qfig .fmk >> nth=${k}`); await W(300); a = await st();
    const ind = await gl("Indemnity");
    if (!ind || a.def !== ind) bad(`tapping Indemnity shows "${a.def.slice(0, 70)}", not the glossary line "${(ind || "").slice(0, 70)}"`);
    if (a.sel.join() !== "Indemnity" || !a.below || a.full < 0.95) bad(`after the tap: ${JSON.stringify({ sel: a.sel, below: a.below, full: Math.round(a.full * 100) + "%" })}`);
    const k2 = await p.evaluate(() => [...document.querySelectorAll("#quiz .qfig .fmk")].findIndex(x => (x.querySelector("b")||x).textContent.trim() === "Contribution"));
    await tap(p, s, `#quiz .qfig .fmk >> nth=${k2}`); await W(300); a = await st();
    if (a.sel.join() !== "Contribution" || a.def !== await gl("Contribution") || (await p.$$("#quiz .qfig .figdef:not([hidden])")).length !== 1) bad(`a second box does not replace the first: ${JSON.stringify(a.sel)}`);
    await tap(p, s, `#quiz .qfig .fmk >> nth=${k2}`); await W(300); a = await st();
    if (a.def || a.sel.length) bad("tapping the open box again does not close its line");
    if (!a.lines) bad("no Why not the others line is linked to a box");
    else { await tap(p, s, "#quiz .wnl li.fwl"); await W(300); a = await st();
      const want = await p.evaluate(() => { const li = document.querySelector("#quiz .wnl li.fwl"); return (document.querySelectorAll("#quiz .qfig .fmk")[+li.dataset.fk].querySelector("b")||{}).textContent.trim(); });
      if (a.why.join() !== want || a.sel.join() !== want || a.def !== await gl(want)) bad(`tapping a Why not line: ${JSON.stringify({ want, why: a.why, sel: a.sel })}`); }
    // every map: its buttons sit in the figure (never its caption, vote or source), each with a glossary line; which maps get none
    const all = await p.evaluate(() => { const out = { maps: 0, with: 0, none: [], bad: [] };
      for (const t of [...new Set(FIGRULES.map(r => r[1]))]) { const qs = Q.concat(MQ).filter(q => { const r = ruleFor(q); return r && r[1] === t; }); if (!qs.length) continue; out.maps++;
        const host = document.createElement("div"); host.className = "qcard"; document.body.appendChild(host); figSeen.clear(); addFigLink(host, qs[0], false);
        const f = host.querySelector(".qfig"), ps = f ? [...f.querySelectorAll(".fmk")] : [];
        if (ps.length) out.with++; else out.none.push(t);
        if (ps.some(x => x.closest(".vote,.cap,.srcbtn,.acts,.path,.figt"))) out.bad.push(t + ": a button in the caption, vote or source");
        const ck = x => x.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
        ps.forEach(x => { ck(x); const d = f.querySelector(".figdef"); if (d.hidden || !GLOSSARY.all().concat(FIGMAP.own()).some(e => d.textContent === e.name + ": " + e.meaning)) out.bad.push(t + ": " + x.textContent.trim().slice(0, 30) + " shows no glossary line"); ck(x); });
        host.remove(); }
      return out; });
    all.bad.slice(0, 6).forEach(m => bad(m));
    if (all.with < 16) bad(`only ${all.with} of ${all.maps} maps have boxes`);
    console.log(`      maps with boxes: ${all.with} of ${all.maps}; none named by the glossary: ${all.none.join(" | ")}`);
  },
  "Practice: home coverages A to H, one grid changed in place": async (p, s, bad) => {
    await go(p, "#practice"); await p.evaluate(() => { if (window.riboVoice) riboVoice.can = () => false; });   // the silent play (task 416: with a voice, Play again reads each step)
    const all = await p.evaluate(() => { const qs = Q.concat(MQ), seen = new Set(), out = { n: 0, q: 0, bad: [] }, L = "ABCDEFGH";
      for (const q of qs) { const id = qid(q.q); if (seen.has(id)) continue; seen.add(id); const c = STEPS.concept(q); if (!c || c[0] !== "home") continue; out.n++; if (Q.includes(q)) out.q++;
        const f = PICS.figure(q), e = f && f.querySelector(".sp.cv"); if (!e) { out.bad.push(id + ": no grid"); continue; }
        const bx = [...e.querySelectorAll(".cvx")], on = c => bx.map((b, k) => b.classList.contains(c) ? L[k] : "").join(""), key = q.o[q.a];
        if (e.querySelectorAll(".cvg").length !== 1 || bx.length !== 8 || e.querySelectorAll(".sps").length !== 1) out.bad.push(id + ": not one grid of 8 boxes");
        if (bx.some(b => !b.querySelector("svg.cvi") || !b.querySelector(".cvh").textContent)) out.bad.push(id + ": a box lacks its icon or hook");
        if (bx.map((b, k) => b.querySelector(".cvh").textContent[0] === L[k] && b.querySelector(".cvn").textContent[0] === L[k]).includes(false)) out.bad.push(id + ": a hook or name does not start with its letter");
        if (bx.map(b => { const t = b.querySelector(".cvtag"); return t ? (t.classList.contains("no") ? "n" : "d") : "-"; }).join("") !== "dddn----") out.bad.push(id + ": deductible tags are not A, B, C plus 'usually not' on D");
        if (on("wa") || on("ded")) out.bad.push(id + ": step 1 is already lit or tagged");
        e.STEP.go(1); if (on("ded") !== "ABCD" || on("wa") || !/deductible applies to A to C \(usually not D/.test(e.querySelector(".spc").textContent)) out.bad.push(id + ": step 2 tags " + on("ded"));
        e.STEP.go(2); const lit = on("wa"), m = /\bCoverage ([A-H])\b/.exec(key), a = e.querySelector(".spa");
        if (lit.length !== 1 || (m && lit !== m[1])) out.bad.push(`${id}: lit "${lit}" for key "${key}"`);
        if (!e.querySelector(".spc").textContent.includes(`Coverage ${lit}:`) || a.classList.contains("fut") || a.textContent !== "Answer: " + key || on("dim").length !== 7) out.bad.push(id + ": last step caption, answer or dimming");
        if (e.STEP.n !== 3 || e.dataset.step !== "3") out.bad.push(id + ": not 3 steps"); }
      const g = TOPICS.flatMap(d => d.groups).find(g => g.h === "Coverages A to H"), txt = JSON.stringify(g);   // every fixed word on the picture is in the glossary group
      for (const w of ["at your home", "to others", "deductible", "usually not"]) if (!txt.includes(w)) out.bad.push(`the glossary no longer says "${w}"`);
      return out; });
    // task 417: the Vermont ski (E) and Tom's son (F) mock questions are parked; their slots hold questions already counted
    if (all.q !== 14 || all.n !== 23) bad(`home coverage pictures: ${all.q} in Practice and ${all.n} with the mocks, expected 14 and 23 (task 346: the tenant subrogation question has the subrogation picture; task 417: two parked; task 442: two lost-rent questions have none)`);
    all.bad.slice(0, 8).forEach(m => bad(m));
    // the real flow: a wrong pick (Coverage A) on the "unlivable for three months" question (key: Coverage D)
    const open = async () => { await p.evaluate(() => { const q = Q.concat(MQ).find(q => /^A fire makes a family's home unlivable/.test(q.q)); deck = [q]; i = 0; answered = false; render(); });
      await tap(p, s, `#quiz .opts .opt[data-oi="${await p.evaluate(() => deck[0].o.findIndex(o => /Coverage A\b/.test(o)))}"]`); await W(500); };
    const st = () => p.evaluate(() => { const e = document.querySelector("#quiz .fb > .qpic .sp.cv"); if (!e) return null; const L = "ABCDEFGH", bx = [...e.querySelectorAll(".cvx")], R = x => x.getBoundingClientRect(),
        vis = x => x && !x.hidden && +getComputedStyle(x).opacity > .9 && R(x).height > 0, nr = document.querySelector("#quiz .fb .nextrow"), f = e.closest(".qpic");
      return { step: +e.dataset.step, done: e.classList.contains("done"), words: /Step \d+ of \d+|Next step/.test(e.textContent), btns: [...e.querySelectorAll(".spb")].filter(b => !b.hidden).map(b => b.textContent.trim()).join("|"), caps: e.querySelectorAll(".spc").length, tags: bx.map((b, k) => vis(b.querySelector(".cvtag")) ? L[k] : "").join(""), chip: +getComputedStyle(e.querySelector(".cvchip")).opacity,
        wa: bx.map((b, k) => b.classList.contains("wa") ? L[k] : "").join(""), wb: bx.map((b, k) => b.classList.contains("wb") ? L[k] : "").join(""), bg: bx.map(b => getComputedStyle(b).backgroundColor),
        yp: vis(e.querySelector('.cvx[data-k="0"] .cvyp')), pk: vis(e.querySelector(".cvd.pk")) ? e.querySelector(".cvd.pk").textContent : "", det: vis(e.querySelector(".cvd.box")) ? e.querySelector(".cvd.box").textContent : "", hint: vis(e.querySelector(".cvd.leg")) ? e.querySelector(".cvd.leg").textContent : "",
        ansVis: vis(e.querySelector(".spa")), h: R(e).height, bar: (nr && getComputedStyle(nr).position === "sticky" ? R(nr).height : 0) + (document.querySelector("nav.tabs") ? R(document.querySelector("nav.tabs")).height : 0), ih: innerHeight, sw: document.documentElement.scrollWidth, iw: innerWidth,
        right: Math.max(...[...f.querySelectorAll("*")].map(x => R(x).right)), fr: R(f).right, minH: Math.min(...bx.map(b => R(b).height), ...[...e.querySelectorAll(".spb")].filter(b => !b.hidden).map(b => R(b).height)),
        hy: getComputedStyle(bx[6]).hyphens || getComputedStyle(bx[6]).webkitHyphens, nameH: R(bx[6].querySelector(".cvn")).height, btnHidden: [...e.querySelectorAll(".spb")].every(b => b.hidden), all: e.classList.contains("all"),
        sr: e.querySelectorAll("ul.cvsr li").length, bands: [...e.querySelectorAll(".cvb")].map(b => b.textContent).join(" | ") }; });
    const fit = (a, when) => { if (a.sw > a.iw + 1 || a.right > a.fr + 1) bad(`${when}: sideways overflow (page ${a.sw}/${a.iw}, widest ${Math.round(a.right)} past ${Math.round(a.fr)})`);
      if (a.h > a.ih - a.bar) bad(`${when}: the picture is ${Math.round(a.h)} px tall, more than the ${a.ih - a.bar} px between the tabs and the Next bar`); if (a.minH < 44) bad(`${when}: a tap target is ${Math.round(a.minH)} px`); };
    await open(); let a = await st();
    if (!a) return bad("no coverages grid under the Coverage D answer");
    // task 261: one screen that plays itself; STEP.go(0) holds the first state to look at it: one caption, no tags, no answer yet
    if (a.words || a.btns !== "Play again") bad(`one screen: no "Step x of n", only Play again (${JSON.stringify({ words: a.words, btns: a.btns })})`);
    await p.evaluate(() => document.querySelector("#quiz .fb > .qpic .sp.cv").STEP.go(0)); a = await st();
    if (a.step !== 1 || a.caps !== 1 || a.tags || a.wa || a.wb || a.ansVis || !/memory hooks, not definitions/.test(a.hint)) bad(`step 1: ${JSON.stringify(a)}`);
    if (a.bands !== "PAID TO YOU · A to D | PAID TO OTHERS · E to H" || a.sr !== 8) bad(`bands or the text list: ${a.bands}, ${a.sr} lines`);
    if (a.bg[0] === a.bg[4] || new Set(a.bg.slice(0, 4)).size !== 1 || new Set(a.bg.slice(4)).size !== 1) bad("the two bands do not look different");
    if (a.hy !== "none" || a.nameH > 40) bad(`"G · Damage to others' things" hyphenates or takes ${Math.round(a.nameH)} px`);
    fit(a, "step 1");
    // Play again: step 2 comes after 2.2 s and the chip runs over A to D (about 2.7 s); the answer lights up 3.8 s after step 2
    await tap(p, s, '#quiz .fb .sp.cv [data-sp="again"]'); await W(5400); a = await st();
    if (a.step !== 2 || a.tags !== "ABCD" || a.chip > .1 || a.wa) bad(`step 2 (after the chip's run): ${JSON.stringify({ step: a.step, tags: a.tags, chip: a.chip, wa: a.wa })}`);
    fit(a, "step 2");
    await W(1400); a = await st();
    if (a.step !== 3 || !a.done || a.wa !== "D" || a.wb !== "A" || !a.yp || !a.ansVis || a.bg[3] !== "rgb(122, 91, 208)" || a.bg[0] !== "rgb(224, 108, 82)") bad(`step 3: ${JSON.stringify({ step: a.step, done: a.done, wa: a.wa, wb: a.wb, yp: a.yp, ans: a.ansVis, bg: [a.bg[3], a.bg[0]] })}`);
    if (!/^Your pick, Coverage A: Dwelling\. The house itself/.test(a.pk)) bad(`the wrong pick's glossary line: "${a.pk}"`);
    fit(a, "step 3");
    await tap(p, s, '#quiz .fb .sp.cv .cvx[data-k="5"]'); await W(300); a = await st();
    if (!/^Coverage F: Voluntary medical payments: Medical costs of a guest/.test(a.det)) bad(`tapping F shows "${a.det}"`);
    if (a.sw > a.iw + 1 || a.right > a.fr + 1) bad("step 3 with a box open: sideways overflow");
    await p.evaluate(() => document.querySelector("#quiz .fb > .qpic .sp.cv").STEP.go(1)); await W(500); a = await st();
    if (a.step !== 2 || a.tags !== "ABCD" || a.wa || a.wb) bad(`state 2 again: ${JSON.stringify({ step: a.step, tags: a.tags, wa: a.wa })}`);
    await p.evaluate(() => document.querySelector("#quiz .fb > .qpic .sp.cv").STEP.go(0)); await W(500); a = await st();
    if (a.step !== 1 || a.tags) bad(`state 1 again keeps tags: ${a.tags}`);
    // reduced motion: the end state at once, every caption listed, no button
    await p.emulateMedia({ reducedMotion: "reduce" }); await open(); a = await st();
    if (!a || !a.all || a.caps !== 3 || a.tags !== "BCD" /* A is the wrong pick here: its tag gives way to "your pick" */ || a.wa !== "D" || a.wb !== "A" || !a.ansVis || !a.btnHidden || a.words || !a.pk) bad(`reduced motion: ${JSON.stringify(a && { all: a.all, caps: a.caps, tags: a.tags, wa: a.wa, wb: a.wb, ans: a.ansVis, hid: a.btnHidden, words: a.words })}`);
    if (a && (a.sw > a.iw + 1 || a.right > a.fr + 1)) bad("reduced motion: sideways overflow");   // all three captions show at once here, so the height limit is for the stepped view only
    await p.emulateMedia({ reducedMotion: "no-preference" });
  },
  "Phone fit: step buttons, step-box words, big-picture link, bar segments": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(() => { const all = Q.concat(MQ), host = document.querySelector("#v-practice") || document.body, out = { short: [], clip: [] };
      for (const id of ["z2vya5", "cpabc5", "in83un"]) { const q = all.find(q => qid(q.q) === id); if (!q) { out.short.push(id + " missing"); continue; }
        const e = PICS.figure(q); if (!e) { out.short.push(id + " no picture"); continue; } host.appendChild(e);
        e.querySelectorAll(".spb").forEach(b => { if (!b.hidden && b.getBoundingClientRect().height < 43.5) out.short.push(`${id} ${b.textContent.trim()} ${Math.round(b.getBoundingClientRect().height)}px`); });
        e.querySelectorAll(".spx").forEach(x => { if (x.scrollWidth > x.clientWidth + 1) out.clip.push(`${id} "${x.textContent.trim()}"`); });
        e.remove(); }
      return out; });
    if (r.short.length) bad("step buttons under 44 px: " + r.short.slice(0, 4).join("; "));
    if (r.clip.length) bad("words cut off in step boxes: " + r.clip.slice(0, 4).join("; "));
    await go(p, "#course");
    const c = await p.evaluate(() => { document.querySelectorAll("details.lesson").forEach(d => d.open = true);
      return { split: [...document.querySelectorAll(".split .abx")].map(x => x.closest(".split").textContent) }; });
    if (c.split.length) bad("an abbreviation is spelled out inside a bar segment: " + c.split[0].slice(0, 80));
    const f = await p.evaluate(() => { const q = Q.concat(MQ).find(q => qid(q.q) === "cpabc5"); if (!q || typeof figNodes !== "function") return null;
      const b = document.createElement("button"); b.className = "figlink"; b.textContent = "Open the big picture →"; document.body.appendChild(b); const h = b.getBoundingClientRect().height; b.remove(); return h; });
    if (f !== null && f < 43.5) bad(`"Open the big picture" link is ${Math.round(f)} px tall`);
  },
  // task 184: concept pictures. Proximate cause as the stem's own chain of dominoes (title from step 1, the first domino badged at the
  // end); E&O, ACV, claims-made / occurrence, broker / agent, negligence, peril / hazard: the principle's name is the title from step 1.
  "Practice: concept pictures": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(() => { const all = Q.concat(MQ), fb = document.querySelector("#quiz"), kinds = {}, wide = [], untitled = [];
      all.forEach(q => { const k = PICS.steps(q); if (!k || !/^(chain|eo|eo-pro|acv|occ|agent|neg|hazard|perils|faith|material|interest|indemnity|subro|rate|vicarious|reins|binder|home|oap|cgl|bizprop|rules|ab|conduct)$/.test(k[0])) return; kinds[k[0]] = (kinds[k[0]] || 0) + 1;
        const h = document.createElement("div"); fb.appendChild(h); h.appendChild(k[1]);
        const t = k[1].querySelector(".spt").textContent; if (k[0] === "conduct" ? t.trim().length < 8 : !/[A-Z&]{3,}/.test(t)) untitled.push(k[0] + ": " + t);   // conduct pictures are titled with the rule's own name, not a principle in capitals
        const right = Math.max(...[...h.querySelectorAll("*")].map(e => e.getBoundingClientRect().right)); if (right > 391) wide.push(`${Math.round(right)}px ${k[0]}: ${q.q.slice(0, 40)}`); h.remove(); });
      const ch = all.find(q => /^Lightning strikes a tree, which falls on a house/.test(q.q)), e = ch && PICS.figure(ch), plain = all.find(q => /^Which principle looks at the dominant, effective cause/.test(q.q));
      let chain = null; if (e) { const sp = e.querySelector(".sp"); sp.STEP.go(0); const t0 = sp.querySelector(".spt").textContent; sp.STEP.go(sp.STEP.n - 1);
        chain = { kind: e.dataset.kind, t0, n: sp.STEP.n, first: (sp.querySelector(".sps:last-child .spdom.first, .sps .spchain.row .spdom.first") || {}).textContent || "", links: [...sp.querySelectorAll(".spchain.row .spdom")].map(d => d.textContent) }; }
      return { kinds, wide, untitled, chain, plain: plain ? (PICS.steps(plain) || [null])[0] : "none" }; });
    for (const k of ["chain", "eo", "eo-pro", "acv", "occ", "agent", "neg", "hazard", "perils", "faith", "material", "interest", "indemnity", "subro", "rate", "vicarious", "reins", "binder", "home", "oap", "cgl", "bizprop", "rules", "ab", "conduct"]) if (!r.kinds[k]) bad(`no ${k} concept picture anywhere`);
    if (!r.chain || r.chain.kind !== "chain" || !/^PROXIMATE CAUSE/.test(r.chain.t0) || r.chain.n !== 5 || !/PROXIMATE CAUSE/.test(r.chain.first) || !/Lightning strikes a tree/.test(r.chain.first) || r.chain.links.length !== 4) bad(`cause chain: ${JSON.stringify(r.chain)}`);
    if (r.plain === "chain") bad("a proximate cause question with no chain in its stem got dominoes");
    r.untitled.slice(0, 3).forEach(u => bad(`concept picture without the principle's name as its title: ${u}`));
    if (isPhone(s)) r.wide.slice(0, 5).forEach(w => bad(`concept picture runs off a phone screen: ${w}`));
    // process-scene answers: short ones in CAPS, long ones readable (the key's own words, else sentence case)
    const at = await p.evaluate(() => [STEPS.answerText("15 days"), STEPS.answerText("FAILING TO REPORT IS ITSELF MISCONDUCT"), STEPS.answerText("RIBO MUST BE TOLD WITHIN 10 DAYS")]);
    // task 193 (second check): the picture audit's off list counts for concepts too; its false matches get none, its misses get theirs;
    // the match list per concept is printed.
    const ml = await p.evaluate(() => { const all = Q.concat(MQ), seen = new Set(), by = {}, off = [];
      all.forEach(q => { const id = qid(q.q); if (seen.has(id)) return; seen.add(id); const r = STEPS.concept(q); if (!r) return; (by[r[0]] = by[r[0]] || []).push(id); if (FIGOFF.has(id) && !/^(ab|conduct)$/.test(r[0])) off.push(id); });
      const k = id => { const q = all.find(q => qid(q.q) === id), r = q && STEPS.concept(q); return r ? r[0] : null; };
      return { by, off, no: ["1g9xb1z", "17fzea4", "12vy9cm", "1jaef9l", "1y7g7pc", "8o7gkp", "12ux7ws"].map(i => [i, k(i)]).filter(x => x[1]),
        yes: [["170wzlu", "hazard"], ["lvwalo", "hazard"], ["in83un", "neg"], ["1q8htux", "subro"], ["1m94h04", "occ"]].filter(([i, w]) => k(i) !== w) }; });
    console.log("      concept matches: " + Object.entries(ml.by).map(([k, l]) => `${k} ${l.length}`).join(", "));
    if (ml.off.length) bad(`concept pictures on questions the picture audit turned off: ${ml.off.slice(0, 5)}`);
    if (ml.no.length) bad(`concept pictures the second check called false: ${JSON.stringify(ml.no)}`);
    if (ml.yes.length) bad(`concept pictures the second check found missing: ${JSON.stringify(ml.yes)}`);
    // task 193 (process second check): one line per fix
    const pf = await p.evaluate(() => { const P = window.PROCSTEPS, all = Q.concat(MQ), byId = id => all.find(q => qid(q.q) === id),
        st = id => P[id].steps, has = (id, f, t) => st(id).some(s => s.from === f && s.to === t), out = [], ck = (ok, msg) => { if (!ok) out.push(msg); };
      const QRC = "Qualification and Registration Committee";
      for (const id of ["17u148s", "3o1pgv"]) ck(has(id, "Manager", "Applicant") && !st(id).some(s => s.from === QRC && s.item === "notice"), `${id}: the Manager serves the notice (RIB Act s. 14 (1))`);
      ck(st("1e0mdjk")[0].from === "Manager", "1e0mdjk: the Manager serves the notice");
      ck(st("1ywog14")[1].from === null, "1ywog14: no sender for the deemed address");
      ck(st("qlfs31")[1].to === "RIBO's CEO", "qlfs31: she shows the employing firm to RIBO's CEO");
      ck(new Set(st("jnstrr").map(s => s.cap.replace(/^\d+\. /, ""))).size === st("jnstrr").length && st("jnstrr")[1].from === "RIBO Council" && st("jnstrr")[2].from === "Complaints Committee", "jnstrr: Council, then Complaints Committee, no repeat");
      for (const id of ["21erby", "1r4hbti"]) ck(has(id, "Manager", "RIBO Council") && has(id, "RIBO Council", "Board of inquiry") && !st(id).some(s => s.item === "complaint"), `${id}: the s. 20 (1) steps`);
      for (const id of ["18x2zyt", "1dgvi8d"]) ck(!has(id, "Manager", "Insurers"), `${id}: no Manager → Insurers arrow`);
      for (const id of ["1xgdwhv", "d6x689"]) ck(st(id).filter(s => s.item === "report").every(s => s.to === "Manager"), `${id}: reports go to the Manager`);
      for (const id of ["9shia4", "1ecdpey"]) ck(/fine is not one of these orders/.test(st(id).slice(-1)[0].cap), `${id}: says no fine`);
      ck(/makes Ben 100% at fault/.test(window.MATHSTEPS["15mc974"].steps[0].cap), "15mc974: names Ben");
      for (const id of ["75p010", "8r1mgy", "vvxqtf", "wf4rlf"]) { const e = PICS.figure(byId(id)), t = e ? e.textContent : ""; ck(/mailed/.test(t) && /next day/.test(t) && /second day after mailing \(OAP 1 1\.7\.[34]\)/.test(t), `${id}: registered mail counts from the 2nd day after mailing`); }
      for (const id of ["hf5w1a", "1b54h5d"]) { const e = PICS.figure(byId(id)), t = e ? e.textContent : ""; ck(!/mailed/.test(t), `${id}: no mail start for e-mail or in person`); }
      return out; });
    pf.forEach(m => bad(m));
    // FDR + Map second check: a rule with no split of its own is never the drawn rule; its popup shows the note
    const fm = await p.evaluate(() => { const out = [], q = Q.concat(MQ).find(q => qid(q.q) === "1j7gpna"), e = q && PICS.figure(q), t = e ? e.textContent : "";
      if (!/14 \(5\)/.test(t) || /15 \(4\)/.test(t)) out.push("1j7gpna should draw s. 14 (5): " + t.slice(0, 120));
      for (const s of ["15 (4)", "16 (2)"]) if (!/citeill/.test(picForCite("reg668", s) || "")) out.push(`popup for ${s} lacks its note`);
      if (/citeill/.test(picForCite("reg668", "10 (5)") || "")) out.push("10 (5) got a note");
      const h = document.documentElement.innerHTML;
      if (/A to D \(property\)|A 0% \(Reg\. 668, s\. 6\)\./.test(h)) out.push("old deductible or s. 6 caption");
      if (!/y="212" class="sub" text-anchor="middle">claim</.test(h)) out.push("claims-made dot has no label");
      return out; });
    fm.forEach(m => bad(m));
    // OPCF titles (HQ cards check): every "OPCF n: title" in the glossary and every "OPCF n (title)" in Practice equals the FSRA
    // title in opcf.js; with FSRA_OPCF_LIST set (a local copy of FSRA's table), opcf.js itself is checked against it too.
    const ot = await p.evaluate(() => { const out = [], T = n => (OPCFREF.get(n) || {}).fsra;
      const groups = [].concat(...TOPICS.map(d => d.groups || [])), items = [].concat(...groups.map(g => g.items || []));
      for (const it of items) { const m = /^OPCF (\d{1,2}[A-Z]?R?)(?: and (\d{1,2}[A-Z]?R?))?: (.+)$/.exec(it[1] || ""); if (!m) continue;
        const nums = [m[1], m[2]].filter(Boolean), got = m[3].split("; "), want = nums.map(T);   // 19 and 39 have no FSRA title: skipped
        if (nums.some((n, k) => want[k] && got[k] !== want[k])) out.push(`glossary OPCF ${m[1]}${m[2] ? " and " + m[2] : ""}: "${m[3]}" ≠ FSRA "${want.join("; ")}"`); }
      for (const q of Q) for (const m of JSON.stringify(q).matchAll(/OPCF (\d{1,2}[A-Z]?R?) \(([A-Z][^)]*)\)/g)) { const w = T(m[1]); if (w && m[2] !== w) out.push(`Practice OPCF ${m[1]}: "${m[2]}" ≠ FSRA "${w}"`); }
      if (/"OPCF 20","Loss of use|"OPCF 23A","Lienholder clause/.test(document.documentElement.innerHTML)) out.push("old OPCF title on a flashcard");
      return out; });
    ot.forEach(m => bad(m));
    if (process.env.FSRA_OPCF_LIST) { const fs = await import("node:fs"), txt = fs.readFileSync(process.env.FSRA_OPCF_LIST, "utf8"), src = fs.readFileSync(new URL("../ribo/opcf.js", import.meta.url), "utf8");
      for (const m of src.matchAll(/\["(\d{1,2}[A-Z]?R?)","([^"]+)"/g)) { const row = new RegExp(`^OPCF ${m[1]}[: -]+ ?(.+?) \\| AF-`, "m").exec(txt); if (row && row[1].trim() !== m[2]) bad(`opcf.js OPCF ${m[1]} title ≠ FSRA list: "${m[2]}" vs "${row[1].trim()}"`); } }
    // course-lessons check (HQ): exam format, OPCF table titles, CAIA fines, unsourced subsections, 95/5 example
    const cc = await p.evaluate(() => document.documentElement.innerHTML.replace(/<abbr class="ab gl"[^>]*>([^<]*)<\/abbr>/g, "$1") + JSON.stringify(TOPICS));   // without the glossary underlines (task 266)
    for (const s of ["Virtual exam", "5-minute break", "Fire and theft deductible", "O. Reg. 668", "s. 238 (1)", "s. 47 (2.1)", "CAIA s. 7", "injuries, totaling $350,000", "pays only what the law requires"]) if (cc.includes(s)) bad(`course text still has "${s}"`);
    for (const s of ["approved exam centre (Exam Rules 2.2)", "$10,000 to $50,000", "R.R.O. 1990, Reg. 668", "$350,000 of injuries"]) if (!cc.includes(s)) bad(`course text is missing "${s}"`);
    // form 40's row, read as a row: its number cell holds the card's icon too (task 425)
    const r40 = await p.evaluate(() => [...document.querySelectorAll("table.octbl tbody tr")].filter(tr => tr.cells[0].textContent.trim() === "40").map(tr => { const c = tr.cells[1].cloneNode(true); c.querySelectorAll(".abx").forEach(x => x.remove()); return c.textContent.trim(); }));
    if (r40.join(" | ") !== "Fire Deductible") bad(`the OPCF table's row 40 reads "${r40.join(" | ")}", not "Fire Deductible"`);
    // Batch D: a "which box" family picture lights the box the key names, with the glossary's own words; a "No…" key gets none
    const fam = await p.evaluate(() => { const all = Q.concat(MQ), f = re => { const q = all.find(q => re.test(q.q)), e = q && PICS.figure(q); if (!e) return null;
        const sp = e.querySelector(".sp"); sp.STEP.go(sp.STEP.n - 1); const last = [...sp.querySelectorAll(".sps")].pop(); return { kind: e.dataset.kind, lit: [...last.querySelectorAll(".spx.wa")].map(x => (x.querySelector(".cvn") || x).textContent), cap: last.querySelector(".spc").textContent }; };
      return { shed: f(/^A windstorm destroys a homeowner's detached garden shed/), dc: f(/^A clothing store rents its unit in a mall/) }; });
    if (!fam.shed || fam.shed.kind !== "home" || fam.shed.lit.join() !== "B · Garage, shed, fence" || !/Detached private structures/.test(fam.shed.cap)) bad(`home coverage picture: ${JSON.stringify(fam.shed)}`);
    if (fam.dc && /^(home|oap|cgl|bizprop|rules)$/.test(fam.dc.kind)) bad("a two-part key got a one-box family picture");
    // Batch E: accident benefits "which benefit" pictures, only for the checked map; no dollar amount the option fixes ($185 only as the floor after 104 weeks, SABS s. 7 (2) 1 ii; task 297)
    const ab = await p.evaluate(() => { const all = Q.concat(MQ), seen = new Set(), out = { n: 0, bad: [] }, byId = id => all.find(q => qid(q.q) === id);
      all.forEach(q => { const id = qid(q.q); if (seen.has(id)) return; seen.add(id); const r = STEPS.concept(q); if (!r || r[0] !== "ab") return; out.n++;
        const t = r[1].textContent; if (/\$(400|185)\b|\$1,000(?!,)/.test(t.replace(/the 70% figure is at least \$185/g, ""))) out.bad.push(id + " has a $ amount the option fixes"); if (/\$2,000,000/.test(t) && !/Para\. 4 option/.test(t)) out.bad.push(id + " $2,000,000 outside para. 4");
        if (!/MANDATORY/.test(t) || !/OPTIONAL since July 1, 2026/.test(t)) out.bad.push(id + " badges"); });
      for (const id of ["19r6id5", "10q4pta"]) { const r = STEPS.concept(byId(id)); if (r && r[0] === "ab") out.bad.push(id + " should have no AB picture"); }
      const r109 = STEPS.concept(byId("ni21r9")); if (!r109 || !/cap is the amount of the optional benefit/.test(r109[1].textContent)) out.bad.push("Q#109 cap caption");
      const r29 = STEPS.concept(byId("3lyapt")); if (!r29 || !/⏱ 10 business days/.test(r29[1].textContent)) out.bad.push("exam3#29 deadline chip");
      return out; });
    console.log(`      accident benefit pictures: ${ab.n}`);
    if (ab.n !== 50) bad(`accident benefit pictures: ${ab.n}, expected 50 (task 346: 307hi4 has the SABS limits ladder instead)`);
    // HQ's E/F second check: three facts, and the weak AB maps get no AB picture
    const ef = await p.evaluate(() => { const all = Q.concat(MQ), byId = id => all.find(q => qid(q.q) === id), t = id => { const r = byId(id) && STEPS.concept(byId(id)); return r ? r[0] + ":" + r[1].textContent : ""; }, out = [];
      const ti = t("gsj30p"); for (const w of ["money-market", "bankers' acceptance", "non-financial", "T-bill of 30 days or less", "repayable on demand"]) if (!ti.includes(w)) out.push(`trust-invest lacks "${w}"`);
      const pb = t("ktnkqv"); if (/suspect/i.test(pb) || !/reasonable and probable grounds/.test(pb)) out.push("pb-report: not the para. 16 test");
      const ir = t("xm7izk"); if (/under 65/.test(ir) || !/s\. 7 \(1\) is for people who become entitled before age 65/.test(ir)) out.push("irb-test: the age limit is only the s. 7 (1) amount");
      for (const id of ["fr1jbf", "1dtfg45", "1obsfhu", "1ca0kc5", "1g58n31", "17kq9oe", "vf38i4", "1cxg09u", "1853mto", "zc4jm2", "z51gzg"]) if (/^ab:/.test(t(id))) out.push(id + " should have no AB picture");
      return out; });
    ef.forEach(m => bad(m));
    ab.bad.forEach(m => bad(m));
    // Batch F: conduct and licensing pictures, only for the checked map; title = the rule's name; no CE hours
    const cf = await p.evaluate(() => { const all = Q.concat(MQ), seen = new Set(), out = { n: 0, bad: [] }, byId = id => all.find(q => qid(q.q) === id), pic = id => { const r = STEPS.concept(byId(id)); return r && r[0] === "conduct" ? r[1] : null; };
      all.forEach(q => { const id = qid(q.q); if (seen.has(id)) return; seen.add(id); const r = STEPS.concept(q); if (!r || r[0] !== "conduct") return; out.n++;
        if (/\b\d+\s*(CE )?hours\b/i.test(r[1].textContent)) out.bad.push(id + " shows CE hours"); });
      const t = id => { const e = pic(id); return e ? e.textContent : ""; };
      if (!/^Placing with an unlicensed insurer/.test((pic("nf3sez") || {}).querySelector?.(".spt")?.textContent || "")) out.bad.push("nf3sez title is not the rule's name");
      if (!/On the Reg\. 991 list/.test(t("10oj7iy"))) out.bad.push("law#57: label the Reg. 991 list");
      if (!/30 calendar days/.test(t("i6lj9t"))) out.bad.push("exam3#76: the 30-day Notice of Suspension step");
      if (!/per occurrence/.test(t("h23bbt")) || !/\$6 million/.test(t("h23bbt"))) out.bad.push("law#78: show Reg. 991 and By-Law limits");
      // HQ: the 15 FIGOFF ids in the conduct map were dropped in task 173 only because no picture fit, so they are exempt (0 kept off)
      for (const id of ["xuut4x", "gsj30p", "ddc19y", "1xxj2r5", "1qoggm", "ktnkqv", "1dxv73i", "1mjkysw", "l1p8ty", "cc7832", "1froj7v", "9eqauw", "fgsk2w", "tt67zo", "1l9qjk5"]) if (!pic(id)) out.bad.push(id + " (exempt from FIGOFF) has no conduct picture");
      const KEPTOFF = []; for (const id of KEPTOFF) if (STEPS.concept(byId(id))) out.bad.push(id + " is kept off but got a picture");
      for (const id of ["a4clig", "19gfszw", "1a1su3j", "1hp8isk", "zpdhne", "uy1vrf", "1ts2e8k"]) if (pic(id)) out.bad.push(id + " is off-topic but got a conduct picture");
      return out; });
    console.log(`      conduct pictures: ${cf.n}`);
    if (cf.n !== 111) bad(`conduct pictures: ${cf.n}, expected 111`);
    cf.bad.forEach(m => bad(m));
    if (at[0] !== "15 DAYS" || at[1] !== "Failing to report is itself misconduct" || at[2] !== "RIBO must be told within 10 days") bad(`answer case: ${JSON.stringify(at)}`);
  },

  // task 374g (HQ): coral means one thing in the step pictures, the wrong pick. Math pictures' second party (B, client, owner) is amber,
  // a wrong pick's rung or line is coral, the do / don't "Not OK" side stays coral, a process scene's broker is not coral.
  "Coral means the wrong pick: math pictures' second party in amber (task 374g)": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(() => { const all = Q.concat(MQ), out = [], CORAL = /224, 108, 82/, put = f => { document.body.appendChild(f); return f; };
      const bg = e => e ? getComputedStyle(e).backgroundColor : "", warn = getComputedStyle(document.body).getPropertyValue("--warn").trim();
      // math pictures (step data): a second party in amber, never coral; the wrong pick's line in the coral box
      let n = 0; for (const id of Object.keys(MATHSTEPS)) { if (n >= 8) break; const q = all.find(x => qid(x.q) === id), m = MATHSTEPS[id];
        if (!q || !m.steps.some(st => (st.parts || []).some(pt => /^(client|B)$/.test(pt.who)))) continue;
        const k = q.o.findIndex((o, j) => j !== q.a && m.wrongWhy && m.wrongWhy[o]), f0 = PICS.figure(q, k < 0 ? null : k); if (!f0 || f0.dataset.kind !== "steps") continue; const f = put(f0); n++;
        const sp = f.querySelector(".sp"), B = sp && sp.querySelector(".spx.whoB, .spbf.whoB"), W = sp && [...sp.querySelectorAll(".spx, .spbf")].filter(x => CORAL.test(bg(x)));   // .spbf: a bar track's fill (task 408)
        if (!B) out.push(`${id}: no amber box for the second party`); else if (CORAL.test(bg(B))) out.push(`${id}: the second party is coral`);
        if (W && W.length) out.push(`${id}: ${W.length} coral box(es) with no wrong pick: ${W.map(x => x.textContent).join(" | ").slice(0, 60)}`);
        const w = sp && sp.querySelector(".spw"); if (k >= 0 && (!w || !CORAL.test(getComputedStyle(w).borderLeftColor))) out.push(`${id}: the wrong pick's line is not in the coral box`);
        f.remove(); }
      if (n < 3) out.push(`only ${n} math pictures with a second party were found`);
      // the second party's colour is the palette's amber
      const t = document.createElement("div"); t.style.color = warn; document.body.appendChild(t); const amber = getComputedStyle(t).color; t.remove();
      const any = all.find(q => { const m = MATHSTEPS[qid(q.q)], f = m && m.steps.some(st => (st.parts || []).some(pt => /^(client|B)$/.test(pt.who))) && PICS.figure(q); return f && f.dataset.kind === "steps"; }), af = any && put(PICS.figure(any));
      if (af) { const B = af.querySelector(".spx.whoB, .spbf.whoB"); if (!B || bg(B) !== amber) out.push(`the second party is ${bg(B)}, not the palette's amber ${amber}`); af.remove(); }
      // a wrong pick's rung: coral (non-payment, task 360b)
      const nq = all.find(q => qid(q.q) === "1ylm3l9"), nf = nq && put(PICS.figure(nq, nq.o.indexOf("10 days")));
      const rung = nf && [...nf.querySelectorAll(".spx")].find(x => /miss$/.test(x.textContent) && x.classList.contains("wb"));
      if (!rung || !CORAL.test(bg(rung))) out.push(`non-payment: the wrong pick's rung is ${rung ? bg(rung) : "missing"}`); if (nf) nf.remove();
      // do / don't: the Not OK side stays coral
      const dq = all.find(q => qid(q.q) === "1nosogy"), df = dq && put(PICS.figure(dq)), no = df && df.querySelector(".cfplay > :last-child .spx");
      if (!no || !CORAL.test(bg(no))) out.push(`do / don't: Not OK is ${no ? bg(no) : "missing"}, not coral`); if (df) df.remove();
      // process scenes: the broker's figure is not coral
      const pq = all.find(q => qid(q.q) === "1duscy"), pf = pq && put(PICS.figure(pq));
      if (!pf || /#e06c52/i.test([...pf.querySelectorAll(".spsvg")].map(x => x.innerHTML).join(""))) out.push("a process scene still draws a figure in coral"); if (pf) pf.remove();
      // no step picture's note names coral for anything but the pick
      const ci = all.find(q => STEPS.calParse(q)), cf = ci && put(PICS.figure(ci)); if (cf && /coral:/.test(cf.textContent)) out.push("a calendar note still says coral"); if (cf) cf.remove();
      return out; });
    r.forEach(bad);
  },
  // task 374e: item 12 on task 357's crash picture and every typed picture: a wrong pick gets its own why-not line in the coral box; when the
  // pick is the split of the related rule the fault picture compares (s. 17 (1), parked: A 0%, B 100%), that rule's step is ringed coral.
  "Wrong pick in coral on fault-rule and other typed pictures (task 374e)": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(() => { const all = Q.concat(MQ), out = [], CORAL = /224, 108, 82/, q = all.find(q => qid(q.q) === "e89n3s"); if (!q) return ["e89n3s: question not found"];
      const look = (q, k) => { const f = PICS.figure(q, k); if (!f) return null; document.body.appendChild(f); const w = f.querySelector(".sp .spw"), svgs = [...f.querySelectorAll(".sp .spsvg")];
        const o = { kind: f.dataset.kind, why: w ? w.textContent : "", coral: !!w && CORAL.test(getComputedStyle(w).borderLeftColor),
          ringed: svgs.map(c => c.classList.contains("spwk") && CORAL.test(getComputedStyle(c).boxShadow)), anyRing: svgs.some(c => c.classList.contains("spwk")) }; f.remove(); return o; };
      const ok = look(q, q.a); if (!ok || ok.kind !== "fdr") return [`e89n3s: picture ${ok ? ok.kind : "none"}, not fdr`];
      if (ok.why || ok.anyRing) out.push("a right pick gets a pick line or a ringed step");
      q.o.forEach((o, k) => { if (k === q.a) return; const w = look(q, k);
        if (!w.why.startsWith("Your pick: “" + o + "”") || !w.coral) out.push(`${o}: line "${w.why.slice(0, 50)}", coral box ${w.coral}`);
        const parked = o === "A 0%, B 100%"; if (parked ? !w.ringed[1] : w.anyRing) out.push(`${o}: the s. 17 (1) step ringed in coral ${JSON.stringify(w.ringed)}, want ${parked}`); });
      // other typed pictures (fault rules, co-insurance, refunds...): a wrong pick with its own why-not line, and no line in the step data, shows it
      let seen = 0; const kinds = new Set(); for (const tq of all) { if (seen >= 8 || qid(tq.q) === "e89n3s") continue; const d = PICS.parse(tq), m = MATHSTEPS[qid(tq.q)]; if (!d) continue;
        const k = tq.o.findIndex((o, j) => j !== tq.a && STEPS.pickSeg(tq, j) && !(m && m.wrongWhy && m.wrongWhy[o])); if (k < 0) continue; const w = look(tq, k); if (!w || !w.kind) continue; seen++; kinds.add(w.kind);
        if (w.why !== STEPS.pickSeg(tq, k) || !w.coral) out.push(`${qid(tq.q)} (${w.kind}): the pick line "${w.why.slice(0, 50)}", coral box ${w.coral}`); }
      if (seen < 3) out.push(`only ${seen} other typed pictures with a why-not line were found`);
      return out; });
    r.forEach(bad);
  },
  // task 374d: item 12 on task 358's year picture: a wrong due day lights its own month in coral (the placement month is ink, not coral),
  // the pick's why-not line in the coral box; a right pick gets neither; process pictures in general get the pick's own line.
  "Wrong pick in coral on the unlicensed-insurer year picture and process pictures (task 374d)": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(() => { const all = Q.concat(MQ), out = [], q = all.find(q => qid(q.q) === "1duscy"); if (!q) return ["1duscy: question not found"];
      const look = k => { const f = PICS.figure(q, k); if (!f) return null; document.body.appendChild(f); const w = f.querySelector(".spw"), y = f.querySelector(".qyr");
        const o = { f, kind: f.dataset.kind, why: w ? w.textContent : "", coral: !!w && /224, 108, 82/.test(getComputedStyle(w).borderLeftColor),
          wp: y ? [...y.querySelectorAll(".qym.wp")].map(b => +b.dataset.m) : null, wpBg: y && y.querySelector(".qym.wp") ? getComputedStyle(y.querySelector(".qym.wp")).backgroundColor : "",
          pickBg: y && y.querySelector(".qym.pick:not(.wp)") ? getComputedStyle(y.querySelector(".qym.pick:not(.wp)")).backgroundColor : "" }; return o; };
      const ok = look(q.a); if (!ok || ok.kind !== "process" || ok.wp == null) return [`1duscy: picture ${ok ? ok.kind : "none"}, year ${ok && ok.wp != null}`];
      if (ok.why || ok.wp.length) out.push(`a right pick: line "${ok.why.slice(0, 40)}", coral months ${ok.wp}`);
      if (/224, 108, 82/.test(ok.pickBg)) out.push("the placement month is still coral: " + ok.pickBg); ok.f.remove();
      const WANT = { "May 31": 4, "June 30": 5, "December 31": 11 };
      q.o.forEach((o, k) => { if (k === q.a) return; const w = look(k); if (!w) { out.push(o + ": no picture"); return; }
        if (!w.why.startsWith("Your pick: “" + o + "”") || !w.coral) out.push(`${o}: line "${w.why.slice(0, 50)}", coral box ${w.coral}`);
        if (w.wp.length !== 1 || w.wp[0] !== WANT[o] || !/224, 108, 82/.test(w.wpBg)) out.push(`${o}: coral months ${JSON.stringify(w.wp)} (${w.wpBg}), want ${WANT[o]}`);
        if (o === "December 31") { const y = w.f.querySelector(".qyr"); y.querySelector('.qym[data-m="8"]').click(); const a = y.querySelectorAll(".qym.wp").length;
          y.querySelector('.qym[data-m="4"]').click(); const b = [...y.querySelectorAll(".qym.wp")].map(x => +x.dataset.m);
          if (a || b.length !== 1 || b[0] !== 11) out.push(`December 31: after tapping September ${a} coral, back on May ${JSON.stringify(b)}`); }
        w.f.remove(); });
      // any other process picture: a wrong pick with its own why-not line shows it
      let seen = 0; for (const id of Object.keys(PROCSTEPS)) { const pq = all.find(x => qid(x.q) === id); if (!pq || id === "1duscy" || !/Why not the others:/.test(pq.e)) continue;
        const k = pq.o.findIndex((o, j) => j !== pq.a && STEPS.pickSeg(pq, j)); if (k < 0) continue; const f = PICS.figure(pq, k); if (!f || f.dataset.kind !== "process") continue;
        const w = f.querySelector(".spw"); if (!w || w.textContent !== STEPS.pickSeg(pq, k)) out.push(`${id}: a process picture's pick line: "${w ? w.textContent.slice(0, 50) : ""}"`); if (++seen >= 5) break; }
      if (!seen) out.push("no other process picture with a why-not line was found to check");
      return out; });
    r.forEach(bad);
  },
  // task 374c: item 12 on task 346's older pictures: a wrong pick gets its own line in the coral box (subro, occ, mv, sabs-lim, and every math
  // step picture such as k8wda9), sabs-lim lights the picked limit's rung in coral, a right pick gets neither; the calendar note is back.
  "Wrong pick in coral on 346's older pictures and every math step picture; the calendar note (task 374c)": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(() => { const all = Q.concat(MQ), byId = id => all.find(q => qid(q.q) === id), out = [];
      const look = (q, k) => { const f = PICS.figure(q, k); if (!f) return null; document.body.appendChild(f); const w = f.querySelector(".spw"), cs = w && getComputedStyle(w);
        const o = { kind: f.dataset.kind, why: w ? w.textContent : "", coral: !!cs && /224, 108, 82/.test(cs.borderLeftColor) && parseFloat(cs.borderLeftWidth) >= 3,
          wb: [...f.querySelectorAll(".spx.wb")].map(x => x.textContent), note: (f.querySelector("figcaption") || {}).textContent || "" }; f.remove(); return o; };
      for (const [id, kind] of [["1aq9cyu", "subro"], ["t0xjvl", "occ"], ["8tfbc2", "mv"], ["307hi4", "sabs-lim"], ["k8wda9", "steps"]]) {
        const q = byId(id); if (!q) { out.push(id + ": question not found"); continue; }
        const ok = look(q, q.a); if (!ok || ok.kind !== kind) { out.push(`${id}: picture ${ok ? ok.kind : "none"}, not ${kind}`); continue; }
        if (ok.why || ok.wb.some(t => /\$/.test(t))) out.push(`${id}: a right pick gets a pick line or a coral rung`);
        q.o.forEach((o, k) => { if (k === q.a) return; const w = look(q, k);
          if (!w || !w.why || !w.coral) out.push(`${id}: a pick of "${o.slice(0, 30)}" has no line in the coral box: "${w ? w.why.slice(0, 60) : "no picture"}"`);
          else if (!(kind === "steps" ? w.why.startsWith("Your pick, " + o) : w.why.startsWith("Your pick: “" + o.slice(0, 12)))) out.push(`${id}: the line is not the pick's own: "${w.why.slice(0, 60)}"`);
          if (kind === "sabs-lim") { const want = { "$65,000": "Not catastrophic", "$1,000,000": "Catastrophic" }[o];
            if (want ? !(w.wb.length === 1 && w.wb[0].startsWith(want)) : w.wb.length) out.push(`307hi4: a pick of ${o} lights ${JSON.stringify(w.wb)} in coral`); } }); }
      const cq = all.find(q => STEPS.calParse(q)), cf = cq && look(cq);
      if (!cf || cf.kind !== "cal" || cf.note !== "The days are counted from this question's own facts.") out.push(`calendar note: ${cf ? cf.kind + " / " + cf.note : "no calendar picture"}`);
      return out; });
    r.forEach(bad);
  },
  // task 374 (b): the other five of task 346's questions with no picture: one step that plays, the answer box(es) purple, a wrong pick in
  // coral (19dxvuo: the OAP 1 box; all: the pick's own why-not line in the coral box under the picture).
  "Pictures for 346's other five questions: one step that plays, a wrong pick in coral (task 374b)": async (p, s, bad) => {
    const look = async (id, pick) => { await go(p, "#practice");
      const k = await p.evaluate(([id, pick]) => { const q = Q.concat(MQ).find(x => qid(x.q) === id); if (!q) return null; setMode("practice"); deck = [q]; i = 0; answered = false; render(); return pick === "right" ? q.a : pick; }, [id, pick]);
      if (k == null) { bad(id + ": question not found"); return null; }
      await p.evaluate(k => document.querySelector(`#quiz .opt[data-oi="${k}"]`).click(), k); await settle(p, 2800, () => !!document.querySelector("#quiz .fb .qpic .sp"));   // the boxes play in by CSS alone: what is read is there once drawn
      return p.evaluate(k => { const q = deck[0], pic = document.querySelector("#quiz .fb .qpic"), sp = pic && pic.querySelector(".sp"); if (!sp) return { kind: pic ? pic.dataset.kind : "" };
        const boxes = [...sp.querySelectorAll(".cfseq > .spx")], w = sp.querySelector(".spw"), fc = pic.querySelector("figcaption");
        return { kind: pic.dataset.kind, steps: sp.querySelectorAll(".sps").length, boxes: boxes.map(b => b.className.replace(/\bspx\b/, "").trim() + ":" + b.textContent),
          anim: boxes.length ? getComputedStyle(boxes[boxes.length - 1]).animationName : "", cap: (sp.querySelector(".spc") || {}).textContent || "", more: (sp.querySelector(".spm") || {}).textContent || "",
          note: fc ? fc.textContent : "", why: w ? w.textContent : "", whyCoral: !!(w && w.classList.contains("spwp")), key: q.o[q.a], picked: q.o[k], wide: document.scrollingElement.scrollWidth > innerWidth + 1 }; }, k); };
    const CASE = { v51nwt: ["friendcar", 3, /unless|own or regularly use/], "19dxvuo": ["garage", 1, /unless they own the car or are the owner's partner or employee/], "1dl67rx": ["excl722", 1, null], "1azyems": ["excl722", 1, null], "3wy1pt": ["drivers", 1, null] };
    for (const [id, [kind, nLit, cond]] of Object.entries(CASE)) {
      const r = await look(id, "right"); if (!r) continue;
      if (r.kind !== kind) { bad(`${id}: picture ${r.kind || "none"}, not ${kind}`); continue; }
      if (r.steps !== 1) bad(`${id}: ${r.steps} steps, not one that plays`);
      if (r.boxes.filter(b => /^wa:/.test(b)).length !== nLit) bad(`${id}: ${r.boxes.filter(b => /^wa:/.test(b)).length} purple boxes, expected ${nLit}: ${r.boxes.join(" | ")}`);
      if (r.anim !== "cfin") bad(`${id}: the boxes do not play in: ${r.anim}`);
      if (r.why || r.boxes.some(b => /^wb:/.test(b))) bad(`${id}: a right answer shows a pick colour or line`);
      if (cond && !cond.test(r.cap + " " + r.more)) bad(`${id}: the law's condition is not in the step or its Details`);
      if (/numbers/.test(r.note)) bad(`${id}: the note says the picture uses this question's numbers: ${r.note}`);
      if (r.wide) bad(id + ": sideways scroll");
      if (/\bshar(e|es|ed|ing)\b|proportion/i.test(r.cap + r.boxes.join(" "))) bad(id + ": says share or proportion");
      for (let oi = 0; oi < 4; oi++) { const w = await look(id, oi); if (!w || w.key === w.picked) continue;
        if (id === "19dxvuo" && /^OAP 1/.test(w.picked) && !w.boxes.some(b => /^wb:OAP 1/.test(b))) bad("19dxvuo: a pick of OAP 1 does not turn its box coral: " + w.boxes.join(" | "));
        if (!w.why.startsWith("Your pick: “" + w.picked.slice(0, 12)) || !w.whyCoral) bad(`${id}: a pick of "${w.picked.slice(0, 40)}" has no coral line of its own: "${w.why.slice(0, 80)}"`); }
    }
  },
  // task 374 (a): three of task 346's questions get a picture of their own: one step that plays (boxes in one after another, the answer
  // last in purple). A wrong pick is in the second colour: its own box in coral (up71go), else its own why-not line in a coral box.
  "Pictures for 346's questions: one step that plays, a wrong pick in coral (task 374)": async (p, s, bad) => {
    const look = async (id, pick) => { await go(p, "#practice");
      const k = await p.evaluate(([id, pick]) => { const q = Q.concat(MQ).find(x => qid(x.q) === id); if (!q) return null; setMode("practice"); deck = [q]; i = 0; answered = false; render();
        return pick === "right" ? q.a : pick; }, [id, pick]);
      if (k == null) { bad(id + ": question not found"); return null; }
      await p.evaluate(k => document.querySelector(`#quiz .opt[data-oi="${k}"]`).click(), k); await settle(p, 2800, () => !!document.querySelector("#quiz .fb .qpic .sp"));   // the boxes play in by CSS alone: what is read is there once drawn
      return p.evaluate(k => { const q = deck[0], pic = document.querySelector("#quiz .fb .qpic"), sp = pic && pic.querySelector(".sp");
        if (!sp) return { kind: pic ? pic.dataset.kind : "" };
        const boxes = [...sp.querySelectorAll(".cfseq > .spx")], w = sp.querySelector(".spw");
        return { kind: pic.dataset.kind, steps: sp.querySelectorAll(".sps").length, boxes: boxes.map(b => b.className.replace(/\bspx\b/, "").trim() + ":" + b.textContent), anim: boxes.length ? getComputedStyle(boxes[boxes.length - 1]).animationName : "",
          title: (sp.querySelector(".spt,.sph,h3,h4") || {}).textContent || sp.textContent.slice(0, 60), cap: (sp.querySelector(".spc") || {}).textContent || "",
          why: w ? w.textContent : "", whyCoral: !!(w && w.classList.contains("spwp") && /224, 108, 82|e06c52/i.test(getComputedStyle(w).borderLeftColor + getComputedStyle(w).borderLeftColor)),
          key: q.o[q.a], picked: q.o[k], wide: document.scrollingElement.scrollWidth > innerWidth + 1 }; }, k); };
    const CASE = { up71go: ["hitrun", /Loss or Damage/], k6aypw: ["lender", /lender's interest is protected/], "643kxl": ["homebiz", /home-based business endorsement, or a business policy/] };
    for (const [id, [kind, keyBox]] of Object.entries(CASE)) {
      const r = await look(id, "right"); if (!r) continue;
      if (r.kind !== kind) { bad(`${id}: picture ${r.kind || "none"}, not ${kind}`); continue; }
      if (r.steps !== 1) bad(`${id}: ${r.steps} steps, not one that plays`);
      const lit = r.boxes.filter(b => /^wa:/.test(b)); if (lit.length !== 1 || !keyBox.test(lit[0]) || !/^wa:/.test(r.boxes[r.boxes.length - 1])) bad(`${id}: the answer is not the one purple box, last: ${r.boxes.join(" | ")}`);
      if (r.anim !== "cfin") bad(`${id}: the boxes do not play in: ${r.anim}`);
      if (r.why || r.boxes.some(b => /^wb:/.test(b))) bad(`${id}: a right answer shows a pick colour or line`);
      if (r.wide) bad(id + ": sideways scroll");
      if (/\bshar(e|es|ed|ing)\b|proportion/i.test(r.cap + r.boxes.join(" "))) bad(id + ": says share or proportion");
      // every wrong option: its own coral box (up71go) or its own why-not line in the coral box
      for (let oi = 0; oi < 4; oi++) { const w = await look(id, oi); if (!w || w.key === w.picked) continue;
        if (id === "up71go") { const b = w.boxes.filter(x => /^wb:/.test(x)); const name = w.picked.split(" ").slice(0, 2).join(" ").replace("Direct Compensation", "DC-PD");
          if (b.length !== 1 || !b[0].includes(name)) bad(`up71go: a pick of "${w.picked}" does not ring its own box in coral: ${w.boxes.join(" | ")}`); }
        if (!w.why.startsWith("Your pick: “" + w.picked.slice(0, 18)) || !w.whyCoral) bad(`${id}: a pick of "${w.picked.slice(0, 40)}" has no coral line of its own: "${w.why.slice(0, 80)}"`); }
    }
  },
  // HQ: a DO / DON'T conduct picture (kind "dd" in concepts.js, 22 of them) showed the same two boxes three times, stacked as steps 1-3.
  // Now one pair of boxes that plays (the left lights purple, then the right coral); the step shows the rule, the two lists open under Details.
  "Conduct pictures: one pair of do / don't boxes that plays, the lists under Details": async (p, s, bad) => {
    for (const id of ["1nosogy", "9w56n6"]) {
      await go(p, "#practice");
      const k = await p.evaluate(id => { const q = Q.concat(MQ).find(x => qid(x.q) === id); if (!q) return null; setMode("practice"); deck = [q]; i = 0; answered = false; render(); return (q.a + 1) % q.o.length; }, id);
      if (k == null) { bad(id + ": question not found"); continue; }
      await p.evaluate(k => document.querySelector(`#quiz .opt[data-oi="${k}"]`).click(), k); await settle(p, 2600, () => !!document.querySelector("#quiz .fb .qpic .sp"));
      const r = await p.evaluate(() => { const sp = document.querySelector("#quiz .fb .qpic .sp"); if (!sp) return null;
        const pair = sp.querySelectorAll(".cfdd"), steps = sp.querySelectorAll(".sps"), cols = sp.querySelectorAll(".cfplay .cfcol");
        const anim = [...cols].map(c => getComputedStyle(c.querySelector(".spx")).animationName), lit = [...cols].map(c => [...c.querySelectorAll(".spx")].every(x => x.classList.contains(c === cols[0] ? "wa" : "wb")));
        return { pairs: pair.length, steps: steps.length, play: sp.querySelectorAll(".cfplay").length, anim, lit, cap: (sp.querySelector(".spc") || {}).textContent || "", more: (sp.querySelector(".spm") || {}).textContent || "",
          wide: document.scrollingElement.scrollWidth > innerWidth + 1 }; });
      if (!r) { bad(id + ": no step picture"); continue; }
      if (r.pairs !== 1 || r.steps !== 1 || r.play !== 1) bad(`${id}: ${r.pairs} pairs of boxes in ${r.steps} steps (${r.play} that play), expected one`);
      if (!r.lit[0] || !r.lit[1]) bad(`${id}: the left side is not all purple, or the right not all coral: ${JSON.stringify(r.lit)}`);
      if (r.anim.join() !== "cfon,cfon") bad(`${id}: the boxes do not play: ${r.anim.join()}`);
      if (!/Nothing in the misconduct list stops a broker from also being licensed as a life insurance agent/.test(r.cap)) bad(`${id}: the step does not show the rule: ${r.cap.slice(0, 100)}`);
      if (!/OK: Broker plus a life agent licence/.test(r.more) || !/Not OK: Acting as an insurance agent/.test(r.more)) bad(`${id}: the two lists are not under Details: ${r.more.slice(0, 140)}`);
      if (r.wide) bad(id + ": sideways scroll");
    }
  },
  // why-not sweep (HQ, after a learner's OPCF 20 vote): a wrong option's line says what that option really is AND why it doesn't fit this
  // question, never a bare category ("OPCF 20 is an auto endorsement"). The 16 fixed lines stay fixed; no line in the bank is a bare category again.
  "Why-not lines: each wrong option says why it doesn't fit, not only what it is (why-not sweep)": async (p, s, bad) => {
    await go(p, "#practice");
    const r = await p.evaluate(() => { const out = [], all = Q.concat(MQ);
      const find = t => all.filter(q => q.q.startsWith(t));
      const luggage = find("A client's luggage is lost by the airline.");
      if (luggage.length !== 1 || !luggage[0].e.includes("“OPCF 20, transportation replacement”: OPCF 20 is an auto form: it pays for a rental car after a covered car loss. It has nothing to do with luggage on a trip."))
        out.push("the luggage question lost its OPCF 20 line");
      // a bare category: the whole line is "(this is / X is) an auto endorsement", "a water coverage", "for detached structures", "for people employed in the home"
      const BARE = /^(?:(?:this|it|OPCF \w+) is )?an auto endorsement$|^a water coverage$|^for detached structures$|^for people employed in the home$|^this is for a business run from the home$/i;
      for (const q of all) { const w = (q.e.split("Why not the others:")[1] || "").split(/(?=“)/);
        for (const seg of w) { const m = seg.match(/^“([^”]*)”:\s*(.*?)\s*(?:\((?:general insurance principle)\))?\s*[.;]?\s*$/s); if (m && BARE.test(m[2].trim())) out.push(`"${q.q.slice(0, 50)}": "${m[1]}" still has a bare line: ${m[2].slice(0, 60)}`); } }
      // every fixed question keeps one line per wrong answer
      for (const t of ["A client's luggage is lost by the airline.", "A client's $8,000 mountain bike is stolen.", "A client's art collection is worth $60,000.", "Which coverage pays expenses to restore a client's credit",
        "A condo owner's unit is unlivable for 3 months after a fire", "A homeowner's credit card is stolen and used fraudulently."]) {
        const f = find(t); if (f.length < 1) { out.push(`no question starts "${t}"`); continue; } f.forEach(q => { const w = whyNot(q); if (!w || w.items.length !== q.o.length - 1) out.push(`"${t}": not one line per wrong answer`); }); }
      return out; });
    r.forEach(bad);
  },
  // task 346: fixes for 9 thumbs-down votes, a cite for a tenth, and two Practice questions on OAP 1 s. 7.2.2. Each explanation shows its new
  // key phrase under the answer; the named picture attaches; "loss payee" and "mortgagee" tap to their glossary lines; the new questions render.
  "Votes fixed (task 346): new explanations, their pictures, two glossary words, two s. 7.2.2 questions": async (p, s, bad) => {
    const ask = async (id, pick) => { await go(p, "#practice");
      const k = await p.evaluate(([id, pick]) => { const q = Q.concat(MQ).find(x => qid(x.q) === id); if (!q) return null; setMode("practice"); deck = [q]; i = 0; answered = false; figSeen.clear(); render();
        return pick === "right" ? q.a : (q.a + 1) % q.o.length; }, [id, pick]);
      if (k == null) { bad(id + ": question not found"); return null; }
      await p.evaluate(() => { const sd = document.getElementById("side"), c = sd && sd.querySelector(".sideclose"); if (c && !sd.hidden) c.click();   // an open side panel covers the options on a phone
        document.querySelector("#quiz .opts").scrollIntoView({ block: "center" }); }); await W(300);
      await tap(p, s, `#quiz .opt[data-oi="${k}"] .k`); await W(900);   // tap the option's letter: a tap on an underlined word in it (such as CGL) opens that word instead
      return p.evaluate(() => { const fb = document.querySelector("#quiz .fb"), pic = fb.querySelector(".qpic"), sp = pic && pic.querySelector(".sp");
        if (sp && sp.STEP) sp.STEP.go(sp.STEP.n - 1);
        const sp0 = fb.querySelector(".explain > span"), c0 =   // the main text: the direct child (a word in the answer header, such as "insurers", has its own icon span first)
          sp0 ? sp0.cloneNode(true) : null; if (c0) c0.querySelectorAll(".abx").forEach(x => x.remove());   // without the abbreviation helper's added words
        return { main: c0 ? c0.textContent : "", lines: fb.querySelectorAll(".wnl li").length, kind: pic ? pic.dataset.kind : "", pic: pic ? pic.textContent : "",
          cites: [...fb.querySelectorAll(".explain a.cite")].map(a => a.dataset.law + ":" + a.dataset.sec + ":" + a.textContent), minis: fb.querySelectorAll(".ocminis").length,
          xpl: (fb.querySelector(".qxpl summary") || {}).textContent || "", side: (() => { const sd = document.getElementById("side"); return sd && !sd.hidden ? sd.textContent.replace(/\s+/g, " ").slice(0, 80) : ""; })(), wide: document.scrollingElement.scrollWidth > innerWidth + 1 }; }); };
    const CASES = [
      ["643kxl", /a home business is a material change: the broker tells the insurer and arranges a home-based business endorsement or a separate business policy/, null],
      ["1aq9cyu", /steps into the landlord's shoes and sues the careless tenant \(subrogation\)/, ["subro", /tenant's legal liability\) pays that claim/]],
      ["307hi4", /less what was already paid under the Minor Injury Guideline \(SABS s\. 18 \(1\)\)/, ["sabs-lim", /Not catastrophic: \$65,000[\s\S]*already paid under the Guideline/]],
      ["v51nwt", /Not DCPD: the friend's car is described in the friend's own policy \(2\.2\.3 \(7\)\)/, null],
      ["t0xjvl", /Claim in 2026: yes\. Work in 2021, before January 1, 2023: no\. Not covered\./, ["occ", /Jan 1, 2023: retroactive date[\s\S]*2026: claim made/]],
      ["k6aypw", /a loss payee is anyone named on the policy to receive claim money\. A building claim cheque is then made out to the owner and the lender/, null],
      ["8tfbc2", /it includes the land and the location, which a fire doesn't destroy/, ["mv", /− Land[\s\S]*Rebuild the building/]],
      ["19dxvuo", /^The OAP 4 garage policy covers auto service businesses/, null],   // its cites are in the OAP 1 line below (checked after the loop)
      ["k8wda9", /The exception: two cars, one rule says 100% and the other 0%\. Then your insured is deemed 50% at fault \(Reg\. 668 s\. 4 \(2\)\)/, ["steps", /exception \(s\. 4 \(2\)\)/]],
      ["up71go", /Never identified, so Section 5 pays nothing for the car \(OAP 1 s\. 5\.2\.3, note\)/, null],
      ["1dl67rx", /driving it under the influence of intoxicating substances \(OAP 1 s\. 7\.2\.2\)/, null],
      ["1azyems", /any similar offence under any law in Canada or the United States \(OAP 1 s\. 7\.2\.2\)/, null],
      ["3wy1pt", /A paid ticket still counts: paying it is a guilty plea and a conviction \(Provincial Offences Act s\. 8 \(2\)\), and convictions show on the driver's abstract \(the official driving record\), which insurers check\./, null]];
    const got = {};
    for (const [id, re, pic] of CASES) { const r = await ask(id, "wrong"); if (!r) continue; got[id] = r;
      if (!re.test(r.main)) bad(`${id}: the explanation lacks its new line: "${r.main.slice(0, 110)}"` + (r.main ? "" : ` (side panel: "${r.side}")`));
      if (r.lines !== 3) bad(`${id}: ${r.lines} why-not lines, not 3`);
      if (/\bshar(e|es|ed|ing)\b|proportion/i.test(r.main)) bad(id + ": says share or proportion");
      if (pic && (r.kind !== pic[0] || !pic[1].test(r.pic))) bad(`${id}: picture ${r.kind || "none"}, not ${pic[0]} with its step: ${r.pic.slice(0, 120)}`);
      if (r.wide) bad(id + ": sideways scroll under the answer");
      if (id === "up71go") { await p.evaluate(() => { const d = document.querySelector("#quiz .fb .qxpl"); if (d) d.open = true; }); await W(500);
        r.step = await p.evaluate(() => (document.querySelector("#quiz .fb .qxpl .xn") || {}).textContent || ""); } }
    const A = got["307hi4"]; if (A && /MANDATORY|OPTIONAL since/.test(A.pic)) bad("307hi4: the mandatory/optional grid is still in its picture");
    const D = got["643kxl"]; if (D && D.minis) bad("643kxl: an OPCF card still shows under the home daycare answer");
    const V = got.v51nwt; if (V) { if (V.cites.some(c => /277/.test(c))) bad("v51nwt: Insurance Act s. 277 (1) is linked as a law section: " + V.cites.join(" | "));
      if (!V.cites.some(c => /^oap:2\.2\.3/.test(c))) bad("v51nwt: the OAP 1 cites lost their links: " + V.cites.join(" | ")); }
    const T = got["3wy1pt"]; if (T && T.cites.some(c => /8 \(2\)/.test(c))) bad("3wy1pt: Provincial Offences Act s. 8 (2) is linked as another law's section: " + T.cites.join(" | "));   // the site has no POA text
    const G = got["19dxvuo"]; if (G) for (const sec of ["1.8.4", "7.4.2"]) if (!G.cites.some(c => c.startsWith("oap:" + sec))) bad(`19dxvuo: no OAP 1 ${sec} link: ${G.cites.join(" | ")}`);
    const H = got.up71go; if (H && !/^Show me step by step: Hit-and-run: Section 5 pays nothing for the car/.test(H.xpl)) bad("up71go: the step-by-step link is not the hit-and-run one: " + H.xpl);
    if (H && H.step !== "Step 4 of 7") bad(`up71go: the explainer opens on "${H.step}", not its hit-and-run step 4 of 7`);
    // the Section 5 explainer elsewhere still starts at step 1
    const x0 = await p.evaluate(() => { const h = document.querySelector('[data-explainer="uninsured-car-damage"]'); if (!h) return "none"; XPL.mount(h, XPL.EXPLAINERS.find(x => x.id === "uninsured-car-damage")); return (h.querySelector(".xn") || {}).textContent || ""; });
    if (x0 !== "none" && x0 !== "Step 1 of 7") bad("the Section 5 explainer in the Course no longer starts at step 1: " + x0);
    // the two new questions: in Practice (not a law set), four options, their right answers, a Source-pane entry each
    const nq = await p.evaluate(() => ["1dl67rx", "1azyems"].map(id => { const q = Q.find(x => x.id === id); return q ? { d: q.d, law: !!q.law, n: q.o.length, key: q.o[q.a] } : null; }));
    if (!nq[0] || nq[0].d !== "auto" || nq[0].law || nq[0].n !== 4 || nq[0].key !== "Nothing, because this loss is excluded") bad("new s. 7.2.2 question 1: " + JSON.stringify(nq[0]));
    if (!nq[1] || nq[1].d !== "auto" || nq[1].law || nq[1].n !== 4 || nq[1].key !== "Nothing, because this conviction excludes the loss") bad("new s. 7.2.2 question 2: " + JSON.stringify(nq[1]));
    const sm = await p.evaluate(async () => { const m = await (await fetch("src/map-practice-auto.json", { cache: "no-store" })).json(); return ["q:1dl67rx", "q:1azyems"].map(id => m.filter(x => x.id === id && x.sec === "7.2.2").length); });
    if (sm.some(n => n !== 1)) bad("new s. 7.2.2 questions: Source-pane entries " + sm.join(", "));
    // "loss payee" and "mortgagee" in the question tap to their glossary lines
    for (const [g, re] of [["Loss payee", /Anyone named on a policy to receive claim money/], ["Mortgagee", /The lender that holds the mortgage on a property/]]) {
      await go(p, "#practice");
      await p.evaluate(() => { const sd = document.getElementById("side"), c = sd && sd.querySelector(".sideclose"); if (c && !sd.hidden) c.click();   // the side panel comes back open after a reload; on a phone it covers the question
        const q = Q.find(x => x.id === "k6aypw"); setMode("practice"); deck = [q]; i = 0; answered = false; render(); document.querySelector("#quiz .qtext").scrollIntoView({ block: "center" }); });
      await W(500);
      const has = await p.evaluate(g => { const a = document.querySelector(`#quiz .qtext abbr.gl[data-g="${g}"]`); return a ? a.dataset.mean : null; }, g);
      if (!has || !re.test(has)) { bad(`"${g}" in the question is not underlined with its glossary line: ${has}`); continue; }
      // tap the word's first line box: a two-word term can wrap on a phone, and the middle of its box is then empty space
      const at = await p.evaluate(g => { const a = document.querySelector(`#quiz .qtext abbr.gl[data-g="${g}"]`); a.scrollIntoView({ block: "center" }); const c = a.getClientRects()[0]; return { x: c.left + Math.min(c.width / 2, 12), y: c.top + c.height / 2 }; }, g);
      if (isPhone(s)) await p.touchscreen.tap(at.x, at.y); else await p.mouse.click(at.x, at.y);
      await W(500);
      const t = await p.evaluate(([re, at]) => { const sd = document.getElementById("side"), el = document.elementFromPoint(at.x, at.y); return { open: !!sd && !sd.hidden && sd.getClientRects().length > 0, has: !!sd && new RegExp(re).test(sd.textContent.replace(/\s+/g, " ")),
        side: sd ? sd.textContent.replace(/\s+/g, " ").slice(0, 160) : "", hit: el ? el.tagName + "." + el.className + ":" + (el.textContent || "").slice(0, 30) : "" }; }, [re.source, at]);
      if (!t.open || !t.has) bad(`a tap on "${g}" does not open its glossary line: ${JSON.stringify(t)}`); }
  },

  // task 259: Read to me reads a question, then each answer's own words, one line each; never "Option A", "Option 1" or the letter alone,
  // in Practice (before and after answering) and a mock; the verdict names the right answer by its words. A "Your turn" box is not read (its explainer
  // box is data-noread; the explainer reads its captions): nothing read there has a number, and if the box is ever read, its answers are their own words
  "Voice: questions read the answers' own words, no Option letters": async (p, s, bad) => {
    const look = (where, rootSel, boxSel) => p.evaluate(([where, rootSel, boxSel]) => {
      const box = document.querySelector(boxSel); if (!box || !box.querySelector(".opts .opt")) return [`${where}: no question on screen`];
      const lz = t => String(t).toLowerCase().replace(/[^a-z0-9$%]+/g, ""), out = [];
      const lines = riboVoice.dump(document.querySelector(rootSel)).map(x => x.t);
      const own = [...box.querySelectorAll(".opts .opt")].map(o => { const c = (o.querySelector(".k+span") || o.lastChild).cloneNode(true); if (c.querySelectorAll) c.querySelectorAll(".abx").forEach(x => x.remove()); return lz(riboTTS.speakable(c.textContent)); });
      const lettered = lines.filter(t => /\b(?:Option|Choice)\s+[A-D1-9]\b|\banswer is\s+[A-D]\b/i.test(t) || /^\(?[A-D][).:]\s/.test(t));   // numbered steps ("1. ...") are fine
      if (lettered.length) out.push(`${where}: read with a letter: "${lettered[0].slice(0, 60)}"`);
      const miss = own.filter(w => !lines.some(t => lz(t) === w)); if (miss.length) out.push(`${where}: ${miss.length} of ${own.length} answers not read as their own words alone`);
      return out; }, [where, rootSel, boxSel]).then(m => m.forEach(x => bad(x)));
    await go(p, "#practice"); await W(300);
    await look("Practice", "#v-practice", "#quiz .qcard");
    const wrong = await p.evaluate(() => { const q = document.querySelector("#quiz .qcard").__q; return [...document.querySelectorAll("#quiz .opts .opt")].findIndex(b => +b.dataset.oi !== q.a); });
    await tap(p, s, `#quiz .opts .opt >> nth=${wrong}`); await W(500);
    await look("Practice, answered", "#v-practice", "#quiz .qcard");
    const verdict = await p.evaluate(() => { const q = document.querySelector("#quiz .qcard").__q, l = riboVoice.dump(document.querySelector("#v-practice")).map(x => x.t).find(t => /^Not quite/.test(t)) || "";
      const bare = t => String(t).replace(/\s*\([^)]*\)/g, "").replace(/\s+/g, " ");   // the glossary may add "(Registered Insurance Brokers of Ontario)" after a short name
      return { l, ok: bare(l).includes(bare(riboTTS.speakable(q.o[q.a])).slice(0, 30)) }; });
    if (!verdict.ok) bad(`Practice: the verdict does not name the right answer by its words: "${verdict.l.slice(0, 80)}"`);
    await tap(p, s, "#m-mock"); await W(300);
    await tap(p, s, "#mShort button"); await W(300); await tap(p, s, "#mGo"); await W(500);
    await look("Mock", "#v-practice", "#mockUI .qcard");
    await go(p, "#practice"); await W(300);
    const ok = await p.evaluate(async () => { const d = document.querySelector('#xplList [data-xid="dcpd-collision-50"]'); if (!d) return false; d.open = true; await new Promise(r => setTimeout(r, 600));
      const z = d.querySelector(".xquiz"); if (!z) return false; z.id = "t259q"; z.scrollIntoView({ block: "center" }); return true; });
    if (!ok) bad("the 50% explainer has no 'Your turn'"); else { await W(300);
      const yt = await p.evaluate(() => { const z = document.querySelector("#t259q"), lines = riboVoice.dump(z.closest("details")).map(x => x.t);
        return { quiet: !!z.closest("[data-noread]"), lettered: lines.filter(t => /\b(?:Option|Choice)\s+[A-D1-9]\b/i.test(t)) }; });
      if (!yt.quiet) await look("Your turn", "#t259q", "#t259q");   // if the box is ever read, its numbered answers must come out as their own words
      if (yt.lettered.length) bad(`Your turn: read with a number: "${yt.lettered[0].slice(0, 60)}"`); }
  },

  "Voice: Cards read the face that shows; Practice stops at the question": async (p, s, bad) => {
    await p.addInitScript(() => { window.__said = []; try { speechSynthesis.speak = u => { if ((u.text || "").trim()) __said.push(u.text); setTimeout(() => u.onend && u.onend({}), 40); }; speechSynthesis.cancel = () => {}; } catch (e) {} });
    const lines = sel => p.evaluate(sel => riboVoice.dump(document.querySelector(sel)).map(x => x.t), sel);
    // Cards: the front, then the back once turned; never the counter, the buttons or the feedback row
    await go(p, "#cards");
    // compared as the reader says them (& as "and", numbers in words), letters and digits only: a card like "D&O" must not trip the check
    const lz = t => String(t).toLowerCase().replace(/[^a-z0-9]+/g, "");
    let c = await p.evaluate(() => ({ front: riboTTS.speakable(document.querySelector("#ffront").textContent.trim()), n: document.querySelector("#fcount").textContent.trim() }));
    let l = await lines("#v-cards");
    if (!c.front || !l.length || !lz(l[l.length - 1]).startsWith(lz(c.front).slice(0, 10))) bad(`Cards: the last line read is not the card's front: "${(l[l.length - 1] || "").slice(0, 60)}"`);
    if (l.some(t => /\d+ of \d+ known|left in this round|Reset this deck|Was this card clear|Tap to show the answer/.test(t))) bad("Cards: the counter, a button or the feedback row is read");
    await tap(p, s, ".gfab"); await W(500);
    let g = await p.evaluate(() => ({ i: guide.i, n: guide.steps.length, said: __said.slice() })); await tap(p, s, '.gbar [data-g="stop"]').catch(() => {});
    // a short card is read to the end within the wait, so the place is judged by the first words said, not by where the reading stands now
    if (!lz(g.said[0] || "").startsWith(lz(c.front).slice(0, 10)) && !lz(c.front).startsWith(lz(g.said[0] || "x"))) bad(`Cards: Read to me does not start at the card (line ${g.i + 1} of ${g.n}, first words "${(g.said[0] || "").slice(0, 40)}")`);
    await tap(p, s, "#fcard"); await W(300);
    const bk = await p.evaluate(() => { const b = document.querySelector("#fback"), k = b.cloneNode(true); k.querySelectorAll(".abx,.fwhat").forEach(x => x.remove()); return { hidden: b.hidden, t: riboTTS.speakable(k.textContent.trim()) }; });
    l = await lines("#v-cards"); const last = l[l.length - 1] || "";
    if (bk.hidden || !lz(last).includes(lz(bk.t).slice(0, 10))) bad(`Cards: after turning, the last line is not the back: "${last.slice(0, 60)}"`);
    if (lz(last).startsWith(lz(c.front).slice(0, 10)) && !lz(bk.t).startsWith(lz(c.front).slice(0, 10))) bad("Cards: after turning, the front is read again");
    if (l.some(t => /\d+ of \d+ known|left in this round|Reset this deck|Was this card clear/.test(t))) bad("Cards, turned: the counter or the feedback row is read");
    // Practice: before the answer the last line is the last option; after it, nothing outside the question's box
    await go(p, "#practice"); await p.evaluate(() => document.querySelector("#quiz .qcard").scrollIntoView());
    const inQuiz = () => p.evaluate(() => { const st = riboVoice.dump(document.querySelector("#v-practice"));
      return { n: st.length, last: st[st.length - 1], rules: st.some(x => /^Hard rules, step by step|^Your best scores/.test(x.t)) }; });
    let pr = await inQuiz();
    const lastOpt = await p.evaluate(() => { const o = [...document.querySelectorAll("#quiz .opts .opt")].pop(); return o ? riboTTS.speakable(document.querySelector("#quiz .qcard").__q.o[+o.dataset.oi]) : ""; });
    if (pr.rules || !lastOpt || pr.last.t !== lastOpt) bad(`Practice, before answering: the reading does not stop at the last answer (last line "${pr.last.t.slice(0, 50)}"${pr.rules ? ", and the lists below are read" : ""})`);
    await tap(p, s, "#quiz .opts .opt"); await W(500); pr = await inQuiz();
    const out = await p.evaluate(() => { const q = document.querySelector("#quiz"); return riboVoice.dump(document.querySelector("#v-practice")).length - riboVoice.dump(q).length; });
    const cap = (await lines("#v-practice")).findIndex(t => /^(Correct|Not quite|The answer is)/.test(t));
    if (pr.rules) bad("Practice, after answering: the lists below the question are read");
    if (cap < 0) bad("Practice, after answering: the explanation is not read");
    if (out > 3) bad(`Practice, after answering: ${out} lines from outside the question's box are read`);
  },

  "Voice: the device voice speaks when Chrome drops a line sent right after cancel (task 320)": async (p, s, bad) => {
    // Chrome on a computer can drop an utterance sent right after cancel(): no sound and no events. This stand-in does the same,
    // and in "drop1" mode it also drops the first real line wherever it is sent, so the 3-second resend has to bring it back.
    await p.addInitScript(() => { window.__said = []; window.__calls = 0; window.__mode = "race"; let at = 0, dropped = false;
      try { speechSynthesis.cancel = () => { at = Date.now(); };
        speechSynthesis.speak = u => { const t = (u.text || "").trim(); if (!t) return; __calls++;
          if (Date.now() - at < 100) return;
          if (__mode === "drop1" && !dropped) { dropped = true; return; }
          __said.push(u.text); setTimeout(() => u.onstart && u.onstart({}), 10); setTimeout(() => u.onend && u.onend({}), 40); }; } catch (e) {} });
    await go(p, "#practice"); await W(300);
    const lz = t => String(t).toLowerCase().replace(/[^a-z0-9]+/g, "");
    for (const mode of ["race", "drop1"]) {
      const q = await p.evaluate(async mode => { window.__mode = mode; __said.length = 0; __calls = 0; if (guide.on) document.querySelector('.gbar [data-g="stop"]').click();
        const g = RIBO_MOCKS.gaps.q.find(x => /what is a deductible/i.test(x.q)); if (!g) return null;
        setMode("practice"); deck = [g]; i = 0; answered = false; render(); document.querySelector("#quiz .qcard").scrollIntoView({ block: "center" });
        await riboTTS.load();   // the list of recordings already fetched, as after any earlier read: the cancel and the first line then come in the same moment
        return { text: riboTTS.speakable(g.q), clip: !!riboTTS.find(riboTTS.speakable(g.q)) }; }, mode);
      if (!q) { bad("the Gaps question about the deductible is gone"); return; }
      if (q.clip) bad(`${mode}: the deductible question now has a recording, so this check no longer tests the device voice`);
      await tap(p, s, ".gfab");
      await until(p, mode === "race" ? 1500 : 4500, t => { const lz = x => String(x).toLowerCase().replace(/[^a-z0-9]+/g, "");   // what is said only grows: done once both checks below hold
        return __said.some(x => lz(x).startsWith(lz(t).slice(0, 20))) && __said.length >= 2; }, q.text);
      const r = await p.evaluate(() => ({ said: __said.slice(), calls: __calls, i: guide.i, n: guide.steps.length, on: guide.on }));
      await p.evaluate(() => { if (guide.on) document.querySelector('.gbar [data-g="stop"]').click(); });
      if (!r.said.some(t => lz(t).startsWith(lz(q.text).slice(0, 20)))) bad(`${mode}: Read to me never spoke the question (${r.calls} lines sent, none heard; line ${r.i + 1} of ${r.n})`);
      else if (r.said.length < 2) bad(`${mode}: reading stopped after the question (line ${r.i + 1} of ${r.n})`);
    }
  },

  "Voice: the Exam day and last-3-days cards have their own Read to me": async (p, s, bad) => {
    await p.addInitScript(() => { window.__said = []; try { speechSynthesis.speak = u => { if ((u.text || "").trim()) __said.push(u.text); setTimeout(() => u.onend && u.onend({}), 400); }; speechSynthesis.cancel = () => {}; } catch (e) {} });
    for (const [hash, title] of [["#examday", "Exam day"], ["#finalplan", "Your last 3 days"]]) {
      await go(p, hash);
      const has = await p.evaluate(() => { const d = document.querySelector("dialog.xday[open]"), b = d && d.querySelector(".xdh .xdread"), r = b && b.getBoundingClientRect(), x = d && d.querySelector(".xdx").getBoundingClientRect(), h = d && d.querySelector(".xdh h2").getBoundingClientRect();
        return { d: !!d, b: !!b, hgt: r ? Math.round(r.height) : 0, clash: !!(r && (r.right > x.left + 1 || r.left < h.right - 1)), wide: !!d && d.scrollWidth > d.clientWidth + 1 }; });
      if (!has.d || !has.b) { bad(`${title}: no Read to me button in the card`); continue; }
      if (has.hgt < 44) bad(`${title}: the Read to me button is ${has.hgt}px tall`);
      if (has.clash || has.wide) bad(`${title}: the Read to me button overlaps the title or the close button, or the card scrolls sideways`);
      await p.evaluate(() => { __said.length = 0; }); await tap(p, s, "dialog.xday[open] .xdread"); await W(700);
      const on = await p.evaluate(() => { const d = document.querySelector("dialog.xday[open]"), bar = document.querySelector(".gbar");
        return { on: guide.on, n: guide.steps.length, inCard: bar.parentElement === d, shown: !bar.hidden, hl: !!d.querySelector(".rd-now"), said: (__said[0] || "").slice(0, 30), under: bar.getBoundingClientRect().bottom > innerHeight + 1 }; });
      if (!on.on || on.n < 5) bad(`${title}: the card is not read (${on.n} lines)`);
      if (!on.inCard || !on.shown || on.under) bad(`${title}: the reading controls are not inside the open card`);
      if (!on.hl) bad(`${title}: no line is highlighted`);
      if (!on.said.startsWith(title.slice(0, 8))) bad(`${title}: the reading does not start with the card's title ("${on.said}")`);
      await tap(p, s, 'dialog.xday[open] .gbar [data-g="next"]'); await W(300);
      if (await p.evaluate(() => guide.i) < 1) bad(`${title}: Next does not work inside the card`);
      await tap(p, s, "dialog.xday[open] .xdx"); await W(300);
      const off = await p.evaluate(() => ({ on: guide.on, back: document.querySelector(".gbar").parentElement === document.body, hidden: document.querySelector(".gbar").hidden }));
      if (off.on || !off.back || !off.hidden) bad(`${title}: closing the card does not stop the reading and put the controls back`);
    }
  },

  "Voice: recorded clips for Read to me": async (p, s, bad) => {
    // the device voice is replaced by a log; clips are only tested when this server also serves them under /tts/ (serve_local.py in the recorder's folder)
    const reqs = []; p.on("request", r => { if (/\/tts\//.test(r.url())) reqs.push(r.url().replace(/^.*\/tts\//, "")); });
    await p.addInitScript(() => { window.__said = []; try { speechSynthesis.speak = u => { if ((u.text || "").trim()) __said.push(u.text); setTimeout(() => u.onend && u.onend({}), 40); }; speechSynthesis.cancel = () => {}; } catch (e) {} });
    await go(p, "#course");
    const k = await p.evaluate(() => [riboTTS.key("Option A"), riboTTS.key("Peril = cause; hazard = condition (physical or moral)."), riboTTS.key("Café – $25,000"), riboTTS.on(), riboTTS.loose("The BIG, picture: $5 = 10%!")]);
    if (k[0] !== "44301d876108b0df" || k[1] !== "986bca926cba1700" || k[2] !== "9c60b6131a6134cb") bad("clip names differ from the recorder's: " + k.slice(0, 3).join(" "));
    if (k[4] !== "thebigpicture$510%") bad("loose form: " + k[4]);
    if (k[3]) bad("recorded voice is on although it was switched off");
    // switched off: no request, and the device voice gets the lines as before
    await tap(p, s, ".gfab"); await W(900);
    const off = await p.evaluate(() => ({ said: __said.length, bar: !document.querySelector(".gbar").hidden })); await tap(p, s, '.gbar [data-g="stop"]');
    if (!off.said || !off.bar) bad(`switched off: device voice got ${off.said} lines, bar shown: ${off.bar}`);
    if (reqs.length) bad("a request to /tts/ was made with the recorded voice switched off");
    // a new visitor: the public audio address is used, and nothing is fetched before a read button is tapped
    await p.evaluate(() => { window.name = "tts-default"; localStorage.removeItem("ribo-tts-base"); }); await p.reload(); await W(1200);
    const pub = await p.evaluate(() => [riboTTS.base, riboTTS.on()]); await p.evaluate(() => { window.name = ""; });
    if (pub[0] !== "https://audio.readyincanada.com/tts/" || !pub[1]) bad("a new visitor does not get the public audio address: " + pub[0]);
    if (reqs.length) bad("the audio server was asked before any read button was tapped");
    await go(p, "#tts=off");
    // a link can never point the reader at someone else's audio
    await go(p, "#tts=https://example.com/"); await go(p, "#tts=//example.com/x/");
    await go(p, "#tts=https://audio.readyincanada.com.example.com/tts/"); await go(p, "#tts=http://audio.readyincanada.com/tts/");
    const b1 = await p.evaluate(() => [localStorage.getItem("ribo-tts-base"), riboTTS.base]); if (b1[0] !== "off" || b1[1]) bad("an outside audio address was accepted: " + b1.join(" "));
    // Practice is read from the question's own words: the picked option keeps its text, the explanation is one line with the main reason in it
    await go(p, "#practice"); if (!(await p.$("#quiz .opts .opt"))) return bad("no question on the Practice tab");
    await tap(p, s, "#quiz .opts .opt"); await W(500);
    const pr = await p.evaluate(() => { const q = document.querySelector("#quiz .qcard").__q, d = riboVoice.dump(document.querySelector("#v-practice")), sp = riboTTS.speakable;
      const i = d.findIndex(x => x.k[0] === sp(q.q)), ex = d.find(x => /^div\.explain/.test(x.e));
      return { i, opts: d.slice(i + 1, i + 5).map(x => x.k.join("|")), want: [...document.querySelectorAll("#quiz .opt")].map(b => sp(q.o[+b.dataset.oi])),
        yours: d.some(x => /Your answer/.test(x.t)), ex: ex ? ex.k.length : 0, exMain: !!ex && ex.t.includes(sp(q.e).slice(0, 40)), glued: d.some(x => /^li\./.test(x.e) && /^[A-D]/.test(x.t) && q.o.some(o => { const w = sp(o).slice(0, 15); return x.t.slice(1).startsWith(w) && !x.t.startsWith(w); })) }; });   // a letter stuck to an option's words; an option that starts "CCIR" or "DC-PD" is fine
    if (pr.i < 0) bad("the question is not read from its own words");
    if (pr.opts.join("§") !== pr.want.join("§")) bad("answers are not read as their own words alone (task 259): " + pr.opts[0]);
    if (pr.yours) bad('a line still reads "Your answer"');
    if (pr.ex < 2 || !pr.exMain) bad("the explanation is not one line with the main reason");
    if (pr.glued) bad("why-not items are still read with the letter glued on");
    const has = await p.evaluate(async () => { try { const r = await fetch("/tts/index.json"); return r.ok && !!(await r.json()).clips; } catch (e) { return false; } });
    if (!has) { console.log("      (no clips under /tts/ on this server: playback not tested)"); return; }
    // with clips: the line plays from the one audio element, the device voice gets nothing for it
    reqs.length = 0; await go(p, "#tts=/tts/"); await go(p, "#practice"); await p.evaluate(() => { __said.length = 0; });
    await p.evaluate(() => { document.querySelector("#quiz .qtext").scrollIntoView({ block: "center" }); });
    await tap(p, s, ".gfab"); await W(2500);
    const on = await p.evaluate(() => ({ on: riboTTS.on(), t: riboTTS.audio.currentTime, paused: riboTTS.audio.paused, rec: document.querySelector(".gbar").classList.contains("rec"), said: __said.slice(), i: guide.i, n: guide.steps.length,
      hl: !!document.querySelector(".rd-now"), q: riboTTS.speakable(document.querySelector("#quiz .qcard").__q.q) }));
    if (!on.on) return bad("audio address /tts/ was not accepted on this site");
    if (!reqs.includes("index.json")) bad("the clip list was not fetched on the first tap");
    if (!on.rec || !(on.t > 0)) bad(`no clip is playing (time ${on.t}, marked ${on.rec}); device voice got: ${on.said.join(" / ").slice(0, 120)}`);
    if (on.said.some(x => on.q.startsWith(x.slice(0, 30)))) bad("the device voice also read the recorded line");
    if (!on.hl) bad("no line is highlighted while a clip plays");
    if (reqs.filter(r => /\.mp3$/.test(r)).length < 2) bad("the next clip was not fetched ahead");
    // pause keeps the place inside the clip; resume goes on from there
    await tap(p, s, '.gbar [data-g="play"]'); await W(300);
    const p1 = await p.evaluate(() => [riboTTS.audio.paused, riboTTS.audio.currentTime, guide.i]); await W(500);
    const p2 = await p.evaluate(() => [riboTTS.audio.paused, riboTTS.audio.currentTime]); await tap(p, s, '.gbar [data-g="play"]'); await W(700);
    const p3 = await p.evaluate(() => [riboTTS.audio.paused, riboTTS.audio.currentTime, guide.i]);
    if (!p1[0] || p2[1] !== p1[1]) bad("pause did not hold the clip");
    if (p3[2] === p1[2] && (p3[0] || p3[1] < p1[1])) bad(`resume did not go on from the same place (${p1[1]} then ${p3[1]})`);
    // speed chips drive the clip; skip moves on and pauses nothing else
    await tap(p, s, '.gbar [data-g="voice"]'); await W(200); await tap(p, s, '.gvoice [data-rate="1.25"]'); await W(300);
    const rt = await p.evaluate(() => riboTTS.audio.playbackRate); if (rt !== 1.25) bad("speed chip did not change the clip speed: " + rt);
    await p.evaluate(() => { store.set("ribo-guide-rate", 0.95); });
    // the reading now ends with the last option: on a slow run it may be nearly there, so step back to the question before testing skip
    await p.evaluate(async () => { const b = document.querySelector('.gbar [data-g="prev"]'); for (let n = 0; n < 8 && guide.on && guide.i > 1 && guide.i >= guide.steps.length - 2; n++) { b.click(); await new Promise(r => setTimeout(r, 80)); } }); await W(300);
    const i0 = await p.evaluate(() => guide.i); await tap(p, s, '.gbar [data-g="next"]'); await W(900);
    const nx = await p.evaluate(() => ({ i: guide.i, hl: !!document.querySelector(".rd-now"), bar: document.querySelector(".gbar").getBoundingClientRect().top, bottom: (document.querySelector(".rd-now") || document.body).getBoundingClientRect().bottom, top: (document.querySelector(".rd-now") || document.body).getBoundingClientRect().top }));
    if (nx.i !== i0 + 1 || !nx.hl) bad("skip did not move to the next line");
    if (nx.top > nx.bar) bad("the line being read is under the bar");
    // a line with no clip, and a clip that cannot be fetched, go to the device voice in order, with no page error
    const k2 = await p.evaluate(() => riboTTS.find("The answer is:"));   // a clip not fetched so far in this test
    await p.route("**/tts/" + k2 + ".mp3", r => r.fulfill({ status: 404, body: "" }));
    await p.evaluate(() => { __said.length = 0; const h = document.querySelector("#v-practice h2,#v-practice .qtext");
      riboVoice.read([{ el: h, text: "Zebra line with no recording at all." }, { el: h, text: "The answer is:" }, { el: h, text: "Option A" }]); });
    await W(2600);
    const fb = await p.evaluate(() => ({ said: __said.slice(), i: guide.on ? guide.i : -1, t: riboTTS.audio.currentTime }));
    if (!fb.said.some(x => /Zebra line/.test(x))) bad("a line with no clip was not given to the device voice");
    if (!fb.said.some(x => /^The answer is/.test(x))) bad("a clip that cannot be fetched did not fall back to the device voice");
    if (fb.said.findIndex(x => /Zebra/.test(x)) > fb.said.findIndex(x => /^The answer is/.test(x))) bad("fallback lines were read out of order");
    // leaving the tab stops everything
    await p.evaluate(() => { const h = document.querySelector("#v-practice .qtext"); riboVoice.read([{ el: h, text: "Option A" }, { el: h, text: "Option C" }, { el: h, text: "Option D" }]); }); await W(500);
    await p.evaluate(() => { location.hash = "#map"; }); await W(600);
    const lv = await p.evaluate(() => [document.querySelector(".gbar").hidden, riboTTS.audio.paused, riboTTS.playing()]);
    if (!lv[0] || !lv[1] || lv[2]) bad("leaving the tab did not stop the recorded voice: " + lv.join(" "));
    // explainer captions: the whole caption is one clip
    const cap = await p.evaluate(async () => { const x = EXPLAINERS.find(x => (x.steps || []).length); await riboTTS.load(); return { say: x.steps[0].say, k: riboTTS.find(riboTTS.speakable(x.steps[0].say)) }; });
    if (cap.k) { await p.evaluate(say => { __said.length = 0; window.__done = 0; riboVoice.say({ stop() {}, again() {} }, say, () => { window.__done = 1; }); }, cap.say); await W(1500);
      const c2 = await p.evaluate(() => [__said.length, riboTTS.audio.currentTime > 0, riboTTS.playing()]); if (c2[0] || !c2[1]) bad("an explainer caption with a clip went to the device voice");
      await p.evaluate(() => riboVoice.hush()); }
    // the night-before sheet gets its own button only where clips are served
    await p.goto(BASE + "night-before.html"); await W(900);
    if (!(await p.$(".nbr button"))) return bad("no Read to me button on the night-before sheet with clips served");
    await tap(p, s, '.nbr [data-n="play"]'); await W(2200);
    const nb = await p.evaluate(() => ({ t: riboTTS.audio.currentTime, hl: !!document.querySelector(".nbnow"), found: nbRead.rows().filter(el => riboTTS.find(nbRead.text(el))).length, n: nbRead.rows().length }));
    if (!(nb.t > 0) || !nb.hl) bad(`night-before: nothing plays (time ${nb.t}, highlighted ${nb.hl})`);
    console.log(`      night-before lines with a clip: ${nb.found} of ${nb.n}`);
    await tap(p, s, '.nbr [data-n="stop"]');
    await p.goto(BASE + "#tts=off"); await W(300);
  },

  // task 359: fines and jail under the RIB Act on one map: Road 1 the Discipline Committee (Reg. 991 s. 22), Road 2 a court (RIB Act s. 34).
  // Four cells whose numbers are the law files' own lines, under the corporation court question and every question tagged pm, and from the Laws panel.
  "Penalties map: two roads, four fines from ribo/laws (task 359)": async (p, s, bad) => {
    await go(p, "#practice");
    // the law: each cell's number is in the Laws tab's line with its section, and nothing else is on the grid
    const law = await p.evaluate(() => { const L = (law, part) => LAWS.items[law].data.MAP.find(x => x.id === part).lines;
      const want = { "1i": ["reg991", "disc", "22", "$25,000"], "1c": ["reg991", "disc", "22", "$100,000"], "2i": ["rib", "offence", "s. 34 (1)", "$100,000"], "2c": ["rib", "offence", "s. 34 (2)", "$200,000"] }, out = [];
      Object.entries(want).forEach(([k, [lw, part, sec, n]]) => { const c = PENMAP.CELL[k], line = L(lw, part).find(a => a[1] === sec && a[0].includes(n));
        if (!line) out.push(`${k}: no ${n} line at ${lw} ${sec}`); if (!c || c.n !== n) out.push(`${k}: the map says ${c && c.n}, the law ${n}`);
        if (c && line && PENMAP.lawLine(c.src) !== line[0]) out.push(`${k}: its tap line is not the law's line`); });
      if (!L("rib", "offence").some(a => a[1] === "s. 34 (1)" && /6 months/.test(a[0])) || PENMAP.CELL["2i"].sub !== "court: a fine, or jail up to 6 months, or both") out.push("the jail line is not s. 34 (1)'s 6 months");
      const tagged = Q.concat(MQ).filter(q => typeof q.pm === "string"), ids = new Set(tagged.map(q => q.id));
      return { out, n: ids.size, e: window.RIBO_MOCKS.exam1.q.find(q => /^A brokerage corporation is convicted in court/.test(q.q)).e }; });
    law.out.forEach(bad);
    if (law.n !== 13) bad(`${law.n} questions carry the map, not 13 (task 442: not the order to comply)`);
    if (!law.e.includes("a fine of $100,000, jail for up to 6 months, or both") || /up to \$100,000|and\/or/.test(law.e)) bad("mock 1 Q25's explanation does not word s. 34 (1) as the law file does");
    // the corporation court question in Practice: one map, 4 cells, its cell lit, a tap shows s. 34 (2)'s line, a second tap closes it
    const a = await p.evaluate(() => { const q = window.RIBO_MOCKS.exam1.q.find(q => /^A brokerage corporation is convicted in court/.test(q.q)); setMode("practice"); deck = [q]; i = 0; answered = false; render(); return q.a; });
    await tap(p, s, `#quiz .opt[data-oi="${a}"]`); await W(400);
    await p.evaluate(() => document.querySelector("#quiz .fb .pm").scrollIntoView({ block: "center" })); await W(3200);
    const m = await p.evaluate(() => { const fb = document.querySelector("#quiz .fb"), pm = fb.querySelectorAll(".qpic.qpm .pm"), r = pm[0], cs = r ? [...r.querySelectorAll(".pmc")] : [];
      const vis = cs.filter(c => { const b = c.getBoundingClientRect(); return b.width > 60 && b.height > 40 && +getComputedStyle(c).opacity > 0.99; }).length;
      const fit = cs.every(c => { const b = c.querySelector("b"); return b.scrollWidth <= c.clientWidth + 1; }), rr = r && r.getBoundingClientRect();
      return { n: pm.length, cells: cs.map(c => c.dataset.k + "=" + c.querySelector("b").textContent).join(" "), vis, fit, lit: r && [...r.querySelectorAll(".lit")].map(x => x.dataset.k).join(),
        go: !!r && r.classList.contains("go"), w: rr && rr.width, right: rr && rr.right, txt: r ? r.textContent : "", tell: r && r.querySelector(".pmtell").textContent, help: !!document.querySelector("#quiz .qtext .qhelp") }; });
    if (m.n !== 1) return bad(`${m.n} maps under the corporation court question`);
    if (m.cells !== "1i=$25,000 2i=$100,000 1c=$100,000 2c=$200,000") bad("cells: " + m.cells);
    if (m.vis !== 4 || !m.go) bad(`${m.vis} of 4 cells shown after the map played (played: ${m.go})`);
    if (!m.fit) bad("a cell's number does not fit its box");
    if (m.lit !== "2c") bad(`lit: '${m.lit}', not the corporation court cell`);
    // task 359b: the words a fresh reader did not know are spelled out, and the two $100,000 cells read differently
    if (!/the brokers' regulator/.test(m.txt) || !/under the RIB Act/.test(m.txt) || /instead|Tap a road/.test(m.txt) || !/most the Discipline Committee can fine/.test(m.txt) || !/court: a fine/.test(m.txt)) bad("map words: " + m.txt.slice(0, 160));
    // task 359b: a wrong pick of $100,000 on the corporation court question lights the court's $100,000 cell in the second colour, with its why-not line; the right pick, neither
    const wp = await p.evaluate(() => { const q = window.RIBO_MOCKS.exam1.q.find(q => /^A brokerage corporation is convicted in court/.test(q.q)), f = k => PICS.figure(q, k), w = f(q.o.indexOf("$100,000")), r = f(q.a), d = f(q.o.indexOf("$25,000"));
      const pk = e => e ? [...e.querySelectorAll(".pmc.pick")].map(x => x.dataset.k).join() : "?", ln = e => e && e.querySelector(".pmpick") ? e.querySelector(".pmpick").textContent : "";
      return { w: pk(w), wl: ln(w), r: pk(r), rl: ln(r), d: pk(d), dl: ln(d) }; });
    if (wp.w !== "2i" || !wp.wl.startsWith("Your pick: “$100,000”")) bad(`pick $100,000: cell ${wp.w}, line "${wp.wl.slice(0, 50)}"`);
    if (wp.d !== "1i" || !wp.dl.startsWith("Your pick: “$25,000”")) bad(`pick $25,000: cell ${wp.d}, line "${wp.dl.slice(0, 50)}"`);
    if (wp.r || wp.rl) bad("the right pick lights a cell or gets a Your pick line");
    if (m.right > (isPhone(s) ? 390 : 1440)) bad(`the map runs off the screen (right edge ${Math.round(m.right)})`);
    if (/\bshares?\b|proportion/i.test(m.txt)) bad("the map says share or proportion");
    if (!/2“convicted in court”.*1“Discipline Committee found misconduct”/.test(m.tell)) bad("no line on how to tell the roads apart: " + m.tell);
    if (!m.help) bad('no "?" picture button on the question');
    await tap(p, s, '#quiz .fb .pm .pmc[data-k="2c"]'); await W(250);
    const t1 = await p.evaluate(() => document.querySelector("#quiz .fb .pmtip").textContent);
    if (!t1.includes("A corporation: a maximum of $200,000, in place of the $100,000.") || !t1.includes("RIB Act s. 34 (2)")) bad("tap on $200,000: " + t1);
    await tap(p, s, '#quiz .fb .pm .pmroad[data-k="1"]'); await W(250);
    const t2 = await p.evaluate(() => document.querySelector("#quiz .fb .pmtip").textContent);
    if (!/^Road 1/.test(t2) || !t2.includes("RIB Act s. 18 (5)") || !t2.includes("Jail is not on its list.")) bad("tap on Road 1: " + t2);
    await tap(p, s, '#quiz .fb .pm .pmroad[data-k="1"]'); await W(250);
    if (!(await p.evaluate(() => document.querySelector("#quiz .fb .pmtip").classList.contains("hint")))) bad("a second tap on Road 1 did not close its line");
    // every tagged question has it in a mock result, with its own cell lit; one tagged with no cell (pm:"") keeps its own picture if it has one
    const mr = await p.evaluate(() => { const out = []; let own = 0; Q.concat(MQ).filter(q => typeof q.pm === "string").forEach(q => { const el = missEl(q, null, false), pm = el.querySelectorAll(".mbody .qpic.qpm .pm");
      if (q.pm === "" && PICS.steps(q)) { own++; if (pm.length) out.push(q.q.slice(0, 40) + ": the map took the place of its own picture"); return; }
      if (pm.length !== 1) out.push(q.q.slice(0, 40) + ": " + pm.length + " maps"); else if ([...pm[0].querySelectorAll(".lit")].map(x => x.dataset.k).join() !== q.pm) out.push(q.q.slice(0, 40) + ": wrong part lit"); });
      const qrc = Q.concat(MQ).find(q => qid(q.q) === "bfqd48"), f = qrc && PICS.figure(qrc); if (!f || f.dataset.kind === "penalties") out.push("bfqd48 (the QRC competence question) lost its own picture");
      return own ? out : out.concat("no pm:\"\" question keeps its own picture"); });
    if (mr.length) bad("mock results: " + mr.slice(0, 4).join("; "));
    // the Laws panel: "See the map" at Reg. 991 s. 22 and at RIB Act s. 34 opens it there
    for (const [lw, sec, lit] of [["reg991", "22", "1"], ["rib", "34 (2)", "2"]]) {
      await p.evaluate(async ([lw, sec]) => { await CITES.load(); SOURCE.law(lw, sec); }, [lw, sec]); await W(1000);
      const n = await p.evaluate(() => document.querySelectorAll("#side .sidebody .pmlaw button").length);
      if (n !== 1) { bad(`${lw} s. ${sec}: ${n} "See the map" buttons in the Laws panel`); continue; }
      await p.evaluate(() => document.querySelector("#side .sidebody .pmlaw button").scrollIntoView({ block: "center" })); await W(300);
      await tap(p, s, "#side .sidebody .pmlaw button"); await W(600);
      const lp = await p.evaluate(() => { const r = document.querySelector("#side .sidebody .pmlaw .pm"); return r ? { n: r.querySelectorAll(".pmc").length, lit: [...r.querySelectorAll(".lit")].map(x => x.dataset.k).join(), sec: r.closest(".lwrpart").querySelector("h4").textContent } : null; });
      if (!lp || lp.n !== 4) bad(`${lw} s. ${sec}: "See the map" did not open the map`); else if (lp.lit !== lit) bad(`${lw} s. ${sec}: Road ${lp.lit} lit, not Road ${lit}`);
      await p.evaluate(() => SIDE.close()); await W(200);
    }
  },
  // task 358: the unlicensed-insurer return question ("...in May. By when...", key July 30) shows the year in four quarters, May lit in Q2,
  // Q2's end, then a 30-day bar to the due day, in place of the bare 1-30 grid; a tap on another month shows its own due day. The due days are
  // worked out here from the law line itself (ribo/laws/reg991.js, s. 10 (3) (a)), never typed in. Every unlicensed-insurer question, and the
  // glossary's tap layer for "unlicensed insurer", get "See the map": may a client buy cover from one (consent and auto branches).
  "Unlicensed insurers: the year in quarters and the map (task 358)": async (p, s, bad) => {
    await go(p, "#practice"); await W(400);
    const rule = await p.evaluate(async () => { const t = await (await fetch("laws/reg991.js")).text(), MON = ["January","February","March","April","May","June","July","August","September","October","November","December"];
      const m = /Within (\d+) days after the end of ((?:[A-Z][a-z]+, )*[A-Z][a-z]+ and [A-Z][a-z]+)[^"]*","10 \(3\) \(a\)"/.exec(t); if (!m) return null;
      return { n: +m[1], ends: m[2].replace(" and ", ", ").split(", ").map(x => MON.indexOf(x)) }; });
    if (!rule || rule.ends.some(e => e < 0)) return bad("could not read the s. 10 (3) (a) line in laws/reg991.js");
    const MON = ["January","February","March","April","May","June","July","August","September","October","November","December"];
    const want = mo => { const qe = rule.ends.find(e => e >= mo), last = new Date(Date.UTC(2027, qe + 1, 0)).getUTCDate(), d = new Date(Date.UTC(2027, qe, last + rule.n));
      return { q: rule.ends.indexOf(qe) + 1, due: `${MON[d.getUTCMonth()]} ${d.getUTCDate()}` }; };
    const may = want(4), sep = want(8);
    // (1) the question on the page, by a real tap on the key
    const kq = await p.evaluate(() => { const q = Q.concat(MQ).find(q => qid(q.q) === "1duscy"); if (!q) return null; setMode("practice"); deck = [q]; i = 0; right = 0; answered = false; try { figSeen.clear(); } catch (e) {} render(); return { a: q.a, key: q.o[q.a] }; });
    if (!kq) return bad("the May question (1duscy) is not in the bank");
    await W(200); await tap(p, s, `#quiz .opts .opt[data-oi="${kq.a}"]`); await W(500);
    const y = () => p.evaluate(() => { const f = document.querySelector("#quiz .fb > .qpic"), yr = f && f.querySelector(".qyr");
      return f ? { kind: f.dataset.kind, yr: !!yr, m: yr && +yr.dataset.m, due: yr && yr.dataset.due, dueTxt: yr && yr.querySelector(".qydue").textContent, on: yr && [...yr.querySelectorAll(".qyq.on")].map(x => +x.dataset.q),
        pickIn: yr && [...yr.querySelectorAll(".qyq.on .qym.pick")].map(x => +x.dataset.m), months: yr ? yr.querySelectorAll(".qym").length : 0, quarters: yr ? yr.querySelectorAll(".qyq").length : 0,
        grid: f.querySelectorAll(".sps .sprow").length, caps: [...f.querySelectorAll(".spc")].map(x => x.textContent), ok: (f.querySelector(".spok b") || {}).textContent, map: !!f.querySelector(".umapd"), words: f.textContent } : null; });
    let r = await y();
    if (!r || r.kind !== "process" || !r.yr) return bad("no year picture in the May question's steps: " + JSON.stringify(r).slice(0, 160));
    if (r.months !== 12 || r.quarters !== 4) bad(`the year has ${r.months} months in ${r.quarters} quarters`);
    if (r.m !== 4 || r.on.join() !== String(may.q) || r.pickIn.join() !== "4") bad(`May is not lit inside Q${may.q}: on ${r.on}, picked ${r.pickIn}`);
    if (may.due !== kq.key || r.due !== may.due || !r.dueTxt.includes(may.due)) bad(`the due day: picture "${r.due}", rule "${may.due}", key "${kq.key}"`);
    if (r.grid) bad("the bare day grid is still in the steps");
    if (!r.caps.some(c => /Q2/.test(c) && /June 30/.test(c))) bad("no step names Q2 and its end, June 30: " + r.caps.join(" | "));
    if (!/JULY 30/.test(r.ok || "")) bad("the answer box lost JULY 30");
    if (!r.map) bad("the May question has no See the map");
    if (/\b(share|proportion)/i.test(r.words)) bad("the picture says share or proportion");
    // after it plays, the bar and the due day are in place
    await p.evaluate(() => document.querySelector("#quiz .fb .qyr").scrollIntoView({ block: "center" })); await W(2200 + 4800 + 2500);
    const pl = await p.evaluate(() => { const yr = document.querySelector("#quiz .fb .qyr"), b = yr.querySelector(".qybar i").getBoundingClientRect(), w = yr.querySelector(".qybar").getBoundingClientRect();
      return { fill: Math.round(b.width / w.width * 100), due: getComputedStyle(yr.querySelector(".qydue")).opacity, end: yr.querySelector(".qym.end") ? yr.querySelector(".qym.end").dataset.m : null }; });
    if (pl.fill < 99 || +pl.due < 0.99 || pl.end !== "5") bad(`after it plays: bar ${pl.fill}% full, due day opacity ${pl.due}, quarter end at month ${pl.end}`);
    // (2) a tap on September: its own quarter and due day, from the rule
    await tap(p, s, '#quiz .fb .qyr .qym[data-m="8"]'); await W(300); r = await y();
    if (r.m !== 8 || r.on.join() !== String(sep.q) || r.due !== sep.due || !r.dueTxt.includes(sep.due)) bad(`a tap on September shows Q${r.on} due "${r.due}"; the rule gives Q${sep.q} due "${sep.due}"`);
    // (3) the laws drill's May question gets the same year; the old strip calendar's question type too
    const lw = await p.evaluate(() => { const q = Q.concat(MQ).find(q => qid(q.q) === "omw8m6"), f = q && PICS.figure(q), yr = f && f.querySelector(".qyr"); return yr ? { due: yr.dataset.due, grid: f.querySelectorAll(".sps .sprow").length } : null; });
    if (!lw || lw.due !== may.due || lw.grid) bad("the laws drill's May question: " + JSON.stringify(lw));
    // (4) the map: on every unlicensed-insurer question and on none about an unlicensed clerk or friend
    const mp = await p.evaluate(() => { const all = Q.concat(MQ), seen = new Set(), on = [], off = [];
      all.forEach(q => { const id = qid(q.q); if (seen.has(id)) return; seen.add(id); const f = PICS.figure(q), has = !!(f && f.querySelector(".umapd")); if (has) on.push(id); else if (/unlicensed/i.test(q.q)) off.push(id); });
      return { on, off }; });
    const MUST = ["1duscy", "omw8m6", "iuhi09", "1fkk4k3", "apb3ws", "zkupza", "nf3sez"], miss = MUST.filter(i => !mp.on.includes(i)), extra = mp.on.filter(i => !MUST.includes(i));
    if (miss.length) bad("no See the map on: " + miss.join(" "));
    if (extra.length) bad("See the map on a question not about an unlicensed insurer: " + extra.join(" "));
    await tap(p, s, "#quiz .fb .umapd > summary"); await W(400);
    const mm = await p.evaluate(() => { const m = document.querySelector("#quiz .fb .umap"); if (!m) return null; const t = n => (m.querySelector(`[data-node="${n}"]`) || {}).textContent || "";
      return { nodes: [...m.querySelectorAll("[data-node]")].map(x => x.dataset.node), consent: t("consent"), auto: t("auto"), lic: t("licensed"), yes: t("yes"), cheap: t("cheap"), all: m.textContent, h: Math.round(m.getBoundingClientRect().height) }; });
    if (!mm) return bad("See the map opens nothing");
    for (const n of ["licensed", "yes", "no", "risks", "consent", "allowed", "auto", "cheap"]) if (!mm.nodes.includes(n)) bad(`the map has no "${n}" step`);
    if (!/IN WRITING/.test(mm.consent) || !/10 \(1\) \(b\)/.test(mm.consent)) bad("the consent step: " + mm.consent);
    if (!/No, except liability above the minimum/.test(mm.auto) || !/10 \(2\)/.test(mm.auto)) bad("the auto branch: " + mm.auto);
    if (!/reasonable rates/.test(mm.lic) || !/on the form needed/.test(mm.lic) || !/Not allowed/.test(mm.yes)) bad("the first question or its Yes branch");
    if (!/Not a way to get cheap insurance/.test(mm.cheap)) bad("no cheap-insurance note");
    if (/\b(share|proportion)/i.test(mm.all)) bad("the map says share or proportion");
    if (mm.h > 1400) bad(`the map is ${mm.h}px tall, not one screen`);
    // (5) the glossary's tap layer for "unlicensed insurer"
    await p.evaluate(() => { const k = ICONS.keyFor("unlicensed insurer"), b = ICONS.BODY_ICONS[Object.keys(ICONS.BODY_ICONS).find(n => ICONS.BODY_ICONS[n].key === k)]; SIDE.term("unlicensed insurer", ICONS.hook(k, "unlicensed insurer")); }); await W(300);
    if (!(await p.$("#side .sidebody .umapd"))) return bad("the glossary tap layer for unlicensed insurer has no See the map");
    await tap(p, s, "#side .sidebody .umapd > summary"); await W(400);
    if (!(await p.$('#side .sidebody .umap [data-node="consent"]'))) bad("See the map in the glossary tap layer opens nothing");
    await p.evaluate(() => SIDE.term("FSRA", "")); await W(200);
    if (await p.$("#side .sidebody .umapd")) bad("See the map shows on another term");
  },
};

/* task 380: the views where dotted words are checked, and how to list and tap them (from the dead-underline sweep) */
const VIEWS380 = {
  "course, every lesson open": async p => { await p.evaluate(() => { location.hash = "#course"; document.querySelectorAll("#v-course details").forEach(d => { d.open = true; }); }); },
  "practice, answered, every Details open": async p => { await p.evaluate(() => { location.hash = "#practice"; }); await W(400);
    await p.evaluate(() => { const q = Q.find(q => /RIBO|deductible|OPCF/.test(q.q + q.e)); topic = "all"; deck = [q]; i = 0; right = 0; answered = false; render();
      document.querySelectorAll("#quiz .opts .opt")[(q.a + 1) % q.o.length].click(); document.querySelectorAll("#v-practice details").forEach(d => { d.open = true; }); }); },
  "laws, every law and its Details open": async p => { await p.evaluate(() => { location.hash = "#laws"; }); await W(600);
    for (const k of [0, 1]) { await p.evaluate(() => document.querySelectorAll("#v-laws details").forEach(d => { d.open = true; })); await W(500); } },   // twice: a law page is built when it opens
  "explainer: OAP 1 map, a part open": async p => { await p.evaluate(() => XPL.openExplainer("oap-map")); await W(1200);
    await p.evaluate(() => { const box = document.querySelector('#xplList [data-xid="oap-map"]'); if (!box) return;
      const l = box.querySelector(".omlist [data-l]");   // a phone shows the map as a list: a tile opens its part right under it
      if (l && l.offsetParent) { if (l.getAttribute("aria-expanded") !== "true") l.click(); return; }
      const b = box.querySelector(".omj"); if (b && b.getAttribute("aria-pressed") !== "true") b.click(); }); await W(500); },   // a second tap would close the part
  "panel: law Reg. 991 s. 14": async p => { await p.evaluate(() => { location.hash = "#course"; SOURCE.law("reg991", "14"); }); },
  "panel: Term": async p => { await p.evaluate(() => { location.hash = "#course"; SIDE.term("Deductible", ""); }); },
  "panel: OPCFs": async p => { await p.evaluate(() => { location.hash = "#course"; SIDE.opcf(); }); },
  "panel: Big picture": async p => { await p.evaluate(() => { location.hash = "#course"; SIDE.open(); document.querySelector('#side [data-stab="big"]').click(); }); },
  "panel: Source": async p => { await p.evaluate(() => { location.hash = "#course"; SIDE.open(); document.querySelector('#side [data-stab="src"]').click(); }); },
  "panel: Real docs": async p => { await p.evaluate(() => { location.hash = "#course"; SIDE.open(); document.querySelector('#side [data-stab="docs"]').click(); }); },
};
// every element in the view (or the panel) that draws a dotted line, marked with a key that survives a redraw; why: what makes it dead, if anything
async function list380(p, open, inPanel, again) {
  if (!again) { await p.evaluate(() => { if (window.SIDE) SIDE.close(); }); await open(p); await W(inPanel ? 900 : 700); }
  return p.evaluate(inPanel => {
    const root = inPanel ? document.querySelector("#side .sidebody") : document.querySelector(".view:not([hidden])"); if (!root) return [];
    const out = [], seen = new Set();
    root.querySelectorAll("*").forEach(e => { if (!inPanel && e.closest("#side")) return; const cs = getComputedStyle(e);
      const dotted = (cs.textDecorationLine.includes("underline") && cs.textDecorationStyle === "dotted") || (cs.borderBottomStyle === "dotted" && parseFloat(cs.borderBottomWidth) > 0);
      if (!dotted || (e.parentElement && e.parentElement.closest("abbr,.lwterm,[data-pw]")) || e.closest('[aria-hidden="true"]')) return;   // aria-hidden: a card's hidden face
      const r = e.getBoundingClientRect(); if (!r.width || !r.height || cs.visibility === "hidden" || cs.display === "none") return;
      const w = e.textContent.replace(/\s+/g, " ").trim(), pe = e.parentElement, ctl = e.closest("button:not(.opt):not(.lwterm),a[href],summary");
      const k = e.tagName + "." + e.className + "|" + w.toLowerCase() + "|" + (pe ? pe.tagName + "." + pe.className : "") + "|" + (ctl || {}).tagName; if (!w || seen.has(k)) return; seen.add(k);
      const key = "u" + [...k].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36); e.dataset.ul380 = key;
      const kind = e.matches("a.cite") ? "a.cite" : e.matches(".lwterm") ? ".lwterm" : e.matches("[data-pw]") ? "[data-pw]" : e.matches("abbr.ab.gl") ? "abbr.gl" : e.matches("abbr.ab.cv") ? "abbr.cv" : e.matches("abbr.ab") ? "abbr.ab" : "";
      const why = !kind ? "is not a word that opens anything" : kind.startsWith("abbr") && !(e.dataset.mean || e.title || "").trim() ? "has no meaning"   /* a title counts here: the next block forbids it */
        : kind.startsWith("abbr") && ctl ? `sits inside a ${ctl.tagName.toLowerCase()}, where a tap does that control's job`
        : kind === ".lwterm" && !e.dataset.tip ? "has no tip" : kind === "[data-pw]" && !e.dataset.pw ? "has no line" : "";
      out.push({ k: key, w, kind, why, cls: e.tagName.toLowerCase() + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).join(".") : "") }); });
    return out; }, inPanel);
}
// tap one word where it is on the screen (it is brought into view, its Details opened); "ok" if its meaning then shows on top
async function tap380(p, s, open, inPanel, it) {
  await list380(p, open, inPanel); await p.evaluate(() => new Promise(r => requestIdleCallback(() => r(), { timeout: 3000 }))); await list380(p, open, inPanel, true);
  await p.evaluate(() => { document.querySelectorAll(".abtip").forEach(t => { t.hidden = true; }); for (const id of ["lwpop", "pwpop"]) { const x = document.getElementById(id); if (x) x.hidden = true; } });
  const ok = await p.evaluate(([inPanel, k]) => { const root = inPanel ? document.querySelector("#side .sidebody") : document.querySelector(".view:not([hidden])");
    const e = root && root.querySelector(`[data-ul380="${k}"]`); if (!e) return false;
    let opened = 0; for (let d = e.parentElement && e.parentElement.closest("details"); d; d = d.parentElement && d.parentElement.closest("details")) if (!d.open) { d.open = true; opened++; }
    return opened + 1; }, [inPanel, it.k]);
  if (!ok) return "is gone after the view is drawn again";
  if (ok > 1) await W(400);   // its Details' own toggle handler first (on a phone, lesson 3's parts close the others and scroll the open one up)
  await p.evaluate(([inPanel, k]) => { const root = inPanel ? document.querySelector("#side .sidebody") : document.querySelector(".view:not([hidden])");
    const e = root && root.querySelector(`[data-ul380="${k}"]`); if (e) e.scrollIntoView({ block: "center", inline: "center", behavior: "instant" }); }, [inPanel, it.k]);
  await p.waitForFunction(([inPanel, k]) => { const root = inPanel ? document.querySelector("#side .sidebody") : document.querySelector(".view:not([hidden])");
    const e = root && root.querySelector(`[data-ul380="${k}"]`); if (!e) return true; const y = e.getBoundingClientRect().top, same = window.__ul380 === y; window.__ul380 = y; return same; }, [inPanel, it.k], { polling: 100, timeout: 3000 }).catch(() => {});
  if (!isPhone(s)) { const xy = await p.evaluate(([inPanel, k]) => { const root = inPanel ? document.querySelector("#side .sidebody") : document.querySelector(".view:not([hidden])");
      const e = root && root.querySelector(`[data-ul380="${k}"]`); if (!e) return null; const r = e.getClientRects()[0] || e.getBoundingClientRect(); return [r.left + Math.min(r.width / 2, 10), r.top + r.height / 2]; }, [inPanel, it.k]);
    if (xy) { await p.mouse.move(xy[0], xy[1], { steps: 2 }); await W(250); } }   // the pointer goes to the word first: a hover pop-up from the last one closes
  const pt = await p.evaluate(([inPanel, k]) => { const root = inPanel ? document.querySelector("#side .sidebody") : document.querySelector(".view:not([hidden])");
    const e = root.querySelector(`[data-ul380="${k}"]`); if (!e) return null; const r = e.getClientRects()[0] || e.getBoundingClientRect(), x = r.left + Math.min(r.width / 2, 10), y = r.top + r.height / 2;
    const top = document.elementFromPoint(x, y); return { x, y, on: !!top && (top === e || e.contains(top)), by: top ? top.tagName.toLowerCase() + (top.id ? "#" + top.id : "") + (typeof top.className === "string" && top.className ? "." + top.className.split(" ")[0] : "") : "", in: y > 0 && y < innerHeight && x > 0 && x < innerWidth }; }, [inPanel, it.k]);
  if (!pt) return "is gone after scrolling to it";
  if (!pt.in) return "can't be brought on screen";
  if (!pt.on) return "is covered by " + pt.by;
  if (isPhone(s)) await p.touchscreen.tap(pt.x, pt.y); else { await p.mouse.move(pt.x, pt.y); await p.mouse.click(pt.x, pt.y); }
  const shown = await p.waitForFunction(([w, kind]) => { const nz = t => String(t || "").toLowerCase().replace(/['’]s\b/g, "").replace(/[^a-z0-9]/g, "");
    const vis = el => { if (!el || el.hidden) return false; const cs = getComputedStyle(el); if (cs.display === "none" || cs.visibility === "hidden" || +cs.opacity === 0) return false; const r = el.getBoundingClientRect(); if (!r.width || !r.height) return false;
      const t = document.elementFromPoint(Math.min(innerWidth - 2, Math.max(1, r.left + r.width / 2)), Math.min(innerHeight - 2, Math.max(1, r.top + Math.min(r.height / 2, 10)))); return !!t && (el === t || el.contains(t)); };
    if ([...document.querySelectorAll(".abtip,#lwpop,#pwpop,.citepop")].filter(vis).some(t => t.textContent.trim().length > 3)) return true;
    const sd = document.getElementById("side"), head = document.getElementById("sideT"), body = document.querySelector("#side .sidebody");
    if (sd && !sd.hidden && head && nz(head.textContent).includes(nz(w).slice(0, 12)) && body.textContent.trim().length > w.length + 8) return true;
    return kind === "a.cite" && sd && !sd.hidden && !!document.querySelector('#side [data-stab="src"][aria-selected="true"]') && body.textContent.trim().length > 40; }, [it.w, it.kind], { polling: 100, timeout: 2000 }).then(() => true).catch(() => false);
  return shown ? "ok" : "opens nothing on top";
}

/* ---------- helpers and the shared checks ---------- */
// task 381: go() used to wait a fixed 1.2 s after the load event; it now waits until the page is settled (below), never longer than that 1.2 s
async function go(p, hash) { track(p); await p.goto(BASE + hash); await settle(p, 1200); }
// settled: no request the page made is still open, nothing in the document has changed for `quiet` ms and, when given, ready() is true in the page;
// at most `ms` (the fixed wait it replaces). Only for waits on loading and drawing: a wait for an animation or a timer to run its course,
// or for nothing to happen, stays a fixed one.
const OPEN = new WeakMap(), MARK = "__regressQuiet";
function track(p) { if (OPEN.has(p)) return; const s = new Set(); OPEN.set(p, s); p.on("request", r => s.add(r)); p.on("requestfinished", r => s.delete(r)); p.on("requestfailed", r => s.delete(r)); p.on("close", () => s.clear()); }
async function settle(p, ms, ready = null, quiet = 400) {
  const end = Date.now() + ms, net = OPEN.get(p) || new Set();
  const watch = () => p.evaluate(M => { if (!window[M]) { const w = window[M] = { t: performance.now() }; w.mo = new MutationObserver(() => { w.t = performance.now(); });
    w.mo.observe(document, { subtree: true, childList: true, attributes: true, characterData: true }); } }, MARK).catch(() => {});
  await watch();
  while (Date.now() < end) {
    const still = await p.evaluate(M => window[M] ? performance.now() - window[M].t : -1, MARK).catch(() => -1);
    if (still < 0) await watch();   // a navigation dropped the watcher: start again
    else if (still >= quiet && !net.size && (!ready || await p.evaluate(ready).catch(() => false))) break;
    await W(Math.min(50, Math.max(0, end - Date.now())));
  }
  await p.evaluate(M => { if (window[M]) { window[M].mo.disconnect(); delete window[M]; } }, MARK).catch(() => {});
}
// until fn(arg) is true in the page, at most `ms` (the fixed wait it replaces); for a state that, once reached, stays
async function until(p, ms, fn, arg) { await p.waitForFunction(fn, arg, { timeout: ms, polling: 50 }).catch(() => {}); }
async function tap(p, s, sel) { const l = p.locator(sel).first(); if (isPhone(s)) await l.tap(); else await l.click(); }
async function shared(p) {
  return p.evaluate(TALL => {
    const out = [];
    if (document.documentElement.scrollWidth > innerWidth + 1) out.push(`sideways scroll: page is ${document.documentElement.scrollWidth}px wide`);
    document.querySelectorAll(".fb > *, .qfig, .explain, .wnl, #mockUI .ex, #mockUI .qfig").forEach(e => {
      const h = e.getBoundingClientRect().height; if (h > TALL) out.push(`${e.className || e.tagName} inside an answer is ${Math.round(h)}px tall`); });
    return out;
  }, TALL);
}

/* ---------- the runner (task 381): checks with no browser first, then the features in shards, each shard in its own browser slot ---------- */
const ONLY = (process.env.REGRESS_ONLY || "").toLowerCase();   // optional: run only features whose name contains this
if (!process.env.REGRESS_NO_STATIC) {
  const st = await staticChecks();
  if (st.fails.length) { st.fails.forEach(m => console.log("FAIL  static: " + m)); console.log(`\nstatic checks: ${st.fails.length} problem(s); no browser was started.`); process.exit(1); }
  console.log(`static checks: ${st.scripts} script files and ${st.files} text files, all fine`);
}
const NAMES = Object.keys(FEATURES).filter(n => !ONLY || n.toLowerCase().includes(ONLY));
const TIMES = (() => { try { return JSON.parse(fs.readFileSync(new URL("./regress-times.json", import.meta.url), "utf8")); } catch (e) { return {}; } })();
const timed = NAMES.map(n => TIMES[n]).filter(x => x > 0).sort((a, b) => a - b), guess = timed.length ? timed[timed.length >> 1] : 10;   // a feature not timed yet counts as a middling one
const NSH = Math.max(1, Math.min(parseInt(process.env.REGRESS_SHARDS || "3", 10) || 3, NAMES.length));
// balance: longest feature first, each to the shard with the fewest seconds so far; a shard then runs its features in file order.
// A shard that is done while another still waits for a slot (or has more left) goes on with that one's features, from its end,
// in the slot it already holds; a shard still waiting when nothing is left takes no slot.
const SHARDS = Array.from({ length: NSH }, () => ({ list: [], sec: 0 }));
[...NAMES].sort((a, b) => (TIMES[b] || guess) - (TIMES[a] || guess)).forEach(n => { const sh = SHARDS.reduce((m, x) => x.sec < m.sec ? x : m); sh.list.push(n); sh.sec += TIMES[n] || guess; });
SHARDS.forEach(sh => { sh.list.sort((a, b) => NAMES.indexOf(a) - NAMES.indexOf(b)); sh.todo = sh.list.slice(); });
const secLeft = sh => sh.todo.reduce((t, n) => t + (TIMES[n] || guess), 0);
const nextFor = sh => sh.todo.length ? sh.todo.shift() : (SHARDS.filter(x => x.todo.length).sort((a, b) => secLeft(b) - secLeft(a))[0] || { todo: [] }).todo.pop();

const results = new Map(), took = {}, T0 = Date.now();   // results: "name|screen" -> its failures; took: name -> seconds on both screens
const launch = () => chromium.launch({ args: ["--mute-audio"] });
async function runShard(sh, k) {
  const slot = await takeSlot(() => SHARDS.some(x => x.todo.length));   // waits while no slot is free (or memory is short)
  if (SLOTS.length && !slot) return console.log(`shard ${k + 1} of ${NSH}: its features were run by the other shards`);
  console.log(`shard ${k + 1} of ${NSH}: ${sh.todo.length} of its ${sh.list.length} features left, about ${Math.round(secLeft(sh))} s${slot ? `, browser slot ${slot}` : ""}`);
  let browser = null;
  try {
    for (let name; (name = nextFor(sh)); ) {
      const fn = FEATURES[name], t0 = Date.now();
      for (const s of Object.keys(SCREENS)) {
        const errs = [], fails = [];
        try {
          if (!browser || !browser.isConnected()) browser = await launch();   // once per shard; again only if it crashed
          const ctx = await browser.newContext({ ...SCREENS[s], serviceWorkers: "block", timezoneId: "America/Toronto" });
          // the recorded read-aloud voice is off in every test except its own block, so no test depends on the audio server
          await ctx.addInitScript(() => { try { if (window.name !== "tts-default" && !localStorage.getItem("ribo-tts-base")) localStorage.setItem("ribo-tts-base", "off"); } catch (e) {} });
          const p = await ctx.newPage();
          p.on("pageerror", e => errs.push(e.message));
          const bad = m => fails.push(m);
          try { await fn(p, s, bad); fails.push(...await shared(p)); } catch (e) { fails.push("crashed: " + String(e.message || e).split("\n")[0]); }
          await ctx.close().catch(() => {});
        } catch (e) { fails.push("crashed: " + String(e.message || e).split("\n")[0]); }
        errs.forEach(e => fails.push("page error: " + e));
        results.set(name + "|" + s, fails);
        console.log(`${fails.length ? "FAIL" : "pass"}  ${name} · ${s}${fails.length ? "\n      - " + fails.join("\n      - ") : ""}`);
      }
      took[name] = (Date.now() - t0) / 1000;
    }
  } finally { if (browser) await browser.close().catch(() => {}); if (slot) unlock(slot); }
}
await Promise.all(SHARDS.filter(sh => sh.list.length).map(runShard));

const order = NAMES.flatMap(n => Object.keys(SCREENS).map(s => [n, s, results.get(n + "|" + s) || ["crashed: never ran"]]));
const failed = order.filter(r => r[2].length);
console.log("\nslowest features (seconds, both screens):");
Object.entries(took).sort((a, b) => b[1] - a[1]).slice(0, 10).forEach(([n, t]) => console.log(`${t.toFixed(1).padStart(7)}  ${n}`));
if (process.env.REGRESS_TIMES_OUT) fs.writeFileSync(process.env.REGRESS_TIMES_OUT, JSON.stringify(Object.fromEntries(Object.keys(FEATURES).filter(n => took[n] || TIMES[n]).map(n => [n, +(took[n] || TIMES[n]).toFixed(1)])), null, 1) + "\n");
if (failed.length) { console.log("\nfailed:"); failed.forEach(([n, s, m]) => console.log(`FAIL  ${n} · ${s}\n      - ${m.join("\n      - ")}`)); }
console.log(`\n${((Date.now() - T0) / 60000).toFixed(1)} min, ${SHARDS.filter(sh => sh.list.length).length} shard(s)`);
console.log(`${order.length - failed.length} of ${order.length} passed${failed.length ? `, ${failed.length} failed` : ""}.`);
process.exit(failed.length ? 1 : 0);
