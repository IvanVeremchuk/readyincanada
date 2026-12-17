// Builds ribo/bookdeck.js, the "Where is it in the book?" Cards deck, from the checked cite summaries
// in ribo/src/cites-oap.json, cites-rib.json and cites-reg991.json. No new rules: the front is the cite's
// summary word for word, the back is its section and heading.
//   node tools/build-bookdeck.mjs          write ribo/bookdeck.js, then check it
//   node tools/build-bookdeck.mjs --check  only check: every card's section and text against its cite entry
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import vm from "vm";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "ribo");
const SRC = [["oap", "cites-oap.json", "OAP 1"], ["rib", "cites-rib.json", "RIB Act"], ["reg991", "cites-reg991.json", "Reg. 991"]];
const cites = SRC.flatMap(([law, f]) => JSON.parse(fs.readFileSync(path.join(root, "src", f), "utf8")).map(c => ({ ...c, law })));
const label = law => SRC.find(s => s[0] === law)[2];
const secText = c => /^Section /.test(c.sec) ? c.sec : "s. " + c.sec;
// the OAP 1 reader on the Laws tab: try the exact card, then its parents (same rule as the OAP 1 map's reader links)
const atFor = c => {
  if (c.at) return c.at;
  const m = String(c.sec).match(/(\d+(?:\.\d+)*)/); if (!m) return "";
  const p = m[1].split(".");
  return p.map((x, i) => "lw-oap-" + p.slice(0, p.length - i).join("-")).join("|");
};
const back = c => `${label(c.law)}, ${secText(c)}: ${c.title}`;
// exam tags from the OAP 1 reader (laws/oap.js, oap2.js: exam "high" = Exam favourite, "med" = Often on the exam):
// a card takes the tag of its own reader section, or of the nearest parent the reader has (same chain as its link)
const rctx = { window: {} }; rctx.window = rctx; vm.createContext(rctx);
for (const f of ["oap.js", "oap2.js"]) vm.runInContext(fs.readFileSync(path.join(root, "laws", f), "utf8"), rctx);
const readerTag = new Map(); (function walk(x) { if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === "object") { if (x.num) readerTag.set(x.num, x.exam || ""); Object.values(x).forEach(walk); } })(rctx.OAPR);
const tagFor = (law, at) => { if (law !== "oap") return ""; const hit = String(at).split("|").map(a => a.replace(/^lw-oap-/, "").replace(/-/g, ".")).find(n => readerTag.has(n)); return hit ? readerTag.get(hit) : ""; };
// a summary that names its own section (e.g. "(6.7.1 to 6.7.3)" on 6.7) would give the answer away: those stay out of the deck
const base = c => (String(c.sec).match(/^(?:Section )?(\d+(?:\.\d+)*)/) || [, String(c.sec)])[1];
const leaks = c => c.law === "oap"
  ? new RegExp("(?<![\\d.])" + base(c).replace(/\./g, "\\.") + "(?:\\.\\d+)*(?!\\d)").test(c.summary)
  : new RegExp("\\bs(?:ection|s)?\\.?\\s*" + base(c).split(" ")[0] + "\\b").test(c.summary);

const out = path.join(root, "bookdeck.js");
if (!process.argv.includes("--check")) {
  const cards = cites.filter(c => !leaks(c)).map(c => [c.summary, back(c), c.law, atFor(c), tagFor(c.law, atFor(c))]);
  fs.writeFileSync(out, `/* "Where is it in the book?" Cards deck: front = a cite summary, back = its section and heading,
   then law, link into the book, and the OAP 1 reader's exam tag ("high", "med" or "").
   Built by tools/build-bookdeck.mjs from src/cites-oap.json, cites-rib.json, cites-reg991.json. Do not edit by hand. */
window.BOOKCARDS=[
${cards.map(c => JSON.stringify(c)).join(",\n")}
];
`);
  console.log(`wrote ${path.relative(process.cwd(), out)}: ${cards.length} cards`);
}

// check: every card must match exactly one cite entry (same law and section), word for word
const ctx = {}; ctx.window = ctx;
new Function("window", fs.readFileSync(out, "utf8"))(ctx);
let ok = 0, bad = 0;
const seen = new Set();
for (const [front, b, law, at, tag] of ctx.BOOKCARDS) {
  const m = b.match(/^(.+?), (?:s\. )?((?:Section )?[^:]+): (.+)$/);
  const sec = m && m[2], hits = m ? cites.filter(c => c.law === law && c.sec === sec) : [];
  const why = !m ? "back is not 'Law, s. x: heading'" : hits.length !== 1 ? `${hits.length} cite entries for ${law} ${sec}`
    : hits[0].summary !== front ? "front differs from the cite summary" : back(hits[0]) !== b ? "back differs from the cite section/heading"
    : tag !== tagFor(law, at) ? `exam tag '${tag}' is not the reader's '${tagFor(law, at)}'`
    : seen.has(law + "|" + sec) ? "duplicate card" : !at ? "no link to the book" : leaks(hits[0]) ? "the front names its own section" : "";
  seen.add(law + "|" + sec);
  if (why) { console.log(`BAD ${law} ${sec || "?"}: ${why}`); bad++; } else ok++;
}
const missing = cites.filter(c => !seen.has(c.law + "|" + c.sec)), unexplained = missing.filter(c => !leaks(c));
console.log(`${ok} ok, ${bad} problem(s); ${missing.length} cite entries left out because their summary names their own section${unexplained.length ? `, ${unexplained.length} left out for no reason` : ""}.`);
// how the reader's tags join the deck: every tagged reader section should reach a card through its link
const cardSecs = new Set(ctx.BOOKCARDS.filter(c => c[2] === "oap").map(c => c[3].split("|")[0].replace(/^lw-oap-/, "").replace(/-/g, ".")));
const tagged = [...readerTag].filter(([, t]) => t), noCard = tagged.filter(([n]) => !cardSecs.has(n));
const byTag = t => ctx.BOOKCARDS.filter(c => c[4] === t).length;
console.log(`exam tags: ${byTag("high")} cards 'high', ${byTag("med")} 'med'; ${tagged.length} tagged reader sections, ${noCard.length} with no card of their own (${noCard.map(([n, t]) => n + ":" + t).join(" ")}).`);
if (unexplained.length) process.exit(1);
process.exit(bad ? 1 : 0);
