/* The site's own glossary as one lookup (task 265): every meaning here is a line the site already shows, read live, never written here.
   Sources, in this order: the course glossary topics (topics.js TOPICS: [box label, name, meaning, pattern]), the "How to think" terms
   (think.js THINK.terms: [term, meaning]) and the "Abbreviations and names" lesson table (term: meaning).
   GLOSSARY.find(label, {d}) gives {name, meaning, src, d} for a short label (a box, a chip, a heading) or null; d (gen, auto, hab, com, travel)
   prefers that area's entry when two share a name, and is the only area whose own patterns may name a label. GLOSSARY.all() lists every entry. */
(function(){
"use strict";
// words only: capitals, punctuation and "&" / "and" don't count; words in brackets stay ("Liability (CGL)" is not "Liability")
const norm=t=>String(t||"").toLowerCase().replace(/&amp;/g,"&").replace(/\s*&\s*/g," and ").replace(/[’']/g,"'").replace(/[^a-z0-9'%$]+/g," ").replace(/' | '/g," ").trim();
const bare=t=>String(t||"").replace(/\s*\([^)]*\)/g,"").trim();
let LIST=null,BY=null;
function build(){LIST=[];BY=new Map();
  // keys: the name, the label, and each one's own words after "Name:" or "A ·" ("CGL Coverage C: Medical payments" is also "Medical payments")
  const add=(name,meaning,src,re,alt,d)=>{if(!name||!meaning)return;const e={name:String(name).trim(),meaning:String(meaning).trim(),src,re:re||null,d:d||"",alt:(alt||[]).map(String)};LIST.push(e);
    const ks=[];[name].concat(alt||[]).forEach(k=>{k=String(k);ks.push(k,bare(k));const a=/:\s*(.+)$/.exec(k),b=/·\s*(.+)$/.exec(k);if(a)ks.push(a[1],bare(a[1]));if(b)ks.push(b[1])});
    new Set(ks.map(norm)).forEach(n=>{if(!n)return;if(!BY.has(n))BY.set(n,[]);BY.get(n).push(e)})};
  // other short names the text uses for a topic whose own label is longer than 4 words (task 353: "$3M per claim", "per-occurrence limit")
  const ALSO={"Per claim / per occurrence limit":["Per-claim","Per-occurrence"]};
  try{TOPICS.forEach(d=>(d.groups||[]).forEach(g=>(g.items||[]).forEach(it=>{if(Array.isArray(it)&&it[1]&&it[2])add(it[1],it[2],"topics",it[3] instanceof RegExp?it[3]:null,[it[0]].concat(ALSO[it[1]]||[]),d.d)})))}catch(e){}
  try{Object.entries(window.THINK&&THINK.terms||{}).forEach(([k,t])=>{if(Array.isArray(t))add(t[0],t[1].charAt(0).toUpperCase()+t[1].slice(1)+(/[.!?]$/.test(t[1])?"":"."),"think",null,/^[a-z]{4,}$/.test(k)?[k]:[])})}catch(e){}
  try{const d=[...document.querySelectorAll("details.lesson")].find(x=>/^Abbreviations and names$/.test((x.querySelector("summary h3")||{}).textContent||""));
    if(d)d.querySelectorAll("tr").forEach(tr=>{if(tr.cells.length<2)return;const [a,c]=[tr.cells[0],tr.cells[1]].map(x=>{x=x.cloneNode(true);x.querySelectorAll(".abx").forEach(y=>y.remove());return x.textContent.replace(/\s+/g," ").trim()});
      if(a&&c&&!/^(abbreviation|term|name)$/i.test(a))add(a,c,"table")})}catch(e){}
  return LIST}
// a short label, in this order: its own words; a bracketed abbreviation in it ("Liability (CGL)" is CGL); the words outside brackets; a name it
// starts with (2 words or more: "Bodily injury & property damage to others"). With an area, only that area's entries, general ones and those with
// no area count. Last, within the area only, a glossary topic whose own pattern matches a capitalised label of up to 3 words or an OPCF number
// ("Bonds", "Sewer backup", "28A exclude a driver"). Labels with "$" are figures, not names.
function find(label,o){if(!LIST)build();o=o||{};label=String(label||"").trim();if(!label||/\$/.test(label))return null;
  const ok=e=>!o.d||!e.d||e.d===o.d||e.d==="gen",pickOf=l=>{l=l.filter(ok);return l.find(e=>o.d&&e.d===o.d)||l.find(e=>!e.d)||l[0]||null};
  const look=n=>{for(const x of [n,n.replace(/s$/,"")])if(BY.has(x)){const e=pickOf(BY.get(x));if(e)return e}return null};
  const keys=[label].concat((label.match(/\(([^)]+)\)/g)||[]).map(x=>x.slice(1,-1)),[bare(label)]);
  for(const k of keys){const n=norm(k);if(n){const e=look(n);if(e)return e}}
  const n=norm(bare(label));let best=null,bl=0;
  BY.forEach((l,k)=>{if(k.length>bl&&k.includes(" ")&&n.startsWith(k+" ")){const e=pickOf(l);if(e){best=e;bl=k.length}}});if(best)return best;
  if(!o.d||!/^[A-Z0-9]/.test(label))return null;if(n.split(" ").length>3&&!/^\d{1,2}[A-Z]?\b/.test(label))return null;
  const hit=LIST.filter(e=>e.re&&e.d===o.d&&e.re.test(label));return hit.length===1?hit[0]:null}
window.GLOSSARY={find,all:()=>(LIST||build()).slice(),norm,reset:()=>{LIST=BY=null}};
})();

