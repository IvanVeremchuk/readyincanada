/* Today's plan (task 718): one topic a day, the same step list as the last 7 days (index.html stepCard).
   Built only from what the site has: a topic is a name, one picture of the Course and a list of the Map's items (topics.js), each item in exactly
   one topic. Its two rules are the Map's own lines, its questions the ones "Test me" finds (ownQs in extras.js). No fact is written here.
   What was done is kept in the study log (log.plan, log.days[day].p), so the backup file and "Erase my progress" cover it; nothing is sent. */
(()=>{
/* [id, subject, name, picture (its heading in the Course), the Map items: the first two are the day's rules], in study order: the subjects take turns */
const UNITS=[
 ["principles","gen","Six principles of insurance","Six principles to know by name",["Indemnity","Insurable interest","Utmost good faith","Subrogation","Contribution","Proximate cause","Salvage (insurer keeps what's left)","Peril vs hazard"]],
 ["pays","auto","Which part of the car policy pays?","Which section pays for what",["Who pays what","3 · Liability","7 · Your car","OAP 1 on one page"]],
 ["types","hab","Owner, tenant or condo?","Which policy covers what",["Tenant · no building","Condo unit owner","Homeowners","Seasonal / secondary"]],
 ["market","gen","Who sells insurance?","Three ways insurance is sold",["Stock vs mutual","Facility Association","Broker vs agent vs direct writer","Lloyd's","MGA","Reinsurance","Loss ratio"]],
 ["fault","auto","Who is at fault?","Fault rules as the cars move",["Fault Determination Rules"]],
 ["property","com","A business and its property","A commercial package",["Building","Stock","Equipment","Co-insurance","Blanket","Equipment breakdown","Crime","Mortgagee","Loss payee"]],
 ["letters","hab","Home coverages, letters A to H","Coverages A to H",["A · The house","B · Garage, shed, fence","C · Belongings","D · Hotel after a loss","E · Liability","F · Guest's medical bills","G · Damage to others' things","H · Nanny or housekeeper"]],
 ["regulators","gen","Who regulates whom?","Who regulates what",["RIBO","FSRA","CCIR","CISRO","IBAO (not a regulator)","OmbudService"]],
 ["split","auto","Partly at fault: the sums","50% at fault",["6 · DCPD","DCPD = damage × % not at fault","49 · DCPD opt-out"]],
 ["cgl","com","Business liability (CGL)","Commercial liability (CGL) in four boxes",["CGL","Per claim / per occurrence","A · Injury and damage","B · Personal and advertising","C · Medical payments","D · Tenants' legal liability","Products-completed operations","Umbrella","Aggregate"]],
 ["water","hab","Water, and an empty home","Water damage: covered or not?",["Water trio","Material changes","Vacancy (often 30 days)"]],
 ["injuries","auto","You are hurt: accident benefits","Non-earner benefit",["4 · Accident benefits","Mandatory benefits (2026)","47R · Optional benefits"]],
 ["money","gen","Level 1, and the client's money","Where a client's premium goes",["Level 1 = supervised","CE every year","Trust account","E&O"]],
 ["closed","com","When a business has to close","How business interruption pays",["Business interruption","Extra expense"]],
 ["others","auto","Driving a car that isn't yours","Driving a car that isn't yours",["27 · Cars you rent or borrow","Rented car: who pays first","27B · Business: non-owned cars in its care","Two policies, one accident","One policy, two names"]],
 ["forms","hab","Basic, broad or comprehensive?","Policy forms",["Basic · named perils","Comprehensive · all risks","Broad · mixed"]],
 ["fair","gen","Treating clients fairly","The client journey",["No tied selling","No negative option billing","Disclose conflicts","PIPEDA","CASL"]],
 ["short","auto","The other driver has no insurance, or too little","Uninsured driver hits your car",["5 · Uninsured auto","44R · Family Protection","95% injuries, 5% car","MVACF","$200,000 minimum"]],
 ["claims","com","Claims-made, E&O and cyber","Occurrence vs claims-made",["Occurrence vs claims-made","Retro date","Tail","E&O","D&O","Employment practices","Cyber"]],
 ["paid","hab","How much is paid","Co-insurance: the penalty for insuring too low",["RC vs ACV","Co-insurance","Special limits → schedule"]],
 ["opcf","auto","Car endorsements by number","Endorsements in four groups",["28A · Exclude a driver","20 · Rental car after a loss","28 · Reduce cover for a driver","19 · Old form: stated value","19A · Agreed value","40 · Fire deductible","43 · No depreciation","5 · Rent or lease it out","16 / 17 · Suspend / reinstate","23A · Lender's clause","39 · Old form: accident waiver"]],
 ["special","com","Business cars, cargo and bonds","Surety bond",["OAP 1 / fleet","Bonds","OAP 4 · garage","SPF 6 · non-owned","OPCF 27B","CVOR","Builders' risk","Floaters","Cargo","Trade credit"]],
 ["law","auto","The law behind car insurance","What counts as an automobile?",["What is an automobile","CAIA","Named insured dies","Statutory conditions","Take All Comers"]],
 ["travel","trv","Travel insurance","A trip, start to finish",["Emergency medical","Pre-existing and stability","Trip cancellation","Trip interruption","Baggage","Single vs multi-trip","Top-up","Visitors to Canada","Medical questionnaire","Call assistance first","Advisories","OHIP 153 days"]]
].map(([id,d,name,pic,items])=>({id,d,name,pic,items}));
const LASTWEEK=7,N=10,MOCKGAP=5,MOCKFROM=21,MOCKSEEN=100;
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
const by=Object.fromEntries(UNITS.map(u=>[u.id,u]));
const item=(d,l)=>{for(const t of TOPICS)if(t.d===d)for(const g of t.groups)for(const it of g.items)if(it[0]===l)return it;return null};
UNITS.forEach(u=>{u.its=u.items.map(l=>item(u.d,l)).filter(Boolean);u.lists=u.its.map(it=>ownQs(it,u.d));u.qs=[...new Set(u.lists.flat())]});
const plan=()=>log.plan=log.plan||{done:{}},save=()=>store.set("ribo-log",log);
const known=u=>u.qs.filter(q=>{const s=stats[q.id];return s&&s.k>0}).length;
const isDone=u=>!!plan().done[u.id];
const ymd=t=>{const d=new Date(t);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const daysTo=()=>{const n=examDays($("#examDate").value);return n!=null&&n>=0?n:null};

/* the day's topic. All fit before the last week, or no date: in order. They don't fit: what counts most on the exam and is least known comes first.
   All done: the lowest accuracy, not one of the last two days */
function pick(){const todo=UNITS.filter(u=>!isDone(u)),left=daysTo();
  if(todo.length){if(left==null||todo.length<=left-LASTWEEK)return todo[0];
    const n={},w={};UNITS.forEach(u=>n[u.d]=(n[u.d]||0)+1);TOPICS.forEach(t=>w[t.d]=t.w);
    const v=u=>w[u.d]/n[u.d]*(1-Math.min(1,known(u)/Math.min(N,u.qs.length)));return todo.slice().sort((a,b)=>v(b)-v(a))[0]}
  const acc=u=>{let a=0,c=0;u.qs.forEach(q=>{const s=stats[q.id];if(s){a+=s.s;c+=s.c}});return a?c/a:0},old=u=>(Date.now()-new Date(plan().done[u.id]+"T12:00"))/864e5;
  const pool=UNITS.filter(u=>old(u)>=2);return(pool.length?pool:UNITS).slice().sort((a,b)=>acc(a)-acc(b)||old(b)-old(a))[0]}
// today's record: made when a step is started, so the topic stays the same all day whatever is answered in between
const rec=()=>(log.days[today()]||{}).p||null;
const unit=()=>{const p=rec();return p&&by[p.u]||pick()};
function begin(){const d=dayEntry();if(!d.p||!by[d.p.u])d.p={u:pick().id};save();return d.p}
/* ten questions: wrong ones first, then new ones, then the rest, taken in turn from the topic's items so a big item doesn't fill the round */
function ten(u){const out=[],rank=q=>needsReview(q)?0:stats[q.id]?2:1;
  for(const r of [0,1,2]){const ls=u.lists.map(l=>shuffle(l.filter(q=>rank(q)===r)));let more=true;
    while(more&&out.length<N){more=false;for(const l of ls){let q;while((q=l.shift())&&out.includes(q));if(q&&out.length<N){out.push(q);more=true}}}}
  return out}

const go={
  // the picture's place in the Course; under it, the button on to the next step
  pic(u){const p=begin(),first=u.id==="principles"&&!Object.keys(stats).length;p.pic=1;save();
    if(first){openLesson(1);setTimeout(()=>under(u),400);return}
    location.hash="#course";setTimeout(()=>{const h=head(u.pic);if(!h)return;openUp(h);holdAt(h);under(u)},90)},
  round(u){begin();practiseSet(ten(u),u.name,"plan.q."+u.id)},
  miss(){begin();practiseSet(shuffle(mistakes()).slice(0,N),"Your mistakes","plan.m")}};
const head=t=>[...document.querySelectorAll("#v-course h4.figt")].find(h=>{const c=h.cloneNode(true);c.querySelectorAll(".abx,.srcbtn").forEach(x=>x.remove());return c.textContent.replace(/\s+/g," ").trim().startsWith(t)});
function under(u){document.querySelectorAll("#v-course .plannext").forEach(x=>x.remove());const h=head(u.pic);if(!h)return;
  let n=h;while(n.nextElementSibling&&!n.nextElementSibling.matches("h4.figt"))n=n.nextElementSibling;n.insertAdjacentHTML("afterend",planNext())}
// a finished round of the plan (index.html, at the end of a round). A topic's round names its topic: another one may have been picked since, or midnight passed
function ended(at,right,n){if(at==="plan.m"){begin().m=[right,n];save();return}
  const id=at.slice(7),d=dayEntry();if(!by[id])return;plan().done[id]=today();if(!d.p||!by[d.p.u])d.p={u:id};if(d.p.u===id)d.p.q=[right,n];save()}

/* a full mock: in the last three weeks before the date (with no date: at any time), once 100 questions are seen and none was taken for five days */
function mockDay(left){if(plan().noMock===today()||rec())return null;const full=(log.mocks||[]).filter(m=>!m.set||(SETS[m.set]&&SETS[m.set].q.length>=100)),last=full.length?full[full.length-1].t:0;
  if(left!=null&&left>MOCKFROM||Q.filter(q=>stats[q.id]).length<MOCKSEEN||(Date.now()-last)/864e5<MOCKGAP)return null;
  const done=new Set(full.map(m=>m.set)),k=Object.keys(SETS).filter(k=>SETS[k].q.length>=115).find(k=>!done.has(k)),t=k?SETS[k].title||k:"A random mock exam";
  return[`Take ${k?t:"a random mock exam"}`,"115 questions, 3 hours, in one sitting. It shows which topics need more work.","Start the mock",()=>planGo.mock(k),null,null,["Not today: give me a topic",()=>{plan().noMock=today();save();renderToday()}]]}
const mockToday=()=>(log.mocks||[]).filter(m=>ymd(m.t)===today()&&(!m.set||(SETS[m.set]&&SETS[m.set].q.length>=100))).pop();

function today_(box,left){const p=rec()||{},u=unit(),mist=mistakes().length,fresh=!Object.keys(stats).length&&!(log.mocks||[]).length,steps=[],mk=mockDay(left),md=mockToday();
  const nDone=UNITS.filter(isDone).length,todo=UNITS.length-nDone,days=left==null?null:left-LASTWEEK,cap=left!=null?`${left} day${left===1?"":"s"} to your exam`:"";
  if(mk){stepCard(box,cap,"Today: a full mock exam","About 3 hours.",[mk]);topics();return}
  if(md&&!p.u){stepCard(box,cap,"Done for today: a full mock",`${md.pct}%. Its result lists what you missed.`,[["Then redo what you missed","Only the ones you got wrong.","Review the result",()=>planGo.last(md.set||"random"),null,null,["One more topic",more]]]);topics();return}
  if(mist||p.m)steps.push(["Your mistakes",p.m?`${mist?mist+" left on the list.":"None left."}`:`${mist>N?`${N} of ${mist}`:mist} question${mist===1?"":"s"} you got wrong before. ${Math.min(N,mist)} minute${mist===1?"":"s"}.`,p.m?(mist?"Another round":null):"Review mistakes",()=>go.miss(),p.m?`${p.m[0]} of ${p.m[1]} right`:null]);
  steps.push([`One picture: ${u.name}`,"In the course. 10 minutes: look, then say today's rules in your own words.",p.pic?"Open it again":fresh&&u.id==="principles"?"Open Lesson 1":"Open the picture",()=>go.pic(u),p.pic?"Opened":null]);
  const n=Math.min(N,u.qs.length);
  steps.push([`${n} questions on this topic`,`Read why after each one. ${Math.ceil(n*1.5/5)*5} minutes.`,p.q?"Another round":`Start the ${n} questions`,()=>go.round(u),p.q?`${p.q[0]} of ${p.q[1]} right`:null]);
  const all=steps.every(x=>x[4]),min=Math.ceil(((mist||p.m?Math.min(N,p.m?p.m[1]:mist):0)+12+n*1.5)/5)*5;
  const fit=!todo?"All topics done once. Now the weakest one comes back.":left==null?`Topic ${Math.min(nDone+(isDone(u)?0:1),UNITS.length)} of ${UNITS.length}.`
    :todo-(isDone(u)?0:1)>Math.max(0,days-1)?`${left} days, ${todo} topics left: the ones that count most come first.`:`Topic ${Math.min(nDone+(isDone(u)?0:1),UNITS.length)} of ${UNITS.length}. All fit before your last week.`;
  const past=Object.keys(log.days).filter(k=>k<today()&&log.days[k].a>0).sort().pop(),gap=past?Math.round((new Date(today()+"T12:00")-new Date(past+"T12:00"))/864e5):0;
  const back=gap>2&&!p.u?"Welcome back. Nothing piled up. ":"";
  stepCard(box,cap,all?"Done for today":u.name,all?"Close the site, and say today's rules out loud.":`${back}About ${min} minutes. ${fit}`,steps);
  box.insertAdjacentHTML("beforeend",`<div class="prules" data-noread><b>Today's rule${u.its.length>1?"s":""}</b><ul>${u.its.slice(0,2).map(it=>`<li><b>${esc(it[1].replace(/ \((OAP 1|Insurance Act).*$/,""))}</b> ${esc((typeof TOPICSHORT!=="undefined"&&TOPICSHORT[it[0]])||it[2])}</li>`).join("")}</ul></div>`);
  if(all)box.insertAdjacentHTML("beforeend",`<div class="rowbtns"><button class="btn ghost" type="button" data-pmore data-noabbr>One more topic</button></div>`);
  const m=box.querySelector("[data-pmore]");if(m)m.onclick=more;topics()}
function set(id){const d=dayEntry();d.p={u:id};save();renderToday();underNav($("#today"))}
function more(){const d=dayEntry(),was=d.p&&d.p.u;const next=UNITS.find(u=>u.id!==was&&!isDone(u))||UNITS.filter(u=>u.id!==was).sort((a,b)=>known(a)/a.qs.length-known(b)/b.qs.length)[0];set(next.id)}

/* every topic, closed under the day: what is done, and a tap makes one today's */
function topics(){let f=document.getElementById("planTopics");const was=f&&f.open;if(!f){f=document.createElement("details");f.id="planTopics";f.className="tfold";$("#today").after(f);
    f.addEventListener("click",e=>{const b=e.target.closest("[data-unit]");if(b)set(b.dataset.unit)})}
  f.hidden=false;const cur=rec()&&rec().u;f.innerHTML=`<summary><b>All ${UNITS.length} topics</b><span>${UNITS.filter(isDone).length} done. Tap one to study it today.</span></summary>`+
    TOPICS.map(t=>`<h3>${esc(t.name)} <small>${t.w}% of the exam</small></h3><div class="punits">${UNITS.filter(u=>u.d===t.d).map(u=>`<button type="button" class="punit" data-unit="${u.id}"${u.id===cur?' aria-current="true"':""}><span>${esc(u.name)}</span>${isDone(u)?`<i>✓ done</i>`:""}</button>`).join("")}</div>`).join("");f.open=!!was}
window.DAYPLAN={UNITS,today:today_,ended,pick,ten,hide(){const f=document.getElementById("planTopics");if(f)f.hidden=true}};
renderToday();
})();
