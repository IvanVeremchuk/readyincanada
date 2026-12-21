/* Task 417 (part A): "Share" makes a link to exactly what is on screen, so someone else opens the same page.
   The link holds only: the tab, the practice question's id and the practice filter (or the mock it came from), the side
   panel's open item, and the heading the reader is at. NEVER progress, answers, votes, a name or a sync/restore key.
   Form: <site>/ribo/#s=<base64url of a small JSON>. Opening it shows that tab, then the question, then the panel item,
   then scrolls to the heading; the #s= part is then replaced by the plain tab, so a reload doesn't apply it again.
   A question id that no longer exists (a reworded or parked question) opens the tab with "That question was updated".
   Phones with a share sheet use it; elsewhere the link is copied ("Link copied"), or shown to copy if copying fails. */
(function(){
const css=`.sharebtn{min-height:44px;min-width:44px;padding:0 12px;border:1px solid var(--line);border-radius:10px;background:var(--paper);color:var(--ink);font:700 15px var(--body,system-ui,sans-serif);cursor:pointer;margin-left:4px;flex:none}
.sharemsg{position:fixed;left:50%;bottom:max(80px,calc(env(safe-area-inset-bottom) + 80px));transform:translateX(-50%);z-index:60;max-width:min(92vw,520px);background:var(--ink);color:var(--paper);border-radius:10px;padding:10px 14px;font:600 15px/1.35 var(--body,system-ui,sans-serif);box-shadow:0 4px 18px rgba(0,0,0,.25)}
.sharemsg input{display:block;width:100%;margin-top:6px;min-height:36px;font:14px var(--body,system-ui,sans-serif);border-radius:6px;border:0;padding:0 8px;box-sizing:border-box}
.sharemsg[hidden]{display:none}`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
const enc=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const dec=s=>{try{s=s.replace(/-/g,"+").replace(/_/g,"/");return JSON.parse(decodeURIComponent(escape(atob(s))))}catch(e){return null}};
const ok=x=>typeof x==="string"&&x.length<300;
let msgT=0;
function say(text,link){let m=document.querySelector(".sharemsg");if(!m){m=document.createElement("div");m.className="sharemsg";m.setAttribute("role","status");document.body.appendChild(m)}
  m.textContent=text;if(link){const i=document.createElement("input");i.readOnly=true;i.value=link;i.setAttribute("aria-label","The link");m.appendChild(i);setTimeout(()=>{i.focus();i.select()},30)}
  m.hidden=false;clearTimeout(msgT);msgT=setTimeout(()=>{m.hidden=true},link?12000:3000)}

/* ---------- what is on screen ---------- */
function view(){return document.body.dataset.tab||"plan"}
function question(){try{
    if(typeof mock!=="undefined"&&mock&&!mock.done&&typeof mq==="function"&&!document.getElementById("mockUI").hidden){const q=mq(mock.cur);return q?{q:q.id,set:mock.set||"random"}:null}
    if(typeof deck!=="undefined"&&deck[i]&&document.querySelector("#quiz .qcard"))return {q:deck[i].id,t:typeof topic==="string"?topic:""}}catch(e){}
  return null}
function panel(){const s=document.getElementById("side");if(!s||s.hidden)return null;const t=s.querySelector('[data-stab][aria-selected="true"]'),tab=t&&t.dataset.stab;if(!tab)return null;
  if(tab==="term"){const h=s.querySelector("#sideT");const w=h&&h.textContent.trim();return w?{tab,w}:{tab}}
  if(tab==="big"&&typeof bigSel!=="undefined"&&ok(bigSel))return {tab,b:bigSel};
  return {tab}}
function spot(){const v=document.getElementById("v-"+view());if(!v)return "";let best="";
  for(const h of v.querySelectorAll("h2,h3,h4")){const r=h.getBoundingClientRect();if(!r.height)continue;if(r.top>innerHeight*0.6)break;best=h.textContent.replace(/\s+/g," ").trim()}
  return best.slice(0,120)}
function state(){const o={v:1,tab:view()},q=view()==="practice"?question():null,p=panel(),h=spot();if(q)Object.assign(o,q);if(p)o.p=p;if(h)o.h=h;return o}
function link(){return location.origin+location.pathname+"#s="+enc(state())}

/* ---------- the button ---------- */
async function share(){const url=link();
  if(navigator.share&&matchMedia("(pointer:coarse)").matches){try{await navigator.share({title:"RIBO Level 1 study",url});return}catch(e){if(e&&e.name==="AbortError")return}}
  try{await navigator.clipboard.writeText(url);say("Link copied")}catch(e){say("Copy this link:",url)}}
const btn=()=>{const b=document.createElement("button");b.type="button";b.className="sharebtn";b.textContent="Share";b.setAttribute("aria-label","Share a link to this page");
  b.title="A link to what's on screen: no progress, answers or name";b.onclick=share;return b};
// one in the top bar, one beside the side panel's Close (on a phone the panel covers the top bar)
function addButton(){const nav=document.querySelector("nav.tabs");if(nav&&!nav.querySelector(".sharebtn"))nav.appendChild(btn());
  const c=document.querySelector("#side .sideclose");if(c&&!c.parentElement.querySelector(".sharebtn"))c.before(btn())}

/* ---------- opening a link ---------- */
function apply(o){if(!o||o.v!==1)return;const views=["plan","course","map","cards","practice","listen","progress","laws","sources","night","last","book"];
  const tab=views.includes(o.tab)?o.tab:"plan";location.hash="#"+tab;
  setTimeout(()=>{
    if(tab==="practice"&&ok(o.q)){const all=(typeof Q!=="undefined"?Q:[]).concat(typeof MQ!=="undefined"?MQ:[]),q=all.find(x=>x.id===o.q);
      if(q){try{if(ok(o.t)&&typeof topic!=="undefined")topic=o.t;if(typeof setMode==="function")setMode("practice");deck=[q];i=0;right=0;render()}catch(e){}}
      else say("That question was updated. Here is the Practice tab.")}
    const p=o.p;if(p&&window.SIDE&&ok(p.tab)){
      if(p.tab==="term"&&ok(p.w)){const g=window.GLOSSARY&&GLOSSARY.find(p.w);SIDE.term(p.w,g?g.meaning:"")}
      else if(p.tab==="opcf")SIDE.opcf();else if(p.tab==="big")SIDE.big(ok(p.b)?p.b:null);else if(["src","docs"].includes(p.tab))SIDE.open(p.tab)}
    if(ok(o.h)){const v=document.getElementById("v-"+tab),h=v&&[...v.querySelectorAll("h2,h3,h4")].find(x=>x.textContent.replace(/\s+/g," ").trim()===o.h);if(h)h.scrollIntoView({block:"start"})}
    history.replaceState(null,"",location.pathname+location.search+"#"+tab)},250)}
function fromHash(){const m=location.hash.match(/^#s=([A-Za-z0-9_-]{4,3000})$/);if(m)apply(dec(m[1]))}
function start(){addButton();fromHash()}
addEventListener("hashchange",()=>{if(/^#s=/.test(location.hash))fromHash()});
if(document.readyState==="complete")start();else addEventListener("load",start);
window.SHARE={link,state,enc,dec};
})();
