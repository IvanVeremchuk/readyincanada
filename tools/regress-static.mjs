// Checks on the site's source files that need no browser (task 381). tools/regress.mjs runs them first and stops
// before any browser starts when one fails; on its own: node tools/regress-static.mjs (exit code 1 on a failure).
//   - syntax: node --check on every .js and .mjs file under ribo/, and the inline <script> blocks of the .html pages
//     compiled as classic scripts (never run);
//   - JSON: every .json and .webmanifest file under ribo/ parses;
//   - privacy: no local machine path (a home folder or a temp folder) in any text file the site serves;
//   - drafts (task 472): no file in a drafts/ folder is in git: every file in this branch is published, so working notes were readable by anyone.
// The word caps, banned-word and glossary checks stay in their regress.mjs blocks: they read what the page renders
// (render(), missEl(), the glossary built at load), so a source-only copy could give a different verdict.
import fs from "fs"; import path from "path"; import vm from "vm"; import { execFile } from "child_process"; import { fileURLToPath } from "url";

const here = path.dirname(fileURLToPath(import.meta.url)), repo = path.resolve(here, "..");
const TEXT = /\.(js|mjs|html|css|json|webmanifest|svg|txt|md)$/i;
const LOCAL = /\/Users\/[A-Za-z]|\/private\/(tmp|var)\/|\/home\/[a-z][\w-]*\/|[A-Za-z]:\\Users\\/;

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith(".") || e.name === "node_modules") continue;
    const f = path.join(dir, e.name);
    if (e.isDirectory()) walk(f, out); else if (TEXT.test(e.name)) out.push(f);
  }
  return out;
}
const nodeCheck = f => new Promise(res => execFile(process.execPath, ["--check", f], { timeout: 60000 }, (err, _o, se) => res(err ? String(se || err.message).trim().split("\n").slice(0, 5).join(" | ") : null)));

export async function staticChecks(root = repo) {
  const files = walk(path.join(root, "ribo")).concat(fs.existsSync(path.join(root, "index.html")) ? [path.join(root, "index.html")] : []);
  const rel = f => path.relative(root, f), fails = [];
  // syntax of the script files, a few node processes at a time
  const js = files.filter(f => /\.m?js$/i.test(f)); let next = 0;
  await Promise.all(Array.from({ length: 8 }, async () => { while (next < js.length) { const f = js[next++], e = await nodeCheck(f); if (e) fails.push(`syntax: ${rel(f)}: ${e}`); } }));
  for (const f of files) {
    const txt = fs.readFileSync(f, "utf8");
    if (/\.html$/i.test(f)) for (const m of txt.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      if (/\bsrc\s*=/i.test(m[1]) || /type\s*=\s*["']?(module|application\/(ld\+)?json|text\/template)/i.test(m[1]) || !m[2].trim()) continue;
      const line = txt.slice(0, m.index + m[0].indexOf(">") + 1).split("\n").length - 1;
      try { new vm.Script(m[2], { filename: rel(f), lineOffset: line }); } catch (e) { fails.push(`syntax: ${rel(f)} inline script at line ${line + 1}: ${e.message}`); }
    }
    if (/\.(json|webmanifest)$/i.test(f)) try { JSON.parse(txt); } catch (e) { fails.push(`JSON: ${rel(f)}: ${e.message}`); }
    const lm = txt.match(LOCAL); if (lm) fails.push(`privacy: ${rel(f)} line ${txt.slice(0, lm.index).split("\n").length}: a local path ("${lm[0]}")`);
  }
  // what git holds is what gets published (a draft only on this disk is not); with no git here, what is on the disk
  const drafts = await new Promise(res => execFile("git", ["-C", root, "ls-files", "-z"], { maxBuffer: 1e8 }, (err, out) => res(err ? walk(root).map(rel) : out.split("\0"))));
  const pub = drafts.filter(f => /(^|\/)drafts?\//i.test(f)); if (pub.length) fails.push(`drafts: ${pub.length} file(s) of a drafts folder would be published: ${pub.slice(0, 5).join(", ")}`);
  return { files: files.length, scripts: js.length, fails };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const r = await staticChecks(process.argv[2] ? path.resolve(process.argv[2]) : repo);
  r.fails.forEach(f => console.log("FAIL  " + f));
  console.log(`static checks: ${r.scripts} script files and ${r.files} text files, ${r.fails.length ? r.fails.length + " problem(s)" : "all fine"}.`);
  process.exit(r.fails.length ? 1 : 0);
}
