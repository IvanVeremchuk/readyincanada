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
.srctoast{position:sticky;bottom:8px;margin:8px 0 0;padding:10px 12px;border-radius:10px;background:var(--ink,#222);color:#fff;font-size:14px}
`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

/* ---------- data ---------- */
let DOCS={},BY={},ready=null;           // BY: item id -> [entries]
function load(){return ready=ready||(async()=>{
  const j=u=>fetch(u).then(r=>r.ok?r.json():null).catch(()=>null);
  DOCS=(await j("src/docs.json"))||{};const idx=(await j("src/index.json"))||{files:[]};
  const lists=await Promise.all(idx.files.map(f=>j("src/"+f)));
  lists.forEach(l=>(l||[]).forEach(m=>{if(m&&m.id&&m.doc&&m.quote)(BY[m.id]=BY[m.id]||[]).push(m)}));
  return BY})()}
const has=id=>!!(BY[id]&&BY[id].some(m=>DOCS[m.doc]&&DOCS[m.doc].file&&!DOCS[m.doc].pending));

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
  tc.items.forEach((it,i)=>{const q=squash(it.str||"");s+=q;for(let c=0;c<q.length;c++)owner.push(i)});return pages[k]={s,owner,items:tc.items}}
const found={};   // entry -> {page, items}
async function locate(m){if(found[m.id+"|"+m.quote])return found[m.id+"|"+m.quote];
  const d=await getDoc(m.doc),q=squash(m.quote);
  for(let n=1;n<=d.numPages;n++){const t=await pageText(m.doc,n),at=t.s.indexOf(q);
    if(at>=0)return found[m.id+"|"+m.quote]={page:n,items:[...new Set(t.owner.slice(at,at+q.length))]}}
  return found[m.id+"|"+m.quote]={page:0,items:[]}}
async function onPage(doc,n){const out=[];for(const [id,list] of Object.entries(BY))for(const m of list)if(m.doc===doc){const f=await locate(m);if(f.page===n)out.push({id,m,f})}return out}

/* ---------- view ---------- */
let cur=null,body=null,headEl=null;
async function view(head,b,ref){headEl=head;body=b;await load();
  if(typeof ref==="string")cur=ref;else if(ref&&ref.id)cur=ref.id;
  if(!cur||!has(cur)){head.textContent="Source";b.innerHTML=`<p>Tap <b>📄 See it in the policy</b> under a lesson part, an explainer or a Practice answer. The real document opens here, with that part highlighted.</p>`;return}
  const m=BY[cur].find(x=>DOCS[x.doc]&&DOCS[x.doc].file),D=DOCS[m.doc];
  head.textContent=`${D.short||m.doc}, s. ${m.sec}`;
  b.innerHTML=`<div class="srcwrap"><p class="srccred">${D.title}.${D.version?` Version: ${D.version}.`:""} ${D.credit} <a href="${D.official}" target="_blank" rel="noopener">${D.officialName}</a>.</p>
    <p class="srcstat" role="status">Opening the document…</p>
    <p class="srckey"><span><i style="background:rgba(255,190,0,.6)"></i>this part</span><span><i style="background:rgba(40,120,255,.3)"></i>studied</span><span><i style="outline:1px dashed rgba(40,120,255,.6)"></i>tap to study</span></p>
    <div class="srcnav" hidden><button type="button" data-p="-1">← Page</button><span class="srcpn"></span><button type="button" data-p="1">Page →</button></div><div class="srcbox"></div></div>`;
  const stat=b.querySelector(".srcstat"),nav=b.querySelector(".srcnav"),box=b.querySelector(".srcbox"),pn=b.querySelector(".srcpn"),mine=cur;
  try{const d=await getDoc(m.doc),f=await locate(m);if(mine!==cur)return;
    let n=f.page||1;stat.textContent=f.page?`Highlighted: the part this item teaches (page ${f.page} of ${d.numPages}).`:"This part wasn't found in the document. Showing page 1.";
    const go=async k=>{n=Math.min(d.numPages,Math.max(1,k));pn.textContent=`Page ${n} of ${d.numPages}`;const y=await drawPage(box,m.doc,n);if(y!==null&&n===f.page)b.scrollTop=Math.max(0,box.offsetTop+y-80)};
    nav.hidden=false;nav.onclick=e=>{const x=e.target.closest("[data-p]");if(x)go(n+ +x.dataset.p)};await go(n);
  }catch(e){stat.textContent="The document couldn't open here. You can read it at the official source above.";console.warn(e)}}

async function drawPage(box,doc,n){
  const L=await pdfjs(),p=await (await getDoc(doc)).getPage(n);
  const w=Math.max(280,box.clientWidth-2),scale=w/p.getViewport({scale:1}).width,vp=p.getViewport({scale}),dpr=Math.min(2,devicePixelRatio||1);
  const page=document.createElement("div");page.className="srcpage";const cv=document.createElement("canvas");
  cv.width=Math.floor(vp.width*dpr);cv.height=Math.floor(vp.height*dpr);page.appendChild(cv);box.innerHTML="";box.appendChild(page);
  await p.render({canvasContext:cv.getContext("2d"),viewport:vp,transform:dpr!==1?[dpr,0,0,dpr,0,0]:null}).promise;
  const t=await pageText(doc,n),rect=i=>{const it=t.items[i];if(!it||!it.str||!it.str.trim())return null;
    const m=L.Util.transform(vp.transform,it.transform),h=Math.hypot(m[2],m[3]);return {x:m[4]/vp.width,y:(m[5]-h)/vp.height,w:it.width*scale/vp.width,h:h*1.15/vp.height}};
  const marks=[];let top=null;
  for(const {id,f} of await onPage(doc,n)){const cls=id===cur?"cur":studied(id)?"done":"map";
    f.items.forEach(i=>{const r=rect(i);if(!r)return;marks.push({id,r});const el=document.createElement("div");el.className="srchl "+cls;
      Object.assign(el.style,{left:r.x*100+"%",top:r.y*100+"%",width:r.w*100+"%",height:r.h*100+"%"});page.appendChild(el);
      if(cls==="cur"&&(top===null||r.y<top))top=r.y})}
  page.onclick=e=>{const b=page.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
    const hit=marks.find(k=>x>=k.r.x-.01&&x<=k.r.x+k.r.w+.01&&y>=k.r.y-.005&&y<=k.r.y+k.r.h+.005);
    if(hit){openItem(hit.id);return}
    let near=null,best=1e9;t.items.forEach((it,i)=>{const r=rect(i);if(!r)return;const dx=Math.max(r.x-x,0,x-r.x-r.w),dy=Math.max(r.y-y,0,y-r.y-r.h),dd=dx+dy*2;if(dd<best){best=dd;near=it.str}});
    gap(doc,n,near||"")};
  return top===null?null:top*page.clientHeight}

/* ---------- gaps ---------- */
function gap(doc,page,text){let g=[];try{g=JSON.parse(localStorage.getItem("ribo-gaps")||"[]")}catch(e){}
  g.push({doc,page,text:String(text).slice(0,200),t:Date.now()});try{localStorage.setItem("ribo-gaps",JSON.stringify(g.slice(-500)))}catch(e){}
  const old=body&&body.querySelector(".srctoast");if(old)old.remove();if(!body)return;
  const el=document.createElement("p");el.className="srctoast";el.setAttribute("role","status");
  el.textContent=`No study material for this part yet ("${String(text).trim().slice(0,60)}"). Saved to your gap list.`;body.querySelector(".srcwrap").appendChild(el);setTimeout(()=>el.remove(),5000)}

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
function follow(id){if(!id||!has(id))return;cur=id;const side=$("#side");
  if(side&&!side.hidden&&side.querySelector('[data-stab="src"][aria-selected="true"]')&&headEl)view(headEl,body,id)}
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
  const id="q:"+q.id;load().then(()=>{if(!has(id))return;const fb=document.querySelector("#quiz .fb");
    if(fb&&!fb.querySelector(".srcbtn")){const ex=fb.querySelector(".explain");(ex||fb).after(button(id,"See it in the policy"))}
    follow(id)})}catch(e){}}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",decorate);else decorate();

window.SOURCE={view,load,openItem,gaps:()=>{try{return JSON.parse(localStorage.getItem("ribo-gaps")||"[]")}catch(e){return[]}}};
})();
