// The one list of what the site can read aloud and which of it has a recorded clip (task 830). Two files, both made by tools/tts-coverage.mjs:
//   tools/tts-texts.json   every readable text once: [text, 1 = has a clip / 0 = none, where it is read, characters as spoken or null],
//                          the totals per group, and the texts of the pages that no read button reads ("notRead")
//   tools/tts-clips.json   the saved copy of the clip list, names only, so the checks need no internet
// This file holds what both the tool and the check without a browser (tools/regress-static.mjs) need.
import fs from "fs"; import path from "path"; import vm from "vm"; import { fileURLToPath } from "url";

const here = path.dirname(fileURLToPath(import.meta.url)), repo = path.resolve(here, "..");
export const files = (root = repo) => ({ texts: path.join(root, "tools", "tts-texts.json"), clips: path.join(root, "tools", "tts-clips.json") });

// the same clip name and loose form as ribo/tts.js; speakable() itself is taken from that file
const enc = new TextEncoder();
export const key = t => { const u = enc.encode(String(t)); let h = 0x811c9dc5, g = 0x811c9dc5; for (let i = 0; i < u.length; i++) h = Math.imul(h ^ u[i], 0x01000193) >>> 0;
  for (let i = u.length - 1; i >= 0; i--) g = Math.imul(g ^ u[i], 0x01000193) >>> 0; return h.toString(16).padStart(8, "0") + g.toString(16).padStart(8, "0"); };
export const loose = t => String(t).toLowerCase().replace(/[^a-z0-9$%]+/g, "");
export function speakableOf(root = repo) { const s = fs.readFileSync(path.join(root, "ribo", "tts.js"), "utf8"), a = s.indexOf("function speakable("), b = s.indexOf("// file name of a clip", a);
  return vm.runInNewContext(s.slice(a, b) + ";speakable"); }

// the clip list: as served (index.json) or as saved here. has(text) answers as find() in ribo/tts.js does
export const pack = man => ({ clips: Object.keys(man.clips).sort(), loose: Object.entries(man.loose || {}).filter(([, k]) => man.clips[k]).map(([l]) => l).sort() });
export function hasIn(saved) { const c = new Set(saved.clips), l = new Set(saved.loose); return t => c.has(key(t)) || l.has(key(loose(t))); }
export const writeClips = (file, saved) => fs.writeFileSync(file, `{"about":"The names of the recorded read-aloud clips, copied from the live list. Made by: node tools/tts-coverage.mjs --refresh",\n"saved":${JSON.stringify(saved.saved)},\n"clips":[\n${saved.clips.map(k => JSON.stringify(k)).join(",\n")}\n],\n"loose":[\n${saved.loose.map(k => JSON.stringify(k)).join(",\n")}\n]}\n`);

// where a text is read -> its group; a text read in several places is counted in the first of them
export const GROUPS = [["today", /^today/], ["lesson", /^(lesson|course)/], ["card", /^cards/], ["practice", /^practice/], ["mock", /^mock-(?!result)/], ["mock result", /^mock-result/], ["other", /./]];
export const groupOf = where => { for (const [g, re] of GROUPS) if (where.some(w => re.test(w))) return g; return "other"; };
export function totals(texts) { const out = Object.fromEntries([...GROUPS.map(g => g[0]), "all"].map(g => [g, { texts: 0, noClip: 0, noClipChars: 0, noClipSpoken: 0 }]));
  for (const [t, clip, where, spoken] of texts) for (const g of [groupOf(where.split(" ")), "all"]) { const o = out[g]; o.texts++; if (clip) continue; o.noClip++; o.noClipChars += t.length; o.noClipSpoken = spoken == null || o.noClipSpoken == null ? null : o.noClipSpoken + spoken; }
  return out; }
export const writeTexts = (file, d) => fs.writeFileSync(file, `{"about":"Every text the site can read aloud, once: [text, 1 = recorded clip / 0 = none, where it is read, characters as spoken or null]. Made by: node tools/tts-coverage.mjs",
"spoken":"noClipSpoken = the characters with numbers and short forms written out, which is what a recording is paid by. They are counted by the recorder, which is not in this repo, and come in with --spoken=<file>; null = not counted for every text of the group",
"made":${JSON.stringify(d.made)},
"totals":{\n${Object.entries(totals(d.texts)).map(([g, o]) => JSON.stringify(g) + ":" + JSON.stringify(o)).join(",\n")}\n},
"texts":[\n${d.texts.map(x => JSON.stringify(x)).join(",\n")}\n],
"notRead":[\n${d.notRead.map(x => JSON.stringify(x)).join(",\n")}\n]}\n`);
export function table(texts) { const n = x => x == null ? "not counted" : x.toLocaleString("en-CA"), T = totals(texts);
  return [`${"group".padEnd(13)}${"texts".padStart(7)}${"no clip".padStart(9)}${"characters".padStart(12)}${"as spoken".padStart(13)}`, ...Object.entries(T).map(([g, o]) => g.padEnd(13) + n(o.texts).padStart(7) + n(o.noClip).padStart(9) + n(o.noClipChars).padStart(12) + n(o.noClipSpoken).padStart(13))].join("\n"); }

