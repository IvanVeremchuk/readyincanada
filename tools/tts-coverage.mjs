// Read-aloud clips: one list of every text the site can read aloud, taken from the real page, with a mark for the ones that have a recorded clip:
// tools/tts-texts.json (what each part of it is: tools/tts-list.mjs). The recorder (outside this repo) records the ones that have none.
//
//   New clips are online (no browser needed): node tools/tts-coverage.mjs --refresh
//     takes the live clip list again, saves its names in tools/tts-clips.json and marks the texts anew. --refresh=<file or URL>: another list.
//   Before a push, when a readable text is new or changed (tools/regress-static.mjs says so, with no browser and no internet):
//     PLAYWRIGHT_DIR=<folder whose node_modules has playwright> node tools/tts-coverage.mjs [site base URL]      (default http://127.0.0.1:8791/ribo/)
//     reads the whole site again and writes the list. New texts with no clip are printed and nothing is written, until --accept says they may stay without one for now.
//   --spoken=<file>: a JSON object {text: characters as spoken}, from the recorder; a recording is paid by these, not by the characters on the site
//   --out <file>: also write every step with its place, the recorder's job list
//   REGRESS_LOCK=<folder path>: optional; taken with mkdir before the browser starts and removed at the end (one browser job at a time)
//
// Headless and muted. Nothing is recorded. Pictures are left out (they have no recorded descriptions yet).
import fs from "fs";
import { createRequire } from "module";
import { files, pack, hasIn, writeClips, writeTexts, table, bank, unlisted, key } from "./tts-list.mjs";

const args = process.argv.slice(2), opt = n => { const i = args.indexOf(n); return i < 0 ? "" : args.splice(i, 2)[1]; };
const flag = n => { const i = args.findIndex(a => a === n || a.startsWith(n + "=")); return i < 0 ? null : args.splice(i, 1)[0].slice(n.length + 1); };
const OUT = opt("--out"), REFRESH = flag("--refresh"), SPOKEN = flag("--spoken"), ACCEPT = flag("--accept") != null, F = files(), today = new Date().toLocaleDateString("en-CA");
const bySpoken = SPOKEN ? JSON.parse(fs.readFileSync(SPOKEN, "utf8")) : {};
const old = fs.existsSync(F.texts) ? JSON.parse(fs.readFileSync(F.texts, "utf8")) : { texts: [], notRead: [] };
if (REFRESH != null) { const src = REFRESH || "https://audio.readyincanada.com/tts/index.json", man = /^https?:/.test(src) ? await (await fetch(src)).json() : JSON.parse(fs.readFileSync(src, "utf8"));
  const saved = { saved: today, ...pack(man) }; if (!saved.clips.length) throw new Error("the clip list is empty"); const has = hasIn(saved); writeClips(F.clips, saved);
  const was = old.texts.filter(x => !x[1]).length; old.texts.forEach(x => { x[1] = has(x[0]) ? 1 : 0; if (bySpoken[x[0]] != null) x[3] = bySpoken[x[0]]; });
  writeTexts(F.texts, old); console.log(`${saved.clips.length} clips saved. Texts with no clip: ${was} before, ${old.texts.filter(x => !x[1]).length} now.\n` + table(old.texts)); process.exit(0); }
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
ctx.setDefaultNavigationTimeout(120000);   // a busy machine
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
await p.evaluate(() => { localStorage.removeItem("ribo-examdate"); const i = document.querySelector("#examDate"); if (i) i.value = ""; });
// the day's plan: every topic's own lines, and "Your mistakes" (the topic is set as a tap on "All topics" sets it)
add("today-plan", await p.evaluate(() => { const out = []; for (const u of DAYPLAN.UNITS) { dayEntry().p = { u: u.id, m: [1, 2] }; renderToday(); out.push(...riboVoice.dump(document.querySelector("#today"))); }
  delete dayEntry().p; store.set("ribo-log", log); renderToday(); return out; }));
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

// 3b. The mock questions: read from the screen in a mock, and as a Practice question once one is missed (My mistakes, the day's plan)
bank().filter(([src]) => src !== "practice").forEach(([src, t]) => steps.push({ src, k: [t], t }));
// 3c. A mock's result: an opened question, as the read button reads it
await p.goto(BASE + "#practice"); await W(800);
add("mock-result", (await p.evaluate(async () => { const out = [], box = document.createElement("div"); document.querySelector("#v-practice").append(box);
  for (const q of allQs()) { const el = missEl(q, (q.a + 1) % q.o.length, false, null); el.open = true; box.replaceChildren(el); out.push(...riboVoice.dump(box)); }
  box.remove(); return out; })).filter(s => !PICS.test(s.e)));

// 4. The night-before sheet (its read button exists only where an audio address is set)
await ctx.addInitScript(() => { try { localStorage.setItem("ribo-tts-base", "/tts/"); } catch (e) {} });
const nb = await ctx.newPage(); await nb.goto(BASE + "night-before.html"); await W(800);
add("night-before", await nb.evaluate(() => window.nbRead ? nbRead.rows().map(el => ({ k: [nbRead.text(el)] })) : []));
await browser.close();

if (OUT) fs.writeFileSync(OUT, JSON.stringify(steps));
if (errs.length) { console.log("page errors:\n  " + [...new Set(errs)].join("\n  ")); process.exit(1); }
const has = hasIn(JSON.parse(fs.readFileSync(F.clips, "utf8"))), where = new Map(), wasSpoken = new Map(old.texts.map(x => [x[0], x[3]]));
steps.forEach(s => s.k.forEach(t => { if (!where.has(t)) where.set(t, new Set()); where.get(t).add(s.src); }));
const texts = [...where].map(([t, w]) => [t, has(t) ? 1 : 0, [...w].join(" "), bySpoken[t] ?? wasSpoken.get(t) ?? null]);
const known = new Set(old.texts.map(x => x[0])), fresh = texts.filter(x => !x[1] && !known.has(x[0]));
console.log(table(texts));
if (fresh.length) console.log(`${fresh.length} new text(s) with no clip:\n` + fresh.slice(0, 40).map(x => `  ${x[2].split(" ")[0]}: ${x[0].slice(0, 140)}`).join("\n") + (fresh.length > 40 ? "\n  …" : ""));
if (fresh.length && !ACCEPT) { console.log("Nothing was written. Record them first, or run this again with --accept: then they are on the list of known ones."); process.exit(1); }
writeTexts(F.texts, { made: today, texts, notRead: [...new Set(unlisted(undefined, texts).map(x => key(x[1])))].sort() });
console.log(`written: tools/tts-texts.json (${texts.length} texts)`);
