// Makes ribo/docs/opcf-forms-phone.png, the phone picture of all the OPCF forms (task 425), from the course's "Endorsements in four groups".
// The words, the order and the icons are read from the page, so the picture can't say something else. After a change to the four groups or an icon:
//   PLAYWRIGHT_DIR=<a folder with playwright> node tools/opcf-picture.mjs http://127.0.0.1:<port>/ribo/
// and put the printed value in PHONE.made (ribo/opcf.js). A check in regress.mjs compares the two.
import { createRequire } from "module"; import { fileURLToPath } from "url";
const req = createRequire(process.env.PLAYWRIGHT_DIR ? process.env.PLAYWRIGHT_DIR.replace(/\/?$/, "/") : import.meta.url), { chromium } = req("playwright");
const base = process.argv[2]; if (!base) { console.error("give the site's address"); process.exit(1); }
const out = fileURLToPath(new URL("../ribo/docs/opcf-forms-phone.png", import.meta.url));
const b = await chromium.launch({ args: ["--mute-audio"] });
try {
  const p = await b.newPage(); await p.goto(base + "#course"); await p.waitForFunction(() => window.OPCFREF && document.querySelector("#v-course .ogrid .ocicon"));
  const { groups, made } = await p.evaluate(() => ({ groups: OPCFREF.groups(), made: OPCFREF.sum() })); await p.close();
  const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const row = ({ n, words, icon }) => { const [w, old] = words.split(/: (?=old form)/); return `<div class="r${old ? " old" : ""}">${icon}<b>${esc(n)}</b><span>${esc(w)}${old ? " <i>old form</i>" : ""}</span></div>`; };
  const html = `<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0;background:#121212;color:#f5f5f5;font-family:-apple-system,"Helvetica Neue",Arial,sans-serif}
.pg{width:390px;padding:26px 14px 24px}h1{font-size:26px;margin:0}.lead{font-size:16px;color:#c4c4c4;margin:4px 0 0}
h2{margin:24px 0 4px;padding-bottom:6px;font-size:22px;color:#ff9f1a;border-bottom:2px solid #ff9f1a}
.r{display:grid;grid-template-columns:72px 56px 1fr;gap:10px;align-items:center;min-height:56px;padding:6px 0;border-bottom:1px solid #303030;font-size:19px;line-height:1.25;font-weight:600}
.r svg{width:72px;display:block}.r b{background:#ff9f1a;color:#141414;font:800 18px ui-monospace,Menlo,monospace;border-radius:8px;padding:5px 0;text-align:center}
.old b{background:none;color:#ff9f1a;box-shadow:inset 0 0 0 2px #ff9f1a}.r i{font:700 14px -apple-system,"Helvetica Neue",Arial,sans-serif;color:#141414;background:#cfcfcf;border-radius:6px;padding:1px 6px;white-space:nowrap}
.foot{font-size:15px;line-height:1.35;color:#b5b5b5;margin:14px 0 0}
.oc-car path{fill:#3a3a3a;stroke:#e6e6e6;stroke-width:2;stroke-linejoin:round}.oc-win{fill:#121212;stroke:#e6e6e6;stroke-width:1.5}.oc-tyre{fill:#e6e6e6}
.oc-s,.oc-g{fill:none;stroke:#ff9f1a;stroke-width:3.5;stroke-linecap:round;stroke-linejoin:round}.oc-g{stroke-width:2.2}.oc-sf{fill:#ff9f1a}.oc-x{stroke:#ff5a4e;stroke-width:4;stroke-linecap:round}</style>
<div class="pg"><h1>OPCF endorsements</h1><p class="lead">Ontario auto change forms, in four groups</p>${groups.map(g => `<h2>${esc(g.name)}</h2>${g.rows.map(row).join("")}`).join("")}
<p class="foot">Old form = not in FSRA's current OPCF table (checked Dec 2026).</p></div>`;
  const q = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 }); await q.setContent(html);
  const wide = await q.evaluate(() => [...document.querySelectorAll(".r span,.r b,h1,h2")].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent)); if (wide.length) throw new Error("runs over: " + wide.join(", "));
  await q.locator(".pg").screenshot({ path: out }); console.log(`${groups.reduce((s, g) => s + g.rows.length, 0)} forms, PHONE.made: ${made}`);
} finally { await b.close(); }