/* Glossary words in the text (task 266): the first use of each glossary term in a block (a paragraph, a list line, an explanation, a picture's
   caption) gets the dotted underline; hover shows the glossary's own line in the site's tip (data-mean, side.js), a tap opens it in the side panel. Never inside
   a heading, button, link, abbreviation, a question's answers before they are answered, a mock exam in progress, the flashcards, the law
   texts, the "Where this fits" maps (their own meanings) or the glossary itself. Everyday words with a glossary entry (Building, Limit, ...)
   and names the abbreviation helper or the auto coverages already explain are left alone. */
(function(){
"use strict";
if(!window.GLOSSARY)return;
const STOP=new Set(["building","equipment","stock","registered","limit","premium","liability","comprehensive","collision","collision or upset","all perils","specified perils",
  "deemed","baggage","vacancy","cyber","cargo","word","honours","prudent","coerce","priority","terminate","tail","a rented car","level 1","trust funds","short form",
  "a zoomable map","floaters","contents","dwelling","occurrence","one accident","two policies","overland","sewer","ground water","fault"]);
const PART=new Set(["peril","hazard","burglary","robbery","obligee","surety","claims-made","first-party","third-party"]);
const GATE={required:/co-?insurance|coinsurance/i,carried:/co-?insurance|coinsurance/i,   // everyday words: only where co-insurance is the subject
  upset:/\b(collision|cars?|automobiles?|vehicles?|trucks?|rolls?|tips?|ditch|OAP)\b/i,   // a car that tips over, never a person who is upset
  estate:/^(?![\s\S]*\breal[- ]estate\b)/i,   // what a person leaves behind, never a real estate agent or the real estate market
  // words with a second meaning in the question bank: the auto policy's line only where the block is about it (task 276)
  // pro rata: an auto policy's refund when it is cancelled, not two policies paying by their limits and not a general billing term; cancellation: an auto policy's (the block says OAP, auto or car), never a trip's or a home policy's; certificate: the policy's own "Certificate", not a certificate of insurance or of registration
  "pro rata":/^(?=[\s\S]*(cancel|refund))[\s\S]*(OAP|\bauto(mobile)?\b|\bcars?\b)/i,"pro-rata":/^(?=[\s\S]*(cancel|refund))[\s\S]*(OAP|\bauto(mobile)?\b|\bcars?\b)/i,cancellation:/^(?![\s\S]*\b(trip|travel))[\s\S]*(OAP|\bauto(mobile)?\b|\bcars?\b)/i,certificate:/Certificate of Automobile Insurance|[a-z,] Certificate\b(?! of )/};
const gateOf=w=>{const k=w.toLowerCase();return GATE[k]||GATE[k.replace(/s$/,"")]||GATE[k.replace(/es$/,"")]};   // plurals use their singular's gate
// an answered option is a button too, but its words get their dotted lines like the explanation's (task 393)
const SKIP="h1,h2,h3,h4,h5,svg,script,style,textarea,input,select,option,abbr,a,button:not(.qcard.done .opt),label,summary,nav,code,title,.sr,.cvsr,.abx,.abtip,.qfig,.figdef,.fgb,.spx,.opts[data-noabbr],#fcard,#v-laws,#v-sources,[data-nogloss],.wy,.k";
const WHOLE=".sp,.explain,.qtext,.opt,.mbody,.legend,.wn";   // a picture, an explanation, a question or one answer is one block
const BLOCK="p,li,td,th,dd,figcaption,div";
let FORMS=null,RE=null;
const bare=t=>String(t||"").replace(/\s*\([^)]*\)/g,"").trim();
function build(){FORMS=new Map();BARE=null;
  // forms: the name, its words after "Name:", a glossary topic's own label (think.js keys are codes, not words); a name that pairs two
  // terms gives each part that is itself a term: "Replacement cost vs ACV" (two words or more), "Burglary, robbery" (only the PART list)
  GLOSSARY.all().forEach(e=>{const fs=[];const nm=e.name,a=/:\s*(.+)$/.exec(nm);fs.push(bare(nm.replace(/:.*$/,"")));if(a)fs.push(bare(a[1]));if(e.src==="topics")e.alt.forEach(x=>fs.push(bare(x)));
    fs.slice().forEach(f=>{if(/\?$/.test(f))return;f.split(/ vs /).forEach(x=>{x=x.trim();if(x!==f&&(x.split(" ").length>=2||PART.has(x.toLowerCase())))fs.push(x)});f.split(/, /).forEach(x=>{x=x.trim();if(x!==f&&PART.has(x.toLowerCase()))fs.push(x)})});
    fs.forEach(f=>{f=f.replace(/[?.]$/,"").trim();const k=f.toLowerCase();
      if(!f||f.length<4||f.split(" ").length>4||STOP.has(k)||/^section \d/.test(k)||/[$:·;]/.test(f)||/^[A-Z0-9&.\-/ ]+$/.test(f)||/\d{3}/.test(f))return;
      if(!FORMS.has(k))FORMS.set(k,e);
      if(/[^s]s$/.test(k)&&k.length>5&&!FORMS.has(k.slice(0,-1)))FORMS.set(k.slice(0,-1),e)})});   // "Statutory conditions" also names "statutory condition"
  ["required","carried"].forEach(k=>{const e=GLOSSARY.all().find(x=>x.name==="Insurance "+k);if(e)FORMS.set(k,e)});
  // task 380: the hard words (hard.js), each form once; a glossary word keeps its own entry
  if(window.HARDWORDS)HARDWORDS.forms().forEach(([k,e])=>{if(!FORMS.has(k))FORMS.set(k,e)});
  // the short way the text often says a term whose entry has the full name (task 266 list): the same glossary line
  [["income replacement","Income Replacement Benefit"],["catastrophic","Catastrophic impairment"]].forEach(([k,n])=>{const e=GLOSSARY.all().find(x=>bare(x.name.replace(/^.*:\s*/,"")).toLowerCase()===n.toLowerCase()||bare(x.name).toLowerCase()===n.toLowerCase());if(e&&!FORMS.has(k))FORMS.set(k,e)});
  const keys=[...FORMS.keys()].sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/'/g,"['’]").replace(/-/g,"[- ]?"));
  RE=new RegExp("(?<![\\w-])("+keys.join("|")+")(?:s|es)?(?![\\w-])","gi")}
