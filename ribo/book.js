/* Exam book (task 401): #book. A list on the left in the order of RIBO's exam book; a click opens the real page (or our law page) on the right.
   The words are the site's own checked ones (the #night tables, src/cites-*.json, the law maps). The documents open in the Source panel (source.js).
   Row: [section, plain words, the exact words to highlight (OAP 1 only; none = the section's heading)]. */
(function(){
const V=document.getElementById("v-book");if(!V)return;
const PDF="https://www.ribo.com/wp-content/uploads/2025/01/RIBOs-Consolidated-Examinee-Resource-September-18-2024.pdf";
const G=[
["oap","OAP 1, Section 1: Introduction",[
 ["1.1","What makes up the policy"],["1.2","Where you are covered"],["1.3","Definitions"],
 ["1.4.1","Tell the insurer about significant changes"],["1.4.2","Tell the insurer about a sale"],["1.4.3","Tell the insurer about new liens and other insurance"],
 ["1.4.4","Report an accident: 7 days","you need to report it to your insurance agent, broker, or insurance company within seven days, regardless of who is at fault."],
 ["1.4.5","Only drivers authorized by law"],["1.4.6","No racing or illegal use"],["1.4.7","Let the insurer inspect the car"],
 ["1.5","Where to make a claim, and who may; offence warnings"],
 ["1.6.1","Insurer pays: 60 days after proof of loss","We will pay legitimate claims within 60 days of receiving a proof of loss."],
 ["1.6.2","Wrong class, premium too low: insurer tells you within 60 days","we will require you to pay an additional premium as long as we tell you within 60 days of the effective date of the policy."],
 ["1.6.3","Paying the premium monthly"],
 ["1.7.1","You cancel: short rate","If you cancel, we will calculate the premium you owe on a short rate basis."],
 ["1.7.2","After 60 days, insurer may cancel only for 4 reasons","Where your policy has been in effect for more than 60 days, we may only cancel your policy for one of the following reasons:"],
 ["1.7.2","Insurer cancels: proportionate (pro rata)","If we cancel your policy, we will calculate the premium you owe on a proportionate basis."],
 ["1.7.3","Cancel for non-payment: 30 days by registered mail, 10 days other ways","We must give you ten days notice if we deliver the notice in person, 30 days notice by sending the notice by registered mail"],
 ["1.7.4","Cancel for other reasons: 15 days by registered mail, 5 days other ways","We must give you five days notice if we deliver the notice of cancellation in person, 15 days notice by sending the notice of cancellation by registered mail"],
 ["1.8.1","General exclusion: taxi, bus and similar use"],["1.8.2","Excluded drivers; driving without the owner's consent"],["1.8.3","Rented or leased car"],
 ["1.8.4","Garage workers not covered"],["1.8.5","War not covered"]]],
["oap","OAP 1, Section 2: What automobiles are covered",[
 ["2.1","The described automobile"],["2.2","Chart: which coverages extend to other cars"],
 ["2.2.1","Newly acquired car: tell the insurer within 14 days","Your newly acquired automobile(s) will be insured as long as you inform us within 14 days from the time of delivery and pay any additional premium required."],
 ["2.2.2","Temporary substitute car"],["2.2.3","Other cars"],["2.2.4","Other cars, rented or leased"],["2.2.5","Trailers: which coverages they get"],
 ["2.3","Two or more insured cars"],["2.4","Trailers and towing"],["2.5","Inspection"]]],
["oap","OAP 1, Section 3: Liability",[
 ["3.2","Who is covered"],["3.3","What is covered"],["3.3.1","If someone sues you: the insurer defends you"],["3.3.2","How much the insurer will pay"],["3.3.3","Accidents outside Ontario"],
 ["3.3.4","More than one named insured"],["3.3.5","Rented and leased cars"],
 ["3.4","Your duties: written notice within 7 days","to notify us in writing within seven days of any incident involving loss or damage to persons or property"],
 ["3.5.1","Property not covered"],["3.5.2","Contamination of property"],["3.5.3","Nuclear hazards"]]],
["oap","OAP 1, Section 4: Accident benefits",[
 ["4.1.1","Standard benefits"],["4.1.2","Optional benefits"],
 ["4.2.1","Apply: tell the insurer in 7 days, send the form in 30 days","Anyone applying for Accident Benefits must tell us within 7 days of the accident or as soon after that as possible."],
 ["4.2.1","Insurer pays attendant care: 10 business days","We must pay the Attendant Care Benefit within 10 business days"],
 ["4.2.1","Insurer pays income replacement, non-earner, caregiver, housekeeping (if bought): 10 business days","We must pay the Income Replacement Benefit, Non-Earner Benefit, Caregiver Benefit and Housekeeping and Home Maintenance Benefit within 10 business days"],
 ["4.2.1","Insurer pays death, funeral, lost education, visitors, personal items (if bought): 30 days","We must pay the Death Benefit, Funeral Benefit, Lost Educational Expenses Benefit, Expenses of Visitors Benefit, and Damage to Personal Items Benefit within 30 days"],
 ["4.2.2","Choose one weekly benefit: 30 days","You or other insured persons will have 30 days to make your choice."],
 ["4.3","Limits on accident benefits"]]],
["oap","OAP 1, Section 5: Uninsured automobile",[
 ["5.1.2","What an uninsured automobile is"],["5.1.3","What an unidentified automobile is (hit-and-run)"],["5.2.1","Your claims for injury"],["5.2.2","Other people's claims for injury or death"],
 ["5.2.3","Car damage: $300 deductible, max $25,000","Subject to the $300 deductible, we will pay up to $25,000."],
 ["5.3.1","Injury: who is covered"],
 ["5.3.4","Injury: written notice in 30 days, evidence in 90 days","give us written notice of the claim within 30 days of the accident"],
 ["5.3.5","Hit-and-run injury: police in 24 hours, statement in 30 days","must report the accident within 24 hours, or, if unable, as soon as possible after that, to a police officer or similar authority."],
 ["5.3.6","Medical examinations"],["5.4.1","Car damage: who is covered"],
 ["5.4.2","Car damage: statutory declaration in 90 days, if asked","complete a statutory declaration within 90 days of the accident, if requested."],
 ["5.4.3","Insurer may repair instead of paying"],["5.4.4","Car damage: how much the insurer pays"],
 ["5.5","Injury and car damage together: 95% / 5%","payments for bodily injury and death have priority on 95% of the total amount payable."],
 ["5.6","Settling a claim: agreement, arbitration, court"],["5.7.1","Payment limits"],["5.8","If you start a lawsuit"],
 ["5.9.2","Sue for the car or its contents: 1 year","must begin within a year after the loss or damage happens."],
 ["5.9.3","Sue for injury or death: 2 years","Any lawsuit against us regarding bodily injury or death must begin within two years"]]],
["oap","OAP 1, Section 6: DC-PD",[
 ["6.1","When DC-PD applies"],["6.2","What DC-PD covers"],["6.3","Who is covered"],["6.4.1","How fault is decided"],["6.4.2","The DC-PD deductible"],["6.4.3","Choosing not to recover under DC-PD"],
 ["6.5","Your duties: written notice within 7 days","notify us in writing within seven days of any accident"],
 ["6.6","Insurer repairs instead of paying: tells you within 7 days"],["6.7","Other limits; settling a claim"]]],
["oap","OAP 1, Section 7: Loss or damage (optional)",[
 ["7.1.1","Coverage for your own car"],["7.1.2","The options: Specified Perils, Comprehensive, Collision or Upset, All Perils"],["7.2.1","Loss or damage not covered"],["7.2.2","Illegal use"],["7.2.3","Certain thefts not covered"],
 ["7.3","The deductible; Collision when DC-PD also applies"],["7.3","Example #4: DC-PD and Collision together","You have the optional Collision or Upset Coverage and your deductible is $500. Under the optional coverage, we will pay a further $1,125"],
 ["7.4.1","Extra: fire department, salvage and customs charges"],["7.4.2","Extra: insurer gives up its right to recover"],["7.4.3","Extra: temporary substitute car"],
 ["7.4.4","Theft rental: after 72 hours, max $900","We won’t cover these costs until 72 hours after the theft has been reported to us or to the police."],
 ["7.5","Your duties: written notice within 7 days","notify us in writing within seven days of the incident"],
 ["7.6","Insurer repairs instead of paying: tells you within 7 days"],["7.7","What the insurer pays: actual cash value"],
 ["7.7","Non-factory electronics: max $1,500","We will not pay more than $1,500 for loss or damage to electronic accessories or equipment other than factory installed equipment."],
 ["7.8","Disagree on the value: appraisal"]]],
["stat","OAP 1, Section 8: Statutory Conditions",[
 ["1","Material change in risk"],["2","Incorrect classification"],["3","Monthly payments"],["4","Authority to drive; prohibited use"],["5","Damage to people or property: what you must do"],["6","Damage to the car: what you must do"],
 ["6 (6)","Insurer repairs instead of paying: tells you within 7 days"],["7","Notice of an accident: 7 days"],["8","Inspection of the car"],["9 (1)","Insurer pays: 60 days, or 15 days after an appraisal"],
 ["9 (4)","Sue the insurer: 1 year for the car, 2 years for injury or other property"],["10","Who may give notice and proof of claim"],["10.1","Deductibles"],["11","Termination (cancelling)"],
 ["11 (1.1)","Cancel for other reasons: 15 days / 5 days"],["11 (1.2)","Cancel for non-payment: 30 days / 10 days"],["12","How notice is given"],["13","Accident benefits are protected"]]],
["bylaw12","RIBO By-Laws No. 1 and 2",[["","The whole text (RIBO's site)"]]],
["bylaw","RIBO By-Law No. 3",[
 ["2.4","Renew by August 31; a certificate runs October 1 to September 30"],["2.7 (a)","Tell RIBO's CEO of a charge, a new employer or another listed change: 10 calendar days"],["2.7 (b)","Principal broker tells RIBO: 10 calendar days"],
 ["4.3 (b)","Fidelity: $100,000"],["4.3 (c)","E&O: $3M per claim, $6M aggregate"],["4.3 (f)","E&O or fidelity cancelled or cut: takes effect 30 days after RIBO gets notice"],
 ["8.1","Inactive (left a firm): up to 12 months"],["8.2 (b)","Notice of Suspension: 30 calendar days to comply"],["8.5","Resigned: ask for reinstatement within 24 months"]]],
["reg990","Reg. 990: Exemptions",[["","The whole text (e-Laws)"]]],
["reg308","O. Reg. 308/98: Composition of Council",[["","The whole text (e-Laws)"]]],
["reg991","Reg. 991",[
 ["5 (1)","Who can be registered: individual brokers"],["6","Who can be registered: corporations"],["7","Who can be registered: partnerships"],["7.2 (1)","Every brokerage names a principal broker"],["7.2 (2)","Who can be principal broker"],["7.2 (5)","Deputy principal brokers"],
 ["8","No certificate if the applicant can pressure buyers"],["9 (1)","Policy or certificate to the client: 21 days"],["9 (2)","What a certificate of coverage shows"],
 ["10 (1)","Unlicensed insurers: the conditions"],["10 (2)","Unlicensed insurers and auto insurance"],["10 (3)","Unlicensed insurers: return to FSRA's CEO, 30 days after each quarter"],
 ["12 (1)","Fees: tell the client first"],["14","Code of conduct"],["15 (1)","Misconduct: the list"],["15.1","Findings outside Ontario count"],
 ["16 (1)","Trust accounts: where"],["16 (4)","Trust money: deposit in 3 banking days"],["16 (5)","Trust money: allowed investments"],["16 (6)","Trust money: always able to pay"],["16 (6) (c)","Premiums receivable over 90 days don't count"],["16 (7)","Account for trust money: 30 days after a written request"],
 ["17 (2)","Records to keep"],["17 (4)","Audited statement: 30 days after a written request"],["17 (9)","Keep records 6 years"],["18","Other terms instead; surety bond"],["19","Equity: the minimum"],
 ["20 (1)","E&O: $3,000,000 per occurrence"],["20 (2)","Fidelity: $100,000"],["20 (3)","E&O cancelled: takes effect 30 days after the Manager gets notice"],
 ["21 (1)","Year-end position report: 90 days"],["21 (2)","Mid-year position report: 9 months"],["22","Misconduct fines: $25,000 person, $100,000 firm"],["23","Decisions may be published"],["24 (1)","Mailing address: no post office box"]]],
["rib","RIB Act",[
 ["1","Definitions: insurance broker, public"],["2 (1)","No one acts as a broker unless registered"],["2 (2)","Who doesn't need to register"],["3 (1)","Holding out as a broker"],["3 (2)","Protected title: R.I.B. (Ont.)"],
 ["5 (2)","Resigning"],["5 (3)","Cancelled for an unpaid fee: 1 month's notice"],["5.1 (1)","Former members are still under RIBO's discipline"],
 ["6 (2)","The Council: 8 elected, 3 appointed (today 9 and 4)"],["7","Who may vote for the Council"],["8 (3)","Council quorum"],["10 (1)","Annual report: 4 months"],["11 (1)","By-laws the Council can pass"],
 ["12 (1)","The committees"],["13 (1)","The Manager issues certificates"],["13 (2)","The Qualification and Registration Committee decides who is eligible"],["14 (1)","Notice of a proposed refusal"],["14 (3)","Ask for a hearing: 15 days"],
 ["15 (1)","Complaints Committee: who sits on it"],["16 (1)","A complaint: at least 2 weeks to answer"],["16 (2)","What the Complaints Committee can do"],
 ["17 (4)","Discipline panel of 5; quorum 3"],["18 (3)","Misconduct, defined"],["18 (4)","Incompetence, defined"],["18 (5)","Discipline penalties"],["18 (7)","A penalty takes effect at once, even during an appeal"],
 ["20 (1)","Incapacity: board of inquiry"],["21 (1)","Appeal to the Divisional Court"],["22 (1)","Getting a certificate back"],["23","Court order to comply"],["24 (1)","Court freezes property"],["24 (2)","Court appoints a trustee"],
 ["25 (1)","Investigators"],["25 (5)","Search warrants"],["26 (1)","Confidentiality"],["28 (1)","Ontario mailing address"],["29 (1)","Mail counts as served on the 5th day"],
 ["32 (1)","Trust funds: what they are"],["32 (2)","Trust funds can't be pledged"],["33 (2)","False statements to get registered"],["34 (1)","Offences: up to $100,000 and/or 6 months in jail"],["34 (2)","Offences: a corporation, up to $200,000"],["34 (3)","Offences: no case after 5 years"]]]];
const ROWS=[];G.forEach(([law,g,rows])=>rows.forEach(([sec,words,quote])=>ROWS.push({law,g,words,quote:quote||"",sec:law==="stat"?"Stat. Cond. "+sec:sec})));
const label=r=>r.sec?(r.law==="stat"?r.sec:"s. "+r.sec):"";

const css=`
#v-book .bkhead h2{margin:6px 0 4px} #v-book .bkhead p{margin:0 0 8px;color:var(--muted);font-size:15px}
#v-book .bkfind{position:sticky;top:calc(var(--navh,50px) + env(safe-area-inset-top,0px));z-index:5;background:var(--paper);padding:6px 0 8px}
#v-book .bkfind input{width:100%;box-sizing:border-box;min-height:44px;padding:8px 12px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:16px var(--body,inherit)}
#v-book h3{margin:16px 0 4px;font:700 15.5px/1.3 var(--display)}
#v-book .bkrow{display:flex;gap:12px;align-items:baseline;justify-content:space-between;width:100%;min-height:42px;padding:8px 10px;border:0;border-top:1px solid var(--line);background:none;color:var(--ink);font:16px/1.35 var(--body,inherit);text-align:left;cursor:pointer;scroll-margin:calc(var(--navh,50px) + 76px) 0 24px}
#v-book .bkrow>b{flex:1;min-width:0;font-weight:400} #v-book .bkrow strong{font-weight:inherit}
#v-book .bkrow>span{flex:none;white-space:nowrap;font:600 13px var(--mono);color:var(--muted)}
#v-book .bkrow:hover{background:color-mix(in srgb,var(--accent) 8%,transparent)}
#v-book .bkrow[aria-current="true"]{background:color-mix(in srgb,var(--accent) 16%,transparent);box-shadow:inset 4px 0 0 var(--accent)}
#v-book .bkrow:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
#v-book .bkcred{margin:18px 0 0;font-size:12.5px;color:var(--muted)}
#v-book [hidden]{display:none}
/* the page is the list and the document, nothing else */
body[data-tab="book"] .wrap>:is(.eyebrow,h1,.searchbar){display:none}
body[data-tab="book"] .wrap{padding-top:6px} body[data-tab="book"] nav.tabs{margin-top:0}
body[data-tab="book"] .gfab,body[data-tab="book"] .side :is(.sidetabs,.sidepeek,.srcmean,.srcbar,.srctip,.srckey,.srccred,.srcquote,.lwrgo),body[data-tab="book"] .srcwrap:not(.lwr,.srcoff) .srcnote{display:none}
body[data-tab="book"] .sidebox{padding-right:0}
body[data-tab="book"] .lwrlist{padding-bottom:55vh}   /* room for the last lines to come up to the top */
body[data-tab="book"] .srcwrap.lwr .srcnote{position:sticky;top:-14px;z-index:2;margin:0 0 8px;padding:8px 0;background:var(--paper);border-bottom:1px solid var(--line)}
@media (min-width:641px){
 body[data-tab="book"] .wrap{max-width:none;padding-left:20px;padding-right:20px}
 body[data-tab="book"].sideopen{padding-right:0}
 body[data-tab="book"] .side{top:calc(var(--navh,50px) + 7px);box-shadow:none;animation:none}
 body[data-tab="book"] .sideclose{display:none}
 body[data-tab="book"] .wrap>:not(nav){max-width:calc(100vw - var(--sidew,480px) - 56px)}
}
@media (max-width:640px){
 body[data-tab="book"] .sideclose{order:-1;padding:0 14px}
 body[data-tab="book"] .sidebody{padding-left:6px;padding-right:6px} body[data-tab="book"] .srczoom{margin:0 -6px 8px;padding:6px 10px}
 body[data-tab="book"] .srcwrap:not(.lwr,.srcoff):not(.z2) .srcpages{overflow:hidden}
 body[data-tab="book"] .srcwrap:not(.lwr,.srcoff):not(.z2) .srcpage{width:112%;max-width:none;margin-left:-6%}   /* the PDF's empty margins are cut, its section numbers are not */
 body[data-tab="book"] .srcwrap:is(.lwr,.srcoff){padding:0 10px}
}`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

const on=()=>document.body.dataset.tab==="book",wide=()=>innerWidth>640,el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const list=V.querySelector(".bklist"),box=V.querySelector(".bkfind input"),none=V.querySelector(".bknone");
let lastG="";ROWS.forEach((r,k)=>{if(r.g!==lastG){lastG=r.g;r.h=list.appendChild(el("h3","",r.g))}else r.h=ROWS[k-1].h;
  const b=r.b=el("button","bkrow");b.type="button";b.dataset.k=k;b.append(el("b","",r.words),el("span","",label(r)));list.appendChild(b)});

/* ---------- open a row ---------- */
let now=-1,mine=false,turn=0;
async function open(k,from){const r=ROWS[k];if(!r||!window.SOURCE)return;const my=++turn,keep=from||document.activeElement;
  if(now>=0)ROWS[now].b.removeAttribute("aria-current");now=k;r.b.setAttribute("aria-current","true");r.b.scrollIntoView({block:"nearest"});
  try{localStorage.setItem("ribo-book",r.law+"|"+r.sec+"|"+r.words)}catch(e){}
  if(!wide()&&!(history.state&&history.state.bk))history.pushState({bk:1},"");   // a phone's own Back closes the document, not the list
  mine=true;
  if(r.law==="oap")await SOURCE.cite("oap1",r.sec,r.quote,()=>my===turn&&on());
  else if(r.law==="stat"){await CITES.load();const c=CITES.find("oap",r.sec);if(my===turn)await SOURCE.cite("oap1",r.sec,c&&c.quote,()=>my===turn&&on())}
  else if(r.law==="rib"||r.law==="reg991")SOURCE.law(r.law,r.sec,r.b);
  else SOURCE.official(r.law,r.sec,r.b);
  if(my===turn&&wide()&&keep&&keep.isConnected&&keep.focus)keep.focus({preventScroll:true})}   // the arrow keys stay with the list
const shown=()=>ROWS.map((r,k)=>k).filter(k=>!ROWS[k].b.hidden);
function step(d){const s=shown();if(!s.length)return;const at=s.indexOf(now),k=at<0?(d>0?s.find(x=>x>now)??s[0]:[...s].reverse().find(x=>x<now)??s[s.length-1]):s[at+d];
  if(k===undefined)return;open(k,document.activeElement===box?box:ROWS[k].b)}
list.addEventListener("click",e=>{const b=e.target.closest(".bkrow");if(b)open(+b.dataset.k,b)});
document.addEventListener("keydown",e=>{if(!on()||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!/^Arrow(Up|Down)$/.test(e.key))return;
  if(e.target.closest&&e.target.closest("#side,select,textarea"))return;e.preventDefault();step(e.key==="ArrowDown"?1:-1)});

/* ---------- filter: every word typed must be in the row (its words, its section or its part's name) ---------- */
const flat=s=>String(s).toLowerCase().replace(/[’']/g,"").replace(/\b(?:ss?|section)\.?\s*(?=\d)/g,"").replace(/(\d)\s+\(/g,"$1(").replace(/,(?=\d{3})/g,"");
function filter(){const ws=flat(box.value).split(/\s+/).filter(Boolean),left=new Set();let n=0;
  ROWS.forEach(r=>{const t=r.t=r.t||" "+flat(`${r.words} ${label(r)} ${r.g}`),hit=ws.every(w=>/^\d/.test(w)?new RegExp("(^|[^\\d.])"+w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).test(t):t.includes(w));r.b.hidden=!hit;if(hit){n++;left.add(r.h)}});
  list.querySelectorAll("h3").forEach(h=>{h.hidden=!left.has(h)});none.hidden=n>0}
box.addEventListener("input",filter);

/* ---------- arriving and leaving ---------- */
const closeB=()=>document.querySelector("#side .sideclose");
function fit(){const b=closeB();if(!b)return;const k=on();b.textContent=k?"← Back to the list":"Close";b.setAttribute("aria-label",k?"Back to the list":"Close the side panel");if(window.SIDE&&SIDE.fit)SIDE.fit()}
function arrive(){fit();if(!on()){if(mine){mine=false;turn++;SIDE.close()}return}
  if(!wide())return;let s="";try{s=localStorage.getItem("ribo-book")||""}catch(e){}
  open(Math.max(0,ROWS.findIndex(r=>r.law+"|"+r.sec+"|"+r.words===s)),ROWS[0].b)}
addEventListener("hashchange",arrive);addEventListener("resize",()=>{if(on())fit()});
addEventListener("popstate",()=>{if(on()&&!wide()&&!(history.state&&history.state.bk))SIDE.close()});
document.addEventListener("click",e=>{if(on()&&e.target.closest&&e.target.closest("#side .sideclose")&&history.state&&history.state.bk)history.back()});
window.BOOK={rows:ROWS,open,filter,label,pdf:PDF};
if(on())arrive();
})();
