/* A small calculator for math questions in Practice and the mocks (task 160).
   Math question: 3+ options that start with a dollar amount or a percent, and a dollar amount or percent in the question.
   Computer (mouse, and room beside the question): it opens by itself on an unanswered math question and closes when it is answered.
   No room left of the question, from 1100 px on: it stands in the free column on the right, under an open panel (task 839).
   Phones and narrow windows: it never opens by itself; the small "Calculator" button on a math question opens it.
   Its result is display only: it never picks, fills or marks an answer. It is fixed in place, so nothing on the page moves.
   Brackets ( ) work too (task 242): the inner sum first. It is our own calculator, not a copy of the exam's.
   No % key (task 458): the exam calculator has none, so a percent is pressed × 75 ÷ 100 here too, and % on a keyboard does nothing.
   Notes (task 460): in a mock only, a "Notes" button in its head opens a notes field to the RIGHT of the keys, to write each result down. Folded, it takes
   no room, and every mock starts folded. Where they don't fit left of the question, the calculator stands right of it while they are open; docked on a phone the keys regroup. The text is kept in that mock's
   own run (mock.notes), on this device only: a fold, another question or a reload keeps it; finishing, leaving or starting another mock clears it. It is in
   no link, no result and is never read aloud. Practice and "Your turn" have no notes.
   "Recipes" in its head opens the math recipes beside it (task 245, recipes.js), which can press a row of keys here one by one.
   Keys: + - * / = ( ) . and the number pad work while it is open; after a click on it, digits, Enter, Backspace, Delete, C and Esc do too.
   The expression line has a caret (task 321): a click or tap between two signs puts it there, ← → Home End move it, and keys, ⌫ and Delete work at it. */
