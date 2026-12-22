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
  skip:/vacant|unoccupied|seasonal|secondary|percentage|limit is/i,keys:[/\bCoverage A\b/i,/\bCoverage B\b|\bdetached\b/i,/\bCoverage C\b|personal property|\bcontents\b/i,/\bCoverage D\b|additional living|\bALE\b/i,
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
/* task 317: few words on a picture. A glossary line over 35 words shows a short caption (TOPICSHORT in topics.js; any other is fitted by
   STEPS.capFit) and the full line, read live from TOPICS, opens under "Details". */
const famShort=it=>{const t=it&&typeof TOPICSHORT!=="undefined"&&TOPICSHORT[it[0]];return t?`${it[1]}: ${t}`:""};
function famHit(F,q){const g=famGroup(F);if(!g)return null;const a=q.o[q.a];
  // only a key that plainly names one box: not "No…", "not", a list ("A, B and C", "…; …", "then") or the family's own exceptions
  if(/^No\b|\bnot\b|;|\bthen\b/i.test(a)||/\b[A-H],? (and|or) [A-H]\b|\b[A-H], [A-H]\b/.test(a)||F.skip&&F.skip.test(q.q+" "+a))return null;const hits=F.keys.map((re,k)=>re.test(a)?k:-1).filter(k=>k>=0);
  return hits.length===1&&g.items[F.idx[hits[0]]]?hits[0]:null}
function famGrid(F,g,on){const cells=F.idx.map((ix,k)=>[g.items[ix][0],on<0?"pot":k===on?"a":"none"]);let h="";
  for(let k=0;k<cells.length;k+=F.cols)h+=(k?'<div style="height:4px"></div>':"")+row(cells.slice(k,k+F.cols));return h}

/* Home coverages A to H (the "home" family only): one grid, drawn once and changed in place through three steps. Two bands (paid to you,
   paid to others), a deductible chip that tags A to C and stops at D, then the answer letter in purple and a wrong pick in coral with its
   glossary line. Tapping a box shows its glossary line. Captions are the glossary note's two sentences and the answer's glossary line;
   the italic hooks are memory aids only and are labelled as such. If the glossary note ever changes shape, the plain grid shows instead. */
const COV={hooks:["Attached too","Buildings apart","Contents","Displaced","Everywhere","Fell at my place","Goods of others","Helper at home"],home:{5:1,7:1},
 house:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
 icons:['<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  '<path d="M1.5 12l5-4 5 4"/><path d="M3 11v9h7v-9"/><path d="M14.5 20v-8l1.5-2 1.5 2v8M19 20v-8l1.5-2 1.5 2v8M13 15h10"/>',
  '<path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3"/><path d="M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3z"/><path d="M6 18v2M18 18v2"/>',
  '<path d="M3 19V6M3 15h18v4M21 15v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="2"/>',
  '<path d="M12 4v16M7 20h10M5 7h14"/><path d="M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"/>',
  '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>',
  '<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M13 4l-3 6 4 3-3 7"/>',
  '<circle cx="9" cy="6" r="3"/><path d="M3 21v-3a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v3"/><path d="M19 4v10M16.5 20l1-6h3l1 6z"/>']};
function covEl(F,q,pick){const g=famGroup(F),k=famHit(F,q);if(!g||k==null)return null;
  const m=/^(.+?\.)\s+(.*\bdeductible\b.*)$/i.exec(g.note||""),its=F.idx.map(ix=>g.items[ix]);
  if(!m||!/A to C/.test(m[2])||!/usually not D/.test(m[2])||its.length!==8||its.some(x=>!x))return null;
  const it=its[k],caps=[m[1],m[2],`${it[1]}: ${it[2]}`].map(c=>S.capFit(c)[0]),n=caps.length,rm=matchMedia("(prefers-reduced-motion: reduce)").matches;
  let pk=null;if(pick&&!/\b[A-H],? (and|or) [A-H]\b|\b[A-H], [A-H]\b/.test(pick)){const h=F.keys.map((re,j)=>re.test(pick)?j:-1).filter(j=>j>=0);if(h.length===1&&h[0]!==k)pk=h[0]}
  const box=(x,j)=>`<button type="button" class="spx cvx ${j<4?"cvy":"cvo"}${COV.home[j]?" cvhm":""}" data-k="${j}" aria-pressed="false">`+
    `<span class="cvt"><span class="cvn"><svg class="cvi" viewBox="0 0 24 24" aria-hidden="true">${COV.icons[j]}</svg>${esc(x[0])}</span><span class="cvsr">, memory hook: </span><i class="cvh">${esc(COV.hooks[j])}</i></span>`+
    (j<3?'<span class="cvtag" aria-hidden="true">deductible</span>':j===3?'<span class="cvtag no" aria-hidden="true">usually not</span>':"")+
    (COV.home[j]?`<svg class="cvat" viewBox="0 0 24 24" aria-hidden="true">${COV.house}</svg>`:"")+(j===pk?'<span class="cvyp">your pick</span>':"")+`</button>`;
  const band=(who,ab,cls,from)=>`<div class="cvband"><p class="cvb ${cls}"><span>${who}</span><span class="cvab"> · ${ab}</span></p><div class="cvr">${its.slice(from,from+4).map((x,j)=>box(x,from+j)).join("")}</div></div>`;
  const hint="Words in italics are memory hooks, not definitions. Tap a box for its glossary line.",mine=pk!=null?`Your pick, ${its[pk][1]}. ${its[pk][2]}`:"";
  const el=document.createElement("div");el.className="sp cv";el.setAttribute("data-noabbr","");
  el.innerHTML=`<div class="sphd"><span class="spt">${esc("HOME "+g.h.toUpperCase())}</span><button type="button" class="spb" data-sp="again">Play again</button></div>`+
    `<div class="sps cur">${rm?caps.map((c,j)=>`<p class="spc">${j+1}. ${esc(c)}</p>`).join(""):'<p class="spc"></p>'}`+
    `<div class="cvg" role="group" aria-label="${esc(g.h)}">${band("PAID TO YOU","A to D","cvby",0)}${band("PAID TO OTHERS","E to H","cvbo",4)}<span class="cvchip" aria-hidden="true">deductible</span></div>`+
    `<p class="cvnote"><svg class="cvat" viewBox="0 0 24 24" aria-hidden="true">${COV.house}</svg>F and H: at your home, still paid to others.</p>`+
    `<p class="cvd" aria-live="polite"></p>`+
    `<ul class="cvsr">${its.map(x=>`<li>${esc(x[1])}: ${esc(x[2])}</li>`).join("")}</ul></div>`+
    `<p class="spa">${esc(`Answer: ${q.o[q.a]}`)}</p>`;
  const $=s=>el.querySelector(s),boxes=[...el.querySelectorAll(".cvx")],chip=$(".cvchip"),capEl=rm?null:$(".spc"),ans=$(".spa"),det=$(".cvd");
  let cur=0,run=0,open=-1;
  // one line under the grid: the tapped box's glossary line, else (last step) the wrong pick's glossary line, else the hint
  const line=()=>{const pick=open<0&&mine&&cur===n-1;det.className="cvd "+(open>=0?"box":pick?"pk":"leg");
    if(open>=0)det.innerHTML=`<b>${esc(its[open][1])}:</b> ${esc(its[open][2])}`;else det.textContent=pick?mine:hint};
  const ded=on=>boxes.slice(0,4).forEach(b=>b.classList.toggle("ded",on));
  // the chip visits A, B, C and D in turn; each box keeps its tag once the chip has been there
  function slide(){const id=++run;ded(false);if(!boxes[0].offsetWidth){ded(true);return}
    const at=j=>{const b=boxes[j];return [b.offsetLeft+b.offsetWidth-chip.offsetWidth-6,b.offsetTop-11]},put=(x,y)=>{chip.style.transform=`translate(${x}px,${y}px)`};
    let j=0,p0=at(0);chip.style.transition="none";put(p0[0]-36,p0[1]);void chip.offsetWidth;chip.style.transition="";chip.classList.add("on");
    const go=()=>{if(id!==run)return;if(j>3){chip.classList.remove("on");return}const p=at(j);put(p[0],p[1]);
      setTimeout(()=>{if(id!==run)return;boxes[j].classList.add("ded");j++;setTimeout(go,j>3?450:160)},440)};go()}
  function show(anim){const last=cur===n-1;el.dataset.step=cur+1;if(capEl)capEl.textContent=`${cur+1}. ${caps[cur]}`;
    if(anim&&cur===1)slide();else{run++;chip.classList.remove("on");ded(cur>=1)}
    boxes.forEach((b,j)=>{b.classList.toggle("wa",last&&j===k);b.classList.toggle("wb",last&&j===pk);b.classList.toggle("dim",last&&j!==k&&j!==pk)});
    ans.classList.toggle("fut",!last);line()}
  boxes.forEach((b,j)=>b.onclick=()=>{open=open===j?-1:j;boxes.forEach((x,i)=>{x.setAttribute("aria-pressed",String(i===open));x.classList.toggle("sel",i===open)});line();if(S.sayLine)S.sayLine(det.textContent)});   // task 416: read the new line
  // task 261: one screen that plays itself (the chip's run is step 2, then the answer lights up); "Play again" runs it once more
  return S.player(el,n,(j,anim)=>{cur=j;show(anim)},[2200,3800])}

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
 "income-replacement":["","Income replacement is paid weekly: the lesser of 70% of gross weekly income (less other income replacement assistance) and the optional benefit's amount; after 104 weeks the 70% figure is at least $185. The first week is not paid.","SABS ss. 6, 7 (1)–(2)",[3]],
 "irb-test":["","Income replacement for the first 104 weeks needs a substantial inability to do your own job; after that, a complete inability to do any job you are suited for. The weekly amount rule in s. 7 (1) is for people who become entitled before age 65.","SABS s. 6 (1), (2) (b); s. 7 (1)",[3]],
 "non-earner":["","Non-earner benefit: up to the weekly amount the option fixes, less other income replacement assistance, for a complete inability to carry on a normal life. Not for the first 4 weeks, not before age 18, and not more than 104 weeks after the accident.","SABS s. 12",[4]],
 "caregiver":["","Caregiver benefit, for the unpaid primary caregiver who lived with the person in need of care: reasonable care costs up to a weekly amount fixed by the option (for the first person, and more for each extra person); past 104 weeks only for a complete inability to carry on a normal life.","SABS s. 13",[5]],
 "election":["","If you qualify for more than one of income replacement, non-earner and caregiver, you choose one, within 30 days.","OAP 1 s. 4.2.2",[3,4,5],"30 days to choose"],
 "medical-rehab-standard":["","Standard limit, for an injury that is neither minor nor catastrophic: at most $65,000 plus HST for medical, rehab and attendant care together, for any one accident.","SABS s. 18 (3) (a)",MAND],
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
 "limits-4.3":["","Seven cases cut off income replacement, non-earner, education, visitor and housekeeping benefits for the person who","OAP 1 s. 4.3",[3,4,6,8],"",["knew or should have known they drove uninsured","drove when not authorized by law","drove a car they were excluded from","knew or should have known the car was driven without the owner's consent","made, or knew of, a material misrepresentation that got the policy issued","intentionally didn't report significant changes (1.4.1)","was convicted of a criminal offence involving operating a car"]],
 "payment-times":["","Payment times: 10 business days for attendant care (after the Assessment of Attendant Care Needs form) and for income replacement, non-earner, caregiver and housekeeping (after the complete application); 30 days after the complete application for death, funeral, education, visitors and personal items.","OAP 1 s. 4.2.1",[2],"10 business days"],
 "no-fault":["","No-fault: accident benefits are paid whoever caused the accident, by the insurer liable under Insurance Act s. 268 (2).","OAP 1 s. 4.1; SABS s. 2 (4)",[0,1,2,3,4,5,6,7,8]]};