/* the texts in the source files, without a browser */
// questions: Practice, the law questions and the fixed mocks, as the reader asks for them (each answer and the whole explanation is one clip)
export function bank(root = repo) { const d = path.join(root, "ribo"), w = {}; w.window = w; vm.createContext(w);
  const run = f => vm.runInContext(fs.readFileSync(path.join(d, f), "utf8"), w, { filename: f });
  run("questions.js"); w.Q0 = vm.runInContext("Q", w);
  fs.readdirSync(path.join(d, "laws")).filter(f => /-play\.js$/.test(f)).sort().forEach(f => run("laws/" + f));
  fs.readdirSync(path.join(d, "mock")).filter(f => /^(exam\d+|gaps)\.js$/.test(f)).sort().forEach(f => run("mock/" + f));
  const sp = speakableOf(root), out = [], put = (src, qs) => qs.forEach(q => [q.q, ...q.o, q.e].forEach(t => { const s = sp(t || ""); if (/[A-Za-z0-9]/.test(s)) out.push([src, s]); }));
  put("practice", w.Q0); put("practice", w.LAWQ || []); Object.entries(w.RIBO_MOCKS).forEach(([k, m]) => put("mock-" + k, m.q));
  return out; }
// the page's own words and the data files the reader takes lines from, in pieces: [file, piece in loose form, the piece]
const ENT = { amp: "&", nbsp: " ", lt: "<", gt: ">", quot: '"', times: "×", divide: "÷", rarr: "→", ndash: "–", middot: "·" };
const html = s => s.replace(/<[^>]+>/g, "").replace(/&(#\d+|\w+);/g, (m, e) => e[0] === "#" ? String.fromCodePoint(+e.slice(1)) : ENT[e] || " ");
export function pieces(root = repo) { const sp = speakableOf(root), out = [], put = (f, t) => { const s = sp(html(t)), l = loose(s); if (l.length >= 20 && /\s/.test(s)) out.push([f, l, s]); };
  const strings = (f, s, re) => { for (const m of s.matchAll(re)) { let t; try { t = JSON.parse('"' + m[1].replace(/\\'/g, "'") + '"'); } catch (e) { continue; } put(f, t); } };
  const ANY = /(?<![\w=])"((?:[^"\\\n]|\\.)*)"/g, SAY = /\bsay:"((?:[^"\\\n]|\\.)*)"/g;
  for (const f of ["index.html", "night-before.html"]) { const s = fs.readFileSync(path.join(root, "ribo", f), "utf8");
    s.replace(/<!--[\s\S]*?-->|<(script|style|svg|button|nav|footer|select)\b[\s\S]*?<\/\1>/gi, " ").split(/<\/?(?:p|li|h[1-6]|t[rdh]|table|tbody|thead|div|ul|ol|d[ltd]|details|summary|section|main|header|figure|figcaption|dialog|body|html|head|title)\b[^>]*>/i).forEach(t => put(f, t));
    if (f === "index.html") for (const name of ["DECKS", "NODES"]) { const a = s.indexOf(`const ${name}={`), b = s.indexOf("\n};", a); if (a > 0) strings(f, s.slice(a, b), ANY); } }
  for (const f of ["topics.js", "wordcards.js", "bookdeck.js", "think.js"]) strings(f, fs.readFileSync(path.join(root, "ribo", f), "utf8"), ANY);
  for (const f of fs.readdirSync(path.join(root, "ribo")).filter(f => /\.js$/.test(f)).concat(fs.readdirSync(path.join(root, "ribo", "laws")).map(f => "laws/" + f)).filter(f => /\.js$/.test(f))) strings(f, fs.readFileSync(path.join(root, "ribo", f), "utf8"), SAY);
  return out; }
// the pieces no listed text holds
export function unlisted(root, texts, has = () => false) { const all = new Set(texts.map(x => loose(x[0]))), blob = [...all].join("\n"), seen = new Set();
  return pieces(root).filter(([, l, s]) => { if (seen.has(l) || all.has(l)) return false; seen.add(l); return !blob.includes(l) && !has(s); }); }

// Today as it can look, run in the page (page.evaluate(todayForms)): [name, its lines as riboVoice.dump gives them]. The exam date, what is done, mistakes, mocks taken, an unfinished mock
// and the area or spot the day points at all change its lines. The saved data is put back at the end
export function todayForms() { const out = [], keep = JSON.stringify(localStorage), box = document.querySelector("#today"), date = document.querySelector("#examDate"), wasDate = date.value, wasStats = { ...stats }, wasLog = JSON.stringify(log), DAY = 864e5;
  const z = x => String(x).padStart(2, "0"), ymd = t => { const d = new Date(t); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; }, now = Date.now();
  const set = (o, v) => { Object.keys(o).forEach(k => delete o[k]); Object.assign(o, v); }, right = { s: 2, c: 2, w: 0, k: 2, l: now - 9 * DAY }, wrong = { s: 1, c: 0, w: 1, k: 0, l: now - 9 * DAY };
  const look = (name, days, st, lg) => { const v = days == null ? "" : ymd(now + days * DAY); date.value = v; if (v) store.set("ribo-examdate", v); else localStorage.removeItem("ribo-examdate"); set(stats, st || {}); set(log, { days: {}, mocks: [], ...(lg ? lg() : {}) }); renderToday(); out.push([`${name}, ${days == null ? "no date" : days + " days"}`, riboVoice.dump(box)]); };
  const of = (qs, x) => Object.fromEntries(qs.map(q => [q.id, x])), sets = Object.keys(SETS).filter(k => SETS[k].q.length >= 100), m = (set, t) => ({ t, set, pct: 80, right: 92, n: SETS[set].q.length });
  const unit = DAYPLAN.UNITS[0].id, full = () => ({ days: { [today()]: { a: 10, c: 8, r: ["review", "weak", ...Object.keys(DOMAINS)], kd: { num: 10, opcf: 10 }, p: { u: unit, pic: 1, q: [8, 10], m: [2, 2] } } } });
  for (const d of [null, 0, 1, 2, 3, 4, 5, 6, 7, 15, 20, 40]) { look("new", d); look("mistakes", d, of(Q.slice(0, 3), wrong)); look("day done", d, of(Q.slice(0, 30), right), full); look("much seen", d, of(Q.slice(0, 450), right));
    look("mock today", d, of(Q.slice(0, 450), right), () => ({ mocks: [m(sets[0], now), ...(SETS.gaps ? [m("gaps", now)] : [])] })); }
  for (const d of [2, 6, 15]) sets.forEach((k, n) => look(`${n + 1} mocks taken`, d, of(Q.slice(0, 450), right), () => ({ mocks: sets.slice(0, n + 1).map(s => m(s, now - 8 * DAY)) })));   // the next mock is named, then a random one
  sets.forEach(k => look(`${k} today`, 6, of(Q, right), () => ({ mocks: [m(k, now)] })));
  for (const d of Object.keys(DOMAINS)) for (const n of [2, 6]) look(`area ${d}`, n, { ...of(Q, right), ...of(Q.filter(q => q.d === d), wrong) });
  for (const u of DAYPLAN.UNITS) look(`topic ${u.id}`, null, {}, () => ({ days: { [today()]: { p: { u: u.id, m: [1, 2] } } } }));
  const real = savedMock; savedMock = () => ({ set: sets[0], qs: SETS[sets[0]].q, ans: SETS[sets[0]].q.map(() => null), end: now + 36e5 }); try { for (const d of [null, 2, 6, 15]) look("unfinished mock", d); } finally { savedMock = real; }
  look("last read done", 1); ["night", "q10", "list"].forEach(k => LASTREAD.set(k, true)); out.push(["last read done, 1 days", riboVoice.dump(box)]);
  set(stats, wasStats); set(log, JSON.parse(wasLog)); date.value = wasDate; localStorage.clear(); Object.entries(JSON.parse(keep)).forEach(([k, v]) => localStorage.setItem(k, v)); renderToday();
  return out; }

const RUN = "run tools/tts-coverage.mjs (how: the first lines of that file)";
// the check: a new readable text with no clip must be on the list of known ones
export function listFails(root = repo) { const f = files(root), fails = []; let d, saved;
  try { d = JSON.parse(fs.readFileSync(f.texts, "utf8")); saved = JSON.parse(fs.readFileSync(f.clips, "utf8")); } catch (e) { return [`voice list: ${e.message}`]; }
  const has = hasIn(saved), known = new Map(d.texts.map(x => [x[0], x])), short = t => JSON.stringify(t.length > 110 ? t.slice(0, 110) + "…" : t);
  const say = (why, l) => { if (l.length) fails.push(`voice list: ${l.length} ${why}; ${RUN}: ${l.slice(0, 4).join("; ")}${l.length > 4 ? "; …" : ""}`); };
  const fresh = new Map(); bank(root).forEach(([src, t]) => { if (!known.has(t) && !has(t)) fresh.set(t, src); });
  say("new question text(s) with no recorded clip", [...fresh].map(([t, src]) => `${src} ${short(t)}`));
  const not = new Set(d.notRead); say("new or changed text(s) of the pages with no recorded clip", unlisted(root, d.texts, has).filter(([, l]) => !not.has(key(l))).map(([file, , t]) => `${file} ${short(t)}`));
  say("text(s) whose clip mark does not fit tools/tts-clips.json", d.texts.filter(x => !!x[1] !== has(x[0])).map(x => short(x[0])));
  return fails; }