(()=>{
const AMT=/\$\s?\d[\d,]*(?:\.\d+)?|\b\d+(?:\.\d+)?\s?%/g;
const numOpt=o=>/^\s*(?:\$\s?\d[\d,]*(?:\.\d+)?|\d+(?:\.\d+)?\s?%)/.test(o);
const needsMath=(stem,opts)=>opts.filter(numOpt).length>=3&&(stem.match(AMT)||[]).length>=1;
/* task 242: the button also shows when the amounts are inside the options, as in "DCPD $6,000 and Collision $3,500" (2+ amounts in the question).
   needsMath itself stays as it was: the step pictures are counted with it. */
const hasAmt=o=>/\$\s?\d[\d,]*(?:\.\d+)?|\b\d+(?:\.\d+)?\s?%/.test(o);
const wantsCalc=(stem,opts)=>needsMath(stem,opts)||(opts.filter(hasAmt).length>=3&&(stem.match(AMT)||[]).length>=2);
/* task 458: the first "80% × $400,000" of the explanation, as it is pressed: "400,000 × 80 ÷ 100 = 320,000"; "" when the question has no Calculator
   button, no such sum before "Why not the others", or the % is 0 or 100 (nothing to press) */
const keysOf=q=>{if(!q||!q.o||!wantsCalc(q.q,q.o))return "";const main=String(q.e||"").split("Why not the others:")[0],num=s=>+s.replace(/,/g,"");
  for(const m of main.matchAll(/(\d+(?:\.\d+)?)% ?[×x] ?\$?(\d[\d,]*(?:\.\d+)?)|\$?(\d[\d,]*(?:\.\d+)?) ?[×x] ?(\d+(?:\.\d+)?)%/g)){const p=+(m[1]||m[4]),a=num(m[2]||m[3]);
    if(!(p>0&&p<100))continue;const r=+(a*p/100).toFixed(2),f=n=>n.toLocaleString("en-US",{maximumFractionDigits:2});return `${f(a)} × ${p} ÷ 100 = ${f(r)}`}
  return ""};
const fine=matchMedia("(hover:hover) and (pointer:fine)"),CW=196,NW=372,GAP=16;

const css=document.createElement("style");css.textContent=`
.calc{position:fixed;z-index:60;width:${CW}px;box-sizing:border-box;background:var(--card,#fff);color:var(--ink);border:1px solid var(--line);border-radius:12px;box-shadow:0 8px 28px rgba(0,0,0,.16);padding:8px 10px 10px}
.calc[hidden]{display:none}
.calc .chead{touch-action:none;cursor:grab;display:flex;justify-content:space-between;align-items:center;gap:4px;font:600 12px var(--mono);text-transform:uppercase;letter-spacing:.06em;color:var(--muted)}
.calc .chead>span{flex:0 1 auto;min-width:0;overflow:hidden;white-space:nowrap;letter-spacing:.03em}
.calc:not(.dock) .chead:has(.crec:not([hidden]))>span{display:none}
.calc .crec{flex:none;margin-left:auto;min-height:36px;padding:0 8px;border:1px solid var(--line);border-radius:999px;background:var(--paper);color:var(--accent);font:600 13px var(--body);text-transform:none;letter-spacing:0;cursor:pointer}
.calc .crec:hover{border-color:var(--accent)}
.calc .cdrag{flex:none;min-width:36px;min-height:36px;margin:0 2px 0 -8px;padding:0;border:0;border-radius:8px;background:none;color:var(--muted);font:700 20px/1 var(--body);cursor:grab;touch-action:none}
.calc .cdrag:hover,.calc .cdrag:focus-visible{color:var(--accent);background:var(--paper)} .calc .cdrag:focus-visible{outline:2px solid var(--accent)}
.calc.drag,.calc.drag .chead,.calc.drag .cdrag{cursor:grabbing;-webkit-user-select:none;user-select:none} .calc.drag{box-shadow:0 12px 36px rgba(0,0,0,.24)}
.calc .cx{flex:none;min-width:32px;min-height:36px;border:0;background:none;color:var(--muted);font:600 18px/1 var(--body);padding:0;margin-right:-4px;cursor:pointer;border-radius:6px}
.calc .cexpr{font:13px var(--mono);color:var(--muted);min-height:18px;text-align:right;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;white-space:pre;margin-top:4px;cursor:text;-webkit-user-select:none;user-select:none;padding:1px 2px}
.calc .cexpr::-webkit-scrollbar{display:none}
.calc .ccar{display:inline-block;width:2px;height:1.2em;margin:0 -1px;vertical-align:-.25em;background:var(--accent);border-radius:1px;animation:ccar 1.05s steps(1) infinite}
@keyframes ccar{50%{opacity:0}} @media (prefers-reduced-motion:reduce){.calc .ccar{animation:none}}
@media (pointer:coarse){.calc .cexpr{font-size:15px;min-height:22px}}   /* a finger can hit the gap between two signs */
.calc .cres{display:block;font:600 21px var(--mono);text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:28px;margin-bottom:8px;-webkit-user-select:none;user-select:none}
.calc .cres.live{color:var(--muted);font-weight:500}
.calc .ckeys{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}
.calc .ckeys button{min-height:36px;font:600 16px var(--mono);border:1px solid var(--line);border-radius:8px;background:var(--paper);color:var(--ink);cursor:pointer;padding:0}
.calc .ckeys button:hover{border-color:var(--accent)}
.calc .ckeys .op{color:var(--accent)}
.calc .ckeys .eq{background:var(--accent);border-color:var(--accent);color:var(--paper)}
.calc .chint{margin:7px 0 0;font-size:12px;line-height:1.3;color:var(--muted)}
body.calcfoot .calc .chint{display:none}   /* under a panel: the panel gets that line */
.calc .cnote{display:none} .calc.noting .cbody{display:flex;gap:8px;margin-top:6px} .calc.noting .cleft{flex:0 0 174px;min-width:0} .calc.noting .cnote{display:block;flex:1 1 0;min-width:0} .calc.noting{width:${NW}px}
.calc .cnote textarea{display:block;width:100%;height:100%;min-height:120px;box-sizing:border-box;resize:none;margin:0;padding:6px 8px;border:1px solid var(--line);border-radius:8px;background:var(--paper);color:var(--ink);font:16px/1.35 var(--body)}
.calc .cnote textarea:focus{outline:2px solid var(--accent);outline-offset:-1px}
.calc .cnb{display:none} .calc.hasnote .cnb{display:block;margin-left:0} .calc.hasnote .crec[hidden]+.cnb{margin-left:auto} .calc .cnb[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:var(--paper)}
.calc.hasnote:not(.noting) .cdrag{min-width:28px} .calc.hasnote:not(.noting) .crec{padding:0 6px;font-size:12px} .calc.hasnote.dock:not(.noting) .chead>span{display:none}   /* four things in one 196px head */
.calc .cmk{display:none}
.calc.dock{left:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px))}
body.calcdock{padding-bottom:var(--calcdock,372px)}
/* task 275: on a phone the docked calculator is one short band across the bottom (3 rows of 7 keys), so the answers stay readable above it */
/* the keys as on a phone calculator: the 7 8 9 / 4 5 6 / 1 2 3 block on the left, then 0 . =, then the operators, brackets, C and ⌫ (two rows tall) */
@media (max-width:600px){.calc.dock{left:8px;right:8px;width:auto;padding:6px 8px 8px}.calc.dock .ckeys{grid-template-columns:repeat(7,1fr);gap:4px}.calc.dock .ckeys button{min-height:40px}
  .calc.dock .ckeys [data-k="7"]{grid-area:1/1}.calc.dock .ckeys [data-k="8"]{grid-area:1/2}.calc.dock .ckeys [data-k="9"]{grid-area:1/3}.calc.dock .ckeys [data-k="4"]{grid-area:2/1}.calc.dock .ckeys [data-k="5"]{grid-area:2/2}.calc.dock .ckeys [data-k="6"]{grid-area:2/3}.calc.dock .ckeys [data-k="1"]{grid-area:3/1}.calc.dock .ckeys [data-k="2"]{grid-area:3/2}.calc.dock .ckeys [data-k="3"]{grid-area:3/3}.calc.dock .ckeys [data-k="0"]{grid-area:1/4}.calc.dock .ckeys [data-k="."]{grid-area:2/4}.calc.dock .ckeys [data-k="="]{grid-area:3/4}.calc.dock .ckeys [data-k="÷"]{grid-area:1/5}.calc.dock .ckeys [data-k="×"]{grid-area:1/6}.calc.dock .ckeys [data-k="C"]{grid-area:1/7}.calc.dock .ckeys [data-k="−"]{grid-area:2/5}.calc.dock .ckeys [data-k="+"]{grid-area:2/6}.calc.dock .ckeys [data-k="⌫"]{grid-area:2/7/4/8}.calc.dock .ckeys [data-k="("]{grid-area:3/5}.calc.dock .ckeys [data-k=")"]{grid-area:3/6}
  /* notes open on a phone (task 460): the keys regroup into 4 rows of 5 on the left, still 40px, and the notes take the right side */
  .calc.dock.noting .cleft{flex-basis:216px} .calc.dock.noting .ckeys{grid-template-columns:repeat(5,1fr)}.calc.dock.noting .ckeys [data-k="7"]{grid-area:1/1}.calc.dock.noting .ckeys [data-k="8"]{grid-area:1/2}.calc.dock.noting .ckeys [data-k="9"]{grid-area:1/3}.calc.dock.noting .ckeys [data-k="÷"]{grid-area:1/4}.calc.dock.noting .ckeys [data-k="C"]{grid-area:1/5}.calc.dock.noting .ckeys [data-k="4"]{grid-area:2/1}.calc.dock.noting .ckeys [data-k="5"]{grid-area:2/2}.calc.dock.noting .ckeys [data-k="6"]{grid-area:2/3}.calc.dock.noting .ckeys [data-k="×"]{grid-area:2/4}.calc.dock.noting .ckeys [data-k="⌫"]{grid-area:2/5}.calc.dock.noting .ckeys [data-k="1"]{grid-area:3/1}.calc.dock.noting .ckeys [data-k="2"]{grid-area:3/2}.calc.dock.noting .ckeys [data-k="3"]{grid-area:3/3}.calc.dock.noting .ckeys [data-k="−"]{grid-area:3/4}.calc.dock.noting .ckeys [data-k="("]{grid-area:3/5}.calc.dock.noting .ckeys [data-k="0"]{grid-area:4/1}.calc.dock.noting .ckeys [data-k="."]{grid-area:4/2}.calc.dock.noting .ckeys [data-k="="]{grid-area:4/3}.calc.dock.noting .ckeys [data-k="+"]{grid-area:4/4}.calc.dock.noting .ckeys [data-k=")"]{grid-area:4/5}
  .calc.dock.noting{width:auto} .calc.dock .cres{margin-bottom:6px}
  .calc.dock .cmk{display:block;margin-left:0}   /* task 757: the tab bar and its Must know button scroll away, so it stands here */
  body.calcdock .mkbtn{display:none}
  body.calcdock nav.tabs{position:static}}   /* while it is docked the tab bar scrolls away with the page: question, answers and calculator fit on one screen */
.calcbtn{border:1px solid var(--line);background:var(--paper);color:var(--accent);font:600 12px/13px var(--mono);text-transform:uppercase;letter-spacing:.06em;border-radius:999px;padding:0 9px;cursor:pointer;margin:-1px 0 -1px auto;position:relative}   /* no taller than the tags: the row must not grow */
.calcbtn:not(.xcalc)::after{content:"";position:absolute;inset:-22px -6px -8px}   /* task 532: the finger's target is 44 px tall, over the empty space around it */
@keyframes edgeup{from{transform:translateY(100%)}}@keyframes edgedown{from{transform:translateY(-100%)}}   /* what comes from the screen's own edge: the docked keys here, the word card in side.js */
@media (prefers-reduced-motion:no-preference){.calc.dock{animation:edgeup .2s ease-out}}
.calcbtn[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:var(--paper)}
.xquiz h4.xcalch{display:flex;align-items:center;gap:10px} .calcbtn.xcalc{margin:0 0 0 auto;min-height:44px;padding:0 14px;font-size:13px}
@media print{.calc,.calcbtn{display:none}}`;
document.head.appendChild(css);

const box=document.createElement("section");box.className="calc";box.hidden=true;box.setAttribute("aria-label","Calculator");box.setAttribute("data-noabbr","");
const K=[["(","op"],[")","op"],["C","clear"],["⌫","back"],["7"],["8"],["9"],["÷","op"],["4"],["5"],["6"],["×","op"],["1"],["2"],["3"],["−","op"],["0"],["."],["=","eq"],["+","op"]];   // five full rows of four
box.innerHTML=`<div class="chead"><button type="button" class="cdrag" aria-label="Move the calculator (arrow keys; double-click puts it back)" title="Drag to move. Double-click: back to its place.">⠿</button><span>Calculator</span><button type="button" class="crec" hidden>Recipes</button><button type="button" class="crec cnb" aria-pressed="false">Notes</button><button type="button" class="crec cmk" aria-label="Must know: open the side panel">Must know</button><button type="button" class="cx" aria-label="Close the calculator">×</button></div>
<div class="cbody"><div class="cleft"><div class="cexpr" aria-hidden="true"><span></span></div><output class="cres" aria-live="polite">0</output>
<div class="ckeys">${K.map(([t,c])=>`<button type="button" data-k="${t}"${c?` class="${c==="clear"||c==="back"?"op":c}"`:""}>${t}</button>`).join("")}</div></div>
<div class="cnote"><textarea maxlength="2000" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Notes for this mock" placeholder="Write each result down"></textarea></div></div>
${fine.matches?'<p class="chint">Click it, then type. Esc closes.</p>':""}`;
document.body.appendChild(box);
/* ---- notes for the mock that is running (task 460) ---- */
const noteEl=box.querySelector(".cnote textarea"),noteB=box.querySelector(".cnb");let noteOf=null;
const curMock=()=>{try{return typeof mock!=="undefined"&&mock&&!mock.done?mock:null}catch(e){return null}};
// the field shows only for a question of the running mock, and always holds that mock's own text
function noteSync(){const c=card(),m=!owner&&c&&c.closest("#mockUI")?curMock():null;box.classList.toggle("hasnote",!!m);if(m!==noteOf){noteOf=m;noteEl.value=m&&typeof m.notes==="string"?m.notes:"";noting(false)}}   // another mock: folded, with its own text
function noting(on){box.classList.toggle("noting",on);noteB.setAttribute("aria-pressed",String(on));noteB.title=on?"Fold the notes":"Notes for this mock"}
noteEl.addEventListener("input",()=>{const m=curMock();if(!m||m!==noteOf)return;m.notes=noteEl.value;try{saveMock()}catch(e){}});
noteB.onclick=()=>{const on=!box.classList.contains("noting");noting(on);auto=false;if(on){place();fit();noteEl.focus({preventScroll:true})}else{noteEl.blur();place()}};

const exprEl=box.querySelector(".cexpr span"),resEl=box.querySelector(".cres");

/* ---- the arithmetic: numbers, + − × ÷ with the usual order; anything else, a % too, is not a sum ---- */
let ex="",done=false,cp=0,prev="";   // ex: what was typed, with the signs + − × ÷; done: "=" was pressed; cp: the caret, how many of ex's signs are before it; prev: the sum before "="
const OPS="+−×÷";
/* brackets first, the innermost pair: its value takes its place; a bracket left open is closed at the end */
function calc(s){if(/[^\d.+−×÷()]/.test(s))return NaN;const open=(s.match(/\(/g)||[]).length-(s.match(/\)/g)||[]).length;if(open>0)s+=")".repeat(open);
  for(let g=0;s.includes("(");g++){if(g>40||!/\([^()]*\)/.test(s))return NaN;let nan=false;
    s=s.replace(/\(([^()]*)\)/,(m,a)=>{const r=flat(a);if(r===null)return "";if(Number.isNaN(r)){nan=true;return ""}return r.toLocaleString("en-US",{useGrouping:false,maximumFractionDigits:9}).replace("-","−")});
    if(nan)return NaN}
  return flat(s)}
function flat(s){const t=s.match(/\d*\.?\d+|\d+\.|[+−×÷]/g)||[];if(!t.length)return null;
  if(OPS.includes(t[t.length-1]))t.pop();
  let terms=[],cur=null,op=null,sign=1;
  for(const x of t){if(OPS.includes(x)){if(x==="−"&&(cur===null||op)){sign=-sign;continue}   /* a minus right after × or ÷ belongs to the number (a bracket's negative value) */
      if(x==="+"||x==="−"){terms.push(cur);cur=null;sign=x==="−"?-1:1;op=null}else op=x;continue}
    const n=sign*parseFloat(x);sign=1;
    if(cur===null)cur=n;else if(op==="×")cur*=n;else if(op==="÷"){if(n===0)return NaN;cur/=n}else cur=n;op=null}
  if(cur!==null)terms.push(cur);const r=terms.reduce((a,b)=>a+(b||0),0);return Number.isFinite(r)?+r.toPrecision(12):NaN}
const show=n=>n===null?"0":Number.isNaN(n)?"Can't divide by 0":n.toLocaleString("en-CA",{maximumFractionDigits:6});
// the line as shown: one piece per sign typed (so a click knows where it is), commas in whole numbers, a space either side of + − × ÷, and the caret
function paint(){if(cp>ex.length)cp=ex.length;let h="";const car='<i class="ccar"></i>';
  for(const m of ex.matchAll(/\d+|[^\d]/g)){const t=m[0],at=m.index,frac=ex[at-1]===".";
    for(let j=0;j<t.length;j++){const i=at+j,c=t[j],d=/\d/.test(c);if(!done&&i===cp)h+=car;
      h+=`<span data-i="${i}">${d&&!frac&&j>0&&(t.length-j)%3===0?",":""}${OPS.includes(c)?` ${c} `:c}</span>`}}
  if(!done&&cp>=ex.length)h+=car;exprEl.innerHTML=h;
  const w=exprEl.parentElement,k=exprEl.querySelector(".ccar");
  if(k&&w.clientWidth){const a=w.getBoundingClientRect(),b=k.getBoundingClientRect();if(b.left<a.left+6)w.scrollLeft-=a.left+6-b.left;else if(b.right>a.right-6)w.scrollLeft+=b.right-(a.right-6)}else w.scrollLeft=w.scrollWidth;
  const r=calc(ex);resEl.textContent=show(r);resEl.classList.toggle("live",!done&&/[+−×÷]/.test(ex))}
// after "=" the line still shows the sum: editing it brings that sum back
function reopen(){if(done&&prev){ex=prev;done=false;cp=ex.length;return true}return !done}
// every key works at the caret: L is what is before it, R what is after
function press(k){if(done)cp=ex.length;if(cp>ex.length)cp=ex.length;let L=ex.slice(0,cp),R=ex.slice(cp);
  if(k==="C"){ex="";done=false;cp=0;paint();return}
  if(k==="="){const r=calc(ex);if(r===null||Number.isNaN(r)){paint();return}prev=ex;done=true;paint();ex=(Math.abs(r)<1e-9?"0":String(+r.toFixed(9))).replace("-","−");cp=ex.length;return}
  if(k==="⌫"){if(done)done=false;L=L.slice(0,-1)}
  else if(k==="Del"){if(done)return;R=R.slice(1)}
  else if(k==="("){if(done){L=R="";done=false}if(/[\d.)]$/.test(L))L+="×";if(ex.length<40)L+="("}
  else if(k===")"){const o=(L.match(/\(/g)||[]).length-(L.match(/\)/g)||[]).length;if(o>0&&/[\d.)]$/.test(L)){done=false;L+=")"}}
  else if(OPS.includes(k)){done=false;if(L.endsWith("(")&&k!=="−"){paint();return}if(!L&&k!=="−")L="0";if(OPS.includes(L.slice(-1)))L=L.slice(0,-1);else if(OPS.includes(R[0]))R=R.slice(1);L+=k}
  else if(!/^[\d.]$/.test(k))return;   // a key this calculator doesn't have, such as %
  else{if(done){L=R="";done=false}const lt=(L.match(/[\d.]*$/)||[""])[0],num=lt+(R.match(/^[\d.]*/)||[""])[0];if(/\)$/.test(L))L+="×";
    if(k==="."&&num.includes("."))return;if(k==="."&&!lt)L+="0";if(ex.length<40)L+=k}
  ex=L+R;cp=L.length;paint()}
