/* Loaded after the main script: tappable topic map, abbreviations spelled out, and a read-aloud guide. */
(function(){
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ================= lessons: find and open one ================= */
function lessonEl(n){return [...document.querySelectorAll("#v-course details.lesson")].find(d=>{const h=d.querySelector("summary h3");return h&&h.textContent.trim().startsWith(n+".")})}
// its title lands right below the sticky tabs (scroll-margin in index.html); it glides only inside the Course tab, and the keyboard goes on from there
function openLesson(n){const here=location.hash==="#course";location.hash="#course";setTimeout(()=>{const d=lessonEl(n);if(!d)return;d.open=true;
  d.scrollIntoView({block:"start",behavior:reduced||!here?"auto":"smooth"});d.querySelector("summary").focus({preventScroll:true})},90)}
window.openLesson=openLesson;
document.addEventListener("click",e=>{const a=e.target.closest("[data-lesson]");if(!a)return;e.preventDefault();openLesson(+a.dataset.lesson)});

/* ================= practice: a custom set from any topic item ================= */
let customPool=null,customLabel="",customAt="";   // customAt: the topic's place on the Map, for the way back
const _pool=pool;pool=function(){return topic==="custom"&&customPool?shuffle(customPool):_pool()};
const _bf=buildFilters;buildFilters=function(){_bf();if(!customPool)return;const sel=$("#topicSel");if(!sel)return;
  sel.prepend(new Option(`This topic: ${customLabel} (${customPool.length})`,"custom"));if(topic==="custom")sel.value="custom";
  if(typeof window.RSET_SUM==="function")RSET_SUM()};   // the phone's "Round settings" line was written before this option existed
function practiseSet(qs,label,at){customPool=qs;customLabel=label;customAt=at||"";topic="custom";setMode("practice");location.hash="#practice";buildFilters();start();setTimeout(()=>underNav(document.querySelector("#quiz .qcard")),60)}   // the first question just under the tab bar
// task 704: that topic, kept with an unfinished round (index.html saves it) and taken back after a reload
window.CUSTOM={get:()=>customPool?{ids:customPool.map(q=>q.id),label:customLabel,at:customAt}:null,
  set:c=>{if(!c||!Array.isArray(c.ids))return;const by=new Map(Q.concat(MQ).map(q=>[q.id,q])),qs=c.ids.map(id=>by.get(id)).filter(Boolean);if(!qs.length)return;customPool=qs;customLabel=String(c.label||"");customAt=/^(\d+\.\d+\.\d+|plan\.(?:m|q\.[a-z]+))$/.test(c.at)?c.at:"";topic="custom"}};
if(roundOf){CUSTOM.set(roundOf);buildFilters()}
const qText=q=>q.q+" "+q.o.join(" ");
function matches(f){const re=f.re||f,d=f.d;return Q.filter(q=>(!d||q.d===d)&&re.test(qText(q)))}
// task 702: a topic's own questions, for "Test me" on the map: its subject only, and its words in the question or in the right answer. A wrong answer that names the topic doesn't count
function ownQs(it,d,list=Q){const f=it[3],k=d+"|"+it[0],re=(typeof TOPICOWN!=="undefined"&&TOPICOWN[k])||f.re||f,also=typeof TOPICALSO!=="undefined"&&TOPICALSO[k];
  return list.filter(q=>{const t=q.q+" "+q.o[q.a];return q.d===d?re.test(t):!!also&&q.d===also[0]&&also[1].test(t)})}
// the topic's own box on the Map: its part opens, its line is shown
function openTopic(at){location.hash="#map";setTimeout(()=>{const b=document.querySelector(`#topicsMap .tchip[data-t="${at}"]`);if(!b)return;const f=b.closest("details");if(f)f.open=true;
  if(!b.classList.contains("on"))b.click();underNav(b);b.focus({preventScroll:true})},90)}
/* "Practise this" for one topic (Progress, Today, the night-before page): only its own questions, the number on the button (task 702). Fewer than three: the topic's
   line on the Map is offered beside it; none: only that */
const topicBtns=(own,at,go)=>[...(own.length?[[`Practise this (${own.length})`,go]]:[]),...(own.length<3?[["Read the topic",()=>openTopic(at)]]:[])];

/* ================= Progress: the 5 weakest spots, by topic-map item (task 118, #9) =================
   Uses the topic map's own question filters (topics.js): no new tags or facts. An item counts once you have 4+ answers on it
   (3+ different questions); items whose questions are almost the same as a weaker one already listed are skipped. */
function weakSpots(){const out=[],qIds=new Set(Q.map(q=>q.id)),mOnly=(typeof allQs==="function"?allQs():Q).filter(q=>!qIds.has(q.id));
  TOPICS.forEach((t,ti)=>t.groups.forEach((g,gi)=>g.items.forEach((it,ii)=>{const re=it[3].re||it[3],d=it[3].d,mq=mOnly.filter(q=>(!d||q.d===d)&&re.test(qText(q)));
    const pq=matches(it[3]);if(pq.length>80)return;   // too wide to be a "spot"
    let a=0,c=0,sn=0;
    pq.concat(mq).forEach(q=>{const s=stats[q.id];if(s&&s.s){sn++;a+=s.s;c+=s.c}});
    // the round: missed mock questions on this topic first, then the Practice questions as before
    const qs=mq.filter(needsReview).concat(pq);
    const own=()=>ownQs(it,t.d,mOnly).filter(needsReview).concat(ownQs(it,t.d));   // what its round may hold; the list itself is worked out as before (task 702)
    if(a>=4&&sn>=3)out.push({label:it[0],area:t.name,qs,pq,a,c,p:c/a,own,at:`${ti}.${gi}.${ii}`})})));
  out.sort((x,y)=>x.p-y.p||y.a-x.a);const pick=[];
  for(const w of out){if(w.p>=0.9)break;const ids=new Set(w.qs.map(q=>q.id));
    if(pick.some(o=>{const n=o.qs.filter(q=>ids.has(q.id)).length;return n>=0.8*Math.min(o.qs.length,w.qs.length)}))continue;   // mostly the same questions as a weaker item
    pick.push(w);if(pick.length===5)break}
  pick.forEach(w=>{w.own=w.own();w.btns=topicBtns(w.own,w.at,()=>practiseWeak(w))});return pick}
function renderWeak(){const v=document.getElementById("v-progress"),h=[...(v?v.querySelectorAll("h3"):[])].find(x=>x.textContent.trim()==="Accuracy by topic");if(!h)return;
  let box=document.getElementById("pWeak");if(!box){box=document.createElement("div");box.id="pWeak";h.before(box)}
  const ws=weakSpots();
  box.innerHTML=`<h3>Your weakest spots</h3>`+(ws.length?`<p class="cap">From the topic map, lowest accuracy first (only topics with 4 or more answers, practice and mocks).</p><div class="wkl"></div>`
    :`<p class="cap">Answer a few more questions (practice or a mock): a topic shows here once you have 4 or more answers on it and get under 90% right.</p>`);
  const l=box.querySelector(".wkl");ws.forEach(w=>{const p=Math.round(w.p*100),r=document.createElement("div");r.className="wkrow";
    r.innerHTML=`<span class="wkn"><b></b> <small></small></span><span class="track"><i class="${p<75?"low":""}" style="width:${p}%"></i></span><span class="num">${p}% <small>${w.c}/${w.a}</small></span><span class="wkb"></span>`;
    r.querySelector("b").textContent=w.label;r.querySelector("small").textContent=w.area;
    w.btns.forEach(([t,go])=>{const b=document.createElement("button");b.type="button";b.className="btn ghost";b.textContent=t;b.onclick=go;r.querySelector(".wkb").appendChild(b)});l.appendChild(r)})}
// one weak spot's round (Progress and Today): missed mock questions stay first, then this topic's misses, then the rest
function practiseWeak(w){const pq=w.own.filter(q=>Q.includes(q)),mm=w.own.filter(q=>!pq.includes(q));
  practiseSet(shuffle(mm).concat(shuffle(pq.filter(needsReview)),shuffle(pq.filter(q=>!needsReview(q))).sort((a,b)=>resting(a)-resting(b))),w.label,w.at)}
window.backToMap=()=>{if(/^plan/.test(customAt)){location.hash="#plan";return}if(customAt)openTopic(customAt);else location.hash="#map"};   // after a round of one question (index.html)
window.practiseSet=practiseSet;window.ownQs=ownQs;window.topicBtns=topicBtns;   // for the night-before page (night.js); practiseSet and ownQs: the day's plan (plan.js)
window.weakSpots=weakSpots;window.practiseWeak=practiseWeak;   // for Today's last-days plan (index.html finalDays)
if(typeof renderProgress==="function"){const _rp=renderProgress;renderProgress=function(){const r=_rp.apply(this,arguments);try{renderWeak()}catch(e){console.error(e)}return r}}

/* ================= topic map: every item is a button ================= */
function renderTopics(box,fold){if(!box)return;   // fold: the Map's topics are closed until the student opens one
  box.innerHTML=TOPICS.map((t,ti)=>`${fold?`<details class="branch d-${t.d}" data-fold="t-${t.d}"><summary class="bh">`:`<div class="branch d-${t.d}"><div class="bh">`}<b>${t.name}</b><span class="w">${t.w}% of the exam</span>${fold?"</summary>":"</div>"}<div class="wbar"><i style="width:${t.w}%"></i></div>`+
    t.groups.map((g,gi)=>`<div class="grp"><h4>${esc(g.h)}</h4><p class="gnote">${esc(g.note)}</p><div class="tchips">${g.items.map((it,ii)=>`<button type="button" class="tchip" data-t="${ti}.${gi}.${ii}">${esc(it[0])}</button>`).join("")}</div></div>`).join("")+(fold?"</details>":"</div>")).join("");
  box.addEventListener("click",e=>{const b=e.target.closest(".tchip");if(!b)return;
    const was=b.classList.contains("on");
    box.querySelectorAll(".tdet").forEach(x=>x.remove());box.querySelectorAll(".tchip.on").forEach(x=>{x.classList.remove("on");x.setAttribute("aria-expanded","false")});
    if(was)return;
    const [ti,gi,ii]=b.dataset.t.split(".").map(Number),g=TOPICS[ti].groups[gi],it=g.items[ii];
    const qs=ownQs(it,TOPICS[ti].d),label=it[0];   // task 702: a topic with few questions gets a short round, never its neighbours' questions
    const nx=g.items[ii+1]?[`${ti}.${gi}.${ii+1}`,g.items[ii+1][0]]:TOPICS[ti].groups[gi+1]?[`${ti}.${gi+1}.0`,TOPICS[ti].groups[gi+1].items[0][0]]:null;   // the way on from a topic with no question
    b.classList.add("on");b.setAttribute("aria-expanded","true");
    const d=document.createElement("div");d.className="tdet";
    d.innerHTML=`<b class="tt"></b><p></p><div class="rowbtns">${qs.length?`<button type="button" class="btn" data-act="test">Test me · ${qs.length} question${qs.length>1?"s":""} on this</button>`:""}${it[5]?`<button type="button" class="btn ghost" data-open-explainer="${it[5]}">Show me step by step</button>`:""}<button type="button" class="btn ghost" data-lesson="${it[4]}">Lesson ${it[4]}</button>${!qs.length&&nx?`<button type="button" class="btn ghost" data-act="next">Next: ${esc(nx[1])} ›</button>`:""}</div>${qs.length?"":`<p class="cap">No practice question on exactly this yet.</p>`}`;
    d.querySelector(".tt").textContent=it[1];
    {const fit=window.STEPS&&STEPS.capFit?STEPS.capFit(it[2],typeof TOPICSHORT!=="undefined"?TOPICSHORT[it[0]]:""):[it[2],""],tp=d.querySelector("p");tp.textContent=fit[0];   // task 317: over 35 words, a short form; the full line under "Details"
      if(fit[1]){const m=document.createElement("details");m.className="mtap";m.innerHTML="<summary>Details</summary><p></p>";m.querySelector("p").textContent=fit[1];tp.after(m)}}
    b.after(d);
    const tb=d.querySelector('[data-act="test"]');if(tb)tb.onclick=()=>practiseSet(qs,label,`${ti}.${gi}.${ii}`);const nb=d.querySelector('[data-act="next"]');if(nb)nb.onclick=()=>{const n=box.querySelector(`.tchip[data-t="${nx[0]}"]`);n.click();n.focus({preventScroll:true})};
    if(guide.on)return;d.scrollIntoView({block:"nearest",behavior:reduced?"auto":"smooth"})});
}
renderTopics($("#topicsMap"),true);renderTopics($("#topicsCourse"));
/* task 489: what the student opened or closed on the Map stays that way on this device. Only their own tap or key counts, not a fold opened by
   a search, a link or the read-aloud */
(()=>{const KEY="ribo-map-open",v=$("#v-map");if(!v)return;const get=()=>{const a=store.get(KEY,[]);return Array.isArray(a)?a:[]},on=get();
  v.querySelectorAll("details[data-fold]").forEach(d=>{d.open=on.includes(d.dataset.fold);
    d.querySelector("summary").addEventListener("click",()=>{const k=d.dataset.fold,a=get().filter(x=>x!==k);if(!d.open)a.push(k);store.set(KEY,a)})})})();   // a click comes before the fold moves: closed now means it opens

/* big-picture panel: "Learn it: Lesson 2" becomes a link */
const _bs=bigSelect;bigSelect=function(id,quiet){_bs(id,quiet);const c=$("#bigpanel .cap");if(!c)return;
  c.innerHTML=c.innerHTML.replace(/Lessons (\d) and (\d)/,'<a href="#course" data-lesson="$1">Lesson $1</a> and <a href="#course" data-lesson="$2">Lesson $2</a>').replace(/Lesson (\d)(?![^<]*<\/a>)/,'<a href="#course" data-lesson="$1">Lesson $1</a>')};
if(typeof bigSel!=="undefined")bigSelect(bigSel,true);

/* ================= abbreviations: spell them out everywhere ================= */
/* task 380: an underlined word's meaning is kept in data-mean (and aria-description, for screen readers), never in a title: a title made the
   browser's own tooltip show under the site's tip, the same words twice. abMean(el) reads it; abMean(el, text) sets it. */
window.abMean=(el,t)=>{if(t===undefined)return el&&el.dataset?el.dataset.mean||"":"";el.dataset.mean=t;el.setAttribute("aria-description",t);return t};
const ABBR={"RIB Act":"Registered Insurance Brokers Act","RIBO":"Registered Insurance Brokers of Ontario","FSRA":"Financial Services Regulatory Authority of Ontario",
 "CCIR":"Canadian Council of Insurance Regulators","CISRO":"Canadian Insurance Services Regulatory Organizations","IBAO":"Insurance Brokers Association of Ontario",
 "IBC":"Insurance Bureau of Canada","OAP 1":"Ontario Automobile Policy","OAP 4":"Ontario Garage Automobile Policy","OAP":"Ontario Automobile Policy",
 "OPCF":"Ontario Policy Change Form","SPF 6":"Standard Policy Form 6, non-owned automobile","SABS":"Statutory Accident Benefits Schedule",
 "DCPD":"Direct Compensation, Property Damage","MIG":"Minor Injury Guideline","FA":"Facility Association","MVACF":"Motor Vehicle Accident Claims Fund",
 "CAIA":"Compulsory Automobile Insurance Act","CVOR":"Commercial Vehicle Operator's Registration","MGA":"Managing General Agent","CGL":"Commercial General Liability",
 "BI":"Business Interruption","E&O":"Errors and Omissions","D&O":"Directors and Officers","ACV":"Actual Cash Value","RC":"Replacement Cost","ALE":"Additional Living Expense",
 "OHIP":"Ontario Health Insurance Plan","PIPEDA":"Personal Information Protection and Electronic Documents Act","CASL":"Canada's Anti-Spam Legislation",
 "CE":"Continuing Education","WETT":"Wood Energy Technology Transfer","GIO":"General Insurance OmbudService","FDR":"Fault Determination Rules",
 "3-D":"Dishonesty, Disappearance and Destruction","PACICC":"Property and Casualty Insurance Compensation Corporation","OSFI":"Office of the Superintendent of Financial Institutions",
 "CAIB":"Canadian Accredited Insurance Broker","WSIB":"Workplace Safety and Insurance Board","CIP":"Chartered Insurance Professional","FCIP":"Fellow Chartered Insurance Professional",
 "TLL":"Tenants' Legal Liability","EPL":"Employment Practices Liability","MTO":"Ministry of Transportation of Ontario","PCI":"Payment Card Industry","SIR":"Self-Insured Retention","ATV":"All-Terrain Vehicle"};
const keys=Object.keys(ABBR).sort((a,b)=>b.length-a.length).map(k=>k==="OPCF"?"OPCFs?(?: ?\\d{1,2}[A-Z]?(?: ?(?:/|and|or) ?\\d{1,2}[A-Z]?)?)?":k.replace(/[.*+?^${}()|[\]\\&-]/g,"\\$&"));
const ABRE=new RegExp("(^|[^\\w&-])("+keys.join("|")+")(?![\\w&-])","g");
const fullOf=m=>ABBR[m]||(m.startsWith("OPCF")?(/^OPCFs\b/.test(m)?"Ontario Policy Change Forms":"Ontario Policy Change Form"):"");
const SKIP="h1,svg,script,style,textarea,input,select,option,abbr,.abx,[data-noabbr],nav,code,title,.sr";
const NOEXP="#qres,.opt,.wnl .wo,.twl,#ffront,.split";   // underline only, never a spelled-out name: search results, option quotes, flashcard fronts, coloured bar segments
const BLOCK="p,li,td,th,h1,h2,h3,h4,summary,button,figcaption,label,.tdet,.qtext,.explain,.legend>div,div";
const seen=new WeakMap();
function processText(tn){const p=tn.parentElement;if(!p||p.closest(SKIP))return;const s=tn.nodeValue;ABRE.lastIndex=0;if(!ABRE.test(s))return;ABRE.lastIndex=0;
  const block=p.closest(BLOCK)||p,btext=block.textContent.toLowerCase();let done=seen.get(block);if(!done){done=new Set();seen.set(block,done)}
  const frag=document.createDocumentFragment(),noexp=!!p.closest(NOEXP);let last=0,m;
  while((m=ABRE.exec(s))){const ab=m[2],at=m.index+m[1].length,full=fullOf(ab);if(!full)continue;
    frag.append(s.slice(last,at));
    const el=document.createElement("abbr");el.className="ab";abMean(el,full);el.textContent=ab;frag.append(el);
    let after=s.slice(at+ab.length);const before=s.slice(0,at),key=ab.replace(/ ?\d.*$/,"");
    const poss=after.match(/^['’]s\b/);if(poss){el.textContent=ab+poss[0];after=after.slice(poss[0].length);ABRE.lastIndex+=poss[0].length}
    const explained=/^\s*\(/.test(after)||/\(\s*$/.test(before)||/^:\s*\w/.test(after)&&btext.includes(full.slice(0,18).toLowerCase())||btext.includes(full.toLowerCase());
    if(!explained&&!noexp&&!done.has(key)){const x=document.createElement("span");x.className="abx";x.dataset.k=key;x.textContent=" ("+full+")";frag.append(x);done.add(key)}
    last=at+el.textContent.length}
  if(!last)return;frag.append(s.slice(last));tn.replaceWith(frag)}
function processTree(root){if(root.nodeType===3){processText(root);return}if(root.nodeType!==1||root.closest&&root.closest(SKIP))return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),list=[];let n;while((n=w.nextNode()))list.push(n);list.forEach(processText)}
const glossary=[...document.querySelectorAll("details.lesson")].find(d=>/Abbreviations and names/.test(d.querySelector("summary").textContent));
if(glossary)glossary.setAttribute("data-noabbr","");
const _nc=nextCard;nextCard=function(){$("#fcard").toggleAttribute("data-noabbr",(deckKey==="abbr"||deckKey==="book"));_nc()};
$("#fcard").toggleAttribute("data-noabbr",(deckKey==="abbr"||deckKey==="book"));
const _sa=showAnswer;showAnswer=function(){_sa.apply(this,arguments);const c=$("#quiz .qcard");if(c)c.classList.add("done");
  const o=c&&c.querySelector(".opts[data-noabbr]");if(o&&!c.closest("#mockUI")){o.removeAttribute("data-noabbr");processTree(o);coverTerms(o)}};   // the meanings come back with the answer
const pending=new Set();let sched=false;
const mo=new MutationObserver(ms=>{ms.forEach(m=>m.addedNodes.forEach(n=>pending.add(n)));if(!sched){sched=true;requestAnimationFrame(flush)}});
function flush(){sched=false;mo.disconnect();pending.forEach(n=>{if(n.isConnected){const r=n.nodeType===3?n.parentElement:n;processTree(n);if(r&&r.isConnected){noticeKeys(r);coverTerms(r)}}});pending.clear();mo.observe(document.body,{childList:true,subtree:true})}
/* task 240: in anything about cancellation notice days, the two keys stand out: the REASON (missed payment / other reasons) and the METHOD
   (registered mail / in person / courier / e-mail), each method with a small icon. Bold and aria-hidden icons only: the words stay the same,
   so Read to me and its recorded clips are unchanged. Not in answer options or question stems (the quiz stays as it is). */
const NKI={reg:'<path d="M3 6h18v12H3z"/><path d="M3 7l9 6 9-6"/>',hand:'<path d="M8 12V6a1.5 1.5 0 0 1 3 0v5M11 5a1.5 1.5 0 0 1 3 0v6M14 6a1.5 1.5 0 0 1 3 0v6M8 11a1.5 1.5 0 0 0-3 0v3a7 7 0 0 0 7 7h1a5 5 0 0 0 5-5v-4"/>',
 truck:'<path d="M2 6h12v10H2zM14 9h4l3 3.5V16h-7z"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',mail:'<circle cx="12" cy="12" r="4"/><path d="M16 12v1.5a2.5 2.5 0 0 0 5 0V12a9 9 0 1 0-3.6 7.2"/>'};
const NKRE=/\b(registered mail|registered letter|in person|personal delivery|prepaid courier|courier|e-mail|email|electronic means|electronically|electronic|missed payments?|non-payment(?: of premium)?|any other reasons?|other reasons?|another reason)\b/gi;
const nkKind=t=>{t=t.toLowerCase();return /^regist/.test(t)?"reg":/person/.test(t)?"hand":/courier/.test(t)?"truck":/mail|electron/.test(t)?"mail":/payment/.test(t)?"pay":"oth"};
const NKSKIP="script,style,svg,textarea,input,select,option,.nk,.opts,.opt,.qtext,#mockUI .mq,#mockUI .mopts,code,title,[data-nonk]";
function noticeKeys(root){if(!root||(root.nodeType!==1&&root.nodeType!==3))return;const el=root.nodeType===3?root.parentElement:root;if(!el||el.closest&&el.closest(NKSKIP))return;
  const list=[];if(root.nodeType===3)list.push(root);else{const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode()))list.push(n)}
  list.forEach(tn=>{const s=tn.nodeValue;NKRE.lastIndex=0;if(!NKRE.test(s))return;const p=tn.parentElement;if(!p||p.closest(NKSKIP))return;
    const block=p.closest(BLOCK)||p,bt=block.textContent,ctx=(p.closest(".explain,.xpl,.xcap,.xtool,#fcard,.side,.lawsec,section,details,article,table")||block).textContent;
    if(!(/\bcancel|\bterminat|\bnotice/i.test(bt)||(/\bdays?\b/i.test(bt)&&/\bcancel|\bterminat/i.test(ctx))))return;
    const frag=document.createDocumentFragment();let last=0,m;NKRE.lastIndex=0;
    while((m=NKRE.exec(s))){frag.append(s.slice(last,m.index));const k=nkKind(m[0]),b=document.createElement("strong");b.className="nk nk-"+k;
      b.innerHTML=(NKI[k]?`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${NKI[k]}</svg>`:"");b.append(m[0]);frag.append(b);last=m.index+m[0].length}
    frag.append(s.slice(last));tn.replaceWith(frag)})}
/* task 240: the four Loss or Damage coverages are tappable terms like DCPD: the same underline and the same Term panel (with "See it in OAP 1"),
   never spelled out in the text. Meanings: OAP 1, 7.1.2 (and 7.3), in plain words. Only where the text is about cars. */
const COVER={"Collision or Upset":"Upset means your car tips or rolls over, for example it slides into a ditch and rolls. Loss or Damage choice C: pays when your car hits something, and when it upsets. Something includes the ground, things in or on it, and a car hooked to yours. Not offered if you elected out of DCPD. When DCPD also applies, it pays your at-fault %, and your deductible is the Collision deductible × your fault % (OAP 1, 7.1.2, 7.3).",
 "Comprehensive":"Loss or Damage choice B: pays for losses that Collision or Upset doesn't cover, such as fire, theft and the other Specified Perils, vandalism, missiles, and falling or flying objects (OAP 1, 7.1.2).",
 "Specified Perils":"Loss or Damage choice A: pays only for the causes on its list, such as fire, theft, lightning, windstorm, hail, rising water, earthquake, explosion, and riot or civil disturbance (OAP 1, 7.1.2).",
 "All Perils":"Loss or Damage choice D: Collision or Upset plus Comprehensive. It also covers theft of the car by someone in your household, or by an employee who drives, uses, services or repairs it (OAP 1, 7.1.2)."};
COVER.Collision=COVER["Collision or Upset"];
const CVRE=/\b(Collision or Upset|Collision|Comprehensive|[Ss]pecified [Pp]erils|All Perils)\b(?![\w-])/g,CVCTX=/Loss or Damage|Section 7|\bOAP|DCPD|\bauto|\bcars?\b|vehicle|Collision|All Perils|Specified Perils|\b7\.\d/i;
function coverTerms(root){if(!root||(root.nodeType!==1&&root.nodeType!==3))return;const el=root.nodeType===3?root.parentElement:root;if(!el||el.closest&&el.closest(SKIP))return;
  const list=[];if(root.nodeType===3)list.push(root);else{const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode()))list.push(n)}
  list.forEach(tn=>{const s=tn.nodeValue;CVRE.lastIndex=0;if(!CVRE.test(s))return;const p=tn.parentElement;if(!p||p.closest(SKIP+",.opts,a[href]"))return;
    const block=p.closest(BLOCK)||p,ctx=(p.closest(".explain,.xpl,.xtool,#fcard,.qcard,section,details,article,table")||block).textContent;
    if(!CVCTX.test(block.textContent.replace(CVRE,""))&&!CVCTX.test(ctx.replace(/\bComprehensive\b/g,"")))return;
    const frag=document.createDocumentFragment();let last=0,m;CVRE.lastIndex=0;
    while((m=CVRE.exec(s))){frag.append(s.slice(last,m.index));const a=document.createElement("abbr");a.className="ab cv";abMean(a,COVER[m[1]]||COVER["Specified Perils"]);a.textContent=m[1];frag.append(a);last=m.index+m[0].length}
    frag.append(s.slice(last));tn.replaceWith(frag)})}
processTree(document.body);noticeKeys(document.body);coverTerms(document.body);mo.observe(document.body,{childList:true,subtree:true});
/* spell each abbreviation out once per screen: in each visible tab (and the side panel) only the first visible spell-out shows;
   the rest keep the dotted underline (tap for the meaning). Progress has a switch for "always". */
let onceT=0;
function abxOnce(){onceT=0;const all=store.get("ribo-abbr","once")==="always";
  document.querySelectorAll(".view,.side").forEach(v=>{const used=new Set(),on=!v.hidden&&!all;
    v.querySelectorAll(".abx[data-k]").forEach(x=>{if(!on){x.classList.remove("rep");return}const host=x.parentElement;if(!host||!host.getClientRects().length)return;
      const k=x.dataset.k;x.classList.toggle("rep",used.has(k));used.add(k)})})}
window.abxOnce=abxOnce;   // explainers.js: before it scrolls to a picture story (task 818)
const abxSoon=()=>{if(!onceT)onceT=setTimeout(()=>requestAnimationFrame(abxOnce),120)};
new MutationObserver(abxSoon).observe(document.body,{childList:true,subtree:true});
document.addEventListener("toggle",abxSoon,true);addEventListener("hashchange",abxSoon);document.addEventListener("click",abxSoon,true);abxSoon();
/* Progress: "Spell out abbreviations: once per screen / always" */
(()=>{const v=document.getElementById("v-progress");if(!v)return;const p=document.createElement("p");p.className="abxset";p.dataset.noabbr="";
  p.innerHTML='Spell out abbreviations: <button type="button" class="chip" data-abx="once">Once per screen</button> <button type="button" class="chip" data-abx="always">Every time</button>';
  const sync=()=>{const m=store.get("ribo-abbr","once");p.querySelectorAll("[data-abx]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.abx===m)))};
  p.onclick=e=>{const b=e.target.closest("[data-abx]");if(!b)return;store.set("ribo-abbr",b.dataset.abx);sync();abxOnce()};sync();v.appendChild(p)})();
// tap an abbreviation (outside buttons) to see its full name
const tip=document.createElement("div");tip.className="abtip";tip.hidden=true;document.body.appendChild(tip);
document.addEventListener("click",e=>{const a=e.target.closest("abbr.ab");if(!a||a.closest("button")){tip.hidden=true;return}
  tip.textContent=a.textContent+": "+abMean(a);tip.hidden=false;const r=a.getBoundingClientRect();
  tip.style.left=Math.max(8,Math.min(innerWidth-tip.offsetWidth-8,r.left))+"px";tip.style.top=(r.bottom+window.scrollY+6)+"px"});
addEventListener("scroll",()=>{tip.hidden=true},{passive:true});

/* ================= read-aloud guide ================= */
const synth=window.speechSynthesis;
const RATES=[0.8,0.9,0.95,1,1.1,1.25];
const guide={stack:[],on:false,paused:false,steps:[],i:0,chunk:0,chunks:[],token:0,rate:+store.get("ribo-guide-rate",0.95)||0.95,cur:[]};
if(!RATES.includes(guide.rate))guide.rate=RATES.reduce((a,b)=>Math.abs(b-guide.rate)<Math.abs(a-guide.rate)?b:a);
window.guide=guide;
// novelty and old robotic voices (mostly macOS) are never offered
const ODD=/^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Junior|Ralph|Fred|Kathy|Deranged|Hysterical|Pipe Organ)\b/i;
const voiceScore=v=>(/en[-_]CA/i.test(v.lang)?2:/en[-_]US/i.test(v.lang)?1.5:/en[-_](GB|AU|IE|NZ)/i.test(v.lang)?1:0)+(/natural|neural|premium|enhanced|siri/i.test(v.name)?4:0)
  +(/Google US English|Samantha|Ava|Allison|Aria|Jenny|Nathan|Zoe|Evan|Joelle|Noelle/i.test(v.name)?2:0)+(v.localService?0.5:0)-(/compact|eloquence|^(Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/i.test(v.name)?3:0);
function voiceList(){if(!synth)return[];return synth.getVoices().filter(v=>/^en[-_]/i.test(v.lang)&&!ODD.test(v.name)).sort((a,b)=>voiceScore(b)-voiceScore(a)||a.name.localeCompare(b.name))}
function pickVoice(){const vs=voiceList();if(!vs.length)return null;const want=store.get("ribo-guide-voice","");return (want&&vs.find(v=>v.name===want))||vs[0]}
const TTS=window.riboTTS&&riboTTS.on()?riboTTS:null;   // recorded clips: null when they are switched off on this device (#tts=off)
const speakable=riboTTS.speakable;
// Chrome can drop an utterance sent soon after cancel(): no sound and no events (tasks 320, 348). So a line waits 250 ms after the last cancel
// and stays referenced. If it hasn't started 600 ms later and nothing is queued, it was dropped: it is sent again at once, with the default voice.
// One that is queued but silent 2.5 s later is cancelled and sent again. After three tries it reports "stalled": the reader then pauses on
// that line (never skips it), and ▶ tries again.
function synthCancel(){synth.cancel();synthCancel.at=Date.now()}
const GAP=250;
function talk(text,rate,live,onend,onerror){let tries=0,done=false;
  const send=()=>{if(done||!live())return;const wait=(synthCancel.at||0)+GAP-Date.now();if(wait>0){setTimeout(send,wait);return}
    const u=new SpeechSynthesisUtterance(text);u.rate=rate;const v=tries<1?pickVoice():null;if(v){u.voice=v;u.lang=v.lang}else u.lang="en-US";
    let went=false;const mine=()=>talk.u===u,more=()=>{if(++tries>2){done=true;onerror({error:"stalled"});return false}return true};
    u.onstart=()=>{went=true};
    u.onend=e=>{went=true;if(mine()&&!done){done=true;onend(e)}};
    u.onerror=e=>{went=true;if(e&&(e.error==="interrupted"||e.error==="canceled"))return;if(mine()&&!done){done=true;onerror(e)}};
    talk.u=u;if(synth.paused)synth.resume();synth.speak(u);
    setTimeout(()=>{if(went||done||!mine()||!live())return;
      if(!synth.speaking&&!synth.pending){if(more())send();return}   // dropped: nothing is queued, so send it again now
      setTimeout(()=>{if(went||done||!mine()||!live())return;if(more()){synthCancel();send()}},1900)},600)};
  send()}
const quiet=()=>{if(synth)synthCancel();if(TTS)TTS.stop();guide.clip=false};
// one sentence per chunk (short bits join the next one); very long sentences split at commas
function chunksOf(t){const parts=t.match(/[^.!?;]+[.!?;]*["')]?\s*/g)||[t];const out=[];let cur="";
  parts.forEach(p=>{cur+=p;if(cur.trim().length>=40){out.push(...splitLong(cur.trim()));cur=""}});
  if(cur.trim()){if(out.length&&cur.trim().length<40&&(out[out.length-1]+" "+cur).length<=230)out[out.length-1]+=" "+cur.trim();else out.push(cur.trim())}return out}
function splitLong(s){if(s.length<=230)return[s];const out=[];let cur="";s.split(/(?<=,)\s+/).forEach(p=>{if(cur&&(cur+" "+p).length>200){out.push(cur);cur=p}else cur=cur?cur+" "+p:p});if(cur)out.push(cur);return out}
// what a closed fold holds is not on screen, though some browsers still give it a size (task 830): only the fold's own title counts
const folded=el=>{for(let d=el.parentElement&&el.parentElement.closest("details");d;d=d.parentElement&&d.parentElement.closest("details"))if(!d.open&&!(d.querySelector(":scope > summary")||d).contains(el))return true;return false};
const visible=el=>!!(el&&el.isConnected&&el.getClientRects().length&&!folded(el));
function svgText(el){const svg=el.matches("svg")?el:el.querySelector("svg"),host=el.querySelector("[role=img]")||svg;let t="";
  if(svg){const ti=svg.querySelector("title"),de=svg.querySelector("desc");t=[ti?ti.textContent:svg.getAttribute("aria-label"),de&&de.textContent].filter(Boolean).join(". ")}
  if(!t&&host)t=host.getAttribute("aria-label")||"";
  if(!t&&svg)t="The picture shows: "+[...svg.querySelectorAll("text")].map(x=>x.textContent.trim()).filter(Boolean).join(", ").slice(0,300);
  return t}
function textFor(el,c){c=c||el;
  if(el.dataset&&el.dataset.say)return el.dataset.say;   // a line of the day's plan: its name only, the same words every day, so it can have a clip (task 830)
  if(el.matches(".diagram,.split"))return el.matches(".split")?el.getAttribute("aria-label")||c.textContent:svgText(c);
  if(el.matches("figure"))return [svgText(c),c.querySelector("figcaption")&&c.querySelector("figcaption").textContent].filter(Boolean).join(". ");
  if(el.matches("tr"))return [...c.cells].map(x=>x.textContent.trim()).filter(Boolean).join(": ");
  if(el.matches(".opt"))return (c.querySelector(".k+span")||c.lastChild).textContent;   // the answer's own words only: no "Option A" and no letter or number (task 259), and not the "Your answer" tag
  if(el.matches(".tchips"))return "Tap any of these to learn and test it: "+[...c.children].map(b=>b.textContent).join(", ")+".";
  if(el.matches(".legend>div")){const b=c.querySelector(".bdg");return (b?"Number "+b.textContent+": ":"")+[...c.childNodes].filter(n=>n!==b).map(n=>n.textContent).join("")}
  if(el.matches(".explain")){const its=[...c.querySelectorAll(".wnl li")].map(li=>[...li.querySelectorAll(".wo")].map(x=>x.textContent).join(" and ")+((li.querySelector(".wr")||{}).textContent||"")+".");   // the main reason first, then each wrong option in words
    if(its.length)return [(c.querySelector("b")||{}).textContent,(c.querySelector("b+span")||{}).textContent,"Why not the others.",...its].filter(Boolean).join(" ")}
  if(el.matches(".fback")&&c.querySelector(".fwhat"))return [...c.children].map(x=>x.textContent.trim()).filter(Boolean).map((t,k)=>k?t:t+".").join(" ");   // a flashcard back made of parts: what it is, its name, what it does
  return c===el?(el.innerText||el.textContent):c.textContent}
// the text a recorded clip is found by: the element's own words, without the spelled-out abbreviations and without styling (capitals, line breaks)
function keyText(el){const c=el.cloneNode(true);c.querySelectorAll(".abx,.yours,.wy").forEach(x=>x.remove());return speakable(textFor(el,c).replace(/\s+/g," ").trim())}
// a practice question is read from its data, so every line has a clip whatever order the options are in: the question, each answer's own words (one line each, so there is a pause between them; never "Option A" or the letter), then the verdict and the whole explanation
function qSteps(qc){const q=qc.__q,out=[{el:qc.querySelector(".qtext"),text:q.q,clips:[q.q]}];
  qc.querySelectorAll(".opts .opt").forEach(b=>{const t=q.o[+b.dataset.oi];out.push({el:b,text:t,clips:[t]})});
  const ex=qc.querySelector(".explain");
  if(ex){const lab=(ex.querySelector("b")||{}).textContent||"";
    out.push({el:ex,text:lab+" "+q.e,clips:/^Correct/.test(lab)?["Correct.",q.e]:[/^Not quite/.test(lab)?"Not quite. The correct answer is:":"The answer is:",q.o[q.a],q.e]})}
  out.forEach(s=>{s.q=s.vq=q});return out}
// an opened question of a result (a mock's, or a round's list of misses): the question, the right answer and the whole explanation, with the clips Practice uses (task 830).
// Before, its lines were read one by one, and none of them had a clip
function missSteps(d){const q=d.__q;return[{el:d.querySelector(".mq"),vq:q,text:q.q,clips:[q.q]},{vq:q,el:d.querySelector(".mbody"),text:"The answer is: "+q.o[q.a]+". "+q.e,clips:["The answer is:",q.o[q.a],q.e]}]}
// what the reader takes from a page with a question on it (task 830). The day's plan goes from the explanation to the next question, so its reading ends with the explanation.
// Elsewhere what stands under the explanation (a picture, the steps) is read too, in the question's own voice: when that is the recorded one, a line with no clip is left out (speak)
function qList(st,q,auto){let n=-1;st.forEach((s,k)=>{if(s.q===q)n=k});if(n<0)return st;const head=st.slice(0,n+1);return auto?head:head.concat(st.slice(n+1).map(s=>Object.assign({},s,{q,vq:q,under:true})))}
const mute=s=>!!(s&&s.under&&guide.qv.get(s.vq)&&!clipsFor(s));
const FIGKIDS=":is(h3,h4,p.cap) + div:not(.diagram,.legend,.branches,.bigmap,.tchips,.split,.faults,.traps,.onemin,.rowbtns,.bigpanel) > :not(button,input,select,.btn,.chip)";
const READ="h2,h3,h4,p,li,tr,.legend>div,.diagram,.faults figure,.split,.tchips,.tdet,.qtext,.opt,.explain,.maproot,#bigmap,.xpl,.onemin,.miss>.mbody,"+FIGKIDS;
const NOREAD="#scores,.modes,#practiceUI>.practicebar,nav,.searchbar,.rowbtns,.practicebar,#qres,thead,[data-noread],.gbar,.gvoice,#bigpanel,.navgrid,footer";
// pq: with the question under the day's picture (task 838); a lesson read as a lesson goes past it
function collect(root,pq){let c=[...root.querySelectorAll(READ)].filter(el=>visible(el)&&!el.closest(NOREAD)&&(pq||!el.closest(".picq"))&&!(el.closest("#bigmap")&&el.id!=="bigmap"));
  c=c.filter(el=>{const s=el.closest("summary"),d=s&&s.parentElement;return !(d&&!d.open)});
  // Practice or a mock with a question on screen: the reading ends with the question's own box (the options; once answered, the explanation and what is under it), not with the lists further down the page
  const qa=root.id==="v-practice"&&[...root.querySelectorAll("#quiz,#mockUI")].find(a=>visible(a)&&a.querySelector(".qcard"));
  if(qa)c=c.filter(el=>qa.contains(el)||!(qa.compareDocumentPosition(el)&4));
  // Cards: the card's box is one line, the face that is showing (the front, or the back once turned); the counter, the buttons and the feedback row are not read
  const card=visible(root.querySelector("#fcard"))?root.querySelector("#fcard"):null;
  if(card)c=c.filter(el=>!el.closest(".cardbox"));
  c=c.filter(el=>!c.some(o=>o!==el&&el.contains(o)&&!el.matches(".diagram,.faults figure,.opt,.tdet,.explain,.mbody")));
  c=c.filter(el=>!c.some(o=>o!==el&&o.contains(el)&&o.matches(".diagram,.faults figure,.opt,.tdet,.explain,.mbody")));
  const steps=[],qdone=new Set();c.forEach(el=>{if(el.id==="bigmap"){steps.push(...bigSteps());return}if(el.xplSteps){steps.push(...el.xplSteps());return}
    if(el.matches(".miss>.mbody")){steps.push(...missSteps(el.parentElement));return}
    const qc=el.closest(".qcard");if(qc&&qc.__q&&el.closest(".qtext,.opt,.explain")){if(!qdone.has(qc)){qdone.add(qc);steps.push(...qSteps(qc))}return}
    if(/[A-Za-z0-9]/.test(textFor(el)))steps.push({el,text:()=>textFor(el),kt:()=>keyText(el)})});
  if(card){const face=card.querySelector("#fback:not([hidden])")||card.querySelector("#ffront");
    if(face&&/[A-Za-z0-9]/.test(face.textContent)){steps.push({el:face,text:()=>textFor(face),kt:()=>keyText(face)});steps.start=steps.length-1}}   // the read button starts at the card; the page's intro is one step back
  return steps}
function bigSteps(){const box=$("#bigmap");if(!box)return[];const out=[{el:box,text:"The big picture. Five layers, from the rules at the top down to what happens with a client. I'll light up each item and say what it connects to."}];
  LAYERS.forEach(([k,label],li)=>{const layer=box.querySelectorAll(".layer")[li];out.push({el:layer,text:`Layer ${li+1}: ${label}.`,before:()=>bigSelect(null,true)});
    Object.entries(NODES).filter(([,n])=>n[0]===k).forEach(([id])=>out.push(nodeStep(id)))});
  return out}
function nodeStep(id,lead){const box=$("#bigmap"),n=NODES[id];return {el:()=>box.querySelector(`[data-node="${id}"]`),also:()=>[$("#bigpanel")],before:()=>bigSelect(id,true),
  text:()=>`${lead||""}${$("#bigpanel h3")?$("#bigpanel h3").textContent.replace(/\bPDF\b/,""):n[1]}. ${n[3]}${n[2]?" It's in the reference document you get on screen during the exam.":""} It connects to: ${linksOf(id).map(o=>NODES[o][1]).join(", ")}.`,
  kt:()=>speakable(`${n[1]}. ${n[3]}${n[2]?" It's in the reference document you get on screen during the exam.":""} It connects to: ${linksOf(id).map(o=>NODES[o][1]).join(", ")}.`)}}
const plain=el=>{const c=el.cloneNode(true);c.querySelectorAll(".abx").forEach(x=>x.remove());return c.textContent.replace(/\s+/g," ").trim()};
const tdetStep=(d,tc)=>({el:d,also:()=>[tc],text:()=>d.querySelector(".tt").textContent+". "+d.querySelector("p").textContent,kt:()=>speakable(plain(d.querySelector(".tt"))+". "+plain(d.querySelector("p")))});
function clearHL(){guide.cur.forEach(x=>x.classList.remove("rd-now","rd-badge"));guide.cur=[]}
function highlight(s){clearHL();const el=typeof s.el==="function"?s.el():s.el;if(!el)return;const extra=s.also?s.also():[];
  if(el.matches(".legend>div")){const b=el.querySelector(".bdg"),dg=el.parentElement.previousElementSibling;
    if(b&&dg&&dg.matches(".diagram"))dg.querySelectorAll("g.badge").forEach(g=>{if(g.textContent.trim()===b.textContent.trim())extra.push(g)})}
  el.classList.add("rd-now");guide.cur=[el,...extra.filter(Boolean)];extra.forEach(x=>x&&x.classList.add(x.matches("g")?"rd-badge":"rd-near"));
  const r=el.getBoundingClientRect();if(r.top<80||r.bottom>innerHeight-90)el.scrollIntoView({block:"center",behavior:reduced?"auto":"smooth"})}
function prep(){const s=guide.steps[guide.i];if(!s)return false;if(s.before)s.before();const t=typeof s.text==="function"?s.text():s.text;
  guide.chunks=chunksOf(speakable(t||""));guide.chunk=0;if(!guide.chunks.length)guide.chunks=[" "];highlight(s);updBar();return true}
const stepText=s=>speakable((typeof s.text==="function"?s.text():s.text)||"");
// the texts a step's clips are found by (one per clip)
const stepKeys=s=>s.clips?s.clips.map(speakable):[s.kt?s.kt():stepText(s)];
function clipsFor(s){if(!TTS||!s)return null;try{const ks=stepKeys(s).map(t=>TTS.find(t));return ks.length&&ks.every(Boolean)?ks:null}catch(e){return null}}
// one voice for a whole question (task 830): the recorded one only when the question, every answer, the verdicts and the explanation have a clip and the clips are here;
// else the device's voice says all of it. Decided before its first word and kept until the next question
function qKeys(q){const ks=[q.q,...q.o,"Correct.","Not quite. The correct answer is:","The answer is:",q.e].map(t=>TTS.find(speakable(t||"")));return ks.every(Boolean)?ks:null}
const mockOpen=()=>document.body.dataset.tab==="practice"&&!$("#mockUI").hidden;
const sessionH={play:()=>{if(guide.on&&guide.paused)bar.querySelector('[data-g="play"]').click()},pause:()=>{if(guide.on&&!guide.paused)bar.querySelector('[data-g="play"]').click()},previoustrack:()=>jump(-1),nexttrack:()=>jump(1)};
const timeOut=()=>document.body.dataset.tab==="practice"&&!!$("#quiz .ftout");   // the focus timer's "Time ran out" card stands where the question was
// the card of the question under the day's picture, on the Course; has: is the question in front of the learner answered
const picCard=()=>{const c=document.body.dataset.tab==="course"&&document.querySelector("#v-course .picq .qcard");return c&&visible(c)?c:null};
const has=()=>{const c=picCard();return c?!!c.dataset.ans:answered};
function speak(){if(!guide.on||guide.paused||guide.wait)return;if(guide.auto&&mockOpen()){stopGuide();return}bar.classList.remove("getting");if(guide.auto&&timeOut()){guide.hold=true;updBar();return}const tok=++guide.token;
  // short pause between sentences, a longer one between parts of the page
  const next=()=>{if(tok!==guide.token||!guide.on||guide.paused)return;guide.chunk++;let wait=220;
    if(guide.chunk>=guide.chunks.length){guide.i++;while(mute(guide.steps[guide.i]))guide.i++;wait=450;if(lookFirst())return;if(!prep()){if(guide.stack.length){resumeMain();return}if(holdQ()||goNext(document.body.dataset.tab==="course"?6000:1200))return;stopGuide();return}}
    setTimeout(()=>{if(tok===guide.token)speak()},wait)};
  const voice=()=>{if(tok!==guide.token)return;guide.clip=false;bar.classList.remove("rec");
    // a phone with its screen locked or the page in the background: the device voice cannot speak there, so a line with no recording is skipped (only once recordings are in use).
    // On a computer the device voice does speak while the window is covered or another tab is in front, so nothing is skipped there.
    if(guide.usedClip&&document.hidden&&matchMedia("(pointer:coarse)").matches){guide.skipped++;guide.chunk=guide.chunks.length-1;next();return}
    talk(guide.chunks[guide.chunk],guide.rate,()=>tok===guide.token&&guide.on&&!guide.paused,next,e=>{if(e&&e.error==="stalled"){guide.paused=true;updBar();return}setTimeout(next,300)})};
  const s=guide.steps[guide.i],q=TTS&&s?s.vq:null;
  if(q&&!guide.qv.has(q)){const all=s.under&&!clipsFor(s)?null:qKeys(q);   // started on a line with no clip: that line was asked for, so the device's voice reads from there
    if(!all)guide.qv.set(q,false);else{bar.classList.add("getting");updBar();
    TTS.ready(all).then(ok=>{guide.qv.set(q,ok);if(tok!==guide.token)return;bar.classList.remove("getting");updBar();speak()});return}}
  const ks=guide.chunk===0&&!(q&&!guide.qv.get(q))?clipsFor(s):null;
  // a list of recorded lines only (Today, a picture of the plan): a line whose clip does not come is left out, never said by the other voice
  const skip=()=>{if(tok!==guide.token)return;guide.clip=false;if(!TTS.on()){noVoice();return}guide.chunk=guide.chunks.length-1;next()};
  const left=()=>{if(tok!==guide.token)return;guide.clip=false;guide.chunk=guide.chunks.length-1;next()};   // a line under a recorded question, with no clip: left out
  if(!ks){if(guide.steps.rec&&!q)skip();else if(mute(s))left();else voice();return}
  const fail=guide.steps.rec&&!q?skip:!q?voice:s.under?left:()=>{if(tok!==guide.token)return;guide.qv.set(q,false);guide.clip=false;bar.classList.remove("rec");guide.i=Math.max(0,guide.steps.findIndex(x=>x.vq===q));if(prep())speak()};
  guide.clip=true;guide.usedClip=true;bar.classList.add("rec");TTS.rate(guide.rate);
  TTS.play(ks,{onend:()=>{if(tok!==guide.token)return;guide.clip=false;guide.chunk=guide.chunks.length-1;next()},onfail:fail,onblock:()=>{if(tok!==guide.token)return;guide.clip=false;guide.paused=true;updBar()}});
  TTS.session(guide.chunks.join(" ").slice(0,80),"RIBO Level 1 · part "+(guide.i+1)+" of "+guide.steps.length,sessionH);
  const nk=clipsFor(guide.steps[guide.i+1]);if(nk)TTS.preload(nk.slice(0,1))}   // one clip ahead, so there is no wait between lines
const bar=document.createElement("div");bar.className="gbar";bar.hidden=true;bar.setAttribute("role","region");bar.setAttribute("aria-label","Read-aloud controls");
const ic={prev:'<path d="M6 5h2v14H6zM20 5v14L9 12z"/>',next:'<path d="M16 5h2v14h-2zM4 5v14l11-7z"/>',pause:'<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>',play:'<path d="M7 4v16l13-8z"/>',stop:'<path d="M6 6h12v12H6z"/>'};
const noteBox=document.createElement("div"),note=document.createElement("button");noteBox.setAttribute("role","status");note.type="button";note.className="voicenote";note.hidden=true;noteBox.append(note);document.body.appendChild(noteBox);let noteT=0,again=null;
note.onclick=()=>{if(again)again()};   // the line itself is the button: the same lines once more, from the same place
function noVoice(){const st=guide.steps,k=guide.i,a=guide.auto;stopGuide();again=()=>startGuide(st,k,a);note.textContent="The recorded voice didn't load. Tap to try again.";note.hidden=false;clearTimeout(noteT);noteT=setTimeout(()=>{note.hidden=true},9000)}
const svgI=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ic[k]}</svg>`;
bar.innerHTML=`<button type="button" data-g="prev" aria-label="Back one part">${svgI("prev")}</button><button type="button" data-g="play" class="gmain" aria-label="Pause">${svgI("pause")}</button><button type="button" data-g="next" aria-label="Skip ahead">${svgI("next")}</button><button type="button" data-g="voice" class="grate" aria-label="Voice and speed" aria-expanded="false">1×</button><span class="gpos" aria-live="off"></span><button type="button" data-g="stop" aria-label="Stop reading">${svgI("stop")}</button>`;
document.body.appendChild(bar);
/* voice and speed panel (opens from the speed button on the bar) */
const vp=document.createElement("div");vp.className="gvoice";vp.hidden=true;vp.setAttribute("role","dialog");vp.setAttribute("aria-label","Voice and speed");
vp.innerHTML=`<label for="gvSel">Voice</label><select id="gvSel"></select>
<div class="gvrow" role="group" aria-label="Speed"><span>Speed</span>${RATES.map(r=>`<button type="button" class="chip" data-rate="${r}" aria-pressed="false">${r}×</button>`).join("")}</div>
<div class="gvrow"><button type="button" class="btn ghost" data-gv="test">Test this voice</button><button type="button" class="btn ghost" data-gv="close">Done</button></div>
<p class="gvnote">${TTS?"Lines marked ● on the bar are a recorded AI voice (not a person); the other lines use the voice chosen here. ":""}Your device's own voice (AI text-to-speech built into it), not a person. Voices marked ★ sound most natural. More voices: on iPhone, Settings › Accessibility › Spoken Content › Voices; on Mac, System Settings › Accessibility › Spoken Content.</p>`;
document.body.appendChild(vp);
const gvSel=vp.querySelector("#gvSel");
function fillVoices(){const vs=voiceList(),cur=pickVoice();if(!vs.length){gvSel.innerHTML='<option>Default voice</option>';gvSel.disabled=true;return}gvSel.disabled=false;
  const best=vs.filter(v=>voiceScore(v)>=3.5),rest=vs.filter(v=>voiceScore(v)<3.5);
  const opt=v=>`<option value="${v.name.replace(/"/g,"&quot;")}"${cur&&v.name===cur.name?" selected":""}>${voiceScore(v)>=3.5?"★ ":""}${v.name.replace(/</g,"&lt;")} (${v.lang})</option>`;
  gvSel.innerHTML=(best.length?`<optgroup label="Best sounding">${best.map(opt).join("")}</optgroup>`:"")+(rest.length?`<optgroup label="${best.length?"Other voices":"Voices"}">${rest.map(opt).join("")}</optgroup>`:"")}
function updVoicePanel(){vp.querySelectorAll("[data-rate]").forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.rate===guide.rate)))}
function openVoice(show){vp.hidden=!show;bar.querySelector('[data-g="voice"]').setAttribute("aria-expanded",String(show));if(show){fillVoices();updVoicePanel()}}
if(synth&&"onvoiceschanged" in synth)synth.addEventListener("voiceschanged",()=>{if(!vp.hidden)fillVoices()});
function restartChunk(){if(TTS&&TTS.playing()){TTS.rate(guide.rate);return}if(guide.on&&!guide.paused){guide.token++;synthCancel();speak()}else if(solo.who)solo.who.again()}
/* the same voice for the step-by-step explainers: one short text at a time */
const solo={who:null,token:0};
// task 416: keep=true pauses Read to me instead of closing it (a tapped line, a picture's steps): the bar stays, ▶ goes on from where it was
function soloSay(who,text,done,keep){if(!synth)return false;if(guide.on&&!keep)stopGuide();else if(guide.on&&!guide.paused){guide.paused=true;guide.token++;updBar()}document.querySelectorAll("audio,video").forEach(a=>a.pause());
  const tok=++solo.token,parts=chunksOf(speakable(text));quiet();solo.who=who;let n=0;
  const one=()=>{if(tok!==solo.token)return;if(n>=parts.length){solo.who=null;done();return}
    talk(parts[n++],guide.rate,()=>tok===solo.token,()=>setTimeout(one,220),()=>setTimeout(one,300))};
  if(!TTS){one();return true}
  TTS.unlock();TTS.load(5000).then(()=>{if(tok!==solo.token)return;const k=TTS.find(speakable(text));if(!k){one();return}
    TTS.rate(guide.rate);TTS.play([k],{onend:()=>{if(tok!==solo.token)return;solo.who=null;done()},onfail:()=>{if(tok===solo.token)one()},onblock:()=>{if(tok===solo.token)one()}})});
  return true}
function soloHush(who){if(who&&solo.who!==who)return;solo.token++;if(solo.who){solo.who=null;quiet()}}
// task 416: a tap that changes a picture's line reads that line only: whatever was reading stops (Read to me pauses), rapid taps read the last one
const LINE={stop(){soloHush(LINE)},again(){}};
const sayLine=t=>{t=String(t||"").replace(/\s+/g," ").trim();if(!t||!synth)return false;if(solo.who&&solo.who!==LINE&&solo.who.stop)solo.who.stop();return soloSay(LINE,t,()=>{},true)};
// task 361: one sound at a time. Read to me and an explainer's Listen pause the page's recordings when they start; a recording
// on the Listen tab starting (by a tap, or the headset's play key) stops them in turn
document.addEventListener("play",e=>{if(!e.target.closest||!e.target.closest("#v-listen,#audio"))return;if(guide.on)stopGuide();if(solo.who&&solo.who.stop)solo.who.stop();soloHush()},true);
if(synth)window.riboVoice={answered:onPicAnswer,looked:onPicAgain,say:soloSay,hush:soloHush,owner:()=>solo.who,line:sayLine,keep:(who,t,done)=>soloSay(who,t,done,true),can:()=>!!TTS||!!(synth.getVoices&&synth.getVoices().length),   // can: a voice to speak with (recorded clips, or one on the device)
  quietGuide:()=>{if(guide.on)stopGuide()},panel:()=>openVoice(vp.hidden),
  read:steps=>startGuide(steps,0),   // read a list of steps made elsewhere (the OAP 1 map's parts)
  dump:root=>(root?collect(root):guide.steps).map(s=>{const el=typeof s.el==="function"?s.el():s.el;let t=stepText(s);if(el&&s.kt&&el.querySelectorAll)el.querySelectorAll(".abx").forEach(x=>{t=t.replace(x.textContent,"")});
    return {k:stepKeys(s),t:t.replace(/\s+/g," ").trim(),e:el&&el.tagName?el.tagName.toLowerCase()+"."+String(el.getAttribute("class")||""):""}}),
  tdet:(d,tc)=>tdetStep(d,tc)};   // for the recording tools: each step's clip texts, its spoken text and what kind of element it is   // for the recording tools: each step's clip texts and its spoken text
gvSel.onchange=()=>{store.set("ribo-guide-voice",gvSel.value);restartChunk()};
vp.addEventListener("click",e=>{const r=e.target.closest("[data-rate]");
  if(r){guide.rate=+r.dataset.rate;store.set("ribo-guide-rate",guide.rate);updVoicePanel();updBar();restartChunk();return}
  const g=e.target.closest("[data-gv]");if(!g)return;
  if(g.dataset.gv==="close")openVoice(false);
  else if(g.dataset.gv==="test"){if(guide.on&&!guide.paused||solo.who){restartChunk();return}synthCancel();talk("This is how I will read your lessons.",guide.rate,()=>vp.isConnected,()=>{},()=>{})}});   // through talk(): Chrome would drop it right after the cancel (task 320)
const fab=document.createElement("button");fab.type="button";fab.className="gfab";fab.setAttribute("aria-label","Read this page aloud");
fab.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span>Read to me</span>';
document.body.appendChild(fab);
if(!synth){fab.hidden=true}
function updBar(){bar.querySelector(".gpos").textContent=(guide.stack&&guide.stack.length?"More · ":"")+`${Math.min(guide.i+1,guide.steps.length)} / ${guide.steps.length}`;
  bar.querySelector(".grate").textContent=(guide.rate===1?"1":String(guide.rate))+"×";updVoicePanel();
  if(guide.skipped)bar.querySelector(".gpos").textContent+=" · "+guide.skipped+" skipped";
  const say=guide.wait||bar.classList.contains("getting")&&!guide.paused?"Getting the voice ready…":guide.due?guide.due.text:guide.auto&&guide.hold&&timeOut()?"Time ran out":guide.auto&&guide.hold&&!has()?"Your answer?":"";bar.classList.toggle("says",!!say);if(say)bar.querySelector(".gpos").textContent=say;
  const p=bar.querySelector('[data-g="play"]'),still=guide.paused||guide.still;p.innerHTML=svgI(still?"play":"pause");p.setAttribute("aria-label",still?"Resume":"Pause")}
function startGuide(steps,from,auto){if(!synth||!steps.length)return;if(solo.who)solo.who.stop();quiet();document.querySelectorAll("audio,video").forEach(a=>a.pause());clearDue();note.hidden=true;
  guide.stack=[];guide.hold=false;guide.steps=steps;guide.i=Math.max(0,from||0);guide.on=true;guide.paused=false;guide.skipped=0;guide.usedClip=guide.lost=false;guide.auto=!!auto;guide.moving=null;guide.qv=new WeakMap();bar.hidden=false;fab.hidden=true;document.body.classList.add("guiding");
  if(!TTS){if(prep())speak();return}
  // recorded clips: unlock the audio element and the device voice inside this tap, get the list of clips, then start. The bar says so while it waits (task 830).
  // Today waits for the list (at most about 6 seconds, then it says that the voice didn't load) and reads its recorded lines only; elsewhere, after 5 seconds, the device voice reads
  const st=guide.start=(guide.start||0)+1,td=document.body.dataset.tab==="plan"&&!steps.whole||!!steps.rec;TTS.unlock();try{const u=new SpeechSynthesisUtterance(" ");u.volume=0;synth.speak(u)}catch(e){}
  guide.wait=true;prep();TTS.load(td?0:5000).then(m=>{if(st!==guide.start||!guide.on)return;guide.wait=false;
    if(td){if(!m){noVoice();return}if(!recOnly()){if(!goNext(0))stopGuide();return}}   // the list is here: with no recorded line it goes on with the day, and says nothing about the voice
    updBar();speak()})}
// keep the recorded lines of what is being read, and the place in it; false when there are none
function recOnly(){const keep=guide.steps.map((x,n)=>x.vq||clipsFor(x)?n:-1).filter(n=>n>=0);if(!keep.length)return false;
  const at=keep.findIndex(n=>n>=guide.i);guide.steps=keep.map(n=>guide.steps[n]);guide.steps.rec=true;guide.i=at<0?0:at;prep();return true}
/* Read to me started on Today goes on by itself (task 830): Today's card, then the day's steps in the order it shows them: your mistakes, the picture, the questions.
   It presses the page's own buttons. At a question it waits for the learner's answer, reads why, then opens the next one. A short wait comes before each move (longer after the picture, to look at it), the bar
   names what is next, and any touch or key in that time keeps the page as it is (▶ goes on). ⏹, another tab or a mock exam ends it. */
function clearDue(){clearTimeout(guide.dueT);guide.due=null;guide.still=false}
function later(fn,ms,text){clearDue();guide.due={fn,text};guide.hold=true;if(!guide.paused)guide.dueT=setTimeout(runDue,ms);updBar();return true}
function runDue(){const d=guide.due;clearDue();guide.hold=false;if(!d||!guide.on)return;if(mockOpen()){stopGuide();return}guide.paused=false;d.fn()}
const keepStill=e=>{if(!e.isTrusted||!guide.due||guide.still||e.target.closest&&e.target.closest(".gbar,.gvoice"))return;clearTimeout(guide.dueT);guide.still=true;updBar()};
document.addEventListener("pointerdown",keepStill,true);document.addEventListener("keydown",keepStill,true);document.addEventListener("wheel",keepStill,{capture:true,passive:true});
// the next step of the day: the button for it, or null when there is none or it is not one to start by itself (a mock exam)
function nextStep(){const v=activeView(),td=$("#today"),b=v&&(v.id==="v-plan"?td.querySelector(".fnow [data-fd]"):$((v.id==="v-practice"?"#quiz > ":"#v-course ")+".plannext [data-plannext]")),x=b&&(td._steps||[])[+(b.dataset.fd||b.dataset.plannext)];
  return x&&x.auto?{b,name:String(x[0]).replace(/<[^>]+>/g,"").replace(/:.*| on this topic.*/,"")}:null}
function goNext(ms){if(!guide.auto||mockOpen())return false;const n=nextStep();if(!n)return false;
  return later(()=>{guide.token++;quiet();clearHL();n.b.click();guide.moving=location.hash;arrive(guide.start,0)},ms,"Next: "+n.name)}
// the picture of the day, from its heading to today's rules, with the question under it
function picSteps(v){const end=v.querySelector(".prules");if(!end)return null;const part=[];for(let x=end.previousElementSibling;x;x=x.previousElementSibling){part.push(x);if(x.matches("h4.figt"))break}
  const c=picCard(),st=collect(end.parentElement,!!c&&!c.dataset.ans).filter(s=>{const el=typeof s.el==="function"?s.el():s.el;return el&&part.some(x=>x.contains(el))});st.rec=!!TTS;return st}
// between the picture and its question: six seconds to look
function lookFirst(){const s=guide.steps[guide.i],b=guide.steps[guide.i-1];if(!guide.auto||!s||!s.vq||b&&b.vq||!picCard())return false;clearHL();return later(()=>{if(prep())speak()},6000,"Next: 1 question")}
// the step's page is open: read what the step is about
function arrive(st,n){if(!guide.on||st!==guide.start||!guide.moving)return;const again=()=>{if(n>40)stopGuide();else setTimeout(()=>arrive(st,n+1),100)};
  const v=activeView(),qc=$("#quiz .qcard");if(mockOpen()){stopGuide();return}if("#"+document.body.dataset.tab!==guide.moving||n<4){again();return}
  let steps=[],k=0,rec=false;
  if(v.id==="v-practice"){if(!qc||!qc.__q){again();return}if((guide.steps[guide.i]||{}).q===qc.__q){guide.moving=null;return}steps=qList(collect(v),qc.__q,true);k=Math.max(0,steps.findIndex(s=>s.q===qc.__q))}
  else{steps=picSteps(v);if(!steps){again();return}rec=!!TTS}
  guide.moving=null;if(typeof letGo==="function")letGo();guide.stack=[];guide.hold=false;guide.steps=steps;guide.i=k;
  if(rec&&!recOnly()||!steps.length){if(!goNext(6000))stopGuide();return}
  if(lookFirst())return;if(prep()&&!guide.paused)speak()}
/* "learn more" while reading: read the new thing, then return to the same spot */
function detour(steps){if(!guide.on||!steps.length)return;const due=guide.due;if(due)clearDue();guide.token++;quiet();
  guide.stack.push({steps:guide.steps,i:guide.i,chunk:guide.chunk,due});guide.hold=false;guide.steps=steps;guide.i=0;guide.paused=false;if(prep())speak()}
function resumeMain(){const r=guide.stack.pop();guide.token++;quiet();guide.steps=r.steps;guide.i=Math.min(r.i,r.steps.length-1);guide.paused=false;
  if(r.due){guide.i=guide.steps.length;clearHL();guide.due=r.due;guide.still=guide.hold=true;updBar();return}   // opened while the next step was waiting: it still waits, for ▶
  if(!prep()){stopGuide();return}guide.chunks=["Back to where we were."].concat(guide.chunks.slice(Math.min(r.chunk,guide.chunks.length-1)));guide.chunk=0;speak()}
// task 348: the reading of a Practice question that is still on screen ends with the player open and playing, so Next question goes on with it
const qCard=q=>[...document.querySelectorAll("#quiz .qcard,#v-course .picq .qcard")].find(c=>c.__q===q&&c.isConnected)||null;
/* a phone with the calculator docked: the player and its "Your answer?" stand above it and lie on the last answers. When the wait for an answer starts, the page moves
   up once for each question, just as far as the last answer needs; not while the learner is scrolling, or has just done so */
let handT=0,handOn=false;const lifted=new WeakSet();for(const t of ["touchstart","touchmove","touchend","touchcancel","wheel"])addEventListener(t,e=>{if(t[0]==="t")handOn=e.touches.length>0;if(t!=="touchstart")handT=Date.now()},{capture:true,passive:true});
function liftLast(card){const o=[...card.querySelectorAll(".opt")].pop();if(!o||lifted.has(card)||!document.body.classList.contains("calcdock"))return;lifted.add(card);if(handOn||Date.now()-handT<1500)return;
  const top=Math.min(...[bar,bar.querySelector(".gpos"),$(".calc.dock")].filter(x=>x&&x.getClientRects().length).map(x=>x.getBoundingClientRect().top)),d=o.getBoundingClientRect().bottom+8-top;if(d>0)scrollBy({top:d,behavior:reduced?"auto":"smooth"})}
function holdQ(){const l=guide.steps[guide.steps.length-1];if(!l||!l.q||!qCard(l.q))return false;guide.i=guide.steps.length-1;const pc=picCard();
  if(pc){if(pc.dataset.ans==="1")return goNext(1200);guide.hold=true;updBar();if(!pc.dataset.ans)liftLast(pc);const b=pc.querySelector(".pqgo");if(guide.auto&&b)later(()=>b.click(),1200,"Next: the picture again");return true}   // right: on with the day; wrong: the picture once more, then another question
  guide.hold=true;updBar();if(!answered)liftLast(qCard(l.q));
  if(TTS&&typeof deck!=="undefined"&&deck[i+1]){const ks=qKeys(deck[i+1]);if(ks)TTS.ready(ks)}   // the next question's clips are fetched while this one waits
  const nx=$("#next");if(guide.auto&&answered&&nx&&!mockOpen())later(()=>nx.click(),1200,nx.textContent==="See score"?"Next: the score":"Next question");return true}
// a new question on screen while Read to me is on (Next question, a new round): the old reading stops at once and goes on from the new question's
// stem; paused, it moves there and stays paused; stopped with ⏹, nothing reads
function onQuestion(){if(document.body.dataset.tab!=="practice"||!guide.on||!guide.steps.some(s=>s.q))return;const qc=$("#quiz .qcard"),nq=qc&&qc.__q,cur=(guide.steps[guide.i]||{}).q;
  if(nq&&nq===cur&&qCard(cur)&&!guide.lost)return;guide.lost=false;clearDue();bar.classList.remove("getting");
  if(guide.auto&&!nq&&typeof deck!=="undefined"&&i<deck.length){guide.token++;quiet();clearHL();guide.lost=guide.hold=true;updBar();return}   // the focus timer's "Keep going" card: the same question comes back, and is read again
  guide.token++;quiet();if(guide.auto&&!nq&&goNext(5000)){clearHL();return}
  const v=activeView(),st=nq&&v?qList(collect(v),nq,guide.auto):[],k=st.findIndex(s=>s.q===nq);if(k<0){stopGuide();return}
  guide.stack=[];guide.steps=st;guide.i=k;guide.hold=false;if(prep()&&!guide.paused)speak()}
{const qz=$("#quiz");if(qz)new MutationObserver(()=>onQuestion()).observe(qz,{childList:true})}
// task 364: the learner answers while their question is being read. Right: the reading of the options stops at once and one short line
// follows: "Correct: D. <the option>. <the explanation's first sentence>", then the player waits for the next question. Wrong: the options
// go on, then the explanation. Paused, the same list is set up and stays paused. Not reading, or ⏹: nothing is said.
const firstSentence=t=>{t=String(t||"").replace(/\s+/g," ").trim();const m=t.match(/^.*?(?<!\b(?:s|ss|No|Reg|O|Stat|Cond|St|para|paras|e\.g|i\.e|vs|Inc|Ltd))[.!?](?=\s+[A-Z“"(]|$)/);return m?m[0]:t};
function onAnswer(q,opts,btn,ok){if(!guide.on||!btn)return;const cur=guide.steps[guide.i];if(!cur||cur.q!==q)return;
  const qc=opts.closest(".qcard"),ex=qc&&qc.querySelector(".explain");if(!ex)return;
  let last=-1;guide.steps.forEach((s,j)=>{if(s.q===q)last=j});
  if(ok){const k=((opts.querySelector(`.opt[data-oi="${q.a}"] .k`)||{}).textContent||"").trim(),o=q.o[q.a].replace(/[.\s]+$/,"");
    const sp=ex.querySelector(":scope > span"),c=sp&&sp.cloneNode(true);if(c)c.querySelectorAll(".abx").forEach(x=>x.remove());const rule=firstSentence((c&&c.textContent)||q.e);   // without the glossary's added expansions
    guide.steps=guide.steps.slice(0,guide.i+1).concat([{el:ex,text:`Correct${k?": "+k:""}. ${o}. ${rule}`,clips:["Correct.",q.e],q,vq:q}]);guide.i=guide.steps.length-1}
  else{if(guide.steps.some(s=>s.q===q&&s.el===ex))return;const exs=qSteps(qc).find(s=>s.el===ex);if(!exs)return;guide.steps.splice(last+1,0,exs);
    if(!guide.hold){updBar();return}guide.i=last+1}   // still reading the options: the explanation comes after them
  guide.hold=false;guide.token++;quiet();if(prep()&&!guide.paused)speak()}
// the same for the question under the picture (plan.js): its answer, also when it comes while the picture is still being read; and "Look at the picture again"
function onPicAnswer(q,opts,btn,ok){if(!guide.on||!guide.auto)return;clearDue();let n=-1;guide.steps.forEach((s,k)=>{if(s.q===q)n=k});if(n<0)return;if((guide.steps[guide.i]||{}).q!==q){guide.i=n;guide.hold=true}onAnswer(q,opts,btn,ok)}
function onPicAgain(){const c=picCard();if(!guide.on||!guide.auto||!c)return;guide.token++;quiet();guide.stack=[];guide.steps=qSteps(c);guide.i=0;lookFirst()}
if(typeof showAnswer==="function"){const _sa=showAnswer;showAnswer=function(q,opts,btn,ok){const r=_sa.apply(this,arguments);try{onAnswer(q,opts,btn,ok)}catch(e){}return r}}
function stopGuide(){if(solo.who&&solo.who.stop)solo.who.stop();soloHush();openVoice(false);   // ⏹ also stops a picture's voice (task 416)
  clearDue();guide.auto=false;guide.moving=null;guide.wait=false;guide.stack=[];guide.hold=false;guide.on=false;guide.token++;quiet();bar.classList.remove("rec","getting");clearHL();bar.hidden=true;fab.hidden=!synth||document.body.dataset.tab==="listen";document.body.classList.remove("guiding");
  if(bar.parentElement!==document.body)document.body.append(bar,vp)}   // the controls come back out of a pop-up card
function jump(d){if(!guide.on||guide.wait||guide.moving)return;if(guide.due){if(d>0){runDue();return}clearDue()}guide.hold=false;bar.classList.remove("getting");if(d>0&&guide.i>=guide.steps.length-1&&guide.stack.length){resumeMain();return}guide.token++;quiet();guide.i=Math.max(0,Math.min(guide.steps.length-1,guide.i+d));while(d<0&&guide.i>0&&mute(guide.steps[guide.i]))guide.i--;guide.paused=false;if(prep())speak()}
bar.addEventListener("click",e=>{const b=e.target.closest("[data-g]");if(!b)return;const g=b.dataset.g;
  if(g==="stop")stopGuide();else if(g==="prev")jump(-1);else if(g==="next")jump(1);
  else if(g==="play"&&guide.due){if(guide.still||guide.paused)runDue();else{clearTimeout(guide.dueT);guide.still=true;updBar()}}
  else if(g==="play"){if(guide.paused){guide.paused=false;updBar();if(guide.clip&&TTS.resume())return;guide.chunk=0;speak()}   // a recorded line goes on from where it stopped
    else{guide.paused=true;if(guide.clip&&TTS.pause()){updBar();return}guide.token++;synthCancel();updBar()}}
  else if(g==="voice")openVoice(vp.hidden)});
function activeView(){return document.querySelector(".view:not([hidden])")}
// a finger that lands on a line just below the sticky tabs: a phone's browser gives the tap to the nearest tab, and the learner is thrown out of
// the question (after a wrong pick the page glides, and the question stops half under the tabs). The tap goes to the line under the finger instead
let underTabs=null;addEventListener("pointerdown",e=>{underTabs=null;if(e.pointerType==="mouse")return;const nav=e.target.closest&&e.target.closest("nav.tabs");if(!nav||e.clientY<=nav.getBoundingClientRect().bottom)return;
  const el=document.elementFromPoint(e.clientX,e.clientY),line=el&&!nav.contains(el)&&el.closest("p,li,td,h2,h3,h4,button,a,summary,.qtext,.explain");if(line){underTabs=el;lastTap={el,t:Date.now()}}},true);
addEventListener("click",e=>{const el=underTabs;underTabs=null;if(!el||!e.isTrusted||!e.target.closest||!e.target.closest("nav.tabs"))return;e.preventDefault();e.stopImmediatePropagation();if(el.isConnected)el.click()},true);
let lastTap=null;document.addEventListener("pointerdown",e=>{if(!e.target.closest||e.target.closest(".gbar,.gfab,.gvoice,nav"))return;lastTap={el:e.target,t:Date.now()}},true);
fab.onclick=()=>{const sd=document.getElementById("side"),v=sd&&!sd.hidden&&innerWidth<=640?sd.querySelector(".sidebody"):activeView();if(!v)return;let steps=collect(v);
  const top=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--navh"))||120;
  let from=steps.findIndex(s=>{const el=typeof s.el==="function"?s.el():s.el;return el&&el.getBoundingClientRect().bottom>top+20});
  if(lastTap&&Date.now()-lastTap.t<120000&&v.contains(lastTap.el)){const k=steps.findIndex(s=>{const el=typeof s.el==="function"?s.el():s.el;return el&&(el===lastTap.el||el.contains(lastTap.el))});if(k>=0)from=k}   // the block tapped last (task 348)
  // Today: its card is what is read (the pages to read any time stay for a tap on one of their lines), then the day's steps start by themselves
  const td=v.id==="v-plan"?$("#today"):null,inTd=s=>{const el=typeof s.el==="function"?s.el():s.el;return !!el&&td.contains(el)},card=td&&(from<0||inTd(steps[from]))?steps.filter(inTd):null;
  if(card&&card.length){startGuide(card,from<0?0:Math.max(0,card.indexOf(steps[from])),true);return}
  // the picture of the day, opened by hand: from one of its lines on it is read as in the day's run, with its question
  const ps=v.id==="v-course"&&picCard()&&!picCard().dataset.ans&&from>=0?picSteps(v):null,at=ps?ps.findIndex(s=>s.el&&s.el===steps[from].el):-1;if(at>=0||ps&&lastTap&&Date.now()-lastTap.t<120000&&picCard().contains(lastTap.el)){startGuide(ps,at<0?ps.findIndex(s=>s.vq):at,true);return}
  const c=v.id==="v-practice"&&!mockOpen()&&window.CUSTOM&&CUSTOM.get();   // a round of the day's plan, opened by hand or after a reload
  const auto=!!td||!!c&&topic==="custom"&&/^plan\./.test(c.at||""),st=steps.start,qc=v.id==="v-practice"&&!mockOpen()&&$("#quiz .qcard");if(qc&&qc.__q){steps=qList(steps,qc.__q,auto);from=Math.min(from,steps.length-1)}
  startGuide(steps,st!=null?st:from<0?0:from,auto)};
addEventListener("hashchange",()=>{if(guide.moving&&location.hash===guide.moving)return;note.hidden=true;stopGuide()});
addEventListener("keydown",e=>{if(e.key==="Escape"&&guide.on)stopGuide()});
// capture phase: the tapped button may be replaced by its own click handler, so note what it was first, then act once the page has updated
document.addEventListener("click",e=>{if(!guide.on)return;const later=f=>setTimeout(()=>{if(guide.on)f()},0);
  if(e.target.closest("#bigmap .node,#bigpanel [data-go]")){later(()=>{if(bigSel)detour([nodeStep(bigSel,"More about ")])});return}
  const tc=e.target.closest(".tchip");if(tc){later(()=>{const d=tc.nextElementSibling;if(tc.classList.contains("on")&&d&&d.matches(".tdet"))
    detour([tdetStep(d,tc)])});return}
  const sm=e.target.closest("details.lesson > summary");if(sm){const dt=sm.parentElement;later(()=>{if(dt.open)detour(collect(dt.querySelector(".body")))})}},true);
// tap any paragraph while reading to jump there
document.addEventListener("click",e=>{if(!guide.on||e.target.closest(".gbar,.gvoice,button,a,summary,input,select,label,.sp.voiced,.sp .spt"))return;   // a voiced picture handles its own taps (task 416)
  const k=guide.steps.findIndex(s=>{const el=typeof s.el==="function"?s.el():s.el;return el&&el.contains(e.target)});if(k>=0&&k!==guide.i&&!guide.due){guide.i=k-1;jump(1)}});

// a play button at the top of every lesson, and a walkthrough for the big picture
document.querySelectorAll("#v-course details.lesson > .body").forEach(body=>{const b=document.createElement("button");b.type="button";b.className="btn ghost glisten";
  b.innerHTML=svgI("play")+"<span>Read this lesson to me</span>";b.onclick=()=>startGuide(collect(body),0);body.prepend(b)});
const bm=$("#bigmap");if(bm){const b=document.createElement("button");b.type="button";b.className="btn glisten";b.innerHTML=svgI("play")+"<span>Walk me through it (voice)</span>";
  b.onclick=()=>startGuide(bigSteps(),0);bm.before(b)}
// Pop-up cards (Exam day, Your last 3 days): the page's read button is behind them, so each card gets its own in its header.
// While a card is read the controls sit inside it (nothing outside an open card can be tapped). Every line of the card is read, also when Today is the page behind it.
const cardRead=d=>{const h=d.querySelector(".xdh");if(!synth||!h||h.querySelector(".xdread"))return;
  const b=document.createElement("button");b.type="button";b.className="btn ghost glisten xdread";b.innerHTML=svgI("play")+"<span>Read to me</span>";
  b.onclick=()=>{d.append(bar,vp);const st=collect(d);st.whole=true;startGuide(st,0)};h.insertBefore(b,h.querySelector(".xdx"));
  d.addEventListener("close",()=>{if(bar.parentElement===d)stopGuide()})};
new MutationObserver(()=>document.querySelectorAll("dialog.xday").forEach(cardRead)).observe(document.body,{childList:true});
document.querySelectorAll("dialog.xday").forEach(cardRead);
const tc=$("#topicsCourse"),tm=$("#topicsMap");
[tm].forEach(box=>{if(!box)return;const b=document.createElement("button");b.type="button";b.className="btn ghost glisten";b.innerHTML=svgI("play")+"<span>Read the topic map to me</span>";
  // the folded topics are read too: each opens when the reading gets to it
  b.onclick=()=>{const ds=[...box.querySelectorAll("details")],was=ds.map(d=>d.open);ds.forEach(d=>{d.open=true});const st=collect(box);ds.forEach((d,k)=>{d.open=was[k]});
    st.forEach(s=>{const d=s.el&&s.el.closest&&s.el.closest("details[data-fold]");if(d)s.before=()=>{d.open=true}});startGuide(st,0)};box.before(b)});
// route hook: no floating button on the Listen tab (it has its own player)
const _route=route;route=function(){_route();if(!guide.on)fab.hidden=!synth||document.body.dataset.tab==="listen"};
removeEventListener("hashchange",_route);addEventListener("hashchange",route);route();
})();
// Today was drawn before this file and topics.js loaded: draw it again so its last-days steps can use them (task 147 #3)
if(typeof renderToday==="function")try{renderToday()}catch(e){console.error(e)}