const seen=new WeakMap();
let BARE=null;   // keys without hyphens or spaces: "DCPD deductible" is "DC-PD deductible" (the match allows either)
function entryOf(m){const k=m.toLowerCase().replace(/’/g,"'");if(FORMS.has(k))return FORMS.get(k);
  for(const x of [k.replace(/es$/,""),k.replace(/s$/,""),k.replace(/ /g,"-"),k.replace(/-/g," "),k.replace(/-/g,"")])if(FORMS.has(x))return FORMS.get(x);
  if(!BARE){BARE=new Map();FORMS.forEach((e,x)=>{const b=x.replace(/[- ]/g,"");if(!BARE.has(b))BARE.set(b,e)})}
  for(const x of [k,k.replace(/es$/,""),k.replace(/s$/,"")]){const b=x.replace(/[- ]/g,"");if(BARE.has(b))return BARE.get(b)}return null}
/* task 489: "policy" and "claim" get their dotted line once, at their first use in Lesson 1 */
const basicSeen=new Set();let L1=null;
function firstLesson(p,e){if(basicSeen.has(e))return false;if(!L1)L1=[...document.querySelectorAll("#v-course details.lesson")].find(d=>/^1\./.test(((d.querySelector("summary h3")||{}).textContent||"").trim()));if(!L1||!L1.contains(p))return false;basicSeen.add(e);return true}
function doText(tn){const p=tn.parentElement;if(!p||p.closest(SKIP))return;if(p.closest("#mockUI")&&!p.closest("details.miss,.mres"))return;
  const s=tn.nodeValue;if(!s||s.length<4)return;RE.lastIndex=0;if(!RE.test(s))return;RE.lastIndex=0;
  const block=p.closest(WHOLE)||p.closest(BLOCK)||p,bt=block.textContent;let done=seen.get(block);if(!done){done=new Set();seen.set(block,done)}
  const frag=document.createDocumentFragment();let last=0,m,any=false;
  while((m=RE.exec(s))){const w=m[0],e=entryOf(m[1]);if(!e||done.has(e))continue;if(e.basic&&!firstLesson(p,e))continue;const g=gateOf(m[1]);if(g&&!g.test(bt))continue;
    if(bt.includes(e.meaning.slice(0,30)))continue;   // the glossary line itself is here
    if(/^coverage [a-h]$/i.test(m[1])&&e.d==="hab"&&/\bCGL\b/.test(bt))continue;   // a CGL coverage letter, not a home one
    frag.append(s.slice(last,m.index));const a=document.createElement("abbr");a.className="ab gl";abMean(a,e.meaning);a.dataset.g=e.name;a.textContent=w;frag.append(a);
    last=m.index+w.length;done.add(e);any=true}
  if(!any)return;frag.append(s.slice(last));tn.replaceWith(frag)}
