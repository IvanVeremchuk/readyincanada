/* 👍/👎 on every study part: lesson parts, explainers, Practice answers, flashcard backs.
   Stored in localStorage "ribo-votes" as {id:{v:1|-1, why:[...], note, t, h}}; h: a short hash of the text voted on (task 345).
   A 👎 whose text has changed since (or an old 👎 with no h) is moved to "superseded" (kept for the export), and the row
   shows unpressed with "Updated since your 👎. Clearer now?" once.
   "Export my votes and gaps" downloads them, plus the Source tab's gap list ("ribo-gaps"), as one JSON file. */
(function(){
const KEY="ribo-votes",WHY=["Confusing","Too long","Wrong","Needs a picture","Missing source","Other"];
const get=()=>{try{return JSON.parse(localStorage.getItem(KEY)||"{}")}catch(e){return {}}};
const put=o=>{try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}};
const hash=t=>{t=String(t||"").replace(/\s+/g," ").trim();if(!t)return"";let h=5381;for(let i=0;i<t.length;i++)h=(h*33^t.charCodeAt(i))>>>0;return h.toString(36)};
const slug=t=>t.toLowerCase().replace(/&[a-z]+;/g," ").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,60);
function lessonId(h){const d=h.closest("details.lesson"),t=d&&d.querySelector("summary h3"),n=t&&(t.textContent.match(/^(\d)\./)||[])[1];
  if(!n)return null;const c=h.cloneNode(true);c.querySelectorAll(".abx,.srcbtn,.cite").forEach(x=>x.replaceWith(...(x.matches(".cite")?[x.textContent]:[])));
  return `lesson:${n}:${slug(c.textContent)}`}

const css=document.createElement("style");css.textContent=`
.vote{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:10px 0 4px;font-size:14px;color:var(--muted)}
.vote>button{min-width:44px;min-height:36px;border:1px solid var(--line,#ccd);border-radius:18px;background:transparent;font-size:17px;cursor:pointer;padding:0 10px}
.vote>button[aria-pressed=true]{background:var(--soft,#eef3ff);border-color:var(--acc,#2a5bd7)}
.vote .vwhy{flex-basis:100%;display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}
.vote .vwhy[hidden]{display:none}
.vote .vwhy button{min-height:34px;padding:0 12px;border:1px solid var(--line,#ccd);border-radius:17px;background:transparent;font-size:14px;cursor:pointer;color:inherit}
.vote .vwhy button[aria-pressed=true]{background:var(--soft,#eef3ff);border-color:var(--acc,#2a5bd7);color:var(--ink,inherit)}
.vote .vwhy input{flex:1 1 180px;min-width:0;min-height:34px;padding:0 10px;border:1px solid var(--line,#ccd);border-radius:8px;font:inherit;background:transparent;color:inherit}
.vote .vok{flex-basis:100%;font-size:13px}
.vote .vupd{flex-basis:100%;font-size:13px;color:var(--ink,inherit)}`;
document.head.appendChild(css);