// extra steps, from the line list's own notes, shown once per question that maps to the line
const ABX={
 "optional-rule":["Renewals keep the old benefits and amounts until the named insured and the insurer agree in writing to change them.","SABS s. 2 (1.0.2)",ALLOPT],
 "caregiver":["Changed July 1, 2026: caregiver and housekeeping were mandatory and for catastrophic impairment only. Now they are optional, and the standard covers all impairments.","SABS s. 13; FSRA Q&A",[5,6],"ch"],
 "housekeeping":["Changed July 1, 2026: caregiver and housekeeping were mandatory and for catastrophic impairment only. Now they are optional, and the standard covers all impairments.","SABS s. 13; FSRA Q&A",[5,6],"ch"],
 "mig":["Exception: a pre-existing condition, documented before the accident, with compelling evidence from a health practitioner.","SABS s. 18 (2)",[0,1]],
 "catastrophic":["The July 1, 2026 changes did not alter the definition of catastrophic impairment.","FSRA Q&A",MAND]};
// per-question: qid → line ids (from the checked map; exam2#70 and law#129 are one question), plus a question-only step
const ABQ={iv680i:["mandatory-core","optional-rule"],ni21r9:["income-replacement"],"1uocj1":["optional-rule"],xqvwe4:["no-fault"],"1al1xa9":["no-fault"],
 hzd9p0:["optional-rule"],q9cb3y:["income-replacement","optional-rule"],"16z0h8n":["mig"],"33puo":["mandatory-core"],"14wdg2l":["optional-rule"],
 f1d97h:["attendant-care","payment-times"],"1a198ha":["non-earner"],bay5r1:["death"],h22cdw:["time-limit-medical"],"3lyapt":["incomplete-10"],lrfowg:["medical-rehab-standard","opt-130k"],
 "1yargb7":["income-replacement","limits-4.3"],"1h3svr0":["income-replacement"],v8rg3m:["caregiver"],l94syh:["optional-rule"],"1utfbkj":["optional-rule"],r8ye9m:["caregiver","optional-rule"]
 ,
 "1p5o9u9":["caregiver","housekeeping"],"10v060x":["caregiver","housekeeping"],"7285kt":["caregiver","housekeeping"],"1najdui":["catastrophic"],ydjd0p:["caregiver"],
 z2vya5:["income-replacement"],"1py583p":["optional-rule","income-replacement","death","funeral"],"1jxu7ey":["mandatory-core","attendant-care"],
 "1ib4pic":["optional-rule","income-replacement"],"19ui883":["optional-rule","income-replacement"],pyt7eh:["optional-rule","income-replacement"],"4mg027":["income-replacement"],xm7izk:["irb-test"],
 "6nic8q":["income-replacement","irb-test"],"1cb4r21":["non-earner"],y2g35o:["caregiver"],fuzgc5:["income-replacement","caregiver","election"],"1vcmvbs":["mig"],"1epv3kv":["opt-no-time-limit","attendant-care"],
 "1q2t3xa":["attendant-care"],"1g8731k":["time-limit-medical"],"12ndk53":["time-limit-medical","opt-no-time-limit"],cjk7w2:["catastrophic","opt-no-time-limit"],"1qzc6c8":["death"],
 "1suampd":["incomplete-10"],"10j7p71":["attendant-care","payment-times"],ovxu3b:["income-replacement","limits-4.3"],qu4zvt:["buy-time"]};
const ABQX={ni21r9:["The cap is the amount of the optional benefit the client bought, not a dollar figure set in the SABS.","SABS s. 7 (1)",[3]],
 "1epv3kv":["For the para. 3, 4 and 5 options, no attendant care benefit is payable for a minor injury.","SABS s. 28 (6)",[2]]};
const abq=q=>{try{return typeof qid==="function"?ABQ[qid(q.q)]:null}catch(e){return null}};
/* task 385g: the renewal question tests which impairments the caregiver and housekeeping coverage pays for, so it shows that, from the
   FSRA July 2026 Q&A only: before, catastrophic impairment only; now optional, the standard covers all impairments; three choices at renewal.
   Two kinds of impairment, not their sizes: the Q&A gives no figure. Purple: what is covered, and the choice that answers the question. */
const ABQS={ydjd0p:()=>[
 {cap:"Before July 1, 2026: mandatory; the standard paid only for a catastrophic impairment, and other impairments were an optional buy-up (FSRA Q&A)",
  html:'<div class="abbd">BEFORE JULY 1, 2026</div>'+row([["Catastrophic impairment: in the standard","a"],["Other impairments: only if bought","pot"]])},
 {cap:"From July 1, 2026: they are optional, and the new standard covers all impairments (FSRA Q&A)",
  html:'<div class="abbd">OPTIONAL since July 1, 2026</div>'+row([["All impairments: paid, catastrophic or not","a"]])},
 {cap:"At renewal she can keep the same coverage, choose the new all-impairment standard, or decline it (FSRA Q&A)",
  html:'<div class="abbd">AT RENEWAL: 3 CHOICES</div>'+row([["Keep the same coverage","pot"],["Choose the all-impairment standard","a"],["Decline it","pot"]])}]};
/* task 317: short captions (35 words or fewer) for the card lines that are longer. The full line in ABL stays as checked and opens under "Details". */
const ABS={"income-replacement":"Income replacement is paid weekly: the lesser of 70% of gross weekly income (less other income replacement assistance) and the optional benefit's amount. The first week is not paid. (SABS ss. 6, 7 (1)–(2))",
 "irb-test":"Income replacement for the first 104 weeks needs a substantial inability to do your own job; after that, a complete inability to do any job you are suited for. (SABS s. 6 (1), (2) (b))",
 "non-earner":"Non-earner benefit: for a complete inability to carry on a normal life. Not for the first 4 weeks, not before age 18, and not more than 104 weeks after the accident. (SABS s. 12)",
 "caregiver":"Caregiver benefit: reasonable care costs up to a weekly amount fixed by the option; past 104 weeks only for a complete inability to carry on a normal life. (SABS s. 13)",
 "payment-times":"Payment times: 10 business days for attendant care, income replacement, non-earner, caregiver and housekeeping; 30 days for death, funeral, education, visitors and personal items. (OAP 1 s. 4.2.1)"};
function abGrid(on){const w=k=>on===-1?"pot":on.includes(k)?"a":"none",b=t=>`<div class="abbd">${t}</div>`;
  return b("MANDATORY")+row(MAND.map(k=>[ABBOX[k],w(k)]))+gap+b("OPTIONAL since July 1, 2026")+row([3,4,5].map(k=>[ABBOX[k],w(k)]))+'<div style="height:4px"></div>'+row([6,7,8].map(k=>[ABBOX[k],w(k)]))}
const abChip=t=>t?`<div class="abchip">⏱ ${esc(t)}</div>`:"";
const abList=a=>a?`<details class="spm"><summary>The ${a.length} cases</summary><ol class="ablist" style="margin:2px 0 8px 20px;padding:0;font-size:13.5px;line-height:1.4">${a.map(x=>`<li>${esc(x)}</li>`).join("")}</ol></details>`:"";   // a card's list of cases, one per line (limits-4.3)
/* task 409: after the grid, a step shows only the benefits its caption names (not the same nine boxes in another colour); the no-fault
   step shows who pays whom; a step about the same benefits as the step before adds no boxes again. Facts: the site's own lines
   (OAP 1 s. 4.1; SABS s. 2 (4); the explanation's "your own insurer pays, whoever caused the crash"). */
const abRows=ks=>{const out=[];for(let i=0;i<ks.length;i+=3)out.push(row(ks.slice(i,i+3).map(k=>[ABBOX[k],"a"])));return out.join('<div style="height:4px"></div>')};
const abNoFault=()=>'<div class="abbd">NO-FAULT: EACH TO THEIR OWN INSURER</div>'+row([["Driver A: at fault","pot"],["A's own insurer pays A's accident benefits","a"]],true)+gap+
  row([["Driver B: not at fault","pot"],["B's own insurer pays B's accident benefits","a"]],true)+'<p class="spk" style="margin:6px 0 0">Optional benefits: only if that policy has them.</p>';
function abPick(on,prev){if(on===-1)return abGrid(-1);if(!on.length||prev&&prev.join()===on.join())return "";if(on.length===9)return abNoFault();
  const m=on.filter(k=>k<3),o=on.filter(k=>k>=3),b=t=>`<div class="abbd">${t}</div>`;return (m.length?b("MANDATORY")+abRows(m):"")+(m.length&&o.length?gap:"")+(o.length?b("OPTIONAL since July 1, 2026")+abRows(o):"")}
function abSteps(q){const ids=abq(q),st=[{cap:"Since July 1, 2026, only medical, rehabilitation and attendant care stay mandatory; the other accident benefits are optional (SABS s. 2 (1.0.1))",html:abGrid(-1),on:-1}],seen=new Set();
  const xs=[];for(const id of ids){const L=ABL[id];st.push({cap:`${L[1]} (${L[2]})`,short:ABS[id],chip:abChip(L[4])+abList(L[5]),on:L[3]});
    const X=ABX[id];if(X&&!seen.has(X[3]||id)){seen.add(X[3]||id);xs.push({cap:`${X[0]} (${X[1]})`,on:X[2]})}}
  const QS=ABQS[qid(q.q)];if(QS)st.push(...QS());else st.push(...xs);   // a question's own steps replace the general "changed" step
  const Y=ABQX[qid(q.q)];if(Y)st.push({cap:`${Y[0]} (${Y[1]})`,on:Y[2]});
  st.forEach((x,k)=>{if(x.on!==undefined&&k){const pv=st[k-1].on;x.html=(x.chip||"")+abPick(x.on,Array.isArray(pv)?pv:null)}delete x.chip});
  return st}
{const c2=document.createElement("style");c2.textContent=`.sp .abbd{display:inline-block;font:800 11px/1.2 var(--body,system-ui,sans-serif);letter-spacing:.06em;border:1.5px solid currentColor;border-radius:999px;padding:2px 8px;margin:2px 0 4px;color:var(--ink)} .sp .abchip{display:inline-block;font:700 13px/1.2 var(--body,system-ui,sans-serif);border-radius:6px;padding:3px 8px;margin:0 0 6px;background:var(--ink);color:var(--card,#fff)}`;document.head.appendChild(c2)}

