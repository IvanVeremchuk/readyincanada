/* Side panel: opens on the right next to any question or lesson, so studying never loses its place.
   Tabs on its edge: Must know (short cards that stay, and what the learner kept with ☆: mustknow.js), Term (what an underlined word means, with a picture), OPCFs (every endorsement as a card),
   Big picture (the map, moved in here, so a practice round is never left).
   Tapping an underlined word inside an answer option opens this panel and does NOT count as an answer. */
(function(){
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
const css=`
.side{position:fixed;top:0;right:0;bottom:0;z-index:70;width:var(--sidew,min(480px,100vw));display:flex;background:var(--paper);border-left:1px solid var(--line);box-shadow:-8px 0 28px rgba(0,0,0,.18)}
.side[hidden]{display:none}
.sidebox{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column}
.sidehead{display:flex;align-items:center;gap:8px;padding:10px 10px 10px 16px;border-bottom:1px solid var(--line);padding-top:calc(10px + env(safe-area-inset-top,0px))}
.sidehead h2{flex:1;min-width:0;margin:0;font:700 19px var(--display);line-height:1.25}
/* the title has its own row above the buttons unless the panel is wide: beside five buttons a phone left it about 80px, less than most terms */
.sidehead{flex-wrap:wrap}.sidehead h2{flex:1 0 100%;order:-1;overflow-wrap:break-word}.sidehead .sidepin{margin-left:auto}
.sidehead{container-type:inline-size}@container (min-width:620px){.sidehead h2{flex:1;order:0}.sidehead .sidepin{margin-left:0}}
.sidenav{display:flex;gap:4px;flex:none;margin-left:-6px}.sidenav button{min-width:40px;min-height:40px;padding:0;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:700 18px/1 var(--body,inherit);cursor:pointer}
.sidenav button:disabled{opacity:.35;cursor:default}@media (max-width:640px),(pointer:coarse){.sidenav button{min-width:44px;min-height:44px}}
.sidepin{flex:none;min-width:40px;min-height:40px;padding:0;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--muted);font:700 20px/1 var(--body,inherit);cursor:pointer}
.sidepin:disabled{opacity:.35;cursor:default}.sidepin[aria-pressed="true"]{color:#b7791f;border-color:#b7791f}@media (max-width:640px),(pointer:coarse){.sidepin{min-width:44px;min-height:44px}}
.sidepins{display:flex;flex-direction:column;gap:6px;margin-top:8px}.sidepins:empty{display:none}
.pintab{display:flex;gap:6px}.pintab button{min-height:44px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:600 15px/1.35 var(--body,inherit);cursor:pointer}
.pintab .pinopen{flex:1;min-width:0;padding:8px 12px;text-align:left;overflow-wrap:break-word}.pintab .pinopen small{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;margin-top:2px;font-weight:400;font-size:14px;color:var(--muted)}
.pintab.pingone .pinopen{font-style:italic;opacity:.7}.pintab .pinx{flex:none;min-width:44px;padding:0;color:#b7791f;font-size:18px}
.sidehelp{margin:0;padding:8px 16px;border-bottom:1px solid var(--line);background:var(--accent-soft);font:600 15px/1.4 var(--body,inherit)}.sidehelp[hidden]{display:none}
.pinsay{position:absolute;top:100%;right:0;z-index:6;margin-top:4px;display:flex;align-items:center;padding:0 0 0 12px;white-space:nowrap;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);box-shadow:0 4px 14px rgba(0,0,0,.18);font:500 15px var(--body,inherit)}
.pictools .pinsay button{min-height:44px;border:0;background:none;color:var(--accent);font:600 15px var(--body,inherit);padding:0 12px 0 6px;text-decoration:underline}
@media (prefers-reduced-motion:no-preference){.pinsay{animation:pinsay .15s ease-out;transform-origin:calc(100% - 20px) 0}@keyframes pinsay{from{transform:scale(.9);opacity:0}}}
.pictools{position:relative;display:inline-flex;gap:4px;margin-left:auto;flex:none}.pictools button{min-width:36px;min-height:36px;padding:0 6px;border:1px solid var(--line);border-radius:9px;background:var(--card);color:var(--ink);font:700 16px/1 var(--body,inherit);cursor:pointer}
.pictools .picopen::before{content:"⧉"}.pictools .picpin::before{content:"☆"}.pictools .picpin[aria-pressed="true"]::before{content:"★"}   /* drawn, not text: read-aloud and copied text never see them */
.pictools button.picpin[aria-pressed="true"]{color:#b7791f;border-color:#b7791f}@media (max-width:640px),(pointer:coarse){.pictools button{min-width:44px;min-height:44px}}
.pictools.alone{display:flex;justify-content:flex-end;margin:6px 0 0}.explain>.pictools{float:right;margin:0 0 6px 8px}
.sideclose{min-width:44px;min-height:44px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:600 15px var(--body,inherit);cursor:pointer}
.sidebody{flex:1;min-height:0;overflow:auto;scrollbar-gutter:stable;padding:14px 16px 28px;display:flex;flex-direction:column;gap:12px;overscroll-behavior:contain}
.sidetabs{order:2;display:flex;flex-direction:column;gap:6px;padding:calc(10px + env(safe-area-inset-top,0px)) 6px 10px;border-left:1px solid var(--line);background:var(--card)}
.sidetabs button{writing-mode:vertical-rl;min-width:44px;min-height:96px;padding:10px 6px;border:1px solid var(--line);border-radius:10px;background:var(--paper);color:var(--muted);font:600 14px var(--body,inherit);cursor:pointer}
.sidetabs button[aria-selected="true"]{background:var(--accent);border-color:var(--accent);color:var(--paper)}
.side :focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.sidefull{color:var(--muted);font-size:15px;margin:-6px 0 0}
.sidecard{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:6px}
.sidecard b{font:700 16px var(--display)}
.sidecard .what{font-size:16px;line-height:1.45}
.sidecard .sidex{margin-top:6px} .sidecard .sidelead{font-weight:600}
.sidenote{font-size:14px;color:var(--muted)}
.sideback{align-self:flex-start;min-height:44px;padding:0 14px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:600 15px var(--body,inherit);cursor:pointer}
.side .qfig{margin:0}
.side .bigmap{order:2}
@media (max-width:640px){
 .side{width:100vw;flex-direction:column;border-left:0}
 .sidetabs{order:0;flex-direction:row;padding:calc(6px + env(safe-area-inset-top,0px)) 8px 6px;border-left:0;border-bottom:1px solid var(--line)}
 .sidetabs button{writing-mode:horizontal-tb;min-height:44px;flex:1;padding:6px 4px}
 .sidehead{padding-top:10px}
 /* task 489: a tapped word's meaning is a small card above or below its sentence, never on it (peekPlace). "More" opens the whole panel. */
 .side.peek{top:auto;bottom:var(--peekb,0px);max-height:var(--peekh,45vh);border-top:1px solid var(--line);border-radius:16px 16px 0 0;box-shadow:0 -6px 24px rgba(0,0,0,.2);overflow:hidden}
 .side.peek.peektop{top:0;bottom:auto;border-top:0;border-bottom:1px solid var(--line);border-radius:0 0 16px 16px;box-shadow:0 6px 24px rgba(0,0,0,.2);padding-top:env(safe-area-inset-top,0px)}
 .side.peek .sidebox{flex:0 1 auto}
 .side.peek :is(.sidetabs,.sidenav,.sidepin,.sharebtn){display:none}
 .side.peek .sidehead{flex-wrap:nowrap;padding:6px 8px 6px 16px}.side.peek .sidehead h2{flex:1;order:0;font-size:18px}
 .side.peek .sidemore{display:block}.side.peek .peekdup{display:none}
 .side.peek .sidebody{flex:0 1 auto;gap:10px;padding:10px 12px calc(12px + env(safe-area-inset-bottom,0px))}
 body.peekopen:not(.peekontop) .gfab{display:none}   /* it would sit on the card; "More" brings it back */
}
.sidemore{display:none;flex:none;min-width:44px;min-height:44px;padding:0 12px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--accent);font:600 15px var(--body,inherit);cursor:pointer}
/* resize grip on the left edge, and tabs that slide out to the right (wider than a phone) */
.sidegrip,.sidepeek{display:none}
@media (min-width:641px){
 .sidegrip{display:block;position:absolute;left:-8px;top:0;bottom:0;width:16px;z-index:4;cursor:col-resize;touch-action:none;outline:none}
 /* task 420: a divider line with a grip on it, not a grey bar that looks like the page's scrollbar */
 .sidegrip::before{content:"";position:absolute;left:7px;top:0;bottom:0;width:2px;background:var(--line);transition:background .15s}
 .sidegrip .sidegripk{position:absolute;left:-3px;top:50%;width:22px;height:44px;margin-top:-22px;box-sizing:border-box;border:1px solid var(--line);border-radius:11px;background:var(--card);color:var(--muted);display:flex;align-items:center;justify-content:center;font:900 13px/1 var(--body,system-ui,sans-serif);letter-spacing:-2px;box-shadow:0 1px 4px rgba(0,0,0,.18);pointer-events:none;transition:color .15s,border-color .15s}
 .sidegrip:hover::before,.sidegrip:focus-visible::before,body.sidedrag .sidegrip::before{background:var(--accent)}
 .sidegrip:hover .sidegripk,.sidegrip:focus-visible .sidegripk,body.sidedrag .sidegrip .sidegripk{color:var(--accent);border-color:var(--accent)}
 .sidegrip:focus-visible{box-shadow:inset 0 0 0 3px var(--accent)}
 body.sidedrag{cursor:col-resize;user-select:none;-webkit-user-select:none}
 body.sidedrag .side .sidebody{pointer-events:none}
 /* the rail ends above the panel's foot on a low window: its tabs get a little shorter, then it scrolls (task 839) */
 .sidetabs{max-height:calc(100% - var(--sidehd,64px) - 8px);overflow-y:auto;scrollbar-width:none}.sidetabs button{flex:0 1 auto;min-height:78px;height:96px;padding-top:4px;padding-bottom:4px}
 /* the rail's room is kept whether it is out or slid away, so the text never rewraps when a tab is tapped or the rail moves (task 353) */
 .sidebox{padding-right:calc(var(--tabw,64px) + 4px)}
 .sidetabs{position:absolute;right:0;top:var(--sidehd,64px);bottom:auto;z-index:3;padding:8px 6px;border:1px solid var(--line);border-right:0;border-radius:12px 0 0 12px;box-shadow:-6px 4px 18px rgba(0,0,0,.14);transition:transform .22s ease,visibility 0s}
 .side.tabsout .sidetabs{transform:translateX(105%);visibility:hidden;transition:transform .22s ease,visibility 0s .22s}
 .sidepeek{display:flex;align-items:center;justify-content:center;position:absolute;right:0;top:var(--sidehd,64px);z-index:2;width:20px;height:96px;padding:0;border:1px solid var(--line);border-right:0;border-radius:10px 0 0 10px;background:var(--card);color:var(--muted);font:700 12px var(--body,inherit);writing-mode:vertical-rl;cursor:pointer}
 .sidepeek:hover,.sidepeek:focus-visible{color:var(--accent);border-color:var(--accent)}
}
/* task 354: Read to me and its player stay in sight while the panel is open: left of the panel on wider screens (above it where the space
   left is too narrow for them); above the full-screen sheet on phones, with room under the panel's text so they cover none of it */
body.sideopen .gfab{z-index:72}
body.sideopen .gbar{z-index:73}
body.sideopen .voicenote{z-index:73}
body.sideopen .gvoice{z-index:74}
@media (min-width:641px) and (max-width:1099px){
 body.sideopen .gfab{right:max(14px,min(calc(var(--sidew,480px) + 14px),calc(100% - 170px)))}
 body.sideopen .gbar{left:max(calc((100% - var(--sidew,480px)) / 2),170px)}
 body.sideopen .gvoice{left:max(calc((100% - var(--sidew,480px)) / 2),calc(min(420px,100vw - 20px) / 2 + 10px))}
}
/* task 839: on a computer the page beside the panel stays free, so Read to me stands at the panel's own foot, left of the tabs; the panel's text ends above it */
@media (min-width:1100px){
 body.sideopen:not(.calcfoot) .gfab{right:78px}
 body:is(.calcfoot,.mrpush) .voicenote{right:calc(var(--sideroom,360px) + 14px);z-index:73} body.sideopen .voicenote{right:calc(var(--sidew,360px) + 14px)}   /* the line about the voice: on the page, not behind the panel or the calculator */
 body.calcfoot .gfab{width:52px;height:52px;padding:0;border-radius:50%;justify-content:center} body.calcfoot .gfab span{display:none}   /* beside the calculator: its round form, as on a phone */
 body:not(.calcfoot,[data-tab="book"],.inmock[data-tab="practice"]) .side .sidebody{margin-bottom:72px;border-bottom:1px solid var(--line)}
 body.calcfoot .side{bottom:var(--calcfoot,360px);border-bottom:1px solid var(--line)}
}
@media (min-width:641px){body.sideopen .mrpanel{visibility:hidden}}   /* one panel at a time: the math recipes wait, as they were, until this one is closed */
.bighole{display:flex;align-items:center;justify-content:center;box-sizing:border-box;border:1px dashed var(--line);border-radius:12px;color:var(--muted);font-size:15px;text-align:center}
@media (max-width:640px){.side .sidebody{padding-bottom:calc(96px + env(safe-area-inset-bottom,0px))}}
@media (min-width:641px) and (prefers-reduced-motion:reduce){.sidetabs,.side.tabsout .sidetabs{transition:none}}
@media (prefers-reduced-motion:no-preference){.side:not([hidden]){animation:sidein .2s ease-out}@keyframes sidein{from{transform:translateX(24px);opacity:.6}}
 .side.peek:not([hidden]){animation-name:edgeup}.side.peek.peektop:not([hidden]){animation-name:edgedown}}   /* task 532: the small card comes from the edge it stands on (calc.js has the two movements) */
.side.grown:not([hidden]){animation:none}   /* "More": the card is already here */
`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

const TABS=[["must","Must know"],["term","Term"],["opcf","OPCFs"],["big","Big picture"],["src","Source"],["docs","Real docs"]];
const side=document.createElement("aside");side.id="side";side.className="side";side.hidden=true;side.setAttribute("role","dialog");side.setAttribute("aria-labelledby","sideT");side.setAttribute("data-noabbr","");
side.innerHTML=`<div class="sidegrip" role="separator" aria-orientation="vertical" aria-label="Resize the side panel (arrow keys; Enter resets)" title="Drag to resize · double-click to reset" tabindex="0"><span class="sidegripk" aria-hidden="true">⋮⋮</span></div><button type="button" class="sidepeek" aria-label="Show the side panel tabs">Tabs</button><div class="sidetabs" role="tablist" aria-label="Side panel">${TABS.map(([k,l])=>`<button type="button" role="tab" data-stab="${k}" aria-selected="false">${l}</button>`).join("")}</div>
<div class="sidebox"><div class="sidehead"><div class="sidenav"><button type="button" class="sidenb" aria-label="Back" title="Back (Alt+←)" disabled>←</button><button type="button" class="sidenf" aria-label="Forward" title="Forward (Alt+→)" disabled>→</button></div><h2 id="sideT" tabindex="-1"></h2><button type="button" class="sidepin" aria-pressed="false" aria-label="Keep this in Must know" title="Keep in Must know">☆</button><button type="button" class="sidemore" aria-label="More: open the whole side panel">More</button><button type="button" class="sideclose" aria-label="Close the side panel">Close</button></div><p class="sidehelp" role="status" hidden></p><div class="sidebody" role="tabpanel"></div></div>`;
document.body.appendChild(side);
const head=side.querySelector("#sideT"),body=side.querySelector(".sidebody");
let opener=null,tab="term",lastTerm=null,bigNode=null;

/* ---------- the big picture lives in the Map tab; while the panel shows it, it is moved in here ---------- */
const bigEls=()=>["#bigmap","#bigpanel"].map(s=>document.querySelector(s)).filter(Boolean);
let bigHome=null;
function takeBig(){const els=bigEls();if(!els.length)return false;if(!bigHome){bigHome=els.map(e=>({e,parent:e.parentNode,next:e.nextSibling}))}
  els.forEach(e=>{const h=e.offsetHeight;if(h&&!body.contains(e)){const p=document.createElement("div");p.className="bighole";p.dataset.noread="";p.style.height=h+"px";p.style.margin=getComputedStyle(e).margin;
    p.textContent=e.id==="bigmap"?"The map is open in the side panel.":"";e.before(p)}   // task 839: its place on the page stays as tall as it was
    body.appendChild(e)});return true}
function giveBigBack(){if(!bigHome)return;document.querySelectorAll(".bighole").forEach(p=>p.remove());bigHome.slice().reverse().forEach(({e,parent,next})=>{parent.insertBefore(e,next&&next.parentNode===parent?next:null)});bigHome=null}

/* ---------- what an underlined word means ---------- */
function deckCards(key){const out=[];const k=key.toLowerCase();
  Object.values(typeof DECKS!=="undefined"?DECKS:{}).forEach(d=>(d.c||[]).forEach(c=>{const f=String(c[0]).toLowerCase();if(f===k||f.replace(/^opcf /,"opcf ")===k)out.push([c[0],c[1],d.n])}));return out}
function figFor(text,d,key){if(typeof FIGRULES==="undefined"||typeof cloneFig!=="function")return null;
  // task 415: a card goes under a term only when it is about the same thing. In a question, the card is from the question's own kind of
  // policy. With no question to go by, a card the tapped word itself names comes first, then one its meaning names; a lettered coverage
  // ("Coverage B": home or CGL) gets none, as its letter alone can't say which policy it is.
  if(!d&&key!=null&&/^Coverage [A-Z]\b/i.test(key))return null;
  const hit=(r,s)=>{const m=r[0],re=m instanceof RegExp?m:m.re;if(!re||re.source===".")return false;if(d&&m.d&&!m.d.includes(d))return false;
    return [].concat(re).every(x=>x.test(s))&&!(m.not&&m.not.test(s))};   // re: one pattern or a list that must all match
  return (!d&&key!=null&&FIGRULES.find(r=>hit(r,key)))||FIGRULES.find(r=>hit(r,text))||null}   // re: one pattern or a list that must all match
/* task 415: the kind of policy (Q's d: hab, com, auto, trv, gen) of the question a tapped word sits in, or null when it isn't in one.
   "Coverage B" is a detached structure in a home question and personal and advertising injury in a CGL one: same letter, different card. */
// the step picture a home question's explanation shows for its coverage (concepts.js "HOME COVERAGES"), for the tapped letter alone
function homeCov(key){if(!window.STEPS||!STEPS.concept)return null;try{const k=STEPS.concept({d:"hab",q:key,o:[key],a:0,e:""});return k&&k[0]==="home"?k[1]:null}catch(e){return null}}
function qDom(el){if(!el||!el.closest)return null;const t=el.closest("[data-d]");if(t)return t.dataset.d;
  try{if(el.closest("#mockUI")&&typeof mock!=="undefined"&&mock&&typeof mq==="function"){const q=mq(mock.cur);if(q)return q.d}
    if(el.closest("#quiz")&&typeof deck!=="undefined"&&deck[i])return deck[i].d}catch(e){}
  return null}
function opcfNums(t){const m=String(t).match(/^OPCFs?\s*(.*)$/i);if(!m)return[];return (m[1].match(/\d{1,2}[A-Z]?/g)||[])}
// the course glossary (lesson "Abbreviations and names"): its own plain line for a name, first in the Term panel (task 253).
// Keys compare without dots, spaces or case ("Reg 991" = "Reg. 991"); laws not in the table (Reg. 668) come from the Source panel's lines.
const gkey=t=>String(t).toLowerCase().replace(/[.\s]/g,"");let GLOSS=null;
function glossLine(key){if(!GLOSS){GLOSS={};const d=[...document.querySelectorAll("details.lesson")].find(x=>/^Abbreviations and names$/.test((x.querySelector("summary h3")||{}).textContent||""));
    if(d)d.querySelectorAll("tr").forEach(tr=>{if(tr.cells.length<2)return;const [a,c]=[tr.cells[0],tr.cells[1]].map(x=>{x=x.cloneNode(true);x.querySelectorAll(".abx").forEach(y=>y.remove());return x.textContent.replace(/\s+/g," ").trim()});GLOSS[gkey(a)]=c});
    if(window.SOURCE&&SOURCE.means)SOURCE.means().forEach(m=>{const k=gkey(m[0]);if(!GLOSS[k])GLOSS[k]=m[1]})}
  return GLOSS[gkey(key)]||""}
/* task 353: the Term tab shows the term that was tapped or selected, never an older one. lastTerm = [word, meaning, the element it came from,
   no entry]; once that element has left the page (the next question), the tab no longer shows it. */
const PROMPT=`<p>Tap any underlined word on the page, or select a word, to see what it means here.</p>`;
const live=t=>t&&(!t[2]||t[2].isConnected);
/* task 353: one card per term. The course glossary, a flashcard and the tapped word's own meaning often say the same thing under the same name:
   that was read twice. Same name (case and a plural "s" aside): one card, the one with a cite (the longest such), else the longest. Another card's
   sentence stays, as one more line in it, only if it has a number or cite the first card lacks ($3,500 for MIG, a second section). */
const nmT=t=>String(t).toLowerCase().replace(/[^a-z0-9]/g,"").replace(/s$/,"");
const CITE=/\b(?:OAP ?\d|Reg\.|By-Law|Rule \d|Stat\. ?Cond|ss?\. ?\d)/;
const digs=t=>(String(t).match(/\d[\d,.]*\d|\d/g)||[]).map(x=>x.replace(/,/g,""));
function oneCard(g,key){if(g.length<2)return [g[0],[],""];
  const c=g.slice().sort((a,b)=>(CITE.test(b[1])-CITE.test(a[1]))||(String(b[1]).length-String(a[1]).length))[0];
  const have=new Set(digs(c[1])),said=new Set(),extra=[],stem=w=>w.toLowerCase().replace(/(?:ing|ed|es|s)$/,"").slice(0,5),
    FILL=/^(?:what|that|with|from|this|they|their|them|when|where|which|there|then|than|your|have|each|every|also|only|must|never|except|exclud\w*|loss|cause|cover\w*|polic\w*)$/i,
    words=t=>(String(t).match(/[A-Za-z]{4,}/g)||[]).filter(w=>!FILL.test(w)).map(stem),mine=new Set(words(c[1]));
  // a fact said in words counts too: a contrast or "not" that tells two things apart (IBAO: "not a regulator") when it brings a new word,
  // and a limit or exclusion ("It excludes owned vehicles and professional advice") when most of its words are new
  const fresh=sn=>words(sn).filter(w=>!mine.has(w)).length,
    rule=sn=>/\b(?:not|no|never|cannot|isn['’]t|doesn['’]t|don['’]t|aren['’]t|voluntary|unlike|vs\.?|versus|instead|rather than|but)\b/i.test(sn)&&fresh(sn)>=1||
      /\b(?:only|except|exclud\w*|must)\b/i.test(sn)&&(n=>n>=3&&n*2>words(sn).length)(fresh(sn));
  // an abbreviation's spelled-out name (CAIA: Compulsory Automobile Insurance Act) leads the card when the card kept doesn't say it
  let lead="";if(/^[A-Z][A-Z&0-9 .-]+$/.test(key||"")&&/[A-Z].*[A-Z]/.test(key))g.forEach(o=>{if(lead||o===c)return;const m=/^([^.:]{6,80})[.:]\s/.exec(String(o[1]));
    if(m&&!nmT(c[1]).includes(nmT(m[1]))&&m[1].split(/[\s-]+/).filter(w=>/^[A-Z]/.test(w)).length>=2)lead=m[1]});
  g.forEach(o=>{if(o===c)return;String(o[1]).split(/(?<=(?<!\b(?:No|s|ss|Reg|Stat|Cond|St|O|para|e\.g|i\.e|vs))[.;!?])\s+(?=[A-Z“"($])/).forEach(sn=>{const d=digs(sn).filter(x=>!have.has(x));if(!d.length&&!rule(sn))return;
    const m=/^([^:]{3,80}):\s+(.+)$/.exec(sn);if(m&&String(c[1]).toLowerCase().includes(m[1].toLowerCase()))sn=m[2];   // "Minor Injury Guideline: $3,500 cap…": the name is said already
    const k=nmT(sn);if(said.has(k))return;said.add(k);d.forEach(x=>have.add(x));words(sn).forEach(w=>mine.add(w));extra.push(sn)})});
  return [c,extra,lead]}
function termView(word,full,src){rec("term",[word,full]);
  const key=word.replace(/['’]s$/,"").trim();lastTerm=[key,full,src||null];
  head.textContent=key;
  // a "full" longer than any spelled-out abbreviation is a meaning (Collision etc.): shown once, in its card below
  const gl=glossLine(key);
  const pm=!gl&&!lookup(key,src?ctxOf(src):"")&&!deckCards(key).length?party(key,src):"";   // a body's plain meaning first, then its memory hook
  let h=!gl&&!pm&&full&&full.toLowerCase()!==key.toLowerCase()&&full.length<=70&&!(window.HARDWORDS&&HARDWORDS.find(key))?`<p class="sidefull">${esc(full)}</p>`:"";
  const glCard=`<div class="sidecard sidegloss"><b>${esc(key)}</b><div class="what">${esc(gl)}</div><span class="sidenote">From the course glossary</span></div>`;
  const nums=opcfNums(key);
  if(nums.length){
    if(gl)h+=glCard;
    h+=`<p class="sidenote">An OPCF is an endorsement: a change form added to the auto policy (OAP 1) that adds, removes or changes coverage.</p>`;
    nums.forEach(n=>{const card=window.OPCFREF&&OPCFREF.card?OPCFREF.card(n):null;
      if(card)h+=card;else{const dc=deckCards("OPCF "+n);h+=dc.length?dc.map(c=>`<div class="sidecard"><b>${esc(c[0])}</b><div class="what">${esc(c[1])}</div></div>`).join(""):`<div class="sidecard"><b>OPCF ${esc(n)}</b><div class="what">Not in the course's list of endorsements.</div></div>`}});
    h+=`<button type="button" class="sideback" data-side-tab="opcf">See every OPCF</button>`;
  }else{
    const dc=deckCards(key).filter(c=>!gl||!gl.toLowerCase().startsWith(String(c[1]).toLowerCase().replace(/[.\s]+$/,"")));   // a card that only spells out the glossary's first words: said once
    const cards=[];if(gl)cards.push([key,gl,"From the course glossary",1]);
    dc.forEach(c=>cards.push([c[0],c[1],`From the ${c[2]} flashcards`]));
    const hw=window.HARDWORDS&&HARDWORDS.find(key),plain=!!hw&&hw.src==="hard"&&hw.meaning===full;   // task 380: a hard word's plain meaning
    if(pm)h+=`<div class="sidecard"><b>${esc(key)}</b><div class="what">${esc(pm)}</div>${full&&full!==pm?`<div class="what sidex">${esc(full)}</div>`:""}<span class="sidenote">In plain words</span></div>`;
    else if(!dc.length&&full&&!(gl&&(full.length<=70||gl.toLowerCase().startsWith(full.toLowerCase()))))cards.push([key,full,plain?"In plain words":""]);
    const groups=new Map();cards.forEach(c=>{const k=nmT(c[0]);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(c)});
    groups.forEach(g=>{const [c,extra,lead]=oneCard(g,key);
      h+=`<div class="sidecard${c[3]?" sidegloss":""}"><b>${esc(c[0])}</b>${lead?`<div class="what sidelead">${esc(lead)}</div>`:""}<div class="what">${esc(c[1])}</div>${extra.map(x=>`<div class="what sidex">${esc(x)}</div>`).join("")}${c[2]?`<span class="sidenote">${esc(c[2])}</span>`:""}</div>`});
  }
  body.innerHTML=h;
  const qd=qDom(src),home=qd==="hab"&&/^Coverage [A-H]$/i.test(key)?homeCov(key):null,r=home?null:figFor(key+" "+(full||""),qd,key)||(qd==="hab"&&/^Coverage [A-H]\b/i.test(key)?[null,"Coverages A to H: who pays for what"]:null);
  if(home){const box=document.createElement("div");box.className="qfig";box.appendChild(home);body.appendChild(box)}   // task 415: a home question's lettered coverage gets the home coverages picture, its box lit
  if(r){const box=document.createElement("div");box.className="qfig";const t=document.createElement("h4");t.className="figt";t.textContent=r[1];box.appendChild(t);
    const f=cloneFig(r[1]);if(f){box.appendChild(f);body.appendChild(box)}}
  // task 358: an unlicensed insurer's meaning ends with "See the map" (quarters.js): may a client buy cover from one?
  if(window.QUARTERS&&/\bunlicensed insurers?\b|\binsurers? not licensed\b/i.test(key+" "+(full||"")))body.appendChild(QUARTERS.mapLink());
}
let noTerm=false;   // the empty Terms tab: nothing to pin, and not the view before it
function termEmpty(){lastTerm=null;head.textContent="Terms";body.innerHTML=PROMPT;noTerm=true;pinUpd()}
/* a selected word or short name (up to 4 words): its glossary entry, matched on the entry's own name or label, never a longer or nearby one */
function selNow(){const s=getSelection&&getSelection();if(!s||s.isCollapsed||!s.rangeCount)return null;
  const n=s.anchorNode,el=n&&(n.nodeType===1?n:n.parentElement);if(!el||el.closest("#side,input,textarea,select,[contenteditable],.sp .sphd .spt"))return null;   // a picture title selected plays the picture (task 416)
  const t=String(s).replace(/\s+/g," ").trim().replace(/^[^\w$]+|[^\w%)]+$/g,"");
  if(t.length<2||t.length>40||!/[a-z]/i.test(t)||t.split(" ").length>4)return null;
  return {t,el:el.closest("p,li,td,dd,figcaption,.spx,.spc,.explain,.qtext,.opt,div")||el}}
function glossEntry(t){if(!window.GLOSSARY)return null;const e=GLOSSARY.find(t);if(!e)return null;const nm=GLOSSARY.norm,n=nm(t),bare=x=>String(x).replace(/\s*\([^)]*\)/g,"").trim();
  const ks=new Set();[e.name].concat(e.alt||[]).forEach(k=>{[k,bare(k),(/:\s*(.+)$/.exec(k)||[])[1],(/·\s*(.+)$/.exec(k)||[])[1]].forEach(x=>{if(x){ks.add(nm(x));ks.add(nm(bare(x)))}})});
  return ks.has(n)||ks.has(n.replace(/s$/,""))||ks.has(n.replace(/es$/,""))?e:null}
/* task 380: a word the glossary doesn't have may be a hard word (hard.js) with a plain meaning; with no meaning anywhere, nothing changes (task 407) */
const hardOf=t=>window.HARDWORDS?HARDWORDS.find(t):null;
// task 385f: a selected word opens what its dotted line opens anywhere: the glossary, a hard word, or a short form the underlines use
const lookup=(t,ctx)=>{const g=window.GLOSSLINK&&GLOSSLINK.gateOk;if(g&&!g(String(t||"").trim(),ctx))return null;return (g?GLOSSLINK.entry(t,ctx):null)||glossEntry(t)||hardOf(t)};   // the underline's own entry first, so both open the same card
const ctxOf=el=>{const b=el&&el.closest?el.closest(".sp,.explain,.qtext,.opt,.mbody,.legend,.wn")||el.closest("p,li,td,th,dd,figcaption,div"):null;return b?b.textContent:""};
// task 394: a body with an icon ("Unlicensed insurer") has a plain meaning of its own, for when the glossary and the cards have no line for it
const party=(t,el)=>window.ICONS&&ICONS.mean?ICONS.mean(t,el):"";
/* task 407: a selected word finds its term through its forms (accidents → accident, at-fault → fault, Endorsed → endorse); with no term
   for any form, nothing changes: the panel keeps what it showed (no empty card, no message) */
function forms(t){const out=[],add=x=>{x=String(x||"").trim();if(x.length>2&&!out.includes(x))out.push(x)},w=t.replace(/['’]s$/,"").trim();
  add(w);add(w.toLowerCase());if(/-/.test(w))w.split("-").reverse().forEach(x=>{add(x);add(x.toLowerCase())});
  for(const x of out.slice()){if(/ies$/i.test(x))add(x.slice(0,-3)+"y");if(/(ss|sh|ch|x|z)es$/i.test(x))add(x.slice(0,-2));if(/[^s]s$/i.test(x))add(x.slice(0,-1));
    if(/ed$/i.test(x)){add(x.slice(0,-2));add(x.slice(0,-1));if(/([^aeiou])\1ed$/i.test(x))add(x.slice(0,-3))}
    if(/ing$/i.test(x)){add(x.slice(0,-3));add(x.slice(0,-3)+"e");if(/([^aeiou])\1ing$/i.test(x))add(x.slice(0,-4))}}
  return out}
function findTerm(t,el){const ctx=ctxOf(el);for(const f of forms(t)){const e=lookup(f,ctx);if(e)return {t:f,full:e.meaning};if(glossLine(f)||deckCards(f).length)return {t:f,full:""};const pm=party(f,el);if(pm)return {t:f,full:pm}}return null}
let lastPick=null;
function selView(sel){lastPick=[sel.t,sel.el];const m=findTerm(sel.t,sel.el);if(!m)return false;termView(m.t,m.full,sel.el);return true}
function opcfView(arg){const o=arg&&arg.oc&&window.OPCFREF&&OPCFREF.get(arg.oc);head.textContent=o?"OPCF "+o.n:"Endorsements (OPCF)";   /* task 410: {oc} = one card opened from the four groups, its own step in ← → */
  if(window.OPCFREF&&OPCFREF.list){body.innerHTML=OPCFREF.list();return}
  const cs=(typeof DECKS!=="undefined"&&DECKS.opcf?DECKS.opcf.c:[]);
  body.innerHTML=`<p class="sidenote">An OPCF is an endorsement: a change form added to the auto policy (OAP 1).</p>`+cs.map(c=>`<div class="sidecard"><b>${esc(c[0])}</b><div class="what">${esc(c[1])}</div></div>`).join("")}
function bigView(node){head.textContent="The big picture";body.innerHTML="";
  if(!takeBig()){body.innerHTML=`<p>The map isn't available.</p>`;return}
  if(typeof bigSelect==="function")bigSelect(node||bigNode||(typeof bigSel!=="undefined"&&bigSel)||null,true);
  body.scrollTop=0}

/* task 412: ← and → step through what the panel showed in this visit, like a browser's buttons: terms, law and source sections (with
   their scroll spot), the OPCF list and cards, exam book rows. Anything opened while not at the end drops the "forward" steps. Closing the
   panel starts again. The page's own browser history is never touched. Alt+← / Alt+→ while the panel has focus. */
let hist=[],at=-1,replay=false,touched=0;
const hkey=a=>{try{return JSON.stringify(a===undefined?null:a,(k,v)=>v&&v.nodeType?undefined:v)}catch(e){return String(a)}};
const spot=()=>{const w=body.querySelector(".srcwrap");return {y:body.scrollTop,w:w?w.scrollTop:0}};
const navB=side.querySelector(".sidenb"),navF=side.querySelector(".sidenf");
function navUpd(){navB.disabled=at<=0;navF.disabled=at<0||at>=hist.length-1;if(typeof pinUpd==="function")pinUpd()}
function rec(t,arg){if(noTerm){noTerm=false;pinUpd()}if(replay)return;const e={t,arg,k:hkey(arg)};if(at>=0&&hist[at].t===t&&hist[at].k===e.k)return;
  if(at>=0)hist[at].spot=spot();hist=hist.slice(0,at+1);hist.push(e);if(hist.length>60)hist.shift();at=hist.length-1;navUpd()}
function navGo(d){const j=at+d;if(side.hidden||j<0||j>=hist.length)return false;hist[at].spot=spot();at=j;const e=hist[at],t0=++touched;
  replay=true;try{show(e.t,e.t==="term"&&!e.arg?lastTerm:e.arg)}finally{replay=false}navUpd();
  const sp=e.spot;if(sp){const put=()=>{if(t0!==touched||at!==j)return;body.scrollTop=sp.y;const w=body.querySelector(".srcwrap");if(w&&sp.w)w.scrollTop=sp.w};
    put();[60,400,1200].forEach(ms=>setTimeout(put,ms))}   // a view that loads or scrolls itself (the documents) is put back where it was
  return true}
navB.addEventListener("click",()=>navGo(-1));navF.addEventListener("click",()=>navGo(1));
side.addEventListener("keydown",e=>{if(e.altKey&&!e.ctrlKey&&!e.metaKey&&(e.key==="ArrowLeft"||e.key==="ArrowRight")){e.preventDefault();e.stopPropagation();navGo(e.key==="ArrowLeft"?-1:1)}});
["wheel","pointerdown","keydown"].forEach(ev=>body.addEventListener(ev,()=>{touched++},{passive:true}));   // the student's own scrolling wins over a late put-back

/* While a mock runs on the screen the Source tab is the exam book, as in the exam room. Every other tab works too (task 757), but it is help: the question
   on the screen is marked "With help", and the result shows the score with and without it (mockHelp in index.html). The first time in a mock one line says so;
   from elsewhere on the site, every time a question gets its mark.
   On another tab of the site, or in Practice, the panel works as usual and is help too while the mock's clock runs: the mock's current question is marked.
   Only the exam book is free there. What was opened there is shut on the way back (the observer below). */
const examOn=()=>document.body.classList.contains("inmock")&&document.body.dataset.tab==="practice";
window.examOn=examOn;   // calc.js and recipes.js ask it too
let curArg=null;const helpEl=side.querySelector(".sidehelp");
function show(t,arg,from){const ex=examOn();if(ex&&t==="src"&&arg)arg=null;
  // the exam book: the Source tab while the page is in its mock, or the site's Exam book tab, with no law or official page asked for (source.js view).
  // arg can be an item's id: a string has a .link of its own, so only an object is asked
  if(!(t==="src"&&(document.body.classList.contains("inmock")||document.body.dataset.tab==="book")&&!(arg&&typeof arg==="object"&&(arg.law||arg.link)))){const h=window.mockHelp&&mockHelp();if(h&&(h.first||!ex&&h.now)){helpEl.textContent=`Question ${h.n}${ex?"":" of your mock"} is now marked “With help”. Your result shows your score with and without help.`;helpEl.hidden=false}}
  if(t!=="term")peekOff();noTerm=false;if(t!=="term")rec(t,arg);pinUpd();if(t!=="big")giveBigBack();tab=t;curArg=arg;
  side.querySelectorAll("[data-stab]").forEach(b=>b.setAttribute("aria-selected",String(b.dataset.stab===t)));
  if(t==="term"){const sel=!arg&&selNow();if(sel&&selView(sel)){}else if(arg)termView(arg[0],arg[1],from);else if(live(lastTerm))termView(...lastTerm);else termEmpty()}
  else if(t==="must")mustView();
  else if(t==="opcf"){opcfView(arg);body.scrollTop=0;if(arg&&arg.oc&&window.OPCFREF&&OPCFREF.at)OPCFREF.at(arg.oc);return}
  else if(t==="pic")picView(arg);
  else if(t==="src"){if(window.SOURCE)SOURCE.view(head,body,arg);else{head.textContent="Source";body.innerHTML="<p>The document viewer isn't loaded.</p>"}}
  else if(t==="docs"){body.scrollTop=0;if(window.REALDOCS)REALDOCS.view(head,body,arg);else{head.textContent="Real documents";body.innerHTML="<p>The documents list isn't loaded.</p>"}return}   /* realdocs.js scrolls to its card itself */
  else bigView(arg);
  body.scrollTop=0}
/* ---------- width: bigger by default on wide screens; drag or arrow keys on the left edge; remembered ---------- */
const grip=side.querySelector(".sidegrip"),tabsEl=side.querySelector(".sidetabs"),peek=side.querySelector(".sidepeek");
const WKEY="ribo-side-width",wide=()=>innerWidth>640;
const minW=()=>Math.min(320,innerWidth),maxW=()=>RCOL.wide()&&!inBook()?RCOL.max():Math.round(innerWidth*.75);
/* Opening the panel must not move what the student is reading (task 183; since task 839 not by a pixel). From 1100 px on, the page keeps the panel's
   room free all the time, open or closed (RCOL in index.html): the reading column (860px) stands as near the middle as that room lets it. The default
   width, 360 to 640px, leaves the column its full width and, where the window has it, the calculator's place on the left. Dragging the edge moves the
   column along up to about 450px, and it stays there; a panel dragged wider lies over the page's right side while it is open. On narrower windows the panel lies over the page; keep() holds the element being read at the same height. */
const inBook=()=>document.body.dataset.tab==="book"&&wide();let bookW=null;   // task 401: the Exam book page gives the document the room the list doesn't need
const defW=()=>inBook()?Math.round(Math.min(1000,Math.max(innerWidth-440,innerWidth*.58))):RCOL.wide()?RCOL.def():Math.round(Math.min(maxW(),Math.max(320,innerWidth*.45,Math.min(480,innerWidth))));
const clampW=w=>Math.round(Math.min(maxW(),Math.max(minW(),w)));
let sideW=null;try{const v=+localStorage.getItem(WKEY);if(v>0)sideW=v}catch(e){}
const myW=()=>inBook()?bookW:sideW;
function setW(w,save){const px=RCOL.set(clampW(w==null?defW():w),inBook());
  grip.setAttribute("aria-valuemin",minW());grip.setAttribute("aria-valuemax",maxW());grip.setAttribute("aria-valuenow",px);
  if(save&&inBook())bookW=w==null?null:px;
  else if(save){sideW=w==null?null:px;try{w==null?localStorage.removeItem(WKEY):localStorage.setItem(WKEY,px)}catch(e){}}
  return px}
const resized=()=>dispatchEvent(new CustomEvent("ribo-sideresize"));
setW(myW());addEventListener("resize",()=>setW(myW()));
/* keep(fn, el): run fn (it changes the page's width) and scroll so that el, or the line being read, stays at the same height on the screen */
function readingEl(from){const ok=e=>e&&e.nodeType===1&&e.isConnected&&e!==document.body&&e!==document.documentElement&&!e.matches(".wrap,main")&&!e.closest("#side,.calc,.mrpanel")&&e.getClientRects().length;   // the calculator and the recipes are not the page: they take another place, the page must not scroll after them (task 839)
  if(ok(from)){const b=from.closest("p,li,.qcard,.fb,details,section")||from;return ok(b)?b:from}
  const w=document.querySelector(".wrap"),r=w&&w.getBoundingClientRect(),x=r?r.left+Math.min(r.width/2,200):innerWidth/3;
  for(const y of [innerHeight*.35,innerHeight*.5,innerHeight*.2]){const e=document.elementFromPoint(x,y);if(ok(e)&&e!==document.body&&e!==w)return e.closest("p,li,h2,h3,h4,.qcard,figure,div")||e}
  return null}
function keep(fn,el){if(document.documentElement.dataset.noanchor||!wide())return fn();   /* noanchor: only for the task 183 measurements */
  const t0=el&&el.isConnected?el.getBoundingClientRect().top:null;fn();if(t0===null)return;
  const fix=()=>{if(!el.isConnected||el.closest("#side"))return;   // the map itself may have gone into the panel (task 839)
    const d=el.getBoundingClientRect().top-t0;if(Math.abs(d)>=1)scrollBy(0,d)};
  fix();requestAnimationFrame(()=>{fix();requestAnimationFrame(fix)})}   // again after the browser's own scroll anchoring and late layout
let drag=null,dragEl=null;
grip.addEventListener("pointerdown",e=>{if(e.button!==0||!wide())return;e.preventDefault();grip.setPointerCapture(e.pointerId);drag=e.pointerId;dragEl=readingEl(opener);document.body.classList.add("sidedrag")});
grip.addEventListener("pointermove",e=>{if(drag!==e.pointerId)return;keep(()=>setW(innerWidth-e.clientX),dragEl)});
const endDrag=e=>{if(drag!==e.pointerId)return;drag=null;document.body.classList.remove("sidedrag");setW(innerWidth-e.clientX,true);resized()};
grip.addEventListener("pointerup",endDrag);grip.addEventListener("pointercancel",endDrag);
grip.addEventListener("dblclick",()=>{setW(null,true);resized()});
grip.addEventListener("keydown",e=>{const now=+grip.getAttribute("aria-valuenow"),step=e.shiftKey?80:24;let w=null;
  if(e.key==="ArrowLeft")w=now+step;else if(e.key==="ArrowRight")w=now-step;else if(e.key==="Home")w=minW();else if(e.key==="End")w=maxW();
  else if(e.key==="Enter"){e.preventDefault();setW(null,true);resized();return}else return;
  e.preventDefault();setW(w,true);resized()});

/* ---------- the tabs slide out to the right; they come back near the right edge, on focus, or from the small Tabs handle ---------- */
let hideT=null,dwellT=null,pinned=false;const canHover=()=>matchMedia("(hover:hover)").matches;
function headH(){const r=side.querySelector(".sidehead").getBoundingClientRect();side.style.setProperty("--sidehd",Math.round(r.height+8)+"px");
  const w=tabsEl.offsetWidth;if(w)side.style.setProperty("--tabw",w+"px")}
function tabsIn(){clearTimeout(hideT);hideT=null;clearTimeout(dwellT);dwellT=null;side.classList.remove("tabsout")}
function tabsOutSoon(ms){clearTimeout(hideT);hideT=setTimeout(()=>{hideT=null;if(side.hidden||!wide()||pinned)return;
  if((canHover()&&tabsEl.matches(":hover"))||tabsEl.querySelector(":focus-visible"))return;side.classList.add("tabsout")},ms==null?700:ms)}
// Tabs come out only when the mouse RESTS ~0.8 s in the 20 px strip right of the panel's scroll bar,
// with no button held (so passing by or dragging the scroll bar never opens them).
const EDGE=20,DWELL=800;
function unpin(){if(!pinned)return;pinned=false;tabsOutSoon(400)}
document.addEventListener("mousemove",e=>{if(side.hidden||!wide()||drag!==null)return;
  const near=e.buttons===0&&innerWidth-e.clientX<=EDGE&&e.clientY>=side.querySelector(".sidehead").getBoundingClientRect().bottom;
  if(near){if(side.classList.contains("tabsout")&&dwellT===null)dwellT=setTimeout(()=>{dwellT=null;tabsIn()},DWELL);return}
  clearTimeout(dwellT);dwellT=null;
  if(!pinned&&!side.classList.contains("tabsout")&&hideT===null&&!tabsEl.matches(":hover"))tabsOutSoon()});
tabsEl.addEventListener("focusin",tabsIn);
tabsEl.addEventListener("focusout",()=>tabsOutSoon());
tabsEl.addEventListener("mouseleave",()=>tabsOutSoon());
peek.addEventListener("click",()=>{tabsIn();const b=tabsEl.querySelector('[aria-selected="true"]')||tabsEl.querySelector("button");if(b)b.focus({preventScroll:true});tabsOutSoon(2500)});
// when the panel opens the tabs stay out until the student scrolls or clicks inside the panel
side.addEventListener("wheel",unpin,{passive:true});
side.addEventListener("keydown",e=>{if(/^(Arrow|Page|Home$|End$| $)/.test(e.key)&&!e.target.closest(".sidetabs"))unpin()});
side.addEventListener("pointerdown",e=>{if(!e.target.closest(".sidetabs,.sidepeek"))unpin()});

/* ---------- task 489: the small card on a phone. word: the tapped word, or the box a search came from. The card goes on the side of the word's
   sentence that has room, below it first, and is never taller than that room; it only scrolls the page when neither side has enough. ---------- */
let peekEl=null;
function sentenceRect(w){const box=w.closest(".opt,p,li,td,th,dd,dt,figcaption,summary,h1,h2,h3,h4,h5,h6,.qtext,.what,div")||w,own=w.getBoundingClientRect();if(w.matches("input")||box.matches(".opt"))return (w.matches("input")?w:box).getBoundingClientRect();
  const tw=document.createTreeWalker(box,NodeFilter.SHOW_TEXT),ns=[];let n,s="",a=-1;while((n=tw.nextNode())){if(a<0&&w.contains(n))a=s.length;ns.push([n,s.length]);s+=n.nodeValue}
  if(a<0)return own;const z=a+w.textContent.length;let from=0,to=s.length,m;const end=/[.!?]["”’)]*\s+(?=[A-Z“"($0-9])/g;
  while((m=end.exec(s))){const e=m.index+m[0].length;if(e<=a)from=e;else if(m.index>=z-1){to=m.index+1;break}}
  const at=k=>{for(let j=ns.length-1;j>=0;j--)if(k>=ns[j][1])return [ns[j][0],Math.min(k-ns[j][1],ns[j][0].nodeValue.length)];return [ns[0][0],0]};
  try{const r=document.createRange();r.setStart(...at(from));r.setEnd(...at(to));const q=[...r.getClientRects()].filter(x=>x.width>1&&x.height>1);if(!q.length)return own;
    const top=Math.min(...q.map(x=>x.top)),bottom=Math.max(...q.map(x=>x.bottom));return bottom-top>innerHeight*.5?own:{top,bottom}}catch(e){return own}}
function peekPlace(){if(!peekEl||!peekEl.isConnected)return;{const c=body.querySelector(".sidecard>b");if(c&&nmT(c.textContent)===nmT(head.textContent))c.classList.add("peekdup")}   // the title already says it
  const GAP=8,MIN=170,H=innerHeight,bar=document.querySelector(".gbar"),b=bar&&!bar.hidden?bar.getBoundingClientRect():null,floor=b&&b.height&&b.top>H/2?H-b.top+4:0;
  let r=sentenceRect(peekEl),below=H-floor-r.bottom-GAP,above=r.top-GAP;
  if(Math.max(below,above)<MIN){const nav=document.querySelector("nav.tabs");scrollBy(0,r.top-(nav?Math.max(0,nav.getBoundingClientRect().bottom):0)-GAP);r=sentenceRect(peekEl);below=H-floor-r.bottom-GAP;above=r.top-GAP}
  const cap=Math.round(H*.45);side.style.setProperty("--peekh",cap+"px");const need=side.offsetHeight,up=below<need&&above>below;
  side.style.setProperty("--peekh",Math.max(120,Math.min(cap,Math.floor(up?above:below)))+"px");side.style.setProperty("--peekb",floor+"px");
  side.classList.toggle("peektop",up);document.body.classList.toggle("peekontop",up)}
function peekOff(){if(!peekEl)return;peekEl=null;side.classList.add("grown");side.classList.remove("peek","peektop");document.body.classList.remove("peekopen","peekontop")}
function peekOn(w){peekEl=w;side.classList.add("peek");document.body.classList.add("peekopen")}
side.querySelector(".sidemore").addEventListener("click",()=>{peekOff();headH();head.focus({preventScroll:true})});
// a tap anywhere else puts the card away; what was tapped still works
document.addEventListener("click",e=>{if(!peekEl||!e.target.closest||e.target.closest("#side,abbr.ab,.gbar,.gvoice,.gfab"))return;opener=null;close()},true);
addEventListener("resize",()=>{if(!peekEl)return;if(wide()){peekOff();headH()}else peekPlace()});
function open(t,arg,from,word){
  if(t==="term"&&word&&!wide()&&(side.hidden||peekEl))peekOn(word);
  if(side.hidden){opener=from||document.activeElement;pinsDraw();
    keep(()=>{setW(myW());side.hidden=false;document.body.classList.add("sideopen")},readingEl(opener));tabsIn();headH();pinned=wide()}
  show(t,arg,from);headH();peekPlace();head.focus({preventScroll:true})}
function close(){if(side.hidden)return;peekOff();helpEl.hidden=true;side.classList.remove("grown");hist=[];at=-1;navUpd();giveBigBack();keep(()=>{side.hidden=true;document.body.classList.remove("sideopen")},readingEl(opener));
  if(opener&&opener.isConnected&&opener.focus)opener.focus({preventScroll:true});opener=null}

side.addEventListener("click",e=>{const tb=e.target.closest("[data-stab]");if(tb){show(tb.dataset.stab);headH();if(!canHover())tabsOutSoon(1200);return}
  const go=e.target.closest("[data-side-tab]");if(go){show(go.dataset.sideTab);return}
  if(e.target.closest(".sideclose"))close()});
side.addEventListener("keydown",e=>{if(e.key==="Escape"){e.stopPropagation();close()}});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!side.hidden)close()});
/* task 353: while the Term tab is open, selecting a word on the page shows that word (or that it has no entry), and a term whose
   question is gone (Next) is not left on show as if it belonged to the new one */
let selT=0,down=false;
function selCheck(){clearTimeout(selT);selT=setTimeout(()=>{if(side.hidden||down)return;const sel=selNow();
  if(sel){if(lastPick&&lastPick[0]===sel.t&&lastPick[1]===sel.el)return;if(tab==="term")selView(sel);else{lastPick=[sel.t,sel.el];const m=findTerm(sel.t,sel.el);if(m)lastTerm=[m.t.replace(/['’]s$/,""),m.full,sel.el]}return}
  if(tab==="term"&&lastTerm&&!live(lastTerm))termEmpty()},250)}
document.addEventListener("selectionchange",selCheck);
document.addEventListener("pointerdown",e=>{if(!e.target.closest||!e.target.closest("#side"))down=true},true);
addEventListener("pointerup",()=>{down=false;selCheck()},true);addEventListener("pointercancel",()=>{down=false},true);
addEventListener("keyup",selCheck,true);addEventListener("click",selCheck);
// leaving for another tab puts the map back where it lives
addEventListener("hashchange",()=>{if(location.hash==="#map"&&tab==="big")close()});

/* task 380: every dotted word opens its meaning. A word inside the panel (a law section, an OPCF, a real document, a card) opens on the
   Term tab with a Back button to the view it came from, at the same place. The meaning is in data-mean, never a title (extras.js: abMean). */
const mean=a=>window.abMean?abMean(a):"";
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("#side .sidebody abbr.ab");if(!a||a.closest("button,a[href],summary"))return;
  e.preventDefault();e.stopImmediatePropagation();const t=document.querySelector(".abtip");if(t)t.hidden=true;   /* immediate: the word leaves the page below, and the page's handler must not open it again */
  const back={t:tab,arg:tab==="term"&&lastTerm?[lastTerm[0],lastTerm[1]]:curArg,y:body.scrollTop,name:head.textContent.trim()};
  show("term",[a.textContent.trim(),mean(a)],null);
  const b=document.createElement("button");b.type="button";b.className="sideback sideret";b.textContent="← Back to "+(back.name||"the text");
  // task 412: the same step as the header's ←, one history: the view before, at its scroll spot
  b.onclick=()=>{if(navGo(-1))return;show(back.t,back.arg);requestAnimationFrame(()=>requestAnimationFrame(()=>{body.scrollTop=back.y}))};   /* after the view's own scroll (source.js) */
  body.prepend(b);head.focus({preventScroll:true})},true);
/* A tap on an underlined word opens its meaning. Inside an answer option it must NOT pick that option. */
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("abbr.ab");if(!a||a.closest("#side"))return;
  const btn=a.closest("button,a[href],summary");if(btn&&!btn.matches(".opt"))return;   // other buttons and links keep working as before
  e.preventDefault();e.stopPropagation();const t=document.querySelector(".abtip");if(t)t.hidden=true;
  open("term",[a.textContent,mean(a)],btn||a,a)},true);
/* task 252: an answered option is a disabled button, and a browser sends no click, mouse or hover event into one, so its terms looked tappable
   but did nothing. Pointer events still arrive: a tap (down and up on the same term) opens its meaning. */
let downAb=null;const abIn=e=>{const a=e.target.closest&&e.target.closest("abbr.ab");return a&&!a.closest("#side")&&a.closest("button:disabled,[disabled]")?a:null};
/* task 457: on a phone the panel opened under the finger, and the click that ends the same tap landed on a word in it: a tap on "CCIR" showed RIBO.
   That one click, at the same spot and before any new press, is dropped. */
let spent=null;
addEventListener("click",e=>{const s=spent;spent=null;if(s&&e.isTrusted&&e.detail&&Date.now()-s.t<700&&Math.hypot(e.clientX-s.x,e.clientY-s.y)<12){e.preventDefault();e.stopImmediatePropagation()}},true);
document.addEventListener("pointerdown",e=>{spent=null;downAb=abIn(e)},true);
document.addEventListener("pointerup",e=>{const a=abIn(e);if(!a||a!==downAb)return;downAb=null;spent={x:e.clientX,y:e.clientY,t:Date.now()};e.preventDefault();const t=document.querySelector(".abtip");if(t)t.hidden=true;open("term",[a.textContent,mean(a)],a.closest("button")||a,a)},true);
/* a mouse over any word with a meaning (on the page, in the panel, in an answered option) shows the short box: the only tip it gets (task 380) */
document.addEventListener("pointerover",e=>{if(e.pointerType!=="mouse")return;const t=document.querySelector(".abtip");if(!t)return;
  const a=e.target.closest&&e.target.closest("abbr.ab"),m=a&&!ownCard(a)&&mean(a);
  if(!m){if(t.dataset.hov){t.hidden=true;delete t.dataset.hov}return}
  t.textContent=a.textContent.trim()+": "+m;t.dataset.hov="1";t.hidden=false;const r=a.getBoundingClientRect();
  t.style.left=Math.max(8,Math.min(innerWidth-t.offsetWidth-8,r.left))+"px";t.style.top=(r.bottom+scrollY+6)+"px"},true);
/* task 406: the box sat on the panel card of the same word, hiding the meaning it repeats, and stayed when the pointer left the page or the
   panel scrolled (only a move onto another element hid it). A card's own title in the panel gets no box; any scroll, Esc, a press elsewhere,
   or the pointer leaving the page hides it, so the next hover shows it again. */
function ownCard(a){if(!a.closest("#side"))return false;const n=x=>x.replace(/\s+/g," ").trim().toLowerCase();return !!a.closest(".sidecard>b")||n(a.textContent)===n(head.textContent)}
const tipOff=()=>{const t=document.querySelector(".abtip");if(t&&!t.hidden){t.hidden=true;delete t.dataset.hov}};
document.addEventListener("pointerout",e=>{if(!e.relatedTarget)tipOff()},true);
addEventListener("scroll",tipOff,{capture:true,passive:true});addEventListener("blur",tipOff);
addEventListener("keydown",e=>{if(e.key==="Escape")tipOff()},true);
document.addEventListener("pointerdown",e=>{if(!(e.target.closest&&e.target.closest("abbr.ab")))tipOff()},true);

/* ---------- task 413: pins. ☆ in the header keeps what the panel shows; each one is a line under the cards of Must know (task 757: one place for
   everything important, before that a strip under the tabs), with its own ★ to take it away. A picture or
   an explanation under a question has ⧉ (open it in the panel) and ☆; its pin keeps only the question's id and the block, so it is drawn again
   from the question each time (later fixes show). Saved on this device (localStorage "ribo-pins"): each pin and unpin keeps its time, so a
   sync can join two devices later (an unpin wins over an older pin). "OPCFs in four groups" is pinned for everyone once; unpinned, it stays
   unpinned. A pin whose target is gone shows "moved" and can be unpinned. */
const PK="ribo-pins",STARTER={t:"opcf",arg:null,title:"OPCFs in four groups",short:"OPCFs 4 groups"};
const pid=(t,arg)=>t+"|"+hkey(arg);
function pinsGet(){let d=null;try{d=JSON.parse(localStorage.getItem(PK)||"null")}catch(e){}
  if(!d||!Array.isArray(d.items))d={v:1,items:[],gone:{},seeded:false};if(!d.gone||typeof d.gone!=="object")d.gone={};
  if(!d.seeded){d.seeded=true;const id=pid(STARTER.t,STARTER.arg);if(!d.gone[id]&&!d.items.some(x=>x.id===id))d.items.unshift({id,...STARTER,at:Date.now()});pinsPut(d)}
  return d}
function pinsPut(d){try{localStorage.setItem(PK,JSON.stringify(d))}catch(e){}}
const shortOf=t=>{t=String(t||"").replace(/\s+/g," ").trim();return t.length<=20?t:t.slice(0,19).trim()+"…"};
const qOf=id=>{try{const all=(typeof Q!=="undefined"?Q:[]).concat(typeof MQ!=="undefined"?MQ:[]);return all.find(q=>qid(q.q)===id)||null}catch(e){return null}};
function alive(x){if(x.t==="pic")return !!(x.arg&&qOf(x.arg.q));if(x.t==="term")return !!(x.arg&&(lookup(x.arg[0])||glossLine(x.arg[0])||deckCards(x.arg[0]).length||party(x.arg[0])));return true}   // a renamed term is "moved", even with its old meaning saved
const isPinned=id=>pinsGet().items.some(x=>x.id===id);
function pinAdd(t,arg,title,short){const d=pinsGet(),id=pid(t,arg);if(d.items.some(x=>x.id===id))return;delete d.gone[id];
  d.items.push({id,t,arg:arg===undefined?null:arg,title:String(title||"").trim()||"Pinned",short:short||shortOf(title),at:Date.now()});pinsPut(d);pinsDraw()}
function pinDel(id){const d=pinsGet();d.items=d.items.filter(x=>x.id!==id);d.gone[id]=Date.now();pinsPut(d);pinsDraw()}
const pinsEl=document.createElement("div");pinsEl.className="sidepins";pinsEl.setAttribute("role","group");pinsEl.setAttribute("aria-label","Kept with ☆");
const pinB=side.querySelector(".sidepin");
function mustView(){if(window.MUST)MUST.view(head,body,pinsEl);else{head.textContent="Must know";body.innerHTML="";body.appendChild(pinsEl)}pinsDraw()}
function pinsDraw(){const d=pinsGet();
  pinsEl.innerHTML=d.items.map(x=>{const ok=alive(x),what=ok&&x.t==="term"&&x.arg&&x.arg[1]?`<small>${esc(x.arg[1])}</small>`:"";return `<div class="pintab${ok?"":" pingone"}"><button type="button" class="pinopen" data-pin="${esc(x.id)}">${ok?esc(x.title)+what:"Moved: "+esc(x.title)}</button>`+
    `<button type="button" class="pinx" data-unpin="${esc(x.id)}" aria-label="Take away ${esc(x.title)}" title="Take away">★</button></div>`}).join("");
  pinUpd();document.querySelectorAll(".picpin[data-pid]").forEach(b=>{const on=d.items.some(x=>x.id===b.dataset.pid);b.setAttribute("aria-pressed",String(on));b.setAttribute("aria-label",on?"Take away from Must know":"Keep in Must know");b.title=on?"Take away from Must know":"Keep in Must know"})}
const pinnable=()=>!noTerm&&at>=0&&hist[at]&&hist[at].t!=="must"?hist[at]:null;   // Must know itself is not kept in itself
function pinUpd(){const e=pinnable();pinB.disabled=!e;const on=!!e&&isPinned(pid(e.t,e.arg));pinB.setAttribute("aria-pressed",String(on));pinB.textContent=on?"★":"☆";
  pinB.setAttribute("aria-label",on?"Take this away from Must know":"Keep this in Must know");pinB.title=on?"Take away from Must know":"Keep in Must know"}
pinB.addEventListener("click",()=>{const e=pinnable();if(!e)return;const id=pid(e.t,e.arg);if(isPinned(id))pinDel(id);else pinAdd(e.t,e.arg,e.t==="opcf"&&!e.arg?STARTER.title:head.textContent,e.t==="opcf"&&!e.arg?STARTER.short:null)});
function movedView(x){head.textContent="Moved";body.innerHTML=`<p>This item has moved or was renamed: <b>${esc(x.title)}</b>.</p><button type="button" class="sideback" data-unpin="${esc(x.id)}">Take it away</button>`}
function openPin(id){const x=pinsGet().items.find(y=>y.id===id);if(!x)return;if(!alive(x)){movedView(x);return}show(x.t,x.t==="term"?x.arg:x.arg===null?undefined:x.arg);pinUpd()}
side.addEventListener("click",e=>{const u=e.target.closest("[data-unpin]");if(u){e.stopImmediatePropagation();pinDel(u.dataset.unpin);if(head.textContent==="Moved")show("must");return}
  const o=e.target.closest("[data-pin]");if(o){e.stopImmediatePropagation();openPin(o.dataset.pin);headH();return}},true);
// a picture or the explanation under a question, drawn again from the question: {q: id, b: "pic" | "why"}
const titleCase=t=>String(t||"").replace(/\s+/g," ").trim().split(" ").map((w,k)=>/^[A-Z]{2,}[,.:]?$/.test(w)&&!/^(OPCF|SABS|DCPD|RIBO|FSRA|OAP|CGL|ACV|HST|MIG|IRB|RIB)/.test(w)?(k?w.toLowerCase():w[0]+w.slice(1).toLowerCase()):w).join(" ");
function picTitle(q,b,el){if(b==="why")return "Why not the others: "+shortOf(q.q).replace(/…$/,"")+"…";
  const t=el&&el.querySelector(".spt");return t?titleCase(t.textContent):"Picture: "+String(q.q).slice(0,40)+"…"}
function picView(a){const q=a&&qOf(a.q);if(!q){head.textContent="Moved";body.innerHTML="<p>That question is no longer on the site.</p>";return}
  if(a.b==="why"){head.textContent="Why not the others";const w=typeof whyNot==="function"?whyNot(q):null,ex=document.createElement("div");ex.className="explain";
    ex.innerHTML=`<p class="sidenote">${esc(q.q)}</p><b class="ok"></b> <span></span>`;ex.querySelector("b").textContent="Answer: "+q.o[q.a]+".";
    if(w&&typeof whyNotList==="function"){ex.querySelector("span").textContent=w.main;ex.appendChild(whyNotList(w,q,-1,()=>""))}else ex.querySelector("span").textContent=q.e;
    body.innerHTML="";body.appendChild(ex);return}
  const f=window.PICS&&PICS.figure?PICS.figure(q,null):null;if(!f){head.textContent="Picture";body.innerHTML="<p>This picture isn't available.</p>";return}
  head.textContent=picTitle(q,"pic",f);body.innerHTML="";body.appendChild(f)}
/* task 532: a tapped ☆ says what it did, under the star, for 6 seconds: "Kept in Must know. Show" (the second part opens it there) */
let sayT=0;function sayOff(){clearTimeout(sayT);document.querySelectorAll(".pinsay").forEach(x=>x.remove())}
function say(box,go){const l=document.createElement("div");l.className="pinsay";l.setAttribute("role","status");l.setAttribute("data-noread","");box.appendChild(l);l.innerHTML='Kept in Must know. <button type="button">Show</button>';
  l.querySelector("button").onclick=e=>{e.stopPropagation();sayOff();go()};const off=()=>{if(l.contains(document.activeElement))sayT=setTimeout(off,2000);else l.remove()};sayT=setTimeout(off,6000)}
// ⧉ and ☆ for a picture or an explanation under a question (pics.js calls this)
function tools(el,q,b){if(!el||!q||el.querySelector(":scope > .pictools, :scope .sphd > .pictools"))return;const arg={q:qid(q.q),b},id=pid("pic",arg);
  const box=document.createElement("div");box.className="pictools";   // a div: the explanation's own text is its first spanbox.setAttribute("data-noread","");
  box.innerHTML=`<button type="button" class="picopen" aria-label="Open in the side panel" title="Open in the side panel"></button><button type="button" class="picpin" data-pid="${esc(id)}" aria-pressed="false" aria-label="Keep in Must know" title="Keep in Must know"></button>`;
  box.querySelector(".picopen").onclick=e=>{e.stopPropagation();open("pic",arg,e.currentTarget)};
  const star=box.querySelector(".picpin");star.onclick=e=>{e.stopPropagation();sayOff();if(isPinned(id))pinDel(id);else{pinAdd("pic",arg,picTitle(q,b,el));say(box,()=>{open("must",undefined,star);pinsEl.scrollIntoView({block:"nearest"})})}};
  const hd=el.querySelector(".sphd");if(hd){const ag=hd.querySelector('[data-sp="again"]');hd.insertBefore(box,ag||null)}else if(b==="why")el.prepend(box);else{box.classList.add("alone");el.appendChild(box)}   // a picture with no header: under it, so its own first step stays first
  pinsDraw()}
if(document.readyState==="complete")pinsDraw();else addEventListener("load",()=>pinsDraw());   // the questions and the glossary load after this file

{let on=examOn();new MutationObserver(()=>{const now=examOn();if(now===on)return;on=now;if(now){close();if(window.RECIPES&&RECIPES.isOpen())RECIPES.close()}}).observe(document.body,{attributes:true,attributeFilter:["class","data-tab"]})}   // a mock starts, resumes or comes back on the screen: help left open is shut

window.SIDE={lookup,selView,must:from=>open("must",undefined,from),open,close,tools,pins:()=>pinsGet().items.map(x=>({id:x.id,t:x.t,short:x.short,title:x.title,moved:!alive(x)})),pin:(t,arg,title)=>pinAdd(t,arg,title),unpin:id=>pinDel(id),back:()=>navGo(-1),forward:()=>navGo(1),canBack:()=>at>0,canForward:()=>at>=0&&at<hist.length-1,history:()=>hist.map((e,j)=>({t:e.t,arg:e.k,cur:j===at})),term:(w,f,from,word)=>open("term",[w,f],from,word),big:(node,from)=>{bigNode=node;open("big",node,from)},opcf:from=>open("opcf",null,from),source:(ref,from)=>open("src",ref,from),fit:()=>setW(myW()),docs:(key,from)=>open("docs",key,from),el:side};
})();