// a click or tap on the line puts the caret on the near side of the sign it hits
function caretAt(x){if(!reopen())return;const ps=[...exprEl.querySelectorAll("[data-i]")];let at=ex.length;
  for(const sp of ps){const r=sp.getBoundingClientRect();if(x<r.right){at=+sp.dataset.i+(x>=r.left+r.width/2?1:0);break}}
  cp=at;paint()}
box.querySelector(".cexpr").addEventListener("click",e=>caretAt(e.clientX));
function moveCaret(k){reopen();cp=k==="Home"?0:k==="End"?ex.length:Math.max(0,Math.min(ex.length,cp+(k==="ArrowLeft"?-1:1)));paint()}
box.querySelector(".ckeys").addEventListener("click",e=>{const b=e.target.closest("button[data-k]");if(b)press(b.dataset.k)});

/* ---- open, close, place ---- */
let isOpen=false,auto=false,cur=null,wasAns=false,lastIn=false;
let owner=null;   // task 242: the "Your turn" box whose button opened the calculator; null = the question card of Practice or a mock
/* a box inside a folded <details> keeps its layout boxes in some browsers, so the fold is asked directly */
function shown(z){if(!z.isConnected||!z.getClientRects().length)return false;for(let d=z.closest("details");d;d=d.parentElement&&d.parentElement.closest("details"))if(!d.open)return false;return true}
const left=c=>c.getBoundingClientRect().left+(c.matches(".wrap")?parseFloat(getComputedStyle(c).paddingLeft):0);   // the page's own edge is its text's
function room(c,W){W=W||CW;const x=Math.floor(left(c)-GAP-W);return x>=8?x:null}
/* task 839: no opening or closing moves the question. On a computer (1100 px and more) the calculator stands left of it where it fits, else in the right column the
   page always keeps free (RCOL in index.html): at its top, or under the open panel, which then ends above it (body.calcfoot) */