/* Batch F: broker conduct and licensing (task: conduct pictures). Every rule line, number and example comes from the checked
   conduct line list (RIBO's exam book: Reg. 991, the RIB Act, By-Law No. 3, OAP 1). By-Laws are paraphrased, never quoted.
   The rule's name is the picture's title. Shown only for the questions mapped below (by qid). Kinds: steps, a DO/DON'T card,
   or "which body". In By-Law No. 3, "CEO" means RIBO's Manager; in Reg. 991 s. 10, "Chief Executive Officer" is FSRA's CEO. */
const GEN="General principle (not in the exam book)",CEOSRC=" (Consolidated By-Law No. 1 & 2 s. 1.1; By-Law No. 3 s. 1.1 (a))",BYCEO=" In By-Law No. 3, “CEO” means RIBO's Manager"+CEOSRC+".";
// id: [title, cite, line, kind, data]   steps: [step, ...] · dd: [[yes label, items], [no label, items]] · body: [[name, what], ...]
const CR={
 "qual-individual":["Who can be a registered broker (person)","Reg. 991 s. 5 (1) (a), (d)","Adult, of good character, no conviction or licence refusal that makes them unfit, meets the education rules, keeps up continuing education.","dd",
   [["On the Reg. 991 list",["Age of majority","Good character","Education and experience","Continuing education"]],["NOT on the Reg. 991 list",["Citizenship (By-Law No. 3 s. 3.2 adds it: citizen, permanent resident or work authorization)"]]]],
 "other-business":["Other business while registered","Reg. 991 s. 5 (1) (b); By-Law No. 3 s. 3.2 (b)","Only broker, or broker plus life agent, plus any other business the Qualification and Registration Committee allows, on its terms.","steps",
   ["A registered broker wants to work in another business too","The broker asks the Qualification and Registration Committee","The Committee approves it, on its own terms, or says no"]],
 "past-conviction":["An old conviction","Reg. 991 s. 5 (3)","An offence need not disqualify, if the Committee is satisfied after looking at the circumstances and the time that has passed.","steps",
   ["An applicant was convicted years ago","The Committee looks at what happened and how long ago","It may still register the applicant, if satisfied after looking at the circumstances and the time passed"]],
 "undue-premises":["Undue influence from shared premises","Reg. 991 s. 8","Refused if the applicant, or someone sharing the premises, can use inducement or pressure to direct insurance business.","steps",
   ["A brokerage office sits inside a car dealership","The dealer is in a position to steer buyers' insurance to it","The certificate is refused"]],
 "pb-qualify":["Who can be principal broker","Reg. 991 s. 7.2 (2), (3); By-Law No. 3 s. 6.1 (a)","Not owing fees, not facing discipline or a Discipline order; directs the firm; RIBO acknowledges in writing.","dd",
   [["Can be principal broker",["Level 3","The sole proprietor or its employee, a partner, or an officer or director","Directs the firm"]],["Cannot",["Fees owing","Discipline pending","An outstanding Discipline Committee order","Restricted to supervision"]]]],
 "pb-duties":["Principal broker's duties","By-Law No. 3 s. 6.1 (a) (vii), (d) (viii), (e)","Full access to every firm bank account, trust included; a written supervision plan, set up and followed with diligence.","steps",
   ["The principal broker can use every firm bank account, trust included","The principal broker writes a Plan of Supervision","The principal broker checks that staff follow it"]],
 "pb-delegate":["Delegating a principal broker's duties","Reg. 991 s. 7.2 (5); By-Law No. 3 s. 6.1 (h), (i)","A principal broker may delegate duties in writing, but remains responsible for compliance.","steps",
   ["The principal broker gives a deputy the trust-account job, in writing","The deputy does it","The principal broker still answers for it"]],
 "pb-report":["A principal broker reports misconduct","Reg. 991 s. 15 (1) para. 16","If a principal broker believes, on reasonable and probable grounds, that a member they direct committed misconduct, not reporting it is misconduct too.","steps",
   ["A staff member uses client premiums to pay bills","It goes to the principal broker, who directs that member","The principal broker believes, on reasonable and probable grounds, that it is misconduct","The principal broker must report it: staying silent is itself misconduct"]],
 "cert-21":["Policy or certificate in 21 days","Reg. 991 s. 9 (1)","Give the client a policy or certificate within 21 days of placing; send each insurer a copy.","steps",
   ["Day 0: the insurance is placed","By day 21 the client has a policy or certificate","Each insurer on it gets a copy"]],
 "cert-contents":["What a certificate of insurance shows","Reg. 991 s. 9 (2)","The insured's name and address, a description of the coverage, each insurer's full name, and the amount placed with each. No commission.","dd",
   [["On it",["The insured","The coverage","Each insurer","The amount with each"]],["Not on it",["The broker's commission"]]]],
 "unlic-cond":["Placing with an unlicensed insurer","Reg. 991 s. 10 (1)","Only if: the client is told the risks, consents in writing, and enough insurance can't be had from licensed insurers at reasonable rates or on the form needed.","steps",
   ["1. The client is told the risks","2. The client consents in writing","3. Licensed insurers can't give enough cover at reasonable rates or on the form needed","Not required: RIBO's approval, or a set number of declines"]],
 "unlic-risks":["Risks of an unlicensed insurer","Reg. 991 s. 10 (1) (a)","Not regulated under the Insurance Act, claims harder to collect, FSRA's CEO has no say, taxes payable. Here “Chief Executive Officer” is FSRA's CEO.","dd",
   [["Tell the client",["Not regulated under the Insurance Act","Claim payment may be harder","FSRA's CEO has no authority over it","Taxes are payable"]],["Don't say",["“RIBO guarantees payment”"]]]],
 "unlic-auto":["Auto cover from an unlicensed insurer","Reg. 991 s. 10 (2)","Only auto liability above the legal minimum may go to an unlicensed insurer; no other auto cover.","dd",
   [["Allowed",["Auto liability above the minimum"]],["Not allowed, even with consent",["Accident benefits","Physical damage","The minimum liability"]]]],
 "fee-disc":["Disclosing a fee","Reg. 991 s. 12 (1)","Charging a fee as well as keeping part of the premium? Before placing or serving, tell the person: the fee, the part of the premium kept, and total pay on the deal.","steps",
   ["The broker plans a service fee on top of the commission","Before placing, the broker tells the person who pays it: the fee, the part of the premium kept, and the broker's total pay","Then the broker places the policy"]],
 "fee-interest":["Interest is not a fee","Reg. 991 s. 12 (2)","Interest on overdue or instalment accounts is not a fee for service under the disclosure rule.","dd",
   [["Counts as a fee",["A service charge"]],["Does not count",["Interest on instalments","Interest on overdue accounts"]]]],
 "fee-code":["Fees under the code of conduct","Reg. 991 s. 14 para. 8","The fee and its basis are disclosed before the service, and the fee is not so out of proportion that it is unconscionable (far too high).","dd",
   [["Do",["Tell the fee and its basis before the service","Keep the fee in line with the work"]],["Don't",["Tell the fee only on the bill, after the service","Charge far too much for a small task, even if disclosed"]]]],
 "code-service":["Standard of service","Reg. 991 s. 14 para. 3","Serve conscientiously, diligently and efficiently, at least as well as members would generally expect.","steps",
   ["A client asks for a review","The broker serves to the standard other brokers would expect in the same situation (not “the best in Ontario”, not “what the client pays for”)"]],
 "code-candid":["Candid and honest advice","Reg. 991 s. 14 para. 4","Be candid and honest when advising a client.","dd",
   [["Do",["Show both quotes","Say which pays more commission"]],["Don't",["Hide a quote","Hide a known issue"]]]],
 "code-confid":["Client confidentiality","Reg. 991 s. 14 para. 5","Give out client information only if the client allows, the law requires it, or insurer negotiations for that client need it.","dd",
   [["May give it out",["The client agrees","The law requires it","Needed to arrange that client's cover"]],["Don't",["Give another client a reference about that client"]]]],
 "client-property":["Looking after a client's property","Reg. 991 s. 14 para. 6","Follow the safekeeping rules; if there are none, or you are in doubt, take the care a careful person takes of their own property.","steps",
   ["A client leaves valuable papers with the broker","No rule says how to keep them","The broker takes the care a prudent person takes of their own"]],
 "code-outside":["An outside business or job","Reg. 991 s. 14 para. 7","Another business or job must not jeopardize the broker's integrity, independence or competence.","steps",
   ["A broker also runs an approved outside business","The broker keeps it from harming their integrity, independence or competence"]],
 "code-conflict":["Conflicts of interest","Reg. 991 s. 14 para. 7.1","Tell the client or prospect in writing about any real or possible conflict tied to a recommendation.","steps",
   ["The broker has an interest tied to a recommendation","The broker tells the client about the conflict in writing (not just out loud, not only if asked)","Then the broker recommends"]],
 "unauth-practice":["Unregistered selling","Reg. 991 s. 14 para. 12","A member must help prevent the unauthorized practice of the vocation.","steps",
   ["A broker learns someone unregistered is selling insurance","The broker has a duty to help stop it (it doesn't matter that the seller isn't a member)"]],
 "cooperate":["Cooperating with RIBO","Reg. 991 s. 14 para. 14","A member must cooperate in an investigation by RIBO, including handing over files.","steps",
   ["A RIBO investigator asks for the client file","The broker hands it over (not “only at a hearing”)"]],
 "other-jurisdiction":["Misconduct found outside Ontario","Reg. 991 s. 14 para. 15; s. 15.1","A broker or agent regulator outside Ontario finds you incompetent or guilty of misconduct: tell RIBO. It counts here only if the Discipline Committee finds the facts would amount to it in Ontario.","steps",
   ["A regulator outside Ontario finds misconduct","The broker tells RIBO","The Discipline Committee finds the facts would be misconduct here too","Only then it counts as misconduct in Ontario"]],
 "mis-advert":["Misleading advertising","Reg. 991 s. 15 (1) para. 1","Ads, flyers or statements that mislead about a policy are misconduct, including leaving out a major exclusion.","dd",
   [["Do",["A truthful ad that shows the limits"]],["Don't",["“Lowest price guaranteed”","A flyer without the big exclusion","Misstate the coverage"]]]],
 "mis-compare":["Incomplete comparisons","Reg. 991 s. 15 (1) para. 2","Using an incomplete comparison of another insurer's policy to push a client to cancel is misconduct.","steps",
   ["A comparison leaves out key differences, such as a higher deductible","The client cancels the policy","Misconduct, even if the new one is cheaper or the client signed"]],
 "gift":["Gifts to get business","Reg. 991 s. 15 (1) para. 3","Offering any money, gift or thing of value to induce someone to insure is misconduct.","dd",
   [["Do",["Ordinary advice and service"]],["Don't",["A gift card for buying a policy","Disclosing it, or who pays, doesn't fix it"]]]],
 "rebate":["Rebating premium","Reg. 991 s. 15 (1) para. 4","Don't agree to, or give, back any part of the premium; a policy's own dividend is fine.","dd",
   [["Fine",["A dividend or bonus the policy itself provides"]],["Misconduct",["Giving the client back part of the premium","A premium deal other than the one in the policy"]]]],
 "coercion":["Coercion","Reg. 991 s. 15 (1) para. 5","Using a business relationship, such as a landlord's over tenants, to pressure someone into buying insurance is misconduct.","steps",
   ["The broker owns the plaza","The broker tells tenants their leases may not renew unless they insure with the brokerage","Misconduct, even if no one switches"]],
 "unreg-name":["The registered name","Reg. 991 s. 15 (1) para. 6; By-Law No. 3 s. 3.2 (f), 4.2 (d)","Advertise and do business only under the name you are registered under.","dd",
   [["Do",["Signs and ads in the registered name"]],["Don't",["Use another business name","(no client loss is needed)"]]]],
 "claim-delay":["Delaying claims","Reg. 991 s. 15 (1) para. 7","Any practice that causes unreasonable delay or resistance to fair claim adjustment is misconduct.","steps",
   ["A client has a small claim","The broker tells the client to wait, hoping they give up","Misconduct"]],
 "life-agent":["Also a life agent","Reg. 991 s. 15 (2); s. 5 (1) (b)","Nothing in the misconduct list stops a broker from also being licensed as a life insurance agent.","dd",
   [["OK",["Broker plus a life agent licence"]],["Not OK",["Acting as an insurance agent, or making people believe you are one"]]]],
 "conviction":["A conviction","Reg. 991 s. 15 (1) para. 11","A conviction after October 1, 1981, for a criminal offence or an Insurance Act offence, counts as misconduct.","steps",
   ["A broker is convicted under the Insurance Act","It counts as misconduct; the Discipline Committee decides the case (no client loss is needed)"]],
 "referral-list":["Referral fees","Reg. 991 s. 15 (1) para. 12","Referral fees only with insurance, mutual fund, real estate or mortgage licensees, financial planners, premium financers and risk-reduction firms.","dd",
   [["May pay or accept",["An insurance agent or broker (any jurisdiction)","A mutual fund seller","A real estate agent","A mortgage broker","A financial planner","A premium finance business","An alarm or risk-reduction business"]],["May not",["A salon or car-wash owner","A dealership salesperson","A client's neighbour"]]]],
 "director-concur":["Directors who go along","Reg. 991 s. 15 (1) para. 13","A director, officer, partner or principal broker who knowingly agrees to the brokerage's misconduct commits misconduct too.","steps",
   ["The firm rebates premiums","A director knows and agrees","The director also commits misconduct"]],
 "false-info":["False information to RIBO","Reg. 991 s. 15 (1) para. 14","Giving RIBO false or misleading information, such as a form with invented past jobs, is misconduct.","steps",
   ["A form to RIBO has false or misleading information","Misconduct (no client harm or oath is needed)"]],
 "trust-own-name":["Who holds a trust account","Reg. 991 s. 16 (1), (8), (9)","Only sole proprietors, partnerships and corporations hold trust accounts, in the firm's name; employees may not open one.","body",
   [["Brokerage","Account in the firm's name, marked “trust account”"],["Employee","✗ Cannot open one in their own name"]]],
 "trust-deposit":["Depositing trust money","Reg. 991 s. 16 (4) paras. 1–2","Cash or cheques go to trust as soon as practicable, never knowingly later than 3 banking days.","steps",
   ["A client pays a premium","It goes into trust as soon as practicable","Never knowingly later than 3 banking days after receipt"]],
 "trust-withdraw":["Taking money out of trust","Reg. 991 s. 16 (4) paras. 3–5","Pay out or withdraw only on the terms the money was received under; the firm's own money may move to its general account.","steps",
   ["Commission sits in the trust account","It belongs to the brokerage","The firm moves it to its general account"]],
 "trust-invest":["Investing trust money","Reg. 991 s. 16 (5)","Only the five kinds listed: deposits and GICs (up to 5 years, repayable on demand), Canada or province T-bills of 30 days or less, money-market mutual or pooled funds, bankers' acceptances, and top-rated short-term debt of non-financial companies (1 year or less).","dd",
   [["OK",["A deposit or GIC repayable on demand (up to 5 years)","A Canada or province T-bill of 30 days or less","A money-market mutual or pooled fund","A bankers' acceptance","Top-rated non-financial company debt of 1 year or less"]],["Not OK",["A locked-in 5-year GIC","A 1-year T-bill","Bank shares"]]]],
 "trust-outside":["A trust account outside Ontario","Reg. 991 s. 16 (2), (3)","Licensed in four or more provinces with an office in each: Council must permit it. Licensed in two or more: it may, and may revoke at any time.","steps",
   ["A firm is licensed in four or more provinces, with an office in each","It applies to keep its trust account elsewhere","Council must permit it, may set terms, and may revoke for good cause"]],
 "records-min":["Records a brokerage must keep","Reg. 991 s. 17 (2)","Receipts and disbursements book, billings record, bank statements and cheques, monthly trust totals, list of property held.","dd",
   [["Must keep",["Receipts and disbursements book","Fee and billing record","Bank statements and cashed cheques","Monthly trust totals","List of property held"]],["Not required",["A signed application for every client"]]]],
 "records-location":["Where records are kept","By-Law No. 3 s. 4.2 (f)","Firm records stay at the Ontario brokerage or must be reachable from within Canada.","dd",
   [["OK",["At the Ontario office","Online, reachable in Canada"]],["Not OK",["Only abroad"]]]],
 "mailing-addr":["Mailing address","Reg. 991 s. 24 (1)–(3)","Use the address where business is carried on; a post office box is not allowed. An individual whose certificate is suspended follows a different rule.","dd",
   [["Do",["The business's street address"]],["Don't",["A PO box"]]]],
 "eo-fidelity":["E&O and fidelity: Reg. 991","Reg. 991 s. 20 (1), (2)","E&O with a fraud extension, or another financial guarantee the Manager approves, of at least $3,000,000 per occurrence; fidelity of at least $100,000 per occurrence.","body",
   [["E&O","$3,000,000 per occurrence, fraud included"],["Fidelity","$100,000 per occurrence: dishonesty of employees, a proprietor, partners, directors, officers and shareholders"]]],
 "eo-bylaw":["E&O and fidelity: By-Law No. 3","By-Law No. 3 s. 4.3 (b), (c)","E&O with fraud cover: $3 million a claim, $6 million in total. Fidelity: at least $100,000 a claim.","body",
   [["E&O","$3M a claim / $6M aggregate, fraud included"],["Fidelity","$100,000 a claim"]]],
 "eo-ontario":["E&O for Ontario work","By-Law No. 3 s. 4.3 (i)","If the policy also covers other places, Ontario work keeps a protected $3 million / $6 million limit.","steps",
   ["One E&O policy covers Ontario and other provinces","Big claims elsewhere use up the policy","Ontario work still has its own $3M / $6M"]],
 "eo-per-entity":["E&O shared by related firms","By-Law No. 3 s. 4.3 (j)","On a shared E&O policy, each RIBO firm keeps at least $1 million a claim, $2 million in total.","steps",
   ["One policy insures several related firms","The others use up the limits","Each firm still has $1M / $2M"]],
 "eo-discovery":["E&O discovery period","By-Law No. 3 s. 4.3 (h) (vii)","If E&O is cancelled or not renewed, the policy gives at least 12 months' extra reporting time, at no charge.","steps",
   ["The E&O insurer won't renew","The policy gives a discovery period of at least 12 months","At no extra premium"]],
 "eo-notice":["E&O or fidelity changes","By-Law No. 3 s. 2.7 (b) (viii)","The principal broker tells RIBO's Manager within 10 calendar days if E&O or fidelity changes, lapses or is cancelled."+BYCEO,"steps",
   ["The fidelity or E&O policy lapses or changes","The principal broker has 10 calendar days","The principal broker notifies RIBO's Manager (the By-Law's “CEO”)"]],
 "fine-max":["Discipline fines","Reg. 991 s. 22","A Discipline Committee fine: up to $25,000 for an individual, up to $100,000 for firms and other members.","body",
   [["Person","up to $25,000"],["Firm","up to $100,000"]]],
 "discipline-orders":["What the Discipline Committee can order","RIB Act s. 18 (5)","Revoke, suspend, restrict, reprimand, fine, postpone a penalty, or repay the complainant's costs. No jail.","dd",
   [["Can order",["Revoke","Suspend","Restrict","Reprimand","Fine","Postpone a penalty","Repay the complainant's costs"]],["Cannot",["Jail (only a court, after an offence conviction)"]]]],
 "publish":["Publishing decisions","Reg. 991 s. 23","Committee findings and decisions may be given to anyone who asks, and published, unless the Committee orders otherwise.","steps",
   ["The Discipline Committee decides","RIBO may give it to anyone who asks and publish it (no member consent is needed), unless the Committee orders otherwise"]],
 "stop-order":["Freezing property","RIB Act s. 24 (1)","Without notice, if RIBO shows possible misconduct involving that property, a Superior Court judge can order that property a member holds not be paid out or dealt with.","body",
   [["RIBO","applies, without notice"],["Superior Court judge","orders the property not paid out without leave"],["Not this order","revoking a certificate (that's the Discipline Committee)"]]],
 "continuing-jur":["After leaving RIBO","RIB Act s. 5.1 (1)","A member who resigns or lapses stays subject to RIBO for conduct while a member.","steps",
   ["A broker resigns","Later, a complaint comes about earlier advice","RIBO can still investigate and discipline"]],
 "qr-limit":["Limiting a certificate","RIB Act s. 13 (4); By-Law No. 3 s. 2.5 (b)","If it doubts competence, the Committee can restrict the certificate until named courses or experience are completed.","steps",
   ["The Qualification and Registration Committee reviews a broker's qualifications","It doubts the broker's competence","It limits the certificate until the broker completes the courses it names (it does not fine)"]],
 "bodies":["Who decides what","RIB Act ss. 13, 18, 24; By-Law No. 3 s. 2.3","Qualification and Registration Committee: who may register. Discipline Committee: misconduct. Superior Court: freezes. RIBO's Manager: issues certificates to qualified applicants and refers the others to the Committee (RIB Act s. 13 (1))."+BYCEO,"body",
   [["Qualification and Registration Committee","who gets a certificate"],["Discipline Committee","misconduct orders"],["Superior Court judge","freezes money"],["RIBO's Manager (the By-Law's “CEO”)","issues certificates; refers the others to the Committee"]]],
 "who-register":["Who must register","RIB Act s. 2 (1), (2)","Acting as a broker needs registration. Exempt include: licensed agents and adjusters within their licence; lawyers, accountants and actuaries in their profession; a broker's employee doing only clerical or office work.","dd",
   [["Must register",["An unlicensed clerk selling insurance","A filing clerk who starts negotiating renewals"]],["Exempt",["A licensed agent, within the licence","A licensed adjuster, within the licence","A lawyer, accountant or actuary in their profession","A reinsurance-only broker","A broker's employee doing only clerical or office work"]]]],
 "title":["The broker title","RIB Act s. 3; By-Law No. 3 s. 3.2 (d), (e)","Only registered brokers may use the title; a non-practising licensee must put “Non-Practising” first.","steps",
   ["The licensee is non-practising","The title can be used only as “Non-Practising Registered Insurance Broker”"]],
 "licence-year":["The licence year","By-Law No. 3 s. 2.4 (a), (b)","A certificate runs October 1 to September 30; file and pay the renewal by August 31.","steps",
   ["August 31: the renewal deadline","September 30: the old year ends","October 1: the new year starts"]],
 "renewal-suspend":["Missing the renewal","By-Law No. 3 s. 2.4 (c)–(e); s. 8.2","No renewal or fee: administrative suspension, with notice first; a suspended licensee can't file a renewal.","steps",
   ["August 31 passes with no renewal","RIBO serves a Notice of Suspension: 30 calendar days to comply (s. 8.2 (b))","Not fixed: suspended, and no renewal can be filed while suspended"]],
 "levels":["Licence levels","By-Law No. 3 ss. 3.3–3.5","Levels 1 and 2 are supervised. Level 3 needs 24 continuous months as Level 1 or 2, which can be waived.","steps",
   ["Level 1: supervised","Level 2: supervised","Level 3: after 24 months as Level 1 or 2 (a waiver can be asked for)","Only a Level 3 can be appointed principal broker"]],
 "temp-licence":["Temporary licence","By-Law No. 3 s. 2.3 (a) (ii), 2.4 (a), 5.1 (c) (i)","A temporary licensee from another province gets a one-time six-month certificate.","steps",
   ["A broker licensed in another province registers under labour mobility","The certificate is valid 6 months, one time"]],
 "out-of-prov":["Applying from another province","By-Law No. 3 s. 5.1 (a)","Needs a same-class agent or broker licence at home, or proof the activity is exempt there.","steps",
   ["An applicant lives in another province","The applicant shows a same-class licence there, or that the activity is exempt there"]],
 "ce":["Continuing education","By-Law No. 3 ss. 7.1, 7.2","Finish accredited CE by September 30 each year. Missing it suspends registration and ends a principal broker's appointment."+BYCEO,"steps",
   ["September 30: the CE deadline","Missed, without an exemption or extension","Registration is suspended, and a principal broker loses the appointment","Only RIBO's Manager may exempt or extend, for example for illness or approved leave"]],
 "inactive":["Inactive registration","By-Law No. 3 s. 8.1","Leaving a firm makes registration inactive; apply within 12 months to extend as non-practising, with CE and fees."+BYCEO,"steps",
   ["The broker leaves the brokerage: registration becomes inactive","12 months to join a firm, or to apply to extend","Extended as Non-Practising: the broker still pays fees and does CE"]],
 "firm-contracts":["Insurer contracts for a new firm","By-Law No. 3 s. 4.2 (b) (vi)","An Active Firm needs at least two brokerage contracts or letters of intent with Ontario-licensed insurers.","steps",
   ["A new firm has one insurer contract","It needs two contracts or letters of intent, with insurers licensed in Ontario"]],
 "oap-change":["Telling the insurer about changes","OAP 1 s. 1.4; Statutory Condition 1 (1)","Tell the insurer promptly, in writing, about added drivers, changed vehicle use, or other material changes.","steps",
   ["Something changes: a new licensed driver at home, business use, a suspended licence","The client tells the broker","The broker tells the insurer promptly; silence puts claims at risk"]],
 "oap-owner":["The owner's policy","OAP 1 s. 3.2","The owner's liability coverage covers anyone using or driving a described car with the owner's consent.","steps",
   ["The owner lends the car to a friend","The friend causes an accident","The owner's policy responds"]],
 "disclose-material":["Material facts","General principle (not in the exam book)","Facts that change the risk, like renting rooms or a health condition, must be disclosed or cover can fail.","steps",
   ["Something changes the risk: renting out space, a health condition","The broker tells the insurer, so the cover fits","Hiding it can void the claim or the policy"]],
 "fraud-general":["Backdating and hiding claims","General principle (not in the exam book); Reg. 991 s. 14 para. 4","Backdating cover after a known loss, or leaving claims off an application, is fraud and breaks the code.","dd",
   [["Do",["Explain it must be disclosed if asked or material"]],["Don't",["Backdate after a loss","Leave old claims off the application"]]]],
 "privacy":["A privacy breach","PIPEDA (not in the exam book)","A mis-sent client record is reported to the privacy officer first; serious breaches go to the Privacy Commissioner.","steps",
   ["A client's record goes to the wrong person","Tell the privacy officer now","Serious breaches are reported to the Commissioner and the client"]]};
