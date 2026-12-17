// Checks the Source-pane mappings in ribo/src/map-*.json.
// Usage (repo root):  node tools/check-src.mjs                 check every map file
//                     node tools/check-src.mjs map-lesson3.json check one file
// For each entry: the item id exists on the site, the doc is known, the quote is found in the PDF
// (spaces and line breaks ignored), and the section number is printed on that page or up to 3 pages before.
// Entries for a document whose PDF isn't in the repo yet are counted as "waiting", not as errors.
// Exit code 1 if anything is wrong.
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url"; import { execFileSync } from "child_process";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "..", "ribo"), src = path.join(root, "src");
const DOCS = JSON.parse(fs.readFileSync(path.join(src, "docs.json"), "utf8"));
const files = process.argv[2] ? [process.argv[2]] : JSON.parse(fs.readFileSync(path.join(src, "index.json"), "utf8")).files;
const ids = new Set(JSON.parse(execFileSync("node", [path.join(here, "src-items.mjs"), "--all-ids"], { encoding: "utf8" })));
const squash = s => s.normalize("NFKC").replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/[–—‑]/g, "-").replace(/\s+/g, "").toLowerCase();
let pdfjs = null; const pages = {};
async function text(id) {
  if (pages[id]) return pages[id];
  if (!pdfjs) { pdfjs = await import(path.join(here, "vendor/pdfjs-legacy/pdf.min.mjs")); pdfjs.GlobalWorkerOptions.workerSrc = path.join(here, "vendor/pdfjs-legacy/pdf.worker.min.mjs"); }
  const data = new Uint8Array(fs.readFileSync(path.join(root, DOCS[id].file)));
  const d = await pdfjs.getDocument({ data, isEvalSupported: false, useSystemFonts: false }).promise;
  const out = [];
  for (let n = 1; n <= d.numPages; n++) out.push(squash((await (await d.getPage(n)).getTextContent()).items.map(i => i.str).join("")));
  return pages[id] = out;
}
let bad = 0, ok = 0, wait = 0; const seen = new Set();
for (const f of files) {
  let list; try { list = JSON.parse(fs.readFileSync(path.join(src, f), "utf8")); } catch (e) { console.log(`BAD JSON  ${f}: ${e.message}`); bad++; continue; }
  if (!Array.isArray(list)) { console.log(`BAD  ${f}: must be a JSON array`); bad++; continue; }
  for (const [k, m] of list.entries()) {
    const where = `${f} #${k + 1} ${m.id || "(no id)"}`;
    const cite = DOCS[m.doc] && DOCS[m.doc].citeOnly;   // e.g. the By-laws: section cite only, never a quote
    const miss = ["id", "doc", "sec", ...(cite ? [] : ["quote"])].filter(x => !m[x] || typeof m[x] !== "string");
    if (cite && m.quote) { console.log(`BAD  ${where}: ${m.doc} is cite-only; remove the quote`); bad++; continue; }
    if (miss.length) { console.log(`BAD  ${where}: missing ${miss.join(", ")}`); bad++; continue; }
    if (!ids.has(m.id)) { console.log(`BAD  ${where}: no such item on the site (see node tools/src-items.mjs <area>)`); bad++; continue; }
    if (cite) { if (!ids.has(m.id)) { console.log(`BAD  ${where}: no such item on the site`); bad++; } else ok++; continue; }
    if (seen.has(m.id + "|" + m.quote)) { console.log(`BAD  ${where}: duplicate`); bad++; continue; } seen.add(m.id + "|" + m.quote);
    if (!DOCS[m.doc]) { console.log(`BAD  ${where}: unknown doc "${m.doc}" (known: ${Object.keys(DOCS).join(", ")})`); bad++; continue; }
    const words = m.quote.trim().split(/\s+/).length;
    if (words < 6 || words > 80) { console.log(`BAD  ${where}: quote has ${words} words (6 to 80)`); bad++; continue; }
    if (!DOCS[m.doc].file || !fs.existsSync(path.join(root, DOCS[m.doc].file))) { wait++; continue; }
    const t = await text(m.doc), q = squash(m.quote), n = t.findIndex(s => s.includes(q));
    if (n < 0) { console.log(`MISS ${where}: quote not found in ${m.doc}: "${m.quote.slice(0, 70)}…"`); bad++; continue; }
    const secOk = [t[n], t[n - 1] || "", t[n - 2] || "", t[n - 3] || ""].some(s => s.includes(squash(m.sec)));   // a long section can start up to 3 pages earlier
    if (!secOk) { console.log(`SECTION? ${where}: quote is on page ${n + 1}, but "${m.sec}" isn't printed there or on the 3 pages before`); bad++; continue; }
    ok++;
  }
}
// Reg. 668 cites that open the crash player ("Every rule as a crash"): each must land on a rule of the same section,
// the exact subsection when the player has it. Uses the player's own data (laws/fdr.js), loaded with a stub LAWS.
{
  const vm = await import("vm"); const ctx = { LAWS: { add: () => {} }, matchMedia: () => ({ matches: false }), document: { getElementById: () => null } }; ctx.window = ctx;
  vm.runInNewContext(fs.readFileSync(path.join(root, "laws", "fdr.js"), "utf8"), ctx);
  const ns = s => String(s).replace(/^s\.\s*/i, "").replace(/\s+/g, "").toLowerCase();
  let exact = 0, near = 0;
  for (const c of JSON.parse(fs.readFileSync(path.join(src, "cites-fdr.json"), "utf8")).filter(x => x.at === "lw-fdr-rules")) {
    const r = ctx.FDR_RULE(c.sec);
    if (!r) { console.log(`FDR ${c.sec}: no rule in the crash player for this cite`); bad++; continue; }
    if (ns(r) === ns(c.sec)) exact++;
    else if (parseInt(ns(r), 10) === parseInt(ns(c.sec), 10)) near++;
    else { console.log(`FDR ${c.sec}: opens ${r}, another section`); bad++; }
  }
  console.log(`Reg. 668 cites to the crash player: ${exact} on their own rule, ${near} on the first rule of their section.`);
}
console.log(`${ok} ok, ${wait} waiting for their document, ${bad} problem(s).`);
process.exit(bad ? 1 : 0);