const beside=()=>document.body.classList.contains("sideopen")||document.body.classList.contains("mrpush");
function foot(on){if(document.body.classList.contains("calcfoot")!==on)document.body.classList.toggle("calcfoot",on);if(on)document.body.style.setProperty("--calcfoot",(box.offsetHeight+24)+"px")}
/* task 268: moved by its head (drag, or arrow keys on the handle), it keeps that spot for this visit: place() puts it back there, kept on screen.
   Beside the question it moves anywhere; docked (a phone, or no room) it moves only up and down. A double-click on the handle forgets the spot. */
const PK="ribo-calc-pos";let pos=(()=>{try{return JSON.parse(sessionStorage.getItem(PK))||{}}catch(e){return {}}})();
const keep=()=>{try{sessionStorage.setItem(PK,JSON.stringify(pos))}catch(e){}};
const clampX=x=>Math.round(Math.max(8,Math.min(innerWidth-box.offsetWidth-8,x))),clampY=y=>Math.round(Math.max(8,Math.min(innerHeight-box.offsetHeight-8,y)));
function place(){let c=owner||card();if(!c)return;noteSync();
  if(c.closest(".mrpanel"))c=document.querySelector(".wrap")||c;   // opened from a recipe in the Recipes panel: it stands left of the page, or docks; never over the page
  const wide=RCOL.wide(),panel=beside(),PW=document.body.classList.contains("sideopen")?RCOL.w():RCOL.room(),x=room(c,box.classList.contains("noting")?NW:CW);box.style.width="";
  if(wide||x!==null){box.classList.remove("dock");dockPad(false);box.style.bottom="";
    if(pos.free&&!(wide&&panel&&pos.free[0]+box.offsetWidth>innerWidth-PW)){foot(false);box.style.left=clampX(pos.free[0])+"px";box.style.top=clampY(pos.free[1])+"px";return}   // its own spot, unless a panel stands there now
    const top=m=>Math.max(8,Math.min(150,innerHeight-box.offsetHeight-m))+"px";
    if(x!==null){foot(false);box.style.left=x+"px";box.style.top=top(12);return}
    if(auto&&panel){close();return}   // its place is taken: a calculator nobody asked for goes away
    if(box.classList.contains("noting"))box.style.width=Math.min(NW,PW-16)+"px";   // the notes stay right of the keys
    if(panel){box.style.top="";box.style.bottom="12px";box.style.left=(document.documentElement.clientWidth-PW+12)+"px";foot(true);return}
    foot(false);box.style.left=(document.documentElement.clientWidth-PW)+"px";box.style.top=top(72);return}   // above Read to me
  foot(false);
  if(auto){close();return}   // no room left of the question any more: a calculator nobody asked for goes away
  box.classList.add("dock");box.style.left="";dockPad(true);document.body.style.setProperty("--calcdock",(box.offsetHeight+24)+"px");
  if(pos.dock!=null){box.style.top=clampY(pos.dock)+"px";box.style.bottom="auto"}else{box.style.top="";box.style.bottom=""}}
