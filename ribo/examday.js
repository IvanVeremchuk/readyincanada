/* Exam day card (task 90): timing first, then what to bring and the rules.
   Opened by any [data-examday] link (Today, the mock's "Before you start") or by #examday in the address.
   Rules come only from RIBO's own pages, read Dec 17, 2026: the Exam Rules on the Examinations page ("Last updated: November 10, 2026")
   and the Level 1 exam page. Lines marked "our advice" are study advice, not RIBO rules. */
(()=>{
const RULES="https://www.ribo.com/getting-a-license/individual-licenses/new-applicants/examinations/",
  PAGE="https://www.ribo.com/getting-a-license/individual-licenses/new-applicants/examinations/level-1-entry-level-broker-exam/",
  INPERSON="https://www.ribo.com/getting-a-license/individual-licenses/new-applicants/examinations/discontinuation-of-ribos-online-exams/";
const css=document.createElement("style");css.textContent=`
dialog.xday{width:min(600px,calc(100vw - 20px));max-height:calc(100dvh - 24px);box-sizing:border-box;border:1px solid var(--line);border-radius:14px;padding:0;background:var(--paper);color:var(--ink);box-shadow:0 18px 50px rgba(0,0,0,.3)}
dialog.xday::backdrop{background:rgba(0,0,0,.35)}
.xday .xdh{position:sticky;top:0;display:flex;justify-content:space-between;align-items:center;gap:10px;background:var(--paper);border-bottom:1px solid var(--line);padding:12px 16px;z-index:1}
.xday .xdh h2{margin:0;font-size:20px}
.xday .xdx{border:0;background:none;color:var(--muted);font:600 24px/1 var(--body);padding:4px 8px;cursor:pointer;border-radius:8px}
.xday .xdb{padding:6px 16px 16px;font-size:16px;line-height:1.45}
.xday h3{font-size:15px;text-transform:uppercase;letter-spacing:.05em;color:var(--accent);margin:18px 0 6px}
.xday ul{margin:0;padding-left:20px} .xday li{margin:4px 0}
.xday table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums;margin:4px 0 8px}
.xday td,.xday th{border-bottom:1px solid var(--line);padding:6px 8px 6px 0;text-align:left;vertical-align:top}
.xday th{font-size:13px;color:var(--muted);font-weight:600}
.xday .xdt{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:14px;color:var(--muted);margin:4px 0}
.xday .xdt input{font:inherit;padding:4px 6px;border:1px solid var(--line);border-radius:6px;background:var(--card,#fff);color:var(--ink)}
.xday .cite{color:var(--muted);font-size:13px;white-space:nowrap}
.xday .xdsrc{font-size:13px;color:var(--muted);margin-top:16px}`;
document.head.appendChild(css);

const st=()=>typeof store!=="undefined"?store:{get:(k,d)=>d,set:()=>{}};   // the app's store is a top-level const, not a window property
const C=t=>` <span class="cite">(${t})</span>`;
// the plan: 3 h for up to 115 questions (100 + 15 pilots, in case the pilots are extra) is about 1.5 min each; checkpoints a little ahead of that, so the last 15 minutes are free
const CHECK=[[60,"at question 40"],[120,"at question 80"],[165,"all 115 answered, the unsure ones guessed"],[180,"time is up"]];
function clock(start,min){if(!/^\d\d:\d\d$/.test(start||""))return "";const [h,m]=start.split(":").map(Number),t=h*60+m+min,H=Math.floor(t/60)%24,M=t%60;
  return `${(H+11)%12+1}:${String(M).padStart(2,"0")} ${H<12?"am":"pm"}`}
function rows(start){return CHECK.map(([min,what])=>`<tr><td>${Math.floor(min/60)}:${String(min%60).padStart(2,"0")} gone</td><td class="xclk">${clock(start,min)}</td><td>${what}</td></tr>`).join("")}

let dlg=null;
function build(){dlg=document.createElement("dialog");dlg.className="xday";dlg.setAttribute("aria-labelledby","xdayT");dlg.setAttribute("data-noabbr","");
  const start=st().get("ribo-examtime","");
  dlg.innerHTML=`<div class="xdh"><h2 id="xdayT">Exam day</h2><button type="button" class="xdx" aria-label="Close">×</button></div><div class="xdb">
  <h3>Timing</h3>
  <p>RIBO: three hours, 100 questions; 15 pilot questions don't count.${C("Level 1 page")} <b>Our advice:</b> plan for up to 115 questions (100 scored + 15 pilots) in case the pilots are extra: about <b>1.5 minutes a question</b>. If the exam shows 100, you have more time per question.</p>
  <label class="xdt">My start time <input type="time" id="xdayStart" value="${start}"> <span>(adds clock times)</span></label>
  <table><thead><tr><th>Time</th><th class="xclk">Clock</th><th>Where you should be</th></tr></thead><tbody id="xdayRows">${rows(start)}</tbody></table>
  <ul>
    <li><b>Stuck for about a minute?</b> Pick your best guess, then move on.</li>
    <li><b>Answer every question</b> (our plan). A blank can't earn a mark.</li>
    <li><b>Last 15 minutes:</b> if the exam lets you go back, return to the questions you weren't sure about. Change an answer only for a clear reason.</li>
    <li><b>Keeping track:</b> if the exam screen has a note-taking section, keep the numbers of those questions there.${C("Rule 2.4 names one as a possible tool")}</li>
    <li><b>15 pilot questions don't count</b> toward your grade.${C("Level 1 page")} RIBO doesn't say which ones they are, or whether they're inside the 100 or extra, so give every question the same care.</li>
    <li>In our mocks, the line under the timer says when you're more than 10 questions behind.</li>
  </ul>
  <p><a href="formulas.html" id="xdayFormulas">Formula sheet</a>: the 8 calculations (co-insurance, DC-PD and Collision, equity, deductibles, refunds, ACV, uninsured driver, fee disclosure) on one printable page.</p>
  <p><a href="#finalplan" data-finalplan>Your last 3 days: a plan</a> for 2 days before, the day before and exam morning.</p>
  <h3>Before you go</h3>
  <ul>
    <li><b>In person only from January 1, 2027.</b> There are no online exams from that date on. You book and pay through the Insurance Institute or IBAO. (<a href="${INPERSON}" target="_blank" rel="noopener">RIBO's page</a>, read December 22, 2026)</li>
    <li><b>Need another date?</b> Changing or cancelling is free up to 48 hours before your exam date.${C("Rule 1.8")} Later than that, a new date costs $100.${C("Rule 1.9")} If you cancel late without a new date, or don't come, you lose the whole exam fee.${C("Rule 1.10")}</li>
    <li><b>Arrive at least 30 minutes before the start.</b>${C("Rule 3.1")} Less than 30 minutes late: you can write, with no extra time. 30 minutes or more late: you may not write.${C("Rule 3.2")}</li>
    <li><b>Bring original, valid government photo ID</b> (passport, Canadian driver's licence, Canadian health card or PR card). No photocopies or digital copies.${C("Rule 1.2")} Your name and date of birth must match your exam registration exactly.${C("Rule 1.3")}</li>
    <li><b>Water only</b>, in a clear container with no labels or markings. No food.${C("Rules 2.11, 2.12")}</li>
  </ul>
  <h3>In the room</h3>
  <ul>
    <li><b>Phone, smartwatch, bag and hat</b> go in your vehicle or the exam storage before you sit down, with devices fully powered off.${C("Rule 3.4")} A religious or cultural head covering that is essential can stay on.${C("Rule 2.17")} No books, notes, earplugs or headphones.${C("Rule 2.3")}</li>
    <li><b>Tools:</b> only what's in the exam interface, such as the online calculator.${C("Rule 2.4")} It has no % key: 75% of a number is × 75 ÷ 100. RIBO's Consolidated Examinee Resource is available for reference throughout.${C("Level 1 page")}</li>
    <li><b>Breaks:</b> you can't leave the room in the first 30 minutes.${C("Rule 3.3")} A washroom break needs a proctor's permission, and your timer keeps running.${C("Rule 3.7")}</li>
  </ul>
  <p class="xdsrc">Rules: <a href="${RULES}" target="_blank" rel="noopener">RIBO Exam Rules</a> (last updated November 10, 2026) and <a href="${PAGE}" target="_blank" rel="noopener">RIBO's Level 1 exam page</a>, read December 22, 2026. RIBO says updated exam rules take effect in January 2027, so a rule or its number may be different then. Open them again before your exam. The timing lines are our advice, not RIBO rules.</p>
  </div>`;
  document.body.appendChild(dlg);
  dlg.querySelector(".xdx").onclick=()=>dlg.close();
  dlg.addEventListener("click",e=>{if(e.target===dlg)dlg.close()});   // a click on the backdrop closes it
  dlg.querySelector("#xdayStart").addEventListener("change",e=>{st().set("ribo-examtime",e.target.value);paintClock()});
  paintClock()}
function paintClock(){const v=dlg.querySelector("#xdayStart").value;dlg.querySelector("#xdayRows").innerHTML=rows(v);
  dlg.querySelectorAll(".xclk").forEach(c=>c.hidden=!v)}
function open(){if(window.LASTREAD)LASTREAD.set("list",1);if(!dlg)build();if(!dlg.open)dlg.showModal();dlg.querySelector(".xdb").scrollTop=0;dlg.scrollTop=0}
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("[data-examday]");if(!a)return;e.preventDefault();open()});
if(location.hash==="#examday")setTimeout(open,400);
addEventListener("hashchange",()=>{if(location.hash==="#examday")open()});
window.EXAMDAY={open};   // task 423: opening the list ticks the last read's step 3
})();
