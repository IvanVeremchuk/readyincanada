// Lists the study items of one mapping area, with the ids the Source pane uses.
// Usage (repo root):  node tools/src-items.mjs <area>        e.g. practice-auto, lesson3, cards, mock-exam2
//                     node tools/src-items.mjs --all-ids    (used by check-src.mjs)
// Output: one JSON object per line: {"id","what","hint"}. "hint" is a section the item already cites, if any.
import fs from "fs"; import vm from "vm"; import path from "path"; import { fileURLToPath } from "url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "ribo");
const read = f => fs.readFileSync(path.join(root, f), "utf8");
const QKEPT = JSON.parse((read("index.html").match(/const QKEPT=(\{[^}]*\});/) || [, "{}"])[1]);   // reworded questions keep their old id
const qid = t => { let h = 5381; for (let k = 0; k < t.length; k++) h = ((h << 5) + h + t.charCodeAt(k)) >>> 0; h = h.toString(36); return QKEPT[h] || h; };
const slug = t => t.toLowerCase().replace(/<[^>]+>/g, "").replace(/&[a-z]+;/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
const strip = t => t.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

const ctx = { window: {}, document: { querySelector: () => null } }; vm.createContext(ctx);
vm.runInContext(read("questions.js") + ";window.Q=Q", ctx);
for (const f of fs.readdirSync(path.join(root, "laws")).filter(f => f.endsWith("-play.js"))) vm.runInContext(read("laws/" + f), ctx);
for (const f of fs.readdirSync(path.join(root, "mock")).filter(f => /^exam\d+\.js$/.test(f))) vm.runInContext(read("mock/" + f), ctx);
const html = read("index.html");
const hintOf = q => q.sec ? (q.law ? q.law + " " : "") + q.sec : ((q.e || "").match(/\((?:OAP 1|OAP)[^)]*\)/) || [""])[0];

const areas = {};
const add = (a, id, what, hint) => (areas[a] = areas[a] || []).push({ id, what: strip(what).slice(0, 110), hint: hint || "" });

// lessons: every h4.figt inside "<n>. …" lesson
const les = [...html.matchAll(/<details class="lesson"[^>]*><summary><h3>(\d)\. /g)].map(m => [m.index, m[1]]);
les.forEach(([a, n], i) => { const seg = html.slice(a, i + 1 < les.length ? les[i + 1][0] : html.indexOf("</section>", a));
  for (const m of seg.matchAll(/<h4 class="figt[^"]*"[^>]*>(.*?)<\/h4>/g)) add("lesson" + n, `lesson:${n}:${slug(m[1])}`, m[1]); });
// explainers
const ex = read("explainers.js");
for (const m of ex.matchAll(/^\{id:"([a-z0-9-]+)",[^\n]*?(?:title:"([^"]+)")?/gm)) { const t = (ex.slice(m.index, m.index + 600).match(/title:"([^"]+)"/) || [, m[1]])[1]; add("explainers", "x:" + m[1], t); }
// OAP reader cards in the Laws tab (laws/oap.js, laws/oap2.js): the card's own section number is its hint
for (const f of ["laws/oap.js", "laws/oap2.js"]) for (const m of read(f).matchAll(/\{num:"([0-9.]+)",title:"([^"]+)"/g)) add("laws-oap", "law:oap:" + m[1], m[1] + " " + m[2], "OAP 1 " + m[1]);
// flashcards (DECKS in index.html)
const d0 = html.indexOf("const DECKS");
if (d0 > 0) { const d = html.slice(d0, html.indexOf("\n};", d0));
  for (const m of d.matchAll(/(\w+):\{n:"([^"]+)",c:\[(.*?)\]\]\}/gs)) for (const c of m[3].matchAll(/\["((?:[^"\\]|\\.)*)","((?:[^"\\]|\\.)*)"/g)) add("cards", `card:${m[1]}:${slug(c[1])}`, c[1] + " → " + c[2]); }
// practice
const Q = ctx.window.Q.concat(ctx.window.LAWQ || []);
for (const q of Q) { const area = q.law ? "practice-" + q.law : q.d === "auto" ? "practice-auto" : q.d === "gen" ? "practice-general" : null;
  if (area) add(area, "q:" + qid(q.q), q.q, hintOf(q)); }
// mock exams (auto and general questions only: the hosted documents cover those)
for (const [k, x] of Object.entries(ctx.window.RIBO_MOCKS || {})) for (const q of x.q || []) if (q.d === "auto" || q.d === "gen") add("mock-" + k, "q:" + qid(q.q), q.q, hintOf(q));

const arg = process.argv[2];
if (arg === "--all-ids") { console.log(JSON.stringify([...new Set(Object.values(areas).flat().map(x => x.id))])); }
else if (!arg || !areas[arg]) { console.log("Areas:"); for (const [a, l] of Object.entries(areas)) console.log(`  ${a.padEnd(22)} ${l.length} items`); }
else for (const x of areas[arg]) console.log(JSON.stringify(x));