// text: what the vote is about (an explanation, a lesson part, a card's back); a 👎 on an older version of it no longer counts as pressed
function row(id,label,text,hv){const box=document.createElement("div");box.className="vote";box.dataset.vote=id;box.dataset.nocite="";
  const H=hv!==undefined?hv:text==null?null:hash(text);box._live=true;box.dataset.vl=label||"";if(H)box.dataset.vh=H;   /* task 418: what a copy needs to come back to life */let v=get()[id]||{},upd=false;
  if(H&&v.v===-1&&v.h!==H){const all=get(),old=all[id];all[id]={superseded:(old.superseded||[]).concat([{v:old.v,why:old.why,note:old.note,t:old.t,h:old.h||null}]),t:Date.now()};put(all);v={};upd=true}
  box.innerHTML=`<span>${label||"Was this clear?"}</span><button type="button" class="vup" aria-label="Yes, clear" aria-pressed="${v.v===1}">👍</button><button type="button" class="vdn" aria-label="Not clear" aria-pressed="${v.v===-1}">👎</button>
  <div class="vwhy" ${v.v===-1?"":"hidden"}>${WHY.map(w=>`<button type="button" aria-pressed="${(v.why||[]).includes(w)}">${w}</button>`).join("")}<input type="text" maxlength="200" placeholder="What was wrong? (optional)" aria-label="What was wrong? (optional)" value="${(v.note||"").replace(/"/g,"&quot;")}"></div>
  <span class="vok" role="status"></span>${upd?'<span class="vupd">Updated since your 👎. Clearer now?</span>':""}`;
  const up=box.querySelector(".vup"),dn=box.querySelector(".vdn"),why=box.querySelector(".vwhy"),ok=box.querySelector(".vok"),inp=why.querySelector("input");
  const save=f=>{const all=get(),cur=all[id]||{};f(cur);cur.t=Date.now();if(H)cur.h=H;if(!cur.v&&!cur.superseded)delete all[id];else all[id]=cur;put(all);
    const u=box.querySelector(".vupd");if(u)u.remove();
    document.querySelectorAll(`.vote[data-vote="${CSS.escape(id)}"]`).forEach(b=>{if(b===box)return;sync(b,cur)});   // the same part shown twice (page and side panel): one vote, both rows show it
    up.setAttribute("aria-pressed",cur.v===1);dn.setAttribute("aria-pressed",cur.v===-1);why.hidden=cur.v!==-1;
    ok.textContent=!cur.v?"":cur.v===1?"Thanks!":"Thanks. Pick a reason if you like: it's saved for the next update.";count()};
  up.onclick=()=>save(c=>{c.v=c.v===1?0:1;if(c.v===1){delete c.why;delete c.note}});
  dn.onclick=()=>save(c=>{c.v=c.v===-1?0:-1});
  why.querySelectorAll("button").forEach(b=>b.onclick=()=>save(c=>{const s=new Set(c.why||[]);s.has(b.textContent)?s.delete(b.textContent):s.add(b.textContent);c.why=[...s];b.setAttribute("aria-pressed",s.has(b.textContent))}));
  inp.onchange=()=>save(c=>{c.note=inp.value.trim().slice(0,200)});
  return box}

function sync(b,cur){const u=b.querySelector(".vup"),d=b.querySelector(".vdn"),w=b.querySelector(".vwhy");if(u)u.setAttribute("aria-pressed",cur.v===1);if(d)d.setAttribute("aria-pressed",cur.v===-1);
  if(w){w.hidden=cur.v!==-1;w.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",(cur.why||[]).includes(x.textContent)));const i=w.querySelector("input");if(i&&document.activeElement!==i)i.value=cur.note||""}}
/* task 418: a part copied somewhere else (the side panel's picture under a term, cloneFig) brings its vote row along, but a copy has no
   click handlers: its 👍 and 👎 did nothing. Every copied row is swapped for a live one with the same id, label and text hash, so a vote
   there counts for the same part (one entry, never two). */
function revive(root){(root.matches&&root.matches(".vote[data-vote]")?[root]:[...(root.querySelectorAll?root.querySelectorAll(".vote[data-vote]"):[])]).forEach(b=>{if(b._live)return;
  const n=row(b.dataset.vote,b.dataset.vl||b.querySelector("span").textContent,null,b.dataset.vh||null);b.replaceWith(n)})}
new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1)revive(n)}))).observe(document.body,{childList:true,subtree:true});

/* ---------- where the rows go ---------- */
function lessons(){document.querySelectorAll("details.lesson .body > h4.figt").forEach(h=>{const id=lessonId(h);if(!id)return;
  let n=h.nextElementSibling,last=h;while(n&&!n.matches("h4.figt")){last=n;n=n.nextElementSibling}
  if(last.matches(`.vote[data-vote="${id}"]`))return;let t="";for(let x=h;x&&x!==last.nextElementSibling;x=x.nextElementSibling)if(!x.matches(".vote"))t+=x.textContent+" ";
  last.after(row(id,"Was this part clear?",t))})}
