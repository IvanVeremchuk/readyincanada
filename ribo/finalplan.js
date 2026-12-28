/* Your last 3 days (task 226): a short plan for 2 days before, the day before and exam morning, about 3 to 4 hours a day.
   Opened by any [data-finalplan] link (Today in the last 3 days, the mock list, Exam day) or by #finalplan in the address.
   Study advice only, built from things the site already has. The few RIBO rules it repeats are the ones on the Exam day card
   (examday.js), with the same rule numbers; they were read again on RIBO's Exam Rules page (last updated November 10, 2026) on December 18, 2026. */
(()=>{
const css=document.createElement("style");css.textContent=`
.fplan .fpintro{margin:10px 0 4px}
.fplan .xdx{min-width:44px;min-height:44px} .fplan h2:focus{outline:none}
.fplan .fpday{border:1px solid var(--line);border-left:6px solid var(--line);border-radius:12px;padding:10px 12px 12px;margin:12px 0;background:var(--card,#fff)}
.fplan .fpday.now{border-left-color:var(--accent)} .fplan .fpday{scroll-margin-top:64px}
.fplan .fpday h3{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;margin:0 0 2px;font-size:17px;text-transform:none;letter-spacing:0;color:var(--ink)}
.fplan .fpday h3 small{font:600 13px var(--body);color:var(--muted)}
.fplan .fpnow{font:700 12px var(--body);text-transform:uppercase;letter-spacing:.05em;background:var(--accent);color:var(--paper);border-radius:999px;padding:2px 9px}
.fplan .fpgoal{margin:0 0 6px;color:var(--muted);font-size:14px}
.fplan ol{margin:0;padding-left:22px} .fplan ol li{margin:8px 0}
.fplan .fpt{font:600 13px var(--mono,monospace);color:var(--muted);white-space:nowrap}
.fplan .fpdone{color:var(--ok);font-weight:700;font-size:14px;white-space:nowrap}
.fplan .fpb{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}
.fplan .fpb .btn{min-height:44px}
.fplan .fpwhen{font-size:14px;color:var(--muted);margin:6px 0 0}`;
document.head.appendChild(css);
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
const C=t=>` <span class="cite">(${t})</span>`;
const nq=k=>(SETS[k].q||[]).length;
const isToday=t=>new Date(t).toDateString()===new Date().toDateString();
const lastOf=k=>(log.mocks||[]).filter(m=>m.set===k).pop();
/* the full mock for the rehearsal: one not taken yet; when all are taken, the one with the lowest last score, without help (task 757) */
function fullMock(){const full=Object.keys(SETS).filter(k=>nq(k)>=115);if(!full.length)return null;
  const doneToday=(log.mocks||[]).filter(m=>m.set&&SETS[m.set]&&nq(m.set)>=115&&isToday(m.t)).pop();
  if(doneToday)return{k:doneToday.set,why:"",done:ownTxt(doneToday)};
  const todo=full.find(k=>!lastOf(k));if(todo)return{k:todo,why:"You haven't taken this one yet."};
  const low=full.slice().sort((a,b)=>ownPct(lastOf(a))-ownPct(lastOf(b)))[0];return{k:low,why:`You have taken every full mock. This is your lowest score so far (${ownTxt(lastOf(low))}).`}}
const go={
  mock:k=>{location.hash="#practice";setMode("mock");mockReady(k);setTimeout(mockTop,50)},
  topic:t=>{topic=t;setMode("practice");location.hash="#practice";buildFilters();start()},
  deck:k=>{deckKey=k;store.set("ribo-deck",k);buildDeckChips();newQueue();location.hash="#cards"},
  sheet:()=>{location.hash="#night"},
  examday:()=>{if(window.EXAMDAY)EXAMDAY.open()}};
function days(){
  const fm=fullMock(),ft=fm?(SETS[fm.k].title||fm.k):"A full mock",wk=SETS.weak&&window.WEAKMOCK,wl=wk&&(log.mocks||[]).filter(m=>m.set==="weak"&&isToday(m.t)).pop(),mist=mistakes().length;
  return[
   {name:"2 days before",goal:"The full rehearsal",time:"about 4 hours",steps:[
     [`${esc(ft)}, timed`,"3 h",`115 questions, the size our mocks plan for: RIBO lists 100 questions and 15 pilot questions that don't count. Start at the hour your exam starts. No notes and no pauses. Open nothing but the Exam book: the real exam gives you RIBO's reference document in the same way. ${fm?esc(fm.why):""}`,fm&&fm.done==null?[[`Start ${esc(ft)}`,()=>go.mock(fm.k)]]:[],fm&&fm.done!=null?`Done today: ${fm.done}`:""],
     ["A break away from the screen","20 min","Eat, walk, drink water.",[]],
     ["Its misses","45 min","On the result screen, open each wrong answer and read why. Then tap the Redo button under your score. The wrong ones also join \"My mistakes\".",[]],
     ["Stop for the day","","No second mock today. Tomorrow's mock starts from the questions you got wrong most.",[]]]},
   {name:"The day before",goal:"Close the gaps, then rest",time:"about 3 hours, finished by early evening",steps:[
     ["Weak-topics mock, timed","1 h",`${wk?WEAKMOCK.N:40} questions: up to ${wk?WEAKMOCK.MISS:24} you got wrong, most-missed first (yesterday's mock counts too), then your weakest topics.`,wk&&!wl?[["Start the weak-topics mock",()=>go.mock("weak")]]:[],wl?`Done today: ${ownTxt(wl)}`:""],
     ["Its misses, then \"My mistakes\"","45 min",mist?`Redo what you got wrong, then your list: ${mist} question${mist===1?"":"s"} now. ${LEAVES}`:`Redo what you got wrong. Your mistakes list: ${restLine()||"empty right now."}`,mist?[["Review mistakes",()=>go.topic("review")]]:[]],
     ["Cards: Numbers and OPCFs","30 min","Limits, deadlines, fees and the endorsements. Say each answer before you flip.",[["Numbers",()=>go.deck("num")],["OPCFs",()=>go.deck("opcf")]]],
     ["The night-before sheet","30 min","One slow pass, on one page. Tap any term or line for more.",[["Open the sheet",go.sheet]],window.LASTREAD&&LASTREAD.done("night")?"Done":"","night"],   // task 423: the same tick as Today
     ["Pack, then rest","15 min",`Original, valid government photo ID: not expired, no photocopy or phone copy${C("Rule 1.2")}. Water in a clear container with no label${C("Rule 2.12")}. Your route: be there at least 30 minutes before the start${C("Rule 3.1")}. No late studying. Go to bed at your usual time.`,[["Exam day list",go.examday]]]]},
   {name:"Exam morning",goal:"Warm up only",time:"about 20 minutes",steps:[
     ["Ten warm-up questions","15 min","Optional: 10 questions on the hard topics, then stop. No mock and nothing new this morning.",[["Quick 10",()=>go.topic("weak10")]]],
     ["One look at the night-before sheet","5 min","Numbers and deadlines only.",[["Open the sheet",go.sheet]]],
     ["Leave your notes behind","",`No books or notes in the room${C("Rule 2.3")}. Your phone goes in your vehicle or the exam storage, fully powered off${C("Rule 3.4")}. Arrive at least 30 minutes early${C("Rule 3.1")}.`,[["Exam day list",go.examday]]],
     ["In the exam","","About 1.5 minutes a question, more if the exam shows 100 questions. Stuck for a minute? Best guess, then move on. Answer every question.",[]]]}]}
let dlg=null,acts=[];
function paint(){
  const v=(document.getElementById("examDate")||{}).value||"",left=typeof examDays==="function"?examDays(v):null,D=days();acts=[];
  const date=off=>{if(!v)return"";const d=new Date(v+"T12:00");d.setDate(d.getDate()-off);return d.toLocaleDateString("en-CA",{weekday:"long",month:"short",day:"numeric"})};
  const when=left==null?"Set your exam date on Today and each day here gets its date."
    :left>2?`Your exam is in ${left} days. This plan starts on ${date(2)}. Until then, follow Today.`
    :left<0?"Your exam date has passed. Set a new date on Today to see the days.":"";
  dlg.querySelector(".xdb").innerHTML=`<p class="fpintro"><b>About 3 to 4 hours a day, then stop.</b> Nothing new now: only fix what you get wrong. This is our study advice. RIBO's own rules are on the <a href="#examday" data-examday>Exam day</a> list.</p>
  ${when?`<p class="fpwhen">${when}</p>`:""}
  ${D.map((d,k)=>{const now=left===2-k;return `<section class="fpday${now?" now":""}"><h3>${v?esc(date(2-k)):d.name}${now?' <span class="fpnow">Today</span>':""} <small>${v?d.name+" · ":""}${d.time}</small></h3><p class="fpgoal">${d.goal}</p><ol>${d.steps.map(s=>`<li><b>${s[0]}</b>${s[1]?` <span class="fpt">${s[1]}</span>`:""}${s[4]?` <span class="fpdone">✓ ${s[4]}</span>`:""}<br>${s[2]}${s[3].length||s[5]?`<div class="fpb">${s[3].map(b=>`<button class="btn ghost" type="button" data-fpa="${acts.push(b[1])-1}">${b[0]}</button>`).join("")}${s[5]&&window.LASTREAD?`<button class="btn ghost" type="button" data-fpm="${s[5]}" aria-pressed="${!!s[4]}">${s[4]?"Not done yet":"✓ Mark done"}</button>`:""}</div>`:""}</li>`).join("")}</ol></section>`}).join("")}
  <p class="xdsrc">The rule numbers are RIBO's Exam Rules, as on the Exam day list, read in December 2026. RIBO says updated rules take effect in January 2027. Check them again before your exam. Everything else here is our advice, not a RIBO rule.</p>`}
function build(){dlg=document.createElement("dialog");dlg.className="xday fplan";dlg.setAttribute("aria-labelledby","fplanT");dlg.setAttribute("data-noabbr","");
  dlg.innerHTML=`<div class="xdh"><h2 id="fplanT" tabindex="-1" autofocus>Your last 3 days</h2><button type="button" class="xdx" aria-label="Close">×</button></div><div class="xdb"></div>`;
  document.body.appendChild(dlg);
  dlg.querySelector(".xdx").onclick=()=>dlg.close();
  dlg.addEventListener("click",e=>{if(e.target===dlg){dlg.close();return}
    const b=e.target.closest("[data-fpa]");if(b){dlg.close();acts[+b.dataset.fpa]();return}
    const m=e.target.closest("[data-fpm]");if(m){const k=m.dataset.fpm;LASTREAD.set(k,!LASTREAD.done(k));paint();const n=dlg.querySelector(`[data-fpm="${k}"]`);if(n)n.focus();return}   // task 423
    if(e.target.closest("[data-examday]"))dlg.close()})}   // the Exam day list opens on its own click handler
function open(){if(!dlg)build();paint();if(!dlg.open)dlg.showModal();dlg.querySelector(".xdb").scrollTop=0;dlg.scrollTop=0;
  const n=dlg.querySelector(".fpday.now");if(n)n.scrollIntoView({block:"start"})}
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("[data-finalplan]");if(!a)return;e.preventDefault();
  document.querySelectorAll("dialog.xday[open]").forEach(d=>{if(d!==dlg)d.close()});open()});   // from the Exam day list: one card at a time
if(location.hash==="#finalplan")setTimeout(open,400);
addEventListener("hashchange",()=>{if(location.hash==="#finalplan")open()});
/* Today, in the last 3 days: one line above the steps that opens the plan */
if(typeof finalDays==="function"){const _fd=finalDays;finalDays=function(box,left){const r=_fd.apply(this,arguments);
  try{if(left>=0&&left<=3&&box&&!box.querySelector("[data-finalplan]")){const p=document.createElement("p");p.className="fplink";p.style.margin="8px 0";
    p.innerHTML='<button class="btn ghost" type="button" data-finalplan style="min-height:44px">Your last 3 days: the plan</button>';const n=box.querySelector(".next");(n||box.firstElementChild).after(p)}}catch(e){console.error(e)}
  return r};
  if(typeof renderToday==="function")try{renderToday()}catch(e){}}
window.FINALPLAN={open};
})();