// qid → rule ids, from the checked map (off-topic ids left out)
const CQ={cl0r5v:["oap-change"],nf3sez:["unlic-cond","unlic-risks"],"1mz9f39":["mis-advert"],"8igli0":["mis-advert"],p6f9e7:["fraud-general"],"13op151":["fraud-general","code-candid"],
 dzrhvb:["code-conflict","code-candid"],fpil4m:["oap-change"],p7d5v3:["oap-change"],xuut4x:["disclose-material"],b25lix:["disclose-material"],"1h2tnb2":["disclose-material"],
 jb0xi4:["cert-21"],py553z:["fine-max"],xibfuk:["referral-list"],"1ydv47c":["rebate"],v7wl3l:["fee-disc"],"1bz974h":["fee-interest"],"1fkk4k3":["unlic-auto"],g8tzao:["code-confid"],apb3ws:["unlic-cond"],
 "1u2rtrf":["discipline-orders"],"1cmafta":["other-business"],qxdih0:["undue-premises"],g5wu7w:["mis-compare"],gsj30p:["trust-invest"],"1n51kgm":["mailing-addr"],"1f0oorl":["referral-list"],
 dfui86:["publish"],shqslf:["stop-order"],"1f2x3dx":["gift"],legp23:["other-jurisdiction"],ddc19y:["trust-withdraw"],"1xxj2r5":["records-min"],"1slv4g":["fee-code"],"1cfxjmw":["cert-contents"],
 sygtg1:["unauth-practice"],ms9qhb:["client-property"],"1wl2n7j":["cooperate"],"17era0h":["claim-delay"],"1ere8vi":["unreg-name"],"12kq5sv":["coercion"],aqljlf:["director-concur","rebate"],
 "1ehzxjo":["past-conviction"],"1qoggm":["trust-own-name"],"2oapo9":["fine-max"],"1nosogy":["life-agent"],"1unrwrd":["fee-disc"],afoekb:["fee-disc"],"194sjlt":["fee-disc"],b6s3kw:["fee-code"],
 "14ruton":["fee-code"],"2jtomf":["referral-list"],"3np0m0":["referral-list"],"1wuknx":["referral-list"],xzxp4z:["referral-list","fine-max"],"1wmt844":["conviction"],w9ywxc:["false-info"],
 ftvhxo:["mis-advert"],zbgiba:["code-outside"],ujcnp7:["code-service"],"10oj7iy":["qual-individual"],"2mbh9z":["other-business","code-outside"],"9w56n6":["life-agent"],zkupza:["unlic-cond"],
 "13x3tf6":["fee-disc"],"1apmqbl":["code-conflict"],"1tfysp3":["gift"],"1s37b18":["rebate"],ptivhf:["referral-list"],j66rw6:["false-info"],"3kakad":["mis-compare"],wheljw:["trust-deposit"],
 h23bbt:["eo-fidelity","eo-bylaw"],ixm5xe:["fine-max"],pompbj:["discipline-orders"],egkwvl:["privacy"],ktnkqv:["pb-report"],"1dxv73i":["levels","pb-qualify"],"4c1wrp":["oap-owner"],
 li8vb:["oap-change"],v5ex94:["eo-bylaw","eo-fidelity"],iuhi09:["unlic-risks"],"14ucfrw":["licence-year"],"1mjkysw":["levels"],"1xn56tl":["who-register"],le2uqa:["continuing-jur"],
 l1p8ty:["pb-delegate"],iyf6f4:["temp-licence"],cc7832:["ce"],"1froj7v":["trust-outside"],z4qmav:["inactive"],y71eg9:["out-of-prov"],i6lj9t:["renewal-suspend","licence-year"],hqlc0o:["levels"],
 jamun7:["records-location"],bfqd48:["qr-limit","bodies"],"1dxlpyg":["title"],"9eqauw":["pb-duties"],"1rd2li9":["firm-contracts"],fgsk2w:["ce"],tt67zo:["pb-duties"],iz2y5o:["eo-discovery"],
 k5gsmy:["eo-per-entity"],"1n47ggq":["eo-ontario"],"1l9qjk5":["eo-notice"],"18hcrhs":["eo-bylaw"],"1ou6qor":["who-register"],"1rezr08":["pb-qualify"],"1yil072":["who-register"],"1leakms":["who-register"]};
