// Read-aloud clips: lists every line the site can read aloud, taken from the real page, and says how many have a recorded clip.
// The list is also the recording job: the recorder (outside this repo) records the lines that have no clip yet.
//
//   PLAYWRIGHT_DIR=<folder whose node_modules has playwright> node tools/tts-coverage.mjs [site base URL] [--out steps.json] [--manifest index.json]
//   site base URL defaults to http://127.0.0.1:8791/ribo/
//   --manifest: a file path or URL of the clips' index.json; without it only the list is written
//   --missing=<file>: with --manifest, also write the texts that have no clip (each once) to this file
//   REGRESS_LOCK=<folder path>: optional; taken with mkdir before the browser starts and removed at the end (one browser job at a time)
//
// Headless and muted. Nothing is recorded or changed. Pictures are left out (they have no recorded descriptions yet).
import fs from "fs";
import { createRequire } from "module";

const args = process.argv.slice(2), opt = n => { const i = args.indexOf(n); return i < 0 ? "" : args.splice(i, 2)[1]; };
const OUT = opt("--out"), MAN = opt("--manifest");
const BASE = (args[0] || "http://127.0.0.1:8791/ribo/").replace(/\/?$/, "/");
const req = createRequire(process.env.PLAYWRIGHT_DIR ? process.env.PLAYWRIGHT_DIR.replace(/\/?$/, "/") : import.meta.url);
const { chromium } = req("playwright");
const LOCK = process.env.REGRESS_LOCK, W = ms => new Promise(r => setTimeout(r, ms));
if (LOCK) { while (true) { try { fs.mkdirSync(LOCK); break; } catch (e) { await W(5000); } } }
const unlock = () => { if (LOCK) try { fs.rmdirSync(LOCK); } catch (e) {} };
process.on("exit", unlock); process.on("SIGINT", () => process.exit(130)); process.on("SIGTERM", () => process.exit(143));

const browser = await chromium.launch({ args: ["--mute-audio"] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block", timezoneId: "America/Toronto" });
await ctx.addInitScript(() => { try { speechSynthesis.speak = () => {}; speechSynthesis.cancel = () => {}; } catch (e) {} });
const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(e.message));
const steps = [];   // {src, k:[texts a clip is found by], t: words to say}
const add = (src, list) => list.forEach(s => { if (s && s.k && s.k.length && s.k.every(Boolean)) steps.push({ src, k: s.k, t: s.t || s.k.join(" ") }); });
const PICS = /^(div\.(diagram|split)|figure)\b|^svg/;   // pictures: no recorded descriptions for now

// 0. Today: as a new reader sees it, and with an exam date set (the last-days list). Lines that change with the date or with progress
//    get a new clip name when they change; on Today the player then reads only the recorded lines.
await p.goto(BASE + "#plan"); await W(1500);
add("today", (await p.evaluate(() => riboVoice.dump(document.querySelector("#v-plan")))).filter(s => !PICS.test(s.e)));
for (const days of [3, 2, 1]) {
  await p.evaluate(n => { const d = new Date(Date.now() + n * 864e5), z = x => String(x).padStart(2, "0"), v = `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
    store.set("ribo-examdate", v); const i = document.querySelector("#examDate"); if (i) i.value = v; if (typeof renderToday === "function") renderToday(); }, days);
  await W(500);
  add("today-" + days + "-days-left", (await p.evaluate(() => riboVoice.dump(document.querySelector("#v-plan")))).filter(s => !PICS.test(s.e)));
}
await p.evaluate(() => { localStorage.removeItem("ribo-examdate"); });
await p.goto(BASE + "#course"); await W(1500);
// 1. Course: every lesson open, one list per lesson
const lessons = await p.evaluate(async () => {
  const out = [];
  for (const d of document.querySelectorAll("#v-course details.lesson")) { d.open = true; }
  await new Promise(r => setTimeout(r, 800));
  const all = riboVoice.dump(document.querySelector("#v-course"));
  const where = [...document.querySelectorAll("#v-course details.lesson")];
  // which lesson a step sits in is not in the dump, so dump each lesson body as well
  where.forEach((d, i) => { const m = d.querySelector("summary").textContent.match(/^\s*(\d+)\./); out.push({ src: "lesson-" + (m ? m[1] : "x" + i), list: riboVoice.dump(d) }); });
  const inLesson = new Set(out.flatMap(o => o.list.map(s => s.k.join("|"))));
  out.push({ src: "course-top", list: all.filter(s => !inLesson.has(s.k.join("|"))) });
  return out; });
lessons.forEach(l => add(l.src, l.list.filter(s => !PICS.test(s.e))));

// 2. Map tab: big picture, topic map, and each topic's pop-up
await p.goto(BASE + "#map"); await W(1500);
await p.evaluate(() => document.querySelectorAll("#v-map details").forEach(d => { d.open = true; })); await W(300);   // the topics and picture groups are folded (task 489)
add("map", (await p.evaluate(() => riboVoice.dump(document.querySelector("#v-map")))).filter(s => !PICS.test(s.e)));
add("topic-details", await p.evaluate(async () => { const out = [];
  for (const tc of document.querySelectorAll("#topicsMap .tchip")) { tc.click(); await new Promise(r => setTimeout(r, 25));
    const d = tc.nextElementSibling; if (d && d.matches(".tdet")) { const s = riboVoice.tdet(d, tc); out.push({ k: [s.kt()] }); } tc.click(); await new Promise(r => setTimeout(r, 10)); }
  return out; }));

// 2b. Practice tab: the lines around the question (captions, headings, the folded step-by-step list); the question itself is covered below
await p.goto(BASE + "#practice"); await W(1500);
add("practice-tab", (await p.evaluate(() => riboVoice.dump(document.querySelector("#v-practice")))).filter(s => !PICS.test(s.e)));

// 2c. Practice, after an answer: what is shown under the explanation (the "how to think" steps, the "Answer:" line, the form cards); the verdict and the explanation are covered below
add("practice-under", (await p.evaluate(async () => { const out = [], W = ms => new Promise(r => setTimeout(r, ms));
  for (const q of Q) { try { deck = [q]; i = 0; render(); const b = document.querySelector(`#quiz .opts .opt[data-oi="${q.a}"]`); if (!b) continue; b.click(); await W(30);
    out.push(...riboVoice.dump(document.querySelector("#quiz")).filter(s => !/\.(qtext|opt|explain)\b/.test("." + s.e.split(".").slice(1).join(".")))); } catch (e) {} }
  return out; })).filter(s => !PICS.test(s.e)));

