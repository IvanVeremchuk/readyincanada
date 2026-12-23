// Compares every question of two versions of the site, field by field: the practice list as the page builds it (questions.js + the Laws pages' own) and each mock.
//   node tools/bank-compare.mjs <old commit> [new commit]          what changed; without a new commit: the files in this folder
//   node tools/bank-compare.mjs <old commit> [new commit] --same   nothing may differ
// Exit 1: something differs with --same; without it, only what can hurt a learner's saved progress or a mock saved by place: an id that is gone or there
// twice, a question at another place, options in another order, a mock of another length. A changed answer key is always listed, to be read by a person.
import fs from "fs"; import vm from "vm"; import path from "path"; import { execFileSync } from "child_process"; import { fileURLToPath } from "url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), args = process.argv.slice(2), same = args.includes("--same"), [oldRef, newRef] = args.filter(a => a !== "--same");
if (!oldRef) { console.error("usage: node tools/bank-compare.mjs <old commit> [new commit] [--same]"); process.exit(2); }
const from = ref => ref ? f => execFileSync("git", ["show", `${ref}:${f}`], { cwd: root, maxBuffer: 2e8, encoding: "utf8" }) : f => fs.readFileSync(path.join(root, f), "utf8");
const hash = t => { let h = 5381; for (let k = 0; k < t.length; k++) h = ((h << 5) + h + t.charCodeAt(k)) >>> 0; return h.toString(36); };
function load(get) {   // the scripts index.html names, in its order; then the law questions at their fixed place, as the page does
  const html = get("ribo/index.html"), files = [...html.matchAll(/<script src="((?:questions|laws\/[a-z0-9-]+-play|mock\/[a-z0-9]+)\.js)/g)].map(m => "ribo/" + m[1]);
  const ctx = { console: { log() {}, warn() {} }, localStorage: { getItem: () => null, setItem() {} }, setTimeout() {}, addEventListener() {} };
  ctx.window = ctx; ctx.document = { addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], createElement: () => ({ style: {}, appendChild() {} }) }; vm.createContext(ctx);
  for (const f of files) try { vm.runInContext(get(f) + (f.endsWith("questions.js") ? "\n;window.Q=Q" : ""), ctx); } catch (e) { if (!/weak\.js$/.test(f)) throw Error(f + ": " + e.message); }   // weak.js needs the page
  const Q = ctx.Q, law = [], at = /const at=(\d+),law=\[\]/.exec(html), kept = new Function("return " + (/const QKEPT=(\{[^}]*\})/.exec(html) || [0, "{}"])[1])(), id = q => { const h = hash(q.q); return kept[h] || h; };
  (ctx.LAWQ || []).forEach(q => { if (q && q.q && !Q.some(x => x.q === q.q) && !law.some(x => x.q === q.q)) law.push(q); });
  at ? Q.splice(+at[1], 0, ...law) : Q.push(...law);
  const plain = qs => qs.map(q => ({ id: id(q), f: JSON.parse(JSON.stringify(q)) }));
  return { practice: plain(Q), ...Object.fromEntries(Object.entries(ctx.RIBO_MOCKS || {}).filter(([, x]) => (x.q || []).length).map(([k, x]) => [k, plain(x.q)])) };
}
const A = load(from(oldRef)), B = load(from(newRef)), J = JSON.stringify, cut = v => { const t = J(v) || "nothing"; return t.length > 150 ? t.slice(0, 150) + "…" : t; };
let diffs = 0, harm = 0; const bad = t => { harm++; diffs++; console.log("  !! " + t); };
for (const set of new Set([...Object.keys(A), ...Object.keys(B)])) { const a = A[set], b = B[set]; if (!a) { diffs++; console.log(`${set}: new, ${b.length} questions`); continue; } if (!b) { console.log(`${set}:`); bad("the whole list is gone"); continue; }
  console.log(`${set}: ${a.length} -> ${b.length} questions`); const at = new Map(b.map((q, k) => [q.id, k])), had = new Set(a.map(q => q.id)), by = {}; let fields = 0;
  if (at.size !== b.length) bad(`the same id twice: ${b.filter((q, k) => at.get(q.id) !== k).map(q => q.id).join(" ")}`); if (set !== "practice" && a.length !== b.length) bad("the mock has another length");
  a.forEach((q, k) => { const j = at.get(q.id); if (j === undefined) return bad(`${q.id} is gone (place ${k}): ${q.f.q.slice(0, 80)}`); if (j !== k) bad(`${q.id} moved from place ${k} to ${j}`);
    const n = b[j].f; for (const f of new Set([...Object.keys(q.f), ...Object.keys(n)])) { fields++; if (J(q.f[f]) === J(n[f])) continue; diffs++; by[f] = (by[f] || 0) + 1;
      if (f === "a") console.log(`  ${q.id} answer key: ${q.f.o[q.f.a]} -> ${n.o[n.a]}`); else if (same) console.log(`  ${q.id} ${f}: ${cut(q.f[f])} -> ${cut(n[f])}`);
      if (f === "o" && q.f.o.some((t, x) => n.o.indexOf(t) >= 0 && n.o.indexOf(t) !== x)) bad(`${q.id}: options in another order`); } });
  const fresh = b.filter(q => !had.has(q.id)).map(q => q.id); if (fresh.length) { diffs++; console.log(`  new: ${fresh.join(" ")}`); }
  console.log(`  ${fields} fields compared, ${Object.keys(by).length ? "changed: " + Object.entries(by).map(([f, n]) => `${f} in ${n}`).join(", ") : "all the same"}`); }
console.log(diffs ? `${diffs} differences, ${harm} that can hurt saved progress` : "nothing differs"); process.exitCode = harm || (same && diffs) ? 1 : 0;