function moveTo(x,y){const dock=box.classList.contains("dock");
  if(dock){pos.dock=clampY(y);box.style.top=pos.dock+"px";box.style.bottom="auto"}
  else{box.style.bottom="";pos.free=[clampX(x),clampY(y)];box.style.left=pos.free[0]+"px";box.style.top=pos.free[1]+"px"}}
{const head=box.querySelector(".chead"),hd=box.querySelector(".cdrag");let drag=null;
  head.addEventListener("pointerdown",e=>{if(e.button>0||(e.target.closest("button")&&e.target!==hd))return;const r=box.getBoundingClientRect();
    drag={dx:e.clientX-r.left,dy:e.clientY-r.top,x:e.clientX,y:e.clientY,id:e.pointerId,moved:false};e.preventDefault()});
  head.addEventListener("pointermove",e=>{if(!drag||e.pointerId!==drag.id)return;
    if(!drag.moved){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4)return;drag.moved=true;box.classList.add("drag");try{head.setPointerCapture(e.pointerId)}catch(x){}}   // a click or double-click stays a click
    moveTo(e.clientX-drag.dx,e.clientY-drag.dy)});
  const end=e=>{if(!drag||e.pointerId!==drag.id)return;const moved=drag.moved;drag=null;box.classList.remove("drag");if(moved){keep();place()}};
  head.addEventListener("pointerup",end);head.addEventListener("pointercancel",end);
  hd.addEventListener("keydown",e=>{const d={ArrowLeft:[-16,0],ArrowRight:[16,0],ArrowUp:[0,-16],ArrowDown:[0,16]}[e.key];if(!d)return;e.preventDefault();e.stopPropagation();
    const r=box.getBoundingClientRect();moveTo(r.left+d[0],r.top+d[1]);keep();place()});
  hd.addEventListener("dblclick",()=>{pos={};keep();place()})}
