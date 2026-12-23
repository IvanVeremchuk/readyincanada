// The table in ribo/mocksave.js: which question stood at each place of the practice list, in every version that was live while mocks were saved by place.
//   node tools/mock-places.mjs           write the table
//   node tools/mock-places.mjs --check   only compare it with the git history
// A question counts as the same one when its id is the same and its options kept their order, or when only its stem was reworded (same key, at least
// three options word for word). An option whose text changed in any version is listed in CHANGED. Stems whose facts changed are in FACTS: read one by one, they are different questions.
import fs from "fs"; import vm from "vm"; import path from "path"; import { execSync } from "child_process"; import { fileURLToPath } from "url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), sh = c => execSync(c, { cwd: root, maxBuffer: 2e8, stdio: ["ignore", "pipe", "ignore"] }).toString();
// every pushed version whose questions differ from the one before it; lists that come out the same are written once. The last one here is v301, the last
// version that saved mocks by place: it stays last, and LAST says what changed since it
const LIVE = ("0517062 57bf9c6 df1cc12 675c14c 3bd2d14 6683ab2 4b0fb6a 1bb9b57 25c9bcd fd48ee9 433d29b 79de088 65e1950 40a525d 25d1df4 46adc05 9ef9596 8bbab64 9f35add 530c4b3 " +
  "ce63025 205efe0 9a2b1e8 dab268b e6de2a8 8a6de85 682cc50 875c8d6 4885829 a71346a").split(" ");
const FACTS = ["An insurer wants to cancel an auto policy and sends notice", "Within how many days of a loss to the insured car must a proof", "At an intersection controlled by traffic lights, Car A enters",
  "Police order a neighbourhood evacuated for several days because of a nearby gas", "What is the purpose of an OPCF 19 on", "A fault chart (Fault Determination Rules diagram) shows that both cars changed", "Car A is making a left turn at an intersection and collides with Car B, which"];
function load(get) {
  const html = get("ribo/index.html"), files = [...html.matchAll(/<script src="((?:questions|laws\/[a-z0-9-]+-play|mock\/[a-z0-9]+)\.js)/g)].map(m => "ribo/" + m[1]);
  const el = () => ({ style: {}, appendChild() {} }), ctx = { console: { log() {}, warn() {} }, localStorage: { getItem: () => null, setItem() {} }, setTimeout() {}, addEventListener() {} };
  ctx.window = ctx; ctx.document = { addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], createElement: el }; vm.createContext(ctx);
  for (const f of files) try { vm.runInContext(get(f) + (f.endsWith("questions.js") ? ";window.Q=Q" : ""), ctx); } catch (e) { if (!/weak\.js$/.test(f)) throw Error(f + ": " + e.message); }
  const Q = ctx.Q, law = []; (ctx.LAWQ || []).forEach(q => { if (q && q.q && !Q.some(x => x.q === q.q) && !law.some(x => x.q === q.q)) law.push(q); });
  const at = /const at=(\d+),law=\[\]/.exec(html); at ? Q.splice(+at[1], 0, ...law) : Q.push(...law);
  return { Q, sets: Object.fromEntries(Object.entries(ctx.RIBO_MOCKS || {}).map(([k, v]) => [k, v.q])), kept: new Function("return " + (/const QKEPT=(\{[^}]*\})/.exec(html) || [0, "{}"])[1])() };
}
const now = load(f => fs.readFileSync(path.join(root, f), "utf8"));
const hash = t => { let h = 5381; for (let k = 0; k < t.length; k++) h = ((h << 5) + h + t.charCodeAt(k)) >>> 0; return h.toString(36); }, id = q => { const h = hash(q.q); return now.kept[h] || h; };
const print = qs => hash(qs.map(q => id(q) + q.d[0] + q.o.join("|")).join(" "));
const moved = (a, b) => a.a !== b.a || a.o.some((t, x) => b.o.indexOf(t) >= 0 && b.o.indexOf(t) !== x), reworded = (a, b) => a.a === b.a && a.o.filter((x, i) => x === b.o[i]).length >= 3;
function match(list, to) { const ix = new Map(to.map((q, k) => [id(q), k]));
  return list.map(q => { const j = ix.get(id(q)); if (j !== undefined) return moved(q, to[j]) ? -1 : j; if (FACTS.some(x => q.q.startsWith(x))) return -1; const c = to.map((n, k) => reworded(q, n) ? k : -1).filter(k => k >= 0); return c.length === 1 ? c[0] : -1; }); }
const lines = [], slots = {}, changed = new Set(), last = { changed: [], slots: {} }; let end = false;
const texts = (a, n) => a.o.forEach((t, x) => { if (n.o[x] !== t) { changed.add(id(n) + ":" + x); if (end) last.changed.push(id(n) + ":" + x); } });   // an option whose text isn't today's: an answer to it can't be kept
for (const h of LIVE) { end = h === LIVE[LIVE.length - 1];
  const v = load(f => sh(`git show ${h}:${f}`)), m = match(v.Q, now.Q), runs = [], gone = []; let shift = null;
  m.forEach((j, k) => { if (j >= 0) texts(v.Q[k], now.Q[j]); });
  m.forEach((j, k) => { if (j < 0 || now.Q[j].d !== v.Q[k].d) { gone.push(k + ":" + v.Q[k].d); return; } if (j - k !== shift) { shift = j - k; runs.push(k + (shift < 0 ? "" : "+") + shift); } });
  const line = `"${v.Q.length}|${runs[0].replace(/^\d+/, "0")}${runs.slice(1).map(r => " " + r).join("")}|${gone.join(" ")}"`; if (end || !lines.includes(line)) lines.push(line);
  for (const s in v.sets) match(v.sets[s], now.sets[s]).forEach((j, k) => { if (j === k) texts(v.sets[s][k], now.sets[s][k]); else { (slots[s] = slots[s] || new Set()).add(k); if (end) (last.slots[s] = last.slots[s] || []).push(k); } });
}
const same = /^"\d+\|0\+0\|"$/; if (same.test(lines[lines.length - 1])) for (let k = lines.length - 2; k >= 0; k--) if (same.test(lines[k])) lines.splice(k, 1);   // an older version of the last list: only questions added at its end
const FP = { n: now.Q.length, Q: print(now.Q), ...Object.fromEntries(Object.entries(now.sets).map(([k, q]) => [k, print(q)])) };
const table = `const LISTS=[\n${lines.join(",\n")}];\nconst FP=${JSON.stringify(FP)};\nconst CHANGED="${[...changed].sort().join(" ")}".split(" ");\nconst LAST=${JSON.stringify({ changed: [...new Set(last.changed)].sort(), slots: last.slots })};\n`;
const file = path.join(root, "ribo/mocksave.js"), src = fs.readFileSync(file, "utf8"), A = "// table:start\n", B = "// table:end", a = src.indexOf(A) + A.length, b = src.indexOf(B);
const said = new Function("return " + /const SLOTS=(\{[^;]*\});/.exec(src)[1])(), want = Object.fromEntries(Object.entries(slots).map(([k, v]) => [k, [...v].sort((x, y) => x - y)]));
if (JSON.stringify(said) !== JSON.stringify(want)) { console.error("SLOTS should be " + JSON.stringify(want)); process.exitCode = 1; }
if (process.argv.includes("--check")) { if (src.slice(a, b) !== table) { console.error("the table is not the git history's"); process.exitCode = 1; } else console.log(`table right: ${lines.length} lists`); }
else { fs.writeFileSync(file, src.slice(0, a) + table + src.slice(b)); console.log(`${lines.length} lists written`); }
