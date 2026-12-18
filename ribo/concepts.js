/* Concept pictures (tasks 179 / 184): principles with no numbers, as numbered steps. The principle's name is the picture's title,
   on screen from step 1. Every line comes from the site's own glossary (topics.js) or the matched questions' own explanations;
   each concept shows only when the question's own words name it. Read by pics.js through STEPS.concept(q). */
(function(){
const S=window.STEPS;if(!S)return;const esc=S.esc;
const K={a:"wa",b:"wb",pot:"wp",none:"wn"};
// a row of boxes: [text, who] (who: a purple, b coral, pot grey, none dashed); "→" between when arrows
const row=(items,arrows)=>`<div class="sprow" style="align-items:stretch">${items.map(([t,w],k)=>(k&&arrows?'<span class="sparr2" aria-hidden="true">→</span>':"")+
  `<div class="spx ${K[w]||"wp"}" style="flex:1 1 0;min-width:0;padding:4px 6px">${esc(t)}</div>`).join("")}</div>`;
const gap='<div style="height:6px"></div>';
const txt=q=>q.q+" "+q.o[q.a];

// Batch D families: the glossary group (topics.js h), which of its items are boxes (idx), and a regex per box tested on the KEY only.
const FAMS=[
 {id:"home",h:"Coverages A to H",title:"HOME COVERAGES: A–D your property · E–H others",area:q=>q.d==="hab",idx:[0,1,2,3,4,5,6,7],
  skip:/vacant|unoccupied|seasonal|secondary|percentage|limit is/i,keys:[/\bCoverage A\b/i,/\bCoverage B\b|\bdetached\b/i,/\bCoverage C\b|personal property|\bcontents\b/i,/\bCoverage D\b|additional living|\bALE\b|fair rental/i,
        /\bCoverage E\b|legal liability|personal liability/i,/\bCoverage F\b|voluntary medical/i,/\bCoverage G\b|voluntary payment/i,/\bCoverage H\b|residence employee/i],cols:2},
 {id:"oap",h:"OAP 1 sections",title:"OAP 1: SECTIONS 3 TO 7",area:q=>q.d==="auto"||q.law==="oap",idx:[0,1,2,3,4],
  skip:/\bfault\b|snowmobile|\bATV\b|off-road|\bboat/i,keys:[/third[- ]party liability|\bSection 3\b|^Liability\b/i,/accident benefits?\b|\bSection 4\b/i,/uninsured automobile|\bSection 5\b/i,/\bDC-?PD\b|direct compensation|\bSection 6\b/i,
        /\bSection 7\b|\bcollision\b|\bcomprehensive\b|all perils|specified perils/i],cols:1},
 {id:"cgl",h:"Liability side",title:"CGL: COVERAGES A TO D, AND MORE",area:q=>q.d==="com",idx:[1,2,3,4,5,6],
  keys:[/\bCoverage A\b|bodily injury and property damage/i,/\bCoverage B\b|personal and advertising/i,/\bCoverage C\b|medical payments/i,/\bCoverage D\b|tenants'? legal liability/i,
        /products[- ]completed/i,/\bumbrella\b|excess liability/i],cols:2},
 {id:"bizprop",h:"Property side",title:"BUSINESS PROPERTY: what's insured",area:q=>q.d==="com",idx:[0,1,2,5,6,7,8,4],skip:/builders.? risk|floater|contingent|dependent property|cyber/i,
  keys:[/\bbuilding\b/i,/\bequipment\b(?! breakdown)|\bmachinery\b/i,/\bstock\b|\binventory\b/i,/business interruption/i,/extra expense/i,/equipment breakdown|\bboiler/i,
        /\bcrime\b|fidelity|employee dishonesty|\b3-D\b/i,/\bblanket\b/i],cols:2},
 {id:"rules",h:"Broker rules",title:"BROKER RULES",area:q=>q.d==="gen"&&!q.law,skip:/principal broker/i,idx:[1,2,3,4,5,6,8,0],
  keys:[/\btrust\b/i,/conflict of interest/i,/tied selling/i,/negative option/i,/\bPIPEDA\b/i,/\bCASL\b|anti-spam/i,/continuing education/i,/\bsupervis/i],cols:2}];
const famGroup=F=>{try{for(const d of TOPICS)for(const g of d.groups)if(g.h===F.h)return g}catch(e){}return null};
function famHit(F,q){const g=famGroup(F);if(!g)return null;const a=q.o[q.a];
  // only a key that plainly names one box: not "No…", "not", a list ("A, B and C", "…; …", "then") or the family's own exceptions
  if(/^No\b|\bnot\b|;|\bthen\b/i.test(a)||/\b[A-H],? (and|or) [A-H]\b|\b[A-H], [A-H]\b/.test(a)||F.skip&&F.skip.test(q.q+" "+a))return null;const hits=F.keys.map((re,k)=>re.test(a)?k:-1).filter(k=>k>=0);
  return hits.length===1&&g.items[F.idx[hits[0]]]?hits[0]:null}
function famGrid(F,g,on){const cells=F.idx.map((ix,k)=>[g.items[ix][0],on<0?"pot":k===on?"a":"none"]);let h="";
  for(let k=0;k<cells.length;k+=F.cols)h+=(k?'<div style="height:4px"></div>':"")+row(cells.slice(k,k+F.cols));return h}

/* Batch E: accident benefits, "which benefit" (task: AB pictures). Every line is from the checked SABS line list (SABS O. Reg. 34/10
   key file, FSRA's July 2026 Q&A, and OAP 1 where the law file is silent). No dollar figure for a benefit the optional coverage fixes.
   Boxes: 0-2 stay mandatory; 3-8 are optional since July 1, 2026. Shown only for the questions mapped below (by qid). */
const ABBOX=["Medical","Rehabilitation","Attendant care","Income replacement","Non-earner","Caregiver","Housekeeping","Death & funeral","Other optional"];
const ALLOPT=[3,4,5,6,7,8],MAND=[0,1,2];
// id: [unused, line, cite, boxes, deadline chip]
const ABL={
 "mandatory-core":["","Medical, rehabilitation and attendant care are the only accident benefits that stay mandatory on every Ontario auto policy.","SABS s. 2 (1.0.1)",MAND],
 "optional-rule":["","Optional benefits (Parts II, IV, V and VI) apply only to the named insured, spouse, dependants and listed drivers, and change only in writing.","SABS s. 2 (1.0.1)–(1.0.4)",ALLOPT],
 "buy-time":["","Optional benefits can be bought any time before an accident for which a benefits application is made.","SABS s. 20.1 (3); s. 28 (3)",ALLOPT],
 "income-replacement":["","Income replacement is paid weekly: the lesser of 70% of gross income (less other income assistance) and the optional benefit's cap. The first week is not paid.","SABS ss. 6, 7 (1)–(2)",[3]],
 "irb-test":["","Income replacement for the first 104 weeks needs a substantial inability to do your own job; after that, a complete inability to do any job you are suited for. These rules are for people under 65.","SABS s. 6 (1), (2) (b); s. 7 (1)",[3]],
 "non-earner":["","Non-earner benefit: a weekly amount fixed by the option, for a complete inability to carry on a normal life. Not for the first 4 weeks, not before age 18, and for at most 104 weeks.","SABS s. 12",[4]],
 "caregiver":["","Caregiver benefit: reasonable care costs up to a weekly amount fixed by the option (for the first person, and for each extra person), for up to 104 weeks.","SABS s. 13",[5]],
 "election":["","If you qualify for income replacement, non-earner and caregiver, you choose one, and have 30 days to choose.","OAP 1 s. 4.2.2",[3,4,5],"30 days to choose"],
 "medical-rehab-standard":["","Standard limit, for an injury that is not minor: up to $65,000 plus HST for medical, rehab and attendant care together, for any one accident.","SABS s. 18 (3) (a)",MAND],
 "mig":["","For a predominantly minor injury, medical and rehab are capped at $3,500 plus HST, less amounts paid under the Minor Injury Guideline.","SABS s. 18 (1)",[0,1]],
 "catastrophic":["","Catastrophic impairment: up to $1,000,000 plus HST for medical, rehab and attendant care; attendant care up to $6,000 a month.","SABS s. 18 (3) (b); s. 19 (3)",MAND],
 "attendant-care":["","Attendant care: reasonable aide or facility costs, up to $3,000 a month plus HST if not catastrophic, $6,000 if catastrophic, based on the Form 1 hours.","SABS s. 19 (1)–(3)",[2]],
 "time-limit-medical":["","Time limit: 260 weeks after the accident for adults; until the 28th birthday if under 18 at the accident. No limit if catastrophic, or if the para. 4 or 5 option was bought.","SABS s. 20 (1)–(2)",MAND],
 "opt-130k":["","The optional $130,000 benefit raises the medical, rehab and attendant care limit for an injury that is not catastrophic from $65,000 to $130,000 plus HST.","SABS s. 28 (1) para. 3",MAND],
 "opt-no-time-limit":["","Para. 4 option: $1,000,000 plus HST if not catastrophic, $2,000,000 plus HST if catastrophic, with no time limit; attendant care up to $6,000 a month.","SABS s. 28 (1) para. 4; s. 28 (7)",MAND],
 "death":["","Death benefit: paid if death is within 180 days, or within 156 weeks if the person was continuously disabled. The amount is fixed by the option.","SABS s. 26 (1)–(2)",[7]],
 "funeral":["","Funeral benefit: funeral expenses up to the amount fixed by the optional benefit.","SABS s. 27",[7]],
 "housekeeping":["","Housekeeping benefit: extra costs, up to the option amount, if you cannot do your usual housekeeping; for 104 weeks unless catastrophic.","SABS s. 23",[6]],
 "incomplete-10":["","If the application is incomplete or unsigned, the insurer must say what is missing within 10 business days. Nothing is paid until it is fixed.","SABS s. 32 (6), (8)",[],"10 business days"],
 "limits-4.3":["","Income replacement, non-earner, education, visitor and housekeeping benefits are not paid to someone driving uninsured, unlicensed, as an excluded driver, or without the owner's consent.","OAP 1 s. 4.3",[3,4,6,8]],
 "payment-times":["","Payment times: attendant care, 10 business days after a complete assessment; weekly benefits, 10 business days; death, funeral, education and visitors, 30 days.","OAP 1 s. 4.2.1",[2],"10 business days"],
 "no-fault":["","No-fault: your own insurer pays accident benefits, whoever caused the accident.","OAP 1 s. 4.1",[0,1,2,3,4,5,6,7,8]]};
// extra steps, from the line list's own notes, shown once per question that maps to the line
const ABX={
 "optional-rule":["Renewals keep the old benefits and amounts until the named insured and the insurer agree in writing to change them.","SABS s. 2 (1.0.2)",ALLOPT],
 "caregiver":["Changed July 1, 2026: caregiver and housekeeping were mandatory and for catastrophic impairment only. Now they are optional, and the standard covers all impairments.","SABS s. 13; FSRA Q&A",[5,6],"ch"],
 "housekeeping":["Changed July 1, 2026: caregiver and housekeeping were mandatory and for catastrophic impairment only. Now they are optional, and the standard covers all impairments.","SABS s. 13; FSRA Q&A",[5,6],"ch"],
 "mig":["Exception: a pre-existing condition, documented before the accident, with compelling evidence from a health practitioner.","SABS s. 18 (2)",[0,1]],
 "catastrophic":["The July 1, 2026 changes did not alter the definition of catastrophic impairment.","FSRA Q&A",MAND]};
// per-question: qid → line ids (from the checked map; exam2#70 and law#129 are one question), plus a question-only step
const ABQ={iv680i:["mandatory-core","optional-rule"],"307hi4":["mig"],ni21r9:["income-replacement"],"1uocj1":["optional-rule"],xqvwe4:["no-fault"],"1al1xa9":["no-fault"],
 hzd9p0:["optional-rule"],q9cb3y:["income-replacement","optional-rule"],"1obsfhu":["catastrophic"],"16z0h8n":["mig"],"33puo":["mandatory-core"],fr1jbf:["optional-rule"],"14wdg2l":["optional-rule"],
 f1d97h:["attendant-care","payment-times"],"1a198ha":["non-earner"],bay5r1:["death"],h22cdw:["time-limit-medical"],"3lyapt":["incomplete-10"],lrfowg:["medical-rehab-standard","opt-130k"],
 "1yargb7":["income-replacement","limits-4.3"],"1h3svr0":["income-replacement"],v8rg3m:["caregiver"],l94syh:["optional-rule"],"1utfbkj":["optional-rule"],r8ye9m:["caregiver","optional-rule"],
 zc4jm2:["optional-rule","income-replacement"],"1853mto":["optional-rule"],"1g58n31":["optional-rule","income-replacement"],"17kq9oe":["optional-rule"],vf38i4:["optional-rule"],"1cxg09u":["optional-rule"],
 "1p5o9u9":["caregiver","housekeeping"],"10v060x":["caregiver","housekeeping"],"7285kt":["caregiver","housekeeping"],"1najdui":["catastrophic"],ydjd0p:["caregiver"],"1dtfg45":["optional-rule"],
 z2vya5:["income-replacement"],"1ca0kc5":["optional-rule"],z51gzg:["optional-rule"],"1py583p":["optional-rule","income-replacement","death","funeral"],"1jxu7ey":["mandatory-core","attendant-care"],
 "1ib4pic":["optional-rule","income-replacement"],"19ui883":["optional-rule","income-replacement"],pyt7eh:["optional-rule","income-replacement"],"4mg027":["income-replacement"],xm7izk:["irb-test"],
 "6nic8q":["income-replacement","irb-test"],"1cb4r21":["non-earner"],y2g35o:["caregiver"],fuzgc5:["income-replacement","caregiver","election"],"1vcmvbs":["mig"],"1epv3kv":["opt-no-time-limit","attendant-care"],
 "1q2t3xa":["attendant-care"],"1g8731k":["time-limit-medical"],"12ndk53":["time-limit-medical","opt-no-time-limit"],cjk7w2:["catastrophic","opt-no-time-limit"],"1qzc6c8":["death"],
 "1suampd":["incomplete-10"],"10j7p71":["attendant-care","payment-times"],ovxu3b:["income-replacement","limits-4.3"],qu4zvt:["buy-time"]};
const ABQX={ni21r9:["The cap is the amount of the optional benefit the client bought, not a dollar figure set in the SABS.","SABS s. 7 (1)",[3]],
 "1epv3kv":["For the para. 3, 4 and 5 options, no attendant care benefit is payable for a minor injury.","SABS s. 28 (6)",[2]]};
const abq=q=>{try{return typeof qid==="function"?ABQ[qid(q.q)]:null}catch(e){return null}};
function abGrid(on){const w=k=>on===-1?"pot":on.includes(k)?"a":"none",b=t=>`<div class="abbd">${t}</div>`;
  return b("MANDATORY")+row(MAND.map(k=>[ABBOX[k],w(k)]))+gap+b("OPTIONAL since July 1, 2026")+row([3,4,5].map(k=>[ABBOX[k],w(k)]))+'<div style="height:4px"></div>'+row([6,7,8].map(k=>[ABBOX[k],w(k)]))}
const abChip=t=>t?`<div class="abchip">⏱ ${esc(t)}</div>`:"";
function abSteps(q){const ids=abq(q),st=[{cap:"Since July 1, 2026, only medical, rehabilitation and attendant care stay mandatory; the other accident benefits are optional (SABS s. 2 (1.0.1))",html:abGrid(-1)}],seen=new Set();
  const xs=[];for(const id of ids){const L=ABL[id];st.push({cap:`${L[1]} (${L[2]})`,html:abChip(L[4])+abGrid(L[3])});
    const X=ABX[id];if(X&&!seen.has(X[3]||id)){seen.add(X[3]||id);xs.push({cap:`${X[0]} (${X[1]})`,html:abGrid(X[2])})}}
  st.push(...xs);
  const Y=ABQX[qid(q.q)];if(Y)st.push({cap:`${Y[0]} (${Y[1]})`,html:abGrid(Y[2])});
  return st}
{const c2=document.createElement("style");c2.textContent=`.sp .abbd{display:inline-block;font:800 11px/1.2 var(--body,system-ui,sans-serif);letter-spacing:.06em;border:1.5px solid currentColor;border-radius:999px;padding:2px 8px;margin:2px 0 4px;color:var(--ink)} .sp .abchip{display:inline-block;font:700 13px/1.2 var(--body,system-ui,sans-serif);border-radius:6px;padding:3px 8px;margin:0 0 6px;background:var(--ink);color:var(--card,#fff)}`;document.head.appendChild(c2)}

const C=[
/* Batch E first: an accident benefits question gets this picture, not a family or concept one */
{id:"ab",title:"ACCIDENT BENEFITS: MANDATORY · OPTIONAL",test:q=>!!abq(q),steps:abSteps},
/* 3. Occurrence vs claims-made: topics.js "Occurrence vs claims-made". */
{id:"occ",title:"OCCURRENCE: when it happens · CLAIMS-MADE: when it's claimed",
 test:q=>/claims[- ]made|occurrence[- ](form|basis|based|policy|wording|trigger)/i.test(txt(q)),
 steps:()=>[
  {cap:"Occurrence: covers injury or damage that HAPPENS during the policy, whenever the claim comes",html:row([["Before","none"],["Policy period: the injury or damage happens ✓","a"],["Claim comes later: still covered","pot"]])},
  {cap:"Claims-made: covers claims MADE during the policy, for work after the retroactive date",html:row([["Retroactive date → work","pot"],["Policy period: the claim is made ✓","b"],["Claim made after: not covered, unless an extended reporting period was bought","none"]])}]},

/* 1. E&O: topics.js "E&O" entries: professional liability for a broker's own mistakes, such as forgetting an endorsement the
   client asked for; and for mistakes in advice or services (brokers, accountants, consultants). Q#236: clients can hold brokers
   liable for errors. Not on the questions about the E&O a brokerage must carry (By-Law No. 3, Reg. 991). */
{id:"eo",title:"E&O = insurance for the broker's own mistakes",
 test:q=>/\bbroker(age)?\s+(forgets|forgot|makes a mistake|made a mistake|placed the wrong|failed to)/i.test(q.q)&&!/supervis/i.test(txt(q))&&!/By-Law|Reg\. 991|deductible|equity|minimum/i.test(q.q),
 steps:()=>[
  {cap:"The broker makes a mistake, such as forgetting an endorsement the client asked for",html:row([["Broker","b"],["Mistake: the cover is missing","none"]],true)},
  {cap:"The client's loss is not covered, and the client can hold the broker liable for the error",html:row([["Client's loss","pot"],["Broker liable","b"]],true)},
  {cap:"E&O is professional liability insurance for the broker's own mistakes",html:row([["Broker","b"],["E&O insurer","a"]],true)}]},
{id:"eo-pro",title:"E&O = insurance for mistakes in advice or services",
 test:q=>/faulty advice|design flaw|bad advice|professional liability|\bE&O\b|errors and omissions/i.test(txt(q))&&/consultant|accountant|engineer|architect|firm|business|lawyer|advice/i.test(q.q)&&!/By-Law|Reg\. 991|brokerage|deductible|equity|claims-made|occurrence|three claims/i.test(q.q),
 steps:()=>[
  {cap:"A professional gives advice or a service, and makes a mistake",html:row([["Professional","b"],["Mistake in advice or service","none"]],true)},
  {cap:"The client loses money because of the mistake",html:row([["Client's loss","pot"],["Professional liable","b"]],true)},
  {cap:"E&O (professional liability) covers mistakes in advice or services, such as for brokers, accountants and consultants",html:row([["Professional","b"],["E&O insurer","a"]],true)}]},

/* 2. ACV: topics.js "RC vs ACV": replacement cost pays to replace with new items of like kind and quality; actual cash value is
   replacement cost minus depreciation. */
{id:"acv",title:"ACV = replacement cost − depreciation",
 test:q=>/actual cash value|\bACV\b|replacement cost|depreciat/i.test(txt(q))&&!/DC-PD|at fault|collision|overtak|guaranteed replacement|deductible|aftermarket|not factory|\bowes?\b|\bloan\b|\bgap\b/i.test(q.q)&&!/abandon|salvage/i.test(q.e||""),
 steps:()=>[
  {cap:"Replacement cost: the price to replace with new items of like kind and quality",html:row([["Replacement cost (new)","a"]])},
  {cap:"Depreciation: the part of that value already used up",html:`<div class="sprow"><div class="spx wa" style="flex:.7 1 0">Still there</div><div class="spx wb" style="flex:.3 1 0">Depreciation</div></div>`},
  {cap:"Actual cash value = replacement cost minus depreciation",html:`<div class="sprow"><div class="spx wa" style="flex:.7 1 0">ACV</div><div class="spx wn" style="flex:.3 1 0">− depreciation</div></div>`}]},

/* 5. Broker vs agent vs direct writer: topics.js. */
{id:"agent",title:"BROKER works for the client · AGENT works for the insurer",
 test:q=>/captive|direct writer|exclusive agent|between a broker and an? (agent|captive)/i.test(q.q)&&!/Reg\. 991|misconduct/i.test(q.q+" "+(q.e||"")),
 steps:()=>[
  {cap:"A broker works for the client and places business with many insurers (licensed by RIBO)",html:row([["Client","b"],["Broker","b"]],true)+gap+row([["Insurer 1","a"],["Insurer 2","a"],["Insurer 3","a"]])},
  {cap:"An agent works for the insurer; a captive agent sells only one company (licensed by FSRA)",html:row([["One insurer","a"],["Agent","a"],["Client","pot"]],true)},
  {cap:"A direct writer is an insurer selling straight to the public through its own staff, phone or website",html:row([["Insurer","a"],["Public","pot"]],true)}]},

/* 6. Negligence: Q#92's explanation lists the four: a duty of care, a breach, causation and actual damage. For "not negligent"
   stems: liability coverage pays only when the insured is legally liable (exam1#47, exam3#44, exam3#66 explanations). */
{id:"neg",title:"NEGLIGENCE = duty + breach + causation + damage",
 test:q=>/duty of care|\bcausation\b/i.test(txt(q))&&/negligen/i.test(txt(q))||/\b(was not|wasn't|no one was) negligent\b|without negligence/i.test(txt(q)),
 steps:q=>{const four=w=>row([["Duty of care",w],["Breach of it",w],["Causation",w],["Actual damage",w]]);
  const st=[{cap:"Negligence needs all four: a duty of care, a breach of that duty, causation and actual damage",html:four("a")}];
  if(/\b(was not|wasn't|no one was) negligent\b|without negligence/i.test(txt(q))){
   st.push({cap:"Here: not negligent. So there is no legal liability",html:four("none")});
   st.push({cap:"Liability coverage pays only when the insured is legally liable, so look for cover that pays without it",html:row([["Liability: needs legal liability","none"],["The answer: "+q.o[q.a],"a"]])})}
  return st}},

/* 7. Peril vs hazard: topics.js "Peril vs hazard"; morale hazard (carelessness or indifference because insurance exists) from
   exam3#49's explanation, shown only when the question names morale. Not where the explanation groups carelessness with moral. */
{id:"hazard",title:"PERIL causes the loss · HAZARD makes it likelier",
 test:q=>(/\b(physical|moral|morale) hazard\b/i.test(q.o[q.a])||/^which is an? (MORAL|PHYSICAL|MORALE) hazard\b|example of an? (physical|moral|morale) hazard|which of these is an? .?peril/i.test(q.q)||/\bperil rather than a hazard\b|\bhazard rather than a peril\b/i.test(q.q))&&!/grouped with moral/i.test(q.e||""),
 steps:q=>{const k=(/\b(physical|moral|morale) hazard\b/i.test(q.o[q.a])?q.o[q.a]:q.q).toLowerCase(),mor=/morale/i.test(q.q+" "+q.o.join(" ")),hit=x=>k.includes(x);
  const boxes=w=>row([["Physical hazard: a thing (oily rags, bad wiring)",w("physical hazard")],["Moral hazard: a person's dishonesty",w("moral hazard")]].concat(mor?[["Morale hazard: carelessness because insurance exists",w("morale hazard")]]:[]));
  return [
   {cap:"A peril causes the loss: fire, theft, wind, lightning",html:row([["Peril = the cause",/hazard/.test(k)?"b":"a"]])},
   {cap:"A hazard makes a loss more likely or worse",html:boxes(()=>"pot")},
   {cap:`The answer: ${q.o[q.a]}`,html:boxes(x=>hit(x)&&!(x==="moral hazard"&&hit("morale"))?"a":"pot")}]}},

/* Batch B. 4. Named perils vs all risks: topics.js "Basic form: named perils" (covers only the perils listed, such as fire, wind and
   theft; narrowest) and "Comprehensive form: all risks" (everything is covered unless the policy excludes it; widest). */
{id:"perils",title:"NAMED PERILS = only the list · ALL RISKS = all but the exclusions",
 test:q=>/named perils?|all[- ]risks?|basic form|comprehensive form|broad form/i.test(txt(q))&&!/floater|vanish/i.test(txt(q)),
 steps:q=>[
  {cap:"Named perils (basic form): only the perils listed in the policy, such as fire, wind and theft. Narrowest",html:row([["Fire ✓","a"],["Wind ✓","a"],["Theft ✓","a"],["Not on the list ✗","none"]])},
  {cap:"All risks (comprehensive form): everything is covered unless the policy excludes it. Widest",html:row([["Everything not excluded ✓","b"],["Exclusions ✗","none"]])}].concat(/broad/i.test(txt(q))?[
  {cap:"Broad form, the middle option: all risks on the building, named perils on the contents",html:row([["Building: all risks","b"],["Contents: named perils","a"]])}]:[])},

/* 12. Utmost good faith and 8. material fact: topics.js "Utmost good faith": both sides must be honest; the client must disclose
   every material fact (anything that would change the insurer's decision or price); hiding one can void the policy. */
{id:"faith",title:"UTMOST GOOD FAITH = both sides must be honest",
 test:q=>/utmost good faith|uberrimae/i.test(txt(q))&&!/accident benefits|OAP 1/i.test(txt(q)+" "+(q.e||"")),
 steps:()=>[
  {cap:"Both sides must be honest: the client and the insurer",html:row([["Client: honest","b"],["Insurer: honest","a"]],true)},
  {cap:"The client must disclose every material fact: anything that would change the insurer's decision or price",html:row([["Client","b"],["Every material fact","pot"],["Insurer","a"]],true)},
  {cap:"Hiding one can void the policy",html:row([["Fact hidden","none"],["Policy can be void","b"]],true)}]},
{id:"material",title:"MATERIAL FACT = it would change the insurer's decision or price",
 test:q=>/material fact|misrepresent|non-?disclos|conceal/i.test(txt(q))&&!/material change|RIBO|misconduct/i.test(q.q)&&!/accident benefits|OAP 1/i.test(txt(q)+" "+(q.e||"")),
 steps:()=>[
  {cap:"The client knows a fact about the risk",html:row([["Client","b"],["A fact","pot"]],true)},
  {cap:"Would it change the insurer's decision or price? Then it is material, and the client must disclose it",html:row([["Changes the decision or price?","pot"],["Yes: MATERIAL, disclose it","a"]],true)},
  {cap:"Hiding a material fact can void the policy",html:row([["Material fact hidden","none"],["Policy can be void","b"]],true)}]},

/* 9. Insurable interest: topics.js: you can only insure something whose loss would cost you money; for property, that interest
   must exist at the time of the loss. */
{id:"interest",title:"INSURABLE INTEREST = its loss would cost you money",
 test:q=>/insurable interest/i.test(txt(q)),
 steps:()=>[
  {cap:"You can only insure something whose loss would cost you money",html:row([["Owner","b"],["House lost = money lost ✓","a"]],true)},
  {cap:"Someone whose pocket is not hit by the loss has no insurable interest",html:row([["Stranger","pot"],["House lost = no money lost ✗","none"]],true)},
  {cap:"For property, that interest must exist at the time of the loss",html:row([["At the time of the loss: still has the interest?","a"]])}]},

/* 10. Indemnity: topics.js: after a covered loss the client is put back where they were before, no better and no worse; nobody
   should profit from a claim. */
{id:"indemnity",title:"INDEMNITY = back where you were, no better, no worse",
 test:q=>/\bindemnit/i.test(txt(q))&&!/indemnity (period|limit|agreement)|hold harmless|surety|obligee/i.test(q.q),
 steps:()=>[
  {cap:"Before the loss: where the client was",html:`<div class="sprow"><div class="spx wa" style="flex:1 1 0">Before the loss</div></div>`},
  {cap:"A covered loss takes part of it away",html:`<div class="sprow"><div class="spx wa" style="flex:.6 1 0">Left</div><div class="spx wn" style="flex:.4 1 0">Loss</div></div>`},
  {cap:"The claim puts the client back where they were: no better, no worse. Nobody should profit from a claim",html:`<div class="sprow"><div class="spx wa" style="flex:.6 1 0">Left</div><div class="spx wb" style="flex:.4 1 0">Paid back</div></div><p class="spk">Not more than the line before the loss: no profit.</p>`}]},

/* 11. Subrogation: topics.js: after paying a claim, the insurer steps into the client's shoes and can sue whoever caused the loss to
   get its money back; the client must not give that right away. */
{id:"subro",title:"SUBROGATION = the insurer steps into the client's shoes",
 test:q=>/subrogat/i.test(txt(q))||/\binsurer recovers?\b.*\bat-fault\b/i.test(txt(q)),
 steps:q=>[
  {cap:"Someone else causes the client's loss",html:row([["Person who caused it","none"],["Client's loss","b"]],true)},
  {cap:"The insurer pays the client's claim",html:row([["Insurer","a"],["Client paid","b"]],true)},
  {cap:"Then the insurer steps into the client's shoes and can sue whoever caused the loss, to get its money back",html:row([["Insurer (in the client's shoes)","a"],["Person who caused it","none"]],true)},
  {cap:"The client must not give that right away, unless the policy allows it",html:row([["Don't give the right away without the insurer's OK","b"]])}].concat(/waiver of subrogation/i.test(txt(q))?[
  {cap:"A waiver of subrogation gives up the insurer's right to sue the other party. The insured should check the policy allows it before signing",html:row([["Waiver signed","b"],["Insurer can't sue the other party","none"]],true)}]:[])},

/* Batch C. Short rate vs pro rata: Q#289 and exam1#56 explanations: when the insured cancels, the refund is short rate, which includes the
   insurer's handling costs (OAP 1, 1.7.1); when the insurer cancels, it is pro rata, proportionate (OAP 1, 1.7.2). Halfway, as in exam1#56;
   the size of the handling-cost piece is only a sketch. */
{id:"rate",title:"PRO RATA = insurer cancels · SHORT RATE = insured cancels",
 test:q=>/short[- ]rate|pro[- ]?rata/i.test(txt(q))&&/\bcancel/i.test(q.q),
 steps:()=>{const P=k=>S.pieces(12,k,()=>"");return [
  {cap:"A year of premium as 12 equal pieces; the policy is cancelled halfway",html:P(k=>k<6?"b":"pot")+S.note("coral: the months already used")},
  {cap:"The insurer cancels: PRO RATA, proportionate. Every unused piece comes back (OAP 1, 1.7.2)",html:P(k=>k<6?"b":"a")+S.note("purple: back to the client")},
  {cap:"The insured cancels: SHORT RATE, the earned premium plus the insurer's handling costs (OAP 1, 1.7.1). Less comes back",html:P(k=>k<6?"b":k===6?"pot":"a")+S.note("grey: handling costs (a sketch, not a rate) · purple: back to the client")}]}},

/* Vicarious liability: Q#93 explanation: it makes an employer responsible for employees' acts in the course of employment. */
{id:"vicarious",title:"VICARIOUS LIABILITY = the employer answers for the employee",
 test:q=>/vicarious/i.test(txt(q)),
 steps:()=>[
  {cap:"An employee, at work, injures someone",html:row([["Employee, at work","b"],["Injured person","none"]],true)},
  {cap:"The employer did nothing wrong itself",html:row([["Employer","a"],["No fault of its own","pot"]])},
  {cap:"Vicarious liability: the employer is responsible for its employees' acts in the course of employment",html:row([["Injured person","none"],["Employer liable","a"]],true)}]},

/* Reinsurance: topics.js: insurance for insurers; an insurer passes part of a large risk, or many risks, to a reinsurer so one disaster
   can't sink it. */
{id:"reins",title:"REINSURANCE = insurance for insurers",
 test:q=>/reinsur/i.test(txt(q))&&!/Lloyd|managing general/i.test(q.q),
 steps:()=>[
  {cap:"An insurer writes a large risk",html:`<div class="sprow"><div class="spx wa" style="flex:1 1 0">The whole risk: insurer</div></div>`},
  {cap:"It passes part of the risk to a reinsurer",html:`<div class="sprow"><div class="spx wa" style="flex:.5 1 0">Kept by the insurer</div><div class="spx wb" style="flex:.5 1 0">Passed to the reinsurer</div></div>`},
  {cap:"So one disaster can't sink the insurer",html:row([["Disaster","none"],["Part of the risk is with the reinsurer","b"]],true)}]},

/* Binder: Q#208 explanation: a binder confirms temporary coverage, within binding authority, until the formal policy is issued. */
{id:"binder",title:"BINDER = temporary cover until the policy is issued",
 test:q=>/\bbinders?\b/i.test(txt(q)),
 steps:()=>[
  {cap:"A binder confirms temporary coverage, within binding authority",html:row([["Binder: covered now","a"],["Policy not issued yet","none"]])},
  {cap:"The binder is temporary: it lasts until the formal policy is issued",html:row([["Binder","a"],["Formal policy issued","b"]],true)}]},
/* Batch D: "which box" pictures for the biggest families with no picture. The boxes and every line come from the glossary (topics.js,
   read live, so the two never differ). Shown only when the question is in the family's area and its KEY names exactly one box. */
...FAMS.map(F=>({id:F.id,title:F.title,
 test:q=>F.area(q)&&famHit(F,q)!=null,
 steps:q=>{const g=famGroup(F),k=famHit(F,q),it=g.items[F.idx[k]];
  return [{cap:g.note,html:famGrid(F,g,-1)},{cap:`${it[1]}: ${it[2]}`,html:famGrid(F,g,k)}]}}))
];
function concept(q){if(!q||!q.q||!q.o)return null;
  if(typeof FIGOFF!=="undefined"&&typeof qid==="function"&&FIGOFF.has(qid(q.q)))return null;   /* the picture audit's off list counts here too */for(const c of C){let ok=false;try{ok=c.test(q)}catch(e){}if(!ok)continue;
  const st=c.steps(q);if(!st||!st.length)continue;
  const el=S.render({title:c.title,steps:st,answer:`Answer: ${q.o[q.a]}`,why:null});el.classList.add("spcon");return [c.id,el]}return null}
S.concept=concept;S.CONCEPTS=C;
const css=document.createElement("style");css.textContent=`.sp.spcon .spt{font-weight:800;font-size:15px;letter-spacing:.01em} .sp .sparr2{align-self:center;font:700 18px var(--body,system-ui,sans-serif);padding:0 2px;color:var(--ink)}`;
document.head.appendChild(css);
})();