const cq=q=>{try{return typeof qid==="function"?CQ[qid(q.q)]:null}catch(e){return null}};
// pictures: a flow of boxes (steps), two columns (DO / DON'T), or a row of bodies
const vstack=(items,cur)=>items.map((t,k)=>`<div class="spx ${K[k<cur?"pot":k===cur?"a":"none"]}" style="padding:4px 8px;text-align:left">${esc(t)}</div>`).join('<div class="cfdn" aria-hidden="true">↓</div>');
// on: -1 all grey, 0 or 1 that side lit, "play" both lit, the left first, then the right (one pair of boxes that plays; HQ)
function ddCols(dd,on){const pl=on==="play",col=([h,items],w)=>`<div class="cfcol"><div class="abbd">${esc(h)}</div>${items.map(t=>`<div class="spx ${K[pl?(w?"b":"a"):on===-1?"pot":w===on?(w?"b":"a"):"none"]}" style="padding:3px 6px;text-align:left">${esc(t)}</div>`).join("")}</div>`;
  return `<div class="cfdd${pl?" cfplay":""}">${col(dd[0],0)}${col(dd[1],1)}</div>`}
const bodyRow=(b,on)=>`<div class="cfbody">${b.map(([n,w],k)=>`<div class="spx ${K[on===-1?"pot":k===on?"a":"none"]}" style="padding:4px 6px"><b>${esc(n)}</b><br>${esc(w)}</div>`).join("")}</div>`;
/* task 317: short captions for the two rule lines that are over 35 words with no shorter fit; a DO / DON'T list that long points to its boxes.
   The full line in CR stays as checked and opens under "Details". */
