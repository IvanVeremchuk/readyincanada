/* "Where this fits" maps you can touch (task 265). Under an answer, the map's boxes and chips that the site's glossary names (gloss.js) become
   buttons: hover (mouse) or tap shows the glossary's own line in one strip, full width, under the map (one at a time; a click or tap keeps it).
   The part the question is about glows when the map opens (the map's path names it, else the answer, else the question). The answer line and
   each "Why not the others" line light their own box when hovered, focused or tapped. Names and lines are the glossary's, but for OWN below:
   boxes the glossary has only together, in one line for all of them (task 391). */
(function(){
"use strict";
if(!window.GLOSSARY)return;
const css=`.fmk{cursor:pointer;border-radius:8px;transition:box-shadow .2s ease,outline-color .2s ease;outline:2px solid transparent;outline-offset:0}
/* a box of an SVG picture is <g data-box> with its <rect> first: the ring goes on the rect, never on the words (task 391) */
g.fmk,g.fmk:hover,g.fmk:focus-visible,g.fmk.fsel,g.fmk.fwhy{outline:none;box-shadow:none}
g.fmk>rect:first-child{pointer-events:all;vector-effect:non-scaling-stroke}
.diagram g.fmk.fon>rect:first-child{stroke:var(--warn);stroke-width:4}
.diagram g.fmk:focus-visible>rect:first-child{stroke:var(--accent);stroke-width:4}
.diagram g.fmk.fsel>rect:first-child,.diagram g.fmk.fwhy>rect:first-child{stroke:var(--accent);stroke-width:5;fill:color-mix(in srgb,var(--accent) 9%,var(--card))}
.diagram g.fmk>rect.fbx:first-child{fill:transparent}
.fmk:hover,.fmk:focus-visible{outline-color:color-mix(in srgb,var(--accent) 55%,transparent)}
.fmk.fon{box-shadow:0 0 0 3px #f5b335,0 0 14px 2px rgba(245,179,53,.55)}
.fmk.fsel,.fmk.fwhy{outline:3px solid var(--accent);outline-offset:0}
.qfig .cap,.qfig .mcap{margin-top:10px}   /* room for the ring of the box above (task 391) */
.figdef{margin:10px 0 4px;padding:10px 12px;border-left:4px solid var(--accent);border-radius:8px;background:color-mix(in srgb,var(--accent) 9%,var(--card));font-size:15px;line-height:1.45}
.figdef[hidden]{display:none}
.fwl{cursor:pointer;border-radius:6px} .fwl:hover,.fwl.fwon{background:color-mix(in srgb,var(--accent) 10%,transparent)}
.fighint{margin:6px 0 0;font-size:13px;color:var(--muted)}
@media (prefers-reduced-motion:reduce){.fmk{transition:none}}`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
const SKIP=".vote,.cap,.srcbtn,.figsrc,.abx,p.nope,.formula,.path,.figt,.acts,.figdef,.fighint,summary,button";
/* task 391: boxes of one picture that the glossary names only together ("Surety bonds", "Water trio") each get their own line. Every line is
   the course's own words, its place noted; a plain string is the name of the glossary entry to use instead of the one the label finds.
   {picture title: {box label: [name, meaning, pattern] or "glossary name"}}. A picture's "whole" is the words that name all of it, not one box; its "heads" are the boxes a question is about first (the form, before its parts). */
const OWN={
 // Lesson "Commercial", In one minute ("Bonds have three parties"); the picture's own words; questions.js, "A surety bond involves three parties"
 "Surety bond: three parties":{whole:/surety bonds?/gi,
  "Principal":["Principal","Promises to do the work. Here, the contractor."],
  "Obligee":["Obligee","Is protected if the work isn't done. Here, the city or owner."],
  "Surety":["Surety","The bond company. It guarantees the work to the obligee. If it pays, it can recover the money from the principal."]},
 // topics.js, "Occurrence vs claims-made", one half each
 "Occurrence vs claims-made":{heads:["Occurrence","Claims-made"],
  "Occurrence":["Occurrence","Covers injury that happens during the policy, whenever the claim comes."],
  "Claims-made":["Claims-made","Covers claims made during the policy, for work after the retroactive date."]},
 // the picture's own list; topics.js, "Water trio"; the lesson's "Water" line
 "Water damage: covered or not?":{
  "Burst pipe":["Burst pipe","A sudden escape of water from plumbing. Usually covered.",/\bburst\b/i],
  "Sewer backup":["Sewer backup","Water comes up the floor drain or sump. A standard home policy doesn't cover it without an endorsement.",/\bsewer\b|\bsump\b/i],
  "Overland water":["Overland water","Flooding from outside: a river, a lake or heavy rain. A standard home policy doesn't cover it without an endorsement.",/\boverland\b/i],
  "Ground water":["Ground water","Water seeps in through the foundation. A standard home policy doesn't cover it without an endorsement.",/\bground water\b/i],
  "Slow leak over months":["Slow leak over months","A gradual leak, with rot or mould. Never covered.",/\bslow leak|\bgradual|\bseepage\b|\bmould\b|\brot\b/i]},
 // topics.js, "Broker, agent or direct writer?", one part each
 "Three ways insurance is sold":{
  "Broker":["Broker","Works for the client and places business with many insurers. Licensed by RIBO."],
  "Captive agent":["Captive agent","Works for the insurer and sells only one company. Licensed by FSRA."],
  "Direct writer":["Direct writer","An insurer selling straight to the public through its own staff, phone or website."]},
 // topics.js, "Peril vs hazard (physical, moral)", one part each
 "Peril or hazard?":{
  "Peril":["Peril","Causes the loss: fire, theft, wind."],
  "Hazard":["Hazard","Makes a loss more likely or worse. Physical hazard is a thing (oily rags, bad wiring). Moral hazard is about the person: dishonesty (inflating a claim) or carelessness (sometimes called morale hazard)."]},
 // the three forms from topics.js; the two kinds of cover from think.js
 "Policy forms: how wide is the coverage?":{heads:["Basic","Broad","Comprehensive"],"Basic":"Basic form: named perils","Broad":"Broad form","Comprehensive":"Comprehensive form: all risks","Named perils":"Named perils","All risks":"All risks","Building":"Coverage A: Dwelling"},
 // topics.js, "Mandatory accident benefits since July 2026"; think.js: optional benefits, catastrophic, and "Non-catastrophic" (mock exam 3, question 78)
 "Medical, rehab and attendant care limits":{
  "Standard (SABS s. 18 (3))":["Standard limit","Medical, rehabilitation and attendant care are mandatory, together for one accident: $65,000 plus HST, or $1,000,000 plus HST for a catastrophic injury (SABS s. 18 (3)). A minor injury has its own lower limit: $3,500 plus HST for medical and rehabilitation (s. 18 (1))."],
  "Optional, can be bought (SABS s. 28 (1))":"Optional benefits, s. 28 (1)",
  "Not catastrophic":["Not catastrophic","Any impairment that is not a catastrophic impairment. A minor injury is non-catastrophic too, but has its own lower limit."],
  "Catastrophic":"Catastrophic impairment"},
 // the box is OPCF 20; its words "rental car" found the rented-car topic. 16 and 17 are two boxes since task 425: topics.js, "16 / 17", one half each
 "Endorsements in four groups":{"20 rental car after loss":"OPCF 20: Coverage for Transportation Replacement",
  "16 suspend":["OPCF 16: Suspension of Coverage","Suspends coverage while the car is off the road, for example stored for winter.",/OPCF 16\b|suspend|suspension of coverage/i],
  "17 reinstate":["OPCF 17: Reinstatement of Coverage","Puts back the coverage that OPCF 16 suspended.",/OPCF 17\b|reinstat/i]}};
const nk=t=>GLOSSARY.norm(String(t||"").replace(/\u00ad/g,""));
const figTitle=root=>{const h=root.querySelector(".figt");if(!h)return "";const c=h.cloneNode(true);c.querySelectorAll(".abx").forEach(x=>x.remove());return c.textContent.replace(/\s+/g," ").trim()};
function ownOf(title){const o=OWN[title],m=new Map();if(!o)return m;
  Object.entries(o).forEach(([l,v])=>{if(l==="whole"||l==="heads")return;const g=Array.isArray(v)?{name:v[0],meaning:v[1],re:v[2]||null,own:1}:GLOSSARY.all().find(e=>e.name===v);if(g)m.set(nk(l),g)});return m}
const label=el=>{if(el.dataset.box)return el.dataset.box;const h=el.querySelector(":scope > b, :scope > strong")||el,c=h.cloneNode(true);if(c.querySelectorAll)c.querySelectorAll(".abx").forEach(x=>x.remove());return c.textContent.replace(/\s+/g," ").trim()};
// the parts of one map: elements whose own short label the glossary names; the same meaning nested keeps the outer box, different meanings keep the inner ones
function parts(root,d){let c=[];const own=ownOf(figTitle(root));
  root.querySelectorAll("div,span,li,td,th,figure,g[data-box]").forEach(e=>{if(e.closest(SKIP))return;
    // a box whose bold part is only a letter ("A") is named by its first span ("Bodily injury & property damage to others")
    const sp=e.querySelector(":scope > b + span");const ls=[label(e)].concat(sp?[sp.textContent.replace(/\s+/g," ").trim()]:[]);
    for(const l of ls){if(!l||l.length>48)continue;const g=own.get(nk(l))||GLOSSARY.find(l,{d});if(g){c.push({el:e.closest(".legend>div")||e,label:sp&&l!==ls[0]?l:l,g});break}}});
  c=c.filter(x=>!c.some(o=>o!==x&&o.el.contains(x.el)&&o.g===x.g));
  c=c.filter(x=>!c.some(o=>o!==x&&x.el.contains(o.el)));
  return c}
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
const has=(text,w)=>w&&new RegExp("(^|[^a-z0-9])"+esc(GLOSSARY.norm(w))+"($|[^a-z0-9])").test(GLOSSARY.norm(text).replace(/\bnon catastrophic\b/g,"not catastrophic"));
// which part a text is about: its label or glossary name in so many words beats the glossary's own pattern; a tie between two is no answer
function about(ps,text){if(!text)return -1;let best=-1,bs=0,tie=false;
  ps.forEach((p,k)=>{const s=has(text,p.label)?3+p.label.length/100:has(text,p.g.name)?2+p.g.name.length/100:p.g.re&&p.g.re.test(text)?1:0;
    if(s>bs){bs=s;best=k;tie=false}else if(s&&s===bs&&p.g!==ps[best].g)tie=true});
  return tie&&bs<2?-1:best}
function wire(box,q,path){if(!box||box.__fm)return;box.__fm=1;const ps=parts(box,q&&q.d);if(!ps.length)return;
  // task 275: a tap anywhere on a box is the box's: no abbreviation or glossary link inside it (their tap opened the side panel instead);
  // the spelled-out name stays as plain text, and neither helper may add them again
  box.setAttribute("data-noabbr","");box.setAttribute("data-nogloss","");
  ps.forEach(p=>p.el.querySelectorAll("abbr").forEach(a=>a.replaceWith(document.createTextNode(a.textContent))));
  const def=document.createElement("div");def.className="figdef";def.setAttribute("aria-live","polite");def.hidden=true;
  const hint=document.createElement("p");hint.className="fighint";hint.textContent=matchMedia("(hover:hover)").matches?"Point at or click a box for its meaning.":"Tap a box for its meaning.";
  const acts=box.querySelector(":scope > .acts");box.insertBefore(hint,acts);box.insertBefore(def,acts);
  let pinned=-1,pinLine=null,hovLine=null;const lineEls=[];   // a box or a line kept by a click or tap; a line under the mouse
  const paint=()=>{const L=hovLine||pinLine;lineEls.forEach(x=>x.classList.toggle("fwon",x===L));ps.forEach((p,j)=>p.el.classList.toggle("fwhy",!!L&&j===+L.dataset.fk));
    show(L?+L.dataset.fk:pinned)};
  const show=k=>{ps.forEach((p,j)=>{p.el.classList.toggle("fsel",j===k);p.el.setAttribute("aria-pressed",String(j===k))});
    if(k<0){def.hidden=true;def.textContent="";return}def.hidden=false;def.textContent="";const b=document.createElement("b");b.textContent=ps[k].g.name+":";def.append(b," "+ps[k].g.meaning)};
  const hover=matchMedia("(hover:hover)").matches;
  ps.forEach((p,k)=>{const e=p.el;e.classList.add("fmk");e.setAttribute("tabindex","0");e.setAttribute("role","button");e.setAttribute("aria-pressed","false");e.dataset.fk=k;
    if(hover){e.addEventListener("mouseenter",()=>show(k));e.addEventListener("mouseleave",paint)}
    const pick=ev=>{ev.preventDefault();ev.stopPropagation();pinned=pinned===k?-1:k;pinLine=null;paint()};
    e.addEventListener("click",pick);e.addEventListener("keydown",ev=>{if(ev.key==="Enter"||ev.key===" ")pick(ev)})});
  // a picture with buttons in it is a group: inside role=img a screen reader would not reach them (task 391)
  box.querySelectorAll("svg[role=img]").forEach(v=>{if(v.querySelector(".fmk"))v.setAttribute("role","group")});
  // the question's own part glows from the start: the map's path names it, else the answer, else the question. Words that name the whole
  // picture ("surety bonds") or two of its boxes ("Occurrence vs claims-made") point at no box (task 391)
  const own=OWN[figTitle(box)]||{},labels=t=>{const l=[...new Set(ps.filter(p=>has(t,p.label)).map(p=>p.label.replace(/\u00ad/g,"")))];return l.filter(x=>!l.some(y=>y!==x&&has(y,x)))};
  const texts=[String(path||"").split("›").pop().trim(),q&&q.o[q.a],q&&q.q].map(t=>own.whole?String(t||"").replace(own.whole," "):String(t||""));
  let on=-1;
  if(own.heads)for(let j=1;j<3&&on<0;j++){const h=own.heads.filter(x=>has(texts[j],x));if(h.length===1)on=ps.findIndex(p=>p.label.replace(/\u00ad/g,"")===h[0])}
  for(let j=0;j<3&&on<0;j++){if(labels(texts[j]).length>1){if(j)break;continue}on=about(ps,texts[j])}
  if(on>=0)ps[on].el.classList.add("fon");box.dataset.fon=on>=0?ps[on].label:"";
  // the answer line and each "why not" line light their own part
  const card=box.closest(".qcard,details.miss");if(!card||!q)return;
  const lines=[];const ex=card.querySelector(".explain,.ex");
  if(ex){const lead=ex.querySelector(":scope > b");if(lead)lines.push([lead,q.o[q.a]]);ex.querySelectorAll(".wnl li").forEach(li=>lines.push([li,[...li.querySelectorAll(".wo")].map(x=>x.textContent).join(" ")||li.textContent]))}
  lines.forEach(([el,text])=>{const k=about(ps,text);if(k<0)return;el.classList.add("fwl");el.dataset.fk=k;
    lineEls.push(el);
    if(hover){el.addEventListener("mouseenter",()=>{hovLine=el;paint()});el.addEventListener("mouseleave",()=>{hovLine=null;paint()})}
    el.addEventListener("click",ev=>{if(ev.target.closest("a,button,abbr,.cite"))return;pinLine=pinLine===el?null:el;pinned=pinLine?k:-1;hovLine=null;paint()})})}
window.FIGMAP={wire,parts,about,own:()=>Object.keys(OWN).flatMap(t=>[...ownOf(t).values()].filter(g=>g.own))};
})();
