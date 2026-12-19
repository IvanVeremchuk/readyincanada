/* "Where this fits" maps you can touch (task 265). Under an answer, the map's boxes and chips that the site's glossary names (gloss.js) become
   buttons: hover (mouse) or tap shows the glossary's own line in one strip, full width, under the map (one at a time; a click or tap keeps it).
   The part the question is about glows when the map opens (the map's path names it, else the answer, else the question). The answer line and
   each "Why not the others" line light their own box when hovered, focused or tapped. Nothing is written here: names and lines are the glossary's. */
(function(){
"use strict";
if(!window.GLOSSARY)return;
const css=`.fmk{cursor:pointer;border-radius:8px;transition:box-shadow .2s ease,outline-color .2s ease;outline:2px solid transparent;outline-offset:2px}
text.fmk{outline:none}
.fmk:hover,.fmk:focus-visible{outline-color:color-mix(in srgb,var(--accent) 55%,transparent)}
.fmk.fon{box-shadow:0 0 0 3px #f5b335,0 0 14px 2px rgba(245,179,53,.55)}
text.fmk.fon{fill:#b07400;font-weight:800}
.fmk.fsel,.fmk.fwhy{outline:3px solid var(--accent);outline-offset:2px}
text.fmk.fsel,text.fmk.fwhy{fill:var(--accent);font-weight:800}
.figdef{margin:10px 0 4px;padding:10px 12px;border-left:4px solid var(--accent);border-radius:8px;background:color-mix(in srgb,var(--accent) 9%,var(--card));font-size:15px;line-height:1.45}
.figdef[hidden]{display:none}
.fwl{cursor:pointer;border-radius:6px} .fwl:hover,.fwl.fwon{background:color-mix(in srgb,var(--accent) 10%,transparent)}
.fighint{margin:6px 0 0;font-size:13px;color:var(--muted)}
@media (prefers-reduced-motion:reduce){.fmk{transition:none}}`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
const SKIP=".vote,.cap,.srcbtn,.figsrc,.abx,p.nope,.formula,.path,.figt,.acts,.figdef,.fighint,summary,button";
const label=el=>{const h=el.querySelector(":scope > b, :scope > strong")||el,c=h.cloneNode(true);if(c.querySelectorAll)c.querySelectorAll(".abx").forEach(x=>x.remove());return c.textContent.replace(/\s+/g," ").trim()};
// the parts of one map: elements whose own short label the glossary names; the same meaning nested keeps the outer box, different meanings keep the inner ones
function parts(root,d){let c=[];
  root.querySelectorAll("div,span,li,td,th,figure,text").forEach(e=>{if(e.closest(SKIP))return;
    // a box whose bold part is only a letter ("A") is named by its first span ("Bodily injury & property damage to others")
    const sp=e.querySelector(":scope > b + span");const ls=[label(e)].concat(sp?[sp.textContent.replace(/\s+/g," ").trim()]:[]);
    for(const l of ls){if(!l||l.length>48)continue;const g=GLOSSARY.find(l,{d});if(g){c.push({el:e,label:sp&&l!==ls[0]?l:l,g});break}}});
  c=c.filter(x=>!c.some(o=>o!==x&&o.el.contains(x.el)&&o.g===x.g));
  c=c.filter(x=>!c.some(o=>o!==x&&x.el.contains(o.el)));
  return c}
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
const has=(text,w)=>w&&new RegExp("(^|[^a-z0-9])"+esc(GLOSSARY.norm(w))+"($|[^a-z0-9])").test(GLOSSARY.norm(text));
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
  // the question's own part glows from the start
  const seg=String(path||"").split("›").pop().trim(),on=[seg,q&&q.o[q.a],q&&q.q].map(t=>about(ps,t)).find(k=>k>=0);
  if(on!=null&&on>=0)ps[on].el.classList.add("fon");box.dataset.fon=on>=0?ps[on].label:"";
  // the answer line and each "why not" line light their own part
  const card=box.closest(".qcard,details.miss");if(!card||!q)return;
  const lines=[];const ex=card.querySelector(".explain,.ex");
  if(ex){const lead=ex.querySelector(":scope > b");if(lead)lines.push([lead,q.o[q.a]]);ex.querySelectorAll(".wnl li").forEach(li=>lines.push([li,[...li.querySelectorAll(".wo")].map(x=>x.textContent).join(" ")||li.textContent]))}
  lines.forEach(([el,text])=>{const k=about(ps,text);if(k<0)return;el.classList.add("fwl");el.dataset.fk=k;
    lineEls.push(el);
    if(hover){el.addEventListener("mouseenter",()=>{hovLine=el;paint()});el.addEventListener("mouseleave",()=>{hovLine=null;paint()})}
    el.addEventListener("click",ev=>{if(ev.target.closest("a,button,abbr,.cite"))return;pinLine=pinLine===el?null:el;pinned=pinLine?k:-1;hovLine=null;paint()})})}
window.FIGMAP={wire,parts,about};
})();
