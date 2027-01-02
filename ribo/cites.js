/* Cite links: section cites in the text ("s. 19 (3)", "1.7.3", "OAP 1, 6.4.2", "Section 6, DCPD", "sections 3 to 7")
   become links. Hover (mouse) or first tap (touch) shows a small box with the document, section, title and a short summary;
   a click (or "Open") shows the section in the side panel: OAP 1 as its PDF; the other laws (no PDF here) as their Laws-tab text,
   scrolled to the section and highlighted ("Open in Laws"). A section the Laws tab has no rule for gets no button.
   No give-aways: question stems and answer options get links only after the answer (mock exams: only on the review).
   Data: src/cites-<law>.json ({law, sec, title, summary, quote?}); src/terms-oap.json for the Term panel. */
(function(){
const LAWS={oap:{name:"OAP 1",doc:"oap1"},sabs:{name:"SABS"},fdr:{name:"Fault Determination Rules (Reg. 668)"},rib:{name:"RIB Act"},reg991:{name:"Reg. 991"},bylaw:{name:"By-Law No. 3"},ins:{name:"Insurance Act",url:"https://www.ontario.ca/laws/statute/90i08"}};
const IDX={};let TERMS={},ready=null;
const norm=s=>String(s).toLowerCase().replace(/\s+/g,"");
function load(){return ready=ready||Promise.all(Object.keys(LAWS).filter(l=>l!=="bylaw").map(l=>fetch("src/cites-"+l+".json").then(r=>r.ok?r.json():[]).catch(()=>[])))
  .then(ls=>{ls.flat().forEach(c=>{if(c&&c.law&&c.sec)IDX[c.law+"|"+norm(c.sec)]=c});return fetch("src/terms-oap.json").then(r=>r.ok?r.json():{}).catch(()=>({}))})
  .then(t=>{TERMS=t||{}})}
// the Insurance Act (task 475b): only the sections in cites-ins.json; "148, conditions 6 and 9" shows both conditions
const insFind=sec=>{const [s,c]=String(sec).split(/,?\s*\(?conditions?\s*/i),l=((c||"").match(/\d+/g)||[]).map(n=>IDX["ins|"+norm(s)+"c"+n]).filter(Boolean);
  return l.length?{title:l.map(x=>x.title).join("; "),summary:l.map(x=>x.summary).join("\n")}:IDX["ins|"+norm(s)]||null};
function find(law,sec){if(law==="ins")return insFind(sec);let k=norm(sec);
  for(;;){if(IDX[law+"|"+k])return IDX[law+"|"+k];
    if(/,(?:para(?:graph)?\.?|rule)[\d.]+$/.test(k))k=k.replace(/,(?:para(?:graph)?\.?|rule)[\d.]+$/,"");   // its section's card
    else if(/\([^()]*\)$/.test(k))k=k.replace(/\([^()]*\)$/,"");else if(law==="oap"&&/\.\d+$/.test(k))k=k.replace(/\.\d+$/,"");else return null}}

const css=`
a.cite{color:inherit;text-decoration:underline dotted;text-decoration-color:var(--accent);text-underline-offset:3px;cursor:pointer}
a.cite:hover,a.cite:focus-visible{color:var(--accent)}
.citepop{position:fixed;z-index:90;max-width:min(340px,calc(100vw - 20px));background:var(--paper);color:var(--ink);border:1px solid var(--line);border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.18);padding:10px 12px;font:15px/1.4 var(--body)}
.citepop b{display:block;font:700 15px var(--display)}
.citepop .ct{color:var(--muted);font-size:13px;margin:0 0 4px}
.citepop p{margin:4px 0 0}
.citepop button{margin-top:8px;min-height:40px;padding:4px 14px;border:1px solid var(--accent);border-radius:999px;background:var(--accent);color:var(--paper);font:600 14px var(--body);cursor:pointer}
.citelist{font-size:14px;color:var(--muted);margin:6px 0 0}
.citepic{margin:6px 0 2px} .citepic svg{display:block;width:100%;height:auto;max-height:200px}
.termsrc{align-self:flex-start;display:inline-flex;gap:6px;align-items:center;min-height:40px;padding:6px 12px;border:1px solid var(--line);border-radius:999px;background:var(--paper);color:var(--accent);font:600 14px var(--body);cursor:pointer}
`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

/* ---------- find cites in text ---------- */
const LAWRX="(OAP|SABS|Statutory Accident Benefits|Reg(?:ulation)?\\.?\\s?668|Fault Determination Rules|RIB Act|Registered Insurance Brokers Act|Reg(?:ulation)?\\.?\\s?991|By-?Laws?)";
const RX=new RegExp(LAWRX+
  "|\\b(Sections?)\\s+(\\d)\\b(?:\\s*(?:to|and|–|-)\\s*(\\d)\\b)?"+
  "|\\b(?:ss?\\.|subsection|section)\\s*(\\d+(?:\\.\\d+)*)((?:\\s?\\([0-9a-z.]+\\))*(?:,?\\s*(?:para(?:graph)?\\.?|rule)\\s*\\d+(?:\\.\\d+)?\\b)?)"+   // "s. 14, para. 5" keeps its para (the law view lights that rule)
  "|(?<![\\d$.,\\w])(\\d\\.\\d{1,2}(?:\\.\\d{1,2})?)(?![\\d%]|\\s?(?:minutes|seconds|hours|%|percent))((?:\\s?\\([0-9a-z.]+\\))*)","gi");
const lawOf=t=>/^OAP/i.test(t)?"oap":/SABS|Statutory/i.test(t)?"sabs":/668|Fault/i.test(t)?"fdr":/RIB Act|Registered/i.test(t)?"rib":/991/.test(t)?"reg991":"bylaw";
const SKIP="a,button,select,option,textarea,script,style,svg,abbr .abx,.abx,.cite,.citepop,[data-nocite],h1,h2,h3,summary";
const BLOCK="p,li,td,th,dd,figcaption,.explain,.what,.cap,div";
// a bare number right after a Statutory Condition or the Exam Rules is theirs, not an OAP section: "Stat. Cond. 11 (1.2)", "Exam Rules 3.3, 3.7" (task 254)
const NOTOAP=/(?:Stat(?:utory)?\.?\s*Cond(?:ition)?s?\.?|Exam\s+Rules?)\s*(?:\d+(?:\.\d+)*|[\s(),;]|and|or|to|–|-)*$/i;

function scan(root,defLaw){if(!root)return;defLaw=defLaw===undefined?lawFor(root):defLaw;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>!n.nodeValue.trim()||n.parentElement.closest(SKIP)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  const nodes=[];while(w.nextNode())nodes.push(w.currentNode);
  let law=null,block=null,before="";
  for(const n of nodes){const b=n.parentElement.closest(BLOCK);if(b!==block){block=b;law=defLaw;before=""}
    const t=n.nodeValue;RX.lastIndex=0;let m,last=0,parts=[];
    while((m=RX.exec(t))){
      if(m[1]){law=lawOf(m[1]);continue}
      let L=law,sec,label=m[0];
      if(m[2]){if(L&&L!=="oap")continue;L="oap";sec="Section "+m[3]}                       // "Section 6", "sections 3 to 7" (links the first)
      else if(m[5]){const bf=(before+t.slice(0,m.index)).slice(-60);
        if(/Insurance Act,?\s*(?:s\.\s*\d+\s*(?:and|,)\s*)?$/i.test(bf)){sec=m[5]+(m[6]||"");if(/Automobile Insurance Act/i.test(bf)||!find("ins",sec))continue;L="ins";   // this cite only: a bare "s. 10 (1)" after it is still its own law's
          const c=t.slice(m.index+label.length).match(/^(?:, conditions? \d+(?:(?:, | and )\d+)*| \(conditions? \d+(?:(?:, | and )\d+)*\))/i);if(c){label+=c[0];sec+=c[0].replace(/[()]/g,"");RX.lastIndex=m.index+label.length}}
        else{if(!L||L==="bylaw")continue;sec=(m[5]+(m[6]||"")).trim()}}   // "s. 19 (3)": needs a law named before it
      else if(m[7]){if(L&&L!=="oap")continue;if(/para\.?\s*$/i.test(t.slice(Math.max(0,m.index-6),m.index)))continue;
        if(!L&&!/[(,]\s*$/.test(t.slice(Math.max(0,m.index-3),m.index)))continue;           // a bare "1.7.3" counts only after "OAP" or inside brackets
        if(NOTOAP.test((before+t.slice(0,m.index)).slice(-60)))continue;
        L="oap";sec=(m[7]+(m[8]||"")).trim()}
      else continue;
      if(L!=="oap"&&!find(L,sec))continue;                                                   // other laws: only sections we can explain
      parts.push([m.index,m.index+label.length,L,sec]);}
    before=(before+t).slice(-60);
    if(!parts.length)continue;
    const f=document.createDocumentFragment();
    for(const [a,z,L,sec] of parts){if(a>last)f.appendChild(document.createTextNode(t.slice(last,a)));
      const el=document.createElement("a");el.className="cite";el.href="#";el.dataset.law=L;el.dataset.sec=sec;el.textContent=t.slice(a,z);f.appendChild(el);last=z}
    if(last<t.length)f.appendChild(document.createTextNode(t.slice(last)));n.replaceWith(f)}}

// inside a Practice question, a bare "s. 19 (3)" belongs to the question's own law
function lawFor(root){try{if(root.closest("#quiz")&&typeof deck!=="undefined"&&deck[i]){const l=deck[i].law;return {sabs:"sabs",fdr:"fdr",rib:"rib",reg991:"reg991",oap:"oap"}[l]||null}}catch(e){}return null}
// after an answer: the cites in the question and its options (they are buttons, so no links inside them) listed under the explanation
function citeList(){const quiz=document.querySelector("#quiz"),fb=quiz&&quiz.querySelector(".fb");if(!fb||fb.querySelector(".citelist")||!answeredNow())return;
  const tmp=document.createElement("div");tmp.textContent=[...quiz.querySelectorAll(".qtext,.opts button")].map(x=>[...x.childNodes].map(c=>c.textContent).join(" ")).join(" · ");   // keep the A-D badge apart from the text
  scan(tmp,lawFor(quiz));
  const seen=new Set(),as=[...tmp.querySelectorAll("a.cite")].filter(a=>{const k=a.dataset.law+a.dataset.sec;if(seen.has(k))return false;seen.add(k);return true});
  if(!as.length)return;const p=document.createElement("p");p.className="citelist";p.textContent="In this question: ";
  as.forEach((a,k)=>{if(k)p.append(" · ");a.textContent=(LAWS[a.dataset.law]||{}).name&&a.dataset.law!=="oap"?`${LAWS[a.dataset.law].name} s. ${a.dataset.sec}`:/^section/i.test(a.dataset.sec)?a.dataset.sec:`OAP 1, ${a.dataset.sec}`;p.append(a)});
  const ex=fb.querySelector(".explain");(ex||fb).after(p)}

/* ---------- where links are allowed (no give-aways) ---------- */
const answeredNow=()=>{try{return typeof answered!=="undefined"&&answered}catch(e){return false}};
const mockDone=()=>{try{return typeof mock!=="undefined"&&mock&&mock.done}catch(e){return false}};
const R="#v-night .nbody,#v-last .nbody,details.lesson .body,#fback,#side .sidecard,#side .sidefull,#side .sidenote,#quiz .fb,#quiz .qtext,#quiz .opts,#mockUI";
const allowed=r=>r.matches("#quiz .qtext,#quiz .opts")?answeredNow():r.matches("#mockUI")?mockDone():true;
function rootsIn(n){const el=n&&(n.nodeType===1?n:n.parentElement);if(!el||!el.isConnected||el.closest(".cite,.citepop"))return [];
  const out=new Set();const c=el.closest(R);if(c)out.add(c);el.querySelectorAll&&el.querySelectorAll(R).forEach(x=>out.add(x));return [...out].filter(allowed)}
const dirty=new Set();let queued=false;
function rescan(nodes){(nodes||[document.body]).forEach(n=>rootsIn(n).forEach(r=>dirty.add(r)));if(queued)return;queued=true;
  requestAnimationFrame(()=>{queued=false;load().then(()=>{mo.disconnect();try{const l=[...dirty];dirty.clear();l.forEach(r=>scan(r));citeList();termButton()}finally{watch()}})})}
const mo=new MutationObserver(ms=>{const n=[];for(const m of ms){if(m.target.closest&&m.target.closest("#mockUI")&&!mockDone())continue;n.push(m.target)}if(n.length)rescan(n)});
const watch=()=>mo.observe(document.body,{childList:true,subtree:true});

/* ---------- popover ---------- */
const fine=matchMedia("(hover: hover) and (pointer: fine)");
let pop=null,popFor=null,hideT=0,showT=0;
function info(a){const L=a.dataset.law,c=find(L,a.dataset.sec),D=LAWS[L]||{name:L},whole=/^section/i.test(a.dataset.sec);
  return {L,c,head:`${D.name}, ${whole||/^stat/i.test(a.dataset.sec)?a.dataset.sec:"s. "+a.dataset.sec}`,pdf:L==="oap"}}
function show(a){const x=info(a);clearTimeout(hideT);clearTimeout(showT);
  if(!pop){pop=document.createElement("div");pop.className="citepop";pop.setAttribute("role","tooltip");pop.setAttribute("data-noabbr","");pop.setAttribute("data-nocite","");document.body.appendChild(pop);
    pop.addEventListener("mouseenter",()=>clearTimeout(hideT));pop.addEventListener("mouseleave",()=>{hideT=setTimeout(hide,250)});
    pop.addEventListener("click",e=>{if(e.target.closest("button")&&popFor)open(popFor)})}
  const go=x.pdf?"Open in the document":x.L==="ins"?"Open on e-Laws":x.L==="bylaw"?"Where to read it":window.SOURCE&&SOURCE.lawMatch&&SOURCE.lawMatch(x.L,a.dataset.sec)?"Open in Laws":"";
  const pic=sketch(x.L,a.dataset.sec);   // a picture of the rule (pics.js), when there is one: no gap when there isn't
  pop.innerHTML=`<p class="ct">${x.head}</p>${pic?`<div class="citepic">${pic}</div>`:""}${x.c?`<b>${esc(x.c.title||"")}</b>${String(x.c.summary||"").split("\n").map(l=>`<p>${esc(l)}</p>`).join("")}`:""}${go?`<button type="button">${go}</button>`:""}`;
  popFor=a;pop.hidden=false;const r=a.getBoundingClientRect(),pw=pop.offsetWidth,ph=pop.offsetHeight;
  let left=Math.min(Math.max(10,r.left),innerWidth-pw-10),top=r.bottom+6;if(top+ph>innerHeight-10)top=Math.max(10,r.top-ph-6);
  if(fine.matches)[left,top]=clear(a,r,left,pw,ph,top);
  pop.style.left=left+"px";pop.style.top=top+"px"}
function hide(){clearTimeout(showT);if(pop)pop.hidden=true;popFor=null}
// the mouse is on a number: its box, at once; while another number's box is open only after 0.15 s, so the mouse can cross a number on its way into that box
function over(a){clearTimeout(hideT);clearTimeout(showT);if(popFor&&popFor!==a&&pop&&!pop.hidden)showT=setTimeout(()=>{if(a.isConnected)show(a)},150);else show(a)}
// with a mouse: the box lies on no dotted word or number in the lines right under or over its own (within 48 px), or the mouse would run into the box on its
// way there. Under the word, else over it, else beside it, else past those lines. With no room for any of these it stays where it was
const DOTTED="a.cite,abbr.ab,.lwterm,[data-pw]";
function clear(a,r,left,pw,ph,top){const near=[...(a.closest("#side,.view")||document.body).querySelectorAll(DOTTED)].filter(e=>!a.contains(e)&&!e.contains(a)).flatMap(e=>[...e.getClientRects()])
    .filter(q=>q.width&&q.top<r.bottom+48&&q.bottom>r.top-48),on=(q,x)=>q.right>x&&q.left<x+pw,mine=near.filter(q=>on(q,left)),side=Math.max(10,Math.min(r.top-20,innerHeight-10-ph));
  return [[left,r.bottom+6],[left,r.top-ph-6],[r.right+6,side],[r.left-pw-6,side],
    [left,Math.max(r.bottom,...mine.filter(q=>q.top>=r.bottom-4).map(q=>q.bottom))+6],[left,Math.min(r.top,...mine.filter(q=>q.bottom<=r.top+4).map(q=>q.top))-ph-6]]
    .find(([x,y])=>x>=10&&x+pw<=innerWidth-10&&y>=10&&y+ph<=innerHeight-10&&!near.some(q=>on(q,x)&&q.bottom>y&&q.top<y+ph))||[left,top]}
const DOCOF={oap:"oap1",fdr:"reg668",rib:"ribact",reg991:"reg991",sabs:"sabs"};
function sketch(L,sec){try{const s=typeof window.picForCite==="function"&&picForCite(DOCOF[L]||L,String(sec||""));return typeof s==="string"&&/^\s*<svg[\s>]/i.test(s)?s:null}catch(e){return null}}
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
function open(a){const x=info(a);
  if(x.pdf&&window.SOURCE&&SOURCE.cite){hide();SOURCE.cite("oap1",a.dataset.sec,x.c&&x.c.quote);return}
  if(x.L==="ins"){hide();window.open(LAWS.ins.url,"_blank","noopener");return}   // the Act isn't on this site: Ontario's official copy
  if(x.L==="bylaw"&&window.SOURCE&&SOURCE.official){hide();SOURCE.official("bylaw",a.dataset.sec,a.isConnected?a:null);return}   // task 401: RIBO's by-laws aren't on this site: their official page
  if(window.SOURCE&&SOURCE.law&&SOURCE.law(x.L,a.dataset.sec,a.isConnected?a:null)){hide();return}   // its Laws-tab text, in the side panel
  if(a.isConnected)show(a)}   // the Laws tab has no rule for it: the box stays, with no button
// the Laws tab itself, at that law (Reg. 668: the crash player shows the cited rule); "Go to the Laws tab" in the side panel
function toLaws(L,sec){const c=find(L,sec),parts=String(sec).replace(/^section\s*/i,"").match(/[0-9a-z.]+/gi)||[];
  const at=[...(c&&c.at?[c.at]:[]),...parts.map((_,i)=>"lw-"+L+"-"+parts.slice(0,parts.length-i).join("-").replace(/[^A-Za-z0-9]+/g,"-")),
    "lw-"+L+"-map","lw-"+L+"-toc"].join("|");   // the entry's own anchor if given, else the section, else the top of that law's page
  const l=document.createElement("a");l.href="#laws";l.dataset.openLaw=L;l.dataset.at=at;l.dataset.sec=sec;l.hidden=true;document.body.appendChild(l);l.click();l.remove()}
document.addEventListener("mouseover",e=>{const a=e.target.closest&&e.target.closest("a.cite");if(a&&fine.matches)over(a)});
document.addEventListener("mouseout",e=>{const a=e.target.closest&&e.target.closest("a.cite");if(a&&fine.matches){clearTimeout(showT);hideT=setTimeout(hide,250)}});
let focT=0;document.addEventListener("focusin",e=>{const a=e.target.closest&&e.target.closest("a.cite");if(a){focT=performance.now();show(a)}});
document.addEventListener("click",e=>{const a=e.target.closest("a.cite");
  if(!a){if(pop&&!pop.hidden&&!e.target.closest(".citepop"))hide();return}
  e.preventDefault();if(fine.matches||popFor===a||a.closest("#v-night td,#v-last td"))open(a);else show(a)},true);   // a section number in a night table opens with one tap (task 401)
// task 252: inside an answered option (a disabled button) no click or mouse event arrives, only pointer events: the same tap and hover from those
let downC=null;const cIn=e=>{const a=e.target.closest&&e.target.closest("a.cite");return a&&a.closest("button:disabled,[disabled]")?a:null};
document.addEventListener("pointerdown",e=>{downC=cIn(e)},true);
document.addEventListener("pointerup",e=>{const a=cIn(e);if(!a||a!==downC)return;downC=null;e.preventDefault();if(fine.matches||popFor===a)open(a);else show(a)},true);
document.addEventListener("pointerover",e=>{if(e.pointerType!=="mouse"||!fine.matches)return;const a=cIn(e);if(a)over(a)},true);
document.addEventListener("pointerout",e=>{if(e.pointerType!=="mouse"||!fine.matches)return;if(cIn(e)){clearTimeout(showT);hideT=setTimeout(hide,250)}},true);
document.addEventListener("keydown",e=>{if(e.key==="Escape")hide()});
addEventListener("scroll",()=>{if(pop&&!pop.hidden&&!fine.matches)return;
  if(popFor&&popFor===document.activeElement&&performance.now()-focT<400){show(popFor);return}   // task 532: the page went to the link the Tab key reached: its box goes with it
  hide()},{passive:true,capture:true});

/* ---------- Term panel: "See it in OAP 1" ---------- */
function termButton(){const side=document.querySelector("#side");if(!side||side.hidden)return;
  const tab=side.querySelector('[data-stab="term"][aria-selected="true"]'),body=side.querySelector(".sidebody"),h=side.querySelector("#sideT");
  if(!tab||!body||!h||body.querySelector(".termsrc"))return;
  const key=Object.keys(TERMS).find(k=>k.toLowerCase()===h.textContent.trim().toLowerCase());if(!key)return;
  const sec=TERMS[key],b=document.createElement("button");b.type="button";b.className="termsrc";b.setAttribute("data-noabbr","");
  b.textContent=`📄 See it in OAP 1 (${/^section/i.test(sec)?sec:"s. "+sec})`;
  b.onclick=()=>{const c=find("oap",sec);window.SOURCE&&SOURCE.cite("oap1",sec,c&&c.quote)};body.prepend(b)}

// Practice: switch the question and options on once answered
if(typeof showAnswer==="function"){const _sa=showAnswer;showAnswer=function(){const r=_sa.apply(this,arguments);setTimeout(()=>rescan([document.querySelector("#quiz")]),0);return r}}
load().then(()=>{watch();rescan([document.body])});
// open a law section from elsewhere (the Source pane): same as clicking its cite link
async function openLaw(law,sec){await load();const a=document.createElement("a");a.className="cite";a.dataset.law=law;a.dataset.sec=sec;open(a)}
window.CITES={scan,find,load,citeList,openLaw,toLaws,sketch};
})();
