/* The night before, as a page to read on the site (task 250): #night.
   The words are night-before.html's own (one source: that page stays the print and PDF version). Here they get what the rest of the site has:
   - terms (DCPD, OPCF numbers, SABS, Collision...) open the Term panel, and section cites open their summary and the law (extras.js, cites.js, side.js);
   - jump chips for the sections;
   - a tap on a line opens a short "more": the plain-words summary of each section it cites (src/cites-*.json, already checked), a picture
     when the site has one for it, and "Practise this" when the topic map has questions for it. One open at a time; nothing opens by itself.
   Nothing new is written here: every "more" is made from what the site already shows elsewhere.
   Task 246: the same reader shows #last, "The last 50 and the math recipes" (last-look.html, from HQ's checked sheet and recipe cards):
   its lines open the same "more"; a recipe card opens as one line, with its cites, Practise this, a picture and the calculator. */
(function(){
const PAGES=[{id:"v-night",hash:"#night",src:"night-before.html",name:"the printable page"},{id:"v-last",hash:"#last",src:"last-look.html",name:"the printable page",parts:true}];
const css=`
.rview .nhead p{margin:4px 0 10px;color:var(--muted)}
.rview .njump{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 14px}
.rview .njump button{min-height:40px;padding:6px 12px;border:1px solid var(--line);border-radius:999px;background:var(--paper);color:var(--ink);font:600 14px var(--body,inherit);cursor:pointer}
.rview .nbody{font-size:16.5px;line-height:1.5}
.rview .nbody h2{font-size:19px;margin:22px 0 6px;padding-bottom:3px;border-bottom:1px solid var(--line);scroll-margin-top:120px}
.rview:not(.rparts) .nbody h1{display:none}
.rview.rparts .nbody h1{font-size:22px;margin:26px 0 6px;scroll-margin-top:120px} .rview.rparts .nbody h1:first-child{margin-top:4px}
.rview .njump button.part{background:var(--accent);color:var(--paper);border-color:var(--accent)}
.rview .nbody .intro{color:var(--muted);margin:0 0 8px}
.rview .nbody ol{padding-left:26px;margin:0 0 8px}
.rview .rcp{border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin:0 0 12px;background:var(--card)}
.rview .rcp h3{font-size:17px;margin:0 0 6px} .rview .rcp p{margin:0 0 6px} .rview .rcp .rh,.rview .rcp .rex{margin-top:8px}
.rview .rcp .rsteps li{margin:0 0 2px} .rview .rcp .rtrap,.rview .rcp .ralso,.rview .rcp .rsource{font-size:15px}
.rview section.rcp.nrow:hover,.rview section.rcp.nrow[aria-expanded="true"]{background:color-mix(in srgb,var(--accent) 7%,var(--card))}
.rview .nbody table{border-collapse:collapse;width:100%;margin:0 0 8px;font-size:15.5px}
.rview .nbody th{font-size:13px;color:var(--muted);text-align:left;font-weight:600;padding:4px 6px}
.rview .nbody td{border-top:1px solid var(--line);padding:8px 6px;vertical-align:top}
.rview .nbody td:last-child{font-size:14px;color:var(--muted)}
.rview .nbody td:first-child{white-space:normal;font-family:inherit;font-size:inherit} .rview .nbody td:first-child .abx{display:inline;max-width:none;min-width:0;font-size:inherit}
.rview .nbody ul{padding-left:20px;margin:0 0 8px} .rview .nbody li{margin:0 0 4px}
.rview .nrow{cursor:pointer;min-height:40px} .rview .nrow:hover>td,.rview li.nrow:hover{background:color-mix(in srgb,var(--accent) 7%,transparent)}
.rview .nrow[aria-expanded="true"]>td,.rview li.nrow[aria-expanded="true"]{background:color-mix(in srgb,var(--accent) 12%,transparent)}
.rview .nmore{margin:6px 0 10px;padding:10px 12px;border-left:3px solid var(--accent);background:color-mix(in srgb,var(--accent) 6%,var(--paper));border-radius:0 8px 8px 0;font-size:15px;cursor:auto}
.rview tr.nmorer>td{border-top:0;padding:0 6px}
.rview .nmore p{margin:0 0 6px} .rview .nmore .ncite b{display:block}
.rview .nmore .nbtns{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}
.rview .nmore .nbtns button{min-height:40px}
.rview .nmore .qfig{margin:8px 0 0}
.rview .nmore .nnone{color:var(--muted)}
.rview .nprint{margin:22px 0 0;font-size:14px;color:var(--muted)}
.rview .ndone{margin:22px 0 0} .rview .ndone button{min-height:44px} .rview .ndone button[aria-pressed="true"]{color:var(--accent);border-color:var(--accent)}
.rview .cred{font-size:12.5px;color:var(--muted)}
.rview .nk{white-space:normal}
.rview .nbody .nopcf{margin:4px 0 6px} .rview .nbody .nopcf .cap{font-size:15px}
.rview .nopl{font-size:14px;color:var(--muted)} .rview .nopl .opcflink{min-height:40px;margin-right:6px;font-size:15px}`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
PAGES.forEach(P=>{const V=document.getElementById(P.id);if(V)reader(V,P)});
function reader(V,P){V.classList.add("rview");if(P.parts)V.classList.add("rparts");
const esc=s=>String(s).replace(/[&<>"]/g,c=>"&#"+c.charCodeAt(0)+";");
let ready=null;
function load(){return ready=ready||fetch(P.src).then(r=>r.text()).then(build).catch(()=>{V.querySelector(".nbody").innerHTML=`<p>This page can't load right now. <a href="${P.src}">Open ${P.name}</a>.</p>`})}
function build(html){
  const doc=new DOMParser().parseFromString(html,"text/html");
  doc.querySelectorAll("script,style,.bar,.scr,#testhint").forEach(x=>x.remove());
  const body=V.querySelector(".nbody");body.innerHTML="";
  [...doc.body.children].forEach(n=>body.appendChild(document.importNode(n,true)));
  // a Statutory Condition's own numbers ("Stat. Cond. 11 (1.2)") and RIBO's Exam Rules ("3.3, 3.7") are not OAP 1 sections: no cite link for them
  // task 401: a Statutory Condition opens OAP 1, Section 8 at that condition; a By-Law No. 3 section opens its official page
  const NOC=/Stat\. Cond\. \d+(?:\s*\([\d.]+\)(?:,\s*\([\d.]+\))*)?|By-Law No\. 3 s\. [\d.]+(?:\s*\([a-z]+\)(?:,\s*\([a-z]+\))*)*|(?:RIBO )?Exam Rules [\d.]+(?:,\s*[\d.]+)*/g,tw=document.createTreeWalker(body,NodeFilter.SHOW_TEXT),tl=[];let tn;
  while((tn=tw.nextNode()))if(NOC.test(tn.nodeValue))tl.push(tn);
  tl.forEach(t=>{const v=t.nodeValue,f=document.createDocumentFragment();let last=0,m;NOC.lastIndex=0;
    while((m=NOC.exec(v))){f.append(v.slice(last,m.index));const sc=/^(Stat\. Cond\.|By-Law No\. 3 s\.) ([^,]+)/.exec(m[0]),sp=document.createElement(sc?"a":"span");if(sc){sp.className="cite";sp.href="#";sp.dataset.law=sc[1][0]==="S"?"oap":"bylaw";sp.dataset.sec=(sc[1][0]==="S"?sc[1]+" ":"")+sc[2].trim()}else sp.dataset.nocite="";sp.textContent=m[0];f.append(sp);last=m.index+m[0].length}
    f.append(v.slice(last));t.replaceWith(f)});
  if(!P.parts)body.querySelectorAll("h1").forEach((h,k)=>{if(!k)return;const h2=document.createElement("h2");h2.textContent=h.textContent;h.replaceWith(h2)});   // page 2's title is a section here
  const ex=[...body.querySelectorAll("p,li")].find(x=>/exam book .*know where things are/.test(x.textContent));   // task 401: the line about the exam book leads to its page
  if(ex){const a=document.createElement("a");a.href="#book";a.className="nbook";a.dataset.noread="";a.textContent="Open the Exam book page";ex.append(" ",a)}
  opcfCard(body);   // task 410: the OPCF line becomes the course's four-groups card
  const jump=V.querySelector(".njump");jump.innerHTML="";const pre=P.id.slice(2,4);
  const hs=[...body.querySelectorAll(P.parts?"h1,h2":"h2")],short=h=>h.textContent.replace(/\s*\(.*$/,"").replace(/:.*$/,"").trim(),cnt={};hs.forEach(h=>{cnt[short(h)]=(cnt[short(h)]||0)+1});
  hs.forEach((h,k)=>{h.id=(pre==="ni"?"nb-":pre+"-")+k;const b=document.createElement("button");b.type="button";b.dataset.noabbr="";if(h.tagName==="H1")b.className="part";
    let t=short(h);if(cnt[t]>1&&/:/.test(h.textContent)){t=h.textContent.replace(/^[^:]*:\s*/,"").replace(/\s*\(.*$/,"").trim();t=t.charAt(0).toUpperCase()+t.slice(1)}   // "Auto: fault rules" -> "Fault rules" when several start with "Auto"
    b.textContent=t;b.onclick=()=>h.scrollIntoView({block:"start"});jump.appendChild(b)});
  body.querySelectorAll("tr").forEach(tr=>{if(!tr.querySelector("td")){tr.dataset.noread="";return}mark(tr)});   // header rows aren't read (as on the printable page)
  body.querySelectorAll("li").forEach(li=>{if(!li.closest(".rcp"))mark(li)});
  body.querySelectorAll("section.rcp").forEach(mark);   // a recipe card is one line: its steps are read, not opened one by one
  const eo=[...body.querySelectorAll("li")].find(x=>/^E&O: \$3M per claim, \$6M aggregate/.test(x.textContent));   // task 403: the E&O and fidelity picture under the E&O line
  if(eo&&window.EOPIC){const li=document.createElement("li");li.className="eoli";li.dataset.noread="";li.innerHTML=EOPIC.html();eo.after(li)}
}
function mark(el){el.classList.add("nrow");el.tabIndex=0;el.setAttribute("aria-expanded","false")}
/* task 410: the OPCF paragraph ("2 named persons drive other cars · 5 rent or lease to a lessee · ...") gives way to the course's own
   "Endorsements in four groups" card (lesson 3, cloned as the side panel shows it), so the forms read the same everywhere; that card now has
   every number the paragraph has. The printable page keeps the paragraph. If the card is missing a number, the paragraph stays. */
function opcfCard(body){
  const h=[...body.querySelectorAll("h2")].find(x=>/^OPCF endorsements/.test(x.textContent)),p=h&&h.nextElementSibling;
  if(!p||p.tagName!=="P"||!/ · /.test(p.textContent)||typeof cloneFig!=="function")return;
  const fig=cloneFig("Endorsements in four groups"),grid=fig&&fig.querySelector(".ogrid");if(!grid)return;
  const has=new Set([...grid.querySelectorAll("em")].flatMap(e=>e.textContent.split("/").map(x=>x.trim())));
  if(!p.textContent.split(" · ").every(s=>has.has((/^(\d{1,2}[A-Z]?)/.exec(s)||[])[1])))return;
  if(!/exam book/.test(h.textContent))h.textContent=h.textContent.replace(/\)\s*$/,", not in the exam book)");
  const w=document.createElement("div");w.className="nopcf";w.dataset.noread="";w.append(...fig.childNodes);
  const ol=document.createElement("p");ol.className="nopl";ol.innerHTML='<button type="button" class="opcflink" data-noabbr data-noread>OPCF list ›</button> every form as a card, in the side panel';
  ol.querySelector("button").onclick=e=>window.SIDE&&SIDE.open("opcf",null,e.currentTarget);
  const n=p.nextElementSibling;if(n&&n.tagName==="P")n.textContent=n.textContent.replace(/^\*\s*/,"");   // the note's "*" pointed at the paragraph's 19* and 39*
  p.replaceWith(w,ol)}
/* which topic a line practises, chosen by hand (task 702: a word search sent "Cancel for non-payment" to travel). The first entry whose words are in the line counts;
   a line with no entry has no button. [words, topics.js subject|label, FACT below] */
const LT={sc:"auto|Statutory conditions",ab:"auto|4 · Accident benefits",ua:"auto|5 · Uninsured auto",car:"auto|7 · Your car",dc:"auto|DCPD = damage × % not at fault",fr:"auto|Fault Determination Rules",
 mb:"auto|Mandatory benefits (2026)",ob:"auto|47R · Optional benefits",p95:"auto|95% injuries, 5% car",ribo:"gen|RIBO",eo:"gen|E&O",tr:"gen|Trust account",ba:"gen|Broker vs agent vs direct writer",
 l1:"gen|Level 1 = supervised",lr:"gen|Loss ratio",ho:"hab|Homeowners",b:"hab|B · Garage, shed, fence",hc:"hab|Co-insurance",cc:"com|Co-insurance",rc:"hab|RC vs ACV",sl:"hab|Special limits → schedule",
 w:"hab|Water trio",ag:"com|Aggregate",st:"com|Stock",oh:"trv|OHIP 153 days",em:"trv|Emergency medical",min:"auto|$200,000 minimum",fs:"gen|FSRA"};
// task 704: a third part names the fact: the round holds only the topic's questions about that fact; none = "Read the topic" alone
const FACT={misc:/largest fine|Which order is NOT/i,fine:/largest fine|Which order is NOT|guilty of an offence|breaking the Act is an offence/i,offence:/guilty of an offence|breaking the Act is an offence/i,explain:/written complaint/i,none:/(?!)/,
 who:/as the RIB Act defines|to be registered under the RIB Act|isn't registered|no certificate under the RIB Act|register as an insurance broker/i,tell:/register with RIBO/i,parked:/parked car|illegally parked/i,
 back:/U-turn|backing/i,left:/making a left turn|into the path of an oncoming car/i,two:/two rules|Two Fault Determination Rules|went through a red light/i,stolen:/stolen|covers theft/i,equity:/equity/i,quarter:/unlicensed insurer/i};
const LINETOPIC=[
 // the night-before page
 ["Accident benefits: tell",LT.ab],["Uninsured auto (injury)",LT.ua],["Hit-and-run",LT.ua],["Statutory declaration",LT.sc],["Insurer pays (if it doesn't repair",LT.sc],["Insurer repairs instead of paying",LT.sc],
 ["Sue for car or contents",LT.sc],["Cancel for non-payment",LT.sc],["Cancel for other reasons",LT.sc],["Days count from: registered mail",LT.sc],["After 60 days in force",LT.sc],["You cancel: short rate",LT.sc],
 ["Broker: deposit trust money",LT.tr],["Broker: tell RIBO",LT.ribo,FACT.tell],["$3M per claim, $6M aggregate",LT.eo],["Fines: misconduct",LT.ribo,FACT.fine],["Uninsured auto car damage",LT.ua],["95/5: injuries",LT.p95],
 ["Theft rental (All Perils",LT.car,FACT.stolen],["s. 17: parked car hit",LT.fr,FACT.parked],["s. 19: backing up",LT.fr,FACT.back],["Also: two cars, two rules",LT.fr,FACT.two],["s. 20: charged with impaired",LT.fr],["Broker: for pay",LT.ribo,FACT.who],["Agent: licensed as an agent",LT.ba],["Direct writer: an insurer",LT.ba],["Still mandatory: medical",LT.mb],
 ["Now optional (Parts",LT.ob],["On renewal, old benefits continue",LT.ob],["Peril = the cause of a loss","gen|Peril vs hazard"],["Broker: works for the client",LT.ba],["Coverages A to D are property",LT.ho],
 ["Homeowner: A, C, D, E. Tenant","hab|Tenant · no building"],["Basic, broad, comprehensive =","hab|Comprehensive · all risks"],["Sewer backup",LT.w],["Co-insurance: home worth",LT.hc],
 ["Actual cash value = replacement cost",LT.rc],["Vacancy limit (common)","hab|Vacancy (often 30 days)"],["has its own Coverages A to D","com|CGL"],["Occurrence: when it happened","com|Occurrence vs claims-made"],
 ["Bond, three parties","com|Bonds"],["pays little outside Canada",LT.oh],["Pre-existing conditions must be stable","trv|Pre-existing and stability"],["Call the assistance company first","trv|Call assistance first"],
 ["up to 212 days away in any 12 months",LT.oh],["Cancellation = before you leave","trv|Trip interruption"],["Insurer pays attendant care",LT.ab],["Insurer pays income replacement",LT.ab],["Insurer pays death, funeral",LT.ab],
 ["You choose one weekly benefit",LT.ab],["Unlicensed insurer: return",LT.fs,FACT.quarter],["cancellation takes effect after the Manager",LT.eo],["or fidelity cancellation or cut",LT.eo],
 ["Complaint: time to give a written",LT.ribo,FACT.explain],["Notice of Suspension",LT.ribo,FACT.none],["Resigned: ask for reinstatement",LT.ribo,FACT.none],
 // the last-look page: its 50 lines
 ["Insurer cancels for a missed payment",LT.sc],["Insurer cancels for any other reason",LT.sc],["Registered mail: the days count",LT.sc],["Policy in force over 60 days",LT.sc],["You cancel = short rate",LT.sc],
 ["Report an accident with injury",LT.sc],["pays your not-at-fault part",LT.dc],["Book example: 25% at fault",LT.dc],["100% at fault and no Collision",LT.car],["applies only if the accident is in Ontario","auto|6 · DCPD"],
 ["An identified uninsured driver damages your car: Section 5",LT.ua],["Hit and run by a driver",LT.ua],["Rear-end collision in the same lane",LT.fr],["Weather and road conditions",LT.fr],["A parked car that is hit",LT.fr,FACT.parked],["Backing up, a U-turn",LT.fr,FACT.back],["Turning left into the path",LT.fr,FACT.left],["Two cars, and two rules apply",LT.fr,FACT.two],["Minor injury: $3,500",LT.mb],
 ["Income replacement is now optional",LT.ab],["44R family protection","auto|44R · Family Protection"],["Trust money: deposit it",LT.tr],["$3 million per claim, $6 million aggregate",LT.eo],["Misconduct fine (Discipline",LT.ribo,FACT.misc],["Offence under the Act (court)",LT.ribo,FACT.offence],["Equity: the greater",LT.eo,FACT.equity],["Stolen car: rental from",LT.car,FACT.stolen],
 ["CEO in writing within 10 calendar days",LT.ribo,FACT.tell],["An agent licensed under the Insurance Act",LT.ba],["Only a Level 3 can be",LT.l1],["Complaint about a broker","gen|OmbudService"],["Carry the required amount",LT.cc],
 ["A detached garage is Coverage B",LT.b],["A special limit often applies",LT.sl],["excludes owned vehicles and professional advice","com|SPF 6 · non-owned"],["A certificate only shows coverage",LT.st],
 ["The aggregate caps the year",LT.ag],["Insurable interest for property: at the time of loss. Loss ratio",LT.lr],
 // its calculation cards
 ["pays (the other car is insured, you are partly",LT.dc],["2. Collision pays",LT.dc],["and Collision together",LT.dc],["4. Fault from a rule first",LT.fr],["5. Collision or Comprehensive alone",LT.car],
 ["the car and the things in it",LT.dc],["7. Car and trailer",LT.car],["8. An identified uninsured driver",LT.ua],["9. Uninsured driver: 95%",LT.p95],["10. Two policies, and you drive","auto|Two policies, one accident"],
 ["12. Refund when the insurer cancels",LT.sc],["13. Income replacement benefit",LT.ab],["14. Medical, rehabilitation",LT.mb],["15. Minimum equity",LT.eo,FACT.equity],["16. Trust position",LT.tr],["17. Loss ratio",LT.lr],
 ["18. Co-insurance",LT.cc],["19. Co-insurance",LT.cc],["20. Actual cash value",LT.rc],["21. Actual cash value",LT.rc],["22. Replacement cost",LT.rc],["23. A deductible per occurrence","com|Per claim / per occurrence"],
 ["24. One home claim",LT.ho],["25. Two policies on the same property","gen|Contribution"],["26. Coverage D","hab|D · Hotel after a loss"],["27. Coverage B",LT.b],["28. Condo: loss assessment","hab|Condo unit owner"],
 ["per-occurrence limit and aggregate",LT.ag],["30. Umbrella above","com|Umbrella"],["31. Business interruption","com|Business interruption"],["32. Travel: take off",LT.em],
 // its table of other sums
 ["Stereo or electronics",LT.car],["Rental car (temporary substitute)",LT.car],["Hurt by an uninsured driver outside Ontario",LT.ua],["Missed instalments",LT.sc],["Two named insureds on one policy","auto|One policy, two names"],["A return due after the end of a quarter",LT.fs,FACT.quarter],["Not at fault,",LT.dc],["A merchant's stock is destroyed",LT.st],
 ["Special limit on jewellery",LT.sl],["Baggage with a per-item limit","trv|Baggage"],["Days outside Ontario",LT.oh],["Least insurance to avoid a co-insurance penalty",LT.cc],["A special limit that applies only to theft",LT.sl],
 ["Which items are Coverage B",LT.b],["A specific limit for each building","com|Blanket"],["Crash where the local minimum liability limit",LT.min],["A multi-trip plan with a limit","trv|Top-up"],["Months compared with a limit in weeks",LT.ab]];
function practice(text){if(typeof TOPICS==="undefined"||typeof Q==="undefined")return null;const e=LINETOPIC.find(x=>text.includes(x[0]));if(!e)return null;
  for(const [ti,t] of TOPICS.entries())for(const [gi,g] of t.groups.entries())for(const [ii,it] of g.items.entries())if(t.d+"|"+it[0]===e[1])return {label:it[0],it,d:t.d,at:`${ti}.${gi}.${ii}`,fact:e[2]};
  return null}
function figure(text){if(typeof FIGRULES==="undefined"||typeof cloneFig!=="function")return null;
  for(const r of FIGRULES){const m=r[0],re=m instanceof RegExp?m:m.re;if(!re||re.source===".")continue;if([].concat(re).every(x=>x.test(text))&&!(m.not&&m.not.test(text))){const f=cloneFig(r[1]);if(f)return [r[1],f]}}return null}
function more(row){
  const rcp=row.matches("section.rcp"),key=rcp?[...row.querySelectorAll("h3,.ruse")].map(x=>x.textContent).join(" "):row.textContent;
  const text=key.replace(/\s+/g," ").trim(),box=document.createElement("div");box.className="nmore";box.dataset.noabbr="";
  const seen=new Set(),cites=[...row.querySelectorAll("a.cite")].filter(a=>{const k=a.dataset.law+"|"+a.dataset.sec;if(seen.has(k))return false;seen.add(k);return true});
  let n=0;
  cites.forEach(a=>{const c=window.CITES&&CITES.find(a.dataset.law,a.dataset.sec);if(!c||!c.summary)return;n++;
    const p=document.createElement("p");p.className="ncite";p.innerHTML=`<b>${esc(a.textContent)}${c.title?": "+esc(c.title):""}</b>${esc(c.summary)}`;box.appendChild(p)});
  const btns=document.createElement("div");btns.className="nbtns";
  cites.slice(0,3).forEach(a=>{const b=document.createElement("button");b.type="button";b.className="btn ghost";b.textContent="See "+a.textContent;b.onclick=()=>a.click();btns.appendChild(b)});
  if(rcp&&window.CALC&&CALC.openFor){const b=document.createElement("button");b.type="button";b.className="btn ghost";b.textContent="Open the calculator";b.onclick=()=>CALC.openFor(row);btns.appendChild(b)}
  const pr=practice(text);
  if(pr&&window.practiseWeak){box.dataset.topic=pr.d+"|"+pr.label;const own=ownQs(pr.it,pr.d).filter(q=>!pr.fact||pr.fact.test(q.q+" "+q.o[q.a]));   // task 702: only the topic's own questions; task 704: about the line's fact
    topicBtns(own,pr.at,()=>practiseWeak({own,label:pr.label+(pr.fact?" · this fact":""),at:pr.at})).forEach(([t,go])=>{const b=document.createElement("button");b.type="button";b.className="btn ghost";b.textContent=t;b.onclick=go;btns.appendChild(b)})}
  const fg=figure(text);
  if(!n&&!fg&&!btns.children.length){const p=document.createElement("p");p.className="nnone";p.textContent="Nothing more on this line: the section and the words above are all the course has.";box.appendChild(p)}
  if(fg){const w=document.createElement("div");w.className="qfig";const h=document.createElement("h4");h.className="figt";h.textContent=fg[0];w.append(h,fg[1]);box.appendChild(w)}
  if(btns.children.length)box.appendChild(btns);
  return box}
function closeAll(){V.querySelectorAll(".nmorer,.nmore").forEach(x=>x.remove());V.querySelectorAll('.nrow[aria-expanded="true"]').forEach(r=>r.setAttribute("aria-expanded","false"))}
function toggle(row){const was=row.getAttribute("aria-expanded")==="true";closeAll();if(was)return;
  const box=more(row);row.setAttribute("aria-expanded","true");
  if(row.tagName==="TR"){const tr=document.createElement("tr");tr.className="nmorer";const td=document.createElement("td");td.colSpan=row.children.length;td.appendChild(box);tr.appendChild(td);row.after(tr)}
  else row.appendChild(box)}
V.addEventListener("click",e=>{if(e.target.closest(".nmore,a,button,abbr,input,summary,.eop"))return;if(getSelection&&String(getSelection()).length>2)return;const row=e.target.closest(".nrow");if(row)toggle(row)});
V.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.classList&&e.target.classList.contains("nrow")){e.preventDefault();toggle(e.target)}});
// task 423: the night page counts as read (Today's last read, step 1) when its end is reached after it loaded, or by "Done reading" there
if(P.id==="v-night"){const pr=V.querySelector(".nprint"),w=document.createElement("p");w.className="ndone";w.dataset.noread="";
  w.innerHTML='<button type="button" class="btn ghost" data-ndone aria-pressed="false"></button>';(pr||V.lastElementChild).before(w);
  const b=w.firstChild,paint=()=>{const on=!!(window.LASTREAD&&LASTREAD.done("night"));b.setAttribute("aria-pressed",on);b.textContent=on?"✓ Read. Not done yet? Tap to undo":"Done reading"};
  b.onclick=()=>{if(!window.LASTREAD)return;LASTREAD.set("night",!LASTREAD.done("night"));paint()};
  if("IntersectionObserver" in window)new IntersectionObserver(es=>{if(!es.some(e=>e.isIntersecting)||V.hidden||location.hash!==P.hash||!V.querySelector(".nbody h2"))return;   // only once the page has loaded
    if(window.LASTREAD&&LASTREAD.get("night")===undefined&&!(window.SHARE&&SHARE.jumped()))LASTREAD.set("night",1);paint()}).observe(w);   // a hand "not done" is not undone by scrolling; a shared link that lands at the end is not reading
  addEventListener("hashchange",()=>{if(location.hash===P.hash)paint()});paint()}
function show(){if(location.hash===P.hash)load()}
addEventListener("hashchange",show);show();
const api={load,toggle,closeAll};if(P.id==="v-night")window.NIGHT=api;else window.LASTLOOK=api;
}
})();