// 2e. Mock exams: the list of mocks and each mock's "Before you start" card. The weak-topics mock is left out (its card is built from the reader's own answers),
// and so are the lines that change with a score or a saved run. Mock questions themselves are not listed: they are read from the screen and have no recordings.
add("mock-screens", await p.evaluate(async () => { const out = [], W = ms => new Promise(r => setTimeout(r, ms)), v = document.querySelector("#v-practice");
  setMode("mock"); await W(200); out.push(...riboVoice.dump(v));
  for (const k of [undefined, ...Object.keys(SETS).filter(k => k !== "weak")]) { mockReady(k); await W(80); out.push(...riboVoice.dump(v)); }
  setMode("practice"); return out; }));

// 2f. The Exam day card and "Your last 3 days" (pop-up cards; the last-3-days plan is listed as it shows on the day this runs)
for (const [src, hash] of [["exam-day", "#examday"], ["last-3-days", "#finalplan"]]) {
  await p.goto(BASE + hash); await W(1200);
  add(src, await p.evaluate(() => { const d = document.querySelector("dialog.xday[open]"); const out = d ? riboVoice.dump(d) : []; if (d) d.close(); return out; })); }

// 2g. Cards: every card's front and back, as the read button reads them
await p.goto(BASE + "#cards"); await W(1200);
add("cards", await p.evaluate(async () => { const out = [], W = ms => new Promise(r => setTimeout(r, ms)), face = () => { const d = riboVoice.dump(document.querySelector("#v-cards")); return d[d.length - 1]; };
  for (const k of Object.keys(DECKS)) { deckKey = k; for (const c of DECKS[k].c) { queue = [c]; nextCard(); await W(5); out.push(face()); document.querySelector("#fcard").click(); await W(5); out.push(face()); } }
  return out; }));