/* touch body's class only on a real change: the observer below watches it, and a no-op write still counts as a change */
function dockPad(on){if(document.body.classList.contains("calcdock")!==on)document.body.classList.toggle("calcdock",on)}
const rec=box.querySelector(".crec");rec.onclick=()=>{if(window.RECIPES&&RECIPES.open)RECIPES.isOpen()?RECIPES.close():RECIPES.open()};
function open(byItself){rec.hidden=!(window.RECIPES&&RECIPES.open)||!!(window.examOn&&examOn());const was=isOpen;if(!isOpen){ex="";done=false;cp=0;paint()}isOpen=true;auto=byItself;box.hidden=false;place();sync();if(!was)fit()}
/* task 275: opened docked, the page moves up so the answers end above the calculator; the question's first line stays below the tab bar */
function fit(){if(!box.classList.contains("dock")||pos.dock!=null)return;const c=owner||card();if(!c)return;
  const nav=document.querySelector("nav.tabs"),nb=nav&&/sticky|fixed/.test(getComputedStyle(nav).position)?Math.max(0,nav.getBoundingClientRect().bottom):0,top=box.offsetTop;   // where it comes to rest: it is still sliding up
  const end=(c.querySelector(".opts")||c).getBoundingClientRect().bottom,start=(c.querySelector(".qtext")||c).getBoundingClientRect().top;
  if(end>top-8){const d=Math.min(end-top+8,start-nb-8);if(d>0)glide(d)}}