const CRS={"other-jurisdiction":"A broker or agent regulator outside Ontario finds you incompetent or guilty of misconduct: tell RIBO. (Reg. 991 s. 14 para. 15)",
 "trust-invest":"Only the five kinds listed in the boxes. (Reg. 991 s. 16 (5))"};
// task 399: the source of "CEO = Manager" waits under "Details"; the caption on screen stays the line without it
const crShort=t=>t.includes(CEOSRC)?S.capFit(t.replace(CEOSRC,""))[0]:"";
function crSteps(r,sh){const [,cite,line,kind,d]=r,rule=`${line} (${cite})`;sh=sh||crShort(rule);
  // task 409: each step adds its own box (no dashed boxes waiting in grey); the body card: all boxes, then each one alone
  if(kind==="steps")return d.map((t,k)=>({cap:t,html:vstack(d.slice(0,k+1),k)})).concat([{cap:rule,short:sh,html:vstack(d.concat(["The rule"]),d.length)}]);
  if(kind==="dd")return [{cap:`${rule} ${d[0][0]}: ${d[0][1].join("; ")}. ${d[1][0]}: ${d[1][1].join("; ")}.`,short:sh||rule,html:ddCols(d,"play")}];   // one pair that plays; the lists' words under Details (HQ)
  return [{cap:rule,short:sh,html:bodyRow(d,-1)}].concat(d.map(([n,w],k)=>({cap:`${n}: ${w}`,html:bodyRow([d[k]],0)})))}
// task 403: the E&O card is the E&O and fidelity picture that plays (eopic.js), not a row of boxes
const eoPic=id=>id==="eo-bylaw"&&window.EOPIC?EOPIC.html():"";
function crAll(q){const ids=cq(q),r0=CR[ids[0]],st=eoPic(ids[0])?[{cap:`${r0[2]} (${r0[1]})`,html:eoPic(ids[0])}]:crSteps(r0,CRS[ids[0]]);
  for(const id of ids.slice(1)){const r=CR[id],also=`Also: ${r[2]} (${r[1]})`;st.push({cap:also,short:CRS[id]?`Also: ${CRS[id]}`:crShort(also),html:eoPic(id)||(r[3]==="steps"?vstack(r[4],r[4].length):r[3]==="dd"?ddCols(r[4],-1):bodyRow(r[4],-1))})}
  return st}
{const c3=document.createElement("style");c3.textContent=`.sp .cfdn{text-align:center;font:700 14px/1 var(--body,system-ui,sans-serif);color:var(--muted);margin:1px 0} .sp .cfdd{display:flex;gap:8px;align-items:flex-start} .sp .cfcol{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:4px} .sp .cfbody{display:flex;gap:6px;flex-wrap:wrap} .sp .cfbody>.spx{flex:1 1 120px;min-width:0;flex-direction:column}
.sp .cfseq{display:flex;gap:6px;align-items:stretch} .sp .cfseq.cfdown{flex-direction:column;gap:2px} .sp .cfseq.cfdown .cfdn{margin:0}
.sp .sps.cur .cfseq>*,.sp.all .cfseq>*{animation:cfin .4s ease both;animation-delay:calc(var(--i) * .5s + .2s)} @keyframes cfin{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.sp .cfseq>*{animation:none!important}}
.sp .sps.cur .cfplay .cfcol:first-child .spx,.sp.all .cfplay .cfcol:first-child .spx{animation:cfon .5s ease .3s both} .sp .sps.cur .cfplay .cfcol:last-child .spx,.sp.all .cfplay .cfcol:last-child .spx{animation:cfon .5s ease 1.3s both}
@keyframes cfon{from{filter:grayscale(1);opacity:.45}to{filter:none;opacity:1}} @media (prefers-reduced-motion:reduce){.sp .cfplay .spx{animation:none!important}}`;document.head.appendChild(c3)}

const qd=q=>{try{return typeof qid==="function"?qid(q.q):""}catch(e){return ""}};
/* task 374: one screen that plays. Boxes come in one after another (--i), the answer last in purple; a box for the learner's wrong pick
   is coral. kind: "a" the answer, "none" ruled out, "pot" a plain step, "b" the wrong pick. down: a column with ↓ between the boxes. */
const seqBox=(items,down)=>`<div class="cfseq${down?" cfdown":""}">`+items.map(([t,w],k)=>(k&&down?`<span class="cfdn" aria-hidden="true" style="--i:${k-.5}">↓</span>`:"")+
  `<div class="spx ${K[w]}" style="--i:${k};padding:5px 8px;text-align:left"><span>${t}</span></div>`).join("")+`</div>`;   // one span: a box's bold words and the rest flow as one line
const pickOi=(q,pick)=>pick==null?-1:typeof pick==="number"?pick:q.o.indexOf(pick);
// the question's own why-not line for the picked option: "Your pick: “…”: why it doesn't fit"
function pickWhy(q,pick){const oi=pickOi(q,pick);if(oi<0||oi===q.a)return null;const o=q.o[oi];
  const seg=((q.e||"").split("Why not the others:")[1]||"").split(/(?=“)/).find(x=>{const m=x.match(/^“([^”]*)”/);return m&&o.startsWith(m[1].replace(/…$/,""))});
  return seg?"Your pick: "+seg.trim().replace(/[;.]$/,""):null}
// up71go: one box per option, in the order the policy rules them out; the answer last
const HR=[[/^Uninsured Automobile/,"<b>Uninsured Automobile</b> (Section 5): only an identified driver"],[/^Direct Compensation/,"<b>DC-PD</b>: the other car and its insurer can't be shown"],
  [/^Accident Benefits/,"<b>Accident Benefits</b>: injuries, not cars"],[/^Optional Loss or Damage/,"<b>Loss or Damage</b> (Collision or Upset, All Perils), if the client bought it"]];
const hrSteps=(q,pick)=>{const pk=pickOi(q,pick);return [{cap:"Never identified, so Section 5 pays nothing for the car (OAP 1 s. 5.2.3, note). Only optional Loss or Damage pays, if the client bought it (OAP 1 s. 7.1.2)",
  html:seqBox(HR.map(([re,t])=>{const oi=q.o.findIndex(o=>re.test(o));return [t,oi===q.a?"a":oi===pk?"b":"none"]}),true)}]};
