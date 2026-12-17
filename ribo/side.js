/* Side panel: opens on the right next to any question or lesson, so studying never loses its place.
   Tabs on its edge: Term (what an underlined word means, with a picture), OPCFs (every endorsement as a card),
   Big picture (the map, moved in here, so a practice round is never left).
   Tapping an underlined word inside an answer option opens this panel and does NOT count as an answer. */
(function(){
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
const css=`
.side{position:fixed;top:0;right:0;bottom:0;z-index:70;width:min(480px,100vw);display:flex;background:var(--paper);border-left:1px solid var(--line);box-shadow:-8px 0 28px rgba(0,0,0,.18)}
.side[hidden]{display:none}
.sidebox{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column}
.sidehead{display:flex;align-items:center;gap:8px;padding:10px 10px 10px 16px;border-bottom:1px solid var(--line);padding-top:calc(10px + env(safe-area-inset-top,0px))}
.sidehead h2{flex:1;min-width:0;margin:0;font:700 19px var(--display);line-height:1.25}
.sideclose{min-width:44px;min-height:44px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:600 15px var(--body,inherit);cursor:pointer}
.sidebody{flex:1;min-height:0;overflow:auto;padding:14px 16px 28px;display:flex;flex-direction:column;gap:12px;overscroll-behavior:contain}
.sidetabs{order:2;display:flex;flex-direction:column;gap:6px;padding:calc(10px + env(safe-area-inset-top,0px)) 6px 10px;border-left:1px solid var(--line);background:var(--card)}
.sidetabs button{writing-mode:vertical-rl;min-width:44px;min-height:96px;padding:10px 6px;border:1px solid var(--line);border-radius:10px;background:var(--paper);color:var(--muted);font:600 14px var(--body,inherit);cursor:pointer}
.sidetabs button[aria-selected="true"]{background:var(--accent);border-color:var(--accent);color:var(--paper)}
.side :focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.sidefull{color:var(--muted);font-size:15px;margin:-6px 0 0}
.sidecard{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:6px}
.sidecard b{font:700 16px var(--display)}
.sidecard .what{font-size:16px;line-height:1.45}
.sidenote{font-size:14px;color:var(--muted)}
.sideback{align-self:flex-start;min-height:44px;padding:0 14px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:600 15px var(--body,inherit);cursor:pointer}
.side .qfig{margin:0}
.side .bigmap{order:2}
@media (min-width:1100px){body.sideopen{padding-right:min(480px,100vw)}}
@media (max-width:640px){
 .side{width:100vw;flex-direction:column;border-left:0}
 .sidetabs{order:0;flex-direction:row;padding:calc(6px + env(safe-area-inset-top,0px)) 8px 6px;border-left:0;border-bottom:1px solid var(--line)}
 .sidetabs button{writing-mode:horizontal-tb;min-height:44px;flex:1;padding:6px 4px}
 .sidehead{padding-top:10px}
}
@media (prefers-reduced-motion:no-preference){.side:not([hidden]){animation:sidein .2s ease-out}@keyframes sidein{from{transform:translateX(24px);opacity:.6}}}
`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

const TABS=[["term","Term"],["opcf","OPCFs"],["big","Big picture"],["src","Source"]];
const side=document.createElement("aside");side.id="side";side.className="side";side.hidden=true;side.setAttribute("role","dialog");side.setAttribute("aria-labelledby","sideT");side.setAttribute("data-noabbr","");
side.innerHTML=`<div class="sidetabs" role="tablist" aria-label="Side panel">${TABS.map(([k,l])=>`<button type="button" role="tab" data-stab="${k}" aria-selected="false">${l}</button>`).join("")}</div>
<div class="sidebox"><div class="sidehead"><h2 id="sideT" tabindex="-1"></h2><button type="button" class="sideclose" aria-label="Close the side panel">Close</button></div><div class="sidebody" role="tabpanel"></div></div>`;
document.body.appendChild(side);
const head=side.querySelector("#sideT"),body=side.querySelector(".sidebody");
let opener=null,tab="term",lastTerm=null,bigNode=null;

/* ---------- the big picture lives in the Map tab; while the panel shows it, it is moved in here ---------- */
const bigEls=()=>["#bigmap","#bigpanel"].map(s=>document.querySelector(s)).filter(Boolean);
let bigHome=null;
function takeBig(){const els=bigEls();if(!els.length)return false;if(!bigHome){bigHome=els.map(e=>({e,parent:e.parentNode,next:e.nextSibling}))}
  els.forEach(e=>body.appendChild(e));return true}
function giveBigBack(){if(!bigHome)return;bigHome.slice().reverse().forEach(({e,parent,next})=>{parent.insertBefore(e,next&&next.parentNode===parent?next:null)});bigHome=null}

/* ---------- what an underlined word means ---------- */
function deckCards(key){const out=[];const k=key.toLowerCase();
  Object.values(typeof DECKS!=="undefined"?DECKS:{}).forEach(d=>(d.c||[]).forEach(c=>{const f=String(c[0]).toLowerCase();if(f===k||f.replace(/^opcf /,"opcf ")===k)out.push([c[0],c[1],d.n])}));return out}
function figFor(text){if(typeof FIGRULES==="undefined"||typeof cloneFig!=="function")return null;
  for(const r of FIGRULES){const m=r[0],re=m instanceof RegExp?m:m.re;if(!re||re.source===".")continue;if(re.test(text))return r}return null}
function opcfNums(t){const m=String(t).match(/^OPCFs?\s*(.*)$/i);if(!m)return[];return (m[1].match(/\d{1,2}[A-Z]?/g)||[])}
function termView(word,full){
  const key=word.replace(/['’]s$/,"").trim();lastTerm=[key,full];
  head.textContent=key;
  let h=full&&full.toLowerCase()!==key.toLowerCase()?`<p class="sidefull">${esc(full)}</p>`:"";
  const nums=opcfNums(key);
  if(nums.length){
    h+=`<p class="sidenote">An OPCF is an endorsement: a change form added to the auto policy (OAP 1) that adds, removes or changes coverage.</p>`;
    nums.forEach(n=>{const card=window.OPCFREF&&OPCFREF.card?OPCFREF.card(n):null;
      if(card)h+=card;else{const dc=deckCards("OPCF "+n);h+=dc.length?dc.map(c=>`<div class="sidecard"><b>${esc(c[0])}</b><div class="what">${esc(c[1])}</div></div>`).join(""):`<div class="sidecard"><b>OPCF ${esc(n)}</b><div class="what">Not in the course's list of endorsements.</div></div>`}});
    h+=`<button type="button" class="sideback" data-side-tab="opcf">See every OPCF</button>`;
  }else{
    const dc=deckCards(key);
    h+=dc.map(c=>`<div class="sidecard"><b>${esc(c[0])}</b><div class="what">${esc(c[1])}</div><span class="sidenote">From the ${esc(c[2])} flashcards</span></div>`).join("");
    if(!dc.length&&full)h+=`<div class="sidecard"><b>${esc(key)}</b><div class="what">${esc(full)}</div></div>`;
  }
  body.innerHTML=h;
  const r=figFor(key+" "+(full||""));
  if(r){const box=document.createElement("div");box.className="qfig";const t=document.createElement("h4");t.className="figt";t.textContent=r[1];box.appendChild(t);
    const f=cloneFig(r[1]);if(f){box.appendChild(f);body.appendChild(box)}}
}
function opcfView(){head.textContent="Endorsements (OPCF)";
  if(window.OPCFREF&&OPCFREF.list){body.innerHTML=OPCFREF.list();return}
  const cs=(typeof DECKS!=="undefined"&&DECKS.opcf?DECKS.opcf.c:[]);
  body.innerHTML=`<p class="sidenote">An OPCF is an endorsement: a change form added to the auto policy (OAP 1).</p>`+cs.map(c=>`<div class="sidecard"><b>${esc(c[0])}</b><div class="what">${esc(c[1])}</div></div>`).join("")}
function bigView(node){head.textContent="The big picture";body.innerHTML="";
  if(!takeBig()){body.innerHTML=`<p>The map isn't available.</p>`;return}
  if(typeof bigSelect==="function")bigSelect(node||bigNode||(typeof bigSel!=="undefined"&&bigSel)||"broker",true);
  body.scrollTop=0}

function show(t,arg){if(t!=="big")giveBigBack();tab=t;
  side.querySelectorAll("[data-stab]").forEach(b=>b.setAttribute("aria-selected",String(b.dataset.stab===t)));
  if(t==="term"){if(arg)termView(arg[0],arg[1]);else if(lastTerm)termView(lastTerm[0],lastTerm[1]);else{head.textContent="Terms";body.innerHTML=`<p>Tap any underlined word on the page to see what it means here.</p>`}}
  else if(t==="opcf")opcfView();
  else if(t==="src"){if(window.SOURCE)SOURCE.view(head,body,arg);else{head.textContent="Source";body.innerHTML="<p>The document viewer isn't loaded.</p>"}}
  else bigView(arg);
  body.scrollTop=0}
function open(t,arg,from){if(side.hidden){opener=from||document.activeElement;side.hidden=false;document.body.classList.add("sideopen")}
  show(t,arg);head.focus({preventScroll:true})}
function close(){if(side.hidden)return;giveBigBack();side.hidden=true;document.body.classList.remove("sideopen");
  if(opener&&opener.isConnected&&opener.focus)opener.focus({preventScroll:true});opener=null}

side.addEventListener("click",e=>{const tb=e.target.closest("[data-stab]");if(tb){show(tb.dataset.stab);return}
  const go=e.target.closest("[data-side-tab]");if(go){show(go.dataset.sideTab);return}
  if(e.target.closest(".sideclose"))close()});
side.addEventListener("keydown",e=>{if(e.key==="Escape"){e.stopPropagation();close()}});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!side.hidden)close()});
// leaving for another tab puts the map back where it lives
addEventListener("hashchange",()=>{if(location.hash==="#map"&&tab==="big")close()});

/* A tap on an underlined word opens its meaning. Inside an answer option it must NOT pick that option. */
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("abbr.ab");if(!a||a.closest("#side"))return;
  const btn=a.closest("button,a[href],summary");if(btn&&!btn.matches(".opt"))return;   // other buttons and links keep working as before
  e.preventDefault();e.stopPropagation();const t=document.querySelector(".abtip");if(t)t.hidden=true;
  open("term",[a.textContent,a.title],btn||a)},true);

window.SIDE={open,close,term:(w,f,from)=>open("term",[w,f],from),big:(node,from)=>{bigNode=node;open("big",node,from)},opcf:from=>open("opcf",null,from),source:(ref,from)=>open("src",ref,from),el:side};
})();