function explainers(){document.querySelectorAll("[data-explainer]").forEach(x=>{const id="x:"+x.dataset.explainer;
  const nx=x.nextElementSibling;if(nx&&nx.matches(`.vote[data-vote="${id}"]`))return;x.after(row(id,"Was this picture clear?"))})}
function practice(q){try{if(typeof mock!=="undefined"&&mock&&!mock.done)return}catch(e){}
  const fb=document.querySelector("#quiz .fb");if(!fb||!q||typeof qid!=="function")return;const id="q:"+qid(q.q);
  const old=fb.querySelector(".vote");if(old&&old.dataset.vote===id)return;if(old)old.remove();const nx=fb.querySelector("#next"),r=row(id,"Was this explanation clear?",q.e||"");nx&&nx.parentElement.parentElement===fb?nx.parentElement.before(r):fb.appendChild(r)}
function card(){const box=document.querySelector(".cardbox"),f=document.querySelector("#fback");if(!box||!f)return;
  let r=box.querySelector(".vote");const front=(document.querySelector("#ffront")||{}).textContent||"",dk=typeof deckKey!=="undefined"?deckKey:"";
  const id="card:"+dk+"|"+front;
  if(f.hidden||!front||front==="Deck finished"){if(r)r.hidden=true;return}
  if(!r||r.dataset.vote!==id){const n=row(id,"Was this card clear?",f.textContent);r?r.replaceWith(n):document.querySelector("#fcard").after(n);r=n}r.hidden=false}

/* ---------- export ---------- */
function count(){const n=Object.values(get()).filter(x=>x&&x.v).length,g=(window.SOURCE&&SOURCE.gaps?SOURCE.gaps():[]).length,e=document.querySelector("#vCount");
  if(e)e.textContent=n||g?`${n} vote${n===1?"":"s"} and ${g} gap${g===1?"":"s"} saved in this browser.`:"No votes yet. Use 👍/👎 under lesson parts, pictures, answers and cards."}
function exportFile(){const data={app:"ribo-prep",kind:"feedback",v:1,saved:new Date().toISOString(),votes:get(),gaps:window.SOURCE&&SOURCE.gaps?SOURCE.gaps():[]};
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,1)],{type:"application/json"}));
  a.download=`ribo-feedback-${new Date().toISOString().slice(0,10)}.json`;document.body.appendChild(a);a.click();a.remove();
  const m=document.querySelector("#vMsg");if(m)m.textContent="Saved to your downloads. Send that file to the course team."}
function progress(){const b=document.querySelector("#pExport");if(!b||document.querySelector("#vExport"))return;
  const anchor=b.closest(".rowbtns");const h=document.createElement("h3");h.textContent="Your feedback on the course";
  const p=document.createElement("p");p.id="vCount";const r=document.createElement("div");r.className="rowbtns";
  r.innerHTML=`<button class="btn ghost" type="button" id="vExport">Export my votes and gaps</button>`;const m=document.createElement("p");m.id="vMsg";m.className="eyebrow";m.setAttribute("role","status");
  const after=anchor.nextElementSibling&&anchor.nextElementSibling.id==="pMsg"?anchor.nextElementSibling:anchor;after.after(h,p,r,m);
  r.querySelector("button").onclick=exportFile;count()}

/* ---------- hooks ---------- */
if(typeof showAnswer==="function"){const _sa=showAnswer;showAnswer=function(q){const r=_sa.apply(this,arguments);try{practice(q)}catch(e){}return r}}
const fc=document.querySelector("#fcard");if(fc){fc.addEventListener("click",()=>setTimeout(card,0));
  ["#fAgain","#fGot","#fReset"].forEach(s=>{const b=document.querySelector(s);b&&b.addEventListener("click",()=>setTimeout(card,0))});
  document.addEventListener("click",e=>{if(e.target.closest("#deckChips"))setTimeout(card,0)})}
function all(){explainers();lessons();progress();card()}   // explainers first, so a part that ends in a picture gets both rows
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",all);else all();
setTimeout(all,1500);   // explainers and lessons that mount late
window.VOTES={get,exportFile,count,row};
})();