function close(){if(!isOpen){owner=null;return}isOpen=false;auto=false;lastIn=false;owner=null;box.hidden=true;box.classList.remove("dock");dockPad(false);foot(false);
  if(box.contains(document.activeElement))document.activeElement.blur();sync()}
/* every Calculator button: pressed only on the one whose question the calculator is open for */
function sync(){document.querySelectorAll(".calcbtn").forEach(b=>{const on=isOpen&&(b._turn||null)===owner;b.setAttribute("aria-pressed",String(on));b.title=on?"Hide the calculator":"Show a calculator"})}
/* "Your turn" under a step-by-step explainer (.xquiz, explainers.js): the same button beside its heading, when its question has amounts to work out.
   It opens the same calculator; there it never opens or closes by itself, only when the box leaves the screen (its lesson folds, another tab). */
function turns(){document.querySelectorAll(".xquiz:not([data-calc])").forEach(z=>{const t=z.querySelector(".xq"),os=[...z.querySelectorAll(".opts .opt")],h=z.querySelector("h4");
  if(!t||!t.textContent||!os.length||!h)return;z.dataset.calc="1";
  if(!wantsCalc(t.textContent,os.map(o=>(o.children[1]||o).textContent)))return;
  const b=document.createElement("button");b.type="button";b.className="calcbtn xcalc";b.textContent="Calculator";b._turn=z;b.setAttribute("data-noabbr","");
  b.onclick=e=>{e.stopPropagation();if(isOpen&&owner===z){close();return}owner=z;open(false);ex="";done=false;paint()};
  h.classList.add("xcalch");h.appendChild(b);sync()})}
box.querySelector(".cx").onclick=close;
box.querySelector(".cmk").onclick=e=>{if(window.SIDE)SIDE.must(e.currentTarget)};

