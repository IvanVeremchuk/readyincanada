/* Source pane: the real document (OAP 1 first) in the side panel.
   Colour 1 (amber) = the part the current study item teaches. Colour 2 (blue) = parts you've already studied.
   Faint outline = other mapped parts: tap one to open its study material. Tap anywhere else to log a "not covered yet" gap.
   Mappings live in src/map-*.json (see src/MAPPING-GUIDE.md); tools/check-src.mjs checks every quote.
   PDF.js loads only when the Source tab opens. */
(function(){
const $=s=>document.querySelector(s);
const css=`
.srcbtn{display:inline-flex;align-items:center;gap:6px;margin:2px 0 10px;padding:6px 12px;min-height:40px;border:1px solid var(--line);border-radius:999px;background:var(--paper);color:var(--accent);font:600 14px var(--body);cursor:pointer}
.srcbtn:hover{border-color:var(--accent)} .srcbtn small{color:var(--muted);font-weight:500}
.srcwrap .srcmean{position:sticky;top:-14px;z-index:2;box-shadow:0 6px 10px -8px rgba(0,0,0,.45);margin:0 0 10px;padding:10px 12px;border:1px solid var(--line);border-left:4px solid var(--accent);border-radius:10px;background:var(--card);font-size:15px;line-height:1.45}
.srcwrap .srcopen{margin-left:4px;border:1px solid var(--line);border-radius:999px;background:var(--paper);color:var(--ink);font:inherit;font-size:13.5px;padding:4px 11px;cursor:pointer}
.srcwrap .srccred{font-size:12.5px;color:var(--muted);line-height:1.4;margin:0 0 8px}
.srcwrap .srcstat{font-size:14px;margin:0 0 8px}
.srcwrap .srckey{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12.5px;color:var(--muted);margin:0 0 8px}
.srcwrap .srckey i{display:inline-block;width:14px;height:10px;border-radius:2px;margin-right:5px;vertical-align:middle}
.srcwrap .srcnav{display:flex;gap:8px;align-items:center;margin:0 0 8px;flex-wrap:wrap}
.srcwrap .srcnav button{min-height:40px;padding:4px 12px;border:1px solid var(--line);border-radius:8px;background:var(--paper);font:600 14px var(--body);cursor:pointer}
.srcpage{position:relative;border:1px solid var(--line);background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.08);cursor:pointer}
.srcpage canvas{display:block;width:100%;height:auto}
.srchl{position:absolute;border-radius:2px;pointer-events:none}
.srchl.cur{background:rgba(255,190,0,.42);mix-blend-mode:multiply}
.srchl.done{background:rgba(40,120,255,.20);mix-blend-mode:multiply}
.srchl.map{outline:1px dashed rgba(40,120,255,.45)}
.srcwrap .srcbar{display:flex;gap:8px;margin:0 0 8px;font-size:13px;color:var(--muted)}
.srcwrap .srcbar label{flex:1 1 0;min-width:0}
.srcwrap .srcbar select{width:100%}
.srcwrap .srcbar select{display:block;margin-top:2px;min-height:40px;max-width:100%;padding:4px 8px;border:1px solid var(--line);border-radius:8px;background:var(--paper);color:var(--ink);font:500 14px var(--body)}
.srcwrap .srcnote{font-size:14.5px;margin:0 0 6px;font-weight:600}
.srcwrap .srctip{font-size:13px;color:var(--muted);margin:0 0 8px}
.srcpages{display:flex;flex-direction:column;gap:10px}
body.inmock .srcwrap .srckey,body.inmock .srcwrap .srctip,body.inmock .srcwrap .srcmean{display:none}
.srcpage{min-height:120px}
.srcbtn.figsrc{min-height:32px;margin:4px 0 0;padding:2px 0;border:0;border-radius:0;background:none;color:var(--muted);font:500 13px var(--body);text-decoration:underline dotted;text-underline-offset:3px}
.srcquote{margin:0 0 8px;padding:10px 12px;border:1px solid var(--line);border-left:5px solid rgba(255,190,0,.9);border-radius:10px;background:var(--card);font-size:14px;line-height:1.45}
.srcquote blockquote{margin:6px 0;font:500 16px/1.5 var(--body);color:var(--ink)} .srcqsec{display:block;font:600 12.5px var(--mono);color:var(--muted)}
.srcquote .srcqgo{margin-top:6px;min-height:40px;padding:4px 12px;border:1px solid var(--accent);border-radius:999px;background:none;color:var(--accent);font:600 14px var(--body);cursor:pointer}
.srczoom{display:none}
@media (min-width:641px){.srcquote{display:none}}
@media (max-width:640px){.srczoom{display:flex;align-items:center;gap:8px;margin:0 -16px 8px;padding:6px 16px;font-size:13px;color:var(--muted);position:sticky;top:-14px;z-index:3;background:var(--paper);border-bottom:1px solid var(--line)}
 .srczoom button{min-height:40px;padding:4px 14px;border:1px solid var(--line);border-radius:999px;background:var(--card);color:var(--ink);font:600 14px var(--body)}
 .srczoom [aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:#fff}
 .srcwrap.z2 .srcpages{overflow-x:auto} .srcwrap.z2 .srcpage{width:200%;flex:none}}
.lwr .lwrgo{margin:0 0 6px}
.lwrlist h4{margin:16px 0 6px;font:700 16px/1.3 var(--display)}
.lwrlist ul{margin:0;padding:0;list-style:none}
.lwrlist li{margin:2px 0;padding:6px 8px 6px 10px;border-radius:8px;font-size:15px;line-height:1.45}
.lwrlist .sub{margin-left:12px} .lwrlist .sub h4{font-size:15px}
.lwrlist :is(li,h4).lwrcur{background:rgba(255,190,0,.30);box-shadow:inset 4px 0 0 rgba(222,150,0,.95)}
.lwrsec{white-space:nowrap;font:600 12.5px var(--mono);color:var(--muted)}
.lwrlist li.lwrpic{padding:4px 0} .lwrpic svg{display:block;width:100%;max-width:440px;height:auto}
.srctoast{position:sticky;bottom:8px;margin:8px 0 0;padding:12px 14px;border-radius:10px;background:var(--card);color:var(--ink);border:1px solid var(--line);border-left:5px solid var(--accent);box-shadow:0 4px 16px rgba(0,0,0,.18);font-size:15px;line-height:1.45}
`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

/* ---------- data ---------- */
let DOCS={},BY={},NOSRC={},ready=null;           // BY: item id -> [entries]
function load(){return ready=ready||(async()=>{
  const j=u=>fetch(u).then(r=>r.ok?r.json():null).catch(()=>null);
  DOCS=(await j("src/docs.json"))||{};const idx=(await j("src/index.json"))||{files:[]};
  const lists=await Promise.all(idx.files.map(f=>j("src/"+f)));
  lists.forEach(l=>(l||[]).forEach(m=>{if(m&&m.id&&m.doc&&(m.quote||(DOCS[m.doc]&&DOCS[m.doc].citeOnly&&m.sec)))(BY[m.id]=BY[m.id]||[]).push(m)}));   // cite-only By-law entries have a section and no quote
  NOSRC=(await j("src/nosource.json"))||{};   // practice items with no document: why
  return BY})()}
const has=id=>!!(BY[id]&&BY[id].some(m=>DOCS[m.doc]&&DOCS[m.doc].file&&!DOCS[m.doc].pending));
const FRONT=/^(about this policy|oap 1|table of contents)$/i;
// What the document is, in one or two plain lines, first in the panel (task 253): the course glossary's own lines (Abbreviations and names),
// and for Reg. 668 the auto lesson's line. Keys: DOCS keys and Laws keys.
const MEAN={oap1:["OAP 1","Ontario Automobile Policy, owner's form. The standard personal auto policy every Ontario insurer uses."],
  sabs:["SABS","Statutory Accident Benefits Schedule (O. Reg. 34/10). The regulation that sets accident benefits for people injured in car accidents."],
  rib:["RIB Act","Registered Insurance Brokers Act. The Ontario law that creates RIBO and sets broker rules."],
  reg991:["Reg. 991","Regulation 991 under the RIB Act. Holds the broker code of conduct, trust account and record rules."],
  fdr:["Reg. 668","Fault Determination Rules (R.R.O. 1990, Reg. 668). They set fault from diagrams, not from what drivers say."]};
MEAN.ribact=MEAN.rib;MEAN.reg668=MEAN.fdr;
const meanCard=k=>{const m=MEAN[k];return m?`<p class="srcmean"><b>${m[0]}</b>: ${m[1]}</p>`:""};   // entries on the OAP 1's front pages (see heading() below)

/* ---------- ids, same rules as tools/src-items.mjs ---------- */
const slug=t=>t.toLowerCase().replace(/&[a-z]+;/g," ").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,60);
function lessonId(h){const d=h.closest("details.lesson"),t=d&&d.querySelector("summary h3"),n=t&&(t.textContent.match(/^(\d)\./)||[])[1];
  if(!n)return null;const c=h.cloneNode(true);c.querySelectorAll(".abx,.srcbtn").forEach(x=>x.remove());   // ignore the abbreviation helper's added "(…)"
  return `lesson:${n}:${slug(c.textContent)}`}

/* ---------- studied ---------- */
const seen=(()=>{try{return JSON.parse(localStorage.getItem("ribo-seen")||"{}")}catch(e){return{}}})();
function markSeen(id){if(!id||seen[id])return;seen[id]=Date.now();try{localStorage.setItem("ribo-seen",JSON.stringify(seen))}catch(e){}}
function studied(id){if(seen[id])return true;
  if(id.startsWith("q:")){try{const s=JSON.parse(localStorage.getItem("ribo-stats")||"{}")[id.slice(2)];return !!(s&&s.c>0)}catch(e){}}
  return false}

/* ---------- PDF ---------- */
let lib=null;const docs={},pages={};
async function pdfjs(){if(lib)return lib;lib=await import("./vendor/pdfjs/pdf.min.mjs");
  lib.GlobalWorkerOptions.workerSrc=new URL("vendor/pdfjs/pdf.worker.min.mjs",location.href).href;return lib}
async function getDoc(id){if(!docs[id]){const L=await pdfjs();docs[id]=L.getDocument({url:new URL(DOCS[id].file,location.href).href,isEvalSupported:false,disableRange:true,disableStream:true}).promise}return docs[id]}
const squash=s=>s.normalize("NFKC").replace(/[’‘]/g,"'").replace(/[“”]/g,'"').replace(/[–—‑]/g,"-").replace(/\s+/g,"").toLowerCase();
async function pageText(id,n){const k=id+":"+n;if(pages[k])return pages[k];
  const p=await (await getDoc(id)).getPage(n),tc=await p.getTextContent();let s="",owner=[];
  let pos=[];
  tc.items.forEach((it,i)=>{const raw=it.str||"",q=squash(raw);s+=q;for(let c=0;c<q.length;c++)owner.push(i);
    // where each kept character sits in the line, so a highlight can start and end mid-line (only when char-by-char gives the same text)
    const per=[];[...raw].forEach((ch,r)=>{for(const _ of squash(ch))per.push(r)});const ok=per.length===q.length;for(let c=0;c<q.length;c++)pos.push(ok?per[c]:-1)});
  return pages[k]={s,owner,pos,items:tc.items}}
const found={};   // entry -> {page, items}
async function locate(m){if(m.at)return m.at;if(found[m.id+"|"+m.quote])return found[m.id+"|"+m.quote];
  const d=await getDoc(m.doc),q=squash(m.quote);
  for(let n=1;n<=d.numPages;n++){const t=await pageText(m.doc,n),at=t.s.indexOf(q);
    if(at>=0){const span={};for(let c=at;c<at+q.length;c++){const i=t.owner[c],r=t.pos[c];const sp=span[i]||(span[i]=[1e9,-1,true]);if(r<0)sp[2]=false;else{sp[0]=Math.min(sp[0],r);sp[1]=Math.max(sp[1],r)}}
      return found[m.id+"|"+m.quote]={page:n,items:[...new Set(t.owner.slice(at,at+q.length))],span}}}
  return found[m.id+"|"+m.quote]={page:0,items:[]}}
async function onPage(doc,n){const out=[],only=document.body.dataset.tab==="book";for(const [id,list] of Object.entries(BY))for(const m of list)if(m.doc===doc&&(!only||id===cur)&&(!id.startsWith("cite:")||id===cur)){const f=await locate(m);if(f.page===n)out.push({id,m,f})}return out}

/* ---------- reading memory: per document, on this device ----------
   Saved only after the reader scrolls through 3 or more pages by hand (wheel, touch, keys, the scroll bar).
   A jump from a link, a cite, "Go to" or Practice following a question never saves, so a short look elsewhere keeps the place.
   Opening the pane without a target (its tab, the document picker, a reload) goes back to the saved place. */
const RKEY="ribo-src-read",READ_PAGES=3;
const readAll=()=>{try{return JSON.parse(localStorage.getItem(RKEY)||"{}")}catch(e){return{}}};
const readPlace=doc=>{const r=readAll()[doc];return r&&r.p>=1?r:null};
function saveRead(doc,p,f){const all=readAll();all[doc]={p,f:Math.round(f*1000)/1000,t:Date.now()};try{localStorage.setItem(RKEY,JSON.stringify(all))}catch(e){}}
let userAt=0,walk=null;   // userAt: last time the reader scrolled by hand; walk: pages passed by hand since the last jump
function inView(){const S=shown;if(!S||!body||!body.contains(S.pages[0]))return null;const top=body.getBoundingClientRect().top+8;
  const el=S.pages.find(e=>e.getBoundingClientRect().bottom>top);if(!el)return null;const r=el.getBoundingClientRect();return {n:+el.dataset.n,f:Math.max(0,Math.min(1,(top-r.top)/r.height))}}
function jumped(){userAt=0;const v=inView();walk={doc:shown&&shown.doc,pages:new Set(v?[v.n]:[])}}   // after any jump the app makes
function tracked(){const now=Date.now();if(now-userAt>1200)return;userAt=now;const S=shown,v=inView();if(!S||!v)return;   // a scroll the reader made (or its glide)
  if(!walk||walk.doc!==S.doc)walk={doc:S.doc,pages:new Set()};walk.pages.add(v.n);
  if(walk.pages.size>=READ_PAGES)saveRead(S.doc,v.n,v.f)}
function hands(b){const mark=()=>{userAt=Date.now()};
  b.addEventListener("wheel",mark,{passive:true});b.addEventListener("touchmove",mark,{passive:true});
  b.addEventListener("keydown",e=>{if(/^(Arrow(Up|Down)|Page(Up|Down)|Home|End| )$/.test(e.key)&&!e.target.closest("select,input,button"))mark()});
  b.addEventListener("pointerdown",e=>{if(e.target===b)mark()})}   // the scroll bar itself
async function goRead(r){const S=shown;if(!S)return false;const el=S.pages[r.p-1];if(!el)return false;
  body.scrollTop+=el.getBoundingClientRect().top-body.getBoundingClientRect().top+(r.f||0)*el.getBoundingClientRect().height;
  await paint(r.p);body.scrollTop+=el.getBoundingClientRect().top-body.getBoundingClientRect().top+(r.f||0)*el.getBoundingClientRect().height;jumped();return true}

/* ---------- view: the whole document; pages are drawn when they scroll near and dropped when far ---------- */
const isBook=()=>document.body.dataset.tab==="book";let vt=0,gt=0;   // isBook: the Exam book page (book.js) shows the document only; vt, gt: the newest view and the newest jump win (quick arrow keys there)
let cur=null,body=null,headEl=null,shown=null,want=null;   // shown: {doc, d, pages:[div], io, pre}
const panelOpen=()=>{const s=$("#side");return !!(s&&!s.hidden&&s.querySelector('[data-stab="src"][aria-selected="true"]')&&body)};
function reasonFor(id){   // why an item has no document link, when we can tell
  if(!id||!id.startsWith("q:")||typeof Q==="undefined")return "";
  const q=Q.find(x=>x.id===id.slice(2));if(!q)return "";
  const k=NOSRC[id];if(k)return {general:"it rests on a general insurance principle, and none of the documents hosted here states it",bylaw:"it comes from a RIBO By-law or RIBO guidance, which can't be shown here",other:"it comes from another law or body, not hosted here"}[k]||"";
  const m=(q.q+" "+(q.o||[]).join(" ")).match(/OPCF\s?(\d+[A-Z]?)/i);
  if(m)return `OPCF ${m[1].toUpperCase()} is a separate form, not part of OAP 1`;
  if(["hab","com","trv"].includes(q.d))return "home, commercial and travel wordings belong to each insurer, so they aren't hosted here";
  const law={fdr:"reg668",rib:"ribact",reg991:"reg991",sabs:"sabs"}[q.law];
  if(law&&DOCS[law]&&!DOCS[law].file)return `${DOCS[law].short||law} isn't hosted here as a PDF`;
  return ""}
async function view(head,b,ref,opt){const my=++vt;headEl=head;body=b;await load();if(my!==vt)return;opt=opt||{};
  if(ref&&typeof ref==="object"&&ref.link)return linkView(head,b,ref.link,ref.sec);   // nothing of it on this site: one line with its official page
  if(ref&&typeof ref==="object"&&ref.law)return lawView(head,b,ref.law,ref.sec);   // a law with no PDF here: its Laws-tab text
  if(ref===undefined&&!opt.pre&&lawShown&&!document.body.classList.contains("inmock"))return lawView(head,b,lawShown.law,lawShown.sec);   // the Source tab again: the same Laws text
  const reopen=ref===undefined&&!opt.pre;   // the Source tab, or the pane opened again with no target
  if(typeof ref==="string")cur=ref;else if(ref&&ref.id)cur=ref.id;
  const book=document.body.classList.contains("inmock");if(book)cur=null;   // during a mock: the exam book, with no item, highlights or jump
  const hostedL=cur&&has(cur)?BY[cur].filter(x=>DOCS[x.doc]&&DOCS[x.doc].file):[],link=hostedL.find(x=>!FRONT.test(String(x.sec||"").trim()))||hostedL[0]||null,pre=!!opt.pre;   // an item with an entry inside the rules opens there, not at the policy's summary page
  const away=!link&&cur&&BY[cur]?BY[cur].find(x=>DOCS[x.doc]&&!DOCS[x.doc].file):null;   // linked, but to a law not hosted yet or a cite-only by-law
  const waitAns=!!away&&cur.startsWith("q:")&&(()=>{try{return typeof answered!=="undefined"&&!answered&&!(typeof mock!=="undefined"&&mock&&!mock.done)&&deck[i]&&"q:"+deck[i].id===cur}catch(e){return false}})();
  if(away&&!pre&&!book&&!waitAns&&DOCLAW[away.doc]&&lawMatch(DOCLAW[away.doc],away.sec))return lawView(head,b,DOCLAW[away.doc],finer(cur,away.sec));   // answered: the law's rule, highlighted, in this pane
  lawShown=null;
  const hostedIds=Object.keys(DOCS).filter(k=>DOCS[k].file&&!DOCS[k].pending);
  const doc=(link&&!pre&&link.doc)||want||(shown&&shown.doc)||hostedIds[0];
  if(!doc){head.textContent="Source";b.innerHTML="<p>No document is available yet.</p>";return}
  const D=DOCS[doc];head.textContent=link&&!pre?`${D.short||doc}, ${/^[a-z]/i.test(link.sec)?link.sec:"s. "+link.sec}`:(D.short||doc);
  headLink=link&&!pre?{text:head.textContent,page:0}:null;
  const fresh=!shown||shown.doc!==doc||!b.contains(shown.pages[0]);if(fresh)await build(b,doc);else{const d=b.querySelector(".srcdoc");if(d)d.innerHTML=docPick(doc)}   // a mock started or ended since: its list differs
  if(my!==vt)return;
  shown.pre=pre;
  const back=!book&&(fresh||reopen)&&(reopen||!(link&&!pre))?readPlace(doc):null;   // go back to where the reader last read
  const n=b.querySelector(".srcnote");if(!n)return;   // task 380: the panel moved on to another tab while the document loaded
  if(pre&&NOSRC[cur])n.textContent=`No document for this question: ${reasonFor(cur)}. The OAP 1 is below.`;
  else if(pre)n.textContent=link?"This question has a link to the document. Answer it first; then the matching part is highlighted here.":`No document link for this question yet${reasonFor(cur)?` (${reasonFor(cur)})`:""}. The whole document is below.`;
  else if(link)n.textContent=cur.startsWith("cite:")?`${D.short||doc}, ${/^[a-z]/i.test(link.sec)?link.sec:"s. "+link.sec}: highlighted below.`:`Highlighted: the part this item teaches (${D.short||doc}, ${/^[a-z]/i.test(link.sec)?link.sec:"s. "+link.sec}).`;
  else if(waitAns)
    n.textContent=`This question has a source in ${(DOCS[away.doc]||{}).short||"a law"}. Answer it first; then the section is named here. The OAP 1 is below.`;
  else if(away){const A=DOCS[away.doc]||{},sec=String(away.sec||"").trim();   // a cite-only by-law, or a section the Laws tab has no rule for
    n.textContent=A.citeOnly?`This ${cur.startsWith("q:")?"question":"part"} comes from ${sec||A.short}. RIBO's by-laws can't be shown here (RIBO's terms need written consent); read them on ribo.com. The OAP 1 is below.`
      :`This ${cur.startsWith("q:")?"question":"part"} comes from ${A.short||away.doc}${sec?", "+sec:""}. Its PDF isn't hosted here, and the Laws tab has no rule for that section. The OAP 1 is below.`}
  else if(cur&&NOSRC[cur])n.textContent=`No document for this question: ${reasonFor(cur)}. The OAP 1 is below.`;
  else if(cur)n.textContent=`No document link for this ${cur.startsWith("q:")?"question":"part"} yet${reasonFor(cur)?` (${reasonFor(cur)})`:""}. The whole document is below.`;
  else n.textContent=book?`Exam book. In the real exam, RIBO's reference document (a PDF of the policy and laws) is open on your screen. Use it to check an answer, not to search from the start. Only the ${D.short||doc} is here for now; "Go to" lists its sections.`:`The whole ${D.short||doc}. Parts you've studied are marked in blue.`;
  /* phones: the mapped quote as readable text, above the (small) page */
  b.querySelectorAll(".srcquote").forEach(x=>x.remove());let qc=null;
  if(link&&!pre&&link.quote){qc=document.createElement("div");qc.className="srcquote";const lb=document.createElement("b"),bq=document.createElement("blockquote"),sc=document.createElement("span");
    lb.textContent=`The ${D.short||doc} says:`;bq.textContent=`“${link.quote}”`;sc.className="srcqsec";sc.textContent=`${D.short||doc}, ${/^[a-z]/i.test(link.sec)?link.sec:"s. "+link.sec}`;qc.append(lb,bq,sc);n.after(qc)}
  await refresh();if(my!==vt)return;if(book&&bookTop){bookTop=false;b.scrollTop=0;jumped()}
  if(back){if(qc)qc.remove();n.append(` Back where you were reading: page ${back.p}.`);
    if(link&&!pre){const g=document.createElement("button");g.type="button";g.className="srcopen srchere";g.textContent="Show the highlighted part";
      g.onclick=async()=>{const f=await locate(link);if(f.page)await goPage(f.page,true)};n.append(" ",g)}
    await goRead(back)}
  else if(link&&!pre){const f=await locate(link);if(my!==vt)return;if(f.page){if(headLink)headLink.page=f.page;
    if(qc){qc.querySelector(".srcqsec").textContent+=` · page ${f.page} of the PDF`;const g=document.createElement("button");g.type="button";g.className="srcqgo";g.textContent="Show it on the page ↓";g.onclick=()=>goPage(f.page,true);qc.appendChild(g)}
    const r=readPlace(doc);if(r&&Math.abs(r.p-f.page)>1){const g=document.createElement("button");g.type="button";g.className="srcopen srcback";g.textContent=`Back to where you were reading (page ${r.p})`;
      g.onclick=()=>goRead(readPlace(doc)||r);n.append(" ",g)}   // a link is a short look: the saved place stays one tap away
    if(qc&&innerWidth<=640&&!isBook()){b.scrollTop=0;jumped();paint(f.page)}else await goPage(f.page,true)}}   // phones open at the readable quote; the page is one tap away
  if(!b._srcScroll){b._srcScroll=true;hands(b);let q=false;b.addEventListener("scroll",()=>{if(q)return;q=true;requestAnimationFrame(()=>{q=false;followHead();tracked()})},{passive:true})}}

/* the header names the section shown: the item's own while its page is in view, otherwise the section of the page in view */
let headLink=null;
function secOf(n){const os=[...body.querySelectorAll(".srcsec option")].filter(o=>o.value).map(o=>({p:+o.value,t:o.textContent.replace(/\s*·\s*p\.\s*\d+\s*$/,"").trim()}));
  const at=os.filter(o=>o.p===n),before=os.filter(o=>o.p<n),o=at.length?at[0]:before[before.length-1];if(!o)return "";
  const m=o.t.match(/^(\d+(?:\.\d+)+)\s/);if(m)return "s. "+m[1];const sct=o.t.match(/^Section \d+/i);if(sct)return sct[0];return o.t.length<=34?o.t:""}
function followHead(){const S=shown;if(!S||!body||!headEl||!body.contains(S.pages[0]))return;
  const top=body.getBoundingClientRect().top+body.clientHeight*.3;const el=S.pages.find(e=>e.getBoundingClientRect().bottom>top);if(!el)return;
  const n=+el.dataset.n,D=DOCS[S.doc]||{};
  if(headLink&&headLink.page&&Math.abs(n-headLink.page)<=1){headEl.textContent=headLink.text;return}
  const sec=secOf(n);headEl.textContent=sec?`${D.short||S.doc}, ${sec}`:(D.short||S.doc)}

async function build(b,doc){const D=DOCS[doc];if(shown&&shown.io)shown.io.disconnect();
  const pick=docPick(doc);
  b.innerHTML=`<div class="srcwrap">
    ${meanCard(doc)}<div class="srcbar"><label>Document <select class="srcdoc">${pick}</select></label><label>Go to <select class="srcsec"><option value="">Section…</option></select></label></div>
    <p class="srcnote" role="status"></p>
    <p class="srctip">Tip: tap <b>📄 See it in the policy</b> under a lesson, explainer or Practice answer to jump to that part.</p>
    <p class="srckey"><span><i style="background:rgba(255,190,0,.6)"></i>this part</span><span><i style="background:rgba(40,120,255,.3)"></i>studied</span><span><i style="outline:1px dashed rgba(40,120,255,.6)"></i>tap to study</span></p>
    <p class="srczoom" role="group" aria-label="Page size">Page size: <button type="button" data-z="1" aria-pressed="true">Fit width</button><button type="button" data-z="2" aria-pressed="false">2×</button></p>
    <p class="srccred">${D.title}.${D.version?` Version: ${D.version}.`:""} ${D.credit||""} ${D.official?`<a href="${D.official}" target="_blank" rel="noopener">${D.officialName||"official source"}</a>.`:""} <a href="#" onclick="window.VOTES&&VOTES.exportFile();return false">Export my votes and gaps</a>.</p>
    <div class="srcpages"><p class="srcload">Opening the document…</p></div></div>`;
  const d=await getDoc(doc),vp1=(await d.getPage(1)).getViewport({scale:1});
  const wrap=b.querySelector(".srcpages");if(!wrap)return;wrap.innerHTML="";   // a law took the panel while the document opened
  const pages=[];
  for(let n=1;n<=d.numPages;n++){const el=document.createElement("div");el.className="srcpage";el.dataset.n=n;el.style.aspectRatio=`${vp1.width} / ${vp1.height}`;
    el.setAttribute("aria-label",`Page ${n} of ${d.numPages}`);el.onclick=e=>tapPage(el,e);wrap.appendChild(el);pages.push(el)}
  const io=new IntersectionObserver(es=>es.forEach(en=>{const k=+en.target.dataset.n;if(en.isIntersecting)paint(k);else unpaint(k)}),{root:b,rootMargin:"900px 0px"});
  pages.forEach(p=>io.observe(p));shown={doc,d,pages,io,pre:false};
  b.querySelector(".srcdoc").onchange=e=>pickDoc(b,e.target.value);
  b.querySelector(".srczoom").onclick=e=>{const z=e.target.closest("[data-z]");if(!z)return;const w=b.querySelector(".srcwrap");
    setZoom(b,+z.dataset.z===2&&w&&w.classList.contains("z2")?1:+z.dataset.z)};   // task 208: 2× again goes back to Fit width
  const sel=b.querySelector(".srcsec");sel.onchange=()=>{if(sel.value)goPage(+sel.value)};
  try{let out=await d.getOutline()||[];if(out.length===1&&out[0].items&&out[0].items.length)out=out[0].items;   // skip a single title bookmark
    const flat=[];const walk=(l,dep)=>l.forEach(o=>{flat.push([o,dep]);if(o.items&&dep<1)walk(o.items,dep+1)});walk(out,0);
    for(const [o,dep] of flat){let dest=o.dest;if(typeof dest==="string")dest=await d.getDestination(dest);if(!dest)continue;
      const pi=typeof dest[0]==="object"?await d.getPageIndex(dest[0]):dest[0];if(!(pi>=0))continue;
      const op=document.createElement("option");op.value=pi+1;op.textContent=(dep?"   ":"")+o.title.replace(/\s+/g," ").trim().slice(0,58)+` · p. ${pi+1}`;sel.appendChild(op)}}catch(e){}}

/* phones: fit-width or 2x pages (2x scrolls sideways); redraw the pages near the one in view */
function setZoom(b,z){const w=b.querySelector(".srcwrap"),S=shown;if(!w||!S)return;
  const top=body.getBoundingClientRect().top+80,pg=S.pages.find(el=>el.getBoundingClientRect().bottom>top)||S.pages[0],n=+pg.dataset.n;
  w.classList.toggle("z2",z===2);w.querySelectorAll(".srczoom [data-z]").forEach(x=>x.setAttribute("aria-pressed",String(+x.dataset.z===z)));
  S.pages.forEach(el=>{el._gen=(el._gen||0)+1;el.innerHTML="";el._done=null;el._vp=null;el._marks=null});goPage(n).then(()=>{for(let k=n-2;k<=n+2;k++)if(k>=1&&k<=S.pages.length&&k!==n)paint(k)})}
async function goPage(n,toMark){const S=shown;if(!S)return;const el=S.pages[n-1];if(!el)return;
  const my=++gt,jump=y=>{body.scrollTop+=el.getBoundingClientRect().top-body.getBoundingClientRect().top+y-(isBook()?120:70)};
  jump(0);jumped();let y=await paint(n);
  for(let k=0;k<5&&toMark&&y===null&&my===gt;k++)y=await marks(n);   // the scroll above can start a second redraw of this page, and the older of two gives no place to go to
  if(my!==gt)return;if(toMark&&y!==null)jump(y);jumped()}

async function paint(n){const S=shown;if(!S)return null;const el=S.pages[n-1];if(!el)return null;
  if(!el._done)el._done=(async()=>{const g=el._gen||0,L=await pdfjs(),p=await S.d.getPage(n);
    const w=Math.max(260,el.clientWidth),scale=w/p.getViewport({scale:1}).width,vp=p.getViewport({scale}),dpr=Math.min(2,devicePixelRatio||1);
    const cv=document.createElement("canvas");cv.width=Math.floor(vp.width*dpr);cv.height=Math.floor(vp.height*dpr);
    await p.render({canvasContext:cv.getContext("2d"),viewport:vp,transform:dpr!==1?[dpr,0,0,dpr,0,0]:null}).promise;
    if(shown!==S||(el._gen||0)!==g)return;el.prepend(cv);el._vp=vp;el._scale=scale;el._L=L})();
  await el._done;return marks(n)}
function unpaint(n){const S=shown;const el=S&&S.pages[n-1];if(!el||!el._vp)return;el.innerHTML="";el._done=null;el._vp=null;el._marks=null}
// after the side panel is made wider, draw the pages already shown again so they stay sharp
addEventListener("ribo-sideresize",()=>{const S=shown;if(!S)return;S.pages.forEach((el,k)=>{if(el._vp&&el.clientWidth>el._vp.width*1.15){unpaint(k+1);paint(k+1)}})});
async function refresh(){const S=shown;if(!S)return;for(const el of S.pages)if(el._vp)await marks(+el.dataset.n)}

async function marks(n){const S=shown,el=S&&S.pages[n-1];if(!el||!el._vp)return null;
  const t=await pageText(S.doc,n),vp=el._vp,scale=el._scale,L=el._L;if(!vp)return null;   // the page was cleared for a redraw while its text loaded: the redraw marks it
  const rect=(i,sp)=>{const it=t.items[i];if(!it||!it.str||!it.str.trim())return null;const m=L.Util.transform(vp.transform,it.transform),h=Math.hypot(m[2],m[3]);
    let a=0,b=1;const len=[...it.str].length;if(sp&&sp[2]&&sp[1]>=0&&len){a=sp[0]/len;b=(sp[1]+1)/len}   // part of a line: share of its characters
    const w=it.width*scale/vp.width;return {x:m[4]/vp.width+w*a,y:(m[5]-h)/vp.height,w:w*(b-a),h:h*1.15/vp.height}};
  const tok=el._mk=(el._mk||0)+1,on=document.body.classList.contains("inmock")?[]:await onPage(S.doc,n);if(tok!==el._mk)return null;   // a newer redraw of this page started: let it draw
  el.querySelectorAll(".srchl").forEach(x=>x.remove());const list=[];let top=null;
  for(const {id,f} of on){const cls=id===cur&&!S.pre?"cur":studied(id)?"done":"map";
    f.items.forEach(i=>{const r=rect(i,f.span&&f.span[i]);if(!r)return;list.push({id,r});const h=document.createElement("div");h.className="srchl "+cls;
      Object.assign(h.style,{left:r.x*100+"%",top:r.y*100+"%",width:r.w*100+"%",height:r.h*100+"%"});el.appendChild(h);if(cls==="cur"&&(top===null||r.y<top))top=r.y})}
  el._marks=list;el._rect=rect;el._t=t;return top===null?null:top*el.clientHeight}

function tapPage(el,e){if(!el._rect||isBook()||document.body.classList.contains("inmock"))return;   // the exam book: taps do nothing
  const b=el.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
  const hit=(el._marks||[]).find(k=>x>=k.r.x-.01&&x<=k.r.x+k.r.w+.01&&y>=k.r.y-.005&&y<=k.r.y+k.r.h+.005);
  if(hit){openItem(hit.id);return}
  let near=null,best=1e9;el._t.items.forEach((it,i)=>{const r=el._rect(i);if(!r)return;const dx=Math.max(r.x-x,0,x-r.x-r.w),dy=Math.max(r.y-y,0,y-r.y-r.h),dd=dx+dy*2;if(dd<best){best=dd;near=it.str}});
  gap(shown.doc,+el.dataset.n,near||"")}

/* ---------- gaps ---------- */
function gap(doc,page,text){let g=[];try{g=JSON.parse(localStorage.getItem("ribo-gaps")||"[]")}catch(e){}
  g.push({doc,page,text:String(text).slice(0,200),t:Date.now()});try{localStorage.setItem("ribo-gaps",JSON.stringify(g.slice(-500)))}catch(e){}
  const old=body&&body.querySelector(".srctoast");if(old)old.remove();if(!body)return;
  const el=document.createElement("p");el.className="srctoast";el.setAttribute("role","status");
  el.textContent="No lesson or question covers this line yet. That's OK: not every line is on the exam. We saved it so we can add one if it's useful.";body.querySelector(".srcwrap").appendChild(el);setTimeout(()=>el.remove(),9000)}

/* ---------- open the study item for a mapped part ---------- */
function openItem(id){
  if(id.startsWith("lesson:")){const h=[...document.querySelectorAll("details.lesson h4.figt")].find(x=>lessonId(x)===id);if(!h)return;
    location.hash="#course";let d=h.closest("details");while(d){d.open=true;d=d.parentElement&&d.parentElement.closest("details")}
    setTimeout(()=>h.scrollIntoView({block:"start"}),60);return}
  if(id.startsWith("x:")){const e=document.querySelector(`[data-explainer="${id.slice(2)}"]`);if(!e)return;location.hash="#course";
    let d=e.closest("details");while(d){d.open=true;d=d.parentElement&&d.parentElement.closest("details")}setTimeout(()=>e.scrollIntoView({block:"start"}),60);return}
  if(id.startsWith("law:")){const [,law,num]=id.split(":"),parts=num.split(".");
    const a=document.createElement("a");a.href="#laws";a.dataset.openLaw=law;a.dataset.at=parts.map((x,i)=>"lw-"+law+"-"+parts.slice(0,parts.length-i).join("-")).join("|");
    a.hidden=true;document.body.appendChild(a);a.click();a.remove();return}
  if(id.startsWith("q:")&&typeof Q!=="undefined"){const q=Q.find(x=>x.id===id.slice(2));if(!q)return;
    try{location.hash="#practice";deck=[q];i=0;right=0;answered=false;render()}catch(e){}return}}

/* ---------- buttons and "current item" ---------- */
function button(id,label){const b=document.createElement("button");b.type="button";b.className="srcbtn";b.dataset.srcId=id;b.setAttribute("data-noabbr","");
  const m=BY[id][0];b.innerHTML=`📄 ${label} <small>(${(DOCS[m.doc]||{}).short||m.doc}, s. ${m.sec})</small>`;return b}
document.addEventListener("click",e=>{const b=e.target.closest(".srcbtn[data-src-id]");if(!b)return;cur=b.dataset.srcId;window.SIDE&&SIDE.source(cur,b)});
function follow(id,pre){if(!id)return;if(!pre&&!has(id)&&!id.startsWith("q:"))return;cur=id;if(panelOpen())view(headEl,body,id,{pre})}
async function decorate(){await load();
  document.querySelectorAll("details.lesson h4.figt").forEach(h=>{const id=lessonId(h);if(!id||!has(id)||h.nextElementSibling&&h.nextElementSibling.matches(".srcbtn"))return;h.after(button(id,"See it in the policy"))});
  document.querySelectorAll("[data-explainer]").forEach(e=>{const id="x:"+e.dataset.explainer;if(!has(id)||e.previousElementSibling&&e.previousElementSibling.matches(".srcbtn"))return;e.before(button(id,"See it in the policy"))});
  // lesson parts and explainers count as studied after a few seconds on screen; the one in view becomes "current"
  const io=new IntersectionObserver(es=>es.forEach(en=>{const el=en.target,id=el.dataset.srcWatch;
    if(en.isIntersecting){el._t=setTimeout(()=>{markSeen(id);follow(id)},2500)}else clearTimeout(el._t)}),{threshold:.6});
  document.querySelectorAll("details.lesson h4.figt").forEach(h=>{const id=lessonId(h);if(id){h.dataset.srcWatch=id;io.observe(h)}});
  document.querySelectorAll("[data-explainer]").forEach(e=>{e.dataset.srcWatch="x:"+e.dataset.explainer;io.observe(e)})}
// Practice: after an answer, a button under the explanation, and the pane follows the question
if(typeof showAnswer==="function"){const _sa=showAnswer;showAnswer=function(q){_sa.apply(this,arguments);try{
  const id="q:"+q.id;load().then(()=>{const fb=document.querySelector("#quiz .fb");
    if(has(id)&&fb&&!fb.querySelector(":scope > .srcbtn")){const ex=fb.querySelector(".explain");(ex||fb).after(button(id,"See it in the policy"))}
    else if(fb)setTimeout(()=>citeButton(fb),60)   // no map entry: the question's own button comes from the first cite in its explanation
    if(!document.body.classList.contains("inmock"))follow(id)})}catch(e){}}}
/* a button from the explanation's first section cite ("See it in the policy (OAP 1, s. 5.7.1)"): opens that section, no quote highlight */
const LAWNAME={oap:"OAP 1",rib:"RIB Act",reg991:"Reg. 991",sabs:"SABS",fdr:"Reg. 668"};
function citeButton(fb){if(!fb.isConnected||fb.querySelector(":scope > .srcbtn"))return;const ex=fb.querySelector(".explain"),
  a=ex&&[...ex.querySelectorAll("a.cite[data-law][data-sec]")].find(x=>x.dataset.law==="oap"||lawMatch(x.dataset.law,x.dataset.sec));if(!a)return;   // the first cite that opens something
  const law=a.dataset.law,sec=a.dataset.sec,name=LAWNAME[law]||law,b=document.createElement("button");b.type="button";b.className="srcbtn srccite";b.setAttribute("data-noabbr","");
  b.innerHTML=`📄 ${law==="oap"?"See it in the policy":"See it in the law"} <small></small>`;b.querySelector("small").textContent=`(${name}, ${/^section/i.test(sec)?sec:"s. "+sec})`;
  b.onclick=()=>{if(law==="oap")cite("oap1",sec);else lawOpen(law,sec,b)};ex.after(b)}
// Practice: while the panel is open it follows each new question (the matching part is highlighted only after answering)
if(typeof render==="function"&&typeof deck!=="undefined"){const _r=render;render=function(){const out=_r.apply(this,arguments);
  try{if(!document.body.classList.contains("inmock")&&!answered&&deck[i]){const id="q:"+deck[i].id;load().then(()=>follow(id,true))}}catch(e){}return out}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",decorate);else decorate();

// a section cite (from cites.js): open the document at that section, by its quote if known, else at its heading
/* The front pages (cover, "About This Policy", contents, "What Insurance is Required by Law") name every Section in summary lines such as
   "Section 5 - Uninsured Automobile Coverage describes…": a cite must not land there. The rules start on the page with the first "1.1". */
const firstRule={};
async function rulesStart(doc){if(firstRule[doc])return firstRule[doc];const d=await getDoc(doc);
  for(let n=1;n<=d.numPages;n++){const t=await pageText(doc,n);if(t.items.some(it=>/\.{6,}/.test(it.str||"")))continue;
    if(t.items.some(it=>/^1\.1(\s|$)/.test((it.str||"").trim())))return firstRule[doc]=n}
  return firstRule[doc]=1}
async function heading(doc,sec){const d=await getDoc(doc),whole=/^section\s*\d/i.test(sec),num=whole?sec.replace(/\D+/g,""):sec.replace(/\s*\(.*$/,"");
  for(let n=await rulesStart(doc);n<=d.numPages;n++){const t=await pageText(doc,n);if(t.items.some(it=>/\.{6,}/.test(it.str||"")))continue;   // skip the contents pages
    for(let k=0;k<t.items.length;k++){const s=(t.items[k].str||"").trim();
      if(whole?new RegExp("^SECTION\\s*"+num+"(?![\\d.])","i").test(s):(s===num||s.startsWith(num+" ")))return {page:n,items:[k,k+1,k+2].filter(x=>x<t.items.length)}}}   // "Section 4", not "Section 4.1.1 uses…"
  return {page:0,items:[]}}
// where a cite or an item opens: its page in the PDF (no drawing). For the regress check that nothing lands on the front pages.
async function landing(ref,sec,quote){await load();if(sec===undefined){const h=(BY[ref]||[]).filter(x=>DOCS[x.doc]&&DOCS[x.doc].file),l=h.find(x=>!FRONT.test(String(x.sec||"").trim()))||h[0];
    return l?{page:(await locate(l)).page,sec:l.sec,start:await rulesStart(l.doc)}:null}
  let f=quote?await locate({id:"cite:"+ref+":"+sec,doc:ref,sec,quote}):{page:0};if(!f.page)f=await heading(ref,sec);return {page:f.page,sec,start:await rulesStart(ref)}}
async function cite(doc,sec,quote,still){await load();const id="cite:"+doc+":"+sec+(quote?":"+quote.slice(0,60):"");   // the quote too: one section can have several (task 401). still: false once another row was picked
  if(!BY[id]){const m={id,doc,sec,quote:quote||""};if(!quote)m.at=await heading(doc,sec);else{const f=await locate(m);if(!f.page)m.at=await heading(doc,sec)}BY[id]=[m]}
  if(still&&!still())return;cur=id;window.SIDE&&SIDE.source(id)}

/* the official page of each law: all that this site can show of the last four (RIBO's by-laws need its written consent) */
const RES="https://www.ribo.com/wp-content/uploads/2025/01/RIBOs-Consolidated-Examinee-Resource-September-18-2024.pdf",ELAW="https://www.ontario.ca/laws/";
const OFFICIAL={rib:["RIB Act",ELAW+"statute/90r19"],reg991:["Reg. 991",ELAW+"regulation/900991"],fdr:["Reg. 668",ELAW+"regulation/900668"],sabs:["SABS",ELAW+"regulation/100034"],
  bylaw:["By-Law No. 3",RES],bylaw12:["By-Laws No. 1 and 2",RES],reg990:["Reg. 990 (Exemptions)",ELAW+"regulation/900990"],reg308:["O. Reg. 308/98 (Composition of Council)",ELAW+"regulation/980308"]};
function offLink(k,t){const a=document.createElement("a");a.href=OFFICIAL[k][1];a.target="_blank";a.rel="noopener";a.textContent=t;return a}
function linkView(head,b,k,sec){if(shown&&shown.io)shown.io.disconnect();shown=null;headLink=null;lawShown=null;const O=OFFICIAL[k],at=O[0]+(sec?", s. "+sec:"");head.textContent=at;
  b.innerHTML='<div class="srcwrap srcoff"><p class="srcnote" role="status"></p></div>';const n=b.querySelector(".srcnote");
  n.append(`${at} isn't on this site. Read it in `,offLink(k,O[1]===RES?"RIBO's exam book (PDF, opens in a new tab)":"e-Laws (opens in a new tab)"),".");b.scrollTop=0}
function official(k,sec,from){if(!OFFICIAL[k]||!window.SIDE)return false;SIDE.source({link:k,sec},from);return true}

/* ---------- Laws text: a law with no PDF here (RIB Act, Reg. 991, Reg. 668, SABS) shows its Laws-tab rule list in this pane,
   scrolled to the cited section with its rules highlighted: the same words as the Laws tab's maps, each rule with its section.
   On a phone the pane covers the screen, with its Close button. A section the Laws tab has no rule for gets no button anywhere. ---------- */
const DOCLAW={ribact:"rib",reg991:"reg991",reg668:"fdr",sabs:"sabs"},LAWDOC={rib:"ribact",reg991:"reg991",fdr:"reg668",sabs:"sabs"};
function lawParts(law){const l=window.LAWS&&LAWS.items&&LAWS.items[law],d=l&&(l.data||l._data);return d&&Array.isArray(d.MAP)&&d.MAP.length?d.MAP:null}
// section refs: "s. 15 (1), para. 12" -> [{n:"15",t:["1","12"]}]; "ss. 6, 7, 7.1", "s. 1–3" and "(a)–(e)" give one ref each
function refs(str){
  let s=String(str||"").toLowerCase().replace(/[–—]/g,"-").replace(/\boap\s*1?,?\s*[\d.]+/g,"").replace(/\s+to\s+/g,"-").replace(/\band\b/g,",")
    .replace(/^\s*(?:ss?\.|sections?|reg(?:ulation)?\.?\s*\d+,?\s*s\.)\s*/,"").replace(/\bsections?\s*/g,"");
  const ints=(a,b)=>{const out=[];for(let k=+a;k<=+b&&out.length<40;k++)out.push(String(k));return out};
  s=s.replace(/\(([a-z])\)\s*-\s*\(([a-z])\)/g,(m,a,b)=>{const o=[];for(let c=a.charCodeAt(0);c<=b.charCodeAt(0);c++)o.push("("+String.fromCharCode(c)+")");return o.join(", ")})
     .replace(/\((\d+)\)\s*-\s*\((\d+)\)/g,(m,a,b)=>ints(a,b).map(x=>"("+x+")").join(", "))
     .replace(/(^|[\s,;])(\d+)(?:\.(\d+))?\s*-\s*(\d+)(?:\.(\d+))?(?![\d)])/g,(m,pre,a,ad,b,bd)=>pre+[...ints(a,b),...(bd?[b+"."+bd]:[])].join(", "));
  const out=[];
  for(let ch of s.split(/[,;]/)){ch=ch.trim();if(!ch)continue;const prev=out[out.length-1];
    const kw=ch.match(/^(?:para(?:graph)?\.?|rule|r\.)\s*(\d+(?:\.\d+)?)$/);   // "rule 7.1" too: read as "s. 7.1" it made a bare "s. 14" and lit rule 7.1 for every s. 14 cite
    if(kw){if(prev&&!prev.bare){prev.t.push(kw[1]);prev.bare=true}else if(prev)out.push({n:prev.n,t:[...prev.t.slice(0,-1),kw[1]],bare:true});continue}
    const tk=[...ch.matchAll(/\(([0-9a-z.]+)\)|(\d+(?:\.\d+)*)|\b([ivx]+)\b/g)].map(m=>({v:m[1]||m[2]||m[3],p:!!m[1]}));if(!tk.length)continue;
    if(tk[0].p){if(prev)out.push({n:prev.n,t:[...prev.t.slice(0,Math.max(0,prev.t.length-tk.length)),...tk.map(x=>x.v)],bare:false});continue}
    if(prev&&prev.bare&&tk.length===1&&/^\d+$/.test(tk[0].v)){out.push({n:prev.n,t:[...prev.t.slice(0,-1),tk[0].v],bare:true});continue}
    const [n,...rest]=tk;out.push({n:n.v,t:rest.map(x=>x.v),bare:!!rest.length&&!rest[rest.length-1].p})}
  return out}
// the rules for a cited section: the deepest ones that contain it or sit inside it ("s. 23 (1)" -> the "s. 23" rule)
function lawMatch(law,sec){const P=lawParts(law),C=refs(sec)[0];if(!P||!C)return null;let best=-1,rows=[],deep=true;
  P.forEach((p,pi)=>[...(p.lines||[]),...(p.ex||[])].forEach((a,li)=>{for(const r of refs(a[1])){if(r.n!==C.n)continue;let k=0;while(k<r.t.length&&k<C.t.length&&r.t[k]===C.t[k])k++;
    if(k<Math.min(r.t.length,C.t.length))continue;const sc=k*2+(r.t.length===C.t.length?1:0);if(sc>best){best=sc;rows=[];deep=true}if(sc===best){rows.push(pi+"."+li);if(r.t.length<=C.t.length)deep=false}break}}));
  // (on the Exam book page a cite like "s. 7.2 (2)" lights its own rules, `inside`)
  // the cite is wider than every rule that matches it ("s. 14" or "s. 16 (4)" over its numbered rules): light the heading of its part, not
  // every rule. A rule wider than the cite ("s. 19" for "s. 19 (a)") holds it, and is lit.
  if(rows.length&&best%2===0&&deep)return {rows:[],heads:[...new Set(rows.map(r=>+r.split(".")[0]))],inside:rows};
  return rows.length?{rows}:null}
const lawName=law=>{const D=DOCS[LAWDOC[law]];return (D&&D.short)||{rib:"RIB Act",reg991:"Reg. 991",fdr:"Reg. 668",sabs:"SABS"}[law]||law};
const secLabel=sec=>{sec=String(sec||"").trim();return !sec?"":/^(ss?\.|section|rule)/i.test(sec)?sec:"s. "+sec};
let lawShown=null;   // the Laws text this pane shows, so the Source tab comes back to it
function docPick(sel){const pdf=document.body.classList.contains("inmock");   // a mock: only the real documents, not the Laws tab's own words for them
  return Object.entries(DOCS).filter(([k,x])=>!x.citeOnly&&(!pdf||x.file&&!x.pending)).map(([k,x])=>{const host=x.file&&!x.pending,L=DOCLAW[k],v=host?k:L&&lawParts(L)?"law:"+L:"";
  return `<option value="${v}"${v&&v===sel?" selected":""}${v?"":" disabled"}>${x.short||k}${host?"":v?" (Laws text)":" (not hosted)"}</option>`}).join("")}
function pickDoc(b,v){if(/^law:/.test(v)){lawView(headEl,b,v.slice(4),null);return}want=v;cur=null;shown=null;lawShown=null;view(headEl,b,null)}
async function lawView(head,b,law,sec){const my=++vt;await load();if(my!==vt)return;headEl=head;body=b;if(shown&&shown.io)shown.io.disconnect();shown=null;headLink=null;lawShown={law,sec};
  const P=lawParts(law)||[],m0=sec?lawMatch(law,sec):null,m=m0&&isBook()&&m0.inside&&/\(/.test(sec)?{rows:m0.inside}:m0,hit=new Set(m?m.rows:[]),heads=new Set(m&&m.heads||[]),name=lawName(law),es=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  head.textContent=sec?`${name}, ${secLabel(sec)}`:name;
  b.innerHTML=`<div class="srcwrap lwr" data-law="${law}">${meanCard(law)}<div class="srcbar"><label>Document <select class="srcdoc">${docPick("law:"+law)}</select></label></div>
    <p class="srcnote" role="status"></p><p class="lwrgo"><button type="button" class="srcopen">Go to the Laws tab</button></p>
    <div class="lwrlist">${P.map((p,pi)=>`<section class="lwrpart${p.in?" sub":""}"><h4${heads.has(pi)?' class="lwrcur" aria-current="true"':""}>${es(p.t)} <span class="lwrsec">${es(p.s||"")}</span></h4><ul>${[...(p.lines||[]),...(p.ex||[])].map((a,li)=>
      `<li${hit.has(pi+"."+li)?' class="lwrcur" aria-current="true"':""}>${es(a[0])} <span class="lwrsec">${es(a[1])}</span></li>`).join("")}</ul></section>`).join("")}</div></div>`;
  b.querySelector(".srcnote").textContent=m?`${name}, ${secLabel(sec)}: highlighted below. This is the Laws tab's text: plain words, each rule with its section, not the law's exact wording.`
    :sec?`The Laws tab has no rule for ${name} ${secLabel(sec)}. The whole ${name} is below, in plain words.`
    :`The ${name} in plain words, from the Laws tab: each rule with its section. Its PDF isn't hosted here.`;
  if(isBook())b.querySelector(".srcnote").textContent="Plain English, not the official text.";
  if(OFFICIAL[law])b.querySelector(".srcnote").append(" Official text: ",offLink(law,"e-Laws"),".");
  b.querySelector(".srcdoc").onchange=e=>pickDoc(b,e.target.value);
  if(!isBook()&&window.PENMAP&&PENMAP.lawLink)PENMAP.lawLink(b,law,P);   // task 359: "See the map" under Reg. 991 s. 22 and RIB Act s. 34
  b.querySelector(".lwrgo button").onclick=()=>{if(window.SIDE)SIDE.close();if(window.CITES&&CITES.toLaws)CITES.toLaws(law,String(sec||"").replace(/^ss?\.\s*|^section\s*/i,""))};
  const first=b.querySelector(".lwrcur"),pic=!isBook()&&first&&first.tagName==="LI"&&window.CITES&&CITES.sketch?CITES.sketch(law,sec):null;   // a picture of the rule, right above it
  if(pic){const li=document.createElement("li");li.className="lwrpic";li.innerHTML=pic;first.before(li)}
  const el=b.querySelector(".lwrpic")||first;requestAnimationFrame(()=>{const mh=(b.querySelector(isBook()?".srcnote":".srcmean")||{}).offsetHeight||0;b.scrollTop=el?Math.max(0,el.getBoundingClientRect().top-b.getBoundingClientRect().top+b.scrollTop-Math.min(140,b.clientHeight*.25)-mh):0})}
// "s. 14" from a question's map entry: the same section with its para, from the question's own explanation, when it gives one
function finer(id,sec){try{const C=refs(sec)[0];if(!C||C.t.length||!id||!id.startsWith("q:"))return sec;const q=[...(typeof Q!=="undefined"?Q:[]),...(typeof MQ!=="undefined"?MQ:[])].find(x=>"q:"+x.id===id);
  const re=/\bs\.\s*(\d+(?:\.\d+)*)((?:\s?\([0-9a-z.]+\))*,?\s*(?:para(?:graph)?\.?|rule)\s*\d+(?:\.\d+)?)/gi;let m;
  while(q&&(m=re.exec(q.e||"")))if(m[1]===C.n)return "s. "+m[1]+m[2];}catch(e){}return sec}
// open a law section in this pane; false (and nothing opens) when the Laws tab has no rule for it
function lawOpen(law,sec,from){if(!lawMatch(law,sec))return false;if(window.SIDE)SIDE.source({law,sec},from);return true}

/* the mock's "Exam book" button: the document from the top, as in the real exam */
let bookTop=false;function book(from){bookTop=true;window.SIDE&&SIDE.source(null,from)}
window.SOURCE={means:()=>Object.values(MEAN),view,load,openItem,cite,book,readPlace,law:lawOpen,official,lawMatch,landing,gaps:()=>{try{return JSON.parse(localStorage.getItem("ribo-gaps")||"[]")}catch(e){return[]}}};
})();