/* task 346: the SABS limits ladder from the Laws page (laws/sabs.js: s. 18 (1), (3)), minor injury lit, then the Guideline's payment as a piece cut off */
const ladder=(on,pk,only)=>[["Minor injury: $3,500 (s. 18 (1))"],["Not catastrophic: $65,000 (s. 18 (3) (a))"],["Catastrophic: $1,000,000 (s. 18 (3) (b))"]].map(([t],k)=>only&&k!==on&&k!==pk?"":row([[t,on===k?"a":pk===k?"b":"pot"]])).filter(Boolean).join('<div style="height:4px"></div>');
const C=[
{id:"sabs-lim",byId:1,pick:1,title:"MEDICAL AND REHAB LIMITS: a minor injury has the lowest",test:q=>qd(q)==="307hi4",
 steps:(q,pick)=>{const pk=["$65,000","$1,000,000"].indexOf(q.o[pickOi(q,pick)])+1||-1;return [   // task 374c: a picked limit lights its own rung in coral
  {cap:"The limits for one accident, plus HST: $3,500 for a minor injury, $65,000 if not catastrophic, $1,000,000 if catastrophic (SABS s. 18 (1), (3))",html:ladder(-1)},
  {cap:"A sprain, strain or whiplash is a minor injury: medical and rehab together, at most $3,500 plus HST (SABS s. 18 (1))",html:ladder(0,pk,1)},   // task 409: only the rung it names (and a wrong pick's), not the same ladder recoloured
  {cap:"What was already paid under the Minor Injury Guideline is cut off the $3,500 (SABS s. 18 (1))",html:`<div class="sprow"><div class="spx wa" style="flex:.65 1 0">Left of the $3,500</div><div class="spx wn" style="flex:.35 1 0">− already paid under the Guideline</div></div>`+S.note("the piece's size is a sketch, not an amount")}]}},
/* task 374: three of task 346's questions get a picture of their own (one step that plays; a wrong pick in coral) */
{id:"hitrun",byId:1,pick:1,title:"HIT-AND-RUN, NEVER IDENTIFIED: WHAT PAYS FOR THE CAR",test:q=>qd(q)==="up71go",steps:hrSteps},
{id:"lender",byId:1,pick:1,title:"MORTGAGEE OR LOSS PAYEE: THE LENDER IS PAID TOO",test:q=>qd(q)==="k6aypw",
 steps:()=>[{cap:"A building claim cheque is made out to the owner and the lender, as their interests appear (each for its own part): the lender's interest is protected",
  html:seqBox([["Building claim","pot"],["Cheque: the owner <b>and</b> the lender","pot"],["The lender's interest is protected","a"]],true)}]},
{id:"homebiz",byId:1,pick:1,title:"DAYCARE FOR PAY AT HOME IS A BUSINESS",test:q=>qd(q)==="643kxl",
 steps:()=>[{cap:"Care for pay at home is a business, and a material change: the broker tells the insurer and arranges a home-based business endorsement or a business policy",
  html:seqBox([["Daycare for pay, at home","pot"],["A business: a material change","pot"],["The broker tells the insurer","pot"],["A home-based business endorsement, or a business policy","a"]],true)}]},
/* task 374 (b): the other five of task 346's questions with no picture (one step that plays; a wrong pick in coral) */
{id:"friendcar",byId:1,pick:1,title:"YOUR POLICY IN A FRIEND'S CAR",test:q=>qd(q)==="v51nwt",
 steps:()=>[{cap:"Your policy goes with you into a friend's car, if your Certificate shows the premium (OAP 1, 2.2.3); a car you own or regularly use gets only Accident Benefits (2.2.3 (5)). Liability: the friend's policy pays first, yours above it (Insurance Act s. 277 (1)). No Collision goes with you; after a crash in Ontario with another insured car, damage to the friend's car is claimed under the friend's own DC-PD (OAP 1, 6.1, 6.2)",short:"Your policy goes with you, if your Certificate shows the premium (OAP 1, 2.2.3). Liability: the friend's policy pays first, yours above it (Insurance Act s. 277 (1))",
  html:seqBox([["<b>Liability</b>: above the friend's policy","a"],["<b>Accident Benefits</b>","a"],["<b>Uninsured Automobile</b>","a"],["Not <b>DC-PD</b>: the friend's car is on the friend's own policy (2.2.3 (7))","none"],["No <b>Collision</b>: Loss or Damage is not on the 2.2.3 list","none"],
   /* task 390: who pays for the friend's car (OAP 1, 6.1, 6.2); one step, so the three coverages stay the only purple boxes (task 374b) */
   ["<b>The friend's car</b>: the friend's own DC-PD pays the part the driver didn't cause, in Ontario with another insured car (6.1, 6.2)","pot"]],true)}]},
{id:"garage",byId:1,pick:1,title:"A REPAIR SHOP NEEDS THE GARAGE POLICY",test:q=>qd(q)==="19dxvuo",
 steps:(q,pick)=>{const pk=pickOi(q,pick),o1=q.o.findIndex(o=>/^OAP 1/.test(o));return [{cap:"OAP 1 doesn't cover anyone who sells, repairs, maintains, stores, services or parks cars as a business, while at that work, unless they own the car or are the owner's partner or employee (OAP 1 s. 1.8.4). The OAP 4 garage policy covers cars in their care, custody or control",short:"OAP 1 doesn't cover anyone repairing or parking cars as a business, at that work (OAP 1 s. 1.8.4). The OAP 4 garage policy covers cars in their care, custody or control",
  html:seqBox([["Customers' cars in the shop's care","pot"],["<b>OAP 1</b>: not while at garage work (s. 1.8.4)",pk===o1?"b":"none"],["<b>OAP 4</b>, the garage policy","a"]],true)}]}},
{id:"excl722",byId:1,pick:1,title:"SECTION 7 PAYS NOTHING: THE LOSS IS EXCLUDED",test:q=>qd(q)==="1dl67rx"||qd(q)==="1azyems",
 steps:q=>{const us=qd(q)==="1azyems";return [{cap:us?"Convicted of a similar offence under a U.S. law: Section 7 won't pay for the car, under any Loss or Damage option (OAP 1 s. 7.2.2, 7.1.2)":"Can't keep proper control because impaired: Section 7 won't pay for the car, conviction or not (OAP 1 s. 7.2.2)",
  html:seqBox(us?[["The client bought <b>Collision</b>","pot"],["Convicted in New York of an offence like dangerous operation","pot"],["<b>Section 7 pays nothing</b>: U.S. laws count too","a"]]
   :[["The client bought <b>All Perils</b>","pot"],["Impaired: can't keep proper control, hits a guardrail","pot"],["<b>Section 7 pays nothing</b>: no conviction needed","a"]],true)}]}},
{id:"drivers",byId:1,pick:1,title:"DRIVER RECORDS SET THE COMMERCIAL AUTO PREMIUM",test:q=>qd(q)==="3wy1pt",
 steps:()=>[{cap:"A paid ticket is a conviction (Provincial Offences Act s. 8 (2)) and shows on the driver's abstract (the official driving record): insurers may charge more or exclude the driver",
  html:seqBox([["Speeding tickets and an at-fault accident","pot"],["They go on each driver's official driving record; a paid ticket counts too","pot"],["A higher premium, or the insurer <b>excludes</b> the driver (won't cover them)","a"]],true)}]},
/* task 346: market value vs rebuild cost (topics.js "Building" and "RC vs ACV": insure for the rebuild cost, not the market value) */
{id:"mv",byId:1,pick:1,title:"INSURE THE REBUILD COST, NOT THE MARKET VALUE",test:q=>qd(q)==="8tfbc2",
 steps:()=>[
  {cap:"Market value is a sale price: the land, the location and the building together",html:'<div class="abbd">MARKET VALUE</div>'+row([["Land","pot"],["Location","pot"],["Building","a"]])},
  {cap:"A fire doesn't destroy the land or the location, so they are cut off",html:'<div class="abbd">MARKET VALUE</div>'+row([["− Land","none"],["− Location","none"],["Building","a"]])},
  {cap:"Insure the building for what it costs to rebuild it. Market value can be far above or below that",html:'<div class="abbd">INSURE</div>'+row([["Rebuild the building","a"]])}]},
/* Batch E first: an accident benefits question gets this picture, not a family or concept one */
{id:"ab",byId:1,title:"ACCIDENT BENEFITS: MANDATORY · OPTIONAL",test:q=>!!abq(q),steps:abSteps},
/* Batch F: conduct and licensing; the rule's name is the title */
{id:"conduct",byId:1,title:q=>CR[cq(q)[0]][0],test:q=>!!cq(q),steps:crAll},
/* 3. Occurrence vs claims-made: topics.js "Occurrence vs claims-made". */
{id:"occ",pick:1,title:"OCCURRENCE: when it happens · CLAIMS-MADE: when it's claimed",
 test:q=>/claims[- ]made|occurrence[- ](form|basis|based|policy|wording|trigger)/i.test(txt(q)),
 steps:q=>[
  {cap:"Occurrence: covers injury or damage that HAPPENS during the policy, whenever the claim comes",html:row([["Before","none"],["Policy period: the injury or damage happens ✓","a"],["Claim comes later: still covered","pot"]])},
  {cap:"Claims-made: covers claims MADE during the policy, for work after the retroactive date",html:row([["Retroactive date → work","pot"],["Policy period: the claim is made ✓","b"],["Claim made after: not covered, unless an extended reporting period applies","none"]])}].concat(
  /* task 424: on a claims-made question, the two tests (the explanation of t0xjvl), then a covered and a not covered example. t0xjvl's own last step is the not covered one */
  /claims[- ]made|retroactive/i.test(q.q+" "+q.o[q.a])?[
  {cap:"Claims-made has TWO tests: 1) the claim is made during the policy year, 2) the work was done on or after the retro date",html:row([["1. Claim made in the policy year ✓","pot"],["2. Work done on or after the retro date ✓","pot"],["Both pass, and the claim is reported on time: covered","a"]])},
  qd(q)==="t0xjvl"?{cap:"Example: retro date Jan 1, 2023. Work done in 2024, claim made and reported in 2026: both tests pass. Covered",html:row([["Jan 1, 2023: retro date","pot"],["2024: work done ✓","a"],["2026: claim made ✓","a"]],true)}
  :{cap:"Example: retro date Jan 1, 2023. Both claims are made and reported in the policy year, 2026. Work done in 2024: covered. Work done in 2021: not covered",html:row([["Work 2024 ✓ + claim 2026 ✓: covered","a"],["Work 2021 ✗ (before the retro date) + claim 2026 ✓: not covered","none"]])}]:[]).concat(qd(q)==="t0xjvl"?[
  {cap:"This question: the claim is made in 2026 ✓, but the work was done in 2021, before the January 1, 2023 retroactive date ✗. Not covered",html:row([["2021: work done ✗","none"],["Jan 1, 2023: retroactive date","pot"],["2026: claim made ✓","b"]],true)}]:[])},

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
   st.push({cap:"Here: not negligent. So there is no legal liability",html:row([["Not negligent: no legal liability","none"]])});   // task 409: a box of its own, not the four greyed
   st.push({cap:"Liability coverage pays only when the insured is legally liable, so look for cover that pays without it",html:row([["Liability: needs legal liability","none"],["The answer: "+q.o[q.a],"a"]])})}
  return st}},

/* 7. Peril vs hazard: topics.js "Peril vs hazard"; morale hazard (carelessness or indifference because insurance exists) from
   exam3#49's explanation, shown only when the question names morale. Not where the explanation groups carelessness with moral. */
{id:"hazard",title:"PERIL causes the loss · HAZARD makes it likelier",
 test:q=>(/\b(physical|moral|morale) hazard\b/i.test(q.o[q.a])||/^which is an? (MORAL|PHYSICAL|MORALE) hazard\b|example of an? (physical|moral|morale) hazard|which of these is an? .?peril/i.test(q.q)||/\bperil rather than a hazard\b|\bhazard rather than a peril\b/i.test(q.q))&&!/grouped with moral/i.test(q.e||""),
 steps:q=>{const k=(/\b(physical|moral|morale) hazard\b/i.test(q.o[q.a])?q.o[q.a]:q.q).toLowerCase(),mor=/morale/i.test(q.q+" "+q.o.join(" ")),hit=x=>k.includes(x);
  const boxes=w=>row([["Physical hazard: a thing (oily rags, bad wiring)",w("physical hazard")],[mor?"Moral hazard: a person's dishonesty":"Moral hazard: a person's dishonesty or carelessness",w("moral hazard")]].concat(mor?[["Morale hazard: carelessness because insurance exists",w("morale hazard")]]:[]));
  return [
   {cap:"A peril causes the loss: fire, theft, wind, lightning",html:row([["Peril = the cause",/hazard/.test(k)?"b":"a"]])},
   {cap:"A hazard makes a loss more likely or worse",html:boxes(()=>"pot")},
   // task 409: the answer step shows the answer's own box, not the same boxes recoloured
   {cap:`The answer: ${q.o[q.a]}`,html:(()=>{const ok=x=>hit(x)&&!(x==="moral hazard"&&hit("morale")),all=[["Physical hazard: a thing (oily rags, bad wiring)","physical hazard"],[mor?"Moral hazard: a person's dishonesty":"Moral hazard: a person's dishonesty or carelessness","moral hazard"]].concat(mor?[["Morale hazard: carelessness because insurance exists","morale hazard"]]:[]).filter(([,x])=>ok(x));
     return all.length?row(all.map(([t])=>[t,"a"])):row([[`Peril = the cause: ${esc(q.o[q.a])}`,"a"]])})()}]}},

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
{id:"subro",pick:1,title:"SUBROGATION = the insurer steps into the client's shoes",
 test:q=>/subrogat/i.test(txt(q))||/\binsurer recovers?\b.*\bat-fault\b/i.test(txt(q))||qd(q)==="1aq9cyu",
 steps:q=>[
  {cap:"Someone else causes the client's loss",html:row([["Person who caused it","none"],["Client's loss","b"]],true)},
  {cap:"The insurer pays the client's claim",html:row([["Insurer","a"],["Client paid","b"]],true)},
  {cap:"Then the insurer steps into the client's shoes and can sue whoever caused the loss, to get its money back",html:row([["Insurer (in the client's shoes)","a"],["Person who caused it","none"]],true)},
  {cap:"The client must not give that right away, unless the policy allows it",html:row([["Don't give the right away without the insurer's OK","b"]])}].concat(qd(q)==="1aq9cyu"?[
  {cap:"Here the landlord's insurer sues the careless tenant. The tenant's liability coverage (tenant's legal liability) pays that claim",html:row([["Landlord's insurer","a"],["Tenant","none"],["Tenant's liability coverage pays","b"]],true)}]:[]).concat(/waiver of subrogation/i.test(txt(q))?[
  {cap:"A waiver of subrogation gives up the insurer's right to sue the other party. The insured should check the policy allows it before signing",html:row([["Waiver signed","b"],["Insurer can't sue the other party","none"]],true)}]:[])},

