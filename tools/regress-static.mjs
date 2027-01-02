// Checks on the site's source files that need no browser (task 381). tools/regress.mjs runs them first and stops
// before any browser starts when one fails; on its own: node tools/regress-static.mjs (exit code 1 on a failure).
//   - syntax: node --check on every .js and .mjs file under ribo/, and the inline <script> blocks of the .html pages
//     compiled as classic scripts (never run);
//   - JSON: every .json and .webmanifest file under ribo/ parses;
//   - privacy: no local machine path (a home folder or a temp folder) in any text file the site serves;
//   - drafts (task 472): no file in a drafts/ folder is in git: every file in this branch is published, so working notes were readable by anyone.
//   - voice list (task 830): a new readable text with no recorded clip, which is not on the list of known ones (tools/tts-texts.json), stops the run;
//     it compares with the saved clip list (tools/tts-clips.json), so it needs no internet. tools/tts-coverage.mjs says what to run then.
//   - facts (task 667): lines the law or the form proved wrong must not come back (each with the place that says so).
// The word caps, banned-word and glossary checks stay in their regress.mjs blocks: they read what the page renders
// (render(), missEl(), the glossary built at load), so a source-only copy could give a different verdict.
import fs from "fs"; import path from "path"; import vm from "vm"; import { execFile } from "child_process"; import { fileURLToPath } from "url"; import { listFails } from "./tts-list.mjs";

const here = path.dirname(fileURLToPath(import.meta.url)), repo = path.resolve(here, "..");
const TEXT = /\.(js|mjs|html|css|json|webmanifest|svg|txt|md)$/i;
const LOCAL = /\/Users\/[A-Za-z]|\/private\/(tmp|var)\/|\/home\/[a-z][\w-]*\/|[A-Za-z]:\\Users\\/;

const WRONG = [
  [/(?<!Act itself[^.;]{0,80})\b(?:8|eight) elected members? \+ (?:3|three)/i, "RIBO's Council is 9 + 4 today (O. Reg. 308/98, s. 1)"],
  [/usually keeping comprehensive/i, "OPCF 16 names what it suspends, and Comprehensive isn't on the list (2.2, 2.3)"],
  [/up to (?:your own|the insured's) liability limit/i, "OPCF 44R pays up to the 44R limit (s. 4)"],
  [/fire losses, which lowers the premium/i, "OPCF 40 promises no lower premium"],
  [/OPCF (?:19|39)\b[^.]{0,20} (?:is|are) not (?:a )?current forms?/i, "say what was checked: not in FSRA's current table"],
  [/bringing in no-fault accident benefits/i, "smaller no-fault benefits were there before 1990"],
  [/(?:caused by|because of) the insured's negligence, including animals/i, "a dog's owner is liable without negligence (Dog Owners' Liability Act, s. 2 (3))"],
  [/OHIP limit outside Canada/i, "the 153 days are counted in Ontario (Reg. 552, s. 1.5 (1))"],
  [/(?:a|A) (?:fine of \$100,000|\$100,000 fine)(?=, (?:jail|or jail|up to 6))/, "it is a maximum: a fine of up to $100,000 (RIB Act, s. 34 (1); Provincial Offences Act, s. 59 (1))"],
  [/accident benefits are protected \(Insurance Act/i, "not every one: the policy cuts some off after a misrepresentation (OAP 1, 4.3)"],
  [/one product a condition of|forcing one product to get another/i, "RIBO's handbook (paragraph 4) names auto insurance only"],
  [/vacant\b[^.]{0,16}\bno people (?:or|and) (?:no )?contents|vacancy usually means empty of furnishings/i, "vacant = moved out for good; wordings differ on furniture (an Ontario court case, 2022 ONSC 7254: a policy where it makes no difference)"],
];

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
    if (!/[\\/]src[\\/]map-/.test(f)) for (const [re, why] of WRONG) { const w = txt.match(re); if (w) fails.push(`facts: ${rel(f)} line ${txt.slice(0, w.index).split("\n").length}: "${w[0]}": ${why}`); }
    const lm = txt.match(LOCAL); if (lm) fails.push(`privacy: ${rel(f)} line ${txt.slice(0, lm.index).split("\n").length}: a local path ("${lm[0]}")`);
  }
  // what git holds is what gets published (a draft only on this disk is not); with no git here, what is on the disk
  const drafts = await new Promise(res => execFile("git", ["-C", root, "ls-files", "-z"], { maxBuffer: 1e8 }, (err, out) => res(err ? walk(root).map(rel) : out.split("\0"))));
  const pub = drafts.filter(f => /(^|\/)drafts?\//i.test(f)); if (pub.length) fails.push(`drafts: ${pub.length} file(s) of a drafts folder would be published: ${pub.slice(0, 5).join(", ")}`);
  fails.push(...listFails(root));
  return { files: files.length, scripts: js.length, fails };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const r = await staticChecks(process.argv[2] ? path.resolve(process.argv[2]) : repo);
  r.fails.forEach(f => console.log("FAIL  " + f));
  console.log(`static checks: ${r.scripts} script files and ${r.files} text files, ${r.fails.length ? r.fails.length + " problem(s)" : "all fine"}.`);
  process.exit(r.fails.length ? 1 : 0);
}
