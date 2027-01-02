/* Today's plan (task 718): one topic a day, the same step list as the last 7 days (index.html stepCard).
   Built only from what the site has: a topic is a name, one picture of the Course and a list of the Map's items (topics.js), each item in exactly
   one topic. Its two rules are the Map's own lines (two topics of basics have lines of the course instead), its questions the ones "Test me" finds (ownQs in extras.js) and a few by id.
   What was done is kept in the study log (log.plan, log.days[day].p), so the backup file and "Erase my progress" cover it; nothing is sent. */
(()=>{
/* [id, subject, name, picture (its heading in the Course), the Map items: the first two are the day's rules], in study order: the subjects take turns */
const UNITS=[
 ["principles","gen","Six principles of insurance","Six principles to know by name",["Indemnity","Insurable interest","Utmost good faith","Subrogation","Contribution","Proximate cause","Salvage (insurer keeps what's left)"]],
 ["pays","auto","Which part of the car policy pays?","Which section pays for what",["Who pays what","3 · Liability","7 · Your car","OAP 1 on one page"]],
 ["types","hab","Owner, tenant or condo?","Which policy covers what",["Tenant · no building","Condo unit owner","Homeowners","Seasonal / secondary"]],
 ["words","gen","Peril, deductible, binder: the basic words","Peril or hazard?",["Peril vs hazard","Contract vs policy","Waiver vs estoppel","Assignment vs subrogation"],
  [["Deductible","The part of a claim you pay yourself. The insurer pays only what is over it."]]],
 ["market","gen","Who sells insurance?","Three ways insurance is sold",["Stock vs mutual","Facility Association","Broker vs agent vs direct writer","Lloyd's","MGA","Reinsurance","Loss ratio"]],
 ["fault","auto","Who is at fault?","Fault rules as the cars move",["Fault Determination Rules"]],
 ["property","com","A business and its property","A commercial package",["Building","Stock","Equipment","Co-insurance","Blanket","Equipment breakdown","Crime","Mortgagee","Loss payee"]],
 ["letters","hab","Home coverages, letters A to H","Coverages A to H",["A · The house","B · Garage, shed, fence","C · Belongings","D · Hotel after a loss","E · Liability","F · Guest's medical bills","G · Damage to others' things","H · Nanny or housekeeper"]],
 ["regulators","gen","Who regulates whom?","Who regulates what",["RIBO","FSRA","CCIR","CISRO","IBAO (not a regulator)","OmbudService"]],
 ["split","auto","Partly at fault: the sums","50% at fault",["6 · DCPD","DCPD = damage × % not at fault","49 · DCPD opt-out"]],
 ["cgl","com","Business liability (CGL)","Commercial liability (CGL) in four boxes",["CGL","Per claim / per occurrence","A · Injury and damage","B · Personal and advertising","C · Medical payments","D · Tenants' legal liability","Products-completed operations","Umbrella","Aggregate"]],
 ["water","hab","Water, and an empty home","Water damage: covered or not?",["Water trio","Material changes","Vacancy (often 30 days)"]],
 ["injuries","auto","You are hurt: accident benefits","Non-earner benefit",["4 · Accident benefits","Mandatory benefits (2026)","47R · Optional benefits"]],
 ["tell","auto","Changes and accidents: what to report","When a claim happens",[],
  [["A change","A new driver, a move or a new use of the car: tell the insurer promptly, in writing (OAP 1, 1.4)."],["An accident with injury or damage","Tell the insurer within 7 days, whoever was at fault (OAP 1, 1.4.4)."]]],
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
 ["travel","trv","Travel insurance","A trip, start to finish",["Emergency medical","Trip cancellation","Pre-existing and stability","Trip interruption","Baggage","Single vs multi-trip","Top-up","Visitors to Canada","Medical questionnaire","Call assistance first","Advisories","OHIP 153 days"]]
].map(([id,d,name,pic,items,own])=>({id,d,name,pic,items,own:own||[]}));
/* questions about a topic that no Map item finds, by id (task 718): read one by one; the other ones stay in mixed practice */
const MORE={
 words:"1t25r8i 57l03c 1ogfxl5 vk4ljp xy2v7h 18zsma7 hteyxq xaaio5 170tghf 3bm7qo onxo8y 1vusxbe 1fabf5d f3ux37 lvwalo x2pb9k 1kevoxd 1jr9f37 el39ks s9vljn zheccc",
 market:"nf3sez zkupza eir08 zf1y4p",
 regulators:"15xtsy4 1nm6abp cgs0pv",
 money:"1wacn2f wheljw 6i36cb 1xgdwhv",
 fair:"p6f9e7 ityxlx 8d4kir ptivhf 13x3tf6 myojw6 13op151 gahkln 66kvtf x34vtg 3kakad 5smjq9 1s37b18 1tfysp3",
 tell:"p7d5v3 xhhdgz 508pnb 17svv47 zm1ce4 1fz6yu8 1wc4roi cl0r5v li8vb 4aluwt fpil4m 1hp8isk 1yvkj0y 1vejht4 1i9j8y3 rt6x7w",
 law:"1xuwvc5 5qoofe 8goaco aftcgx",
 pays:"4ie0oo",
 injuries:"1cb4r21 6qzj7r 1qzc6c8 yps2mv",
 cgl:"1xo7eut u7qhqc 1sq737r 1jldak7 12q3k7y 1sr1av9 lkaske 1ou3kj7 1nqbmj3 7yaz4i",
 property:"1vyzwlk xul2t1 7rap82 somu9t x8m1du bgbwa 5zkdsb 194i3i6 z40w9q 1yddejp",
 claims:"5riywo",
 special:"ox9l22 a4clig",
 paid:"3ww3ic 1d75euf 1sfrvba 1owhded",
 forms:"15ycjfu 1sbzivv o4znsd",
 water:"nwupy1",
 types:"hq4ma 1aog54e 52jqyk",
 travel:"1gz3gdz o130so 19ixm4p vfc9s4"};
/* the question under each picture (task 838): practice questions whose answer the picture shows, chosen by hand, by id. Injuries has none: no practice question
   asks about its picture (the non-earner benefit), so that step is only looked at */
const PICQ={principles:"1rw30ps 1y8lwk8",pays:"u566c5 1og6wjo",types:"lqroy0 nd4fdk",words:"lvwalo 1qfikzt",market:"1i7myo4 z7hcaa",fault:"1rllpvl 1fsfe37",property:"qj69zf a4fr36",
 letters:"7efgyi 1msbsz7",regulators:"11hcidc 89s6h4",split:"fzzpl6 1x51btq",cgl:"9s2cfb 1crtryf",water:"p9pzmo 3pjuvq",tell:"17svv47 z5kpl6",money:"opdubq 1nz7bbg",closed:"xgfvuc 1l0s6xj",
 others:"v51nwt",forms:"1sd5dd1 1ecjn",fair:"gahkln myojw6",short:"15ytyu 1d43m95",claims:"1akk41o t0xjvl",paid:"1codgn a49qa5",opcf:"1t58p9e 1mll5if",special:"dcif6e 16zv932",
 law:"12t1j0j a6na6o",travel:"1ubww8k 16yrb8l"};
/* what to read for each subject, in order; the links are on Sources */
const READ={gen:"the RIB Act, then Reg. 991, then By-Law No. 3.",auto:"the OAP 1, section by section. Then FSRA's page on the July 2026 accident benefits.",hab:"one homeowners wording: coverages A to H, exclusions, conditions, special limits.",com:"Lesson 5. Learn the ideas, not one company's wording.",trv:"one travel medical wording: what it leaves out, and its rule on stable conditions."};
const LASTWEEK=7,N=10,MOCKGAP=5,MOCKFROM=21,MOCKSEEN=100;
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
const by=Object.fromEntries(UNITS.map(u=>[u.id,u]));
const item=(d,l)=>{for(const t of TOPICS)if(t.d===d)for(const g of t.groups)for(const it of g.items)if(it[0]===l)return it;return null};
UNITS.forEach(u=>{u.its=u.items.map(l=>item(u.d,l)).filter(Boolean);u.lists=u.its.map(it=>ownQs(it,u.d));if(MORE[u.id]){const x=new Set(MORE[u.id].split(" "));u.lists.push(Q.filter(q=>x.has(q.id)))}
  u.rules=u.its.slice(0,u.own.length?1:2).map(it=>[it[1].replace(/ \((OAP 1|Insurance Act).*$/,""),(typeof TOPICSHORT!=="undefined"&&TOPICSHORT[it[0]])||it[2]]).concat(u.own).slice(0,2);u.qs=[...new Set(u.lists.flat())];u.picq=(PICQ[u.id]||"").split(" ").map(id=>Q.find(q=>q.id===id)).filter(Boolean)});
const plan=()=>log.plan=log.plan||{done:{}},save=()=>store.set("ribo-log",log);
const known=u=>u.qs.filter(q=>{const s=stats[q.id];return s&&s.k>0}).length;
const isDone=u=>!!plan().done[u.id];
const ymd=t=>{const d=new Date(t);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const daysTo=()=>{const n=examDays($("#examDate").value);return n!=null&&n>=0?n:null};

const ago=t=>Math.round((new Date(today()+"T12:00")-new Date(ymd(t)+"T12:00"))/864e5);   // in calendar days
const fullMocks=()=>(log.mocks||[]).filter(m=>!m.set||(SETS[m.set]&&SETS[m.set].q.length>=100)),nSeen=()=>Q.filter(q=>stats[q.id]).length;
/* the days left for topics before the last week: a day with a full mock (mockDay below) takes no topic, and neither does a day already done */
function room(left){const p=rec(),full=fullMocks();let since=full.length?ago(full[full.length-1].t):99,seen=nSeen(),n=0;
  for(let k=0;k<left-LASTWEEK;k++){if(k===0&&p){if(p.q||since===0)continue}else if(k===0&&since===0)continue;
    else if(left-k<=MOCKFROM&&seen>=MOCKSEEN&&since+k>=MOCKGAP&&!(k===0&&plan().noMock===today())){since=-k;continue}
    n++;seen+=N}return n}
const fits=(todo,left)=>left==null||todo.length<=room(left);
/* the day's topic. All fit before the last week, or no date: in order. They don't fit: the days are shared between the subjects by their part of the exam
   (weight ÷ 1, 3, 5… as each gets a day, less for a subject you know, but never under half, so each big subject is in the first four), then the subject's next topic. Travel (5%) can't come before a big subject.
   All done: the lowest accuracy, not one of the last two days */
const unknown=u=>1-known(u)/u.qs.length;
/* second try (task 755): the subjects that come first, in two lists. A: the ones the learner tapped, until 20 questions there are answered since the tap
   (plan.at keeps the time and the totals of that moment, so older answers don't cancel it). B: from then on the answers since the tap decide, and in a subject
   that wasn't tapped all its answers do, from 20 questions: under 75% right (the exam's pass mark). null on a first try. Only the order changes */
const ENOUGH=20;
const totals=d=>{let s=0,c=0;Q.forEach(q=>{const x=q.d===d&&stats[q.id];if(x&&x.s){s+=x.s;c+=x.c}});return[s,c]};
function first(){if(plan().try!==2)return null;const on=plan().weak||[],A=[],B=[];
  TOPICS.forEach(({d})=>{const tap=on.includes(d),[t,s0,c0]=tap&&(plan().at||{})[d]||[0,0,0],n=Q.filter(q=>q.d===d&&stats[q.id]&&stats[q.id].s&&(!t||stats[q.id].l>t)).length,[s,c]=totals(d);
    if(n>=ENOUGH&&s>s0){if((c-c0)/(s-s0)<.75)B.push(d)}else if(tap)A.push(d)});return[A,B]}
/* what is still to study: the topics not done yet and, on a second try, those of a tapped subject that were done on a day before the tap (plan.again, until each is
   studied again or the answers there are good enough) */
const toStudy=()=>{const w=first(),f=w?w.flat():[],a=plan().again||[];return UNITS.filter(u=>!isDone(u)||f.includes(u.d)&&a.includes(u.id))};
function pick(){const todo=toStudy(),left=daysTo();
  if(todo.length){const w=first(),f=w&&w.flat(),lead=l=>w&&(l.find(u=>w[0].includes(u.d))||l.find(u=>w[1].includes(u.d)))||l[0];if(fits(todo,left))return lead(todo);
    const had={},unk=new Map(todo.map(u=>[u,unknown(u)]));TOPICS.forEach(t=>had[t.d]=UNITS.filter(u=>u.d===t.d&&!todo.includes(u)).length);
    const next=l=>{const score=t=>{const us=l.filter(u=>u.d===t.d);return us.length?t.w*Math.max(.5,us.reduce((a,u)=>a+unk.get(u),0)/us.length)/(2*had[t.d]+1):-1};
      const d=TOPICS.slice().sort((a,b)=>score(b)-score(a))[0].d,us=l.filter(u=>u.d===d);return us.find(u=>unk.get(u)>=.5)||us.slice().sort((a,b)=>unk.get(b)-unk.get(a))[0]};
    if(!f||!f.length)return next(todo);
    // second try: the topics the days left would get anyway, the learner's subjects first; one of them that would get no day at all gets one
    const none=f.filter(d=>!had[d]),l=[];let rest=todo.slice();for(let k=Math.max(1,room(left));k>0&&rest.length;k--){const u=next(rest);l.push(u);had[u.d]++;rest=rest.filter(x=>x!==u)}
    const add=none.filter(d=>!l.some(u=>u.d===d)).map(d=>todo.find(u=>u.d===d)).filter(Boolean);return lead(l.concat(add))}
  const acc=u=>{let a=0,c=0;u.qs.forEach(q=>{const s=stats[q.id];if(s){a+=s.s;c+=s.c}});return a?c/a:0},old=u=>(Date.now()-new Date(plan().done[u.id]+"T12:00"))/864e5;
  const pool=UNITS.filter(u=>old(u)>=2);return(pool.length?pool:UNITS).slice().sort((a,b)=>acc(a)-acc(b)||old(b)-old(a))[0]}
// today's record: made when a step is started, so the topic stays the same all day whatever is answered in between
const rec=()=>(log.days[today()]||{}).p||null;
const unit=()=>{const p=rec();return p&&by[p.u]||pick()};
function begin(){const d=dayEntry();if(!d.p||!by[d.p.u])d.p={u:pick().id};save();return d.p}
/* the picture's step in today's record: see = opened, pw = wrong answers, pic = 2 once one is right (1: opened on a day before task 838, which was enough then).
   While it is open, all its questions are kept out of the day's ten; once one is right, only the ones that were asked */
const mine=u=>{const p=rec();return p&&p.u===u.id?p:{}};
const kept=u=>{const p=mine(u);return p.pic?u.picq.slice(0,(p.pw||0)+1):u.picq};
const inTen=u=>{const k=kept(u);return u.qs.filter(q=>!k.includes(q))};
const asked=u=>{const r=store.get("ribo-round-run",null),ids=r&&r.of&&r.of.at==="plan.q."+u.id&&r.ids||[],l=u.picq.filter(q=>!ids.includes(q.id)),a=l.length?l:u.picq;return a[(mine(u).pw||0)%a.length]};
/* ten questions: wrong ones first, then new ones, then the rest, taken in turn from the topic's items so a big item doesn't fill the round */
function ten(u){const out=[],own=inTen(u),rank=q=>needsReview(q)?0:resting(q)?3:stats[q.id]?2:1;
  for(const r of [0,1,2,3]){const ls=u.lists.map(l=>shuffle(l.filter(q=>own.includes(q)&&rank(q)===r)));let more=true;
    while(more&&out.length<N){more=false;for(const l of ls){let q;while((q=l.shift())&&out.includes(q));if(q&&out.length<N){out.push(q);more=true}}}}
  return out}

/* a round of the plan left half-way: how many are answered, or 0 (the saved round, index.html saveRound) */
const half=at=>{const r=store.get("ribo-round-run",null);if(!r||!r.of||r.of.at!==at||!Array.isArray(r.ids)||r.i>=r.ids.length)return 0;return Math.max(r.i||0,(r.picks||[]).filter(x=>x!=null).length)};
const whole=at=>half(at)>=((store.get("ribo-round-run",null)||{}).ids||[0]).length;   // every question answered, only the score not opened yet
const goOn=()=>{begin();setMode("practice");location.hash="#practice";restoreRound();setTimeout(()=>underNav(document.querySelector("#quiz .qcard")),90)};
const go={
  // the picture's place in the Course; under it, the button on to the next step
  pic(u){const p=begin(),first=u.id==="principles"&&!Object.keys(stats).length;p.see=1;save();
    if(first){openLesson(1);setTimeout(()=>under(u),400);return}
    location.hash="#course";setTimeout(()=>{const h=head(u.pic);if(!h)return;openUp(h);holdAt(h);under(u)},90)},
  round(u){begin();practiseSet(ten(u),u.name,"plan.q."+u.id)},
  miss(){begin();practiseSet(shuffle(mistakes()).slice(0,N),"Your mistakes","plan.m")}};
const head=t=>[...document.querySelectorAll("#v-course h4.figt")].find(h=>{const c=h.cloneNode(true);c.querySelectorAll(".abx,.srcbtn").forEach(x=>x.remove());return c.textContent.replace(/\s+/g," ").trim().startsWith(t)});
function under(u){document.querySelectorAll("#v-course .plannext").forEach(x=>x.remove());document.querySelectorAll("#v-course .prules").forEach(x=>x.remove());const h=head(u.pic);if(!h)return;
  document.querySelectorAll("#v-course .picq").forEach(x=>x.remove());
  let n=h;while(n.nextElementSibling&&!n.nextElementSibling.matches("h2,h3,h4.figt,.traps,.onemin,.rowbtns,.pfold,.pfhint"))n=n.nextElementSibling;n.insertAdjacentHTML("afterend",rules(u)+planNext());   // right under the picture, not under the lesson's text after it
  if(u.picq.length&&!mine(u).pic){const b=document.createElement("div");b.className="picq";b.dataset.keys="";n.after(b);question(u,b)}}
/* one question under the picture, answered as in Practice: it counts there and on the mistakes list. Right: the step is done. Wrong: why, then the picture once more and the next question on it */
function question(u,box){const q=asked(u);if(!q)return;
  box.innerHTML=`<p class="pqh" data-noread>1 question on this picture</p><div class="qcard"><div class="qtext" data-noabbr></div><div class="opts" data-noabbr></div><div class="pqfb" hidden></div></div>`;
  const c=box.querySelector(".qcard"),opts=c.querySelector(".opts"),fb=c.querySelector(".pqfb");c.__q=q;c.querySelector(".qtext").textContent=q.q;
  shuffle([0,1,2,3]).forEach((oi,n)=>{const b=document.createElement("button");b.type="button";b.className="opt";b.dataset.oi=oi;b.innerHTML=`<span class="k">${"ABCD"[n]}</span><span></span>`;b.lastChild.textContent=q.o[oi];
    b.onclick=()=>{if(c.dataset.ans)return;const ok=oi===q.a;c.dataset.ans=ok?"1":"0";record(q,ok);const p=begin();if(p.u===u.id){if(ok)p.pic=2;else p.pw=(p.pw||0)+1}save();
      opts.querySelectorAll(".opt").forEach(x=>{x.disabled=true;if(+x.dataset.oi===q.a)x.classList.add("right")});if(!ok)b.classList.add("wrong");b.insertAdjacentHTML("beforeend",'<span class="yours">Your answer</span>');
      const letter=k=>opts.querySelector(`.opt[data-oi="${k}"] .k`).textContent,w=whyNot(q);fb.hidden=false;
      fb.innerHTML=`<div class="explain"><b class="${ok?"ok":"no"}"></b> <span></span></div>${ok?'<p class="pqok">✓ 1 of 1 right</p>':'<div class="rowbtns"><button class="btn pqgo" type="button" data-key-next>Look at the picture again</button></div>'}`;
      const ex=fb.querySelector(".explain"),sp=ex.querySelector("span");ex.querySelector("b").textContent=ok?"Correct.":"Not quite. Correct answer: "+q.o[q.a]+".";sp.textContent=w?w.main:q.e;if(w)ex.appendChild(whyNotList(w,q,oi,letter));sp.after(twLine(q,letter),calcLine(q));
      const nx=document.querySelector("#v-course .plannext");if(nx)nx.outerHTML=planNext();   // a wrong answer may have put "Your mistakes" on the day's list
      const go=fb.querySelector(".pqgo");if(go)go.onclick=()=>{question(u,box);const h=head(u.pic);openUp(h);holdAt(h);if(window.riboVoice)riboVoice.looked()};
      (go||fb.querySelector(".pqok")).scrollIntoView({block:"nearest"});ex.querySelector("b").scrollIntoView({block:"nearest"});
      if(window.riboVoice)riboVoice.answered(q,opts,b,ok)};opts.appendChild(b)})}
const rules=u=>`<div class="prules" data-noread><b>Today's rule${u.rules.length>1?"s":""}</b><ul>${u.rules.map(([t,x])=>`<li><b>${esc(t)}</b> ${esc(x)}</li>`).join("")}</ul></div>`;
// a finished round of the plan (index.html, at the end of a round). A topic's round names its topic: another one may have been picked since, or midnight passed
function ended(at,right,n){if(at==="plan.m"){begin().m=[right,n];save();return}
  const id=at.slice(7),d=dayEntry();if(!by[id])return;plan().done[id]=today();if(plan().again)plan().again=plan().again.filter(x=>x!==id);(plan().last=plan().last||{})[id]=[right,n];if(!d.p||!by[d.p.u])d.p={u:id};if(d.p.u===id)d.p.q=[right,n];save()}

/* a full mock: in the last three weeks before the date (with no date: at any time), once 100 questions are seen and none was taken for five days */
function mockDay(left){if(plan().noMock===today()||rec())return null;const full=fullMocks();
  if(left!=null&&left>MOCKFROM||nSeen()<MOCKSEEN||full.length&&ago(full[full.length-1].t)<MOCKGAP)return null;
  const done=new Set(full.map(m=>m.set)),k=Object.keys(SETS).filter(k=>SETS[k].q.length>=115).find(k=>!done.has(k)),t=k?SETS[k].title||k:"A random mock exam";
  return[`Take ${k?t:"a random mock exam"}`,"115 questions, 3 hours, in one sitting. It shows which topics need more work.","Start the mock",()=>planGo.mock(k),null,null,["Not today: give me a topic",()=>{plan().noMock=today();save();renderToday()}]]}
const mockToday=()=>(log.mocks||[]).filter(m=>ymd(m.t)===today()&&(!m.set||(SETS[m.set]&&SETS[m.set].q.length>=100))).pop();

function today_(box,left){const p=rec()||{},u=unit(),mist=mistakes().length,rest=mist?"":restLine(),fresh=!Object.keys(stats).length&&!(log.mocks||[]).length,steps=[],mk=mockDay(left),md=mockToday();
  const nDone=UNITS.filter(isDone).length,study=toStudy(),todo=study.length,again=isDone(u)&&study.includes(u),free=left==null?0:Math.max(1,room(left)),cap=left!=null?`${left} day${left===1?"":"s"} to your exam`:"";
  if(mk){stepSay(mk);stepCard(box,cap,"Today: a full mock exam","About 3 hours.",[mk]);topics();return}
  if(md&&!p.u){const redo=["Then redo what you missed","Only the ones you got wrong.","Review the result",()=>planGo.last(md.set||"random"),null,null,["One more topic",more]];stepSay(redo);stepCard(box,cap,"Done for today: a full mock",`${ownTxt(md)}. Its result lists what you missed.`,[redo]);topics();return}
  const hm=mist&&whole("plan.m")?0:half("plan.m"),hq=half("plan.q."+u.id);
  if(rest)steps.push(["Your mistakes",(p.m?`${p.m[0]} of ${p.m[1]} right. `:"")+LEAVES,hm?"Continue":null,goOn,rest]);
  else if(mist||p.m||hm)steps.push(["Your mistakes",hm?`${hm} answered so far.`:p.m?`${mist?mist+" left on the list.":"None left."}`:`${mist>N?`${N} of ${mist}`:mist} question${mist===1?"":"s"} you got wrong before. ${Math.min(N,mist)} minute${mist===1?"":"s"}.`,hm?"Continue":p.m?(mist?"Another round":null):"Review mistakes",()=>hm?goOn():go.miss(),p.m?`${p.m[0]} of ${p.m[1]} right`:null]);
  const one=u.picq.length>0;
  steps.push([`One picture: ${u.name}`,one&&p.see&&!p.pic?"Still open: 1 question under the picture.":`In the course. 10 minutes: look, then say today's rules in your own words.${one?" Under it: 1 question.":""}`,p.pic||p.see?"Open it again":fresh&&u.id==="principles"?"Open Lesson 1":"Open the picture",()=>go.pic(u),p.pic===2?"1 of 1 right":p.pic?"Opened":!one&&p.see?"Seen":null]);
  if(!one&&!p.pic)steps[steps.length-1].seen=true;   // nothing was asked, so no check mark
  const n=Math.min(N,inTen(u).length);
  steps.push([`${n} questions on this topic`,hq?`${hq} of ${n} answered.`:`Read why after each one. ${Math.ceil(n*1.5/5)*5} minutes.`,hq?"Continue":p.q?"Another round":`Start the ${n} questions`,()=>hq?goOn():go.round(u),p.q?`${p.q[0]} of ${p.q[1]} right`:null]);
  steps.forEach(x=>{x.auto=true;stepSay(x)});   // stepSay (index.html): what Read to me says for the line; auto: it may also start the step
  const all=steps.every(x=>x[4]),min=Math.ceil(((mist||p.m?Math.min(N,p.m?p.m[1]:mist):0)+12+n*1.5)/5)*5;
  const at=again?`Back again, because you tapped ${TOPICS.find(t=>t.d===u.d).name}.`:`Topic ${Math.min(nDone+(isDone(u)?0:1),UNITS.length)} of ${UNITS.length}.`;
  const fit=!todo?`All ${UNITS.length} topics studied once. Now the weakest one comes back.`:left==null?at:fits(study,left)?`${at} All fit before your last week.`
    :free===1?"The last study day before your last week.":`${free} study days for ${todo} topics, so each subject gets days by its part of the exam.`;
  const past=Object.keys(log.days).filter(k=>k<today()&&log.days[k].a>0).sort().pop(),gap=past?Math.round((new Date(today()+"T12:00")-new Date(past+"T12:00"))/864e5):0;
  const back=gap>1&&!p.u&&todo&&!again?`Next: topic ${nDone+1} of ${UNITS.length}. `:"";   // after days away: only what is next (task 755)
  stepCard(box,cap,all?"Done for today":u.name,all?"Close the site, and say today's rules out loud.":`${back}About ${min} minutes. ${back?fit.replace(at,"").trim():fit}`.trim(),steps);
  box.insertAdjacentHTML("beforeend",rules(u));
  if(all)box.insertAdjacentHTML("beforeend",`<div class="rowbtns"><button class="btn ghost" type="button" data-pmore data-noabbr>One more topic</button></div>`);
  const m=box.querySelector("[data-pmore]");if(m)m.onclick=more;topics()}
/* beside the exam date (task 755): first or second try, and on a second try the subjects that were hardest. Kept in log.plan, so the backup and "Erase" cover it */
function tries(){const r=document.getElementById("tryRow");if(!r)return;
  if(!r.firstChild){r.innerHTML=`<div class="tryset" role="group" aria-label="Which try is this?"><button type="button" data-try="1">First try</button><button type="button" data-try="2">Second try</button></div>
    <details class="tryweak"><summary id="tryAsk"></summary><div class="tryset" role="group" aria-labelledby="tryAsk">${TOPICS.map(t=>`<button type="button" data-weak="${t.d}">${esc(t.name)}</button>`).join("")}</div><p class="cap"></p></details>`;r.querySelector(".tryweak").open=!(plan().weak||[]).length;   // picked before: one line, so the day's first step stays near the top
    r.onclick=e=>{const b=e.target.closest("button");if(!b)return;const p=plan();if(b.dataset.try){if(b.dataset.try==="2"){p.try=2;r.querySelector(".tryweak").open=true}else delete p.try}
      else{const d=b.dataset.weak,w=p.weak||[];p.weak=w.includes(d)?w.filter(x=>x!==d):w.concat(d);p.again=(p.again||[]).filter(x=>by[x]&&by[x].d!==d).concat(w.includes(d)?[]:UNITS.filter(u=>u.d===d&&isDone(u)&&plan().done[u.id]!==today()).map(u=>u.id));(p.at=p.at||{})[d]=[Date.now(),...totals(d)]}save();renderToday()}}
  const two=plan().try===2,w=plan().weak||[];r.hidden=false;r.querySelectorAll("[data-try]").forEach(b=>b.setAttribute("aria-pressed",(b.dataset.try==="2")===two));
  r.querySelectorAll("[data-weak]").forEach(b=>b.setAttribute("aria-pressed",w.includes(b.dataset.weak)));r.querySelector(".tryweak").hidden=!two;
  r.querySelector("summary").textContent=w.length?"Hardest parts: "+TOPICS.filter(t=>w.includes(t.d)).map(t=>t.name).join(", "):"Which parts were hardest? Tap any.";
  r.querySelector(".cap").textContent=`They come first${rec()?", from your next topic":""}. After ${ENOUGH} different practice questions in a part, your answers here decide.`}
function set(id){const d=dayEntry();d.p={u:id};save();renderToday();underNav($("#today"));const h=$("#today .next");if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}
function more(){const d=dayEntry(),was=d.p&&d.p.u;const nx=pick(),next=nx.id!==was&&nx||UNITS.filter(u=>u.id!==was).sort((a,b)=>known(a)/a.qs.length-known(b)/b.qs.length)[0];set(next.id)}

const good=u=>{const l=(plan().last||{})[u.id];return !l||l[0]/l[1]>=.75};   // "done" from 75% right, the exam's pass mark; under it, "studied"
/* every topic, closed under the day: what is done, and a tap makes one today's */
function topics(){tries();let f=document.getElementById("planTopics");const was=f&&f.open;if(!f){f=document.createElement("details");f.id="planTopics";f.className="tfold";$("#today").after(f);
    f.addEventListener("click",e=>{const b=e.target.closest("[data-unit]");if(b)set(b.dataset.unit)})}
  f.hidden=false;const cur=rec()&&rec().u;f.innerHTML=`<summary><b>All ${UNITS.length} topics</b><span>${UNITS.filter(isDone).length} studied. Tap one to study it today.</span></summary>`+
    TOPICS.map(t=>`<h3>${esc(t.name)} <small>${t.w}% of the exam</small></h3><p class="pread">To read: ${esc(READ[t.d])}</p><div class="punits">${UNITS.filter(u=>u.d===t.d).map(u=>`<button type="button" class="punit" data-unit="${u.id}"${u.id===cur?' aria-current="true"':""}><span>${esc(u.name)}</span>${isDone(u)?`<i${good(u)?"":' class="half"'}>✓ ${good(u)?"done":"studied"}</i>`:""}</button>`).join("")}</div>`).join("")+
    `<p class="pread">These topics use ${new Set(UNITS.flatMap(u=>u.qs)).size} of the ${Q.length} questions. The rest are in mixed practice.</p>`;f.open=!!was}
window.DAYPLAN={UNITS,inTen,today:today_,ended,pick,ten,hide(){["planTopics","tryRow"].forEach(i=>{const f=document.getElementById(i);if(f)f.hidden=true})}};
renderToday();
})();