// 3. Data-built lines: explainer captions, the OAP 1 map's parts, practice and law-practice questions
const sp = "window.riboTTS.speakable";
add("explainers", await p.evaluate(sp => { const f = eval(sp); return EXPLAINERS.flatMap(x => (x.steps || []).map(s => ({ k: [f(s.say)] }))); }, sp));
add("oap-map", await p.evaluate(sp => { const f = eval(sp), x = EXPLAINERS.find(x => x.id === "oap-map"); if (!x) return [];
  return x.tool.parts.flatMap(q => [{ k: [f(`${q.t}, ${q.s || ""}. ${q.one || ""}.`.replace(", .", "."))] }, ...(q.keys || []).map(k => ({ k: [f(k)] })), ...q.lines.map(a => ({ k: [f(a[0])] })), ...(q.ex || []).map(a => ({ k: [f(a[0])] }))]); }, sp));
add("practice", await p.evaluate(sp => { const f = eval(sp), qs = [...Q, ...(window.LAWQ || [])];
  return [...["Option A", "Option B", "Option C", "Option D", "Correct.", "Not quite. The correct answer is:", "The answer is:"].map(t => ({ k: [t] })),
    ...qs.flatMap(q => [{ k: [f(q.q)] }, ...q.o.map(o => ({ k: [f(o)] })), { k: [f(q.e || "")] }])]; }, sp));

// 4. The night-before sheet (its read button exists only where an audio address is set)
await ctx.addInitScript(() => { try { localStorage.setItem("ribo-tts-base", "/tts/"); } catch (e) {} });
const nb = await ctx.newPage(); await nb.goto(BASE + "night-before.html"); await W(800);
add("night-before", await nb.evaluate(() => window.nbRead ? nbRead.rows().map(el => ({ k: [nbRead.text(el)] })) : []));
await browser.close();

if (OUT) fs.writeFileSync(OUT, JSON.stringify(steps));
const by = {}; steps.forEach(s => { (by[s.src] = by[s.src] || []).push(s); });
let man = null;
if (MAN) man = /^https?:/.test(MAN) ? await (await fetch(MAN)).json() : JSON.parse(fs.readFileSync(MAN, "utf8"));
// the same key and loose form as ribo/tts.js
const enc = new TextEncoder(), key = t => { const u = enc.encode(String(t)); let h = 0x811c9dc5, g = 0x811c9dc5; for (let i = 0; i < u.length; i++) h = Math.imul(h ^ u[i], 0x01000193) >>> 0;
  for (let i = u.length - 1; i >= 0; i--) g = Math.imul(g ^ u[i], 0x01000193) >>> 0; return h.toString(16).padStart(8, "0") + g.toString(16).padStart(8, "0"); };
const loose = t => String(t).toLowerCase().replace(/[^a-z0-9$%]+/g, "");
const has = t => !!man && (!!man.clips[key(t)] || !!(man.loose && man.clips[man.loose[key(loose(t))]]));
let T = 0, H = 0, missChars = 0; const missing = new Map();   // every text with no clip, once
console.log("lines the site can read aloud" + (man ? ", and how many have a recorded clip" : "") + ":");
for (const [src, list] of Object.entries(by)) { const hit = man ? list.filter(s => s.k.every(has)).length : 0; T += list.length; H += hit;
  let own = 0, ownChars = 0;
  if (man) list.forEach(s => s.k.forEach(k => { if (!has(k) && !missing.has(k)) { missing.set(k, src); own++; ownChars += k.length; missChars += k.length; } }));
  console.log(`  ${src.padEnd(16)} ${String(list.length).padStart(5)}` + (man ? `  with a clip: ${String(hit).padStart(5)}  (${Math.round(100 * hit / Math.max(1, list.length))}%)` + (own ? `; to record: ${own} clips, ${ownChars.toLocaleString("en-CA")} characters` : "") : "")); }
console.log(`  ${"TOTAL".padEnd(16)} ${String(T).padStart(5)}` + (man ? `  with a clip: ${String(H).padStart(5)}  (${Math.round(100 * H / Math.max(1, T))}%); characters with no clip: ${missChars.toLocaleString("en-CA")}` : ""));
const MISS = (process.argv.find(a => a.startsWith("--missing=")) || "").slice(10);   // optional: write the texts with no clip to a file
if (MISS) fs.writeFileSync(MISS, JSON.stringify([...missing].map(([t, src]) => ({ src, t })), null, 1));
if (errs.length) { console.log("page errors:\n  " + [...new Set(errs)].join("\n  ")); process.exit(1); }