/* ---- the question on screen: the mock's if one runs, else Practice's ---- */
function card(){for(const s of ["#mockUI .qcard","#quiz .qcard"]){const c=document.querySelector(s);if(c&&c.getClientRects().length)return c}return null}
function read(c){const t=c.querySelector(".qtext"),os=[...c.querySelectorAll(".opts .opt")];if(!t||!os.length)return null;
  const texts=os.map(o=>(o.children[1]||o).textContent);
  return {stem:t.textContent,math:wantsCalc(t.textContent,texts),answered:os.some(o=>o.disabled||o.classList.contains("sel"))}}
function check(){const c=card(),q=c&&read(c);
  const meta=q&&c.querySelector(".qmeta");
  if(q&&q.math&&meta&&!meta.querySelector(".calcbtn")){const b=document.createElement("button");b.type="button";b.className="calcbtn";b.textContent="Calculator";
    b.onclick=e=>{e.stopPropagation();if(isOpen&&!owner){close();return}owner=null;open(false)};meta.appendChild(b);sync()}
  if(owner){   // opened from a "Your turn" box: it stays until that box is off the screen
    if(shown(owner)){if(q){cur=q.stem;wasAns=q.answered}else cur=null;if(isOpen)place();return}
    close()}
  if(!q){cur=null;close();return}
  const fresh=q.stem!==cur||(wasAns&&!q.answered);cur=q.stem;
  if(fresh){wasAns=q.answered;if(q.math&&!q.answered&&fine.matches&&(room(c)!==null||RCOL.wide()&&!beside()))open(true);else close();if(isOpen){ex="";done=false;paint()}return}
  if(q.answered&&!wasAns)close();
  wasAns=q.answered;if(isOpen)place()}
let queued=false;const soon=()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;check()})};
const mo=new MutationObserver(soon);
["#quiz","#mockUI"].forEach(s=>{const el=document.querySelector(s);if(el)mo.observe(el,{childList:true,subtree:true,attributes:true,attributeFilter:["disabled","class","hidden"]})});
mo.observe(document.body,{attributes:true,attributeFilter:["class","data-tab"]});
addEventListener("hashchange",soon);addEventListener("resize",()=>{if(isOpen)place()});
document.addEventListener("toggle",soon,true);   // a lesson or explainer folds: its "Your turn" box may be gone
/* "Your turn" boxes are built when their explainer is: look for new ones a moment after the page changes */
let tq=0;new MutationObserver(()=>{if(tq)return;tq=setTimeout(()=>{tq=0;turns()},120)}).observe(document.body,{childList:true,subtree:true});

/* ---- keys: in capture, ahead of the answer keys (A-D, 1-4, Enter), which skip a key whose default is prevented ---- */
document.addEventListener("pointerdown",e=>{lastIn=box.contains(e.target)},true);
document.addEventListener("keydown",e=>{if(!isOpen||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
  const t=e.target;if(t===noteEl){if(e.key==="Escape"){e.preventDefault();e.stopPropagation();noteEl.blur()}return}   // what is typed in the notes stays there: no sum, no answer picked
  const inside=box.contains(t)||(lastIn&&(t===document.body||!t.closest));
  if(!inside&&t.closest&&t.closest("input,select,textarea,[contenteditable],.side,dialog"))return;
  const k=e.key,pad=/^Numpad/.test(e.code);
  let v=null;
  if(k.length===1&&"+-*/=()".includes(k))v={"*":"×","/":"÷","-":"−"}[k]||k;   // signs only the calculator uses: always
  else if(inside||pad){if(/^[0-9.]$/.test(k))v=k;else if(k==="Enter")v="=";else if(k==="Backspace")v="⌫"}   // digits, Enter: the number pad, or after a click on it
  if(inside&&!v){if(k==="x"||k==="X")v="×";else if(k==="c"||k==="C")v="C";else if(k==="Delete")v="Del"}
  if(inside&&/^(ArrowLeft|ArrowRight|Home|End)$/.test(k)&&!(t.closest&&t.closest(".cdrag"))){e.preventDefault();e.stopPropagation();moveCaret(k);return}   // the caret; on the ⠿ handle the arrows move the calculator
  if(k==="Escape"&&inside){e.preventDefault();e.stopPropagation();close();return}
  if(!v)return;e.preventDefault();if(!e.repeat||v!=="=")press(v)},true);

window.CALC={needsMath,wantsCalc,keys:keysOf,calc,isOpen:()=>isOpen,check,turns,openFor:z=>{owner=z;open(false);ex="";done=false;cp=0;paint()},state:()=>({ex,cp,done}),
  press,ensure:z=>{if(!isOpen){owner=z;open(false)}}};   /* press, ensure: the math recipes press a row of keys (recipes.js) */   // read by tools/regress.mjs
check();turns();
})();