/* Batch C. Short rate vs pro rata: Q#289 and exam1#56 explanations: when the insured cancels, the refund is short rate, which includes the
   insurer's handling costs (OAP 1, 1.7.1); when the insurer cancels, it is pro rata, proportionate (OAP 1, 1.7.2). Halfway, as in exam1#56;
   the size of the handling-cost piece is only a sketch. */
{id:"rate",title:"PRO RATA = insurer cancels · SHORT RATE = insured cancels",
 test:q=>/short[- ]rate|pro[- ]?rata/i.test(txt(q))&&/\bcancel/i.test(q.q),
 steps:()=>{const P=k=>S.pieces(12,k,()=>"");return [
  {cap:"A year of premium as 12 equal pieces; the policy is cancelled halfway",html:P(k=>k<6?"b":"pot")+S.note("amber: the months already used")},
  {cap:"The insurer cancels: PRO RATA, “proportionate” (OAP 1's word): you pay only for the days you were covered. Every unused piece comes back, except a minimum premium shown on the Certificate (OAP 1, 1.7.2)",short:"The insurer cancels: PRO RATA. You pay only for the days you were covered (OAP 1, 1.7.2)",html:P(k=>k<6?"b":"a")+S.note("purple: back to the client")},
  {cap:"The insured cancels: SHORT RATE, the earned premium plus the insurer's handling costs (OAP 1, 1.7.1). Less comes back, and never a minimum premium shown on the Certificate",short:"The insured cancels: SHORT RATE, the earned premium plus the insurer's handling costs (OAP 1, 1.7.1). Less comes back",html:P(k=>k<6?"b":k===6?"pot":"a")+S.note("grey: handling costs (a sketch, not a rate) · purple: back to the client")}]}},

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
...FAMS.map(F=>({id:F.id,title:F.title,fam:F,el:F.id==="home"?(q,pick)=>covEl(F,q,pick):null,
 test:q=>F.area(q)&&famHit(F,q)!=null,
 steps:q=>{const g=famGroup(F),k=famHit(F,q),it=g.items[F.idx[k]];
  // task 261: one grid that changes in place (all grey at step 1, the key's box lit at step 2), not the grid drawn twice
  return [{cap:g.note,html:`<div class="fg1">${famGrid(F,g,k)}</div>`},{cap:`${it[1]}: ${it[2]}`,short:famShort(it),html:""}]}}))
];
function concept(q,pick){if(!q||!q.q||!q.o)return null;   /* pick: the wrong option's text, when the student chose one */
  const off=typeof FIGOFF!=="undefined"&&typeof qid==="function"&&FIGOFF.has(qid(q.q));   /* the picture audit's off list counts here too, except for pictures */
  for(const c of C){if(off&&!c.byId)continue;let ok=false;   /* mapped per question from a checked list (byId): task 173 dropped those ids only because no picture fit */try{ok=c.test(q)}catch(e){}if(!ok)continue;
  if(c.el){const e=c.el(q,pick);if(e){e.classList.add("spcon");return [c.id,e]}}
  const st=c.steps(q,pick);if(!st||!st.length)continue;   // task 374: a picture may colour the wrong pick
  const why=c.pick?pickWhy(q,pick):null;
  const el=S.render({title:typeof c.title==="function"?c.title(q):c.title,steps:st,answer:`Answer: ${q.o[q.a]}`,why});el.classList.add("spcon");
  if(why){const w=el.querySelector(".spw");if(w)w.classList.add("spwp")}   // the wrong pick's own line, in the second colour
  if(c.fam)try{famTap(el,c.fam,q)}catch(e){}return [c.id,el]}return null}
/* task 261: every box in a family grid can be tapped; the line under the grid swaps to that box's glossary line (the glossary's own words,
   read live from TOPICS); the answer's box keeps its ✓ and tapping it again brings the answer's line back. A tap while it plays jumps to the end. */
function famTap(el,F,q){const g=famGroup(F),k=famHit(F,q),boxes=[...el.querySelectorAll(".fg1 .spx")],sp=[...el.querySelectorAll(".sps")][1];
  if(!g||k==null||!sp||boxes.length!==F.idx.length)return;
  const item=j=>g.items[F.idx[j]];let sel=k;   // task 317: the line is set through STEPS.setCap, so a long one keeps its short caption and its Details
  const btns=boxes.map((b,j)=>{const n=document.createElement("button");n.type="button";n.className=b.className+" fgb";n.setAttribute("style",b.getAttribute("style")||"");n.innerHTML=b.innerHTML;n.dataset.k=j;
    if(j===k)n.insertAdjacentHTML("beforeend",'<span class="fgok" aria-hidden="true">✓</span><span class="fgsr"> (the answer)</span>');b.replaceWith(n);return n});
  const mark=()=>{btns.forEach((b,j)=>{b.classList.toggle("sel",j===sel&&j!==k);b.setAttribute("aria-pressed",String(j===sel))});S.setCap(sp,"2. ",`${item(sel)[1]}: ${item(sel)[2]}`,famShort(item(sel)));sp.classList.toggle("other",sel!==k)};
  btns.forEach((b,j)=>b.onclick=()=>{if(el.STEP&&+el.dataset.step!==el.STEP.n)el.STEP.go(el.STEP.n-1);sel=sel===j?k:j;mark();
    const c=sp.querySelector(".spc");if(S.sayLine&&c)S.sayLine((c.innerText||c.textContent).replace(/^\s*\d+\.\s*/,""))});   // task 416: read the new line
  const again=el.querySelector('[data-sp="again"]');if(again)again.addEventListener("click",()=>{sel=k;mark()});
  mark()}
S.concept=concept;S.CONCEPTS=C;
const css=document.createElement("style");css.textContent=`.sp.spcon .spt{font-weight:800;font-size:15px;letter-spacing:.01em} .sp .sparr2{align-self:center;font:700 18px var(--body,system-ui,sans-serif);padding:0 2px;color:var(--ink)}
.sp.cv .sps{margin-bottom:6px;container-type:inline-size} .sp.cv .cvg{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:0 6px}
.sp.cv .cvb{margin:4px 0 13px;font:800 12.5px/1.15 var(--body,system-ui,sans-serif);letter-spacing:.04em;color:var(--ink)} .sp.cv .cvby{color:color-mix(in srgb,#14a39a 62%,var(--ink))}
.sp.cv .cvb .cvab{display:none} .sp.cv .sphd{margin-bottom:6px}
.sp.cv .cvr{display:grid;grid-template-columns:1fr;grid-auto-rows:1fr;gap:13px 6px}
@container (min-width:600px){.sp.cv .cvg{grid-template-columns:1fr} .sp.cv .cvr{grid-template-columns:repeat(4,1fr)} .sp.cv .cvb .cvab{display:inline}}
.sp.cv .cvx{-webkit-appearance:none;appearance:none;position:relative;overflow:visible;justify-content:flex-start;text-align:left;width:100%;min-width:0;min-height:48px;margin:0;padding:8px 7px 5px;border:2px solid transparent;cursor:pointer;
  font-size:13.5px;-webkit-hyphens:none;hyphens:none;overflow-wrap:break-word;color:var(--ink);transition:background-color .35s ease,border-color .35s ease,opacity .35s ease,color .35s ease}
.sp.cv .cvy{background:color-mix(in srgb,#14a39a 20%,var(--card));border-color:color-mix(in srgb,#14a39a 60%,var(--card))}
.sp.cv .cvo{background:transparent;border-color:color-mix(in srgb,var(--ink) 55%,transparent)}
.sp.cv svg{fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round} .sp.cv .cvi{display:inline-block;width:18px;height:18px;margin:-3px 4px 0 0;vertical-align:middle}
.sp.cv .cvt{display:flex;flex-direction:column;gap:2px;min-width:0} .sp.cv .cvh{font:500 italic 13px/1.2 var(--body,system-ui,sans-serif);opacity:.9} .sp.cv .cvh::before{content:"“"} .sp.cv .cvh::after{content:"”"} .sp.cv .cvhm .cvh{padding-right:14px}
.sp.cv .cvtag,.sp.cv .cvchip,.sp.cv .cvyp{position:absolute;top:-13px;right:6px;padding:2px 7px;border-radius:10px;font:800 12px/1.15 var(--body,system-ui,sans-serif);white-space:nowrap;pointer-events:none;background:var(--ink);color:var(--card);border:1.5px solid var(--ink)}
.sp.cv .cvtag{opacity:0;transform:scale(.6);transition:opacity .25s ease,transform .25s ease} .sp.cv .cvx.ded .cvtag{opacity:1;transform:none}
.sp.cv .cvtag.no{background:var(--card);color:var(--ink);border-style:dashed}
.sp.cv .cvchip{left:0;top:0;right:auto;z-index:2;opacity:0;background:var(--accent);border-color:var(--accent);color:var(--paper);box-shadow:0 2px 6px rgba(0,0,0,.25);transition:transform .42s cubic-bezier(.3,.7,.3,1),opacity .2s ease} .sp.cv .cvchip.on{opacity:1}
.sp.cv .cvyp{right:auto;left:6px;display:none;background:#e06c52;border-color:#e06c52;color:#fff} .sp.cv .cvx.wb .cvyp{display:block} .sp.cv .cvx.wb .cvtag{opacity:0}
.sp.cv .cvx.wa{background:#7a5bd0;border-color:#7a5bd0;color:#fff} .sp.cv .cvx.wb{background:#e06c52;border-color:#e06c52;color:#fff} .sp.cv .cvx.dim{opacity:.5}
.sp.cv .cvx.sel{box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 65%,transparent)}
.sp.cv .cvat{width:14px;height:14px;flex:none} .sp.cv .cvx .cvat{position:absolute;right:4px;bottom:4px;opacity:.75}
.sp.cv .cvnote{display:flex;align-items:center;gap:5px;margin:7px 0 0;font-size:14px;line-height:1.25;font-weight:600}
.sp.cv .cvd{margin:5px 0 0;font-size:14px;line-height:1.3;font-weight:500} .sp.cv .cvd.leg{color:var(--muted)}
.sp.cv .cvd.box,.sp.cv .cvd.pk{padding:1px 0 1px 8px;border-left:3px solid var(--accent)} .sp.cv .cvd.pk{border-left-color:#e06c52}
.sp.cv .cvsr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.sp[data-step="1"] .fg1 .spx{background:color-mix(in srgb,var(--muted) 30%,transparent);color:var(--ink);border-color:transparent}
.sp .fg1 .spx{transition:background-color .35s ease,color .35s ease,border-color .35s ease}
.sp .sps:has(> .spc:only-child){margin-bottom:6px}
.sp .fgb{cursor:pointer;width:100%;font:700 14px/1.2 var(--body,system-ui,sans-serif)} .sp .fgb.wa,.sp .fgb.wp{border:2px solid transparent}
.sp .fgb.sel{outline:3px solid var(--accent);outline-offset:1px;background:color-mix(in srgb,var(--accent) 18%,var(--card))} .sp .fgb:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.sp .fgb .fgok{margin-left:6px;font-weight:800} .sp .fgsr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.sp .sps.other .spc{color:var(--ink)}
@media (prefers-reduced-motion:reduce){.sp.cv .cvx,.sp.cv .cvtag,.sp.cv .cvchip{transition:none}}`;
document.head.appendChild(css);
})();