function run(root){if(!root)return;if(!RE)build();if(root.nodeType===3){doText(root);return}if(root.nodeType!==1||(root.closest&&root.closest(SKIP)))return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),list=[];let n;while((n=w.nextNode()))list.push(n);list.forEach(doText)}
let q=new Set(),t=0;const soon=n=>{q.add(n);if(!t)t=setTimeout(()=>{t=0;const l=[...q];q=new Set();l.forEach(x=>{if(x.isConnected)run(x)})},60)};
function start(){const g=[...document.querySelectorAll("details.lesson")].find(d=>/Abbreviations and names/.test((d.querySelector("summary")||{}).textContent||""));if(g)g.setAttribute("data-nogloss","");
  run(document.body);
  new MutationObserver(ms=>ms.forEach(m=>{if(m.type==="attributes"){if(!m.target.hasAttribute("data-noabbr"))soon(m.target);return}
    m.addedNodes.forEach(x=>{if(x.nodeType===1||x.nodeType===3)soon(x)})})).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["data-noabbr"]})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
// entry(word, its block's text): what its dotted line opens there; a gated everyday word ("required", "upset") only where its gate holds
const gateOk=(w,bt)=>{const g=gateOf(w)||gateOf(w.replace(/es$|s$/,""));return !g||g.test(bt||"")};
window.GLOSSLINK={run,forms:()=>{if(!RE)build();return FORMS},rx:()=>{if(!RE)build();return new RegExp(RE.source,"gi")},gateOk,
  entry:(t,bt)=>{if(!RE)build();t=String(t||"").trim().replace(/\s+/g," ");return gateOk(t,bt)?entryOf(t):null}};
})();
