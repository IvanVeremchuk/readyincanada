// ribo/questions.js: one question a line and one blank line between two questions, so git can merge two sessions' edits of neighbouring questions.
//   node tools/question-lines.mjs           put the blank lines in
//   node tools/question-lines.mjs --check   only say whether they are there (exit 1 if not)
// New questions still go at the end of the list: their place matters (see the note by "const at=" in ribo/index.html).
import fs from "fs"; import vm from "vm"; import path from "path"; import { fileURLToPath } from "url";
const file = path.join(path.dirname(fileURLToPath(import.meta.url)), "../ribo/questions.js"), src = fs.readFileSync(file, "utf8");
const isQ = l => /^\{d:"/.test(l), lines = src.split("\n"), out = [];
for (const l of lines) { if (isQ(l) && out.length && isQ(out[out.length - 1])) out.push(""); out.push(l); }
const list = t => { const c = vm.createContext({}); vm.runInContext(t + "\n;globalThis.R=Q", c); return c.R; }, before = list(src), n = lines.filter(isQ).length, next = out.join("\n");
if (n !== before.length) { console.error(`${before.length} questions, but ${n} lines that start with one: each question goes on a line of its own`); process.exit(1); }
if (JSON.stringify(list(next)) !== JSON.stringify(before)) { console.error("the questions would change: nothing written"); process.exit(1); }
const add = out.length - lines.length;
if (process.argv.includes("--check")) { if (add) { console.error(`${add} blank lines missing between questions: node tools/question-lines.mjs`); process.exit(1); } console.log(`lines right: ${n} questions`); }
else { if (add) fs.writeFileSync(file, next); console.log(`${n} questions, ${add} blank lines added`); }
