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
// the topic map's question filters (topics.js), as on the map: a line gets "Practise this" when 1 to 80 questions match it
function practice(text){if(typeof TOPICS==="undefined"||typeof Q==="undefined")return null;let best=null;
  TOPICS.forEach((t,ti)=>t.groups.forEach((g,gi)=>g.items.forEach((it,ii)=>{const f=it[3],re=f.re||f,d=f.d;if(!(re instanceof RegExp)||!re.test(text))return;
    const qs=Q.filter(q=>(!d||q.d===d)&&re.test(q.q+" "+q.o.join(" ")));if(qs.length&&qs.length<=80&&(!best||qs.length<best.qs.length))best={label:it[0],qs,it,d:t.d,at:`${ti}.${gi}.${ii}`}})));
  return best}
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
  if(pr&&window.practiseWeak){const own=ownQs(pr.it,pr.d);   // task 702: the topic is found as before, its round holds only its own questions
    topicBtns(own,pr.at,()=>practiseWeak({own,label:pr.label})).forEach(([t,go])=>{const b=document.createElement("button");b.type="button";b.className="btn ghost";b.textContent=t;b.onclick=go;btns.appendChild(b)})}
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
